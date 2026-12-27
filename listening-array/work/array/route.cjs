const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await b.newPage({viewport:{width:1366,height:768},offline:true}),errors=[]
  page.setDefaultNavigationTimeout(30000)
  page.setDefaultTimeout(6000)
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
        qa.animate(1,cam,qa.doors)
        for(const group of ['lensHull','wings']){
          const layers=scene.children.filter(m=>m.name.startsWith(group+'-'))
          check(layers.length&&layers.every(m=>m.visible),group+' disappeared at the hall doorway')
        }
      }
      qa.camera()
    }
    walk(()=>p.z<=-40,north,11,true)
    // Follow the same uninterrupted line from the hall, across the pad,
    // between the stepped banks and through both seals. Then sprint back.
    walk(()=>p.z<=-44,north,2)
    level(1.4,'enclosed connector')
    walk(()=>p.z<=-51,north,3)
    level(1.4,'chamber floor')
    walk(()=>p.z<=-57,north,2)
    level(1.7,'dais from hall')
    walk(()=>p.z<=-67.4,north,3)
    level(1.4,'centre aisle behind dais')
    const [outer,inner]=qa.doors.motors
    const shot=p.clone().set(-1.5,3,-86),dir=p.clone().set(0,0,1)
    const distance=(padded=false)=>qa.range(shot,dir,23,padded)
    check(inner.t===1&&outer.t===0,'independent inner door')
    walk(()=>p.z<=-74,north,2)
    level(1.4,'antechamber')
    walk(()=>p.z<=-82,north,3)
    check(outer.t===1&&inner.t===0,'independent outer door')
    check(distance()>16.9&&distance()<17.1&&distance(true)>16.7,'clear through open seal')
    walk(()=>p.z<=-88.5,north,3)
    qa.keys.KeyW=false
    for(let i=0;i<frameRate*2;i++)frame()
    check(outer.t===0&&inner.t===0,'automatic closure')
    check(Math.abs(distance()-6.29)<.001&&Math.abs(distance(true)-6.12)<.001,'closed seal weapon and camera contact')
    check(Math.abs(p.y-qa.ground(p.x,p.z))<.05,'stair to meadow')
    walk(()=>p.z>=-65,south,6,true)
    level(1.4,'sprint back to aisle')
    walk(()=>p.z>=-57,south,4)
    level(1.7,'dais from back wall')
    walk(()=>p.z>=-44,south,4)
    level(1.4,'connector on return')
    walk(()=>p.z>=-39,south,2)
    walk(()=>p.z>=6,south,12,true)
    check(Math.abs(p.y-qa.ground(p.x,p.z))<.05,'front trail')

    qa.start(2)
    level(1.4,'chamber start')
    walk(()=>p.z<=-56.7,north,3)
    walk(()=>p.x>=9.05,east,4)
    level(4.4,'east bank landing')
    walk(()=>p.x<=-1.5,west,4)
    level(1.7,'east bank descent')
    // Keep clear of the central platform's retaining wall. The outer
    // five treads on the west side continue beside the south end of it.
    qa.start(2)
    walk(()=>p.z<=-50.72,north,1)
    walk(()=>p.x<=-11.99,west,4)
    level(4.4,'west gallery landing')
    qa.state.g.yaw=-1.14;qa.camera()
    check(cam.position.x>-15.56&&cam.position.x<-14.2,'camera has space in the widened gallery')
    check(qa.state.player.root.visible,'Rose hidden at gallery landing')
    walk(()=>p.z<=-56.65,north,2)
    level(4.4,'west gallery aisle')
    qa.state.g.yaw=east;qa.camera()
    check(qa.state.player.root.visible&&cam.position.x>-15.56&&cam.position.x<-14.6,'camera facing the centre terminal')
    walk(()=>p.x>=-11.53,east,1)
    for(let i=0;i<frameRate*.4;i++)frame()
    check(p.x<-11.25,'centre terminal collision')

    if(frameRate===60){
     // Reach the rear facade from the meadow, going around the east side.
     qa.start(0)
     walk(()=>p.x>=15.6,east,3)
     walk(()=>p.z<=-91,north,23,true)
     walk(()=>p.x<=-1,west,5)
     walk(()=>p.z>=-79.6,south,4)
     qa.keys.KeyW=false
     for(let i=0;i<frameRate*2;i++)frame()
     check(outer.t===1&&inner.t===0,'player safe in open doorway')
     walk(()=>p.z>=-74,south,2)
     level(1.4,'exterior access')
     walk(()=>p.z<=-82,north,3)
     check(outer.t===1,'reverse through outer door')
     qa.start(3)
     check(outer.t===0&&inner.t===0&&distance()<6.3,'reset on restart')
     // Halfway open, a shot down the center passes but an off-center
     // shot on either side still hits the moving brass panels.
     for(const gate of [inner,outer]){
       qa.doors.reset()
       qa.doors.advance(.29,{x:-1.5,y:1.4,z:gate.z-3})
       const probe=shot.clone().set(-1.5,3,gate.z-3)
       check(qa.range(probe,dir,6)===6,'center opening at half travel')
       for(const {b,mesh} of gate.leaves){
         probe.x=-1.5+b.sign*gate.w*.8
         check(Math.abs(qa.range(probe,dir,6)-2.81)<.001,'side panel at half travel')
         check(Math.abs(mesh.position.x+b.closed-b.x)<.001,'mesh and collider alignment')
       }
     }
     qa.doors.reset()
    }
   }
   const stride=(seconds,yaw)=>{
     qa.state.g.yaw=yaw;qa.keys.KeyW=true
     for(let i=0;i<seconds*60;i++)qa.movePlayer(1/60)
   }
   qa.start(1);stride(2,Math.PI/2)
   check(p.x>-5.7&&p.x<-4.6,'receiver contact')
   stride(3,-Math.PI/2)
   check(p.x<3.7&&p.x>3.1,'sill contact')
   qa.start(0);stride(7,-Math.PI/2)
   check(p.x>20&&p.x<30,'cliff lip')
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
  console.log(JSON.stringify(traces))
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
  console.log('Hall to coast round trip, both doors, weapon and camera rays, dais, east steps, west gallery, exterior coast, jumping, dash, weapons, pause, menu, perf and offline loads passed.')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,720));process.exitCode=1})
