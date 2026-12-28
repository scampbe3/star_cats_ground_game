const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const es=require('esbuild')
const assert=require('node:assert/strict')
const {Ray,Vector3}=require('three')
const source=es.buildSync({entryPoints:[path.join(__dirname,'highland-plan.js')],bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const map={};Function('module',source)(map)
const {station,highlandGround,trailLength,soil}=map.exports
// Each cut cell must still fill its square. Probe both the corners and
// the interiors to catch small cracks at a return or missing strips.
for(const faces of soil.rim.cells.values()){
 let area=0
 for(const {p,q,r,det} of faces){
   area-=det
   assert.ok(Math.abs(highlandGround(p.x,p.z)-p.y)<.001)
   const y=highlandGround((p.x+q.x+r.x)/3,(p.z+q.z+r.z)/3)
   assert.ok(Math.abs(y-(p.y+q.y+r.y)/3)<.001)
 }
 assert.ok(Math.abs(area-2)<.00001)
}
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
// The second layer runs the full length of the windward face, under
// the lip. Check what is actually drawn against live terrain contact.
async function cliffBeds(page){
 const lines=soil.rim.shoreline()
 assert.equal(lines.length,1)
 const crest=lines[0].map(({x,y,z})=>[x,y,z])
 await page.evaluate(crest=>{
   const mesh=qa.state.scene.children.find(m=>m.name.endsWith('Fern Trail cliffs'))
   const pos=mesh.geometry.attributes.position
   const hits=new Set()
   for(const [x,y,z] of crest){
     if(Math.abs(qa.ground(x,z)-y)>.002)throw Error('Buried rock over the rim at '+[x,z])
   }
   // Sample just seaward of the chalk. Allow for the buried ends
   // and the sharp coves where a column spans an inward notch.
   let length=0,covered=0
   for(let i=1;i<crest.length;i++){
     const [x,y,z]=crest[i-1],[u,v,w]=crest[i],d=Math.hypot(u-x,w-z)
     if(!d)continue
     length+=d
     const h=qa.ground((x+u)/2-.085*(w-z)/d,(z+w)/2+.085*(u-x)/d)
     if(h>(y+v)/2-.85)covered+=d
   }
   if(covered<length*.96)throw Error('Bare strip beneath the limestone')
   // Compare the waterline to the dry grey face in linear colour.
   // The dark submerged course must not start above the surf.
   const color=mesh.geometry.attributes.color
   let wet=0,dry=0,nWet=0,nDry=0
   for(let i=0;i<pos.count;i++){
     const y=pos.getY(i)
     if(y===-14){wet+=color.getY(i);nWet++}
     if(y>-14){dry+=color.getY(i);nDry++}
   }
   if(!nWet||!nDry||wet/nWet<.6*dry/nDry)throw Error('Missing or dark tide line')
   for(let i=0;i<pos.count;i+=3){
     const dx=pos.getX(i+1)-pos.getX(i),dz=pos.getZ(i+1)-pos.getZ(i)
     const ux=pos.getX(i+2)-pos.getX(i),uz=pos.getZ(i+2)-pos.getZ(i)
     const det=dx*uz-dz*ux
     if(det<0)throw Error('Folded cliff at triangle '+i/3)
     if(det<.00001)continue // Vertical tide line
     const x=pos.getX(i)+(dx+ux)/3,z=pos.getZ(i)+(dz+uz)/3
     const y=(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3
     const diff=qa.ground(x,z)-y
     if(diff<-.001)throw Error('Missing cliff contact at '+[x,y,z])
     if(Math.abs(diff)<.001&&y>0)hits.add(x<235?'summit':z< -678?'upper':x>355?'middle':'lower')
   }
   if(hits.size!==4)throw Error('Incomplete trail cliffs')
 },crest)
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
// The natural shelf still frames the entrance. Only the hull should
// cover the former spring. Check its collision separately on the walk in.
async function grottoRoof(page){
 const faces=await page.evaluate(()=>{
   const {scene}=qa.state
   const find=name=>scene.getObjectByName('Highland · '+name).geometry.attributes.position
   const a=find('spring limestone'),out=[]
   // Compare the same foliage on both sides of the final bend. Drying
   // starts after the cabin, with a surviving green pocket on the inside.
   let fresh=0,shelter=0,exposed=0,spent=0
   for(const m of scene.children){
     if(!['Highland · mountain meadow','Highland · grotto and hanging gardens','Highland · maidenhair beds'].includes(m.name))continue
     const {position:p,exposure}=m.geometry.attributes
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),z=p.getZ(i),d=exposure?.getX(i)||0
       if(x>=342&&d>0)throw Error('Wilt reached the cabin garden')
       if(z>-680)continue
       if(x>345&&!d)fresh++
       if(Math.abs(x-298)<2){
         if(Math.abs(z+687)<2&&d<.38)shelter++
         if(z< -695&&d>.46)exposed++
       }
       if(x<242&&d>.94)spent++
     }
   }
   if(!fresh||!shelter||!exposed||!spent)throw Error('Missing vegetation transition '+[fresh,shelter,exposed,spent])
   for(const name of ['spring limestone','balcony snags']){
     const p=find(name)
     if(!p.count||!p.array.every(Number.isFinite))throw Error('Invalid geometry in '+name)
   }
   if(scene.getObjectByName('Highland · spring fig and grove')||
      scene.getObjectByName('Highland · sunlit spring'))throw Error('Old grove or water still present')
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
   assert.equal(height(x,z),Infinity,'Stone over the approach to the gate at '+[x,z])
 for(const x of [196,201,205])
   assert.ok(height(x,-671)<110,'Missing rear shelf at '+x)
}
function route(pathPoints){
 const {hypot,atan2,abs}=Math,rows=[],stops=[]
 for(const hz of [30,60,120]){
   // From the menu the initial heading must clear the rim boulder and
   // reach the door without steering, jumping or fading out the player.
   document.getElementById('grotto').click()
   qa.keys.KeyW=true
   for(let i=0;i<11*hz;i++){
     qa.movePlayer(1/hz)
     if(qa.state.g.heroOpacity<.99)throw Error(hz+' Hz camera blocked on approach')
   }
   const end=qa.state.player.root.position
   if(abs(end.x-199.5)>1||abs(end.z+671.13)>.15)throw Error(hz+' Hz menu approach stopped at '+end.toArray())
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
   // Pass the balcony boulder on the inland side.
   walk(228.74,-701.72,84.51);walk(227.75,-702.62)
   walk(226,-705);walk(219,-705.9);walk(208,-705.9);walk(202,-706)
   const ray=(x,y,z,dx,dy,dz)=>qa.range(p.clone().set(x,y,z),p.clone().set(dx,dy,dz),20)
   check(ray(208.7,qa.ground(208.7,-709.5)+.55,-711.5,0,0,1)>3,'former stump site clear')
   for(const [x,z,standing] of [[215.5,-720.4,true],[192.1,-698.55,false]]){
     const probe=h=>ray(x,qa.ground(x,z)+h,z-2,0,0,1)
     const d=probe(.55)
     check(d>1&&d<2.5,'balcony trunk at '+[x,z])
     check((probe(1.65)<2.5)===standing,'balcony trunk height at '+[x,z])
   }
   // Cross the dry bed, step onto the deck, and walk into the sealed gate.
   const {cam,scene}=qa.state,scan=scene.getObjectByName('Crosscut · threshold scan')
   function scanAt(t,active){
     qa.animate(t,cam,qa.doors,g.spareCell,p)
     check(scan.children.some(m=>m.visible)===active,'threshold scan at '+t)
     return scan.position.y
   }
   walk(202,-694);walk(198,-690);scanAt(0,false);walk(197,-684)
   check(qa.waterAt(p.x,p.z)<p.y,'water in dry bed')
   walk(199.5,-678);scanAt(2,false);walk(199.5,-674,84.075)
   // Proximity alone leaves both the gate and scanner idle.
   scanAt(3.5,false);scanAt(5.75,false)
   check(document.getElementById('ladder').textContent.includes('enter temple'),'temple interaction')
   const ceiling=ray(199.5,85,-674,0,1,0)
   check(ceiling>2.5&&ceiling<4.2,'roof clearance '+ceiling)
   const gate=ray(199.5,85,-677,0,0,1)
   check(gate>6&&gate<6.8,'gate ray '+gate)
   g.yaw=Math.PI;keys.KeyW=true;tick(hz)
   keys.KeyW=false;tick(.31*hz)
   check(g.grounded&&abs(p.z-(-677+gate-.47))<.05&&abs(p.y-84.075)<.02,'gate stop')
   check(g.heroOpacity>.99&&g.viewLength>3,'camera facing the gate')
   // Passing through the interaction zone again still requires E.
   scanAt(7.5,false);scanAt(9.5,false)
   walk(199.5,-678);walk(197,-684);walk(198,-690);scanAt(12,false)
   walk(199.5,-678);scanAt(15,false);scanAt(17,false)
   walk(202,-694);scanAt(20,false);walk(202,-706)
   const ascentJumps=jumps
   walk(208,-705.9);walk(219,-705.9);walk(228,-705.4);walk(228,-703.58);walk(230.45,-703.58,84.51)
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
   // Run straight at the stone lip on the low, middle and upper trail,
   // the cabin shoulder and the summit. A jump can still clear the lip.
   for(const [x,z,yaw] of [[319.78,-512.72,Math.PI],[378.37,-629.36,-Math.PI/2],
     [366.42,-698.85,0],[251.25,-710.15,0],[204,-717.9,0]]){
     p.set(x,qa.ground(x,z),z)
     g.floor=p.y;g.velocity.set(0,0,0);g.speedY=0;g.grounded=true;g.yaw=yaw
     keys.KeyW=keys.ShiftLeft=true;tick(.9*hz)
     stops.push([hz,p.x,p.z])
     check(g.grounded&&abs(p.y-qa.ground(p.x,p.z))<.01,'limestone stop '+[x,z])
     keys.ShiftLeft=keys.KeyW=false
   }
   g.jumpQueue=.14;keys.KeyW=true;tick(.48*hz)
   check(p.z< -720.4&&p.y>85,'jump clear of rim')
   keys.KeyW=false
   rows.push({hz,frames,rim:true,cabin:true,ascentJumps,descentJumps:jumps-ascentJumps,wallShelf:true,balcony:true,gate:true,scan:true,recovery:true})
 }
 return {rows,stops}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const p=await b.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(pathToFileURL(path.resolve(__dirname,'test.html')).href+'?mute=1')
   await p.waitForFunction(()=>window.ok&&window.qa)
   await cliffBeds(p)
   await archRoof(p)
   await grottoRoof(p)
   const {rows,stops}=await p.evaluate(route,pathPoints)
   for(const [hz,x,z] of stops){
     const d=soil.rim.clearance(x,z)
     assert.ok(d>=.89&&d<1.1,hz+' Hz rim clearance '+d+' at '+[x,z])
   }
   console.table(rows)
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
