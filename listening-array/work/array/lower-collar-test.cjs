// After node array/build.cjs --test, exercise the room using the game's actual
// menu, movement, collision, weapons and camera. Never teleport Rose.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function visit(){
 const {abs,atan2,cos,hypot,sin,PI,SQRT1_2}=Math
 const byId=id=>document.getElementById(id)
 const click=id=>byId(id).click()
 function tap(code){
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))
 }
 const {scene:outside,player,renderer}=qa.state
 const p=player.root.position,field=qa.eq,ring=-11.2
 const vec=(x,y,z)=>p.clone().set(x,y,z)
 let room,hz
 function check(ok,what){
   if(!ok)throw Error(hz+' Hz '+what+' near '+p.toArray().join(', '))
 }
 function tick(seconds=1/hz){
   for(let i=0;i<Math.round(seconds*hz);i++)qa.movePlayer(1/hz)
 }
 function checkShoulder(){
   const {cam,g}=qa.state
   const {yaw,pitch}=g
   const back=3.93*cos(pitch)
   const eye=vec(p.x+back*sin(yaw)+.825*cos(yaw),p.y+1.776-3.93*sin(pitch),p.z+back*cos(yaw)-.825*sin(yaw))
   check(cam.fov===54&&cam.position.distanceTo(eye)<.01,'standard on-foot camera')
   byId('game').dispatchEvent(new MouseEvent('mousemove',{movementY:1300,bubbles:true}))
   tick()
   check(g.pitch===-.77&&cam.fov===54,'standard downward view')
   g.pitch=pitch
   tick()
 }
 function walk(x,z,y,sprint=false){
   qa.keys.KeyW=true
   qa.keys.ShiftLeft=sprint
   for(let i=0;hypot(x-p.x,z-p.z)>.2;i++){
     check(i<6*hz,'blocked walking to '+[x,z])
     qa.state.g.yaw=atan2(p.x-x,p.z-z)
     tick()
     check(qa.state.g.grounded,'lost footing towards '+[x,z])
   }
   qa.keys.KeyW=qa.keys.ShiftLeft=false
   tick(.3)
   check(hypot(x-p.x,z-p.z)<.5&&abs(p.y-y)<.06,'wrong landing for '+[x,y,z])
 }
 function sealedDoor(x,z,y){
   const distance=()=>hypot(x-p.x,z-p.z)
   qa.state.g.yaw=atan2(p.x-x,p.z-z)
   qa.keys.KeyW=true;tick(.95);qa.keys.KeyW=false;tick(.2)
   tap('KeyE');tick(.5)
   check(distance()<1.35&&abs(p.y-y)<.05&&qa.state.g.grounded,'door collision '+[x,z])
   check(!qa.passage.busy&&qa.state.scene===room&&byId('ladder').hidden,'door connected to another room')
 }
 // Position along the diagonal passage and through its right-angle return.
 function hall(s,u=0){
   const a=8.35+s,b=-1.36+u
   walk((a-b)*SQRT1_2,(a+b)*SQRT1_2,ring+.103*Math.min(10.25,Math.max(0,s)))
 }
 function passage(){
   for(const s of [-1.25,3,7.5,12.46])hall(s)
   hall(12.46,-4.4)
   sealedDoor(28.61*SQRT1_2,13.01*SQRT1_2,ring+10.25*.103)
   for(const s of [12.46,8,4,-1.25])hall(s)
 }
 function face(i,r,y){
   const a=i*PI/4
   walk(sin(a)*r,-cos(a)*r,y,y===0)
 }
 // Approach every corner along the walkable deck. Both spawns lie on
 // the southwest face. A full loop must bring Rose back to that face.
 function circuit(y){
   const r=y===0?17.4:7.05
   for(let i=5;i<=13;i+=.5){
     face(i,i%1?r/cos(PI/8):r,y)
     if(y===0&&i===10){
       walk(r,-4.15,0)
       sealedDoor(20.4,-4.15,0)
       face(i,r,y)
     }
     if(y===ring&&i===8){
       walk(-1.4,-12.4,ring)
       sealedDoor(-1.4,-14.5,ring)
       face(i,r,y)
     }
     if(y===ring&&i===11){
       passage()
       face(i,r,y)
     }
   }
 }
 function stepOff(){
   qa.state.g.yaw=atan2(p.x,p.z)
   qa.keys.KeyW=true
   for(let i=0;qa.state.g.grounded;i++){
     check(i<hz*2,'could not step off the edge');tick()
   }
   qa.keys.KeyW=false
 }
 function fallAndRecover(y){
   stepOff()
   let lowest=p.y
   for(let i=0;i<5*hz;i++){
     tick();lowest=Math.min(lowest,p.y)
     if(lowest<-16&&qa.state.g.grounded)break
   }
   tick(.65)
   check(lowest<-16&&qa.state.g.grounded&&abs(p.y-y)<.06,'fall recovery on wrong deck')
   check(qa.state.scene===room&&!qa.passage.busy,'pit sent Rose out of the room')
 }
 for(hz of [30,60,120]){
   click('collar');tick(.2)
   const {scene,interior,g}=qa.state
   room??=scene
   check(scene===room&&scene!==outside&&interior.scene===scene&&qa.eq!==field,'room not isolated')
   check(!g.inDryDock&&byId('daylight').hidden&&!qa.nearby(p).length&&qa.waterAt(0,0)===-Infinity,'overworld leak')
   check(g.grounded&&abs(p.y)<.03,'upper spawn')
   const upper=p.clone()
   if(hz===60){
     const shadows=renderer.shadowMap.enabled
     qa.drawWorld()
     check(renderer.shadowMap.enabled===shadows&&!renderer.getRenderTarget(),'render state leak')
   }
   // The upper deck cannot serve as a hidden floor in the shaft.
   const down=vec(0,-1,0)
   check(abs(qa.range(vec(0,2,17),down)-2)<.08,'upper deck ray')
   check(abs(qa.range(vec(0,2,7),down)-13.2)<.08,'ring deck ray')
   check(qa.range(vec(0,2,4),down)>18,'false floor in pit')
   const shaft=qa.range(vec(0,1,7),vec(0,0,-1))
   check(shaft>4&&shaft<7,'missed central shaft')
   for(const sign of [-1,1]){
     const tip=qa.range(vec(sign*4,-14,0),vec(-sign,0,0))
     check(tip>3.3&&tip<3.6,'chisel contact')
   }
   checkShoulder()
   circuit(0)
   fallAndRecover(0)
   tap('KeyP');click('entry');tick(.2)
   check(qa.state.scene===room&&p.distanceTo(upper)<.05,'upper restart')
   // The broad northern extension is a real landing below the upper rim.
   for(let i=5;i<=8;i+=.5)face(i,i%1?17.4/cos(PI/8):17.4,0)
   stepOff();tick(1.8)
   check(qa.state.g.grounded&&abs(p.y-ring)<.05&&p.z<-8.35,'missed the north landing')
   walk(0,-7.05,ring)
   fallAndRecover(ring)
   tap('KeyP');click('back')
   check(qa.state.scene===outside&&qa.eq===field&&!qa.state.interior,'menu exit')
   click('collarring');tick(.2)
   check(qa.state.scene===room&&qa.state.g.grounded&&abs(p.y-ring)<.05,'lower spawn')
   checkShoulder()
   const lower=p.clone()
   circuit(ring)
   if(hz===60)qa.drawWorld()
   tap('Digit3');tick(.55)
   byId('game').dispatchEvent(new MouseEvent('mousedown',{button:0}))
   tick();window.dispatchEvent(new MouseEvent('mouseup',{button:0}));tick(.1)
   check(qa.state.g.shots===1&&qa.state.g.ammo===11,'pistol')
   tap('KeyP');click('entry');tick(.2)
   check(qa.state.scene===room&&p.distanceTo(lower)<.05&&!qa.state.g.shots,'ring restart')
   face(5,7.05,ring)
   qa.state.g.yaw=-3*PI/4
   const kit=qa.eq
   check(kit.deploy(),'sentry deployment');tick(1.2)
   check(kit.turret&&abs(kit.turret.root.position.y-ring)<.05,'sentry missed the ring')
   tap('KeyP');click('back')
   check(qa.state.scene===outside&&!qa.state.interior&&qa.eq===field&&!kit.turret,'equipment leaked')
 }
 click('grotto');tick()
 check(qa.state.scene===outside&&!qa.state.interior&&abs(p.z+715)<.1&&!byId('daylight').hidden,'grotto')
 click('coast');tick();qa.drawWorld()
 check(qa.state.scene===outside&&abs(p.x-5.66)<.01&&!qa.passage.busy,'coast')
 byId('game').dispatchEvent(new MouseEvent('mousemove',{movementY:1300,bubbles:true}));tick()
 check(qa.state.g.pitch===-.77,'shaft camera carried over to coast')
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540},offline:true}),errors=[]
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
   console.log('Lower Collar loops, doors, passage, pit, gear and scene isolation passed at 30, 60 and 120 Hz')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
