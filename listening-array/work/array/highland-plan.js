import {cutRim} from './highland-rim.js'
// The coast path and Rose's footing share metre triangles. The third
// coordinate on the centre line is the height of the trodden earth.
const {sin,cos,PI,hypot,min,max,abs,floor}=Math
const clamp=v=>max(0,min(1,v))
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export const crown=84.51
// The bedding planes dip toward the sea. Each survey line runs from
// the outer nose to the hillside as [z, west edge, east edge]. Both the
// visible stone and collision strips follow these same fracture lines.
export const ledges=[
 [77.38,-700.6,.17,[[-704.51,256.21,257.4],[-703.77,255.31,259],[-702.3,254.93,259.32],
   [-700.51,255.05,259.07],[-699,255.28,259.99],[-697,254.8,259.66],[-694.9,254.2,261.42],[-692,253.8,262.23]]],
 [79.12,-702.64,.12,[[-706.31,251.7,252.51],[-705.66,250.41,253.46],[-704.26,250.2,254.05],
   [-703.01,250.43,254.18],[-701.35,250.62,253.84],[-698.36,250.27,254.89],[-696.27,249.38,255.25],[-691,248.51,257.44]]],
 [80.64,-700,.14,[[-703.61,246.23,247.04],[-702.85,245.29,248.91],[-701.86,244.91,249.25],
   [-700.53,245.02,249.11],[-699.76,245.53,249.56],[-698.2,245.37,249.21],[-695.3,244.42,250.65],[-691,243.61,251.05]]],
 [82.27,-697.23,.18,[[-701.51,242.46,243.21],[-700.67,240.36,244.13],[-699.54,240.14,244.29],
   [-698.4,240.51,244.46],[-697.29,240.38,244.1],[-695,239.71,245.44],[-691,238.23,246.83]]],
 [83.25,-699.78,.14,[[-703.72,235.29,236.29],[-702.86,234.78,238.11],[-701.39,234.99,239.02],
   [-700.19,235.12,239.43],[-699.49,234.21,239.39],[-697,234.86,239.92],[-694.48,233.31,241.37],[-691,232.5,244.9]]],
 [crown,-695,0,[[-704.75,228.56,230.86],[-704.11,228.39,232.69],[-702.58,228.45,232.53],
   [-701.35,228.61,232.9],[-700,228.46,233.04],[-698,228.33,232.68],[-695,227.73,234.21],[-691,227.86,235.32]]]
].map(([h,flat,slope,rows])=>({h,rows,height:(_,z)=>h+slope*max(0,z-flat)}))
export const trail=[
 [230,-527,17.56],[238,-527,17.56],[247,-527.6,18.2],
 [259,-524,20.84],[270,-525,22],[282,-531,24.82],[295,-529,26.9],
 [307,-522,27.26],[318,-522.6,29.21],[327,-529,32.36],[334,-541,34.12],
 [345,-544,35.7],[360,-547,37.53],[368,-556,38.64],[366,-570,42.88],
 [369,-581,44.17],[376,-591,46.23],[377,-606,46.46],[370,-618,49.6],
 [370,-631,53.4],[376,-644,54.1],[374,-656,55.18],[367,-666,58.1],
 [354,-671,60.82],[344,-678,61.24],[336,-691,64.5],[324,-699,66.94],
 [310,-698,68.92],[299,-692,70],[289,-692,72.7],[281,-698,75],
 [273,-701,76.3],[264,-701,76.4],[259,-701,76.4],[228,-701,76.4]
]
const stations=[]
let distance=0
for(let i=1;i<trail.length;i++){
 const a=trail[max(i-2,0)],b=trail[i-1],c=trail[i],d=trail[min(i+1,trail.length-1)]
 const steps=Math.ceil(hypot(c[0]-b[0],c[1]-b[1])*1.4)
 for(let j=0;j<steps;j++){
   const t=j/steps
   const [x,z,y]=b.map((v,k)=>v+t*t*(3-2*t)*(c[k]-v)+.5*t*(1-t)*((1-t)*(c[k]-a[k])-t*(d[k]-v)))
   const p=stations[stations.length-1]
   if(p){
     const h=hypot(x-p.x,z-p.z)
     p.u=(x-p.x)/h;p.v=(z-p.z)/h;p.length=h
     distance+=h
   }
   stations.push({x,z,y,s:distance})
 }
}
stations.pop()
const end=stations.at(-1)
export const trailLength=end.s+end.length
export function station(s,side=0){
 let l=0,h=stations.length
 while(l<h-1){
   const i=(l+h)>>1
   if(stations[i].s<=s)l=i
   else h=i
 }
 const p=stations[l],d=s-p.s
 return {x:p.x+p.u*d-p.v*side,z:p.z+p.v*d+p.u*side,y:p.y,u:p.u,v:p.v}
}
// A sparse strip along the coast. Positive offsets face the ocean.
// No search through the centreline is necessary during a frame.
const l=150,r=410,n=-735,s=-497,w=r-l+1,size=w*(s-n+1)
const h=new Float32Array(size).fill(-18.6)
const offset=new Float32Array(size).fill(1000),arc=new Float32Array(size)
const idx=(x,z)=>(z-n)*w+x-l
for(const p of stations){
 const x0=floor(p.x),z0=floor(p.z)
 for(let z=z0-21;z<=z0+22;z++)for(let x=max(z> -550?229:230,x0-21);x<=x0+22;x++){
   const dx=x-p.x,dz=z-p.z,d=dx*dx+dz*dz,i=idx(x,z)
   if(d>offset[i]**2)continue
   const t=max(0,min(p.length,dx*p.u+dz*p.v))
   offset[i]=Math.sqrt(d)*(dz*p.u>=dx*p.v?1:-1)
   arc[i]=p.s+t
   h[i]=p.y
 }
}
// Record the pre-erosion elevation and distance inland for the seaward
// side only. Combine the cabin and trail before cutting their shared rim.
const margin=new Float32Array(size).fill(-6),deck=new Float32Array(size),weight=new Float32Array(size)
const mouth=(x,z)=>hypot((x-202)/10.81,(z+681)/9.45)
for(let z=n;z<=s;z++)for(let x=l;x<=r;x++){
 const i=idx(x,z),d=offset[i],a=arc[i]
 const roll=.76*sin(x*.25-z*.32)+.52*sin(z*.46+x*.17)+.26*sin(z*.77-x*.36)
 let y=-18.6
 if(abs(d)<20){
   const verge=smooth(1.6,6.2,abs(d)),width=10.9+1.5*sin(a*.096)+1.4*sin(a*.213)
   const brow=width+.46*roll
   const foot=10.4+1.47*sin(a*.172)+.75*cos(a*.37)
   const cliff=smooth(brow,brow+4.15,d),lip=smooth(5.1,foot,-d)
   const edge=smooth(foot,foot+3,-d)
   const hill=verge*(roll+.96+.64*sin(.08*a))+lip*(5+roll)+edge*(23+roll*4)
   y=h[i]+smooth(9,20,a)*smooth(0,13,trailLength-a)*
     ((.048*sin(x*.8+z*.6)+.034*cos(x*.24-z*.57))+hill)
   if(x<264&&z< -665)y=76.4+smooth(5,9,abs(d))*(.93+.48*roll)+smooth(7,11,-d)*18
   margin[i]=brow-d
   if(d>1)weight[i]=z< -640?1:smooth(242.6,246.6,x)
   deck[i]=y
   // Wide vestibule where rock and dam meet.
   if(x<248&&z> -560){
     // Finish the climb onto the outer shoulder before rounding the lip.
     const t=smooth(240+4*smooth(-526,-523,z),249-1.3*smooth(-524,-518,z),x)
     y=17.56+(y-17.56)*t+(1-t)*smooth(-532,-540,z)*11
     y-=.11*smooth(-525,-523,z)*smooth(246,244,x)+.13*max(0,230-x)
     deck[i]=y
     margin[i]=min(margin[i],max(-521-z,x-247.3))
     if(z> -521)y+=(-18.6-y)*smooth(-521,-517,z)*smooth(248,244,x)
   }
   y+=(-18.6-y)*max(cliff,smooth(15,19,-d))
 }
 // The dry spring bed still dips below the sea balcony. Blend the back
 // of this hollow into the level bed under the Crosscut threshold.
 if(x<=230&&z< -640){
   const brink=-721+2.74*cos(.22*x)+1.58*sin(.52*x)
   const rim=min(x-168+1.74*sin(z*.32),z-brink,-z-650)
   const toe=1-smooth(-715,-704,z)
   const slope=x===230?1:0
   const floor=crown+.07*sin(x*.51)*cos(z*.42)+smooth(220,199,x)*(.21+roll*.34)
     +toe*(.21*roll+.31)-smooth(1.16,.72,mouth(x,z))*(.94+.16*roll)
   const vault=smooth(-681,-677,z)*(1-smooth(6,13,abs(x-200)))
   // Tuck the steep last triangle under the moss ledge. Exposing a few
   // centimetres above its top would stop the uphill stride on return.
   const lip=x>=228&&x<230&&z>=-713&&z<=-693?crown-.12:floor+(76.4-floor)*slope+(crown-.52-floor)*vault
   y=max(y,lip+(-18.6-lip)*smooth(0,-5.2,rim))
   if(z>=-707)margin[i]=10
   else{
     margin[i]=max(margin[i],min(230.5-x,z-brink))
     deck[i]=lip
     weight[i]=smooth(168,174,x)
   }
 }
 // Turn up the side of the higher balcony at the last jump.
 if(x>230&&x<=233&&z< -707&&z>=-721){
   margin[i]=max(margin[i],min(230.5-x,z+719))
   if(deck[i]<70)deck[i]=76.4
   weight[i]=1
 }
 h[i]=y
}
// The cabin sits on an outcrop halfway between the limestone arch and
// the climb. Use the same grid for the new cliff, path colour and footing.
export const ridge=[357,62.35,-694]
const turn=[[349,-674.1],[350,-678],[352,-681.5],[355.8,-684],[359,-687.45],[359,-690]]
export function driveDistance(x,z){
 let d=Infinity
 for(let i=1;i<turn.length;i++){
   const [a,b]=turn[i-1],dx=turn[i][0]-a,dz=turn[i][1]-b
   const u=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
   d=min(d,hypot(x-a-u*dx,z-b-u*dz))
 }
 return d
}
for(let z=-716;z<=-672;z++)for(let x=336;x<=378;x++){
 const i=idx(x,z),dx=x-ridge[0],dz=z-ridge[2],d=driveDistance(x,z)
 const wind=.5*sin(x*.55+z*.37)+.31*sin(.83*z-.2*x)+.18*sin(.97*x+.61*z)
 const nose=12.9+wind-hypot(dx*.93,dz*1.02)
 const neck=7.1+.76*wind-d
 // Carry the lawn across the cleft between the eastern slope of the
 // trail and the front steps. Ease the old hummocks into the new turf.
 const lawn=9.7+.48*wind-hypot((x-359)*.85,(z+682)*1.16)
 const shoulder=max(0,2.8-abs(nose-lawn))
 const rim=max(neck,max(nose,lawn)+shoulder*shoulder/11.2)
 if(rim< -4.5||offset[i]<.9)continue
 const pad=smooth(4,7,min(max(abs(dx)*.63,abs(dz)*.76),d+2.9))
 const apron=smooth(-692,-685,z)*smooth(354,361,x)
 const level=61.75+pad*(1-.82*apron)*(.11+.78*wind+.38*sin(.36*x-.94*z))
 const rise=smooth(-675,-686,z)
 const approach=61.08-.95*smooth(354,364,x)
 const yard=approach+rise*(level-approach)
 // Round the tight return beside the meadow so the lip stays outboard
 // of the path behind the cabin, on the former sloping apron.
 const garden=rim+1.49*smooth(363,369,x)*smooth(-691,-685,z)*smooth(-675,-679,z)
 if(garden>margin[i]){
   deck[i]=yard
   margin[i]=garden
   weight[i]=1
 }
 const shape=yard+(-18.6-yard)*smooth(0,-4.5,rim)
 const blend=smooth(.9,4.25,offset[i])*smooth(-.5,3,rim)
 const join=1-smooth(354,360,x)*smooth(-677,-673,z)
 const surface=max(h[i],shape)
 h[i]+=join*(surface+(shape-surface)*blend-h[i])
 // Use the blended turf elevation on the inside of the lawn return.
 if(margin[i]>0&&abs(h[i]-deck[i])<2.5)deck[i]=h[i]
 if(d<4&&d<offset[i]){
   offset[i]=d
   arc[i]=296+min(16,hypot(x-349,z+674))
 }
}
export const soil={l,r,n,s,w,h,offset,arc,idx}
const rim=soil.rim=cutRim(soil,margin,deck,weight)
export function highlandNormal(x,z,out){
 if(x<l||x>=r||z<n||z>=s)return false
 const i=idx(floor(x),floor(z))
 return rim.cells.has(i)&&rim.surface(i,x,z,out)!==undefined
}
export const vergeClearance=rim.clearance
export function highlandGround(x,z){
 if(x<l||x>=r||z<n||z>=s)return -18.6
 const a=floor(x),b=floor(z),i=idx(a,b),u=x-a,v=z-b
 if(rim.cells.has(i))return rim.surface(i,x,z)
 return u+v<=1?h[i]+(h[i+1]-h[i])*u+(h[i+w]-h[i])*v:
    h[i+w+1]+(h[i+w]-h[i+w+1])*(1-u)+(h[i+1]-h[i+w+1])*(1-v)
}
export function highlandReturn(g,p){
 const x=p.x,z=p.z
 if(z> -497||x<150)return false
 if(x>=230&&z< -508&&x<=400&&z> -730){
   const i=idx(Math.round(x),Math.round(z)),d=offset[i]
   if(g.grounded&&abs(d)<1.47&&abs(p.y-highlandGround(x,z))<.03){
     g.cragSafe=[x,p.y,z]
   }
 }else if(x>=178&&x<225&&z< -693&&z>=-710&&g.grounded&&p.y>84&&p.y<85){
   g.cragSafe=[x,p.y,z]
 }
 // Return to the trail after running off the ocean side of the cliff.
 if((x>=245||z< -645)&&p.y< -12){
   p.set(...(g.cragSafe||[235,17.56,-527]))
   return true
 }
 return false
}
