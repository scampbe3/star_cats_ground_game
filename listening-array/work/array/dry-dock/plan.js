// Local +Z faces the inspection deck. The test chamber is isolated above
// the exterior, so every collider uses the same translation as the art.
export const dockX=414,dockY=210,dockZ=-750
// Each ship has its own well. Only the lift heights and hulls vary by stage.
export const shipScale=.55,keelY=5.43,saddleY=keelY-.086
function berth(stage,x,z,seat){
 return {stage,x,z,seat,y:seat-saddleY*shipScale,low:z>0}
}
export const berths=[
 berth('frame',-13.65,14,-1.53),berth('armor',14.55,14,-1.58),
 berth('ready',-13.65,-14,saddleY),berth('systems',14.55,-14,2.72)
]
function well({x,z}){
 const s=Math.sign(x),start=1.68,end=Math.abs(x)+12.18
 // Keep the straight runs split at the lighting and pipework stations.
 const left=Math.abs(x)-3.9,right=Math.abs(x)+3.9
 return [[start,7.73],[3.91,5.5],[left,5.5],[left+1.72,5.5],
   [right-1.72,5.5],[right,5.5],[end-3.18,5.5],[end,9.23],
   [end,17.4],[end-4.37,22.65],[right,22.65],[right-1.72,22.65],
   [left+1.72,22.65],[left,22.65],[4.15,22.65],[start,20.18]]
   .map(([a,b])=>[s*a,Math.sign(z)*b])
}
export const pits=berths.map(well)
export const pitEnd=Math.max(...pits.flat().map(p=>p[1]))
export const pitBed=pitEnd+1.5
export const pitDepth=23
export const pitHalfWidth=Math.max(...pits.flat().map(([x])=>Math.abs(x)))+1.5
// Only the room perimeter grows. The machinery and working heights stay
// at their original scale, including the centerline of the far door.
export const expansion=1.4*1.3
export const wallX=x=>x*expansion,wallZ=z=>5+(z-5)*expansion
const onWall=([x,z,...rest])=>[wallX(x),wallZ(z),...rest]
export const pumpBase=onWall([-14.1,-13.78,.46])
// The pit ends are offset from the room origin. Reflect the wall about
// their midpoint so both aisles have the same width through the bends.
const acrossAisle=x=>berths[0].x+berths[1].x-x
const rightRun=[[20.2,-13.5],[26.1,-8.08],[28,4.3],[26.2,10.3],[20.7,15],[14.2,19.7]].map(onWall)
const [rear,stern,center,front,bend,entry]=rightRun.map(([x,z])=>[acrossAisle(x),z])
export const outline=[
 center,stern,rear,...[[-13.6,-16.65],[-5,-18.45],[4,-18.55],[13.9,-16.85]].map(onWall),
 ...rightRun,...[[11.2,22.8],[10.6,37.5],[-12,37.5],[-12,22.1]].map(onWall),
 entry,bend,front
]
export const ribFeet=[[rear[0]+.58,rear[1]+1.25],...[[-3.94,-17.41],[6.8,-17.15],[17.15,-13.76]].map(onWall)]
export const armoredWalls=[2,3,4,5,6,10,11,12,13,15,16,17,18]
// Gate origins are on the actual wall plane. The same local cross section
// cuts the deck plinth, the upper armor and the walkable perimeter.
function wallGate(i,fraction,scale){
 const [x,z]=outline[i],[u,v]=outline[i+1]
 return [x+(u-x)*fraction,z+(v-z)*fraction,-Math.atan2(v-z,u-x),scale]
}
export const rearGate=wallGate(4,.535,.87)
export const gateBays={4:rearGate}
export const gateHalf=3.36,gateHeight=4.48,gateSetback=1.04
export const rearLimit=wallZ(-21),spawnWall=wallZ(27.8)
export const deckRight=wallX(29),deckLeft=acrossAisle(deckRight),deckEnd=wallZ(38)
export const vaultX=wallX(3.5),vaultZ=wallZ(8.45)
// Lay the short threshold guard along the new chamfer, clear of the aisle.
export const shoes=[[-28.55,27.35,wallX(4.5),1.07,-Math.atan2(entry[1]-bend[1],entry[0]-bend[0])]]
export const roofHeight=19.84
export const socket=[(279-830)/39.3,2.23]
export const ramHeight=7.59,ramAxis=[-1,0]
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
 // Stores along the far bulkhead.
 station('cells',-14.75,-32.7,.21),station('stack',-10.44,-32.84,.21),
 station('case',-11.2,-30.77,-.06),
 station('stack',7.34,-33.72,-.13),station('case',9.98,-33.06,-.13),
 station('fins',19.75,-32.12,-.16),
 // Keep the winch centered below the rail and the coolant skid clear of the left return.
 station('cells',44.6,-12.6,-1.41),station('case',43.36,-8.42,-1.17),
 station('winch',44.12,0,-Math.PI/2),
 station('drive',41.12,13.86,-2.39),station('stack',31.53,21.98,-2.54),
 // Stores flanking the entry.
 station('fins',16.46,40.32,-1.58),station('case',13.35,37.62,-1.96),
 station('case',13.4,40.29,-1.54),
 station('cells',-18.7,40.37,1.57),
 station('stack',-19.48,31.08,2.09),station('case',-20.95,28.87,2.09),
 // Stagger the spares across the port apron, leaving a through lane at X = -39.
 station('fins',-40.7,11.6,1.98),station('drive',-33.85,4.68,1.94),
 station('winch',-43.1,-1.65,1.31),station('stack',-32.32,-4.78,1.06),
 station('drive',-42.8,-13.1,1.08),station('case',-34.6,-13.67,2.1)
]
// Base, elbow, wrist, contact, bearing radius and link orientation.
// Stagger the work on opposite flanks to leave the midships jumps clear.
export const welders=[
 // Near left: engine bed, prow and two exposed trusses.
 [[-21.02,-4.63,19.51],[-22.19,1.54,18.45],[-21.86,1.68,16.69],[-20.98,.39,15.14],.34,1],
 [[-6.4,-4.8,19.15],[-5.56,.95,18.06],[-7.4,1.14,16.91],[-7.05,.15,15.22],.32,-1],
 [[-18.95,-4.91,8.66],[-20.12,1.01,9.48],[-18.39,1.31,10.51],[-17.88,-.48,11.72],.32,1],
 [[-10.24,-4.35,8.33],[-8.89,1.73,9.14],[-9.86,1.21,10.71],[-10.42,-.54,11.67],.34,-1],
 // Near right: reactor cowl, lower armor seam and bridge.
 [[7.97,-4.62,19.69],[6.65,1.41,18.76],[8.64,1.84,17.22],[10.26,.72,15.53],.34,1],
 [[19.72,-4.38,19.91],[21.21,1.35,19.06],[19.92,1.97,17.35],[18.85,.72,15.55],.32,-1],
 [[21.5,-4.7,8.79],[23.66,1.34,9.47],[21.83,1.74,11.35],[20.95,1.23,12.62],.32,1],
 // Far left: final fit. Far right: the wing root and forward blade.
 [[-10.36,-3.3,-8.32],[-8.06,2.56,-9.12],[-9.19,8.42,-9.83],[-9.35,8.13,-12.39],.39,1],
 [[9.03,-4.14,-8.32],[8.59,1.64,-9.2],[9.31,5.28,-9.37],[10.23,4.81,-10.74],.35,-1],
 [[20.8,-3.68,-8.09],[22.36,2.21,-8.93],[21.16,5.03,-9.42],[19.94,4.57,-10.82],.36,1]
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
 const [n,s]=span(pits[(x<0?0:1)+(z<0?2:0)],x)
 return z>n&&z<s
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

export function dryDockPlan(solid){
 const block=(l,r,b,h,n,s,flags)=>solid(dockX+l,dockX+r,dockY+b,dockY+h,dockZ+n,dockZ+s,flags)
 // The near and far wells use the same cross section on either side of Z=0.
 const slab=(l,r,n,s)=>{
   if(s<=n)return
   block(l,r,-pitDepth-.3,0,n,s)
   block(l,r,roofHeight,roofHeight+pitDepth,n,s)
 }
 slab(deckLeft,deckRight,rearLimit,-pitEnd)
 slab(deckLeft,deckRight,pitEnd,spawnWall)
 let left=deckLeft
 for(const i of [0,1]){
   const pit=pits[i],xs=pit.map(p=>p[0])
   slab(left,min(...xs),-pitEnd,pitEnd)
   slices(pit,.17,(l,r,n,s)=>{
     slab(l,r,-pitEnd,-s)
     slab(l,r,-n,n)
     slab(l,r,s,pitEnd)
   })
   left=max(...xs)
 }
 slab(left,deckRight,-pitEnd,pitEnd)
 block(-pitHalfWidth,pitHalfWidth,-pitDepth-.3,-pitDepth,-pitBed,pitBed)

 // The plinth steps out along the perimeter. Close off the starting apron.
 const toe=outline.map(([x,z],i)=>{
   const cx=i<=2||i>=17?acrossAisle(vaultX):vaultX
   const u=x-cx,v=z-vaultZ
   // Wall cladding keeps its original thickness as the perimeter grows.
   if(armoredWalls.includes(i)||armoredWalls.includes(i-1)){
     const inset=1.08/hypot(u,v)
     return [x-u*inset,z-v*inset]
   }
   return [cx+u*.962,vaultZ+v*(z<0?.968:.953)]
 })
 // Recess the collision line between the two jambs. Splay the short
 // returns so the angled bay still has one interval per X slice.
 const perimeter=toe.flatMap((point,i)=>{
   const gate=gateBays[i]
   if(!gate)return [point]
   const [x,z,yaw,scale]=gate
   const at=(u,d)=>[x+scale*u*cos(yaw)+d*sin(yaw),z-scale*u*sin(yaw)+d*cos(yaw)]
   const outer=gateHalf+.31,leaf=-gateSetback*scale
   return [point,at(-outer,.86),at(-1.94,leaf),at(1.94,leaf),at(outer,.86)]
 })
 slices(perimeter,.32,(l,r,n,s)=>{
   block(l,r,0,20,rearLimit,n)
   block(l,r,0,20,min(s,spawnWall),deckEnd)
 })
 block(deckLeft,min(...toe.map(p=>p[0])),0,20,rearLimit,deckEnd)
 block(max(...toe.map(p=>p[0])),deckRight,0,20,rearLimit,deckEnd)
 block(-pitHalfWidth,pitHalfWidth,roofHeight+pitDepth,roofHeight+pitDepth+.3,-pitBed,pitBed)
 for(const [x,z] of ribFeet){
   block(x-1.34,x+1.34,0,10,z-.79,z+1.02)
 }

 function angled(x,z,yaw,l,r,n,s,h,base=0){
   const c=cos(yaw),t=sin(yaw)
   const rim=[[l,n],[r,n],[r,s],[l,s]].map(([a,b])=>[x+a*c+b*t,z+b*c-a*t])
   slices(rim,.3,(a,b,u,v)=>block(a,b,base,h,u,v))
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
 // Armored repair lift.
 block(stand.x-1.82,stand.x+1.82,0,1.86,stand.z-stand.halfDepth,stand.z+stand.halfDepth,{noClimb:false})
 // Fixed rails. The travelling carriages are indexed by motion.js.
 for(const sign of [-1,1])block(sign*46-4.4,sign*46+4.4,7.92,11.27,-15.86,18.3)
}

// Convert the original ship-unit profiles to rigid local boxes, with
// short sections so the rotating hull closely follows the turntable.
export function hullSections(stage){
 const result=[]
 function hull(l,r,b,h,n,d,flags){
   const count=ceil((r-l)*shipScale/1.4),w=(r-l)*shipScale/count
   for(let i=0;i<count;i++)result.push({
     x:l*shipScale+(i+.5)*w,z:(n+d)*shipScale*.5,w,d:(d-n)*shipScale,
     base:(b-saddleY)*shipScale,h:(h-saddleY)*shipScale,noClimb:flags?.noClimb??true
   })
 }
 if(stage==='frame'||stage==='armor'){
   // Collision slices come from the same plan contours as the playable
   // plates. The open sides between different heights remain shootable.
   for(const {path,floorAt,top,tread} of buildPlates(stage)){
     slices(path,.48,(l,r,n,d)=>hull(l,r,floorAt((l+r)/2),top+tread,n,d,{noClimb:false}))
   }
   if(stage==='armor'){
     hull(-15.15,-9.88,5.2,10.43,-3.98,3.98,{noClimb:false})
     hull(-17.3,-15.15,9.57,10.17,-1.65,1.65)
     hull(-19.9,-17.3,9.67,9.95,-.78,.78)
     hull(-19.4,-15,4.85,5.6,-1.08,1.08)
   }
   return result
 }
 highHull(hull,stage)
 return result
}

function highHull(hull,stage){
 const ready=stage==='ready'
 function pair(l,r,b,h,n,d){
   hull(l,r,b,h,n,d)
   hull(l,r,b,h,-d,-n)
 }
 hull(-15,-12,4.77,10.68,-2.15,2.15)
 // The tapered hull broadens at the shoulder and pinches in at the keel
 // and roof. Leave space for shots under the shoulder and beside the fin.
 hull(-12,-8,saddleY,10.55,-2.26,2.26)
 hull(-8,-2,saddleY,10.86,-1.94,1.94)
 hull(-2,1,saddleY,11.34,-1.94,1.94)
 hull(1,9.7,saddleY,11.66,-1.94,1.94)
 pair(-14.86,-11,5.31,10.14,2.15,3.45)
 pair(-13.68,-11,6.12,8.91,3.45,4.43)
 pair(-11,-8,5.39,9.55,2.26,3.89)
 pair(-8,-2,7.16,10.5,1.94,ready?2.9:2.46)
 pair(-2,3.9,7.49,ready?11.23:10.61,1.94,ready?2.9:2.48)
 if(ready)pair(-8,4,8.42,10.07,2.9,3.35)
 else pair(1.58,3.9,9.4,10.21,2.48,2.86)
 pair(3.9,12.8,7.52,11.35,1.94,2.57)
 pair(3.9,12.8,8.2,10.56,2.57,3.16)
 pair(-6.88,-2.26,8.25,9.02,2.45,4.12)
 // The two stern fins narrow beyond the engine faces.
 hull(-19.42,-17.2,4.96,5.43,-.9,.9)
 hull(-17.2,-15,4.71,5.53,-2.15,2.15)
 hull(-19.92,-17.2,9.57,10.13,-.92,.92)
 hull(-17.2,-15,9.37,10.55,-2.57,2.57)
 hull(9.7,11.5,5.8,11.84,-1.94,1.94)
 hull(11.5,13,6.57,11.89,-1.94,1.94)
 hull(13,15.55,7.82,11.92,-1.94,1.94)
 hull(15.55,17.45,9.18,11.77,-1.94,1.94)
 pair(12.8,15.55,8.47,10.88,1.94,2.9)
 pair(15.55,17.45,9.58,10.82,1.94,2.54)
 // The single prow narrows between the end of the windows and the tip.
 for(let i=0;i<5;i++){
   const t=(i+.5)/5,r=2.33-2.28*t
   hull(17.45+i*.662,17.45+(i+1)*.662,9.73+1.54*t,11.82-.5*t,-r,r)
 }
 // Sections measured after the 45-degree roll and 40 cm hinge offset.
 // The exposed spars and the fitted blade have different spans and decks.
 if(ready){
   pair(-14.91,-13.43,6,6.97,5.5,6.65)
   pair(-13.43,-11.74,5.71,7.74,4.68,6.93)
   pair(-11.74,-9.09,5.37,8.27,4.12,7.24)
   pair(-9.09,-7.1,5.41,8.68,3.52,6.97)
   pair(-7.1,1,5.35,8.84,4.66,6.53)
   pair(-7.1,1,7.04,9.03,3.22,4.66)
   pair(-10.27,1,6.18,7.14,6.53,7.49)
   pair(1,10.4,7.21,8.15,3.49,4.35)
   pair(1,10.4,5.87,9,4.35,5.96)
   pair(1,10.4,6.21,7.74,5.96,7.11)
   pair(10.4,12.15,6.65,8.79,3.88,6.31)
   pair(12.15,13.8,7.62,8.99,4.21,5.85)
   pair(13.8,14.91,8.26,9.04,4.65,5.5)
   pair(14.91,15.65,8.76,9.08,4.9,5.25)
   hull(-1.52,3.1,11.12,12.93,-.39,.39)
   hull(3.1,6.4,11.54,12.63,-.43,.43)
   hull(6.4,9.8,11.54,12.19,-.44,.44)
 }else{
   pair(-11.62,-10.19,6.49,8.11,5.12,6.97)
   pair(-10.19,-8.22,6.38,8.93,4.18,6.79)
   pair(-8.22,-3.3,7.43,9.61,3.7,5.73)
   pair(-7.25,6.58,7.39,8.44,2.54,4.41)
   // Keep the open web between the two spars clear.
   pair(-3.3,7,7.77,8.58,4.96,5.35)
   pair(-8.22,7,6.15,8.79,5.35,6.09)
   pair(-10.19,7,6.57,7.25,6.14,7.27)
   pair(7.86,9.54,7.47,8.44,3.55,4.3)
   pair(7,10.47,6.14,9,4.3,6.38)
   pair(7,10.47,6.61,8,6.38,6.99)
   pair(8.03,13.87,7.29,8,3.74,4.47)
   pair(10.47,12.22,6.71,8.81,4.47,6.18)
   pair(12.22,13.87,7.53,8.94,4.47,5.69)
 }
 for(const z of [-socket[1],socket[1]])hull(socket[0]-.5,-10.34,5.57,9.6,z-1.9,z+1.9)
}

// Profiles in ship coordinates, taken across the beam. The opening through
// the waist of each incomplete ship can be crossed in either direction.
export function buildPlates(stage){
 const armored=stage==='armor',plates=[]
 function part(id,finish,base,top,rows,riseFrom=null,tread=0){
   const path=[...rows.map(([u,w])=>[u,-w]),...rows.slice().reverse()]
   // A rising underside leaves daylight below the single swept nose.
   // Keep that space clear for bullets, even on the lowest lift.
   const tip=rows.at(-1)[0]
   const floorAt=riseFrom===null?()=>base:
     x=>base+max(0,min(1,(x-riseFrom)/(tip-riseFrom)))*(top-base-.14)
   plates.push({id,finish,path,base,top,floorAt,tread})
 }
 const deck=armored?7.94:7.54
 const stem=armored?12.69:14.82
 part('keel','hull',saddleY,deck-.4,[[-16,1.18],[-11,2.08],[9.6,2.08],[stem,1.38]],9.6)
 part('spine','plate',deck-.44,deck,[[-15.75,1.25],[-10,2.1],[8.92,2.1],[stem,1.55]],null,.04)
 part('spars','mantle',deck-.56,deck-.018,[[-4.86,2.02],[-2.54,5.58],[2.33,5.58],[5.45,2.04]],null,.093)
 if(armored){
   part('chines','hull',5.87,deck-.045,[[-13,3.28],[-9.65,4.76],[-4.5,4.61],[6.8,4.22],[10,3.08],[12.69,2.12]],10)
   part('reactor','mantle',deck,10.74,[[-11.73,2.46],[-8.58,2.34],[-4.63,2.06],[-3.43,1.19]])
   part('bridge','hull',deck,10.48,[[3.22,1.47],[5.44,2.55],[12.69,2.49],[16.65,1.42],[20.73,.065]],stem,.065)
 }else{
   part('engine bed','iron',deck,8.77,[[-16.24,2.42],[-12.58,3.25],[-10.12,2.43],[-8.87,1.74]])
   part('prow','mantle',deck,8.53,[[9,1.63],[10.25,2.25],[14.82,2.1],[20.46,.075]],stem,.055)
 }
 return plates
}
