import {interceptor} from './fort-interceptor.js'

const {sin,cos,PI}=Math
const ink=0x20272b,iron=0x3d484c,steel=0x89918b,red=0xad3926,rust=0x833d26,
 copper=0xbc6136,ochre=0xd79229,teal=0x316563,ivory=0xe1c597

function fly({k,block,awning,rod,sheet,box,wire}){
 // The high hem ties off to the exposed girder at the lip of the landing.
 // Only the two low corners are supported from the ground.
 const p=(u,v)=>[-3.74+10.42*u,3.79+.92*v-.42*sin(PI*u)*(1-.82*v)
   -.33*sin(PI*v)+.037*sin(u*PI*8)*sin(PI*v),4.68+6.24*v]
 for(const u of [0,1]){
   const [x,h,z]=p(u,0)
   block(x-.075,x+.075,-.16,h+.23,z-.075,z+.075,iron,'iron',{cameraPass:true})
   box(x-.125,x+.125,0,.17,z-.125,z+.125,rust)
   for(const y of [h-.15,h-.07,h+.06])rod([x,y,z],[x,y+.052,z],.134,ochre,8)
 }
 for(let i=0;i<6;i++){
   const [x,h,z]=p(i/5,1)
   box(x-.108,x+.108,4.43,4.97,10.96,11.53,iron)
   rod([x,h,z-.15],[x,h,11.39],.063,steel,7)
   for(const dx of [-.045,.045]){
     rod([x+dx,h-.061,z-.07],[x+dx,4.97,11.25],.038,ochre)
     rod([x+dx,h-.05,z-.07],[x+dx,4.44,11.19],.038,ochre)
   }
 }
 for(let i=0;i<16;i++){
   const u=i/16,U=u+1/16
   for(let j=0;j<6;j++){
     const v=j/6,V=v+1/6,b=p(u,v),c=p(U,v),d=p(U,V),e=p(u,V)
     const patch=i===2&&(j===1||j===2)||i===11&&j===4
     const color=patch?0xad794b:i<=1||i>=13?red:i===12?0xdeb47a:i<6?0xa15532:0x935033
     awning([b,e,d,c],color,.05)
     if(i%4===0)rod(b,e,i===0?.042:.022,ink)
     if(i===15)rod(c,d,.042,ink)
   }
   rod(p(u,0),p(U,0),.047,ink)
   rod(p(u,1),p(U,1),.056,rust)
   const edge=(t,dy=0)=>{const [x,y,z]=p(t,0);return [x,y-.23+dy,z+.035]}
   if(i===3||i===4)sheet([p(u,0),p(U,0),edge(u+.029,-.18)],rust)
   else sheet([p(u,0),p(U,0),edge(U,.029*sin(11*i)),edge(u,-.034)],i===12?ivory:i<2||i>=13?red:rust,'wall')
 }
 if(!k)return
 // A salvaged length of trolley rail slung from the landing brackets.
 for(const x of [-2.86,5.77]){
   rod([x,4.53,11.31],[x,3.29,7.58],.094,iron)
   box(x-.13,x+.13,4.34,4.91,11.06,11.48,rust)
   rod([x,3.29,7.58],[x<0?-3.74:6.68,3.61,4.68],.054,iron)
 }
 box(-2.98,5.9,3.26,3.4,7.47,7.66,iron)
 box(-2.96,5.87,3.22,3.28,7.42,7.7,rust)
 // A short chain hoist lifts the nose. The other end is still on the stand.
 box(1.97,2.46,3.04,3.39,7.36,7.74,ochre)
 rod([2.21,3.14,7.43],[2.21,3.14,7.31],.167,iron,10)
 rod([2.21,3.14,7.32],[2.21,3.14,7.29],.067,steel,6)
 wire([2.07,3.1,7.38],[1.82,3.21,7.42],.94,.022)
 wire([-2.74,3.29,7.57],[-3.62,3.5,4.71],.55,.022)
}

