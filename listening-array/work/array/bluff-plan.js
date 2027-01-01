import {foreground} from './foreground.js'
import {riverBed} from './river-plan.js'
import {highlandReturn} from './highland-plan.js'
import {channelStacks,coastSeed,stoneStacker} from './shore.js'
import {inclineRange} from './incline.js'
import {landingRocks as buildRocks} from './bluff-rock.js'
// East of Cableway. The datum of the sea is -14 m. The lower beach
// continues under the surface until the floor rolls off into deep water.
const {abs,min,max,sin,cos,floor,hypot}=Math
const knots=[
 [-26,-274,4],[-14,-274,4],[-6,-275,4.65],[3,-280,2.05],[10,-284,2.5],
 [18,-285,-.55],[26,-281,-3.1],[32,-280,-6.7],[42,-285,-9.2],
 [49,-287,-12.7],[56,-287,-13.36],[64,-287,-13.5],[72,-290,-13.31],
 [81,-298,-12.6],[90,-300,-9.2],[97,-306,-7.9],[105,-308,-4.33],
 [118,-305,-1.94],[125,-310,1.45],[131,-310,2.43],[139,-303,3],[172,-303,3]]
function curve(x,k){
 let i=1
 while(i<knots.length-1&&x>knots[i][0])i++
 const a=knots[max(i-2,0)],b=knots[i-1],c=knots[i],d=knots[min(i+1,knots.length-1)]
 const u=c[0]-b[0],t=min(1,max(0,(x-b[0])/u))
 return b[k]+(c[k]-b[k])*t*t*(3-2*t)+u*t*(1-t)*
   ((1-t)*(c[k]-a[k])/(c[0]-a[0])-t*(d[k]-b[k])/(d[0]-b[0]))
}
export const ease=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
export const pathAt=x=>curve(x,1)
// Share this crossfall between the turf and the outer courses of rock.
function benchAt(x,z){
 return curve(x,2)-.5*max(0,pathAt(x)-z-1.65)
}
export function landingRocks(solid,stone,trace,grass){
 buildRocks(solid,stone,trace,grass,benchAt)
}
export function shore(x){
 return 7+sin(x*.24)+1.1*cos(.087*x)+7*ease(35,55,x)*ease(88,69,x)+6*ease(103,115,x)+5*ease(130,145,x)
}
function bluff(x,z){
 const base=curve(x,2),d=z-pathAt(x),k=abs(d)
 const bend=ease(36,50,x)*ease(90,76,x)
 const ledge=shore(x)
 const roll=sin(x*.26+.19*z)*.62+sin(z*.26-x*.081)*.75+sin(x*.43-z*.51)*.13
 const tips=ease(128,139,x)
 const edge=min(x+24.5,166-x,ledge+d,-z-270+ease(10,32,x)*1.8+1.75*ease(4.6,1.3,abs(x+13.7)))
 const landing=ease(6,3,abs(x+20))*ease(-275,-271,z)
 let y=base+(.04+.095*sin(.5*x+.65*z))*(1-tips)+ease(1.6,7,k)*(1-tips)*
    (roll*(1-.84*bend)+(d>0?.95:-.09))
 if(d>0)y+=ease(5,18,d)*(3+roll*1.4)*(1-tips)
 // Carry the meadow back to the cove. Replace the two steep knolls
 // with a shallow rise toward the cliff, easing level by the kitchen.
 if(x>77&&x<140&&d>2.5){
   const rise=1.34*ease(5,22,d)*ease(125,102,x)
   const lawn=base+.14+.13*roll+.19*ease(7,21,d)+rise
   y=mix(y,lawn,ease(77,88,x)*ease(140,135,x)*ease(2.5,7,d))
 }
 if(d<0)y=mix(y,-14.38+.1*roll,ease(mix(ledge-4,1.68,bend),mix(ledge+3,5.36,bend),-d))
 if(x>49&&x<67&&z> -285&&z< -274)y=mix(y,-13.53,ease(-285,-284,z))
 // Shallow sand beside the trail and inside the cleft, including the low
 // shelf on the inland side. The underwater apron also has collision.
 y=mix(y,-14.41+.09*roll,ease(.1,-3,edge))
 y=mix(y,-18.6,ease(-6,-12,edge))
 if(x>132&&z<-305){
   // Cut the approach only as wide as the stair cheeks. The surrounding
   // bank now beds the ends of both concrete parapets.
   const opening=ease(-310,-314,z)
   const w=ease(4+2.1*opening,3+1.28*opening,abs(x-145))*ease(-305,-308,z)
   y=mix(y,min(y,2.69+.4*(z+306)),w)
 }
 if(x< -15&&z>=-276)y=mix(y,4,landing)
 if(x>=-22&&x<=-18&&z>=-274)y=4
 // Bed the lawn into the two limestone shoulders. The old west edge
 // dropped several metres *between* their crowns, then rose too sharply
 // for a walking stride to get back onto the grass.
 if(x===-26&&z>=-277&&z<=-269)y=3.27
 if(x>=-25&&x<=-23&&z>=-277){
   const foot=3.37+.058*cos(.93*z)
   y=mix(foot,4,(x+25)/2)-.17*ease(-269,-268,z)
 }
 // Ease the fall towards the surf. Carry this slope just under the
 // crowns, then turn down the seaward face outboard of the walk.
 if(x>9&&x<43&&d< -1.65){
   const outer=-291+4*ease(15,30,x)-ease(35,40,x)
   const grade=ease(9,14,x)*ease(43,39,x)*ease(outer-1,outer,z)
   y=mix(y,benchAt(x,z),grade*ease(1.65,3.28,-d))
 }
 // Keep the inlet under the balcony, drawing its southern lip in
 // beneath the stair and the roots of the windward pine.
 if(x>159)y=mix(y,-14.46,ease(159,165,x)*ease(-309,-306,z)*ease(-298,-301,z))
 return mix(y,-18.6,ease(10,5,abs(x-145))*ease(-321,-325,z))
}
// Irregular rock shelf. Preserve flat rectangular contact pads at the labs.
const pads=[[35,119,-430,-404],[80,122,-463,-415],[122,175,-507,-453],[177,232,-526,-420],[177,223,-420,-367],
 [98,137,-410,-376],[133,163,-450,-373],[97,204,-423,-403],[162,183,-452,-395]]
