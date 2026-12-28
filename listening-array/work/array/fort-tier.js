import {wreckedTank} from './fort-wreck.js'
import {yardCamp} from './fort-yard.js'
import {ground,plains} from './heights.js'
import {guardSolids} from './guard-cut.js'
import {offsetX,offsetZ} from './plains-bend.js'
import {campLane,gateS,terraceY,loading,returnRise} from './wastes-land.js'
import {stripCollider} from './badlands.js'
import {site,railRun} from './badlands-sites.js'
import {perimeterSupplies} from './fort-supplies.js'
import {ladder} from './underpass.js'
import {incline,handrail} from './incline.js'

const {sin,cos,PI,min,max,hypot}=Math
const ink=0x1c2729,iron=0x364044,steel=0x7e8a86,stone=0x897968,cast=0xb3a287,
 rust=0x975333,red=0xb83c27,amber=0xe2a23e,teal=0x366961,ivory=0xe4d1a7,lamp=0xffcd71
const rail={cameraPass:true}
const outboard=7

// One surviving guide on the outside of the second hairpin.
function bendLight(solid,k){
 const s=1522,x=offsetX+campLane(s)+4.18,z=offsetZ+s
 const {block,box}=site(solid,k,x,ground(x,z),z)
 block(-.19,.19,-.69,1.39,-.19,.19,iron,'iron',rail)
 box(-.21,.21,1.03,1.24,-.21,.21,red)
 box(-.18,.18,1.39,1.53,-.18,.18,lamp,'lamp')
}

// Follow the grey shoulder round the last bend. The middle pair of
// rails tore off the post and folded back onto the rock above the track.
function approachGuard(solid,k){
 const {box,rod,bounds}=site(solid,k,offsetX,0,offsetZ)
 const level=(s,t)=>ground(offsetX+t,offsetZ+s)
 function beam(a,b,r,c){
   rod(a,b,r,c)
   if(!solid)return
   // Thin slices leave the openings under the rails and between
   // the snapped ends clear. Keep the camera free over low hardware.
   const [x,y,z]=a,[X,Y,Z]=b
   const n=Math.ceil(hypot(X-x,Z-z)/.26)
   const u=(X-x)/n,v=(Y-y)/n,w=(Z-z)/n
   for(let j=0;j<n;j++){
     const l=x+j*u,h=y+j*v,d=z+j*w
     solid(...bounds(min(l,l+u)-r,max(l,l+u)+r,min(h,h+v)-r,max(h,h+v)+r,
       min(d,d+w)-r,max(d,d+w)+r),rail)
   }
 }
 const posts=[[1538.5,-29.82,.41],[1540.7,-29.13,1],[1542.51,-27.81,1],
   [1544.14,-26.15,.83],[1545.55,-24.36,.19],[1546.91,-22.53,.33],
   [1548.16,-20.65,1],[1549.38,-18.78,1],[1550.64,-16.91,.74],
   [1552.14,-15.11,.13],[1554.05,-13.89,.67],[1556.02,-13.33,1]]
 let last
 for(const [i,[s,t,lift]] of posts.entries()){
   const y=level(s,t),lean=lift<.4?.05:(1-lift)*1.24
   const at=h=>[t-.52*lean*h,y+.1+lift*h,s+.82*lean*h]
   const foot=at(0),low=at(.47),top=at(1)
   solid?.(...bounds(t-.15,t+.15,y-.31,y+.13,s-.15,s+.15),rail)
   box(t-.15,t+.15,y-.31,y+.13,s-.15,s+.15,iron)
   box(t-.16,t+.16,y+.07,y+.11,s-.16,s+.16,i%3?rust:amber)
   rod(foot,top,.091,iron)
   solid?.(...bounds(top[0]-.07,t+.07,y+.1,top[1]+.06,s-.07,top[2]+.07),rail)
   if(i===4){
     const kink=[t-.71,y+.77,s+.21]
     beam(last.top,kink,.077,rust)
     beam(kink,[t+.38,level(s+.59,t+.38)+.055,s+.59],.077,rust)
     beam(last.low,low,.058,iron)
   }else if(i===6){
     beam([t-1.05,y+.72,s-.57],top,.077,rust)
   }else if(i===9){
     beam(last.top,[t-.87,y+.46,s-.39],.077,rust)
   }else if(i&&i!==5&&i!==10){
     beam(last.top,top,.077,rust)
     beam(last.low,low,.058,iron)
   }
   last={top,low}
 }
}

// The haul stair doubles back behind the bunkhouse. Each tread uses
// the same continuous incline as the rock beneath the two hover fans.
function stair(a){
 const {block,box,rod,solid,point,X,Y,Z}=a
 const {s,head,foot,rise,turn,lane}=loading
 const z=s-1600,end=turn-1600,high=returnRise(s)
 function run(axis,mid,half,l,r,top,base,count){
   const across=axis==='x',origin=across?X:Z
   const slope=incline(axis,origin+l,origin+r,Y+top,Y+base)
   const at=(x,h,v)=>across?[x,h,v]:[v,h,x]
   const span=(put,u,w,y,h,b,c,m,...args)=>across?
     put(u,w,y,h,b,c,m,...args):put(b,c,y,h,u,w,m,...args)
   for(let i=0;i<count;i++){
     const u=l+(r-l)*i/count,w=l+(r-l)*(i+1)/count,h=top+(base-top)*i/count+.017
     span(block,u,w,h-.33,h,mid-half,mid+half,i%6?stone:cast,'floor',slope)
     span(box,w-.014,w+.018,h-.107,h-.021,mid-half+.09,mid+half-.09,i%6?iron:amber)
   }
   for(const v of [mid-half+.12,mid+half-.12]){
     handrail(solid,point(at(l,top+1.08,v)),point(at(r,base+1.08,v)),.068,1.08)
     for(const h of [.13,.57,1.08])rod(at(l,top+h,v),at(r,base+h,v),h<.2?.14:.063,h>1?amber:iron)
     for(let i=0;i<=count;i+=4){
       const x=l+(r-l)*i/count,y=top+(base-top)*i/count
       rod(at(x,y,v),at(x,y+1.09,v),.076,iron)
     }
   }
 }
 for(const b of [end,end-24])run('z',lane,2.5,b-20,b,returnRise(1600+b-20),returnRise(b+1600),40)
 run('x',z,2.87,head,foot,rise,high,32)
 for(const v of [z-2.78,z+2.78]){
   block(head-.7,head-.2,rise-.1,rise+1.35,v-.27,v+.27,iron,'iron',rail)
   box(head-.73,head-.17,rise+.94,rise+1.14,v-.29,v+.29,amber)
   box(head-.65,head-.25,rise+1.35,rise+1.46,v-.17,v+.17,lamp,'lamp')
 }
 // The landing opens onto the old watch bay beyond the outer rail.
 railRun(a,foot,-18.42,high,z-2.78)
 watchBay(site(solid,a.k,X-15.24,Y+high+.045,Z+z-2.78))
 for(const [l,r,h] of [[z-2.78,end-44,high],[end-24,end-20,high/2]]){
   block(-12.18,-11.96,h,h+1.08,l,r,iron,'iron',rail)
   box(-12.22,-11.91,h+.97,h+1.13,l,r,amber)
 }
 // Seat the post in the tapered nose between the stair and the bunkhouse.
 // Leave the approach paint on the stair, and keep the light facing the yard.
 const post=site(solid,a.k,X-9.3,Y,Z+end-.57)
 post.block(-.63,.63,-.42,6.77,-1.34,0,stone)
 post.box(-.69,.68,2.33,2.78,-1.38,.06,red,'wall')
 post.box(-.74,.74,6.71,6.92,-1.43,.1,iron)
 post.box(-.39,.39,3.39,3.78,-.11,.3,iron)
 post.box(-.29,.29,3.5,3.66,.26,.33,lamp,'lamp')
 for(const i of [0,1,2,3,4,5]){
   const u=-16.94+.82*i
   box(u,u+.56,.016,.038,end+.16,end+.34,amber)
 }
}

