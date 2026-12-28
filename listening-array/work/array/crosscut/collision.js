import {keelMount} from './keel.js'
import {crown,highlandGround} from '../highland-plan.js'
import {random,strata} from '../highland-stone.js'

// Standing tree on the sea lip, broken trunk inland beside the dry basin.
export const snag=[-13.5,-39.4],stump=[9.9,-17.55]

// The outcrop generator consumes the same random sequence as placement.
// Running it against an empty bank keeps the collision pass independent
// of scene creation while preserving each stone's position and lean.
export function impactRocks(bank,contact){
 const rnd=random(3931),rock=strata(bank,rnd)
 for(const [x,z,w,d,amp] of [[-9.34,-.65,3.28,3.53,1.28],[13.28,.44,3.28,3.46,1.25]]){
   for(let i=0;i<28;i++){
     const X=x+rnd(-w,w),Z=z+rnd(-d,d),r=amp*(.1+1.11*rnd()**2.2)
     const depth=r*rnd(.52,1.31),h=r*rnd(.23,.93)-.34,lean=rnd(-.32,.32)
     rock(X,Z,r,depth,-1.6,h,i%5===0,false,lean)
     contact?.(X+lean*.94,Z,r*.62,depth*.62,h+.024*(h+1.6))
   }
 }
}

