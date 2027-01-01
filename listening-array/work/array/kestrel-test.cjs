// Check the actual Lantern Docks spawn, controls and water, including the
// transitions between the walking and mounted controllers.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function crossing(hz){
 qa.start(41)
 let {g}=qa.state
 const {player,cam}=qa.state,p=player.root.position
 const {root,body,state:b}=qa.kestrel
 const jet=body.getObjectByName('Twin exhaust')
 const wake=root.getObjectByName('Kestrel · hull wash').children[0]
 const dial=document.getElementById('drive'),hint=document.getElementById('ladder')
 const check=(ok,reason)=>{
   if(!ok)throw Error(reason+' ('+hz+' Hz) '+JSON.stringify({at:p.toArray(),x:b.x,z:b.z,speed:b.speed,hint:hint.textContent}))
 }
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
 const press=code=>{key(code,true);key(code,false)}
 const click=button=>document.getElementById('game').dispatchEvent(new MouseEvent('mousedown',{button}))
 function tick(){
   qa.movePlayer(1/hz)
   check(Number.isFinite(p.x+p.y+p.z+b.speed+b.yaw+cam.position.y+cam.fov),'Invalid pose')
 }
 function run(seconds,...codes){
   for(const code of codes)key(code,true)
   for(let i=0;i<Math.round(seconds*hz);i++)tick()
   for(const code of codes)key(code,false)
 }
 function walk(x,z){
   const distance=()=>Math.hypot(p.x-x,p.z-z)
   key('KeyW',true)
   for(let i=0;i<6*hz&&distance()>.16;i++){
     g.yaw=Math.atan2(p.x-x,p.z-z)
     tick()
   }
   key('KeyW',false)
   run(.28)
   check(distance()<.4&&g.grounded,'Could not walk to the berth')
 }
 const atHome=()=>Math.hypot(b.x+232.52,b.z+213.45)<.05&&Math.cos(b.yaw)<-.9999
 const onSteps=()=>g.grounded&&p.x>=-231&&p.x<=-227.8&&p.z>-216&&p.z<-212&&
   Math.abs(p.y-(-14.18+1.38*(p.x+231)/3.2))<.08
 const seated=()=>g.riding&&g.kestrel&&p.distanceTo(body.position)<.01&&!dial.hidden
 function board(){
   check(!hint.hidden&&/kestrel/i.test(hint.textContent),'Missing boarding prompt')
   press('KeyE')
   run(1.7)
   check(seated()&&jet.visible&&!wake.visible,'Failed to take the controls')
 }
 // The low rail next to the transformer cage passes camera rays. The
 // second rail faces the opposite way, and the third case is an open
 // edge with too much water between the concrete and the footrest.
 const blocked=[
   [-194.4,-301.35,-Math.PI/2,-194.4,-299.13],
   [-220,-237.25,Math.PI/2,-220,-235.23],
   [-217,-217.6,Math.PI/2,-217,-215.4]
 ]
 for(const [x,z,yaw,X,Z] of blocked){
   Object.assign(b,{x,z,yaw})
   body.position.set(x,b.height,z)
   body.rotation.set(0,yaw,0,'YXZ')
   p.set(X,-12.8,Z);g.floor=p.y
   run(.1)
   check(g.grounded&&!qa.kestrel.prompt(g)&&(hint.hidden||!/Board Kestrel/.test(hint.textContent)),'Unsafe boarding prompt')
   press('KeyE');run(.1)
   check(!g.riding,'Boarded through a barrier or across a gap')
 }
 // The broken stairs at the end of the southern finger. Approaching
 // diagonally from farther up the rubble must work on this sloping lip.
 qa.start(41);g=qa.state.g
 Object.assign(b,{x:-232.57,z:-199.05,yaw:.18})
 body.position.set(b.x,b.height,b.z)
 body.rotation.set(0,b.yaw,0,'YXZ')
 g.yaw=g.oldYaw=1.56;g.pitch=-.49
 for(const [x,z] of [[-230.26,-198.9],[-229.65,-198.1],[-229.4,-198.9]]){
   p.set(x,-14.18+(x+231)*1.38/9,z);g.floor=p.y
   run(.18)
   check(g.grounded&&!hint.hidden&&/Board Kestrel/.test(hint.textContent),'No boarding prompt on rubble')
 }
 // Catch a single standing frame on the seat, even at the control handoff.
 function transfer(){
   const joints=['hips','head','footL','footR'].map(name=>player.rig.getObjectByName(name))
   const last=joints.map(j=>j.getWorldPosition(p.clone())),now=p.clone()
   press('KeyE')
   for(let frame=0;frame<2*hz;frame++){
     tick()
     for(const [i,j] of joints.entries()){
       j.getWorldPosition(now)
       check(now.distanceTo(last[i])*hz<(i<2?11:16),'Pose jump at '+j.name+' frame '+frame)
       last[i].copy(now)
     }
   }
 }
 transfer()
 check(seated(),'Could not board from farther up the broken stairs')
 transfer()
 check(!g.riding&&g.grounded&&qa.kestrel.prompt(g),'Unsafe landing on rubble')
 qa.start(41);g=qa.state.g
 run(.3)
 check(root.parent&&atHome()&&!g.riding&&!wake.visible,'Misplaced skimmer')
 check(Math.sin(g.yaw)>.98,'Spawn should face the open sea')
 walk(-230.3,-214)
 press('KeyX');run(.65)
 board()
 check(/X\s+Draw/.test(hint.textContent),'Kestrel draw prompt')
 press('KeyF')
 check(g.holstered&&!g.rideBlade?.drawn&&!g.dash,'F changed the mounted loadout or started a dash')
 click(0);run(.6)
 check(g.rideBlade?.drawn&&!g.slash&&!g.rideBlade.queue.length,'Kestrel draw click queued a cut')
 press('KeyE');run(.1)
 check(g.riding&&g.rideBlade?.u>0&&!g.rideBlade.drawn&&g.saddle===1,'Stood up before sheathing')
 run(2)
 check(!g.riding&&!g.kestrel&&onSteps()&&dial.hidden,'Unsafe exit')
 check(g.holstered&&player.primary===0&&!player.gun.visible,'Kestrel exit drew a stowed shotgun')
 press('KeyX');run(.65)
 check(player.primary===0&&player.gun.visible,'Did not redraw shotgun after disembarking')
 board()
 press('KeyX')
 run(.65)
 check(g.rideBlade?.drawn&&player.primary===1&&!g.dash,'Katana draw')
 check(/X\s+Sheathe/.test(hint.textContent)&&/Step ashore/.test(hint.textContent),'Dock prompt hid mounted controls')
 click(2);run(.1)
 check(!g.slash&&!g.rideBlade.queue.length,'Right click started a Kestrel cut')
 const tip=()=>player.root.worldToLocal(player.muzzle.getWorldPosition(p.clone()))
 const guard=tip()
 click(0);run(.14)
 check(g.slash?.kind==='light'&&g.slash.dir.x>.99&&tip().z< -1,'Missing right cut windup')
 click(2)
 check(!g.rideBlade.queue.length,'Right click queued a Kestrel cut')
 click(0);run(.5)
 check(g.slash?.kind==='medium'&&g.slash.dir.x<-.99,'Missing left cut')
 const attack=tip()
 check(attack.x>1.55&&attack.y<1.35,'Second cut must reach low and wide')
 // A deliberate second cut sweeps beyond guard and down behind Rose.
 // Check the low finish in the skimmer's chase view as well as in 3D.
 let wide=false,behind=false,lowFinish=0
 for(let i=0;i<Math.round(.6*hz);i++){
   tick()
   if(!g.slash||g.slash.u<=g.slash.spec.end)continue
   const point=tip()
   if(point.x<guard.x-.12)wide=true
   if(wide&&point.x< -1.2&&point.z<guard.z-.85)behind=true
   if(point.z<guard.z-.65){
     cam.updateMatrixWorld()
     const screenY=v=>player.root.localToWorld(v.clone()).project(cam).y
     if(screenY(guard)-screenY(point)>.09)lowFinish+=1/hz
   }
 }
 check(wide&&behind&&lowFinish>=.05&&tip().distanceTo(guard)<.04,'Missing Kestrel follow-through')
 const count=g.shots
 click(0);run(.58)
 const held=tip()
 check(held.x>.7&&held.z<-.65,'Missed left follow-through')
 // A single click returns low across the nose and stops at guard.
 let crossed=false
 for(let i=0;i<Math.round(.65*hz);i++){
   tick()
   const point=tip()
   check(!g.slash&&g.shots===count+1,'Recovery triggered a second attack')
   check(point.y<1.6&&(point.x>0||point.z>-.25),'Return went overhead or past guard')
   if(point.z>1.5)check(point.y<1.2,'Return lifted the point over the nose')
   if(point.z>1.9)crossed=true
 }
 check(crossed&&tip().distanceTo(guard)<.04,'Single cut failed to settle')
 press('KeyX');run(.55)
 check(!g.slash&&!g.rideBlade?.drawn,'Katana sheath')

 // Run parallel to the steps, then turn to port toward the open sea.
 run(2,'KeyW')
 check(b.z<-219&&Math.abs(b.x+232.52)<.05&&!b.contact&&seated(),'Failed launch')
 run(1.2,'KeyW','KeyA')
 check(b.yaw>Math.PI+.9&&b.steer<-.7&&b.roll<-.012,'No port turn')
 run(2.2,'KeyW')
 check(b.x<-260&&b.speed>14&&b.lift>.9&&!b.contact&&seated(),'Failed to plane')
 check(wake.visible&&wake.geometry.drawRange.count>0&&jet.visible,'Missing wake or exhaust')
 const launch=b.x
 press('ShiftLeft');run(.55,'KeyW')
 check(b.flare>.5&&b.cool>11&&b.speed>16.5,'Burst input')
 run(3,'Space')
 check(!b.speed&&!b.contact&&!wake.visible,'Braking')
 press('KeyX');run(.6)
 // Put a small target beyond the close-range assist. Only the blade
 // passing forward on that side should hit, never the return to guard.
 const {eq}=qa,original=Object.getOwnPropertyDescriptors(eq)
 try{
   for(const side of [-1,1]){
     const center=player.root.localToWorld(p.clone().set(side*1.65,1.15,0))
     const target={root:{position:center}},hits=[]
     Object.defineProperty(eq,'turret',{get:()=>target,configurable:true})
     eq.turretZones=()=>Array(2).fill({center,radius:.1})
     eq.hitTurret=()=>hits.push(g.slash.kind)
     if(side>0){
       click(0);run(1.2)
       check(!hits.length,'Automatic return hit the left target')
     }
     click(0);click(0);run(1.12)
     check(hits.length===1&&hits[0]===(side<0?'light':'medium'),'Wrong side hit by Kestrel combo')
   }
 }finally{Object.defineProperties(eq,original)}
 press('KeyX');run(.5)
 press('KeyE');run(2)
 check(seated(),'Exited into open water')
 const end=[b.x,b.z]
 run(22,'KeyW')
 check(b.contact&&b.x< -550&&b.x> -560,'Offshore limit failed')
 run(1.5,'KeyS')
 check(!b.contact&&b.speed<0,'Failed to reverse away from limit')
 run(.55,'Space')
 press('ShiftLeft')
 check(b.cool>11,'Boost did not recharge')
 qa.start(41)
 check(atHome()&&!qa.state.g.riding&&!qa.state.g.kestrel&&!b.cool&&!b.speed&&dial.hidden,'Restart failed')
 g=qa.state.g
 // Sail past the other pier, then reverse alongside the original steps.
 run(.3)
 walk(-230.3,-214)
 board()
 run(3.3,'KeyW')
 run(2.3,'Space')
 check(b.z< -237&&!b.speed&&!b.contact,'Failed to clear the other pier')
 key('KeyS',true)
 for(let i=0;i<14*hz&&b.z< -214.05;i++)tick()
 key('KeyS',false)
 run(.75,'Space')
 const z=b.z
 check(Math.abs(z+213.45)<.15&&!b.speed,'Missed the original landing')
 press('KeyE')
 run(1.8)
 check(!g.riding&&!g.kestrel&&onSteps(),'Dismount after sailing')
 board()
 check(Math.abs(b.z-z)<.01,'Mooring slipped')
 g.pitch=.69;g.lookUntil=g.time+3
 tick()
 check(cam.position.y> -13.9,'Underwater camera')
 // Hard starboard into the next stair end. Stop before climbing the
 // steps, then back away under power.
 run(2.9,'KeyW')
 run(.8,'KeyW','KeyD')
 check(b.contact&&b.x< -231&&b.z< -228&&b.z> -236,'Bow passed through the next landing')
 run(1.2,'KeyS')
 check(!b.contact&&b.speed<0,'Failed to back off the steps')
 run(.75,'Space')
 // Exercise the real E action after the skimmer comes to rest. A failed
 // landing must leave Rose aboard and able to try the next open edge.
 function alongside(x,z,yaw,open){
   Object.assign(b,{x,z,yaw})
   g.time+=10
   run(.2)
   check(seated()&&!b.contact,'Invalid test mooring')
   check((!hint.hidden&&/Step ashore/.test(hint.textContent))===open,'Wrong step ashore prompt')
   press('KeyE');run(1.8)
   if(!open){
     check(seated()&&!b.stop,'Stepped through a barrier or across a gap')
     return
   }
   check(!g.riding&&g.grounded&&qa.kestrel.prompt(g),'No safe return from landing')
   board()
 }
 for(const [x,z,yaw] of blocked)alongside(x,z,yaw,false)
 alongside(-232.6,-214,-Math.PI/2,false) // stern toward the steps
 alongside(-217,-217.3,Math.PI/2,true)   // same open edge, closer
 alongside(-224.4,-181,0,true)            // sloping metal grating
 alongside(-232.96,-260,Math.PI,true)     // boots span two stair colliders
 return {hz,launch,end,returnZ:z}
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   page.setDefaultTimeout(100000)
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   await page.evaluate(()=>{window.requestAnimationFrame=()=>{}})
   for(const hz of [30,60,120])console.log(await page.evaluate(crossing,hz))
   assert.deepEqual(errors,[])
   console.log('Kestrel dock trials passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
