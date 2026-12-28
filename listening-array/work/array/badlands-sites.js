import {foreground as foregroundProp} from './foreground.js'
import {barracks} from './fort-barracks.js'
import * as T from 'three'
import {mess} from './fort-mess.js'
import {signalWing} from './fort-signal-wing.js'
import {repairBay} from './fort-repair.js'
import {wreckedBungalow} from './fort-bungalow.js'
import {livingQuarters} from './badlands-quarters.js'
import {watchRoom} from './fort-watch.js'
import {yardWear} from './fort-refuse.js'
import {random} from './highland-stone.js'
import {incline,handrail} from './incline.js'
import {offsetX,offsetZ} from './plains-bend.js'
import {farmPoint,farmLocal,cottages,plainY} from './wastes-land.js'
import {stripCollider} from './badlands.js'
import {ladder} from './underpass.js'

const {sin,cos,PI}=Math
const ink=0x172026,iron=0x364147,steel=0x71807d,burnt=0x432f29,oxide=0x9a5336,
 red=0xaf392b,scarlet=0xd2502f,amber=0xe1a73c,teal=0x376560,sea=0x578681,
 ivory=0xe1cfab,cast=0xad9e86,stone=0x887a68,slate=0x52555a,canvas=0xb48150,lamp=0xffd681
const step={step:true},rail={cameraPass:true}
const fortX=offsetX-40,fortY=42,fortZ=offsetZ+1600
// The upper landing lines up with the gap between the blast doors.
export const fortBike={x:fortX,y:fortY,z:fortZ-33,yaw:0}
// Centre the climb on the recessed door leaf, outside the traffic lane.
const ladderX=6.56
// The first ladder starts in the yard. Its top opens onto the gate
// walk, where the shorter ladder hangs from the lookout's side deck.
export const fortLadders=[
 {x:fortX+ladderX,z:fortZ-25.26,nx:0,nz:1,base:fortY,top:fortY+6.57},
 {x:fortX-5.61,z:fortZ-26.46,nx:1,nz:0,base:fortY+6.57,top:fortY+12.52}
]

// Both sites face the old road to the north. Geometry and collision
// coordinates use the same translation, with Y measured from the pad.
export function site(solid,k,X,Y,Z){
 const point=([x,y,z])=>[x+X,y+Y,z+Z]
 const bounds=(a,b,c,d,e,f)=>[X+a,X+b,Y+c,Y+d,Z+e,Z+f]
 const box=(a,b,c,d,e,f,tint,m='iron')=>k?.slab(...bounds(a,b,c,d,e,f),tint,m)
 const block=(a,b,c,d,e,f,tint,m='wall',opts)=>{
   solid?.(...bounds(a,b,c,d,e,f),opts)
   box(a,b,c,d,e,f,tint,m)
 }
 const rod=(a,b,r,c,n=4,m='iron')=>k?.beam(point(a),point(b),r,c,m,n,true)
 const face=(p,c,m='iron')=>k?.face(p.map(point),c,m)
 const sheet=(p,c,m='iron')=>{
   face(p,c,m)
   if(k)face(p.slice().reverse(),k.mul(c,.73),m)
 }
 // The boots follow the same pair of triangles as each cloth panel.
 // Adjacent seams have no side walls. Keep the individual bounds for
 // torn bays, clearance beneath the canvas and shots from the yard.
 function awning(panel,color,thickness=.035){
   if(color!==undefined)sheet(panel,color,'wall')
   if(!solid)return
   const [[l,A,n],p,[r,C,s],q]=panel
   // Some sails are stitched across the yard, others along it.
   const B=p[0]===l?q[1]:p[1],D=p[0]===l?p[1]:q[1]
   const lo=Math.min(A,B,C,D)-thickness,hi=Math.max(A,B,C,D)
   // Shared edges can round apart when expressed as centre and half
   // width. Overlap the bounds by a micron for landings on the seam.
   const pad=1e-6
   solid(...bounds(l-pad,r+pad,lo,hi,n-pad,s+pad),{
     step:true,continuousTop:true,cameraPass:true,
     incline(x,z){
       const u=Math.max(0,Math.min(1,(x-X-l)/(r-l)))
       const v=Math.max(0,Math.min(1,(z-Z-n)/(s-n)))
       return Y+A+(u>v?u*(B-A)+v*(C-B):v*(D-A)+u*(C-D))
     }
   })
 }
 const profile=(p,a,b,c,m='iron')=>k?.profile(p.map(([u,v])=>[X+u,Y+v]),Z+a,Z+b,c,m)
 function wire(a,b,slack,r=.023){
   const node=t=>a.map((v,i)=>v+(b[i]-v)*t-(i===1?4*t*(1-t)*slack:0))
   if(k)for(let j=0;j<9;j++)rod(node(j/9),node((j+1)/9),r,ink)
   return node
 }
 // The enamel trunks still have latches and rails from their previous
 // life on the shipping line. Strap a second trunk to some of the lids.
 function trunk(x,y,z,w,c=teal){
   foregroundProp(()=>{
     const l=x-w*.5,r=x+w*.5,d=.32*w,h=y+w*.62
     block(l,r,y,h,z-d,z+d,c,'iron')
     if(!k)return
     box(l-.012,r+.012,h-.119,h+.012,z-d-.012,z+d+.012,k.mul(c,1.32))
     for(const j of [-1,1]){
       const u=x+.34*w*j
       box(u-.042,u+.042,y,h+.021,z-d-.023,z+d+.023,iron)
       box(u-.047,u+.047,h-.194,h-.069,z-d-.046,z-d-.022,amber)
     }
     box(x-.097,x+.097,h-.285,h-.226,z-d-.017,z-d+.004,ink)
   })
 }
 function drum(x,y,z,c,r=.39,h=1.04){
   foregroundProp(()=>{
     solid?.(...bounds(x-r*.92,x+r*.92,y,y+h,z-r*.92,z+r*.92))
     if(!k)return
     rod([x,y,z],[x,y+h,z],r,c,10)
     // Inset both end hoops so their caps never coincide with the lid or base.
     for(const a of [.035,.29,.71,.925])rod([x,y+a*h,z],[x,y+(a+.04)*h,z],r+.018,iron,10)
     rod([x+r*.46,y+h,z],[x+r*.46,y+h+.046,z],r*.19,oxide,7)
   })
 }
 // Build freestanding props as a unit. The camera can pass their
 // collision volumes only because their surfaces fade in the sightline.
 function foreground(build){
   const tagged=solid&&((l,r,b,h,n,s,flags)=>solid(l,r,b,h,n,s,{...flags,cameraFade:true}))
   const previous=k?.group('plainFortProps')
   try{build(site(tagged,k,X,Y,Z))}finally{k?.group(previous)}
 }
 return {solid,k,X,Y,Z,block,box,point,bounds,rod,face,sheet,awning,profile,wire,trunk,drum,foreground}
}

// The same stencil marks the gate and the captain's lookout.
// Make the whisker bars large enough to read from the far side of the yard.
function cat({profile},x,y,z,s){
 const mark=(q,c,d)=>profile(q.map(([u,v])=>[x+u*s,y+v*s]),z-d-.024,z-d,c)
 mark([[-.66,.77],[-.27,.42],[.27,.42],[.66,.77],[.58,-.21],[0,-.63],[-.58,-.21]],ivory,.036)
 for(const j of [-1,1]){
   mark([[j*.44,.24],[j*.095,.09],[j*.21,-.02],[j*.34,.024]],ink,.071)
   for(let i=0;i<3;i++){
     const v=.014-i*.151
     mark([[j*.61,v],[j*.929,v+.086],[j*.929,v+.013],[j*.61,v-.08]],ivory,.039)
   }
 }
}
function banner(a,x,h,z,w){
 const {rod,sheet}=a
 for(const side of [-1,1]){
   const u=x+w*.52*side
   rod([u,h,z],[u,h-.14,z+.72],.069,iron)
 }
 rod([x-w*.57,h,z],[x+w*.57,h,z],.072,iron)
 for(let i=0;i<9;i++){
   const u=x+w*(i/9-.5),v=u+w/9
   const d=h-w*(1.02+.08*sin(i*2.4))
   sheet([[u,h,z],[v,h,z],[v,h-.87*w,z],[u,h-.87*w,z]],teal,'wall')
   sheet([[u,h-.87*w,z],[v,h-.87*w,z],[v-.05,d,z-.08],[u,d+.05*sin(3*i),z-.086]],teal,'wall')
 }
 cat(a,x,h-w*.43,z,w*.473)
}
function gate(a){
 const {k,block,box,rod,trunk,wire,profile}=a
 for(const [l,r] of [[-40,-12],[12,22]]){
   perimeter(a,'x',-28,l,r,Math.round((r-l)/3),40+l)
 }
 perimeter(a,'z',-40,-28,33,20,7)
 // The last two of the 17 east bays fell over the cliff, footing and
 // all. Keep the surviving posts on their original centres.
 const eastEnd=27-2*55/17
 perimeter(a,'z',22,-28,eastEnd,15,27)
 if(k){
   // Sheared ties in the exposed concrete and a twisted strap still
   // bolted to the pump plinth. Leave the lip clear between them.
   rod([21.83,.57,eastEnd-.05],[21.8,.49,eastEnd+.26],.048,oxide,6)
   rod([21.8,.49,eastEnd+.26],[21.76,.34,eastEnd+.39],.048,oxide,6)
   rod([22.17,.39,eastEnd-.04],[22.27,.31,eastEnd+.21],.04,iron,6)
   box(21.74,22.12,.36,.81,26.823,26.91,iron)
   for(const x of [21.82,22.04])rod([x,.7,26.84],[x,.7,26.78],.042,steel,6)
   rod([21.96,.49,26.85],[22.04,.46,26.6],.089,burnt)
   rod([22.04,.46,26.6],[22.32,.29,26.43],.083,burnt)
   for(const [x,z,r] of [[21.52,eastEnd+.22,.14],[21.64,eastEnd+.46,.08],
     [21.33,eastEnd+.65,.049],[21.15,26.56,.095],[21.59,26.35,.15],
     [21.66,26.15,.071],[21.27,25.91,.058],[20.83,26.32,.046]]){
     rod([x,-.056,z],[x+.031,r*.72,z-.027],r,stone,5,'wall')
   }
 }
 perimeter(a,'x',33,-40,9.4,16,33)
 // Tie both wall runs into the concrete pump plinth. The narrow
 // west return also closes the slot beside the power room.
 block(9.15,10.15,-1.3,3.96,30.76,33.48,stone)
 block(9.18,10.13,3.96,8.26,30.93,32.1,cast)
 box(9.13,10.17,4.15,4.89,30.88,32.16,red,'wall')
 box(9.09,10.19,8.19,8.36,30.8,32.18,iron)
 block(20.79,22.35,-1.3,3.93,26.89,27.96,stone)
 for(const [l,r,z] of [[9.15,10.15,30.76],[20.79,22.35,26.89]]){
   box(l-.03,r+.03,2.45,2.78,z-.04,z+.3,oxide,'wall')
   if(l>20)rod([l+.11,3.9,z+.12],[l+.19,4.32,z+.16],.064,burnt)
 }
 // Remnants of two blast doors flank the mine's freight entrance.
 for(const j of [-1,1]){
   const x=j*10
   block(x-2,x+2,-2.9,7.74,-29,-24,cast)
   block(j*6.56-1.58,j*6.56+1.58,-.24,4.96,-28.6,-27.9,iron,'iron')
   block(j*7.74-.44,j*7.74+.44,-.24,6.23,-28.86,-25.73,slate,'shell')
   block(j*10-2.27,j*10+2.27,7.74,8.04,-29.24,-23.9,stone,'floor')
   for(const t of [-1,1])trunk(x+t*1.04,0,-23.3,1.36,t<0?teal:oxide)
   if(!k)continue
   box(x-2.01,x+2.01,5.3,5.93,-29.06,-23.96,red,'wall')
   box(x-1.62,x+1.62,6.43,7.35,-29.12,-28.84,ink)
   for(let i=0;i<6;i++)box(x-1.57+i*.55,x-1.47+i*.55,6.39,7.43,-29.16,-29.09,steel)
   for(const z of [-28.68,-27.87]){
     for(const h of [.43,2.57]){
       const m=u=>j*(5.08+2.16*u)
       profile([[m(0),h],[m(.39),h],[m(1),h+1.86],[m(.61),h+1.86]],z,z+.05,oxide,'wall')
       profile([[m(0),h],[m(0),h+1.86],[m(.61),h+1.86]],z,z+.05,canvas,'wall')
       profile([[m(1),h],[m(.39),h],[m(1),h+1.86]],z,z+.05,canvas,'wall')
     }
   }
   for(const h of [.21,2.39,4.53])rod([j*5,h,-28.78],[j*7.8,h,-28.78],.12,ink)
   rod([j*7,6.6,-28.4],[j*7,9.26,-28.4],.095,iron,6)
   rod([j*7,9.16,-28.4],[j*7,9.42,-28.4],.143,scarlet,6,'lit')
   // Hang the full stencil above the return pier of the loading stairs.
   if(j===1)banner(a,x,7.56,-29.24,3.42)
   else{
     // One door motor has been scavenged. Its supply still hangs
     // below the torn cover, tucked against the left gate pier.
     box(-11.77,-8.67,1.22,4.73,-29.19,-28.89,0x373732)
     for(let i=0;i<5;i++){
       const u=-11.29+.51*i
       rod([u,4.36,-29.21],[u,2.93+.39*sin(i),-29.21],.116,i%2?iron:burnt,7)
     }
     wire([-10.24,3.12,-29.32],[-8.94,1.49,-29.33],1.52,.062)
     profile([[-11.69,4.66],[-8.71,4.66],[-8.9,3.79],[-9.67,3.95],[-9.96,3.27],
       [-10.61,3.45],[-11.12,2.22],[-11.69,2.07]],-29.48,-29.34,slate,'shell')
     rod([-11.8,4.69,-29.39],[-8.61,4.69,-29.39],.108,iron)
   }
 }
 block(-10,10,6.03,6.57,-28.98,-25.45,stone,'floor')
 railRun(a,-8,8,6.57,-28.8)
 railRun(a,-8,ladderX-.52,6.57,-25.53)
 railRun(a,ladderX+.52,8,6.57,-25.53)
 for(const l of fortLadders)ladder(a.solid,k,l)
 if(!k)return
 for(let j=0;j<10;j++){
   const x=-7.5+j*1.5
   box(x,x+1.35,6.14,6.41,-29.04,-28.91,j%3?oxide:amber)
 }
 // The stripped busbar sits one bay clear of the pipe crossing.
 const feed=-23
 box(feed-1.27,feed+1.21,1.37,4.36,-28.46,-27.077,slate,'shell')
 for(let i=0;i<3;i++){
   const x=feed+(i-1)*.48
   rod([x,3,-28.37],[x,3,-28.81],.215,iron,8)
   rod([x,3.68,-28.46],[x,4.64,-28.46],.149,amber,8)
   wire([x,4.64,-28.46],[-11+i*.35,7.82,-28.4],1.87,.072)
 }
 wire([-10.5,7.83,-26.7],[-16.19,8.19,-15],1.45,.082)
}
export function railRun(a,l,r,h,z){
 const {rod,solid,bounds}=a
 solid?.(...bounds(l,r,h,h+1.07,z-.056,z+.056),rail)
 // The guard has large openings between the tubes.
 const n=Math.ceil((r-l)/2.2)
 for(let i=0;i<=n;i++){
   const x=l+(r-l)*i/n
   rod([x,h,z],[x,h+1.1,z],.062,iron)
 }
 for(const d of [.47,1.07])rod([l,h+d,z],[r,h+d,z],.064,d===.47?iron:oxide)
}