// The last two metres hang out over the lower gate. The guard lamp
// has pitched forward on its mount and the canopy has sheared away.
function watchBay(a){
 const {block,box,rod,profile,wire,solid,bounds}=a
 const nose=-5.56
 block(-3.18,3.18,-.39,0,nose,.08,cast,'floor',{step:true})
 box(-3.21,3.21,-.47,-.29,nose-.04,nose+.14,iron)
 for(const sign of [-1,1]){
   const x=sign*2.17
   box(x-.15,x+.15,-.69,-.38,nose+.14,-.48,iron)
   rod([x,-.59,nose+.53],[x,-3.27,-2.01],.169,rust)
   rod([x,-.59,nose+1.98],[x,-2.64,-2.74],.105,iron)
   box(x-.38,x+.38,-.77,-.46,nose+.31,nose+.76,rust)
 }
 // Chipped waist wall with a clear sightline down the switchback.
 block(-3.18,3.18,0,.72,nose,nose+.42,cast,'wall',rail)
 box(-3.2,3.2,.29,.49,nose-.018,nose+.438,red,'wall')
 box(-2.81,2.72,.72,.79,nose-.03,nose+.45,iron)
 block(2.76,3.18,0,.73,nose+.42,-3.54,cast,'wall',rail)
 box(2.734,3.205,.29,.49,nose+.42,-3.52,red,'wall')
 block(-3.18,-2.76,0,1.07,nose+.42,-2.65,stone,'wall',rail)
 box(-3.21,-2.74,.29,.49,nose+.42,-2.63,red,'wall')
 // Tie the broken posts back into the two different landing rails.
 for(const [x,z,h] of [[-2.95,-5.29,2.12],[-2.95,-2.72,1.28],[2.95,-5.29,1.01],[2.95,-3.6,.76]]){
   const l=x-.29,r=x+.29
   solid?.(...bounds(l,r,0,h,z-.29,z+.29),rail)
   profile([[l,0],[r,0],[r,h-.18],[x+.08,h+.06],[x-.1,h-.17],[l,h]],z-.29,z+.29,cast,'wall')
   box(l-.022,r+.022,.28,.5,z-.313,z+.313,red,'wall')
   for(const d of [-1,1])rod([x+d*.12,h-.24,z],[x+d*.24,h+.24+d*.14,z+d*.13],.037,rust)
   if(z<-5)continue
   const edge=x<0?-3.13:3.12
   solid?.(...bounds(edge-.09,edge+.09,0,1.07,z+.25,0),rail)
   rod([edge,0,z*.49],[edge,1.09,z*.49],.07,iron)
   for(const y of [.47,1.07]){
     const c=y<1?iron:rust
     rod([edge,y,0],[edge,y,z*.49],.067,c)
     rod([edge,y,z*.49],[x,y-(x>0?.41:.055),z+.18],.067,c)
   }
 }
 // A split length of the old roof frame still hangs from the socket.
 box(-3.29,-2.61,1.61,1.82,-5.63,-4.95,iron)
 rod([-2.95,1.73,-5.2],[-2.95,1.1,-3.07],.137,rust)
 wire([-2.82,1.64,-5.04],[-2.81,1.14,-2.76],.61,.037)
 // Short, wide yoke with a dark lens, rusty hood and snapped cable.
 a.foreground(({solid,bounds,rod,wire})=>{
   const x=1.84,z=-4.68
   solid?.(...bounds(x-.52,x+.52,0,1.91,z-.71,z+.46))
   rod([x,0,z],[x,.22,z],.5,iron,8)
   rod([x,.21,z],[x,.94,z],.229,rust,8)
   for(const d of [-1,1]){
     rod([x,.8,z],[x+.48*d,.92,z],.112,iron)
     rod([x+.48*d,.92,z],[x+.48*d,1.43,z],.11,iron)
   }
   rod([x-.61,1.43,z],[x+.61,1.43,z],.145,rust,8)
   const axis=t=>[x,1.43-.44*t,z-.90*t]
   rod(axis(-.46),axis(.38),.426,iron,10)
   rod(axis(-.51),axis(-.34),.33,ink,10)
   rod(axis(.24),axis(.47),.471,rust,10)
   rod(axis(.46),axis(.5),.386,ink,10)
   rod(axis(.49),axis(.524),.309,0x536260,10)
   wire(axis(-.49),[x-.41,.024,z+.58],.31,.03)
   rod([x-.41,.024,z+.58],[x-.7,.023,z+.79],.033,ink,5)
 })
 for(let i=0;i<13;i++){
   const u=-2.51+.53*(1+sin(i*2.2)),v=-3.62+1.08*cos(i*3.71)
   rod([u,-.09,v],[u+.04,.07+.05*cos(i),v+.05],.071+.061*(1+sin(i)),i%4?stone:rust,5,'wall')
 }
}

// The two missing low panels landed face up either side of the runout.
// Tilt each fractured slab with the wash and let its lower edge bury.
function fallenPanel(solid,k,[x,,z],angle,w,tilt){
 const u=cos(angle),v=sin(angle),y=ground(x,z)+.44
 const slope=(ground(x+u,z+v)-ground(x-u,z-v))*.5
 const surface=(X,Z)=>y+slope*((X-x)*u+(Z-z)*v)+tilt*((X-x)*v-(Z-z)*u)
 const at=(s,d,h=0)=>[x+s*u+d*v,y+s*slope+d*tilt+h,z+s*v-d*u]
 const rim=[at(-w,-.21),at(-w+.32,-.53),at(w-.16,-.53),at(w,.11),
   at(w-.28,.49),at(-w+.47,.49),at(-w+.12,.28)]
 if(solid)stripCollider(solid,rim,y-1,max(...rim.map(p=>p[1])),.16,{...rail,step:true,incline:surface})
 if(!k)return
 const base=rim.map(([X,Y,Z])=>[X,Y-.81,Z])
 k.face(rim,stone,'wall')
 for(let i=0;i<rim.length;i++){
   const j=(i+1)%rim.length
   k.face([base[i],base[j],rim[j],rim[i]],i===1||i===4?stone:cast,'wall')
 }
 // Keep the red facing strip, with a buckled end and torn reinforcing bars.
 k.beam(at(-w+.16,0,.015),at(w-.19,0,.015),.104,red,'iron',4,true)
 k.beam(at(w-.19,0,.015),at(w+.21,-.13,tilt>0?.16:-.23),.097,rust,'iron',4,true)
 k.beam(at(-w+.26,.19,-.16),at(-w-.23,.25,-.29),.043,rust,'iron',5,true)
 k.beam(at(-w+.1,-.17,-.27),at(-w-.31,-.32,-.2),.036,iron,'iron',5,true)
 // Splinters of the cast ends, embedded at the local sand height.
 for(let i=0;i<12;i++){
   const a=3.7*i+angle,r=.05+.15*cos(a*3)**4
   const [X,,Z]=at((i%3?1:-1)*(w+.24+.46*cos(a)),.86*sin(a))
   const h=ground(X,Z)
   k.beam([X,h-r,Z],[X+r*.48,h+r*.61,Z-r*.39],r,i%3?stone:cast,'wall',5,true)
 }
}

