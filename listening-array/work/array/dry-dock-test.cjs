// Run against array/test.html. The dry dock is a standalone test start.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function trips(){
 const {abs,hypot,atan2}=Math
 const p=qa.state.player.root.position
 const dock=()=>qa.state.scene.children.find(o=>o.name==='Crosscut · Dry Dock')
 const daylight=document.getElementById('daylight')
 const click=id=>document.getElementById(id).click()
 const press=code=>{
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))
 }
 let hz=60,ms=performance.now()
 const check=(ok,why)=>{
   if(!ok)throw Error(why+' at '+hz+' Hz near '+p.toArray().map(v=>v.toFixed(3)).join(', '))
 }
 const draw=()=>qa.frame(ms+=1000/hz)
 const tick=()=>qa.movePlayer(1/hz)
 const deck=()=>qa.state.g.inDryDock&&qa.state.g.grounded&&abs(p.y-210)<.02
 function arrival(){
   draw()
   check(qa.state.mode==='play'&&deck()&&hypot(p.x-409.7,p.z+708.504)<.1,'Wrong dock start')
   check(dock()?.visible,'Missing dry dock scene')
   check(daylight.hidden,'Outdoor controls still enabled in dock')
 }
 function walk(x,z){
   x+=414;z-=750
   qa.keys.KeyW=true
   for(let i=0;hypot(p.x-x,p.z-z)>.16;i++){
     check(i<8*hz,'Blocked on route to '+[x,z])
     qa.state.g.yaw=atan2(p.x-x,p.z-z)
     tick()
     check(deck(),'Lost walkway footing')
   }
   qa.keys.KeyW=false
 }
 function outAndBack(route){
   for(const point of route)walk(...point)
   for(let i=route.length-2;i>=0;i--)walk(...route[i])
 }
 function fall(key,z){
   walk(0,z)
   qa.state.g.yaw=0
   qa.keys[key]=true
   for(let i=0;i<2*hz&&p.y>209;i++)tick()
   qa.keys[key]=false
   check(p.y<=209&&abs(p.z+750-z)<.6&&((key==='KeyA')===(p.x<414)),'Missed pit '+[key,z])
   let low=p.y
   for(let i=0;i<2*hz&&!deck();i++){tick();low=Math.min(low,p.y)}
   // The central strip flares toward the outer aprons.
   const limit=abs(z)>20?2.1:1.8
   check(low<205&&deck()&&hypot(p.x-414,p.z+750-z)<limit,'Failed pit recovery '+[key,z])
   for(let i=0;i<hz/2;i++)tick()
   check(deck(),'Recovered onto unstable ground')
   return +low.toFixed(2)
 }
 function stopAt(name,z,yaw=0){
   qa.state.g.yaw=yaw
   qa.keys.KeyW=true
   let stop
   for(let i=0;i<hz;i++){
     tick()
     check(deck(),'Lost footing at '+name)
     if(i===hz/2)stop=p.z+750
     if(i>=hz/2)check(abs(stop-z)<.35&&abs(p.z+750-stop)<.01,'Failed to stop at '+name)
   }
   qa.keys.KeyW=false
   return +stop.toFixed(2)
 }
 function crossShip(x,h){
   walk(0,26);walk(x,26)
   const g=qa.state.g
   // The straight rims clear both sides of the hull by over five metres.
   // Sprint across each gap and tap the boots near the top of the jump.
   function jump(sign,edge,top){
     g.yaw=sign===1?0:Math.PI
     qa.keys.KeyW=qa.keys.ShiftLeft=true
     for(let j=0;sign*(p.z+750-14)>edge;j++){
       check(j<hz&&g.grounded,'Lost footing before launch at '+edge)
       tick()
     }
     press('Space')
     tick()
     check(!g.grounded&&g.speedY>0,'Missed takeoff at '+edge)
     for(let j=0;j<hz&&g.speedY>.5;j++)tick()
     press('Space')
     for(let j=0;j<2*hz&&!g.grounded;j++)tick()
     qa.keys.KeyW=qa.keys.ShiftLeft=false
     check(g.grounded&&abs(p.y-210-top)<.025,'Missed ship crossing at '+edge)
   }
   for(const sign of [1,-1]){
     jump(sign,9.15,h)
     jump(sign,-2,0)
     walk(x,14-sign*12)
   }
   // Miss the exit jump. Recovery should use the approach deck,
   // never the plating in midair above the pit.
   jump(1,9.15,h)
   qa.keys.KeyW=true
   for(let i=0;i<3*hz&&p.z+750>10.4;i++)tick()
   qa.keys.KeyW=false
   let lowest=p.y
   for(let i=0;i<2*hz&&!deck();i++){tick();lowest=Math.min(lowest,p.y)}
   check(lowest<205&&deck()&&abs(p.x-414-x)<.2&&p.z+750>23.4,'Failed recovery from hull')
   walk(x,26);walk(0,26)
 }
 function rearDeck(){
   // Continue along the far causeway to the recessed gate.
   walk(0,-14.7);walk(0,-23);walk(0,-37.82)
   const gate=stopAt('rear gate',-38.3)
   // The angled wall now closes the side bay. Turn back on its apron.
   outAndBack([[0,-26.5],[15,-26.5],[23,-23.5],[32,-20],[40.53,-19.78]])
   // Walk through the delivery aisle and up to the coolant skid. Back
   // out to approach the repair stand from the apron beside the pump.
   walk(0,-26.5);walk(-14.75,-26.5);walk(-14.24,-30.3)
   const coolant=stopAt('coolant skid',-31.12,.21)
   walk(-14.75,-26.5);walk(-16,-26.5);walk(-20.2,-25.8)
   const stand=stopAt('repair stand',-26.32)
   walk(-20.2,-25.8);walk(0,-25.8)
   // Follow the open cross aisle between the two rows of ships.
   walk(0,-14.7);walk(0,-4.1);walk(-14.3,-4.1);walk(-30,-4.1)
   // The gap between the spare drive and the magazine leads across the port apron.
   outAndBack([[-30,-4.1],[-30,0],[-39,0],[-39,-16]])
   walk(-30,-3);walk(-30,8);walk(-30,3.6)
   walk(-14.3,3.6);walk(0,3.6);walk(19.2,3.6);walk(41,3.6)
   walk(41,8);walk(41,-3);walk(41,-4.1)
   walk(19.2,-4.1);walk(14,-4.1)
   // Both center lanes should be completely open.
   walk(14,-.48);walk(9.95,-.48);walk(9.95,-3.4);walk(6,-3.4);walk(0,-4.1)
   return {gate,stand,coolant}
 }

 click('drydock')
 arrival()
 // Sample above the ship to isolate the roof from the hull and piston.
 const up=p.clone().set(0,1,0)
 const across=p.clone().set(-1,0,0)
 const roofAt=(x,z)=>qa.range(p.clone().set(414+x,225,-750+z),up,32)
 for(const x of [-6,6])for(const z of [-17,17]){
   check(abs(roofAt(x,z)-27.84)<.04,'Ceiling shaft at '+[x,z,roofAt(x,z)])
 }
 for(const [x,z] of [[0,0],[15,0],[-14,24],[0,-12]]){
   check(abs(roofAt(x,z)-4.84)<.03,'Roof misses walkway at '+[x,z])
 }
 check(!dock().getObjectByProperty('isReflector',true),'Reflective deck')
 const down=p.clone().set(0,-1,0)
 for(const x of [-6,6])for(const z of [-17,17]){
   check(abs(qa.range(p.clone().set(414+x,211.1,-750+z),down,30)-24.1)<.02,'Pit depth at '+[x,z])
 }
 const depth=(x,y,z,dir,dist)=>qa.range(p.clone().set(414+x,210+y,-750+z),dir,dist)
 // Only the rear gate is recessed. Probe across the former side opening.
 check(abs(depth(-.337,1.25,-30.776,p.clone().set(0,0,-1),10)-7.905)<.18,'Rear gate recess')
 const yaw=-.74302,ray=p.clone().set(-Math.sin(yaw),0,-Math.cos(yaw))
 for(const u of [-2,0,2]){
   const x=43.239-7*ray.x-u*ray.z,z=-22.722-7*ray.z+u*ray.x
   check(abs(depth(x,1.25,z,ray,10)-5.5)<.2,'Continuous side wall')
 }
 // Probe above the 4.56 m spare fins. The angled walls use stepped colliders.
 const outward=across.clone().negate()
 // Probe each wall while its trolley is at the far end of the rail.
 for(const z of [10,11,13,15,17,19,21]){
   qa.dock.seek(0)
   const l=depth(-25.83,5,z,across,32)
   qa.dock.seek(34)
   const r=depth(26.73,5,z,outward,32)
   check(l<32&&abs(l-r)<.26&&(z!==11||l>20.5),'Unequal outer aisles at '+[z,l,r])
 }
 qa.dock.seek(0)
 for(const sign of [-1,1]){
   check(depth(41,7,sign*3.96,outward,10)>6,'Old pier still present')
   check(abs(depth(41,9.5,sign*3.96,outward,10)-.6)<.07,'Missing rail')
   check(abs(depth(41,1,sign*2.25,outward,10)-2.04)<.05,'Winch centered under rail')
 }
 for(const [x,z,d] of [[-30,11.6,9.27],[-30,4.68,1.64],[-39,-1.65,3.06],[-30,-4.78,1.38],[-39,-13.1,1.54],[-30,-13.67,3.65]]){
   check(abs(depth(x,1,z,across,16)-d)<.2,'Port equipment at '+[x,z])
 }
 // No deck fingers or invisible footing left at the former pinches.
 for(const x of [-13.65,14.55])for(const z of [7.5,20.5])for(const side of [-1,1]){
   check(abs(depth(x,1.1,z*side,down,30)-24.1)<.02,'Obstructed well at '+[x,z*side])
 }
 const weldCounts=[[0,0,0,0],[0,0,0,0]]
 dock().traverse(o=>{
   if(o.name==='Crosscut · weld sparks')weldCounts[+o.userData.upper][o.userData.bay]++
 })
 for(const counts of weldCounts)check(counts.join(',')==='4,3,1,2','Wrong number of welders per bay: '+counts)
 for(const [x,z,seat] of [[-13.65,14,-1.53],[14.55,14,-1.58],[-13.65,-14,5.344],[14.55,-14,2.72]]){
   for(const u of [-8.9,7.15]){
     const d=depth(x+u*.55,seat-1.8,z+2,p.clone().set(0,0,-1),4)
     check(abs(d-1.26)<.04,'Missing centerline support at '+[x,z,u])
   }
   check(depth(x,seat-1.8,z+2,p.clone().set(0,0,-1),4)===4,'Extra middle support')
 }
 const forward=p.clone().set(0,0,-1)
 // Stay between the paired torch heads when probing the cabin cover.
 for(const x of [11.62,16.96]){
   const cover=depth(x,1,18,forward,8)
   check(cover>2.35&&cover<3,'Missing cover at '+x)
   check(depth(x,1.69,18,forward,8)===8,'Blocked high shot at '+x)
 }
 check(depth(14.55,.76,18,forward,8)===8,'Blocked gap between cowls')
 const line=qa.dock
 const at=t=>{line.seek(t);return line.state}
 // Verify the installed shape in both high berths and on the replacement
 // hulls. Check the hinge in ship space so a moving parent cannot hide drift.
 function checkHull(carrier,stage){
   const body=dock().getObjectByName('Crosscut · '+carrier)
   const section=name=>body.getObjectByName(stage+' · '+name)
   for(const [name,sign] of [['left',-1],['right',1]]){
     const part=section(name),wing=part.children[0]
     check(part.visible&&abs(wing.rotation.x+sign*Math.PI/4)<.0001,'Wrong flare on '+stage+' '+name)
     const hinge=body.worldToLocal(wing.localToWorld(p.clone().set(0,8.72,sign*3.24)))
     check(abs(hinge.y-8.72)<.001&&abs((sign*hinge.z-3.24)*body.scale.z-.4)<.001,'Displaced hinge on '+stage)
   }
   // At full taper the port and starboard shoulders both gain .52 units.
   let left=0,right=0
   section('core').traverse(o=>{
     if(!o.isMesh)return
     const pos=o.geometry.attributes.position
     for(let j=0;j<pos.count;j++){
       if(abs(pos.getX(j)+3)>.001||abs(pos.getY(j)-9.72)>.001)continue
       left=Math.min(left,pos.getZ(j));right=Math.max(right,pos.getZ(j))
     }
   })
   check(abs(left+2.5)<.001&&abs(right-2.6)<.001,'Wrong hull taper on '+stage)
 }
 at(0)
 checkHull('ready','ready')
 checkHull('systems','systems')
 at(46)
 checkHull('systems','ready')
 checkHull('armor','systems')
 // Berth two builds in place. Only the exposed weld face advances.
 const frame=dock().getObjectByName('Crosscut · armor')
 const weld=frame.getObjectByName('Crosscut · weld faces')
 let lastFront
 for(let i=0;i<=40;i++){
   const t=7.4+i*.18
   at(t)
   const {drawRange,attributes}=weld.geometry
   check(weld.visible&&drawRange.count>0,'Missing weld at '+t)
   let front=-Infinity
   for(let j=0;j<drawRange.count;j+=3)front=Math.max(front,attributes.position.getX(j)*frame.scale.x)
   if(i)check(front>lastFront&&front-lastFront<.43,'Weld jumped at '+t)
   lastFront=front
   for(const name of ['core','bridge']){
     const section=frame.getObjectByName('systems · '+name)
     check(section.visible&&section.position.lengthSq()===0,'Sliding hull section at '+t)
   }
 }
 at(16)
 check(!weld.visible&&lastFront>10,'Incomplete nose weld')
 const contact=(t,side,id)=>{
   const {hulls,presses}=at(t),ship=hulls[id],tool=presses[side]
   const u=-551/39.3*.55,v=(side?-1:1)*2.23*.55
   const c=Math.cos(ship.yaw),s=Math.sin(ship.yaw)
   check(hypot(tool.x-ship.x-u*c-v*s,tool.z-ship.z-v*c+u*s,tool.y-ship.seat-1.2353)<.001&&tool.grip>.99,'Bad socket alignment at '+t)
 }
 for(const [start,end,side,id] of [[0,2.4,0,3],[16.1,20.9,0,2],[28.47,33.3,1,1],[34.35,38.95,0,0],[51,52,0,2]]){
   for(let t=start;t<end;t+=.17)contact(t,side,id)
 }
 check(at(2.6).hulls[3].engines===2&&!line.state.presses[0].load,'Second turbine did not detach')
 const lift=at(8.6)
 check(lift.bays[2].seat===lift.hulls[3].seat&&lift.bays[2].grip===lift.hulls[3].seat,'Launch handoff')
 check(at(12.2).hulls[3].seat>33&&depth(-13.65,12,-14,up,13)===13,'Launch failed to clear ceiling')
 check(abs(at(24.3).bays[1].yaw-Math.PI/2)<.001&&line.state.bays[1].work===0,'Working arm during rotation')
 check(at(33.5).hulls[1].engines===1&&!line.state.presses[1].load,'First turbine still on tool')
 check(at(42).bays[0].seat<-18&&depth(-13.65,1,14,down,10)===10,'Invisible hull in empty berth')
 check(abs(at(48).hulls[4].seat-at(0).hulls[0].seat)<.001,'Missing replacement frame')
 // The same visible modules and inserts must remain at each station
 // across the instant the four ship identities advance.
 function inventory(t){
   at(t)
   const bays=[]
   for(const body of dock().children){
     if(!body.visible||!body.children.some(o=>o.name==='Crosscut · turbine'))continue
     const modules=body.children.filter(o=>o.visible).map(o=>o.name.split(' · ').at(-1)).sort()
     bays.push([body.position.toArray().map(x=>x.toFixed(4)).join(','),...modules].join('/'))
   }
   check(bays.length===4,'Wrong number of visible hulls at '+t)
   return bays.sort().join('|')
 }
 check(inventory(51.9999)===inventory(52),'Ship or turbine changed at the loop boundary')
 // Ride the second ship through both turns and the traveling rail.
 const g=qa.state.g
 const testRide=(t,id,x)=>{
   const pose=at(t).hulls[id]
   p.set(414+pose.x+x,210+pose.seat+4,-750+pose.z)
   p.y-=qa.range(p,down,6)
   Object.assign(g,{grounded:true,floor:p.y,speedY:0})
 }
 testRide(20,1,1.6)
 for(let i=0;i<20*hz;i++){
   tick()
   const {x,z,yaw}=line.state.hulls[1]
   check(g.grounded&&hypot(p.x-414-x-1.6*Math.cos(yaw),p.z+750-z+1.6*Math.sin(yaw))<.09,'Lost rider at '+line.state.t)
 }
 testRide(51,0,0)
 for(let i=0;i<2*hz;i++)tick()
 check(g.grounded&&abs(p.y-209.889)<.03,'Rider lost at loop boundary')
 testRide(4,3,1.6)
 for(let i=0;i<5*hz;i++)tick()
 check(deck(),'Rider carried into ceiling')
 qa.start(42);arrival()
 const rotor=dock().getObjectByProperty('name','Crosscut · piston hydraulic plant')?.children.find(o=>o.userData.moving)
 const angle=rotor?.rotation.z
 draw()
 check(rotor&&rotor.rotation.z!==angle,'Hydraulic plant inactive')
 // Hold the starting pose during the fixed jump and approach route checks.
 const advance=line.advance
 line.advance=()=>{}
 const results=[]
 for(hz of [30,60,120]){
   qa.start(42)
   arrival()
   // Cross the original inspection deck boundary behind the start.
   walk(0,45);walk(0,34)
   // Pass inside the wall armor before turning out around the wider rims.
   crossShip(-13.65,-.281)
   crossShip(14.55,-.111)
   outAndBack([[0,27],[-17,27],[-22.5,24.2],[-29.7,18.6],[-30.2,13.7],[-35,8],[-39,4],[-39,-4.1],[-39,-16],[-33,-21]])
   const leftOuter=fall('KeyA',20.5)
   const left=fall('KeyA',11)
   press('KeyP');click('entry')
   arrival()
   // Cross both former barrier footprints on the right-hand apron.
   outAndBack([[0,28],[17,28],[23,30.5],[23,23]])
   outAndBack([[0,28],[17,28],[22,24],[29,18.1],[29,4.45],[19.2,4.45]])
   const rightOuter=fall('KeyD',20.5)
   const right=fall('KeyD',11)
   const farLeft=fall('KeyA',-11),farRight=fall('KeyD',-11)
   const farLeftOuter=fall('KeyA',-20.5),farRightOuter=fall('KeyD',-20.5)
   results.push({hz,left,right,farLeft,farRight,leftOuter,rightOuter,farLeftOuter,farRightOuter,...rearDeck()})
 }
 line.advance=advance
 press('KeyP');click('back');draw()
 check(qa.state.mode==='title'&&!qa.state.g.inDryDock&&!dock(),'Failed to leave dock')
 click('grotto');draw()
 check(!qa.state.g.inDryDock&&abs(p.x-204.5)<.1&&abs(p.z+715)<.1,'Wrong grotto start')
 // The mountain pressure door must never route into this test room.
 p.set(199.5,84.075,-672)
 qa.state.g.floor=p.y
 tick();press('KeyE');tick()
 check(!qa.state.g.inDryDock&&!dock(),'Unintended grotto link')
 qa.start(42);arrival()
 qa.start(0);draw()
 check(!qa.state.g.inDryDock&&!dock()&&!daylight.hidden&&hypot(p.x-5.66,p.z-27.7)<.1,'Dock leaked into coast start')
 return results
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,320)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa,null,{timeout:100000})
   await page.evaluate(async()=>{
     const done=new Promise(resolve=>requestAnimationFrame(resolve))
     window.requestAnimationFrame=()=>0
     document.getElementById('game').requestPointerLock=()=>{}
     await done
   })
   console.table(await page.evaluate(trips))
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,950));process.exitCode=1})
