import * as T from 'three'
import {strikes} from '../blade.js'
import {drawKatana} from '../weapon-exchange.js'

const {sin,cos,PI}=Math
const {clamp,lerp,smoothstep}=T.MathUtils
export const release=.37
export const rideControlsHint='W / S   Throttle / reverse     ·     A / D   Steer     ·     Space   Brake     ·     Left click or X   Draw'
export const rideBladeHint='Left click ×2   Cut right → Cut left     ·     X   Sheathe'
// Only the forward part of each pass deals damage. Carrying the blade
// across the bars and coming back to guard happen outside that interval.
const cuts={
 light:{...strikes.light,title:'Right cut',seconds:.5,start:.26,end:.53,travel:0,window:.155},
 medium:{...strikes.medium,title:'Left cut',seconds:.47,start:.125,end:.415,travel:0}
}

// Queue a pair even if both clicks arrive while drawing or between frames.
export function rideWeapon(g,code){
 if(code!=='KeyX'&&code!=='Mouse0')return false
 const w=g.rideBlade??={u:0,drawn:false,queue:[]}
 if(code==='KeyX'||!w.drawn){
   w.drawn=!w.drawn
   w.hintUntil=g.time+4
   w.queue.length=0
   w.linkUntil=0
 }else if(w.queue.length<(g.slash?1:2)){
   const last=w.queue[0]||g.slash?.kind||(g.time<w.linkUntil?'light':null)
   w.queue.push(last==='light'?'medium':'light')
 }
 return true
}

export function cancelRideWeapon(g){
 const w=g.rideBlade
 if(!w)return
 if(g.slash||w.recovery!=null){
   w.exit=rideCut(g).slice()
   w.fade=1
   g.slash=null
   w.recovery=null
 }
 w.drawn=false
 w.queue.length=0
 w.linkUntil=0
}

export function advanceRideWeapon(g,dt,audio,yaw=g.yaw+PI){
 const w=g.rideBlade
 if(!w)return
 if(w.exit){
   w.fade=Math.max(0,w.fade-dt/.12)
   if(!w.fade)w.exit=null
 }
 // Stay loaded on the left for the whole second-click window. With no
 // second click the return is only a pose, never a live sweep.
 if(w.recovery!=null){
   if(w.queue[0]!=='medium'){
     if(g.time<w.linkUntil)return
     w.recovery+=dt/(w.queue.length?.19:cuts.medium.seconds)
     if(w.recovery<1)return
   }
   w.recovery=null
 }
 if(!g.slash){
   const before=w.u
   w.u=clamp(before+dt*(w.drawn?1/.49:-1/.4),0,1)
   if((before<release)!==(w.u<release))audio.play('swap',.12,.74)
   if(!w.queue.length||w.u<1)return
   const kind=w.queue.shift()
   w.linkUntil=kind==='light'?g.time+cuts.light.seconds+cuts.light.window:0
   g.slash={kind,spec:cuts[kind],dir:new T.Vector3(),hits:new Set(),u:0,time:0}
   g.lastContact=g.time
   g.shots++
 }
 const s=g.slash
 s.prev=s.u
 s.time+=dt
 s.u=Math.min(1,s.time/s.spec.seconds)
 // The blade itself covers the outside of the arc. Aim the near hit
 // cone at the same side even when steering or drifting.
 const side=s.kind==='light'?-1:1
 s.dir.set(side*cos(yaw),0,-side*sin(yaw))
 if(s.u>=s.spec.start-.045&&!s.sounded){
   s.sounded=true
   audio.play(s.kind==='light'?'slice':'cleave',-.24*side,.9)
 }
 if(s.time>=s.spec.seconds-1e-8){
   if(s.kind==='light')w.recovery=0
   g.slash=null
 }
}