// The night watch salvaged a glazed operator's cab from the railway
// and raised it on the old signal gantry to see across both cuts.
function signalCab(a){
 const {k,block,box,rod,wire,sheet,solid,bounds}=a
 const X=-9.68,Z=-10.27
 const pt=(x,y,z)=>[X+x,y,Z+z]
 const beam=(p,q,r,c,n)=>rod(pt(...p),pt(...q),r,c,n)
 const panel=(l,r,y,h,n,s,c,m)=>box(X+l,X+r,y,h,Z+n,Z+s,c,m)
 block(X-3.82,X+3.82,10.66,10.98,Z-3.25,Z+3.25,iron,'floor')
 block(X-2.94,X+2.94,13.54,13.78,Z-2.53,Z+2.17,cast,'wall')
 // The side hatch is gone. Keep the sill at the missing forward panes
 // so the crew can actually look down the approach from inside.
 const wall=(l,r,n,s,h=13.54,flags)=>solid?.(...bounds(X+l,X+r,10.98,h,Z+n,Z+s),flags)
 wall(-2.24,2.24,1.4,1.64)
 wall(-2.31,-2.08,-1.3,1.45)
 for(const side of [-1,1]){
   const x=1.96*side
   wall(x-.37,x+.37,-1.77,-.84)
   wall(side*1.28-.31,side*1.28+.31,-1.92,-1.67)
 }
 wall(-.97,.97,-1.83,-1.67,12.08)
 wall(2.08,2.3,.84,1.45)
 wall(-3.69,-3.61,-3.1,3.1,11.97,rail)
 for(const side of [-1,1]){
   wall(-3.65,3.65,side*3.1-.04,side*3.1+.04,11.97,rail)
   wall(3.61,3.69,side<0?-3.1:.53,side<0?-.53:3.1,11.97,rail)
 }
 // Salvaged lookout console, with its two old ranging displays.
 block(X-1.46,X-.55,10.98,11.91,Z-1.58,Z-.91,slate,'shell')
 panel(-1.5,-.51,11.91,11.99,-1.65,-.83,iron)
 for(const u of [-1.26,-.77]){
   panel(u-.2,u+.2,11.99,12.3,-1.48,-1.25,ink)
   panel(u-.151,u+.151,12.04,12.24,-1.25,-1.23,u< -1?0x99dbc2:0x5b4f43,u< -1?'lit':'iron')
   for(let i=0;i<3;i++)panel(u-.14+.1*i,u-.094+.1*i,11.99,12.027,-1.06,-.98,i?steel:red)
 }
 for(const x of [-1,1])for(const z of [-1,1]){
   const u=X+x*2.17,v=Z+z*1.63
   block(u-.15,u+.15,6.5,10.66,v-.15,v+.15,iron,'iron')
   beam([2.17*x,8.87,1.63*z],[3.69*x,10.7,3.1*z],.162,oxide)
   beam([2.17*x,6.55,1.63*z],[-2.17*x,10.47,1.63*z],.086,steel)
   beam([2.17*x,6.55,1.63*z],[2.17*x,10.47,-1.63*z],.086,oxide)
   panel(x*2.17-.18,x*2.17+.18,8.5,8.86,z*1.63-.18,z*1.63+.18,amber)
 }
 if(!k)return
 // Clipped corners, a flared nose and slanted, partly boarded windows.
 const outline=[[-1.63,-1.77],[1.63,-1.77],[2.23,-1.13],[2.23,1.49],[-2.23,1.49],[-2.23,-1.13]]
 const rib=(i,y,r=1)=>{const [x,z]=outline[i%6];return pt(x*r,y,z*r)}
 for(let i=0;i<6;i++){
   const belt=(low,h,l,r,c,m)=>sheet([rib(i,low,l),rib(i,h,r),rib(i+1,h,r),rib(i+1,low,l)],c,m)
   if(i===2){
     for(const s of [-1,1]){
       panel(2.09,2.3,10.98,13.4,s<0?-1.15:.84,s<0?-.84:1.48,slate,'shell')
       beam([2.3,10.98,.84*s],[2.3,13.4,.84*s],.067,amber)
     }
     panel(2.09,2.58,13.28,13.56,-1.31,1.73,iron)
     panel(2.12,2.41,10.98,11.012,-.84,.84,amber)
     continue
   }
   belt(10.98,11.76,.93,.99,slate,'shell')
   belt(11.76,11.94,.99,1,red)
   belt(11.94,12.08,1,1.02,ink)
   if(i!==0)belt(12.08,13.37,1.02,1.16,i===3?sea:0x523d30)
   belt(13.37,13.57,1.16,1.16,iron)
   const n=i%3===0?5:i===1||i===5?1:4
   const pane=(t,h)=>{
     const r=1.026+.14*(h-12.08)/1.29
     const p=rib(i,h,r),q=rib(i+1,h,r)
     return p.map((a,j)=>a+(q[j]-a)*t)
   }
   for(let j=0;j<n;j++){
     const u=j/n,v=(j+1)/n
     if(i===0&&j>1&&j<4)continue
     rod(pane(u,12),pane(u,13.48),.071,iron)
     if(i===0&&j===1)continue
     if(i!==3){
       sheet([pane(u,12.13),pane(u,13.34),pane(v,13.34),pane(v,12.13)],
         i===2&&j>1?0x74644b:j===1&&i===0?0xb67639:0xe0994b,'window')
       rod(pane(u,12.9),pane(v,12.9),.04,ink)
     }
   }
   rod(rib(i,11.77),rib(i+1,11.77),.044,steel)
 }
 for(const s of [-1,1]){
   for(const i of [-1,0,1]){
     const x=3.65*s
     if(i||s<0)beam([x,10.91,i*3.1],[x,11.94,i*3.1],.061,iron)
     if(!i)beam([0,10.93,s*3.1],[0,11.94,s*3.1],.058,iron)
   }
   beam([3.65,10.94,.53*s],[3.65,11.94,.53*s],.058,iron)
   for(const h of [11.47,11.92]){
     beam([-3.65,h,s*3.1],[3.65,h,s*3.1],.057,amber)
     beam([3.65,h,s*.53],[3.65,h,s*3.1],.057,amber)
     if(s<0)beam([-3.65,h,-3.1],[-3.65,h,3.1],.057,amber)
   }
   beam([2.52*s,13.6,-2.41],[2.41*s,11.38,-1.39],.087,red)
   panel(2.82*s-.11,2.82*s+.11,13.78,13.95,-2.45,2.14,ink)
 }
 panel(-2.97,2.97,13.48,13.65,-2.58,-2.52,red)
 panel(-.45,1.51,13.78,14.31,-.48,1.19,slate,'shell')
 for(let i=0;i<4;i++)panel(-.32,1.38,13.82+i*.119,13.9+i*.119,-.52,-.47,ink)
 beam([-1.79,13.76,.22],[-1.79,18.17,.22],.116,iron,6)
 beam([-1.79,18.17,.22],[-1.79,19.42,.22],.051,steel,6)
 rod(pt(-1.79,19.41,.22),pt(-1.79,19.72,.22),.121,0xff6c47,7,'lit')
 for(let i=0;i<4;i++){
   const y=16.07+i*.61,w=1.85-.36*i
   beam([-1.79-w,y,.22],[-1.79+w,y,.22],.071,i%2?red:steel)
 }
 wire(pt(-1.79,17.71,.22),pt(2.8,13.91,-2.23),.19)
 wire(pt(-1.79,16.48,.22),pt(-2.8,13.89,2.1),.15)
}

