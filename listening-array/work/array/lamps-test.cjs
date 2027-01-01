// Run after building array/test.html.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {join}=require('node:path'),{pathToFileURL}=require('node:url')

async function lamps(){
 const done=new Promise(resolve=>requestAnimationFrame(resolve))
 window.requestAnimationFrame=()=>0
 await done
 qa.start(29)
 const {cam,scene,renderer}=qa.state,gl=renderer.getContext()
 const {headlight:beam,body}=qa.bike
 const glass=body.getObjectByName('Headlight lenses').material
 const tail=body.getObjectByName('Running lamps').material
 const power=scene.getObjectByName('Lantern Court · reflections').material.uniforms.lampPower
 const bloom=scene.getObjectByName('Lantern Court · amber bloom').material
 const pools=scene.getObjectByName('Cable Court · lamp pools').material
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const close=(a,b)=>Math.abs(a-b)<1e-6
 function at(minutes){
   qa.animate(1,cam,qa.doors,false,null,minutes)
   check(close(power.value,bloom.opacity),'lamp and reflected light disagree')
   check(close(power.value,pools.opacity),'Cable Court floor light out of step')
   return power.value
 }
 const [x,z]=qa.onTown(-454,8),[X,Z]=qa.onTown(-431,16)
 cam.position.set(x,9.5,z);cam.lookAt(X,9.8,Z)
 check(at(720)===0&&at(0)===1&&at(1440)===1,'wrong noon/midnight state')
 for(let t=1050;t<1110;t++){
   const a=at(t),b=at(t+1)
   check(b>=a&&b-a<.08&&close(a,at(1440-t)),'abrupt or asymmetric twilight')
 }
 check(at(1080)>0&&at(1080)<1,'missing dusk fade')
 check(beam.intensity===0&&at(0)===1&&beam.intensity===0,'parked light at night')
 const gate=[]
 scene.getObjectByName('Crosscut Summit VII').traverse(o=>{if(o.userData.gateLamp)gate.push(o)})
 check(gate.length>0&&gate.every(l=>l.intensity>0),'summit lamps at night')
 at(720)
 check(gate.every(l=>l.intensity===0),'summit lamps in daylight')
 at(0)
 const tags=name=>scene.getObjectByName(name+'-lit').geometry.attributes.fixture.array
 check(tags('plainCommon').includes(1)&&tags('plainHomes').includes(2)&&tags('plainCommon').includes(0),'lamp, window and fixed accents')
 check(tags('cableRooms').includes(1)&&tags('cableRooms').includes(0),'court lamps and stove indicator')
 check(tags('tapCabin').includes(1)&&tags('tapBooth').includes(0),'booth lights and instruments')
 // Compare the same camera and same sky with and without the lamp power.
 function pixels(){
   renderer.render(scene,cam)
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,p=new Uint8Array(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p)
   return p
 }
 const litPixels=(on,off)=>{
   let count=0
   for(let i=0;i<on.length;i+=4)if(on[i]-off[i]>35)count++
   return count
 }
 const town=pixels()
 power.value=0
 const windows=litPixels(town,pixels())
 check(windows>300,'Long Common illumination missing')
 // Hide the luminous faces so the comparison tests the light cast on the room.
 for(const [group,eye,aim] of [
   ['cableRooms',[18.7,9.8,-242],[21.5,10,-248]],
   ['tapCabin',[-28.51,20.02,-207.98],[-22.6,20.94,-211.92]]
 ]){
   cam.position.set(...eye);cam.lookAt(...aim)
   at(0)
   const lenses=scene.getObjectByName(group+'-lit')
   lenses.visible=false
   const on=pixels()
   power.value=0
   check(litPixels(on,pixels())>100,group+' missing lamp spill')
   lenses.visible=true
 }
 const key=()=>['keydown','keyup'].forEach(type=>window.dispatchEvent(new KeyboardEvent(type,{code:'KeyE'})))
 function run(seconds,...keys){
   for(const k of keys)qa.keys[k]=true
   for(let i=0;i<Math.round(seconds*60);i++)qa.movePlayer(1/60)
   for(const k of keys)qa.keys[k]=false
   qa.camera()
 }
 qa.start(37)
 run(.1);key();run(4);run(2,'KeyW')
 check(qa.state.g.riding&&at(720)===0&&!beam.intensity,'day riding')
 const running=tail.color.r,dim=glass.color.r
 at(0)
 const full=beam.intensity
 check(full>0&&glass.color.r>dim&&tail.color.r===running,'front lenses and running lights')
 const road=pixels()
 beam.intensity=0
 const illuminated=litPixels(road,pixels())
 beam.intensity=full
 check(illuminated>800,'no light on the road ahead')
 const direction=()=>beam.target.getWorldPosition(cam.position.clone()).sub(beam.getWorldPosition(cam.position.clone())).normalize()
 const before=direction()
 check(before.y<0&&beam.parent===body&&beam.target.parent===body,'misaligned beam')
 qa.screen('pause')
 const slider=document.getElementById('hour')
 function set(t){slider.value=t;slider.dispatchEvent(new Event('input'))}
 set(1080)
 check(close(beam.intensity,full*power.value)&&beam.intensity>0&&beam.intensity<full,'paused dusk preview')
 set(720);check(!beam.intensity&&!bloom.opacity,'paused daylight')
 set(0);document.getElementById('holdTime').click()
 qa.screen('play')
 run(.65,'KeyW','KeyA');qa.frame(performance.now())
 check(before.dot(direction())<.96&&close(beam.intensity,full),'steering and held time')
 key();run(4)
 check(!qa.state.g.riding&&!beam.intensity&&glass.color.r===dim,'parking at night')
 check(!gl.isContextLost()&&gl.getError()===gl.NO_ERROR,'WebGL failure')
 return {windows,illuminated,twilight:true,steering:true,parking:true}
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:722,height:406},offline:true}),errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,500)))
   page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,500))})
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   console.log(await page.evaluate(lamps))
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
