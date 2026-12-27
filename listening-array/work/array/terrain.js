import {poolY,inSump} from './quay-plan.js'
import {craterFloor,inBasin} from './wastes-land.js'
import {farX,north,south as endOfFields} from './plains-plan.js'
import {ground as land,coastEdge as lip,flippedCell} from './heights.js'
import {stadiumHeight} from './tide-stadium.js'
import {botanicalWater} from './botanical.js'
import {bluffHeight} from './bluff-plan.js'
import {riverWater} from './river-plan.js'
import {highlandGround,highlandWater} from './highland-plan.js'
// The lagoon and its fields share a walk surface with the rendered grid.
export function ground(x,z){
 if(z<=-500)return Math.max(bluffHeight(x,z),highlandGround(x,z))
 if(z<=-268)return bluffHeight(x,z)
 if(z< -259&&x> -45)return -18.6
 if(z>=112&&z<940&&x> -110&&Math.hypot(x,z-224)<119)return stadiumHeight(x,z)
 if(z>93&&z<332&&x>=-25)return -18
 return land(x,z)
}
ground.flippedCell=flippedCell
export const south=endOfFields,westLimit=z=>z>north?1-farX:z<=-188?190:z<=-94?75:21
export function waterAt(x,z){
 if(inSump(x,z))return poolY
 if(inBasin(x,z))return craterFloor-20
 if(z< -348){
   if(x>=40.1&&x<=77.8&&z>=-428.9&&z<=-405.1)return .42
   const bath=botanicalWater(x,z)
   if(bath!=null)return bath
   if((x-148)**2+(z+480)**2<17.95**2)return .68
   if(x>=189&&x<=221&&z>=-517&&z<=-485)return .54
   const stream=riverWater(x,z)??highlandWater(x,z)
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
 if(z<=-155&&y>11.6)return 26
 return lip(z)
}
export function slope(x,z,out){
 const h=.06
 return out.set(ground(x-h,z)-ground(x+h,z),h*2,ground(x,z-h)-ground(x,z+h)).normalize()
}
export function groundRange(p,d,len,pad=0){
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

