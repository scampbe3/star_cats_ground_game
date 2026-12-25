// Build array/test.html first. Add --views to print the rendered checks as JPEG data URLs.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await browser.newPage({viewport:{width:720,height:405},offline:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message.slice(0,240)))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,240))})
  await page.goto(pathToFileURL(path.join(__dirname,'test.html')).href+'?mute=1')
  await page.waitForFunction(()=>window.ok)
  await page.evaluate(async()=>{
   // Let the last queued frame finish before stepping the game manually.
   const done=new Promise(resolve=>requestAnimationFrame(resolve))
   window.requestAnimationFrame=()=>0
   await done
   qa.start(1)
  })
  const views=await page.evaluate(show=>{
   const {cam,player,scene,renderer,g}=qa.state,p=player.root.position,views=[]
   const check=(ok,msg)=>{if(!ok)throw Error(msg+' at '+p.toArray().map(v=>v.toFixed(2)).join(', '))}
   const key=code=>{for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}))}
   const middleClick=()=>renderer.domElement.dispatchEvent(new MouseEvent('mousedown',{button:1,cancelable:true}))
   const canvas=document.createElement('canvas')
   canvas.width=192;canvas.height=108
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   const capture=()=>{ctx.drawImage(renderer.domElement,0,0,192,108);return ctx.getImageData(0,0,192,108).data}
   let time=performance.now()
   const origin=p.clone(),arm=p.clone(),look=p.clone()
   function clearance(){
    origin.copy(p);origin.y+=1.51+(g.stepView||0)+.09*g.aim-.52*g.crouch
    arm.copy(cam.position).sub(origin)
    const length=arm.length()
    check(length>.04&&length<4.3&&qa.range(origin,arm.normalize(),length+.1,true)>=length-.001,'camera crossed padded wall')
    cam.getWorldDirection(look)
    arm.set(-Math.sin(g.yaw)*Math.cos(g.pitch),Math.sin(g.pitch),-Math.cos(g.yaw)*Math.cos(g.pitch))
    check(look.dot(arm)>.99999,'aim changed on retraction')
    return length
   }
   // In a swap both loadouts are partially transparent. Check that the
   // camera pass gives their exact pose-time opacities back to the game.
   const materials=new Map(),pose=player.pose
   player.pose=function(options){
    pose.call(this,options)
    materials.clear()
    this.root.traverseVisible(o=>{
     const m=o.material
     if(m&&!materials.has(m))materials.set(m,[m.transparent,m.opacity,m.uniforms?.intensity?.value])
    })
   }
   // Compare the live framebuffer against the *same* frozen scene with Rose
   // removed. This detects opaque weapon, glow or hair fragments at eye level.
   function shot(name,kind,frames=48){
    for(let n=1;n<frames;n++)qa.movePlayer(1/60)
    qa.frame(time+=1000/60)
    const length=clearance(),hero=player.root
    check(hero.visible&&player.shadow.visible&&player.gun.visible&&player.back.visible,name+' lost a mesh')
    check(player.gun.userData.primary===g.primary&&player.primary===g.primary,name+' incorrect weapon')
    check(materials.size>1&&player.skin.material.opacity===1,name+' missing character materials')
    for(const [m,[transparent,opacity,intensity]] of materials)
     check(m.transparent===transparent&&m.opacity===opacity&&m.uniforms?.intensity?.value===intensity,name+' left a faded material')
    const live=capture(),image=show?renderer.domElement.toDataURL('image/jpeg',.87):null
    hero.visible=false;renderer.render(scene,cam);hero.visible=true
    const clean=capture()
    let bright=0,centre=0,sum=0
    for(let i=0;i<live.length;i+=4){
     const diff=Math.max(Math.abs(live[i]-clean[i]),Math.abs(live[i+1]-clean[i+1]),Math.abs(live[i+2]-clean[i+2]))
     sum+=diff
     if(diff>70){
      bright++
      if(Math.abs(i/4%192-96)<4&&Math.abs(Math.floor(i/768)-54)<4)centre++
     }
    }
    const mean=sum/(192*108)
    if(kind==='close')check(length<.81&&g.heroOpacity<.08&&bright<160&&centre<5&&mean<12,name+' obstructed at wall')
    if(kind==='open')check(length>3&&g.heroOpacity===1&&bright>180&&centre<5,name+' failed to restore shoulder view')
    if(kind==='zoom')check(g.aim===1&&length<1.8&&length>1.6&&g.heroOpacity===1&&centre<5,name+' left a zoom obstruction')
    if(kind==='transition'&&length>1.4)check(centre<5,name+' blocked reticle behind hair')
    views.push({name,length:+length.toFixed(2),alpha:+g.heroOpacity.toFixed(3),bright,centre,image})
   }
   g.yaw=-Math.PI/2;g.pitch=.1
   p.set(0,1.4,-8);shot('shotgun','open')
   middleClick();shot('aim','zoom',1)
   middleClick();shot('release aim','open',1)
   for(const x of [-3.6,-4.1,-4.5,-4.8,-5.04]){
    const prior=g.heroOpacity
    p.x=x;shot('wall '+x,x<=-4.5?'close':'transition')
    check(g.heroOpacity<=prior,'fade reversed while backing up')
   }
   middleClick();shot('aim at wall','close',8);check(g.aim===1,'zoom not engaged');middleClick()
   key('Digit1');shot('draw blade','close',8);check(g.primary===1&&g.draw>0&&g.draw<1,'blade swap not in progress')
   shot('blade at wall','close')
   p.x=-1.7;shot('blade','open')
   p.set(3.4,1.4,-1.72);g.yaw=Math.PI/4;g.pitch=.15
   shot('blade in corner','close')
   key('Digit1');shot('draw shotgun','close',8);check(g.primary===0&&g.draw>0&&g.draw<1,'gun swap not in progress')
   shot('shotgun in corner','close')
   for(const pitch of [-.77,0,.69])for(let i=0;i<72;i++){
    g.pitch=pitch;g.yaw=i*Math.PI/36
    qa.movePlayer(1/60);clearance()
   }
   // Look outward with the camera squeezed between the kettle shelf and Rose.
   p.set(-92,38.53,-266.68);g.yaw=.02;g.pitch=.15
   shot('weather room','close')
   check(cam.position.z< -266.45,'camera entered kettle shelf')
   key('KeyH');qa.movePlayer(1/60);check(!player.root.visible&&!player.shadow.visible,'hide toggle failed')
   key('KeyH');p.set(-1.7,1.4,-8);g.yaw=-Math.PI/2;g.pitch=.1
   shot('restore shotgun','open')
   // Exercise the real guard toggle and measure the posed skeleton. A
   // straight controller capsule can still hide a crouch in the animation.
   const height=name=>player.rig.getObjectByName(name).getWorldPosition(p.clone()).y-p.y
   for(const hz of [30,60,120]){
    const tick=seconds=>{for(let i=0;i<Math.round(seconds*hz);i++)qa.movePlayer(1/hz)}
    const drawBlade=()=>{
     qa.start(4)
     const {g}=qa.state
     g.pitch=g.yaw=g.oldYaw=0
     player.root.rotation.set(0,Math.PI,0)
     tick(.5)
     key('Digit1');tick(.65)
     return g
    }
    // Compare the same breathing frames with the sword lowered and raised.
    // Test the entire transition, hold and release, including head pitch.
    const head=player.rig.getObjectByName('head')
    const stance=()=>({
     hips:height('hips'),head:head.getWorldPosition(p.clone()).sub(p),
     angle:head.getWorldQuaternion(player.root.quaternion.clone())
    })
    drawBlade()
    const idle=Array.from({length:hz+Math.round(.3*hz)},()=>{
     qa.movePlayer(1/hz)
     return stance()
    })
    const g=drawBlade()
    const ready=height('hips'),hand=height('handR')
    middleClick()
    let guard
    for(let i=0;i<idle.length;i++){
     if(i===hz){
      guard=height('hips')
      check(g.block&&g.guardPose===.32&&g.crouch===0,'failed to hold guard')
      check(height('handR')>hand+.12&&height('handR')>height('chest')+.025,'blade not raised')
      middleClick()
     }
     qa.movePlayer(1/hz)
     const pose=stance()
     check(Math.abs(pose.hips-idle[i].hips)<.001,'guard changed idle stance')
     check(pose.head.distanceTo(idle[i].head)<.001,'guard shifted head')
     check(pose.angle.angleTo(idle[i].angle)<.001,'guard changed head angle')
     for(const foot of ['footL','footR'])check(Math.abs(height(foot)-.179)<.005,'guard lifted '+foot)
    }
    check(!g.block&&g.guardPose===0&&Math.abs(height('hips')-ready)<.023,'failed to return to ready')
    for(const code of ['KeyW','KeyD']){
     qa.keys[code]=true;tick(.28)
     const start=p.clone()
     middleClick()
     for(let i=0;i<hz/2;i++){
      qa.movePlayer(1/hz)
      check(g.block&&height('hips')>.89,'crouch while guarding with '+code)
     }
     check(p.distanceTo(start)>1,'guard stopped '+code)
     qa.keys[code]=false;tick(1)
     const stopped=stance()
     check(g.block&&stopped.head.distanceTo(idle[0].head)<.035&&stopped.angle.angleTo(idle[0].angle)<.08,'lost idle guard after '+code)
     middleClick();tick(.35)
    }
    key('KeyC');tick(.4)
    check(g.crouch>.98&&height('hips')<.6,'manual crouch lost')
    key('KeyC');tick(.4)
    check(g.crouch<.02&&height('hips')>.8,'manual crouch stuck')
    views.push({name:'blade guard '+hz+' Hz',ready,guard,matchedFrames:idle.length})
   }
   return views
  },process.argv.includes('--views'))
  for(const {image,...stats} of views){console.log(JSON.stringify(stats));if(image)console.log(image)}
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
