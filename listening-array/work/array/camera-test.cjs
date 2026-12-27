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
   // The right-side grip crosses the sightline before the mane does.
   for(const x of [-2.6,-2.7,-2.8,-3.2,-3.6,-3.85,-4.1,-4.2,-4.5,-4.8,-5.04]){
    const prior=g.heroOpacity
    p.x=x;shot('wall '+x,x<=-4.5?'close':'transition')
    check(g.heroOpacity<=prior,'fade reversed while backing up')
    if(x===-4.2){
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
   // Follow the lower fort wall through both intact and torn-out bays.
   // A shoulder ray grazes the diagonal slices. A strafe puts the
   // camera straight behind Rose where it used to dart through a gap.
   const [yardX,yardZ]=qa.onPlains(-1600,0)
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
        if(!gait)check(axis.x<-.84&&axis.z>0&&axis.z<.18,'Low guard should point out to the side')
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