// Cast retaining piers follow the scarp. Some have only the bottom
// course left, with scraps of siding hanging on the exposed bars.
function curtain({k,rod,sheet,solid,bounds,point}){
 const edge=[[-4,gateS-1600],[-1.84,-38.4],[6.18+outboard,-.8],[6.18+outboard,16],
   [5.43+outboard,38],[-6.7,57.1],[-31.4,57.1],[-31.4,38.5]]
 let bay=0
 for(let j=1;j<edge.length;j++){
   const [x,z]=edge[j-1],[X,Z]=edge[j],w=hypot(X-x,Z-z)
   const u=(X-x)/w,v=(Z-z)/w,n=Math.ceil(w/3.45)
   const p=(s,h,d=0)=>[x+u*s+v*d,h,z+v*s-u*d]
   // Two whole bays fell away on the diagonal above the last gate.
   // Terminate both the camera sweep and collision at the broken ends.
   const breach=j===5
   const left=3*w/n,right=5*w/n
   if(breach){
     fallenPanel(solid,k,point(p(left+.22,0,4.41)),2.7,1.46,-.18)
     fallenPanel(solid,k,point(p(right+.48,0,5.24)),1.16,1.27,.19)
   }
   // Keep the boom on one side of the run across missing panels. Clip
   // in wall coordinates so grazing rays cannot catch the corners of
   // the individual boxes used for footsteps and shots on a diagonal.
   const [ox,oy,oz]=point([x,0,z])
   const range=(lo,hi)=>(origin,dir,len,pad)=>{
     // Shots and an eye already in a breach use the real panel boxes.
     if(!pad)return null
     let near=0,far=len
     function slab(at,rate,lo,hi){
       if(!rate)return at>=lo&&at<=hi
       const a=(lo-at)/rate,b=(hi-at)/rate
       near=max(near,min(a,b));far=min(far,max(a,b))
       return near<=far
     }
     const dx=origin.x-ox,dz=origin.z-oz
     if(!slab(dx*v-dz*u,dir.x*v-dir.z*u,-.31-pad,.31+pad)||
        !slab(dx*u+dz*v,dir.x*u+dir.z*v,lo-pad,hi+pad)||
        !slab(origin.y-oy,dir.y,-4.2-pad,2.74+pad))return len
     return near||null
   }
   const before=range(0,breach?left:w),after=breach?range(right,w):before
   for(let i=0;i<n;i++,bay++){
     if(breach&&(i===3||i===4)){
       const end=i===3?left:right,sign=i===3?1:-1
       if(k){
         const from=p(end,.86,-.3),to=p(end,.84,.3)
         sheet([from,p(end+.28*sign,.43,-.26),p(end+.66*sign,.02,-.28),p(end,.01,-.3)],stone,'wall')
         sheet([from,to,p(end+.2*sign,.33,.27),p(end+.28*sign,.43,-.26)],cast,'wall')
         for(let j=0;j<7;j++){
           const offset=.42+.53*(1+sin(j*2.41+i)),d=.9*cos(j*7.41+i)-.46,r=.06+.025*(j%4)
           const [x,,z]=point(p(end+sign*offset,0,d)),h=ground(x,z)-terraceY
           rod(p(end+sign*offset,h-.05,d),p(end+sign*(offset+.044),h+r*.79,d+.024),r,j%3?stone:rust,5,'wall')
         }
         rod(p(end,.69),p(end+.38*sign,.58,.26),.065,rust)
         rod(p(end,.24,.18),p(end+.69*sign,.08,.29),.05,iron)
         rod(p(end,.37,-.18),p(end+.21*sign,.18,-.22),.049,iron)
       }
       continue
     }
     const rayRange=i<3?before:after
     const l=w*i/n,r=w*(i+1)/n,m=(l+r)/2
     const broken=[1,5,6,17,18,24,35].includes(bay)
     const high=broken?.87:2.12+.45*sin(2.4*bay)
     const foot=bay%4===0?-4.2:-2.04
     if(solid){
       const count=u*v===0?1:Math.ceil((r-l)/.64)
       for(let b=0;b<count;b++){
         const [a,,c]=p(l+(r-l)*b/count,0),[A,,C]=p(l+(r-l)*(b+1)/count,0)
         solid(...bounds(min(a,A)-.31,max(a,A)+.31,foot,high,min(c,C)-.31,max(c,C)+.31),{rayRange})
       }
     }
     if(!k)continue
     function panel(y,h,d,c,m){
       for(const t of [-d,d])sheet([p(l,y,t),p(l,h,t),p(r,h,t),p(r,y,t)],c,m)
       sheet([p(l,h,-d),p(l,h,d),p(r,h,d),p(r,h,-d)],c,m)
       for(const s of [l,r])sheet([p(s,y,-d),p(s,h,-d),p(s,h,d),p(s,y,d)],c,m)
     }
     panel(foot,.87,.33,bay%3?stone:cast,'wall')
     rod(p(l,foot-.8,.44),p(l,.94,.34),.31,stone,4,'wall')
     rod(p(l,.44,.34),p(r,.44,.34),.104,bay%5?red:rust)
     if(broken){
       rod(p(l,.72),p(l,1.47,.18),.08,iron)
       rod(p(r-.31,.69),p(r-.64,1.23,-.22),.054,rust)
       sheet([p(l,.88,.25),p(m,.66,.55),p(m,-.67,.98),p(l+.24,-.35,.75)],rust,'shell')
       continue
     }
     panel(.87,high,.104,bay%4?0x55575a:0x785448,'shell')
     rod(p(l,.38),p(l,high+.17),.19,ink)
     rod(p(l,high),p(r,high),.146,iron)
     rod(p(l,high,-.16),p(r,.92,-.16),.079,rust)
     for(let b=1;b<6;b++){
       const s=l+(r-l)*b/6
       rod(p(s,.88,.108),p(s,high,.108),.047,iron)
     }
   }
 }
}

// One jamb ties into the yard wall, the other keys into bedrock.
function postern({block,box,rod,wire,profile}){
 const z=gateS-1600
 for(const x of [-12,-4]){
   block(x-.86,x+.86,-2,5.18,z-.96,z+.96,cast)
   box(x-.92,x+.92,2.89,3.39,z-1,z+1,red,'wall')
   block(x-.97,x+.97,5.18,5.54,z-1.09,z+1.09,iron,'iron')
   rod([x,5.51,z],[x,6.28,z],.119,iron)
   rod([x,6.26,z],[x,6.62,z],.166,amber,6,'lamp')
   for(const v of [-.56,.56])box(x+v-.084,x+v+.084,.16,2.85,z-1.04,z-.95,iron)
 }
 block(-11.14,-4.86,4.14,5.18,z-.66,z+.66,iron,'iron')
 for(let i=0;i<11;i++){
   const x=-11.11+i*.554
   profile([[x,4.26],[x+.33,4.26],[x+.65,4.81],[x+.32,4.81]],z-.71,z-.65,i%2?amber:rust)
 }
 box(-9.26,-6.74,4.06,4.14,z-.24,z+.12,lamp,'lamp')
 wire([-4,6.24,z],[.17+outboard,8.87,-9.25],1.26,.063)
 // A battered guard at the exposed corner keeps traffic inside the
 // jamb. Its footing descends into the rock beyond the roadbed.
 block(-3.14,-1.69,-7,3.17,z-.72,z+.68,stone)
 box(-3.15,-1.65,2.16,2.59,z-.75,z+.72,red,'wall')
 box(-3.15,-1.6,3.17,3.33,z-.82,z+.78,iron)
 for(const v of [z-.74,z+.68])rod([-1.89,-6,v],[-1.89,3.21,v],.157,iron)
}

// The outside guard folded toward the pipe. The two broken lengths
// rest on the actual slope, leaving a clear way over the battered feet.
function gateApron(a){
 const {block,box,rod,X,Y,Z}=a
 const h=loading.rise
 const end=-45.53
 railRun(a,end,-33.51,h,-37.8)
 block(end,-33.51,h-.54,h+.17,-37.99,-37.61,iron,'iron',{step:true})
 for(let i=0;i<7;i++)box(-44.72+i*1.6,-43.9+i*1.6,h+.025,h+.137,-37.62,-37.59,i===5?rust:amber)
 if(a.k){
   const at=(x,z,d)=>[x,ground(X+x,Z+z)-Y+d,z]
   const posts=[[-45.53,-37.8,.99,.19],[-46.61,-37.97,.48,.13],
     [-47.58,-37.62,.14,.04],[-47.72,-35.72,.05,.19],
     [-47.61,-33.91,.13,.29],[-47.69,-33.41,.21,-.32],
     [-47.71,-31.63,.08,-.09],[-47.62,-29.64,.34,-.23]]
   let last
   for(const [i,[x,z,lift,lean]] of posts.entries()){
     const reach=Math.sqrt(1.08**2-lift**2-lean**2)
     const tip=t=>at(x-reach*t,z+lean*t,.09+lift*t)
     const pins=[tip(0),tip(.45),tip(1)]
     if(i>0){
       const y=pins[0][1]
       box(x-.126,x+.126,y-.17,y+.03,z-.135,z+.135,iron)
       box(x-.1,x+.1,y+.026,y+.058,z-.078,z+.078,i%2?rust:amber)
     }
     rod(pins[0],pins[2],.069,iron)
     if(last&&i!==5){
       for(const j of [1,2])rod(last[j],pins[j],j===1?.054:.074,j===1?iron:rust)
     }
     if(i===4||i===5){
       const sign=i===4?1:-1
       rod(pins[2],at(pins[2][0]-.18*sign,pins[2][2]+.21*sign,lift+.16),.072,rust)
     }
     last=pins
   }
 }

 // Bring the other gate pier up to the inside rail. Its footing
 // steps down into the rock beside the last few treads.
 block(-31.82,-30.32,h-3,h+3.39,-31.42,-29,cast)
 box(-31.87,-30.27,h+2.16,h+2.58,-31.47,-29.02,red,'wall')
 box(-31.93,-30.21,h+3.39,h+3.56,-31.53,-29,iron)
}

