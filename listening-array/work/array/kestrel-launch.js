import {MathUtils} from 'three'
import {makeKestrel,foilWater} from './foil.js'
import {cruise,idleLine,recharge} from './foil-drive.js'
import {saddlePeg,kestrelTransfer,beginRide,finishRide} from './saddle-transfer.js'
import {ridePose,cancelRideWeapon,releasePose,rideBladeHint} from './ride-pose.js'
import {nearby,parkKestrel} from './layout.js'
import {ground,waterAt} from './terrain.js'

const {min,max,abs,sin,cos,atan2,hypot,PI}=Math
const {damp,clamp}=MathUtils
// Broadside to the middle sea steps. The twin bows project farther
// than the stern, so offset the saddle to center the hull on the flight.
const berth={x:-232.52,z:-213.45,yaw:PI}

// Open sea west of the two quays, and the waterway beneath Rain Gate.
// The walking mesh closes the channel at sea level under the gate.
const channel=(x,z)=>x> -189&&z>=-256&&z<=-236
const depth=(x,z)=>channel(x,z)?-18.6:ground(x,z)
const clearance=(x,z)=>min(x+560,z+330,-164-z)
function harbor(reefs){
 const sample=foilWater(depth,waterAt,nearby)
 return (x,z,r,head)=>{
   if(clearance(x,z)<r||x> -44||x> -189&&!channel(x,z))return NaN
   // Distance to the same irregular footprint used to trace shoreline foam.
   for(const {x:u,z:v,rx,rz,ring} of reefs){
     if(abs(x-u)>rx+r||abs(z-v)>rz+r)continue
     let inside=false
     for(let i=0,j=ring.length-1;i<ring.length;j=i++){
       const a=ring[j],b=ring[i],dx=b[0]-a[0],dz=b[2]-a[2]
       const px=x-a[0],pz=z-a[2]
       const t=clamp((px*dx+pz*dz)/(dx*dx+dz*dz),0,1)
       if((px-t*dx)**2+(pz-t*dz)**2<r*r)return NaN
       if((a[2]>z)!==(b[2]>z)&&px<dx*pz/dz)inside=!inside
     }
     if(inside)return NaN
   }
   return sample(x,z,r,head)
 }
}

// Six short boxes follow the two separate floats, seat and engine. Only
// anchored craft go into the walking and ray grids.
function hull(b){
 const c=cos(b.yaw),s=sin(b.yaw)
 function part(u,v,w,d,h){
   return {x:b.x+c*u+s*v,z:b.z-s*u+c*v,base:b.y-.24,h:b.height+h,
     w:abs(c)*w+abs(s)*d,d:abs(s)*w+abs(c)*d}
 }
 return [part(0,-.84,.84,1.02,.97),part(0,.19,.82,1.13,1.31),
   ...[-.79,.79].flatMap(side=>[part(side,1.1,.51,1.13,.96),part(side,2.06,.45,.87,.82)])]
}

// Only quay paving, sea steps and landing gratings can support a transfer.
// Sample adjoining treads together, since some are narrower than a stance.
function dockHeight(pieces,x,z){
 for(const o of pieces){
   if(o.dockSurface&&abs(x-o.x)<=o.w/2&&abs(z-o.z)<=o.d/2)
     return o.incline?o.incline(x,z):o.h
 }
 return NaN
}

