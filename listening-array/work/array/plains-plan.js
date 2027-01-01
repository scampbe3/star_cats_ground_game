import {gradeCamp} from './field-camp/plan.js'
import {shoreRidge} from './shore-ridge.js'
import {gradeRail,crossingX} from './market-rail-plan.js'
import {rim,weight,pastureHeight,pastureEast,bendDistance} from './common-bend.js'
import {townX,townZ} from './plains-bend.js'
// West of the Tide Lens. The mesh and the walk solver share a metre grid
// and the same diagonal, including the last row of the old headland.
import {smooth,ridge,escarpment,channelShore,channelHill,passShoulder} from './plains-cliff.js'
import {onPlains,survey,turnedCell,downstream} from './plains-bend.js'
import {pasture,wash,badlands} from './badlands-plan.js'
import {margin,basin,sinkhole,collapsedBed} from './wastes-land.js'
export {smooth}
const {sin,cos,min,max,exp,floor,abs}=Math
export const crestMargin=7.3
export const passN=23,lipX=-25,farX=-667,north=-136,south=basin.z+332
export const vanes=[[-66,27,-.20,1.12],[-154,51.2,.34,.98],[-259,2.6,-.39,1.07]]
const bell=(x,z)=>exp(-x*x-z*z)
const width=pastureEast-farX+1
// A wind-scoured track wanders from the stairhead past the three dials.
// Its edges are picked out in short grass instead of paving.
const bends=[[1,49],[9,47],[19,41],[32,43],[46,36],[55,37],[67,29.8],
 [88,34],[110,18],[122,19],[150,47],[167,45],[194,14],
 [217,22],[244,4],[265,8],[297,30],[320,31],[355,22],[399,13],[444,10],[493,8],[537,13],[565,18]]
export function track(x){
 let i=1
 while(i<bends.length-1&&-x>bends[i][0])i++
 const [x0,z0]=bends[i-1],[x1,z1]=bends[i]
 const [a,b]=bends[max(0,i-2)],[c,d]=bends[min(i+1,bends.length-1)]
 const t=max(0,min(1,(-x-x0)/(x1-x0)))
 return z0+(z1-z0)*t*t*(3-2*t)+(x1-x0)*t*(1-t)*((1-t)*(z1-b)/(x1-a)-t*(d-z0)/(c-x0))
}
// A narrow footpath leaves the second swale and follows the folds of
// the north pasture, ending at the low tread of the seed house stairs.
export const seedPorch={x:-179,z:-37.65}
// From the upper landing round the west shoulder to the field path.
// A lateral offset follows the tread's normal, so the outside edge
// naturally takes a longer stride than the inside edge of the turn.
export function seedStair(t,across=0){
 const x=-3.7-.63*t-t*(1-t)*(11.75-7.2*t)
 const slope=(-12.38+37.9*t-21.6*t*t)/8.4
 const dx=across/Math.sqrt(1+slope*slope)
 return [x+dx,1.15+8.4*t-slope*dx]
}
export function seedPathX(z){
 // One shallow arc from the bottom step to the existing fork, leaving
 // the lone pine on the uphill side of the path.
 const t=max(0,min(1,(z+28.1)/91.1))
 return seedPorch.x-4.33-8.96*t+16.6*t*(1-t)
}
export function seedTrail(x,z){
 if(x< -201||x> -179||z< -30||z>65)return 0
 const dx=seedPathX(z+.5)-seedPathX(z-.5)
 const d=abs(x-seedPathX(z))/Math.sqrt(1+dx*dx)
 return smooth(1.66,.42,d+.1*sin(z*1.28+x)+.068*cos(x*2.7-z*.77))*smooth(65,63,z)*smooth(-30,-28,z)
}