// Leave the yard clear up to the searchlight deck. Its ladder hooks
// over the edge in the gap between the two guard rails.
const ladderX=1.15
export const lookoutLadder={
 x:offsetX+outboard+ladderX,z:offsetZ+1599.19,nx:0,nz:1,base:terraceY,top:terraceY+5.25
}
function lookout(a){
 const {block,box,rod,sheet,drum,trunk,wire}=a
 ladder(a.solid,a.k,lookoutLadder)
 block(-1.87,5.77,4.88,5.25,-10.39,-1,cast,'floor')
 railRun(a,-1.78,5.66,5.25,-10.29)
 railRun(a,ladderX+.52,5.66,5.25,-1.11)
 railRun(a,-1.78,ladderX-.52,5.25,-1.11)
 for(const x of [-1.76,5.66]){
   a.solid?.(...a.bounds(x-.058,x+.058,5.25,6.34,-10.31,-1.1),rail)
   for(let i=0;i<=5;i++){
     const z=-10.3+1.84*i
     rod([x,5.25,z],[x,6.34,z],.069,iron)
   }
   for(const y of [5.78,6.34])rod([x,y,-10.32],[x,y,-1.1],.068,y>6?amber:steel)
 }
 a.k?.group('plainFortPosts')
 for(const z of [-9.36,-2.2]){
   for(const x of [-1.17,2.58]){
     block(x-.24,x+.24,-.58,4.91,z-.24,z+.24,iron,'iron',rail)
     box(x-.31,x+.31,.24,.65,z-.3,z+.3,rust)
   }
   rod([2.58,1.45,z],[5.65,4.92,z],.216,rust)
   rod([-1.17,.45,z],[2.58,4.91,z],.116,steel)
   rod([-1.72,4.81,z],[5.74,4.81,z],.15,iron)
 }
 a.k?.group('plainFort')
 block(-1.3,2.57,-.5,3.91,-8.36,-5.18,cast)
 box(-1.36,2.61,2.81,3.24,-8.39,-5.15,red,'wall')
 box(-1.41,-1.32,.27,2.67,-8.09,-5.56,ink)
 for(let i=0;i<11;i++)box(-1.445,-1.38,.4+i*.2,.497+i*.2,-7.97,-5.71,steel)
 trunk(-.7,0,-4.32,1.31,rust)
 drum(.68,0,-4.3,teal)
 // A sheared-off corner of the lookout roof. Three posts survive.
 a.k?.group('plainFortPosts')
 for(const [x,z] of [[.17,-9.25],[-1.47,-5.37],[4.92,-9.25]]){
   block(x-.121,x+.121,5.25,8.78,z-.121,z+.121,iron,'iron',rail)
   rod([x,7.36,z],[x+.75,8.68,z],.104,rust)
 }
 a.k?.group('plainFort')
 block(-2.08,5.56,8.65,8.95,-10.58,-7.21,cast,'floor')
 block(-2.08,2.21,8.65,8.95,-7.21,-4.72,cast,'floor')
 box(-2.13,5.61,8.68,8.85,-10.62,-10.5,red)
 box(5.52,5.61,8.68,8.85,-10.58,-7.2,red)
 for(let i=0;i<6;i++)rod([2.72+.47*i,8.77,-7.28],[2.48+.51*i,8.34+.42*sin(i*1.7),-5.78+.87*cos(i)],.047,rust)
 rod([.17,8.86,-9.25],[.17,12.27,-9.25],.107,iron)
 rod([.17,12.27,-9.25],[.17,12.55,-9.25],.156,red,7,'lit')
 for(const h of [10.76,11.37])rod([-.93,h,-9.25],[1.27,h,-9.25],.064,amber)
 wire([.17,11.97,-9.25],[4.91,8.94,-9.25],.42,.034)
 // Gimbal, fluted lamp case and a chipped steel visor.
 a.foreground(({solid,bounds,rod,sheet})=>{
   solid?.(...bounds(3.49,5.27,5.25,7.77,-5.42,-3.69))
   rod([4.32,5.26,-4.53],[4.32,5.56,-4.53],.77,iron,10)
   rod([4.32,5.56,-4.53],[4.32,6.44,-4.53],.36,rust,8)
   for(const z of [-5.28,-3.79])rod([4.31,6.15,-4.53],[4.31,6.94,z],.125,steel)
   rod([4.31,6.94,-5.41],[4.31,6.94,-3.66],.192,iron,7)
   function ring(x,X,r,c,m){rod([x,7-.11*(x-4.3),-4.53],[X,7-.11*(X-4.3),-4.53],r,c,12,m)}
   ring(3.41,4.89,.69,teal)
   for(let i=0;i<4;i++)ring(3.53+i*.17,3.59+i*.17,.736,iron)
   ring(4.79,4.98,.78,iron)
   ring(4.98,5.01,.627,lamp,'lamp')
   sheet([[4.72,7.58,-5.04],[4.72,7.58,-4.01],[5.57,7.46,-4.04],[5.57,7.46,-4.98]],rust)
 })
 trunk(-.84,5.25,-8.46,1.25,teal)
}

// The short barrier turns 45 degrees into the mouth of the cave.
// Slice the actual footprint to keep both ends clear for walking.
function guardBarrier({k,solid,point,Y,rod}){
 const at=(u,y,v)=>[(u-v)*Math.SQRT1_2,y,(u+v)*Math.SQRT1_2]
 function slab(l,r,lo,hi,d,color,material,collides=false){
   const ring=y=>[[l,-d],[r,-d],[r,d],[l,d]].map(([u,v])=>point(at(u,y,v)))
   const base=ring(lo)
   if(solid&&collides)stripCollider(solid,base,Y+lo,Y+hi,.12)
   if(!k)return
   const top=ring(hi)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     k.face([base[i],top[i],top[j],base[j]],color,material)
   }
   k.face(top.reverse(),color,material)
 }
 slab(-1.205,1.205,-.08,.94,.215,cast,'wall',true)
 slab(-1.235,1.235,.57,.77,.235,red,'wall')
 slab(-1.255,1.255,.935,1.015,.255,iron,'iron')
 for(const x of [-1,1]){
   slab(x-.16,x+.16,-.04,.29,.49,stone,'wall',true)
   rod(at(x,.26,.44),at(x,.91,.165),.084,rust)
 }
}

// The stool faces the lower gate (-Z). Keep the radio on the
// outer end of the desk so the guard can see past it to the road.
function guardDesk({block,box,rod,wire,solid,bounds}){
 block(-1.475,1.475,.82,.94,-.375,.375,cast,'floor')
 for(const x of [-1.27,1.27]){
   block(x-.077,x+.077,-.04,.82,-.305,.315,iron,'iron')
   box(x-.13,x+.13,-.03,.1,-.335,.345,rust)
 }
 box(-1.335,1.345,.64,.82,-.275,-.135,iron)
 solid?.(...bounds(-.72,-.18,0,.56,.5,1.04),rail)
 for(const [lo,hi,r,c] of [[0,.08,.26,iron],[.08,.45,.078,steel],[.45,.5,.27,iron],[.5,.56,.252,red]])
   rod([-.45,lo,.77],[-.45,hi,.77],r,c,10)
 // Field set with two tuning knobs, a speaker grille and a whip aerial.
 block(.235,1.295,.94,1.57,-.285,.235,amber,'iron')
 box(.285,1.245,.98,1.53,.215,.269,ink)
 for(let i=0;i<5;i++)box(.905,1.185,1.05+i*.092,1.09+i*.092,.265,.285,steel)
 box(.355,.815,1.32,1.435,.265,.288,lamp,'lit')
 for(const x of [.705,.456])rod([x,1.158,.265],[x,1.158,.355],.084,steel,8)
 rod([1.175,1.57,-.135],[1.175,1.71,-.135],.065,iron,6)
 rod([1.175,1.7,-.135],[1.365,2.57,-.135],.023,steel,6)
 const jack=[1.365,1.22,.495]
 rod([1.255,1.28,.165],jack,.032,ink)
 wire(jack,[1.435,.72,.305],.64)
 // The short lamp arm reaches across the writing surface.
 const arm=[-1.165,1.94,-.215],head=[-.585,1.81,.075]
 solid?.(...bounds(-1.235,-1.095,.94,1.94,-.285,-.145),rail)
 rod([-1.165,.94,-.215],arm,.054,iron)
 rod(arm,head,.055,amber)
 rod([-.585,1.72,.075],head,.176,iron,8)
 rod([-.585,1.665,.075],[-.585,1.72,.075],.137,lamp,8,'lamp')
 box(-.725,-.255,.94,.957,-.085,.285,ivory)
}

