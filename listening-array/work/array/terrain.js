import {inCut,cutHeight} from './field-camp/plan.js'
import {poolY,inSump} from './quay-plan.js'
import {craterFloor,inBasin,inSinkhole} from './wastes-land.js'
import {farX,north,south as endOfFields} from './plains-plan.js'
import {ground as land,coastEdge as lip,flippedCell} from './heights.js'
import {stadiumHeight} from './tide-stadium.js'
import {botanicalWater} from './botanical.js'
import {bluffHeight} from './bluff-plan.js'
import {riverWater} from './river-plan.js'
import {trailBeds} from './highland-beds.js'
import {hallFloor} from './hall-coast.js'
import {highlandGround,highlandNormal,soil} from './highland-plan.js'
// The lagoon and its fields share a walk surface with the rendered grid.
import {interior} from './space.js'
export function ground(x,z){
 if(interior)return interior.floor(x,z)
 // A drop between the piers must pass through the water plane.
 if(z>=-188&&z<94&&x>lip(z)+.75)return hallFloor(x,z)
 if(x<=-189&&z<=-163&&z>=-333)return -18.6
 if(z<=-500){
   const y=Math.max(bluffHeight(x,z),highlandGround(x,z))
   return x>=150?trailBeds.ground(x,z,y):y
 }
 if(z<=-268)return bluffHeight(x,z)
 if(z< -259&&x> -45)return -18.6
 if(z>=112&&z<940&&x> -110&&Math.hypot(x,z-224)<119)return stadiumHeight(x,z)
 if(z>93&&z<332&&x>=-25)return -18
 return land(x,z)
}
ground.flippedCell=flippedCell
ground.surfaceNormal=(x,z,out)=>{
 if(interior){interior.normal(x,z,out);return true}
 if(inCut(x,z)){cutHeight(x,z,out);return true}
 if(z>=-188&&z<94&&x>lip(z)+.75)return hallFloor(x,z,out)>-18.6
 if(z> -500||x<150)return false
 const y=highlandGround(x,z)
 return trailBeds.ground(x,z,y,out)>y||highlandNormal(x,z,out)
}
ground.slideAtEdge=(p,x,z)=>{if(!interior)soil.rim.slide(p,x,z)}
ground.ceiling=(x,z)=>interior?interior.ceiling(x,z):Infinity
ground.ledge=(p,d,limit)=>interior?.ledge(p,d,limit)
export const south=endOfFields,westLimit=z=>z>north?1-farX:z<=-163&&z>=-333?256:z<=-188?190:z<=-94?75:21
export function waterAt(x,z){
 if(interior)return -Infinity
 if(inSump(x,z))return poolY
 if(inBasin(x,z)||inSinkhole(x,z))return craterFloor-20
 if(z< -348){
   if(x>=40.1&&x<=77.8&&z>=-428.9&&z<=-405.1)return .42
   const bath=botanicalWater(x,z)
   if(bath!=null)return bath
   if((x-148)**2+(z+480)**2<17.95**2)return .68
   if(x>=189&&x<=221&&z>=-517&&z<=-485)return .54
   const stream=riverWater(x,z)
   if(stream!=null)return stream
   if(z>=-546&&z<=-523&&((x>=189&&x<=200.6)||(x>=209.4&&x<=221)))return 16.76
 }
 if(z>=203&&z<=245&&Math.abs(x)<=21)return -2
 if(z>=179&&z<=210&&x>8&&x<42){
   const r=Math.hypot(x,224-z),a=Math.atan2(x,224-z)
   if(a>.27&&a<1.1&&r<44.6&&r>37)return -1.56
 }
 return x>=-22&&x<=-11&&z>=-201.5&&z<=-195.5?3.88:-14
}
export function coastEdge(z,y){
 if(z>=332)return 629
 if(z>=94)return 111
 if(z<=-258)return z<=-479?472:255
 if(z<=-188)return 44
 // Include the whole viaduct and the outer edge of the Arena bend.
 // The land grid still ends at the cliff, so a fall reaches the water.
 if(z<=-118)return 46
 return z<=28?50:60
}
export function slope(x,z,out){
 if(interior)return interior.normal(x,z,out)
 const h=.06
 return out.set(ground(x-h,z)-ground(x+h,z),h*2,ground(x,z-h)-ground(x,z+h)).normalize()
}
export function groundRange(p,d,len,pad=0,contact){
 if(interior)return interior.range(p,d,len,pad,contact)
 if(Math.min(p.y,p.y+len*d.y)>134+pad&&Math.min(p.z,p.z+len*d.z)>-500)return len
 let u=0,a=p.y-pad-ground(p.x,p.z)
 if(a<-.0001)return 0
 while(u<len){
  const t=Math.min(len,u+.36),b=p.y+d.y*t-pad-ground(p.x+t*d.x,p.z+t*d.z)
  if(b<-.000001)return Math.max(0,u+(t-u)*a/(a-b))
  u=t;a=b
 }
 return len
}
