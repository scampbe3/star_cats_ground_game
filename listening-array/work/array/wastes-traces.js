import {foreground} from './foreground.js'
import {onPlains} from './plains-bend.js'
import {craterLane,westFork} from './wastes-land.js'
import {ground} from './heights.js'

const iron=0x423834,turquoise=0x386164,oxide=0xb64626,cream=0xd9c39e
function site(s,t){
 const [x,z]=onPlains(-s,t)
 return [x,ground(x,z),z]
}

// Same low, red-banded guide lights as the edge of the ore yard.
// A few caps still glow. The rest have lost a lens or the whole head.
export function waymarks(solid,k){
 foreground(()=>guideLights(solid,k))
}
function guideLights(solid,k){
 k?.group('plainMine')
 for(const [s,h] of [[1165,.94],[1191,1.24],[1228,.41],
   [1251,.97],[1276,.65],[1300,1.02],[1323,1.24],[1373,.49],
   [1395,.94],[1421,1.24]]){
   const [x,y,z]=site(s,westFork(s)-6.7)
   solid?.(x-.26,x+.26,y-.62,y+h,z-.25,z+.25,{cameraPass:true})
   if(!k)continue
   const cap=(a,b,w,d,c,m='iron')=>k.slab(x-w,x+w,y+a,y+b,z-d,z+d,c,m)
   cap(-.62,Math.min(h,1.16),.26,.25,0x485256)
   if(h>.92)cap(.74,.92,.275,.28,0xb9412b)
   if(h>1.12)cap(1.12,h,.305,.28,0xffce6e,'lamp')
   else {
     cap(h-.01,h+.015,.211,.21,0x182226)
     const d=s%3?1:-1
     const lip=[[-.25,-.02],[-.25,.14],[-.13,.06],[-.09,.09],[.18,-.02]]
     k.profile(lip.map(([u,v])=>[x+d*u,y+h+v]),z-.24,z-.2,0x91462a,'iron')
     k.line([[x,y+h,z],[x+.04*d,y+h+.17,z],[x+.19*d,y+h+.13,z+.06],
       [x+.22*d,y+h+.07,z+.08]],.025,iron,'iron')
   }
 }
 k?.group('plainSurvey')
 // A handful of surviving stakes at the rim, turns and washout.
 for(const [r,offset,h] of [[217,5.2,1.54],[183,-5.3,.82],[133,5.5,.97],[99,-5,.52]]){
   const [x,y,z]=site(...craterLane(r,offset))
   solid?.(x-.155,x+.155,y-.5,y+h,z-.155,z+.155,{cameraPass:true})
   if(!k)continue
   const band=(a,b,w,c,m='iron')=>k.slab(x-w,x+w,y+a,y+b,z-w,z+w,c,m)
   band(-.51,.23,.185,0x93816d,'wall')
   band(.23,h,.139,cream)
   band(h-.32,h-.12,.146,oxide)
   band(h-.12,h,.15,iron)
   if(h>1){
     band(h,h+.21,.117,0xffce71,'lamp')
     band(h+.21,h+.27,.15,turquoise)
   }
 }
}
