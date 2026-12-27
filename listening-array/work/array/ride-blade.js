import * as T from 'three'
import {strikes} from '../blade.js'
import {drawKatana} from '../weapon-exchange.js'

const {sin,cos,PI}=Math
const {clamp,lerp,smoothstep,smootherstep}=T.MathUtils
export const release=.37
const cuts={
 light:{...strikes.light,title:'Foreswing',seconds:.5,start:.23,end:.65,travel:0},
 medium:{...strikes.medium,title:'Backswing',seconds:.57,start:.26,end:.67,travel:0}
}
// The forward follow-through already sets up the backhand. Leave a short
// turn for the edge, keeping the duration of contact and recovery intact.
const apex=cuts.light.seconds*cuts.light.end
const back=cuts.medium,turn=.062,skip=back.seconds*back.start-turn
const reversed={...back,seconds:back.seconds-skip,
 start:turn/(back.seconds-skip),end:(back.seconds*back.end-skip)/(back.seconds-skip)}

// Keep a starter and one reversal, even when both presses arrive between
// frames or while the sword is still coming out of the scabbard.
export function rideWeapon(g,code){
 const w=g.rideBlade??={u:0,drawn:false,queue:[]}
 if(code==='KeyF'){
   w.drawn=!w.drawn
   w.hintUntil=g.time+4
   w.queue.length=0
   w.linkUntil=0
 }else if(w.drawn&&(code==='Mouse0'||code==='Mouse2')){
   if(w.queue.length>=(g.slash?1:2))return
   const last=w.queue[0]||g.slash?.kind||(g.time<w.linkUntil?'light':null)
   w.queue.push(code==='Mouse2'||last==='light'?'medium':'light')
 }
}

export function cancelRideWeapon(g){
 const w=g.rideBlade
 if(!w)return
 w.drawn=false
 w.queue.length=0
 w.linkUntil=0
 if(g.slash){
   w.exit=g.slash
   w.fade=1
   g.slash=null
 }
}

function reversing(w,s){
 return w.queue.length&&w.queue[0]!==s.kind
}

export function advanceRideWeapon(g,dt,audio,yaw=g.yaw+PI){
 const w=g.rideBlade
 if(!w)return
 if(w.exit){
   w.fade=Math.max(0,w.fade-dt/.12)
   if(!w.fade)w.exit=null
 }
 // Sample the last forward hit, then pass any fraction of a frame beyond
 // it to the return. A late click still winds up from the current pose.
 let from,carry=0,linked=false
 if(g.slash&&reversing(w,g.slash)&&g.slash.u>=g.slash.spec.end){
   const s=g.slash
   linked=s.kind==='light'&&(s.u===s.spec.end||s.time<=apex+turn)
   if(linked)carry=Math.max(0,s.time-apex)
   else from=rideCut(g).slice()
   g.slash=null
 }
 if(!g.slash){
   const before=w.u
   w.u=clamp(before+dt*(w.drawn?1/.49:-1/.4),0,1)
   if((before<release)!==(w.u<release))audio.play('swap',.12,.74)
   if(!w.queue.length||w.u<1)return
   const kind=w.queue.shift()
   w.linkUntil=kind==='light'?g.time+cuts.light.seconds+cuts.light.window:0
   // The existing bladeCombat pass samples the live hilt and point after
   // IK. Its world-space sweep includes both forward travel and banking.
   g.slash={kind,spec:linked?reversed:cuts[kind],dir:new T.Vector3(),hits:new Set(),u:0,time:carry,from}
   g.lastContact=g.time
   g.shots++
 }
 const s=g.slash
 s.prev=s.u
 s.time+=dt
 // Keep the outgoing hit window through its final tick. The arm can
 // already be rounding the turn on that same frame.
 s.u=Math.min(reversing(w,s)?s.spec.end:1,s.time/s.spec.seconds)
 // Center the close-range intent cone on Rose's sword side. The outer
 // reach of each cut is still tested against the swept katana itself.
 s.dir.set(-cos(yaw),0,sin(yaw))
 if(s.u>=s.spec.start-.045&&!s.sounded){
   s.sounded=true
   audio.play(s.kind==='light'?'slice':'cleave',.24,.9)
 }
 if(s.u===1)g.slash=null
}

// Shoulder sweep, lift, upper-arm roll, elbow flexion, forearm roll,
// grip angle, torso twist and forward reach. +Z forward, -X right.
const guard=[-.925,-.55,.28,.205,-.18,.95,-.085,0]
const arcs={
 light:[[-1.19,-.325,-.10,.09,.20,1.065,-.42,0],[.865,.26,-.05,.75,.90,1.075,.23,1]],
 medium:[[.85,.265,-.05,.75,.86,1.055,.21,1],[-1.36,-.18,-.14,.07,.75,1.095,-.615,0]]
}
function cutPose(pose,kind,spec,u,from){
 const [wind,finish]=arcs[kind]
 // One continuous stroke through the turn and contact. Roll the grip
 // while the shoulder is moving so there is no second stop at contact.
 const linked=spec===reversed
 const progress=linked?smootherstep(u,0,spec.end):smoothstep(u,spec.start,spec.end)
 const strength=(linked?1:smoothstep(u,0,spec.start))*(1-smoothstep(u,spec.end,1))
 const start=from&&u<spec.start?from:guard
 const roll=linked?smoothstep(u*spec.seconds,0,.105):1
 for(let i=0;i<guard.length;i++){
   const entry=linked?lerp(arcs.light[1][i],wind[i],roll):wind[i]
   pose[i]=lerp(start[i],lerp(entry,finish[i],progress),strength)
 }
 const fore=kind==='light',front=fore?progress:1-progress
 const arc=strength*sin(PI*progress)
 const over=start===guard?sin(PI*strength)*front:0
 // Close across the nose late on the forehand. Open the shoulder on
 // the return so the hand sweeps wide before the blade trails behind.
 pose[0]-=(fore?.575+.18*front:.40-.28*progress)*arc
 // Lift only near the bars, keeping the cut low alongside the bike.
 pose[1]+=.31*over+((fore?.27:.18)*front**3-.11)*arc
 pose[4]+=(fore?.20:.055)*arc+.20*over
 // Carry the sword hand upward as the sweep changes direction. The
 // same tangent on either side rounds the turn without flexing the wrist.
 if(fore||linked){
   const t=linked?u*spec.seconds:(u-spec.end)*spec.seconds
   const lift=t*Math.max(0,1-Math.abs(t)/.11)**2
   pose[1]+=1.4*lift
   pose[4]-=1.6*lift
 }
}

