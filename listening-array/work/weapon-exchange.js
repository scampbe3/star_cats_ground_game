import {Vector3,Quaternion,Euler,MathUtils} from 'three'
import {bladeTip} from './blade.js'

const V=(...args)=>new Vector3(...args)
const turn=(x,y,z=0)=>new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ'))
const {smoothstep}=MathUtils,{sin,PI}=Math
const stockTime=.41,gripTime=.56
// Every swap passes through the open palm at the shoulder. The pistol
// path branches there, passes the thigh socket at .5 and ends on aim.
const rackTime=(stockTime+gripTime)/2
const beltTime=.5
export function advanceDraw(g,dt,instant=false){
 const pistol=g.primary===2
 const target=pistol?(g.holstered?beltTime:1):0
 const rack=pistol||g.holstered?rackTime:g.primary
 g.sidearm??=0
 if(instant){
   g.sidearm=target
   g.draw=pistol?0:rack
   g.handsFree=g.holstered?1:0
 }else if(!g.holstered&&g.handsFree>0){
   if(g.handsFree===1){
     g.sidearm=pistol?beltTime:0
     g.draw=pistol?0:rackTime
   }
   g.handsFree=Math.max(0,g.handsFree-dt/.26)
 }else if(g.sidearm!==target&&(g.sidearm>0||g.draw===rackTime)){
   const step=dt/.43
   g.sidearm=MathUtils.clamp(target,g.sidearm-step,g.sidearm+step)
   g.draw=rackTime*(1-smoothstep(g.sidearm,0,beltTime))
 }else if(!g.sidearm&&g.draw!==rack){
   const step=dt/.64
   g.draw=MathUtils.clamp(rack,g.draw-step,g.draw+step)
 }else if(g.holstered){
   g.handsFree=Math.min(1,g.handsFree+dt/.26)
 }
}

const muzzleLow=turn(1.07,-.62,-.86)
const shoulderGrip=turn(.48,.145)
// Wrist guides relative to the live grip. Press the shotgun into the
// sling with an open palm, take the hilt from above and let the fingers
// close as it comes over the shoulder. The forearm needn't follow the
// combined roll of two differently mounted weapons.
const pressStock=new Quaternion().setFromAxisAngle(V(.052,.022,.069).normalize(),2.17)
const takeHilt=new Quaternion().setFromAxisAngle(V(.33,.13,1).normalize(),2.34)
const overShoulder=turn(-.35,.86,-2.15)
const neutral=new Quaternion()
// On foot, close the fingers farther down the wrapping so the pommel
// clears the hip. Choke up toward the guard for strikes and blocks.
export function katanaWrist(fist,blade,carry=1){
 return V(-.052,-.022,-.069).applyQuaternion(fist).add(V(0,-.09*carry,0).applyQuaternion(blade))
}
// Swing into the same overhead direction from either end of the motion.
// This changes the blade's aim without rolling it around the handle.
function overhead(rotation,up){
 const axis=V(0,1,0).applyQuaternion(rotation)
 return new Quaternion().setFromUnitVectors(axis,up).multiply(rotation)
}
// Reverse the same path to put the sword away. The visible edge spans
// the gap to the collar until the hand starts its sweep.
const travel=.19,edgeSpan=bladeTip[1]-.222,slideEnd=.23
export function drawKatana({P,gun},p,q,pole,endHand,endRotation,endPole,out,seated=false){
 if(out>=1){
   p.copy(endHand)
   q.copy(endRotation)
   pole.copy(endPole)
   gun.userData.edgeLength=1
   return 1
 }
 const slide=travel*smoothstep(out,0,slideEnd)
 p.add(V(0,-slide,0).applyQuaternion(q))
 const u=smoothstep(out,slideEnd,1)
 const t=u+.4*u*(1-u)*(1-2*u)
 gun.userData.edgeLength=slide/edgeSpan+(1-travel/edgeSpan)*smoothstep(out,.47,.92)
 if(!t)return 0
 const a=(seated?V(-.41,.27,-.08):V(-.34,.27,-.28)).add(P.armR)
 const b=(seated?V(-.47,.145,.17):V(-.38,.095,.015)).add(P.armR)
 p.lerp(a,t)
 a.lerp(b,t)
 b.lerp(endHand,t)
 p.lerp(a,t).lerp(a.lerp(b,t),t)
 // A trailing blade needs less backswing. Split the small difference
 // in grip roll evenly between the two halves of the arc.
 const forward=V(0,1,0).applyQuaternion(endRotation).z
 const up=V(0,1,seated?-.82:-.41-1.1*forward).normalize()
 const apex=overhead(q,up).slerp(overhead(endRotation,up),.5)
 q.slerp(apex,t).slerp(apex.slerp(endRotation,t),t)
 pole.lerp(seated?V(-1,-.27,.04):V(-.15,.01,1.25),t).lerp(endPole,t*t)
 return t
}

