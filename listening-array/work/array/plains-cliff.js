import {ground} from './heights.js'
import {escarpment,smooth} from './plains-plan.js'
const {sin,cos,abs,min,max,ceil}=Math
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

// Columns share their broken ridge, toe, and sea wall. The last few
// taper below the water off the tip of the western headland.
function sections(){
 const rows=[]
 for(let i=0;i<=276;i++){
   const x=-39-i*2,z=escarpment(x)
   const h=ground(max(-578,x),z)
   const end=smooth(590,563,-x),rise=smooth(41,74,-x)
   const fault=sin(.145*x+1.6*cos(.069*x))+.44*sin(.37*x)+.23*cos(x*1.49)
   const relief=27+6*sin(.048*x-.7)+5*cos(.09*x)+4.9*fault+1.1*sin(.988*x)
   const y=-16+(16+max(h+11,14+rise*(relief-7)))*end
   const mid=min(y-1,h+4.3+sin(x*.56)),knee=mid+.38*(y-mid)
   const cut=z-(3.18+sin(x*.144)*1.6+1.17*cos(.71*x)+.61*sin(x*1.31))*end
   const back=z-18+2.03*sin(.234*x)+1.3*cos(.79*x)
   rows.push([[x,-18,z],[x,mid,z],[x,knee,z-(.6+.55*cos(x*.73))*end],
     [x,mid+(y-mid)*.92,cut+.62*end],[x,y-.42,cut],[x,y,cut-.86],
     [x,y-.18+.47*cos(.89*x),back+4.2],[x,y-1.2,back+2.9],
     [x,-18,back]])
 }
 return rows
}
export function ridgeSolids(solid){
 const rows=sections()
 for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i]
   const n=ceil(abs(a[0][2]-b[0][2])/.36)||1
   for(let j=0;j<n;j++){
     const [x,,z]=mix(a[0],b[0],(j+.5)/n)
     solid(x-1/n,x+1/n,-18,max(a[5][1],b[5][1]),min(a[8][2],b[8][2]),z+.05)
   }
 }
}

export function plainsCliffs({tri,face,finish},pine,trace){
 const rows=sections()
 let seed=8248
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=1;j<rows.length;j++){
   const a=rows[j-1],b=rows[j]
   const x=b[0][0],fault=sin(x*.32)+.6*cos(x*1.56)+.43*sin(.11*x)
   const tint=fault<-.85?0x69767a:fault<-.34?0x897f74:fault<.77?0x9b8e7f:0xada08c
   const value=.93+.19*sin(x*.75)+.12*r()
   const light=[.24,.8,.91,1.09,1.26,1.1,.88,.79,.27]
   for(let i=0;i<8;i++){
     const l=value*light[i],h=value*light[i+1]
     const rock=i===7?0x596469:i>=4?0x8b9050:tint
     const p=a[i],q=b[i],u=b[i+1],v=a[i+1]
     if(i===0||i>2){
       face(p,q,u,v,rock,l,h)
       continue
     }
     const peak=mix(mix(p,q,.12+.72*r()),mix(v,u,.12+.72*r()),.26+.55*r())
     peak[2]+=(.18+.69*r())*(i===1?.48:1)
     const f=(l+h)*.5
     tri(p,q,peak,rock,l,l,f*.85)
     tri(q,u,peak,rock,l*.79,h*.79,f*.74)
     tri(u,v,peak,rock,h,h,f*1.1)
     tri(v,p,peak,rock,h*1.05,l*1.05,f*1.17)
     if(r()<.47){
       const chip=mix(v,peak,.045+.12*r())
       chip[2]+=.018
       tri(v,chip,mix(v,p,.25+.57*r()),0x313a38,.76)
     }
   }
   if(x< -52&&x> -566&&r()<.136){
     const [tx,ty,tz]=mix(b[5],b[6],.14+.45*r())
     pine(tri,r,tx,ty-.31,tz,2+r()*3.5,true)
   }
 }
 for(const row of [rows[0],rows[rows.length-1]]){
   const c=mix(row[0],row[6],.52)
   for(let i=0;i<row.length;i++)tri(c,row[i],row[(i+1)%row.length],0x827869,.74,.84,1)
 }
 trace([...rows.map(r=>r[8]),...rows.reverse().map(r=>r[0])])
 finish()
}
