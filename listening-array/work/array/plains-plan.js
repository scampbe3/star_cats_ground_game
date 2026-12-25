// West of the Tide Lens. The mesh and the walk solver share a metre grid
// and the same diagonal, including the last row of the old headland.
const {sin,cos,min,max,exp,floor,abs}=Math
export const passN=23,lipX=-25,farX=-607,north=-73,south=93
export const vanes=[[-66,27,-.20,1.12],[-154,51.2,.34,.98],[-259,2.6,-.39,1.07]]
export function smooth(a,b,x){
 const t=min(1,max(0,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
const bell=(x,z)=>exp(-x*x-z*z)
const width=lipX-farX+1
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
export function tread(x,z){
 if(x>0||x< -570||z< -10||z>55)return 0
 return smooth(0,-5,x)*smooth(-570,-515,x)*smooth(2.1,.34,abs(track(x)-z)+.19*sin(x*1.69+z*.48)+.14*cos(z*3-x))
}
// The toe of the Water Gate cliffs runs along the old northern shore.
export function escarpment(x){
 const d=-x-44
 const entry=smooth(0,75,d)
 return 22.72-63*entry+entry*(3.5*sin(.090*d)+3.1*cos(.056*d)+1.6*sin(.183*d))+
   smooth(257,347,d)*(-6+4.7*sin(.044*d))+.39*sin(.61*d)+.18*sin(1.57*d)
}
export function inland(x,z){
 const d=lipX-x,open=smooth(13,94,d)
 const a=escarpment(x)-11
 // Curve the shore into the stair beach. Keep the entire shared column
 // above the sea cut so it meets the old headland at the exact same grade.
 const b=69+32*smooth(18,0,d)+open*(6+6*cos(d*.091)+3*sin(d*.18)+1.31*cos(.45*d))
 // Measure the margin across the bend, not down the z axis. A constant
 // strip of rock needs more rows where the shore turns south.
 const t=d/18,slope=max(0,32*6*t*(1-t)/18)
 const cape=559+9*sin(z*.073)+4*cos(z*.2)+1.4*sin(.84*z)
 return min(z-a,(b-z)/Math.sqrt(1+slope*slope),cape-d)
}
function height(x,z,edge){
 const d=lipX-x,margin=inland(x,z)
 if(margin<0)return -18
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
 const common=smooth(392,412,-x)*smooth(536,513,-x)*smooth(-41,-30,z)*smooth(63,50,z)
 const y=meadow+(7.45-meadow)*common
 const t=smooth(0,31,d)
 return -18+(18+edge*(1-t)+y*t)*smooth(.4,7.3,margin)
}
export function makePlains(edgeHeight){
 const field=new Float32Array(width*(south-north+1))
 for(let j=north;j<=south;j++){
   const edge=edgeHeight(max(16,j))
   for(let i=farX;i<=lipX;i++)field[(j-north)*width+i-farX]=height(i,j,edge)
 }
 return function sample(x,z){
   if(z<north||z>south||x<farX)return -14
   const i=min(lipX-1,floor(x)),j=min(south-1,floor(z)),u=x-i,v=z-j
   const n=(j-north)*width+i-farX,a=field[n],b=field[n+1],c=field[n+width],d=field[n+width+1]
   return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)
 }
}
