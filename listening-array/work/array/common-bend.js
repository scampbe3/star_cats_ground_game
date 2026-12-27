// One continuous pasture around the stadium. X,Z in world metres.
import {smooth} from './plains-cliff.js'
import {townX,townZ,survey,downstream} from './plains-bend.js'
import {wash} from './badlands-plan.js'
const {sin,cos,max,min,hypot,abs,exp}=Math
export const pastureEast=630
const mix=(a,b,t)=>a+(b-a)*t
const softMin=(a,b,w)=>min(a,b)-.25*w*max(0,1-abs(a-b)/w)**2
// An inner arc centred on the stadium, continuing into the south inlet.
// The last few metres at the stair are surveyed separately.
const fray=(X,Z)=>1.28*sin(.147*X+.079*Z)+.77*cos(.227*Z-.151*X)+.45*sin(.468*X+.54*Z)
export function rim(X,Z){
 const D=Z-224
 const fan=smooth(6,126,-X)
 const arc=hypot(min(X,0),D)-131-11*fan-.0021*max(0,X)**2
 const near=arc+fray(X,Z)*smooth(7,41,abs(X))
 // Broad outer sweep. The meadow is widest at the village, with two
 // long fields between its lanes and the outside edge of the island.
 const west=X+347+110*smooth(117,398,Z)+4.5*sin(.038*Z)+1.4*cos(.092*Z)+fray(X,Z)
 // Close the old south exit with a broad elliptical headland. The trail
 // now leaves the pasture on the east side of the arena junction.
 const curve=(1-hypot(min(0,X+238)/219,max(0,Z-418)/246))*229
 const end=curve+1.8*cos(X*.087)+fray(X,Z)-22*smooth(-238,-3,X)+23*smooth(0,120,X)
 const bank=mix(west,end,smooth(405,482,Z))
 return softMin(near,bank,40)
}
export function weight(X,Z){
 if(Z<57||Z>=721||X>pastureEast)return 0
 if(X> -25&&Z<332)return 0
 if(downstream(X,Z))return smooth(812,655,-survey(X,Z)[0])
 const bay=smooth(-221,-155,X)*smooth(-25,-48,X)*smooth(57,88,Z)
 return max(smooth(118,202,Z),bay)
}
export const junction=500
export function spurX(Z){
 const a=Z-393
 return smooth(393,408,Z)*(2.3*sin(a*.091)+1.4*sin(.047*a))*smooth(500,486,Z)
}
export function roadZ(X){
 return junction+36*smooth(-20,-203,X)+(2.65*sin(.056*X)+1.53*sin(.103*X))*smooth(-203,-176,X)
}
export function bendDistance(X,Z){
 if(Z<382)return 1e3
 const spur=hypot(X-spurX(Z),max(393-Z,Z-junction,0))
 const [s,t]=X>=32?survey(X,Z):[0,0]
 const east=X>=32?abs(mix(510-roadZ(X),wash(-s),smooth(637,700,-s))-t):hypot(max(-203-X,0),Z-roadZ(X))
 const arc=X<-203&&Z>474?abs(hypot(X+203,Z-474)-62):1e3
 return min(spur,east,arc)
}
const hill=(X,Z,x,z,rx,rz)=>exp(-(((X-x)/rx)**2+((Z-z)/rz)**2))
export function pastureHeight(X,Z,edge,landing){
 if(edge< -5)return -18
 const v=townZ-Z,w=X-townX
 const pad=smooth(394,404,-v)*smooth(539,524,-v)*smooth(-49,-33,w)*smooth(70,54,w)
 const field=7.45+.19*sin(.024*v-.017*w)+.11*cos(.053*w+.016*v)+.036*sin(.12*v+.095*w)
 const knolls=4.3*hill(X,Z,-361,324,36,43)+3.1*hill(X,Z,-78,563,40,24)
 const y=7.45+(field-7.45+knolls)*(1-pad)
 // The coast pass adds the two limestone courses after grading the plain.
 // Maintain the 60-tread north profile beneath the stairs.
 let land=-18+(18+y)*smooth(-3.3,10.5,edge)
 if(Z>=334&&abs(X)<34){
   const d=abs(X),s=smooth(4.3,29,d)
   const terrain=Z<394?landing(-max(-8,min(8,X)),max(55,min(93,448-Z))):6.55
   const bank=-18+(terrain+18)*smooth(351,357,Z)
   land=mix(bank,land,max(s,smooth(393,423,Z)))
 }
 return land
}


