// Plan coordinates keep the original westbound survey: stations, track,
// houses and planting are authored once. From the three pines the track
// rounds a quarter circle, then continues due south beside the arena.
// The inner shore is clear of the grandstand, even at the closest point.
const bend=108,straight=244,radius=132,arc=Math.PI/2
// The eastern trail makes a second turn. Downstream stations share
// a rigid frame, so the fort, road and bridge spans retain their dimensions.
const cx=100,cz=721,R=211,s0=700,s1=1010
export const offsetX=cx+R,offsetZ=cz-s1
export const downstream=(x,z)=>z>=cz||x>=32&&z>=320
// Long Common keeps its own rigid frame on the wider pasture. The
// downstream mine, bridges and fort stay in the original survey.
export const townX=-274,townZ=-32
export const onTown=(x,z)=>[townX+z,townZ-x]
export const turn=x=>arc*Math.min(1,Math.max(0,(-x-bend)/(straight-bend)))
// Let the long outside shoulder start its turn before the centre of
// the track. Swing its north-facing sections toward open sea as they
// round the corner, avoiding a square headland next to the promenade.
// The two linear projections invert exactly for terrain sampling.
const toe=48,run=bend-toe,side=.80
function outward(x,z){
 if(z>=0||x>=-toe)return [x,z]
 const X=x+z*side*Math.min(1,(-x-toe)/run)
 return [X,z*(1-.40*Math.min(1,(-X-toe)/118))]
}
export function onPlains(x,z){
 if(x>=-bend)return outward(x,z)
 if(x<=-s1)return [z+offsetX,offsetZ-x]
 if(x<=-s0){
   const a=arc*(-x-s0)/(s1-s0)
   return [cx+(R+z)*Math.sin(a),cz-(R+z)*Math.cos(a)]
 }
 if(x<=-632)return [cx-x-s0,cz-R-z]
 if(x<=-straight)return [z-bend-radius,radius-straight-x]
 const a=turn(x),r=radius-z
 return outward(-bend-r*Math.sin(a),radius-r*Math.cos(a))
}
export function survey(x,z){
 if(z<0&&x< -toe){
   z/=1-.40*Math.min(1,(-x-toe)/118)
   x=x<=-bend+z*side?x-z*side:(x+toe)/(1-z*side/run)-toe
 }
 if(z>=cz)return [offsetZ-z,x-offsetX]
 if(downstream(x,z)){
   if(x<=cx)return [-s0+cx-x,cz-R-z]
   return [-s0-Math.atan2(x-cx,cz-z)*(s1-s0)/arc,Math.hypot(x-cx,cz-z)-R]
 }
 if(z>=radius)return [radius-straight-z,x+bend+radius]
 if(x>=-bend)return [x,z]
 const u=-x-bend,v=radius-z
 return [-bend-Math.atan2(u,v)*(straight-bend)/arc,radius-Math.sqrt(u*u+v*v)]
}
// Follow the diagonal of the exposed scarp under the fort breach, so
// the rock meets the remaining wall without a row of triangular spikes.
export function turnedCell(i,j){
 if(j>=cz){
   const t=i-offsetX
   if(t>=-3&&t<11&&Math.abs(j-offsetZ+t-1652)<4)return false
   return true
 }
 return i< -bend&&j>=radius
}

export function villageCollider(solid){
 return (l,r,b,t,n,s,flags)=>{
   const slope=flags?.incline
   if(slope)flags={...flags,incline:(x,z)=>slope(townZ-z,x-townX)}
   solid(n+townX,s+townX,b,t,townZ-r,townZ-l,flags)
 }
}
