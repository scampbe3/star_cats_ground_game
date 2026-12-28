import * as T from 'three'

const {sin,cos,PI,min,max}=Math
const {smoothstep,euclideanModulo,lerp}=T.MathUtils
const tau=2*PI,rung=.37,span=2*rung
const target=new T.Vector3(),pole=new T.Vector3(),angles=new T.Euler(),rotation=new T.Quaternion()
const turn=(x,y=0,z=0)=>rotation.setFromEuler(angles.set(x,y,z,'YXZ'))
const oldHip=new T.Vector3(),oldRotations={},curl=new T.Quaternion(),forward=new T.Vector3(0,0,1)

// Phase advances one cycle per pair of rungs. In the loaded part of a
// stroke the target travels down by exactly the amount the root rises.
// Reverse the climb by moving back along this same path.
function solve({B,R,put,ik,gun}){
 const {phase,weight,remaining}=this
 const hip=B.hips.position
 if(weight<1){
   oldHip.copy(hip)
   for(const n in B)(oldRotations[n]??=new T.Quaternion()).copy(B[n].quaternion)
 }
 const a=tau*phase,shift=sin(a),rise=sin(2*a-.4)
 const over=smoothstep(.6-remaining,0,.6),advance=.33*over
 hip.copy(R.hips).add(target.set(.037*shift,-.136+.018*rise,-.116+.012*cos(2*a)))
 put('hips',turn(.051,-.104*cos(a),.054*cos(a)))
 put('spine',turn(.185+.021*rise,.092*cos(a),-.051*cos(a)+.058*shift))
 put('chest',turn(.017,.133*shift,-.07*shift))
 put('neck',turn(-.218,.059*shift))
 put('head',turn(-.19+.031*rise,.042*shift,-.06*shift))
 put('mane',turn(-.034+.031*sin(2*a-.68),.042*sin(a-.84),-.067*sin(a-.57)))
 put('locks',turn(-.092+.045*sin(2*a-1.32),.082*sin(a-1.39),-.12*sin(a-1.13)))
 // The tail trails the pelvis with progressively more delay at the tip.
 for(let i=0;i<5;i++){
   const t=a-i*.67
   put('tail'+i,turn((i<2?.23:-.135)+.061*sin(2*t), (i===0?.75:.1)+.163*cos(t),.106*sin(t)))
 }
 for(const s of [-1,1]){
   const j=s===1?'L':'R',u=(phase+(s<0?.5:0))%1
   const step=max(0,(u-.56)/.44),lift=sin(PI*step)**2
   // Pull the toes clear before moving up. Land on the ball of the
   // boot just before the body starts to load that leg.
   const sole=rung+span*(smoothstep(step,.14,.86)-u)
   // Bring the lead foot over the sill before straightening for the exit.
   const land=smoothstep(sole-remaining,-.13,.21)
   const tilt=(.056+.29*lift)*(1-land)
   const ankle=(land?lerp(sole+.222,remaining+.184,land):sole+.222)+.088*lift
   target.set(s*(.172+.068*lift),ankle-.952,.188-.161*lift-advance+.35*land)
   pole.set(s*1.09,.16,1)
   ik('thigh'+j,'shin'+j,'foot'+j,target,pole,turn(tilt,s*(.092+.25*lift)),false,s)

   // Offset each reach by a quarter cycle so the opposite hand is
   // carrying weight when a boot leaves its rung.
   const v=(u+.25)%1,reach=max(0,(v-.6)/.4),arc=sin(PI*reach)**2
   const bar=4.5*rung+span*(smoothstep(reach,.08,.9)-v)
   // Above the last rung, turn the knuckles out and brace on the uprights.
   const handle=smoothstep(bar-remaining,-.13,.21)
   const gripY=min(remaining+1.07,1.373+.48*(bar-1.44))
   const push=smoothstep(.61-remaining,0,.61)
   target.set(s*lerp(.244+.051*arc,.481,handle),
     lerp(bar+.035+.016*arc,gripY,handle)-.952,
     .299-.117*arc*(1-handle)-advance)
   // As the hips crest, send the elbows back to maintain a natural
   // bend when the wrists are level with the shoulders.
   pole.set(s*(.69-.63*push),-.94,-.52-.74*push)
   const palm=turn(.025,-s*PI/2,s*.21*arc)
   if(handle)palm.premultiply(curl.setFromAxisAngle(forward,-s*PI*.5*handle))
   ik('arm'+j,'forearm'+j,'hand'+j,target,pole,palm,true,s)
   const fingers=1-(.79-.57*handle)*arc
   put('grip'+j,turn(0,0,-s*1.05*fingers))
   put('tip'+j,turn(0,0,-s*1.24*fingers))
 }
 // The shared climb hook already folds the active blade away and keeps
 // the spare on the back. Carry the shotgun down along the right hip.
 gun.position.lerp(target.copy(hip).add(pole.set(-.228,.021,-.04)),weight)
 gun.quaternion.slerp(turn(1.89,-1.05,-.115),weight)
 if(weight<1){
   hip.lerp(oldHip,1-weight)
   for(const n in B)B[n].quaternion.slerp(oldRotations[n],1-weight)
 }
}
const climb={apply:solve,phase:0,weight:1,remaining:Infinity}

// Use motion's native IK hook. Nothing is reparented or left attached
// when Rose returns to the regular pose on the next frame.
export function poseLadder(player,phase,weight=1,remaining=Infinity,time=0,handsFree=0){
 climb.phase=euclideanModulo(phase,1)
 climb.weight=T.MathUtils.clamp(weight,0,1)
 climb.remaining=max(0,remaining)
 player.pose({t:time,handsFree,climb:weight>0?climb:null})
}
