import {gridX,gridY,x1,z0,z1,archPath,cloudPath,trailX} from './heights.js'
import {smooth} from './plains-cliff.js'
import {bedField,bedProfile} from './sheer-beds.js'

const {min,max,cos,sin,fround}=Math
const bank=bedField(),outcrops=bedField()
export const hallRim=[]
// Leave a channel beside the Hall's two nearest viaduct piers.
const limitX=37.1

// Tongues of the top bed weather through the turf before the edge.
// Use the same exposure for the meadow material and its wind grass.
export function shoreChalk(inset,z){
 if(inset>4.6)return 0
 const band=1.65+.95*sin(.263*z)+.74*cos(.57*z)+.37*sin(1.43*z)
 const broken=.81+.16*cos(.332*z)+.08*sin(1.09*z)
 return broken*smooth(band+1.08,band-.55,inset)*smooth(z0,z0+6,z)*smooth(86,68,z)
}

// The meadow is a strip between the path and the sea. Follow its surveyed
// lip metre by metre, widening on headlands and pinching back by the rails.
for(let z=z0;z<=z1;z++){
 const x=gridX(x1,z),y=gridY(x1,z)
 const path=z< -107?archPath(z):z<6?cloudPath(z):trailX(z)
 const room=smooth(9,23,x-path)
 const ramp=smooth(z0,z0+7,z)*smooth(z1,78,z)
 const scale=(.33+.19*room)*ramp
 // Scale the Plains cross-section vertically from a common datum. The
 // last low shoulders fade to sand without flipping the submerged rows.
 const L=z-z0+19
 const shelf=bedProfile(L,10,(r,h)=>[r,h])
 const ledge=.5+.5*sin(.23*L+.7*cos(.11*L))
 const crest=(y+14)*(.016+.091*ledge+.028*cos(.68*L))*ramp
 const top=y+crest
 const row=[[x,y,z]]
 const point=(w,h)=>[fround(x+w),fround(h),z]
 const shoulder=scale*(1.82+.48*cos(.35*L)+.28*sin(1.42*L))
 const rim=shoulder+scale*(2.06+.65*sin(.57*L)+.19*cos(1.28*L))
 row.push(point(shoulder,y+.81*crest-.08*ramp))
 row.push(point(rim,top-.11*ramp))
 // Preserve the two broken steps and the notched waterline of the
 // Plains. Let slabs die out along the face instead of stacking stripes.
 let w=rim
 for(let j=3;j<=8;j++){
   const [r,h]=shelf[j]
   const gap=j===3?.94+.84*(1-ledge):j===4?.47+1.6*(r-shelf[j-1][0]):.44*max(.14,r-shelf[j-1][0])
   w+=scale*gap
   const fraction=(10-h)/24*(j<5?.39:1)
   const level=j===8?-18:top-(top+14)*fraction
   row.push(point(w,level))
 }
 if(w>limitX-x){
   const fit=(limitX-x)/w
   for(const p of row)p[0]=fround(x+(p[0]-x)*fit)
 }
 hallRim.push(row)
}
bank.add(hallRim)

// A second, coarser set of fractures breaks out below the pale cap.
// The exposed faces use the Plains' projected stone and wet lower course.
// Bury the inner edge in the bank and let whole groups run out in the bays.
const skirts=[]
for(let i=5;i<hallRim.length-8;){
 const [x,y,z]=hallRim[i][0],L=i+43
 const fade=smooth(-172,-164,z)*smooth(83,68,z)
 const spur=.5+.5*sin(.157*L+.61*cos(.36*L))
 const scale=.33+.045*spur
 const root=1.02+1.36*spur
 const rim=hallRim[i][2]
 const fit=min(1,(limitX-x)/(root+12.9*scale))
 const column=bedProfile(L,10,(r,h)=>{
   const width=(root+r*scale)*fade*fit
   const level=h< -14?h:-14+(rim[1]+14)*(h+14)/24
   return [fround(x+max(0,width)),fround(level),z]
 })
 column[0]=[fround(x-1.8),fround(y-5),z]
 column[1]=[fround(x-.9),fround(rim[1]-(rim[1]+14)*.16),z]
 column[2][1]=fround(rim[1]-(rim[1]+14)*(.39-.17*spur+.032*cos(.61*L)))
 skirts.push(column)
 i+=sin(.71*L)+cos(.42*L)>.2?3:2
}
// Close both ends inside the bank. Reverse for the east-facing sun angle.
for(const row of [skirts[0],skirts.at(-1)])for(const p of row)p[0]=row[0][0]
outcrops.add(skirts.reverse())
export const drawHallBeds=outcrops.draw
export function hallFloor(x,z,normal){
 return outcrops.ground(x,z,bank.ground(x,z,-18.6,normal),normal)
}
