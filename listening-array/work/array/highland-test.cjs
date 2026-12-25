const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const es=require('esbuild')
const assert=require('node:assert/strict')
const {Ray,Vector3}=require('three')
const source=es.buildSync({entryPoints:[path.join(__dirname,'highland-plan.js')],bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const map={};Function('module',source)(map)
const {station,highlandGround,trailLength}=map.exports
assert.ok(trailLength>395&&trailLength<460)
const pathPoints=[]
for(let a=3;a<=401;a+=3){
 const {x,z}=station(a)
 pathPoints.push([x,z])
 for(let j=-1.4;j<=1.4;j+=.4){
   const {x,z}=station(a,j)
   const h=highlandGround(x,z)
   assert.ok(Math.hypot(highlandGround(x+.5,z)-h,highlandGround(x,z+.5)-h)<.5,'Trail gradient')
 }
}
// Cast up from the trail into the actual mesh. A hit on the grassy
// crown above a hollow block must not pass as a solid underside.
async function archRoof(page){
 const faces=await page.evaluate(()=>{
   const a=qa.state.scene.getObjectByName('Highland · scattered boulders').geometry.attributes.position
   const result=[]
   for(let i=0;i<a.count;i+=3){
     if(Math.abs(a.getX(i)-377)>18||Math.abs(a.getZ(i)+602)>9)continue
     result.push(Array.from(a.array.subarray(i*3,i*3+9)))
   }
   return result
 })
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
 for(const [x,z,base] of [[374.6,-602,52.53],[377,-600,55.2],[378,-603,55.2],[381,-601,53.14]]){
   const ray=new Ray(new Vector3(x,47,z),new Vector3(0,1,0))
   let y=Infinity
   for(const tri of faces)
     if(ray.intersectTriangle(a.fromArray(tri),b.fromArray(tri,3),c.fromArray(tri,6),false,hit))y=Math.min(y,hit.y)
   assert.ok(Math.abs(y-base)<.74,'Exposed underside at '+[x,z]+' first hit '+y)
 }
}
// Shoot upward through the old lintel, the centre of the eye and the
// back of the overhang. Inspect the stone alone, since the tree itself
// casts a canopy over the open space.
async function springRoof(page){
 const faces=await page.evaluate(()=>{
   const {scene}=qa.state
   const find=name=>scene.getObjectByName('Highland · '+name).geometry.attributes.position
   const a=find('spring limestone'),out=[]
   for(const name of ['spring limestone','spring fig and grove','fig leaves']){
     const p=find(name)
     if(!p.count||!p.array.every(Number.isFinite))throw Error('Invalid geometry in '+name)
   }
   for(let i=0;i<a.count;i+=3){
     if(Math.max(a.getY(i),a.getY(i+1),a.getY(i+2))<96)continue
     out.push(...a.array.subarray(i*3,i*3+9))
   }
   return out
 })
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
 const height=(x,z)=>{
   const ray=new Ray(new Vector3(x,96,z),new Vector3(0,1,0))
   let y=Infinity
   for(let i=0;i<faces.length;i+=9){
     if(ray.intersectTriangle(a.fromArray(faces,i),b.fromArray(faces,i+3),c.fromArray(faces,i+6),false,hit))y=Math.min(y,hit.y)
   }
   return y
 }
 for(let x=195;x<=207;x+=2)for(let z=-704;z<=-680;z+=2)
   assert.equal(height(x,z),Infinity,'Stone over the approach to the fig at '+[x,z])
 for(const x of [196,201,205])
   assert.ok(height(x,-671)<110,'Missing rear shelf at '+x)
}
function route(pathPoints){
 const {hypot,atan2,abs}=Math,rows=[]
 for(const hz of [30,60,120]){
   qa.start(0)
   const {g,player}=qa.state,p=player.root.position,keys=qa.keys
   p.set(231,17.56,-527);g.floor=p.y
   let frames=0,jumps=0
   function tick(n=1){for(let i=0;i<n;i++){qa.movePlayer(1/hz);frames++}}
   function check(ok,msg){
     if(!ok)throw Error(hz+' Hz '+msg+' at '+p.toArray().map(v=>v.toFixed(3)).join(' '))
   }
   function walk(x,z,y,through=false){
     const d=()=>hypot(x-p.x,z-p.z)
     g.yaw=atan2(p.x-x,p.z-z)
     keys.KeyW=true
     for(let i=0;d()>.23&&i<12*hz;i++){g.yaw=atan2(p.x-x,p.z-z);tick()}
     if(!through){keys.KeyW=false;tick(.31*hz)}
     check(g.grounded&&d()<.49&&abs(p.y-(y??qa.ground(p.x,p.z)))<.086,'walk '+[x,z])
   }
   function jump(x,z,y,count=2){
     jumps++;g.jumpQueue=.14;keys.KeyW=true
     for(let i=0;i<2*hz;i++){
       if(hypot(x-p.x,z-p.z)<.31)keys.KeyW=false
       if(count===2&&i===Math.round(.33*hz))g.jumpQueue=.14
       if(keys.KeyW)g.yaw=atan2(p.x-x,p.z-z)
       tick()
       if(g.grounded)break
     }
     keys.KeyW=false;tick(.38*hz)
     check(g.grounded&&abs(p.y-y)<.09&&hypot(x-p.x,z-p.z)<1.85,'jump '+[x,z,y])
   }
   tick(hz*.2)
   // Cross the resurfaced junction diagonally, then check the last
   // lookout pier and the returned island paving against the trail.
   walk(237,-522,17.68);walk(241,-524);walk(244,-527.7)
   walk(238,-528.8);walk(231,-527)
   for(const [i,[x,z]] of pathPoints.entries()){
     walk(x,z,null,true)
     if(i!==98)continue // 297 m up the trail, at the cabin turn.
     const turn=[[350,-678],[352,-681.5],[355.8,-684],[359,-687.24],[359,-689.58,62.35],[359,-693,62.35]]
     for(const point of turn)walk(...point)
     walk(355,-693,62.35)
     walk(355,-695,62.35)
     // Both openings have a raised sash and a solid sill. Keep the
     // kitchen screen closed and the rear and eastern sightlines clear.
     const ray=(x,y,z,u,v,w)=>qa.range(p.clone().set(x,y,z),p.clone().set(u,v,w),6)
     check(abs(ray(354.55,64.6,-695,0,0,-1)-2.47)<.02,'cabin rear')
     check(abs(ray(357,64.5,-694,-1,0,0)-4.99)<.02,'kitchen screen')
     for(const y of [63.52,64.14,64.58]){
       check(ray(358.46,y,-695,0,0,-1)===6,'rear window')
       check(ray(357,y,-694,1,0,0)===6,'east window')
     }
     for(const y of [63.28,64.91]){
       check(abs(ray(357.57,y,-695,0,0,-1)-(y<64?2.335:2.58))<.02,'rear frame')
       check(abs(ray(357,y,-694,1,0,0)-(y<64?4.87:5.115))<.02,'east frame')
     }
     check(abs(ray(355,62.9,-695,-1,0,0)-1.21)<.02,'bunk')
     check(abs(ray(356,63,-695,0,0,-1)-1.45)<.02,'radio bench')
     for(const point of turn.reverse()){
       walk(...point)
       if(point[1]!==-687.24)continue
       // Walk the old notch in both directions and cross its outer rim.
       for(const [u,v] of [[366,-684],[366,-678],[362,-680],[362,-685],[369,-681],[359,-687.24]])walk(u,v)
       for(let u=360;u<=369;u++)for(let v=-685;v<=-679;v++){
         const h=qa.ground(u,v)
         check(h>60&&h<62.15&&hypot(qa.ground(u-.5,v)-h,qa.ground(u,v+.5)-h)<.26,'yard at '+[u,v])
       }
     }
     walk(x,z)
   }
   walk(260.41,-701.94)
   jump(257,-702.05,77.38,1)
   walk(255.82,-702.5,77.38)
   jump(252.2,-704.28,79.12)
   // Walk inland on the exposed bedding plane, beyond the old pillar.
   walk(252.2,-699,79.56);walk(252.2,-704.28,79.12)
   walk(250.94,-703.47,79.12)
   jump(247.1,-701.39,80.64)
   walk(245.88,-700.72,80.64)
   jump(242.3,-698.73,82.27)
   walk(241,-699.52,82.27)
   jump(237.2,-701.13,83.25)
   walk(235.64,-701.33,83.25)
   jump(230.66,-701.5,84.51)
   // Round the clipped shoulder of the grey wall, then cross the former
   // tree position on the way to the spring.
   walk(228.74,-701.72,84.51);walk(227.75,-702.62)
   walk(226,-705);walk(212,-705.4);walk(202,-706)
   for(const x of [195,201,207])for(const z of [-701,-697,-693,-688]){
     check(qa.range(p.clone().set(x,97.8,z),p.clone().set(0,1,0),27)===27,'old roof collision at '+[x,z])
   }
   walk(202,-694);walk(198,-690);walk(197,-684)
   check(qa.waterAt(p.x,p.z)>p.y,'spring water contact')
   walk(198,-690);walk(202,-694);walk(202,-706)
   const ascentJumps=jumps
   walk(212,-705.4);walk(228,-705.4);walk(228,-703.58);walk(230.45,-703.58,84.51)
   walk(231.86,-701.43,84.51)
   jump(237.2,-701.13,83.25)
   walk(238.58,-700.42,83.25)
   jump(242.3,-698.73,82.27)
   walk(243.65,-699.46,82.27)
   jump(247.1,-701.39,80.64)
   walk(248.57,-702.26,80.64)
   jump(252.2,-704.28,79.12)
   walk(253.56,-703.5,79.12)
   jump(257,-702.05,77.38)
   walk(258.24,-701.97,77.38)
   jump(261.58,-701.62,76.4,1)
   for(let a=pathPoints.length-1;a>=0;a--)walk(...pathPoints[a],null,true)
   walk(230,-527,17.56)
   // A miss leaves a traversable shelf below the boulders. A sea-side
   // drop respawns at the last safe patch, not back on Research Island.
   p.set(244,76.4,-706);g.floor=p.y
   tick(hz*.3);walk(258,-707);walk(262,-702);walk(265,-701)
   p.set(279,-14,-723)
   tick(1)
   check(abs(p.x-265)<1&&p.y>75,'ridge recovery')
   rows.push({hz,frames,cabin:true,ascentJumps,descentJumps:jumps-ascentJumps,wallShelf:true,balcony:true,grotto:true,recovery:true})
 }
 return rows
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const p=await b.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(pathToFileURL(path.resolve(__dirname,'test.html')).href+'?mute=1')
   await p.waitForFunction(()=>window.ok&&window.qa)
   await archRoof(p)
   await springRoof(p)
   console.table(await p.evaluate(route,pathPoints))
   const visible=await p.evaluate(()=>{
     const {scene,cam}=qa.state
     const shore=scene.children.filter(m=>m.userData.lowerCoast)
     const island=scene.getObjectByName('island-wall')
     // A walk around the balcony rim and a return to the menu must
     // both restore the geometry that is hidden behind the mountain.
     function cameraAt(x,z,y){
       cam.position.set(x,y,z)
       qa.animate(1,cam,qa.doors)
       return [island,...shore].map(m=>m.visible)
     }
     const walls=scene.getObjectByName('ridgeHouse-wall')
     const kit=scene.getObjectByName('ridgeProps-iron')
     const visibility=[cameraAt(202,-704,87),cameraAt(182,-713,88),
       cameraAt(262,-701,78),cameraAt(193,-461,2)]
     if(walls.visible||kit.visible)throw Error('Distant cabin still rendering')
     cameraAt(320,-700,70)
     if(!walls.visible||!kit.visible)throw Error('Cabin missing from trail')
     return visibility
   })
   const on=[true,true,true,true],off=on.map(()=>false)
   assert.deepEqual(visible,[off,on,off,on])
   assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
