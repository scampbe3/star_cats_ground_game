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
   function capture(){
    // Coverage samples can carry fractional alpha. Resolve against black
    // each time so the previous pose never bleeds into the comparison.
    ctx.fillRect(0,0,192,108)
    ctx.drawImage(renderer.domElement,0,0,192,108)
    return ctx.getImageData(0,0,192,108).data
   }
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
   // Record pose-time opacity before the camera pass, including any
   // weapon animation and the blade's additive light.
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
    const render=renderer.render
    let sampled=false
    renderer.render=function(sceneToDraw,eye){
     if(sceneToDraw===scene&&eye===cam){
      sampled=true
      for(const [m,[,opacity,intensity]] of materials){
       check(Math.abs(m.opacity-opacity*g.heroOpacity)<1e-6,name+' weapon faded separately from Rose')
       if(intensity!==undefined)check(Math.abs(m.uniforms.intensity.value-intensity*g.heroOpacity)<1e-6,name+' mismatched blade glow')
      }
     }
     return render.call(this,sceneToDraw,eye)
    }
    try{qa.frame(time+=1000/60)}finally{renderer.render=render}
    check(sampled,name+' missed camera pass')
    const length=clearance(),hero=player.root
    check(hero.visible&&player.shadow.visible&&player.gun.visible&&player.back.visible,name+' lost a mesh')
    check(player.gun.userData.primary===g.primary&&player.primary===g.primary,name+' incorrect weapon')
    check(materials.size>1&&player.skin.material.opacity===1,name+' missing character materials')
    for(const [m,[transparent,opacity,intensity]] of materials)
     check(m.transparent===transparent&&m.opacity===opacity&&m.uniforms?.intensity?.value===intensity,name+' left a faded material')
    const live=capture(),image=show?renderer.domElement.toDataURL('image/jpeg',.87):null
    hero.visible=false;renderer.render(scene,cam);hero.visible=true
    const clean=capture()
    const filtered=kind==='filtered'
    let bright=0,centre=0,sum=0,legible=0
    for(let i=0;i<live.length;i+=4){
     const diff=Math.max(Math.abs(live[i]-clean[i]),Math.abs(live[i+1]-clean[i+1]),Math.abs(live[i+2]-clean[i+2]))
     sum+=diff
     if(diff>35)legible++
     if(diff>70){
      bright++
      if(Math.abs(i/4%192-96)<4&&Math.abs(Math.floor(i/768)-54)<4)centre++
     }
    }
    const mean=sum/(192*108)
    if(kind==='close')check(length<.81&&g.heroOpacity<.08&&bright<160&&centre<5&&mean<12,name+' obstructed at wall')
    if(kind==='open')check(length>3&&g.heroOpacity===1&&bright>180&&centre<5,name+' failed to restore shoulder view')
    if(filtered){
     // At 20% prop opacity, Rose's silhouette should stay legible.
     check(length>3.9&&g.heroOpacity===1&&legible>180&&centre<5,name+' obscured Rose')
     // Also catch the opposite failure, a completely cut-out foreground.
     // Compare the area over her chest to the view without the equipment.
     const props=[]
     scene.traverseVisible(o=>{if(o.isMesh&&/^(plainFortProps-|Tarn S7 )/.test(o.name))props.push(o)})
     for(const prop of props)prop.visible=false
     renderer.render(scene,cam)
     const open=capture()
     for(const prop of props)prop.visible=true
     const chest=p.clone();chest.y+=1.17;chest.project(cam)
     const cx=Math.round(96*(1+chest.x)),cy=Math.round(54*(1-chest.y))
     let detail=0
     for(let y=cy-6;y<=cy+6;y++)for(let x=cx-3;x<=cx+3;x++){
       const i=(192*y+x)*4
       if(Math.max(Math.abs(live[i]-open[i]),Math.abs(live[i+1]-open[i+1]),Math.abs(live[i+2]-open[i+2]))>12)detail++
     }
     check(detail>32,name+' erased the foreground ('+detail+' pixels)')
    }
    if(kind==='zoom')check(g.aim===1&&length<1.8&&length>1.6&&g.heroOpacity===1&&centre<5,name+' left a zoom obstruction')
    if(kind==='transition'){
     if(length>1)check(centre<5,name+' blocked reticle behind hair')
     if(length>1.9)check(g.heroOpacity===1,name+' faded before reaching Rose')
    }
    views.push({name,length:+length.toFixed(2),alpha:+g.heroOpacity.toFixed(3),bright,centre,image})
   }
   g.yaw=-Math.PI/2;g.pitch=.1
   p.set(0,1.4,-8);shot('shotgun','open')
   middleClick();shot('aim','zoom',1)
   middleClick();shot('release aim','open',1)
   // Back up to Clock Hall's west wall between the ribs. The right-side
   // grip crosses the sightline before the mane does.
   for(const gap of [2.9,2.8,2.7,2.3,1.9,1.65,1.4,1.3,1,.7,.46]){
    const prior=g.heroOpacity
    p.set(-15+gap,1.4,-6.5);shot('wall '+gap,gap<=1?'close':'transition')
    check(g.heroOpacity<=prior,'fade reversed while backing up')
    if(gap===1.3){
     middleClick();shot('aim beside hilt','transition')
     check(g.aim===1,'aim beside hilt not engaged')
     middleClick()
    }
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
   // Freestanding equipment can fade between the lens and Rose. Its
   // physical volume still stops bullets and a reach toward a vehicle.
   const [shopX,shopZ]=qa.onPlains(-1600,-40)
   const propRay=p.clone().set(0,0,1)
   function foreground(name,dz,limit,dx=0){
    propRay.set(dx,0,dz)
    check(qa.range(origin,propRay,limit)<limit-.1,name+' lost shot collision')
    check(qa.range(origin,propRay,limit,true,true)<limit-.1,name+' lost boarding collision')
    check(qa.range(origin,propRay,limit,true)>limit-.01,name+' pulled camera forward')
   }
   for(const [name,x,z,yaw] of [['tool rack',3.5,9.94,0],
     ['rack back',3.5,14.7,Math.PI],['welder',-2.31,9.68,0],['repair bike',1.35,5.53,0]]){
     p.set(shopX+x,42,shopZ+z)
     Object.assign(g,{yaw,pitch:-.12,grounded:true,floor:42,viewTime:undefined,stepView:0})
     g.velocity.set(0,0,0)
     shot(name,'filtered')
     origin.copy(p);origin.y+=1.51
     foreground(name,Math.cos(yaw),3)
   }
   // A low gauge catches the padded boom as Rose backs up, even when
   // the centre of the view is above it. Check every step up to contact.
   for(const hz of [30,60,120]){
     p.set(shopX-1.87,42,shopZ+3.2)
     Object.assign(g,{yaw:0,pitch:-.24,grounded:true,floor:42,viewTime:undefined,stepView:0})
     g.velocity.set(0,0,0)
     qa.movePlayer(1/hz)
     const prev=cam.position.clone()
     qa.keys.KeyS=true
     for(let i=0;i<hz*1.25;i++){
       qa.movePlayer(1/hz)
       check(clearance()>3.9&&g.heroOpacity===1,'gauge collapsed shoulder view')
       check(prev.distanceTo(cam.position)*hz<10,'gauge camera jump')
       prev.copy(cam.position)
     }
     qa.keys.KeyS=false
     check(Math.abs(p.z-shopZ-6.67)<.03,'gauge lost physical contact')
     origin.copy(p);origin.y+=.93
     foreground('gauge',1,1)
     if(hz===60){
       shot('power gauge','filtered')
       middleClick();shot('aim past gauge','zoom',1)
       middleClick();shot('release at gauge','filtered',1)
     }
   }
   // Check props that share geometry batches with solid architecture,
   // including the rotated town and the below-sea-level docks.
   for(const [name,x,y,z,dx,dz] of [
     ['middle tree',-7.36,3,-39.76,1,0],['cloud pine',-10,1.03,-166.15,0,1],
     ['arcade stand',20.75,5.5,-208.08,1,0],['quay leg',-185,5.5,-280,-1,0],
     ['dock hoist',-213.72,-11.3,-228.94,1,0],['greenhouse',103.62,1.62,-429.14,1,0],
     ['lookout gauge',239.98,19.18,-506.53,0,-1],['town lamp',-258.6,8.95,384.2,0,-1],
     ['mine cabinet',233.46,10.1,1176.85,0,1]
   ]){
     origin.set(x,y,z)
     foreground(name,dz,4,dx)
   }
   // Follow the lower fort wall through both intact and torn-out bays.
   // A shoulder ray grazes the diagonal slices. A strafe puts the
   // camera straight behind Rose where it used to dart through a gap.
   const [yardX,yardZ]=qa.onPlains(-1600,0)
   // The freestanding lookout light fades, while the mine grille
   // deliberately passes the camera without a fade.
   origin.set(yardX+11.32,30.76,yardZ-6.8)
   foreground('lookout light',1,2)
   origin.set(yardX-65.5,43.51,yardZ-10)
   check(qa.range(origin,propRay,1.8)<1.2&&qa.range(origin,propRay,1.8,true)>1.7,
     'open mine grille lost shot or camera clearance')
   function wallWalk(name,x,z,tangent,strafe=false){
    const u=Math.sin(tangent),v=Math.cos(tangent),normal=p.clone().set(v,0,-u)
    p.set(yardX+x-v*1.1,0,yardZ+z+u*1.1)
    p.y=qa.ground(p.x,p.z)
    Object.assign(g,{yaw:tangent+(strafe?Math.PI/2:0),pitch:.09,grounded:true,floor:p.y,viewTime:undefined})
    g.velocity.set(0,0,0)
    qa.camera()
    const start=p.clone(),length=clearance(),opacity=g.heroOpacity,code=strafe?'KeyD':'KeyW'
    let blocked=false,open=false
    qa.keys[code]=true
    for(let i=0;i<144;i++){
     qa.movePlayer(1/60)
     check(Math.abs(clearance()-length)<.05&&Math.abs(g.heroOpacity-opacity)<.01,name+' camera pulsed')
     if(qa.range(origin,normal,2)<1.5)blocked=true
     else open=true
     origin.y=p.y+.5
     check(qa.range(origin,normal,2)<1.5,name+' lost the lower wall')
    }
    qa.keys[code]=false
    check(open&&blocked&&p.distanceTo(start)>8,name+' missed the breach or solid panel')
    check(strafe?length<.8:length>2,name+' failed to frame Rose')
   }
   wallWalk('lower wall',13.18,12.2,0)
   wallWalk('lower wall strafe',13.18,12.2,0,true)
   const tangent=Math.atan2(15.02,37.6)
   wallWalk('diagonal lower wall',-1.84+21*Math.sin(tangent),-38.4+21*Math.cos(tangent),tangent)
   // Keep Rose still and pan each way through the corner of the front
   // shed column, the awning post, and the solid lower gate pier.
   function pan(name,x,z,from,to,pitch,hz){
    p.set(yardX+x,24,yardZ+z)
    Object.assign(g,{yaw:from,oldYaw:from,pitch,grounded:true,floor:p.y,viewTime:undefined})
    g.velocity.set(0,0,0)
    qa.camera()
    const start=p.clone(),eye=cam.position.clone(),n=Math.ceil((to-from)*hz/.62)
    let shortest=clearance(),longest=shortest,jump=0,alpha=1,fade=0
    for(let i=1;i<=2*n;i++){
     const was=g.heroOpacity
     g.yaw=from+(to-from)*(1-Math.abs(1-i/n))
     qa.movePlayer(1/hz)
     const d=clearance()
     shortest=Math.min(shortest,d);longest=Math.max(longest,d)
     jump=Math.max(jump,cam.position.distanceTo(eye));eye.copy(cam.position)
     alpha=Math.min(alpha,g.heroOpacity);fade=Math.max(fade,Math.abs(g.heroOpacity-was))
    }
    check(start.distanceTo(p)<.01,name+' moved during stationary pan')
    check(jump<14/hz+.02&&fade<12/hz+.01,name+' camera snapped at '+hz+' Hz')
    if(name==='gate')check(shortest<.6&&longest>3,'gate stopped constraining view')
    else check(shortest>(name==='shed'?3.9:2)&&alpha===1,name+' brought camera into Rose')
    views.push({name,hz,shortest,longest,jump,alpha,fade})
   }
   for(const hz of [30,60,120]){
    pan('shed',7.56,15.54,-1.4,.6,-.235,hz)
    const post=p.clone().set(0,0,1)
    origin.copy(p);origin.y+=1.51
    check(qa.range(origin,post,2)<.75&&qa.range(origin,post,2,true)>1.9,'shed post lost shot or eye clearance')
    qa.keys.KeyS=true;g.yaw=0
    for(let i=0;i<hz/2;i++)qa.movePlayer(1/hz)
    qa.keys.KeyS=false
    check(p.z-yardZ>15.75&&p.z-yardZ<15.93,'walked through shed post')
    pan('awning',-5.65,-8.35,-.85,.85,.10,hz)
    pan('gate',-5.27,-41.6,2.28,3.12,-.18,hz)
   }
   // Strafe past both open bays of the bungalow with the shoulder camera
   // outside. A shot still hits each steel post through the open frontage.
   p.set(yardX-1.85,24.119,yardZ+14.35)
   Object.assign(g,{yaw:Math.PI/2,pitch:.067,grounded:true,floor:p.y,viewTime:undefined})
   g.velocity.set(0,0,0)
   qa.camera()
   const outward=p.clone().set(1,0,0)
   let posts=0,onPost=false
   qa.keys.KeyD=true
   for(let i=0;i<144;i++){
    qa.movePlayer(1/60)
    check(clearance()>3.9&&g.heroOpacity===1,'bungalow post pulled camera into Rose')
    const hit=qa.range(origin,outward,2)<1.5
    if(hit&&!onPost)posts++
    onPost=hit
   }
   qa.keys.KeyD=false
   check(posts>=3&&p.z<yardZ+7,'missed bungalow posts')
   check(qa.range(origin,outward.negate(),7,true)<4.1,'camera crossed rear bungalow wall')
   p.z=yardZ+10.55
   g.velocity.set(0,0,0)
   qa.keys.KeyS=true
   for(let i=0;i<36;i++)qa.movePlayer(1/60)
   qa.keys.KeyS=false
   check(p.x>yardX-1.6&&p.x<yardX-1.05,'walked through bungalow post')
   // A tilted tank lid used to pull the eye into Rose before her
   // boots reached its low edge. Walk it and a different grade, then
   // check that rays which really meet the plate still stop there.
   function walkSlope(name,hz,x,z,yaw,pitch,rise){
     p.set(yardX+x,24,yardZ+z)
     Object.assign(g,{yaw,oldYaw:yaw,pitch,grounded:true,floor:p.y,viewTime:undefined,stepView:0,speedY:0})
     g.velocity.set(0,0,0)
     qa.camera()
     const start=clearance()
     qa.keys.KeyW=true
     for(let i=0;i<.65*hz;i++){
       qa.movePlayer(1/hz)
       check(Math.abs(clearance()-start)<.035&&g.heroOpacity===1,name+' camera retracted at '+hz+' Hz')
     }
     qa.keys.KeyW=false
     check(p.y>24+rise&&g.grounded,name+' never reached the slope')
     views.push({name,hz,length:g.viewLength,alpha:g.heroOpacity})
   }
   for(const hz of [30,60,120]){
     walkSlope('tilted tank lid',hz,-19.916,49.57,3.51,-.682,.85)
     walkSlope('stair approach',hz,-14,20.8,0,-.3,.28)
   }
   origin.set(yardX-19.87,25.1,yardZ+49.3)
   const hit=qa.range(origin,arm.set(0,0,1),5,true)
   check(hit>2.55&&hit<2.9,'camera missed uphill face')
   origin.set(yardX-19.87,26,yardZ+50.4)
   const drop=qa.range(origin,arm.set(0,-1,0),3,true)
   check(drop>1.65&&drop<1.75,'camera missed padded foot of slope')
   // Check moving hair against the visible face of the scabbard in
   // its own coordinates. Include the backswing of both trailing locks.
   qa.start(29)
   const {skin,back}=player,caseMesh=back.getObjectByName('Back weapon').children.find(o=>o.isMesh)
   const local=caseMesh.matrixWorld.clone(),vertex=p.clone()
   const {position,skinIndex}=skin.geometry.attributes
   const hair=skin.skeleton.bones.map(b=>['head','mane','locks'].includes(b.name))
   const curls=[]
   for(let i=0;i<position.count;i+=4){
     if(hair[skinIndex.getX(i)]||hair[skinIndex.getY(i)])curls.push(i)
   }
   check(curls.length>0,'Missing hair sample')
   for(const [side,forward] of [[1,0],[-1,0],[0,-1],[.707,-.707],[-.707,-.707]]){
     for(let i=0;i<32;i++){
       player.pose({move:1,side,forward,speed:4.4,t:i*.17,phase:i/32,pitch:.12})
       player.root.updateMatrixWorld(true)
       local.copy(caseMesh.matrixWorld).invert().multiply(skin.matrixWorld)
       for(const j of curls){
         skin.applyBoneTransform(j,vertex.fromBufferAttribute(position,j)).applyMatrix4(local)
         const {x,y,z}=vertex
         if(y<.27||y>.61||Math.abs(z+.025*(y-.24))>.036)continue
         const thickness=Math.abs(y-.346)<.014?.033:.027
         check(-x<=thickness,'Hair through katana sheath at stride '+[side,forward,i])
       }
     }
   }
   // Exercise the real guard toggle and measure the posed skeleton. A
   // straight controller capsule can still hide a crouch in the animation.
   const height=name=>player.rig.getObjectByName(name).getWorldPosition(p.clone()).y-p.y
   for(const hz of [30,60,120]){
    const tick=seconds=>{for(let i=0;i<Math.round(seconds*hz);i++)qa.movePlayer(1/hz)}
    // Follow the actual meshes from pump to hilt and back. There is a
    // moment with both weapons on the back between the two contacts.
    qa.start(4);tick(.2)
    const sheath=player.back.getObjectByName('Back weapon')
    const grip=sheath.getObjectByName('Katana grip')
    const sling=player.back.getObjectByName('Shotgun sling')
    const edge=player.gun.getObjectByName('Katana edge')
    const swordHand=player.rig.getObjectByName('handR')
    const wrist=o=>o.localToWorld(p.clone().set(-.052,-.022,-.069))
    // The grip rolls in Rose's palm as the wrist straightens. Measure
    // the actual point of contact, not the changing wrist offset.
    const palm=()=>swordHand.localToWorld(p.clone().set(-.069,-.0397,.0402))
    const wrap=o=>o.localToWorld(p.clone().set(0,-.09,0))
    // Unwrap rotation about each forearm in its upper arm's frame.
    // Checking only the endpoints can hide a full turn during a swap.
    const measureTwist=side=>{
      const forearm=player.rig.getObjectByName('forearm'+side)
      const axis=player.rig.getObjectByName('hand'+side).position.clone().normalize()
      let last,total=0,low=0,high=0
      return ()=>{
        const {x,y,z,w}=forearm.quaternion
        const angle=2*Math.atan2(axis.x*x+axis.y*y+axis.z*z,w)
        if(last!==undefined){
          const delta=angle-last
          total+=Math.atan2(Math.sin(delta),Math.cos(delta))
          low=Math.min(low,total)
          high=Math.max(high,total)
        }
        last=angle
        return high-low
      }
    }
    for(const selecting of [1,0]){
     const right=measureTwist('R'),left=measureTwist('L')
     right();left()
     key('Digit1')
     let pass=false,slide=false,atStock=1,atGrip=1
     let previousBlade,roll=0,highPoint=0
     for(let i=0;i<Math.ceil(.7*hz);i++){
       qa.movePlayer(1/hz)
       check(right()<Math.PI&&left()<Math.PI,'Forearm wound around during the handoff')
       const h=swordHand.getWorldPosition(p.clone())
       check(sheath.visible&&sheath.parent===player.back,'Missing permanent sheath')
       const stored=sling.children.some(m=>m.isMesh&&m.visible)
       const sheathed=grip.parent===sheath
       // In grip space the handle runs along Y. The wrist must stay
       // outside its radius while the fingers close around it.
       if(sheathed){
         const v=sheath.worldToLocal(h.clone())
         check(Math.hypot(v.x,v.z,Math.max(0,v.y-.22,-.28-v.y))>.075,'Wrist crossed the katana handle')
       }
       check(Math.abs(swordHand.quaternion.w)>Math.cos(Math.PI/6),'Wrist folded during the exchange')
       check(stored||sheathed,'Both weapons in one hand')
       if(stored&&sheathed)pass=true
       else if(sheathed)check(h.distanceTo(wrist(player.gun))<.015,'Lost the shotgun during a swap')
       else{
         check(palm().distanceTo(wrap(player.gun))<.005,'Katana slipped through the hand')
         // The blade points along local Y. Isolate roll from the much
         // larger change in aim as it comes over the right shoulder.
         const q=player.gun.quaternion
         if(previousBlade){
           const delta=previousBlade.invert().multiply(q)
           roll+=2*Math.atan2(Math.abs(delta.y),Math.abs(delta.w))
         }
         previousBlade=q.clone()
         highPoint=Math.max(highPoint,p.clone().set(0,1,0).applyQuaternion(q).y)
       }
       if(edge.visible&&edge.scale.y>.01&&edge.scale.y<.16){
         const v=sheath.worldToLocal(player.gun.getWorldPosition(p.clone()))
         check(Math.hypot(v.x,v.z)<.004&&v.y<0,'Katana must slide along the sheath')
         slide=true
       }
       atStock=Math.min(atStock,h.distanceTo(wrist(sling)))
       atGrip=Math.min(atGrip,palm().distanceTo(wrap(sheath)))
     }
     check(pass&&slide&&atStock<.04&&atGrip<.04,'Missed a weapon handoff at '+hz+' Hz')
     check(highPoint>.7&&roll<Math.PI/4,'Katana should arc over the shoulder with minimal roll')
     check(edge.visible===!!selecting&&(sling.children.length>0)===!!selecting,'Incorrect stowed weapon')
    }
    key('Digit1');tick(.31);key('Digit1');tick(.4)
    check(!sling.children.length&&grip.parent===sheath&&!edge.visible,'Interrupted exchange left a duplicate')
    // X parks either primary. A left press draws it without attacking.
    for(const primary of [0,1]){
      const state=qa.state.g,ammo=state.ammo
      key('KeyX');tick(.7)
      check(state.holstered&&state.primary===primary&&sling.children.length&&
        grip.parent===sheath&&!edge.visible&&!player.gun.visible,'Failed to stow primary '+primary)
      for(const arm of ['L','R'])check(height('hand'+arm)<height('arm'+arm)-.32,'Raised empty hand')
      middleClick()
      check(state.holstered&&!state.block&&!state.aim,'Middle click drew a stowed primary')
      for(const type of ['mousedown','mouseup'])renderer.domElement.dispatchEvent(new MouseEvent(type,{button:0,bubbles:true}))
      check(!state.holstered&&!state.trigger&&!state.taps.length,'Draw click queued an attack')
      tick(.7)
      check(!state.slash&&!state.block&&!state.trigger&&!state.aim&&state.ammo===ammo,'Attacked while drawing')
      check(!state.holstered&&state.primary===primary&&state.ammo===ammo&&player.gun.visible&&
        edge.visible===!!primary&&(sling.children.length>0)===!!primary,'Failed to redraw selected primary')
      key('KeyX');tick(.49);key('KeyX');tick(.7)
      check(player.gun.visible&&state.draw===primary&&edge.visible===!!primary,'Failed to reverse X')
      key('KeyX');tick(.7);key('Digit1');tick(.7)
      check(!state.holstered&&state.primary!==primary&&player.gun.visible&&edge.visible===!primary,'Swap while stowed')
    }
    key('AltLeft');tick(.3)
    check(qa.state.g.roll&&grip.parent===sheath&&!edge.visible&&player.gun.visible&&
      swordHand.getWorldPosition(p.clone()).distanceTo(wrist(player.gun))<.005,'lost shotgun grip during roll')
    tick(.4)
    player.setPrimary(1)
    for(const sprint of [0,1]){
      const right=measureTwist('R'),left=measureTwist('L')
      const steps=Math.ceil(.64*hz)
      for(let i=0;i<=2*steps;i++){
        player.pose({t:i/hz,phase:(i/hz*(1.5+.3*sprint))%1,draw:1-Math.abs(i/steps-1),
          move:1,sprint,speed:sprint?7.25:4.85})
        check(right()<1.55*Math.PI&&left()<Math.PI,'Moving swap spun the elbow')
      }
    }
    const joint=name=>player.root.worldToLocal(player.rig.getObjectByName(name).getWorldPosition(p.clone()))
    // The wrist can still point down as the whole forearm twists outward.
    // Compare the full stride to the neutral carry, including acceleration.
    const carryTwist=measureTwist('R')
    for(const gait of [0,.25,.5,.75,1,1.5,2]){
      for(let i=0;i<32;i++){
        const phase=i/32
        const sprint=Math.max(0,gait-1)
        player.pose({t:i*.23,phase,move:Math.min(1,gait),sprint,speed:4.85+2.4*sprint,relax:i%2})
        const h=joint('handR'),e=joint('forearmR'),s=joint('armR')
        const normal=player.root.worldToLocal(swordHand.localToWorld(p.clone().set(0,-1,0))).sub(h)
        check(normal.y<-.2&&normal.x>.4,'Sword palm turned up or away at gait '+gait)
        check(carryTwist()<Math.PI/10,'Sword forearm twisted away from neutral at gait '+gait)
        const elbow=s.clone().sub(e).angleTo(h.clone().sub(e))*180/Math.PI
        check(elbow>167&&elbow<178,'Sword elbow bent or locked at gait '+gait)
        check(Math.abs(swordHand.quaternion.w)>Math.cos(Math.PI/12),'Bent wrist in carry')
        check(palm().distanceTo(wrap(player.gun))<.005,'Lost the wrap during stride')
        const axis=player.root.worldToLocal(player.gun.localToWorld(p.clone().set(0,1,0)))
          .sub(player.root.worldToLocal(player.gun.getWorldPosition(p.clone())))
        if(!gait){
          check(axis.x<-.84&&axis.z>0&&axis.z<.18,'Low guard should point out to the side')
          // Check both the initial stance and the settled idle. The free
          // hand stays low with a soft elbow and a nearly straight wrist.
          const shoulder=joint('armL'),elbowL=joint('forearmL'),hand=joint('handL')
          const flex=elbowL.clone().sub(shoulder).angleTo(hand.clone().sub(elbowL))
          check(hand.y<shoulder.y-.32&&hand.y<elbowL.y-.09&&hand.z<shoulder.z+.22,'Free hand raised in low guard')
          check(flex>.28&&flex<.8,'Free elbow folded or locked in low guard')
          check(Math.abs(player.rig.getObjectByName('handL').quaternion.w)>Math.cos(Math.PI/36),'Bent free wrist in low guard')
        }
        if(gait>=1){
          check(elbow>176,'Sword elbow crooked during stride')
          check(normal.y<-.55-.09*sprint,'Sword palm needs to face down through the stride')
          const left=joint('forearmL'),forearm=joint('handL').sub(left)
          const flex=left.sub(joint('armL')).angleTo(forearm)
          check(flex>.18&&flex<.67,'Free elbow folded or locked during stride')
          const hand=player.rig.getObjectByName('handL')
          check(Math.abs(hand.quaternion.w)>Math.cos(Math.PI/30),'Free wrist folded during stride')
        }
        if(gait===1||gait===2){
          const angle=(gait===1?-1.95:-2.27)+(gait===1?.075:.055)*Math.sin(2*Math.PI*phase)
          const elevation=(gait===1?-.246:-.13)+(gait===1?.06:.045)*Math.sin(2*Math.PI*phase)
          const q=player.root.quaternion.clone()
          const r=player.root.rotation.clone().set(Math.PI/2-elevation,angle,gait===1?.195:.245,'YXZ')
          check(axis.angleTo(p.clone().set(0,1,0).applyQuaternion(q.setFromEuler(r)))<.001,'Changed moving blade angle')
        }
      }
    }
    // Looking up tips the sheath towards the elbow as the free hand rises.
    for(const relax of [0,1])for(let i=0;i<=50;i++){
      player.pose({draw:1,relax,block:i/50,pitch:.77,t:i/hz})
      const elbow=sheath.worldToLocal(player.rig.getObjectByName('forearmL').getWorldPosition(p.clone()))
      check(Math.hypot(elbow.x,elbow.z)>.115,'Free elbow crossed the sheath while raising guard')
    }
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
    const click=()=>{
     for(const type of ['mousedown','mouseup'])renderer.domElement.dispatchEvent(new MouseEvent(type,{button:0,bubbles:true}))
    }
    // Compare actual horizontal displacement, since an attack can scale
    // the movement passed to collision without changing g.velocity.
    const flight=(keys,release,plunge,runup=.25)=>{
     const state=drawBlade()
     const steer=on=>{for(const k of keys)qa.keys[k]=on}
     steer(true);tick(runup)
     const start=p.clone(),path=[]
     if(release==='takeoff')steer(false)
     key('Space')
     for(let i=0;i<hz;i++){
       if(i===1&&release==='air')steer(false)
       if(plunge&&i===Math.round(.2*hz))click()
       qa.movePlayer(1/hz)
       path.push(p.clone().sub(start).setY(0))
       if(state.grounded)break
     }
     check(state.grounded&&path.length>.3*hz,'jump did not launch and land')
     if(plunge)check(state.slash?.kind==='plunge','missing downstrike')
     return path
    }
    for(const release of ['held','air']){
     let walk
     for(const keys of [[],['KeyA'],['KeyD'],['KeyS'],['KeyW'],['KeyW','ShiftLeft'],['KeyW','KeyD','ShiftLeft']]){
       const jump=flight(keys,release,false),dive=flight(keys,release,true)
       const label=keys.join('+')+' '+release
       check(dive.length<jump.length&&dive.every((v,i)=>v.distanceTo(jump[i])<.001),'downstrike changed horizontal motion '+label)
       const distance=dive.at(-1).length()
       if(!keys.length)check(distance<.001,'stationary downstrike drifted')
       else check(distance>.8,'lost jump momentum '+label)
       if(keys.length===1&&keys[0]==='KeyW')walk=distance
       if(keys.includes('ShiftLeft'))check(distance>walk*1.25,'lost sprint jump speed '+label)
     }
    }
    const short=flight(['KeyD'],'takeoff',true,.05).at(-1).x
    const full=flight(['KeyD'],'takeoff',true).at(-1).x
    check(short>.3&&full>short*1.2,'jump ignored speed at takeoff')
    const tip=()=>player.root.worldToLocal(player.muzzle.getWorldPosition(p.clone()))
    // Follow the same grip through entry, shoulder contact and recovery.
    // Turning the actor for a side roll must also turn the blade with her.
    for(const keys of [[],['KeyD'],['KeyW','ShiftLeft']]){
     const state=drawBlade()
     for(const k of keys)qa.keys[k]=true
     tick(.25)
     key('AltLeft')
     check(state.roll>0,'roll did not start')
     let buffered=false
     for(let i=0;i<hz&&state.roll;i++){
       if(state.roll<.1&&!buffered){click();buffered=true}
       qa.movePlayer(1/hz)
       check(player.gun.visible&&grip.parent===player.gun&&edge.visible&&edge.scale.y===1,'sheathed during roll')
       if(!state.roll)break
       check(!state.slash&&palm().distanceTo(wrap(player.gun))<.005,'lost katana grip during roll')
       const point=tip()
       check(point.y>0&&player.gun.localToWorld(p.clone().set(0,-.278,0)).y>p.y,'katana hit floor during roll')
       if(state.roll<.54&&state.roll>.14){
         const center=joint('hips').x
         check(point.x>center+.75&&joint('handR').x<center,'katana not across body during roll')
         const skull=player.gun.worldToLocal(head.getWorldPosition(p.clone()))
         check(Math.hypot(skull.x,skull.z)>.25,'katana crossed head during roll')
       }
     }
     for(const k of keys)qa.keys[k]=false
     check(buffered&&state.slash?.kind==='light','lost buffered cut after roll')
    }
    const elbowBend=()=>joint('forearmR').sub(joint('armR')).angleTo(joint('handR').sub(joint('forearmR')))
    // Check the entire edge against a cylinder around the scabbard's
    // local Y axis, including room for the curve at its far end.
    const checkClearance=()=>{
      const start=sheath.worldToLocal(player.gun.localToWorld(p.clone().set(0,.222,0))).setY(0)
      const axis=sheath.worldToLocal(player.muzzle.getWorldPosition(p.clone())).setY(0).sub(start)
      const t=Math.max(0,Math.min(1,-start.dot(axis)/Math.max(1e-8,axis.lengthSq())))
      check(start.addScaledVector(axis,t).length()>.17,'katana crossed its sheath')
    }
    // Follow the actual point through the click window, including the
    // frame when no slash is active between hits.
    for(const test of ['single','queued','walking','strafe','backpedal','late']){
     const state=drawBlade()
     if(test==='walking'){qa.keys.KeyW=true;tick(.25)}
     if(test==='strafe'){qa.keys.KeyD=true;tick(.25)}
     click()
     if(test!=='single'&&test!=='late')click()
     if(test==='backpedal')qa.keys.KeyS=true
     tick(.19)
     for(let i=0;i<hz&&state.slash?.kind==='light';i++){
       qa.movePlayer(1/hz)
       checkClearance()
       check(tip().x>.72,'blade returned early during '+test)
     }
     check(!state.slash&&state.chain?.next==='medium','wrong light recovery')
     if(test==='late'){tick(1/6);click()}
     const checkFreeArm=()=>{
       const elbow=sheath.worldToLocal(player.rig.getObjectByName('forearmL').getWorldPosition(p.clone()))
       const wrist=sheath.worldToLocal(player.rig.getObjectByName('handL').getWorldPosition(p.clone()))
       for(const v of [elbow,wrist,elbow.clone().lerp(wrist,.5)])
         check(Math.hypot(v.x,v.z)>.115,'left arm crossed the sheath during '+test)
     }
     let prior=tip()
     if(test==='single'){
       for(let i=0;i<.38*hz;i++){
         qa.movePlayer(1/hz)
         const current=tip()
         check(!state.slash&&prior.distanceTo(current)*hz<38,'single cut snapped back')
         prior=current
       }
       check(prior.x< -1&&!state.bladeExit,'did not return to guard')
       continue
     }
     for(let i=0;i<Math.round(.1*hz);i++){
       qa.movePlayer(1/hz)
       checkClearance()
       const current=tip()
       check(state.slash?.kind==='medium'&&current.x>.25,'lost left-side handoff')
       checkFreeArm()
       check(prior.distanceTo(current)*hz<34,'snap into rising cut')
       prior=current
     }
     // Finish out to the side and lower the point without folding the arm.
     while(state.slash?.kind==='medium'&&state.slash.u<.74){
       qa.movePlayer(1/hz)
       checkFreeArm()
     }
     prior=tip()
     for(let i=0;i<.54*hz;i++){
       qa.movePlayer(1/hz)
       const current=tip()
       check(prior.distanceTo(current)*hz<16,'rising cut snapped to guard during '+test)
       check(elbowBend()<.46,'elbow folded during '+test+' recovery')
       if(state.slash)checkFreeArm()
       if(i<.15*hz)check(current.x<-.93&&current.y>1.48&&current.y<2.14,'wrong rising cut finish')
       prior=current
     }
     check(!state.slash&&!state.bladeExit&&prior.y<1,'rising cut failed to settle')
    }
    const expired=drawBlade()
    click();tick(.4);tick(.2);click();tick(1/hz)
    check(expired.slash?.kind==='light','late tap should restart the combo')
    // Count from the actual recovery frame so rounding the first two
    // strikes to whole ticks doesn't change the tested grace period.
    for(const [delay,expected] of [[0,'heavy'],[.083,'heavy'],[.1,'heavy'],[.133,'light']]){
     const state=drawBlade()
     click();click()
     if(delay){
       for(let i=0;i<hz&&state.chain?.next!=='heavy';i++)qa.movePlayer(1/hz)
       check(state.chain?.next==='heavy','missing second strike')
       tick(delay)
     }
     click()
     if(!delay)tick(.755)
     let point=tip()
     for(let i=0;i<.22*hz;i++){
       qa.movePlayer(1/hz)
       const current=tip()
       if(expected==='heavy'){
         check(point.distanceTo(current)*hz<16&&current.y>1.49,'blade dipped before spin')
         check(elbowBend()<.55,'elbow folded at the transition into the spin')
       }
       point=current
       if(delay||state.slash?.kind==='heavy'&&state.slash.u>=.1)break
     }
     check(state.slash?.kind===expected,'third strike timing at '+delay)
     if(delay)continue
     for(let i=0;i<hz&&state.slash.u<.47;i++){
       qa.movePlayer(1/hz)
       if(state.slash.u<.35)continue
       const q=head.getWorldQuaternion(player.root.quaternion.clone())
       const gaze=p.clone().set(0,0,1).applyQuaternion(q)
       const up=p.clone().set(0,1,0).applyQuaternion(q)
       check(gaze.y<-.045&&gaze.y>-.26&&up.y>.95,'chin raised or head tipped during spin')
     }
     while(state.slash&&state.slash.u<.7)qa.movePlayer(1/hz)
     const heading=()=>{
       const q=head.getWorldQuaternion(player.root.quaternion.clone()).premultiply(player.root.quaternion.clone().invert())
       const v=p.clone().set(0,0,1).applyQuaternion(q)
       return Math.atan2(v.x,v.z)
     }
     let previous=heading(),settled
     point=tip()
     for(let i=0;i<.55*hz;i++){
       const recovering=!state.slash||state.slash.u>=state.slash.spec.hitEnd
       qa.movePlayer(1/hz)
       const current=tip()
       if(recovering){
         check(point.distanceTo(current)*hz<24,'blade snapped back after the spin')
         check(elbowBend()<.55,'elbow folded after the spin')
       }
       point=current
       const yaw=heading()
       if(state.slash?.u<.77)check(Math.abs(yaw)<.06,'head turned away on landing')
       if(!state.slash){
         if(settled===undefined)check(state.bladeExit?.kind==='heavy'&&point.x>0,'blade returned too early after the spin')
         settled??=yaw
         check(settled<-.17&&Math.abs(yaw-settled)<.03,'delayed head turn after spin')
       }
       check(yaw-previous<.008&&Math.abs(yaw-previous)*hz<2.8,'head jerked during recovery')
       previous=yaw
     }
     check(previous<-.1,'gaze did not settle')
     check(!state.bladeExit&&point.x< -1&&point.y<1,'blade did not settle after the spin')
    }
    // The extra arm motion must not lock out the next combo.
    for(const early of [false,true]){
     const restart=drawBlade()
     click();click();click()
     tick(1.4)
     click()
     check(!restart.taps.length,'queued another combo during the spin')
     while(restart.slash?.kind==='heavy'&&restart.slash.time<.69)qa.movePlayer(1/hz)
     if(early)click()
     while(restart.slash?.kind==='heavy')qa.movePlayer(1/hz)
     check(restart.bladeExit?.kind==='heavy','missing recovery before restart')
     const before=tip()
     if(!early)click()
     qa.movePlayer(1/hz)
     check(restart.slash?.kind==='light'&&before.distanceTo(tip())*hz<32,'lost or snapped to next opener')
    }
    const facing=()=>p.clone().set(0,0,1).applyQuaternion(head.getWorldQuaternion(player.root.quaternion.clone())
      .premultiply(player.root.quaternion.clone().invert()))
    // Both a tap and a held backpedal should settle on the original
    // release frame and take another attack on the very next tick.
    for(const hold of [true,false]){
     const sweep=drawBlade()
     qa.keys.KeyS=true
     if(hold)tick(.25)
     click()
     qa.keys.KeyS=hold
     const start=tip(),end=Math.ceil(.57*hz)
     let previous=start
     for(let i=1;i<=end;i++){
       qa.movePlayer(1/hz)
       const point=tip()
       if(hold&&i===hz/30)check(point.y<start.y-.04&&point.y>start.y-.18,'wrong back sweep windup')
       if(i===Math.round(.29*hz)){
         const glance=facing()
         check(sweep.slash?.kind==='sweep'&&glance.x<-.7&&glance.z<-.35&&Math.abs(glance.y)<.3,'missed right shoulder glance')
       }
       if(i/hz>=.55)check(previous.distanceTo(point)*hz<26,'back sweep snapped to guard')
       previous=point
     }
     check(!sweep.slash&&facing().z>.9,'did not settle on time after back sweep')
     click();qa.movePlayer(1/hz)
     check(sweep.slash?.kind===(hold?'sweep':'light'),'delayed strike after back sweep')
    }
   }
   return views
  },process.argv.includes('--views'))
  for(const {image,...stats} of views){console.log(JSON.stringify(stats));if(image)console.log(image)}
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