// One reversible motion. First sling the shotgun, pass an open palm
// to the hilt, then draw out over the right shoulder. All contacts are
// evaluated against the current stride, crouch and chest rotation.
export function exchange({P,D,ik,put,gun,back,handR,handL,seat},u,rightPole,leftPole){
 const stock=back.getObjectByName('Shotgun sling')
 const sheath=back.getObjectByName('Back weapon')
 const contact=mount=>{
   const q=D.chest.clone().multiply(mount.quaternion)
   const p=mount===sheath?katanaWrist(q.clone().multiply(shoulderGrip),q):V(-.052,-.022,-.069).applyQuaternion(q)
   p.add(mount.position.clone().applyQuaternion(D.chest)).add(P.chest)
   return {q,p}
 }
 const blade=u>=gripTime,passing=u>stockTime&&!blade
 const {q,p}=contact(blade?sheath:stock)
 const open=smoothstep(u,stockTime,gripTime)
 const release=sin(PI*open)
 if(passing){
   const hilt=contact(sheath)
   q.slerp(hilt.q,open)
   p.lerp(hilt.p,open).add(V(-.12,.006,.01).applyQuaternion(D.chest).multiplyScalar(release))
 }
 // Start guiding the elbow before the hand releases the stock.
 const pole=V(-1,.64,.46).lerp(V(-.65,.82,1),smoothstep(u,.32,.59)).applyQuaternion(D.chest)
 let settle
 if(blade){
   const out=(u-gripTime)/(1-gripTime)
   settle=drawKatana({P,gun},p,q,pole,P.handR,gun.quaternion,rightPole,out)
 }else{
   const out=Math.max(0,1-u/stockTime)
   const lift=smoothstep(out,0,.54)
   settle=smoothstep(out,.54,1)
   // At a sprint the stock can start tucked across the chest. Ease
   // through that short reach before swinging the elbow out to the side.
   settle+=.55*smoothstep(P.handR.x-P.armR.x,0,.06)*settle*(1-settle)
   p.lerp(V(-.26,-.193,.095).add(P.armR),lift)
   p.add(V(-.07,-.046,-.033).applyQuaternion(D.chest).multiplyScalar(sin(PI*lift)))
   p.lerp(P.handR,settle)
   p.x-=.075*sin(PI*settle)
   p.z+=.096*sin(PI*settle)
   q.slerp(muzzleLow,lift).slerp(gun.quaternion,settle)
   pole.lerp(V(-.94,.36,-.42),lift).lerp(rightPole,settle)
   gun.userData.edgeLength=0
 }
 // Ease from the round hilt at the shoulder into the live carrying
 // grip. Rotate about the same point in the palm throughout the arc.
 const fist=q.clone()
 if(blade)fist.multiply(shoulderGrip.clone().slerp(seat,settle))
 else if(passing)fist.multiply(neutral.clone().slerp(shoulderGrip,open))
 const offset=V(-.052,-.022,-.069)
 p.sub(offset.clone().applyQuaternion(fist))
 if(blade){
   const grip=takeHilt.clone().slerp(overShoulder,smoothstep(u,.57,.9))
   fist.multiply(grip.slerp(neutral,smoothstep(u,.8,.99)))
 }else if(passing)fist.multiply(pressStock.clone().slerp(takeHilt,open))
 else fist.multiply(neutral.clone().slerp(pressStock,smoothstep(u,.18,stockTime)))
 p.add(offset.applyQuaternion(fist))
 const wrist=fist.clone().multiply(handR)
 ik('armR','forearmR','handR',p,pole,wrist,true,-1)
 put('gripR',turn(0,0,1-.67*release))
 put('tipR',turn(0,0,1.16-.85*release))
 gun.quaternion.copy(q)
 gun.position.copy(P.handR).sub(blade?katanaWrist(fist,q):V(-.052,-.022,-.069).applyQuaternion(q))

 // The support hand lets go before the stock rises and catches the
 // pump again only at the end of the reverse motion.
 const free=smoothstep(u,0,.17)*(1-smoothstep(u,.67,1))
 const palm=V(.16,-.236,.234).add(P.armL)
 const balance=turn(-.22,-.46,.43).multiply(handL)
 ik('armL','forearmL','handL',P.handL.clone().lerp(palm,free),
   leftPole.lerp(V(.83,-.74,-.52),free),D.handL.clone().slerp(balance,free),true,1)
 put('gripL',turn(0,0,-.77+.5*free))
 put('tipL',turn(0,0,-.9+.58*free))
 return passing?-1:blade?1:0
}

