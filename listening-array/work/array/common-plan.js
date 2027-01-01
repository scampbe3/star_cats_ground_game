import {marketX} from './market-rail-plan.js'
import {townX} from './plains-bend.js'

// The lane enters from the east (+X). Keep a second open route along
// the south of the plots, all the way out to the rim of the headland.
// The platform and the two plank crossings share the same track centre.
export const railZ=marketX-townX
// [x, z, working] in the town frame, shared by the poles and ground lighting.
export const streetLights=[
 [-414,15.4,false],[-433,7.5,true],[-442,15.1,true],[-462,14.6,false],
 [-472.5,7.2,true],[-484,15.3,false],[-502,5.8,true],[-430,36.1,false],
 [-475,-12,false],[-441,-13,true]
]
export const homes=[
 [-419,-6.8,'S','ruin',511],
 [-435,21,'N','occupied',361],
 [-451,23,'N','occupied',592],
 [-466,22,'N','ruin',657],
 [-480,20,'N','empty',357],
 [-498,23,'E','ruin',242],
 [-439,-19,'E','occupied',917],
 [-457,-24,'S','ruin',237],
 [-478,-3.2,'S','occupied',887],
 [-491,-4,'S','empty',564],
 [-506,0,'E','occupied',181],
 [-445,43,'N','ruin',212],
 [-473,42,'E','occupied',18]
]
const {sin,cos,abs,min,max,hypot}=Math
function fade(span,t){
 const v=min(1,max(0,t/span))
 return v*v*(3-2*v)
}
// Zero on open grass. Worn branches from the main track split round
// the well, with shorter lanes to the market, houses and back gardens.
export function yard(x,z){
 if(x> -393||x< -531||z< -34||z>56)return 0
 const side=abs(z-10.35-.95*sin(x*.124))
 const rough=.19*sin(z*1.32+x*.54)+.17*cos(x*1.79+z*.55)
 let path=min(
   // Aprons and turns to the water works, clinic, garage and rear market.
   max(abs(x+418)-12,abs(z+21.25)-10.6),
   max(abs(x+496)-11.2,abs(z+21.5)-10),
   max(abs(x+510)-13,abs(z-42)-9.25),
   max(abs(x+456)-10.9,abs(z+13.38)-3.7),
   max(abs(x+411)-1.46,abs(z+2)-15),
   max(abs(x+495.5)-1.37,abs(z+10.2)-4.2),
   max(abs(x+502)-8.4,abs(z+9.6)-1.37),
   max(abs(x+509)-1.59,abs(z-9.4)-21),
   max(abs(x+518.4)-1.84,abs(z-30.8)-5.7),
   max(abs(x+498)-20.85,abs(z-30.8)-1.59),
   max(abs(z-15.9)-.65,abs(x+419)-7.7),
   max(side-2.8,abs(x+462)-44),
   hypot((x+451)*.56,z-9.55)-6.7,
   // The path beside the track widens at the buffer stop and continues
   // round the end of the line to the short boarding stairs.
   max(abs(x+434)-37.5,abs(z-railZ)-3.75),
   max(abs(x+452)-18.5,abs(z-6.6)-1.23),
   max(abs(x+470)-2.03,abs(z-.36)-5.66),
   max(abs(z-30.8-.75*sin(x*.21))-1.48,abs(x+456)-29),
   max(abs(x+428+sin(.28*z))-1.32,abs(z-21)-11),
   max(abs(x+486-.68*cos(z*.28))-1.45,abs(z-19)-12),
   max(abs(x+437.7-.24*cos(z*.16))-1.62,abs(z+3)-12),
   max(abs(x+470-.48*sin(.28*z))-1.45,abs(z+3)-13),
   max(abs(x+455.5)-11.8,abs(z+4)-7.95))
 for(const [a,b,face,condition] of homes){
   const u=x-a,v=z-b
   const reach=(face==='N'?-v:face==='S'?v:u)
   const along=face==='E'?v:u
   const d=max(abs(along)-4.6,abs(reach)-3.6)
   path=min(path,d+(condition==='ruin'?1.09:0),max(abs(along)-1.19,abs(reach-4)-5))
 }
 return fade(2,1.65-path-rough)
}
// A few strips are still tended between the flume and the south lane.
export function plot(x,z){
 return fade(1.1,min(7.2-abs(x+419),5.7-abs(z-22.2)))
}
export function farmTurf(x,z){
 const furrow=z*.188+.024*x+.42*sin(.11*x+.025*z)
 return .5+.5*sin(furrow+.79*sin(.62*furrow+.033*x))
}
