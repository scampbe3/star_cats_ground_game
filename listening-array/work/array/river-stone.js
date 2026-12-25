import * as T from 'three'
import {bluffHeight as ground} from './bluff-plan.js'
const {abs,sin,cos,PI,max,min,hypot}=Math

// Only the meadow walks use this surface. The paved court gives way to
// two narrow tracks in the soil, joined across the river by the ford.
export const tracks=[
 [[154,-439.6],[159,-440.08],[170,-440.96],[178,-442.17],[185,-443.95],[191.5,-445],[191.42,-454],[193.84,-464.4],[191.5,-475.15]],
 [[201,-425.95],[203.56,-429.77],[206.5,-434.15],[209.62,-439.64],[209.21,-445],[209.36,-448.65],[209.11,-451.86]],
 [[191.5,-445],[194,-445],[196,-445]],[[208,-445],[209.21,-445]]
].map(row=>new T.CatmullRomCurve3(row.map(([x,z])=>new T.Vector3(x,0,z))))
const samples=tracks.flatMap((curve,j)=>{
 const count=Math.ceil(curve.getLength()/.51)
 return curve.getSpacedPoints(count).map(({x,z},i)=>{
   const t=j>=2?.85:i/count
   return {x,z,t,width:1.95-.96*t+.19*sin(4*x+.3*z)+.14*sin(x+z)}
 })
})
// A single band of wear, sampled on the actual terrain vertices. The
// same margin keeps foliage out of the centre of the two tracks.
export function riverWear(x,z){
 if(x<151||x>214||z< -478||z> -423)return 0
 let u=0
 for(const q of samples){
   if(abs(x-q.x)>3||abs(z-q.z)>3)continue
   const d=hypot(x-q.x,z-q.z)
   const shade=1-.25*q.t+.091*sin(.86*x+z)*cos(1.65*z-x*.74)
   u=max(u,shade*min(1,(q.width+.59-d)*.78))
 }
 return u
}

export const rocks=[
 [184,-468,2.4,2.5,2.2],[186.8,-467,1.6,1.8,.77],
 [221,-465,3.8,2.8,2.2],[224,-461,4,2.6,3.4],[226,-458,2,2,1.8],
 [225,-440,3.6,3.7,1.9],[221,-438,3,3.2,1.4],[220,-435,1.9,2.2,.69],
 [185,-450,2.3,2.1,1.2],[181.7,-448,1.51,1.38,.6],
 [198,-432,1.3,1.3,.87],[181,-429,1.2,1.1,.7],[166,-373,1.42,1.9,1.38],
 [165.24,-374.54,.86,1.18,.62],[166.81,-371.54,.91,1.28,.55]
]