// Arc of stitched awnings lashed to the walls. The lower face is
// visible from the bunks, and the outer end has lost most of its hem.
function shade({k,block,rod,sheet,awning},l,r,n,s,H,color){
 const p=(u,v)=>[l+(r-l)*u,H-.71*sin(PI*u)-.19*sin(PI*v)+.35*v,n+(s-n)*v]
 for(const u of [0,1])for(const v of [0,1]){
   const [x,y,z]=p(u,v)
   block(x-.069,x+.069,-.29,y+.18,z-.069,z+.069,iron,'iron')
 }
 for(let i=0;i<8;i++){
   const u=i/8,U=u+.125
   for(let j=0;j<3;j++){
     if(j===0&&i===7)continue
     const v=j/3,V=v+1/3,b=p(u,v),c=p(U,v),d=p(U,V),e=p(u,V)
     awning([b,e,d,c],i===0||i===6?red:j===1&&i===4?canvas:color)
   }
   rod(p(u,0),p(U,0),.037,burnt)
   rod(p(u,1),p(U,1),.042,burnt)
   if(i<6){
     const [x,h,z]=p(u,0),[X,H]=p(U,0)
     sheet([[x,h,z],[X,H,z],[X-.039,H-.19,z-.043],[x+.012,h-.28,z-.038]],i===0?burnt:oxide)
   }
 }
 if(k)for(const u of [0,.5,1])for(let j=0;j<3;j++)rod(p(u,j/3),p(u,(j+1)/3),.042,iron)
}

// Four treads per bay between handrail posts.
export function flight(a,x,z,h,dir=1,half=2,bays=7){
 const {solid,point,block,box,rod,Z,Y}=a
 const end=z+dir*bays*10/7,rise=bays*.75,g=incline('z',Z+z,Z+end,Y+h,Y+h+rise)
 const inset=half-.08
 for(let j=0;j<4*bays;j++){
   const u=z+dir*j*10/28,v=u+dir*10/28,y=h+5.25*(j+1)/28
   block(x-half,x+half,y-.38,y,Math.min(u,v),Math.max(u,v),j%5?stone:cast,'floor',g)
   box(x-inset,x+inset,y-.147,y-.024,u-.022,u+.022,j%4?slate:amber)
 }
 for(const side of [-1,1]){
   const d=x+inset*side
   handrail(solid,point([d,h+1.08,z]),point([d,h+rise+1.08,end]),.062,1.08)
   for(const dh of [0,.53,1.08])rod([d,h+dh,z],[d,h+dh+rise,end],dh?.06:.18,dh===1.08?amber:iron)
   for(let i=0;i<=bays;i++){
     const y=h+.75*i,v=z+dir*i*10/7
     rod([d,y,v],[d,y+1.08,v],.067,slate)
   }
 }
}
// The entire lower flight has come down. Only the torn ends hanging
// from the landing above the yard still hold their original height.
function brokenFlight(a){
 const {k,solid,bounds,point,rod,profile,face,X,Y,Z}=a
 for(const x of [10.08,13.92]){
   const inner=x<12
   const run=(y,z,h,s,r,c,depth)=>{
     const p=[x,y,z],q=[x,h,s]
     rod(p,q,r,c)
     handrail(solid,point(p),point(q),r,depth)
   }
   run(5.25,11,inner?4.62:4.86,inner?9.77:10.29,.18,iron,.26)
   rod([x,5.25,11],[x,6.33,11],.067,slate)
   run(6.33,11,inner?5.67:6.02,inner?10.26:10.54,.06,amber,1.08)
   rod([x,5.78,11],[x,inner?5.42:5.09,inner?10.12:10.36],.06,iron)
 }
 // The two hanging stubs still belong to the landing.
 for(const [l,r,y,h] of [[10,11.26,5.25,5.2],[12.76,14,5.17,5.25]]){
   const z=11-10/28
   solid?.(...bounds(l,r,Math.min(y,h)-.38,Math.max(y,h),z,11),
     incline('x',X+l,X+r,Y+y,Y+h))
   profile([[l,y],[r,h],[r-.1,h-.13],[r+.03,h-.28],[r-.06,h-.38],
     [l+.15,y-.38],[l-.04,y-.2],[l+.09,y-.14]],z,11,stone,'floor')
   rod([l+.08,y-.083,z],[r-.09,h-.083,z],.075,slate)
 }
 // Sand has filled the voids between pieces of tread. Boots and the
 // bike follow one low, feathered surface, including between the rails.
 const swell=(x,z,w,d)=>Math.max(0,1-(x/w)**2-(z/d)**2)**2
 const bed=(x,z)=>.129*swell(x-10.44,z-1.77,2.1,2.42)
   +.16*swell(x-13.83,z-2.47,3.44,2.74)+.096*swell(x-11.86,z-5.82,3,4.3)
 solid?.(...bounds(8.3,17.3,-.09,.2,-.71,10.15),{
   step:true,cameraPass:true,incline:(x,z)=>Y+bed(x-X,z-Z)
 })
 if(!k)return
 const r=random(2714)
 // Turn the broken noses into the direction they skidded. A few
 // still carry their paint, with one end buried up to the stripe.
 function tread(x,z,turn,length,tilt,paint,layer=0){
   const c=cos(turn),s=sin(turn),w=length/2
   const at=(u,v,drop=0)=>{
     const l=x+c*u-s*v,n=z+s*u+c*v
     return [l,bed(l,n)+.052+layer+tilt*u/w-drop,n]
   }
   const rim=[[-w,-.08],[-w+.08,-.19],[w-.13,-.19],[w,.03],[w-.06,.18],[-w+.17,.18]]
   const hi=rim.map(([u,v])=>at(u,v)),lo=rim.map(([u,v])=>at(.94*u,v,.31))
   for(let i=0;i<rim.length;i++){
     const j=(i+1)%rim.length
     face([lo[i],hi[i],hi[j],lo[j]],i===1?stone:0x756451,'wall')
   }
   face(hi.reverse(),paint===amber?cast:stone,'floor')
   rod(at(-w+.09,-.19,.043),at(w-.12,-.19,.043),.048,paint)
 }
 for(const spec of [
   [10.29,1.08,-.42,1.31,.03,amber],[10.1,2.14,.31,1.72,.035,slate],
   [10.37,1.84,-.59,1.05,-.04,slate,.052],[11.49,2.62,.18,1.18,-.024,stone],
   [13.05,.81,.33,1.75,.036,amber],[14.33,1.48,-.54,1.78,-.03,slate],
   [12.77,2.11,-.16,1.43,.03,stone],[14.91,2.72,.28,1.74,-.04,slate],
   [12.57,2.27,-.69,1.05,.04,stone,.051],[16.23,1.45,-.47,1.47,-.036,slate],
   [13.82,2.35,.38,1.54,-.042,amber,.058],[15.94,3.36,.72,.9,-.04,slate],
   [11.13,3.16,-.18,1.69,.018,slate],[13.38,3.57,.09,2.11,.037,slate],
   [11.16,4.35,.05,2.83,-.036,slate],[13.68,5.18,.21,1.49,.038,amber],
   [12.19,6.42,-.14,2.78,.029,slate],[10.92,7.76,-.18,1.9,-.032,amber],
   [12.72,8.92,.09,2.27,-.036,slate]
 ])tread(...spec)
 const onSand=([x,z,h])=>[x,bed(x,z)+h,z]
 function railPiece(points,radius,color){
   const ps=points.map(onSand)
   for(let i=1;i<ps.length;i++)rod(ps[i-1],ps[i],radius,color)
 }
 // One buckled panel below the break and a torn stringer carried
 // further across the apron towards the bungalow.
 const A=[[9.12,.51,.018],[9.58,1.54,.071],[9.34,2.84,.036]]
 const B=[[9.58,.24,.027],[10.02,1.28,.102],[10.21,2.78,.071]]
 railPiece(A,.052,amber)
 railPiece(B,.085,iron)
 for(let i=0;i<3;i++)railPiece([A[i],B[i]],.044,slate)
 railPiece([[14.29,.23,.01],[15.08,.82,.058],[14.95,2.27,.105],[15.62,3.64,.018]],.083,iron)
 railPiece([[15.08,.82,.058],[15.93,.92,.031]],.048,slate)
 railPiece([[15.93,.92,.031],[15.56,1.97,.063],[14.42,2.28,.112]],.055,amber)
 for(const z of [1.96,2.13])railPiece([[12.48,z,.06],[12.12,z-.35,.14],[12.01,z-.43,.024]],.024,oxide)
 const fallen=(t,u=0)=>[10.28+1.03*t+u,4.83+1.71*t,.023+.059*t]
 for(const u of [0,.56,1.08])railPiece([fallen(0,u),fallen(.5,u),fallen(1,u)],u?.05:.076,u===1.08?amber:iron)
 for(const t of [.08,.89])railPiece([fallen(t),fallen(t,1.08)],.045,slate)
 for(const x of [10.34,10.77,11.14,12.98,13.49]){
   const p=[x,5.02,10.42]
   rod([x,5.04,10.72],p,.03,oxide)
   rod(p,[x+r(-.16,.16),r(4.64,5.06),r(10,10.33)],.03,oxide)
 }
 for(const [u,v,w,d,n] of [[11.88,6.51,2.94,4.17,85],[10.13,1.86,1.56,1.69,41],
   [13.52,2.36,2.19,1.97,57],[15.83,2.71,1.81,2.68,32],[11.88,.59,2.92,1.19,26]]){
   for(let j=0;j<n;j++){
     const t=j*2.4,f=Math.sqrt(j/n),x=u+w*f*cos(t),z=v+d*f*sin(t)
     const size=r(.05,.32)*(1.16-.76*f),h=bed(x,z)+size*.31
     rod([x,-.083,z],[x+size*r(-.37,.37),h,z+size*r(-.34,.34)],size,j%3?stone:cast,5,'wall')
   }
 }
}
function stairways(a){
 const {block,rod,box}=a
 brokenFlight(a)
 flight(a,12,15,5.25)
 flight(a,-8,1,0)
 block(-10,14,4.91,5.25,11,15,cast,'floor',step)
 railRun(a,-6,10,5.25,11.12)
 railRun(a,-6,10,5.25,14.88)
 block(-10,-6,4.87,5.25,15,20,cast,'floor')
 block(-10,-6,-.6,4.87,17,20.5,stone)
 for(const x of [-9.91,13.91])block(x-.07,x+.07,5.25,6.28,11,15,slate,'iron',rail)
 for(const x of [-7.8,11.8])for(const z of [11.32,14.68]){
   block(x-.36,x+.36,-.79,4.9,z-.42,z+.42,stone)
   box(x-.46,x+.46,2.35,2.71,z-.47,z+.47,red)
   rod([x,2.43,z],[x+Math.sign(1-x)*2.57,4.94,z],.21,iron)
 }
 for(const z of [11.33,14.67]){
   rod([-10,4.64,z],[14,4.64,z],.23,slate)
   for(let i=0;i<12;i++)rod([-10+2*i,4.92,z],[-8+2*i,4.44,z],.089,oxide)
 }
}

// The captain stands on the inboard side of the lever. The sight line
// through the missing corner glazing looks straight down both leaves.
export const captainSwitch={x:fortX+21.1,y:52.5,z:fortZ+30.9,yaw:Math.atan2(42.9,39.1)}
let lever,indicators
export function setSwitch(progress){
 if(!lever)return
 const p=Math.max(0,Math.min(1,progress))
 lever.rotation.x=-.44+1.1*Math.min(1,p*7)
 for(const [j,m] of indicators.entries()){
   m.rotation.x=(j?1:-1)*(1.33*(1-p)-PI/2)
   m.children[0].material.color.setHex(p>.996?0x6ef7cf:0xffcf56)
 }
}

