import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {parts} from './model.js'
import {ground,groundRange,slope,waterAt,south,westLimit} from './ground.js'
import {collisionShapes,X,Z,nearby} from './world.js'
import {gravity} from './jets.js'
import {floorAt} from './travel.js'
const V=(...a)=>new T.Vector3(...a)
const {sin,cos,min,max,abs,atan2,PI,hypot}=Math
const {clamp,smoothstep,damp}=T.MathUtils
const dark=0x172537,blue=0x405770,cream=0xdee2dc,orange=0xe45125,cyan=0x58f6ff,gold=0xffae38
const bevel=new RoundedBoxGeometry(1,1,1,1,.13)
const radius=.083,clearance=.0002,release=.5,throwTime=.82,life=60,waterDelay=.06
const warning=0xff304d,blastRadius=4.3,rocketSpeed=18
const firesRocket=e=>!!e.brute||e.loadout?.secondary.kind==='rocket'
export const secondaryCooldowns=[3,10] // grenade, turret deployment (seconds)
export const grenadeOffset=V(.076,.009,.063)
export function grenadeVelocity(yaw=0,pitch=0){
 const a=.30+pitch
 return V(-sin(yaw)*cos(a),sin(a),-cos(yaw)*cos(a)).multiplyScalar(15.75)
}

// Armor caps leave a narrow luminous equator exposed. Lit details are
// batched separately so the fuse can flash without recoloring the shell.
export function grenadeMesh(hostile=false){
 const root=new T.Group(),{put,tube,block,finish}=parts()
 root.name='Pulse grenade'
 put(new T.SphereGeometry(.077,24,14),0,0,0,1,1,1,dark)
 const cap=new T.SphereGeometry(radius,24,8,0,2*PI,.42,1.01)
 const stripe=new T.SphereGeometry(radius+.001,24,2,0,2*PI,.95,.089)
 for(const s of [-1,1]){
   const tilt=s<0?PI:0
   put(cap,0,0,0,1,1,1,hostile?warning:orange,hostile?1:0,tilt)
   put(stripe,0,0,0,1,1,1,cream,0,tilt)
   tube(0,.077*s,0,.036,.009,.036,dark)
   tube(0,.082*s,0,.021,.003,.021,hostile?warning:gold,1)
 }
 tube(0,0,0,.079,.011,.079,hostile?0xffb4c2:0xffee9b,1)
 for(let i=0;i<6;i++){
   const a=i*PI/3
   block(.079*sin(a),0,.079*cos(a),.014,.048,.007,dark,0,0,a)
 }
 finish(root)
 return root
}

// Local +Z follows the launch tube. The small forward cap is the
// collision point so neither the fins nor exhaust can lead a hit.
function wristRocket(){
 const root=new T.Group(),{put,tube,block,finish}=parts()
 root.name='Wrist rocket'
 tube(0,0,-.112,.061,.176,.061,dark,0,PI/2)
 put(new T.ConeGeometry(.061,.086,12),0,0,.019,1,1,1,orange,0,PI/2)
 tube(0,0,-.048,.063,.023,.063,warning,1,PI/2)
 tube(0,0,-.106,.062,.071,.062,cream,0,PI/2)
 for(let i=0;i<4;i++){
   const a=i*PI/2
   block(-.076*sin(a),.076*cos(a),-.181,.011,.063,.085,orange,0,-.41,0,a)
 }
 tube(0,0,-.214,.048,.039,.048,blue,0,PI/2)
 put(new T.ConeGeometry(.047,.29,10),0,0,-.375,1,1,1,0xff7c28,1,-PI/2)
 put(new T.ConeGeometry(.051,.148,10),0,0,-.304,1,1,1,0xfff9bc,1,-PI/2)
 finish(root,false)
 return root
}