// The forward forks sit in a sling. The near impeller is on the cart
// with its hub facing the courtyard.
function serviceLift({k,solid,bounds,point,box,rod,wire,profile,sheet}){
 const stop=(...span)=>solid?.(...bounds(...span))
 stop(-.12,3.07,0,1.33,7.16,7.94)
 stop(-.1,.87,1.05,1.78,7.01,8.09)
 stop(-.18,.88,1.78,2.04,7.31,7.79)
 stop(.87,1.8,1.33,1.71,7.3,7.8)
 stop(1.8,2.34,1.33,2.12,7.08,8.02)
 stop(2.34,3.13,1.33,1.71,7.21,7.89)
 solid?.(...bounds(2.15,2.56,1.75,3.23,7.27,7.82),{cameraPass:true})
 stop(.21,2.66,0,.78,6.98,8.12)
 if(!k)return
 if(k.scene){
   const {bike,turbine}=interceptor(k.scene)
   bike.rotation.y=PI/2
   bike.position.set(...point([1.42,.64,7.55]))
   turbine.rotation.x=-1.31
   turbine.position.set(...point([4.61,1.48,7.9]))
 }
 // The lift's two crossed arms share a pin. Front and rear saddles
 // catch the lower frame rails on either side of the keel.
 box(.24,2.61,.023,.123,7.02,8.08,iron)
 box(.13,2.74,.64,.755,6.99,8.11,iron)
 box(.16,2.71,.744,.78,7.03,8.07,ink)
 for(const s of [-1,1]){
   const z=7.55+.427*s
   box(.28,2.57,0,.158,z-.071,z+.071,rust)
   for(const [x,u,d] of [[.46,2.38,0],[2.38,.46,-.097*s]]){
     rod([x,.125,z+d],[u,.651,z+d],.082,red)
     for(const [w,h] of [[x,.14],[u,.638],[1.42,.389]]){
       rod([w,h,z-.109*s],[w,h,z+.088*s],.092,iron,8)
       rod([w,h,z+.08*s],[w,h,z+.109*s],.053,steel,6)
     }
   }
   for(const x of [1.26,2.05]){
     const v=7.55+s*.27
     box(x-.09,x+.09,.78,1.01,v-.08,v+.08,ochre)
     rod([x,1,v],[x,1.127,v],.061,steel,8)
     box(x-.128,x+.128,1.106,1.15,v-.088,v+.088,ink)
   }
   for(let i=0;i<9;i++){
     const x=.18+.291*i
     profile([[x,.645],[x+.132,.645],[x+.2,.749],[x+.071,.749]],s<0?6.983:8.11,s<0?6.99:8.117,ochre)
   }
 }
 rod([.52,.17,7.51],[1.62,.389,7.51],.113,teal,9)
 rod([1.62,.389,7.51],[2.53,.604,7.51],.058,steel,8)
 // Worn webbing doubled around the nose forks. An unplugged pair
 // of power leads dangles from the open sockets below the headlamps.
 const hook=[2.35,2.49,7.56]
 rod([2.21,3.12,7.55],hook,.039,ink,7)
 for(let i=0;i<6;i++){
   const h=2.55+i*.089
   rod([2.33-.02*i,h,7.505],[2.33-.02*i,h,7.615],.04,steel,6)
 }
 rod([2.35,2.42,7.49],[2.35,2.42,7.63],.105,rust,8)
 for(const s of [-1,1]){
   const strap=[[2.35,2.46,7.55+.048*s],[2.48,1.79,7.55+.385*s],
     [2.5,1.31,7.55+.408*s],[2.5,1.188,7.55+.332*s],[2.5,1.183,7.55]]
   const side=([x,h,v],d)=>[x+d,h,v]
   for(let i=1;i<strap.length;i++){
     const l=strap[i-1],r=strap[i]
     sheet([side(l,-.05),side(l,.05),side(r,.05),side(r,-.05)],ochre,'wall')
     rod(side(l,.05),side(r,.05),.011,rust)
   }
   const z=7.55+s*.158
   rod([2.56,1.251,z],[2.56,1.137,z],.073,iron,8)
   wire([2.56,1.14,z],[2.91,.94,z+s*.102],.178,.023)
   rod([2.91,.94,z+s*.102],[2.941,1.041,z+s*.12],.049,s===1?red:ochre,8)
 }
}

