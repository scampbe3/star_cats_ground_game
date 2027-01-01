import {deckY} from './clock-hall/levels.js'
import {inQuay,quayEntry,cradleEntry,berthsEntry} from './quay-plan.js'
import {dockX,dockY,dockZ,inPit,spawnWall} from './dry-dock/plan.js'
import {MathUtils} from 'three'
import {inBasin,craterFloor,inSinkhole} from './wastes-land.js'
import {north} from './plains-plan.js'
import {ground as coastLand} from './heights.js'
import {bluffReturn} from './bluff-plan.js'
import {ladders as gateLadders} from './underpass.js'
import {craneLadders} from './gate-crane.js'
import {receiverLadder} from './receiver.js'
import {fortLadders} from './badlands-sites.js'
import {lookoutLadder} from './fort-tier.js'
import {tapLadder} from './tap-plan.js'
import {loftLadder} from './court-rooms/plan.js'
import {poseLadder} from './ladder-pose.js'
const ladders=[...gateLadders,...craneLadders,receiverLadder,...fortLadders,lookoutLadder,tapLadder,loftLadder]
const {abs,min,max,atan2,sin,cos,PI}=Math
const {lerp,smoothstep,clamp,damp}=MathUtils
const turn=(a,b,u)=>a+atan2(sin(b-a),cos(b-a))*u
const entry=[-134.33,4,-226.65,-PI/2,.36]
const first=[-128.9,22.5,-231.45,-1.13,-.19]
const middle=[-113.89,24.05,-251,-1.39,-.1]
const last=[-105.8,26.25,-259.77,-1.57,0]
const port=[-97.8,26.7,-260.1,-.52,.31]
export const home=[-96.66,38.53,-268.75,-.29,-.037]
export const dockEntry=[dockX-4.3,dockZ+spawnWall-5,-.16,.06,dockY]
function dockRecovery(g,p){
 // A partial foothold at the lip or on machinery is not a safe landing.
 // Save the approach before Rose reaches the edge of either service pit.
 if(g.grounded&&abs(p.y-dockY)<.02){
   for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)
     if(inPit(p.x-dockX+x*.8,p.z-dockZ+z*.8))return false
   g.dockSafe=[p.x,p.z,g.yaw,g.pitch]
 }
 // Disembark a passenger before the launch clamps take the hull overhead.
 if(p.y>=dockY-5&&p.y<dockY+13)return false
 const [x,z,yaw,pitch]=g.dockSafe||dockEntry
 p.set(x,dockY,z)
 g.climb=null;g.catchTime=0
 return reset(g,p,dockY,yaw,pitch)
}
export function recover(g,p){
 if(g.inDryDock)return dockRecovery(g,p)
 // A fall off the severed rail drops into the sea. Recover on the
 // gallery only if Rose actually left the upper level.
 if(p.z>=-118&&p.z<=28&&p.x>0){
   if(g.grounded&&p.y>-9)g.fromTram=p.y>=deckY-1.1
   if(p.y< -13.7){
     if(g.fromTram){p.set(5,deckY,-57);return reset(g,p,deckY,-PI/2,.04)}
     p.set(-1.5,1.4,-9);return reset(g,p,1.4,0,-.08)
   }
 }
 // Let Rose reach the bottom sea steps before recovering to dry paving.
 if(p.x<=-185&&p.z>=-333&&p.z<=-163){
   if(p.y> -15.05)return false
   const [x,z,yaw,pitch,y]=p.z< -246?cradleEntry:berthsEntry
   p.set(x,y,z)
   return reset(g,p,y,yaw,pitch)
 }
 if(inQuay(p.x,p.z)){
   if(p.y> -12.8)return false
   const [x,z,yaw,pitch,y]=quayEntry
   p.set(x,y,z)
   return reset(g,p,y,yaw,pitch)
 }
 // The widened fields share latitudes with the West Cut tunnel.
 if(p.z>=332||p.z>=93&&p.x<0&&Math.hypot(p.x,p.z-224)>119||p.x< -25&&(p.z<93&&p.z> -76||p.x< -75&&p.z>north&&p.z<93||p.x< -110&&p.z>=93)){
   const dry=inBasin(p.x,p.z)
   if(g.grounded&&p.y>(dry?craterFloor-2:0)&&Math.abs(coastLand(p.x,p.z)-p.y)<.16){
     // Hold the approach through the loose lip. If Rose parked here
     // after riding in, prefer the dismount to a distant saved position.
     const safe=g.plainSafe
     if(!inSinkhole(p.x,p.z)||!safe||Math.hypot(p.x-safe[0],p.z-safe[2])>12)g.plainSafe=[p.x,p.y,p.z]
   }
   if(p.y<(dry?craterFloor-12:-13)){
     const [x,y,z]=g.plainSafe||[-30,coastLand(-30,40),40]
     p.set(x,y,z)
     return reset(g,p,y,g.yaw,.08)
   }
   return false
 }
 if(bluffReturn(g,p))return reset(g,p,p.y,g.yaw,-.11)
 // Only recover falls in the lock. Remember substantial landings rather
 // than saving an unstable pose on a beam or on the brink of a gap.
 if(p.x> -76||p.x< -147||p.z> -221)return false
 if(g.grounded&&!g.ladder){
   if(p.y===4)g.returnTo=entry
   if(p.y===22.5)g.returnTo=first
   if(p.y===24.05)g.returnTo=middle
   if(p.y===26.25)g.returnTo=last
   if(p.y===26.7)g.returnTo=port
   if(p.y===38.53)g.returnTo=home
 }
 if(p.y> -12.8)return false
 const [x,y,z,yaw,pitch]=g.returnTo||entry
 p.set(x,y,z)
 return reset(g,p,y,yaw,pitch)
}
function reset(g,p,y,yaw,pitch){
 Object.assign(g,{yaw,pitch,oldYaw:yaw,viewTime:undefined,floor:y,speedY:0,stepHold:.17,
   roll:0,dash:0,stepOnto:null,coyote:0,jetAvailable:g.boots,jetTrail:false,grounded:true,
   sprinting:false,leap:false,airCarry:false,jumpQueue:0,air:0,move:0,stepView:0,jetTime:0})
 g.velocity.set(0,0,0)
 return true
}

