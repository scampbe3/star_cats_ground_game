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
   check(qa.state.mode==='play'&&deck()&&hypot(p.x-409.7,p.z+727.1)<.1,'Wrong dock start')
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
 function fall(key){
   walk(0,18)
   walk(0,8)
   qa.state.g.yaw=0
   qa.keys[key]=true
   for(let i=0;i<2*hz&&p.y>209;i++)tick()
   qa.keys[key]=false
   check(p.y<=209&&((key==='KeyA')===(p.x<414)),'Missed pit '+key)
   let low=p.y
   for(let i=0;i<2*hz&&!deck();i++){tick();low=Math.min(low,p.y)}
   check(low<205&&deck()&&hypot(p.x-414,p.z+742)<1.8,'Failed pit recovery '+key)
   for(let i=0;i<hz/2;i++)tick()
   check(deck(),'Recovered onto unstable ground')
   return +low.toFixed(2)
 }

 click('drydock')
 arrival()
 const rotor=dock().getObjectByProperty('name','Crosscut · piston hydraulic plant')?.children.find(o=>o.userData.moving)
 const angle=rotor?.rotation.z
 draw()
 check(rotor&&rotor.rotation.z!==angle,'Hydraulic plant inactive')
 const results=[]
 for(hz of [30,60,120]){
   qa.start(42)
   arrival()
   walk(-14.3,10);walk(-14.3,5);walk(-14.3,1)
   walk(-14.3,10);walk(-6,18)
   const left=fall('KeyA')
   press('KeyP');click('entry')
   arrival()
   walk(2,18);walk(9,15);walk(15.5,11);walk(19.2,7.5);walk(19.2,4.45)
   walk(19.2,7.5);walk(15.5,11);walk(9,15);walk(2,18)
   results.push({hz,left,right:fall('KeyD')})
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