function consoleDesk(a){
 const {block,box,rod,wire,k,point}=a
 block(20.81,22.61,10.5,11.36,31.85,32.85,slate,'shell')
 box(20.76,22.65,11.335,11.407,31.8,32.9,steel)
 box(21.03,21.38,11.4,11.439,31.88,32.65,ink)
 for(let i=0;i<8;i++)box(21.38,21.45,11.4,11.47,31.92+i*.083,31.96+i*.083,steel)
 rod([21.06,11.45,32.2],[21.35,11.45,32.2],.101,oxide,9)
 box(21.56,22.5,11.394,12.22,32.33,32.75,iron)
 box(21.64,22.43,11.64,12.14,32.282,32.34,ink)
 box(21.688,22.38,11.681,12.091,32.253,32.291,0x295049)
 for(const x of [21.8,22.24]){
   rod([x,11.526,32.24],[x,11.526,32.36],.076,oxide,9)
   rod([x,11.526,32.203],[x,11.526,32.24],.053,lamp,9,'lit')
   box(x-.088,x+.077,11.698,11.785,32.243,32.258,amber,'lit')
 }
 for(let i=0;i<3;i++)wire([20.87,11.14+i*.06,32.38],[19.4,11.04+i*.08,34.08],.44,.044)
 // Replaceable breaker plate with thumb bolts, striped safety label
 // and a heavy cut-out on a hinge below the lever.
 box(20.94,22.45,10.64,11.24,31.808,31.848,iron)
 box(20.99,22.4,10.68,11.19,31.78,31.81,slate)
 for(const x of [21.05,22.33])for(const h of [10.76,11.12])
   rod([x,h,31.74],[x,h,31.79],.039,steel,6)
 for(let j=0;j<6;j++){
   const x=21.24+j*.15
   a.profile([[x,10.85],[x+.09,10.85],[x+.18,11.01],[x+.09,11.01]],31.751,31.782,j%2?amber:ink)
 }
 for(const z of [31.88,32.73])for(const x of [20.85,22.52])
   rod([x,11.402,z],[x,11.432,z],.037,iron,7)
 for(let j=0;j<3;j++){
   const x=21.77+j*.21
   box(x,x+.147,11.413,11.449,31.928,32.117,ink)
   box(x+.024,x+.122,11.451,11.49,31.954,32.077,[red,lamp,steel][j],j===1?'lit':'iron')
 }
 box(20.73,20.87,10.5,11.28,31.9,32.14,oxide)
 box(22.54,22.67,10.5,11.28,31.9,32.14,oxide)
 if(!k?.scene)return
 const joint=(x,y,z)=>{
   const g=new T.Group()
   g.position.set(...point([x,y,z]))
   k.scene.add(g)
   return g
 }
 const part=(parent,geo,c,h)=>{
   const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}))
   m.position.y=h
   parent.add(m)
   return m
 }
 lever=joint(21.205,11.45,32.2)
 part(lever,new T.BoxGeometry(.083,.51,.07),scarlet,.268)
 part(lever,new T.CylinderGeometry(.065,.065,.375,10),ink,.53).rotation.z=PI/2
 for(const side of [-1,1])part(lever,new T.CylinderGeometry(.071,.071,.031,10),canvas,.53).position.x=side*.18
 for(const cap of lever.children.slice(2))cap.rotation.z=PI/2
 indicators=[21.8,22.24].map(x=>{
   const g=joint(x,11.785,32.22)
   g.rotation.y=PI/2
   part(g,new T.BoxGeometry(.014,.216,.023),amber,.108)
   return g
 })
 setSwitch(0)
}
function captain(a){
 const {block,box,rod,wire,trunk,drum,sheet,k}=a
 // Chamfer the prow so Rose can look down the gorge from the controls.
 block(9.65,19,9.84,10.5,25,35.6,cast,'floor',step)
 block(19,24.2,9.84,10.5,25,30.4,cast,'floor',step)
 const wedge=y=>[[19,y,30.4],[19,y,35.6],[24.2,y,30.4]]
 a.face(wedge(10.5),cast,'floor')
 a.face(wedge(9.84).reverse(),stone,'wall')
 sheet([[19,9.84,35.6],[19,10.5,35.6],[24.2,10.5,30.4],[24.2,9.84,30.4]],stone,'wall')
 for(let i=0;i<26;i++){
   const x=19+i*.2,z=35.5-i*.2
   a.solid?.(...a.bounds(x,x+.2,9.84,10.5,30.4,z),step)
 }
 rod([19,10.52,35.6],[24.2,10.52,30.4],.057,amber)
 // Below the cantilever are the disengaged hydraulic pumps.
 block(10,20.9,-3.8,9.84,27,33.68,stone)
 box(9.91,20.94,4.15,4.89,26.92,33.74,red,'wall')
 for(const x of [10.52,15.14,19.45]){
   rod([x,3.41,30],[x+1,9.87,33.7],.73,slate)
   rod([x,1.44,26.94],[x,8.75,26.94],.33,iron,9)
   for(const y of [2.71,4.08,7.41])rod([x,y,26.94],[x,y+.17,26.94],.38,oxide,9)
 }
 for(const x of [12.3,17.3])drum(x,0,26.41,teal,.83,2.61)
 // A wide entrance from the top landing. The view corner has a
 // low toe rail instead of a post right in the captain's sight line.
 block(9.65,10,10.5,11.56,25,35.6,stone)
 block(9.97,15.81,10.5,11.53,35.15,35.56,stone)
 block(14,24,10.5,14.69,25,25.43,cast)
 block(14.1,14.5,10.5,14.69,25.43,27,slate,'shell')
 block(14.1,14.5,10.5,14.69,31,35.56,slate,'shell')
 block(14.1,14.5,13.82,14.69,27,31,slate)
 box(14,14.1,13.93,14.1,27,31,lamp,'lamp')
 block(14.5,19,10.5,10.71,35.24,35.58,steel)
 block(23.8,24.1,10.5,10.74,25.4,30.4,steel)
 block(13.82,24.63,14.69,15.18,24.61,35.86,cast,'floor')
 box(13.79,24.68,14.79,15,24.54,35.9,red,'wall')
 for(const x of [14.91,17.1,19]){
   rod([x,10.65,35.36],[x+.43,14.7,35.64],.137,iron)
   if(x===19)continue
   sheet([[x,10.68,35.37],[x+1.91,10.68,35.37],[x+2.34,14.69,35.65],[x+.43,14.69,35.65]],0x45696a)
 }
 for(const z of [25.8,28,30.2]){
   rod([23.95,10.68,z],[24.32,14.69,z+.18],.154,iron)
   if(z===30.2)continue
   sheet([[23.91,10.72,z],[23.91,10.72,z+2.22],[24.28,14.69,z+2.4],[24.28,14.69,z+.18]],0x597777)
 }
 a.solid?.(...a.bounds(14.54,19,10.7,14.71,35.24,35.58))
 a.solid?.(...a.bounds(23.8,24.1,10.7,14.71,25.4,30.2))
 rod([14.42,14.42,35.42],[19.43,14.42,35.42],.131,ink)
 rod([24.1,14.42,30.4],[24.1,14.42,25.41],.131,ink)
 rod([24.1,14.42,30.4],[19.43,14.42,35.42],.131,ink)
 block(16.1,19.43,10.5,11.31,33.45,34.98,iron,'iron')
 box(16,19.5,11.3,11.39,33.41,35,stone)
 trunk(16.83,11.39,34.08,1.19,teal)
 rod([18.45,11.39,34.2],[18.45,11.87,34.2],.324,iron,9)
 rod([18.45,11.87,34.2],[18.45,11.93,34.2],.286,steel,9)
 rod([18.62,11.59,34.2],[18.98,11.83,34.2],.089,iron,6)
 for(const x of [17.8,19.32]){
   rod([x,11.39,33.76],[x,11.62,33.76],.105,ivory,10)
   rod([x,11.62,33.76],[x,11.634,33.76],.09,burnt,10)
 }
 box(18.74,19.24,11.39,11.399,33.45,34.24,red)
 box(18.74,19.24,10.75,11.4,33.39,33.45,red)
 if(k){
   banner(a,18.93,14.62,24.35,3.65)
   // Spare access keys on the lookout desk.
   for(let i=0;i<3;i++){
     const x=17.95+.19*i
     rod([x,11.413,33.73],[x+.12,11.417,34.04],.027,amber,6)
     rod([x,11.423,33.73],[x,11.441,33.73],.071,oxide,7)
   }
   const line=wire([14.42,14.59,30.95],[23.89,14.61,30.18],.19,.041)
   wire(line(.77),[23.89,14.41,28],.21,.046)
 }
 watchRoom(a)
 consoleDesk(site(a.solid,k,a.X-1.52,a.Y,a.Z-.36))
}

// Pre-fall millimetre-wave link. A quarter of the reflector has
// stripped away, leaving radial spars and a few torn outer panels.
function aerial(a){
 const {block,box,rod,sheet,wire,k,profile}=a
 block(-20.5,-.6,-2,3.1,20,30,cast)
 block(-17.06,-.6,3.1,6.7,20,30,cast)
 // The outside corner has sheared away below the dish. The broken
 // edge cuts through the old stripe and exposes the reinforcement.
 const edge=[[-20.5,3.12],[-19.65,3.93],[-19.12,3.86],[-18.79,4.58],
   [-18.37,4.65],[-17.86,5.9],[-17.59,5.98],[-17.26,6.7],[-17.06,6.7]]
 profile([...edge,[-17.06,3.1]],20,30,stone,'wall')
 for(let i=1;i<edge.length;i++){
   const [l,y]=edge[i-1],[r,h]=edge[i]
   a.solid?.(...a.bounds(l,r,3.1,(y+h)/2,20,30))
 }
 for(const z of [20.28,20.71,21.12,23.96,26.73,27.24,29.5]){
   const u=-19.68+.58*sin(z*2.51)
   rod([u,3.1,z],[u+.11,4.41+.24*sin(z),z],.053,burnt)
   rod([u+.11,4.41+.24*sin(z),z],[u-.6,4.56,z-.23],.046,oxide)
 }
 // The two bearing towers sit directly on the deck. The loose supply
 // lead hangs from the outer tower to a bent bar in the fractured edge.
 wire([-16.91,7.47,22.14],[-19.23,4.64,20.21],.18,.07)
 box(-17.71,-.5,5.58,6.1,19.94,30.04,0x883729,'wall')
 for(const [x,z,w,h] of [[-20.89,20.03,1.53,.93],[-19.51,19.13,1.39,.61],[-18.18,19.64,.97,.46]]){
   a.solid?.(...a.bounds(x-w*.38,x+w*.38,0,h,z-.39,z+.39))
   profile([[x-w*.49,-.03],[x-w*.43,h*.74],[x+w*.22,h],[x+w*.52,.08],[x+w*.37,-.03]],
     z-.43,z+.46,stone,'wall')
   rod([x-.31,h*.68,z],[x+.08,h+.29,z-.17],.047,burnt)
 }
 block(-16.92,-12.6,6.69,13.28,22.12,24.88,stone)
 block(-6.63,-2.4,6.69,13.28,22.12,24.88,stone)
 for(const x of [-15,-4]){
   for(const z of [20.3,29.7])rod([x,6.68,z],[x,12.05,23],.47,ink)
   rod([x,9.5,22.26],[x,9.5,18],.256,iron,9)
 }
 // Seat the feeds in the concrete behind the vent face, clear of the brace.
 const feedZ=20.39
 box(-6.02,-4.4,6.66,6.79,feedZ-.32,feedZ+.32,iron)
 for(let j=0;j<3;j++){
   const x=-5.67+j*.46,h=10+j*.44
   rod([x,6.62,feedZ],[x,h,feedZ],.218,oxide,8)
   rod([x,6.77,feedZ],[x,6.91,feedZ],.242,steel,8)
   rod([x,h,feedZ],[x,h,22.19],.217,oxide,8)
 }
 // The surviving west catwalk leads to a dead equipment locker.
 for(const c of [-10,-7.29]){
   box(c,c+2.62,5.24,6.68,19.85,19.99,ink)
   for(let j=0;j<7;j++)box(c+.14,c+2.45,5.44+.15*j,5.51+.15*j,19.74,19.86,slate)
 }
 if(!k)return
 for(const j of [-1,1]){
   const x=-9.45+j*6.87
   // The original cheek overlapped several metres of the plinth
   // on the same plane. Stop at the stripe and step the collar out.
   profile([[x-.94,13.05],[x+.94,13.05],[x+.94,15.49],[x+.22,16.14],[x-.94,14.19]],22,25,cast,'wall')
   box(x-.94,x+.94,10.71,12.44,21.91,25.09,cast,'wall')
   box(x-1,x+1,12.44,13.05,21.86,25.14,red,'wall')
   rod([x,13.78,25],[x,13.78,26.58],.72,slate,10)
   rod([x,13.78,26.29],[-9.5,16.72,26.29],.57,iron)
   wire([x,13.71,26],[-9.5,16.1,26.29],4,.118)
 }
 const p=(t,r,d=0)=>{
   const u=r*10.4*cos(t),v=r*10.4*sin(t),depth=3.34*r*r+d
   return [-9.5-u*.957-v*.108-depth*.268,17.16+v*.919+.392*depth,26.06-.383*v+.28*u+.881*depth]
 }
 for(let i=0;i<32;i++){
   const t=i*PI/16,u=t+PI/16
   for(let j=0;j<4;j++){
     const l=j*.25,r=l+.25
     const broken=j===3&&(i<6||i===10||i===12||i===21||i>26)||j===2&&(i===2||i===3||i===4||i===30)
     if(!broken){
       const color=k.mul(i%4?0x929092:0x77777b,.81+.19*sin(i*81+j*24))
       if(!j)sheet([p(t,0),p(t,r),p(u,r)],color)
       else sheet([p(t,l),p(t,r),p(u,r),p(u,l)],color)
     }
     if(!(j>=2&&i===3))rod(p(t,l),p(t,r),i%4?.047:.111,iron)
     if(!(broken&&j===3&&(i===4||i===3||i===29)))rod(p(t,r),p(u,r),j===3?.151:.057,i%4?iron:oxide)
   }
   if(i===9||i===19||i===29)rod(p(t,.87),p(0,0,6.2),.096,steel)
 }
 rod(p(0,0),p(0,0,6.6),.38,iron,9)
 rod(p(0,0,5.51),p(0,0,6.83),.91,slate,11)
 rod(p(0,0,6.82),p(0,0,6.97),.74,oxide,10)
}

