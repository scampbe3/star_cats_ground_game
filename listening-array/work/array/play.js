import {quayEntry} from './quay-plan.js'
import {onPlains,onTown,survey,turn} from './plains-bend.js'
import {avenue} from './plains-plan.js'
import {junction,roadZ} from './common-bend.js'
import {wash,extension} from './badlands-plan.js'
import {bridgeControl} from './bridge-control.js'
import {captainSwitch} from './badlands-sites.js'
import {mineLift} from './mine-lift.js'
import {roadBike} from './badlands-bridges.js'
import {campLane,craterLane,gateS,farmPoint,farmYaw,westFork,eastFork} from './wastes-land.js'
import * as T from 'three'
import {pressBlade,advanceBlade,bladeCombat,interruptBlade,bladeMotion,breakerVelocity} from '../melee.js'
import {blockTime} from '../blade.js'
import {cost,spend,groundStamina,toggleGuard,drainGuard} from '../stamina.js'
import {floorAt,ledgeAt,inGrabRange,travel,pullUp,steps} from '../travel.js'
import {createEquipment,secondaryCooldowns} from '../equipment.js'
import {createJets,exhaust} from '../jets.js'
import {firePattern,primaryStats,onTarget,shotgunTrigger,resetTrigger} from '../arsenal.js'
import {chargingEffect} from '../charge.js'
import {cadence,walkPace,sprintPace} from '../motion.js'
import {assets,makeActor} from '../model.js'
import {ground,slope,groundRange,waterAt,south,westLimit,coastEdge} from './terrain.js'
import {nearby,X,Z,collisionShapes} from './layout.js'
import {clear,exploreCharge} from '../hud.js'
import {AudioFX} from '../audio.js'
import {buildScene} from './scene.js'
import {gateMotion} from './gate-motion.js'
import {constrainSeats} from './tide-stadium.js'
import {slideOnBridge} from './district.js'
import {inclineRange} from './incline.js'
import {glassRange} from './cloud-glass.js'
import {follow,renderView} from './shoulder.js'
import {engage,climb,recover,home} from './climb-route.js'
import {fieldBike,garageEntry} from './hover.js'
const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a)
const {min,max,hypot,sin,cos,abs,PI,atan2,random,sqrt}=Math
const clamp=(v,lo=0,hi=1)=>max(lo,min(hi,v)),damp=(a,b,s,dt)=>a+(b-a)*(1-Math.exp(-s*dt))
const canvas=$('game'),audio=new AudioFX()
const opts=new URLSearchParams(location.search)
let scene,renderer,cam,animate,doors,player,mode='title',g={},keys={},fire=false,aim=false,clock=0
let bridge,lift,eq,jets,chargeFx,fx=[],flashLight,bladeTick,bike,perfScale=1,muted=false,drop=0
const foes=[], damageEnemy=()=>{}, damagePlayer=()=>{}, deflectGrenade=()=>null

/*PLAYER*/

const ladderHint=$('ladder')
function camera(){follow(cam,player,g,range,dashTime)}
function bikeFrame(dt){
 const b=bike.state,wet=b.splash
 bike.ride(g,keys,dt)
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
 if(bridge.at(p,g))return {target:bridge,message:bridge.prompt()}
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
 doors.advance(dt,p)
 bridge.advance(dt)
 lift.advance(dt,p,g,bike)
 if(g.riding){stepPlayer(dt);return}
 bike.idle(dt)
 const reset=recover(g,p)
 const before=g.ladder
 engage(g,p,keys,player,eq,ladderHint,serviceMessage(p))
 if(reset||(!before&&g.ladder)){
   fire=aim=false;interruptGuard();interruptBlade(g);cancelCharge()
   if(reset)audio.play('step',0,1.4)
 }
 stepPlayer(dt)
 if(g.spareCell&&g.stamina<=20){
   g.spareCell=false
   g.stamina=100;g.staminaLow=0;g.sprintBlocked=false
   g.cellText='Spare cell used   ·   Stamina restored';g.cellUntil=g.time+2
   audio.play('ready')
 }
}

