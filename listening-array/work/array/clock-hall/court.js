import {goldenTree} from '../golden-tree.js'
import {hallWear} from './weathering.js'
import {ground} from '../heights.js'
import {hallPlanters,middlePlanter,clockPlanter,hallY,stairBay} from './levels.js'
import {castBed} from './planter.js'
import {breachRubble} from './breach-rubble.js'

const {cos,sin,abs,PI}=Math
const soil=hallY+.71
function garden(solid,k,bed){
 const {x:bedX,z:oz,w,d,r}=bed
 // Turn the middle tree toward the stairs, opposite the Arena tree.
 const middle=bed===middlePlanter,forked=bed===clockPlanter
 const ox=middle||forked?bedX:bedX-.23
 if(solid){
   // Nested rectangles follow the sweep of the corners on both approaches.
   for(let i=0;i<=6;i++){
     const a=PI*i/12,u=w-r+r*cos(a),v=d-r+r*sin(a)
     solid(bedX-u,bedX+u,hallY,hallY+.92,oz-v,oz+v,{cameraPass:true})
   }
   if(forked){
     solid(ox-.47,ox+.43,soil,4,oz-.41,oz+.58,{tree:true})
     solid(ox-1.14,ox+.14,4,6.1,oz+.02,oz+1.19,{tree:true})
     solid(ox-.13,ox+1.22,4,6.1,oz-.99,oz+.45,{tree:true})
   }else if(middle){
     solid(ox-.48,ox+.41,soil,4,oz-.42,oz+.61,{tree:true})
     solid(ox-1.12,ox+.16,4,6.1,oz-.1,oz+1.53,{tree:true})
   }else{
     solid(ox-.41,ox+.48,soil,4,oz-.61,oz+.42,{tree:true})
     solid(ox-.16,ox+1.12,4,6.1,oz-1.53,oz+.1,{tree:true})
   }
   return
 }
 const {face}=k
 let seed=middle?941:forked?1287:614
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(roll()*a.length)]
 const leaf=[0xffdc26,0xffc01c,0xffe265,0xd27a12,0xcb8d0e]
 const y=hallY+.016
 castBed(k,soil,bed,middle?.4:forked?-1:1)
 for(let i=0;i<247;i++){
   const u=(roll()*2-1)*(w-.49),v=(roll()*2-1)*(d-.49)
   if(Math.hypot(Math.max(0,abs(u)-w+r),Math.max(0,abs(v)-d+r))>r-.48)continue
   const x=bedX+u,z=oz+v,h=.22+roll()**2*.59
   for(let j=0;j<4;j++){
     const a=roll()*PI*2,b=.09+.23*roll(),l=.058*cos(a),t=.058*sin(a)
     const grass=[[x-l,soil-.16,z-t],[x+l,soil-.16,z+t],[x+sin(a)*b,soil+h*(.6+roll()*.44),z-cos(a)*b]]
     const c=pick([0xb7b440,0x888b28,0x69621f,0xc2b538])
     face(grass,c,'iron');face(grass.reverse(),c,'iron')
   }
 }
 goldenTree(k,ox,soil+.045,oz,7.1,1.68,forked,middle)
 // Stagger the drift towards the doors. A leaf has a curled centre vein
 // and three distinct points, so it catches the light as Rose walks by.
 for(let i=0;i<408;i++){
   const a=roll()*PI*2,r=1.3+roll()**1.8*9.7
   const x=ox+cos(a)*r*.8,z=oz+(middle?0:forked?1.2:-1.2)+sin(a)*r*1.71
   if(x<stairBay.east||x>(z< -42?10.4:4.41)||abs(x-bedX)<w+.05&&abs(z-oz)<bed.d+.05)continue
   const d=roll()*PI*2,s=.052+roll()*.102
   const pt=(l,w,h)=>[x+s*(l*cos(d)-w*sin(d)),y+h*s,z+s*(l*sin(d)+w*cos(d))]
   const outline=[[1,0],[.34,-.19],[.48,-.77],[-.11,-.41],[-.39,-.65],[-.32,0],[-.39,.65],[-.11,.41],[.48,.77],[.34,.19]]
   const c=pick(leaf)
   if(hallPlanters.some(b=>b!==bed&&abs(x-b.x)<b.w&&abs(z-b.z)<b.d))continue
   for(let j=0;j<10;j++)face([pt(0,0,.25),pt(...outline[j],0),pt(...outline[(j+1)%10],0)],j<5?c:k.mul(c,.79),'iron')
 }
}

export function court(solid,k,ivy){
 k?.group('clockHall')
 for(const bed of hallPlanters)garden(solid,k,bed)
 breachRubble(solid,k)
 if(solid){
   // The fallen concrete haunch is embedded in the bank outside.
   for(let j=0;j<6;j++)solid(5.1+j*.43,6.24+j*.43,-.55,2.1+j*1.08,-32.72,-31.45)
   return
 }
 // Preserve the existing window shards and fallen arch as the garden changes.
 const {face,line,profile}=k
 let seed=0x275a75f7
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(roll()*a.length)]
 const limestone=[0xb7a792,0xd3c1a6,0x74675e,0x978572]
 const rock=(x,z,s,h,c)=>{
   const Y=x>5?ground(x,z):1.41
   const pts=[]
   for(let j=0;j<5;j++){
     const a=j*1.257+.41,r=s*(.46+roll()*.66)
     pts.push([x+cos(a)*r,Y-.045,z+sin(a)*r])
   }
   const p=[x+s*.31,Y+h,z-s*.12]
   for(let j=0;j<5;j++)face([pts[(j+1)%5],pts[j],p],k.mul(c,.69+.45*roll()),'shell')
 }
 for(let j=0;j<187;j++){
   const x=1.8+roll()*3.16,z=-1-roll()*40
   if(x<2.7&&abs(z+26)<4)continue
   const glass=roll()<.6
   rock(x,z,.04+roll()**2*.38,glass?.03:.04+roll()*.19,glass?pick([0x699291,0xaccace,0x496b72]):pick(limestone))
 }
 // A fractured red pinstripe and bends of rebar identify the failed arch.
 profile([[4.62,1],[5.69,.2],[7.88,6.64],[7.31,7.59],[6.79,6.94],[6.49,7.1]],-32.75,-31.45,0xbdb19c)
 profile([[4.88,1.04],[5.22,1.06],[7.44,7],[7.16,7.35],[6.89,7.12]],-32.77,-31.43,0xba3925)
 for(let i=0;i<6;i++){
   const z=-32.64+roll()
   line([[7,6.2,z],[7.24,7.52,z],[7.43+roll(),7.6+roll()*1.7,z+.3],[7.6+roll(),8.1+roll(),z+roll()]],.043,0x713619)
 }
 for(let i=0;i<41;i++)rock(4.78+roll()*3,-31.84+roll()*3-1.5,.25+.59*roll(),.15+.89*roll(),pick(limestone))
 for(const z of [-34.63,-21.78]){
   const d=z< -30?1:-1
   line([[4.82,2.36,z],[4.75,2.44,z+d*1.4],[4.41,3.1,z+d*1.86],[4.6,3.13,z+d*2.16]],.115,0x234344)
   line([[4.8,13.41,z],[4.8,13.22,z+d*1.7],[4.1,12.18,z+d*2.25],[3.96,11.74,z+d*2.96]],.132,0x234344)
 }
 // Leaves trail over the surviving edge of the stairwell-side ledge.
 ivy.push([-14.24,8.63,-4.3,1.67,3.24,'z',0,1,{seed:341}])
 hallWear(k,ivy)
}

