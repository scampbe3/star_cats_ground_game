import {foreground} from './foreground.js'
import {maple} from './maple.js'
import {arcade} from './arcade.js'
import {stairCamp} from './stair-camp.js'
import {incline} from './incline.js'
import {cornerShop} from './corner-shop.js'

const pale=0xf2e8d1,bone=0xdbcdb4,shade=0x9b8d78,ink=0x1b2428,steel=0x35444a
const red=0xb7462a,oxide=0x7c4431,ochre=0xe3a756,black=0x121c22,cream=0xffe2a9
const {min,max,abs,sin,cos,ceil,PI}=Math
// A high gallery links the residential bridge to the old switch house.
// Its open underside forms a second arcade around the edge of the plaza.
export function cableway(solid,k,ivy,scene){
 const volume=(l,r,b,t,n,s,col=bone,mat='shell',flags)=>{
   solid?.(l,r,b,t,n,s,flags)
   k?.slab(l,r,b,t,n,s,col,mat)
 }
 function deck(l,r,y,n,s,b=y-.74){
   solid?.(l,r,b,y,n,s,{step:true})
   // Split the paving course from the body of the gallery instead of
   // drawing a second coplanar skin above the concrete.
   k?.slab(l,r,b,y-.14,n,s,bone)
   k?.slab(l,r,y-.14,y,n,s,0xc8baa4,'floor')
 }
 function rail(x,z,X,Z,h,H=h){
   const count=ceil(Math.hypot(X-x,Z-z)/2.15)
   if(h===H)solid?.(min(x,X)-.074,max(x,X)+.074,h,h+1.1,min(z,Z)-.074,max(z,Z)+.074,{cameraPass:true,step:true})
   if(!k)return
   const pt=(f,d)=>[x+(X-x)*f,h+(H-h)*f+d,z+(Z-z)*f]
   for(const [dy,r,c] of [[1.06,.068,ochre],[.43,.042,oxide],[.06,.074,steel]])k.beam(pt(0,dy),pt(1,dy),r,c)
   for(let j=0;j<=count;j++)k.beam(pt(j/count,0),pt(j/count,1.05),.066,oxide)
 }
 function flight(x,w,z,y,N,dir,open=false,cheek=shade,finish='shell'){
   const guard=incline('z',z,z+dir*N*.5,y+1.23,y+N*.2+1.23)
   for(let i=0;i<N;i++){
     const a=z+i*.5*dir,b=a+.5*dir,h=y+i*.2+.2
     const l=x-w,r=x+w,n=min(a,b),s=max(a,b)
     solid?.(l,r,open?h-.91:3.98,h,n,s,{step:true})
     // Only the tread and exposed riser are visible. The old nosing
     // shared its top triangles with the tread at every step.
     if(k){
       k.face([[l,h,s],[r,h,s],[r,h,n],[l,h,n]],i%3?bone:pale,'floor')
       const p=dir>0?r:l,q=dir>0?l:r
       k.face([[p,h-.2,a],[q,h-.2,a],[q,h-.045,a],[p,h-.045,a]],shade,'wall')
       k.face([[p,h-.045,a],[q,h-.045,a],[q,h,a],[p,h,a]],steel,'iron')
     }
     for(const l of [x-w-.21,x+w]){
       volume(l,l+.21,open&&l<x?h-.91:4,h+.16,min(a,b),max(a,b),cheek,finish)
       solid?.(l,l+.21,h+.16,h+1.23,min(a,b),max(a,b),guard)
     }
   }
   for(const dx of [-w-.105,w+.105])rail(x+dx,z,x+dx,z+dir*N*.5,y+.12,y+N*.2+.12)
   // The return flight spans an open room. Its western cheek stops at
   // the soffit. Return the east side into the shuttered facade so
   // there is no open slot behind the rain collector.
   if(open){
     const l=x-w,r=x+w,s=z+.5*N,H=y+.2*N
     k?.face([[l,y-.71,z],[r,y-.71,z],[r,H-.71,s],[l,H-.71,s]],shade)
     volume(r-.23,35,4,H-.74,s,s+.22,shade)
     for(let i=0;i<N;i+=6){
       const h=y+.2*i-.71,a=z+i*.5
       k?.slab(l,r,h-.16,h+.06,a,a+.22,steel,'wall')
       solid?.(l,r,h-.16,h+.06,a,a+.22)
     }
   }
 }
 k?.group('cablePlaza')
 // The terrace continues to the west seawall. Leave the sightline
 // down the middle of the deck clear all the way to the waterfalls.
 const intakeZ=-245.6
 deck(-44,-6,8,-258,-250,3.95)
 deck(-44,-31,8,-250,intakeZ,3.95)
 deck(-31,-28,8,-250,-248,3.95)
 deck(-6,44,8,-258,-240,3.95)
 deck(18,25,14,-225,-189)
 deck(25,34,14,-225,-219)
 flight(-18,4.25,-240,4,20,-1)
 // The north flight meets the bluff path at the exact datum of the
 // lower court. Its cheeks continue into the two short rail returns.
 // Continue the same pale panels as the west quay below Cell Swap.
 const quayTile=0xe5d6be
 flight(-20,2.3,-268,4,20,1,false,quayTile,'floor')
 volume(-22.51,-17.49,-16,4,-268,-258,quayTile,'floor')
 for(const x of [-22.405,-17.595]){
   rail(x,-258,x,-257.73,8)
   // Keep the fall barrier on the sea side of the walkable handrail.
   const edge=x< -20?-23.02:-16.98
   solid?.(edge-.08,edge+.08,-16,14,-268,-258,{safety:true})
 }
 flight(20,3.38,-230,4,20,-1)
 flight(30,2.7,-240,8,30,1,true)
 foreground(()=>stairCamp(solid,k))
 k?.group('cablePlaza')
 for(const [x,z,X,Z,y] of [
   [-43.8,-249.6,-43.8,-257.73,8],[-43.8,-257.73,-22.405,-257.73,8],
   [-28.1,-248,-28.1,-250.15,8],
   [-17.595,-257.73,-6,-257.73,8],[-28,-250.15,-22.43,-250.15,8],[-13.57,-250.15,-11.85,-250.15,8],
   [-9.05,-250.15,-6,-250.15,8],[43.8,-245,43.8,-240.19,8],
   [-6,-257.73,-3,-257.73,8],[-5.88,-250,-5.88,-240.19,8],[-5.88,-240.19,16.5,-240.19,8],
   [23.5,-240.19,27.18,-240.19,8],[32.85,-240.19,43.8,-240.19,8],
   [18.14,-189,18.14,-224.85,14],[24.86,-189,24.86,-219.14,14],[24.86,-219.14,33.9,-219.14,14],
   [18.14,-224.85,27.19,-224.85,14],[32.81,-224.85,33.9,-224.85,14],[33.9,-219.14,33.9,-224.85,14]
 ])rail(x,z,X,Z,y)
 // North flight, rear plant rooms, stair towers, high corner office.
 cornerShop(solid,k,ivy,deck,rail,volume)
 volume(-31,-28,4,12,-248,-229,steel,'wall')
 volume(-29,-24,4,12,-229,-225,bone)
 volume(-3,14,8,27.3,-258,-248,steel,'wall')
 volume(14,19,8,33,-258,-245,ink,'wall')
 volume(19,32.8,8,23.5,-258,-248,steel,'wall')
 volume(33,44,8,29,-258,-245,shade,'wall')
 volume(35,44,4,24,-230,-189,steel,'wall')
 volume(32,35,4,31,-215,-208,ink,'wall')
 volume(36,44,4,29,-240,-230,ink,'wall')
 solid?.(35.65,44,8,12.48,-240.48,-240)
 solid?.(35.39,36,4,20,-239.8,-230.1)
 for(const x of [23.54,32.29])solid?.(x,x+.36,8,12.4,-248,-245.6)
 for(const z of [-226,-219.88,-204.55,-198.66,-192.65])solid?.(34.54,35,4,12,z-2.8,z+2.8)
 solid?.(31.05,32,4,30,-215.1,-208.5)
 solid?.(13.06,19.12,8,28,-245,-244.38)
 solid?.(-28,-27.54,4,10.5,-248,-229)
 solid?.(-24,-23.55,4,11.7,-229,-225)
 solid?.(-28.99,-24.01,4,11.7,-225,-224.55)
 foreground(()=>{
   for(const x of [1,12.6])volume(x,x+1,8,23,-242,-240.8,pale)
   for(const z of [-219.7,-205.7,-192.5]){
     for(const x of [18.48,23.47])volume(x,x+1.02,4,13.26,z,z+1.3,pale)
   }
   for(const x of [4,15.2])for(const z of [-239.4,-233.6])volume(x-.07,x+.07,4,8.55,z-.07,z+.07,oxide,'iron')
   for(const [x,z,w,d,h] of [[6,-237.8,2.73,1.24,.79],[10,-238.8,3.3,1.13,.94],[13,-235.8,1.6,1.6,.86],[2.1,-237,1.28,1.52,1.39],[3.4,-235.3,1.65,1.34,.65],[14.2,-233.7,1.8,.65,.94]])
     solid?.(x-w/2,x+w/2,4,4+h,z-d/2,z+d/2,{noClimb:false})
 })
 solid?.(-.53,.53,4,7.4,-230.5,-229.5,{tree:true})
 // Match both landings exactly. Sampling at mid-tread limits the error
 // between the inclined panel and boot contacts to five centimetres.
 for(let j=0;j<40;j++)solid?.(-11.8,-9.1,3.92,7.95-j*.1,-250+j*.3,-250+(j+1)*.3,{step:true})
 // Crew access under the transformer gallery. The lowest conductor
 // hangs below head height. Follow its actual catenary with short spans.
 const loop=(h,j,t)=>[h===25.3?23+t*9:5+t*9,h-.22*(1-t)-4*t*(1-t)*(.82+j*.63),-245.58]
 if(solid)for(let j=0;j<3;j++){
   const r=.052+j*.013
   for(let i=0;i<18;i++){
     const [x,y,z]=loop(11.56,j,i/18),[X,Y]=loop(11.56,j,(i+1)/18)
     solid(x-r,X+r,min(y,Y)-r,max(y,Y)+r,z-r,z+r,{noClimb:true})
   }
 }
 if(solid)foreground(()=>arcade(solid))
 if(!k)return
 const {group,slab,face,beam,line,mul}=k
 let seed=544
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const both=(q,c,m='iron')=>{face(q,c,m);face([...q].reverse(),c,m)}
 const cable=(a,b,sag,r=.05,c=black)=>{
   const pts=[]
   for(let i=0;i<=10;i++){
     const t=i/10
     pts.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*t*(1-t)*sag,a[2]+(b[2]-a[2])*t])
   }
   line(pts,r,c)
 }
 // The two plant rooms seen from below the ridge share a deep lintel
 // and louvred air intakes. Keep the silhouette of the stair tower clear.
 for(const [x,w,h,n] of [[19.84,12.14,22.62,5],[-1.75,14.44,26.4,6]]){
   slab(x-.35,x+w+.35,h-.07,h+.35,-258.68,-257.96,shade)
   slab(x,x+w,h-2.66,h-.07,-258.12,-257.98,black,'iron')
   for(let i=0;i<n;i++){
     const l=x+i*w/n,r=l+w/n
     slab(l+.08,r-.08,h-2.51,h-.21,-258.15,-258.11,i%3?0x476067:0x36494d,'iron')
     for(let j=0;j<3;j++){
       const y=h-.78-j*.55
       slab(l,r,y,y+.12,-258.42,-258.13,0x19272c,'iron')
     }
     slab(l-.085,l+.085,h-2.78,h-.07,-258.48,-258,steel,'iron')
   }
   slab(x-.12,x+w+.12,h-2.88,h-2.66,-258.49,-258,oxide,'iron')
 }
 // Rainwater leaders turn into the service chase just below the coping.
 for(const x of [17.52,18.14]){
   line([[x,9.72,-257.91],[x,10,-258.32],[x,30.8,-258.32],[x,31.08,-257.91]],.14,oxide)
   for(let y=13;y<=30;y+=4)slab(x-.2,x+.2,y,y+.2,-258.52,-257.98,shade,'iron')
 }
 slab(34.22,43.7,24.6,26.3,-258.13,-257.99,ink,'iron')
 for(let i=0;i<=8;i++)slab(34.2+i*1.17,34.36+i*1.17,24.46,26.43,-258.32,-258,shade)
 slab(34.04,43.9,26.3,26.68,-258.59,-258,bone)
 ivy.push([21.15,22.96,-258.73,2.23,3.66,'x',0,-1],
   [30.46,22.96,-258.73,1.34,1.92,'x',0,-1],[35.93,26.69,-258.65,1.97,3.15,'x',0,-1])
 // The old intake's parapet continues above the shop.
 slab(-44,-31,14.45,14.79,intakeZ-.12,intakeZ+.04,red)
 slab(-44,-31,15.69,16.12,intakeZ-.37,intakeZ+.19,bone)
 for(const [x,w,h] of [[-42.9,1.64,3.32],[-39.3,2.2,1.64],[-33.45,2.96,2.37]])
   ivy.push([x,16.1,intakeZ-.41,w,h,'x',0,-1])
 // The bottom of the staircase and the back of the terrace can now
 // be seen from the island. Carry the bands over both exposed flanks.
 for(const x of [-22.51,-17.49]){
   for(const y of [1.54,3.39])slab(x-.07,x+.07,y,y+.28,-267.94,-257.98,y>3?red:steel,'wall')
   for(const z of [-266.9,-262.8,-259])slab(x-.22,x+.22,-15.8,2.88,z-.45,z+.45,bone)
 }
 // Roots in the upper seams and a small patch below the salt-stained band.
 ivy.push([-22.55,5.46,-264.35,1.64,4.73,'z',0,-1,{seed:26501}],
   [-22.54,6.96,-260.3,1.08,3.36,'z',0,-1,{seed:26502}],
   [-22.58,1.68,-261.41,1.03,2.53,'z',0,-1,{seed:26503}],
   [-22.54,-3.27,-264.67,1.04,1.54,'z',0,-1,{seed:26504,creep:true}])
 for(const [l,r] of [[-44,-22.51],[-17.49,-3]]){
   slab(l,r,7.11,7.46,-258.09,-257.94,oxide,'wall')
   slab(l,r,3.68,4.16,-258.15,-257.91,steel,'wall')
   for(let x=l+.56;x<r-.61;x+=4.12){
     slab(x-.39,x+.39,-15.5,6.85,-258.39,-257.97,shade)
     beam([x,6.92,-258.33],[x,4.48,-258.33],.173,steel)
   }
 }
 for(let j=-3;j<=3;j++){
   const a=-20+j*.56
   face([[a-.23,8.018,-257.51],[a+.13,8.018,-257.51],[a+.31,8.018,-257.8],[a-.05,8.018,-257.8]],ochre,'wall')
 }
 // Warped girders, broad side returns, corroded sockets.
 for(const x of [-11.78,-9.12])beam([x,7.92,-250],[x,3.92,-238],.21,steel)
 const top=[[-11.8,8,-250],[-9.1,8,-250],[-9.1,4,-238],[-11.8,4,-238]]
 const low=top.map(([x,y,z])=>[x,y-.74,z])
 face(top.slice().reverse(),pale,'floor')
 face(low,shade,'wall')
 for(let i=0;i<4;i++)face([top[i],top[(i+1)%4],low[(i+1)%4],low[i]],shade,'wall')
 for(const x of [-11.71,-9.19])for(const t of [.08,.19,.56,.66,.79,.92]){
   const end=t+.055
   beam([x,8.053-4*t,-250+12*t],[x,8.053-4*end,-250+12*end],.068,ochre)
 }
 for(let j=0;j<29;j++){
   const x=(j%2?-12.17:-8.73)+(rand()-.5)*.48,z=-237.6+(rand()-.45)*2,r=.1+rand()*.42
   const a=[x-r,4,z-r],b=[x+r,4,z-r],c=[x,4,z+r],d=[x-.26*r,4+r,z]
   for(const f of [[a,b,d],[b,c,d],[c,a,d]])face(f,bone)
 }
 // Facade modules also turn around the pier into the back passage.
 // Setbacks alternate with opaque, fractured ribbon glazing.
 function bay(x,z,y,w,h,depth,dir=0){
   const point=(u,v,d)=>dir===0?[x+u,y+v,z+d]:dir===1?[x-d,y+v,z+u]:dir===2?[x+d,y+v,z-u]:[x-u,y+v,z-d]
   const block=(a,b,c,d,e,f,color,m)=>{
     const p=point(a,c,e),q=point(b,d,f)
     slab(min(p[0],q[0]),max(p[0],q[0]),y+c,y+d,min(p[2],q[2]),max(p[2],q[2]),color,m)
   }
   const panel=(pts,d,c,m='iron',ix)=>face(pts.map(([u,v])=>point(u,v,d)),c,m,ix)
   const base=h*.323,cap=h*.716
   block(.89,w-.89,base,cap,-depth+.06,-.41,ink,'wall')
   block(0,w,0,base,-depth,0,pale)
   block(0,w,cap,h,-depth,0,bone)
   block(0,.89,base,cap,-depth,0,pale)
   block(w-.89,w,base,cap,-depth,0,pale)
   block(.89,w-.89,base,base+.079,-.41,.049,oxide,'iron')
   for(let i=0;i<=2;i++)block(.025,w-.025,-.09,0,-depth+.04+i*depth*.34,-depth+i*depth*.34+.17,steel,'iron')
   const n=Math.round(w/1.86),step=(w-1.78)/n
   for(let i=0;i<n;i++){
     const a=.89+i*step,b=a+step
     block(a,a+.074,base+.079,cap,-.41,-.052,shade,'iron')
     const y0=base+.2+rand()*.47,y1=cap-rand()*.6
     const c=mul(0x426175,.52+rand()*.74)
     if(rand()<.67){
       // Triangulate along the fracture. A fan from the first corner
       // crosses itself when the far glass shard drops below its lip.
       panel([[a,base],[b,base],[b,y1],[a+.73*step,y0],[a+.62*step,y0+.14],[a+.42*step,y0-.14],[a,y0+.22]],-.23,c,'iron',[[0,1,5],[0,5,6],[1,2,3],[1,3,5],[3,4,5]])
       panel([[a,y0+.22],[a+.42*step,y0-.14],[a+.41*step,y0-.085],[a,y0+.28]],-.211,0xcbd4ce)
       panel([[a,cap],[a,y1],[a+.3*step,cap-.16],[a+.44*step,cap]],-.226,mul(c,1.3))
     }else{
       panel([[a,base],[b,base],[b,cap],[a,cap]],-.235,c)
       panel([[a+.22,base],[a+.46,base],[b,cap],[b-.28,cap]],-.196,mul(c,1.39))
     }
   }
   for(let i=0;i<7;i++){
     const a=.32+rand()*(w-.64),d=.19+rand()*.89
     panel([[a,h-d],[a+.124,h-d*.65],[a+.29,h],[a+.1,h]],.024,0x9a7254,'wall')
   }
   if(dir===3){
     ivy.push([x-w*.64,y+h,z-.04,1.94,2.4,'x',0,-1])
   }else if(dir!==1){
     const [a,b,c]=point(w*.77,h,.015)
     ivy.push([a,b,c,2.68,2.8+rand()*3,dir?'z':'x',0,1])
   }else{
     ivy.push([x-.04,y+h,z+w*.29,2.2,3.5,'z',0,-1])
   }
 }
 group('cableBlocks')
 // A shallow ventilation hood marks the turn onto the cliff stair.
 // The paired conduits tuck under the cap and return round the corner.
 slab(-3.16,-2.94,11.96,14.48,-255.21,-250.49,black,'wall')
 for(let i=0;i<6;i++){
   const h=12.19+i*.337
   slab(-3.29,-3.15,h,h+.115,-255.06,-250.65,i===1?oxide:0x536465,'iron')
 }
 slab(-3.63,-2.96,14.42,14.74,-255.59,-250.13,bone)
 slab(-3.68,-3.61,14.51,14.64,-255.55,-250.21,red)
 for(let j=0;j<2;j++){
   const z=-257.51+.44*j,x=-3.23-.07*j
   line([[x,8,z],[x,17.43-j*.63,z],[x,18.14-j*.63,z+.74],[x,23.51,z+.74],[-2.96,23.82,z+.74]],.122,j?shade:oxide,'iron',8)
   for(const h of [8.45,11.17,15.66,20.07,23.17])
     beam([x,h,h>18?z+.74:z],[x,h+.16,h>18?z+.74:z],.157,ochre,'iron',8)
 }
 // The window bays project from this elevation. Plant their exposed
 // returns too, so the growth reads coming up either flight.
 ivy.push([-3.63,14.76,-253.93,2.24,3.49,'z',0,-1],
   [-3.63,14.74,-251.1,1.03,1.62,'z',0,-1],
   [-4.02,27.45,-253.97,1.79,5.13,'z',0,-1],
   [-4.6,18.78,-247.54,1.96,3.72,'z',0,-1],
   [-4.6,18.78,-242.5,2.76,2.41,'z',0,-1],
   [-2.25,26.49,-246.21,1.27,2.45,'z',0,-1])
 slab(-39,-33,16,19,intakeZ,-228.07,steel,'wall')
 slab(-4,1,24,27.45,-255,-247.91,bone)
 bay(-29,-225,11.91,17,4.6,7.3,2)
 bay(-30,-228,17,14.6,4.14,7,2)
 bay(-43,-222.94,11.6,11.4,4.52,3)
 bay(-4.6,-239.64,12.85,19.62,5.92,9)
 bay(-2.23,-241.27,21.1,16.59,5.38,7.2)
 bay(1.1,-246.7,27.2,12.97,3.84,9)
 bay(20.1,-244.37,12.4,13.3,5.11,5.5)
 bay(18.6,-241.6,20.2,16.2,5.06,8)
 bay(32.5,-244.9,26.8,11.59,4.71,8.5)
 bay(28.5,-209.3,15.2,17,5.8,8,1)
 bay(30,-206,23,16.4,5.2,7,1)
 bay(26.7,-227.7,21.4,18.6,5.7,9.6,1)
 bay(30.7,-226.77,29,17.25,4.86,7,1)
 bay(32.5,-206,19.66,11.59,4.52,6)
 // Former relay house above the sea overlook. Return the folded window
 // hoods around its corner so the tower also reads from the descending run.
 for(const y of [12.53,19.17,25.09]){
   bay(43.91,-240.83,y,7.79,3.97,2.64,3)
   bay(35.3,-239.59,y-.55,8.92,4.56,2.41,1)
 }
 slab(35.68,43.86,8,12.52,-240.17,-239.95,bone)
 slab(35.57,43.94,12.11,12.44,-240.67,-239.91,shade)
 for(const x of [36.16,39.92]){
   slab(x,x+3.42,8,11.88,-240.29,-240.17,steel,'wall')
   slab(x+.16,x+3.26,8.13,11.22,-240.36,-240.29,ink,'wall')
   for(let i=0;i<9;i++){
     const h=8.23+i*.32
     slab(x+.2,x+3.22,h,h+.24,-240.43,-240.36,i===5?red:steel,'iron')
   }
   slab(x+1,x+2.42,11.49,11.56,-240.33,-240.29,ochre,'lamp')
 }
 for(const x of [35.86,39.74,43.68]){
   slab(x-.12,x+.12,8.66,12.11,-240.55,-240.17,oxide)
   slab(x-.15,x+.15,8,8.66,-240.61,-240.18,shade)
 }
 for(const z of [-238.94,-238.49,-230.74]){
   beam([35.67,6,z],[35.67,29,z],.188,z===-238.49?red:steel,'wall',6)
   for(let y=8.18;y<29;y+=3.26)beam([35.67,y,z],[35.67,y+.16,z],.238,shade,'iron',6)
 }
 for(const h of [10.91,17.17,23.53]){
   slab(35.62,36.12,h,h+.18,-239.95,-230.03,red)
   slab(35.64,43.96,h,h+.18,-240.27,-239.96,red)
 }
 slab(35.66,36.02,5.35,10.26,-237.75,-231.75,steel,'wall')
 for(let i=0;i<11;i++){
   const h=5.6+i*.39
   slab(35.5,35.66,h,h+.116,-237.5,-232,shade)
 }
 ivy.push([35.47,16.51,-233.15,1.53,3.08,'z',0,-1])
 // Junction mast and shuttered service portals below the take-up frame.
 for(const z of [-247.8,-242.2,-236.6,-231]){
   slab(-28,-27.84,4,11.2,z-.15,z+.16,shade)
   slab(-27.83,-27.67,4,10.16,z-.14,z+.13,oxide)
   if(z>-234)continue
   slab(-28,-27.94,4,8.37,z+.31,z+5.29,black,'wall')
   slab(-27.94,-27.86,4,7.92,z+.56,z+5.04,0x475558,'wall')
   for(let j=0;j<7;j++)slab(-27.86,-27.79,4.42+j*.49,4.51+j*.49,z+.56,z+5.04,j===3?red:steel,'iron')
   slab(-27.94,-27.8,8.07,8.14,z+1.8,z+3.8,ochre,'lamp')
 }
 for(const x of [-28.73,-27.91,-26.02,-25.62]){
   beam([x,4,-224.8],[x,12.18,-224.8],.128,x<-27?oxide:steel,'wall',6)
   for(const y of [4.9,7.24,10.6])beam([x,y,-224.8],[x,y+.2,-224.8],.163,ink,'iron',6)
 }
 slab(-28.87,-24.38,5.39,6.13,-225,-224.91,red,'wall')
 slab(-27.2,-26.16,7.85,9.24,-225,-224.69,steel,'wall')
 for(const h of [7.96,8.18,8.4])slab(-27.1,-26.28,h,h+.075,-224.69,-224.67,ochre,'iron')
 line([[-27,8.17,-224.8],[-27,7.6,-224.8],[-26.66,7.22,-224.8],[-26.66,4,-224.8]],.093,black)
 slab(-24,-23.78,5.14,10.32,-228.8,-225.25,steel,'wall')
 for(let i=0;i<10;i++)slab(-23.78,-23.64,5.38+.49*i,5.51+.49*i,-228.67,-225.41,shade)
 slab(-24,-23.57,10.32,10.54,-228.91,-225.09,oxide,'wall')
 for(const [x,y,z,w,h] of [[2,13.11,-239.63,3.5,3.5],[12,13.24,-239.63,3.1,2],
    [16,7.99,-239.96,1.5,2.7],[-8,8,-249.98,2.9,2.36],[-27.6,12,-224.97,2.3,3.2]]){
   ivy.push([x,y,z,w,h,'x',0,1])
 }
 // Offsets above the ducts form an artificial skyline with lift shafts.
 for(const [x,z,w,h] of [[-2.2,-247.8,3,29],[14.2,-244.8,4.25,34],[33.6,-244.8,2.6,31]]){
   slab(x,x+w,8,h,z-.42,z,steel,'wall')
   for(let j=0;j<4;j++){
     const a=x+w*j*.319
     slab(a,a+.12,8,h,z,z+.21,j%2?shade:steel,'iron')
   }
   for(let v=8;v<h-1;v+=3.21){
     const top=min(h,v+3.14)
     face([[x,v+.24,z+.053],[x+w,v+.24,z+.053],[x+w,top,z+.053],[x,top,z+.053]],0x496274,'wall')
     slab(x-.024,x+w+.024,v,v+.24,z-.037,z+.31,0x88745c)
     for(const j of [1,2]){
       const t=x+j*w/3
       face([[t,v+.24,z+.093],[t+.042,v+.24,z+.093],[t+.042,top,z+.093],[t,top,z+.093]],ink,'iron')
     }
   }
   for(const d of [.28,.68]){
     const a=x+w+d
     beam([a,8,z+.14],[a,h-.42,z+.14],.22,red,'wall',6)
     for(let v=10;v<h;v+=4.9)beam([a,v,z+.14],[a,v+.2,z+.14],.279,steel,'iron',6)
   }
   slab(x-.41,x+w+.18,h,h+.39,z-4,z+.49,bone)
   beam([x+.48,h,z-1.36],[x+.48,h+4.69,z-1.36],.097,ink)
 }
 for(const h of [11.56,19.1,25.3]){
   const x=h===25.3?23:5
   for(const z of [-247,-245.4])slab(x,x+11,h-.26,h-.14,z,z+.18,oxide,'iron')
   slab(x,x+11,h-.14,h,-247.99,-245.38,steel,'wall')
   rail(x,-245.43,x+11,-245.43,h)
   for(let j=0;j<3;j++)line(Array.from({length:19},(_,i)=>loop(h,j,i/18)),.052+j*.013,black)
 }
 // Former power transfer lines expose the strata between the towers.
 for(let i=0;i<3;i++){
   const z=-243.8-.24*i,h=18.72+i*.19
   line([[12,h+2,-246],[12,h+.4,z-.5],[12.5,h,z],[18,h,z],[20,h+1,z],[20,h+5,z]],.127,i?steel:oxide,'wall',6)
 }
 for(const z of [-209,-212.6,-215.08]){
   slab(31.3,32,4,30,z,z+.38,shade)
   beam([31.23,4,z+.2],[31.23,30,z+.2],.26,red,'wall',6)
 }
 // Shuttered transfer bays below the residential galleries. Leave the
 // service lane between the ramp and the supports at its full width.
 for(const z of [-226,-219.88,-204.55,-198.66,-192.65]){
   slab(34.82,35,4,11.65,z-2.53,z+2.53,black,'wall')
   slab(34.7,34.82,4,10.65,z-2.24,z+2.24,0x677375,'wall')
   for(let i=0;i<10;i++){
     const y=4.48+i*.596
     slab(34.62,34.7,y,y+.092,z-2.24,z+2.24,i===3||i===4?red:steel,'iron')
   }
   for(const s of [-1,1]){
     const a=z+2.63*s
     slab(34.42,35.06,4,14.24,a-.18,a+.18,bone)
     slab(34.38,34.42,4.67,5.39,a-.18,a+.18,red,'wall')
   }
   slab(34.38,35.04,11.66,12.23,z-2.86,z+2.86,pale)
   slab(34.77,34.82,10.99,11.11,z-1.24,z+1.24,0xd4965b,'lamp')
   for(const h of [14.6,15.08])beam([34.91,h,z-2.97],[34.91,h,z+2.97],.18,oxide,'wall',6)
 }
 for(const y of [5.28,10.12,15.46]){
   slab(35.26,43.7,y,y+3.84,-189,-188.95,bone)
   slab(35.84,43.1,y+1.2,y+2.94,-188.95,-188.85,ink,'wall')
   for(let i=0;i<6;i++){
     const x=35.99+i*1.18
     slab(x,x+1.09,y+1.33,y+2.77,-188.85,-188.81,i%4?0x42606b:steel,'iron')
   }
   slab(35.13,43.97,y+3.84,y+4.06,-189,-188.59,shade)
 }
 // Tall flank fins visually pin the eastern projection to the court.
 for(const x of [23.54,32.29]){
   slab(x,x+.36,8,13,-248,-245.6,shade)
   beam([x+.18,10.58,-245.6],[x+.18,12.46,-244.44],.21,oxide)
 }
 for(const [x,z,h] of [[-36,-240,19],[-36,-234,19],[7,-252,31.04],[26,-249,25.3],[37,-250,31.5],[38,-208,24],[36,-218,29]]){
   slab(x-2,x+2,h,h+1.66,z-1.9,z+1.9,shade,'wall')
   for(let i=0;i<5;i++)slab(x-1.67,x+1.67,h+.21+i*.27,h+.38+i*.27,z+1.9,z+2,steel,'iron')
   for(let i=0;i<3;i++){
     const a=x-1.4+i
     beam([a,h,z],[a,h+3+rand()*3,z],.072,ink)
   }
 }
 // Broken tracking mirrors, each facet tilted to the morning sun.
 for(const [x,z,y] of [[3.5,-248,31.1],[22,-250,25.32]]){
   beam([x,y,z],[x,y+3.1,z],.23,steel)
   const p=(u,v)=>[x+u,y+3.46+v,z-v*.74+u*u*.11]
   for(let i=-4;i<4;i++)for(let j=-2;j<2;j++){
     if(i*i+j*j>17||rand()<.26)continue
     const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1)
     both([a,b,c,d],rand()<.6?0x84a2ab:0x627c8b,'wall')
     line([a,b,c],.04,ink)
   }
 }
 // Split service arcade facing the court, its red trim carried across
 // the upper bridge. A narrow strip of ochre marks each stair mouth.
 group('cablePlaza')
 for(const x of [18,24.85]){
   slab(x-.044,x+.194,13.33,13.54,-225.04,-188.96,red,'wall')
   for(const z of [-219,-205,-192]){
     for(const s of [-1,1]){
       const dx=x<20?1:-1
       beam([x+dx,11.16,z],[x+dx,13.24,z+2.8*s],.224,steel,'wall')
     }
   }
 }
 for(const [x,z,w] of [[20,-229.77,3.38],[-18,-239.77,4.25],[30,-224.74,2.7]]){
   const y=x===30?14.018:4.021
   for(let j=-4;j<=4;j++){
     const u=x+w*j/4.7
     face([[u-.22,y,z+.27],[u+.14,y,z+.27],[u+.33,y,z],[u-.03,y,z]],ochre,'wall')
   }
 }
 group('cableTrees')
 maple(k,0,4,-230,6.72,351)
 group('cablePlaza')
 for(let i=0;i<111;i++){
   const t=rand()*PI*2,r=1+rand()*6.8,x=sin(t)*r,z=-230+cos(t)*r*.61,w=.06+rand()*.12
   face([[x-w,4.023,z],[x,4.047,z+w],[x+w,4.025,z],[x,4.028,z-w*.81]],rand()<.6?0xb32919:0xea5231,'iron')
 }
 banner(k,cable,rand,both)
 foreground(()=>{
   camp(k,rand,both,cable)
   arcade(null,k,ivy)
 })
}