// A torn awning and a kitchen in the lee of the rock.
function kitchen(a){
 const {block,box,rod,sheet,drum,trunk,wire}=a
 a.k?.group('plainFortPosts')
 for(const z of [-19.8,-7.4]){
   block(-7.84,-7.62,-.21,3.52,z-.118,z+.118,iron,'iron',rail)
   rod([-15.63,5.04,z],[-7.72,3.21,z],.104,rust)
 }
 a.k?.group('plainFort')
 rod([-13,4.42,-19.83],[-13,4.42,-7.36],.083,iron)
 const canvas=(u,v)=>[-13+u*5.28,4.45-1.2*u-1.77*u*(1-u)-1.16*v*(1-v)+.058*sin(v*38),-19.8+12.4*v]
 // One bay is cut out over the stove. The flashing follows the four
 // sagging seams at its edge and rises to a round, level flue collar.
 const seams=[0,1/6,.24,.41,4/6,5/6,1]
 const [flue,,vent]=canvas((seams[2]+seams[3])*.5,8.5/14)
 for(let j=0;j<14;j++){
   const v=j/14,V=v+1/14,c=j%7===0?red:j%3?0xb17749:0x884837
   for(let i=0;i<6;i++){
     if((j===11&&i>3)||(j===1&&i===0))continue
     const u=seams[i],U=seams[i+1]
     const panel=[canvas(u,v),canvas(u,V),canvas(U,V),canvas(U,v)]
     const collar=j===8&&i===2
     a.awning(panel,collar?undefined:c)
     if(!collar)continue
     const lip=t=>[flue-.267*cos(t),3.61,vent+.267*sin(t)]
     for(let n=0;n<4;n++){
       const p=panel[n],q=panel[(n+1)%4],m=p.map((v,k)=>(v+q[k])/2),t=n*PI/2
       sheet([p,m,lip(t),lip(t-PI/4)],steel)
       sheet([m,q,lip(t+PI/4),lip(t)],steel)
       rod(p,q,.037,iron)
     }
   }
   if(j!==11){
     const [x,y,z]=canvas(1,v),[X,Y,Z]=canvas(1,V)
     sheet([[x,y,z],[X,Y,Z],[X+.06,Y-.36,Z],[x+.08,y-.32+.12*sin(j),z]],c,'wall')
   }
 }
 wire([-7.72,3.37,-19.8],[-7.72,3.39,-7.4],.43)
 for(const z of [-18.45,-17.52,-16.64])drum(-10.87,0,z,z>-18?teal:rust)
 trunk(-9.27,0,-18.45,1.72)
 trunk(-9.12,1.067,-18.39,1.18,rust)
 block(-11.53,-9.78,-.12,.96,-15.14,-11.84,stone)
 box(-11.6,-9.71,.96,1.064,-15.22,-11.76,iron)
 box(-9.81,-9.74,.13,.74,-14.73,-12.22,ink)
 for(let i=0;i<8;i++)box(-9.75,-9.72,.28,.57,-14.61+i*.29,-14.54+i*.29,rust)
 for(const z of [-14.28,-13.26]){
   rod([-10.57,1.054,z],[-10.57,1.46,z],.426,iron,10)
   rod([-10.57,1.45,z],[-10.57,1.51,z],.464,steel,10)
   rod([-10.57,1.5,z],[-10.57,1.56,z],.094,ink,6)
 }
 a.solid?.(...a.bounds(flue-.2,flue+.2,1.06,5.72,vent-.2,vent+.2))
 const stack=(l,h,r,c)=>rod([flue,l,vent],[flue,h,vent],r,c,10)
 stack(1.06,5.44,.198,rust)
 stack(1.062,1.19,.278,iron)
 stack(3.49,3.72,.298,iron)
 stack(3.68,3.76,.247,steel)
 stack(5.37,5.61,.216,ink)
 stack(5.6,5.72,.338,iron)
 block(-11.6,-8.25,.76,.9,-9.86,-8.64,cast,'floor')
 for(const x of [-11.28,-8.53]){
   block(x-.11,x+.11,0,.76,-9.76,-8.74,iron,'iron')
   rod([x,.9,-9.19],[x,1.16,-9.19],.113,ivory,7)
   rod([x,1.16,-9.19],[x,1.168,-9.19],.085,ink,7)
 }
 for(const x of [-10.56,-9.52]){
   rod([x,.9,-9.22],[x,.959,-9.22],.315,ivory,9)
   rod([x,.959,-9.22],[x,.98,-9.22],.236,rust,9)
   drum(x,0,-10.75,rust,.318,.52)
 }
}

// A shallow impact under the bent window bar. The exposed aggregate is
// recessed into the facing. Both edges of the stripe end at the fracture.
function chippedSill(a,l,r){
 const {k,face,box}=a
 a.solid?.(...a.bounds(-6.98,-6.78,.12,1.02,l,r))
 if(!k)return
 box(-6.98,-6.865,.12,1.02,l,r,cast,'wall')
 // Height, near and far rim. Keep the chip within one cast panel.
 const rows=[
   [.12,3.51,3.51],[.405,3.51,3.51],[.47,3.43,3.66],[.55,3.46,3.75],
   [.59,3.36,3.73],[.675,3.25,3.84],[.737,3.3,3.78],[.8,3.27,3.7],
   [.83,3.37,3.72],[.918,3.43,3.57],[.94,3.47,3.47],[1.02,3.47,3.47]
 ]
 let prev
 for(const [i,[y,u,v]] of rows.entries()){
   const point=z=>[-6.78,y,z]
   const deep=(z,depth)=>[-6.78-depth*(v-u),y+.05*(v-u)*sin(i*7+z*18),z]
   const row=[point(l),point(u),deep(u+.29*(v-u),.114+.02*sin(i*5)),
     deep(v-.24*(v-u),.104+.033*cos(i*4)),point(v),point(r)]
   if(prev){
     const c=y>.59&&y<=.8?red:cast
     face([prev[0],row[0],row[1],prev[1]],c,'wall')
     face([prev[4],row[4],row[5],prev[5]],c,'wall')
     for(let j=1;j<4;j++){
       const tint=k.mul(j===2?0x786753:0xbda888,.88+.26*sin(i*9+j*5))
       if(u!==v)face([prev[j],row[j],row[j+1]],tint,'wall')
       if(prev[1][2]!==prev[4][2])face([prev[j],row[j+1],prev[j+1]],tint,'wall')
     }
   }
   prev=row
 }
}

// Fine splits taper off into the pour. Set each one on the surface
// it belongs to, including the slightly raised paint on the lintels.
function shelterCracks({face,k}){
 if(!k)return
 function crack(x,path,width=.021){
   let last
   for(let i=1;i<path.length;i++){
     const [z,y]=path[i-1],[u,h]=path[i],length=hypot(u-z,h-y)
     const n=Math.ceil(length/.037),dy=(z-u)/length,dz=(h-y)/length
     for(let j=last?1:0;j<=n;j++){
       const t=j/n,w=width*(1-(i-1+t)/(path.length-1))*(.93+.21*sin(u*43+j*8))
       const jag=j&&j<n?.009*sin(y*71+j*4):0
       const pt=b=>[x,y+t*(h-y)+(jag+b)*dy,z+t*(u-z)+(jag+b)*dz]
       const p=pt(0),q=pt(w)
       if(last)face(w?[last[0],p,q,last[1]]:[last[0],p,last[1]],0x463629,'wall')
       last=[p,q]
     }
   }
 }
 crack(-6.771,[[3.78,.737],[3.98,.78],[4.03,.718],[4.14,.69],[4.31,.48],[4.28,.42],[4.5,.24],[4.54,.13]])
 crack(-6.771,[[4.14,.69],[4.28,.74],[4.46,.72],[4.57,.79]],.016)
 crack(-6.771,[[3.46,.55],[3.28,.43],[3.2,.32],[2.95,.31],[2.74,.16]],.018)
 crack(-6.738,[[15.19,2.299],[15.25,2.43],[15.21,2.48],[15.36,2.53],[15.5,2.69]])
 crack(-6.771,[[15.5,2.69],[15.52,2.84],[15.45,2.91],[15.64,3.03],[15.67,3.19],[15.82,3.34]],.017)
 crack(-6.77,[[15.64,3.03],[15.81,3.02],[15.97,2.93],[16.09,2.94]],.016)
}

