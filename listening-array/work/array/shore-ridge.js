// Survey the actual waterline after both turns have been graded. A
// distance to the ocean works on both sides of the changing coastline,
// including the two lips of the drowned fault. Heights, stone seams and
// vegetation are derived from this one survey on the collision grid.
import {smooth,limestone,seams} from './plains-cliff.js'
import {offsetZ,offsetX,survey} from './plains-bend.js'
import {layBeds} from './sheer-beds.js'
import {washShoulder} from './wash-shoulder.js'
import {crossings} from './wastes-land.js'
const {sin,cos,abs,min,max,hypot,round}=Math
const mix=(a,b,t)=>a+(b-a)*t
let W,left,top,strata,faces
const cell=(x,z)=>(round(z)-top)*W+round(x)-left
export const outcrop=(x,z)=>(strata[cell(x,z)]||0)/255
export const face=(x,z)=>(faces[cell(x,z)]||0)/255

// Signed chamfer distance with sub-metre shoreline seeds. The slight
// smoothing is confined to the distance measurement, never the village,
// the Badlands shelves, the roads, or the bridge seats.
function coastDepth(field,n){
 const d=new Float32Array(n),a=new Float32Array(n)
 for(let k=W;k<n-W;k++){
   const h=field[k]
   if(h<=-14)continue
   const q=min(field[k-W],field[k+W],field[k-1],field[k+1])
   d[k]=q<=-14?(h+14)/(h-q):62
 }
 for(let k=W;k<n-W;k++)if(d[k]>1)d[k]=min(d[k],1+d[k-1],1+d[k-W],1.4142+d[k-W-1],1.4142+d[k-W+1])
 for(let k=n-W-1;k>=W;k--)if(d[k]>1)d[k]=min(d[k],1+d[k+1],1+d[k+W],1.4142+d[k+W-1],1.4142+d[k+W+1])
 for(let pass=0;pass<2;pass++){
   for(let k=2*W;k<n-2*W;k++)if(d[k]>0&&d[k]<60)a[k]=(d[k-1]+d[k+1]+d[k-W]+d[k+W]+4*d[k])*.125
   for(let k=2*W;k<n-2*W;k++)if(d[k]>1&&d[k]<57)d[k]=a[k]
 }
 return d
}
function treatment(x,z){
 // Preserve the hall cove, its old channel face and both stair openings.
 const west=smooth(90,150,z)
 const bay=smooth(53,94,z)*smooth(-212,-171,x)
 const gate=z<425?smooth(8,32,abs(x)):1
 const opening=smooth(40,57,-x)*smooth(47,78,z)
 return max(west,bay*opening)*gate
}
export function shoreRidge(field,width,farX,north){
 W=width;left=farX;top=north
 const fault=offsetZ+crossings[1],limit=fault+272,n=(limit+18-top)*W
 const d=coastDepth(field,n)
 strata=new Uint8Array((740-top)*W)
 faces=new Uint8Array(n)
 // Follow the grain around both arcs with staggered courses. Fade into
 // the dry bluffs before the first deep wash. A saddle is still higher
 // than a standing observer on the field, except at the two landings.
 for(let z=49;z<715;z++)for(let x=-480;x<302;x++){
   const k=cell(x,z),r=d[k]
   if(!r||r>55)continue
   const opacity=treatment(x,z)*smooth(792,702,x>=32?-survey(x,z)[0]:600)
   if(!opacity)continue
   const inside=x> -208&&z<456
   const key=inside?144*Math.atan2(z-224,-x):184+151*Math.atan2(z-404,-238-x)+.43*x+.15*z
   const rugged=.91*sin(.123*x+.14*z)+.64*cos(.196*x-.113*z)
   const depth=24.9-r+1.7*sin(key*.061)+rugged
   if(depth< -29)continue
   const foot=7.4+.29*sin(.089*key)+.16*rugged
   const lift=limestone(key,z*.6-x*.4,depth)
   const screen=(9.85+.72*cos(key*.18)+.42*sin(key*.6))*smooth(-9,13,depth)
   const raw=foot+max(screen,lift)
   const crest=raw<21?raw:21+3.3*(1-Math.exp((21-raw)/3.3))
   // Do not stack a second ridge on top of the existing northern one.
   const rise=max(0,crest-max(foot,field[k]))
   field[k]+=opacity*rise*smooth(2,9,r)
   strata[k]=round(255*opacity*seams(key,z*.6-x*.4,depth))
 }

 // Project from each exterior vertex toward the edge of the upper turf.
 // A faceted, near-vertical wall and a low tidal bench sit under that
 // edge. The same triangles are used for contact and waterline foam.
 const shelved=field.slice(0,n)
 for(let z=50;z<limit;z++)for(let x=-484;x<607;x++){
   const k=cell(x,z),r=d[k]
   if(r<.001||r>11.5)continue
   const coverage=treatment(x,z)*smooth(limit,limit-90,z)
   if(!coverage)continue
   const gate=abs(z-fault)<55?smooth(10,25,abs(x-offsetX-24)):1
   const ax=d[k+2]-d[k-2],az=d[k+2*W]-d[k-2*W]
   const scale=max(0,11.5-r)/max(.1,hypot(ax,az))
   const l=k+round(ax*scale)+W*round(az*scale)
   if(d[l]<5)continue
   const h=shelved[l]*.46+.135*(shelved[l-1]+shelved[l+1]+shelved[l-W]+shelved[l+W])
   if(h<0)continue
   const flute=.75*sin(.87*x+.315*z)+.54*cos(.483*x-.908*z)+.36*cos(1.36*x+.83*z)
   const joint=.65*cos(.185*x-.231*z)+.45*sin(.411*x+.14*z)+.24*flute
   const lip=6.1+.69*joint+.37*flute
   const drop=3.95+1.13*joint+.56*flute
   const breakY=h-drop
   const f=(r+.47*flute*smooth(0,2,r)*smooth(lip,lip-2,r))/lip
   const shelf=.16+.052*joint
   const ramp=.19*smooth(0,shelf,f)+.67*smooth(shelf+.06,.87,f)+.14*smooth(.83,1,f)
   const wall=mix(-14,breakY,ramp)
   const rise=mix(wall,h,smooth(lip,11.5,r))
   field[k]=mix(shelved[k],rise,coverage*gate*smooth(11.5,8,r))
   // The grey face starts several metres below the grass or sandstone
   // cap. Only the colour wraps behind the protected bridge footings.
   faces[k]=round(255*coverage*smooth(1.9,3.7,h-field[k])*smooth(9.1,6.4,r))
 }
 washShoulder(field,d,strata,cell,shelved)
 layBeds(field,d,W,left,top,faces,fault,offsetX+24)
}