// The heavy housing is clamped between the jaws of a portable jig.
// A pulled drawer holds sockets, the other drawers are latched.
function turbineCart({k,box,rod,solid,bounds,sheet}){
 solid?.(...bounds(3.81,5.41,0,1.084,7.43,8.35))
 solid?.(...bounds(4.24,4.98,1.084,1.86,7.72,8.37))
 if(!k)return
 for(const x of [3.98,5.24])for(const z of [7.58,8.19]){
   rod([x,.14,z-.062],[x,.14,z+.062],.14,ink,9)
   rod([x,.14,z-.07],[x,.14,z+.07],.069,steel,7)
   box(x-.086,x+.086,.18,.32,z-.089,z+.089,iron)
 }
 box(3.84,5.38,.273,1.005,7.48,8.32,rust)
 for(let j=0;j<4;j++){
   const h=.294+j*.169,z=j===2?7.243:7.457
   box(3.902,5.318,h,h+.15,z,z+.061,red)
   box(4.2,5.02,h+.081,h+.118,z-.034,z,steel)
   if(j===2){
     box(3.94,5.28,h+.015,h+.071,z+.03,7.5,ink)
     for(const x of [3.906,5.24])box(x,x+.07,h+.01,h+.14,z+.053,7.5,iron)
     for(let i=0;i<8;i++){
       const x=4.015+i*.155
       rod([x,h+.06,z+.14],[x,h+.151,z+.14],.061,steel,8)
       rod([x,h+.15,z+.14],[x,h+.156,z+.14],.039,ink,6)
     }
   }
 }
 box(3.77,5.45,1.005,1.077,7.413,8.38,steel)
 box(3.81,5.41,1.077,1.091,7.448,8.345,ink)
 for(const x of [4.29,4.93]){
   box(x-.076,x+.076,1.091,1.338,7.78,8.04,ochre)
   rod([x,1.11,8.26],[x,1.38,7.96],.04,iron,6)
 }
 for(const z of [7.52,8.19])rod([5.28,.89,z],[5.65,1.12,z],.029,iron,7)
 rod([5.65,1.12,7.52],[5.65,1.12,8.19],.036,steel,7)
 sheet([[4.95,1.1,7.83],[5.28,1.1,7.81],[5.23,1.09,7.384],[4.9,1.09,7.38]],teal,'wall')
 sheet([[4.9,1.09,7.38],[5.23,1.09,7.384],[5.3,.76,7.412],[5.14,.8,7.393],[4.94,.74,7.4]],teal,'wall')
}

