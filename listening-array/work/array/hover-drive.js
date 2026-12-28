import {MathUtils} from 'three'
import {nearby,Z} from './layout.js'
import {ground,waterAt,coastEdge,westLimit,south} from './terrain.js'
import {inSinkhole,sinkhole} from './wastes-land.js'

const {abs,atan,cos,hypot,max,min,sign,sin,sqrt}=Math
const {clamp,damp,smoothstep}=MathUtils
export const cruise=13.2, recharge=12
const approach=(a,b,step)=>a+clamp(b-a,-step,step)
const cushionRadius=1.6 // Within the 1.65 m padding of the nearby collision cells.

// A low hovercraft follows land and paved routes. The high probe protects
// the rider under overhangs. The two lower probes protect the fan shrouds.
// For a falling bike return the height of land under each probe, keeping
// the same collision radii so a fan can clear the edge of a raised slab.
function support(x,z,y,r,head,hit,mode='ride'){
 const walking=mode==='walk',air=mode==='air',hover=mode==='ride'||air
 if(z>south-r||z< -Z+r||x<r-westLimit(z)||x>coastEdge(z,y)-r)return NaN
 const list=nearby({x,z}),pad=air?r:.01
 const land=ground(x,z)
 let h=land,cushion=land
 for(const b of list){
   if(b.bike||b.bikeStand||b.tree||b.skyGuard)continue
   // The hover cushion spans gaps between loose pieces. Ease up to
   // each crown before the rim reaches its edge. Use the highest
   // response, never stack the lift from overlapping collision strips.
   // Parking feet and boots still sample the actual sloping faces.
   if(hover&&b.loose){
     if(b.h>cushion){
       const dx=max(0,abs(x-b.x)-b.w/2),dz=max(0,abs(z-b.z)-b.d/2)
       const d2=dx*dx+dz*dz
       if(d2<cushionRadius*cushionRadius)
         cushion=max(cushion,land+(b.h-land)*(1-smoothstep(sqrt(d2),0,cushionRadius)))
     }
     continue
   }
   if(abs(x-b.x)>b.w/2+pad||abs(z-b.z)>b.d/2+pad)continue
   const top=b.incline?b.incline(x,z):b.h
   if(top>h&&top<=y+.36)h=top
 }
 if(h>y+.38)return NaN
 let surface=max(h,cushion)
 if(!air&&(surface<y-.5||surface<waterAt(x,z)-.15)){
   if(hit)hit.drop=true
   return NaN
 }
 // The fan rim may overlap two risers. Float over the nearer nosing
 // before testing the farther one. Only marked, reachable treads raise
 // the cushion, never rails or walls. Boots and landing feet stay discrete.
 if(mode==='ride')for(const b of list){
   if(!b.step||b.incline||b.loose||b.bikeStand||b.h<=h||b.h>h+.36)continue
   const dx=max(0,abs(x-b.x)-b.w/2),dz=max(0,abs(z-b.z)-b.d/2)
   const distance2=dx*dx+dz*dz
   if(distance2<.25)surface=max(surface,h+(b.h-h)*(1-2*sqrt(distance2)))
 }
 for(const b of list){
   if(b.bike||b.bikeStand&&!walking||hover&&b.loose||b.base>=(air?y:surface)+head)continue
   const dx=max(0,abs(x-b.x)-b.w/2),dz=max(0,abs(z-b.z)-b.d/2)
   if(dx*dx+dz*dz>=r*r)continue
   const top=b.incline?b.incline(x,z):b.h
   const threshold=air?y+.36:b.step&&mode==='ride'?surface+.36:h+(walking?.04:.28)
   if(top>threshold){
     if(hit){
       hit.drop=false
       hit.x=dx*sign(x-b.x)
       hit.z=dz*sign(z-b.z)
     }
     return NaN
   }
 }
 return surface
}
// Use the footprint as a whole so an individual fan crossing the lip of a
// bank won't ground the bike. A steep face can support a descent or a turn
// even when the fans could never haul the bike back up it.
const climbGrade=1.48,descentGrade=2.65
const gradient=b=>hypot((b.front-b.rear)/2.12,(b.left-b.right)/.94)
const scout={},ahead={}
// Look for the end of continuous support before pointing the nose down
// a cliff. A rideable descent still follows the surface all the way.
function runout(b,dx,dz){
 const scale=.14/hypot(dx,dz)
 for(let i=0;i<64;i++){
   if(!track(b,b.x+dx*scale,b.z+dz*scale,b.yaw,ahead,true))return !ahead.drop
   const grade=gradient(b)
   if(grade<=climbGrade)return true
   // Leave some margin for the actual fan positions between samples.
   if(grade>descentGrade-.08)return false
 }
 return true
}
export function track(b,x,z,yaw,hit,scanning=false){
 const s=sin(yaw),c=cos(yaw)
 if(hit){hit.x=hit.z=0;hit.bank=hit.drop=false}
 const y=support(x,z,b.y,.56,2.38,hit)
 if(!Number.isFinite(y))return false
 const front=support(x+s*1.06,z+c*1.06,b.front,.51,1.72,hit)
 const rear=support(x-s*1.06,z-c*1.06,b.rear,.5,1.59,hit)
 if(!Number.isFinite(front+rear))return false
 const l=support(x+c*.47,z-s*.47,b.left,.14,1.9,hit)
 const r=support(x-c*.47,z+s*.47,b.right,.14,1.9,hit)
 if(!Number.isFinite(l+r))return false
 const rise=(front-rear)/2.12,cross=(l-r)/.94
 const gx=s*rise+c*cross,gz=c*rise-s*cross
 const dx=x-b.x,dz=z-b.z,along=gx*dx+gz*dz
 const up=y>b.y&&along>0
 const grade=hypot(rise,cross)
 if(grade>(up?climbGrade:descentGrade)||max(abs(front-y),abs(rear-y))>3){
   if(hit&&up){
     hit.bank=true
     hit.x=-gx
     hit.z=-gz
   }else if(hit&&along<0)hit.drop=true
   return false
 }
 if(!scanning&&grade>climbGrade&&along<-.6*hypot(dx,dz)&&gradient(b)<=climbGrade){
   Object.assign(scout,{x,y,z,yaw,front,rear,left:l,right:r})
   if(!runout(scout,dx,dz)){
     if(hit)hit.drop=true
     return false
   }
 }
 Object.assign(b,{x,y,z,yaw,front,rear,left:l,right:r})
 return true
}

