import {Vector3,Quaternion,Euler,MathUtils} from 'three'
import {advanceDraw} from '../weapon-exchange.js'

const {sin,PI,min}=Math
const {lerp,smoothstep,smootherstep}=MathUtils
const up=new Vector3(0,1,0)
// The outer limit of the side step used for dock clearance.
export const saddlePeg={side:.7,forward:-.06,height:.68}

// One reversible step onto the near peg, then a high sweep of the far
// boot over the rear of the seat. Work in bike space even on a slope.
export function saddleTransfer(player,body,g,exit){
 const {root,gun,rig}=player
 const {aim,crouch,stepView,sprint}=g
 const foot=exit?new Vector3(...exit):root.position.clone()
 const startY=body.position.y
 const facing=root.quaternion.clone(),inverse=body.quaternion.clone().invert()
 const local=foot.clone().sub(body.position).applyQuaternion(inverse)
 const side=local.x<0?-1:1
 const step=new Vector3(side*saddlePeg.side,0,saddlePeg.forward).applyQuaternion(body.quaternion).add(body.position)
 const distance=foot.distanceTo(step)
 const duration=.8+min(.58,.22*distance)
 const offset=new Vector3(),target=new Vector3(),pole=new Vector3(),rotation=new Quaternion()
 const angles=new Euler(0,0,0,'YXZ')
 const standing=[]
 if(exit)player.pose({t:g.time,pitch:g.pitch,handsFree:g.handsFree})
 rig.traverse(b=>{
   if(b.isBone)standing.push({b,q:b.quaternion.clone(),p:b.position.clone()})
 })
 let elapsed=0,u=0
 function advance(dt){
   elapsed=min(duration,elapsed+dt)
   u=exit?1-elapsed/duration:elapsed/duration
   const approach=smoothstep(u,0,.46),seat=smoothstep(u,.34,.9)
   const lift=sin(PI*smoothstep(u,.26,1))
   if(exit)facing.setFromAxisAngle(up,g.yaw+PI)
   root.quaternion.copy(facing).slerp(body.quaternion,smoothstep(u,.1,.51))
   // Both boot targets ride the freight lift along with the saddle.
   root.position.copy(foot).lerp(step,approach)
   root.position.y+=body.position.y-startY
   root.position.lerp(body.position,seat)
   root.position.y+=.34*lift
   inverse.copy(root.quaternion).invert()
   offset.copy(body.position).sub(root.position).applyQuaternion(inverse)
   // Take a stride alongside the frame before planting a boot on the peg.
   if(distance>.85&&u<.46){
     player.pose({t:g.time,move:sin(PI*approach),speed:4.2,phase:approach*distance*.55})
     for(const {b,q,p} of standing){
       if(/^(thigh|shin|foot)/.test(b.name)){q.copy(b.quaternion);p.copy(b.position)}
     }
   }
   g.saddle=smoothstep(u,0,1)
   if(!exit){
     const remaining=1-smoothstep(u,0,.55)
     g.aim=aim*remaining
     g.crouch=crouch*remaining
     g.stepView=(stepView||0)*remaining
     g.sprint=sprint*remaining
   }
   return elapsed>=duration
 }
 function pose({ik}){
   // Convert the fixed grips and footrests to the rider's moving frame.
   function anchor(x,y,z){
     target.set(x,y,z).applyQuaternion(body.quaternion).applyQuaternion(inverse).add(offset)
     target.y-=gun.parent.position.y
   }
   for(const s of [-1,1]){
     const j=s===1?'L':'R',near=s===side
     const swing=smoothstep(u,near?.16:.39,near?.49:.9)
     const arc=sin(PI*swing)
     anchor(near?side*.339:side*lerp(.78,-.339,swing),
       lerp(.11,.769,swing)+arc*(near?.19:.94),.128-arc*(near?.04:.52))
     if(near)target.x=lerp(s*.16,target.x,swing)
     pole.set(s*(.66+.52*arc),.18,1)
     rotation.setFromEuler(angles.set(-.02+arc*.38,s*.115,0))
     ik('thigh'+j,'shin'+j,'foot'+j,target,pole,rotation,false,s)
     anchor(s*.44,1.404,.567)
     pole.set(s*.77,-.81,-.58)
     rotation.setFromEuler(angles.set(.09,-s*PI/2,0))
     ik('arm'+j,'forearm'+j,'hand'+j,target,pole,rotation,true,s)
   }
   for(const {b,q,p} of standing){
     const leg=/^(thigh|shin|foot)/.test(b.name)
     const weight=leg?smoothstep(u,.17,.46):smoothstep(u,.03,.55)
     b.quaternion.slerp(q,1-weight)
     b.position.lerp(p,1-weight)
   }
 }
 return {advance,pose}
}

