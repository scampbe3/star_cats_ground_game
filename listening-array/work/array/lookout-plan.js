import {smooth} from './plains-cliff.js'

// The sight line runs up the suspension deck. Positive u is the bedroll
// side and v points from the recess toward the high road.
const c=1/Math.hypot(1,.56),s=.56*c
export const sill=40.8
export const fromLookout=(u,h,v)=>[212+c*u+s*v,sill+h,1001+c*v-s*u]
export function lookoutBed(x,z,y){
 const X=x-212,Z=z-1001
 const u=c*X-s*Z,v=c*Z+s*X
 if(v< -9||v>30||Math.abs(u)>20)return y
 // Grade the tongue of rock into the shoulder above the road. The
 // existing terrain mesh and the walk solver use the same triangles.
 const centre=.88*Math.sin(.33*(v-4))*smooth(3,11,v)
 const width=6.9-4.34*smooth(3,12,v)
 const edge=Math.abs(u-centre)-width
 const blend=smooth(-9,-4.9,v)*smooth(30,22,v)*smooth(1.25+3.35*smooth(2,11,v),0,edge)
 const grade=Math.max(0,Math.min(19,v-2.54-.53*smooth(1,2.8,Math.abs(u))))
 const path=sill-.77*grade+.085*Math.sin(v+u)*smooth(4,7,v)
 // Rise into the vault at its blind end. Retain the coast's sheer
 // divide even for terrain-only routing, which cannot see the roof.
 const bank=smooth(-4.1,-5.3,v)*smooth(-9,-7.5,v)*smooth(9.6,7,Math.abs(u))
 const bed=y+(path-y)*blend
 const floor=bed+Math.max(0,sill+7-bed)*bank

 // Fold the exposed ledge into the neighbouring beds of limestone.
 const left=u<0,a=Math.abs(u)
 if(a<2.5||v>21)return floor
 const ripple=.56*Math.sin(.84*u+.33*v)+.34*Math.cos(1.4*v-.42*u)
 // The lower shelf follows the trail. A taller ridge on the left
 // echoes the nearby cliff without bridging the gap to the mesa.
 const reach=left?19.95:17.65
 const spread=smooth(2.5,5.6,a)*smooth(reach,7.2,a)*smooth(-4,-.4,v)*smooth(21,5,v)
 const step=v+.38*a+1.25*ripple
 const apron=Math.min(path+.75-.56*Math.max(0,a-5)+.55*ripple,
   sill+3.8-5.15*smooth(4,7,step)-4.2*smooth(10,13,step)-.39*Math.max(0,v-6))
 const low=floor+Math.max(0,apron-floor)*spread
 const ridge=left
   ? smooth(4.8,7.75,a)*smooth(20,14,a)*smooth(-.6,1.6,v)*smooth(10,3,v+.2*(a-9)+1.8*ripple)
   : smooth(4.7,7.8,a)*smooth(16,10,a)*smooth(-3,1,v)*smooth(13,5,v+.45*(a-8)-1.65*ripple)
 const high=left?sill+5.35+1.5*ripple-.78*Math.max(0,v-1):sill+2.55+1.34*ripple-.72*Math.max(0,v-2)
 return low+Math.max(0,high-low)*ridge
}