// At rest fit the plane through the three deployed feet. Leave space
// for Rose's boots on either side, or off the tail in a tight lane.
export function landing(b,bay){
 if(b.fall)return
 if(hypot(b.x-bay.x,b.z-bay.z)<2.36)return
 const s=sin(b.yaw),c=cos(b.yaw)
 const floor=(u,v,h,r,walk=false)=>support(b.x+c*u+s*v,b.z-s*u+c*v,h,r,walk?1.96:1,null,walk?'walk':'park')
 const l=floor(.49,.59,(b.front+b.left)/2,.09)
 const r=floor(-.49,.59,(b.front+b.right)/2,.09)
 const tail=floor(0,-.68,(b.y+b.rear)/2,.1)
 const slope=((l+r)/2-tail)/1.27,cross=(l-r)/.98
 const height=tail+slope*.68
 if(!Number.isFinite(height)||hypot(slope,cross)>.62||abs(height-b.y)>.18||
    max(b.front-height-slope*1.06,b.rear-height+slope*1.06)>.21)return
 for(const [u,v] of [[1.23,0],[-1.23,0],[1.22,-.62],[-1.22,-.62],[1.22,.62],[-1.22,.62],[0,-2.12],[0,2.12]]){
   const y=floor(u,v,b.y+clamp(v*slope+u*cross,-.48,.48),.41,true)
   if(!Number.isFinite(y)||abs(y-b.y)>.68)continue
   const mid=floor(u*.52,v*.52,b.y,.27,true)
   if(!Number.isFinite(mid))continue
   return {height,pitch:-atan(slope),roll:atan(cross*cos(atan(slope))),exit:[b.x+c*u+s*v,y,b.z-s*u+c*v]}
 }
}
function strain(b,dir){
 const incline=(b.front-b.rear)/2.12*dir
 return smoothstep(incline,.34,climbGrade)
}

