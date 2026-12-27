import {smooth} from './plains-cliff.js'
import {highRoad,wasteHeight} from './wastes-land.js'
const {min,max,abs,sin,cos,hypot}=Math

// Survey distances run down the long axis of the island. The ruts out
// of the village follow a shallow crease that becomes the bed of a wash.
// The first pale ledges break through while the field is still green.
export const extension=120
export const arid=(s,z)=>smooth(658,900,s+13*sin(z*.15)+15*cos(.056*z+.024*s))
// A second, longer fade for the dry grasses. As the ground dries the
// same windrows narrow into pockets in the lee of the banks.
export const stubbleStart=718
export function stubble(s,z){
 if(s<=stubbleStart||s>=1100)return 0
 const late=smooth(815,965+extension,s)
 const ripple=sin(.31*z+.17*s+.75*cos(.48*z))+.78*cos(.28*s-.46*z)+.44*sin(.87*s+.52*z)
 const pocket=smooth(-.46+1.64*late,1.23+.9*late,ripple)
 return smooth(stubbleStart,828,s)*smooth(1100,1070,s)*(.063*(1-smooth(849,994,s))+pocket*(.64-.28*late))
}
function station(s){return s-extension*smooth(660,888,s)}
export function wash(s){
 if(s>=1100)return highRoad(s)
 const u=station(s)
 const drift=12+6*sin((u-542)*.041)+3*sin(u*.093)+smooth(692,783,u)*(10*sin(u*.061)+5*sin(u*.117))
 return s<=1070?drift:drift+(highRoad(s)-drift)*smooth(1070,1100,s)
}
export function pasture(s,z){
 const dip=smooth(1,13,abs(z-wash(s)))
 return 7.23+.44*sin(.032*s+.04*z)+.41*cos(.051*z-.021*s)+.17*sin(.09*s+.07*z)
   +(.44+.58*sin(.048*s-.102*z))*dip
}
// Overlapping talus, two resistant sandstone beds and a narrow capstone.
// Stagger the bluffs along both sides so the ravine opens into basins.
const buttes=[
 [722,-52,35,24,6],[751,52,25,17,8],[769,-19,23,17,7],
 [790,-63,38,25,12],[807,53,32,21,11],[829,-26,25,21,14],
 [851,-61,26,17,10],[868,57,29,19,14],[884,-15,18,14,13],
 ...[
 [778,-64,39,30,23],
 [804,49,29,24,22],[808,-37,29,17,17],[826,-12,10,10,14],
 [845,-64,39,33,32],[852,47,19,14,13],[865,56,11,11,17],
 [879,-24,22,18,20],[902,49,29,23,28],[908,-63,40,26,19],
 [923,-14,18,15,12],[940,25,15,12,11],[956,-45,24,33,25],[963,55,28,23,18]
 ].map(([s,...rest])=>[s+extension,...rest])
]
export function badlands(s,z){
 if(s>=1100)return wasteHeight(s,z)
 const dist=abs(z-wash(s))
 const shelf=smooth(3.3,13,dist)
 const drift=sin(s*.24+z*.17)+.54*sin(.34*z-.46*s)+.27*cos(.65*s+.78*z)
 const phase=station(s)
 const bed=4.7+.88*sin(phase*.049)+.52*cos(z*.118+phase*.08)+.093*drift
 const banks=shelf*(3.25+1.36*sin(.133*s+z*.087)+.66*drift)
 let cliff=0
 for(const [a,b,w,d,h] of buttes){
   if(abs(s-a)>w*1.58||abs(z-b)>d*1.58)continue
   const u=(s-a)/w,v=(z-b)/d
   const r=hypot(u,v)+.062*drift+.05*sin(u*8+v*4)+.043*cos(11*v-u*6)
   const talus=.24*smooth(1.48,.68,r)
   const mass=talus+.29*smooth(.98,.76,r)+.34*smooth(.68,.48,r)+.13*smooth(.48,.37,r)
   cliff=max(cliff,mass*h)
 }
 const washBed=bed+banks+cliff*smooth(5.7,16,dist)
 return s<=1070?washBed:washBed+(wasteHeight(s,z)-washBed)*smooth(1070,1100,s)
}