export function crosscutPlan(solid){
 // Summit VII is mirrored across the local X axis. The pressure door
 // is offset from the hull centre by 2.5 m.
 const y=crown-.51,ground=(x,z)=>highlandGround(202-x,z-681)-y
 const box=(l,r,b,h,n,s,flags)=>solid(202-r,202-l,y+b,y+h,n-681,s-681,flags)
 const pair=(u,v,b,h,n,s,flags)=>{
   box(2.5-v,2.5-u,b,h,n,s,flags)
   box(2.5+u,2.5+v,b,h,n,s,flags)
 }
 const step={step:true}
 // Follow the chamfered apron up to the seal and both corner lamps.
 for(const [w,z] of [[2.06,5.45],[2.85,6.15],[4.77,7.22],[5.5,8.16]])
   box(2.5-w,2.5+w,-.14,.075,z,10.87,step)
 pair(4.52,5.32,.07,.36,9.57,10.79,step)
 box(-23,23,-3,8,11.73,23)
 box(.42,4.58,-1.1,4.56,10.34,11.8)
 pair(.91,2.14,.85,1.29,10.05,10.36)
 pair(.91,2.14,2.39,2.84,10.05,10.36)
 pair(2,3.15,-.12,4.47,9.91,11.8)
 // Reserve the swept volume of the two moving inspection hoods.
 pair(2.14,3.19,.56,3.64,8.68,9.96)
 pair(3.15,6.7,-1,5.52,10.79,11.8)
 // Recessed lock, forward vane banks and the successive returns that
 // close the sides against the rock. The walkable centre stays open.
 pair(6.57,10.34,-.45,2.38,4.24,11.8)
 pair(7.49,11.37,2.38,4.84,4.24,11.8)
 pair(6.58,10.2,-.12,.54,4,4.3)
 pair(9.07,12.7,-1,5.08,5.16,11.8)
 pair(10.48,14.4,-1,5.08,3.17,11.8)
 pair(11.44,16,-1,5.08,1.63,11.8)
 pair(12.45,20,-1,5.56,-.77,11.8)
 pair(13.51,15.48,-1,5.16,-2.24,-.73)
 pair(19.9,23.9,-1,6.6,4.6,11.8)

 // The lower shutter sits closer to the ground than the opposite one.
 // Keep the undersides and track shoes solid even during a jet jump.
 box(-23,23,4.84,9,-2.98,15.6)
 pair(5.09,6.38,4.33,4.88,-.45,12.53)
 pair(5.25,6.2,4.12,4.36,4.41,5.47)
 pair(2.85,3.94,4.59,4.88,-1.45,9.69)
 for(const z of [-.43,6.64]){
   box(-1.59,-.28,4.24,4.84,z,z+.8)
   box(5.28,6.59,4.24,4.84,z+.9,z+1.7)
 }
 box(-25,1,5.56,9.98,-6.5,-2.94)
 box(-24,1,6.64,9.46,-9.42,-6.43)
 box(-3.65,5.83,5.18,8.2,-9.92,-2.96)
 box(5.83,13.8,4.35,8.82,-8.24,-2.96)
 box(5.83,13.8,5.39,8.14,-11.01,-8.21)
 box(13.8,25,5.1,9.75,-8.87,-2.96)
 // High sections of the two converging blades for upward shots.
 for(const section of [
   [-19,18,8.57,21,-16.5,12],[-11.8,20,9.46,19.47,-23,-16.5],
   [-6.9,20.8,9.73,18.67,-29,-23],[-2.89,21.2,10.6,17.74,-37,-29],
   [2.1,21.22,11.35,17.34,-45,-37],[5.91,20.53,12.37,16.83,-52,-45],
   [9.48,19.98,13.52,16.47,-59,-52],[13.38,19.45,14.59,16.16,-65,-59]
 ])box(...section)

 // Underslung II forms a shallow, walkable lip below the crumbling
 // turf. The seam narrows into two separate tips over the drop.
 const {scale,lipY,lipZ}=keelMount
 const height=h=>lipY+(h-lipY)*scale
 const depth=z=>lipZ+(z-lipZ)*scale
 const keelBox=(l,r,b,h,n,s,flags)=>box(l*scale,r*scale,height(b),height(h),depth(n),depth(s),flags)
 // Match the two creased top plates and the shallow central fold in
 // keel.js. Store each plane in unscaled local (X, depth, elevation).
 const faces=[]
 function fold(a,b,c,d){
   for(const [p,q] of [[b,c],[c,d]]){
     const u=p[0]-a[0],v=p[1]-a[1],r=q[0]-a[0],s=q[1]-a[1]
     const det=u*s-v*r
     faces.push([a,s/det,-r/det,-v/det,u/det,p[2]-a[2],q[2]-a[2]])
   }
 }
 const mid=-5.65+6.73*.49
 for(const [outer,inner,f] of [[-22.4,-5.65,.692],[17.72,1.08,.512]]){
   const ridge=outer+(inner-outer)*f
   const peak=[ridge,40.83,-.45],nose=[ridge,49.83,-1.82],root=[inner,39.82,-.54]
   fold([outer*.965,39.37,-.48],peak,nose,[outer,46.31,-1.16])
   fold(peak,root,[inner,46.92,-1.07],nose)
   fold(root,[mid,40.83,-.46],[mid,46.68,-1.28],[inner,39.82+7.1*.852,-.54-.53*.852])
 }
 const lip={step:true,continuousTop:true,incline:(x,z)=>{
   const X=(202-x)/scale,D=40.41+(lipZ-681-z)/scale
   if(D<39.37)return y+lipY
   // At the edges the capsule may extend just past a triangular face.
   // Continue the closest plane there instead of dropping to a box top.
   let best=-Infinity,h=lipY
   for(const [a,ux,uz,vx,vz,du,dv] of faces){
     const dx=X-a[0],dz=D-a[1],u=dx*ux+dz*uz,v=dx*vx+dz*vz
     const edge=Math.min(u,v,1-u-v)
     if(edge>best){best=edge;h=a[2]+u*du+v*dv}
     if(edge>=0)break
   }
   return y+height(Math.min(-.45,h))
 }}
 keelBox(-22.1,17.42,-6,-.45,-47.52,-30.12,lip)
 for(const [l,r,ridge] of [[-22.1,-5.65,-10.81],[1.08,17.42,9.2]]){
   for(let j=0;j<4;j++){
     const a=(j+.5)/4
     keelBox(l+(ridge-l)*a,r+(ridge-r)*a,-5,-.48,-48.4-.85*j,-47.5-.85*j,lip)
   }
 }
 keelBox(-13.42,13.44,-17,-5.9,-46.42,-33.2)
 keelBox(-10.98,-1.34,-22,-5.9,-48.35,-39.6)
 keelBox(2.04,12.2,-28,-5.9,-48.35,-39.6)
 keelBox(4.12,8.83,-39,-27.93,-48.35,-44.3)

 for(const [x,z,dx,r,h] of [[...snag,-.1,.53,4.17],[...stump,-.12,.52,1.04]]){
   const b=ground(x,z)
   box(x+dx-r,x+dx+r,b-.55,b+h,z-r,z+r,{tree:true})
 }
 impactRocks({tri(){},quad(){}},(x,z,w,d,h)=>{
   if(h-ground(x,z)>.095)box(x-w,x+w,-1.6,h,z-d,z+d,step)
 })
}