// The folded unit travels from Rose's palm to the ground. The base
// locks on contact, then the pedestal rises and the gun levels out.
export const dropTime=.60,dropRelease=.20,dropDistance=.6096 // two feet
const touchdown=.50
export function sentry(){
 const fold=new T.Group(),fork=new T.Group(),gun=new T.Group()
 fold.name='Folding sentry'
 fold.add(fork);fork.add(gun)
 {
  const {put,tube,finish}=parts()
  tube(0,.105,0,.242,.108,.242,dark)
  tube(0,.172,0,.196,.046,.196,blue)
  tube(0,.201,0,.16,.015,.16,cyan,1)
  tube(0,.238,0,.143,.06,.143,dark)
  for(let sx of [-1,1])for(let sz of [-1,1]){
    const a=atan2(sx,sz)
    put(bevel,.22*sx,.097,.22*sz,.128,.103,.286,blue,0,.38,a)
    put(bevel,.265*sx,.047,.265*sz,.165,.087,.207,dark,0,0,a)
    put(bevel,.245*sx,.108,.245*sz,.114,.044,.144,cream,0,0,a)
    put(bevel,.28*sx,.121,.28*sz,.118,.022,.048,orange,0,0,a)
    tube(.157*sx,.183,.157*sz,.043,.023,.043,dark)
  }
  finish(fold)
 }
 {
  const {put,tube,finish}=parts()
  put(bevel,0,-.221,0,.52,.107,.224,blue)
  for(const s of [-1,1]){
    put(bevel,s*.248,-.113,0,.079,.226,.154,cream)
    tube(.252*s,0,0,.102,.108,.102,dark,0,0,0,PI/2)
    tube(.31*s,0,0,.081,.02,.081,orange,0,0,0,PI/2)
    tube(.322*s,0,0,.044,.012,.044,blue,0,0,0,PI/2)
    tube(.329*s,0,0,.029,.005,.029,cyan,1,0,0,PI/2)
  }
  finish(fork)
 }
 {
  const {put,tube,block,finish}=parts()
  const rail=(x,y,z,r,len,tint,lit=0)=>tube(x,y,z,r,len,r,tint,lit,PI/2)
  put(bevel,0,0,-.031,.427,.205,.384,dark)
  put(bevel,0,.067,-.045,.434,.137,.355,cream)
  put(bevel,0,.135,-.036,.102,.012,.295,orange)
  put(bevel,0,.08,.137,.185,.142,.125,blue)
  rail(0,.08,.21,.064,.041,dark)
  rail(0,.08,.232,.042,.012,cyan,1)
  rail(0,.08,.24,.022,.012,0xffffff,1)
  put(bevel,0,.011,-.224,.297,.109,.035,blue)
  block(0,.014,-.245,.21,.023,.01,cyan,1)
  for(const s of [-1,1]){
    const x=s*.136
    rail(x,-.017,.155,.076,.114,blue)
    rail(x,-.017,.276,.051,.173,dark)
    rail(x,-.017,.237,.054,.018,cyan,1)
    rail(x,-.017,.35,.068,.113,blue)
    rail(x,-.017,.39,.071,.026,orange)
    rail(x,-.017,.408,.05,.016,dark)
    rail(x,-.017,.419,.031,.007,cyan,1)
    for(let i=0;i<4;i++)block(x,.137,-.155+.047*i,.103,.009,.021,dark)
    block(s*.218,.051,-.132,.008,.046,.083,orange)
  }
  finish(gun)
 }
 // The scene anchor belongs to a placed unit, not the model in inventory.
 return {fold,fork,gun,offset:V(),get root(){
   if(!fold.parent){
     const anchor=new T.Group()
     anchor.name='Deck sentry'
     anchor.add(fold)
   }
   return fold.parent
 }}
}

// The lab samples the release pose explicitly when scrubbing. Gameplay
// keeps the same free-fall arc as Rose carries the unit forward.
export function placeSentry({root,fold,fork,offset},seconds,hand){
 if(hand){
   hand.updateWorldMatrix(true,false)
   offset.set(.092,-.047,0).applyMatrix4(hand.matrixWorld).sub(root.position)
 }
 const flight=clamp((seconds-dropRelease)/(touchdown-dropRelease),0,1)
 fold.position.copy(offset).multiplyScalar(1-flight)
 fold.position.y+=.5*gravity*(touchdown-dropRelease)**2*flight*(1-flight)
 const open=smoothstep(seconds,touchdown,dropTime)
 fold.scale.setScalar(.235*smoothstep(seconds,.058,.114)+.765*open)
 fork.position.y=.30+.205*smoothstep(seconds,touchdown+.02,dropTime)
}

const padded=collisionShapes.map(b=>new T.Box3(V(b.x-b.w/2,b.base,b.z-b.d/2),V(b.x+b.w/2,b.h,b.z+b.d/2)).expandByScalar(radius))
const axes=['x','y','z']
const shellGeometry=new T.SphereGeometry(1,20,12)
const ringGeometry=new T.RingGeometry(.959,1,64)

