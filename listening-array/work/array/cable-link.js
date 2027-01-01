// The outer rail still follows the diagonal to the maple. The platform
// fills the inside corner up to the gallery's end, leaving the lightwell
// between the straight seating edge (Z -189) and the facade (Z -192.3).
export const landingZ=-173.74
export const platformLipZ=-170.7,planterEnd=platformLipZ+4.14,maplePierZ=(platformLipZ+planterEnd)/2
export const benchX=[27.85,32.25],benchZ=-188.05
const x0=21.46,z0=-189,x1=34.82,z1=landingZ
const length=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/length,uz=(z1-z0)/length
const width=1.73,guard=1.58
// Two broken benches sit just inside the rail and face the open apron.
export const seatFacing=[uz,-ux]
export const railSeats=[7,13.65].map(t=>[x0+ux*t-uz*.895,z0+uz*t+ux*.895])
const start=(d,y=14,z=z0)=>[x0+((z-z0)*ux-d)/uz,y,z]
const stop=(d,y=14,x=x1)=>[x,y,z1+(d+(x-x1)*uz)/ux]
export const waitingDeck=[x1,40.49,-188.56,platformLipZ]

// One fork carries the entire paved platform. Weight the apron and waiting
// deck by area, leaving the track and the separately supported planter out.
const [,edge,back,lip]=waitingDeck
const left=start(width)[0],tip=stop(width)[2]
const apronArea=(x1-left)*(tip-z0)/2,deckArea=(edge-x1)*(lip-back)
const cx=(apronArea*(left+2*x1)/3+deckArea*(x1+edge)/2)/(apronArea+deckArea)
const cz=(apronArea*(2*z0+tip)/3+deckArea*(back+lip)/2)/(apronArea+deckArea)
const fork=(d,y)=>[cx-uz*d,y,cz+ux*d]
const black=0x1b292d,steel=0x394345,gold=0xe5a23c,rust=0x813e26
const red=0xaa3925,stone=0xd3c2aa,pale=0xe9dcc4

// Only project motion through the seaward handrail. Travel toward the
// benches is unrestricted all the way across the old inner edge.
export function slideOnBridge(p,x,z,y,r){
 if(y<13.86||y>20.8||p.z<=z0||p.x>=x1||p.x<x0-2.5||p.z>z1+2.9)return
 if((z-z0)*ux-(x-x0)*uz>width+.35)return
 const excess=(p.z-z0)*ux-(p.x-x0)*uz-(guard-.08-r)
 if(excess>0){
   p.x+=uz*excess
   p.z-=ux*excess
 }
}

export function cableLink(solid,k,rail){
 const a=start(guard,14,z0-.12),b=stop(guard,14,34.94)
 rail(18.14,z0-.12,a[0],z0-.12)
 rail(34.94,b[2],34.94,lip-.12)
 // A single square turn from the gallery to the back of the benches.
 rail(24.86,-192.16,24.86,z0+.12)
 rail(24.86,z0+.12,x1,z0+.12,true)
 const run=Math.hypot(b[0]-a[0],b[2]-a[2])
 const point=(t,y)=>[a[0]+ux*t,y,a[2]+uz*t]
 if(solid){
   const n=Math.ceil((tip-z0)/.32)
   for(let i=0;i<n;i++){
     const lo=z0+(tip-z0)*i/n,hi=z0+(tip-z0)*(i+1)/n
     solid(start(width,14,lo)[0],x1,12.93,14,lo,hi,{step:true,bridge:true})
   }
   solid(cx-.68,cx+.68,-17,12.93,cz-.68,cz+.68)
   const segments=Math.ceil(run/.48)
   for(let i=0;i<segments;i++){
     const [x,,z]=point(run*i/segments,14),[X,,Z]=point(run*(i+1)/segments,14)
     solid(x-.06,X+.06,14,15.07,z-.06,Z+.06,{skyGuard:true,cameraPass:true})
   }
   return
 }
 const {face,slab,beam}=k
 // A single surface keeps the slab joints aligned with the tiled station.
 face([start(width),stop(width),[x1,14,z0]],pale,'floor')
 face([[x1,12.93,z0],stop(width,12.93),start(width,12.93)],stone)
 for(const [lo,hi,c,m] of [[12.93,13.2,stone,'shell'],[13.2,13.35,red,'wall'],
   [13.35,13.86,stone,'shell'],[13.86,14,pale,'shell']]){
   face([start(width,hi),start(width,lo),stop(width,lo),stop(width,hi)],c,m)
   face([[25,lo,z0],[25,hi,z0],[x1,hi,z0],[x1,lo,z0]],c,m)
 }
 face([start(width,12.93),start(width,13.26),[25,13.26,z0],[25,12.93,z0]],stone)
 slab(cx-.68,cx+.68,-17,12.5,cz-.68,cz+.68,stone)
 beam(fork(-3.54,12.64),fork(3.54,12.64),.46,stone,'shell',4,true)
 for(const s of [-1,1])beam(fork(0,9.44),fork(s*3.16,12.49),.48,stone,'shell')

 face([start(1.282,14.009),stop(1.282,14.009),stop(1.238,14.009),start(1.238,14.009)],steel,'iron')
 const count=Math.ceil(run/2.22)
 for(let j=1;j<count;j++){
   const [x,,z]=point(run*j/count,14)
   slab(x-.048,x+.048,14,15.04,z-.048,z+.048,black,'iron')
   slab(x-.082,x+.082,14,14.07,z-.082,z+.082,rust,'iron')
 }
 for(const [y,r,c] of [[15.022,.071,gold],[14.48,.046,steel]])
   beam(point(0,y),point(run,y),r,c,'iron',4,true)
}
