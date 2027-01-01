import {handrail} from '../incline.js'
import {deckY as y} from './levels.js'
import {looseChip} from './breach-rubble.js'

const dark=0x26393c,gold=0xffb435,stone=0xdacdb3,red=0xc8452e,rust=0x874128
// Coordinates across the walkway, with the two edges torn independently.
// The centre line has a 5.2 m break and a level run-up on either side.
const edges=[
 [-2,-.22,.27],[-1.7,.16,-.13],[-1.43,-.09,-.28],[-1.04,-.25,.07],
 [-.84,.21,-.06],[-.52,.08,.3],[-.32,0,0],[.32,0,0],[.6,-.24,-.18],
 [.99,.05,.17],[1.28,.29,-.22],[1.57,-.19,.04],[1.82,-.07,.27],[2,.18,.08]
]
export function footbridge(solid,k){
 for(const side of [1,-1]){
   const near=side>0,start=near?11:35.5,lip=near?20.65:25.85,post=lip-side*.55
   const edge=edges.map(([z,a,b])=>[lip+(near?a:b),y,-57+z])
   if(solid){
     for(let i=1;i<edge.length;i++){
       const [x,,z]=edge[i-1],[u,,v]=edge[i]
       const n=Math.ceil(Math.abs(x-u)/.18)||1
       for(let j=0;j<n;j++){
         const end=x+(u-x)*(j+.5)/n
         solid(Math.min(start,end),Math.max(start,end),y-.6,y,z+(v-z)*j/n,z+(v-z)*(j+1)/n,{step:true})
       }
     }
     for(const z of [-58.91,-55.09])handrail(solid,[start,y+1.065,z],[post,y+1.065,z])
     continue
   }
   const face=(pts,c,m='shell')=>k.face(near?pts:pts.reverse(),c,m)
   const bar=(a,b,w,c)=>k.beam(a,b,w*.7071,c,'iron',4,true)
   const mid=edge.map(([x,,z],i)=>[x+side*(.15*Math.sin(5*i)-.07),y-.29-.12*Math.cos(4*i),z])
   const low=edge.map(([x,,z],i)=>[x+side*(.16*Math.cos(4*i)-.12),y-.6,z])
   for(let i=1;i<edge.length;i++){
     const a=edge[i-1],b=edge[i],c=mid[i-1],d=mid[i],e=low[i-1],f=low[i]
     const n=a[2],s=b[2]
     face([[start,y,n],[start,y,s],b,a],stone,'floor')
     face([[start,y-.6,n],e,f,[start,y-.6,s]],stone,'floor')
     face([a,b,c],i%3?0xac9781:0xceba99)
     face([c,b,d],0x8b7663)
     face([c,d,f],i%2?0x776353:0xa28e73)
     face([e,c,f],0x897768)
     if(i%3!==1){
       const reach=side*(.29+.19*(i%4)),h=y-.26+.05*(i%3)
       k.line([[a[0]-side*.31,h,n],[a[0]+reach*.46,h-.05,n],[a[0]+reach,h-.15*(i%5),n+.14*Math.cos(i)]],.032,rust,'iron',6)
     }
     if(i===3||i===6||i===10||i===12){
       const x=a[0],t=i%4===2?1:-1
       k.line([[x-side*.01,y+.004,n],[x-side*.41,y+.004,n+t*.18],
         [x-side*.64,y+.004,n+t*.14],[x-side*(.68+.08*i),y+.004,n+t*.45]],.014,0x5e5144,'iron',4)
     }
   }
   // Spalls from the deck joints, concentrated by the snapped posts.
   let seed=near?1017:6614
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let j=0;j<24;j++){
     const z=(j%2?1:-1)*(1.69-rnd()**2*1.57),r=.027+rnd()**3*.112
     const x=lip-side*(.36+rnd()**2*1.36)
     looseChip(k,rnd,y,x,-57+z,r,r*.4,rnd()*6.28,j%3?0x94816c:0xbfb39e)
   }
   for(const sign of [-1,1]){
     const j=sign<0?0:edge.length-1,z=-57+sign*2,t=z-sign*.09
     const cheek=[[start,y,z],edge[j],mid[j],low[j],[start,y-.6,z]]
     face(sign<0?cheek:cheek.reverse(),stone,'floor')
     const lo=Math.min(start,lip),hi=Math.max(start,lip)
     k.slab(lo+.01,hi-.01,y-.43,y-.29,z-.009,z+.009,red,'iron')
     const railZ=z-sign*.42
     bar([start,y-.78,railZ],[lip,y-.78,railZ],.38,dark)
     bar([lip,y-.78,railZ],[lip+side*.45,y-1.02,railZ+sign*.06],.26,dark)
     // Each handrail ends on intact concrete. Peel the loose rails
     // down and out at the break to frame the two landing edges.
     const count=Math.ceil(Math.abs(start-post)/2.65)
     for(let i=0;i<=count;i++){
       const x=start+(post-start)*i/count
       k.slab(x-.041,x+.041,y,y+1.06,t-.041,t+.041,dark,'iron')
     }
     for(const [h,w,color] of [[.48,.058,dark],[1.065,.106,gold]]){
       const bend=side===sign?.46:.88
       const end=[post,y+h,t],kink=[post+side*(h>.5?.44:.32),y+h-.08,t+sign*.1]
       bar([start,y+h,t],end,w,color)
       bar(end,kink,w,color)
       bar(kink,[lip+side*(h>.5?bend:.34),y+h-bend*(h>.5?1.13:1.48),t+sign*bend*.64],w,color)
     }
   }
 }
}