// Kestrel sits below the quay. Step in on dry ground, push off the lip,
// then put weight on the near tread before the other boot clears the seat.
// Play the same body-space path in reverse when going ashore.
export function kestrelTransfer(player,body,g,foot,exit){
 const {root,rig,gun}=player
 const {aim,crouch,stepView,sprint}=g
 const start=root.position.clone(),edge=new Vector3(...foot)
 const facing=root.quaternion.clone(),inverse=body.quaternion.clone().invert()
 const local=edge.clone().sub(body.position).applyQuaternion(inverse)
 const side=Math.sign(local.x)
 const delta=edge.clone().sub(start)
 const walk=exit?0:delta.length()
 // No backward half-step if Rose is already standing at the waterline.
 const localStep=delta.clone().applyQuaternion(inverse)
 const run=walk>.48&&(localStep.x*side<.25||Math.abs(localStep.z)>.45)?min(.58,.12+walk*.22):0
 if(!exit&&!run)edge.copy(start)
 const duration=1.15+.12*smoothstep(local.y,.72,1.65)
 const offset=new Vector3(),target=new Vector3(),pole=new Vector3(),rotation=new Quaternion()
 const angles=new Euler(0,0,0,'YXZ'),stride=delta.clone().normalize().applyQuaternion(facing.clone().invert())
 const standing=[]
 if(exit)player.pose({t:g.time,pitch:g.pitch,handsFree:g.handsFree})
 rig.traverse(b=>{
   if(b.isBone)standing.push({b,q:b.quaternion.clone(),p:b.position.clone()})
 })
 let elapsed=0,u=0
 function advance(dt){
   elapsed=min(run+duration,elapsed+dt)
   const time=exit?duration-elapsed:elapsed-run
   u=Math.max(0,time/duration)
   const approach=run?smoothstep(elapsed,0,run):1
   if(exit)facing.setFromAxisAngle(up,g.yaw+PI)
   root.quaternion.copy(facing).slerp(body.quaternion,smootherstep(u,.015,.64))
   root.position.copy(start).lerp(edge,approach)
   const h=root.position.y
   root.position.lerp(body.position,smootherstep(u,.015,.83))
   // The hips rise once on push-off. Keep the stance high until the
   // outside boot is across the saddle, then flex into the riding pose.
   const load=sin(PI*smoothstep(u,0,.27)),push=sin(PI*smoothstep(u,.15,.62))
   root.position.y=lerp(h,body.position.y+.38,smoothstep(u,.25,.67))
     -.055*load+.16*push-.38*smoothstep(u,.65,.98)
   inverse.copy(root.quaternion).invert()
   offset.copy(body.position).sub(root.position).applyQuaternion(inverse)
   g.saddle=smoothstep(u,0,1)
   if(!exit){
     const remaining=1-smoothstep(elapsed,0,run+.45)
     g.aim=aim*remaining
     g.crouch=crouch*remaining
     g.stepView=(stepView||0)*remaining
     g.sprint=sprint*remaining
   }
   // Move the feet in the direction of the approach, including sidesteps.
   // On exit blend to the live standing pose, including camera pitch.
   if((run&&time<=dt)||(exit&&u<.48)){
     const move=exit?0:sin(PI*approach)
     player.pose({t:g.time,move,phase:g.phase+approach*walk*.49,speed:run?walk/run:0,
       forward:stride.z,side:stride.x,pitch:g.pitch,draw:g.draw,sidearm:g.sidearm,handsFree:g.handsFree})
     for(const {b,q,p} of standing){q.copy(b.quaternion);p.copy(b.position)}
   }
   return elapsed>=run+duration
 }
 function pose({ik,put,B}){
   const torso=smoothstep(u,.04,.64)
   for(const {b,q,p} of standing){
     b.quaternion.slerp(q,1-torso)
     b.position.lerp(p,1-torso)
   }
   if(!u)return
   // Shift weight over the bars while the trailing leg is in the air.
   const brace=sin(PI*smoothstep(u,.36,.95))
   B.hips.position.z+=.10*brace
   B.hips.quaternion.multiply(rotation.setFromEuler(angles.set(.31*brace,0,0)))
   // Update the parent transforms after blending the torso. Solve the
   // limbs last so that planted boots and hands stay on the moving hull.
   for(const name of ['hips','spine','chest'])put(name,B[name].quaternion)
   function anchor(x,y,z){
     target.set(x,y,z).applyQuaternion(body.quaternion).applyQuaternion(inverse).add(offset)
     target.y-=gun.parent.position.y
   }
   function reach(a,b,c,weight,arm,s){
     if(!weight)return
     const rest=weight<1?[a,b,c].map(n=>B[n].quaternion.clone()):null
     ik(a,b,c,target,pole,rotation,arm,s)
     if(rest)for(const [i,n] of [a,b,c].entries())B[n].quaternion.slerp(rest[i],1-weight)
   }
   for(const s of [-1,1]){
     const j=s===1?'L':'R',near=s===side
     const step=smoothstep(u,near?.09:.26,near?.57:.87)
     const swing=sin(PI*step)
     const over=sin(PI*smoothstep(u,.4,.92))
     anchor(s*.339,.769,.128)
     const boot=new Vector3(s*.15, .178,0).applyQuaternion(facing).add(edge)
       .sub(root.position).applyQuaternion(inverse)
     boot.y-=gun.parent.position.y
     target.lerp(boot,1-step)
     target.y+=near?.21*swing:.75*over
     target.z-=near?.04*swing:.59*over
     pole.set(s*(.66+.38*swing),.18,1)
     rotation.setFromEuler(angles.set(-.02+(near?swing:over)*.31,s*.115,0))
     reach('thigh'+j,'shin'+j,'foot'+j,smoothstep(u,.05,.35),false,s)
     anchor(s*.44,1.404,.567)
     pole.set(s*.77,-.81,-.58)
     rotation.setFromEuler(angles.set(.09,-s*PI/2,0))
     reach('arm'+j,'forearm'+j,'hand'+j,smoothstep(u,near?.12:.23,near?.54:.72),true,s)
   }
 }
 return {advance,pose}
}

