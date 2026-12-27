// Local mine survey. X runs across the face, Z runs into it.
// The map stores the lower skin. A second, solid rock skin above these
// galleries carries the ridge trail continuously into the fort.
const {abs,sin,cos,min,max}=Math
function ease(a,b,x){
 const f=min(1,max(0,(x-a)/(b-a)))
 return f*f*(3-2*f)
}
export function mineClear(s,t){
 return s>=1447&&s<1594&&t>=-110&&t<=-38
}
// The rock over both bores and the narrow return to the lift. Share
// the same tile extents and corner heights with the walk and ray tests.
export function mineRoofTiles(emit){
 function tile(x,z,w,d){
   emit(x,x+w,z,z+d,mineRock(x,z),mineRock(x+w,z),mineRock(x,z+d),mineRock(x+w,z+d))
 }
 for(let x=-23;x<13;x+=2)for(let z=0;z<63;z+=3)tile(x,z,2,3)
 for(let x=-4;x<4;x++)for(let z=63;z<82;z++)tile(x,z,1,1)
}
function crown(x,z){
 const wear=.75*cos(.37*x+.3*z)+1.28*sin(x*.54-z*.14)+1.3*sin(.22*x-.082*z)
 return 42-(1-ease(0,70,z))*(23.5-wear-2*ease(7,10,z+.52*x)-3*ease(23,26,z-.41*x))
}
// Interpolate the shoulder as the same piecewise-linear skin as the
// mine roof. Both edges share every district ground vertex.
export function mineRock(x,z){
 if(z===63){
   const u=2*Math.floor((x+1)*.5)-1
   return crown(u,z)+(crown(u+2,z)-crown(u,z))*(x-u)*.5
 }
 if((x===-23||x===13)&&z<63){
   const u=3*Math.floor(z/3)
   return crown(x,u)+(crown(x,u+3)-crown(x,u))*(z-u)/3
 }
 return crown(x,z)
}
export function mineFloor(s,t,y){
 if(!mineClear(s,t)||s<=1500)return y
 const x=t+65,z=s-1500
 if(z<=62&&x>=-22&&x<=12||
    z>=62&&z<=82&&abs(x)<=3||
    z>=82&&z<=91&&x>=-5&&x<=4)return 9
 // Match both edges of the narrow gallery roof exactly. Even a
 // centimetre of raised terrain here catches a stride on the steep
 // triangle that drops to the hidden tunnel floor below the pipe.
 if(z>=63&&z<82&&abs(x)===4)return mineRock(x,z)
 const fade=ease(-33,-23,x)*ease(22,13,x)*ease(72,63,z)
 return y+(mineRock(x,z)-y)*fade
}