function near(p){
 for(const l of ladders){
   const x=p.x-l.x,z=p.z-l.z,d=l.nx*x+l.nz*z
   if(abs(x*l.nz-z*l.nx)>.84)continue
   const above=p.y>=l.top-.08
   if(above?d>=-1.64&&d<.33&&p.y<l.top+.25:
      d>.045&&d<1.58&&p.y>=l.base-.47)return {l,above}
 }
}
export function engage(g,p,keys,player,eq,hint,notice=''){
 const target=!g.ladder&&!g.dash&&!g.roll&&!eq.throwing&&!g.climb&&!g.slash&&near(p)
 if(!keys.KeyE)g.ladderLatch=false
 if(target&&(keys.climbPressed||keys.KeyE&&!g.ladderLatch)){
   g.ladderLatch=true
   const {l,above}=target
   g.ladder={l,sign:above?-1:1,entry:p.clone(),yaw:player.root.rotation.y,
     time:0,exit:0,height:clamp(p.y,l.base,l.top),speed:0}
   keys.climbPressed=false
   Object.assign(g,{grounded:false,crouched:false,sprinting:false,jetAvailable:false,jetTrail:false,
     rollWeight:0,air:0,stepHold:0,catchTime:0,jumpQueue:0,speedY:0,jetTime:0,airCarry:false,
     coyote:0,sprint:0,crouch:0,leap:false,impact:0,aim:0,raised:0,move:0,stepView:0,stepOnto:null})
   g.taps.length=0;g.chain=null;g.velocity.set(0,0,0)
 }
 const text=g.hideHero?'':g.ladder?'W / S   Climb     ·     Shift   Faster     ·     Space   Jump off':
   target?(target.above?'E   Climb down':'E   Climb ladder'):notice
 if(hint.textContent!==text){hint.textContent=text;hint.hidden=!text}
}

export function climb(g,keys,player,dt,audio){
 const a=g.ladder,l=a.l,p=player.root.position
 const yaw=atan2(l.nx,l.nz)
 a.time+=dt
 const start=smoothstep(a.time,0,.3)
 if(start<1){
   g.yaw=turn(g.yaw,yaw,min(1,dt*15))
   g.pitch=damp(g.pitch,a.sign>0?.13:-.24,12,dt)
 }
 const up=keys.KeyW?1:keys.KeyS?-1:keys.KeyE?a.sign:0
 if(a.time>=.3&&!a.exit){
   const fast=keys.ShiftLeft||keys.ShiftRight
   a.speed=damp(a.speed,up*(fast?3:1.68),18,dt)
   if(abs(a.speed)<.015)a.speed=0
   const before=a.height
   a.height=clamp(a.height+dt*a.speed,l.base,l.top)
   if(Math.floor((before-l.base)/.37)!==Math.floor((a.height-l.base)/.37))
     audio.play('step',sin((a.height-l.base)*PI/.37)*.13,.58)
   if((up>0&&a.height===l.top)||(up<0&&a.height===l.base))a.exit=dt
 }else if(a.exit)a.exit+=dt
 const remaining=l.top-a.height
 const atTop=remaining<.01
 const leave=smoothstep(a.exit,0,atTop?.39:.24)
 const gap=lerp(.38-.33*smoothstep(.6-remaining,0,.6),atTop?-.97:.81,leave)
 p.set(lerp(a.entry.x,l.x+gap*l.nx,start),lerp(a.entry.y,a.height,start),lerp(a.entry.z,l.z+gap*l.nz,start))
 player.root.rotation.y=turn(turn(a.yaw,yaw+PI,start),g.yaw+PI,leave)
 player.gun.parent.position.y=.952
 poseLadder(player,(a.height-l.base)/.74,start*(1-leave),remaining,g.time,g.handsFree)
 if(a.jump&&start===1&&!a.exit){
   p.x=l.x+.64*l.nx;p.z=l.z+.64*l.nz
   g.velocity.set(l.nx*4,0,l.nz*4)
   g.speedY=5.37;g.leap=true;g.jetAvailable=g.boots;g.ladder=null
   audio.play('step',0,1.15)
 }else if(leave===1){
   g.grounded=true;g.jetAvailable=g.boots;g.ladder=null
   g.coyote=.085;g.stepHold=.085;g.floor=p.y;g.oldYaw=g.yaw
   g.gaitSpeed=g.drive=g.bank=g.turn=g.trailS=g.trailF=0
   g.forward=1;g.side=0
   audio.play('step',0,1.08)
 }
}