// The car is long gone. Counterweights, pylons and the torn route flag
// still mark the crossing, framing the view out through the north break.
function banner({slab,beam,line,group,mul},cable,r,both){
 group('cableRigging')
 const mast=-26.5,z=-227.3
 for(const x of [mast-1.6,mast+.4]){
   for(const t of [z-1,z+1])beam([x,12,t],[x,21.44,t],.198,oxide,'wall')
   for(let j=0;j<4;j++)beam([x,12+2.25*j,z+(j%2?1:-1)],[x,14.25+2.25*j,z+(j%2?-1:1)],.128,steel,'wall')
   slab(x-.16,x+.16,19.07,19.42,z-1.54,z+1.52,ink)
 }
 for(const t of [z-1,z+1]){
   for(const y of [19.52,21.05]){
     slab(-32,-12.25,y+.068,y+.2,t-.12,t+.12,steel,'wall')
     slab(-32,-12.21,y,y+.068,t-.21,t+.21,red,'wall')
   }
   for(let i=0;i<=12;i++){
     const x=-31.82+i*1.48
     beam([x,i%2?21.05:19.62,t],[x+1.48,i%2?19.62:21.05,t],.117,oxide,'wall')
     beam([x,19.58,t],[x,21.14,t],.055,black)
     if(t<z)beam([x,19.55,t],[x,19.55,t+2],.092,steel)
   }
 }
 beam([14.95,28.9,-245.5],[14.95,28.9,-244.03],.125,oxide)
 for(let j=0;j<3;j++){
   const t=z+j*.48-.61
   cable([-12.4,20.64,t],[14.95,28.9,-245+j*.46],2.21+j*.42,.047+j*.018)
   slab(-12.92,-12.31,19.32,21.35,t-.14,t+.14,steel)
   cable([-28,18.2,t+2],[-19.6+j*1.03,19.47,t+.31],j===0?9.2:3.5+j*.47,j===0?.116:.059)
 }
 // Hand-cut silhouette and separated scraps under a faded chevron.
 const N=48,edge=[]
 for(let j=0;j<=N;j++){
   const u=j/N
   edge.push([u,max(.15,min(.99,.84-.22*sin(58*u)+.31*(r()-.62)-(j%11===7?.42:0)))])
 }
 const point=(u,v)=>[-25.56+u*12.25,19.36-v*(6.8-u*.95),z+1.26+sin(u*24+.26)*(.085+.52*v)+v*v*.85]
 function strip(a,b,l,d,col){
   const [u,h]=a,[v,H]=b
   const f=min(h,l(u)),g=min(H,l(v)),i=min(h,d(u)),j=min(H,d(v))
   if(f===i&&g===j)return
   const q=[point(u,f),point(v,g)]
   if(g!==j)q.push(point(v,j))
   if(f!==i)q.push(point(u,i))
   both(q,mul(col,.94+.11*sin(24*u+.78)),'wall')
 }
 for(let j=1;j<=N;j++){
   const a=edge[j-1],b=edge[j],stripe=u=>.08+.27*u,below=u=>stripe(u)+.136
   strip(a,b,()=>0,()=>.055,bone)
   strip(a,b,()=>.055,stripe,0xdf3823)
   strip(a,b,stripe,below,pale)
   strip(a,b,below,()=>.76,0xc5271b)
   strip(a,b,()=>.76,()=>1,bone)
   if(j%5===0)beam(point(b[0],0),point(b[0],-.044),.034,ink)
   if(j%9===0){
     const p=point(...b)
     beam(p,[p[0]+.09,p[1]-.6,p[2]+.24],.026,bone)
   }
 }
}

