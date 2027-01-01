import {arenaDoorX,deckY} from './clock-hall/levels.js'
import {quayEntry,cradleEntry,berthsEntry} from './quay-plan.js'
import {createHub} from './temple/index.js'
import {createWarTable,warEntry} from './war-table/index.js'
import {createLaunchVault,vaultEntry} from './launch-vault/index.js'
import {createKeep,keepEntry} from './officers-keep/index.js'
import {createLowerCollar,rimEntry,ringEntry} from './lower-collar/index.js'
import {hubCollision} from './hub-collision.js'
import {interior,setInterior} from './space.js'
import {threshold} from './passage.js'
import {onPlains,onTown,survey,turn} from './plains-bend.js'
import {campX,campZ} from './field-camp/plan.js'
import {avenue} from './plains-plan.js'
import {junction,roadZ} from './common-bend.js'
import {wash,extension} from './badlands-plan.js'
import {bridgeControl} from './bridge-control.js'
import {captainSwitch,fortBike} from './badlands-sites.js'
import {mineLift} from './mine-lift.js'
import {dockLiftControl} from './dock-lift.js'
import {roadBike} from './badlands-bridges.js'
import {campLane,craterLane,farmPoint,farmYaw,westFork,eastFork} from './wastes-land.js'
import * as T from 'three'
import {pressBlade,advanceBlade,bladeCombat,interruptBlade,bladeMotion,breakerVelocity} from '../melee.js'
import {blockTime} from '../blade.js'
import {advanceDraw} from '../weapon-exchange.js'
import {cost,spend,groundStamina,toggleGuard,drainGuard} from '../stamina.js'
import {floorAt,ledgeAt,inGrabRange,travel,pullUp,steps} from '../travel.js'
import {createEquipment,secondaryCooldowns} from '../equipment.js'
import {createJets,exhaust} from '../jets.js'
import {firePattern,primaryStats,onTarget,primaryTrigger,resetTrigger} from '../arsenal.js'
import {chargingEffect} from '../charge.js'
import {cadence,walkPace,sprintPace} from '../motion.js'
import {assets,makeActor} from '../model.js'
import {ground,slope,groundRange,waterAt,south,westLimit,coastEdge} from './terrain.js'
import {nearby,X,Z,collisionShapes} from './layout.js'
import {clear,exploreCharge} from '../hud.js'
import {AudioFX} from '../audio.js'
import {buildScene} from './scene.js'
import {startMinutes,dayMinutes} from './daylight.js'
import {constrainSeats} from './tide-stadium.js'
import {slideOnBridge} from './district.js'
import {inclineRange} from './incline.js'
import {glassRange} from './cloud-glass.js'
import {follow,renderView} from './shoulder.js'
import {engage,climb,recover,home,dockEntry} from './climb-route.js'
import {dryDock} from './dry-dock/room.js'
import {launchKestrel} from './kestrel-launch.js'
import {fieldBike,garageEntry} from './hover.js'
const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a)
const {min,max,hypot,sin,cos,abs,PI,atan2,random,sqrt}=Math
const clamp=(v,lo=0,hi=1)=>max(lo,min(hi,v)),damp=(a,b,s,dt)=>a+(b-a)*(1-Math.exp(-s*dt))
const canvas=$('game'),audio=new AudioFX()
const opts=new URLSearchParams(location.search)
let scene,renderer,cam,animate,sunlight,player,mode='title',g={},keys={},fire=false,aim=false,clock=0
let bridge,lift,dockHoist,dock,eq,jets,chargeFx,fx=[],flashLight,bladeTick,bike,kestrel,perfScale=1,muted=false,drop=0
const foes=[], damageEnemy=()=>{}, damagePlayer=()=>{}, deflectGrenade=()=>null

const actors=new T.Group(),passage=threshold(audio,arrive)
let activeScene,hub,warTable,collar,keep,launchVault,fieldEquipment

/*PLAYER*/