function resize(){
 const scale=min(1.4,devicePixelRatio,sqrt(2100000/(innerWidth*innerHeight)))*perfScale
 renderer.setPixelRatio(scale)
 renderer.setSize(innerWidth,innerHeight,false)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 $('hud').width=innerWidth*min(2,devicePixelRatio);$('hud').height=innerHeight*min(2,devicePixelRatio)
}
function screen(next){
 mode=next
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
 canvas.style.opacity=''
 drop=where
 const [forkX,forkZ]=onPlains(-1120,wash(1120))
 bike.reset(where===33?roadBike:where===37?{x:forkX,z:forkZ,y:ground(forkX,forkZ),yaw:0}:null)
 bridge.reset(where===35||where===36)
 lift.reset()
 doors.reset()
 eq.clear();jets(0,0);bladeTick()
 for(let a of fx)discard(a.a)
 fx=[];flashLight.intensity=0
 /*STATE*/
 g.plainSafe=null
 g.spareCell=false;g.cellUntil=0;g.cellText=''
 g.explore=true;g.tier=g.wave=1
 const [rimStation,rimOffset]=craterLane(219)
 // Face down the trail at each approach, including the turn beneath the stadium.
 const approach=([x,z],[a,b],pitch)=>[x,z,atan2(x-a,z-b),pitch]
 const washPoint=s=>onPlains(-s,wash(s))
 const [x,z,yaw,pitch,height]=[
   [5.66,27.7,.241,.103],[1.13,-6.55,.134,.089],[-1.5,-49.5,.066,.215],[5.35,-104,.32,.207],
   [-9.4,-204,-.18,.18],[-7.8,-192,.88,.36],[-50,-217,1.205,.401],[-141,-222,1.91,.19],
   [0,54,PI,-.073,ground(0,54)],[84,224,PI/2,-.126,17.18],
   [45.1*sin(.9),224-45.1*cos(.9),.724,.104,-1.8],[10.8,210.35,2.68,.043,2.6],
   [-137.5,-226.65,-PI/2,.42,4],[home[0],home[2],home[3],home[4],home[1]],
   [-11.85,-254,1.39,.08,8],
   [32,-280,-1.15,.102,ground(32,-280)],[135,-306,-1.83,.138,ground(135,-306)],
   [145,-378,.315,.11,0],[101.5,-425,0,.14,.12],[148,-464.8,0,.14,1.6],
   [180,-395,-1.55,.06,0],[193.6,-463,-.229,.16,ground(193.6,-463)],[75.05,-413.18,1.405,.114,1.05],
   [185.5,-526.3,-1.16,.13,17.56],[238,-527,-PI/2,.06,ground(238,-527)],
   [262,-701,PI/2,.105,ground(262,-701)],[202,-704,PI,.095,ground(202,-704)],
   [-24.3,42,1.47,.115,ground(-24.3,42)],approach([avenue(211),211],[avenue(231),231],.102),
   [...onTown(-434.5,11.8),1.394+PI/2,.085],
   approach([0,junction],[24,roadZ(24)],.023),
   approach(washPoint(774+extension),washPoint(794+extension),.105),
   garageEntry,[roadBike.x+1.45,roadBike.z-.68,PI-.14,.325],
   [...onPlains(7-gateS,campLane(gateS-7)),PI+.045,.065],
   [...farmPoint(8,-44),PI+farmYaw-.17,-.047],[...onPlains(-rimStation,rimOffset),PI-.32,-.32],
   [forkX+1.42,forkZ-.7,PI-.14,.075],[...onPlains(-1450,-62),PI-.26,.044],quayEntry
 ][where]
 g.floor=height??(where>=27?ground(x,z):where>=4?4:where===1||where===2?1.4:ground(x,z))
 g.yaw=yaw;g.pitch=pitch
 player.root.position.set(x,g.floor,z);player.root.rotation.set(0,yaw+PI,0)
 player.root.visible=player.shadow.visible=true
 player.gun.parent.position.y=.952
 selectPrimary(0);updateShadow(player);camera()
 resume()
}
function title(){
 canvas.style.opacity=''
 bike.reset()
 doors.reset()
 screen('title')
 eq.clear();jets(0,0);bladeTick()
 for(let a of fx)discard(a.a)
 fx=[];flashLight.intensity=0
 player.root.visible=player.shadow.visible=false
 cam.fov=48;cam.updateProjectionMatrix()
}
function events(){
 $('quay').onclick=()=>start(39)
 $('garage').onclick=()=>start(32)
 for(const [i,id] of ['freight','bandits','homesteads','crater','gullies','mine'].entries())$(id).onclick=()=>start(i+33)
 $('coast').onclick=()=>start()
 $('inside').onclick=()=>start(1)
 $('witness').onclick=()=>start(2)
 $('cloudbank').onclick=()=>start(3)
 for(const [i,id] of ['cable','tap','rain','lantern','lens','arena','cut','exchange','climb','home','bluff','cove','sunhouse','island','nursery','fork','bath','falls','vault','dam','trail','boulders','grotto','plains','fields','common','pasture','badlands'].entries())$(id).onclick=()=>start(i+4)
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
   if(g.riding){
     e.preventDefault()
     keys[e.code]=true
     bike.control(e.code,g)
     if(e.code==='KeyH')g.hideHero=!g.hideHero
     if(e.code==='KeyM')$('sound').click()
     return
   }
   const target=e.code==='KeyE'&&!eq.throwing&&service(player.root.position)?.target
   if(target===lift&&lift.use(player.root.position,g)){
     e.preventDefault()
     return
   }
   if(target===bridge){
     e.preventDefault()
     bridge.pull(player.root.position,g)
     return
   }
   if(target===bike){
     e.preventDefault()
     if(!bike.state.covered){
       fire=aim=false;interruptGuard();interruptBlade(g);cancelCharge()
       keys.climbPressed=false
       clear()
     }
     bike.use(g)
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
     cam.lookAt(7.5-shift*2,6.57+shift,-8)
   }else{
     movePlayer(dt);effects(dt)
     if(!g.riding)exploreCharge(g)
   }
   const fade=mode==='play'?bridge.overlook(cam,player.root.position,g):0
   animate(clock,cam,doors,g.spareCell)
   renderView(renderer,scene,cam,player,fade?{heroOpacity:(1-fade)*g.heroOpacity}:g)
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
 bridge=bridgeControl(scene,obstacles,walls,audio)
 lift=mineLift(coast.runs,collisionShapes,obstacles,walls,audio)
 doors=gateMotion(coast.runs,collisionShapes,obstacles,walls,audio)
 await actor
 flashLight=new T.PointLight(0x57cfff,0,3);scene.add(flashLight)
 player=makeActor(true);scene.add(player.root);shade(player)
 player.root.traverse(o=>{o.castShadow=false})
 player.skin.material.emissive.setHex(0x34201a)
 bike=fieldBike(scene,player,audio,glowTex,obstacles,walls,range,ladderHint)
 bladeTick=bladeCombat(scene,player,clearLine,damageEnemy,burst,audio)
 jets=createJets(scene,player)
 chargeFx=chargingEffect(scene,player,glowTex)
 eq=createEquipment({scene,player,range,clearLine,tracer,glow,effect,burst,audio,damageEnemy,damagePlayer,deflectGrenade,getFoes:()=>foes,getState:()=>g})
 events()
 cam.position.set(4,3,29);cam.lookAt(0,4,0)
 renderer.render(scene,cam)
 await checkRefresh()
 title()
 if(TEST)window.qa={eq,bridge,captainSwitch,lift,nearby,onPlains,onTown,avenue,survey,turn,wash,westFork,eastFork,campLane,craterLane,bike,get state(){return {g,player,cam,renderer,scene,mode,perfScale}},get keys(){return keys},start,movePlayer,frame,ground,waterAt,animate,camera,screen,collide,doors,range}
 window.ok=true
 $('loading').hidden=true
 requestAnimationFrame(frame)
}
init().catch(e=>{console.error(e);$('status').textContent='Unable to start. Open in Chrome or Edge with WebGL 2 enabled.'})
