import {stairBay,soffitY,shaftEnd} from './clock-hall/levels.js'
import {buildingForeground} from './foreground.js'
import {villageCollider} from './plains-bend.js'
import {longCommon} from './long-common.js'
import {bridgeDecks} from './badlands-bridges.js'
import {rollingPlains} from './plains.js'
import {forwardSolids} from './field-camp/solids.js'
import {research} from './research.js'
import {bluffSolids} from './bluff-plan.js'
import {cliffX} from './heights.js'
import {station} from './clock-hall/station.js'
import {cloudPlan} from './cloud-plan.js'
import {district} from './district.js'
import {tide} from './tide.js'
import {dryDockPlan} from './dry-dock/plan.js'
// Dimensions retained for the archived Array and Witness Chamber modules.
export const bays=[-3,-12,-21,-30,-39]
export const floor=1.4, soffit=7.36, roof=8.1
export const ends=[[0,1],[-42,-1]]
export const collisionShapes=[]
function solid(x0,x1,y0,y1,z0,z1,extra={}){
 const w=x1-x0,d=z1-z0
 const item={x:(x0+x1)/2,z:(z0+z1)/2,w,d,h:y1,base:y0,id:collisionShapes.length,noClimb:true,...extra}
 // A pass hint is for low rails and slender posts. A tall panel can
 // hide Rose from either side even if it is only a few cm thick.
 // Only explicitly open frames (mesh, bars, etc.) may span a larger face.
 if(item.cameraPass){
   const low=y1-y0<=1.25,slender=Math.max(w,d)<=1.05
   item.cameraPass=low||slender||item.cameraPass==='open'||!!item.incline
 }
 // Tree trunks have dedicated artwork in the same soft pass. Their
 // footprints and all equipment still block physical and weapon rays.
 if(buildingForeground||item.tree)item.cameraFade=true
 collisionShapes.push(item)
}
station(solid,null)
// Leave the same deep pocket in the collision backing as in the cliff.
for(const [n,s,edge] of [[-79.52,shaftEnd,-16],[shaftEnd,stairBay.front,stairBay.west-1],[stairBay.front,0,-16]])solid(-25,edge,-4,soffitY+1,n,s)
for(const [edge,s,reach] of [[0,1,21],[-79.52,-1,10.48]])for(let j=0;j<reach;j+=.5){
 const a=edge+s*j,b=edge+s*Math.min(j+.5,reach)
 const lip=Math.max(cliffX(a),cliffX(b))+.1
 if(lip>-21.5)solid(-25,lip,-3,19,Math.min(a,b),Math.max(a,b))
}
cloudPlan(solid)
district(solid)
tide(solid)
bluffSolids(solid)
research(solid)
for(let z=-177;z<-90;z++){
 if(z>=-104&&z<-96)continue
 const toe=Math.max(cliffX(z),cliffX(z+1))+.12
 solid(-26,Math.max(-21,toe),-3,27,z,z+1)
}
rollingPlains(solid)
forwardSolids(solid)
longCommon(villageCollider(solid))
dryDockPlan(solid)
export const boxes=collisionShapes
const cells=new Map()
function index(b,track){
 const shift=(b.travel||0)*(b.sign||0)
 for(let z=Math.floor((b.z-b.d*.5-1.65)/4);z<=Math.floor((b.z+b.d*.5+1.65)/4);z++)
 for(let x=Math.floor((b.x+Math.min(0,shift)-b.w*.5-1.65)/4);x<=Math.floor((b.x+Math.max(0,shift)+b.w*.5+1.65)/4);x++){
   const idx=x+512*z
   if(!cells.has(idx))cells.set(idx,[])
   const list=cells.get(idx)
   list.push(b)
   if(track)track.push([list,b])
 }
}
for(const b of boxes)index(b)
// Reserve permanent ray IDs for the rotating roadway. Re-bin the strips
// only during the one lowering stroke, using the same angles as the art.
const firstLeaf=boxes.length,leafBins=[]
bridgeDecks(solid,0)
for(let i=firstLeaf;i<boxes.length;i++)index(boxes[i],leafBins)
export function moveDecks(progress,obstacles,walls){
 for(const [list,b] of leafBins)list.splice(list.indexOf(b),1)
 leafBins.length=0
 let i=firstLeaf
 bridgeDecks((l,r,base,h,n,s,flags)=>{
   const b=Object.assign(boxes[i++],{x:(l+r)*.5,z:(n+s)*.5,w:r-l,d:s-n,h,base},flags)
   const box=obstacles[b.id]
   box.min.set(l,base,n)
   box.max.set(r,h,s)
   walls[b.id].copy(box).expandByScalar(.17)
   index(b,leafBins)
 },progress)
}
// Reserve ray IDs before constructing the broad-phase arrays. Each
// mount has its own cells so launching one never removes the other.
function parking(count,flags){
 const parked=[],bins=[]
 for(let i=0;i<count;i++){
   solid(0,0,0,0,0,0,flags)
   parked.push(boxes.at(-1))
 }
 return (bounds,obstacles,walls)=>{
   for(const [list,b] of bins)list.splice(list.indexOf(b),1)
   bins.length=0
   bounds.forEach((section,i)=>{
     const b=Object.assign(parked[i],section)
     const box=obstacles[b.id]
     box.min.set(b.x-b.w/2,b.base,b.z-b.d/2)
     box.max.set(b.x+b.w/2,b.h,b.z+b.d/2)
     walls[b.id].copy(box).expandByScalar(.17)
     index(b,bins)
   })
  }
}
export const parkBike=parking(4,{bike:true})
export const parkKestrel=parking(6,{skimmer:true})
// Up to four hulls (265 slices each), 20 welders and the lift and press rigs.
export const parkDock=parking(1600,{dockMachine:true})
const empty=[]
import {interior} from './space.js'
export function nearby(p){return interior?empty:cells.get(Math.floor(p.x*.25)+512*Math.floor(p.z*.25))||empty}
export const X=472,Z=828
