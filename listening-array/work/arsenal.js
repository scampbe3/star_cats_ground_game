import * as T from 'three'

export const primaryStats=[
 {capacity:5,reload:1.24,interval:1,flash:0x61e9ff,tapTime:.13,chargeTime:1.1},
 {capacity:0,reload:0,interval:0,flash:0x36edff},
 {capacity:12,reload:1,interval:.145,flash:0xffbc58,range:75,damage:34,buffer:.055}
]
// Each physical press owns at most one shot, even if the button stays
// down through a full charge, a weapon swap or an automatic reload.
export function resetTrigger(g){
 g.windup=g.charge=0
 g.trigger=null
}
// null means no shot this step, zero means an uncharged shot.
export function primaryTrigger(g,busy,dt){
 const trigger=g.trigger
 if(!trigger)return null
 if(busy||g.holstered||g.reload||g.primary===1||!g.ammo){
   resetTrigger(g)
   return null
 }
 // A pistol press fires on the next simulation step. A single late tap
 // can bridge the cooldown, but holding the button never feeds a second shot.
 if(g.primary===2){
   if(trigger.wait>primaryStats[2].buffer){resetTrigger(g);return null}
   if(g.fireCd)return null
   resetTrigger(g)
   return 0
 }
 const released=trigger.end!==null
 if(trigger.wait){
   // Only buffer taps in the final 105 ms of the pump. A continuous
   // hold can start a new windup as soon as the shotgun is ready.
   if(released&&trigger.wait>.105){resetTrigger(g);return null}
   if(g.fireCd)return null
   trigger.wait=0
   if(trigger.start!==null)trigger.start=trigger.end??performance.now()
 }
 // Native event times preserve short taps across slow frames. Simulated
 // input uses the game clock so replays can advance in fixed steps.
 if(trigger.start!==null)g.windup=Math.max(0,((trigger.end??performance.now())-trigger.start)/1000)
 else if(!released)g.windup+=dt
 const {tapTime,chargeTime}=primaryStats[0]
 g.charge=g.windup<=tapTime+1e-8?0:Math.min(1,(g.windup-tapTime)/(chargeTime-tapTime))
 if(!released&&g.windup<chargeTime-1e-8)return null
 const power=g.windup>=chargeTime-1e-8?1:g.charge
 resetTrigger(g)
 return power
}
export const spreadFactor=(aim,power=0)=>(1-.28*aim)*(1-.68*power)
const V=(...a)=>new T.Vector3(...a)
const scatter=[[0,0]]
for(const [n,r,phase] of [[3,.023,.35],[5,.047,.92]]){
 for(let i=0;i<n;i++){
  const a=phase+i*Math.PI*2/n
  scatter.push([Math.cos(a)*r,Math.sin(a)*r])
 }
}

// Build the hit zones once per trigger pull, from the pose on screen.
// A crouching or rolling bot leaves no invisible standing hull behind.
export function hitZones(e){
 if(e.drone)return e.hitZones()
 e.root.updateMatrixWorld(true)
 const bone=name=>e.skin.skeleton.getBoneByName(name).matrixWorld
 const joint=name=>V().setFromMatrixPosition(bone(name))
 const zones=[]
 // Match the hit volumes to the size of each suit, including the short skirmisher.
 const scale=e.loadout?e.root.scale.y/1.06:1
 const armor=e.brute?1.13:e.reserve==='Grudge'?scale*1.1:scale
 const add=(p,r)=>zones.push(new T.Sphere(p,r*armor))
 // Follow Vex's head through inversions, including the pistol roll and dive.
 const head=joint('head')
 const top=V(0,1,0)
 if(e.roll||e.vex)top.transformDirection(bone('head'))
 add(head.addScaledVector(top,.091*scale),.21)
 const chest=joint('chest'),hips=joint('hips')
 add(chest,.27)
 add(hips.clone().lerp(chest,.44),.23)
 add(hips,.227)
 for(const side of ['L','R']){
   const knee=joint('shin'+side),ankle=joint('foot'+side)
   add(knee.clone().lerp(joint('thigh'+side),.52),.168)
   add(knee,.15)
   add(knee.clone().lerp(ankle,.33),.141)
   add(knee.clone().lerp(ankle,.67),.133)
   add(ankle,.15)
   add(V(0,-.077,.115).applyMatrix4(bone('foot'+side)),.107)
   const arm=joint('arm'+side),elbow=joint('forearm'+side)
   add(arm,.132)
   add(arm.clone().lerp(elbow,.53),.114)
   add(elbow,.109)
   add(elbow.clone().lerp(joint('hand'+side),.68),.112)
   add(joint('grip'+side),.094)
 }
 return zones
}

// Start each sight ray where it crosses the shooter's plane, including
// off-centre pellets. Preserve its original line and far endpoint.
// This never changes the physical checks out to and from the muzzle.
function sightRay(ray,cam,dir,limit){
 ray.set(cam.position,dir)
 const plane=cam.userData?.aimPlane
 if(!plane)return limit
 const near=Math.min(limit,ray.distanceToPlane(plane)??0)
 ray.recast(near)
 return limit-near
}

