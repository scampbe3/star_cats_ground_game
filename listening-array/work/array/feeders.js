import {springs} from './headwaters.js'

// The two springs, their impact fans and the upper race share the lower
// falls' animated material, noise texture and draw call.
export function feeders(quad,rnd){
 for(const [x,h,z,w] of springs){
   const y=16.76
   const [a,b]=x<205?[189,200.6]:[209.4,221]
   quad([a,y,-523],[b,y,-523],[b,y,-550],[a,y,-550],0,.22)
   for(let layer=0;layer<2;layer++){
     for(let i=0;i<8;i++){
       const u=(i-3.5)/8,bow=rnd(6.2,9.15)+layer*.77
       const origin=z-rnd(.8,2.12),bias=rnd(-.3,.65),seed=rnd()
       function at(sign,t){
         const spread=t*t*1.12
         const breadth=.68+.4*seed+.18*layer
         return [x+u*(w+spread*3.8)+sign*breadth*(1+t*.31)+t*bias,
           h+.38+.16*seed-(h-y+.65)*t*t,
           origin+bow*t+.21*sign*t+seed*.26]
       }
       for(let j=0;j<16;j++){
         const v=j/16,V=(j+1)/16
         quad(at(-1,v),at(1,v),at(1,V),at(-1,V),1,seed,v,V)
       }
     }
   }
   for(let i=0;i<8;i++){
     const u=x+i*1.12-3.92,v=z+rnd(5.7,9.5),r=rnd(2,3.4)
     quad([u-r,y+.035,v-r],[u+r,y+.035,v-r],[u+r,y+.035,v+r],[u-r,y+.035,v+r],2,rnd())
   }
   for(let i=0;i<13;i++){
     const u=x+rnd(-3.9,3.9),v=z+rnd(5.8,8.6),r=rnd(1.3,3.14),height=rnd(1.4,6.8)
     const p=(s,t)=>[u+s*r*Math.cos(i*2.4),y-.13+t*height,v+s*r*Math.sin(i*2.4)+t*2]
     quad(p(-1,0),p(1,0),p(1,1),p(-1,1),3,rnd())
   }
 }
}
