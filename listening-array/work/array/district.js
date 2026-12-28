import {bankZ} from './heights.js'
import {lastTap} from './last-tap.js'
import {rainGate} from './rain-gate.js'
import {westDocks} from './west-docks.js'
import {ruinedQuay} from './ruined-quay.js'
import {lantern} from './lantern.js'
import {cableway} from './cableway.js'
import {cliffCut} from './cliff-cut.js'

const white=0xe5d6be,cream=0xcdbb9e,rust=0xb75130,slate=0x39434a,rail=0xe79a3a
const {sin,cos,PI,min,max}=Math
export function skywalkX(z){
 const u=min(1,max(0,(-z-156)/33))
 return 5.15+15.85*u*u*(3-2*u)
}
// Project the outward portion of a step onto the tangent. Walking the
// length of the guard no longer hits the corners of consecutive boxes.
export function slideOnBridge(p,x,z,y,r){
 if(y<13.86||y>20.8||p.z>=-156||p.z<=-189||Math.abs(x-skywalkX(z))>2.95)return
 const limit=2.495-.09-r
 const dx=p.x-skywalkX(p.z),excess=Math.abs(dx)-limit
 if(excess<=0)return
 const u=(-p.z-156)/33, slope=-6*15.85*u*(1-u)/33
 const side=Math.sign(dx)
 p.z=Math.min(-156,Math.max(-189,p.z+side*excess*slope/(1+slope*slope)))
 p.x=skywalkX(p.z)+side*limit
}
function bridges(solid,k){
 k?.group('crossings')
 // One low fixed span and a curved upper crossing. Each guard segment
 // follows the same two endpoints as the swept deck below it.
 for(const high of [false,true]){
   const y=high?14:4,w=high?2.65:4,begin=high?-156:-171
   const center=z=>high?skywalkX(z):2.1
   const p=(z,u,h=0)=>[center(z)+u,y+h,z]
   const beam=(a,b,r,c,m='iron')=>k?.beam(a,b,r,c,m)
   const draw=(z,a,b,c,d,t,m='shell')=>k?.face([p(z,...a),p(z,...b),p(z-1,...c),p(z-1,...d)],t,m)
   for(let z=begin;z>-189;z--){
     const x=center(z-.5)
     solid?.(x-w,x+w,y-.74,y,z-1,z,{step:true,bridge:true})
     draw(z,[-w],[w],[w],[-w],z%4?white:cream,'floor')
     draw(z,[w,-.74],[-w,-.74],[-w,-.74],[w,-.74],slate)
     for(const d of [-1,1]){
       const q=d*w,t=q-d*.155
       const edge=(u,h,v,H,c)=>draw(z,[d*u,h],[d*v,H],[d*v,H],[d*u,h],c)
       if(d>0)edge(w,0,w,-.74,slate)
       else edge(w,-.74,w,0,slate)
       beam(p(z,q,-.46),p(z-1,q,-.46),.112,rust)
       beam(p(z,t,.11),p(z-1,t,.11),.21,cream)
       beam(p(z,t,.61),p(z-1,t,.61),.047,slate)
       beam(p(z,t,1.11),p(z-1,t,1.11),.072,rail)
       const h=high?.42:.28
       solid?.(x+t-h,x+t+h,y,y+1.13,z-1,z,{skyGuard:high,cameraPass:true})
       if(!high&&(d<0||z<=-176))solid?.(x+t-h,x+t+h,y+1.13,y+6.8,z-1,z,{safety:true})
       if(z%2===0||z===begin){
         beam(p(z,t),p(z,t,1.16),.088,slate)
         beam(p(z,t,.95),p(z,t,1.12),.10,rail)
       }
       if(z%4!==0||!high){
         const a=t-d*.46,b=a+.104
         draw(z,[a,.014],[b,.014],[b,.014],[a,.014],high?0x487487:0x965337,'iron')
       }
     }
     if(z%4===0)beam(p(z,-w+.34,.007),p(z,w-.34,.007),.021,slate)
     if(high&&z%11===-6||!high&&z===-182){
       const h=high&&z>-176?.3:-15
       k?.slab(x-.96,x+.96,h,y-1.16,z-1.2,z+.25,cream)
       k?.slab(x-w-.11,x+w+.11,y-1.22,y-.74,z-1.24,z+.31,slate)
       solid?.(x-.96,x+.96,h,y-.74,z-1.2,z+.25)
       for(const d of [-1,1]){
         beam([x,y-5.42,z-.5],[x+d*w,y-.97,z-.5],.54,white,'shell')
         beam([x,y-5.38,z+.02],[x+d*w,y-1.05,z+.02],.116,rust)
       }
     }
   }
 }
 // Match the coastal edge protection to the new lip. No solid spans
 // the water between the meadow and the corner of the pump apron.
 if(solid)for(let x=-21;x< -2;x+=.5){
   const z=bankZ(x+.25)
   solid(x,x+.5,-16,11,z-.33,z+.025,{safety:true})
 }
 solid?.(6.1,22,-16,11,-177,-176.7)
 solid?.(-46,-21,-16,26,-180,-177)
}
export function district(solid,k,ivy,scene){
 bridges(solid,k)
 k?.group('plaza')
 function block(l,r,b,t,n,s,c,m='shell',extra){
   solid?.(l,r,b,t,n,s,extra)
   k?.slab(l,r,b,t,n,s,c,m)
 }
 // A shallow depressed channel lies below the outfalls, with a shallow
 // water surface rendered separately. Leave a real recess in the slab.
 for(const [l,r,n,s,y] of [[-44,44,-258,-201.5,4],[-44,-22,-201.5,-195.5,4],
    [-22,-11,-201.5,-195.5,3.7],[-11,44,-201.5,-195.5,4],[-44,44,-195.5,-189,4]]){
   // Omit the two socket footprints. The pump builder supplies both
   // the sloped collars and the actual surfaces inside these openings.
   if(n===-258||s===-189){
     const [a,b]=n===-258?[-205.48,-202.08]:[-194.92,-191.52]
     for(const [x,X,z,Z] of [[l,r,n,a],[l,r,b,s],[l,-20.87,a,b],[-17.47,r,a,b]]){
       block(x,X,-16,y,z,Z,white,'floor',{step:true})
     }
   }else block(l,r,-16,y,n,s,white,'floor',{step:true})
 }
 // Turning left at the cistern leads onto a waterside apron, around
 // the corner and straight through the open base of the pump house.
 block(-44,-6,-16,4,-189,-180,white,'floor',{step:true})
 for(const [x,n,s] of [[-44,-212,-188.7],[-6.35,-189,-180.42]]){
   block(x,x+.35,4,4.64,n,s,cream)
   solid?.(x,x+.35,4.64,28,n,s,{safety:true})
   k?.beam([x+.17,5.14,n],[x+.17,5.14,x===-6.35?-180.18:s],.067,rail)
   for(let z=n;z<s;z+=2)k?.beam([x+.17,4.62,z],[x+.17,5.14,z],.06,slate)
 }
 // Break up the sea-facing abutment; leave openings at both bridges.
 for(const [l,r,z] of [[-44,-6,-180],[-6,-1.9,-189],[6.1,44,-189]]){
   block(l,r,4,4.64,z-.42,z,cream)
   solid?.(l,r,4.64,highLimit(l),z-.42,z,{safety:true})
   if(k){
     const start=z===-180?-21:l,end=z===-180?-6.18:r
     k.beam([start,5.14,z-.18],[end,5.14,z-.18],.067,rail)
     if(z===-180){
       // Eight bays share one post with the returning side rail.
       for(let i=0;i<=8;i++){
         const x=start+(end-start)*i/8
         k.beam([x,4.63,z-.18],[x,5.15,z-.18],.06,slate)
       }
     }else for(let x=start;x<r;x+=2)k.beam([x,4.63,z-.18],[x,5.15,z-.18],.06,slate)
     k.slab(l,r,1.6,2.82,z,z+.09,0x4a7489)
     for(let x=l;x<r-1;x+=6){
       k.slab(x,x+.89,-16,3.41,z,z+1,0xbbac93)
       k.slab(x,x+.89,.7,1.23,z+1,z+1.08,rust)
     }
   }
 }
 function highLimit(l){return l<0?28:12.6}
 // Keep the old seawall guards on either side of the new stair. The
 // camera and weapon rays can cross the low rails facing the gate.
 solid?.(-44,-22.94,-16,48,-258.4,-258,{safety:true})
 solid?.(-17.06,44,-16,48,-258.4,-258,{safety:true})
 solid?.(44,44.4,-16,48,-258,-189)
 solid?.(-44.35,-44,-16,48,-258,-249.6,{safety:true})
 solid?.(-44.35,-44,-16,48,-245.6,-224)
 // Expansion joints on the open plaza.
 if(k){
   for(let x=-8;x<18;x+=12){
     k.slab(x,x+.115,4,4.008,-250,-189.4,0x675f52,'iron')
     for(let z=-247;z<-192;z+=10){
       k.slab(x-.23,x+.34,4.008,4.017,z,z+1.39,slate,'iron')
       for(let i=0;i<8;i++)k.slab(x-.2,x+.31,4.017,4.023,z+.085+i*.16,z+.17+i*.16,0x151c23,'iron')
     }
   }
   for(const z of [-212,-224])k.slab(-44,15,4,4.009,z,z+.09,0x615646,'iron')
   // Worn paint echoes the ochre stripe that runs through Rain Gate.
   function stripe(curve,count){
     const point=(i,s)=>{
       const [x,z,a]=curve(i/count)
       return [x-.17*s*sin(a),4.028,z+.17*s*cos(a)]
     }
     for(let i=0;i<count;i++){
       if(i%11===8)continue
       k.face([point(i,1),point(i+.98,1),point(i+.98,-1),point(i,-1)],i%4?0xce792d:0xb56525,'wall')
     }
   }
   stripe(t=>[-12-20*t,-184.8,PI],24)
   stripe(t=>{
     const a=t*PI/2
     return [-32-6*sin(a),-190.8+6*cos(a),PI+a]
   },12)
   stripe(t=>[-38,-190.8-t*21.2,-PI/2],24)
   stripe(t=>{
     const a=t*PI/2
     return [-44+6*cos(a),-212-6*sin(a),-PI/2-a]
   },12)
   stripe(t=>[-14-30*t,-218,PI],32)
 }
 cliffCut(solid,k,ivy)
 const ticks=[lastTap,cableway,rainGate,lantern,ruinedQuay,westDocks].map(fn=>fn(solid,k,ivy,scene)).filter(f=>typeof f==='function')
 if(k)ivy.push([-12.04,.31,-169.27,1.48,2.52,'x',-.2,-1],
   [-17.1,1.63,-167.32,1.41,3.14,'x',-.22,-1],[-4.44,3.41,-170.24,.89,1.9,'x',.53,-1],
   [-13.56,3.41,-178.99,1.06,2.76,'x',0,1],[-7.54,3.41,-178.99,.96,1.72,'x',0,1])
 return (t,cam)=>{for(const tick of ticks)tick(t,cam)}
}