// Each space owns its scenery, geometry, vehicles and deployed equipment.
// Move the actor group, keeping the same Rose, weapons and combat state.
function range(p,dir,limit=120,padded=false,skipBike=false){
 return interior?interior.range(p,dir,limit,padded?.17:0):coastRange(p,dir,limit,padded,skipBike)
}
function collide(...args){
 return interior?interior.collide(...args):coastCollide(...args)
}
function equipmentFor(scene){
 return createEquipment({scene,player,range,clearLine,tracer,glow,effect,burst,audio,damageEnemy,damagePlayer,deflectGrenade,getFoes:()=>foes,getState:()=>g})
}
function activate(space){
 setInterior(space)
 activeScene=space?.scene||scene
 if(actors.parent!==activeScene)activeScene.add(actors)
 eq=space?.equipment||fieldEquipment
}
function resetSpace(){
 passage.reset()
 hub?.equipment.clear()
 warTable?.equipment.clear()
 launchVault?.equipment.clear()
 collar?.equipment.clear()
 keep?.equipment.clear()
 activate(null)
}
function enterPassage(lost=false){
 passage.start(g,player.root.position,lost)
 fire=aim=false;keys={}
 interruptGuard();interruptBlade(g);cancelCharge()
 g.velocity.set(0,0,0)
 g.crouched=g.sprinting=false
 g.roll=g.dash=g.jumpQueue=g.hold=g.aim=g.kick=g.shake=0
 g.slash=g.bladeExit=null
 jets(0,0);bladeTick()
 if(lost)eq.cancelThrow()
 ladderHint.hidden=true;ladderHint.textContent=''
 clear()
}
function arrive(to){
 if(to==='hub'&&!hub){
   const room=createHub()
   hub={...room,...hubCollision(room.plan),equipment:equipmentFor(room.scene)}
 }
 for(const {a} of fx)discard(a)
 fx=[];flashLight.intensity=0
 const mountain=to==='summit',rescue=to==='recover'&&(interior===collar||interior===keep||interior===launchVault)
 if(!rescue)activate(mountain?null:hub)
 const p=player.root.position
 let yaw,pitch
 if(rescue){
   const [x,z,heading,tilt,height]=interior===keep?keepEntry:interior===launchVault?vaultEntry:g.collarEntry
   p.set(x,height,z)
   yaw=heading;pitch=tilt
 }else if(mountain){
   p.set(199.5,84.075,-674.88)
   yaw=0;pitch=.035
 }else{
   // Arrive on the gate axis, looking past the shoulder toward the tree.
   p.set(hub.plan.arrival.x,1.34,hub.plan.arrival.z)
   yaw=Math.atan2(p.x,p.z)+.05;pitch=.11
 }
 Object.assign(g,{floor:p.y,yaw,oldYaw:yaw,pitch,grounded:true,
   climb:null,stepOnto:null,leap:false,airCarry:false,jetAvailable:!!g.boots,jetTrail:false,
   jetTime:0,air:0,speedY:0,impact:0,stepHold:0,catchTime:0,stepView:0,rollWeight:0,
   move:0,gaitSpeed:0,coastSpeed:0,drive:0,bank:0,turn:0,pivot:0,trailS:0,trailF:0,
   sprint:0,crouch:0,diagonal:0,forward:1,side:0,viewTime:undefined,heroOpacity:1,
   canClimb:false,sighted:null,danger:null,turret:eq.turret,toss:0})
 player.root.rotation.set(0,yaw+PI,0)
 player.gun.parent.position.y=.952
 g.velocity.set(0,0,0)
 updateShadow(player);camera()
}
function passageFrame(dt){
 const p=player.root.position,oldX=p.x,oldZ=p.z
 const entering=passage.entering
 passage.advance(dt,g,p)
 if(!entering){
   if(passage.phase==='in'||!passage.busy)stepPlayer(dt)
   return
 }
 // Use Rose's walk cycle through the short, non-playable threshold.
 g.time+=dt
 const dx=p.x-oldX,dz=p.z-oldZ,speed=hypot(dx,dz)/dt
 const forward=speed?(-sin(g.yaw)*dx-cos(g.yaw)*dz)/(speed*dt):0
 const side=speed?(-cos(g.yaw)*dx+sin(g.yaw)*dz)/(speed*dt):0
 g.crouch=damp(g.crouch,0,15,dt);g.sprint=damp(g.sprint,0,14,dt)
 if(locomotion(g,dt,speed,forward,side,g.yaw,true)&&speed>1)audio.play('step',0,.65)
 g.rest=min(1,g.rest+dt*3)
 advanceDraw(g,dt,false)
 player.root.rotation.y=g.yaw+PI
 player.pose({draw:g.draw,sidearm:g.sidearm,handsFree:g.handsFree,t:g.time,relax:g.rest,
   move:g.move,phase:g.phase,side:g.side,forward:g.forward,speed:g.gaitSpeed,
   turn:g.turn,pivot:g.pivot,crouch:g.crouch,sprint:g.sprint,pitch:g.pitch})
 player.shadow.position.copy(p);player.shadow.position.y+=.024
 player.shadow.rotation.set(-PI/2,0,0)
 if(p.z< -671.45)camera()
 else {
   // Carry the same camera boom through the open leaves.
   cam.position.set(p.x-.825,p.y+1.776-3.93*sin(g.pitch),p.z-3.93*cos(g.pitch))
   cam.rotation.set(g.pitch,g.yaw,0,'YXZ');cam.updateMatrixWorld()
 }
 equipmentTick(dt)
}

