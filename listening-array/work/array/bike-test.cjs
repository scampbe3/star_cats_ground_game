const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function trips(arenaDoorX){
 const results=[],b=qa.bike.state
 const {player,cam}=qa.state,p=player.root.position,shoes=[]
 qa.bike.body.traverse(o=>{if(o.name==='Landing shoe')shoes.push(o)})
 for(const hz of [30,60,120]){
   qa.start(32)
   let {g}=qa.state,k=qa.keys
   const check=(yes,reason)=>{if(!yes)throw Error(reason+' at '+hz+' Hz, '+p.toArray()+', t='+g.time)}
   const hint=()=>document.querySelector('#ladder').textContent
   const key=(code='KeyE',repeat=false)=>{
     for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code,repeat}))
   }
   const run=(time,...keys)=>{
     for(const code of keys)k[code]=true
     for(let i=0;i<Math.round(hz*time);i++){
       qa.movePlayer(1/hz)
       check(Number.isFinite(p.y+cam.position.z+cam.fov+b.speed+b.pitch+b.roll),'Nonfinite ride')
       check(b.speed<=15.41,'Exceeded governor')
     }
     for(const code of keys)k[code]=false
   }
   const deployed=()=>shoes.filter(o=>o.visible).length
   const [townX,townZ]=qa.onTown(0,0)
   const ray=()=>qa.range(p.clone().set(townX+39,8.49,townZ+499.45),p.clone().set(1,0,0),5)
   run(.1)
   check(qa.bike.cover.visible&&b.stand&&ray()<1.2&&deployed()===0,'Missing covered bike')
   key();key('KeyE',true);run(.1)
   check(!g.riding&&!qa.bike.cover.visible&&b.stand&&!deployed()&&ray()<1.4,'Cover / key repeat')
   key('Digit1');run(.4)
   const weapon=player.primary
   function transfer(){
     const start=p.clone(),eye=cam.position.clone(),rot=cam.quaternion.clone(),pos=p.clone()
     let frames=0
     while(b.transfer&&frames++<hz*1.5){
       run(1/hz)
       check(pos.distanceTo(p)<7/hz,'Mount position jumped')
       check(rot.angleTo(cam.quaternion)<3.5/hz,'Camera snapped on transfer')
       check(eye.distanceTo(cam.position)<26/hz,'Camera jumped on transfer')
       eye.copy(cam.position);rot.copy(cam.quaternion);pos.copy(p)
     }
     check(!b.transfer&&frames>hz*.55&&start.distanceTo(p)>.9,'Missing saddle transition')
   }
   key()
   check(g.riding&&!b.stand&&!deployed()&&b.x===b.startX,'First lift')
   key('Digit1');key('KeyF');key('Space');key('KeyC')
   window.dispatchEvent(new WheelEvent('wheel',{deltaY:130}))
   transfer()
   run(2)
   check(!g.dash&&!g.jumpQueue&&!g.crouched&&g.primary===weapon,'Combat or jump leaked into bike input')
   check(ray()===5&&!b.launch&&b.x<townX+39,'Cradle blocked')
   check(/X\s+Draw/.test(hint()),'Bike draw prompt')
   check(qa.range(p.clone().set(townX+41.19,8.5,townZ+499.76),p.clone().set(0,-1,0),1)<.45,'Stand did not stay at bay')
   // Pull out of the annex, turn left between the house and garage,
   // then continue across the grass into Far Pasture.
   run(1.2,'KeyW')
   check(b.speed>4&&b.speed<7,'Throttle response')
   run(.8,'KeyW','KeyA')
   check(b.roll<-.04&&b.steer<-.8&&b.z>townZ+501,'Turn or banking')
   run(1,'KeyW')
   check(b.speed>8&&b.speed<11.8,'Early top speed')
   run(3,'KeyW')
   const pace=b.speed
   check(pace>12.9&&pace<13.4,'Cruise')
   const x=b.x,z=b.z
   key('ShiftLeft');run(.5,'KeyW')
   const peak=b.speed
   check(peak>pace+.32&&peak<=pace+2.22&&b.cool>11,'Boost missing')
   key('ShiftRight');run(1.5,'KeyW')
   check(!b.flare&&b.speed===pace&&b.cool<10.1,'Cooldown bypass')
   const click=button=>document.querySelector('#game').dispatchEvent(new MouseEvent('mousedown',{button}))
   click(2);run(.1,'KeyW')
   check(!g.rideBlade?.drawn&&!g.slash&&!player.gun.visible,'Right click drew a sheathed weapon')
   const hand=side=>player.rig.getObjectByName('hand'+side).getWorldPosition(p.clone())
   const slot=player.back.getObjectByName('Back weapon')
   const sling=player.back.getObjectByName('Shotgun sling')
   const handle=slot.getObjectByName('Katana grip')
   const edge=player.gun.getObjectByName('Katana edge')
   const hilt=slot.position.clone(),angle=slot.quaternion.clone()
   const tip=p.clone().set(0,1.292,-.092).applyQuaternion(angle).add(hilt)
   const stowed=()=>slot.visible&&slot.position.equals(hilt)&&slot.quaternion.equals(angle)
   const loaded=()=>sling.visible&&sling.children.some(o=>o.isMesh&&o.visible)
   const barrels=p.clone().set(0,0,1).applyQuaternion(sling.quaternion)
   const slope=p.clone().set(0,1,0).applyQuaternion(angle)
   const sightUp=p.clone().set(0,1,0).applyQuaternion(sling.quaternion)
   const gap=hilt.clone().sub(sling.position).dot(sightUp)-.2-.047 // sight and collar
   check(slope.dot(barrels)>.99999&&sightUp.y>0&&gap>.001&&gap<.01,'Shotgun must sit just below and parallel to the sheath')
   check(sling.position.z>-.2&&hilt.z>-.2,'Stowed weapons floating off the back')
   check(handle&&stowed()&&loaded()&&!edge.visible,'Incomplete mounted loadout')
   check(hilt.x<0&&tip.x>0&&hilt.y>.17,'Katana should sit across the right shoulder')
   check(!player.back.children.some(o=>o.isMesh),'Back mounting block returned')
   click(0)
   check(g.rideBlade?.drawn&&!g.rideBlade.queue.length,'Bike draw click queued a cut')
   key('KeyX',true)
   const wristBone=player.rig.getObjectByName('handR')
   for(let i=0;i<Math.round(hz/6);i++){
     run(1/hz,'KeyW')
     const v=slot.worldToLocal(hand('R'))
     check(Math.hypot(v.x,v.z)>.075,'Mounted reach crossed the katana handle')
     check(Math.abs(wristBone.quaternion.w)>Math.cos(Math.PI/6),'Mounted reach folded the wrist')
   }
   check(stowed(),'Sheath moved to meet the hand')
   const target=slot.localToWorld(p.clone().set(-.052,-.022,-.069))
   check(target.distanceTo(hand('R'))<.03,'Right hand missed the resting grip')
   run(1/15,'KeyW')
   const slid=slot.worldToLocal(player.gun.getWorldPosition(p.clone()))
   check(Math.hypot(slid.x,slid.z)<.004&&slid.y<-.08&&slid.y>-.2&&edge.visible,'Mounted draw must start along the sheath')
   const sweep=seconds=>{
     let highPoint=0
     for(let i=0;i<Math.round(hz*seconds);i++){
       run(1/hz,'KeyW')
       check(Math.abs(wristBone.quaternion.w)>Math.cos(Math.PI/6),'Mounted draw folded the wrist')
       if(edge.visible)highPoint=Math.max(highPoint,p.clone().set(0,1,0).applyQuaternion(player.gun.quaternion).y)
     }
     check(highPoint>.25,'Mounted blade missed the shoulder arc')
   }
   sweep(.39-1/15)
   check(g.rideBlade.drawn&&player.primary===1&&player.gun.visible&&!g.dash,'Mounted draw')
   check(/X\s+Sheathe/.test(hint()),'Bike sheathe prompt')
   function checkGrip(){
     check(loaded()&&stowed()&&handle.parent===player.gun&&edge.visible,'Lost shotgun or scabbard during a cut')
     const palm=wristBone.localToWorld(p.clone().set(-.069,-.0397,.0402))
     const wrap=player.gun.localToWorld(p.clone().set(0,-.075,0))
     check(palm.distanceTo(wrap)<.005,'Katana detached from right hand')
     const down=player.root.worldToLocal(wristBone.localToWorld(p.clone().set(0,-1,0)))
       .sub(player.root.worldToLocal(hand('R')))
     check(down.y<-.5&&Math.abs(wristBone.quaternion.w)>Math.cos(Math.PI/15),'Upturned palm or bent sword wrist')
     const joint=name=>player.root.worldToLocal(player.rig.getObjectByName(name).getWorldPosition(p.clone()))
     const shoulder=joint('armR'),elbow=joint('forearmR'),wrist=joint('handR')
     const upper=elbow.clone().sub(shoulder),lower=wrist.clone().sub(elbow)
     const bend=upper.angleTo(lower)
     check(bend<1.4,'Folded elbow during mounted cut')
     // Check the hinge in the upper arm's own frame. A screen-space
     // elbow height can pass even when the forearm bends sideways.
     const arm=player.rig.getObjectByName('armR')
     const hinge=upper.clone().cross(lower).normalize().applyQuaternion(player.root.quaternion)
     hinge.applyQuaternion(arm.getWorldQuaternion(arm.quaternion.clone()).invert())
     check(hinge.y>.96,'Sword elbow flexed off its hinge')
     if(g.slash?.kind==='light'&&Math.abs(g.slash.u-.60)<.035){
       check(lower.z>.17&&Math.abs(lower.y)<.08,'Sword forearm must reach forward over the bar')
     }
     if(!g.slash&&g.rideBlade.recovery==null){
       check(bend>.09&&bend<.34&&elbow.y<shoulder.y-.11,'Mounted guard needs a low, relaxed elbow')
       check(wrist.x<elbow.x-.11&&wrist.y<elbow.y,'Sword hand curled back toward the saddle')
     }
     const grip=player.root.localToWorld(p.clone().set(.44,1.404,.567))
     check(grip.distanceTo(hand('L'))<.005,'Left hand detached from handlebars')
     return bend
   }
   checkGrip()
   click(2);run(.115,'KeyW')
   check(!g.slash&&!g.rideBlade.queue.length,'Right click started a mounted cut')
   const point=()=>player.root.worldToLocal(player.muzzle.getWorldPosition(p.clone()))
   const guardTip=point()
   const guardZ=player.root.worldToLocal(hand('R')).z
   for(const kind of ['light','medium']){
     const side=kind==='light'?-1:1
     click(0)
     run((side<0?.12:.065),'KeyW')
     check(g.slash?.kind===kind&&g.slash.tip&&g.slash.hits instanceof Set,'Missing sword sweep')
     click(2)
     check(!g.rideBlade.queue.length,'Right click queued a mounted cut')
     checkGrip()
     // In the moving saddle frame both cuts travel from back to front.
     const before=point()
     if(side<0)check(before.z< -1&&player.root.worldToLocal(hand('R')).z<guardZ-.18,'Missing mounted pullback')
     run(.08,'KeyW')
     checkGrip()
     check(point().x*side>1.55,'Missed side of bike')
     run(.1,'KeyW')
     checkGrip()
     check(before.z<-.5&&point().z>1.45,'Wrong swing direction')
     // The second click can still come after the first swing settles.
     run(.30,'KeyW')
     check(!g.slash&&b.speed===pace,'Strike interrupted throttle')
     if(side<0)check(point().x>.75&&point().z<-.65,'Blade did not settle behind her on the left')
     else check(point().x< -1.7&&Math.abs(point().z)<.25,'Missing return to right guard')
   }
   key('KeyX');sweep(.5)
   check(!player.gun.visible&&!g.rideBlade.drawn&&stowed()&&loaded()&&handle.parent===slot&&!edge.visible,'Sheath failed')
   // Two presses during the draw, two between frames, then a second
   // press during the active swing. Each must produce two live sweeps.
   key('KeyX')
   const count=g.shots,delay=hz===30?0:Math.round(hz*.52)
   run(delay/hz,'KeyW')
   click(0)
   if(hz!==120)click(0)
   let fore,back,last,lastBend,rightHit=false,leftHit=false,wide=false,behind=false
   let lowFinish=0
   for(let i=delay;i<Math.round(1.5*hz);i++){
     if(i-delay===24&&hz===120)click(0)
     run(1/hz,'KeyW')
     if(g.rideBlade.u<1)continue
     const bend=checkGrip(),tip=point(),s=g.slash
     if(lastBend!=null)check(Math.abs(bend-lastBend)*hz<6.5,'Elbow snapped between frames')
     lastBend=bend
     if(s){
       const first=s.kind==='light',side=first?-1:1
       if(first)fore=s
       else if(!back){
         check(s.kind==='medium'&&fore?.sounded&&fore.hits!==s.hits,'No independent left cut')
         check(last.z<-.65&&last.x>.75&&last.distanceTo(tip)<.16,'Combo snapped at the left handoff')
         check(Math.abs(s.time-1/hz)<1e-6,'Delayed second strike')
         back=s
       }
       if(tip.z>1.65)check(tip.y<1.5,'Mounted blade lifted too high over the nose')
       if(!first&&s.u>s.spec.end){
         if(tip.x<guardTip.x-.12)wide=true
         if(wide&&tip.x< -1.2&&tip.z<guardTip.z-.85)behind=true
         // From behind, a high backswing can project right onto the
         // neutral pose. Compare both tips in this frame's chase view.
         if(tip.z<guardTip.z-.65){
           cam.updateMatrixWorld()
           const screenY=v=>player.root.localToWorld(v.clone()).project(cam).y
           if(screenY(guardTip)-screenY(tip)>.09)lowFinish+=1/hz
         }
       }
       if(s.u>=s.spec.start&&s.u<=s.spec.end){
         check(tip.x*side>.3&&s.dir.x*side*Math.cos(b.yaw)-s.dir.z*side*Math.sin(b.yaw)>.99,'Wrong attack side')
         if(tip.x*side>1.55&&Math.abs(tip.z)<.55){
           check(tip.y>.98&&tip.y<1.33,'Missed side strike height')
           if(first)rightHit=true
           else leftHit=true
         }
       }
     }
     last=tip
   }
   check(rightHit&&leftHit&&back?.sounded&&g.shots===count+2&&!g.slash&&b.speed===pace,'Left-click combo')
   check(wide&&behind&&point().distanceTo(guardTip)<.04,'Second cut must swing wide and behind before settling')
   check(lowFinish>=.05,'Second cut disappeared into guard in the chase camera')
   check(Math.hypot(x-b.x,z-b.z)>78&&b.z>townZ+602&&g.stamina===100,'Cross-country run')
   key();run(.37)
   check(g.riding&&b.speed>0&&b.speed<pace,'Jumped off at speed')
   run(1.17)
   transfer()
   check(!g.riding&&!b.speed&&deployed()===3&&b.gear===1&&!b.lift,'Failed to park')
   check(player.primary===weapon&&player.gun.visible&&g.grounded,'Did not restore foot loadout')
   check(loaded()&&stowed()&&handle.parent===player.gun&&edge.visible,'Lost shotgun or scabbard on foot')
   const loc=p.clone()
   for(const shoe of shoes){
     shoe.getWorldPosition(loc)
     check(Math.abs(loc.y-qa.ground(loc.x,loc.z))<.045,'Floating foot')
   }
   const landing=[b.x,b.z]
   key('KeyX');run(.65)
   key();transfer();run(.67)
   check(g.riding&&!b.launch&&!deployed()&&b.x===landing[0]&&b.z===landing[1],'Remount moved or reset bike')
   key('KeyF')
   check(g.holstered&&!g.rideBlade?.drawn&&!g.dash,'F changed the mounted loadout or started a dash')
   key('ShiftLeft');check(b.cool<5,'Remount reset boost')
   run(1.4,'KeyS')
   check(b.speed< -3&&b.speed> -4,'Reverse')
   run(.5,'Space')
   check(b.speed===0,'Brake')
   // Let the second-click window expire. The quiet return travels out
   // in front of Rose and stops at guard, without another attack.
   key('KeyX');run(.6)
   const idleTip=point(),single=g.shots
   click(0);run(.5)
   let crossed=false
   for(let i=0;i<Math.round(.8*hz);i++){
     run(1/hz)
     checkGrip()
     const tip=point()
     check(!g.slash&&g.shots===single+1,'Single click triggered another strike')
     check(tip.y<1.6&&(tip.x>0||tip.z>-.25),'Return went overhead or past guard')
     if(tip.z>1.5)check(tip.y<1.2,'Quiet return lifted the tip over the nose')
     if(tip.z>1.9)crossed=true
   }
   check(crossed&&point().distanceTo(idleTip)<.04,'Missing low return to right guard')
   key('KeyX');run(1.5)
   key('ShiftRight');run(.1,'KeyW')
   check(b.cool>11.8&&b.flare>0,'Boost did not recharge')
   key();run(2.2)
   check(!g.riding&&deployed()===3,'Second park')
   check(g.holstered&&player.primary===weapon&&!player.gun.visible&&handle.parent===slot&&loaded(),'Bike parking drew a stowed katana')
   key('KeyX');run(.65)
   check(edge.visible&&handle.parent===player.gun,'Did not redraw katana after parking')
   key();transfer()
   check(g.riding,'Second remount')
   qa.start(32);g=qa.state.g;k=qa.keys;run(.1)
   check(!g.riding&&b.covered&&b.stand&&!deployed()&&player.gun.visible,'Restart')
   key();key();run(6,'KeyW')
   check(g.riding&&!b.speed&&b.x>townX+29&&b.x<townX+30,'Failed to stop at building')
   run(1.4,'KeyS')
   check(b.x>townX+31,'Stuck on collision')

   // Start already mounted, with the five supports on actual Badlands
   // triangles. Measure travel as well as the indicated speed.
   const approach=(x,z,yaw,seconds,speed=pace,f=qa.ground)=>{
     const {sin,cos,hypot,abs,min,max}=Math,s=sin(yaw),c=cos(yaw)
     Object.assign(b,{x,z,yaw,speed,y:f(x,z),height:f(x,z),contact:null,steer:0,cool:0,
       fall:null,safe:null,previousSafe:null,impact:0,hold:false,splash:0,
       front:f(x+1.06*s,z+1.06*c),rear:f(x-1.06*s,z-1.06*c),
       left:f(x+.47*c,z-.47*s),right:f(x-.47*c,z+.47*s)})
     g.yaw=yaw+Math.PI;g.pitch=-.15;g.viewTime=undefined
     let slowest=speed,travel=speed,furthest=0,grade=0,boom=10,air=0,clearance=0
     for(let i=0;i<Math.round(seconds*hz);i++){
       const old=b.speed,ax=b.x,az=b.z
       run(1/hz,'KeyW')
       check(old-b.speed<1.15,'Abrupt stop')
       slowest=min(slowest,b.speed)
       travel=min(travel,hypot(b.x-ax,b.z-az)*hz)
       furthest=max(furthest,(b.x-x)*s+(b.z-z)*c)
       grade=max(grade,abs(b.front-b.rear)/2.12)
       clearance=max(clearance,b.y-qa.ground(b.x,b.z))
       if(b.fall?.vy<0)air+=1/hz
       if(b.rear-b.front>1.8)boom=min(boom,g.viewLength)
     }
     return {slowest,travel,furthest,grade,boom,air,clearance}
   }
   const east=Math.PI/2
   const [baseX,baseZ]=qa.onPlains(-1500,0)
   const passAt=(s,t,...args)=>approach(...qa.onPlains(-s,t),...args)
   // On the bend, positive t points along the bank normal, not due east.
   const crossSection=(s,t,dir)=>{
     const [x,z]=qa.onPlains(-s,t),[u,v]=qa.onPlains(-s,t+dir)
     return [x,z,Math.atan2(u-x,v-z)]
   }
   const offset=()=>qa.survey(b.x,b.z)[1]
   // Ride both ways over the sanded-in flight. The steps share
   // a shallow crown, including the path through both folded rails.
   for(const [s,t,yaw,time,speed,dist] of [
     [1609,-28,Math.PI,1.6,5,11.5],[1596,-28,0,1.48,6,11],
     [1609,-29.16,Math.PI-.185,1.4,5,9.5],
     [1606.38,-33.5,east,1.2,5,7],[1606.56,-27.85,Math.PI,2.3,0,8]
   ]){
     const pass=passAt(s,t,yaw,time,speed)
     check(!pass.air&&!b.fall&&!b.contact&&pass.slowest>=0&&(!speed||pass.travel>0)&&pass.furthest>dist&&
       pass.clearance>.045&&pass.clearance<.21,'Snagged on broken steps at '+[s,t]+' '+JSON.stringify(pass))
   }
   // Ride over the buried steps to the east bungalow. Its steel
   // porch post stops the bike while the open bays remain accessible.
   passAt(1603.1,-33.5,east,0,0)
   run(3.2,'KeyW')
   check(b.x>baseX-24.35&&b.x<baseX-23.6&&b.contact&&!b.speed,'Missed bungalow post beyond stair rubble '+(b.x-baseX))
   // Cross three different stones on the shoulders of the wash.
   for(const [s,d] of [[909,16],[956,21],[984,-17]]){
     const t=qa.wash(s)+d
     for(const dir of [1,-1]){
       const pass=approach(...crossSection(s,t-4.7*dir,dir),1.2,6)
       check(!pass.air&&!b.fall&&!b.contact&&pass.slowest>0&&pass.furthest>7.4&&
         pass.clearance>.45&&pass.clearance<1.25,'Snagged on wash stone at '+[s,d,dir])
     }
   }
   const rockT=qa.wash(987)-19
   approach(...crossSection(987.6,rockT-4,1),0,0)
   run(2.1,'KeyW')
   check(offset()<rockT-1.6&&b.contact&&!b.speed,'Rode over large boulder')
   // A climb above the 1.17 walking grade must be possible even from
   // a standing start on the bank. The descent carries more momentum.
   const up=approach(...crossSection(821,38,1),2.5)
   check(up.grade>1.2&&up.travel>2&&up.slowest<4.5&&offset()>54&&b.speed>6,'Bank climb')
   approach(...crossSection(821,46,1),3,0)
   check(offset()>52,'Could not restart uphill')
   const down=approach(...crossSection(821,54,-1),1.4)
   check(down.travel>9&&offset()<38,'Lost momentum downhill')
   const across=approach(...crossSection(888,22,1),1.5)
   check(across.travel>9&&offset()>39,'Caught on cross slope')
   const steep=passAt(1011,-6,-east,2.5)
   check(steep.furthest>6&&steep.furthest<7&&steep.slowest< -1&&b.x>baseX-12&&!b.speed,'No controlled rollback')
   const held=b.x
   run(.8,'KeyW')
   check(b.x===held,'Repeated rollback under throttle')
   run(.65,'KeyW','KeyA')
   check(b.speed>0&&b.yaw> -1,'Could not steer off bank')
   const drop=passAt(1011,-22,east,1.7)
   check(drop.grade>1.7&&drop.travel>6&&b.x>baseX-6&&drop.boom>4.8&&drop.boom<10,'Steep descent or camera snag')
   const shelf=approach(...crossSection(961,-80,-1),2)
   check(shelf.air>.75&&shelf.travel>7&&offset()< -101&&!b.fall&&Math.abs(b.y-qa.ground(b.x,b.z))<.05,'Badlands ledge landing')
   const roof=approach(...qa.onTown(-456,-14),0,1.9,pace,()=>12.58)
   check(roof.air>.6&&roof.travel>12&&b.z>townZ+480&&!b.fall&&Math.abs(b.y-7.45)<.05,'Vertical market roof drop')
   // Hit both shoulders and the centre of the old coastal turnoff.
   for(const s of [1236,1249,1255]){
     const bank=passAt(s,qa.westFork(s),-east,4)
     check(bank.furthest>6&&bank.furthest<19&&b.y<21,'Open coastal spur at '+s)
   }
   // Cross the gate and cable span on both shoulders as well as the centre.
   // Both upright bridge leaves must stop the bike before the gorge.
   for(const dir of [-1,1]){
     const yaw=dir>0?0:Math.PI
     for(const dx of [-3.35,0,3.35]){
       const service=passAt(1348-33*dir,-64+dx,yaw,5.05)
       check(!service.air&&!b.fall&&service.travel>11&&service.furthest>65&&
         service.grade>.1&&Math.abs(b.y-22)<.1,'Suspension bridge at offset '+dx)
     }
     const stopped=passAt(1850-38*dir,24,yaw,2.6)
     check(!stopped.air&&!b.fall&&stopped.furthest>8&&stopped.furthest<9&&!b.speed,'Raised drawbridge')
   }
   qa.bridge.reset(true)
   for(const dir of [-1,1]){
     const yaw=dir>0?0:Math.PI
     const crossing=passAt(1850-34*dir,24,yaw,5.2)
     check(!crossing.air&&!b.fall&&crossing.travel>11&&crossing.furthest>68&&
       Math.abs(b.y-7)<.1,'Lowered drawbridge')
   }
   // Steer through the bends with the normal bike controls. Place
   // the bike once per route, then follow a point a few metres ahead.
   function rideRoute(points,pace){
     const [[s,t],[u,v]]=points
     const [x0,z0]=qa.onPlains(-s,t),[x1,z1]=qa.onPlains(-u,v)
     approach(x0,z0,Math.atan2(x1-x0,z1-z0),0,0)
     let next=1
     for(let i=0;next<points.length&&i<hz*90;i++){
       const [s,t]=points[next],[u,v]=qa.onPlains(-s,t),x=u-b.x,z=v-b.z
       if(Math.hypot(x,z)<(next===points.length-1?1:4)){next++;continue}
       const yaw=Math.atan2(x,z)-b.yaw
       const turn=Math.atan2(Math.sin(yaw),Math.cos(yaw))+.15*b.steer
       k.KeyA=turn>.035;k.KeyD=turn<-.035;k.KeyW=b.speed<pace
       qa.movePlayer(1/hz)
       check(!b.fall&&!b.splash&&!b.contact,'Bike lost trail toward '+[s,t])
     }
     k.KeyA=k.KeyD=k.KeyW=false
     check(next===points.length,'Bike stuck before '+points[next])
   }
   const fort=Array.from({length:63},(_,i)=>[1440+i*2,qa.campLane(1440+i*2)])
   fort.push([1571,-5.3],[1578,-1.75],[1590,1.35],[1601,2.1],[1617,2.1],
     [1623,1],[1626,-5],[1625,-12],[1621,-14.5],[1611,-14.5],[1572,-14.5],
     [1566,-15.2],[1565,-20],[1565,-34],[1565,-40],[1576,-40],[1584,-40])
   rideRoute(fort,6.5)
   check(Math.abs(b.y-42)<.1,'Missed upper gate')
   rideRoute(fort.reverse(),6.5)
   check(Math.abs(b.y-9)<.1,'Missed ore yard')
   // Hug the inside of the widened entrance past the recessed kitchen,
   // swing past the broken roof and take the rubble-strewn turn both ways.
   const inside=[[1560,-7],[1567,-6],[1578,-3.45],[1588,-3.1],[1594,-2.4],
     [1602,1.45],[1617,1.45],[1628,-1],[1634,-5],[1635,-12],[1631,-14],[1623,-14.5]]
   rideRoute(inside,6)
   rideRoute(inside.reverse(),6)
   // Follow the gate bend, both joints and the last sweep past the farm.
   // The crater approach rests on rolling sand beyond the house pads.
   const haul=Array.from({length:271},(_,i)=>[1685+2*i,qa.wash(1685+2*i)])
   rideRoute(haul,11)
   const [rimS,rimT]=qa.craterLane(300),[rimX,rimZ]=qa.onPlains(-rimS,rimT)
   check(Math.hypot(b.x-rimX,b.z-rimZ)<1&&Math.abs(b.y-qa.ground(b.x,b.z))<.1,'Missed crater approach')
   rideRoute(haul.reverse(),11)
   const descent=Array.from({length:227},(_,i)=>qa.craterLane(300-i))
   rideRoute(descent,10)
   check(Math.abs(b.y+66)<1,'Crater bottom')
   rideRoute(descent.reverse(),10)
   check(Math.abs(b.y-7)<1,'Crater return')
   // Keep both hauls open in either direction. The final pass uses
   // the original ladder line, ending before the new cliff rail.
   for(const [s,t] of [[1211,-42],[1378,-64],[1239,33],[1426,-4],[1774,17.3],[1579,-43.2]])for(const dir of [-1,1]){
     const pass=passAt(s-dir*10,t,dir===1?0:Math.PI,1.6)
     check(!b.fall&&pass.travel>10&&pass.furthest>19,'Checkpoint at '+s)
   }
   // Continuing straight out of the gate should meet the guard rail.
   passAt(1584,-43.2,Math.PI,2.4)
   check(!b.fall&&b.z>baseZ+63&&b.z<baseZ+67,'Missed the stairhead guard')
   // From inside the lower gate the old stair is now a cliff. The
   // mine-side slope and the final outpost gullies also used to be ramps.
   passAt(1565,-7,-east,1.6,5)
   check(b.x>baseX-12&&b.y<25,'Skipped the switchback')
   for(const s of [1534,1541,1551,1556]){
     passAt(s,-33,-east,3,13.2)
     check(b.x>baseX-51&&b.y<29,'Climbed mine shoulder at '+s)
   }
   // Check diagonals on the switchback and the old shoulder around
   // the mine. The flattened guard is passable from the top.
   for(const [s,t,yaw] of [[1525,-41,-.93],[1529,-40,-2.01],[1535,-35,-2.13],
      [1552,-22,.57],[1548,-39,-.5],[1555,-32,.29],[1494,-112,-.13]]){
     passAt(s,t,yaw,3,8)
     check(b.y<29&&b.z<baseZ+61,'Climbed off the wash at '+[s,t])
   }
   passAt(1565,-42,-east,2,8)
   check(b.x<baseX-55&&b.y>40,'Blocked by the fallen rail')
   // The breach above the road is a drop, clear through to the sand.
   passAt(1644,-1,.78,3,8)
   check(b.x>baseX+17&&b.y<19&&!b.fall,'Caught on the broken lower wall')
   passAt(1655,9,-2.36,3,8)
   check(b.y<20,'Rode up through the breach')
   // At speed the forward fan can meet the opposite side of the shaft.
   // It must not ride back up the wall or trigger a sea splash.
   for(const [s,speed] of [[1337,0],[1337,pace],[1340,15.4]]){
     passAt(s,-84,-east,0,speed)
     const start=b.x
     let lowest=b.y
     for(let i=0;i<5*hz;i++){
       run(1/hz,'KeyW')
       lowest=Math.min(lowest,b.y)
       check(!b.splash,'Water in the dry sinkhole')
       if(b.returned)break
     }
     check(lowest< -11&&g.riding&&b.returned&&b.hold&&!b.fall&&!b.speed&&b.y>5&&
       start-b.x>=0&&start-b.x<7,'Failed to recover from the sinkhole')
   }
   for(const t of [-24,48]){
     passAt(1760,t,0,3,15.4)
     check(!b.fall&&b.z<baseZ+274,'Bypassed drawbridge wall at '+t)
   }
   // The two shoulders used to act as ramps around the gate.
   for(const side of [-1,1])for(const d of [16,19,22]){
     passAt(1413,-4+side*d,0,2.5,15.4)
     check(b.z<baseZ+38,'Passed around watch post at '+side*d)
   }
   // The former end of the cape now leads inland. Use the sea face.
   passAt(1014,60,east,.28,1.3)
   run(.75,'Space')
   check(!b.speed&&b.fall&&b.y>22,'Braking on lip')
   key();run(.1)
   check(!b.stop&&!b.park,'Parking locked the controls over an edge')
   run(1.8,'KeyS')
   check(b.x<baseX+59.8&&!b.fall&&b.speed< -1,'Could not back away from the lip')
   for(const [s,d,dir,speed,t] of [[970,57,1,pace,1.7],[734,-123,-1,0,3],[1011,60,1,0,3.4]]){
     const [x,z,yaw]=crossSection(s,d,dir)
     const rim=approach(x,z,yaw,t,speed)
     check(rim.air>.75&&b.fall?.vy< -12&&rim.furthest>14&&b.speed>6,'Stalled at sea cliff')
     key()
     run(.65,'KeyW')
     check(g.riding&&b.splash&&!b.gear&&b.y<qa.waterAt(b.x,b.z),'Parked in air or missed splash')
     run(1.2,'KeyW')
     check(g.riding&&!b.fall&&!b.speed&&b.hold&&b.y>5&&Math.hypot(b.x-x,b.z-z)<7,'Failed to recover on land')
     run(.6,'KeyS')
     check(b.speed< -1&&!b.hold,'Stuck after water recovery')
   }
   const wall=approach(...qa.onTown(-499.45,38),-east,2,15.4)
   check(wall.furthest<=8.761&&wall.slowest<-.5&&b.x>townX+29.4&&!b.speed,'Head-on cushion')
   const skim=approach(...qa.onTown(-502,55),-.4*east,2.25)
   check(skim.travel>6&&b.z>townZ+523&&b.yaw>-.2,'Snagged on garage corner')
   const stairs=approach(arenaDoorX,10,Math.PI,1.1)
   check(stairs.travel>11&&b.z< -3&&Math.abs(b.y-1.4)<.01,'Stuck climbing Hall steps')
   const exit=approach(arenaDoorX,-6,0,1.1,pace,()=>1.4)
   check(exit.travel>11&&b.z>7&&Math.abs(b.y)<.05,'Stuck descending Hall steps')

   // Drive in from the mine, park, walk around the tail to the panel,
   // and bring the bike back down. Use actual key events for both actions.
   const [cx,cz]=qa.onPlains(-1586.5,-65.5),lift=qa.lift
   const close=(a,b)=>Math.abs(a-b)<.002
   function walk(u,v){
     k.KeyW=true
     for(let i=0;i<2*hz&&Math.hypot(p.x-cx-u,p.z-cz-v)>.23;i++){
       g.yaw=Math.atan2(p.x-cx-u,p.z-cz-v)
       run(1/hz)
     }
     k.KeyW=false
     check(Math.hypot(p.x-cx-u,p.z-cz-v)<.24,'Could not reach lift control or bike')
   }
   approach(cx,cz-8,0,0,0)
   run(1.9,'KeyW')
   key();run(2.2)
   check(!g.riding&&Math.abs(b.z-cz)<.2&&hint().includes('Ride hoverbike')&&hint().includes('panel'),'Park on lift')
   const spot=b.z,downRay=p.clone().set(0,-1,0),origin=p.clone()
   for(const up of [true,false]){
     walk(1.23,-2.65);walk(-2.15,-2.65);walk(-2.15,0);run(.4)
     check(hint().includes(up?'Ride up':'Ride down')&&qa.bike.prompt(g),'Wrong panel priority')
     key()
     check(!g.riding&&lift.moving,'Panel did not start lift beside bike')
     let frames=0
     while(lift.moving){
       run(1/hz)
       const h=lift.height
       check(++frames<hz*17&&close(b.z,spot)&&close(b.x,cx),'Bike drifted or lift stalled')
       check([b.y,b.height,b.front,b.rear,b.left,b.right].every(y=>close(y,h)),'Bike lost moving deck')
       check(p.y>=h-.002&&p.y<h+.5,'Rider separated from lift')
       if(!g.riding){
         check(g.grounded&&close(p.y,h)&&close(qa.bike.body.position.y,h),'Parked bike or boots off deck')
         if(frames%hz===0){
           origin.set(b.x,h+2.39,b.z+.39)
           check(close(qa.range(origin,downRay,3),1)&&close(qa.range(origin,downRay,3,true),.83),'Moving bike collision')
         }
       }
       if(!up&&frames===3*hz){
         check(hint().includes('Ride hoverbike'),'Missing moving mount prompt')
         key();check(g.riding,'Mount during descent')
       }
       if(!up&&frames===5*hz)key()
       if(!up&&frames===7*hz)check(!g.riding&&deployed()===3,'Park during descent')
     }
     check(close(lift.height,up?42.065:9.065),'Bike on wrong floor')
     if(up){walk(-1.2,0);run(.35)}
     check(hint().includes('Ride hoverbike'),'Missing remount at landing')
     key();run(1.8)
     check(g.riding&&!lift.moving&&!b.transfer,'Remount triggered lift')
     if(up){key();run(2)}
   }
   run(3,'KeyS')
   check(b.z<cz-8&&!b.fall&&close(b.y,9),'Could not ride off lift')

   // The fort shortcut starts on the upper landing with a clear ride
   // through the blast doors. Re-entering should park the bike again.
   const [gateX,gateZ]=qa.onPlains(-1572,-40)
   for(let visit=0;visit<2;visit++){
     qa.start(34);g=qa.state.g;k=qa.keys;run(.1)
     check(!g.riding&&close(p.y,42)&&p.z<gateZ&&gateZ-p.z<9&&Math.abs(p.x-gateX)<3,'Wrong fort entrance')
     check(!b.covered&&!b.stand&&close(b.y,p.y)&&hint().includes('Ride hoverbike'),'Missing bike at main gate')
     if(!visit){
       key();run(1.4)
       check(g.riding&&!b.transfer,'Could not mount at main gate')
       run(2.7,'KeyW')
       check(b.z>gateZ+4&&close(b.y,42)&&!b.contact&&!b.fall,'Blocked riding through main gate')
     }
   }
   results.push({hz,pace,boost:peak.toFixed(2),park:landing.map(x=>x.toFixed(1)).join(', ')})
 }
 return results
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,320)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href)
   await page.waitForFunction(()=>window.ok&&window.qa)
   await page.locator('#garage').click()
   await page.waitForFunction(()=>document.querySelector('#ladder').textContent.includes('tarp'))
   await page.keyboard.press('e')
   await page.waitForFunction(()=>document.querySelector('#ladder').textContent.includes('Ride'))
   await page.keyboard.press('e')
   await page.waitForFunction(()=>qa.state.g.riding&&qa.bike.state.lift>.25)
   await page.keyboard.press('p')
   assert.equal(await page.locator('#drive').isVisible(),false)
   await page.locator('#resume').click()
   await page.waitForFunction(()=>qa.state.g.riding&&!document.querySelector('#drive').hidden)
   const {arenaDoorX}=await import('./clock-hall/levels.js')
   console.table(await page.evaluate(trips,arenaDoorX))
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,950));process.exitCode=1})