// Extend the arm only while reaching for the grip. A stowed
// pistol also rests at beltTime, with the hands relaxed instead.
export function pistolReach(u){
 return smoothstep(u,0,beltTime)*(1-smoothstep(u,beltTime,.79))
}

// Meet the moving thigh, catch the grip with the fingers, then seat
// it in the palm as the barrel lifts clear of the leg.
export function drawPistol(rig,u,rightPole,leftPole){
 const {P,D,ik,put,gun,holster,handR,handL}=rig
 const leg=holster.parent.name
 const q=D[leg].clone().multiply(holster.quaternion)
 const p=holster.position.clone().applyQuaternion(D[leg]).add(P[leg])
 const lift=smoothstep(u,beltTime,.71)
 const offset=V(-.052,-.043,-.119).lerp(V(-.052,-.022,-.069),lift)
 const belt=V(-1,-.32,-.83)
 if(u<=beltTime){
   // Follow the same open-hand pose as a shotgun/katana exchange
   // before bringing the elbow down on the outside of the torso.
   exchange(rig,rackTime,rightPole,leftPole)
   const t=smoothstep(u,0,beltTime),arc=sin(PI*t)
   const grip=p.add(offset.applyQuaternion(q))
   grip.lerp(P.handR,1-t).add(V(-.15,.026,.08).multiplyScalar(arc))
   const elbow=V(-1,.7,.74).applyQuaternion(D.chest).lerp(belt,t)
   const wrist=D.handR.clone().slerp(q.multiply(handR),t)
   ik('armR','forearmR','handR',grip,elbow,wrist,true,-1)
   put('gripR',turn(0,0,.33+.09*t))
   put('tipR',turn(0,0,.31+.1*t))
   return -1
 }
 const out=smoothstep(u,.66,1)
 const arc=sin(PI*out)
 p.add(V(0,0,-.19).applyQuaternion(q).multiplyScalar(lift))
 p.lerp(gun.position,out).add(V(-.055,-.055,.077).multiplyScalar(arc))
 q.slerp(gun.quaternion,smoothstep(u,.625,.85))
 offset.applyQuaternion(q)
 ik('armR','forearmR','handR',p.add(offset),belt.lerp(rightPole,out),q.clone().multiply(handR),true,-1)
 // A long stride can momentarily put the grip past full extension.
 // Start exactly at the socket, then follow the solved wrist.
 gun.position.copy(p).lerp(P.handR,lift).sub(offset)
 gun.quaternion.copy(q)
 put('gripR',turn(0,0,.42+.57*lift))
 put('tipR',turn(0,0,.41+.75*lift))
 const catchGrip=smoothstep(u,.68,1)
 const palm=V(.16,-.236,.234).add(P.armL).lerp(P.handL,catchGrip)
 const left=turn(-.22,-.46,.43).multiply(handL).slerp(D.handL,catchGrip)
 ik('armL','forearmL','handL',palm,V(.83,-.74,-.52).lerp(leftPole,catchGrip),left,true,1)
 put('gripL',turn(0,0,-.27-.51*catchGrip))
 put('tipL',turn(0,0,-.32-.58*catchGrip))
 return 2
}