const pose=[]
export function rideCut(g){
 const w=g?.rideBlade
 if(!w?.u)return
 const slash=g.slash||w.exit
 if(!slash)return guard
 const {kind,u,spec,from,time}=slash
 if(kind==='light'&&time>=apex){
   // Both exits share the turn, even if the click arrives mid-turn.
   // An unchained forehand then peels off smoothly toward guard.
   const elapsed=time-apex
   const settle=clamp((elapsed-turn)/(spec.seconds-apex-turn),0,1)
   cutPose(pose,'medium',reversed,lerp(elapsed,turn,settle)/reversed.seconds)
   const fade=smoothstep(settle,0,1)
   for(let i=0;i<pose.length;i++)pose[i]=lerp(pose[i],guard[i],fade)
 }else cutPose(pose,kind,spec,u,from)
 if(w.exit)for(let i=0;i<pose.length;i++)pose[i]=lerp(guard[i],pose[i],w.fade)
 return pose
}

const angle=new T.Euler(),edge=new T.Quaternion(),wrist=new T.Quaternion(),waypoint=new T.Quaternion()
const grip=new T.Quaternion().setFromEuler(angle.set(0,0,1.18))
 .multiply(new T.Quaternion().setFromEuler(angle.set(0,PI/2,0)))
const ungrip=grip.clone().invert()
const offset=new T.Vector3(),goal=new T.Vector3(),elbow=new T.Vector3(),reachPole=new T.Vector3()
const fist=new T.Quaternion(),upper=new T.Quaternion(),forearm=new T.Quaternion()
function swordArm(p){
 // Rose's right arm points down local -X at bind. Flexing around the
 // upper arm's +Y brings the hand forward, then in toward the bike.
 // Roll the forearm about its length only after bending the elbow.
 upper.setFromEuler(angle.set(p[2],p[0],-p[1],'YZX'))
 forearm.copy(upper).multiply(wrist.setFromEuler(angle.set(p[4],p[3],0,'YXZ')))
 waypoint.copy(forearm).multiply(ungrip).multiply(wrist.setFromEuler(angle.set(p[5],0,0)))
}

// The right hand leaves the bars, closes on the hilt, then follows
// the same draw as on foot. The active cut supplies the final pose.
export function wield(rig,dock,draw,p){
 const {P,D,R,ik,put,gun}=rig
 gun.visible=draw>=release
 gun.userData.edgeLength=0
 if(!draw)return
 const reach=smoothstep(draw,0,release)
 edge.copy(D.chest).multiply(dock.quaternion)
 goal.copy(dock.position).applyQuaternion(D.chest).add(P.chest)
   .add(offset.set(-.052,-.022,-.069).applyQuaternion(edge))
 elbow.set(-.65,.12,1).applyQuaternion(D.chest)
 let settle=0
 if(draw>=release){
   swordArm(p)
   reachPole.copy(R.forearmR).applyQuaternion(upper)
   const end=offset.copy(R.handR).applyQuaternion(forearm).add(reachPole).add(P.armR)
   reachPole.normalize()
   settle=drawKatana(rig,goal,edge,elbow,end,waypoint,reachPole,(draw-release)/(1-release),true)
 }else{
   goal.lerp(P.handR,1-reach)
   goal.x-=.113*sin(PI*reach)
   elbow.lerp(reachPole.set(-.87,-.81+.55*sin(PI*draw),-.58),1-reach)
 }
 // Set the wrap diagonally across the palm as the sword clears the
 // shoulder. Keep the pivot at the point of contact in the palm.
 fist.copy(edge).multiply(wrist.setFromEuler(angle.set(-.69*settle,0,0)))
 wrist.copy(fist).multiply(grip).slerp(D.handR,1-reach)
 if(settle>0&&settle<1){
   // As the point rises, bend the elbow back from the knuckles. This
   // keeps it on the outside of the arc while the grip turns over.
   const arc=sin(PI*settle)
   goal.x+=.041*arc
   goal.y-=.035*arc
   elbow.addScaledVector(offset.copy(R.handR).applyQuaternion(wrist),-12*arc)
 }
 if(settle===1){
   put('armR',upper,true)
   put('forearmR',forearm,true)
   put('handR',wrist,true)
 }else ik('armR','forearmR','handR',goal,elbow,wrist,true,-1)
 gun.position.copy(P.handR).sub(offset.set(-.052,-.022,-.069).applyQuaternion(fist))
   .add(offset.set(0,.075*settle,0).applyQuaternion(edge))
 gun.quaternion.copy(edge)
}