// The maintenance bench sits one bay back under the concrete deck.
// Leave a walk-through between it and the bottle trolley.
function toolBench({k,solid,bounds,box,rod,wire,profile}){
 solid?.(...bounds(1.52,5.59,0,1.05,11.41,12.43))
 solid?.(...bounds(1.54,5.57,1.05,2.73,12.21,12.45))
 if(!k)return
 box(1.5,5.61,.916,1.014,11.39,12.49,iron)
 for(const x of [1.61,5.48]){
   for(const z of [11.53,12.33]){
     box(x-.076,x+.076,0,1,z-.071,z+.071,teal)
     box(x-.106,x+.106,.02,.135,z-.094,z+.094,rust)
   }
   box(x-.059,x+.059,1,2.71,12.286,12.44,iron)
   rod([x,2.23,12.31],[x,2.642,11.74],.047,rust)
 }
 for(let j=0;j<4;j++)box(1.48,5.62,1.013,1.062,11.39+j*.272,11.657+j*.272,j%2?0x895037:0x77503a,'wall')
 box(1.63,5.51,.162,.233,11.48,12.41,iron)
 box(1.62,5.49,1.065,2.6,12.292,12.389,0x324547)
 box(1.5,5.62,2.614,2.716,11.65,12.48,iron)
 box(1.53,5.59,2.647,2.719,11.63,11.681,red)
 box(2.52,4.65,2.507,2.619,11.782,11.986,ink)
 box(2.61,4.56,2.474,2.509,11.813,11.956,0xffcd7c,'lamp')
 // U-shaped jaws in descending order, with a ring at the other end.
 box(3.16,5.27,2.204,2.26,12.232,12.294,ink)
 for(let i=0;i<6;i++){
   const x=5.048-.32*i,y=1.472+.065*i,r=.112-.007*i
   rod([x,2.232,12.28],[x,2.232,12.126],.026,rust,6)
   rod([x,2.228,12.177],[x,y+.009,12.177],r*.41,steel)
   rod([x,2.229,12.213],[x,2.229,12.14],r*.77,steel,8)
   rod([x,2.229,12.14],[x,2.229,12.126],r*.418,ink,7)
   const fork=[[-1,-.9],[-1,-.22],[-.39,.38],[.39,.38],[1,-.22],[1,-.9],
      [.56,-1],[.53,-.37],[0,-.22],[-.53,-.37],[-.56,-1]]
   profile(fork.map(([u,v])=>[x+r*u,y+r*v]),12.14,12.21,steel)
 }
 // The magnetic strip also holds a mallet and a row of insulated drivers.
 box(1.95,3.02,1.967,2.03,12.174,12.304,rust)
 for(let i=0;i<4;i++){
   const x=2.436+i*.154
   rod([x,1.56+.06*sin(i*4),12.137],[x,2.11,12.137],.019,steel,6)
   rod([x,1.99,12.137],[x,2.277,12.137],.054,i===2?red:ochre,7)
 }
 rod([2.11,1.416,12.185],[2.11,2.079,12.185],.052,copper)
 rod([1.917,2.084,12.19],[2.287,2.084,12.19],.092,iron,7)
 // A coil being rewound on a mandrel. The copper turns follow the core.
 for(const x of [3.61,4.2]){
   box(x-.129,x+.129,1.062,1.143,11.494,11.984,iron)
   rod([x,1.121,11.55],[x,1.362,11.73],.065,rust)
   rod([x,1.121,11.923],[x,1.362,11.73],.065,rust)
 }
 const turn=(x,u,r,c)=>rod([x,1.366,11.73],[u,1.366,11.73],r,c,12)
 turn(3.412,4.363,.071,steel)
 turn(3.677,4.132,.19,ink)
 for(let i=0;i<9;i++)turn(3.694+i*.048,3.733+i*.048,.224,i%2?copper:0xe28144)
 for(const x of [3.652,4.124])turn(x,x+.038,.259,iron)
 wire([3.71,1.37,11.511],[3.19,1.08,11.571],.117,.014)
 // Vice and screw handle set into the front lip.
 box(1.89,2.47,1.062,1.197,11.47,11.886,iron)
 box(1.93,2.417,1.187,1.303,11.268,11.89,teal)
 for(const z of [11.24,11.678]){
   box(1.985,2.362,1.226,1.429,z,z+.119,teal)
   box(1.947,2.404,1.416,1.471,z-.02,z+.127,steel)
 }
 rod([2.18,1.251,11.37],[2.18,1.251,11.068],.069,iron,8)
 rod([2.073,1.088,11.1],[2.301,1.439,11.1],.022,steel,6)
 // A pair of scavenged drive packs on the shelf below.
 for(const x of [2.51,4.34]){
   box(x-.46,x+.46,.233,.699,11.54,12.29,ink)
   box(x-.477,x+.477,.69,.767,11.53,12.3,x>3?rust:teal)
   for(const u of [x-.36,x+.36]){
     box(u-.04,u+.04,.249,.78,11.518,12.311,steel)
     rod([u,.77,11.681],[u,.861,11.681],.062,copper,7)
   }
   for(let j=0;j<3;j++)box(x-.23,x+.23,.357+.09*j,.392+.09*j,11.522,11.55,iron)
 }
 wire([1.63,2.68,12.32],[1.88,4.51,11.22],.32,.024)
}

