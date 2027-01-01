import {stripCollider} from '../badlands.js'
import {bays,roofY,trenchY,campX,campZ,line,backfill} from './plan.js'
import {plainY} from '../wastes-land.js'

// Dressing and collisions share the floor origins of the cutouts.
const site=kind=>bays.find(b=>b.kind===kind).origin
export const campSites={
 stores:site('stores'),workshop:site('workshop'),
 bunks:site('bunks'),signals:site('signals'),water:site('water'),
 // Bay-local x, z and yaw. Keep the prop and its footprint together.
 dish:[-2.42,-.43,-.08],operator:[1.79,-1.32,-.41],radioStack:[2.19,-2.87,-.16],
 messCrates:[[2.82,-1.27,-.15],[2.73,-.53,-.44]],
 // The short bays keep their cases on alternating sides of the opening.
 forwardCases:[[-86,1],[-58,-1],[-49,1],[1,-1],[51,1],[78,-1]].map(([z,s])=>({
   origin:bays.find(b=>b.z===z).origin,x:1.57*s,angle:.11*s,stack:z%2!==0
 })),
 cargo:[
   ['bunks',-1.15,0,.56,.14],['bunks',-1.99,0,.47,.046],['bunks',-1.79,.48,.49,-.07,0xb2612a],
   ['bunks',-2.89,0,.571,-1.51],
   ['signals',2.32,0,-4.24,.07],['signals',2.09,0,-3.56,-.15],
   ['water',1.29,0,-4.19,-.28],['water',1.61,.48,-4.21,.054,0xa6501a],
   ['water',2.04,0,-4.31,.04],['water',2.28,0,-4.89,.08],
 ]
}

// Slice along the longer axis of the rotated footprint. A single box
// around each wall would block much of the doorway or the aisle.
function frame(solid,[ox,oy,oz,yaw]){
 const {sin,cos,abs}=Math
 const c=cos(yaw),s=sin(yaw)
 const swap=(l,r,b,t,n,f,flags)=>solid(n,f,b,t,l,r,flags)
 return (x,z,w,d,h,b=0,angle=0,flags)=>{
   const X=ox+c*x+s*z,Z=oz+c*z-s*x
   const a=cos(yaw+angle),m=sin(yaw+angle)
   const wide=abs(a)*w+abs(m)*d>abs(m)*w+abs(a)*d
   const corner=(u,v)=>{
     const l=X+a*u+m*v,r=Z+a*v-m*u
     return wide?[r,0,l]:[l,0,r]
   }
   const shape=[corner(-w/2,-d/2),corner(w/2,-d/2),corner(w/2,d/2),corner(-w/2,d/2)]
   stripCollider(wide?swap:solid,shape,oy+b,oy+h,.46,flags)
 }
}

export function campSolids(solid){
 const bunks=frame(solid,campSites.bunks),signals=frame(solid,campSites.signals)
 const water=frame(solid,campSites.water)
 const low={cameraPass:true}
 for(const bay of bays){
   const {front:x,z,half,depth,ceiling}=bay
   const side=half-.55,back=x+depth,outer=back+backfill
   // The earth behind the frame closes the short diagonal transition
   // from the lowered rows to the surrounding undisturbed ground.
   for(const s of [-1,1]){
     const a=z+s*(side-.32),b=z+s*(half+1)
     solid(x-.14,outer,trenchY-.05,0,Math.min(a,b),Math.max(a,b),{bridge:true})
   }
   solid(back,outer,trenchY-.05,0,z-side,z+side)
   // Follow the last displaced terrain row around bends. At the exact
   // join, let the roof win rounding ties with the buried vertical face.
   const drift=Math.max(0,line(z-half-1)-bay.x,line(z+half+1)-bay.x)
   solid(x-.16,back+1.53+drift,trenchY+ceiling-.19,.95,z-half-1,z+half+1,{
     bridge:true,continuousTop:true,
     incline:(X,Z)=>plainY+roofY(bay,X-campX-z,campZ-Z-x)+1e-6
   })
 }
 for(const s of [-1,1])bunks(s*1.845,-3.49,.93,6.84,.55,0,0,low)

 // Folding tables, screen and receiver, operator's chair, dish and cases.
 signals(.18,-2.065,2.86,.78,.84,0,0,low)
 signals(-.57,-2.08,1.04,.55,1.53,.84)
 signals(.88,-2.13,1.2,.36,1.51,.84)
 const [cx,cz,ca]=campSites.operator,[sx,sz,sa]=campSites.radioStack
 signals(cx+.22*Math.sin(ca),cz+.22*Math.cos(ca),.64,.74,.93,0,ca,low)
 const [dx,dz,da]=campSites.dish
 signals(dx,dz,.76,.5,1.62,0,da)
 signals(sx,sz,.71,.45,1.42,0,sa)
 signals(1.95,-2.28,.56,.35,.39,0,-.17,low)

 water(-2.08,-1.84,1.86,1.02,1.76)
 water(.04,-2.52,1.96,.89,.92,0,0,low)
 water(-2.78,-1.02,.49,.49,.49,0,0,low)
 for(const [x,z,a] of campSites.messCrates)water(x,z,.49,.49,.49,0,a,low)
 for(const name of ['stores','workshop']){
   const station=frame(solid,campSites[name])
   for(const side of [-1,1]){
     const rack=name==='stores'||side===1
     station(side*2.28,-3.64,1.04,3.84,rack?1.92:.89)
   }
 }
 for(const {origin,x,angle,stack} of campSites.forwardCases)
   frame(solid,origin)(x,.471,.72,.52,stack?.97:.48,0,angle,low)
 const frames={bunks,signals,water}
 for(const [name,x,y,z,a] of campSites.cargo)frames[name](x,z,.72,.52,y+.48,y,a,low)
}