// Sleeping quarters cut against the rock. The back of the slab and
// both return walls key into the cliff. Leave the two middle bays open.
function shelter(a){
 const {block,box,rod,trunk,k,sheet}=a
 const endA=2.25,endB=17.75
 block(-12.36,-6.81,-.42,.119,endA,endB,cast,'floor',{step:true})
 block(-13.32,-6.34,3.62,3.94,endA-.52,endB+.52,cast,'floor')
 box(-6.83,-6.64,3.36,3.62,endA-.19,endB+.19,iron)
 k?.group('plainFortShelter')
 block(-13.28,-12.03,.119,3.62,endA,endB,stone)
 // The cap has pulled loose at one joint without breaking the roof slab.
 box(-6.36,-6.31,3.64,3.8,endA-.52,5.56,red,'wall')
 box(-6.36,-6.31,3.64,3.8,6.64,endB+.52,red,'wall')
 const fold=[[-6.32,3.64,5.55],[-6.23,3.61,5.93],[-6.16,3.49,6.18],[-6.27,3.59,6.39],[-6.32,3.64,6.65]]
 const top=([x,y,z])=>[x-.017,y+.157,z]
 for(let i=1;i<fold.length;i++){
   const p=fold[i-1],q=fold[i]
   sheet([p,top(p),top(q),q],red,'wall')
 }
 for(const z of [endA,endB]){
   const d=z===endA?-1:1
   block(-13.28,-6.79,.119,3.62,z-.14,z+.14,cast)
   box(-13.29,-6.75,2.31,2.69,z-.17,z+.17,red,'wall')
   const face=z+.52*d
   box(-13.29,-6.32,3.64,3.8,face-.028,face+.028,red,'wall')
 }
 const windows=[0,1,4]
 for(const i of windows){
   const l=endA+3.1*i+.116,r=endA+3.1*(i+1)-.116
   if(!i)chippedSill(a,l,r)
   else{
     block(-6.98,-6.78,.12,1.02,l,r,cast)
     box(-6.79,-6.756,.59,.8,l,r,red,'wall')
   }
   block(-6.98,-6.78,2.31,3.36,l,r,stone)
   box(-6.99,-6.747,2.298,2.69,l,r,red,'wall')
 }
 k?.group('plainFort')
 shelterCracks(a)
 for(const z of [endA,endB]){
   const d=z===endA?-1:1
   const strip=(x,X,y,h,l,r,c)=>box(x,X,y,h,z+(d>0?l:-r),z+(d>0?r:-l),c)
   strip(-10.74,-8.39,2.78,3.43,.125,.22,ink)
   for(let i=0;i<4;i++){
     if(i===1&&d<0){
       rod([-10.62,2.94,z-.32],[-8.5,3.045,z-.235],.06,iron)
     }else strip(-10.65,-8.48,2.86+i*.14,2.93+i*.14,.21,.27,iron)
   }
 }
 for(let i=0;i<=5;i++){
   const z=endA+3.1*i
   // Let the shoulder camera pass the slim uprights between bays.
   // They still stop Rose and shots. The walls and roof constrain the view.
   a.k?.group('plainFortPosts')
   block(-7,-6.74,.119,3.62,z-.123,z+.123,iron,'iron',rail)
   box(-7.04,-6.69,.14,.46,z-.16,z+.16,rust)
   box(-7.045,-6.68,.11,.167,z-.169,z+.169,0x583b2d)
   for(const v of [z-.086,z+.086])rod([-6.7,.353,v],[-6.665,.353,v],.033,0x574638,6)
   box(-7.04,-6.69,3.21,3.48,z-.16,z+.16,rust)
   rod([-6.9,2.76,z],[-6.44,3.62,z],.076,iron)
   a.k?.group('plainFort')
   if(windows.includes(i)){
     box(-7.045,-6.69,1.02,1.106,z+.116,z+3.1-.116,iron)
     const foot=[-6.86,1.04,z+1.55],head=[-6.86,2.34,z+1.55]
     if(i===0){
       const dent=[-6.93,1.59,z+1.32]
       rod(foot,[-6.93,1.604,z+1.32],.053,iron)
       rod(dent,[-6.916,1.721,z+1.351],.056,0x81513b)
       rod([-6.92,1.704,z+1.348],head,.053,iron)
     }else rod(foot,head,.053,iron)
   }
 }
 // A short caged tube hangs below the lintel over the open entrance.
 box(-7.1,-6.78,3.18,3.47,9.51,10.49,ink)
 box(-7.11,-6.91,3.12,3.19,9.6,10.4,lamp,'lamp')
 for(const [z,c] of [[4.04,0x855338],[6.31,0xa56f39],[15.54,0x63755c]]){
   a.solid?.(...a.bounds(-11.73,-9.13,.119,.9,z-.63,z+.63))
   box(-11.73,-9.13,.49,.65,z-.63,z+.63,iron)
   for(const x of [-11.65,-9.21])for(const v of [z-.57,z+.57])rod([x,.12,v],[x,.83,v],.074,steel)
   box(-11.66,-9.22,.65,.82,z-.59,z+.59,ivory)
   box(-11.02,-9.18,.79,.9,z-.61,z+.61,c,'wall')
   box(-11.57,-11.11,.83,.99,z-.51,z+.52,cast)
   rod([-9.48,1.01,z-.48],[-9.48,1.01,z+.48],.185,rust,8)
   for(const v of [z-.31,z+.24])rod([-9.48,1.01,v],[-9.48,1.01,v+.069],.196,iron,8)
 }
 trunk(-11.07,.12,9.55,1.58,0x996230)
 trunk(-10.99,.12,11.12,1.71,rust)
 for(const z of [3.72,7.09])box(-11.65,-11.51,3.43,3.64,z-.054,z+.054,iron)
 rod([-11.58,3.47,3.67],[-11.58,3.47,7.14],.051,lamp,6,'lamp')
}

// A flat roof like the searchlight canopy survives over the first bay.
// Each strip follows the broken outline, including the contact surface.
function shedFrame({k,block,box,profile,rod,wire,face,solid,bounds,X,Y,Z}){
 for(const z of [16.54,21.5]){
   for(const x of [.48,4.31]){
     // Only the inner pair stand free. The outer posts close the
     // ends of the shed wall and must still stop the camera.
     if(x<1)k?.group('plainFortPosts')
     block(x-.29,x+.29,.14,3.75,z-.29,z+.29,cast,'wall',x<1?rail:undefined)
     box(x-.31,x+.31,.65,.89,z-.31,z+.31,red,'wall')
     box(x-.32,x+.32,3.58,3.8,z-.32,z+.32,iron)
     for(const v of [z-.18,z+.18])rod([x,3.03,v],[x<1?1.27:3.52,3.88,v],.122,rust)
     if(x<1)k?.group('plainFort')
   }
   block(.19,4.6,3.73,4.01,z-.18,z+.18,iron,'iron')
 }
 block(.31,.66,3.79,3.99,16.3,21.64,iron,'iron')
 block(4.16,4.51,3.76,4.01,16.32,22.63,iron,'iron')
 wire([.48,3.79,16.54],[.48,3.79,21.5],.88,.042)
 wire([.48,3.78,21.52],[4.31,3.83,22.49],1.01,.037)

 // The exposed end is a line of chips through the aggregate. The
 // outer edges still have the red steel trim from the watch platform.
 function slab(y,h,z,u,edge){
   const top=t=>y+(t-z)*(h-y)/(u-z)
   const slope=y===h?undefined:incline('z',Z+z,Z+u,Y+y,Y+h)
   const point=(x,t,d=0)=>[x,top(t)-d,t]
   const band=(x,start,end)=>{
     const [l,r]=[x-.03,x+.03]
     const A=point(l,start,.09),B=point(l,end,.09)
     const C=point(r,end,.09),D=point(r,start,.09)
     const down=([x,y,z])=>[x,y-.162,z]
     for(const [p,q] of [[A,B],[B,C],[C,D],[D,A]])face([p,down(p),down(q),q],red)
     face([A,B,C,D],red)
     face([D,C,B,A].map(down),red)
   }
   for(let i=1;i<edge.length;i++){
     const [l,a]=edge[i-1],[r,b]=edge[i]
     const n=Math.ceil(Math.abs(b-a)/.18)||1
     for(let j=0;j<n;j++){
       const end=a+(b-a)*(j+.5)/n
       solid?.(...bounds(l+(r-l)*j/n,l+(r-l)*(j+1)/n,
         min(y,top(end))-.32,max(y,top(end)),z,end),slope)
     }
     if(!k)continue
     const A=point(l,z),B=point(l,a),C=point(r,b),D=point(r,z)
     const down=([x,y,z])=>[x,y-.32,z]
     face([A,B,C,D],cast,'floor')
     face([D,C,B,A].map(down),cast,'floor')
     face([B,down(B),down(C),C],i%3?stone:cast,'wall')
     face([D,down(D),down(A),A],cast,'floor')
     if(i===1){
       face([A,down(A),down(B),B],cast,'floor')
       band(l,z,a)
     }
     if(i===edge.length-1){
       face([C,down(C),down(D),D],cast,'floor')
       band(r,z,b)
     }
   }
 }
 slab(4.33,4.33,16.04,22.95,[[-.06,19.51],[.35,19.76],[.56,19.58],
   [1.42,20.48],[1.73,20.39],[1.85,20.87],[2.41,21.09],[2.69,21.62],
   [2.91,21.42],[3.42,22.18],[3.58,22.04],[4.12,22.86],[4.9,22.61]])
 box(-.075,4.92,4.06,4.24,16,16.1,red)
 // The edge strap peeled away where the roof tore across the beam.
 rod([-.06,4.16,19.45],[.03,3.94,20.37],.096,red)
 rod([.03,3.94,20.37],[.05,3.39,20.72],.095,red)
 for(const [x,z,dip] of [[.25,19.67,.54],[.64,19.62,.21],[1.33,20.29,.56],
   [1.66,20.34,-.23],[2.03,20.88,.64],[3.75,22.23,.48],[4.28,22.62,.17]]){
   const p=[x,4.17,z+.31]
   rod([x,4.17,z-.25],p,.042,rust)
   rod(p,[x+.22*cos(x*7),4.14-dip,z+.88],.04,rust)
 }

 // A fallen crossbeam props up two separate pieces of the next slab.
 // Both still carry part of the painted edge on the lane side.
 block(1.05,3.82,.14,.88,22.84,23.32,stone)
 rod([.49,.97,23.27],[4.3,.97,23.18],.174,iron)
 slab(.37,1.46,21.82,23.23,[[.54,23.08],[1.42,23.21],[1.52,23.03],[2.8,23.2],[3.97,23.13]])
 slab(1.45,.32,23.28,25.72,[[.54,25.59],[1.16,25.71],[1.65,25.21],
   [1.84,25.38],[2.38,24.84],[2.64,24.97],[2.77,24.67],[3.91,25.39]])
 for(const x of [1.64,2.31,3.62])rod([x,1.31,22.89],[x+.09,1.22,23.42],.047,rust)
 rod([2.44,.63,24.77],[2.56,.38,25.37],.043,rust)
 rod([2.56,.38,25.37],[2.27,.22,25.81],.042,rust)

 // Surviving outer wall with a stripped window. The broken return
 // at the far end still carries the same red band and bare steel.
 block(4.16,4.46,.14,1.28,16.84,21.2,cast)
 block(4.11,4.51,1.28,1.41,16.81,21.29,iron,'iron')
 block(4.15,4.47,3.04,3.79,16.71,21.33,stone,'shell')
 box(4.13,4.49,.65,.89,16.83,21.21,red,'wall')
 for(const z of [17.49,20.43])block(4.23,4.39,1.41,3.04,z-.076,z+.076,iron,'iron')
 rod([4.31,1.38,17.49],[4.31,2.18,16.6],.088,rust)
 rod([4.31,3.14,20.43],[4.31,2.08,21.44],.088,rust)
 for(const [z,u,h] of [[21.8,22.61,2.74],[22.61,23.46,1.82],[23.46,24.7,.82],
    [28.86,30.01,1.11],[30.01,31.21,2.05],[31.21,32.1,3.33]]){
   block(4.16,4.46,.14,h,z,u,cast)
   if(h>.89)box(4.14,4.48,.65,.89,z,u,red,'wall')
   rod([4.34,h-.14,z+.13],[4.21,h+.29,z+.29],.042,rust)
 }
 for(const [x,r,h,H] of [[1.14,2.04,.44,.95],[2.04,3.02,1.38,1.75],[3.02,4.05,2.44,3.34]]){
   solid?.(...bounds(x,r,.14,H,32.22,32.58),incline('x',X+x,X+r,Y+h,Y+H))
   profile([[x,.14],[r,.14],[r,H],[r-.24,H-.19],[x+.4,h+.31],[x+.29,h+.11],[x,h]],32.22,32.58,cast,'wall')
   if(h>.89)box(x,r,.65,.89,32.19,32.61,red,'wall')
   rod([x+.19,h-.11,32.45],[x+.07,h+.54,32.31],.054,rust)
 }
 block(4.02,4.6,.14,3.52,32.1,32.69,cast)
 box(4,4.62,.65,.89,32.09,32.71,red,'wall')
 block(4.14,4.48,3.52,4.02,32.25,32.55,iron,'iron')
 rod([4.32,3.85,32.38],[3.52,3.2,32.39],.19,rust)
 rod([4.32,3.91,32.39],[4.03,2.9,30.4],.166,iron)
}