// The bike and the Kestrel share the same controls and saddle pose.
export function beginRide(g,player,hint){
   advanceDraw(g,0,true)
   Object.assign(g,{riding:true,saddle:0,rideBlade:null,lookUntil:0,
     jumpQueue:0,stepView:0,stepHold:0,coyote:0,speedY:0,air:0,aim:0,kick:0,raised:0,hold:0,
     sprint:0,sprinting:false,crouched:false,crouch:0,jetTime:0,jetTrail:false,move:0,impact:0,
     sighted:null,canClimb:false,bladeExit:null,drive:0,bank:0,pivot:0,turn:0,gaitSpeed:0})
   g.velocity.set(0,0,0)
   player.gun.parent.position.y=.952
   hint.hidden=true
   hint.textContent=''
}
export function finishRide(g,player,hint,dial,x,y,z){
   player.root.position.set(x,y,z)
   player.root.rotation.set(0,g.yaw+PI,0,'YXZ')
   Object.assign(g,{riding:false,saddle:0,rideBlade:null,floor:y,oldYaw:g.yaw,grounded:true,
     jetAvailable:g.boots,stepHold:0,stepOnto:null,jetTrail:false,lastContact:g.time,rest:0,staminaLow:0})
   advanceDraw(g,0,true)
   player.pose({t:g.time,pitch:g.pitch,handsFree:g.handsFree})
   dial.hidden=true
   hint.textContent='';hint.hidden=true
}
