import {onPlains} from './plains-bend.js'
import {westFork} from './wastes-land.js'

// The wash cut through a resistant bed, leaving a low span between
// the sloping spur and the tilted ridge below the stockade. Cross
// sections specify the soffit, crest, thickness and drift downstream.
const sections=[
 [-19,1,10,2,-1],[-17,1,13,5,-1.1],[-14,1,16.4,6,-.86],
 [-12,1,19.2,5.4,-1.05],[-10.6,1,19.5,5.1,-.71],
 [-9.4,1,18.7,5.6,-.55],[-8.1,5.8,19.3,4.6,-.35],
 [-7.5,9.4,19,4.3,.15],[-6.9,10.7,18.5,3.9,-.2],
 [-5.7,11.5,18.3,3.65,-.14],[-4.4,13.1,18.9,3.4,.15],
 [-2.2,14.2,18.2,2.8,.28],[.5,14.7,18.1,2.55,.52],
 [2,14.4,18.4,2.6,.44],[4,13.9,19.1,3.2,.31],
 [5.9,12.3,20.5,3.75,.6],[6.9,10.8,21.7,4.4,.12],
 [7.6,8.2,21.5,5.1,.2],[8.3,4.6,22.3,5.45,.63],
 [9.6,2,23.9,5.75,.44],[12,2,24.4,6.5,.8],[16,2,21.3,4.4,1.15]
]
const {sin,abs,min,max,ceil}=Math
const mix=(a,b,t)=>a+(b-a)*t
export function rockArch(solid,k){
 const [X,Z]=onPlains(-1211,westFork(1211))
 // Keep wide facets between the projecting seams, with a broken,
 // wind-scoured upper surface and a much darker sheltered undercut.
 const colors=[0xbca986,0xb19c7e,0x95816b,0x726655,0xae9b80,0x9b8770,0x756450,0x574d42,
               0x605649,0x766551,0x92816f,0xb2a086,0x786555,0x948171,0xa49279]
 const rings=sections.map(([dx,bed,top,w,shift],i)=>{
   const x=X+dx,z=Z+shift,h=top-bed
   const vertex=(u,v)=>[x,bed+h*v,z+w*u]
   const crease=.61+.035*sin(1.43*i),edge=.05*sin(2.42*i)
   return [vertex(-.58+edge,.95),vertex(.1,1),vertex(.59+edge,.93),
    vertex(.96,.77),vertex(.89,crease+.045),vertex(1.04,crease),
    vertex(1.01,.34),vertex(.71,.09),vertex(.19,0),vertex(-.53,.055),
    vertex(-.89,.25),vertex(-.96,crease-.04),vertex(-1.04,crease+.03),
    vertex(-.86,crease+.1),vertex(-.92,.81)]
 })
 if(k){
   k.group('plainDesert')
   for(const end of [0,rings.length-1]){
     const rim=rings[end],mid=[rim[0][0],(rim[1][1]+rim[8][1])/2,rim[8][2]]
     rim.forEach((p,j)=>{
       const next=rim[(j+1)%rim.length]
       k.face(end?[mid,p,next]:[mid,next,p],0x8e7a68,'wall')
     })
   }
 }
 for(let i=1;i<rings.length;i++){
   const a=rings[i-1],b=rings[i]
   if(k)a.forEach((p,j)=>{
     const n=(j+1)%a.length
     const color=k.mul(colors[j],.96+.08*sin(i*3.7+j))
     k.face([p,a[n],b[n]],color,'wall')
     k.face([p,b[n],b[j]],color,'wall')
   })
   if(!solid)continue
   // Sample both boundaries of each section so the upper route is
   // walkable and the opening is clear for the rider and chase camera.
   const start=a[0][0],span=b[0][0]-start,count=ceil(span/.66)
   for(let j=0;j<count;j++){
     const f=(j+.5)/count
     const lo=mix(a[12][2],b[12][2],f),hi=mix(a[5][2],b[5][2],f)
     const floor=mix(a[8][1],b[8][1],f)
     const crest=mix(a[1][1],b[1][1],f)
     const x0=start+span*j/count,x1=start+span*(j+1)/count
     const top=(x,z)=>{
       const u=(z-lo)/(hi-lo),side=abs(u-.5)*2
       const high=mix(a[1][1],b[1][1],max(0,min(1,(x-start)/span)))
       return high-(high-floor)*(.1*side+.19*max(0,(side-.59)/.41))
     }
     for(const [l,r,cut] of [[0,.11,.2],[.11,.88,0],[.88,1,.18]]){
       solid(x0,x1,mix(floor,crest,cut),max(a[1][1],b[1][1]),mix(lo,hi,l),mix(lo,hi,r),
         {step:true,bank:true,incline:top})
     }
   }
 }
}