function salvage(a){
 const {k,block,box,rod,sheet,profile,solid,bounds,Y,Z}=a
 const hit=(x,X,h,z,u,flags)=>solid?.(...bounds(x,X,.14,h,z,u),flags)
 block(.16,4.64,-.42,.14,16.2,32.76,stone,'floor',{step:true})
 shedFrame(a)
 for(const [x,z,h] of [[4.31,26.5,.45],[.48,32.4,.72]]){
   hit(x-.3,x+.3,h,z-.3,z+.3,{step:true})
   profile([[x-.3,.14],[x+.3,.14],[x+.3,h-.12],[x+.02,h+.06],[x-.3,h-.07]],z-.3,z+.3,cast,'wall')
   if(h>.6)box(x-.31,x+.31,.28,.43,z-.31,z+.31,red,'wall')
   for(const j of [-1,1]){
     const p=[x+j*.13,h+.16,z+.05*j]
     rod([x+j*.13,h-.17,z],p,.034,rust)
     rod(p,[x+j*.38,h+.19+.18*sin(z+j),z-.18],.034,rust)
   }
 }

 // A split roof slab, a buckled girder and loose fragments fill
 // the last bay. The fragments along the open edge are ankle high.
 const rubble=(x,z,r,h,c)=>{
   if(h>.38)hit(x-r*.81,x+r*.81,h,z-r*.64,z+r*.64,{step:true})
   if(!k)return
   const p=(j,top)=>{
     const t=j*PI/3+z,w=r*(top?.63:1)*(.92+.19*sin(2*t+x))
     return [x+w*cos(t)+(top?.17*r*cos(z):0),top?h+.24*(h-.14)*sin(t+z):.12,z+.87*w*sin(t)]
   }
   for(let i=0;i<6;i++)a.face([p(i),p(i,1),p(i+1,1),p(i+1)],c,'wall')
   a.face(Array.from({length:6},(_,i)=>p(5-i,1)),k.mul(c,1.14),'wall')
 }
 for(const [x,z,r,h] of [[1.3,28.27,1.2,.74],[2.73,28.41,1.4,1.23],[3.92,28.14,.79,.64],
   [2,27.31,1.04,.58],[3.06,29.79,1.35,.78],[1.25,30.34,.96,.57],[3.99,31,.52,.49],
   [.84,27.44,.57,.4],[1.67,29.31,1.06,.81],[2.24,30.62,.79,.56],[4.01,29.14,.73,.51],
   [3.67,17.31,.52,.72],[3.61,20.66,.55,.53]]){
   rubble(x,z,r,h,x>2?stone:cast)
 }
 rod([.34,.31,26.14],[2.58,.59,27.06],.2,rust)
 rod([2.58,.59,27.06],[4.05,.29,25.83],.2,rust)
 rod([2.58,.59,27.06],[2.19,.83,27.66],.1,iron)
 hit(1.65,3.27,.67,26.56,27.27,{step:true})
 rod([3.43,1.35,28.48],[1.62,.3,32.02],.18,iron)
 for(let i=0;i<7;i++){
   const f=i/7,x=3.43-1.81*f,z=28.48+3.54*f
   hit(x-.41,x+.15,1.53-f*1.05,z,z+3.54/7,incline('z',Z+28.48,Z+32.02,Y+1.53,Y+.48))
 }
 if(!k)return
 // Girder webs, lengths of torn cable and fragments of the red fascia
 // spill out over the heap. Keep them close to the contact surfaces.
 const torn=[[.26,.15,28.16],[1.88,1,28.46],[2.81,1.32,28.58],[3.81,.67,29.83]]
 for(let i=1;i<torn.length;i++){
   const p=torn[i-1],q=torn[i],edge=([x,h,z])=>[x-.08,h-.09,z+.54]
   sheet([p,edge(p),edge(q),q],i===1?red:rust,'shell')
   rod(p,q,.073,iron)
   rod(edge(p),edge(q),.06,red)
 }
 for(let i=0;i<4;i++){
   const u=i*.24
   rod([1.6+u,.34,27.31],[1.41+u,1.01+.11*cos(i),27.17],.044,rust)
   rod([1.41+u,1.01+.11*cos(i),27.17],[1.14+u,1.08+.15*cos(i),27.14],.039,rust)
 }
 for(let i=0;i<71;i++){
   const x=2.38+2.08*cos(i*3.77),z=16.6+(i*3.71)%15.86
   if(i%3)rubble(x,z,.1+.19*(.5+.5*cos(i)),.24+.087*sin(i*3.42),i%4?cast:rust)
   else rod([x,.18,z],[x+cos(i)*.32,.19,z+.54],.064,i%2?rust:iron)
 }
}

// The water line reaches over the rock behind the captain’s tower.
function pumpTower(a){
 const {block,box,rod,drum,trunk}=a
 const x=-24,h=8.3
 a.k?.group('plainFortPosts')
 for(const u of [x-1.63,x+1.63])for(const z of [48.49,51.88]){
   block(u-.16,u+.16,-.52,3.12,z-.16,z+.16,iron,'iron',rail)
   rod([u,.41,z],[2*x-u,3.09,z],.119,rust)
 }
 a.k?.group('plainFort')
 block(x-2.5,x+2.5,3.12,3.44,47.81,52.63,stone,'floor')
 a.solid?.(...a.bounds(x-2.08,x+2.08,3.44,h,48.18,52.26))
 const band=(y,Y,r,tint)=>rod([x,y,50.16],[x,Y,50.16],r,tint,16)
 band(3.44,h,2.21,teal)
 for(const y of [3.54,4.24,h-.83,h-.2])band(y,y+.116,2.27,iron)
 band(5.19,5.58,2.235,ivory)
 band(h,h+.18,2.29,steel)
 band(h+.18,h+.4,.69,ink)
 rod([x,2.71,48.24],[x,h+.55,48.24],.116,steel,7)
 rod([x,h+.55,48.24],[x,h+.55,49.42],.112,steel,7)
 rod([x,h+.55,49.42],[x,h+.16,49.42],.112,steel,7)
 for(const z of [48.49,51.88])box(x-1.61,x+1.61,.25,.45,z-.114,z+.114,iron)
 // The line to the collapsed tank sheared off at the union.
 rod([-22,6.03,50.16],[-21.48,6.03,50.16],.242,steel,8)
 rod([-21.6,6.03,50.16],[-21.42,6.03,50.16],.358,iron,12)
 rod([-21.43,6.03,50.16],[-21.414,6.03,50.16],.19,ink,10)
 const lift=loading.rise
 rod([-23.92,6.21,50.16],[-23.92,6.21,35.7],.286,rust,8)
 rod([-23.92,6,35.7],[-23.92,lift+4.29,35.7],.286,rust,8)
 rod([-23.92,lift+4.1,35.91],[-23.92,lift+4.1,28.98],.286,rust,8)
 for(let i=0;i<4;i++){
   const z=41.27+i*1.77
   rod([-23.92,6.21,z],[-23.92,6.21,z+.19],.346,iron,9)
   const top=29.43+i*1.57
   rod([-23.92,lift+4.1,top],[-23.92,lift+4.1,top+.19],.346,iron,9)
 }
 for(const y of [6.86,12.41,17.32]){
   rod([-23.92,y-.13,35.7],[-23.92,y+.13,35.7],.362,iron,9)
   box(-24.09,-23.75,y-.08,y+.08,30,35.46,iron)
   rod([-23.92,y-1.76,31.1],[-23.92,y,35.26],.112,rust)
 }
 for(const z of [42.62,43.57])drum(-29,0,z,teal)
 trunk(-26.41,0,43.23,1.87,rust)
 trunk(-26.51,1.159,43.32,1.13)
 trunk(-29.12,0,50.7,1.64)
}

