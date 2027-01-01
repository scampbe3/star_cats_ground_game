// Both coastal termini use the same stain and exposed wood as Clock Hall.
export const benchPlanks=[0xa55d30,0xc87b39,0xde9652]
export const splinter=0xe5af68

// Two shorter seat frames fit the recess beneath the stair landing.
// Length varies independently of the width of the cast end brackets.
const seats=[
 [4.38,-11.25,-1,1],[4.38,-38.52,-1,2],[10.36,-51,-1,3],[10.36,-63.1,-1,4],
 [-14.02,-32,1,0],[-14.02,-42.45,1,5],
 [-20.2,-56.42,1,6,1.47],[-20.2,-60.08,1,7,1.47]
]
const fractures=[null,[.02,.76],[-1.6,.72],[-.84,.4],[-.11,.96],[-.94,-.26],[-.89,.54],[-.06,1.16]]
export function benches(solid,k){
 const raw=0xd6c8ae,seat=benchPlanks,iron=0x353934
 for(const [x,z,side,id,span=1.85] of seats){
   const u=d=>x+side*d
   const box=(a,b,l,h,n,s,c,m='shell')=>{
     const L=Math.min(u(a),u(b)),R=Math.max(u(a),u(b))
     if(solid)solid(L,R,l,h,z+n,z+s,{cameraPass:true})
     else k.slab(L,R,l,h,z+n,z+s,c,m)
   }
   // The two ends curve back up to form stone arms.
   for(const d of [-span,span]){
     box(.17,1.05,1.4,2.03,d-.14,d+.14,raw)
     box(.09,.43,2.03,2.56,d-.14,d+.14,raw)
     if(k){
       k.profile([[u(.43),2.03],[u(.43),2.56],[u(.98),2.43],[u(1.06),2.28],[u(.76),2.22],[u(.66),2.03]],z+d-.14,z+d+.14,raw)
       box(.34,.98,1.89,1.97,d-.17,d+.17,iron,'iron')
       box(.66,1.08,2.29,2.35,d-.15,d+.15,0x9d3a24)
       k.beam([u(1.04),1.75,z+d],[u(1.087),1.75,z+d],.085,iron,'iron',8,true)
     }
   }
   const gaps=fractures[id],end=span-.03,backless=id===2||id===6
   if(solid){
     for(const [a,b] of gaps?[[-end,gaps[0]],[gaps[1],end]]:[[-end,end]]){
       if(b-a<.2)continue
       box(.18,1.01,1.76,2.07,a,b)
       if(!backless)box(.15,.37,2.06,2.58,a,b)
     }
     continue
   }
   const {beam,face}=k
   const broken=id>0
   for(let i=0;i<5;i++){
     const back=i>2,a=back?.245:.31+i*.247,h=back?2.18+.254*(i-3):2.012
     const board=(lo,hi)=>{
       const A=[u(a),h,z+lo],B=[u(a),h,z+hi]
       if(back)box(a-.048,a+.048,h-.112,h+.112,lo,hi,seat[i%3],'wall')
       else box(a-.119,a+.119,h-.051,h+.051,lo,hi,seat[i%3],'wall')
       if(!broken)return
       const v=lo===-end?1:-1,q=v>0?B:A
       for(let j=0;j<3;j++){
         const point=(s,t,y)=>[q[0]+(back?y:s),q[1]+(back?s:y),q[2]+t*v]
         const edge=(j-1)*.074,w=.07+(5*i+7*j+id)%9*.036
         const chip=[point(edge-.036,0,.038),point(edge+.036,0,.038),point(edge,w,.006)]
         face(chip,splinter,'wall');face(chip.reverse(),splinter,'wall')
       }
     }
     if(!broken)board(-end,end)
     else if(!backless||!back){
       board(-end,gaps[0]+.17*Math.sin(i*7.48+id))
       board(gaps[1]-.18*Math.cos(i*2.46+id),end)
     }
   }
   if(!broken)continue
   // Some boards hang from the last bolt, others lie flat underneath
   // their frame. Keep the debris in its own bay and off the aisle.
   const [lo,hi]=gaps
   if(id===1||id===3||id===5){
     beam([u(.8),2.01,z+lo-.19],[u(1.72),1.49,z+hi+.12],.113,seat[0],'wall',4,true)
   }else if(id===7){
     beam([u(.25),2.38,z+lo-.22],[u(.85),1.49,z+hi-.18],.094,seat[1],'wall',4,true)
   }
   for(let i=0;i<(id===6?5:3);i++){
     const a=id*2.59+i*1.78,d=1.17+.46*Math.sin(a),m=(lo+hi)/2+.26*Math.cos(a)
     const r=.37+.19*Math.cos(a*3),t=.33*Math.sin(a*4)
     const start=[u(d-t),1.483,z+m-r],end=[u(d+t),1.487,z+m+r]
     beam(start,end,.083,seat[(i+id)%3],'wall',4,true)
   }
 }
}