// The gate dormitory is the last open two-storey shell. A single
// strip of roof still keys into its heavy side wall and window frame.
function breachedBay(a,x,z,r,end,h){
 const {k,block,box,profile,rod,sheet,wire,bounds,solid}=a
 const depth=end-z,w=r-x,u=t=>x+t
 const p=(t,y,v)=>[u(t),y,z+v]
 const range=(l,d)=>[u(l),u(d)]
 const lip=3.58,deck=4.24
 block(...range(0,.56),deck,h,z,end-.54,stone)
 block(...range(0,lip),h-.36,h+.07,z-.18,end,cast,'floor')
 box(...range(0,lip),h-.28,h-.09,z-.216,z-.16,red,'wall')
 const back=5.83
 const top=[[0,4.58],[1.77,4.74],[2.19,5.21],[3.2,5.12],[4.17,6.36],[4.72,6.45],
   [5.42,h-.63],[5.94,h],[7.38,h-.15],[8.1,6.11],[8.23,6.32],[depth-.54,back]]
 for(let i=1;i<top.length;i++){
   const [l,y]=top[i-1],[d,H]=top[i],L=w-.56
   solid?.(...bounds(...range(L,w),deck,Math.max(y,H),z+l,z+d),incline('z',a.Z+z+l,a.Z+z+d,a.Y+y,a.Y+H))
   if(!k)continue
   for(const t of [L,w])sheet([p(t,deck,l),p(t,deck,d),p(t,H,d),p(t,y,l)],stone,'wall')
   sheet([p(L,y,l),p(w,y,l),p(w,H,d),p(L,H,d)],cast,'wall')
 }
 sheet([p(w-.56,deck,0),p(w,deck,0),p(w,top[0][1],0),p(w-.56,top[0][1],0)],stone,'wall')
 // A shear fracture runs through the sill. The fallen roof panel
 // sits on the upper deck, with a torn strip of flashing still attached.
 function fracture(edge,front,rear){
   profile([[u(edge[0][0]),deck],...edge.map(([t,y])=>[u(t),y]),[u(edge.at(-1)[0]),deck]],front,rear,stone,'wall')
   for(let i=1;i<edge.length;i++){
     const [l,y]=edge[i-1],[d,H]=edge[i]
     solid?.(...bounds(...range(l,d),deck,Math.max(y,H),front,rear),incline('x',a.X+u(l),a.X+u(d),a.Y+y,a.Y+H))
   }
 }
 fracture([[.56,5.15],[lip,5.15],[lip+.42,4.8],[lip+.85,4.91],
   [lip+1.47,4.41],[w-1.89,4.38],[w-1.27,4.75],[w-.56,top[0][1]]],z,z+.46)
 const split=lip+.27
 fracture([[0,h-.36],[lip,h-.36],[split,h-.61],[split+.31,h-1.28],[split+.68,h-1.39],
   [split+1.05,5.95],[split+1.34,5.84],[split+1.65,4.69],[w-2.01,4.47],
   [w-1.66,4.87],[w-1.25,4.75],[w-.76,back-.16],[w,back]],end-.54,end)
 // Bent steel traces the fracture. A torn ventilation grille still
 // hangs by one corner from the hollow behind the cook fire.
 for(let i=0;i<4;i++){
   const t=split+1.94+i*.42,v=depth-.27
   rod(p(t,deck,v),p(t+.11,4.91+.36*sin(i*2),v+.02),.051,burnt)
   if(i!==1)rod(p(t+.11,4.91+.36*sin(i*2),v+.02),p(t+.49,4.85+.43*sin(i*2),v+.45),.043,oxide)
 }
 if(k){
   const bent=(t,b)=>p(t+.27*b,6.71-.25*t-b,depth+.06+.16*b)
   for(const t of [.9,3.72]){
     rod(bent(t,0),bent(t,1.63),.082,iron)
     rod(bent(t,0),p(t,6.71-.25*t,depth-.18),.077,oxide)
   }
   for(let j=0;j<8;j++){
     const b=j*.211,d=j===5?2.61:3.72
     sheet([bent(.9,b),bent(d,b),bent(d,b+.14),bent(.9,b+.14)],j%3?iron:slate)
   }
   wire(p(3.7,5.43,depth+.23),p(w-.28,5.39,depth-.05),1.01,.047)
   box(...range(2.78,6.96),1.32,2.52,end-.05,end+.13,ink)
   for(let i=0;i<7;i++)box(...range(2.91,6.84),1.39+i*.15,1.46+i*.15,end+.12,end+.19,slate)
 }
 const span=4.74,run=lip+span
 const n=.91,s=n+2.42
 const rise=h-.18,low=deck+.34,height=t=>rise-(rise-low)*(t-lip)/span
 profile([[u(lip),rise],[u(run),low],[u(run),deck],[u(lip),rise-.35]],z+n,z+s,stone,'wall')
 const slope=incline('x',a.X+u(lip),a.X+u(run),a.Y+rise,a.Y+low)
 for(let i=0;i<10;i++){
   const l=lip+i*span/10,d=l+span/10
   solid?.(...bounds(...range(l,d),height(d)-.35,height(l),z+n,z+s),slope)
 }
 for(let i=0;i<6;i++){
   const v=n+.18+i*(s-n-.36)/5
   rod(p(lip-.1,h-.24,v),p(lip+.37+.15*sin(i),h-.07+.14*sin(i*3),v+.03),.039,burnt)
 }
 rod(p(lip,rise-.14,n-.04),p(run,low-.14,n-.04),.098,oxide)
 for(const v of [n+.2,s-.3])rod(p(lip,rise,v),p(run,low,v),.072,iron)
 // A crushed sun screen hangs over the surviving window. Cable,
 // mounting track and sharp remnants all start in surviving masonry.
 block(...range(.56,lip-.09),5.15,h-.36,z+.16,z+.3,ink,'iron')
 for(let i=0;i<3;i++){
   const l=.56+(lip-.65)*i/3,d=l+(lip-.65)/3
   const f=t=>p(t,h-.36,.17),b=t=>p(t,5.18+.28*sin(t*5),.12-.32*i)
   sheet([f(l),f(d),b(d),b(l)],i===2?burnt:0x835847,'shell')
   rod(f(l),b(l),.049,iron)
 }
 rod(p(lip-.17,h-.24,-.21),p(lip+.69,h-.82,-.29),.085,iron)
 wire(p(lip+.69,h-.82,-.29),p(w-.28,top[0][1]-.31,.13),.84,.036)
 // Broken joists and chunks lodged in the open front of the loft.
 for(const [t,v,size] of [[run-.11,.57,.64],[run-.94,.68,.75],[lip+.55,.83,.47]]){
   profile([[u(t-size),deck],[u(t-.56*size),deck+.64*size],[u(t+.14*size),deck+.79*size],
     [u(t+.71*size),deck+.19*size],[u(t+.63*size),deck]],z+v,z+v+.66,cast,'wall')
   solid?.(...bounds(...range(t-size,t+.71*size),deck,deck+.67*size,z+v,z+v+.66))
 }
}

function gateDorm(a){
 const {block,box,rod,profile}=a
 const x=-18.9,r=-9.3,z=-18.7,end=-8.7
 block(x,r,-.66,.145,z,end,stone,'floor',step)
 block(x,r,.145,3.79,end-.54,end,stone)
 for(const [l,d] of [[x,x+.56],[r-.56,r]]){
   block(l,d,.145,3.79,z,end-.54,stone)
   box(l-.03,d+.03,2.6,3.02,z-.047,end,red,'wall')
   rod([l+.24,.4,z-.34],[l+.24,3.57,z-.34],.151,iron,7)
   rod([l+.24,3.55,z-.34],[l+.24,3.55,z+.31],.151,iron,7)
 }
 block(x-.12,r+.12,3.79,4.24,z-.36,end,cast,'floor')
 box(x-.14,r+.14,3.91,4.12,z-.41,end+.02,red,'wall')
 breachedBay(a,x,z,r,end,8.24)
 for(const side of [-1,1]){
   const u=side<0?x+.5:r-.5
   profile([[u,2.56],[u,3.79],[u-side*1.58,3.79],[u-side*.72,3.49]],z,z+.41,cast,'wall')
 }
}