// Spare parts lie against the curtain and by the bunkhouse vent.
// Keep heavy boxes at the ends of the clear stretch past the lookout.
function wallStores({trunk,drum,rod,box}){
 trunk(-.25,0,-31.18,.95,rust)
 trunk(.69,0,-30.31,.68,teal)
 trunk(5.67,0,-16.67,1.19,teal)
 drum(6.58,0,-15.78,rust,.32,.74)
 trunk(7.71,0,-11.51,.8,stone)
 // A buckled brace and two discarded straps below the damaged panels.
 rod([2.04,.066,-25.44],[2.83,.108,-24.43],.091,rust)
 rod([2.83,.108,-24.43],[2.94,.048,-23.78],.082,rust)
 rod([2.09,.047,-24.96],[2.55,.066,-25.05],.048,iron)
 rod([4.47,.035,-21.04],[4.09,.059,-20.53],.054,iron)
 rod([4.09,.059,-20.53],[4.19,.04,-20.28],.046,iron)
 // A pair of cases set down under the vent at different depths.
 trunk(-4.83,0,.44,1.24,rust)
 trunk(-5.31,0,-.65,.78,stone)
 box(-3.92,-3.14,.005,.101,-.32,.13,iron)
 box(-3.87,-3.19,.1,.124,-.27,.08,stone,'wall')
 for(const x of [-3.79,-3.29])box(x,x+.047,.102,.145,-.3,.11,rust)
}

// Material shed from the scarp collects at the foot of each outcrop.
// Smaller chips trail out into the yard. Keep them below boot height
// so the return turn and the run to the tanks stay open to the bike.
function terraceRubble({k,X,Y,Z,face,rod}){
 if(!k)return
 const colors=[stone,0xa18a71,0x796958,0x928270,cast,0x78614b]
 function chip(x,z,r,a,c){
   const y=ground(X+x,Z+z)-Y
   if(Math.abs(y)>.03)return
   const n=sin(a*7)>0?5:4,h=min(.24,r*(.54+.18*sin(a*3)))
   const base=[],cap=[]
   for(let i=0;i<n;i++){
     const t=a+i*2*PI/n+.1*sin(a+i*4),d=r*(.92+.13*cos(i*3+a))
     const u=d*cos(t),v=.81*d*sin(t),f=.61+.17*sin(a*2+i)
     base.push([x+u,y-.24*r,z+v])
     cap.push([x+u*f+.18*r*cos(a),y+h+.21*u-.09*v,z+v*f])
   }
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     face([base[i],cap[i],cap[j],base[j]],c,'wall')
   }
   face(cap.reverse(),k.mul(c,1.11),'wall')
 }
 // Each fan starts at a larger broken piece. Vary how far it spreads
 // across the track and along it to follow the source of the rubble.
 for(const [x,z,w,d,n,size] of [
   // Below the spalled window and the cracked lintel, outside the entrance.
   [-.48,2.56,.47,.62,15,.145],[-.41,2.19,.28,.43,7,.097],
   [-.46,14.32,.35,.48,8,.106],
   [1.99,-24.32,.75,1.61,8,.19],[3.98,-20.66,.54,.96,5,.13],
   [5.33,-15.93,.77,.93,6,.21],[7.49,-11.94,.64,1.02,7,.19],
   [11.77,6.52,.87,1.87,5,.2],[-4.31,-.77,.85,.94,7,.19],
   [-5.79,-3.24,.55,1,6,.26],[-3.22,.32,.71,.57,5,.12],
   [-10.82,-34.62,.94,.3,10,.31],[-14.42,-33.86,.51,.9,6,.27],
   [-8.64,-26.32,.82,.31,9,.36],[-13.96,-26.68,.47,.33,7,.23],
   [-9.51,-36.4,.71,1.43,6,.21],[.33,-29.2,1.18,1.75,8,.24],
   [4.02,-19,1.11,2.14,7,.2],[5.14,-8,.8,1.77,6,.18],
   [11.43,7.4,.89,3.2,9,.26],[7.57,14.6,1.48,.93,7,.19],
   [6.41,22.88,1.12,2.18,10,.31],[5.91,28.3,1.94,2.16,14,.41],
   [9.68,33.95,2.03,.88,9,.39],[-3.05,19.04,1.45,.63,6,.22],
   [-5.31,31.33,3.62,1.93,12,.29],[-1.1,36.4,3.21,1.48,9,.18],
   [-13.28,33.42,1.68,2.75,16,.47],[-10.29,36.79,2.31,1.57,9,.32],
   [-11.92,39.52,1.23,1.72,10,.4],[-7.23,40.7,1.81,1.54,5,.14],
   [-18.34,41.46,3.16,1.09,13,.41],[-23.42,45.51,1.68,1.84,8,.24],
   [-7.36,52.77,2.19,1.83,6,.16],
   [12.04,1.87,.46,.92,6,.14],[11.63,13.08,.63,.78,5,.13],
   [10.73,35.04,.95,.67,7,.18],[10.67,38.18,.73,1.18,5,.14],
   [7.27,41.08,.91,.73,8,.21],[-3.62,52.56,.71,.83,6,.14],
   [-8.86,55.66,1.21,.61,9,.19],[-13.21,56.17,1.04,.44,4,.14],
   [-16.66,51.84,2.48,2.2,18,.46],[-18.72,54.28,2.04,1.84,13,.39],
   [-13.28,54.71,1.67,1.81,14,.42],[-11.46,52.18,2.6,2.53,12,.31],
   [-18.98,50.19,1.93,2.36,10,.3],[-13.92,49.87,2.32,1.81,11,.26],
   [-20.74,55.67,.8,.4,5,.13],[-27.43,56.06,.81,.55,7,.18]
 ]){
   for(let i=0;i<n;i++){
     const a=x+z*.43+i*2.4,b=i/n,spread=b*(.79+.31*cos(z+i*3.8))
     const r=i?size*(1-b)*(.52+.31*sin(a*2))+.04:size
     chip(x+w*spread*cos(a),z+d*spread*sin(a),r,a,colors[Math.floor(a*a)%colors.length])
   }
 }
 // A twisted strap and the ends of two reinforcing bars in front
 // of the collapsed bay. The loose ends are buried in the dust.
 rod([5.03,-.03,29.6],[5.41,.13,28.73],.067,rust)
 rod([5.41,.13,28.73],[6.14,.03,28.91],.068,rust)
 for(const z of [27.89,28.18])rod([5.83,.12,z],[5.06,-.04,z-.48],.037,iron)
}

export function fortTier(solid,k){
 k?.group('plainFort')
 const a=site(solid,k,offsetX,terraceY,offsetZ+1600)
 bendLight(solid,k)
 approachGuard(solid,k)
 stair(a)
 curtain(a)
 postern(a)
 gateApron(a)
 lookout(site(solid,k,a.X+outboard,a.Y,a.Z))
 guardSolids(solid,plains)
 guardDesk(site(solid,k,a.X-11.17,a.Y,a.Z-28.56))
 guardBarrier(site(solid,k,a.X-10.23,a.Y,a.Z-32.04))
 kitchen(site(solid,k,a.X+2.08,a.Y,a.Z))
 shelter(site(solid,k,a.X+6.12,a.Y,a.Z-1))
 salvage(site(solid,k,a.X+outboard,a.Y,a.Z))
 pumpTower(site(solid,k,a.X,a.Y,a.Z+4))
 wallStores(a)
 yardCamp(a)
 wreckedTank(a)
 perimeterSupplies(a)
 terraceRubble(a)
}
