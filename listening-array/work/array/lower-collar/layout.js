export const mid=-11.2, outside=8.35
// The booth faces south towards the press. Its local +X points west and
// its +Z points towards the pressure bank. Dimensions are in metres.
export const boothX=-1.93, glassZ=-21.04, deck=.78, recess=.54
export const halfRoom=8, rear=11.8, ceilingH=5.8, stairX=5.05, stairRun=1.44
// The two flights, the hatch seam and the recorder share one sightline.
export const stairAxis=5, pitFront=.62, pitBack=8.58, corner=1.25, bevelSlope=.49
export const pitEdge=a=>pitBack-bevelSlope*Math.max(0,a-stairX+corner)
export const upperGate={x:20.72,z:-4.15,y:0,thick:.32}
export const boothGate={x:boothX+halfRoom,z:glassZ-stairAxis,y:deck,thick:.22}
export const path=[[boothGate.x,-24.24],[8.9,-24.24],[21.04,-12.10],[21.04,-1.8]]
export const ledgeWidth=3.6
const [[ax,az],[bx,bz],[cx,cz],[dx,dz]]=path
export function galleryHeight(x,z){
 return deck*Math.max(0,Math.min(1,1-((x-bx)+(z-bz))/(2*(cx-bx))))
}
// The outside edge is the intersection of the three offset half-planes.
export function onLedge(x,z){
 return x>=ax && z<=dz && z>=az-ledgeWidth && x<=dx+ledgeWidth &&
   x-z<=bx-bz+ledgeWidth*Math.SQRT2 && x+z<=dx+ledgeWidth+dz-1 &&
   (z<=az||x>=cx||x-z>=bx-bz)
}
export function inBooth(x,z){
 return Math.abs(x-boothX)<=halfRoom && z<=glassZ && z>=glassZ-rear
}
export function boothFloor(x,z){
 const a=Math.abs(x-boothX),d=glassZ-z
 // Mitered stair ends follow the two chamfers on the far side of the pit.
 const t=Math.max(0,Math.min(1,(a-stairX)/stairRun))
 if(d<pitFront||d>pitEdge(a))return deck
 return deck-recess*(1-t)
}