// A short preview of the steering arc sets a braking curve v² = u² + 2ad.
// Walk the same five supports in sequence, so ramps and stairs look just
// like they will under the bike. The preview never moves the actual rider.
const probe={},hit={}
function glance(hit,yaw){
 const length=hypot(hit.x,hit.z)
 if(!length)return 0
 const tangent=(sin(yaw)*hit.z-cos(yaw)*hit.x)/length
 // Small variations in rock normals shouldn't pick a side for the rider.
 return abs(tangent)>(hit.bank?.5:.32)?tangent:0
}
function speedLimit(b,dt){
 const speed=abs(b.speed),dir=sign(b.speed)||1
 const decel=15,step=.16
 const range=(speed+dt*6)**2/(2*decel)+speed*dt+step
 const turn=-b.steer*(1.9-.88*smoothstep(speed,1,cruise))/max(2,speed)
 let limit=(cruise+2.2)**2
 Object.assign(probe,{x:b.x,y:b.y,z:b.z,yaw:b.yaw,front:b.front,rear:b.rear,left:b.left,right:b.right})
 for(let d=0;d<=range;d+=step){
   const climb=strain(probe,dir)
   const descent=smoothstep((probe.rear-probe.front)*dir/2.12,.58,2.1)
   const bank=smoothstep(abs(probe.left-probe.right)/.94,.7,descentGrade)
   const steep=smoothstep(gradient(probe),2.05,descentGrade)
   const drag=max(11*climb,6.6*descent,11*bank,11*steep)
   const pace=drag?cruise-drag:cruise+2.2
   limit=min(limit,pace*pace+2*decel*d)
   if(2*decel*d>=limit)break
   const yaw=probe.yaw+turn*step
   if(!track(probe,probe.x+sin(yaw)*step*dir,probe.z+cos(yaw)*step*dir,yaw,hit)){
     if(hit.drop)break
     // Preserve speed for a glancing pass. A square hit compresses the
     // hover cushion over the last few metres, then gives a little kick.
     const tangent=glance(hit,yaw)
     if(tangent&&skim(probe,yaw,tangent,step*dir,0)){
       const touch=.48+(hit.bank?3:10)*smoothstep(abs(tangent),hit.bank?.5:.32,1)
       limit=min(limit,touch*touch+2*decel*d)
       continue
     }
     // Refine the last few centimetres so we ease continuously into contact.
     let room=d
     if(d<.5){
       for(let delta=step/2;delta>.005;delta/=2){
         if(track(probe,probe.x+sin(yaw)*delta*dir,probe.z+cos(yaw)*delta*dir,yaw))room+=delta
       }
     }
     limit=min(limit,.48**2+2*decel*max(0,room-speed*dt*.6))
     break
   }
 }
 return sqrt(limit)
}

// Leave a little air alongside the hull. If the trailing fan catches
// a corner as the nose passes it, try a wider line around the corner.
function skim(b,yaw,tangent,travel,assist){
 const side=sign(travel*tangent)
 const along=yaw-side*min(assist,Math.acos(min(1,abs(tangent))))
 for(const out of [.045,.32,.8]){
   const d=abs(travel)/(hypot(hit.x,hit.z)*hypot(1,out))
   const x=b.x+(hit.z*side+hit.x*out)*d,z=b.z+(-hit.x*side+hit.z*out)*d
   if(track(b,x,z,along)||track(b,x,z,b.yaw))return true
 }
 return false
}
function deflect(b,yaw,h){
 const tangent=glance(hit,yaw),dir=sign(b.speed)
 if(tangent&&skim(b,yaw,tangent,b.speed*h,h*(1-abs(b.steer)))){
   b.speed=approach(b.speed,dir*min(abs(b.speed),cruise*abs(tangent)),17*h)
   return
 }
 track(b,b.x,b.z,yaw)
 b.launch=false
 b.contact={dir,yaw:b.yaw,bank:hit.bank,time:0,strength:clamp(abs(b.speed)*1.7,.18,1)}
 b.speed=0
}

// Ease out of a square impact, farther down a rejected climb than off a
// wall. Holding the throttle won't cause repeated bounces. Turning away,
// reversing, or releasing and reapplying the throttle lets the rider retry.
function recoil(b,input,brake,yaw,h){
 const contact=b.contact
 if(!contact)return false
 const {dir,bank,strength}=contact
 const duration=bank?1.04:.46
 if(!input)contact.released=true
 if(brake||input===-dir||abs(b.yaw-contact.yaw)>.24||contact.released&&(input||contact.time>=duration)){
   b.contact=null
   return false
 }
 contact.time+=h
 b.speed=contact.time>=duration?0:-dir*strength*(bank?2.35:1.12)*sin(Math.PI*contact.time/duration)
 const d=h*b.speed
 if(!track(b,b.x+sin(yaw)*d,b.z+cos(yaw)*d,yaw)){
   track(b,b.x,b.z,yaw)
   contact.time=duration
   b.speed=0
 }
 return true
}

