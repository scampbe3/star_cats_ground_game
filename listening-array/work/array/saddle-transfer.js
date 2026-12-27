import {Vector3,Quaternion,Euler,MathUtils} from 'three'

const {sin,PI,min}=Math
const {lerp,smoothstep}=MathUtils
const up=new Vector3(0,1,0)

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
 const step=new Vector3(side*.7,0,-.06).applyQuaternion(body.quaternion).add(body.position)
 const distance=foot.distanceTo(step)
 const duration=.8+min(.58,.22*distance)
 const offset=new Vector3(),target=new Vector3(),pole=new Vector3(),rotation=new Quaternion()
 const angles=new Euler(0,0,0,'YXZ')
 const standing=[]
 if(exit)player.pose({t:g.time,pitch:g.pitch})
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
