import {MathUtils} from 'three'

const {abs,cos,min,PI,sign,sin}=Math
const {clamp,damp,smoothstep}=MathUtils
const approach=(a,b,step)=>a+clamp(b-a,-step,step)
const countdown=(t,h)=>t<=h+1e-9?0:t-h
const flat=()=>0
export const cruise=16.5,recharge=12
export const idleLine=.46,planingLine=.408
const burst=.9

// Port, forward, radius, clearance above water, all in metres. Check the
// two bows independently so a bank can catch just the outside float.
const footprint=[
 [0,0,.56,2.3],[0,.62,.56,2.3],[0,-.52,.5,1.4],[0,-1.04,.48,1.4]
]
for(const side of [-1,1])for(const z of [.74,1.14,1.54,1.94,2.34])
 footprint.push([side*.79,z,.32,1.2])

// water(x,z,radius,headroom) returns surface Y or NaN for dry land,
// insufficient draft or a solid. Never bridge two levels of a spillway.
function track(b,x,z,yaw,water){
 const s=sin(yaw),c=cos(yaw)
 let y
 for(const [u,v,r,head] of footprint){
   const level=water(x+c*u+s*v,z-s*u+c*v,r,head)
   if(!Number.isFinite(level))return false
   if(y===undefined)y=level
   if(abs(level-y)>.3)return false
 }
 if(b.y!==undefined&&abs(y-b.y)>.15)return false
 b.x=x;b.y=y;b.z=z;b.yaw=yaw
 return true
}

export function makeFoilState({x=0,z=0,yaw=0}={},water=flat){
 const b={time:0,speed:0,slip:0,steer:0,turn:0,pitch:0,roll:0,lift:0,
   flare:0,cool:0,burst:0,contact:false,stop:false}
 if(!Number.isFinite(x+z+yaw)||!track(b,x,z,yaw,water))
   throw new RangeError('Kestrel needs clear water under the whole hull')
 b.height=b.y-idleLine
 return b
}

export function hitBoost(b){
 if(b.cool||b.contact||b.speed<0||b.stop)return false
 b.cool=recharge;b.burst=burst
 return true
}

function advance(b,h,water,brake){
 // A rudder needs flow. Backing up swings the stern in the opposite
 // direction. At speed the long bows take a wider arc than the field bike.
 const speed=abs(b.speed)
 if(!speed&&abs(b.slip)<.005)b.slip=b.turn=0
 const bite=smoothstep(speed,0,2.2)*(1.56-.74*smoothstep(speed,3,cruise))
 b.turn=damp(b.turn,-sign(b.speed)*b.steer*bite,6,h)
 const delta=b.turn*h,yaw=b.yaw+delta
 const s=sin(yaw),c=cos(yaw)
 // At planing speed the hulls have less wetted area to resist sideslip.
 const along=b.speed*cos(delta)+b.slip*sin(delta)
 const slip=damp(b.slip*cos(delta)-b.speed*sin(delta),0,brake?9:6.5-2.6*b.lift,h)
 const x=b.x+s*along*h,z=b.z+c*along*h
 if(track(b,x+c*slip*h,z-s*slip*h,yaw,water)){
   b.speed=along;b.slip=slip
   return true
 }
 // Shed sideways drift on a glancing pass. If only the swept bow is
 // blocked, hold the old heading so the rider can still back away.
 b.slip=0
 if(slip&&track(b,x,z,yaw,water)){
   b.speed=along
   return true
 }
 b.turn=0
 if(delta&&track(b,b.x+sin(b.yaw)*b.speed*h,b.z+cos(b.yaw)*b.speed*h,b.yaw,water))return true
 b.speed=b.burst=b.flare=0
 return false
}

// Same key state as the field bike. Shift is a press via hitBoost.
export function drive(b,keys,dt,water=flat){
 if(!(dt>0&&Number.isFinite(dt)))return
 const throttle=Number(!!keys.KeyW)-Number(!!keys.KeyS)
 const steer=Number(!!keys.KeyD)-Number(!!keys.KeyA)
 const brake=b.stop||keys.Space||keys.KeyW&&keys.KeyS
 // Even in a burst the bows move less than one probe radius per step.
 const steps=Math.ceil(dt*120),h=dt/steps
 for(let i=0;i<steps;i++){
   b.time+=h
   b.cool=countdown(b.cool,h)
   b.burst=brake||throttle<0?0:countdown(b.burst,h)
   b.flare=sin(PI*b.burst/burst)
   b.steer=damp(b.steer,b.stop?0:steer,steer?8:10,h)
   const old=b.speed
   if(brake)b.speed=approach(old,0,(9.5-1.2*b.lift)*h)
   else if(throttle<0)b.speed=approach(old,-3.25,(old>0?6.8:2.65)*h)
   else if(throttle>0||b.flare){
     // Accelerate through the displacement hump, then unload the hull.
     const pull=3.15+1.7*b.lift-2.45*smoothstep(old,10,cruise)
     b.speed=min(cruise+3.3,approach(old,cruise,(old<0?6.8:pull)*h)+11*b.flare*h)
   }else{
     const drag=1.4+.0076*old*old+.9*(1-b.lift)*smoothstep(abs(old),0,4)
     b.speed=approach(old,0,drag*h)
   }
   b.contact=!advance(b,h,water,brake)

   // A small bow rise onto plane. Keep the outer hull wet when banking
   // and the inboard lights above water through a turn.
   const lift=smoothstep(b.speed,4.6,9.15)
   b.lift=damp(b.lift,lift,lift>b.lift?6.5:4.2,h)
   const bank=b.steer*smoothstep(b.speed,0,cruise)
   const trim=clamp((old-b.speed)/h*.0013,-.008,.006)
   const bob=sin(2.4*b.time)*(.009-.005*b.lift)
   b.pitch=damp(b.pitch,trim-.036*b.lift*(1-b.lift)+.28*bob,7,h)
   b.roll=damp(b.roll,.044*bank+.006*(1-b.lift)*sin(1.8*b.time),5,h)
   b.height=b.y-idleLine+(idleLine-planingLine)*b.lift+bob-.006*bank*bank
 }
}
