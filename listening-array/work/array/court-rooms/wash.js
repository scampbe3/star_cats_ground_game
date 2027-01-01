import {conduit,rustEdge} from './structure.js'
import {spall} from '../spall.js'
import {turned} from '../court-props.js'

const {PI,sin,cos,abs,max}=Math
const mint=0x76a49b,bone=0xe0d8b9,blue=0x336774,ink=0x18222a,black=0x0a151a
const rust=0x94492c,tin=0x98a8a3,steel=0x46565d,brass=0xce8943

export function washingStation(solid,k){
 if(solid){
   solid(-2.56,-1.05,8,9.58,-253.59,-249.87)
   solid(-1.05,-.32,8.22,9.09,-251.76,-251.02,{cameraPass:true})
   solid(-.21,1.51,8,9.05,-253.8,-252.91,{cameraPass:true})
   solid(2.01,3.32,8,8.59,-253.61,-252.95,{cameraPass:true})
   return
 }
 if(!k)return
 const {slab,line,beam,face,mul}=k
 // Tile around the header, including patches where only the mortar remains.
 slab(-2.56,-2.512,8,10.67,-253.79,-249.83,0x665a4c,'wall')
 for(let j=0;j<12;j++)for(let i=0;i<8;i++){
   const t=(j*7+i*13+j*i*13)%29
   if(t===2||t===7||i===7&&j<4||i===6&&j===1)continue
   const z=-253.79+j*.33,y=8+i*.33
   slab(-2.514,-2.486,y,y+.32,z,z+.32,mul(i===5?blue:i>5?bone:mint,.63+t*.013),'prop')
 }
 slab(-2.48,-1.052,8,8.135,-253.59,-249.87,0x9e9882)
 slab(-1.06,-1.04,8.048,8.116,-253.57,-249.89,0x985e3d,'wall')
 for(let i=0;i<3;i++)machine(k,-250.56-i*1.17,i)
 // Supply branches turn out of the two original risers.
 for(const [z,x,y,c,tap] of [[-249.54,-2.29,9.86,steel,.62],[-249.11,-2.03,10.09,rust,.91]]){
   const feed=x===-2.29?[]:[[-2.29,y,z]]
   conduit(k,[...feed,[x,y,z],[x,y,-253.47],[x+.17,y,-253.64],
     [tap-.15,y,-253.64],[tap,y-.14,-253.64],[tap,9.37,-253.64]],.058,c)
   for(const u of [-250.23,-251.84,-253.15])beam([x,y,u],[x,y,u+.105],.082,tin,'iron',8)
 }
 for(const z of [-250.76,-251.93,-253.1]){
   line([[-2.29,9.86,z],[-2.1,9.83,z],[-2.02,9.66,z+.034],[-2.21,9.3,z+.092]],.031,ink,'iron',6)
   beam([-2.3,9.86,z],[-2.103,9.86,z],.054,brass,'iron',7,true)
 }
 // Suspended twin tube housing. One empty socket and its short return lead.
 for(const z of [-252.57,-250.69]){
   beam([-1.19,11,z],[-1.19,12.8,z],.017,steel)
   slab(-1.4,-.98,10.819,10.977,z-.042,z+.042,steel,'iron')
 }
 slab(-1.424,-.956,10.957,11.08,-252.66,-250.6,0x818677,'wall')
 beam([-1.235,10.88,-252.53],[-1.235,10.88,-250.73],.062,0xcaaf88,'lamp',8,true)
 line([[-1.09,10.95,-252.51],[-1.08,10.73,-252.36],[-1.06,10.71,-252.25],[-1.12,10.95,-252.14]],.014,ink)
 // Old support brackets and the torn lead where the shelf once ran.
 for(const z of [-252.9,-251.96,-250.17]){
   slab(-2.56,-2.49,10.97,11.67,z-.045,z+.045,steel,'wall')
   beam([-2.52,11.19,z],[-2.23,11.22,z],.035,rust)
 }
 line([[-2.49,11.23,-252.91],[-2.29,11.18,-252.64],[-2.27,10.82,-252.31],[-2.37,10.76,-251.63],[-2.29,11.22,-250.17]],.023,ink)
 basin(k)
 cart(k)
 // Rusty runoff and a grated floor drain between the row and the basin.
 for(let j=0;j<2;j++){
   const center=[-.39+.94*j,8.006+.003*j,-252.49-.33*j]
   const edge=Array.from({length:18},(_,i)=>{
     const a=i*PI/9,r=.75+.167*sin(i*33)+.105*cos(i*5)
     return [center[0]+r*cos(a),center[1],center[2]+r*.51*sin(a)]
   })
   for(let i=0;i<18;i++)face([center,edge[(i+1)%18],edge[i]],j?0x665748:0x524b43,'prop')
 }
 slab(.041,.55,8,8.016,-252.76,-252.27,ink,'iron')
 for(let j=0;j<7;j++)slab(.077,.515,8.016,8.024,-252.74+j*.065,-252.707+j*.065,steel,'iron')
 spall(k,-.21,8,-250.74,.79,.78,35,.182)
 spall(k,1.42,8,-252.34,.96,.62,23,.136,.09)
 spall(k,3.86,8,-253.09,.66,.49,19,.143)
}

