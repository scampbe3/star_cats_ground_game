// End-to-end traversal on the offline Listening Array debug build.
// Exercise the real menu start, E handler, simulation, scene and camera.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
async function journey(){
 const {abs,hypot,atan2,PI}=Math,cover=document.getElementById('passage'),hint=document.getElementById('ladder')
 const data=[]
 const key=(code='KeyE')=>{
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   window.dispatchEvent(new KeyboardEvent('keyup',{code}))
 }
 for(const hz of [30,60,120]){
   document.getElementById('grotto').click()
   const {player,g,scene}=qa.state,p=player.root.position,field=qa.eq
   const scan=scene.getObjectByName('Crosscut · threshold scan'),entry=scene.getObjectByName('Crosscut · entry passage')
   const check=(ok,msg)=>{if(!ok)throw Error(hz+' Hz '+msg+' at '+p.toArray().join(', '))}
   const tick=(seconds=1/hz)=>{for(let i=0;i<Math.round(seconds*hz);i++)qa.movePlayer(1/hz)}
   const walk=(x,z,y)=>{
     qa.keys.KeyW=true
     for(let i=0;hypot(x-p.x,z-p.z)>.223&&i<8*hz;i++){g.yaw=atan2(p.x-x,p.z-z);tick()}
     qa.keys.KeyW=false;tick(.31)
     check(hypot(x-p.x,z-p.z)<.43&&abs(p.y-y)<.06&&g.grounded,'walking to '+[x,z,y])
   }
   qa.keys.KeyW=true;tick(11);qa.keys.KeyW=false;tick(.26)
   check(!qa.passage.busy&&!entry.visible&&!scan.children.some(o=>o.visible)&&hint.textContent.includes('enter temple'),'idle gate')
   key('Digit1')
   const selected=g.primary
   key()
   check(qa.passage.busy,'interaction')
   let beam=false,slide=false,through=false,dark=false,fade=false,swaps=0,last=0,top=0
   for(let i=0;i<8*hz&&qa.passage.busy;i++){
     if(i===hz){key();key('KeyF');key('Digit1')}
     tick()
     if(i%Math.max(1,hz/10)===0&&!qa.state.interior){
       qa.animate(g.time,qa.state.cam,qa.doors,false,p)
       const lit=scan.children.some(o=>o.visible)
       if(lit){
         check(!entry.visible,'scanner before opening')
         if(!top)top=scan.position.y
         if(scan.position.y<top-1.3)beam=true
       }
       if(entry.visible){check(beam,'complete scan');slide=true}
     }
     const alpha=+cover.style.opacity
     if(p.z> -670.5&&p.z< -662)through=true
     if(alpha===1&&!qa.state.interior)dark=true
     if(qa.state.interior&&swaps===0){
       check(dark&&through&&alpha===1&&last===1,'switch only between fully black frames')
       swaps++
     }
     if(swaps&&alpha>0&&alpha<1)fade=true
     last=alpha
   }
   const hub=qa.state.interior
   check(beam&&slide&&fade&&swaps===1&&!last&&!qa.passage.busy,'complete transition')
   check(hub&&qa.state.scene!==scene&&qa.eq!==field&&p.y===1.34&&g.primary===selected,'local space and loadout')
   check(!qa.nearby(p).length&&qa.waterAt(p.x,p.z)<-29&&qa.ground(-5,-14)===-29&&qa.ground(-14,1)===-29,'open pits')
   if(hz===60)qa.drawWorld()
   const v=(...args)=>p.clone().set(...args)
   check(abs(qa.range(v(0,1.5,6),v(0,0,-1))-5.26)<.02,'tree contact')
   check(abs(qa.range(v(-5,5,-14),v(0,0,-1))-5.6)<.03,'chasm wall')
   check(qa.eq.deploy(),'turret on entry deck')
   tick(1.2)
   check(abs(qa.eq.turret.root.position.y-1.34)<.02,'turret support')
   qa.keys.KeyW=true;tick(1.08);qa.keys.KeyW=false;tick(.33)
   check(g.grounded&&abs(p.y)<.005&&p.z<8,'default heading lands on the dais')
   walk(4.1,-6.38,0);walk(6.41,-7.38,0);walk(7.33,-6.78,0)
   walk(14.53,.61,2.1);walk(15.75,1.86,2.1);walk(18.69,-1,2.1);walk(17.47,-2.25,2.1)
   walk(12.21,-7.66,4.2);walk(11.88,-9.72,4.2);walk(13.49,-11.28,4.2)
   walk(12.21,-7.66,4.2);walk(17.47,-2.25,2.1);walk(18.69,-1,2.1)
   walk(15.75,1.86,2.1);walk(14.53,.61,2.1);walk(7.33,-6.78,0);walk(6.41,-7.38,0)
   walk(3.66,-6.1,0);walk(-6.64,-5.8,0);walk(-12.4,-7.8,0);walk(-15.22,-9.27,0)
   walk(-9.55,-5.15,0);g.yaw=PI;qa.keys.KeyW=true;tick(3.6)
   check(g.grounded&&qa.state.interior===hub&&abs(p.y-1.34)<.001&&!qa.passage.busy,'chasm recovery')
   walk(1.7,8,0)
   g.yaw=PI;qa.keys.KeyW=true;tick(.8);qa.keys.KeyW=false;tick(.2)
   check(g.canClimb&&hint.textContent.includes('Climb'),'entry lip')
   key();tick(1.3)
   check(g.grounded&&abs(p.y-1.34)<.005,'climb onto balcony')
   walk(0,29.4,1.34)
   check(hint.textContent.includes('Return'),'way out')
   key();tick(1.3)
   check(qa.state.scene===scene&&qa.eq===field&&!qa.state.interior&&!qa.passage.busy&&abs(p.y-84.075)<.01&&!qa.eq.turret,'summit restored')
   qa.animate(g.time,qa.state.cam,qa.doors,false,p)
   check(!entry.visible&&!scan.children.some(o=>o.visible),'gate resealed')
   key();tick(1.5);check(qa.passage.busy,'second visit')
   qa.start(0)
   check(!qa.passage.busy&&+cover.style.opacity===0&&!qa.state.interior,'restart resets gate')
   data.push(hz)
 }
 return data
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({offline:true,viewport:{width:960,height:540}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
   await page.goto(pathToFileURL(path.resolve(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa,null,{timeout:90000})
   console.log('Crosscut round trips (Hz)',await page.evaluate(journey))
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