// A battered test set on skids. The thick lead goes up to the battery
// terminals and a second one picks up the return from the chassis.
function tester({k,box,rod,solid,bounds,wire}){
 solid?.(...bounds(-2.38,-1.21,0,1.47,7.14,8.03))
 // The leads droop into the gap at shin height.
 solid?.(...bounds(-1.21,-.12,.27,.81,7.077,7.318),{cameraPass:true})
 if(!k)return
 for(const z of [7.25,7.91]){
   box(-2.424,-1.16,.018,.129,z-.076,z+.076,iron)
   for(const x of [-2.312,-1.291])rod([x,.106,z],[x,1.55,z],.046,steel,7)
   rod([-2.31,1.534,z],[-1.29,1.534,z],.049,steel,7)
 }
 box(-2.274,-1.334,.11,1.441,7.244,7.921,teal)
 box(-2.246,-1.357,.193,.769,7.213,7.26,ink)
 for(let i=0;i<6;i++)box(-2.202,-1.409,.251+i*.083,.282+i*.083,7.18,7.235,iron)
 box(-2.243,-1.369,.839,1.376,7.21,7.255,iron)
 for(const x of [-2.012,-1.603]){
   const c=x< -1.9?red:ink
   const pin=(y,a,b,r,tint)=>rod([x,y,a],[x,y,b],r,tint,12)
   pin(1.192,7.224,7.144,.153,ink)
   pin(1.192,7.144,7.121,.127,ivory)
   rod([x,1.145,7.114],[x+(x< -1.9?.075:-.041),1.243,7.114],.013,rust)
   pin(.932,7.22,7.13,.08,c)
   pin(.932,7.14,7.038,.047,ink)
   const end=x< -1.9?[-.196,1.917,7.4]:[-.196,1.81,7.4]
   wire([x,.932,7.038],end,.776,.031)
   rod(end,[end[0]+.14,end[1],end[2]],.045,x< -1.9?red:steel,7)
 }
 for(const x of [-2.17,-1.98,-1.79])box(x,x+.133,.779,.809,7.219,7.243,x===-1.98?0xff941f:ochre,x===-1.98?'lit':'iron')
}

function welder({k,solid,bounds,box,rod,wire}){
 // Oxy cutter on a hand truck. One hose returns to the bottle rack and
 // the torch hangs from the rear of the frame.
 solid?.(...bounds(-2.46,-1.29,0,1.99,11.56,12.29))
 box(-2.46,-1.29,.1,.26,11.56,12.29,iron)
 if(!k)return
 for(const x of [-2.18,-1.68]){
   const h=x< -2?1.85:1.42,c=x< -2?teal:red
   rod([x,.25,11.88],[x,h,11.88],.23,c,10)
   rod([x,h,11.88],[x,h+.097,11.88],.18,c,9)
   rod([x,h,11.88],[x,h+.27,11.88],.066,copper,7)
   rod([x,h-.27,11.88],[x,h-.17,11.88],.235,ivory,10)
   rod([x,h+.18,11.85],[x,h+.18,11.73],.107,iron,9)
   rod([x,h+.18,11.73],[x,h+.18,11.72],.079,ivory,9)
   rod([x,h+.18,11.713],[x+.038,h+.224,11.713],.012,ink)
   box(x-.038,x+.038,.26,1.86,12.17,12.244,iron)
   const side=x<-2?-1:1
   rod([x,.20,12.18],[x+.36*side,.20,12.18],.212,ink,9)
   rod([x+.36*side,.2,12.18],[x+.388*side,.2,12.18],.102,steel,8)
 }
 // Keep the handles connected to the trolley.
 box(-2.29,-1.55,1.82,1.9,12.15,12.26,iron)
 box(-2.41,-1.44,1.03,1.1,11.62,11.68,iron)
 wire([-2.18,2.03,11.83],[-1.68,1.59,11.84],1.41,.033)
 wire([-1.68,1.64,11.88],[-1.27,1.28,12.1],.99,.039)
 rod([-1.27,1.28,12.1],[-1.64,1.62,12.15],.048,ochre,7)
}

export function repairBay(a){
 fly(a)
 serviceLift(a)
 turbineCart(a)
 tester(a)
 toolBench(a)
 welder(a)
}