const ladderHint=$('ladder')
function camera(){follow(cam,player,g,range,dashTime)}
function vehicle(){return g.kestrel?kestrel:bike}
function rideFrame(dt){
 const mount=vehicle(),b=mount.state,wet=b.splash
 mount.ride(g,keys,dt)
 camera()
 if(b.splash&&!wet){
   wade(player,2.2)
   burst(player.root.position,0xc4ffff,26,1.25)
 }
 if(b.splash||b.returned||g.drying){
   g.drying=b.returned?.36:max(0,(g.drying||0)-dt)
   canvas.style.opacity=b.splash?clamp(b.splash/.32):g.drying?1-g.drying/.36:''
 }
 if(g.riding)player.shadow.visible=false
 else updateShadow(player)
 bladeTick(g,foes,eq)
 equipmentTick(dt)
}
function ladderFrame(dt){
 g.sighted=null;g.canClimb=false
 g.stamina=min(100,g.stamina+dt*8)
 climb(g,keys,player,dt,audio)
 updateShadow(player);camera();equipmentTick(dt)
}
// Only an intentional exchange arms a reserve, and only one fits.
function atCharger(p){
 return Math.abs(p.x+37.5)<1.43&&p.z>-243.42&&p.z<-241.35&&Math.abs(p.y-8)<.12&&
   g.grounded&&!g.ladder&&!g.climb&&!g.roll&&!g.dash&&!g.slash&&!eq.throwing
}
// Resolve the prompt and the E key together when the bike and lift
// are both in reach. Keep the panel usable even with a bike beside it.
function service(p){
 if(keep&&interior===keep){
   const message=!eq.throwing&&keep.prompt(p,g)
   if(message)return {target:keep,message}
   return
 }
 if(g.inDryDock||(interior&&interior!==hub))return
 const entry=!eq.throwing&&!eq.turret?.dropping&&passage.prompt(p,g)
 if(entry)return {target:passage,message:entry}
 if(interior)return
 if(bridge.at(p,g))return {target:bridge,message:bridge.prompt()}
 const dockNotice=dockHoist.prompt(p,g)
 if(dockNotice)return {target:dockHoist,message:dockNotice}
 const berth=!eq.throwing&&kestrel.prompt(g)
 if(berth)return {target:kestrel,message:berth}
 const message=lift.prompt(p,g)
 const notice=!eq.throwing&&bike.prompt(g)
 if(notice){
   if(!message)return {target:bike,message:notice}
   if(lift.atPanel(p,g))return {target:lift,message:message+'   ·   Step away from panel to mount'}
   return {target:bike,message:notice+'   ·   '+(lift.moving?message:'Use lift at yellow panel')}
 }
 if(message)return {target:lift,message}
}
function serviceMessage(p){
 const current=service(p)
 if(current)return current.message
 if(g.time<g.cellUntil)return g.cellText
 if(!atCharger(p))return ''
 return g.spareCell?'Spare cell fitted   ·   Refills low stamina once':'E   Take spare cell   ·   Refills low stamina once'
}
function movePlayer(dt){
 const p=player.root.position
 // Update the press before the player, camera and shot queries for this tick.
 if(g.inDryDock)dock.advance(dt,p,g)
 if(interior&&interior===collar)collar.advance(g.time+dt,p,g)
 if(passage.busy){passageFrame(dt);return}
 if(interior){
   if(interior===launchVault){
     launchVault.advance(g.time+dt,p)
     if(launchVault.fell(p)){enterPassage(true);return}
   }
   if(interior===keep){
     if(p.y< -11){enterPassage(true);return}
     keep.advance(dt,p,g)
   }
   if(interior===hub&&p.y< -8.5){enterPassage(true);return}
   if(interior===collar){
     if(collar.fell(p)){enterPassage(true);return}
     if(g.grounded&&!collar.onPress(p))g.collarEntry=p.y< -5?ringEntry:rimEntry
   }
   const notice=service(p)?.message||(!g.climb&&g.grounded&&interior.ledge(p,{x:-sin(g.yaw),z:-cos(g.yaw)},.68)?'E   Climb up':'')
   ladderHint.hidden=!notice
   if(ladderHint.textContent!==notice)ladderHint.textContent=notice
   stepPlayer(dt)
 }else moveOutside(dt,p)
 if(g.spareCell&&g.stamina<=20){
   g.spareCell=false
   g.stamina=100;g.staminaLow=0;g.sprintBlocked=false
   g.cellText='Spare cell used   ·   Stamina restored';g.cellUntil=g.time+2
   audio.play('ready')
 }
}
function moveOutside(dt,p){
 if(!g.inDryDock){
   bridge.advance(dt)
   lift.advance(dt,p,g,bike)
   dockHoist.advance(dt,p,g)
   if(!g.kestrel)kestrel.idle(dt,p)
   if(g.riding){stepPlayer(dt);return}
   bike.idle(dt)
 }
 const reset=recover(g,p)
 const before=g.ladder
 engage(g,p,keys,player,eq,ladderHint,serviceMessage(p))
 if(reset||(!before&&g.ladder)){
   fire=aim=false;interruptGuard();interruptBlade(g);cancelCharge()
   advanceDraw(g,0,true)
   if(reset)audio.play('step',0,1.4)
 }
 stepPlayer(dt)
}

