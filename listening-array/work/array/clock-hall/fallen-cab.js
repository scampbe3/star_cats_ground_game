import {hallY,shaftEnd} from './levels.js'
import {cabDetails} from './cab-details.js'
import {incline} from '../incline.js'

export const cabDoor={z:shaftEnd+2.8,half:1.11}
export const cabTop=5.1
const lid=4.88,iron=0x243237,teal=0x345c60,steel=0x7e8986,brass=0xe5a640,scar=0x934b30
const west=-20.79,east=-16,north=-70.62,south=-63.14

// Cross sections of the torn roof. The first straight stretch is what's
// left of the rectangular hatch. The blast opened it towards the stairs.
const cuts=[
 [-68.85,-19.19,-17.49],[-68.28,-19.19,-17.49],
 [-68.13,-19.19,-17.08],[-67.8,-19.72,-17.21],
 [-67.52,-19.52,-16.91],[-66.95,-19.81,-16.89],
 [-66.32,-19.64,-16.48],[-65.94,-19.85,-16.77],
 [-65.12,-19.67,-16.41],[-64.82,-19.83,-16.79],
 [-64.37,-19.38,-16.67],[-64.12,-19.51,-17.13],
 [-63.84,-18.98,-17.04],[-63.66,-18.46,-17.71]
]

export function fallenCab(solid,k){
 const box=(l,r,y,h,n,s,c,flags)=>solid?solid(l,r,y,h,n,s,flags):k.slab(l,r,y,h,n,s,c,'iron')
 const {z,half}=cabDoor
 box(west,east,hallY,hallY+.06,north,south,0x596261,{step:true})
 box(west,-20.58,hallY+.06,lid,north,south,teal)
 box(-20.58,east,hallY+.06,lid,north,-70.46,teal)
 box(-20.58,east,hallY+.06,lid,-63.34,south,teal)
 for(const [n,s] of [[north,z-half],[z+half,south]])box(east,-15.85,hallY,lid,n,s,iron)
 box(east,-15.85,hallY+3.47,lid,z-half,z+half,iron)
 box(east,-15.86,hallY,hallY+.07,z-half,z+half,steel,{step:true})
 box(west,east,lid,cabTop,north,cuts[0][0],iron)
 box(west,east,lid,cabTop,cuts.at(-1)[0],south,iron)
 for(let i=1;i<cuts.length;i++){
   const [n,a,b]=cuts[i-1],[s,A,B]=cuts[i]
   for(const [out,x,X] of [[west,a,A],[east,b,B]]){
     if(solid){
       const mid=(x+X)/2
       solid(Math.min(out,mid),Math.max(out,mid),lid,cabTop,n,s)
       continue
     }
     const side=(q,c)=>k.face(out===west?q:q.reverse(),c,'iron')
     side([[out,lid,n],[x,lid,n],[X,lid,s],[out,lid,s]],0x798683)
     side([[out,cabTop,s],[X,cabTop,s],[x,cabTop,n],[out,cabTop,n]],teal)
     side([[x,lid,n],[x,cabTop,n],[X,cabTop,s],[X,lid,s]],i<2?steel:i%2?scar:iron)
     if(i>1){
       // Curl a few teeth of the sheared skin back against the car.
       const fold=[(x+X)*.5+Math.sign(out-x)*.13,lid+(i%3?-.19:.39),n+.38*(s-n)]
       const h=i%3?lid:cabTop
       const piece=[[x,h,n],[X,h,s],fold]
       k.face(piece,steel,'iron')
       k.face(piece.reverse(),scar,'iron')
     }
   }
 }
 if(solid){
   // The hinge end of the loose hatch rests on a pile of masonry.
   // Step up its low edge and keep the centre of the exit clear.
   for(let i=0;i<3;i++){
     const n=-69.09+i*.53,x=-20.16+i*.12
     solid(x,x+1.23,hallY+.06,2.12,n,n+.53,incline('x',x,x+1.23,2.12,1.58,{cameraPass:true}))
   }
   return
 }
 // Surviving hinge plates and interrupted hazard band match the loose
 // inspection cover below. The frame ends with two peeled rails.
 const {slab,beam,line,face}=k
 for(const h of [lid-.043,cabTop+.043]){
   slab(-19.31,-17.36,h-.044,h+.044,-69.06,-68.85,steel,'iron')
   for(const [x,d] of [[-19.24,-1],[-17.44,1]]){
     const bend=h<lid?-.34:.15
     line([[x,h,-69],[x,h,-68.31],[x+d*.27,h+bend,-67.99],[x+d*.39,h+bend*1.2,-67.67]],.079,steel,'iron')
   }
   for(let i=0;i<8;i++){
     const x=-19.26+i*.22,y=h+(h<lid?-.046:.046)
     const tape=[[x,y,-69.05],[x+.09,y,-69.05],[x+.21,y,-68.87],[x+.12,y,-68.87]]
     face(h<lid?tape:tape.reverse(),brass,'iron')
   }
 }
 for(const x of [-18.82,-17.86])beam([x-.14,cabTop+.09,-68.87],[x+.14,cabTop+.09,-68.87],.066,scar,'iron',8,true)
 for(const x of [-20.22,-16.24]){
   slab(x-.11,x+.11,cabTop,cabTop+.09,-70.38,-63.36,steel,'iron')
   for(const n of [-70,-67.25,-64.12])slab(x-.195,x+.195,cabTop+.08,cabTop+.15,n-.12,n+.12,iron,'iron')
 }
 line([[-16.35,lid,-65.23],[-16.43,4.4,-65.45],[-16.68,4.02,-65.87],[-16.42,4.27,-66.19],[-16.3,lid,-66.45]],.042,iron,'iron',6)
 cabDetails(k)
}