export function createEquipment({scene,player,range,clearLine,tracer,glow,effect,burst,audio,
 damageEnemy,damagePlayer,deflectGrenade,getFoes,getState}){
 const hand=player.skin.skeleton.getBoneByName('handL')
 const template=grenadeMesh(),enemyTemplate=grenadeMesh(true),rocketTemplate=wristRocket(),machine=sentry(),waves=[]
 const ray=new T.Ray(),relativeRay=new T.Ray(),hit=V()
 const foot=new T.Sphere(V(),.235),head=new T.Sphere(V(),.293),hulls=[foot,head]
 const grenades=[],windups=new Map()
 let turret=null,held=null,time=0,throwing=false
 const nextToss=dt=>throwing?min(1,(time+dt)/throwTime):0
 function wave(origin,color,size,time,shell=false,support=null){
   const mat=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:shell?T.FrontSide:T.DoubleSide})
   const mesh=new T.Mesh(shell?shellGeometry:ringGeometry,mat)
   mesh.position.copy(origin)
   mesh.rotation.x=-PI/2
   mesh.scale.setScalar(.001)
   scene.add(mesh)
   waves.push({mesh,size,time,left:time,shell,support})
 }
 function removeWave(w){
   w.mesh.removeFromParent();w.mesh.material.dispose()
 }
 function flash(p,color,r,t){
   effect(glow(p,color,r),t,null,true)
 }
 function handPose(){
   hand.updateWorldMatrix(true,false)
   held.root.position.copy(grenadeOffset).applyMatrix4(hand.matrixWorld)
   hand.getWorldQuaternion(held.root.quaternion)
 }
 function prepare(owner,hostile){
   const rocket=hostile&&firesRocket(owner)
   const root=(rocket?rocketTemplate:hostile?enemyTemplate:template).clone()
   scene.add(root)
   const halo=glow(root.position,hostile?warning:gold,hostile?.74:.23)
   const g={root,halo,owner,hostile,rocket,velocity:V(),fuse:null,bounces:0,held:true,rest:false,trail:0,impact:null,timeLeft:Infinity}
   grenades.push(g)
   return g
 }
 function beginGrenade(){
   if(throwing)return false
   held=prepare(player,false)
   throwing=true;time=0
   handPose()
   held.halo.position.copy(held.root.position)
   return true
 }
 // A separate hand attachment for each sentinel allows overlapping windups
 // without borrowing the player's throw timer or tracking a moving target.
 function throwEnemy(e,solution){
   if(!solution||e.life<=0||windups.has(e)||e.brute&&!e.rocketMuzzle)return false
   const g=prepare(e,true)
   const grip=g.rocket?(e.rocketMuzzle??e.muzzle):(e.grenadeGrip??e.skin.skeleton.getBoneByName('handL'))
   grip.add(g.root)
   // Only the pulsing warning light is visible inside a loaded launcher.
   if(g.rocket)for(const mesh of g.root.children)mesh.visible=false
   else if(!e.grenadeGrip)g.root.position.copy(grenadeOffset)
   g.root.scale.setScalar(1/(g.rocket?grip.getWorldScale(V()).x:e.root.scale.x))
   g.root.add(g.halo)
   g.halo.position.setScalar(0)
   g.impact=solution.impact.clone()
   g.timeLeft=solution.time+release
   windups.set(e,{elapsed:0,g,solution})
   e.solution=solution
   e.toss=.00001
   return true
 }
 function windup(dt){
   for(const [e,action] of windups){
     const {g,solution}=action
     action.elapsed+=dt
     const t=action.elapsed
     if(e.life<=0||t>=throwTime-1e-8){
       if(e.life<=0&&g.held)removeGrenade(g)
       e.toss=0
       windups.delete(e)
       continue
     }
     e.toss=t/throwTime
     if(!g.held)continue
     g.timeLeft=solution.time+max(0,release-t)
     g.halo.scale.setScalar(.68+.27*sin(37*t)+t)
     if(t>=release-1e-8){
       // Resolve the fast wrist motion at the exact release instant even
       // when a long frame straddles the 0.5 s event.
       const pose={t:getState().time,pitch:solution.pitch}
       // Grudge is already tracking the fixed impact point with the gun.
       // Keep that exact pose so the projectile leaves the sighted muzzle.
       if(e.brute){pose.rocket=release/throwTime;pose.rocketTarget=solution.impact}
       else if(!g.rocket)pose.toss=release/throwTime
       if(!g.rocket||e.brute)e.pose(pose)
       scene.attach(g.halo)
       scene.attach(g.root)
       g.remainder=max(0,t-release)
       if(g.rocket)launchRocket(g)
       else launch(g,solution.yaw+PI,solution.pitch,0)
     }
   }
 }
 function removeGrenade(g){
   g.root.removeFromParent();g.halo.removeFromParent();g.halo.material.dispose()
   grenades.splice(grenades.indexOf(g),1)
 }
 function cancelThrow(){
   if(held)removeGrenade(held)
   held=null;time=0;throwing=false
 }
 function impact(g,{normal:n,surface,speedY},predict=false){
   const p=g.root.position,v=g.velocity
   // Bounce in the frame of the face that was struck.
   v.y-=speedY
   // A second ricochet changes course without restarting the fuse.
   if(g.bounces<2){
     if(g.fuse===null)g.fuse=1
     g.bounces++
     v.reflect(n).multiplyScalar(.425)
     if(!predict){
       burst(p,g.hostile?warning:gold,5,.4)
       audio.play('bounce')
     }
   }else{
     v.set(0,min(0,v.y),0)
     if(n.y>.5){g.rest=true;g.support=surface;v.setScalar(0)}
   }
   if(!g.rest)v.y+=speedY
 }
 // Ray sweeps use the projectile radius and stop at the first face. The
 // same sweep keeps the throw from starting inside cover beside the hand.
 const contactNormal=V()
 function sweep(p,move,from=0,to=0){
   const length=move.length(),dir=ray.set(p,move).direction.normalize()
   let fraction=1,normal=null,surface=null,shift=0
   for(const item of nearby(p)){
     const box=padded[item.id]
     // The lift has already advanced to the end of the frame. Sweep
     // against its position at the start of this projectile substep.
     let dy=0,test=ray,span=length
     if(item.topAt){
       const y=item.topAt(from)
       box.min.y=y-(item.h-item.base)-radius
       box.max.y=y+radius
       dy=item.topAt(to)-y
       if(dy){
         test=relativeRay.set(p,move)
         test.direction.y-=dy
         span=test.direction.length()
         if(span)test.direction.divideScalar(span)
       }
     }
     if(span<1e-10||!test.intersectBox(box,hit))continue
     const t=hit.distanceTo(p)/span
     if(t>fraction)continue
     for(const axis of axes){
       const sign=test.direction[axis]<0?1:-1
       const plane=sign===1?box.max[axis]:box.min[axis]
       if(abs(hit[axis]-plane)<1e-5&&test.direction[axis]*sign<0){
         fraction=t;normal=V();normal[axis]=sign
         surface=item.topAt?item:null;shift=dy
         break
       }
     }
   }
   let d=length*fraction
   // An interior sweep can hit a vertical face before the floor.
   const at=groundRange(p,dir,d,radius,contactNormal.set(0,0,0))
   if(at<d){
     d=at;surface=null
     normal=contactNormal.lengthSq()?contactNormal.clone():slope(p.x+dir.x*d,p.z+dir.z*d,V())
   }
   // Low perimeter rails deflect a low throw. A high arc may leave the deck.
   for(const axis of ['x','z']){
     const sign=Math.sign(dir[axis]),bound=(axis==='x'?(sign<0?westLimit(p.z):X):sign>0?south:Z)+.48
     if(!sign)continue
     const t=(sign*bound-p[axis])/dir[axis]
     if(t>=0&&t<=d&&p.y+dir.y*t<ground(p.x+dir.x*t,p.z+dir.z*t)+.92){
       d=t;surface=null;normal=V();normal[axis]=-sign
     }
   }
   if(surface){
     // Keep the shell outside the moving face for the rest of the step.
     p.addScaledVector(move,fraction).addScaledVector(normal,clearance)
     p.y+=shift*(1-fraction)
   }else p.addScaledVector(dir,max(0,d-(normal?clearance:0)))
   return normal?{normal,surface,speedY:surface&&to>from?shift/(to-from):0}:null
 }
 // The prediction and real projectile use the same sweep, gravity and
 // bounce limit. Only the live projectile produces sounds and particles.
 function advance(g,h,predict=false,from=0){
   const p=g.root.position,v=g.velocity
   const move=v.clone().multiplyScalar(h)
   if(!g.rocket){
     move.y-=8.9*h*h
     v.y-=17.8*h
   }
   // Sweep to the waterline first. A nearer wall or deck still wins.
   const level=waterAt(p.x+move.x,p.z+move.z)+radius
   const wet=move.y<0&&p.y+move.y<=level
   if(wet){
     // The river falls with the valley. Refine the intersection on the
     // actual water surface before checking for a nearer solid contact.
     let t=clamp((level-p.y)/move.y,0,1)
     if(level>0){
       let a=0,b=1
       for(let i=0;i<12;i++){
         const u=(a+b)/2
         if(p.y+move.y*u>waterAt(p.x+move.x*u,p.z+move.z*u)+radius)a=u
         else b=u
       }
       t=b
     }
     move.multiplyScalar(t)
   }
   const contact=sweep(p,move,from,from+h)
   if(wet&&!contact&&ground(p.x,p.z)<waterAt(p.x,p.z)){
     // Let the splash read before the blast, even on a bounce or return.
     // A rocket's impact fuse still fires at the instant it hits water.
     g.water=true
     g.fuse=g.rocket?0:waterDelay
     if(!g.rocket){g.rest=true;v.setScalar(0)}
     return true
   }
   if(p.x< -westLimit(p.z)-.69||p.x>X+.69||p.z>south+.69||p.z< -Z-.69)return false
   if(contact){
     if(g.reflected||g.rocket)g.fuse=0
     else impact(g,contact,predict)
   }
   return true
 }
 const restingY=(g,at)=>g.support.topAt(at)+radius+clearance
 function forecast(start,velocity,fuse=null,bounces=0,reflected=false,rocket=false,from=0){
   const p=start.clone()
   const g={root:{position:p},velocity:velocity.clone(),fuse,bounces,reflected,rocket}
   for(let t=0;t<3;){
     const h=reflected?min(1/120,g.fuse):1/120
     if(g.fuse!==null){
       if(g.rest||!reflected&&g.fuse<=h+1e-8){
         if(g.support)p.y=restingY(g,from+t+g.fuse)
         return {impact:p,time:t+g.fuse}
       }
       g.fuse-=h
     }
     if(!advance(g,h,true,from+t))return null
     t+=h
     if(g.water)return {impact:p,time:t+g.fuse}
     if(reflected&&g.fuse<=1e-8)return {impact:p,time:t}
   }
   return null
 }
 function predictFlight(g,from=0){
   const sol=forecast(g.root.position,g.velocity,g.fuse,g.bounces,!!g.reflected,g.rocket,from)
   g.impact=sol?.impact??null
   g.timeLeft=sol?.time??Infinity
 }
 // Solve from the grenade release pose. The left-hand offset is measured
 // in actor space at 1.06 scale. Pitch changes both height and reach.
 function aimGrenade(e,target){
   const p=e.root.position,dx=target.x-p.x,dz=target.z-p.z,d=hypot(dx,dz)
   if(d<5||d>22||e.life<=0)return null
   const scale=e.loadout?e.root.scale.y/1.06:1
   const height=firesRocket(e)?.94-.5*(getState().crouch||0):.78
   const center=target.clone().add(V(0,height,0))
   const chest=p.clone().add(V(0,1.37*scale,0))
   if(firesRocket(e)){
     const pitch=atan2(center.y-p.y-1.54*scale,d)
     if(abs(pitch)>.86||!clearLine(chest,center))return null
     return {impact:center,yaw:atan2(dx,dz),pitch,time:(chest.distanceTo(center)-.78)/rocketSpeed}
   }
   let best=null,score=2.4
   for(const pitch of [-.74,-.61,-.51,-.42,-.34,-.27,-.21,-.15,-.09,-.03,.03,.10,.17,.27,.40,.52,.63,.69]){
     const side=(.175+.058*pitch)*scale,height=(1.845+.31*pitch)*scale,reach=(.673-.30*pitch)*scale
     const yaw=atan2(dx,dz)-Math.asin(side/d)
     const hand=p.clone().add(V(side*cos(yaw)+reach*sin(yaw),height,reach*cos(yaw)-side*sin(yaw)))
     if(sweep(chest.clone(),hand.clone().sub(chest)))continue
     const sol=forecast(hand,grenadeVelocity(yaw+PI,pitch))
     if(!sol)continue
     const miss=target.distanceTo(sol.impact)
     if(miss>=score||p.distanceTo(sol.impact)<blastRadius+.28||!clearLine(sol.impact,center))continue
     best={...sol,yaw,pitch};score=miss
     if(score<.65)break
   }
   return best
 }
 function danger(p,r=5.3,hostileOnly=false){
   let alert=null,rank=Infinity
   for(const g of grenades){
     if(g.held||!g.impact||hostileOnly&&!g.hostile)continue
     const d=p.distanceTo(g.impact)
     if(d>r)continue
     // Prefer imminent damage over a more distant approach, but do not
     // let a harmless, out-of-radius warning hide a lethal blast.
     const cost=g.timeLeft+.25*d+(d>blastRadius?3:0)
     if(cost>=rank)continue
     rank=cost
     alert={point:g.impact.clone(),time:g.timeLeft,hostile:g.hostile,grenade:g}
   }
   return alert
 }
 function launch(g,yaw,pitch,crouch){
   g.velocity.copy(grenadeVelocity(yaw,pitch))
   g.held=false
   const scale=g.owner.loadout?g.owner.root.scale.y/1.06:1
   const origin=g.owner.root.position.clone().add(V(0,(1.37-.47*crouch)*scale,0))
   const contact=sweep(origin,g.root.position.clone().sub(origin))
   g.root.position.copy(origin)
   audio.play('toss')
   if(contact&&g.velocity.dot(contact.normal)<0)impact(g,contact)
   predictFlight(g,-g.remainder)
 }
 // Commit to a single point at windup. Airburst at the aimed range or
 // hit the first obstacle. The rocket never follows a dodging player.
 function launchRocket(g){
   const p=g.root.position
   const chest=g.owner.root.position.clone().add(V(0,g.owner.loadout?1.37*g.owner.root.scale.y/1.06:1.37,0))
   g.held=false
   if(p.distanceToSquared(g.impact)<.01||sweep(chest,p.clone().sub(chest))){
     // The wrist clipped through nearby cover. Cancel at the near face.
     flash(chest,warning,.62,.1)
     removeGrenade(g)
     return
   }
   for(const mesh of g.root.children)mesh.visible=true
   g.root.lookAt(g.impact)
   g.velocity.subVectors(g.impact,p)
   g.timeLeft=g.fuse=g.velocity.length()/rocketSpeed
   g.velocity.normalize().multiplyScalar(rocketSpeed)
   flash(p,0xffdc8c,1.64,.135)
   if(g.owner.loadout){
     flash(p,0xff7318,2.25,.23)
     wave(p,0xffab4a,.37,.19,true)
   }
   audio.play('jet',0,.64)
 }
 const blastTarget=e=>e.root.position.clone().add(V(0,.94-.5*(e.crouch||0)-.47*(e.rollWeight||0),0))
 // Only a perfect return follows its sender. Keep the intended endpoint
 // separate from the physical forecast, which may end at a nearer wall.
 function aimReturn(g,target){
   const p=g.root.position,shot=g.reflected,last=shot.goal
   if(last?.equals(target))return
   const d=p.distanceTo(target)
   // Adjust the existing time of flight by the change in range. Reusing
   // the initial minimum fuse here would prevent close returns ever landing.
   g.fuse=g.timeLeft=last?max(1e-6,g.fuse+(d-p.distanceTo(last))/22):clamp(d/22,.16,1.2)
   if(shot.perfect)shot.goal=target
   g.velocity.subVectors(target,p).divideScalar(g.fuse)
   if(g.rocket)g.root.lookAt(target)
   else g.velocity.y+=8.9*g.fuse
   if(shot.perfect||!g.rocket)predictFlight(g)
   else g.impact=target.clone()
 }
 // Intercept a live projectile within blade reach. Both projectiles
 // still sweep against the world on the way back.
 function deflect(g){
   const p=g.root.position,state=getState(),feet=player.root.position
   if(!state.block||g.rest||!deflectGrenade)return
   const center=feet.clone().add(V(0,clamp(p.y-feet.y,.42,1.45-.5*state.crouch),0))
   if(center.distanceToSquared(p)>1||!clearLine(center,p))return
   // A bouncing grenade can pass through the entire reach of the blade.
   // A throw from behind must not get caught as it exits in front.
   const incoming=center.sub(p)
   if(incoming.x*g.velocity.x+incoming.z*g.velocity.z<0)return
   const result=deflectGrenade(g.owner,p,incoming)
   if(!result)return
   const {target,aimed,perfect=false}=result
   const sender=g.owner
   g.reflected={sender,aimed,perfect}
   g.hostile=false;g.owner=player;g.trail=0
   aimReturn(g,perfect&&sender.life>0?blastTarget(sender):target)
 }
 function detonate(g){
   const source=g.reflected?'reflect':g.hostile?'enemy grenade':'grenade'
   const power=g.rocket?42:g.hostile||g.reflected?55:155
   explode(g.root.position,blastRadius,power,source,g.reflected,g.rocket&&g.hostile?g.owner:null)
   removeGrenade(g)
 }
 function flight(g,dt){
   const p=g.root.position
   if(g.reflected?.perfect&&!g.rest&&g.reflected.sender.life>0)aimReturn(g,blastTarget(g.reflected.sender))
   for(let left=dt;left>1e-9;){
     if(g.hostile)deflect(g)
     const timed=g.reflected||g.rocket
     const h=min(left,1/120,timed?g.fuse:Infinity)
     left-=h
     g.timeLeft=max(0,g.timeLeft-h)
     if(g.support)p.y=restingY(g,-left)
     if(g.fuse!==null){
       g.fuse-=h
       if((!timed||g.rest)&&g.fuse<1e-8){g.fuse=0;return detonate(g)}
     }
     if(g.rest)continue
     const before=g.bounces
     if(g.rocket&&g.hostile&&turret){
       const dir=g.velocity.clone().normalize()
       const d=turretHit(p,dir,rocketSpeed*h)
       if(d<Infinity){advance(g,d/rocketSpeed,false,-left-h);return detonate(g)}
     }
     if(!advance(g,h,false,-left-h)){removeGrenade(g);return}
     if(g.water){
       audio.play('splash',0,1.5)
       burst(p,0x98f8ff,14,1.38)
       if(g.rocket)return detonate(g)
       g.impact=p.clone();g.timeLeft=g.fuse
       continue
     }
     if(timed&&g.fuse<1e-8)return detonate(g)
     if(g.rocket){
       if(g.hostile){
         const feet=player.root.position
         const y=clamp(p.y-feet.y,.37,1.48-.5*getState().crouch)
         if(hypot(p.x-feet.x,p.z-feet.z,p.y-feet.y-y)<.39)return detonate(g)
       }
       continue
     }
     if(before!==g.bounces)predictFlight(g,-left)
     if(g.rest){
       g.impact=p.clone();g.timeLeft=g.fuse
       if(g.support)g.impact.y=restingY(g,g.fuse-left)
     }
     g.root.rotateX(8*h);g.root.rotateZ(5*h)
   }
   g.trail-=dt
   if(g.rocket){
     g.halo.position.copy(p).addScaledVector(g.velocity,-.27/g.velocity.length())
     g.halo.scale.setScalar(.96+.17*sin(72*g.timeLeft))
     if(g.trail<=0){
       flash(g.halo.position,0xff832d,.38,.22)
       g.trail=.023
     }
     return
   }
   if(!g.rest&&g.trail<=0){
     flash(p,g.reflected?cyan:g.hostile?warning:0xff963d,g.hostile||g.reflected?.28:.14,.157)
     g.trail=.028
   }
   const pulse=g.fuse===null?.36:.53+.42*cos(32*(1-g.fuse)**2)
   g.halo.position.copy(p)
   g.halo.scale.setScalar(g.hostile?.62+.51*pulse:.31+.34*pulse)
   g.halo.material.opacity=g.hostile?.62+.38*pulse:.32+.68*pulse
   g.halo.material.color.setHex(g.reflected?cyan:g.hostile?warning:g.fuse===null?gold:0xff4523)
 }

 function explode(point,radius,power,source,reflected=null,immune=null){
   const p=point.clone()
   const color=source==='grenade'?0xff8136:source==='enemy grenade'?warning:0x66eaff
   audio.play('blast')
   flash(p,0xffecb4,5.4,.31)
   burst(p,color,30,1.7);burst(p,0xffe5a1,19,1.04)
   wave(p,color,radius*.78,.31,true)
   wave(p,color,radius,.42)
   // A box between a target's torso and the detonation absorbs the blast.
   function amount(target){
     const d=p.distanceTo(target)
     if(d>=radius||!clearLine(p,target))return 0
     return Math.ceil(power*(1-smoothstep(d,.45,radius)))
   }
   for(const e of getFoes()){
     if(e.life<=0||e===immune)continue
     if(reflected&&!reflected.aimed&&e===reflected.sender)continue
     const target=blastTarget(e),hit=amount(target)
     if(hit)damageEnemy(e,hit,target,false,source,{origin:p,radius})
   }
   // A katana can redirect a projectile, but cannot stop its blast.
   const center=player.root.position.clone().add(V(0,.94-.5*(getState().crouch||0),0))
   const self=amount(center)
   if(self)damagePlayer(self,center.sub(p).normalize(),{origin:p,radius,ordnance:source!=='turret'})
   if(turret&&!reflected){
     const dmg=amount(turret.root.position.clone().add(V(0,.4,0)))
     if(dmg)hitTurret(dmg)
   }
 }
 function placement(p,a){
   if(a.x<.43-westLimit(a.z)||a.x>X-.43||a.z>south-.43||a.z< -Z+.43)return null
   // A docked car sits just above the terrain. Test the actual footprint
   // before the ordinary slope allowance can snap the base below the deck.
   const shapes=nearby(a)
   const support=shapes.find(b=>b.topAt&&b.step&&abs(a.y-b.h)<.01&&
     abs(a.x-b.x)<=b.w*.5-.375&&abs(a.z-b.z)<=b.d*.5-.375)
   const foot=support?support.h:ground(a.x,a.z)
   let supported=abs(a.y-foot)<.43,blocked=false
   if(supported)a.y=foot
   for(const b of shapes){
     const x=abs(a.x-b.x)-b.w*.5,z=abs(a.z-b.z)-b.d*.5
     if(abs(a.y-b.h)<.01&&x<=-.375&&z<=-.375)supported=true
     if(b.base<a.y+.81&&b.h>a.y+.01&&x<.47&&z<.47)blocked=true
   }
   if(!supported||blocked||!clearLine(p.clone().add(V(0,.36,0)),a.clone().add(V(0,.36,0))))return null
   if(!getFoes().some(e=>e.life>0&&a.distanceTo(e.root.position)<.79))return {point:a,support}
   return null
 }
 function spot(lead){
   const g=getState()
   let p=player.root.position
   if(g.climb)return null
   if(!g.grounded){
     // A jump after the click can carry the drop forward. Keep it on
     // the original terrace, never on a lower deck or in the ravine.
     if(!lead)return null
     const h=floorAt(p).h
     if(abs(h-turret.root.position.y)>1.1)return null
     p=p.clone().setY(h)
   }
   const forward=V(-sin(g.yaw),0,-cos(g.yaw))
   const a=p.clone().addScaledVector(forward,dropDistance)
   if(lead?.lengthSq()>1e-8){
     // Let lateral strides carry the device sideways. Backpedalling
     // should never shorten the two-foot gap in front of Rose.
     lead.addScaledVector(forward,-min(0,lead.dot(forward)))
     // On a continuous slope, compare the two-foot drop with the
     // player's anticipated footing. Deck and cliff checks stay strict.
     const floor=ground(p.x,p.z)
     if(abs(p.y-floor)<.01){
       const rise=ground(p.x+lead.x,p.z+lead.z)-floor
       if(abs(rise)<=.7*lead.length())lead.y=rise
     }
     for(const scale of [1,.5]){
       const q=placement(p,a.clone().addScaledVector(lead,scale))
       if(q)return q
     }
   }
   return placement(p,a)
 }
 function blockedDrop(){
   const g=getState()
   g.pop=.88;g.poptext='NEED CLEAR GROUND';g.popcolor='#ffcc78'
   audio.play('empty')
   return false
 }
 function deploy(){
   const target=spot()
   if(!target)return blockedDrop()
   if(turret)burst(turret.root.position.clone().add(V(0,.22,0)),cyan,8,.58)
   const {root,fork,gun}=machine
   root.position.copy(target.point)
   fork.rotation.set(0,getState().yaw+PI,0)
   gun.rotation.set(-.22,0,0)
   gun.position.set(0,0,0)
   placeSentry(machine,0,hand)
   scene.add(root)
   turret={root,support:target.support,hp:100,max:100,age:0,ttl:life,target:null,cooldown:.6,lastShot:-Infinity,round:0,kick:0,flash:0,dropping:true,previous:player.root.position.clone()}
   return true
 }
 function nextDrop(dt){
   if(!turret?.dropping)return 0
   const {age}=turret
   // On a long frame, pose the wrist at the release point for one tick.
   const t=age<dropRelease-1e-8?min(dropRelease,age+dt):age+dt
   return min(1,t/dropTime)
 }
 function advanceDrop(dt){
   const t=turret,g=getState()
   const interrupted=throwing||g.roll||g.climb||g.slash||g.dash||player.death
   const elapsed=interrupted?dropTime:t.age+dt
   if(!interrupted&&t.age<touchdown-1e-8){
     // Use actual motion after collision. Follow through the underhand
     // release and lead only the final 100 ms of unfolding on the ground.
     const delta=player.root.position.clone().sub(t.previous).setY(0)
     t.previous.copy(player.root.position)
     const opening=min(dropTime-touchdown,max(0,dropTime-elapsed))
     const target=spot(delta.clone().multiplyScalar(dt>0?opening/dt:0))
     if(target){
       if(t.age>=dropRelease-1e-8){
         // Rebase the remaining arc from the last visible position.
         // Steering changes the destination without snapping the capsule.
         const remaining=(touchdown-t.age)/(touchdown-dropRelease)
         delta.add(t.root.position).sub(target.point)
         machine.offset.addScaledVector(delta,1/remaining)
       }
       t.root.position.copy(target.point)
       t.support=target.support
     }else if(elapsed>=touchdown-1e-8){
       // A wall or a ledge can enter the way after the initial click.
       t.root.removeFromParent();turret=null
       g.cooldowns[1]=0
       return blockedDrop()
     }
   }
   placeSentry(machine,elapsed,!interrupted&&t.age<dropRelease-1e-8?hand:null)
   if(t.age<touchdown-1e-8&&elapsed>=touchdown-1e-8){
     t.planted=true
     wave(t.root.position.clone().add(V(0,.025,0)),cyan,.86,.4,false,t.support)
     audio.play('deploy')
   }
   if(elapsed>=dropTime-1e-8)t.dropping=false
 }
 function destroy(shorted=false){
   const p=turret.root.position.clone().add(V(0,.36,0))
   turret.root.removeFromParent()
   turret=null
   // Vex burns out the electronics. The normal 120-damage blast
   // would kill a stationary Rose just for placing the device.
   if(shorted){
     audio.play('hit')
     flash(p,cyan,2.8,.18)
     burst(p,cyan,20,1.15);burst(p,gold,10,.67)
     wave(p,cyan,.82,.21)
     return
   }
   explode(p,3.6,120,'turret')
 }
 function hitTurret(damage,shorted=false){
   if(!turret||damage<=0)return
   turret.hp=max(0,turret.hp-damage)
   turret.flash=.115
   if(turret.hp<=0)destroy(shorted)
   else burst(turret.root.position.clone().add(V(0,.54,0)),gold,6,.63)
 }
 // Pellets, bolts and blade sweeps all see the same base and gun housing.
 function turretZones(){
   const p=turret.root.position
   foot.center.set(p.x,p.y+.17,p.z)
   head.center.set(p.x,p.y+.46,p.z)
   return hulls
 }
 function turretHit(origin,dir,maxDistance=Infinity){
   if(!turret)return Infinity
   ray.set(origin,dir)
   let nearest=Infinity
   for(const hull of turretZones()){
     if(!ray.intersectSphere(hull,hit))continue
     const distance=hit.distanceTo(origin)
     if(distance<=maxDistance)nearest=min(nearest,distance)
   }
   return nearest
 }
 function track(dt){
   const t=turret,{fork,gun}=machine,base=t.root.position
   t.age+=dt;t.ttl=max(0,life-t.age)
   if(t.ttl<1e-8){destroy();return}
   t.cooldown=max(0,t.cooldown-dt)
   t.kick*=Math.exp(-dt*28)
   t.flash=max(0,t.flash-dt)
   gun.position.z=-.041*t.kick
   const alarm=t.ttl<5||t.hp<=25
   const lamp=gun.children[1].material
   lamp.color.setHex(t.flash>0?0xff7a40:alarm&&sin(15*t.age)>0?0xff4422:0xffffff)
   const origin=base.clone().add(V(0,.505,0))
   let best=24,point=null,foe=null
   for(const e of getFoes()){
     if(e.life<=0)continue
     const p=e.loadout?e.skin.skeleton.getBoneByName('chest').getWorldPosition(V()):
       e.root.position.clone().add(V(0,1.225-.5*(e.crouch||0)-.76*(e.rollWeight||0),0))
     const d=p.distanceTo(origin)
     if(d>24||d<.001)continue
     const score=d*(e===t.target?.82:1)
     if(score>=best||!clearLine(origin,p))continue
     best=score;point=p;foe=e
   }
   t.target=foe
   if(!point){
     fork.rotation.y+=.64*dt
     gun.rotation.x=damp(gun.rotation.x,-.06,6,dt)
     return
   }
   const rel=point.clone().sub(origin)
   const yaw=atan2(rel.x,rel.z)-fork.rotation.y
   const turn=atan2(sin(yaw),cos(yaw))
   fork.rotation.y+=clamp(turn*(1-Math.exp(-16*dt)),-5.6*dt,5.6*dt)
   const pitch=-atan2(rel.y,hypot(rel.x,rel.z))
   gun.rotation.x=damp(gun.rotation.x,pitch,14,dt)
   if(t.cooldown>1e-7||abs(turn)>.085||abs(pitch-gun.rotation.x)>.095)return
   const from=gun.localToWorld(V(t.round%2===0?.136:-.136,-.017,.427))
   const direction=point.clone().sub(from),d=direction.length()
   if(d<.001||!clearLine(origin,from)||range(from,direction.normalize(),d)<d-.01)return
   tracer(from,point,0x3cf0ff,.039)
   tracer(from,point,0xe3ffff,.013)
   flash(from,cyan,.58,.146)
   burst(point,cyan,4,.42)
   audio.play('turret')
   t.lastShot=getState().time
   t.kick=1
   t.round=(t.round+1)%3
   t.cooldown=t.round===0?3:.15
   damageEnemy(foe,30,point,false,'turret',null,null,direction)
 }
 function clear(){
   cancelThrow()
   for(const e of windups.keys())e.toss=0
   windups.clear()
   while(grenades.length)removeGrenade(grenades.at(-1))
   if(turret)turret.root.removeFromParent()
   turret=null
   for(const w of waves)removeWave(w)
   waves.length=0
 }
 function update(dt){
   // Move the shared scene / targeting anchor before resolving any hits.
   if(turret?.support)turret.root.position.y=turret.support.h
   for(let i=waves.length-1;i>=0;i--){
     const w=waves[i]
     if(w.support)w.mesh.position.y=w.support.h+.025
     w.left-=dt
     if(w.left<=0){removeWave(w);waves.splice(i,1);continue}
     const u=w.left/w.time
     w.mesh.material.opacity=u*u*(w.shell?.46:.95)
     w.mesh.scale.setScalar(w.size*(1-u*u*u))
   }
   windup(dt)
   if(throwing){
     time+=dt
     if(held){
       handPose()
       held.halo.position.copy(held.root.position)
       if(time>=release-1e-8){
         const state=getState()
         held.remainder=max(0,time-release)
         launch(held,state.yaw,state.pitch,state.crouch||0)
         held=null
       }
     }
     if(time>=throwTime-1e-8){throwing=false;time=0}
   }
   for(let i=grenades.length-1;i>=0;i--){
     const g=grenades[i]
     if(!g.held){
       flight(g,g.remainder??dt)
       g.remainder=null
     }
   }
   if(turret?.dropping)advanceDrop(dt)
   if(turret&&getState().hp>0)track(dt)
 }
 return {clear,update,beginGrenade,cancelThrow,deploy,turretZones,turretHit,hitTurret,nextToss,nextDrop,grenades,aimGrenade,throwEnemy,danger,
   get toss(){return nextToss(0)},get throwing(){return throwing},get turret(){return turret}}
}
