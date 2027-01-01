import {base,line,span,trenchY,roofY,cutHeight,campX,campZ} from './plan.js'
import {plainY} from '../wastes-land.js'
const {sin,cos,PI}=Math
const iron=0x302b29,wire=0x201e1b,brass=0xa57a4c

// A hood and four vertical bars shield a small warm lens.
function cage(m){
 m.rod([0,-.102,0],[0,.092,0],.098,0xffd681,8,'lit')
 for(const y of [-.114,.111,0])m.rod([0,y-.012,0],[0,y+.012,0],.125,iron,8)
 m.rod([0,.12,0],[0,.165,0],.146,iron,8)
 for(let i=0;i<4;i++){
   const x=.104*cos(i*PI/2+.74),z=.104*sin(i*PI/2+.74)
   m.rod([x,-.126,z],[x,.118,z],.012,iron,4)
 }
 m.light(0,0,.062,2.46)
}

// Each entry has a short drop from the buried supply line. The lamps
// sit on the post, clear of the centre of the opening and the firing step.
export function entrance(m,bay){
 const {half,z,ceiling,depth,kind}=bay
 const sign=z===-8||z===-20||z%2?-1:1
 const x=sign*(half-.81),y=ceiling-.58
 const top=roofY(bay,x,.12)-trenchY
 m.box(x,y,.13,.228,.405,.064,iron)
 m.box(x,y+.142,.268,.067,.053,.318,iron)
 m.rod([x,y+.132,.353],[x,y+.244,.353],.024,brass)
 m.rod([x,y+.17,.178],[x,top+.015,.178],.024,wire)
 m.rod([x,top+.015,.178],[x,top+.033,-.31],.023,wire)
 m.rod([x,top+.033,-.31],[x,roofY(bay,x,.78)-trenchY-.03,-.78],.024,wire)
 cage(m.at(x,y-.02,.353))
 if(kind==='pup')return
 const back=kind==='bunks'?-depth+.285:kind==='signals'?-depth+.66:-depth*.5
 const u=kind==='bunks'?-.76:kind==='signals'?1.46:kind==='workshop'?-1.64:.77
 m.rod([u,ceiling-.1,back],[u,ceiling-.24,back],.018,wire)
 cage(m.at(u,ceiling-.40,back))
}

// Follow the actual triangulated roof around each dogleg. Bury the
// feed at every exit so that riders cross bare ground at the road.
export function supplyLine(k){
 const point=z=>{
   const x=line(z)+2.77+.13*sin(z*1.52)
   const y=cutHeight(campX+z,campZ-x,null,true)-plainY
   return [x,y+.047-.52*Math.max(0,base(z)-trenchY),z]
 }
 for(let z=1-span;z<span-1;z+=.5){
   if(base(z)>-1.6)continue
   const a=point(z),b=point(z+.5)
   k.rod(a,b,.043,wire,6)
   if(z%9===0&&base(z)<-2){
     const m=k.at(...a)
     m.box(0,.024,0,.263,.195,.202,iron)
     m.box(-.132,.036,0,.021,.096,.141,brass)
   }
 }
}