// Front view uses -Z for horizontal, +Y for vertical and +X toward the aisle.
// Loft the actual opening from the square panel into a recessed steel drum.
function machine(k,z,index){
 const {slab,beam,line,face,mul}=k
 const c=[bone,mint,0xb97a4d][index],bare=index===2
 const at=(u,v,d=0)=>[-1.208+d,8.735+v,z-u]
 const box=(u,U,v,V,d,D,col,m='prop')=>slab(-1.208+d,-1.208+D,8.735+v,8.735+V,z-U,z-u,col,m)
 box(-.55,.55,-.6,-.527,-1.05,-.024,steel,'wall')
 box(-.55,.55,-.527,.785,-1.05,-.963,ink,'wall')
 for(const u of [-.55,.504])box(u,u+.046,-.527,.781,-.965,0,c,'wall')
 box(-.555,.555,.532,.781,-1.062,-.015,steel,'wall')
 box(-.568,.568,.78,.833,-1.074,.012,c,'wall')
 const N=24,ring=(p,r,d=0,square=false)=>Array.from({length:N},(_,i)=>{
   const a=i*2*PI/N,t=square?r/max(abs(cos(a)),abs(sin(a))):r
   return p(t*cos(a),t*sin(a),d)
 })
 const band=(a,b,color)=>{
   for(let i=0;i<N;i++){
     const j=(i+1)%N
     face([a[i],a[j],b[j],b[i]],color,'prop')
   }
 }
 function spin(p,rows){
   let prev
   for(const [r,d,color] of rows){
     const next=ring(p,r,d)
     if(prev)band(prev,next,color)
     prev=next
   }
 }
 if(!bare){
   band(ring(at,.535,0,true),ring(at,.415),c)
   box(-.54,.54,.544,.758,-.016,.018,blue,'wall')
   box(-.469,-.124,.595,.727,.018,.046,bone)
   box(-.436,-.163,.638,.68,.046,.059,steel)
   for(let i=0;i<3;i++)box(.011+i*.067,.049+i*.067,.642,.696,.018,.04,i===2?brass:mint)
   beam(at(.368,.652,.016),at(.368,.652,.093),.085,tin,'prop',10,true)
   beam(at(.36,.655,.096),at(.395,.704,.096),.01,black,'prop')
   rustEdge(k,(u,h)=>at(u-.523,h-.529,.004),1.045,912+index)
 }else{
   band(ring(at,.414,-.946),ring(at,.414,0),rust)
   for(const u of [-.485,.485]){
     beam(at(u,-.515),at(u,.539),.026,tin,'iron',6,true)
     line([at(u,.526),at(u*.54,.345),at(u*.78,.268)],.028,rust)
   }
   for(let j=0;j<4;j++)line([at(.45,.66),at(.28,.654-j*.02,.06),at(.18,.42-j*.049,.122),at(.24,.35-j*.058,.16)],.01,j%2?ink:rust)
   for(let j=0;j<3;j++)box(-.43+j*.148,-.33+j*.148,.568,.69,-.02,.02,j%2?rust:ink)
 }
 spin(at,[[.415,0],[.38,.027,bare?rust:tin],[.334,.028,steel],[.312,-.049,ink],[.371,-.147,tin],[.37,-.63,steel],[.328,-.674,tin]])
 face(ring(at,.33,-.675),0x293842,'prop')
 for(let j=0;j<8;j++){
   const a=j*PI/4,u=cos(a),v=sin(a)
   if(j%2)beam(at(u*.35,v*.35,-.16),at(u*.35,v*.35,-.632),.039,0x7a8985,'prop',5,true)
   for(let i=1;i<=3;i++)beam(at(u*i*.085,v*i*.085,-.68),at(u*i*.085,v*i*.085,-.662),.022,black,'prop',5,true)
 }
 if(bare)return
 // The center door hangs from one bent hinge. The other still holds
 // dark glass, with two oblique glints along its curved left edge.
 const door=index?(u,v,d)=>at(-.398+.357*(u+.391)+.931*d,v-.224*(u+.391),.092+.907*(u+.391)-.357*d):at
 box(-.471,-.355,-.092,.095,0,.109,steel)
 spin(door,[[.407,.049],[.413,.105,ink],[.383,.152,tin],[.317,.162,index?rust:bone],[.299,.104,steel],[.299,.049,ink],[.407,.049,steel]])
 if(!index){
   face(ring(door,.3,.111),0x203344,'prop')
   for(const u of [-.202,-.136]){
     const v=Math.sqrt(.29**2-u*u)
     face([door(u,-v*.45,.116),door(u+.039,-v*.68,.116),door(u+.16,v,.116),door(u+.087,v,.116)],0x52717a,'prop')
   }
 }
}