function camp({slab,beam,line,face,group,mul},r,both,cable){
 group('cableCamp')
 // Roof formed from three unequal panels spliced over five lines.
 // Its low edge rises at the tied corners and dips between the seams.
 const roof=(u,v,d=0)=>[4+11.2*u,
    8.46+.18*(1-v)-.56*v-.94*sin(u*PI)-.17*abs(sin(u*PI*4))-.21*sin(PI*v)+d,
    -239.36+5.78*v-.24*sin(PI*u)*v+.058*sin(19*u)]
 for(let i=0;i<20;i++)for(let j=0;j<7;j++){
   const p=(x,y,d=0)=>roof((i+x)/20,(j+y)/7,d)
   const patch=(i>=6&&i<9&&j>=3&&j<6)||(i===9&&j===4)||(i>=15&&i<=17&&j>0&&j<=3)
   const c=mul(patch?0xe3bc80:i<5?0x317ba7:i<11?0x3e90bd:i<15?0x246491:0x458eb0,.76+.34*r())
   both([p(0,0),p(1,0),p(1,1),p(0,1)],c,'shell')
   if(i%5===0||i===19)beam(p(i===19?1:0,0),p(i===19?1:0,1),.024,shade)
   if(j===6){
     beam(p(0,1),p(1,1),.044,0x1f4258)
     if(i%3===0)beam(p(0,1),p(0,1,-.33),.024,ochre)
   }
 }
 for(const u of [0,1]){
   const x=4+u*11.2
   for(const z of [-239.4,-233.6]){
     slab(x-.101,x+.101,8.33,8.61,z-.11,z+.11,ochre,'iron')
     beam([x,8.52,z],roof(u,z>-236?1:0),.05,bone)
     beam([x,8.08,z],[x+(u?1:-1),4,z+.42],.033,oxide)
   }
   beam(roof(u,0),roof(u,1),.057,steel)
 }
 // Cross-court washing line, hand-cut shirts and patched blankets.
 const wash=u=>[1.48+16.92*u,11.94-.38*u-2.32*sin(u*PI),-240.71+20.95*u-4.71*sin(u*PI)]
 for(let j=0;j<22;j++)beam(wash(j/22),wash((j+1)/22),.028,black)
 for(const [i,c] of [bone,0xd9b58d,0xb1281a,pale,0x234958,cream,red,pale,0x77818b,cream].entries()){
   const u=.033+i*.092,w=.041+.032*r(),h=i%3===0?.98:1.49+r()*.45
   const cloth=(a,b)=>{
     const [x,y,z]=wash(u+a*w)
     return [x-.28*b,y-h*b,z+.32*b+.083*sin(11*a)]
   }
   for(let j=0;j<6;j++){
     const a=j/6,b=(j+1)/6,d=(i===2||i===6)&&(j===0||j===5)?.42:1
     both([cloth(a,0),cloth(b,0),cloth(b,d),cloth(a,d)],mul(c,1+.15*sin(a*11)),'shell')
     if(j===0||j===5)beam(cloth(a,-.05),cloth(a,.096),.037,oxide)
     if(i===3||i===8)both([cloth(a,.84),cloth(b,.84),cloth(b,.9),cloth(a,.9)].map(([x,y,z])=>[x-.009,y,z+.01]),oxide)
   }
 }
 const box=(x,z,y,w,h,d,c,m='wall')=>slab(x-w*.5,x+w*.5,y,y+h,z-d*.5,z+d*.5,c,m)
 function chest(x,z,y,w,h,d){
   box(x,z,y,w,h,d,0x96724d)
   box(x,z,y+h-.12,w+.035,.13,d+.04,bone)
   for(const s of [-1,1])box(x+s*.34*w,z,y,.082,h+.035,d+.055,steel,'iron')
   box(x,z+d*.5+.025,y+h*.58,.33,.12,.06,ink,'iron')
   box(x,z+d*.5+.057,y+h*.62,.241,.052,.021,ochre,'iron')
 }
 chest(2.1,-237,4,1.28,1.39,1.52)
 chest(3.4,-235.3,4,1.65,.65,1.34)
 chest(13,-235.8,4,1.6,.86,1.6)
 chest(12.7,-236,4.86,.74,.52,.65)
 // A folded cot, patched blanket and enamel field bench next to the
 // standpipe walk. No people are placed in the abandoned square.
 for(const [x,z,w,d,y] of [[6,-237.8,2.73,1.23,4.54],[10,-238.8,3.3,1.13,4.93]]){
   box(x,z,y-.15,w,.15,d,0xbc915d)
   for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w*.5-.13),z+b*(d*.5-.12),4,.08,y-4,.08,ink,'iron')
   if(x===6){
     box(x,z,y,w-.04,.21,d,0xdfc9a1)
     box(x-.99,z,y+.2,.55,.18,.91,pale)
     box(x+.64,z,y+.205,1.18,.067,d+.06,0x2c5d6e)
     box(x+.64,z+d*.5,y-.25,1.18,.46,.055,0x2c5d6e)
   }else{
     for(let i=0;i<9;i++){
       const h=.16+r()*.42
       box(x-1.25+.31*i,z-.18,y,.22,h,.26,i%2?oxide:cream,'iron')
       box(x-1.25+.31*i,z-.18,y+h,.16,.06,.2,ink,'iron')
     }
   }
 }
 for(const [x,z] of [[13.47,-233.66],[14.2,-234],[14.71,-233.42]]){
   beam([x,4,z],[x,4.87,z],.32,0x71a5aa,'iron',8)
   beam([x,4.8,z],[x,4.96,z],.26,0xbed2bc,'iron',8)
   beam([x,4.94,z],[x,5.08,z],.13,ink,'iron',8)
   for(const y of [4.21,4.67])beam([x,y,z],[x,y+.044,z],.328,0xd6e2cc,'iron',8)
 }
}
