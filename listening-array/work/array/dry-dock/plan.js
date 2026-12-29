// Local +Z faces the inspection deck. The test chamber is isolated above
// the exterior, so every collider uses the same translation as the art.
export const dockX=414,dockY=210,dockZ=-750
// Both banks use the same well profiles and leave an uninterrupted service
// deck under the four feet. The two center approaches stay on the gate axis.
const nearPits=[
 [[-1.64,5.97],[-5.6,5.62],[-8.48,5.3],[-13,5.82],[-17.94,6.76],[-19.8,9.1],[-19.65,12.32],[-16.9,16.84],[-11.37,20.65],[-2.78,24.4]],
 [[1.64,5.97],[5.47,5.77],[10.3,5.48],[20.8,6.1],[24.5,7.28],[26.4,10.04],[26.3,12.58],[22.43,16.5],[13.9,21.15],[2.76,24.9]]
]
export const pits=[...nearPits,...nearPits.map(poly=>poly.map(([x,z])=>[x,-z]))]
export const pitEnd=Math.max(...nearPits.flat().map(p=>p[1]))
export const pitBed=pitEnd+1.5
export const pitHalfWidth=Math.max(...nearPits.flat().map(([x])=>Math.abs(x)))+1.5
// Only the room perimeter grows. The machinery and working heights stay
// at their original scale, including the centerline of the far door.
export const expansion=1.4*1.3
export const wallX=x=>x*expansion,wallZ=z=>5+(z-5)*expansion
const onWall=([x,z,...rest])=>[wallX(x),wallZ(z),...rest]
export const rearGate=[-.34,wallZ(-16.1),0,.87],sideGate=onWall([21.94,-8.25,-.68,1.24])
export const pumpBase=onWall([-14.1,-13.78,.46])
export const ribFeet=[[-18.5,-11.02],[-3.94,-17.41],[6.8,-17.15],[17.15,-13.76]].map(onWall)
export const outline=[[-20.5,4.7],[-21.7,-6.2],[-18.7,-12.8],[-13.6,-16.65],[-5,-18.45],[4,-18.55],[13.9,-16.85],[20.2,-13.5],[26.1,-8.08],[28,4.3],[26.2,10.3],[20.7,15],[14.2,19.7],[11.2,22.8],[10.6,37.5],[-12,37.5],[-12,22.1],[-14.9,17.4],[-17.9,13.2],[-19.7,9.6]].map(onWall)
export const armoredWalls=[3,4,5,6,10,11,12,13,15,16,17,18]
export const rearLimit=wallZ(-21),spawnWall=wallZ(27.8)
export const deckLeft=wallX(-23),deckRight=wallX(29),deckEnd=wallZ(38)
// Inner faces of the two service piers. The left pier carries the ram.
export const piers=[
 [wallX(-22),wallX(-17.3),14,wallZ(1.3),wallZ(8.9)],
 [wallX(25.2),deckRight,15,wallZ(.95),wallZ(5.4)]
]
export const vaultX=wallX(3.5),vaultZ=wallZ(8.45)
export const shoes=[[-12.52,15.74,4.5,1.07,.09]]
 .map(([x,z,w,h,yaw])=>[wallX(x),wallZ(z),w*expansion,h,yaw])