// The old bridge rectifier still runs on one bank. The other has
// been gutted to supply the exposed bypass to its right.
function powerRoom(a){
 const {k,block,box,rod,wire,sheet,profile}=a
 // The service deck bridges the dish plinth and the pump tower.
 // Keep its ground-level rectifier accessible from the landing.
 block(.15,9.27,-.66,.145,24.45,31.9,stone,'floor',step)
 block(.15,9.27,.145,4.24,31.36,31.9,stone)
 block(.15,.72,.145,3.82,24.45,31.36,stone)
 block(8.63,9.27,.145,3.82,24.45,31.36,stone)
 block(9.27,10,-.2,4.24,27,31.9,stone)
 block(.15,9.27,3.82,4.24,24.06,31.36,cast,'floor')
 box(.1,9.31,3.89,4.05,24.03,24.44,red,'wall')
 for(const x of [.7,8.64]){
   const dir=x<2?1:-1
   profile([[x,2.65],[x,3.84],[x+dir*1.34,3.84],[x+dir*.29,3.12]],24.45,24.88,cast,'wall')
   box(x-.13,x+.13,2.57,2.83,24.39,31.35,red,'wall')
   rod([x,2.87,24.52],[x,3.8,24.06],.083,iron)
 }
 // Cooling bank, bus bars and porcelain insulators on the exposed roof.
 block(.15,3.19,4.24,6.71,25.37,30.42,iron,'iron')
 block(.05,3.28,6.71,6.95,25.29,30.54,cast,'wall')
 block(4.04,8.79,4.24,4.64,26.33,28.93,slate,'iron')
 if(k){
   box(.28,3.05,4.48,6.45,25.27,25.41,ink)
   for(let j=0;j<8;j++)box(.31,3,4.51+j*.231,4.615+j*.231,25.17,25.37,steel)
   for(const x of [4.58,6.39,8.21]){
     rod([x,4.64,27.5],[x,5.92,27.5],.161,burnt,9)
     for(let i=0;i<5;i++){
       const y=4.72+i*.206
       rod([x,y,27.5],[x,y+.087,27.5],.29,ivory,10)
     }
     rod([x,5.87,27.5],[x,5.87,26.72],.062,oxide,7)
     wire([x,5.87,26.72],[3.17,5.42+.1*x,26.71],.08*x,.045)
   }
   wire([8.21,5.89,27.5],[10.59,7.42,26.94],.69,.062)
   wire([1.1,6.83,25.86],[-.93,6.65,25.53],.43,.058)
   box(2.7,6.52,3.62,3.86,24.24,24.91,iron)
   for(let j=0;j<8;j++)box(2.93+j*.42,3.12+j*.42,3.67,3.8,24.22,24.25,j===5?oxide:amber)
 }
 // Close the slit at the dish plinth with a ribbed cable chase.
 block(-.6,.15,-.3,6.7,24.45,30,slate,'shell')
 for(const x of [-.52,.066])box(x-.053,x+.053,.02,6.7,24.31,24.49,iron)
 for(const y of [.4,2.59,3.79,5.62]){
   box(-.61,.17,y,y+.133,24.24,24.44,oxide)
   for(const x of [-.52,.066])rod([x,y+.067,24.2],[x,y+.067,24.25],.044,steel,6)
 }
 block(1.12,4.55,.145,3.48,30.16,31.38,iron,'iron')
 block(5.02,8.18,.145,2.59,30.28,31.38,0x3e4146,'shell')
 foregroundProp(()=>{
   block(1.19,2.62,.145,.59,26.08,29.46,iron,'iron')
   a.solid?.(...a.bounds(1.36,2.56,.59,1.8,26.26,29.27))
   // A pulled copper coil rests in its low steel cradle.
   block(6.84,8.3,.145,.36,27.72,28.65,iron,'iron')
   a.solid?.(...a.bounds(6.92,8.21,.36,1.19,27.81,28.58))
   rod([6.89,.767,28.21],[8.24,.767,28.21],.306,burnt,10)
   for(let i=0;i<7;i++){
     const x=6.99+i*.17
     rod([x,.76,28.21],[x+.093,.76,28.21],.408,oxide,10)
   }
   for(const x of [6.93,8.13])rod([x,.76,28.21],[x+.058,.76,28.21],.441,iron,10)
 })
 if(!k)return
 box(1.3,4.35,.47,3.11,30.02,30.2,ink)
 for(let i=0;i<4;i++){
   const x=1.76+i*.71
   for(const y of [.66,2.94])rod([x,y-.099,29.96],[x,y+.099,29.96],.298,steel,8)
   if(i===1){
     wire([x,2.94,29.93],[5.71,2.39,30.2],1.42,.073)
     continue
   }
   rod([x,.74,29.96],[x,2.88,29.96],.229,burnt,9)
   for(let j=0;j<8;j++){
     const y=.84+j*.24
     rod([x,y,29.96],[x,y+.12,29.96],.284,oxide,9)
   }
 }
 for(let i=0;i<4;i++){
   const x=5.27+.69*i
   box(x,x+.61,.37,2.37,30.14,30.31,iron)
   box(x+.08,x+.53,1.71,2.16,30.08,30.14,ink)
   for(let j=0;j<5;j++)box(x+.086,x+.54,.57+j*.16,.63+j*.16,30.081,30.15,ink)
   if(i!==3)box(x+.13,x+.47,1.91,1.98,30.05,30.081,0x91dace,'lit')
 }
 // A broken condenser case, still attached to the return pipe.
 foregroundProp(()=>{
   rod([1.96,1.18,26.37],[1.96,1.18,29.23],.61,0x4e5552,10)
   for(const z of [26.45,27.06,28.97])rod([1.96,1.18,z],[1.96,1.18,z+.11],.66,burnt,10)
   rod([1.96,1.18,26.21],[1.96,1.18,26.38],.42,ink,10)
   sheet([[1.63,1.74,27.22],[2.1,1.91,27.28],[2.74,1.85,28.91],[1.96,1.8,28.86]],stone,'shell')
   rod([1.96,1.18,29.22],[1.96,1.18,30.15],.16,oxide,7)
 })
}

// The surviving gate workbench and its feed to the old vent.
function life(a){
 const {k,block,box,rod,sheet}=a
 const rubble=random(46071)
 const wall=-9.3,n=-18.7,length=10
 const p=(u,h,d)=>[wall+d,h,n+u]
 const panel=(b,u,v,h,H,d,D,...style)=>b(wall+d,wall+D,h,H,n+u,n+v,...style)
 panel(block,.7,length*.56,0,.93,.15,1.74,slate,'iron')
 panel(block,.58,length*.56+.11,.91,1.06,.09,1.86,stone,'wall')
 // Reclaimed canvas projects from the bay, attached to two arms.
 const span=5.64
 const shade=(u,v)=>p(.12+span*u,3.69-.82*v-.3*sin(u*PI),.03+2.42*v)
 for(let j=0;j<9;j++){
   if(j===7)continue
   const u=j/9,v=u+1/9
   a.awning([shade(u,0),shade(v,0),shade(v,1),shade(u,1)],j%4?0x743c2c:burnt)
 }
 if(!k)return
 for(let j=0;j<3;j++){
   const h=3.46+j*.256,u=length*.6+j*.29
   rod(p(.29,h,.224),p(u,h,.224),.114,j===1?amber:oxide,6)
   rod(p(u,h,.224),p(u,7.25,.224),.114,j===1?amber:oxide,6)
   rod(p(u,7.25,.224),p(u,7.25,-.45),.114,ink,6)
 }
 panel(box,1,3.44,1.14,2.62,-.012,.16,iron)
 for(let j=0;j<7;j++){
   const u=1.27+.29*j
   rod(p(u,2.42,.21),p(u,1.68+.38*sin(j),.23),.06,j%2?steel:amber,7)
   rod(p(u,2.45,.22),p(u,2.13,.22),.082,burnt,6)
 }
 for(let j=0;j<5;j++){
   const u=1.25+.44*j
   rod(p(u,1.05,1.11),p(u,1.16+.22*(j%3),1.11),.142,j%2?teal:steel,7)
 }
 rod(shade(0,1),shade(1,1),.046,iron)
 for(const u of [0,1]){
   rod(shade(u,0),shade(u,1),.072,iron)
   rod(p(.12+span*u,1.94,-.02),shade(u,1),.059,burnt)
 }
 for(let i=0;i<16;i++){
   const u=rubble(0,length),d=rubble(.31,1.92),h=rubble(.03,.17)
   rod(p(u,-.042,d),p(u+.11,h,d-.067),h*1.32,i%4?stone:oxide,5,'wall')
 }
 // Only the flush drain grilles remain on the dusty loading apron.
 for(const z of [-21,-9,4,17])for(const x of [-4.4,5.1]){
   box(x-.43,x+.43,.005,.038,z,z+.67,iron)
   for(let j=0;j<5;j++)box(x-.36,x+.36,.034,.055,z+.07+j*.117,z+.119+j*.117,ink)
 }
}

// A barrel heater under the broken vent behind the watch bunk.
// The second seat is just a spring and the remains of a truck pan.
function heater({k,block,rod,box,sheet}){
 const x=-13.46,z=-6.57
 block(x-.58,x+.58,0,.18,z-.61,z+.61,iron,'iron')
 for(const u of [x-.45,x+.45])box(u-.051,u+.051,.18,.49,z-.51,z+.51,0x84402c)
 block(-16.71,-15.18,.44,.57,-6.68,-6,0x735445,'wall')
 for(const u of [-16.49,-15.42])block(u-.066,u+.066,0,.45,-6.62,-6.06,iron,'iron')
 const sx=-11.64
 block(sx-.4,sx+.4,0,.46,-6.77,-6,iron,'iron')
 if(!k)return
 // Heat shield, vents and a cut-out loading door.
 const ring=(y,Y,r,c,m)=>rod([x,y,z],[x,Y,z],r,c,12,m)
 ring(.24,1.37,.605,0x84402c)
 for(const y of [.25,.56,1.23,1.36])ring(y,y+.058,.642,iron)
 ring(1.43,1.47,.56,burnt)
 box(x-.36,x+.36,.56,1.19,z+.48,z+.67,ink)
 box(x-.32,x+.32,.63,1.13,z+.67,z+.71,iron)
 for(const y of [.71,.84,.97])box(x-.23,x+.21,y,y+.047,z+.711,z+.728,0xffae4e,'lit')
 rod([x-.27,.84,z+.78],[x-.27,1.16,z+.72],.043,steel)
 // Take the whole wall collar above the grille's 2.52 m top rail.
 const elbow=2.91
 rod([x,1.4,z-.19],[x,elbow+.04,z-.19],.151,slate,9)
 rod([x,elbow,z-.19],[x-.68,elbow,z-1.61],.146,slate,9)
 rod([x-.68,elbow,z-1.61],[x-.68,elbow,-8.8],.146,slate,9)
 box(x-.93,x-.43,elbow-.235,elbow+.235,-8.73,-8.56,iron)
 for(const h of [1.54,elbow-.14])rod([x,h,z-.19],[x,h+.058,z-.19],.181,oxide,9)
 for(const u of [sx-.37,sx+.37])rod([u,.4,-6.71],[u,1.03,-6.9],.036,steel,7)
 for(let i=0;i<3;i++){
   const v=.61+.143*i
   box(sx-.4,sx+.39,v,v+.097,-6.76-v*.156,-6.69-v*.156,i===1?teal:sea,'wall')
 }
 box(sx-.39,sx+.39,.45,.53,-6.75,-5.94,0x724236,'wall')
 sheet([[-16.47,.58,-6.58],[-15.88,.58,-6.6],[-15.81,.58,-5.98],[-16.51,.58,-5.94]],teal,'wall')
 sheet([[-16.51,.58,-5.94],[-15.81,.58,-5.98],[-15.83,.33,-5.92],[-16.52,.27,-5.89]],teal,'wall')
}

function court(a,shopBay){
 gateDorm(a)
 signalWing(a,shopBay)
 barracks(a)
 powerRoom(a)
 a.foreground(repairBay)
 wreckedBungalow(a)
 foregroundProp(()=>heater(a))
}

export function banditFort(solid,k){
 k?.group('plainFort')
 // Local Z follows the old approach from the mine. The west service
 // quarter leaves the ventilation shaft (-30..-21, -18..-9) clear.
 const at=(x=0,y=0,z=0)=>site(solid,k,fortX+x,fortY+y,fortZ+z)
 // Shift the shop and its furnishings together to clear the relay roof.
 const a=at(),shopBay=at(0,0,.55)
 gate(a)
 signalCab(at(.08,1.54,-16.19))
 court(a,shopBay)
 life(a)
 yardWear(a)
 mess(at(-25,0,-.33),shade)
 aerial(a)
 stairways(a)
 captain(a)
 // Keep cloth, maps and bedding out of the chipped-metal material.
 k?.group('plainQuarters')
 foregroundProp(()=>livingQuarters(a,shopBay))
 k?.group('plainFort')
}
export function badlandsSites(solid,k){
 banditFort(solid,k)
 ruins(solid,k)
}