// Time, shoulder sweep and lift, arm roll, elbow bend, forearm roll,
// grip angle, torso twist, forward reach, lean across the bars.
// In the saddle frame +Z is forward and +X is Rose's left.
const guard=[-.925,-.55,.28,.205,-.18,.95,-.085,0,0]
const left=[2.42,.44,.04,1.39,.58,1.095,.59,1,1]
const tracks={
 light:[
   [0,...guard],
   // Pull the elbow back first and let the point load behind the saddle.
   [.17,-1.31,-.29,.025,.24,.19,1.055,-.46,0,0],
   [.26,-1.40,-.225,.07,.14,.25,1.075,-.56,0,0],
   [.395,-.82,-.24,.02,.22,.40,1.07,-.30,.12,0],
   [.49,-.24,-.01,0,.43,.69,1.08,-.115,.5,0],
   [.60,.76,.26,-.05,.71,.87,1.075,.19,1,.07],
   [.80,2.12,.39,-.04,1.07,.67,1.08,.54,1,.86],
   [1,...left]
 ],
 medium:[
   [0,...left],
   // Load the left shoulder, then drive through with the torso leading.
   [.135,2.59,.385,.115,1.225,.60,1.09,.625,1,1.04],
   [.295,2.34,.235,.135,.795,.77,1.10,.59,1,1],
   [.39,1.92,.19,.08,.55,.86,1.09,.415,1,.88],
   [.49,.84,.25,.01,.428,.895,1.08,.11,1,.29],
   [.55,.07,.175,-.015,.31,.80,1.075,-.23,.57,-.04],
   // Sweep wide, then cut down past the hip. The chase camera
   // foreshortens a purely rearward finish into the guard silhouette.
   [.634,-.575,-.065,.02,.13,.46,1.075,-.38,.125,-.26],
   [.717,-1.203,-.325,.105,.082,.575,1.09,-.61,0,-.195],
   [.77,-1.355,-.435,.115,.082,.48,1.09,-.63,0,-.175],
   [.855,-1.34,-.49,.135,.12,.405,1.07,-.54,0,-.17],
   [1,...guard]
 ],
 recover:[
   [0,...left],
   // Relax the wrist across the nose so the point stays low while
   // the hand clears the grips. Stop at guard without following through.
   [.105,2.45,.415,.09,1.28,.59,1.09,.61,1,1],
   [.29,2.34,.245,.14,.80,.77,1.10,.60,1,1],
   [.415,2.14,.165,.11,.49,.85,1.02,.55,1,.99],
   [.56,1.14,.17,.045,.46,.82,.765,.21,1,.51],
   [.69,.26,.125,.035,.43,.72,.76,-.06,.68,.035],
   [.78,-.21,-.07,.065,.37,.56,.82,-.105,.38,0],
   [.87,-.59,-.27,.16,.29,.32,1,-.095,.1,0],
   [1,...guard]
 ]
}

// Cubic tangents in normalized time, at rest at the shared endpoints.
const pose=[]
function sample(keys,u){
 let i=0
 while(i<keys.length-2&&u>keys[i+1][0])i++
 const a=keys[i],b=keys[i+1],prev=keys[i-1],next=keys[i+2]
 const span=b[0]-a[0],t=(u-a[0])/span
 for(let j=1;j<a.length;j++){
   const m=prev?(b[j]-prev[j])/(b[0]-prev[0]):0
   const n=next?(next[j]-a[j])/(next[0]-a[0]):0
   pose[j-1]=lerp(a[j],b[j],t*t*(3-2*t))+span*t*(1-t)*((1-t)*m-t*n)
 }
 return pose
}
export function rideCut(g){
 const w=g?.rideBlade
 if(!w?.u)return
 if(w.exit){
   for(let i=0;i<guard.length;i++)pose[i]=lerp(guard[i],w.exit[i],w.fade)
   return pose
 }
 if(g.slash)return sample(tracks[g.slash.kind],g.slash.u)
 return w.recovery!=null?sample(tracks.recover,w.recovery):guard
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
