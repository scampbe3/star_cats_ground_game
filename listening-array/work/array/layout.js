import {buildingForeground} from './foreground.js'
import {villageCollider} from './plains-bend.js'
import {longCommon} from './long-common.js'
import {bridgeDecks} from './badlands-bridges.js'
import {rollingPlains} from './plains.js'
import {research} from './research.js'
import {bluffSolids} from './bluff-plan.js'
import {cliffX} from './heights.js'
import {chamberSolids} from './chamber-plan.js'
import {cloudPlan} from './cloud-plan.js'
import {entrancePlan} from './gate-plan.js'
import {district} from './district.js'
import {tide} from './tide.js'
import {dryDockPlan} from './dry-dock/plan.js'
// Plan in metres, looking north (-Z) from the approach. The blade roots
// and interior arches share these stations. The north end leads into the chamber.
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
solid(-8,5,-.45,floor,-42,0,{step:true,noClimb:false})
solid(-8,5,soffit,roof,-42,0)
solid(-8,-6.84,0,roof,-42,0)
// Match the rock toe at both approaches. These static shapes also stop
// the chase camera, grenades and shots. Their top is out of jump range.
solid(-25,-7.61,-2,17,-42,0)
solid(-25,-16.7,-2,19,-69,-45)
for(const [edge,s] of [[0,1],[-69,-1]])for(let j=0;j<21;j+=.5){
 const a=edge+s*j,b=a+.5*s
 const lip=Math.max(cliffX(a),cliffX(b))+.1
 if(lip>-21.5)solid(-25,lip,-2,17,Math.min(a,b),Math.max(a,b))
}
solid(-6.84,-5.51,1.4,6.78,-40.42,-1.62)
solid(3.87,5,0,2.48,-42,0,{noClimb:false})
solid(3.87,5,4.47,roof,-42,0)
for(const z of [-42,-5.1])solid(3.87,5,2.48,4.47,z,z+5.1)
for(const z of bays){
 // The wing silhouette is above the player's reach. Six short slabs
 // approximate each swept chord for rays and thrown equipment.
 for(let i=0;i<6;i++){
   const a=i*4.5-7.5,b=a+4.5
   solid(a,b,Math.max(8.1,7.22+(a-3.98)*.56),11.1+(a+b)*.1595,z-1.08,z+1.08)
 }
 solid(5,5.83,-.25,2.24,z-1.02,z+1.02)
 solid(5,5.27,2.24,7.6,z-1.02,z+1.02)
 // Thin slices along the lower edge of the raking buttresses.
 for(let i=0;i<6;i++)solid(-6.86,-5.65+.58*i,1.4+.98*i,2.38+.98*i,z-.68,z+.68)
}
solid(5,5.39,-.19,2.1,-38,-4)
solid(1.28,3.87,1.4,4.31,-40.75,-40.22)
solid(.71,2.42,1.4,2.02,-40.23,-38.44,{noClimb:false})
solid(1.49,2.96,2.02,3.19,-40.29,-39.28,{noClimb:false})
for(const [z,sign] of ends){
 const end=(l,r,b,t,q,s,flags)=>solid(l,r,b,t,Math.min(z+q*sign,z+s*sign),Math.max(z+q*sign,z+s*sign),flags)
 for(let j=0;j<4;j++){
    const dx=-.205*j
    end(-8,-4.15+dx,1.4+j,2.4+j,-1.25,.02)
    end(1.47+dx,5,1.4+j,2.4+j,-1.25,.02)
 }
 end(-8,5,5.4,roof,-1.25,.02)
 if(sign<0)continue
 for(let j=0;j<8;j++)end(-4,1,-.32,floor*(8-j)/8,j*.5,(j+1)*.5,{step:true})
 for(const x of [-4.19,1.19]){
    for(let j=0;j<4;j++)end(x-.19,x+.19,-.28,1.58-j*.35,j,j+1)
 }
}
chamberSolids(solid)
entrancePlan(solid)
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
const empty=[]
import {interior} from './space.js'
export function nearby(p){return interior?empty:cells.get(Math.floor(p.x*.25)+512*Math.floor(p.z*.25))||empty}
export const X=472,Z=828
