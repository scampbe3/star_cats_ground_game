import * as T from 'three'
import {makeShip} from './craft.js'
import {makeFloor} from './floor.js'
import {initFinishes,dock,field,edges,weatherGLSL,fog as haze} from './finishes.js'
import {burnish} from '../dry-dock/finishes.js'
import {buildHall} from './architecture.js'
import {makeHoists} from './hoist.js'
import {addLight} from './light.js'

import {buildArrival} from './arrival.js'
import {buildServiceProps} from './props.js'
import {vaultCollision} from './collision.js'
import {consolidate} from './instances.js'

// +X is the launch direction. The orbit camera sits over Rose's right shoulder.
export const vaultEntry=[14.12,-.825,-Math.PI/2,-.095,15.24]
const near=82.5,spacing=14.8
const lanes=[-29.6,-15.15,15.15,29.6]
const inventory=[
 [2,3,1,2,0,3,2,1],
 [1,2,3,0,2,1,3,2],
 [3,1,2,3,1,2,0,3],
 [2,3,0,1,3,2,1,2]
]
const n=inventory[0].length, postZ=2.84, step=4.20, baseH=.32
export function createLaunchVault(getY){
 initFinishes()
 const scene=new T.Scene()
 scene.name='Crosscut · Launch Vault'
 scene.fog=haze
 scene.background=new T.Color(0x130e19)
 // Same key, ambient, two cool fills and warm bounce as dry-dock/interior.js.
 const hemi=new T.HemisphereLight(0xd9dcff,0xbf8278,.70)
 scene.add(hemi)
 function sun(x,y,z,color,intensity){
  const light=new T.DirectionalLight(color,intensity)
  light.position.set(x,y,z);scene.add(light)
 }
 sun(-16,44,19,0xffe8d4,1.25)
 sun(25,17,-28,0xa4c4ff,1.16)
 sun(-24,16,42,0xe2e7ff,.59)
 sun(3,-8,25,0xffb574,.55)

 const paint=(color,specular=0x432e32,shininess=34)=>new T.MeshPhongMaterial({color,specular,shininess})
 const unlit=color=>new T.MeshBasicMaterial({color})
 const jet=paint(dock.joint),shadow=paint(dock.void),edge=paint(dock.mantle)
 const steel=paint(dock.plate),copper=paint(dock.rub),bronze=paint(dock.bronze),glint=paint(dock.trim)
 const red=paint(dock.wine),wine=paint(dock.gateWine),inset=paint(dock.hull),rubber=paint(dock.seal)
 const amber=unlit(dock.light),hot=unlit(0xffce50),ember=unlit(0xc16b1a),iris=unlit(dock.light)
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,20)
 const plane=new T.PlaneGeometry()
 function mesh(p,g,m,x,y,z,w=1,h=1,d=1){
  const part=new T.Mesh(g,m);part.position.set(x,y,z);part.scale.set(w,h,d);p.add(part);return part
 }
 const box=(p,x,y,z,w,h,d,m)=>mesh(p,cube,m,x,y,z,w,h,d)
 const collar=(p,x,y,z,r,w,m)=>{const o=mesh(p,tube,m,x,y,z,r,w,r);o.rotation.z=Math.PI/2;return o}
 const prisms=new Map()
 function slab(p,x,y,z,w,h,d,chamfer,m){
  const key=[w,d,chamfer].join('/')
  if(!prisms.has(key)){
   const a=w/2,b=d/2,k=chamfer
   const sh=new T.Shape([[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]].map(v=>new T.Vector2(...v)))
   const g=new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false})
   g.rotateX(-Math.PI/2);g.translate(0,-.5,0)
   prisms.set(key,g)
  }
  return mesh(p,prisms.get(key),m,x,y,z,1,h,1)
 }
 // Turn the fixed opaque metal components into one mesh per finish.
 // All color and illumination layers of the visible frame write to the depth buffer.
 function castFinish(mat,kind){
   mat.customProgramCacheKey=()=>kind
   mat.onBeforeCompile=program=>{
     program.vertexShader='varying vec3 rackLocal;\n'+program.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n rackLocal=position;')
     program.uniforms.field={value:field}
     program.fragmentShader=weatherGLSL+'varying vec3 rackLocal;\n'+program.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 point=rackLocal;
      vec3 face=abs(normalize(cross(dFdx(point),dFdy(point))));
      vec3 grit=weather(face.y>.7?point.xz:face.z>.67?point.xy:point.zy);
      diffuseColor.rgb *= .91+patina(grit);
      #ifdef RACK_PILLAR
        float t=fract((point.y-.32)/4.2);
        float joint=abs(t-.5)*2.;
        float stripe = exp(-pow(abs(point.z+.102)*8.,2.));
        diffuseColor.rgb *= .86+.37*stripe+.22*t-.29*pow(joint,3.);
        float top=step(12.88,point.y);
        diffuseColor.rgb += vec3(.046,.019,.007)*stripe*(.14+.45*pow(joint,4.)+top);
        diffuseColor.rgb += vec3(.025,.014,.009)*pow(joint,5.);
      #endif
      #ifdef RACK_DECK
        float glint = exp(-abs(point.z)*1.55)*smoothstep(.2,1.2,-point.x+.65);
        diffuseColor.rgb += vec3(.102,.046,.009)*glint;
        diffuseColor.rgb += vec3(.015,.008,.008)*pow(abs(point.z)/3.,3.);
        if(point.y>.164&&point.x>.1)diffuseColor.rgb *= vec3(.61,.69,.79);
        diffuseColor.rgb *= .90+.14*sin(point.x*2.4+.3);
      #endif
     `)
   }
   if(kind)mat.defines={[kind]:1}
 }
 function batch(node,kind=''){
  const buffers=new Map()
  for(const o of node.children){
    o.updateMatrix()
    const part=o.geometry,mat=o.material
    const key=mat.isMeshBasicMaterial?'light':'metal'
    if(!buffers.has(key))buffers.set(key,{points:[],colors:[]})
    const buf=buffers.get(key),pos=part.attributes.position
    const v=new T.Vector3(),c=mat.color
    for(let i=0;i<(part.index?.count??pos.count);i++){
      v.fromBufferAttribute(pos,part.index?part.index.getX(i):i).applyMatrix4(o.matrix)
      buf.points.push(v.x,v.y,v.z);buf.colors.push(c.r,c.g,c.b)
    }
  }
  node.clear()
  for(const [key,b] of buffers){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(b.points,3))
     g.setAttribute('color',new T.Float32BufferAttribute(b.colors,3))
     g.computeVertexNormals()
     const mat=key==='light'?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,specular:0x342831,shininess:18})
     if(kind&&key==='metal')castFinish(mat,kind)
     node.add(new T.Mesh(g,mat))
  }
  return node
 }
 const gradients={}
 function fade(power){
  if(gradients[power])return gradients[power]
  const dim=128,a=new Uint8Array(dim*dim*4)
  for(let i=0;i<a.length;i+=4){
    const x=(i/4%dim+.5)/dim*2-1,y=(Math.floor(i/(4*dim))+.5)/dim*2-1
    const t=Math.max(0,1-Math.sqrt(x*x+y*y))
    a[i]=a[i+1]=a[i+2]=255;a[i+3]=Math.round(255*Math.pow(t,power))
  }
  const t=new T.DataTexture(a,dim,dim)
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true
  return gradients[power]=t
 }
 function wash(p,x,y,z,w,d,alpha,tint=0x0b050f,power=.75){
  const m=new T.MeshBasicMaterial({color:tint,map:fade(power),transparent:true,depthWrite:false,opacity:alpha,blending:tint===0x0b050f?T.NormalBlending:T.AdditiveBlending})
  const o=mesh(p,plane,m,x,y,z,w,d)
  o.rotation.x=-Math.PI/2
 }
 function glow(p,x,y,z,w,h,strength){
  const m=new T.SpriteMaterial({color:0xff761c,map:fade(2.3),transparent:true,depthWrite:false,opacity:strength*.82,blending:T.AdditiveBlending,fog:false})
  const spr=new T.Sprite(m);p.add(spr);spr.position.set(x,y,z);spr.scale.set(w,h,1)
 }
 function lamp(p,x,y,z,unit=1){
  for(const f of [-1,0,1]){
    const v=z+f*.292*unit
    box(p,x,y,v,.045,.375*unit,.172*unit,ember)
    box(p,x-.025,y,v,.03,.334*unit,.148*unit,amber)
    box(p,x-.044,y,v,.012,.29*unit,.094*unit,hot)
  }
 }

 const ship=makeShip(T)
 ship.children[0].material.specular.setHex(0x11121a)
 const armor=ship.children[0].geometry.attributes.color
 for(let i=0;i<armor.count;i++){
   const r=armor.getX(i),g=armor.getY(i),b=armor.getZ(i)
   if(r>g*2.5)armor.setXYZ(i,.39*r,.51*g,.55*b)
   else if(b>.6)armor.setXYZ(i,.25*r,.25*g,.25*b)
   else armor.setXYZ(i,.82*r,.86*g,.94*b)
 }
 ship.children[0].material.emissive.setHex(0x040509)
 // Map the twelve-unit hull back to dry dock height for its copper-to-steel wear gradient.
 const hull=ship.children[0]
 edges(T,hull.geometry)
 hull.material.customProgramCacheKey=()=>'dock-flight-armor'
 hull.material.onBeforeCompile=s=>{
  s.uniforms.field={value:field}
  s.vertexShader='varying vec3 flight;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n flight=position;')
  s.fragmentShader=weatherGLSL+'varying vec3 flight;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=vec3(flight.x,5.43+flight.y*2.66,abs(flight.z));
    vec3 n=abs(normalize(cross(dFdx(flight),dFdy(flight))));
    vec3 grain=weather(n.y>.7?p.xz:n.z>.67?p.xy:p.zy);
    diffuseColor.rgb*=.94+.64*patina(grain);
  `)
  burnish(s,true)
  s.fragmentShader=s.fragmentShader.replace('outgoingLight+=lipColor*','outgoingLight+=.118*lipColor*')
 }
 const nozzle=ship.userData.nozzle
 const engines=new T.Group()
 for(const sign of [-1,1]){
  const y=nozzle.y,z=sign*nozzle.z,x=nozzle.x
  const disc=(dx,r,w,m)=>collar(engines,x+dx,y,z,r,w,m)
  disc(.115,.58,.42,jet);disc(-.068,.564,.115,bronze)
  disc(-.119,.516,.05,shadow);disc(-.15,.466,.032,ember);disc(-.174,.451,.03,iris)
  disc(-.19,.382,.03,shadow)
  for(let i=0;i<16;i++){
    const a=Math.PI*i/8
    box(engines,x-.207,y+.258*Math.cos(a),z+.258*Math.sin(a),.025,.22,.042,i%2?steel:inset).rotation.x=a+.35
  }
  disc(-.223,.165,.04,copper);disc(-.249,.13,.02,amber);disc(-.26,.082,.012,unlit(dock.white))
 }
 ship.add(batch(engines))
 for(const sign of [-1,1])glow(ship,nozzle.x-.29,nozzle.y,sign*nozzle.z,2.05,2.05,.35)


 function pillar(){
  const p=new T.Group(),h=baseH+3*step
  slab(p,0,.09,0,1.35,.18,1.12,.14,shadow)
  slab(p,0,.2,0,1.24,.09,1.05,.14,bronze)
  slab(p,0,.32,0,1.12,.2,.96,.12,steel)
  slab(p,0,.45,0,1,.065,.84,.1,copper)
  slab(p,0,(h+.41)/2,0,.85,h-.41,.74,.115,jet)
  for(let i=0;i<3;i++){
    const y=baseH+(i+.5)*step,l=step-.22
    box(p,-.421,y,0,.037,l,.54,copper)
    box(p,-.446,y,0,.027,l-.065,.465,wine)
    box(p,-.465,y,0,.017,l-.16,.364,red)
    for(const sign of [-1,1]){
     box(p,-.04,y,sign*.367,.56,l,.04,wine)
     box(p,-.27,y,sign*.378,.045,l,.03,copper)
     box(p,-.477,y-l*.43,sign*.135,.027,.074,.052,edge)
     box(p,-.477,y+l*.43,sign*.135,.027,.074,.052,edge)
    }
  }
  for(let i=1;i<=3;i++){
    const y=baseH+i*step
    slab(p,0,y,0,1,.46,.91,.114,shadow)
    slab(p,0,y+.012,0,1.02,.32,.944,.125,bronze)
    slab(p,0,y-.002,0,1.03,.222,.96,.14,steel)
    slab(p,0,y+.157,0,1.038,.064,.97,.132,glint)
  }
  slab(p,0,h+.253,0,.89,.143,.815,.113,bronze)
  slab(p,0,h+.353,0,.765,.085,.725,.116,glint)
  return batch(p,'RACK_PILLAR')
 }
 const post=pillar()
 function platform(floor){
  const m=new T.Group()
  // The spar runs between the two front posts. A full-length cradle extends down the lane.
  slab(m,5.84,0,0,12.44,.282,5.28,.53,jet)
  slab(m,5.84,.154,0,12.36,.052,5.16,.53,steel)
  slab(m,5.84,.19,0,12.16,.038,4.88,.54,edge)
  for(const s of [-1,1]){
    box(m,5.85,.055,s*2.643,11.41,.075,.04,bronze)
    box(m,5.85,-.096,s*2.638,11.39,.032,.043,steel)
    box(m,5.85,.208,s*2.15,10.3,.024,.06,copper)
    for(const x of [1.15,9.86]){
      box(m,x,-.001,s*2.672,1.21,.28,.095,shadow)
      box(m,x,.021,s*2.725,.74,.059,.018,amber)
    }
  }
  box(m,0,0,0,.88,.5,postZ*2,shadow)
  box(m,-.435,.01,0,.092,.412,postZ*2-.77,copper)
  box(m,-.49,-.004,0,.044,.322,postZ*2-.726,steel)
  box(m,-.482,.219,0,.046,.056,postZ*2-.81,glint)
  box(m,-.5,-.171,0,.028,.04,postZ*2-.79,bronze)
  for(const s of [-1,1]){
   box(m,-.52,0,s*1.58,.027,.238,1.33,inset)
   box(m,-.538,0,s*1.58,.012,.173,1.22,wine)
  }
  if(floor){
    for(const s of [-1,1]){
      box(m,-.56,0,s*1.82,.123,.219,.75,shadow)
      box(m,-.625,.014,s*1.82,.024,.078,.56,amber)
    }
  }else{
    box(m,-.533,0,0,.105,.58,1.69,bronze)
    box(m,-.596,0,0,.062,.494,1.55,inset)
    lamp(m,-.642,0,0,1.09)
  }
  const o=batch(m,'RACK_DECK')
  if(floor){for(const s of [-1,1])glow(o,-.669,0,s*1.82,1.81,.86,.5)}
  else glow(o,-.711,0,0,3.65,1.85,.60)
  return o
 }
 const deck=platform(false),plinth=platform(true)
 function saddle(){
  const m=new T.Group()
  for(const [x,h] of [[1.46,.224],[7.89,.44]]){
    slab(m,x,.209+h/2,0,.74,h,1.52,.1,rubber)
    box(m,x,.25,0,.84,.079,1.64,bronze)
    for(const s of [-1,1]){
     box(m,x,.34,s*.78,.47,.189,.147,copper)
     box(m,x,.454,s*.78,.39,.04,.117,jet)
    }
  }
  return batch(m)
 }
 const clamp=saddle()
 function mount(parent,source,x,y,z,name){
  const part=source.clone();part.position.set(x,y,z);part.name=name;parent.add(part);return part
 }
 // Each platform brings its own pair of rear supports. The lower posts and
 // empty base stay in place throughout the loading sequence.
 const feet=new T.Group(),brace=new T.Group()
 for(const sign of [-1,1]){
   const z=sign*2.45
   slab(feet,9.68,.13,z,.947,.26,.73,.082,steel)
   slab(feet,9.68,baseH,z,.72,.29,.47,.064,copper)
   slab(brace,9.68,-step/2,z,.54,step,.34,.06,jet)
   box(brace,9.68,-step/2,z+.162*sign,.3,step,.042,wine)
   slab(brace,9.68,0,z,.72,.29,.47,.064,copper)
 }
 plinth.add(batch(feet).translateY(-baseH))
 deck.add(batch(brace))
 const frames=[],racks=new T.Group()
 racks.name="Launch racks"
 scene.add(racks)
 for(let lane=0;lane<4;lane++)for(let bay=0;bay<n;bay++){
  const count=inventory[lane][bay],root=new T.Group()
  const x=near+bay*spacing,z=lanes[lane]
  racks.add(root);root.position.set(x,0,z)
  root.name='Row '+(lane+1)+' · Bay '+(bay+1)
  const posts=[],decks=[],ships=[]
  wash(root,5.2,.011,0,19,10.5,.88)
  wash(root,4,.016,0,15.4,8.11,.89)
  for(const sign of [-1,1]){
   const z=sign*postZ
   posts.push(mount(root,post,0,0,z,'Upright'))
   wash(root,0,.027,z,4.8,2.8,.97)
   wash(root,.12,.028,z,2.45,2.18,.9)
  }
  decks.push(mount(root,plinth,0,baseH,0,'Base plate'))
  for(let k=0;k<3;k++){
    const y=baseH+step*k
    const hull=mount(root,ship,6.04,y+.433,0,'Ship '+(k+1))
    mount(hull,clamp,-6.04,-.433,0,'Cradle')
    wash(hull,-2.04,-.192,0,11.5,5,.96)
    const cover=mount(root,deck,0,y+step,0,'Platform '+(k+1))
    hull.userData.rackPart=cover.userData.rackPart=true
    hull.visible=cover.visible=k<count
    ships.push(hull)
    decks.push(cover)
  }
  for(const s of [-1,1])wash(root,-.75,.038,s*1.82,3.75,2.61,.42,0xff7b22,1.85)
  frames.push({root,x,z,bay,lane,initial:count,count,capped:count,posts,decks,ships})
 }


 const materials={jet,shadow,edge,steel,copper,bronze,glint,red,wine,inset,rubber,amber,hot,ember,iris}
 const tools={T,box,slab,batch,glow,wash,lamp,mount,materials}
 const floor=makeFloor({...tools,lanes,near,spacing,back:217,shipBox:new T.Box3().setFromObject(ship,true)})
 scene.add(floor.root)
 const hall=buildHall({lanes,glow})
 const arrivalRoot=new T.Group()
 arrivalRoot.name='Command overlook'
 const arrival=buildArrival({...tools,root:arrivalRoot})
 const serviceRoot=new T.Group()
 serviceRoot.name='Hangar service equipment'
 const service=buildServiceProps({...tools,root:serviceRoot})
 hall.add(arrivalRoot,serviceRoot)
 scene.add(hall)
 scene.updateMatrixWorld(true)
 const collision=vaultCollision({getY,frames,lanes,pitX:floor.pitX,arrival,service,hall,floorRoot:floor.root})
 const handling=makeHoists({...tools,lanes,ship,clamp,pitX:floor.pitX,frames})
 const air=addLight(hall)
 const updateBatches=consolidate(scene)
 scene.add(handling.root)
 const range=collision.range
 collision.range=(origin,dir,distance,pad,out)=>handling.limit(origin,dir,range(origin,dir,distance,pad,out),pad,out)
 function render(renderer,cam,draw){
   updateBatches(cam)
   const shadow=renderer.shadowMap.enabled
   renderer.shadowMap.enabled=false
   try{draw()}finally{renderer.shadowMap.enabled=shadow}
 }
 return {scene,render,drift:air,advance:handling.advance,fell:handling.fell,...collision}
}