// The slabs beside the sea fall split along the beds of the cliff.
// Use the same uneven outline for the top course, footholds and plants.
export const riverLips=[
 [153.47,-371.61,1.95,3.71,.62],
 [152.12,-369.61,1.91,2.73,-.33],
 [164.78,-368.82,1.92,2.32,1.18]
].map(([x,z,w,d,h],j)=>{
 const outline=[[-.51,.94],[.06,1],[.34,.84],[.72,.82],[.96,.51],
   [.88,.07],[1,-.58],[.56,-.87],[.2,-1],[-.55,-.93],[-.92,-.62],
   [-.81,-.26],[-1,.06],[-.96,.55]]
 const rim=outline.map(([u,v],i)=>{
   const r=.89+.081*sin(2.3*i+x)
   return [x+w*r*u,h+.11*u-.14*v+.12*sin(4.18*i+x),z+d*r*v]
 })
 return {rim,centre:[x,h,z],j}
})
function lipStone(tri,{rim,centre:[x,h,z],j}){
 let prev
 const beds=[[-17,1.3],[-13.7,1.42],[-10.3,1.19],[-9.89,1.39],[-7,1.27],
   [-4.41,1.12],[-4.1,1.29],[h-1.34,1.12],[h-.98,1.04],[h-.79,1.16],[h-.43,1.14],[h,1]]
 for(const [k,[y,r]] of beds.entries()){
   const row=k===beds.length-1?rim:rim.map(([u,v,w],i)=>{
     const scale=r+.071*sin(i*3+k*.57+x)
     return [x+(u-x)*scale,y+v-h+.1*cos(i+k*.7)+.15*sin(3*j),z+(w-z)*scale]
   })
   if(prev)for(let i=0;i<rim.length;i++){
     const m=(i+1)%rim.length,A=prev[i],B=prev[m],C=row[m],D=row[i]
     const dx=B[0]-A[0],dz=B[2]-A[2],sun=max(0,(dx-.74*dz)/hypot(dx,dz))
     const split=k===3||k===6||k===9
     const color=split?0x625551:k===1?0x4d6664:sun>.55?0xc7ac8b:0x9e8a7a
     const lo=(split?.62:.74)+.12*sin(i*2.3+j+k*.37),hi=split?.62:1.01+.14*sun
     tri(A,B,D,color,lo,lo+.05,hi)
     tri(B,C,D,color,lo+.05,hi-.07,hi)
   }
   prev=row
 }
 // Turf breaks up around the bare, slanted edges of the limestone.
 const turf=rim.map(([u,v,w],i)=>{
   const t=.59+.24*sin(i*1.8+x)+.11*cos(i*4.2)
   return [x+t*(u-x),h+t*(v-h),z+t*(w-z)]
 })
 for(let i=0;i<rim.length;i++){
   const m=(i+1)%rim.length,c=sin(i*1.73+x)>.68?0xa39370:0xbba88b
   tri(rim[i],rim[m],turf[i],c,.96,1.07,.88)
   tri(turf[i],rim[m],turf[m],c,.88,1.07,.96)
   tri(turf[i],turf[m],[x,h,z],0x86904a,.79,1.12,.97)
 }
}
// River stones use the same weathered mineral surface as the cliff.
// Fracture planes dip into the bank, shedding small fragments at the toe.
export function riverStones(tri){
 for(const lip of riverLips)lipStone(tri,lip)
 let seed=5270
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function stone(x,z,w,d,h,large){
   const y=ground(x,z),n=large?11:7,turn=6.28*rnd(),lean=.23*sin(turn)
   const base=Array.from({length:n},(_,i)=>{
     const a=turn+2*PI*(i+.39*rnd())/n
     return [cos(a)*(.88+rnd()*.2),sin(a)*(.88+rnd()*.2),.07*rnd()]
   })
   const bands=large?[[-1,1],[.37,1.03],[.53,.89],[.55,.98],[.79,.85],[.98,.58]]:[[-.91,1],[.67,.95],[.93,.6]]
   let prev
   for(const [j,[t,r]] of bands.entries()){
     const row=base.map(([u,v,s])=>{
       const R=r*(.94+.12*rnd())
       return [x+w*(R*u+lean*t*.46),y+h*(t+(.23*u+.11*v+s-.08)*(1-.52*t)),z+d*(R*v-.14*t)]
     })
     if(prev)for(let i=0;i<n;i++){
       const m=(i+1)%n,A=prev[i],B=prev[m],C=row[m],D=row[i]
       const dx=B[0]-A[0],dz=B[2]-A[2],sun=max(0,(.67*dz-dx)/hypot(dx,dz))
       const col=j===3?0x625954:j<2?0x978779:sun>.57?0xd7b894:0xb39f91
       const light=.71+.35*sun+.14*rnd(),edge=j===3?.6:.95
       tri(A,B,D,col,light*(j===1?.39:.68),light*.86,light*edge)
       tri(B,C,D,col,light*.86,light*edge,light*edge)
     }
     prev=row
   }
   const summit=[x,y+h,z]
   for(let i=0;i<n;i++){
     const a=prev[i],b=prev[(i+1)%n]
     const tint=rnd()<.35?0xb5aa79:0xd2bc9a
     tri(a,b,summit,tint,.82,.94,1.02)
     if(large&&rnd()<.47){
       const l=point=>{
         const f=.19+.48*rnd()
         return point.map((v,j)=>v+f*(summit[j]-v)+(j===1?.028:0))
       }
       const A=l(a),B=l(b)
       const lift=([u,h,v])=>[u,h+.018,v]
       tri(lift(a),lift(b),A,0x859046,.87,1.04,.92)
       tri(B,lift(b),A,0x859046,.8,1.04,.92)
     }
   }
 }
 for(const [x,z,w,d,h] of rocks){
   stone(x,z,w,d,h,true)
   for(let i=0;i<9;i++){
     const t=rnd()*2*PI,u=x+cos(t)*w*(.95+.42*rnd()),v=z+sin(t)*d*(.95+.32*rnd())
     const q=rnd()**2*.21+.08
     if(riverWear(u,v)<.42)stone(u,v,q*1.7,q,q*.91,false)
   }
 }
}