// Transform the wall fitting into ship coordinates so the shaft and its
// collision share the same line from the fixed socket to the service pier.
export const shipX=4.27,shipYaw=-.125,ramWall=onWall([-15.5,3.72])
export const roofHeight=19.84,domeRadius=24.48,domeDrop=3.8
export const domeCurve=domeDrop/(domeRadius*domeRadius)
export const glassLift=r=>domeCurve*r*r-domeDrop
export const socket=[(279-830)/39.3,2.23]
const dx=ramWall[0]-shipX,dz=ramWall[1],cs=Math.cos(shipYaw),sn=Math.sin(shipYaw)
export const flange=[dx*cs-dz*sn,dx*sn+dz*cs]
export const ramLength=Math.hypot(flange[0]-socket[0],flange[1]-socket[1])
export const ramAxis=flange.map((v,i)=>(v-socket[i])/ramLength)
// Local +Z on the press runs from the wall toward the occupied nozzle.
export const ramHeight=7.59,ramYaw=Math.atan2(-ramAxis[0],-ramAxis[1])
// Back, front, half-width and half-height at each step of the press.
export const ramStages=[
 [-4.16,-1.44,3.81,3.35],[-1.44,1.62,3.43,3.07],
 [1.62,4.58,2.96,2.59],[4.58,6.62,2.21,2.15],[6.62,8.52,1.46,1.46]
]
export const ramRod=.53,ramSleeve=.724,sleeveStart=4.68
// Two transverse pairs, equally spaced about the keel. Lay out the feet
// in ship space so both rows follow the hull's yaw without any stagger.
export const keelY=5.43
export const saddleY=keelY-.086 // bottom of the two layers of belly armor
export const keelFeet=[-8.9,4.24].flatMap(x=>[[x,1.28],[x,-1.28]])
export const supports=keelFeet.map(([x,z])=>[shipX+cs*x+sn*z,cs*z-sn*x])
export const stand={x:-20.2,z:-28,halfDepth:1.21}
// Service equipment is laid out in deck space. Local +Z is the working
// face. The footprint includes the skid or cradle at floor level.
const sizes={
 cells:[5.2,2.24,3.96],fins:[5.8,2.4,4.56],drive:[3,4.16,2.81],
 case:[2.24,1.54,1.12],stack:[2.24,1.54,2.08],winch:[4.65,2.16,3.48]
}
function station(kind,x,z,yaw){
 const [w,d,h]=sizes[kind]
 return {kind,x,z,yaw,w,d,h}
}
export const stations=[
 // The hydraulic plant and far bulkhead.
 station('drive',-33.1,-16.6,1.29),station('case',-32.4,-12.65,1.51),
 station('cells',-14.75,-32.7,.21),station('stack',-10.44,-32.84,.21),
 station('case',-11.2,-30.77,-.06),
 station('stack',7.34,-33.72,-.13),station('case',9.98,-33.06,-.13),
 station('fins',19.75,-32.12,-.16),
 // Leave the mouth of the side gate open on both sides.
 station('cells',44.6,-10.92,-1.41),station('case',43.36,-6.74,-1.17),
 station('winch',44.12,1.29,-1.57),
 station('drive',41.12,13.86,-2.39),station('stack',31.53,21.98,-2.54),
 // Stores flanking the entry, then the return aisle under the ram.
 station('fins',16.46,40.32,-1.58),station('case',13.35,37.62,-1.96),
 station('case',13.4,40.29,-1.54),
 station('cells',-18.7,40.37,1.57),
 station('stack',-19.48,31.08,2.09),station('case',-20.95,28.87,2.09),
 station('fins',-29.24,17.35,2.13),station('drive',-27.52,11.65,1.88),
 station('winch',-34.37,-7.44,1.68),station('stack',-31.44,-9.24,1.17)
]
// Mirror the bases in their wells. The tips follow the yawed hull, with
// separate work points so the two torches never meet under the keel.
const setback=3.25
export const welders=[
 [[-5.1,-3.3,7.1+setback],[-9.45,2.63,4.4+setback],[-8.43,3.66,1.36],[-7.85,5.23,.24],.39,-1],
 [[7.48,-3.3,10.8+setback],[10.67,2.46,7.72+setback],[15.22,5.19,4.7],[16.78,7.2,3.08],.47,1],
 [[-5.1,-3.3,-7.1-setback],[-9.45,2.63,-4.4-setback],[-7.55,3.69,-4.4],[-6.7,5.34,-3.05],.39,1],
 [[7.48,-3.3,-10.8-setback],[10.67,2.46,-7.72-setback],[16.05,5.3,-4.3],[17.8,7.04,-2.2],.47,-1]
]
const {min,max,cos,sin,ceil,hypot}=Math

// Each outline has a single interval along Z at a given X.
function span(poly,x){
 let n=Infinity,s=-Infinity
 for(let j=0;j<poly.length;j++){
   const [a,u]=poly[j],[b,v]=poly[(j+1)%poly.length]
   if(a===b||x<min(a,b)||x>max(a,b))continue
   const z=u+(v-u)*(x-a)/(b-a)
   n=min(n,z);s=max(s,z)
 }
 return [n,s]
}
export function inPit(x,z){
 const [n,s]=span(nearPits[x<0?0:1],x)
 const distance=Math.abs(z)
 return distance>n&&distance<s
}
function slices(poly,pitch,emit){
 const cuts=poly.map(p=>p[0]).sort((a,b)=>a-b)
 for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i],count=ceil((b-a)/pitch)
   for(let j=0;j<count;j++){
     const l=a+(b-a)*j/count,r=a+(b-a)*(j+1)/count
     emit(l,r,...span(poly,(l+r)/2))
   }
 }
}