// Corrugated barrel vault from the prefab roof. Several ribs on the
// collapsed side still carry a sliver of the outer weatherproof skin.
function brokenVault(a,fallen){
 const {k,block,rod,sheet,wire}=a
 const s=fallen?1:-1
 for(const z of [-2.75,.21,2.74]){
   if(z>0&&fallen&&z<2)continue
   const x=s*3.96
   block(x-.19,x+.19,2.93,3.68,z-.15,z+.15,iron,'iron')
 }
 const r=random(fallen?371:419)
 const arch=(t,z,d=0)=>[s*(4.06*cos(1.51*t)+d*.24),3.35+(1.77+d)*sin(1.51*t),z]
 const spans=[-2.75,-1.26,.21,1.43,2.74]
 const length=fallen?[.54,.83,.42,.64,.52]:[.76,.59,.89,.71,.63]
 for(let j=0;j<5;j++){
   const z=spans[j],end=length[j]
   // Broken ends expose the reinforcing rods.
   const from=arch(end,z)
   for(let n=0;n<5;n++)rod(arch(end*n/5,z),arch(end*(n+1)/5,z),.125,j%2?oxide:iron)
   rod(from,[from[0]-s*r(.32,1),from[1]-r(.13,.65),z+r(-.46,.3)],.047,oxide)
   if(j===4)break
   const Z=spans[j+1],limit=fallen?[.45,.31,.14,.38][j]:[.52,.38,.59,.48][j]
   for(let i=0;i<4;i++){
     const t=limit*i*.25,u=t+.25*limit
     const p=(v,q)=>arch(v,q,.1)
     const [x,y]=p(t,z),[X,Y]=p(u,z)
     a.solid?.(...a.bounds(Math.min(x,X),Math.max(x,X),y-.055,Y,z,Z),
       incline('x',a.X+x,a.X+X,a.Y+y,a.Y+Y))
     sheet([p(t,z),p(u,z),p(u,Z),p(t,Z)],i===1?red:j%2?cast:ivory,'wall')
     if(i===3){
       const a=p(u,z),b=p(u,Z)
       sheet([a,b,[a[0]-s*r(.24,.68),a[1]-.18,(z+Z)*.5]],cast,'wall')
     }
   }
   rod(arch(.22,z,.14),arch(.22,Z,.14),.049,iron)
 }
 wire(arch(length[0],-2.75),arch(length[3],1.43),1.39)
 // A panel and its old service rungs splayed out on the leeward side.
 const foot=fallen?5.42:6.45
 const up=4.14*s,down=foot*s
 a.solid?.(...a.bounds(Math.min(up,down),Math.max(up,down),-.16,2.39,-2.76,.12),
   incline('x',a.X+up,a.X+down,a.Y+2.39,a.Y-.05))
 for(let i=0;i<5;i++){
     const z=-2.76+.58*i
     const p=(u,v)=>[s*(4.14+(foot-4.14)*u),2.39-2.44*u,v]
   sheet([p(0,z),p(1,z),p(1,z+.56),p(0,z+.56)],i===2?red:oxide,'wall')
   rod(p(0,z),p(1,z),.064,iron)
 }
}

// This pair once shared a cistern. One room retains its curved cap,
// the other has the cap in the room, resting on the remains of a stove.
function homestead(a,fallen){
 const {k,solid,block,box,rod,face,sheet,bounds,profile,X,Y}=a
 const r=random(fallen?818:404),c=fallen?0x755641:0x416866
 brokenVault(a,fallen)
 block(-4.62,4.62,-.58,.155,-3.53,3.41,cast,'floor',step)
 block(-1.72,1.21,-.34,.125,-4.46,-3.53,stone,'floor',step)
 block(-4.27,-3.94,.155,fallen?1.48:3.15,-3.18,3.19,c)
 block(-3.94,-1.55,.155,fallen?.68:3.15,-3.18,-2.9,c)
 block(-3.94,-1.19,.155,fallen?1.57:3.12,2.89,3.19,c)
 block(-1.19,.67,.155,fallen?.78:2.63,2.89,3.19,stone)
 block(.67,3.99,.155,1.07,2.89,3.19,c)
 block(3.99,4.26,.155,fallen?3.06:1.42,.09,3.19,c)
 block(1.29,3.99,.155,1.04,-3.18,-2.9,c)
 block(3.99,4.26,.155,fallen?2.78:.52,-3.18,.09,stone)
 block(-3.93,-3.08,.16,1,-.93,2.58,iron,'iron')
 block(-3.96,-3.01,1,1.11,-1,2.71,stone)
 if(fallen){
   // A broken return wall frames the old sun room. Its unglazed
   // aperture is open for shots, with the pane broken out to one side.
   block(1.29,3.99,2.4,2.89,-3.18,-2.9,c)
   block(1.29,1.57,1.04,2.4,-3.18,-2.9,stone)
   block(3.71,3.99,1.04,2.4,-3.18,-2.9,stone)
   block(1.06,4.56,2.88,3.31,-3.43,-2.52,cast)
   block(3.68,4.56,2.88,3.43,-2.52,3.42,cast)
   block(2.3,3.9,.16,1.5,.61,2.63,burnt)
   const y=x=>.43+.347*(x+.83)
   solid?.(...bounds(-.83,3.92,.15,y(3.92),.07,2.87),incline('x',X-.83,X+3.92,Y+.43,Y+y(3.92)))
   if(k){
     const slab=(d)=>[[-.83,y(-.83)+d,.07],[-.83,y(-.83)+d,2.87],[3.92,y(3.92)+d,2.87],[3.92,y(3.92)+d,.07]]
     const p=slab(0),q=slab(-.36)
     face(p,cast,'wall')
     face(q.slice().reverse(),stone,'wall')
     for(let i=0;i<4;i++)face([q[i],q[(i+1)%4],p[(i+1)%4],p[i]],stone,'wall')
     for(const z of [.26,.72,2.54])rod([-.73,y(-.73)+.024,z],[3.86,y(3.86)+.024,z],.056,z===.26?red:iron)
     box(1.18,4.44,2.93,3.1,-3.471,-3.425,red)
     const pylon=[4.06,3.41,.62]
     rod(pylon,[3.54,6.37,1.53],.104,iron,6)
     rod([3.58,6.18,1.49],[3.24,7.93,1.98],.038,oxide)
     rod([2.61,5.37,1.28],[4.8,5.46,1.28],.044,steel)
     for(let i=0;i<5;i++){
       const x=2.7+.49*i
       rod([x,5.37+.02*i,.71+.08*i],[x,5.37+.02*i,1.89-.08*i],.028,iron)
     }
     a.wire([3.72,5.32,1.21],[4.03,3.38,-2.86],.58)
     for(let i=0;i<5;i++){
       const x=1.59+.42*i
       sheet([[x,2.41,-3.056],[x+.415,2.41,-3.056],[x+.15,2.27-.5*(i%2),-3.059]],0x558087)
     }
     rod([1.33,2.48,-3.2],[3.71,.57,-3.76],.062,iron)
     for(let i=0;i<6;i++)rod([1.29,3.12,-3.38+.15*i],[r(.17,1),r(2.67,3.2),-3.44+.15*i],.033,oxide)
   }
 }else{
   // The loose side of the cap ends at a ragged fracture over the door.
   block(-1.55,-1.26,.155,3.14,-3.18,-2.92,iron)
   block(-4.44,-1.12,3.1,3.52,-3.42,3.37,cast)
   block(-1.12,.24,3.1,3.57,-3.4,-2.39,stone)
   block(-4.33,-2.21,3.52,3.69,-2.36,2.82,cast)
   block(-3.77,-2.61,3.69,4.51,.23,1.43,teal)
   block(-5.43,-4.23,-.39,1.3,-1.6,1.47,stone)
   if(k){
     box(-4.5,.16,3.16,3.33,-3.49,-3.406,red)
     box(-4.52,-4.44,3.15,3.32,-3.48,3.4,red)
     for(let i=0;i<5;i++){
       const z=-2.29+i*1.12,x=r(-.81,-.1)
       const p=[[-1.17,3.12],[-1.17,3.52],[x,3.52],[x-.14,3.31],[-.95,3.26],[-.73,3.14]]
       profile(p,z,z+1.12,stone,'wall')
       rod([-1.16,3.21,z+.24],[.27,r(2.56,3.42),z+.21],.035,oxide)
     }
     for(let i=0;i<4;i++)box(-3.54,-2.83,3.82+.13*i,3.89+.13*i,.171,.25,ink)
     for(let i=0;i<9;i++){
       const x=-4.07+.27*i
       box(x,x+.065,.25,3.1,-3.212,-3.18,ink)
     }
     box(-3.83,-1.94,1.84,2.59,-3.27,-3.22,iron)
     for(let i=0;i<4;i++)box(-3.76,-2.02,1.92+.142*i,1.981+.142*i,-3.324,-3.26,sea)
     // A torn shade has slipped from the arm over the missing porch.
     for(let j=0;j<6;j++){
       const p=(u,v)=>[-2.06+1.87*u-.52*v,3.32-1.51*v-.83*u*v,-3.37-.79*v+.13*sin(u*8)*v]
       const u=j/6,v=u+1/6,d=j===4?.47:j===3?.83:1
       sheet([p(u,0),p(v,0),p(v,d),p(u,d)],j===1?red:canvas,'wall')
     }
     rod([-3.72,4.42,.42],[-4.87,5.6,.32],.052,iron)
     rod([-4.89,5.6,-.66],[-4.87,5.6,1.28],.042,oxide)
   }
 }
 // Tumbled chunks of a porch column still show the stripe of paint.
 for(const [x,z,w,h] of [[2.22,-4.52,1.34,.56],[3.45,-5.11,.91,.38],[2.78,-5.52,.72,.23]]){
   const t=fallen?-1:1,l=t*x-w/2,e=l+w
   a.solid?.(...bounds(l,e,-.18,h,z-.33,z+.31),{loose:true,step:h<.3})
   profile([[l,-.16],[e,-.16],[e,h*.43],[e-w*.13,h],[l+w*.16,h*.85],[l,h*.51]],z-.37,z+.36,cast,'wall')
   profile([[l+w*.1,h*.4],[l+w*.88,h*.5],[l+w*.88,h*.71],[l+w*.1,h*.61]],z-.39,z-.363,red)
 }
 if(!k)return
 for(let j=0;j<45;j++){
   const x=(fallen?-1:1)*r(1.47,4.45),z=r(-6.85,-3.59),s=r(.049,.23)
   rod([x,-.044,z],[x+s*.5,s*r(.37,.94),z-.28*s],s,[c,cast,stone,oxide][j%4],5,'wall')
 }
 // Two seed trays left beside a cracked washbasin.
 if(!fallen){
   box(-3.84,-3.14,1.11,1.2,1.01,2.38,steel)
   box(-3.73,-3.21,1.2,1.21,1.14,2.26,ink)
   rod([-3.91,1.11,1.7],[-3.91,1.63,1.7],.058,oxide,6)
   rod([-3.91,1.62,1.7],[-3.53,1.62,1.7],.055,oxide,6)
   for(let i=0;i<3;i++){
     const x=-3.7+i*.62
     box(x,x+.57,.156,.29,-2.53,-1.79,oxide)
     for(let j=0;j<6;j++){
       const u=x+.14+j%2*.29,v=-2.43+Math.floor(j/2)*.26
       rod([u,.28,v],[u,.41,v],.104,stone,6)
       rod([u,.407,v],[u,.419,v],.086,burnt,6)
       if(j%3)rod([u,.4,v],[u-.073,.67,v+.12],.019,0x97723e)
     }
   }
 }
 // Exposed kitchen fittings, stripped cabinets and a dead burner.
 for(const z of [-.72,.16,1.04,1.92]){
   box(-3.08,-3.018,.22,.93,z,z+.76,c)
   box(-3.019,-2.98,.74,.8,z+.21,z+.53,oxide)
 }
 for(const z of [-.39,.39])rod([-3.51,1.104,z],[-3.51,1.168,z],.279,ink,9)
 for(let i=0;i<6;i++){
   const x=1.35+.43*i
   rod([x,.91,3.02],[x+r(-.52,.28),r(1.28,2.01),r(2.75,3.19)],.052,oxide)
 }
 // Buckled arch and fallen masonry stay short of the through path.
 if(!fallen){
   rod([4.08,.38,-2.87],[3.76,2.79,-2.57],.116,ink)
   rod([3.76,2.79,-2.57],[2.92,.66,1.88],.118,oxide)
   const bent=(u,y)=>[3.76+.1*y,2.79-.92*u-y,-2.57+1.9*u-.28*y]
   for(let i=0;i<5;i++){
     const u=i*.2,v=u+.2,h=.77+.48*sin(4*i)
     sheet([bent(u,0),bent(v,0),bent(v,h),bent(u,h)],i===2?oxide:c,'shell')
     rod(bent(u,0),bent(u,h),.042,iron)
   }
   for(let j=0;j<4;j++){
     const z=-2.55+j*.65
     rod([3.91,1.93-j*.34,z],[3.85,.48,z-.34],.074,iron)
   }
 }
 for(let i=0;i<44;i++){
   const x=i<28?r(1.72,3.77):r(-3.63,-1.86),z=r(-3.39,3.25),size=r(.06,.32)
   if(x<0&&z> -1.06||fallen&&z>0&&x>0)continue
   rod([x,.154,z],[x+.42*size,.165+r(.32,.97)*size,z-.39*size],size,[stone,cast,c,iron][i%4],5,'wall')
 }
}

