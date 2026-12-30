// The desk faces approaching traffic on the pump side of Rain Gate.
// u runs across the sill, v into the booth. The public lane stays level.
const X=-97.26,Z=-214.31
const fp=(u,h,v)=>[X-v,4+h,Z-u]
const red=0xb44e2a,stone=0xd8c5ad,trim=0x254044,inside=0x464443,bronze=0xc58941,
      gold=0xf7b440,ink=0x1e252b,wood=0x895532,paper=0xfad99d
const {cos,sin,PI}=Math

export function ticketBooth(solid,k,ivy){
 if(solid){
   solid(X-2.95,X+.04,4,8.25,Z-2.05,Z+1.8)
   solid(X+.04,X+.32,5,5.16,Z-1.68,Z+1.68)
   return
 }
 const previous=k.group('rainTickets')
 const box=(a,b,h,t,n,f,c,m='iron')=>k.slab(X-f,X-n,4+h,4+t,Z-b,Z-a,c,m)
 const face=(a,c,m='iron')=>{
   const points=a.map(q=>fp(...q))
   k.face(points,c,m)
   k.face(points.reverse(),c,m)
 }
 const rod=(p,q,r,c,n=8,m='iron')=>k.beam(fp(...p),fp(...q),r,c,m,n,true)
 const run=(ps,r,c,n=5)=>k.line(ps.map(p=>fp(...p)),r,c,'iron',n)
 function ring(x,y,d,r,c,w=.012){
   run(Array.from({length:17},(_,i)=>[x+cos(i*PI/8)*r,y+sin(i*PI/8)*r,d]),w,c)
 }
 const wall=(a,b,h,t,n,f,c=stone)=>box(a,b,h,t,n,f,c,'wall')
 wall(-1.8,2.05,0,1.04,0,2.95)
 wall(-1.8,2.05,3.4,4.04,0,2.95)
 wall(-1.86,2.12,4.04,4.25,-.09,3.04)
 wall(-1.65,1.65,1.04,3.4,2.65,2.95,inside)
 // Shadow gap under the cap and a narrow scuffed plinth at the road.
 box(-1.8,2.05,4.002,4.038,-.015,2.95,0x675044)
 wall(-1.81,2.06,0,.105,-.02,2.97,0x918271)
 for(const u of [-1.54,-.58,.38,1.34])wall(u,u+.012,.11,1,-.006,0,0x9d8371)
 for(const side of [-1,1]){
   const [a,b]=side<0?[-1.8,-1.64]:[1.64,2.05]
   wall(a,b,1.04,1.91,0,2.95)
   wall(a,b,1.91,2.22,0,2.95,red)
   wall(a,b,2.22,3.4,0,2.95)
   const wedge=[[1.64*side,2.21],[1.64*side,3.4],[.83*side,3.4]]
   for(const d of [0,.38])face(wedge.map(q=>[...q,d]),stone,'wall')
   face([[1.64*side,2.21,0],[.83*side,3.4,0],[.83*side,3.4,.38],[1.64*side,2.21,.38]],0x867666,'wall')
   run([[1.64*side,1.05,-.032],[1.64*side,2.21,-.032],[.83*side,3.4,-.032],[0,3.4,-.032]],.084,trim,6)
   for(const [u,h] of [[1.64,1.24],[1.64,2.15],[.83,3.38]])rod([side*u,h,-.101],[side*u,h,-.119],.018,0x927756,9)
 }
 box(-1.69,1.69,1,1.108,-.31,.72,trim)
 box(-1.62,1.62,1.108,1.134,-.27,.72,wood,'wall')
 box(-1.64,1.64,1.09,1.104,-.315,-.308,bronze)
 for(const x of [-1.57,1.57])rod([x,1.055,-.31],[x,1.055,-.325],.03,bronze)
 // Dark teal cupboard and sparse pigeonholes.
 box(-1.64,.24,.94,2.63,2.39,2.64,0x393536)
 for(const u of [-1.576,.18])box(u,u+.054,.93,2.625,2.036,2.406,0x474039)
 for(const h of [1.15,1.63,2.1,2.62]){
   box(-1.63,.24,h,h+.048,2.01,2.5,0x726255)
   box(-1.63,.24,h,h+.017,1.995,2.01,bronze)
 }
 box(.22,1.632,.66,2.19,2.14,2.61,ink)
 for(const a of [.245,.935]){
   box(a,a+.655,.81,2.15,2.11,2.15,0x646359)
   const x=a+(a>.5?.068:.59)
   box(x,x+.035,1.6,1.82,2.049,2.11,ink)
 }
 box(-1.28,-.81,1.68,1.94,2.06,2.35,0x99826b)
 box(-1.31,-.78,1.94,1.989,2.04,2.36,0x595048)
 box(-1.12,-.97,1.83,1.9,2.048,2.065,bronze)
 // Shortwave set with slotted grille and a tuning eye.
 box(-1.16,-.54,2.671,3.02,2.051,2.38,wood)
 box(-1.141,-.56,2.69,2.998,2.032,2.06,ink)
 for(let j=0;j<7;j++)box(-1.09+j*.048,-1.07+j*.048,2.73,2.95,2.017,2.032,0x595650)
 for(const y of [2.77,2.92])rod([-.667,y,2.036],[-.667,y,2.001],.051,y>2.9?gold:bronze,10,y>2.9?'lit':'iron')
 rod([-.73,3.01,2.26],[-.64,3.34,2.26],.009,0xbdab81)
 // Three keys with turned brass bows, a little seascape pinned nearby.
 rod([.29,2.95,2.49],[1.12,2.95,2.49],.029,bronze)
 for(let j=0;j<3;j++){
   const u=.44+j*.26,c=j===1?0x7ebbb0:gold,y=2.47-j*.04
   rod([u,2.96,2.51],[u,2.96,2.397],.022,bronze)
   ring(u,2.9,2.425,.06,gold)
   ring(u,2.79,2.422,.053,c,.019)
   rod([u,2.74,2.42],[u,y,2.42],.014,c)
   for(const t of [y,y+.058])box(u,u+.057,t,t+.032,2.408,2.433,c)
 }
 box(1.2,1.589,2.32,2.78,2.62,2.64,paper)
 box(1.22,1.569,2.35,2.75,2.614,2.623,0x71b7b8)
 box(1.22,1.569,2.35,2.51,2.601,2.615,0x275471)
 box(1.43,1.49,2.5,2.67,2.594,2.614,0xfbe7bd)
 box(1.421,1.5,2.657,2.699,2.588,2.611,red)
 rod([1.39,2.754,2.643],[1.39,2.754,2.59],.018,bronze)
 box(-.49,.49,3.365,3.398,.67,1.41,ink)
 box(-.435,.435,3.351,3.366,.73,1.35,0xffda88,'lit')
 // Ticket stamp with square base, curved grip, and a book open at the binding.
 box(-.39,-.08,1.134,1.171,-.17,.061,ink)
 box(-.36,-.11,1.171,1.238,-.145,.036,0x837f78)
 box(-.36,-.11,1.21,1.227,-.149,.037,bronze)
 rod([-.235,1.22,-.05],[-.235,1.365,-.05],.045,ink)
 rod([-.334,1.358,-.05],[-.136,1.358,-.05],.049,wood,12)
 box(.224,1.094,1.134,1.162,-.15,.44,wood)
 for(const s of [1,-1]){
   box(.66+s*.284-.125,.66+s*.284+.125,1.162,1.195,-.126,.42,0xc29350)
   const at=(u,v,h=0)=>[.66+s*u,1.162+Math.min(.034,.218*u)+h,v]
   for(const [l,r] of [[0,.16],[.16,.416]])face([at(l,-.13),at(r,-.13),at(r,.42),at(l,.42)],paper)
   for(let j=0;j<6;j++)rod(at(.17,.288-j*.061,.008),at(.36-(j%3)*.037,.288-j*.061,.008),.005,wood,4)
 }
 // Pencil mug and perforated stock.
 rod([-1.14,1.134,.02],[-1.14,1.384,.02],.106,0x207073,14)
 rod([-1.14,1.38,.02],[-1.14,1.398,.02],.109,bronze,14)
 rod([-1.14,1.398,.02],[-1.14,1.4,.02],.091,ink,14)
 ring(-1.247,1.285,.04,.068,trim,.018)
 rod([-1.14,1.134,.02],[-1.14,1.15,.02],.109,bronze,14)
 for(let j=0;j<4;j++)rod([-1.17,1.38,.01],[-1.277+j*.049,1.55+(j%2)*.069,.01],.015,j%2?bronze:red)
 box(-1.114,-1.022,1.39,1.59,.046,.054,paper)
 for(let j=0;j<4;j++)box(-1.091,-1.069,1.426+j*.04,1.44+j*.04,.043,.046,wood)
 // Broken concrete radiating from the lip of the service window.
 function chip(u,h,r){
   for(let i=0;i<7;i++){
     const pt=(j,w,d)=>[u+cos(j*PI*2/7)*r*w,h+sin(j*PI*2/7)*r*w,d]
     face([[u,h,-.01],pt(i,1+(i%2)*.22,-.01),pt(i+1,1+((i+1)%2)*.22,-.01)],i%2?0x685045:0x9c7f67)
     if(i%2)run([pt(i,.9,-.014),pt(i+.22,1.52,-.014),pt(i,2.21,-.014),pt(i+.18,2.67,-.014)],.008,0x4b3830,4)
   }
 }
 chip(1.42,.936,.095);chip(1.831,2.13,.087);chip(-.51,3.911,.061)
 ivy.push([X+.11,8.24,Z+1.1,1.27,.86,'z',0,1,{seed:12935}],
          [X+.11,8.24,Z-1.51,.65,.77,'z',0,1,{seed:12385}])
 // A cable terminates in two cast brackets on the road portal. The
 // pendants hang beyond the booth, well above the usable crossing.
 const cable=u=>[u,4.57+.048*(u-3.69)**2,3.21]
 run(Array.from({length:25},(_,i)=>cable(-1.5+i*.4325)),.042,0x51362c,8)
 for(const u of [-1.5,8.88]){
   const [,h]=cable(u)
   rod([u,h,3.09],[u,h,3.5],.149,bronze,10)
 }
 for(let j=0;j<3;j++){
   const u=3.04+j*.71,[,h,v]=cable(u)
   ring(u,h-.073,v,.094,bronze,.023)
   rod([u,h-.16,v],[u,h-.3,v],.024,bronze)
   rod([u,h-.51,v-.046],[u,h-.51,v+.046],.25,bronze,20)
   rod([u,h-.51,v-.056],[u,h-.51,v-.046],.214,gold,20)
   ring(u,h-.51,v-.06,.16,0x996324,.011)
   rod([u,h-.51,v-.089],[u,h-.51,v-.06],.054,0xffdb7e,8)
 }
 k.group(previous)
}