// The glass bows below the ceiling. A shallow ray can cross it twice
// without reaching the flat roof. Use the first intersection or leave
// the outer ceiling box to handle the ray normally.
function roofRange(p,d,limit,pad){
 const y=dockY+roofHeight-pad
 if(p.y>y||p.y+max(0,d.y*limit)<y-domeDrop)return
 const x=p.x-dockX-shipX,z=p.z-dockZ
 // Vertical gap along the ray is a*t*t - b*t + c.
 const a=domeCurve*(d.x*d.x+d.z*d.z)
 const b=d.y-2*domeCurve*(x*d.x+z*d.z)
 const c=y-domeDrop-p.y+domeCurve*(x*x+z*z)
 if(c<=0)return 0
 const disc=b*b-4*a*c
 if(b<=0||disc<0)return
 // This form also handles a vertical ray (a = 0).
 const t=2*c/(b+Math.sqrt(disc))
 if(t<limit&&p.y+t*d.y<=y)return t
}

export function dryDockPlan(solid){
 const block=(l,r,b,h,n,s,flags)=>solid(dockX+l,dockX+r,dockY+b,dockY+h,dockZ+n,dockZ+s,flags)
 // Cut both banks in the same pass. Each slice leaves two outer aprons
 // and one solid strip between the reflected inner rims.
 const slab=(l,r,n,s)=>block(l,r,-8.1,0,n,s)
 slab(deckLeft,deckRight,rearLimit,-pitEnd)
 slab(deckLeft,deckRight,pitEnd,spawnWall)
 let left=deckLeft
 for(const pit of nearPits){
   const xs=pit.map(p=>p[0])
   slab(left,min(...xs),-pitEnd,pitEnd)
   slices(pit,.17,(l,r,n,s)=>{
     slab(l,r,-pitEnd,-s)
     slab(l,r,-n,n)
     slab(l,r,s,pitEnd)
   })
   left=max(...xs)
 }
 slab(left,deckRight,-pitEnd,pitEnd)
 block(-pitHalfWidth,pitHalfWidth,-8.05,-7.75,-pitBed,pitBed)

 // The plinth steps out along the perimeter. Close off the starting apron.
 const toe=outline.map(([x,z],i)=>{
   const u=x-vaultX,v=z-vaultZ
   // Wall cladding keeps its original thickness as the perimeter grows.
   if(armoredWalls.includes(i)||armoredWalls.includes(i-1)){
     const inset=1.08/hypot(u,v)
     return [x-u*inset,z-v*inset]
   }
   return [vaultX+u*.962,vaultZ+v*(z<0?.968:.953)]
 })
 slices(toe,.52,(l,r,n,s)=>{
   block(l,r,0,20,rearLimit,n)
   block(l,r,0,20,min(s,spawnWall),deckEnd)
 })
 block(deckLeft,min(...toe.map(p=>p[0])),0,20,rearLimit,deckEnd)
 block(max(...toe.map(p=>p[0])),deckRight,0,20,rearLimit,deckEnd)
 block(deckLeft,deckRight,roofHeight,roofHeight+1,rearLimit,deckEnd,{rayRange:roofRange})
 for(const [l,r,h,n,s] of piers)block(l,r,0,h,n,s)
 for(const [x,z] of ribFeet){
   block(x-1.34,x+1.34,0,10,z-.79,z+1.02)
 }

 function angled(x,z,yaw,l,r,n,s,h,base=0){
   const c=cos(yaw),t=sin(yaw)
   const rim=[[l,n],[r,n],[r,s],[l,s]].map(([a,b])=>[x+a*c+b*t,z+b*c-a*t])
   slices(rim,.3,(a,b,u,v)=>block(a,b,base,h,u,v))
 }
 for(const [x,z,yaw,s] of [rearGate,sideGate]){
   const half=3.33*s,depth=(4*expansion+.1)*s
   if(yaw===0)block(x-half,x+half,0,4.46*s,z-depth,z+.49*s)
   else angled(x,z,yaw,-half,half,-depth,.49*s,4.46*s)
 }
 angled(...pumpBase,-3.1,3.1,-4.6*expansion,1.35,3.9)
 for(const [x,z,w,h,yaw] of shoes)angled(x,z,yaw,x<0?-w:0,x<0?0:w,-.84,.17,h)
 for(const {kind,x,z,yaw,w,d,h} of stations){
   const a=w/2,b=d/2
   if(kind==='fins'){
     angled(x,z,yaw,-a,a,-b,b,1.32)
     for(let i=0;i<3;i++){
       const line=-.67+i*.665,top=h-i*.825
       angled(x,z,yaw,-2.4,-.8,line-.24,line+.24,top*.58)
       angled(x,z,yaw,-.8,2.45+i*.19,line-.24,line+.24,top)
     }
   }else if(kind==='winch'){
     angled(x,z,yaw,-a,a,-b,b,2.05)
     angled(x,z,yaw,-2.1,-1.8,-.9,-.6,h)
   }else angled(x,z,yaw,-a,a,-b,b,h)
 }
 // Braced repair stand and telescoping support pairs.
 block(stand.x-1.82,stand.x+1.82,0,1.86,stand.z-stand.halfDepth,stand.z+stand.halfDepth,{noClimb:false})
 for(const [x,z] of supports){
   for(const [b,h,r] of [[0,.52,.73],[.52,1.05,.53],[1.05,saddleY-.3,.41],[saddleY-.3,saddleY+.31,.68]]){
     block(x-r,x+r,b,h,z-r,z+r)
   }
 }

 // Below the lip, rounds can strike a ram but a fall must continue to
 // recovery. The upper arm and its bearings are ordinary solid parts.
 const belowDeck={cameraPass:true,incline:()=>-Infinity}
 function rod([x,y,z],[a,b,c],r){
   const count=ceil(hypot(a-x,b-y,c-z)/min(.41,1.7*r))
   for(let i=0;i<count;i++){
     const t=(i+.5)/count,u=x+(a-x)*t,v=y+(b-y)*t,w=z+(c-z)*t
     block(u-r,u+r,v-r,v+r,w-r,w+r,v-r<=0?belowDeck:undefined)
   }
 }
 for(const [base,elbow,wrist,tip,r] of welders){
   const [x,y,z]=base
   block(x-1,x+1,-7.75,y+.21,z-1,z+1,belowDeck)
   rod(base,elbow,.78*r)
   rod(elbow,wrist,.7*r)
   rod(wrist,tip,.5*r)
   for(const [p,m] of [[elbow,1.15],[wrist,.79]]){
     const [u,v,w]=p,d=m*r
     block(u-d,u+d,v-d,v+d,w-d,w+d)
   }
 }

 // Follow the yaw of the mounted vessel. Separate the broad keel from
 // the rising bow and wing so jumping below the tips remains possible.
 const hull=(l,r,b,h,n,d)=>{
   const count=ceil((r-l)/1.55)
   for(let i=0;i<count;i++){
     const a=l+(r-l)*i/count,e=l+(r-l)*(i+1)/count
     block(shipX+a*cs+d*sn,shipX+e*cs+n*sn,b,h,n*cs-a*sn,d*cs-e*sn)
   }
 }
 hull(-15,-12,4.77,10.68,-2.15,2.15)
 hull(-12,9.7,saddleY,11,-2.1,2.1)
 // The two stern fins narrow beyond the engine faces.
 hull(-19.42,-17.2,4.96,5.43,-.9,.9)
 hull(-17.2,-15,4.71,5.53,-2.15,2.15)
 hull(-19.92,-17.2,9.57,10.13,-.92,.92)
 hull(-17.2,-15,9.37,10.55,-2.57,2.57)
 hull(9.7,13,5.82,11.75,-1.94,2.72)
 hull(13,15.55,7.82,12.13,-2.72,2.72)
 hull(15.55,17.45,9.18,12,-2.67,2.67)
 // The single prow narrows between the end of the windows and the tip.
 for(let i=0;i<5;i++){
   const t=(i+.5)/5,r=2.68-2.62*t
   hull(17.45+i*.662,17.45+(i+1)*.662,9.73+1.54*t,11.82-.5*t,-r,r)
 }
 for(const [l,r,b,h,n,d] of [[-14.7,-11,4.86,8.12,2.13,4.01],[-11,-5,4.51,8.12,2.06,4.68],[-5,1,4.82,8.56,2.06,4.75],[1,6,5.07,8.23,2.06,4.51],[6,10,5.33,8.23,2.06,4.45],[10,12,6.03,8.19,2.36,4.42],[12,14,6.91,8.19,3.12,4.42],[14,15.5,7.69,8.19,3.81,4.42]]){
   hull(l,r,b,h,n,d)
   hull(l,r,b,h,-d,-n)
 }
 hull(-1.3,9.3,11,12.67,-.66,.66)
 for(const [back,front,w,h] of ramStages){
   angled(...ramWall,shipYaw+ramYaw,-w,w,back,front,ramHeight+h,ramHeight-h)
 }
 for(const z of [-socket[1],socket[1]])hull(socket[0]-.5,-10.34,5.57,9.6,z-1.9,z+1.9)
 for(let t=0;t<ramLength-ramStages.at(-1)[1];t+=.5){
   const x=socket[0]+ramAxis[0]*t,z=socket[1]+ramAxis[1]*t
   const r=t>=sleeveStart?ramSleeve:ramRod
   hull(x-r,x+r,ramHeight-r,ramHeight+r,z-r,z+r)
 }
}
