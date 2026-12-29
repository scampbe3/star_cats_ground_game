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
 function rearDeck(){
   // Continue along the far causeway to the recessed gate.
   walk(0,-14.7);walk(0,-23);walk(0,-31.85)
   const gate=stopAt('rear gate',-32.5)
   // Walk through the delivery aisle and up to the coolant skid. Back
   // out to approach the repair stand from the apron beside the pump.
   walk(0,-26.5);walk(-14.75,-26.5);walk(-14.24,-30.3)
   const coolant=stopAt('coolant skid',-31.12,.21)
   walk(-14.75,-26.5);walk(-16,-26.5);walk(-20.2,-25.8)
   const stand=stopAt('repair stand',-26.32)
   walk(-20.2,-25.8);walk(0,-25.8)
   // Loop around both pairs of supports on the deck between the pit rows.
   // At each end, cross the old side wall and follow the outer aisle.
   walk(0,-14.7);walk(0,-4.1);walk(-14.3,-4.1);walk(-30,-4.1)
   walk(-30,-3);walk(-30,8);walk(-30,3.6)
   walk(-14.3,3.6);walk(0,3.6);walk(19.2,3.6);walk(41,3.6)
   walk(41,8);walk(41,-3);walk(41,-4.1)
   walk(19.2,-4.1);walk(14,-4.1)
   // Enter the old stand footprint, then skirt the new support foot.
   walk(14,-.48);walk(9.95,-.48);walk(9.95,-3.4);walk(6,-3.4);walk(0,-4.1)
   return {gate,stand,coolant}
 }

 click('drydock')
 arrival()
 // Sample above the ship to isolate the roof from the hull and piston.
 const up=p.clone().set(0,1,0)
 const roofAt=r=>qa.range(p.clone().set(414+4.27+r,225,-750),up,15)
 const crown=roofAt(0),slope=roofAt(16),rim=roofAt(26)
 check(abs(crown-1.04)<.03&&abs(slope-2.66)<.03&&abs(rim-4.84)<.03,'Downward dome clearance')
 // A lateral shot can enter and leave the bulge below the surrounding roof.
 const across=p.clone().set(-1,0,0),start=p.clone().set(414+4.27+26,210+17.94,-750)
 const hit=qa.range(start,across,52)
 check(abs(hit-(26-24.48/Math.sqrt(2)))<.03,'Near face of dome')
 check(qa.range(start,across,5)===5,'Dome beyond ray limit')
 check(abs(qa.range(start,across,52,true)-(26-24.48*Math.sqrt(2.07/3.8)))<.03,'Padded dome clearance')
 check(!dock().getObjectByProperty('isReflector',true),'Reflective deck')
 // Clear space under the press, then the underside of its carriage,
 // stepped barrel and sliding rod, sampled along the wall-to-ship axis.
 for(const [t,height] of [[0,4.52],[5.3,5.44],[7.5,6.13],[11,6.87],[15,7.06]]){
   const bottom=qa.range(p.clone().set(414-28.21+t*.992807,211,-750+2.6704-t*.119726),up,9)
   check(abs(bottom+1-height)<.1,'Press clearance at '+t)
 }
 const rotor=dock().getObjectByProperty('name','Crosscut · piston hydraulic plant')?.children.find(o=>o.userData.moving)
 const angle=rotor?.rotation.z
 draw()
 check(rotor&&rotor.rotation.z!==angle,'Hydraulic plant inactive')
 const results=[]
 for(hz of [30,60,120]){
   qa.start(42)
   arrival()
   // Cross the original inspection deck boundary behind the start.
   walk(0,45);walk(0,34)
   // Pass inside the wall armor before turning out around the wider rims.
   outAndBack([[0,27],[-17,27],[-17,22],[-22.5,20],[-22.5,10],[-22.5,3.6],[-14.3,3.6],[-14.3,1]])
   const leftOuter=fall('KeyA',20.5)
   const left=fall('KeyA',11)
   press('KeyP');click('entry')
   arrival()
   // Cross both former barrier footprints on the right-hand apron.
   outAndBack([[0,28],[17,28],[23,30.5],[23,23]])
   outAndBack([[0,28],[17,28],[17,21.7],[23,18.75],[29,16],[29,4.45],[19.2,4.45]])
   const rightOuter=fall('KeyD',20.5)
   const right=fall('KeyD',11)
   const farLeft=fall('KeyA',-11),farRight=fall('KeyD',-11)
   const farLeftOuter=fall('KeyA',-20.5),farRightOuter=fall('KeyD',-20.5)
   results.push({hz,left,right,farLeft,farRight,leftOuter,rightOuter,farLeftOuter,farRightOuter,...rearDeck()})
 }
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
