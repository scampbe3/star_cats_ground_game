// Run after building array/test.html.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {join}=require('node:path'),{pathToFileURL}=require('node:url')

async function daylight(){
 const done=new Promise(resolve=>requestAnimationFrame(resolve))
 window.requestAnimationFrame=()=>0
 await done
 qa.start(0)
 const {g,cam,scene,renderer}=qa.state,gl=renderer.getContext()
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const uniforms=scene.children.map(m=>m.material?.uniforms).filter(u=>u?.sunDir)
 const sky=uniforms.find(u=>!u.shore),sea=uniforms.filter(u=>u.shore)
 const suns=scene.children.filter(m=>m.isDirectionalLight&&m.castShadow)
 const ambient=scene.children.find(m=>m.isHemisphereLight)
 check(sky&&sea.length===2&&suns.length===2,'missing sky, sea, receiving bed or sun')
 for(const u of sea)for(const key of ['sunDir','night','dusk'])
   check(u[key]===sky[key],'water does not share '+key)
 const direction=()=>sky.sunDir.value.clone()
 const vines=scene.getObjectByName('cloudPlant-painted').material
 const pines=scene.getObjectByName('cloudPines-pineSpray').material
 const lamps=scene.getObjectByName('plainCommon-lit').material
 check(!scene.getObjectByName('cloudPlant-lit'),'Cloudbank foliage batched with lights')
 function sample(minutes){
   qa.animate(1,cam,qa.doors,false,null,minutes)
   check(vines.color.equals(pines.color),'Cloudbank foliage out of step with trees at '+minutes)
   check(lamps.color.getHex()===0xffffff,'foliage tint on fixtures at '+minutes)
   const dir=direction(),lamp=dir.clone().setScalar(0)
   let energy=0
   for(const sun of suns){
     energy+=sun.intensity
     lamp.addScaledVector(sun.position.clone().sub(sun.target.position).normalize(),sun.intensity)
   }
   check(Math.abs(dir.length()-1)<1e-6,'invalid sun direction at '+minutes)
   if(dir.y>.2)check(dir.dot(lamp.normalize())>.999999,'light disagrees with sky at '+minutes)
   return {dir,night:sky.night.value,dusk:sky.dusk.value,energy,leaves:vines.color.g}
 }
 const midnight=sample(0),dawn=sample(360),noon=sample(720),dusk=sample(1080)
 check(midnight.leaves<.25&&noon.leaves===1&&[dawn,dusk].every(t=>midnight.leaves<t.leaves&&t.leaves<noon.leaves),
   'Cloudbank foliage should darken at night and recover its painted colours by noon')
 check(midnight.dir.y<-.4&&noon.dir.y>.4&&midnight.energy<noon.energy,'day/night lighting')
 check(midnight.night>.9&&noon.night<.1&&dawn.dusk>.5&&dusk.dusk>.5,'twilight phases')
 check(dawn.dir.dot(dusk.dir)<-.9,'sunrise and sunset on the same horizon')
 check(sample(1440).dir.distanceTo(midnight.dir)<1e-6&&sample(1439.99).dir.distanceTo(midnight.dir)<.001,'midnight jump')
 // Cross the old sky switches, including the survey turn in the pasture.
 const points=[[0,3,31],[0,3,50],[0,5,224],[-141,6,-222],[-96,42,-278],[-274,10,425],[31.999,9,510],[32.001,9,510]]
 let baseline,density
 for(const p of points){
   cam.position.set(...p)
   const {dir,night,dusk}=sample(1050)
   const now=[...dir.toArray(),night,dusk,...scene.fog.color.toArray(),
     ...suns.flatMap(s=>[...s.position.toArray(),s.intensity,...s.color.toArray()]),
     ambient.intensity,...ambient.color.toArray()]
   baseline??=now
   check(now.every((v,i)=>Math.abs(v-baseline[i])<1e-7),'location changed daylight at '+p)
   if(p[2]===510){
     density??=scene.fog.density
     check(Math.abs(scene.fog.density-density)<1e-6,'fog snapped at the survey turn')
   }
 }
 qa.camera()
 const $=id=>document.getElementById(id),hour=$('hour'),hold=$('holdTime')
 let ms=performance.now()
 const frame=(dt=50)=>qa.frame(ms+=dt)
 frame()
 const initial=direction(),elapsed=g.time
 qa.screen('pause')
 frame(30000)
 check(g.time===elapsed&&direction().equals(initial),'paused clock moved')
 check($('readout').textContent.includes('15:00'),'wrong start time')
 hour.value='0'
 hour.dispatchEvent(new Event('input',{bubbles:true}))
 hold.click()
 check(hold.checked&&$('readout').textContent.includes('00:00'),'pause controls')
 qa.screen('play')
 frame();frame()
 check(g.time>elapsed&&direction().distanceTo(midnight.dir)<1e-6,'hold stopped play or moved the sky')
 qa.screen('pause')
 hold.click()
 qa.screen('play')
 const released=g.time
 frame();frame()
 const live=direction()
 check(live.distanceTo(midnight.dir)>1e-5&&live.distanceTo(sample(g.time-released).dir)<1e-6,'wrong clock rate after release')
 // The fort yard is far from the world origin. Freeze wind and machinery
 // while the clock advances, then compare frames across two map swaps.
 cam.position.set(271,46,1311)
 cam.lookAt(272.35,42.4,1318)
 sample(900);renderer.render(scene,cam)
 const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
 let a=new Uint8Array(w*h*4),b=a.slice(),peak=0,motion=0,passes=0
 for(let i=0;i<=30;i++){
   const {energy}=sample(900+i/60)
   check(Math.abs(energy-noon.energy)<1e-6,'blend changed direct brightness')
   passes+=suns.filter(s=>s.shadow.needsUpdate).length
   renderer.render(scene,cam)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b)
   if(i){
     let change=0
     for(let j=1;j<b.length;j+=4)change+=Math.abs(a[j]-b[j])
     change/=w*h
     peak=Math.max(peak,change)
     motion+=change
   }
   ;[a,b]=[b,a]
 }
 check(motion>.005&&peak<.08,'stalled or jumping shadows in the yard '+[motion,peak])
 check(passes===2,'unexpected shadow refresh count '+passes)
 // Cross a cache boundary with the clock held between two samples. Both
 // projections must move by whole texels, even with a fractional time.
 const pin=cam.position.clone(),project=s=>pin.clone().applyMatrix4(s.shadow.matrix).multiplyScalar(s.shadow.mapSize.x)
 sample(900.625);renderer.render(scene,cam)
 const before=suns.map(project)
 cam.position.x+=51
 sample(900.625);renderer.render(scene,cam)
 for(const [i,s] of suns.entries()){
   const {x,y}=project(s).sub(before[i])
   check(Math.abs(x)+Math.abs(y)>1&&[x,y].every(n=>Math.abs(n-Math.round(n))<1e-4),'shadow grid slipped on recenter')
 }
 sample(900.625)
 check(!renderer.shadowMap.needsUpdate,'held clock refreshed shadows')
 sample(0)
 check(!renderer.shadowMap.needsUpdate,'night refreshed solar shadows')
 // Centre the +Z join inside a 2x2 derivative quad. Render the same
 // rays again with the longitude cut moved to the opposite hemisphere.
 // A bad repeat count or an implicit coarse mip shows up in this strip.
 cam.position.set(0,2000,0)
 cam.lookAt(0,2000.36,1)
 const mat=scene.children.find(o=>o.material?.uniforms===sky).material
 const source=mat.fragmentShader
 const reference=source.replace(/float turn=[^;]+;/,'$& turn=fract(turn);')
 check(reference!==source,'locate cloud longitude for seam reference')
 function strip(shader,minutes){
   mat.fragmentShader=shader;mat.needsUpdate=true
   sample(minutes)
   renderer.render(scene,cam)
   const h=gl.drawingBufferHeight,pixels=new Uint8Array(32*h*4)
   gl.readPixels(gl.drawingBufferWidth/2-16,0,32,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   return pixels
 }
 for(const t of [0,360,720,1055]){
   const actual=strip(source,t),ref=strip(reference,t)
   let error=0
   for(let i=0;i<actual.length;i++)error+=Math.abs(actual[i]-ref[i])
   check(error/actual.length<.025,'sky seam at minute '+t)
 }
 check(!gl.isContextLost()&&gl.getError()===gl.NO_ERROR,'WebGL failure')
 return {locations:points.length,phases:4,peak,passes,seam:true,pause:true,hold:true}
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:722,height:406},offline:true}),errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,500)))
   page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,500))})
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   console.log(await page.evaluate(daylight))
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
