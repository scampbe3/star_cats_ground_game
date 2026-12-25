import {westEdge} from './chamber-plan.js'

// Negative Z faces Cloudbank. The fixed frame, collision, door leaves
// and their moving broad-phase bounds all use the same two openings.
export const centre=-1.5
export const gates=[
 {id:'court',z:-79.52,w:2.25,h:5.1,n:-80.15,s:-78.9},
 {id:'aisle',z:-68.8,w:1.5,h:4,n:-69.65,s:-68}
]
export const steps=Array.from({length:6},(_,i)=>({a:-86.8+.6*i,b:-86.8+.6*(i+1),y:.4+.2*i}))
export function entrancePlan(solid,kit){
 function mass(l,r,b,t,n,s,c,mat='shell',flags){
   solid?.(l,r,b,t,n,s,flags)
   kit?.slab(l,r,b,t,n,s,c,mat)
 }
 const stone=0x938269,dark=0x514b46
 const floor={step:true}
 for(const [i,g] of gates.entries()){
   const l=i?westEdge:-8.3,r=i?11:5.3
   const t=i?13.7:8.21
   const a=centre-g.w,b=centre+g.w
   mass(l,a,-3,t,g.n,g.s,dark,'wall')
   mass(b,r,-3,t,g.n,g.s,dark,'wall')
   mass(a,b,1.4+g.h,t,g.n,g.s,dark,'wall')
   if(solid)for(const sign of [-1,1]){
     const x=centre+sign*g.w*.5
     solid(x-g.w*.5,x+g.w*.5,1.4,1.4+g.h,g.z-.19,g.z+.19,
        {motor:i,sign,closed:x,travel:g.w+.08})
   }
 }
 // One continuous floor, flush with the existing poured slab at z=-69.
 mass(-8.3,5.3,-3,1.4,-83.2,-69,0xc8b397,'floor',floor)
 mass(-8.3,5.3,7.62,8.28,-78.9,-69.65,stone,'wall')
 for(const {a,b,y} of steps)mass(-6,3,-2,y,a,b,0xdcc6a8,'floor',floor)
 for(const s of [-1,1]){
   function side(a,b,...args){return mass(centre+(s<0?-b:a),centre+(s<0?-a:b),...args)}
   side(5.2,6.8,-3,7.62,-78.9,-69.65,0x817364,'wall')
   side(4.87,5.2,1.4,2.21,-77.57,-70.94,stone)
   side(4.84,5.2,6.25,7.62,-77.57,-70.94,stone)
   side(6.8,11.86,-3,12.24,-74.58,-69.65,0x635a50,'wall')
   side(6.8,10.64,-3,10.76,-78.35,-74.58,0x383c40,'wall')
   side(6.8,9.1,-3,7.33,-80.15,-78.35,stone)
   side(4.5,6.8,-2,1.86,-83.2,-80.15,stone)
   for(let i=0;i<3;i++){
     side(4.5,5.24,-2,1.09+.4*i,-86.8+i*1.2,-85.6+i*1.2,0xe6d4ba)
   }
   if(!solid)continue
   const proxy=(a,b,...args)=>solid(centre+(s<0?-b:a),centre+(s<0?-a:b),...args)
   proxy(4.85,5.2,2.21,6.25,-77.4,-71.1)
   proxy(4.45,5.2,1.4,7.62,-78.89,-77.6)
   proxy(4.45,5.2,1.4,7.62,-70.88,-69.65)
   proxy(2.96,5.55,1.4,8.1,-81.43,-80.15)
   proxy(5.55,8.68,-2,9.8,-81.12,-80.15)
   proxy(8.64,10.48,-2,9.95,-79.76,-78.35)
   proxy(10.64,10.91,1.32,5.83,-78.35,-74.58)
   proxy(11.86,12.12,3.18,10.13,-74.58,-69.65)
 }
}
