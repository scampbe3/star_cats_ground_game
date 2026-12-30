import {berths,dockX,dockY,dockZ,shipScale,pitDepth,roofHeight,hullSections} from './plan.js'
import {parkDock,nearby} from '../layout.js'
import {weldSpan} from './welding.js'

const {min,max,abs,ceil,sin,cos}=Math
const belowDeck=()=>-Infinity
const within=(p,b)=>abs(p.x-b.x)<b.w*.5+.06&&abs(p.z-b.z)<b.d*.5+.06
const following={frame:'armor',armor:'systems',systems:'ready'}
const profile=({stage,build})=>build>=(stage==='systems'?.94:.48)?following[stage]||stage:stage

// The passenger stays in ship coordinates during a handoff, including
// across the cycle boundary when each hull takes its next station's ID.
function ride(p,g,previous,state){
 if(!g.grounded||g.climb)return
 const floor=nearby(p).find(b=>b.dockMachine&&b.ship>=0&&within(p,b)&&abs(b.h-p.y)<.035)
 if(!floor)return
 const id=floor.ship,now=state.t<previous.t?[1,2,3,-1,0][id]:id
 const a=previous.hulls[id],b=state.hulls[now]
 if(!b)return
 const x=p.x-dockX-a.x,z=p.z-dockZ-a.z,c=cos(b.yaw-a.yaw),s=sin(b.yaw-a.yaw)
 p.x=dockX+b.x+x*c+z*s
 p.z=dockZ+b.z+z*c-x*s
 p.y+=b.seat-a.seat
 g.floor=p.y
 return now
}

export function motion(kit,obstacles,walls){
 const shapes=Object.fromEntries(berths.map(({stage})=>[stage,hullSections(stage)]))
 // Reuse the scratch boxes between frames, including after a restart.
 const pool=[],bounds=[]
 function put(x,z,w,d,base,h,pass=false,ship=-1,noClimb=true){
   const b=pool[bounds.length]??={}
   b.x=dockX+x;b.z=dockZ+z;b.w=w;b.d=d
   b.base=dockY+base;b.h=dockY+h
   b.cameraPass=pass;b.incline=pass?belowDeck:null
   b.ship=ship;b.noClimb=noClimb
   bounds.push(b)
 }
 function hull(pose,id){
   const {x,z,yaw,seat}=pose
   if(seat<=-16||seat>=32.9)return
   if(pose.stage==='armor'){
     const {rear,front,working}=weldSpan(pose.build)
     if(working){
       // The bed stays level during the weld. Replace the old deck
       // one slice at a time so boots and shots meet the visible skin.
       function span(parts,lo,hi){
         for(const b of parts){
           const l=max(lo,b.x-b.w/2),r=min(hi,b.x+b.w/2)
           if(l<r)put(x+(l+r)/2,z+b.z,r-l,b.d,seat+b.base,seat+b.h,false,id,b.noClimb)
         }
       }
       span(shapes.armor,-Infinity,rear)
       span(shapes.systems,rear,front)
       span(shapes.armor,front,Infinity)
       return
     }
   }
   const c=cos(yaw),s=sin(yaw),u=abs(c),v=abs(s)
   for(const b of shapes[profile(pose)]){
     put(x+c*b.x+s*b.z,z+c*b.z-s*b.x,u*b.w+v*b.d,u*b.d+v*b.w,
       seat+b.base,seat+b.h,false,id,b.noClimb)
   }
 }
 function lifts({seat,yaw,grip},i){
   const {x,z}=berths[i]
   for(const offset of [-8.9,7.15]){
     const u=offset*shipScale,a=x+u*cos(yaw),b=z-u*sin(yaw)
     put(a,b,1.48,1.48,-pitDepth,seat-1,true)
     put(a,b,1.96,1.96,seat-1,seat,true)
   }
   if(grip!==undefined)for(const [u,h] of [[-8.9,2.77],[11.5,3.62]]){
     put(x+u*shipScale,z,1.96,1.96,grip+h,roofHeight+pitDepth)
   }
 }
 function arm({points,r,upper}){
   const {x,y,z}=points[0]
   put(x,z,1.65,1.65,upper?y-.21:-pitDepth,upper?roofHeight+pitDepth:y+.21,!upper)
   for(let i=0;i<3;i++){
     const a=points[i],b=points[i+1],d=r*(i===0?.8:i===1?.72:.5)
     const n=min(9,ceil(a.distanceTo(b)/.59))
     const dx=(b.x-a.x)/n,dy=(b.y-a.y)/n,dz=(b.z-a.z)/n
     for(let j=.5;j<n;j++){
       const h=a.y+j*dy,half=d+.5*abs(dy)
       put(a.x+j*dx,a.z+j*dz,abs(dx)+2*d,abs(dz)+2*d,h-half,h+half,h-half<=0)
     }
     if(i<2){
       const rad=(i?.79:1.15)*r
       put(b.x,b.z,2*rad,2*rad,b.y-rad,b.y+rad,b.y-rad<=0)
     }
   }
 }
 function press({x,y,z},i){
   const sign=i?1:-1
   put(sign*34.15,z,7.5,4.56,y-1.83,y+1.83)
   put(sign*38.5,z,7,4.6,7.9,11.5)
   put(sign*36.9,z,1.8,3.24,y,8)
   const reach=30.4-sign*x
   put(x+sign*reach*.5,z,reach,1.52,y-.76,y+.76)
 }
 function update(state,previous,p,g){
   const passenger=p?ride(p,g,previous,state):undefined
   bounds.length=0
   state.hulls.forEach(hull)
   state.bays.forEach(lifts)
   state.presses.forEach(press)
   kit.armPaths.forEach(arm)
   parkDock(bounds,obstacles,walls)
   if(passenger!==undefined){
     // Seat the boots on newly fitted plating, including the closing
     // cockpit. Keep stepping off a wing into an open well possible.
     for(const b of nearby(p)){
       if(b.ship===passenger&&within(p,b)&&b.base<=p.y+.3&&b.h>p.y)p.y=b.h
     }
     g.floor=p.y
   }
 }
 return {update,clear(){parkDock([],obstacles,walls)}}
}
