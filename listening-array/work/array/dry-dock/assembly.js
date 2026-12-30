import {ship} from './ship.js'
import {fitWing,hinges,taperHull} from './airframe.js'
import {weldHull} from './welding.js'
import {berths,shipScale,saddleY,socket,ramHeight,roofHeight} from './plan.js'

const next={frame:'armor',armor:'systems',systems:'ready'}
const steps={stern:[0,.29],core:[.15,.51],bridge:[.34,.67],left:[.43,.76],right:[.59,.95],crown:[.56,.94]}
export function stageProgress(t,name){
 const [a,b]=steps[name]
 const f=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return f*f*(3-2*f)
}

// Above the fourth berth the tool fetches the dorsal shell from inside
// the well, then descends with it until the locating pins are seated.
export const crownStroke=build=>21*(1-stageProgress(build,'crown'))

// Capture independent, rigid subassemblies once. A moving ship and its
// replacement can share all the same buffers through the handoff.
function sections(k,bay){
 const {T,scene}=k,parts={},start=scene.children.length
 ship(k,bay,(name,end)=>{
   const nodes=scene.children.slice(start,end)
   if(!nodes.length)return
   let part=new T.Group()
   part.add(...nodes)
   k.batch(part)
   // The first two berths have level work decks in place of flight panels.
   if(!bay.low&&name!=='stern'){
     if(name==='left'||name==='right'){
       fitWing(part,name==='right'?1:-1)
       part=new T.Group().add(part)
     }else{
       taperHull(part)
       if(name==='core')part.add(hinges(k))
     }
   }
   part.name=bay.stage+' · '+name
   parts[name]=part
 })
 return parts
}

// Negative X is aft. The blades, ceramic hub and three locking tabs are a
// separate insert. The socket rim stays on the ship even when empty.
function turbine(k){
 const {T,scene,armor:m,cyl,box}=k
 const start=scene.children.length,part=new T.Group()
 const disc=(x,x2,r,metal)=>cyl([-x,0,0],[-x2,0,0],r,metal,24)
 disc(-.14,.24,.55,m.joint)
 disc(.22,.36,.642,m.iron)
 disc(.355,.398,.605,m.trim)
 disc(.396,.41,.555,m.seal)
 disc(.405,.415,.498,m.light)
 disc(.414,.427,.443,m.joint)
 for(let i=0;i<18;i++){
   const a=Math.PI*i/9,c=Math.cos(a),s=Math.sin(a)
   box(-.459,c*.309,s*.309,.077,.256,.048,i%3?m.edge:m.bronze).rotation.x=a+.4
   if(i%6===0)box(-.3,c*.61,s*.61,.21,.102,.19,m.bronze).rotation.x=a
 }
 disc(.4,.5,.207,m.iron)
 disc(.497,.514,.15,m.white)
 disc(.512,.55,.111,m.light)
 part.add(...scene.children.slice(start))
 k.batch(part)
 part.name='Crosscut · turbine'
 return part
}

export function assembly(k){
 const {scene,T}=k
 const models=Object.fromEntries(berths.map(b=>[b.stage,sections(k,b)]))
 const engine=turbine(k)
 const carried=[-1,1].map(sign=>{
   const insert=engine.clone()
   insert.userData.moving=true
   scene.add(insert)
   return ({x,y,z,spin,load,feed})=>{
     insert.visible=load
     // Feed the next cartridge from inside the retracted tool.
     insert.position.set(x+sign*3*(1-feed),y,z)
     insert.rotation.set(-sign*spin,sign>0?Math.PI:0,0,'XYZ')
   }
 })
 function build(stage,advance){
   const shipRoot=new T.Group()
   shipRoot.name='Crosscut · '+(!advance&&stage==='frame'?'incoming frame':stage)
   shipRoot.userData.moving=true
   shipRoot.scale.setScalar(shipScale)
   scene.add(shipRoot)
   const attach=part=>{
     const copy=part.clone()
     shipRoot.add(copy)
     return copy
   }
   const initial={}
   for(const [name,part] of Object.entries(models[stage]))initial[name]=attach(part)
   const changes=[]
   if(stage==='armor'){
     const incoming=Object.entries(models.systems).filter(([name])=>name!=='stern').map(([,part])=>attach(part))
     changes.push(weldHull(k,shipRoot,[initial.core,initial.left,initial.right],incoming))
   }else if(advance&&next[stage]){
     for(const [name,part] of Object.entries(models[next[stage]])){
       // The rear housings and any installed motor remain on the airframe.
       if(initial[name]&&name==='stern')continue
       const old=initial[name],piece=attach(part)
       const crownLamps=[]
       if(name==='crown')piece.traverse(o=>{
         if(o.isSprite||o.material?.isMeshBasicMaterial)crownLamps.push(o)
       })
       const wing=name==='left'?-1:name==='right'?1:0
       changes.push(build=>{
         // The last pair of tools seals the bridge windows and belly seams.
         // Only swap the glass and seam finish once the plates are seated.
         const f=stage==='systems'&&name==='core'?+(build>=.95):
           stage==='systems'&&name==='bridge'?+(build>=.86):stageProgress(build,name)
         if(old)old.visible=f<1
         piece.visible=f>0
         if(!piece.visible)return
         const gap=1-f
         // Fold side panels outward from the keel, lift the spine through
         // the open frame and lower the final dorsal plate from overhead.
         if(wing){
           piece.position.z=-wing*gap*2.25
           piece.position.y=gap*.86
           piece.rotation.x=wing*.19*gap
         }else if(name==='crown'){
           piece.position.y=crownStroke(build)/shipScale
           for(const lamp of crownLamps)lamp.visible=f===1
         }else if(name==='stern')piece.position.x=gap*3.8
         else piece.position.y=-gap*1.42
       })
     }
   }
   const inserts=[-1,1].map(sign=>{
     const insert=attach(engine)
     insert.position.set(socket[0],ramHeight,sign*socket[1])
     insert.scale.setScalar(1/shipScale)
     return insert
   })
   // The lighted windows and beacons must disappear into the shaft with
   // their hull. Keep these copies independent of docked ships' materials.
   const lamps=new Map()
   if(!advance)shipRoot.traverse(o=>{
     const m=o.material
     if(!m||m.isMeshPhongMaterial)return
     if(!lamps.has(m))lamps.set(m,m.clone())
     o.material=lamps.get(m)
   })
   return ({x,z,seat,yaw,build,engines})=>{
     shipRoot.visible=seat>-16&&seat<32.9
     if(!shipRoot.visible)return
     const dim=1-T.MathUtils.smoothstep(Math.max(-seat,seat-roofHeight),3,12.8)
     for(const [lit,m] of lamps){
       if(m.isSpriteMaterial)m.opacity=dim*lit.opacity
       else m.color.copy(lit.color).multiplyScalar(dim)
       if(m.isMeshStandardMaterial)m.emissiveIntensity=lit.emissiveIntensity*dim
     }
     shipRoot.position.set(x,seat-saddleY*shipScale,z)
     shipRoot.rotation.y=yaw
     for(const change of changes)change(build)
     inserts[0].visible=engines>0
     inserts[1].visible=engines>1
   }
 }
 const hulls=['frame','armor','systems','ready','frame'].map((stage,i)=>build(stage,i<4))
 return state=>{
   hulls.forEach((pose,i)=>pose(state.hulls[i]))
   carried.forEach((pose,i)=>pose(state.presses[i]))
 }
}
