// After build.cjs, exercise the actual mouse and keyboard handlers at the docks.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function checkFit(){
 const {player}=qa.state,{root,skin}=player
 player.setPrimary(0)
 const socket=root.getObjectByName('Pistol holster'),pistol=socket.getObjectByName('Pistol')
 if(socket.parent.name!=='thighR'||socket.children.length!==2)throw Error('Expected bare thigh mount')
 // The fingertips extend well past the joints. Measure the posed glove
 // and the entire pistol, including the rear sight, through idle sway.
 const {position,skinIndex,skinWeight}=skin.geometry.attributes
 const fingers=[],v=root.position.clone()
 for(let i=0;i<position.count;i++)for(let j=0;j<4;j++){
   const bone=skin.skeleton.bones[skinIndex.getComponent(i,j)]
   if(skinWeight.getComponent(i,j)>.1&&['handR','gripR','tipR'].includes(bone.name)){
     fingers.push(i)
     break
   }
 }
 const gun=pistol.geometry.attributes.position
 for(const blade of [0,1]){
   player.setPrimary(blade)
   for(let i=0;i<32;i++){
     player.pose({t:i*.17,draw:blade,handsFree:1-blade,relax:i%2,pitch:.7*Math.sin(i)})
     root.updateMatrixWorld(true)
     let bottom=Infinity,top=-Infinity
     for(const i of fingers){
       v.fromBufferAttribute(position,i)
       bottom=Math.min(bottom,skin.applyBoneTransform(i,v).applyMatrix4(skin.matrixWorld).y)
     }
     for(let i=0;i<gun.count;i++)top=Math.max(top,v.fromBufferAttribute(gun,i).applyMatrix4(pistol.matrixWorld).y)
     const gap=bottom-top
     if(!(gap>.012&&gap<(blade?.06:.04)))throw Error('Idle pistol clearance '+gap+' with blade='+blade)
     // The glove must clear the sight with the sword arm still relaxed.
     if(blade){
       const joint=name=>player.rig.getObjectByName(name).getWorldPosition(v.clone())
       const elbow=joint('forearmR')
       const angle=joint('armR').sub(elbow).angleTo(joint('handR').sub(elbow))*180/Math.PI
       if(!(angle>167&&angle<178))throw Error('Idle sword elbow angle '+angle)
     }
   }
 }
 // With the same breathing phase the torso should stay upright all the
 // way to the grip, including when the fingers open to release it.
 player.setPrimary(2)
 player.pose({sidearm:1})
 const torso=['spine','chest','neck'].map(name=>root.getObjectByName(name))
 const upright=torso.map(b=>b.quaternion.clone())
 for(const sidearm of [.8,.65,.5,.35]){
   player.pose({sidearm})
   if(torso.some((b,i)=>b.quaternion.angleTo(upright[i])>.001))throw Error('Torso leaned for pistol')
 }
 // Freeze the stride to isolate any jump as the parent changes.
 for(const side of [0,.707,-.707]){
   for(let i=0;i<12;i++){
     const pose={move:1,phase:i/12,side,forward:Math.abs(side)||1,sidearm:.5}
     player.pose(pose)
     const before=pistol.getWorldPosition(v).clone()
     player.pose({...pose,sidearm:.50001})
     if(pistol.getWorldPosition(v).distanceTo(before)>.001)throw Error('Pistol jumped on pickup')
   }
 }
}

