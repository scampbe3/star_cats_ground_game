import {foreground} from './foreground.js'
import {maple} from './maple.js'
import {cloudPine} from './cloud-pine.js'
import {pines,maples,relays,pathAt,bluffHeight as ground,ease} from './bluff-plan.js'
const {sin,cos,PI}=Math

// A single battered range finder points out to the offshore lab. Local frames
// keep the metal clips, rim, feed arm and braces aligned with the dish.
function relay(k,x,y,z,yaw,ivy){
 const {face,slab,beam}=k
 const rust=0x983f28,bolts=0x413e36,shell=0xe6d8b9,tin=0xb99265
 slab(x-.6,x+.6,y-1.92,y+.48,z-.56,z+.56,shell)
 slab(x-.6,x+.6,y+.48,y+.695,z-.56,z+.56,0xc24f28,'wall')
 slab(x-.6,x+.6,y+.695,y+.9,z-.56,z+.56,shell)
 slab(x-.42,x+.37,y+.9,y+1.16,z-.38,z+.38,bolts,'wall')
 for(let j=0;j<6;j++)slab(x+.37,x+.395,y+.931,y+1.11,z-.31+.09*j,z-.26+.09*j,0x121c1b,'iron')
 beam([x,y+1.13,z],[x,y+1.8,z],.133,rust,'iron',8)
 beam([x-.33,y+.8,z+.29],[x-.33,y+2.07,z+.29],.03,bolts)
 beam([x-.33,y+2.04,z+.29],[x-.33,y+2.13,z+.29],.047,0xffaa3a,'lit',6,true)
 const at=(a,r,h=.41*r*r)=>{
    const u=r*cos(a),v=r*sin(a),l=h*.8-v*.6
    return [x+cos(yaw)*l-sin(yaw)*u,y+1.79+v*.8+h*.6,z+sin(yaw)*l+cos(yaw)*u]
 }
 for(let i=0;i<16;i++){
   const a=i*PI/8,b=(i+1)*PI/8
   for(let j=0;j<3;j++){
     const q=[at(a,.19*j),at(a,.19*j+.19),at(b,.19*j+.19),at(b,.19*j)]
     if(!j)q.pop()
     face(q,i%4?tin:rust,'wall')
     face(q.reverse(),shell,'wall')
   }
   beam(at(a,.57),at(b,.57),.026,rust)
   if(i%4===0)beam(at(a,.52),at(a,0,.43),.015,bolts)
 }
 beam(at(0,0,.41),at(0,0,.57),.061,tin,'iron',8,true)
 k.line([[x,y+1.63,z],[x+.28,y+1.48,z+.13],[x+.37,y+1,z+.32],[x+.61,y+.93,z+.33],
   [x+.65,y+.31,z+.29],[x+1,y-.13,z+.35]],.032,bolts)
 ivy.push([x+.62,y+.92,z-.32,.38,.94,'z',0,1])
}
export function bluffDetails(k,ivy){
 k.group('bluff')
 for(const [x,d,h,seed=x+25] of pines){
   const z=pathAt(x)+d,y=ground(x,z)
   // Bend each root down onto its own terrain triangle. Leave the
   // trunk and crown upright even where the path falls away sharply.
   function settle([X,Y,Z]){
     const u=x+Z-z,v=z+x-X
     if(Y<y+.1*h)Y+=Math.min(0,ground(u,v)-y)*ease(.1,0,(Y-y)/h)
     return [u,Y,v]
   }
   cloudPine({group(){},face:(q,c,m)=>k.face(q.map(settle),c,m)},x,y,z,h,seed)
 }
 for(const [x,d,h] of maples){
   const z=pathAt(x)+d
   maple({...k,rootGround:ground},x,ground(x,z),z,h,x+33)
 }
 for(const [x,d] of relays){
   const z=pathAt(x)+d
   foreground(()=>relay(k,x,ground(x,z),z,-.71,ivy))
 }
 for(let i=0;i<3;i++){
   const x=58+i*3.55,y=21.6+i*1.36,z=-297+i*4.9
   k.profile([[x-1,17],[x+2,17],[x+1.1,y+3.43],[x-9.75,y+6.89],[x-4.68,y+4.03],[x-1.4,y+1.61]],
     z-1,z+.26,0xe5d6b8,'shell')
   k.profile([[x-9.75,y+6.89],[x-7.11,y+6.05],[x-7.47,y+5.73]],z-1.025,z+.28,0xc64925,'wall')
 }
 for(let i=0;i<14;i++){
   const z=-284-2*i
   const x=50.5+Math.sin(i*.9)*1.5
   ivy.push([x,17.4+Math.sin(i*.7)*1.6,z,1.7,3.3+4.67*Math.cos(1.42*i)**2,'z',0,-1])
 }
}
