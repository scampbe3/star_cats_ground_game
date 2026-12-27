const { chromium }=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1280,height:720},offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.stack.slice(0,500)))
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,390))})
 page.setDefaultTimeout(14000)
 const release=process.argv.includes('--release')
 await page.goto(pathToFileURL(path.resolve(__dirname,release?'../../outputs/Star Cats - The Listening Array.html':'test.html')).href+'?mute=1')
 await page.waitForFunction(()=>window.ok||document.getElementById('status').textContent.includes('Unable'))
 console.log(await page.evaluate(()=>window.ok))
 const snap=async(name)=>{
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))
    await page.screenshot({path:path.join(__dirname,name+'.jpg'),quality:91})
    console.log(name,await page.evaluate(()=>{if(!window.qa)return '';const {mode,renderer,player}=qa.state;return [mode,renderer.info.render.calls,renderer.info.render.triangles,...player.root.position.toArray()]}))
 }
 await snap('title')
 await page.locator('#coast').click()
 await snap('approach')
 if(!release){
 await page.evaluate(()=>qa.start(1))
 await snap('interior')
 await page.evaluate(()=>qa.start(2))
 await snap('witness')
 for(const [name,x,y,z,yaw,pitch] of [['near',-1.5,0,8.6,0,.098],['harp',.72,1.4,-11,.42,.145],['sea',2,1.4,-17,-1.6,-.09],['back',-1.5,1.4,-39,0,.075],['threshold',-1.5,1.4,-46,0,.24],['westgallery',-12.04,4.4,-52,-1.14,.02],['meadow',14,0,14,.39,.13],['flank',22,0,-36,.76,.39]]){
    await page.evaluate(({x,y,z,yaw,pitch})=>{const {player,g}=qa.state;g.yaw=yaw;g.pitch=pitch;player.root.position.set(x,y||qa.ground(x,z),z);qa.camera()},{x,y,z,yaw,pitch})
    await snap(name)
 }
 }else{
 await page.keyboard.press('p');await snap('pause')
 await page.locator('#back').click();await page.locator('#inside').click()
 await snap('interior')
 await page.keyboard.press('p')
 await page.locator('#back').click();await page.locator('#witness').click()
 await snap('witness')
 await page.keyboard.press('p')
 await page.locator('#back').click();await page.locator('#cloudbank').click()
 await snap('cloudbank')
 for(const name of ['cable','tap','rain','lantern','lens','arena','cut','exchange','climb','home','bluff','cove','sunhouse','island','nursery','fork','bath','falls','vault','dam','trail','boulders','grotto','plains','fields','common','pasture','badlands','garage']){
   await page.keyboard.press('p')
   await page.locator('#back').click()
   await page.locator('#'+name).click()
   await snap(name)
 }
 }
 if(errors.length)throw Error(errors.join('\n'))
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1})
