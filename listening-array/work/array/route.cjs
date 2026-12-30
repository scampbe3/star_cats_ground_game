const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await b.newPage({viewport:{width:1366,height:768},offline:true}),errors=[]
  page.setDefaultNavigationTimeout(60000)
  page.setDefaultTimeout(45000)
  page.on('pageerror',e=>errors.push(e.message.slice(0,240)))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,240))})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,120))})
  await page.goto(pathToFileURL(path.join(__dirname,'test.html')).href+'?mute=1')
  await page.waitForFunction(()=>window.ok)
  const traces=await page.evaluate(()=>{
   let traces=[]
   const check=(pass,why)=>{if(!pass)throw Error(why+' ('+qa.state.player.root.position.toArray().map(n=>n.toFixed(2)).join(', ')+')')}
   const p=qa.state.player.root.position
   const level=(height,why)=>check(Math.abs(p.y-height)<.01,why)
   const north=0,south=Math.PI,east=-Math.PI/2,west=Math.PI/2
   for(const frameRate of [30,60,120]){
    qa.start(0)
    const {cam}=qa.state
    const frame=()=>qa.movePlayer(1/frameRate)
    const walk=(point,heading,limit,run=false)=>{
     qa.keys.KeyW=true;qa.keys.ShiftLeft=run;qa.state.g.yaw=heading
     let count=0
     while(!point()&&count++<limit*frameRate){
      frame()
      check(Number.isFinite(p.y+cam.position.x+cam.position.z),'finite camera & height')
     }
     check(point(),'could not reach '+point)
     traces.push([frameRate,...p.toArray().map(x=>Number(x.toFixed(2)))])
    }
    walk(()=>p.z<=-2,qa.state.g.yaw,9)
    level(1.4,'hall floor')
    if(frameRate===60){
      const {scene}=qa.state
      for(const z of [.15,-.3,-4,-13]){
        cam.position.set(-1.5,3.2,z);cam.lookAt(0,4,140)
        qa.animate(1,cam)
        for(const group of ['lensHull','clockShell','clockRail']){
          const layers=scene.children.filter(m=>m.name.startsWith(group+'-'))
          check(layers.length&&layers.every(m=>m.visible),group+' disappeared at the hall doorway')
        }
      }
      qa.camera()
    }
    walk(()=>p.z<=-41,north,11,true)
    level(1.4,'planter bypass')
    walk(()=>p.z<=-75,north,11,true)
    level(1.4,'beneath gallery')
    walk(()=>p.z<=-87,north,4)
    check(Math.abs(p.y-qa.ground(p.x,p.z))<.05,'meadow')
    walk(()=>p.z>=-73,south,5)
    level(1.4,'return through clock door')
    walk(()=>p.z>=6,south,16,true)
    check(Math.abs(p.y-qa.ground(p.x,p.z))<.05,'front trail')
    qa.start(1)
    walk(()=>p.x<=-10,west,3)
    walk(()=>p.z<=-57,north,15)
    level(14,'gallery')
    walk(()=>p.x>=14,east,7)
    level(14,'level bridge')
    walk(()=>p.x>=36,east,7,true)
    level(14,'platform')
    walk(()=>p.x>=41.85,east,3)
    check(Math.abs(p.y-14)<.3,'board tram')
    walk(()=>p.z<=-61.9,north,2)
    level(14.084,'north cab')
    walk(()=>p.z>=-52,south,4)
    level(14.084,'south cab')
    walk(()=>p.z<=-56.85,north,2)
    walk(()=>p.x<=-10,west,15,true)
    level(14,'return across bridge')
    walk(()=>p.z>=-11,south,14,true)
    level(1.4,'down stair')
    qa.start(2)
    level(14,'gallery start')
    walk(()=>p.x>=38,east,10,true)
    level(14,'gallery to platform')
    qa.start(1)
    walk(()=>p.z<=-20,north,4)
    walk(()=>p.z<=-31,north,4)
    walk(()=>p.x>=6,east,5)
    walk(()=>p.x<=-2,west,5)
    level(1.4,'breached wall')
    const eye=p.clone().set(-1.5,3,-88),dir=p.clone().set(0,0,1)
    check(qa.range(eye,dir,96)===96&&qa.range(eye,dir,96,true)===96,'door to door sightline')
    qa.start(2)
    walk(()=>p.x>=-2,east,1)
    walk(()=>p.z<=-62.3,north,2)
    walk(()=>p.x<=-7,west,2)
    level(14,'booth')
    walk(()=>p.x>=-2,east,2)
    walk(()=>p.z>=-57,south,2)
    qa.start(2)
    p.set(42,13.56,-103);qa.state.g.floor=13.56
    walk(()=>p.z<=-105.5,north,2)
    qa.keys.KeyW=false
    let depth=14
    for(let i=0;i<4*frameRate;i++){
     frame();depth=Math.min(depth,p.y)
     if(depth< -12&&p.y>=14)break
    }
    check(depth< -12,'drop to sea')
    check(p.y===14&&Math.abs(p.x-5)<.3,'viaduct recovery')
   }
   qa.start(1)
   const press=code=>{window.dispatchEvent(new KeyboardEvent('keydown',{code}));window.dispatchEvent(new KeyboardEvent('keyup',{code}))}
   const go=n=>{for(let j=0;j<n;j++)qa.movePlayer(1/60)}
   press('Space');go(15);check(p.y>1.6,'jump')
   press('Space');go(12);check(p.y>2.9,'double jump');go(88);check(Math.abs(p.y-1.4)<.02,'landing')
   press('Digit1');go(35)
   check(qa.state.g.primary===1,'katana')
   press('KeyF');go(36);check(p.z<-8,'dash')
   press('KeyH');go(1);check(!qa.state.player.root.visible,'hide character')
   return traces
  })
  console.log(traces.length+' checkpoints across three rates')
  await page.waitForTimeout(270)
  await page.keyboard.press('p')
  await page.waitForSelector('#pause',{timeout:3000})
  await page.waitForFunction(()=>document.pointerLockElement===null)
  await page.click('#back')
  await page.click('#inside')
  await page.keyboard.press('F3')
  await page.waitForSelector('#perf',{timeout:3000})
  await page.mouse.click(770,353)
  await page.mouse.click(680,426,{button:'right'})
  await page.waitForTimeout(3400)
  await page.keyboard.press('2')
  await page.mouse.click(760,430,{button:'right'})
  await page.waitForTimeout(500)
  assert.deepEqual(errors,[])
  console.log('Hall to coast round trip, both doors, weapon and camera rays, stair, bridge, car, sea recovery, jumping, dash, weapons, pause, menu, perf and offline loads passed.')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,720));process.exitCode=1})