function trials(hz){
 qa.start(41)
 const {g,player,cam}=qa.state,game=document.getElementById('game')
 const check=(ok,reason)=>{
   if(!ok)throw Error(reason+' ('+hz+' Hz) '+JSON.stringify({
     primary:g.primary,ammo:g.ammo,shots:g.shots,cd:g.fireCd,reload:g.reload,time:g.time
   }))
 }
 const tick=()=>qa.movePlayer(1/hz)
 const run=seconds=>{for(let i=0;i<Math.round(hz*seconds);i++)tick()}
 const key=code=>{
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))
 }
 const down=(button=0)=>game.dispatchEvent(new MouseEvent('mousedown',{button}))
 const up=(button=0)=>window.dispatchEvent(new MouseEvent('mouseup',{button}))
 const tap=button=>{down(button);up(button)}
 const wheel=deltaY=>window.dispatchEvent(new WheelEvent('wheel',{deltaY}))
 const equipped=index=>g.primary===index&&player.primary===index&&!g.holstered
 g.pitch=.12
 run(.3)
 check(equipped(0)&&g.ammo===5,'Unexpected starting loadout')
 key('Digit3');run(.8)
 check(equipped(2)&&g.capacity===12&&g.ammo===12,'Missing pistol magazine')
 const inHand=()=>player.gun.visible&&player.gun.getObjectByName('Pistol')?.visible
 check(inHand()&&g.sidearm===1&&g.draw===0,'Pistol did not reach hand')
 down();tick()
 check(g.shots===1&&g.ammo===11&&!g.charge&&!g.slash,'Pistol waited for release or charged')
 run(1.35);up();tick()
 check(g.shots===1&&g.ammo===11,'Held click repeated')

 // Ignore an early duplicate, then retain a click just before cooldown ends.
 tap();tick()
 tap();run(.1)
 check(g.shots===2&&g.ammo===10,'Ignored minimum firing interval')
 tap();run(.13)
 check(g.shots===3&&g.ammo===9,'Missed the buffered tap')
 key('KeyR');run(.22)
 check(g.reload>0&&g.ammo===9,'Manual reload did not start')
 key('Digit3');run(.8)
 check(equipped(0)&&g.ammo===5,'Pistol overwrote shotgun ammo')
 key('Digit1');run(.8)
 check(equipped(1),'Missing katana')
 key('Numpad3');run(.8)
 check(equipped(2)&&g.ammo===9&&!g.reload,'Lost partial magazine on switch')
 key('Digit3');run(.8)
 check(equipped(1),'Did not return to katana')
 wheel(100);run(.8)
 check(equipped(2),'Wheel skipped the pistol')
 key('Digit2')
 check(equipped(2)&&g.secondary===1,'Secondary swap changed primary')
 wheel(-100)
 check(equipped(2)&&g.secondary===0,'Wheel up changed primary')
 key('KeyX');run(.9)
 tap(1);key('KeyR');run(.3)
 check(!player.gun.visible&&player.root.getObjectByName('Pistol holster')?.getObjectByName('Pistol'),'Pistol did not reach holster')
 check(g.holstered&&g.handsFree===1&&!g.aim&&!g.reload&&g.shots===3,'Stowed pistol accepted input')
 down();run(.9)
 check(equipped(2)&&inHand()&&g.handsFree===0,'Missing pistol on redraw')
 up();tick()
 check(!g.trigger&&g.shots===3&&g.ammo===9,'Held draw press fired pistol')
 key('KeyR');run(.12);down();run(1.15);up()
 check(g.shots===3&&!g.reload&&g.ammo===12,'Manual reload leaked a shot')

 // Keep the twelfth press down through the automatic reload.
 for(let i=1;i<=12;i++){
   down();tick()
   check(g.shots===3+i&&g.ammo===12-i&&g.magazines[2]===g.ammo,'Wrong round '+i)
   if(i<12){up();run(.17-1/hz)}
 }
 check(g.reload>0,'No automatic reload')
 run(.8)
 check(g.reload>0&&!g.ammo,'Refilled before reload finished')
 run(.4);up();tick()
 check(g.ammo===12&&!g.reload&&g.shots===15,'Held trigger fired on refill')

 // Move a real deployed sentry onto the reticle over open water. Test
 // beyond range, in range, then behind the concrete wall facing inland.
 key('Digit2');tap(2);run(1.5)
 const target=qa.eq.turret
 check(target&&!target.dropping&&target.hp===100,'Could not deploy target')
 tap(1);run(.3)
 check(g.aim===1&&!g.block,'Pistol failed to aim')
 function shootAt(distance,wall,expected){
   const dir=cam.getWorldDirection(player.root.position.clone())
   check((qa.range(cam.position,dir,distance)<distance)===wall,'Unexpected sight line')
   target.root.position.copy(cam.position).addScaledVector(dir,distance)
   target.root.position.y-=.46
   const before=g.shots
   tap();run(.6)
   check(g.shots===before+1&&target.hp===expected,'Unexpected pistol hit at '+distance+' m')
 }
 shootAt(84,false,100)
 shootAt(60,false,66)
 g.yaw=-Math.PI/2;g.pitch=0;run(.4)
 shootAt(48,true,66)
 wheel(100);run(.8)
 check(equipped(0)&&!g.aim&&g.ammo===5,'Wheel did not return to shotgun')

 // Aim through the fading quay leg behind Rose, then turn around and
 // use that very same leg as cover. Check real damage and the reticle.
 function quay(distance,behind,damage,charge=false){
   const p=player.root.position
   p.set(-187.2+distance,4,behind?-280.43:-279.57)
   Object.assign(g,{floor:4,grounded:true,speedY:0,yaw:behind?-Math.PI/2:Math.PI/2,
     pitch:0,viewTime:undefined})
   g.velocity.set(0,0,0);run(.4)
   const dir=cam.getWorldDirection(p.clone()),hit=qa.range(cam.position,dir,12)
   check(hit<12&&(hit<cam.position.distanceTo(p))===behind,'Quay leg missed test ray')
   target.root.position.copy(cam.position).addScaledVector(dir,12)
   target.root.position.y-=.46
   tick()
   check((g.sighted===target)===behind,'Quay leg hid or exposed the target')
   target.hp=100
   const shots=g.shots
   if(charge){down();run(1.15);up()}else tap()
   run(1.15)
   check(g.shots===shots+1&&100-Math.max(0,target.hp)===damage,'Shot went the wrong way at quay leg')
 }
 key('Digit3');run(.8)
 quay(3.55,false,0)
 quay(1.16,false,0)
 quay(3.92,true,34) // Lens inside the pillar.
 tap(1);run(.25)
 quay(1.6,true,34)
 wheel(100);run(.8)
 quay(3.55,false,0)
 quay(1.6,true,100,true)

 // A blocked scroll during the hit must not consume the next small
 // wheel event in recovery. Swapping also cancels a buffered rising cut.
 function recoverTo(kind,remaining){
   const cut=g.slash
   check(cut?.kind===kind,'Expected '+kind+' during recovery')
   while(g.slash===cut&&cut.spec.seconds-cut.time>remaining+1e-8)tick()
   check(g.slash===cut,'Missed '+kind+' recovery')
 }
 key('Digit1');run(.7)
 const beforeCut=g.shots,secondary=g.secondary
 tap();down();run(.14)
 wheel(-100)
 check(g.secondary!==secondary&&g.slash?.kind==='light','Secondary swap interrupted cut')
 wheel(12)
 check(equipped(1)&&g.taps.length===1,'Switched during light hit')
 recoverTo('light',.11)
 wheel(12)
 check(equipped(1)&&g.taps.length===1,'Switched too early in light recovery')
 // The edge is still left of Rose when the switch becomes bufferable.
 // Track the last katana pose before the first frame of the draw.
 const bladeTip=()=>player.root.worldToLocal(player.muzzle.getWorldPosition(player.root.position.clone()))
 function checkReturn(request,target){
   let prior=bladeTip()
   check(prior.x>.7,'Expected blade on the left')
   request()
   check(equipped(1)&&!g.taps.length&&!g.chain,'Skipped return or retained combo')
   for(let i=0;i<.36*hz&&equipped(1);i++){
     tick()
     if(!equipped(1))break
     const tip=bladeTip()
     check(g.draw===1&&tip.distanceTo(prior)*hz<38,'Blade snapped during return')
     prior=tip
   }
   check(prior.x< -1.35,'Sheathed before reaching the right side')
   check((target==='holster'?g.holstered:equipped(target))&&!g.slash&&!g.bladeExit,'Lost light swap')
 }
 recoverTo('light',.075)
 checkReturn(()=>wheel(12),2)
 run(.2);up()
 check(g.shots===beforeCut+1,'Held cut fired the new primary')
 key('Digit3');run(.8)
 check(equipped(1)&&!g.slash,'Queued cut survived the switch back')

 // An input after the cut ends must use the return already in progress.
 for(const [code,target] of [['Digit1',0],['KeyX','holster']]){
   tap();run(.46)
   check(!g.slash&&g.bladeExit?.kind==='light','Missed light settle')
   checkReturn(()=>key(code),target)
   run(.9);key(code);run(.9)
   check(equipped(1)&&g.draw===1,'Did not redraw katana')
 }

 // Breaker still hits after the spin has stopped moving Rose forward.
 tap();tap();tap()
 for(let i=0;i<2*hz&&(g.slash?.kind!=='heavy'||g.slash.u<.75);i++)tick()
 check(g.slash?.kind==='heavy'&&g.slash.u>g.slash.spec.end&&g.slash.u<g.slash.spec.hitEnd,'Missed final Breaker sweep')
 key('Digit1')
 check(equipped(1)&&g.slash,'Switched during Breaker hit')
 recoverTo('heavy',.11)
 key('Digit1')
 check(equipped(1)&&g.slash,'Switched too early in Breaker recovery')
 recoverTo('heavy',.075)
 key('Digit1')
 check(equipped(0)&&!g.slash,'Missed shotgun swap during Breaker recovery')
 const ammo=g.ammo
 tap();tick()
 check(g.ammo===ammo-1,'Shotgun ignored first press after cut')

 // One press on the return must survive until the swap window opens,
 // even while backing up or with the next combo hit already queued.
 for(const kind of ['sweep','medium']){
   key('Digit1');run(.8)
   if(kind==='sweep')window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyS'}))
   else {tap();tap()}
   tap()
   for(let i=0;i<hz&&g.slash?.kind!==kind;i++)tick()
   recoverTo(kind,.12)
   const cut=g.slash
   if(kind==='sweep')key('Digit1')
   else wheel(100)
   do{
     check(equipped(1)&&g.slash===cut,'Switched before '+kind+' returned')
     tick()
   }while(cut.spec.seconds-cut.time>.075+1e-8&&g.slash===cut)
   check(equipped(kind==='sweep'?0:2)&&!g.slash&&!g.chain&&!g.taps.length,'Dropped '+kind+' swap')
   if(kind==='sweep')window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyS'}))
 }
 qa.start(41)
 check(qa.state.g.magazines[2]===12&&qa.state.g.shots===0,'Restart retained pistol state')
 // Board and dismount with a partly spent magazine.
 const fresh=qa.state.g
 player.root.position.set(-230.3,-13.878,-214)
 fresh.floor=player.root.position.y
 run(.3);key('Digit3');run(.85);tap();run(.25)
 key('KeyE');run(2)
 check(fresh.kestrel&&fresh.riding,'Could not board with pistol')
 key('KeyE');run(2)
 check(!fresh.riding&&fresh.primary===2&&player.primary===2&&inHand()&&fresh.ammo===11,'Dismount lost pistol or ammo')
 return {hz,shots:g.shots}
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   page.setDefaultTimeout(100000)
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   await page.evaluate(()=>{window.requestAnimationFrame=()=>{}})
   for(const hz of [30,60,120])console.log(await page.evaluate(trials,hz))
   await page.evaluate(checkFit)
   assert.deepEqual(errors,[])
   console.log('Pistol trials passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