// A seized windpump towers over the tank. Half its old enamel vanes
// are still attached and one more lies nose-down in the yard.
function windpump({block,box,rod,wire,sheet,k}){
 const mount=(s,t,u)=>[-.47+s*(1.15-.9*u),1.82+5.76*u,4.6+t*(1-.81*u)]
 for(const s of [-1,1])for(const t of [-1,1]){
   const [x,,z]=mount(s,t,0)
   block(x-.12,x+.12,.28,2,z-.13,z+.13,iron,'iron')
   if(!k)continue
   rod(mount(s,t,0),mount(s,t,1),.12,oxide)
   for(let i=0;i<3;i++){
     rod(mount(s,t,i/3),mount(-s,t,(i+1)/3),.052,iron)
     rod(mount(s,t,i/3),mount(s,-t,(i+1)/3),.051,steel)
   }
 }
 if(!k)return
 box(-1.03,.12,7.34,8.01,3.64,5.7,teal,'wall')
 rod([-.4,7.64,3.99],[-.4,7.64,2.73],.215,oxide,8)
 rod([-.4,7.64,3.08],[-.4,7.64,2.9],.48,red,10)
 const radial=(t,r,d=0)=>[-.4+r*cos(t),7.64+r*sin(t),3.02+.082*r+d]
 for(let j=0;j<16;j++){
   const t=j*PI/8+.17,u=t+PI/8
   rod(radial(t,1.09),radial(u,1.09),.049,iron)
   if(j===2||j===9||j===10||j===14)continue
   rod(radial(t,.32),radial(t,2.58),.061,burnt)
   if(j===3||j===11)continue
   for(const [p,q,c] of [[.98,2.08,cast],[2.08,2.39,red],[2.39,2.67,ivory]]){
     sheet([radial(t,p),radial(t,q),radial(t+.29,q,-.32),radial(t+.29,p,-.32)],c,'wall')
   }
 }
 wire([-.38,7.42,4.55],[-4.06,1.94,-1.55],.81)
 // Weathered feeders still tie the pump to the antenna on each roof.
 const [[l,a],[r,b]]=cottages
 wire([-.32,7.43,4.69],[r+3.72,5.4,b+1.28],2.21,.034)
 wire([-.72,7.48,4.56],[l-4.87,5.6,a+.32],2.74,.034)
 rod([-4.06,1.94,-1.55],[-4.06,-.05,-1.55],.062,iron)
 rod([-4.06,1.94,-1.55],[-4.06,1.74,-1.55],.119,oxide,6)
 rod([-2.98,.03,-1.58],[-1.42,.4,-2.43],.064,oxide)
 sheet([[-2.98,.03,-1.58],[-1.42,.4,-2.43],[-1.63,.31,-3.06],[-3.25,.03,-2.14]],ivory,'wall')
}

// Slice diagonal walls along their footprint so their doorways stay open.
// Walkable roof debris still samples its incline in the old house frame.
function farmCollider(solid){
 return (l,r,b,h,n,s,flags)=>{
   const rim=[[l,n],[r,n],[r,s],[l,s]].map(p=>{
     const [x,z]=farmPoint(...p)
     return [x,h,z]
   })
   const slope=flags?.incline
   if(slope)flags={...flags,incline:(x,z)=>slope(...farmLocal(z-offsetZ,x-offsetX))}
   stripCollider(solid,rim,b,h,.16,flags)
 }
}
export function ruins(world,k){
 k?.group('plainRuin')
 const solid=world&&farmCollider(world)
 for(const [i,[x,z]] of cottages.entries())homestead(site(solid,k,x,plainY,z),i===1)
 const a=site(solid,k,0,plainY,0)
 foregroundProp(()=>windpump(a))
 const {block,rod,box,sheet,wire,bounds}=a
 // Failed cistern and a scrap of the irrigation network. Both footings
 // remain upright, the corroded vessel lies just beyond the supports.
 for(const z of [3.49,5.35])block(-1.58,.66,-.34,1.46,z,z+.43,stone)
 foregroundProp(()=>{
   block(-1.64,-1.39,-.26,3.44,3.58,3.87,iron,'iron')
   block(.34,.62,-.29,2.55,5.48,5.75,iron,'iron')
   solid?.(...bounds(-1.86,1.56,-.04,1.82,.87,2.69))
 })
 for(let i=0;i<2;i++){
   const x=i?7.06:-.67,z=i?-3.51:-6.12
   for(let j=0;j<3;j++){
     const u=x-4.27+j*1.55
     block(u-.09,u+.09,-.27,1.17,z-.078,z+.078,iron,'iron',rail)
     box(u-.115,u+.115,.82,1.02,z-.115,z+.115,red)
     if(j<2)for(const h of [.48,1.079])rod([u,h,z],[u+1.55,h,z],.085,j?teal:oxide)
   }
 }
 if(!k)return
 foregroundProp(()=>{
   for(const [a,b,r,c] of [[-1.85,1.47,.95,cast],[-1.96,-1.8,.86,iron],[1.47,1.6,.86,oxide],
     [-1.51,-1.34,.967,red],[.96,1.14,.967,red],[1.57,1.85,.36,iron]])rod([a,.889,1.78],[b,.889,1.78],r,c,12,'wall')
   for(let j=0;j<3;j++)rod([-1.54,3.24-j*.64,3.72],[.48,2.42-j*.59,5.62],.071,oxide)
   wire([-1.52,3.24,3.73],[-4.06,1.74,-1.55],.81)
   wire([.46,2.32,5.57],[2.54,.84,4.53],.72)
   rod([2.54,1.21,4.53],[2.54,.46,4.53],.117,steel)
   rod([2.54,.51,4.53],[2.51,.84,4.53],.155,oxide)
 })
 // A snapped supply line at the foot of the cistern and a few
 // pieces of the broken housing in the gap between the two homes.
 for(const [x,z] of [[-2.65,1.16],[2.45,1.53]]){
   rod([x,-.12,z],[x,.33,z],.134,teal,7)
   rod([x,.24,z],[x,.33,z],.176,oxide,7)
   rod([x,.31,z],[x,.47,z+.11],.132,teal,7)
   rod([x,.46,z+.09],[x,.46,z+.56],.132,teal,7)
   rod([x,.46,z+.52],[x,.46,z+.6],.15,iron,7)
 }
 for(let i=0;i<28;i++){
   const x=1.48*sin(i*7)-1,z=-.4+1.06*cos(i*5.23),s=.112+.059*sin(i*27)
   rod([x,-.021,z],[x+s*.65,.042+s*.59,z+.07],s,i%3===0?oxide:stone,5,'wall')
 }
 for(let j=0;j<3;j++){
   const z=-2.58+1.16*j
   box(3.37,8.32,.05,.1,z,z+.81,burnt,'wall')
   for(const dz of [0,.81])rod([3.32,.12,z+dz],[8.4,.12,z+dz],.109,stone,4,'wall')
   for(let i=0;i<5;i++){
     const x=3.82+i*.86,b=z+.4,h=.39+.19*sin(19*x+j)
     rod([x,.05,b],[x+.087,h,b],.024,burnt)
     for(let j=0;j<5;j++){
       const t=x+j*2.4,y=.18+.38*(h-.18),l=.17+.119*sin(j+x)
       sheet([[x+.047,y,b],[x+.16*cos(t),y+.142,b+.15*sin(t)],
        [x+.37*cos(t),y+l,b+.32*sin(t)],[x+.19*cos(t+.53),y+.141,b+.16*sin(t+.53)]],j%2?0x938345:0xab8638)
     }
   }
 }
}

// Scavenged perimeter. A continuous cast footing carries staggered
// short lengths of freight siding, armoured shutters and diagonal braces.
function perimeter({k,block,box,rod},axis,d,a,b,sections,seed){
 const r=random(seed),along=axis==='x',out=Math.sign(d)
 const pt=(u,h,t)=>along?[u,h,d+t*out]:[d+t*out,h,u]
 const panel=(build,l,r,y,h,n,s,...style)=>{
   const p=d+out*(out===1?n:s),q=d+out*(out===1?s:n)
   if(along)build(l,r,y,h,p,q,...style)
   else build(p,q,y,h,l,r,...style)
 }
 for(let j=0;j<sections;j++){
   const l=a+(b-a)*j/sections,u=a+(b-a)*(j+1)/sections,h=r(2.83,3.64)
   // Usually the same run of faded freight siding. A few dented
   // sections were replaced with plate cut from the mining sheds.
   const patched=(j*7+seed)%13===2
   const c=patched?0x6d5042:((j+seed)%8<5?0x57575b:0x636366)
   panel(block,l,u,-.66,.89,-.29,.35,stone)
   panel(block,l,u,.89,h,-.15,.15,c,'shell')
   const cap=h+r(.17,.43)
   if(!k)continue
   panel(box,l,u,.55,.76,.352,.386,0x946435)
   panel(box,l,u,h-.14,h+.04,-.22,.216,iron)
   for(let m=0;m<7;m++){
     const x=l+(u-l)*m/7
     panel(box,x,x+.063,.91,h-.14,.15,.22,k.mul(c,.51))
   }
   panel(box,l,l+.18,.36,cap,-.29,.29,ink)
   panel(box,l-.01,l+.19,cap-.23,cap+.018,-.309,.309,burnt)
   rod(pt(l+.11,.13,.78),pt(l+.11,2.51,.22),.162,0x60483c)
   rod(pt(l+.17,h-.25,-.177),pt(u-.08,1,-.176),.113,iron)
   if(patched){
     panel(box,l+.44,u-.26,1.23,2.54,.22,.277,stone,'wall')
     panel(box,l+.48,u-.31,1.65,1.88,.28,.294,oxide)
   }else{
     rod(pt(l+.22,.98,.26),pt(u-.1,h-.23,.26),.09,0x555558)
   }
   if(j%2)for(let i=0;i<3;i++){
     const x=l+.57+i*.48
     rod(pt(x,h,.02),pt(x+.26,h+.57,.21),.074,iron)
   }
 }
}
