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
    // Cross from a walking start. The second press, just past the
    // first apex, must fire the jets and land on the opposite slab.
    const jumpBridge=heading=>{
     const eastbound=heading===east,{g}=qa.state
     walk(()=>eastbound?p.x>=20.2:p.x<=26.3,heading,8)
     check(g.grounded&&!g.sprinting,'walking takeoff')
     g.jumpQueue=.14
     for(let i=0;i<frameRate*.4;i++)frame()
     check(!g.grounded&&p.y>11.5,'bridge jump')
     g.jumpQueue=.14
     frame()
     check(g.jetTime>0&&g.speedY>0,'bridge double jump')
     walk(()=>g.grounded,heading,2)
     check(eastbound?p.x>25.85:p.x<20.65,'far side of bridge gap')
     level(10.4,'bridge landing')
    }
    walk(()=>p.z<=-2,qa.state.g.yaw,9)
    check(Math.abs(p.x+5.5)<1,'entered on the new Arena approach')
    level(1.4,'hall floor')
    if(frameRate===60){
      const {scene}=qa.state
      for(const z of [.15,-.3,-4,-13]){
        cam.position.set(-5.5,3.2,z);cam.lookAt(0,4,140)
        qa.animate(1,cam)
        for(const group of ['lensHull','clockShell','clockGlass','clockRail']){
          const layers=scene.children.filter(m=>m.name.startsWith(group+'-'))
          check(layers.length&&layers.every(m=>m.visible),group+' disappeared at the hall doorway')
        }
      }
      const glass=scene.getObjectByName('clockGlass-iron').material
      check(!glass.transparent&&glass.opacity===1&&glass.depthWrite,'opaque sidelights')
      qa.camera()
    }
    // Enter on the centreline, take the sea aisle past all three gardens,
    // cross back through the clock portal and return on the stair side.
    walk(()=>p.x>=0,east,3)
    walk(()=>p.z<=-41,north,11,true)
    level(1.4,'planter bypass')
    walk(()=>p.z<=-75,north,11,true)
    level(1.4,'beneath gallery')
    walk(()=>p.x<=-5.5,west,3)
    walk(()=>p.z<=-87,north,4)
    check(Math.abs(p.y-qa.ground(p.x,p.z))<.05,'meadow')
    walk(()=>p.z>=-74,south,5)
    level(1.4,'return through clock door')
    walk(()=>p.x<=-9,west,3)
    walk(()=>p.z>=-19,south,12,true)
    walk(()=>p.x>=-5.5,east,3)
    walk(()=>p.z>=6,south,16,true)
    check(Math.abs(p.y-qa.ground(p.x,p.z))<.05,'front trail')
    qa.start(1)
    walk(()=>p.z<=-17,north,4)
    walk(()=>p.x<=-17,west,5)
    walk(()=>p.z<=-57,north,15)
    level(10.4,'gallery')
    const probe=p.clone().set(-17.27,12.4,-59.6),axis=p.clone().set(0,1,0)
    check(qa.range(probe,axis,14)===14,'open sky above the stairs')
    const shaft=qa.range(probe,axis.set(0,0,-1),19)
    check(shaft>10&&shaft<12,'view into lift well')
    check(qa.range(probe.set(-17.27,10.88,-59.6),axis,12)<3,'surviving concrete sill')
    walk(()=>p.z<=-61.1,north,3)
    for(let i=0;i<frameRate;i++)frame()
    check(p.z> -62,'sill must stop a walk into the shaft')
    walk(()=>p.z>=-57.1,south,3)
    walk(()=>p.x>=14,east,7)
    level(10.4,'bridge approach')
    jumpBridge(east)
    walk(()=>p.x>=36,east,7,true)
    level(10.4,'platform')
    walk(()=>p.x>=41.85,east,3)
    check(Math.abs(p.y-10.4)<.3,'board tram')
    walk(()=>p.z<=-61.9,north,2)
    level(10.484,'north cab')
    walk(()=>p.z>=-52,south,4)
    level(10.484,'south cab')
    walk(()=>p.z<=-56.85,north,2)
    jumpBridge(west)
    walk(()=>p.x<=-17,west,16,true)
    level(10.4,'return across bridge')
    walk(()=>p.z>=-17,south,14,true)
    level(1.4,'down stair')
    qa.start(2)
    level(10.4,'gallery start')
    jumpBridge(east)
    walk(()=>p.x>=38,east,10,true)
    level(10.4,'gallery to platform')
    // Nothing across the void should catch a foot or block a shot.
    for(const z of [-58.91,-57,-55.09]){
     check(qa.range(probe.set(23.25,12,z),axis.set(0,-1,0),4)===4,'open span at '+z)
    }
    qa.start(2)
    walk(()=>p.x>=23.25,east,8)
    check(!qa.state.g.grounded&&p.y<9,'walk off broken bridge')
    qa.start(1)
    walk(()=>p.z<=-20,north,4)
    walk(()=>p.x>=-2,east,3)
    walk(()=>p.z<=-31,north,4)
    walk(()=>p.x>=6,east,5)
    walk(()=>p.x<=-2,west,5)
    level(1.4,'breached wall')
    const eye=p.clone(),dir=p.clone().set(0,0,1)
    for(const x of [-7.26,-4.86]){
      eye.set(x,3,-88)
      check(qa.range(eye,dir,96)===96&&qa.range(eye,dir,96,true)===96,'aligned doors past three trees')
    }
    // The new trunk crosses the old right-hand sightline but fades for the camera.
    eye.set(-3.74,3,-88)
    check(Math.abs(qa.range(eye,dir,96)-47.82)<.02&&qa.range(eye,dir,96,true)===96,'middle tree weapon and camera rays')
    check(qa.range(eye.set(-1.5,3,-4),dir,8)<5,'solid wall at former Arena opening')
    check(qa.range(eye.set(-1.5,3,-84),dir,8)<5,'solid wall at former clock opening')
    for(const [z,s] of [[0,1],[-79.52,-1]]){
      for(const x of [-5.5-2.875,-5.5+2.875]){
        const inner=qa.range(eye.set(x,3,z-s*4),dir.set(0,0,s),8)
        const outer=qa.range(eye.set(x,3,z+s*4),dir.set(0,0,-s),8)
        check(Math.abs(inner-3.49)<.01&&Math.abs(outer-4.47)<.01,'one pane through both reveals at '+[x,z])
      }
    }
    dir.set(0,0,1)
    for(const [x,z] of [[-5.5,-26.54],[-4,-39.76],[-2.5,-52.98]]){
      const hit=qa.range(eye.set(x,1.86,z-6),dir.set(0,0,1),12)
      check(Math.abs(hit-2.12)<.02,'centred planter end')
      check(qa.range(eye.set(x,3,z-6),dir,12)<6,'trunk inside planter')
      for(const side of [-1,1]){
        const edge=qa.range(eye.set(x+side*5,1.86,z),dir.set(-side,0,0),6)
        check(Math.abs(edge-3.4)<.02,'centred planter sides at '+[x,z])
      }
    }
    for(const z of [-55.4,-63.4,-71.4]){
      for(const [side,x] of [[-1,-11],[1,6]]){
        const hit=qa.range(eye.set(-5.5,3,z),dir.set(side,0,0),13)
        if(z===-71.4&&x===6)check(hit>=13,'shattered east pier')
        else check(Math.abs(hit-(Math.abs(x+5.5)-.56))<.01,'lower column at '+[x,z])
      }
    }
    qa.start(2)
    walk(()=>p.x>=3,east,3)
    walk(()=>p.z<=-67.71,north,4)
    walk(()=>p.x<=-7,west,4)
    level(10.4,'dispatch room')
    walk(()=>p.x>=-3.85,east,4)
    walk(()=>p.z<=-76,north,4)
    level(10.4,'clock housing')
    walk(()=>p.z>=-67.85,south,4)
    walk(()=>p.x>=4,east,4)
    walk(()=>p.z>=-60,south,4)
    walk(()=>p.x<=-11.86,west,4)
    walk(()=>p.z<=-68.5,north,4)
    walk(()=>p.x>=-10.98,east,2)
    level(10.4,'ticket counter')
    check(qa.range(probe.set(-12,12.26,-68.6),axis.set(1,0,0),5)===5,'open counter')
    check(qa.range(probe.set(-12,13.22,-68.6),axis,5)<2.5,'jammed shutter')
    walk(()=>p.x<=-11.86,west,2)
    walk(()=>p.z<=-74,north,5)
    level(10.4,'upper lift aisle')
    walk(()=>p.z>=-57,south,6)
    walk(()=>p.x>=5,east,6)
    level(10.4,'lift aisle to bridge')
    // Look through the torn counter and the punched opening in the car.
    check(qa.range(probe.set(5,12.23,-75.15),axis.set(-1,0,0),4)===4,'ruined ticket window')
    check(qa.range(probe.set(5,11.38,-75.15),axis,4)<1.3,'ruined ticket shelf')
    check(qa.range(probe.set(-18,8,-66),axis.set(0,-1,0),8)>6.5,'open hatch to floor')
    check(Math.abs(qa.range(probe.set(-18,8,-69.54),axis,8)-2.9)<.01,'surviving car roof')
    qa.start(2)
    walk(()=>p.x<=-17.67,west,4)
    walk(()=>p.z<=-60.27,north,2)
    qa.state.g.jumpQueue=.14
    walk(()=>p.y<2,north,2)
    walk(()=>p.z<=-68.44,north,2)
    level(1.46,'jump from the stair landing through the hatch')
    walk(()=>p.x>=-12.28,east,2)
    level(1.4,'out through broken car doors')
    walk(()=>p.x<=-17,west,2)
    level(1.46,'step back into the car')
    qa.start(1)
    walk(()=>p.x<=-9,west,3)
    walk(()=>p.z<=-68.6,north,15,true)
    walk(()=>p.x<=-12.55,west,4)
    walk(()=>p.z<=-74.12,north,3)
    walk(()=>p.x<=-14.67,west,2)
    level(1.4,'open right elevator sill')
    walk(()=>p.x>=-12.55,east,2)
    walk(()=>p.z<=-75,north,3)
    level(1.4,'lower lift aisle')
    walk(()=>p.z>=-58.25,south,6)
    walk(()=>p.x<=-18,west,3)
    level(1.4,'recessed waiting area')
    walk(()=>p.x>=8.4,east,9)
    walk(()=>p.z<=-63.1,north,2)
    level(1.4,'window seat aisle')
    // The second strike is open all the way to the crushed foundation.
    check(qa.range(probe.set(6,1,-71.4),axis.set(0,1,0),19)===19,'pier to open sky')
    check(Math.abs(qa.range(probe.set(6,18,-71.4),axis.set(0,-1,0),21)-18.39)<.03,'strike floor')
    qa.start(2)
    p.set(6,10.4,-71.4)
    qa.state.g.floor=p.y
    qa.keys.KeyW=false
    for(let i=0;i<2*frameRate;i++)frame()
    level(-.39,'fall through gallery')
    walk(()=>p.z<=-75.3,north,3)
    level(1.4,'climb out of impact')
    qa.start(2)
    // Follow the high rail on the platform approach all the way to
    // the break. Walking over chord joints must never produce a step.
    const placeRail=(z,h)=>{p.set(41.265,h,z);qa.state.g.floor=h;qa.state.g.grounded=true}
    placeRail(-68,9.96)
    walk(()=>p.z<=-90,north,8)
    check(p.y>11.4&&p.y<12.15,'ascending viaduct')
    walk(()=>p.z>=-68,south,8)
    level(9.96,'north grade to platform')
    placeRail(-46,9.96)
    walk(()=>p.z>=-25,south,8)
    check(p.y>10.8&&p.y<11.6,'arena approach')
    walk(()=>p.z<=-46,north,8)
    level(9.96,'south grade to platform')
    placeRail(-68,9.96)
    walk(()=>p.z<=-105.5,north,12)
    qa.keys.KeyW=false
    let depth=14
    for(let i=0;i<4*frameRate;i++){
     frame();depth=Math.min(depth,p.y)
     if(depth< -12&&p.y>=10.4)break
    }
    check(depth< -12,'drop to sea')
    check(p.y===10.4&&Math.abs(p.x-5)<.3,'viaduct recovery')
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
