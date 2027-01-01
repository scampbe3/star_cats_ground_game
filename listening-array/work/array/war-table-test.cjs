// Exercise the actual menu, player and room in the offline debug build.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function visit(){
 const {abs,atan2,hypot}=Math
 const byId=id=>document.getElementById(id)
 const click=id=>byId(id).click()
 const key=code=>{
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))
 }
 const {scene:outside,player,renderer}=qa.state
 const p=player.root.position,field=qa.eq
 const vec=(...args)=>p.clone().set(...args)
 let room,hz
 const check=(ok,msg)=>{
   if(!ok)throw Error(hz+' Hz '+msg+' near '+p.toArray().join(', '))
 }
 function tick(seconds=1/hz){
   for(let i=0;i<Math.round(seconds*hz);i++)qa.movePlayer(1/hz)
 }
 function walk(x,z,y,sprint=false){
   qa.keys.KeyW=true;qa.keys.ShiftLeft=sprint
   for(let i=0;hypot(x-p.x,z-p.z)>.2;i++){
     check(i<8*hz,'blocked towards '+[x,z])
     qa.state.g.yaw=atan2(p.x-x,p.z-z)
     tick()
     check(qa.state.g.grounded,'lost footing')
   }
   qa.keys.KeyW=qa.keys.ShiftLeft=false;tick(.26)
   check(hypot(x-p.x,z-p.z)<.52&&abs(p.y-y)<.03,'landing '+[x,z,y])
 }
 for(hz of [30,60,120]){
   click('wartable');tick(.2)
   const {scene,interior,g,cam}=qa.state
   room??=scene
   check(scene===room&&scene!==outside&&interior.scene===scene&&qa.eq!==field,'isolated scene')
   check(scene.getObjectByName('Crosscut · holographic map')&&scene.getObjectByName('Crosscut · withered ivy'),'missing detail')
   check(byId('daylight').hidden&&!g.inDryDock&&!qa.nearby(p).length&&qa.waterAt(0,0)===-Infinity,'overworld leak')
   check(p.distanceTo(vec(-6.99,2.66,19.56))<.001&&cam.position.distanceTo(vec(-6.84,4.66,23.57))<.02,'entry framing')
   const entry=p.clone()
   if(hz===60){
     const shadows=renderer.shadowMap.enabled
     const relief=scene.getObjectByName('Crosscut · projected relief').material
     check(relief.transparent&&relief.depthTest&&!relief.depthWrite,'relief blending')
     const start=g.time
     const signal=relief.uniforms.signal
     qa.drawWorld()
     const initial=signal.value
     g.time+=.08
     qa.drawWorld()
     check(signal.value!==initial&&abs(signal.value-1)<.06,'stationary hologram flicker')
     g.time=start
     qa.drawWorld()
     check(signal.value===initial,'hologram drift at fixed time')
     check(renderer.shadowMap.enabled===shadows&&!renderer.getRenderTarget(),'render state leak')
   }
   // Cross the new strip behind the old end wall (z=31), then press
   // against each service door. Both stay sealed in the standalone room.
   const towardWall=vec(0,0,1)
   for(const x of [-14,14]){
     walk(x,33.3,2.66,true)
     const face=30+qa.range(vec(x,4,30),towardWall)
     check(face>35&&face<=36.81,'service door shot collision')
     g.yaw=Math.PI;qa.keys.KeyW=true;tick(1.5);qa.keys.KeyW=false;tick(.25)
     key('KeyE');tick(.5)
     check(p.z>34.6&&p.z<face&&g.grounded&&abs(p.y-2.66)<.01,'service door collision')
     check(!qa.passage.busy&&byId('ladder').hidden&&qa.state.scene===room,'service door opened')
     walk(0,33.3,2.66,true)
   }
   const sensor=30+qa.range(vec(0,9.6,30),towardWall)
   check(abs(sensor-35.8)<.02,'shot missed the sensor lens')
   check(abs(qa.range(vec(16,9,30),towardWall)-5.3)<.02,'shot missed the red shutter')
   for(const s of [-1,1]){
     const sideHit=(y,z)=>12+qa.range(vec(s*12,y,z),vec(s,0,0))
     for(const z of [22,33]){
       check(abs(sideHit(9,z)-16.7)<.02,'upper side armour '+[s,z])
       check(abs(sideHit(6.6,z)-16.86)<.02,'lower side armour '+[s,z])
       check(sideHit(4.1,z)>18,'clearance under side armour '+[s,z])
     }
     check(sideHit(9,15)>18,'armour extends past the buttress '+s)
     check(abs(sideHit(6.13,13.68)-17.57)<.02,'speaker housing '+s)
     check(abs(sideHit(8,2.65)-17.2)<.02,'shutter jamb '+s)
     for(const z of [-17.02,-13.699,-10.378,-7.057,-3.736]){
       const aisle=qa.range(vec(s*16,2.8,z),vec(s,0,0),3)
       check(abs(aisle-2.12)<.02,'blocked seat aisle '+[s,z])
       check(abs(sideHit(8,z)-17.8)<.02,'shutter blade '+[s,z])
       check(abs(sideHit(13.9,z)-18.12)<.02,'leftover bracket '+[s,z])
     }
     check(abs(sideHit(15.48,26)-17.883)<.01,'side pipe height '+s)
     check(abs(qa.range(vec(s*12,15.48,30),towardWall)-5.388)<.01,'back pipe height '+s)
   }
   // Meet the sloped chair back, then reach the desk past each arm.
   walk(0,21.5,2.66,true)
   g.yaw=0;qa.keys.KeyW=true;tick(.65);qa.keys.KeyW=false;tick(.25)
   check(p.z>20.69&&p.z<20.87&&g.grounded,'walked through command chair')
   const forward=vec(0,0,-1),eye=vec(0,4.16,22)
   const hit=qa.range(eye,forward,6)
   check(hit>1.6&&hit<1.72&&qa.range(eye,forward,6,true)<hit,'chair back hit')
   check(qa.range(vec(.54,5.54,22),forward,4)===4,'shot above cut shoulder')
   check(abs(qa.ground(0,19.48)-3.37)<.01,'chair cushion')
   for(const s of [-1,1]){
     check(abs(qa.ground(s*.724,19.18)-3.686)<.01,'chair arm')
     check(qa.range(vec(s*.724,2.9,20.45),forward,1.85)===1.85,'blocked below armrest')
     const baseHit=y=>1-qa.range(vec(s,y,19.55),vec(-s,0,0),1)
     check(abs(baseHit(2.71)-.493)<.005&&abs(baseHit(2.98)-.543)<.005,'chair base taper')
     check(qa.range(vec(s*1.5,4,22),forward,5)===5,'blocked chair aisle')
   }
   walk(-1.85,21.3,2.66)
   walk(-1.85,17.65,2.66)
   walk(0,16.8,2.66)
   g.yaw=0;qa.keys.KeyW=true;tick(.65);qa.keys.KeyW=false;tick(.25)
   check(p.z>16.35&&p.z<16.55&&g.grounded&&abs(p.y-2.66)<.01,'command console collision')
   check(qa.range(vec(0,4.1,16.6),vec(0,0,-1))>36,'blocked commander view')
   check(abs(qa.range(vec(0,3.2,13),towardWall)-2.11)<.02,'shot through command panel')
   check(abs(qa.range(vec(2,3.2,13),towardWall,5,true)-2.08)<.02,'camera through parapet')
   for(const s of [-1,1]){
     check(abs(qa.ground(s*2,15.43)-3.42)<.01,'parapet height')
     check(qa.ground(s*4,15.43)<1.5&&abs(qa.ground(s*3.5,17.1)-2.66)<.01,'clipped deck')
     walk(s*3.28,17.58,2.66)
     walk(s*3.28,21,2.66,true)
     walk(s*7,22,2.66)
     walk(s*7,9,0,true)
     if(s<0){
       walk(s*7,22,2.66,true)
       walk(1.85,21.5,2.66)
       walk(1.85,17.65,2.66)
       walk(0,17.58,2.66)
     }
   }
   for(const s of [-1,1]){
     walk(s*9,7,0)
     // Run the clipped edges in both directions, including the last
     // step where each side meets the console landing.
     for(const x of [13.32,17.32]){
       walk(s*x,1.65,0)
       walk(s*x,-4.29,1.52,true)
       walk(s*x,1.65,0)
     }
     walk(s*15.5,1.65,0)
     walk(s*15.5,-4.08,1.52)
     walk(s*16.32,-4.08,1.52)
     walk(s*16.32,-16.88,1.52)
     walk(s*17.34,-17.35,1.52)
     walk(s*17.34,-3.33,1.52,true)
     walk(s*17.34,-17.35,1.52)
     walk(s*16.32,-4.08,1.52)
     walk(s*15.5,-4.08,1.52)
     walk(s*15.5,1.65,0,true)
     walk(s*9,7,0)
   }
   walk(9,-7,0)
   walk(0,-8,0)
   g.yaw=0;qa.keys.KeyW=true;tick(5);qa.keys.KeyW=false;tick(.25);key('KeyE');tick(.5)
   check(p.z<-22&&p.z>-22.6&&!qa.passage.busy&&byId('ladder').hidden&&qa.state.scene===room,'portal must stay shut')
   const down=vec(0,-1,0)
   check(abs(qa.range(vec(0,5,2.45),down)-3.96)<.01,'solid table')
   check(qa.range(vec(0,1.5,8),vec(0,0,-1))>30,'hologram blocked a shot')
   check(qa.range(vec(0,.5,8),vec(0,0,-1))<1.6,'shot through the plinth')
   walk(0,-3,0)
   g.yaw=Math.PI;qa.keys.KeyW=true;tick(.8);qa.keys.KeyW=false;tick(.25)
   check(p.z<-1.8&&g.canClimb,'walked through table')
   key('KeyE');tick(1.4)
   check(abs(p.y-1.04)<.01&&g.grounded,'climb table')
   walk(0,2.45,1.04)
   key('Digit3');tick(.55)
   byId('game').dispatchEvent(new MouseEvent('mousedown',{button:0}))
   tick();window.dispatchEvent(new MouseEvent('mouseup',{button:0}));tick(.1)
   check(g.shots===1&&g.ammo===11,'pistol')
   if(hz===60)qa.drawWorld()
   key('KeyP');click('entry');tick()
   check(qa.state.scene===room&&p.distanceTo(entry)<.001&&!qa.state.g.shots,'restart')
   check(qa.eq.deploy(),'room equipment')
   tick(1.25)
   check(qa.eq.turret,'turret')
   key('KeyP');click('back')
   check(qa.state.scene===outside&&qa.eq===field&&!qa.state.interior&&!qa.eq.turret,'return to menu')
 }
 click('drydock');tick()
 check(qa.state.g.inDryDock&&!qa.state.interior&&p.y===210,'dry dock')
 click('grotto');tick()
 check(!qa.state.interior&&!qa.state.g.inDryDock&&abs(p.z+715)<.1&&!byId('daylight').hidden,'grotto')
 click('coast');tick();qa.drawWorld()
 check(qa.state.scene===outside&&abs(p.x-5.66)<.01&&!qa.passage.busy,'coast')
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))})
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa,null,{timeout:100000})
   await page.evaluate(async()=>{
     const done=new Promise(resolve=>requestAnimationFrame(resolve))
     window.requestAnimationFrame=()=>0
     document.getElementById('game').requestPointerLock=()=>{}
     await done
   })
   await page.evaluate(visit)
   assert.deepEqual(errors,[])
   console.log('War Table traversal, weapons and isolated restart passed at 30, 60 and 120 Hz')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