function basin(k){
 const {slab,beam,face}=k
 for(const x of [-.146,1.356]){
   slab(x,x+.094,8,8.81,-253.63,-253.04,steel,'wall')
   slab(x-.034,x+.126,8.006,8.12,-253.68,-252.99,rust,'iron')
 }
 // Deep porcelain trough, exposed waste trap, flaked enamel at the lip.
 slab(-.21,1.51,8.676,8.747,-253.73,-252.94,0x968c76)
 slab(-.21,1.51,8.747,9.12,-253.73,-253.61,bone)
 for(const x of [-.21,1.4])slab(x,x+.11,8.747,9.036,-253.61,-253.031,bone)
 slab(-.21,1.51,8.747,9.036,-253.031,-252.94,bone)
 slab(-.235,1.535,8.98,9.064,-253.047,-252.91,0xcac3a5,'wall')
 rustEdge(k,(u,h)=>[u-.18,8.751+h,-252.936],1.65,41)
 conduit(k,[[.63,8.68,-253.33],[.63,8.374,-253.33],[.63,8.298,-253.41],[.63,8.298,-253.52],[.63,8.451,-253.62],[.63,8.451,-253.8]],.057,steel)
 for(const x of [.62,.91]){
   conduit(k,[[x,9.37,-253.64],[x,9.37,-253.37],[x,9.31,-253.37]],.038,tin)
   beam([x-.086,9.419,-253.54],[x+.086,9.419,-253.54],.026,x>.7?rust:blue,'iron',6,true)
   beam([x,9.37,-253.54],[x,9.431,-253.54],.022,brass)
 }
 const spin=turned(k)
 for(const [x,c,h] of [[.082,mint,.297],[.277,brass,.211],[1.286,bone,.354]])
   spin(x,9.12,-253.668,.078,h,[[.91,0],[1,.37],[1,.65],[.51,.8],[.51,.9],[.57,.9],[.57,1]],
     [c,bone,c,c,ink,blue,blue],8,'prop')
}

function cart(k){
 const {slab,beam,line,face,mul}=k
 // Light wire hamper left against the vent wall on three castors.
 slab(2.076,3.27,8.137,8.179,-253.58,-253.02,steel,'iron')
 for(const x of [2.097,3.241])for(const z of [-253.49,-253.103]){
   if(x>3&&z<-253.4)continue
   beam([x,8.078,z-.04],[x,8.078,z+.04],.082,ink,'iron',8,true)
 }
 for(const y of [8.22,8.43,8.653]){
   line([[2.024,y,-253.586],[3.32,y,-253.586],[3.32,y,-252.979],[2.024,y,-252.979],[2.024,y,-253.586]],y>8.5?.026:.014,rust)
 }
 for(let i=0;i<=13;i++){
   const x=2.024+i*.0997
   line([[x,8.663,-253.586],[x,8.169,-253.536],[x,8.169,-253.024],[x+(i===10?.071:0),8.663,-252.979]],.013,tin)
 }
 for(const x of [2.024,3.32])for(let j=1;j<6;j++)beam([x,8.157,-253.59+.104*j],[x,8.659,-253.59+.104*j],.012,steel)
 // One striped sheet catches on the front rail, its split hem hanging loose.
 const cloth=(i,j)=>{
   const [z,h]=[[-253.47,8.23],[-253.126,8.37],[-253.028,8.697],[-252.958,8.698],[-252.88,8.46],[-252.859,8.209+.116*sin(i*4)]][j]
   return [2.127+i*.063+.024*sin(j*1.2),h+.017*sin(i*2)+(j===5&&i===8?.261:0),z+.036*sin(i*1.17+j*.67)]
 }
 for(let i=0;i<13;i++)for(let j=0;j<5;j++){
   const c=mul(i===2||i===4||i===11?0xcdb18c:0x9d5943,.89+.12*cos(i*3))
   const a=[cloth(i,j),cloth(i,j+1),cloth(i+1,j+1),cloth(i+1,j)]
   face(a,c,'cloth');face([...a].reverse(),c,'cloth')
 }
}