// The HUD and the ready stance share one centre ray. A lock can survive
// cover, but the target bar must follow the first visible hit volume.
export function onTarget(cam,foes,range,eq,limit=120){
 if(!foes.length&&!eq.turret)return null
 const dir=cam.getWorldDirection(V()),ray=new T.Ray(),p=V()
 let nearest=sightRay(ray,cam,dir,limit),target=null
 const origin=ray.origin
 for(const e of foes){
   if(e.life<=0||!e.root.visible)continue
   p.copy(e.root.position);p.y+=1
   if(ray.distanceSqToPoint(p)>2.56)continue
   for(const zone of hitZones(e)){
     if(!ray.intersectSphere(zone,p))continue
     const distance=p.distanceTo(origin)
     if(distance<nearest){nearest=distance;target=e}
   }
 }
 const turret=eq.turretHit(origin,dir,nearest)
 if(turret<nearest){nearest=turret;target=eq.turret}
 return target&&range(origin,dir,nearest)>=nearest?target:null
}

// Cast from the reticle, then verify the path from the physical barrel.
// A single shell may damage several targets, but only counts once for accuracy.
export function firePattern({g,cam,player,foes,eq,range,tracer,burst,damageEnemy,power=0}){
 const muzzle=player.muzzle.getWorldPosition(V())
 const forward=cam.getWorldDirection(V()),right=V(1,0,0).applyQuaternion(cam.quaternion)
 const up=V(0,1,0).applyQuaternion(cam.quaternion)
 const targets=foes.filter(e=>e.life>0).map(e=>({e,zones:hitZones(e)}))
 const start=player.root.position.clone().add(V(0,1.4-.53*g.crouch,0))
 const barrel=muzzle.clone().sub(start),length=barrel.length(),blocked=range(start,barrel.normalize(),length)
 const ray=new T.Ray(),point=V(),totals=new Map()
 let turretDamage=0
 // Both guns use the centre ray and the same close-cover test. The
 // pistol only fires that ray, without a charge or a widening pattern.
 const pistol=g.primary===2?primaryStats[2]:null
 const limit=pistol?.range??120
 const recoilSpread=spreadFactor(g.aim,power)
 for(let i=0;i<(pistol?1:scatter.length);i++){
   const [x,y]=scatter[i]
   const dir=forward.clone().addScaledVector(right,x*recoilSpread).addScaledVector(up,y*recoilSpread).normalize()
   const reach=sightRay(ray,cam,dir,limit),origin=ray.origin
   let dist=range(origin,dir,reach),enemy=null,critical=false,turret=false
   for(const {e,zones} of targets)for(const zone of zones){
     if(!ray.intersectSphere(zone,point))continue
     const d=point.distanceTo(origin)
     if(d<dist){dist=d;enemy=e;critical=zone===zones[0]}
   }
   const td=eq.turretHit(origin,dir,dist)
   if(td<dist){dist=td;enemy=null;turret=true}
   let end=origin.clone().addScaledVector(dir,dist)
   if(blocked<length-.01){
     end=start.clone().addScaledVector(barrel,blocked)
     enemy=null;turret=false
   }else{
     const v=end.clone().sub(muzzle),d=v.length()
     v.normalize()
     const stop=range(muzzle,v,d),front=eq.turretHit(muzzle,v,stop)
     if(front<stop){
       end=muzzle.clone().addScaledVector(v,front);turret=true;enemy=null
     }else if(stop<d-.015){
       end=muzzle.clone().addScaledVector(v,stop);turret=false;enemy=null
     }
   }
   // At point-blank range the barrel can poke through the impact
   // surface. Keep the hit there without drawing a beam back into it.
   if(!cam.userData?.aimPlane||end.dot(forward)>muzzle.dot(forward)){
     if(pistol)tracer(muzzle,end,0xffd48b,.018)
     else tracer(muzzle,end,i===0?0xe3ffff:0x66edff,(i===0?.031:.016)*(1+power*(i?.65:1.45)))
   }
   // The centre beam rewards precise headshots. Outer beams add spread damage.
   const amount=pistol?pistol.damage:(i?16:27)*(1+power)
   if(enemy){
     const hit=totals.get(enemy)||{amount:0,critical:false}
     // Separate helmet impacts before pooling damage. A mixed shell can
     // still land on Vex's body, without a crit or damage from head pellets.
     if(enemy.vex&&critical)hit.helmet??=end
     else{
       hit.point??=end
       hit.critical||=critical&&i===0
       const critDamage=pistol?amount*2:(i===0?105:22)*(1+power)
       hit.amount+=critical?critDamage:amount
     }
     totals.set(enemy,hit)
   }else if(turret)turretDamage+=amount
   else if((dist<reach||blocked<length-.01)&&(i<3||i%2===0))burst(end,pistol?.flash??0x76dcff,i?2:4,.36+.28*power)
 }
 if(totals.size)g.hits++
 for(const [e,hit] of totals)damageEnemy(e,Math.round(hit.amount),hit.point||hit.helmet,hit.critical,'primary',null,hit.helmet)
 if(turretDamage)eq.hitTurret(Math.round(turretDamage))
 return muzzle
}