export function locality(x,z){
 let r=999
 for(const [a,b,c,d] of pads)r=min(r,hypot(max(a-x,0,x-b),max(c-z,0,z-d)))
 return r
}
function island(x,z){
 const d=locality(x,z),v=.85*sin(x*.19+z*.2)+.54*sin(.44*x-.13*z)+.31*sin(z*.46)
 const bank=6+v*1.7+1.1*cos(z*.22)+1.53*sin(x*.26)
 const y=ease(0,5,d)*(.81+v*.73)
 // Sink the grass beneath the northern bearing. Include the surrounding
 // grid vertices so no flat triangle can share the bridge's top plane.
 const bed=abs(x-145)<=4&&z>=-376&&z<=-373?-.07:y
 // The gap between the two gardens is inland. Keep its rolling soil
 // through the bend and let riverBed alone carve the bank and channel.
 const riverShelf=x>=163&&x<=177&&z>=-395&&z<=-373
 const coast=riverShelf?0:ease(bank,bank+7.3,d)
 const base=mix(bed,-18.4,max(coast,ease(11,4,abs(x-145))*ease(-373,-368,z)))
 // An apron of grass and scree rises into the new spine behind the fork.
 const taper=ease(-442,-467,z)*ease(-519,-495,z)
 const knoll=ease(157,170,x)*ease(191,175,x)*ease(20,22.5,hypot(x-148,z+480))
 // Pack the old washout beneath the fallen limestone as far as the
 // grass at its foot. No strip of steep terrain remains beside the rim.
 const fill=x>106&&x<122&&z<=-464&&z>-481?
   mix(-18.4,.03,ease(8,5,abs(x-114))*ease(-481,-477,z)):-18.4
 // Let the grass run under the limestone at the outside of the gully.
 const toe=x>228&&x<246&&z< -420&&z> -485?
   mix(-18.4,.24+.18*v,ease(245,239,x)*ease(-420,-429,z)*ease(-485,-475,z)*ease(228,231,x)):-18.4
 // Carry the grass past the maple behind the baths. The old coastline
 // cut inland here, leaving a deep slot before the limestone shelf.
 let bathBank=-18.4
 if(x>224&&x<242&&z> -422&&z< -395){
   const bend=ease(-410,-416,z),lip=ease(-404,-400,z)
   const edge=232+4*bend+2*lip
   const rise=(.96+.08*v+.25*bend)*ease(225,231,x)*ease(-422,-416,z)
   const turf=mix(max(bed,rise),.22,ease(229+2*bend+lip,234+3*bend+lip,x))
   bathBank=mix(-18.4,turf,ease(224,227,x)*ease(edge+6,edge,x)*ease(-422,-419,z)*ease(-395,-398,z))
 }
 const land=riverBed(x,z,max(base,fill,toe,bathBank)+knoll*taper*(5.6+v*.95))
 if(z< -479&&z> -491&&x>192&&x<224){
   // The two cheeks of the pool taper upstream into the water and
   // downstream into the riverbanks, with a clear cut through the middle.
   const bank=ease(-490,-485,z+.55*sin(.88*x))*ease(-479,-483,z)*ease(3.2,4.7,abs(x-205))
   return max(land,bank*ease(192,193.5,x)*ease(224,221,x)*(.93+.13*sin(.92*x+.26*z)))
 }
 return land
}
function table(l,r,n,s,fn){
 const w=r-l+1,data=new Float32Array(w*(s-n+1))
 for(let z=n;z<=s;z++)for(let x=l;x<=r;x++)data[(z-n)*w+x-l]=fn(x,z)
 function sample(x,z){
   if(x<l||x>=r||z<n||z>s)return -18.6
   const i=floor(x),j=min(s-1,floor(z)),u=x-i,v=z-j,p=(j-n)*w+i-l
   const a=data[p],b=data[p+1],c=data[p+w],d=data[p+w+1]
   return u+v<=1?a+(b-a)*u+(c-a)*v:d+(b-d)*(1-v)+(c-d)*(1-u)
 }
 return {l,r,n,s,sample}
}
export const headland=table(-40,182,-348,-268,bluff)
export const campus=table(22,253,-545,-348,island)
export const bluffHeight=(x,z)=>(z< -348?campus:headland).sample(x,z)
export const pines=[[-13.7,2.75,5.6],[2,-4.2,4.7],[97,20.6,6.3,37],[21,6.3,4.2],
 [27,-2.56,3.1],[84,5,4.89],[95,-2.45,5.4],[99,7.6,4.2],
 [116,9,5.4],[124,-6.54,6.1],[127,-7.8,3.1],[138,-4.2,5.8],[164,6.23,5.5]]