// Retain a little dry approach behind the last good footprint, so a
// splash puts both fans back on land with space to turn around.
function remember(b){
 if(b.launch||b.fall||b.contact||(b.safe&&gradient(b)>.68)||b.y<waterAt(b.x,b.z)+.25)return
 if(b.safe&&hypot(b.x-b.safe.x,b.z-b.safe.z)<2.5)return
 b.previousSafe=b.safe
 const {x,y,z,yaw,front,rear,left,right}=b
 b.safe={x,y,z,yaw,front,rear,left,right}
}
function recoverBike(b){
 const safe=b.previousSafe||b.safe
 Object.assign(b,safe,{speed:0,height:safe.y,roll:0,pitch:0,fall:null,steer:0,contact:null,
   launch:false,stop:false,flare:0,returned:true,hold:b.fall.dir,safe,previousSafe:null})
}

// Run the same footprint through open air. The fan over the void no
// longer pulls the frame onto the cliff face. Retain support at the
// trailing fan until it clears the lip, then let gravity take over.
const below={}
function clearance(b,x,z,yaw){
 const c=cos(yaw),s=sin(yaw)
 const y=support(x,z,b.y,.56,2.38,null,'air')
 const front=support(x+s*1.06,z+c*1.06,max(b.y,b.front),.51,1.72,null,'air')
 const rear=support(x-s*1.06,z-c*1.06,max(b.y,b.rear),.5,1.59,null,'air')
 const left=support(x+c*.47,z-s*.47,max(b.y,b.left),.14,1.9,null,'air')
 const right=support(x-c*.47,z+s*.47,max(b.y,b.right),.14,1.9,null,'air')
 if(!Number.isFinite(y+front+rear+left+right))return false
 Object.assign(below,{x,y,z,yaw,front,rear,left,right})
 return true
}
function descend(b,yaw,h){
 const f=b.fall,d=b.speed*h
 const clear=clearance(b,b.x+sin(yaw)*d,b.z+cos(yaw)*d,yaw)
 if(b.y<4&&inSinkhole(b.x,b.z)&&(!clear||max(below.y,below.front,below.rear,below.left,below.right)>b.y+f.vy*h)){
   // Below the broken lip, a fan hitting the near-vertical wall must
   // slide down into the shaft instead of lifting the bike back out.
   b.speed=0
   const dx=sinkhole.x-b.x,dz=sinkhole.z-b.z,slide=5*h/max(1,hypot(dx,dz))
   if(!clearance(b,b.x+dx*slide,b.z+dz*slide,b.yaw))return recoverBike(b)
 }else if(!clear){
   // Contact with an upright solid cancels horizontal travel only.
   b.speed=0
   if(!clearance(b,b.x,b.z,b.yaw))return recoverBike(b)
 }
 const {x,z,y,front,rear,left,right}=below
 const water=waterAt(x,z)
 // At low speed the narrow break can put one fan on each ramp
 // with the saddle over air. Keep enough lift to clear the far lip
 // while either fan still has purchase. A sideways miss falls normally.
 const fan=f.ramp?min(b.y+2*h,max(front,rear)-.18):min(b.y,max(front,rear)-.66)
 const floor=max(y,fan,min(b.y,max(left,right)-.28))
 f.vy=max(-32,f.vy-21*h)
 const next=b.y+f.vy*h
 if(next<=floor&&f.vy<=0){
   if(y>=water-.15&&gradient(below)<=descentGrade&&max(abs(front-y),abs(rear-y))<=3&&floor-y<.28){
     if(f.vy< -5)b.impact=min(1,-f.vy/18)
     Object.assign(b,below,{fall:null})
     return
   }
   f.vy=0
 }
 b.x=x;b.z=z;b.yaw=below.yaw;b.y=max(next,floor)
 if(b.y< -13&&inSinkhole(x,z))return recoverBike(b)
 if(b.y<=water&&y<water-.15){
   b.y=b.height=b.front=b.rear=b.left=b.right=water-.38
   b.speed=b.flare=0
   b.stop=false
   b.splash=.46
   return
 }
 // Keep a modest nose-down attitude in free fall, with the tail up
 // while the rear fan is still skimming the ledge.
 const tilt=f.dir*min(.36,-f.vy*.018)
 b.front=max(front,b.y-tilt)
 b.rear=max(rear,b.y+tilt)
 b.left=max(left,b.y)
 b.right=max(right,b.y)
}