// Use the same step in both directions. Measure from the near peg so the
// bows and the motor can't be used as shortcuts to the saddle.
function dockFooting(b,x,z){
 const c=cos(b.yaw),s=sin(b.yaw),dx=x-b.x,dz=z-b.z
 const u=c*dx-s*dz,v=s*dx+c*dz
 if(abs(u)<1.2||abs(v-saddlePeg.forward)>1)return
 const stride=hypot(abs(u)-saddlePeg.side,v-saddlePeg.forward)
 if(stride>1.8)return
 const side=u<0?-saddlePeg.side:saddlePeg.side
 const px=b.x+c*side+s*saddlePeg.forward,pz=b.z-s*side+c*saddlePeg.forward
 const mid={x:(px+x)/2,z:(pz+z)/2},pieces=nearby(mid)
 const y=dockHeight(pieces,x,z),pegY=b.y-idleLine+saddlePeg.height
 if(!Number.isFinite(y)||y<b.y-.2||y>b.y+1.22||hypot(stride,y-pegY)>1.8)return
 // A higher lip leaves less reach across open water. Keep a boot's
 // width of continuous ground on every side of the standing point.
 const reach=min(1,(1.18-.5*max(0,y-pegY))/stride)
 if(!Number.isFinite(dockHeight(pieces,px+(x-px)*reach,pz+(z-pz)*reach)))return
 for(const d of [-.37,.37]){
   if(!(abs(dockHeight(pieces,x+d,z)-y)<.2&&abs(dockHeight(pieces,x,z+d)-y)<.2))return
 }
 // Sweep Rose's width from peg to shore. A rail may let the camera
 // through, but still blocks her body. Test the two box axes and the
 // normal to the step so a diagonal approach can't clip a corner.
 const hx=x-mid.x,hz=z-mid.z
 for(const o of pieces){
   if(o.skimmer||o.skyGuard||o.base>=max(y,pegY)+2)continue
   if(o.dockSurface){
     if((o.incline?o.incline(x,z):o.h)<=y+.2)continue
   }else if(o.h<=min(y,pegY)+.05)continue
   const ox=o.x-mid.x,oz=o.z-mid.z,w=o.w/2+.37,d=o.d/2+.37
   if(abs(ox)<=w+abs(hx)&&abs(oz)<=d+abs(hz)&&abs(ox*hz-oz*hx)<=w*abs(hz)+d*abs(hx))return
 }
 return [x,y,z]
}

// The step over water still starts at a tested mooring. Rose can take
// a couple of steps along the pier to get there, but never cut a corner
// across a berth or through a rail. Follow the actual stair/ramp profile.
function approach(p,foot){
 const [x,y,z]=foot,dx=x-p.x,dz=z-p.z
 const distance=hypot(dx,dz)
 if(distance>2.3)return false
 const count=max(1,Math.ceil(distance/.16))
 let prev=p.y
 for(let i=0;i<=count;i++){
   const u=i/count,point={x:p.x+dx*u,z:p.z+dz*u},pieces=nearby(point)
   const h=dockHeight(pieces,point.x,point.z)
   if(!(abs(h-prev)<.22))return false
   for(const o of pieces){
     if(o.dockSurface||o.skimmer||o.skyGuard||o.base>=h+2||o.h<=h+.06)continue
     if(abs(o.x-point.x)<o.w/2+.34&&abs(o.z-point.z)<o.d/2+.34)return false
   }
   prev=h
 }
 return abs(prev-y)<.06
}