function resize(){
 const scale=min(1.4,devicePixelRatio,sqrt(2100000/(innerWidth*innerHeight)))*perfScale
 renderer.setPixelRatio(scale)
 renderer.setSize(innerWidth,innerHeight,false)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 $('hud').width=innerWidth*min(2,devicePixelRatio);$('hud').height=innerHeight*min(2,devicePixelRatio)
}
// One game minute per simulation second. A clock adjustment only changes
// this offset, leaving vehicle cooldowns, weapons and world events alone.
function timeOfDay(){
 if(mode==='title')return startMinutes
 return ((g.heldTime??(g.time+g.timeOffset))%dayMinutes+dayMinutes)%dayMinutes
}
function showTime(){
 const minutes=Math.floor(timeOfDay())
 const pair=n=>String(n).padStart(2,'0')
 $('readout').textContent=pair(Math.floor(minutes/60))+':'+pair(minutes%60)
 $('hour').value=minutes
 $('hour').setAttribute('aria-valuetext',$('readout').textContent)
 $('holdTime').checked=g.heldTime!=null
}
function screen(next){
 mode=next
 if(next==='pause')showTime()
 if(mode!=='play')$('drive').hidden=true
 if(mode!=='play'){ladderHint.hidden=true;ladderHint.textContent=''}
 $('intro').hidden=mode!=='title';$('pause').hidden=mode!=='pause'
 keys={};fire=aim=false;clear()
 if(mode!=='play'){
    if(document.pointerLockElement)document.exitPointerLock()
    audio.pause(true)
    if(g.explore)cancelCharge()
 }
}
function resume(){
 screen('play')
 audio.start();audio.pause(false)
 if(!document.pointerLockElement)canvas.requestPointerLock?.()?.catch(()=>{})
}
function start(where=0){
 resetSpace()
 canvas.style.opacity=''
 kestrel.reset()
 drop=where
 const [forkX,forkZ]=onPlains(-1120,wash(1120))
 const parked=where===33?roadBike:where===34?fortBike:
   where===37?{x:forkX,z:forkZ,y:ground(forkX,forkZ),yaw:0}:null
 bike.reset(parked)
 bridge.reset(where===35||where===36||where===49)
 lift.reset()
 dockHoist.reset()
 eq.clear();jets(0,0);bladeTick()
 for(let a of fx)discard(a.a)
 fx=[];flashLight.intensity=0
 /*STATE*/
 g.inDryDock=where===42
 dock.setActive(g.inDryDock)
 const collarStart=where===44||where===45
 $('daylight').hidden=g.inDryDock||where===43||collarStart||where===50||where===51
 g.timeOffset=startMinutes
 g.plainSafe=null
 g.spareCell=false;g.cellUntil=0;g.cellText=''
 g.explore=true;g.tier=g.wave=1
 const [rimStation,rimOffset]=craterLane(219)
 // Face down the trail at each approach, including the turn beneath the stadium.
 const approach=([x,z],[a,b],pitch)=>[x,z,atan2(x-a,z-b),pitch]
 const washPoint=s=>onPlains(-s,wash(s))
 const [x,z,yaw,pitch,height]=[
   [5.66,27.7,Math.atan2(5.66-arenaDoorX,27.7),-.18],[arenaDoorX,-9.4,-.08,-.178,1.4],[-3.8,-57,-PI/2,.04,deckY],[5.35,-104,.32,.207],
   [-9.4,-204,-.18,.18],[-7.8,-192,.88,.36],[-50,-217,1.205,.401],[-141,-222,1.91,.19],
   [0,54,PI,-.073,ground(0,54)],[84,224,PI/2,-.126,17.18],
   [45.1*sin(.9),224-45.1*cos(.9),.724,.104,-1.8],[10.8,210.35,2.68,.043,2.6],
   [-137.5,-226.65,-PI/2,.42,4],[home[0],home[2],home[3],home[4],home[1]],
   [-11.85,-254,1.39,.08,8],
   [32,-280,-1.15,.102,ground(32,-280)],[135,-306,-1.83,.138,ground(135,-306)],
   [145,-378,.315,.11,0],[101.5,-425,0,.14,.12],[148,-464.8,0,.14,1.6],
   [180,-395,-1.55,.06,0],[193.6,-463,-.229,.16,ground(193.6,-463)],[75.05,-413.18,1.405,.114,1.05],
   [185.5,-526.3,-1.16,.13,17.56],[238,-527,-PI/2,.06,ground(238,-527)],
   [262,-701,PI/2,.105,ground(262,-701)],[204.5,-715,PI-.112,.075,ground(204.5,-715)],
   [-24.3,42,1.47,.115,ground(-24.3,42)],approach([avenue(211),211],[avenue(231),231],.102),
   [...onTown(-434.5,11.8),1.394+PI/2,.085],
   approach([0,junction],[24,roadZ(24)],.023),
   approach(washPoint(774+extension),washPoint(794+extension),.105),
   garageEntry,[roadBike.x+1.45,roadBike.z-.68,PI-.14,.325],
   [fortBike.x+1.45,fortBike.z-.68,PI-.14,.015],
   [...farmPoint(8,-44),PI+farmYaw-.17,-.047],[...onPlains(-rimStation,rimOffset),PI-.32,-.32],
   [forkX+1.42,forkZ-.7,PI-.14,.075],[...onPlains(-1450,-62),PI-.26,.044],quayEntry,
   cradleEntry,berthsEntry,dockEntry,warEntry,rimEntry,ringEntry,
   [-50.2,-108.55,-1.63,.02,4],[-171,-200.4,.16,-.065,9.6],[-195.4,-201.35,-1.764,-.032,-12.8],
   approach([campX-12,campZ+1.5],[campX-6,campZ-.9],-.109),
   keepEntry,vaultEntry
 ][where]
 // Create the isolated room only on its first menu start. Use its own
 // ground and equipment from the very first shadow and camera probes.
 if(where===43){
   if(!warTable){
     warTable=createWarTable(scene)
     warTable.equipment=equipmentFor(warTable.scene)
   }
   activate(warTable)
 }else if(where===51){
   if(!launchVault){
     launchVault=createLaunchVault(()=>player.root.position.y)
     launchVault.equipment=equipmentFor(launchVault.scene)
   }
   launchVault.advance(0)
   activate(launchVault)
 }else if(where===50){
   if(!keep){
     keep=createKeep(()=>player.root.position.y,audio)
     keep.equipment=equipmentFor(keep.scene)
   }
   keep.reset()
   activate(keep)
 }else if(collarStart){
   if(!collar){
     collar=createLowerCollar(()=>player.root.position.y,audio)
     collar.equipment=equipmentFor(collar.scene)
   }
   g.collarEntry=where===45?ringEntry:rimEntry
   collar.advance(0)
   activate(collar)
 }
 g.floor=height??(where>=27?ground(x,z):where>=4?4:ground(x,z))
 g.yaw=yaw;g.pitch=pitch
 player.root.position.set(x,g.floor,z);player.root.rotation.set(0,yaw+PI,0)
 player.root.visible=player.shadow.visible=true
 player.gun.parent.position.y=.952
 selectPrimary(0);updateShadow(player);camera()
 resume()
}
function title(){
 resetSpace()
 g.inDryDock=false
 dock.setActive(false)
 canvas.style.opacity=''
 kestrel.reset()
 bike.reset()
 screen('title')
 eq.clear();jets(0,0);bladeTick()
 for(let a of fx)discard(a.a)
 fx=[];flashLight.intensity=0
 player.root.visible=player.shadow.visible=false
 cam.fov=48;cam.updateProjectionMatrix()
}
function events(){
 $('quay').onclick=()=>start(39)
 $('cradle').onclick=()=>start(40)
 $('berths').onclick=()=>start(41)
 $('drydock').onclick=()=>start(42)
 $('wartable').onclick=()=>start(43)
 $('launchVault').onclick=()=>start(51)
 $('officersKeep').onclick=()=>start(50)
 $('collar').onclick=()=>start(44)
 $('collarring').onclick=()=>start(45)
 $('ticketBooth').onclick=()=>start(46)
 $('solarWorkshop').onclick=()=>start(47)
 $('dockBunker').onclick=()=>start(48)
 $('forwardCamp').onclick=()=>start(49)
 $('garage').onclick=()=>start(32)
 for(const [i,id] of ['freight','bandits','homesteads','crater','gullies','mine'].entries())$(id).onclick=()=>start(i+33)
 $('coast').onclick=()=>start()
 $('inside').onclick=()=>start(1)
 $('tram').onclick=()=>start(2)
 $('cloudbank').onclick=()=>start(3)
 for(const [i,id] of ['cable','tap','rain','lantern','lens','arena','cut','exchange','climb','home','bluff','cove','sunhouse','island','nursery','fork','bath','falls','vault','dam','trail','boulders','grotto','plains','fields','common','pasture','badlands'].entries())$(id).onclick=()=>start(i+4)
 $('hour').oninput=()=>{
   const minutes=$('hour').valueAsNumber
   if(g.heldTime!=null)g.heldTime=minutes
   else g.timeOffset=minutes-g.time
   showTime()
   // Preview the light without advancing the world or the bridge camera.
   if(interior){drawWorld();return}
   if(!g.inDryDock)sunlight(minutes,cam.position)
   renderView(renderer,scene,cam,player,lastView)
 }
 $('holdTime').onchange=()=>{
   const minutes=timeOfDay()
   g.timeOffset=minutes-g.time
   g.heldTime=$('holdTime').checked?minutes:null
   showTime()
 }
 $('resume').onclick=resume
 $('entry').onclick=()=>start(drop)
 $('back').onclick=title
 $('sound').onclick=()=>{muted=!muted;audio.mute(muted);$('sound').textContent=muted?'Audio off':'Audio on'}
 $('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}
 if(opts.get('mute')==='1')$('sound').click()
 window.onresize=resize
 window.onkeydown=e=>{
   if(mode==='play'&&['Tab','AltLeft','AltRight'].includes(e.code))e.preventDefault()
   if(e.repeat)return
   if(e.code==='F3'){e.preventDefault();$('perf').hidden=!$('perf').hidden;return}
   if(mode!=='play'){
     if(e.code==='Enter'&&!['BUTTON','SELECT'].includes(document.activeElement?.tagName)){
       if(mode==='title')start()
       else resume()
     }
     return
   }
   if(e.code==='Escape'||e.code==='KeyP'){screen('pause');return}
   if(passage.busy){e.preventDefault();return}
   if(g.riding){
     e.preventDefault()
     keys[e.code]=true
     vehicle().control(e.code,g)
     if(e.code==='KeyH')g.hideHero=!g.hideHero
     if(e.code==='KeyM')$('sound').click()
     return
   }
   const target=e.code==='KeyE'&&!eq.throwing&&service(player.root.position)?.target
   if(keep&&target===keep){e.preventDefault();keep.toggle(player.root.position,g);return}
   if(target===passage){e.preventDefault();enterPassage();return}
   if((target===lift||target===dockHoist)&&target.use(player.root.position,g)){
     e.preventDefault()
     return
   }
   if(target===bridge){
     e.preventDefault()
     bridge.pull(player.root.position,g)
     return
   }
   if(target===bike||target===kestrel){
     e.preventDefault()
     if(!target.state.covered){
       fire=aim=false;interruptGuard();interruptBlade(g);cancelCharge()
       keys.climbPressed=false
       clear()
     }
     target.use(g)
     return
   }
   if(g.ladder){
     e.preventDefault()
     keys[e.code]=true
     if(e.code==='Space')g.ladder.jump=true
     if(e.code==='KeyH')g.hideHero=!g.hideHero
     if(e.code==='KeyM')$('sound').click()
     return
   }
   if(e.code==='KeyE'&&atCharger(player.root.position)){
     e.preventDefault()
     if(!g.spareCell){
       g.spareCell=true
       g.cellText='Spare cell fitted   ·   Refills low stamina once';g.cellUntil=g.time+2
       audio.play('ready')
     }
     return
   }
   /*ACTIONS*/
   if(e.code==='KeyM')$('sound').click()
 }
 window.onkeyup=e=>{
   keys[e.code]=false
   if(!keys.ShiftLeft&&!keys.ShiftRight)g.sprintBlocked=false
 }
 window.onblur=()=>{if(mode==='play')screen('pause')}
 document.onvisibilitychange=()=>{if(document.hidden&&mode==='play')screen('pause')}
 document.onpointerlockchange=()=>{
   if(!document.pointerLockElement&&mode==='play')screen('pause')
   else if(document.pointerLockElement&&mode!=='play')document.exitPointerLock()
 }
 /*POINTER*/
}
// Sample the browser's cadence while the loading cover is still up and
// no WebGL frames are being submitted. A 30 Hz cap is common on battery.
// Never infer that cap from a slow game frame on a faster display.
let slowRefresh=false
async function checkRefresh(){
 const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
 let a=await next(),hits=0
 for(let i=0;i<5;i++){
    const b=await next(),ms=b-a
    if(ms>0&&ms<25)return
    if(abs(ms-1000/30)<2)hits++
    a=b
 }
 slowRefresh=hits>=4
}
let lastView={}
function drawWorld(){
 if(interior){
   interior.drift?.(g.time)
   interior.render(renderer,cam,()=>renderView(renderer,activeScene,cam,player,g))
   return
 }
 const playing=mode==='play'
 const fade=playing&&!g.inDryDock?bridge.overlook(cam,player.root.position,g):0
 if(!g.inDryDock)animate(clock,cam,null,g.spareCell,playing?player.root.position:null,timeOfDay())
 lastView=fade?{heroOpacity:(1-fade)*g.heroOpacity}:g
 renderView(renderer,scene,cam,player,lastView)
}
let last=0,sum=0,count=0,stable=0
function frame(ms){
 const raw=last?(ms-last)/1000:.016
 last=ms
 if(mode!=='pause'&&!document.hidden){
   const dt=clamp(raw,.0001,.066)
   clock+=dt
   if(mode==='title'){
     const shift=clamp((1.66-cam.aspect)*.55)
     cam.position.set(15.55+.44*sin(clock*.16),3.75+.1*cos(clock*.26),28.23+shift*21+.34*cos(clock*.13))
     cam.lookAt(7.5-shift*2,9.1+shift,-8)
   }else{
     movePlayer(dt);effects(dt)
     if(!g.riding&&!passage.busy)exploreCharge(g)
   }
   drawWorld()
   if(clock>.68&&raw<.4){sum+=raw;count++}
   if(sum>1.2){
     const fps=count/sum
     const info=renderer.info.render
     $('perf').textContent=Math.round(fps)+' fps   /   '+canvas.width+' × '+canvas.height+'   /   '+info.calls+' draws   /   '+Math.round(info.triangles/1000)+'k tris'
     let next=perfScale
     if(fps>36)slowRefresh=false
     const lower=slowRefresh?26:50,raise=slowRefresh?29:58
     if(fps<lower){stable=0;next=max(.62,perfScale-(fps<lower*.72?.16:.075))}
     else if(fps>=raise&&++stable>=4){next=min(1,perfScale+.045);stable=0}
     else if(fps<raise)stable=0
     if(abs(next-perfScale)>.001){perfScale=next;resize()}
     sum=count=0
   }
 }
 requestAnimationFrame(frame)
}
async function init(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 scene=new T.Scene();cam=new T.PerspectiveCamera(54,1,.145,700);resize()
 const actor=assets()
 const coast=buildScene(scene,renderer)
 animate=coast.animate
 sunlight=coast.sunlight
 bridge=bridgeControl(scene,obstacles,walls,audio)
 lift=mineLift(coast.runs,collisionShapes,obstacles,walls,audio)
 dockHoist=dockLiftControl(coast.runs,collisionShapes,obstacles,walls,audio)
 dock=dryDock(scene,renderer,obstacles,walls)
 await actor
 activeScene=scene;scene.add(actors)
 flashLight=new T.PointLight(0x57cfff,0,3);actors.add(flashLight)
 player=makeActor(true);actors.add(player.root);shade(player);actors.add(player.shadow)
 player.root.traverse(o=>{o.castShadow=false})
 player.skin.material.emissive.setHex(0x34201a)
 bike=fieldBike(scene,player,audio,glowTex,obstacles,walls,range,ladderHint)
 coast.onLampPower(bike.setHeadlight)
 kestrel=launchKestrel(scene,player,audio,obstacles,walls,ladderHint,coast.reefs)
 bladeTick=bladeCombat(actors,player,clearLine,damageEnemy,burst,audio)
 jets=createJets(actors,player)
 chargeFx=chargingEffect(actors,player,glowTex)
 fieldEquipment=eq=equipmentFor(scene)
 events()
 cam.position.set(4,3,29);cam.lookAt(0,4,0)
 renderer.render(scene,cam)
 await checkRefresh()
 title()
 if(TEST)window.qa={dock,get eq(){return eq},passage,drawWorld,bridge,captainSwitch,lift,dockHoist,nearby,onPlains,onTown,avenue,survey,turn,wash,westFork,eastFork,campLane,craterLane,bike,kestrel,get state(){return {g,player,cam,renderer,scene:activeScene,mode,perfScale,interior}},get keys(){return keys},start,movePlayer,frame,ground,waterAt,animate,camera,screen,collide,range}
 window.ok=true
 $('loading').hidden=true
 requestAnimationFrame(frame)
}
init().catch(e=>{console.error(e);$('status').textContent='Unable to start. Open in Chrome or Edge with WebGL 2 enabled.'})
