// The lane enters from the east (+X). Keep a second open route along
// the south of the plots, all the way out to the rim of the headland.
export const homes=[
 [-419,-5,'S','ruin',511],
 [-435,21,'N','occupied',361],
 [-451,23,'N','empty',592],
 [-466,22,'N','ruin',657],
 [-480,20,'N','empty',357],
 [-498,23,'E','ruin',242],
 [-439,-19,'E','empty',917],
 [-457,-24,'S','ruin',237],
 [-477,-1,'S','empty',887],
 [-491,-4,'S','empty',564],
 [-506,0,'E','occupied',181],
 [-445,43,'N','ruin',212],
 [-473,42,'E','empty',18]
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
   max(abs(z-15.9)-.65,abs(x+419)-7.7),
   max(side-2.8,abs(x+462)-44),
   hypot((x+451)*.56,z-9)-6.7,
   max(abs(z-30.8-.75*sin(x*.21))-1.48,abs(x+456)-29),
   max(abs(x+428+sin(.28*z))-1.32,abs(z-21)-11),
   max(abs(x+486-.68*cos(z*.28))-1.45,abs(z-19)-12),
   max(abs(x+437.7+.81*cos(z*.16))-1.62,abs(z+3)-12),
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