// Carry the ridge forward on either side of the cut. Both the meadow
// mesh and the walking surface are sampled from this same stone bed.
export function seedBed(x,z){
 const u=x-seedPorch.x,v=z-seedPorch.z
 if(u< -16||u>16||v< -11||v>10)return 0
 const edge=v+.038*(u+.6)*(u+.6)+.37*sin(.84*u+.45*v)-1.5*smooth(-4,-9,u)
 return smooth(16,9,abs(u))*smooth(8.6,4.7,edge)*smooth(-11,-8,v)
}
function seedSlope(x,z,y){
 const u=x-seedPorch.x,v=z-seedPorch.z
 const bed=seedBed(x,z),q=v+.024*u*u+.37*sin(.69*u-.37*v)-2.4*smooth(-5,-9,u)-.95*smooth(4,7,u)
 const shelf=14.22-.325*q-.99*smooth(-3.8,-2.8,q)-1.29*smooth(-.6,.66,q)
   -.81*smooth(2.9,4.1,q)+.14*sin(1.64*u+.23*v)
 const wall=seedStair(max(0,min(1,(v-1.15)/8.4)))[0]
 const west=v<0?-3.4-1.05*smooth(-3,0,v):wall-1.28
 const east=3.87+.75*sin(.61*v)
 const wings=max(smooth(west+.25,west-1.35,u),smooth(east-.17,east+1.94,u))
 const rock=bed*max(wings,smooth(-4.42,-5.35,v))
 y+=rock*max(0,shelf-y)
 const cut=smooth(west-1.02,west+.15,u)*smooth(6.8,3.72,u)*smooth(.1,2.7,v)*smooth(11.3,9.4,v)
 const bench=7.45-.109*(v-4)+.044*cos(u*1.08)
 return y+cut*(min(bench,y)-y)
}
// Match the two original routes at the ends of the new town approach.
export function avenue(Z){
 const dx=-240+track(-112-Z)
 const u=townX+track(townZ-Z)
 const route=dx+(u-dx)*smooth(171,352,Z)
 if(Z<=60||Z>=174)return route
 // A long approach up the swale and a straight sightline through the
 // span. Swing back towards the pasture well beyond the abutments.
 const approach=crossingX+12.5*smooth(116,76,Z)
   -5.6*smooth(128,150,Z)+16.4*smooth(150,184,Z)
 return route+(approach-route)*smooth(60,75,Z)*smooth(174,160,Z)
}
export function plainRoad(X,Z){
 const turn=bendDistance(X,Z)
 const north=Z<=474?abs(X-avenue(Z)):1e3
 return min(turn,north)
}
export function tread(x,z){
 if(x< -540){
   const r=abs(z-wash(-x))
   return smooth(868,697,-x)*smooth(2.05,.4,r)
 }
 if(x>0||z< -10||z>55)return 0
 let distance=abs(track(x)-z)
 if(x< -196&&x> -287){
   const [X,Z]=onPlains(x,z)
   distance+=(abs(X-avenue(Z))-distance)*smooth(75,81,Z)*smooth(174,166,Z)
 }
 return smooth(0,-5,x)*smooth(-570,-515,x)*smooth(2.1,.34,distance+.19*sin(x*1.69+z*.48)+.14*cos(z*3-x))
}
export function inland(x,z,toe=escarpment(x),b=channelShore(x)){
 const d=lipX-x
 const a=toe-11-17*smooth(41,54,-x)
 // Measure the margin across the bend, not down the z axis. A constant
 // strip of rock needs more rows where the shore turns south.
 const t=d/18,slope=max(0,32*6*t*(1-t)/18)*smooth(43,34,-x)
 const old=min(z-a,(b-z)/Math.sqrt(1+slope*slope),93-z+8*smooth(20,0,d))
 return x< -1068?margin(-x,z,old):old
}
function height(x,z,edge){
 const d=lipX-x,toe=escarpment(x),shore=channelShore(x),margin=inland(x,z,toe,shore)
 const join=passShoulder(x,z)
 if(margin<0&&!join)return -18
 if(x<=-865)return -18+(18+badlands(-x,z))*smooth(.4,crestMargin,margin)
 // Looking through the gap, the foreground falls away into a swale.
 // The first wind station is on its right shoulder. A higher series of
 // ridges weave past one another all the way to the western point.
 const rolls=4.65+2.55*sin(.074*d+.044*z+1.07*sin(.054*z))+
   1.92*cos(.099*d-.082*z)+1.22*sin(.137*d+.069*z)+1.12*cos(.144*z+.031*d)
 const knolls=5.95*bell((d-41)/17,(z-26)/13)
    +5.44*bell((d-129)/28,(z-52)/21)+4.76*bell((d-227)/32,(z-1)/30)
    +3.3*bell((d-195)/36,(z-73)/27)+4.75*smooth(206,299,d)
 const swale=4.2*bell((d-38)/32,(z-50)/18)
 const ripple=.145*sin(.49*d+.26*z)+.13*cos(.37*z-.25*d)+.05*cos(.89*z+.46*d)
 const old=min(17.6,rolls+knolls-swale+ripple+3.74*bell((d-237)/22,(z-5)/23))
 // The third vane overlooks low folds of grass that give way to a
 // shallow shelf. Leave the contours of the inner plains unchanged.
 const folds=1.3*sin(.032*x+.015*z)+.64*cos(.056*z-.028*x)+.4*cos(.061*x+.015*z)
 const fields=7.45+.19*sin(.024*x-.017*z)+.11*cos(.053*z+.016*x)+.036*sin(.12*x+.095*z)
 const low=fields+(1-smooth(311,397,-x))*(1.53+folds)
 const meadow=old+(low-old)*smooth(269,326,-x)
 const common=smooth(388,404,-x)*smooth(538,525,-x)*smooth(-46,-33,z)*smooth(66,52,z)
 // Unfold the old shore into low pasture. Let the higher hills peter
 // out before adding the two courses of limestone on the new coast.
 const apron=smooth(-26,-61,z)
 const bank=6.3+folds+.53*cos(.09*x+.04*z)+.32*sin(.135*z-.11*x)+ripple*.44
 const turf=meadow+(7.45-meadow)*common+(bank-meadow)*apron*(1-common)
 let y=min(25,turf+ridge(x,z,toe))
 if(x< -543){
   const low=pasture(-x,z)+ridge(x,z,toe)*smooth(663,550,-x)
   y+=(low-y)*smooth(543,596,-x)
   if(x< -680)y+=(badlands(-x,z)-y)*smooth(680,865,-x)
 }
 y=channelHill(x,z,y,shore)
 const t=smooth(0,31,d)
 const land=-18+(18+edge*(1-t)+y*t)*smooth(.4,crestMargin,margin)
 if(!join)return land
 // Span the former sea cut after the shoreline falloff. The shoulder
 // shares the walk mesh and meets the sloping end of the grey cliff.
 const shoulder=10.35+.71*(21-z)-7.8*smooth(14,7,z)+.37*sin(x*.87+z*.39)+ripple
 return land+max(0,shoulder-land)*join
}
export function makePlains(edgeHeight,landing){
 const field=new Float32Array(width*(south-north+1))
 // Rasterize the bend once on the world metre grid, including both
 // shorelines. The walking solver and renderer use the same samples.
 for(let j=north;j<=south;j++){
   for(let i=farX;i<=pastureEast;i++){
     const n=(j-north)*width+i-farX
     const lower=downstream(i,j)
     if(!lower&&(i>lipX&&j<332||j>=684)||lower&&j<332){field[n]=-18;continue}
     const w=weight(i,j)
     if(lower&&(w>0||j<721&&i>=32&&i<446)){
       // Interpolate shore distances, not water heights. This keeps the
       // shelf continuous where the two branches of the coast meet.
       const [x,z]=survey(i,j),m=w===1?rim(i,j):w*rim(i,j)+(1-w)*inland(x,z)
       if(m< -5){field[n]=-18;continue}
       const flat=pastureHeight(i,j,m,landing)
       if(w===1){field[n]=flat;continue}
       const dry=-18+(18+badlands(-x,z))*smooth(.4,crestMargin,m)
       field[n]=flat+(dry-flat)*(1-w)
       continue
     }
     let old=-18
     if(w<1){
       const [x,z]=survey(i,j)
       if(z<=93||x< -1068)old=height(x,z,x< -56?0:edgeHeight(max(16,j)))
     }
     field[n]=w?old+(pastureHeight(i,j,rim(i,j),landing)-old)*w:old
     if(i>=-195&&i<=-163&&j>=-49&&j<=-26)field[n]=seedSlope(i,j,field[n])
   }
 }
 shoreRidge(field,width,farX,north)
 // Soften the last dip on the more direct approach. Keep the existing
 // stair foot intact and feather the cut into the grass on either side.
 for(let z=-27;z<7;z++){
   const x=seedPathX(z)
   const y=4.94+1.89*smooth(-20,-28,z)+2.28*smooth(-20,-5,z)-1.46*smooth(-5,7,z)
   const blend=smooth(-28,-23,z)*smooth(7,-3,z)
   for(let i=floor(x)-8;i<=x+8;i++){
     const k=(z-north)*width+i-farX
     field[k]+=(y-field[k])*blend*smooth(8,1.6,abs(i-x))
   }
 }
 gradeRail(field,width,farX,north,avenue)
 gradeCamp(field,width,farX,north)
 // Carve the dry shaft after the shoreline survey. A below-sea-level
 // sample during that pass would raise coastal cliffs around the wash.
 const r=Math.ceil(sinkhole.radius)
 for(let z=-r;z<=r;z++)for(let x=-r;x<=r;x++){
   const i=(sinkhole.z+z-north)*width+sinkhole.x+x-farX
   field[i]=collapsedBed(x,z,field[i])
 }
 return function sample(x,z){
   if(z<north||z>south||x<farX||x>pastureEast)return -14
   const i=min(pastureEast-1,floor(x)),j=min(south-1,floor(z)),u=x-i,v=z-j
   const n=(j-north)*width+i-farX,a=field[n],b=field[n+1],c=field[n+width],d=field[n+width+1]
   if(turnedCell(i,j))return u<=v?a+(c-a)*v+(d-c)*u:a+(b-a)*u+(d-b)*v
   return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)
 }
}