export const relays=[[7,-4.05]]
export const maples=[[91,4.7,5.3],[111,-6.9,6.3],[129,7,7.4]]
// Walk through the slot under the arch on its inland side. The far toe
// and the bents at the landward end are separate from the shallow floor.
// The east retaining wall of the spillway meets the offshore limestone.
// Each overlapping spur supplies both the rendered stack and its footprint.
export const spillwaySpurs=[
 [232.8,-481.1,7.5,6.9,7.1],[237,-487.4,7.3,10.4,11.3],
 [232,-493,6.9,9.1,12.5],[234,-504.3,7.7,10.5,11.1],
 [233.5,-515.6,7.4,9.3,12.8],[229.3,-477.5,3.96,3.7,8.8],
 [233.3,-476.3,2.94,3.33,7.2],[227,-476.45,2.39,2.35,8.19],
 [225.76,-481.5,4.23,5.8,10.81],[225.7,-489,4.3,6.25,9.52],
 [226.4,-496.1,4.64,5.8,13.84],[225.53,-503.2,4.42,6.11,14.31],
 [225.68,-510.2,4.22,6.24,15.5],[224.5,-514.3,4.38,3.61,22.9],
 [227.21,-514.59,2.81,3.87,21.81],[221.87,-513.67,1.72,4.58,21.92],
 [235.72,-436.9,2.83,4.5,4.52],[236.55,-451.9,3.52,5.8,6.75],
 [235.19,-466.35,2.83,4.81,5.24]
]
// Exposed bedding below the archive and around the bend to the dish.
// Each entry gives x, z, two radii, and the top above station datum.
export const archiveShore=[
 [26,-399,4,5,-6.6],[29,-393.6,5.8,4.8,-.36],[34.6,-391,3.4,4,-3.5],
 [38,-395.7,5,4.8,-5.2],[44.1,-396.8,5.6,4.5,-9.6],
 [49.5,-395.8,6.7,4.7,-5.9],[54.5,-392.8,4.6,4.4,-1.4],
 [58.7,-391.8,3.6,4.1,-4],[63,-394.1,5.5,4.8,-6.6],
 [29.7,-386.8,2.4,2.8,-11.8],[36,-387,3.6,2.7,-10.5],
 [51.8,-387.7,4.1,3.4,-8.3],[56.7,-386,2.3,2.6,-11.2],
 [62.5,-389.5,4.7,3.7,-10.6],
 [66.6,-387.4,2.7,2.2,-12.6],[89.5,-386,4,6.2,-3.8],
 [89.1,-379.8,4.4,5.2,-6.3],[92.3,-375.6,4.8,4.9,-1.1],
 [85.2,-379,3.4,3.6,-9.6],[85.8,-375.1,2.1,2.7,-12.6]
]
// The archive lawn turns north here. Wrap the bedding around that
// return, with a few low, wave-cut shelves at the foot of the bluff.
export const archiveReturn=[
 [25.03,-398.29,4.62,4.1,-1.54],[24.86,-403.84,4.78,5.12,.42],
 [25.92,-409.77,4.65,5.17,-.29],[25.15,-415.13,5.62,5.4,-.91],
 [22.83,-420.52,4.85,4.95,.19],[22.72,-425.64,3.9,4.17,-2.07],
 [20.37,-401.54,3.7,4.39,-7.61],[20.88,-407.77,2.98,3.56,-10.57],
 [20.72,-416.93,3.63,3.76,-5.94],[17.99,-419.46,2.39,3.14,-10.72]
]
// A block fallen from the ridge into the narrow cleft behind the nursery.
// The edges are chipped back toward its flat upper face.
export const nurseryRock=[
 [109,-468.2],[108.7,-472.5],[109.3,-477.5],[111.6,-479.6],[117.1,-478.6],
 [118.3,-474.2],[118.1,-470.2],[117.65,-467.4],[116.4,-465.6],
 [114.1,-465.1],[112.7,-465.2],[111.5,-465.04],[109.8,-466.4]
]
export const nurseryCrown=1.86
// Both ridge passes approximate the foot of the cliff with wide slices.
// Cut them back to the turbine house walls, including its window recesses.
export function cliffFoot(solid,l,r,b,t,n,s){
 if(r<=166||l>=180||s<=-533.6||n>=-520)return solid?.(l,r,b,t,n,s)
 if(l<166)solid?.(l,166,b,t,n,s)
 if(r>180)solid?.(180,r,b,t,n,s)
 if(n< -533.6)solid?.(max(l,166),min(r,180),b,t,n,-533.6)
 if(s> -520)solid?.(max(l,166),min(r,180),b,t,-520,s)
}
// Replay the same stack offsets and chipped rims in the collision pass.
// Only the low shelf behind the baths needs walkable caps here.
export const campusSeed=()=>coastSeed(3743102869)
export function campusSpurs(solid,stone={tri(){}},trace=()=>{},perimeter=campusSeed()){
 function cap(l,r,b,t,n,s,flags){
   const box={min:{x:l,y:b,z:n},max:{x:r,y:t,z:s}}
   solid(l,r,b,t,n,s,{...flags,
     rayRange(p,d,len,pad){return pad?null:inclineRange(this,box,p,d,len)}
   })
 }
 for(const [x,z,w,d,h,shelf] of [[87,-396,9,8,26],[71,-394,9,7,33],[63,-440,6,8,21],
   [92,-475,14,10,37],[106,-480,8,10,29],[114,-494,6,13,39],[133,-516,12,7,25],
   [161,-516,17,8,42],[242,-463,9,18,37],[245,-438,10,14,31],[232,-405,7,13,19,true],
   [230,-382,5,8,13],[173,-363,6,4,14],[119,-363,5,4,9]]){
   const spur=stoneStacker(stone,trace,perimeter,shelf&&solid?cap:null)
   for(let j=0;j<3;j++)spur(x+perimeter(-.44,.44)*w,z+perimeter(-.35,.35)*d,
     w*perimeter(.6,.97),d*perimeter(.6,.96),-17,h*perimeter(.66,1.04),perimeter(-1,1),11,j)
 }
}
export function bluffSolids(solid){
 channelStacks(bluffHeight,solid)
 campusSpurs(solid)
 landingRocks(solid)
 for(const [x,d,h] of [...pines,...maples]){
   const z=pathAt(x)+d,y=bluffHeight(x,z)
   solid(x-.245,x+.245,y-.4,y+h*.62,z-.245,z+.245,{tree:true})
 }
 for(const [x,d] of relays){
   const z=pathAt(x)+d,y=bluffHeight(x,z)
   foreground(()=>solid(x-.64,x+.64,y-2,y+2.53,z-.64,z+.64))
 }
 for(const [a,b,n,s,h] of [[47,72,-313,-303,18],[50,66,-319,-312,13],
    [47,50,-280,-270,23],[66,69,-280,-270,23],[50,66,-275.5,-270,23],[39,47,-277,-271,14],[68,75,-280,-271,11]]){
   solid(a,b,-17,h,n,s)
 }
 solid(50,69,10.2,21,-304,-279)
 solid(50,66,-8.55,23,-280,-275.5)
 // The two irregular ridges follow separate courses. Keep their lower
 // outcrops solid where players can leave the trail and cross the grass.
 const toe=(x,z,w,d,h)=>{
   for(let i=-2;i<=2;i++){
     const v=d*[.53,.86,.96,.86,.53][i+2]
     cliffFoot(solid,x+(i-.5)*w*.39,x+(i+.5)*w*.39,-17,h,z-v,z+v)
   }
 }
 for(let j=0;j<9;j++){
   const x=-6+j*6
   toe(x,pathAt(x)+11+sin(j*.5),5.22,5.33,6+5*sin(j*.9))
 }
 // Rear of the first ridge runs all the way into the court abutment.
 // Most of the toe is already covered by the outcrops above.
 for(const [a,b,n,h] of [[-11,-8.5,-263,6.5],[-8.5,-3,-264,10],
   [-3,7,-265,11.5],[7,15,-269,8.3],[15,26,-271,4.5],
   [26,34,-268,7.7],[34,44,-269,9.5]])solid(a,b,-17,h,n,-258)
 for(let j=0;j<13;j++)toe(80+j*6.5,-274+sin(j*.51)*5,6.94,6.8,10+6*sin(j*.67))
 for(const [x,z,w,d,h] of spillwaySpurs)toe(x,z,w,d,h)
 for(const [x,z,w,d,h] of [...archiveShore,...archiveReturn])toe(x,z,w*.74,d*.74,h)
 // Fit the collision to the same broken perimeter as the cap.
 const zs=nurseryRock.map(p=>p[1]),end=max(...zs)
 for(let z=min(...zs);z<end;z+=.36){
   const row=z+.18,ends=[]
   let a=nurseryRock.at(-1)
   for(const b of nurseryRock){
     if((a[1]>row)!==(b[1]>row))ends.push(a[0]+(b[0]-a[0])*(row-a[1])/(b[1]-a[1]))
     a=b
   }
   if(ends.length>=2)solid(min(...ends)-.12,max(...ends)+.12,-16.8,nurseryCrown,z,z+.36)
 }
 toe(64,-305,5,4,7)
 toe(48,-309,5.8,5.5,3)
 for(const [x,z,w,d,h] of [[87,-396,8,7,7],[71,-394,8,7,11],[63,-440,6,7,4],[92,-475,12,10,18],
   [106,-480,7,9,10],[114,-494,6,12,17],[133,-516,11,6,6],[161,-516,17,8,23],
   [242,-463,8,16,17],[245,-438,8,12,12]])toe(x,z,w,d,h)
}
// Never record a point on a cliff, in deep water, or midway through a jump.
// On a ruined span, move the recovery point to the middle of the last slab.
export function bluffReturn(g,p){
 if(p.z> -259||p.x< -45)return false
 const x=p.x,z=p.z
 if(highlandReturn(g,p))return true
 if(p.y> -15.16){
   if(g.grounded&&p.y> -13.86){
     if(x>134&&x<156&&z< -321&&z> -371){
       for(const span of spans){
         const [cx,a,b,y,w]=span
         if(abs(x-cx)<=w/2&&z<=-a&&z>=-b&&abs(spanHeight(span,x,z)-p.y)<.06)g.reefSafe=[cx,y,-(a+b)/2]
       }
     }else if(z<=-268&&abs(p.y-bluffHeight(x,z))<.04&&
       (z> -348&&x>=-20&&x<151&&abs(z-pathAt(x))<1.5||z<=-369&&p.y>=-.01&&locality(x,z)<1.3)){
       g.reefSafe=[x,p.y,z]
     }
   }
   return false
 }
 p.set(...(g.reefSafe||(z< -348?[145,0,-377]:[-20,4,-274])))
 return true
}
// x, distance north, end, centre height, width, fall in world X and Z.
// Lower crossing 0–1–2–3–4 or high ribs 0–8–9–4, then the shared beam.
export const spans=[
 [145,314,324,0,6.8,0,0],
 [142,326.75,331.55,-.9,4.6,.09,.065],
 [138.65,334.05,337.8,-2.05,3.4,.16,-.015],
 [143.75,338,341.4,-.53,3.5,.07,.06],
 [146,344.35,349.45,.55,5.7,.055,.035],
 [149.55,351.9,359,-1.08,2.35,-.115,.04],
 [144.3,360.6,365.92,-.7,4,-.074,-.049],
 [145,370,376,0,6.8,0,0],
 [148.5,327.6,332.6,1.24,3.4,.12,-.055],
 [151.25,335.9,340.55,2.47,2.7,-.08,.102]]
export function spanHeight([cx,a,b,y,w,dx,dz],x,z){
 return y+dx*max(-w/2,min(w/2,x-cx))+dz*(max(-b,min(-a,z))+(a+b)/2)
}