export function launchKestrel(scene,player,audio,obstacles,walls,hint,reefs){
 const boat=makeKestrel({...berth,water:harbor(reefs),audio})
 const {state:b,body,root}=boat
 const dial=document.getElementById('drive'),speed=document.getElementById('speed')
 const reserve=document.getElementById('reserve'),status=document.getElementById('ignition')
 let transfer,exit,start=0,warning=0
 scene.add(root)
 const anchor=on=>parkKestrel(on?hull(b):[],obstacles,walls)
 function reset(){
   anchor(false)
   boat.release()
   boat.reset()
   transfer=exit=null
   root.visible=true
   anchor(true)
 }
 function idle(dt,p){
   b.cool=max(0,b.cool-dt)
   root.visible=abs(p.x-b.x)<380&&abs(p.z-b.z)<380
   if(!root.visible)return
   b.time+=dt
   body.position.y=b.height+.009*sin(b.time*2.4)
   body.rotation.z=.006*sin(b.time*1.8)
 }
 function boarding(g){
   if(g.riding||!g.grounded||g.ladder||g.roll||g.dash||g.climb||g.slash)return
   const p=player.root.position,dx=p.x-b.x,dz=p.z-b.z
   if(dx*dx+dz*dz>19||abs(p.y-b.y)>1.4)return
   const c=cos(b.yaw),s=sin(b.yaw),side=c*dx-s*dz
   if(abs(side)<.95||abs(side)>3.9||abs(s*dx+c*dz)>2.25)return
   return landing(p,side<0?-1:1)
 }
 function prompt(g){
   return boarding(g)?'E   Board Kestrel':''
 }
 function landing(from,side){
   const c=cos(b.yaw),s=sin(b.yaw)
   for(const distance of [1.56,1.77,1.98,2.19,2.4]){
     for(const v of [0,-.46,.46,-.9,.9])for(const sign of [1,-1]){
       if(side&&side!==sign)continue
       const u=sign*distance
       const foot=dockFooting(b,b.x+c*u+s*v,b.z-s*u+c*v)
       if(foot&&(!from||approach(from,foot)))return foot
     }
   }
 }
 function use(g){
   const step=boarding(g)
   if(!step)return
   anchor(false)
   transfer=kestrelTransfer(player,body,g,step,false)
   start=g.time
   warning=0
   beginRide(g,player,hint)
   g.kestrel=true
   g.floor=b.y
   g.bikePace=g.flare=g.orbit=0
 }
 function control(code,g){
   if(transfer||b.stop)return
   if(code==='KeyE'){
     b.stop=true
     cancelRideWeapon(g)
   }else boat.control(code)
 }
 function display(g){
   dial.hidden=!!g.hideHero
   const km=String(Math.round(abs(b.speed)*3.6))
   if(speed.textContent!==km)speed.textContent=km
   reserve.style.transform='scaleX('+(1-b.cool/recharge)+')'
   const text=b.flare?'Burst':b.cool?'Boost  '+Math.ceil(b.cool)+'s':b.speed<0?'Reverse':'Shift  Boost'
   if(status.textContent!==text)status.textContent=text
   const controls=g.rideBlade?.drawn?
     (g.time<g.rideBlade.hintUntil?rideBladeHint:''):
     g.time-start<9?'W / S   Throttle / reverse     ·     A / D   Steer     ·     Space   Brake     ·     F   Draw':''
   const msg=transfer?(exit?'Stepping ashore…':'Boarding Kestrel…'):
     b.stop?'Braking…':
     abs(b.speed)<.3&&landing()?(controls?controls+'     ·     ':'')+'E   Step ashore':
     warning>g.time?'Pull alongside a clear dock edge to step ashore':
     clearance(b.x,b.z)<24?'Harbor limit   ·   Turn back':
     b.contact?'Hull blocked   ·   Back away':
     controls
   hint.hidden=!msg||!!g.hideHero
   if(hint.textContent!==msg)hint.textContent=msg
 }
 function ride(g,keys,dt){
   if(transfer){
     const done=transfer.advance(dt)
     b.time+=dt
     ridePose(player,b.time,0,0,0,null,transfer.pose)
     b.cool=max(0,b.cool-dt)
     if(done){
       transfer=null
       if(exit){
         releasePose(player)
         finishRide(g,player,hint,dial,...exit)
         g.kestrel=false
         exit=null
         anchor(true)
         return
       }
       boat.update({},0,player,g)
     }
   }else{
     boat.update(keys,dt,player,g)
     if(b.stop&&!b.speed&&abs(b.slip)<.01&&!(g.rideBlade?.u>0)){
       b.stop=false
       exit=landing()
       if(exit){
         boat.release()
         b.roll=b.pitch=b.steer=b.turn=b.slip=0
         body.rotation.set(0,b.yaw,0,'YXZ')
         transfer=kestrelTransfer(player,body,g,exit,true)
         // Capturing the target stance must never expose a standing frame.
         transfer.advance(0)
         ridePose(player,b.time,0,0,0,null,transfer.pose)
       }else warning=g.time+2.4
     }
   }
   g.floor=b.y
   g.stamina=min(100,g.stamina+dt*11)
   g.bikePace=abs(b.speed)/cruise
   g.flare=b.flare
   g.orbit=0
   if(!exit&&g.time>=g.lookUntil&&(g.time-start<2.6||abs(b.speed)>.12)){
     const delta=b.yaw+PI-g.yaw-b.steer*.13
     const ease=transfer?MathUtils.smoothstep(g.saddle,0,.4):1
     g.orbit=atan2(sin(delta),cos(delta))
     g.yaw+=clamp(g.orbit*(1-Math.exp(-7*dt)),-2.85*dt,2.85*dt)*ease
     g.pitch=damp(g.pitch,-.19,4*ease,dt)
   }
   display(g)
 }
 return {root,body,state:b,reset,prompt,use,ride,idle,control}
}