// A fan crossing a ramp lip loses support before the centre of the
// bike reaches it. Carry the vertical component of travel into flight.
// Cliffs, flat edges and a sideways departure add no upward velocity.
function launchSpeed(b){
 for(const deck of nearby(b)){
   if(!deck.takeoff||abs(b.z-deck.z)>deck.d/2||abs(b.x-deck.x)>deck.w/2)continue
   if(abs(b.y-deck.incline(b.x,b.z))<.04)return max(0,b.speed*cos(b.yaw)*deck.takeoff)
 }
 return 0
}

export function hitBoost(b){
 if(b.cool>0||b.stop||b.speed<0||b.launch||b.contact||b.fall||b.hold)return false
 b.cool=recharge
 return true
}
export function drive(b,keys,dt){
 const throttle=keys.KeyW&&!keys.KeyS,reverse=keys.KeyS&&!keys.KeyW
 const steer=Number(!!keys.KeyD)-Number(!!keys.KeyA)
 const brake=b.stop||keys.Space||keys.KeyW&&keys.KeyS
 b.returned=false
 if(b.splash){
   b.cool=max(0,b.cool-dt)
   b.splash=max(0,b.splash-dt)
   if(!b.splash)recoverBike(b)
   return
 }
 if(b.hold){
   if((b.hold>0?throttle:reverse)&&!steer&&!brake){b.cool=max(0,b.cool-dt);return}
   b.hold=false
 }
 remember(b)
 const limit=b.fall?Infinity:speedLimit(b,dt)
 // Split long frames so a boosted fan moves under 16 cm per check.
 const steps=Math.ceil(dt*120),h=dt/steps
 for(let i=0;i<steps;i++){
   b.cool=max(0,b.cool-h)
   const t=recharge-b.cool
   // Two short pulses with a misfire between them, then normal governor.
   b.flare=brake||reverse||b.contact||b.fall||t>.57?0:t<.16?sin(Math.PI*t/.16):t<.245?0:.84*sin(Math.PI*(t-.245)/.325)
   b.steer=damp(b.steer,b.launch||b.stop?0:steer,steer?7.2:10,h)
   const yaw=b.yaw-b.steer*(1.9-.88*smoothstep(abs(b.speed),1,cruise))*h
   if(b.fall){
     // If still balanced over the edge, the rider can back out. Once
     // clear, steering and braking have much less leverage.
     const free=b.fall.vy!==0
     const pull=brake?0:throttle?cruise:reverse?-3.55:0
     const rate=brake?5:pull?2.8:.45
     b.speed=approach(b.speed,pull,rate*h)
     if(!free&&b.speed)b.fall.dir=sign(b.speed)
     descend(b,free?b.yaw+(yaw-b.yaw)*.32:yaw,h)
     if(b.splash||b.returned)return
     continue
   }
   if(recoil(b,throttle?1:reverse?-1:0,brake,yaw,h))continue
   const old=b.speed
   if(b.launch){
     // Rise clear of the service pins before gliding out of the cradle.
     b.speed=approach(b.speed,b.lift>.72?2.65:0,4.8*h)
   }else if(brake)b.speed=approach(b.speed,0,13.5*h)
   else if(reverse)b.speed=approach(b.speed,-3.55,(b.speed>.01?11:3.3)*h)
   else if(throttle||b.flare>0){
     const rate=b.speed<0?9:b.speed>cruise?2:(3.5-2.24*smoothstep(b.speed,5,cruise))*(1-.65*strain(b,1))
     b.speed=min(cruise+2.2,approach(b.speed,cruise,rate*h)+b.flare*9.35*h)
   }else b.speed=approach(b.speed,0,(2.7+.205*abs(b.speed))*h)
   if(abs(b.speed)>limit)b.speed=sign(b.speed)*max(limit,abs(old)-23*h)
   const d=h*b.speed
   if(!track(b,b.x+sin(yaw)*d,b.z+cos(yaw)*d,yaw,hit)&&d){
     if(hit.drop&&b.safe){
       const vy=launchSpeed(b)
       b.fall={vy,dir:sign(d),ramp:vy>0}
       descend(b,yaw,h)
       if(b.splash||b.returned)return
       continue
     }
     if(yaw!==b.yaw&&track(b,b.x+sin(b.yaw)*d,b.z+cos(b.yaw)*d,b.yaw))continue
     deflect(b,yaw,h)
   }
   if(b.launch&&hypot(b.x-b.startX,b.z-b.startZ)>2.48)b.launch=false
 }
}
