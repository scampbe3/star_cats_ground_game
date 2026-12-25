import {underpass} from './underpass.js'
import {weatherRoom} from './weather-room.js'
import {maple} from './maple.js'
import * as T from 'three'

// Local u points across the sluice towards the second pier. The roadway
// stays level with the pump court on the east and Lantern Court on the west.
const {sin,cos,PI,ceil,min,max,abs}=Math
const world=([u,y,x])=>[x,y,-218-u]
const steel=0x454859,coal=0x202631,ink=0x141d28,ash=0x9da0ab,stone=0xb5b4b4,
      pale=0xe2decd,rust=0x92422e,orange=0xf99730,gold=0xc4893f,lamp=0xffdc83
function rainKit(kit){
 const slab=(a,b,h,H,x,X,c,m)=>kit.slab(x,X,h,H,-218-max(a,b),-218-min(a,b),c,m)
 // Build each pipe around a continuous centreline, including the two
 // elbows beside the maintenance ladders. The flanges have solid ends.
 function pipe(pts,r,c,m,n){
   const path=pts.map(q=>new T.Vector3(...world(q)))
   let axis=new T.Vector3(0,0,1),last
   for(let j=0;j<path.length;j++){
     const next=path[min(j+1,path.length-1)].clone().sub(path[j]).normalize()
     const prev=path[j].clone().sub(path[max(0,j-1)]).normalize()
     const tangent=next.add(prev).normalize()
     if(abs(tangent.dot(axis))>.97)axis.set(0,1,0)
     const a=axis.cross(tangent).normalize()
     axis=tangent.clone().cross(a)
     const ring=[]
     for(let i=0;i<n;i++){
       const t=(i+.5)*2*PI/n
       ring.push(path[j].clone().addScaledVector(a,r*cos(t)).addScaledVector(axis,r*sin(t)).toArray())
     }
     if(!last)kit.face(ring.slice().reverse(),c,m)
     else for(let i=0;i<n;i++){
       const h=(i+1)%n
       kit.face([last[i],last[h],ring[h],ring[i]],c,m)
     }
     last=ring
   }
   kit.face(last,c,m)
 }
 const beam=(a,b,r,c,m='iron',n=4)=>kit.beam(world(a),world(b),r,c,m,n,n>=6||r>.17)
 const line=(pts,r,c,m='iron',n=4)=>n>=6?pipe(pts,r,c,m,n):kit.line(pts.map(world),r,c,m,n)
 const face=(pts,c,m='shell',idx)=>kit.face(pts.map(world),c,m,idx)
 function prism(pts,x,X,c,m='shell'){
   const p=pts.map(([u,y])=>new T.Vector2(u,y))
   if(T.ShapeUtils.isClockWise(p))p.reverse()
   const indices=T.ShapeUtils.triangulateShape(p,[])
   const at=d=>p.map(q=>[q.x,q.y,d]),a=at(X),b=at(x)
   face(a,c,m,indices)
   face(b,c,m,indices.map(([l,r,t])=>[t,r,l]))
   for(let j=0;j<a.length;j++){
     const i=(j+1)%a.length
     face([a[j],b[j],b[i],a[i]],kit.mul(c,.83),m)
   }
 }
 function rail(a,b,r=.068,c=gold,m='iron',height=1.21,pitch=2.46){
   const n=ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/pitch)
   function at(t,lift){
     return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+height*lift,a[2]+(b[2]-a[2])*t]
   }
   for(const f of [1,.51])beam(at(0,f),at(1,f),r,c,m)
   for(let i=0;i<=n;i++)beam(at(i/n,0),at(i/n,1),r*1.18,c,m)
 }
 function sag(a,b,depth,r,c=ink){
   const curve=[]
   for(let i=0;i<=16;i++){
     const t=i/16
     curve.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-depth*4*t*(1-t),a[2]+(b[2]-a[2])*t])
   }
   line(curve,r,c)
 }
 return {slab,prism,beam,line,rail,face,sag}
}

const pierU=(hand,t)=>hand===1?t:56-t
function pier(k,hand){
 const {slab,prism,beam,line,rail}=k
 const u=t=>pierU(hand,t)
 const bar=(a,b,...rest)=>slab(u(a),u(b),...rest)
 const skin=(q,...rest)=>prism(q.map(([v,y])=>[u(v),y]),...rest)
 // The blade, cheek, and central shaft have different depths. Look past the
 // first edge to see the structural webs and sky through the broken crown.
 skin([[-20,-16],[-5,-16],[-5,41],[-11,38],[-13,20]],-127,-102,0x706d74,'wall')
 skin([[5,-16],[14,-16],[11,10],[11,48],[5,52]],-127,-102,0x616271,'wall')
 skin([[-9,12],[9,12],[9,47],[3,52],[-6,55],[-11,42]],-127.09,-101.91,0x555567,'wall')
 skin([[-19,5],[-10,5],[-5.14,18],[-5.14,39],[-15,29]],-124,-103,steel,'wall')
 bar(7.2,10.5,0,47,-126,-101,ink,'wall')
 for(const X of [-128,-101.8]){
   const thickness=1.05
   skin([[-23,-15],[-5.45,-15],[-5.45,12.33],[8.6,56.8],[-1,54.4],[-1.9,50.7]],X,X+thickness,stone)
   skin([[-18,5.1],[-7.5,5.1],[-5.41,12.33],[3.9,42],[-3.1,38.5]],X-.15,X+1.19,0xd0c9bd)
   skin([[-22,54.8],[-2,50.8],[8.6,56.8],[4.6,42.4],[-3.6,42.2],[-22.7,52.1]],X-.36,X+1.41,stone)
   skin([[-16.91,15.8],[-9.63,15.8],[-7.38,22.7],[-14.14,22.7]],X-.41,X+1.52,orange)
   skin([[-8.93,15.8],[-7.21,15.8],[-5.06,22.7],[-6.76,22.7]],X-.41,X+1.52,orange)
   bar(6.4,7.15,-13,48,X-.3,X+1.37,ash)
   bar(10,11.38,-14,49,X-.3,X+1.37,ash)
   for(let j=0;j<3;j++)bar(7.43+j*.86,7.75+j*.86,-12,45,X+.32,X+1.28,j===1?rust:steel,'iron')
   for(let j=0;j<12;j++)bar(7,10,2+j*3.7,2.46+j*3.7,X-.395,X+1.48,0x6b6972,'iron')
   for(let j=0;j<4;j++){
     const a=-20.9+j*4.4,b=50.4-j*2.16
     line([[u(a),b,X+.5],[u(a+5.8),b-12,X+.5],[u(-5.1),31,X+.5]],.46,steel)
     beam([u(a+4),b-8.1,X+.5],[u(a+4.4),b-2.3,X+.5],.29,coal)
   }
   rail([u(-21.8),54.82,X+.53],[u(-2),50.85,X+.53],.105,steel)
   rail([u(-2),50.8,X+.53],[u(8.34),56.8,X+.53],.105,steel)
 }
 // The return truss runs over each pier and ties the two knife edges together.
 for(const v of [-20,-10,6.88]){
   const h=v===-20?53:v===-10?50.89:54.68
   bar(v-.61,v+.61,h-1.6,h,-127,-100.7,ash,'wall')
   rail([u(v),h,-127],[u(v),h,-101],.082,steel)
   for(let i=0;i<5;i++)beam([u(v),h-1,-126+i*5],[u(v+2.7),h-7,-121+i*5],.26,coal)
 }
 // The lower stone lintel is a real opening on both faces of the near half.
 bar(-6.84,6.84,11.98,14.16,-127.68,-101.2,0x8c8582,'wall')
 if(hand===1){
   // The cut exposes the back of the near sluice from across the
   // water. Support two maintenance galleries on its battered spine.
   for(const x of [-124,-119,-110,-105]){
     line([[-19.5,-15,x],[-15.48,4,x],[-14.71,13,x],[-10.78,34,x],[-10.27,39,x]],.68,coal,'wall',8)
     beam([-14.99,11,x],[-14.94,12,x],.86,rust,'iron',8)
   }
   for(const [v,h] of [[-16.39,9.27],[-13.21,28.32]]){
     bar(v,v+4.34,h-.64,h,-126.88,-102.25,ash)
     rail([v,h,-126.85],[v,h,-102.25],.134,gold)
     for(let j=0;j<6;j++)beam([v,h-.4,-125.3+j*4.2],[v+3.8,h-3.5,-125.3+j*4.2],.34,steel)
   }
   for(const x of [-127.1,-101.77]){
     for(const s of [-1,1]){
       skin([[s*4.955,3.9],[s*5.93,3.9],[s*5.93,12.3],[0,12.3],[0,11.35],[s*3.71,11.35],[s*4.955,9.9]],x-.83,x+1.35,pale)
       skin([[s*5.93,3.9],[s*7.64,3.9],[s*7.64,13.31],[0,13.31],[0,12.3],[s*5.93,12.3]],x-.7,x+1.11,steel)
       bar(s*5.2,s*5.74,3.97,6.67,x-.895,x+1.46,orange)
       bar(s*5.18,s*5.38,7.2,9.7,x-.938,x+1.47,lamp,'lit')
     }
     bar(-2.14,2.14,11.59,11.86,x-.956,x+1.465,lamp,'lit')
   }
 }else{
   bar(-5,5,-14.5,12,-127,-102,coal,'wall')
   for(let j=-4;j<=4;j++)bar(j-.29,j+.24,-14,12,-102,-101,steel)
 }
 galleries(hand,null,k)
}

function galleries(hand,solid,k){
 const u=t=>pierU(hand,t),z=t=>-218-u(t)
 const box=(a,b,y,Y,x,X,flags)=>solid(x,X,y,Y,min(z(a),z(b)),max(z(a),z(b)),flags)
 for(const v of [-14.8,-10.95,12.96]){
   // A normal jump from the crown just clears the lip of either deck.
   const x=-97.85,h=v<0?13.9:9.22,r=1.41,rise=2.16
   const turn=-106.45,bend=1.68,axis=v-bend,seat=turn-bend
   if(solid){
     if(v<0)continue
     // The two exposed returns have rounded crowns. Use the same distance
     // to the pipe centreline on the straight run and around the elbow.
     const top={step:true,incline:(X,Z)=>{
       const d=X>=turn?Z-z(v):Math.hypot(turn-X,max(0,hand*(z(axis)-Z)))-bend
       return h+min(r*cos(PI/12),Math.sqrt(max(.12,r*r-d*d)))
     }}
     box(v-r,v+r,h-r,h+r,turn,x-rise,top)
     // Trim the outside of the bend in narrow strips, leaving open air
     // between the end of the pipe and the suspended crossing.
     for(let a=axis;a<v+r;a+=.18){
       const reach=Math.sqrt((bend+r)**2-(a-axis)**2)
       box(a,min(a+.18,v+r),h-r,h+r,turn-reach,turn,top)
     }
     box(10.96,axis+.07,h-1.55,h+1.55,seat-1.55,seat+1.55,{step:true})
     // The vertical leg and its roll into the horizontal run are below
     // the balcony. Keep the open water under the pipe clear.
     for(const [w,depth] of [[.87,1.36],[1.36,.87]]){
       box(v-w,v+w,-16,h-rise,x-depth,x+depth)
       for(let j=0;j<6;j++){
         const a=j*PI/12,b=(j+1)*PI/12
         box(v-w,v+w,h-rise+(rise-depth)*sin(a),h-rise+(rise+depth)*sin(b),
           x-rise+(rise-depth)*cos(b),x-rise+(rise+depth)*cos(a))
       }
     }
     continue
   }
   const elbow=[[u(v),-16,x]]
   for(let j=0;j<=4;j++){
     const a=j*PI/8
     elbow.push([u(v),h-rise+rise*sin(a),x-rise+rise*cos(a)])
   }
   if(v>0){
     for(let j=0;j<=7;j++){
       const a=j*PI/14
       elbow.push([u(axis+bend*cos(a)),h,turn-bend*sin(a)])
     }
     elbow.push([u(10.42),h,seat])
     k.beam([u(axis+.07),h,seat],[u(10.85),h,seat],1.56,steel,'iron',12)
     k.beam([u(axis+.13),h,seat],[u(axis+.025),h,seat],1.51,rust,'iron',12)
   }else elbow.push([u(v),h,-107.5])
   k.line(elbow,r,ash,'wall',v>0?12:10)
   for(const y of [-10,-5,0,5,h-2.79])k.beam([u(v),y,x],[u(v),y+.47,x],1.61,steel,'iron',10)
   k.beam([u(v),h,-100.77],[u(v),h,-100.45],1.59,rust,'iron',10)
 }
 for(const [v,w,h] of [[-17,-8,16.4],[7,14.7,11.8],[4.7,11.6,26.7]]){
   if(hand<0&&v>0)continue // interactive decks in underpass.js
   if(solid){
     if(h!==11.8)continue
     box(v-.046,w+.046,h-.66,h,-103,-95.3,{step:true})
     box(v,w,h,h+1.21,-95.41,-95.27,{cameraPass:true})
     for(const a of [v,w])box(a-.07,a+.07,h,h+1.21,-101,-95.34,{cameraPass:true})
     continue
   }
   k.slab(u(v),u(w),h-.66,h-.23,-103,-95.38,steel,'wall')
   k.slab(u(v-.046),u(w+.046),h-.23,h,-102.93,-95.3,pale)
   k.rail([u(v),h,-95.34],[u(w),h,-95.34],.093,gold,'iron')
   for(const a of [v,w]){
     k.rail([u(a),h,-95.34],[u(a),h,-101],.086,gold,'iron')
     k.beam([u(a),h-.67,-95.7],[u(a),h-4.2,-102.33],.39,steel)
   }
 }
}

function lock(k){
 const {slab,beam,rail,sag,prism}=k
 for(const a of [1,-1])pier(k,a)
 // Top headrace, the inset gate blades, and a lighter second walkway behind.
 slab(9.88,46.12,32.65,37.5,-119,-101.25,0x45434c,'wall')
 slab(9.78,46.22,36.9,37.61,-119.08,-100.93,ash)
 slab(9.81,46.18,33.88,34.29,-119.07,-100.88,steel)
 for(const x of [-101.3,-118.3]){
   for(let i=0;i<9;i++){
     const u=10+i*4
     // The two gate blades are raised just clear of the running water.
     const lift=(i===1||i===2||i===6||i===7)&&x===-101.3
     beam([u,lift?38.1:37.46,x],[u,42.5,x],.21,steel)
     beam([u,42.44,x],[u+4,lift?38.1:37.52,x],.184,steel)
     beam([u,32.68,x],[u+4,34.13,x],.175,coal)
     if(i<3||i>5){
       slab(u-.06,u+3.96,lift?38.08:37.5,41.86,x-.71,x-.02,0x615967,'wall')
       slab(u+.012,u+.19,lift?38.06:37.7,42.05,x-.02,x+.16,rust)
     }
   }
   slab(9.8,46.2,42.1,42.7,x-.48,x+.48,0x786554)
   slab(9.8,46.2,32,33.23,x-.48,x+.48,0x444553)
   for(const s of [-1,1]){
     const u=28+s*18
     if(s>0&&x===-101.3){
       beam([45,20,x],[41.7,26.36,x],.55,steel)
       beam([45,23.4,x],[42.3,26.36,x],.31,coal)
       continue
     }
     beam([u,21.1,x],[u-s*8,32,x],.63,steel)
     beam([u,25,x],[u-s*5,32,x],.34,coal)
   }
 }
 for(const [a,b] of [[11,15.45],[20.55,35.45],[40.55,45.7]]){
   rail([a,37.49,-101],[b,37.49,-101],.092,gold,'iron')
 }
 for(const u of [18,38]){
   slab(u-2.32,u+2.32,38.035,38.2,-101.45,-101.09,coal,'iron')
   slab(u-2.36,u+2.36,37.24,37.57,-101.44,-100.56,coal)
   for(const s of [-1,1])slab(u+s*2.29,u+s*2.77,37.51,38.14,-114.08,-100.41,steel)
 }
 // The Weather Room stands on the old control deck.
 slab(44,60,37.62,38.53,-107,-88,steel,'wall')
 for(const u of [45.5,51,57.5]){
   beam([u,38,-88.9],[u,30.74,-103],.51,coal)
   beam([u,38,-95.65],[u,30.74,-103],.38,steel)
 }
 for(let i=0;i<5;i++){
   sag([40.5+i*.66,37.87,-101.51],[49+i,37.86,-93-i*.66],3.8+i*.75,.11+i*.015)
 }
}

function crane(k){
 const {slab,beam,line,sag,rail}=k
 // Maintenance platform and a rusted swivel boom beyond the service pipe.
 for(const x of [-86,-79])for(const u of [-18,-11]){
   slab(u-.59,u+.59,-15,16,x-.58,x+.59,ash,'wall')
   beam([u,8,x],[u,16,x===-86?-79:-86],.24,steel)
 }
 slab(-19,-10,15.66,16.68,-87,-78,steel)
 slab(-18,-11,16.68,17,-86.55,-79.12,orange)
 beam([-14,17,-82],[-14,18.37,-82],2.53,steel,'iron',12)
 slab(-17.6,-11,18.3,19.3,-85.77,-79.41,orange)
 slab(-16.88,-13.79,19.3,22.7,-85.5,-79.63,rust)
 slab(-13.79,-11,19.3,20.51,-85.5,-79.63,orange)
 slab(-13.79,-11,20.51,22.79,-85.5,-79.63,0x274456,'iron')
 slab(-13.8,-10.85,22.79,23.06,-85.71,-79.5,ash)
 for(const u of [-13.7,-12.47,-11.13])slab(u,u+.18,20.41,22.81,-85.56,-79.53,steel)
 for(const x of [-83.36,-81.06]){
   const base=i=>[-13+2.1*i,20.2+i*.95,x],top=i=>[-13+2.1*i,22.97+i*.68,x]
   for(let i=0;i<8;i++){
     beam(base(i),top(i),.105,steel)
     beam(top(i),base(i+1),.109,rust)
     beam(top(i),top(i+1),.157,steel)
     beam(base(i),base(i+1),.204,orange)
     if(x<-82)beam(base(i),[...base(i).slice(0,2),-81.06],.101,orange)
   }
   beam(top(8),[4.74,26.74,x],.17,orange)
   beam([-15.66,23,-82],[...top(8).slice(0,2),x],.061,ink)
   beam([4.74,26.74,x],[4.74,19.66,-82.22],.067,ink)
 }
 line([[4.74,19.72,-82.22],[4.74,18.42,-82.22],[5.13,18.21,-82.22],[5.54,18.53,-82.22],[5.54,18.91,-82.22]],.163,steel)
 slab(4.4,5.09,19.01,19.78,-82.54,-81.9,orange)
 slab(-17,-5.4,9.92,10.71,-92,-78,steel)
 rail([-5.4,10.71,-92],[-5.4,10.71,-78],.082,gold,'iron')
 rail([-5.4,10.71,-78],[-17,10.71,-78],.082,gold,'iron')
 for(const x of [-91,-79]){
   slab(-6.6,-5.91,-14.5,10,x-.4,x+.4,ash)
   beam([-5.99,10,x],[-10,6.84,x],.32,coal)
 }
}

// The wet face below Cell Swap catches runoff from the stairs. Root
// the long curtains at the slab joints and the shorter ones at the
// underside of the bridge, where the concrete widens over each pier.
function quayGarden(kit,ivy){
 let seed=812633
 function grow(x,y,z,w,h,axis='z',creep=false){
   seed+=719
   ivy.push([x,y,z,w,h,axis,0,-1,{seed,creep}])
 }
 for(const [z,w,h] of [[-256.9,1.88,6.3],[-254.6,3.1,10.8],[-252.7,1.25,3.1],
   [-250.24,1.48,4.7],[-243.1,3.35,8.9],[-240.6,1.72,4.5],[-235,2.46,3.81]]){
   grow(-44.025,z< -249.8?7.97:3.95,z,w,h)
 }
 // Smaller pockets breaking through the lower expansion seams.
 for(const [z,y,w,h] of [[-255.4,-2.97,2.77,4.51],[-252.19,-2.97,1.55,2.58],
   [-248.32,1.51,2.71,5.26],[-245.62,-4.46,1.61,2.55],[-239.36,-1.48,2.61,6.04],
   [-238.85,-5.94,1.77,4.42],[-230.8,1.54,3.62,6.44],[-226.74,-2.96,1.27,3.55]]){
   grow(-44.028,y,z,w,h,'z',true)
 }
 grow(-48.02,7.81,-244.18,1.36,4.1)
 grow(-54.36,3.97,-233.63,2.12,5.69,'x')
 grow(-55.82,3.9,-232.66,1.51,7.7)
 grow(-55.82,3.93,-224.54,1.28,3.5)
 grow(-54.97,2.89,-225.17,.67,4.93)
 grow(-55,2.85,-232.48,.75,7.14)
 // The dark lower margin follows the high tide, with a second broken
 // fringe of algae above it. Face the sea on both visible pier sides.
 function tide(x,z,span,west=false){
   const n=ceil(span/.38)
   const p=(j,h)=>west?[x-.024,h,z+span*(j/n-.5)]:[x-span*(j/n-.5),h,z-.024]
   let a,b
   for(let j=0;j<=n;j++){
     const t=x+z+j*span/n
     const h=-13.39+.055*sin(1.35*t)+.042*cos(3.1*t)
     const c=p(j,h),d=p(j,h+.19+.21*sin(1.75*t)+.4*cos(13.73*t)**6+.42*max(0,sin(.57*t))**6)
     if(j){
       kit.face([p(j-1,-14.32),p(j,-14.32),c,a],0x5d6763,'wall')
       kit.face([a,c,d,b],0x808164,'wall')
     }
     a=c;b=d
   }
 }
 tide(-44,-241,34,true)
 for(const z of [-232.51,-225.2]){
   tide(-54.95,z,.98,true)
   tide(-54.475,z-.49,.95)
 }
 for(const [i,h,reach] of [[1,7.1,3.16],[2,3.1,1.55],[3,9.67,4.88],[4,5.3,2.31]]){
   const x=-48-i*11
   grow(x+.27,3.98,-224.03,reach,h,'x')
   grow(x-1.31,1.04,-222.12,1.32,h*.76)
   if(i!==2)grow(x-.47,1.02,-222.95,1.44,h*1.09,'x')
   if(i%2)grow(x+2.46,3.97,-224.04,1.61,2.52,'x')
   for(const z of [-221.86,-214.14]){
     tide(x-1.29,z,2.14,true)
     tide(x,z-1.07,2.58)
   }
 }
}

// Rise above the apron, then turn level into the west wall of the pump
// booth. Both bends share the bridge main's bore and a straight middle.
const main=[-8.41,8.43]
function pumpRiser(solid,k){
 const [u,y]=main,angle=42*PI/180,r=2.1,a=-43.92,b=-33.72
 const run=b-a-2*r*sin(angle),rise=run*Math.tan(angle)
 const h=y+rise+2*r*(1-cos(angle)),pts=[]
 for(let j=0;j<=3;j++){
   const t=j*angle/3
   pts.push([u,y+r*(1-cos(t)),a+r*sin(t)])
 }
 for(let j=3;j>=0;j--){
   const t=j*angle/3
   pts.push([u,h-r*(1-cos(t)),b-r*sin(t)])
 }
 pts.push([u,h,-32.18])
 if(solid){
   // Short nested sections follow the underside for jumps and camera
   // rays, leaving the walkway and observation deck below unobstructed.
   const z=-218-u
   for(let i=1;i<pts.length;i++){
     const [,lo,x]=pts[i-1],[,hi,X]=pts[i]
     const n=ceil((X-x)/.58),scale=Math.hypot(1,(hi-lo)/(X-x))
     for(let j=0;j<n;j++){
       const cx=x+(j+.5)*(X-x)/n,cy=lo+(j+.5)*(hi-lo)/n
       for(const [w,dy] of [[.88,1.35],[1.35,.87]]){
         solid(cx-(X-x)/(2*n),cx+(X-x)/(2*n),cy-dy*scale,cy+dy*scale,z-w,z+w)
       }
     }
   }
   return
 }
 const {line,beam}=k
 line([[u,y,-44.24],...pts],1.38,ash,'wall',16)
 const at=t=>[u,pts[3][1]+rise*t,pts[3][2]+run*t]
 beam(at(.21),at(.278),1.411,orange,'wall',16)
 beam(at(.465),at(.55),1.51,steel,'iron',16)
 beam(at(.491),at(.523),1.59,0x825b43,'iron',16)
 beam(at(.787),at(.822),1.411,orange,'wall',16)
 // Gasket, bolted flange and a short sleeve embedded in the wall.
 beam([u,h,-33.26],[u,h,-32.27],1.51,steel,'iron',16)
 beam([u,h,-33.02],[u,h,-32.79],1.58,0x825b43,'iron',16)
 beam([u,h,-32.68],[u,h,-32.3],1.84,coal,'iron',16)
 for(let i=0;i<12;i++){
   const t=i*PI/6,p=[u+1.67*cos(t),h+1.67*sin(t)]
   beam([...p,-32.77],[...p,-32.67],.079,ash,'iron',6)
 }
}

function road(k,kit,ivy){
 const {slab,beam,face,rail,line}=k
 let seed=1186
 const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 slab(-6,6,2.44,4,-132,-44,0x968e85,'floor')
 slab(-5.75,5.75,1.77,2.44,-132,-44,steel,'wall')
 for(const u of [-5,5])slab(u-.95,u+.95,2.72,3.24,-131.96,-44.04,0xcca16f)
 for(let i=0;i<8;i++){
   const x=-48-i*11
   for(const u of [-3.86,3.86]){
     slab(u-1.07,u+1.07,-16,1.02,x-1.29,x+1.29,ash,'wall')
     slab(u-1.51,u+1.51,1,2.22,x-1.84,x+1.84,steel)
   }
 }
 for(const s of [-1,1]){
   const u=s*5.75
   for(const [a,b] of [[-101,s>0?-55.6:-44],[-132,-127]]){
     slab(u-.25,u+.25,4,4.33,a,b,0xb1a793)
     rail([u,4.32,a],[u,4.32,b],.105,steel,'iron',1.13,2.6)
     beam([u,5.49,a],[u,5.49,b],.061,orange)
     for(let x=b-1;x>a+.01;x-=5.15){
       slab(u-.21,u+.21,4.31,4.89,x-.26,x+.26,stone)
       slab(u-.259,u+.259,4.68,4.83,x-.27,x+.27,orange)
       slab(u-.27,u+.27,4.86,4.94,x-.27,x+.27,coal)
       slab(u-.154,u+.154,4.95,5,x-.155,x+.155,lamp,'lit')
     }
   }
   for(let i=0;i<11;i++){
     const x=-45-i*8
     slab(s*4.55,s*3.89,4.002,4.011,x-1.96,x,ink,'iron')
     for(let j=0;j<11;j++)slab(s*4.52,s*3.93,4.011,4.033,x-1.88+j*.175,x-1.82+j*.175,0x7a7670,'iron')
   }
 }
 const marks=x=>-2.57*sin((x+44)*PI/57)**2
 const torn=x=>.233-.078*rnd()
 for(let j=0;j<176;j++){
   const x=-44-j*.5,a=j<114?x:-101
   const v=(q,w)=>[marks(max(-101,q))+w*torn(q),4.014,q]
   if(rnd()>.022)face([v(x,-1),v(x,1),v(x-.498,1),v(x-.498,-1)],j%9?orange:0xde721f,'floor')
   for(let i=0;i<2;i++){
     const p=marks(a)+rnd()*.4-.2
     face([[p,4.018,x],[p+.014+rnd()*.069,4.018,x-.02],[p-.02,4.018,x-.02-rnd()*.22]],0x988d83,'iron')
   }
 }
 // Distribution manifold. Veins of oxidation follow the slip joints.
 const pipe=main
 beam([...pipe,-103],[...pipe,-44.2],1.38,ash,'wall',16)
 beam([...pipe,-59],[...pipe,-51],1.417,orange,'wall',16)
 beam([...pipe,-44.31],[...pipe,-44.18],1.61,coal,'iron',16)
 pumpRiser(null,k)
 slab(-10.4,-6.55,2.18,9.91,-46.92,-44.24,steel,'wall')
 for(const u of [-9.65,-7.22]){
   for(const [y,r,color] of [[10.11,.174,steel],[6.63,.18,steel],[6.04,.131,rust]])beam([u,y,-102],[u,y,-44.25],r,color,'iron',6)
 }
 for(let i=0;i<8;i++){
   const x=-44.88-i*7.47
   slab(-10.51,-6.31,6.24,7.13,x-.69,x+.69,0x574b45,'wall')
   for(const u of [-10,-6.7]){
     slab(u-.36,u+.36,-15.5,6.26,x-.43,x+.43,stone)
     if(i>0)beam([u,1.95,x+.41],[u,6.22,x+2.43],.201,steel)
   }
   beam([...pipe,x-.52],[...pipe,x+.4],1.52,steel,'iron',16)
   beam([...pipe,x-.17],[...pipe,x+.16],1.61,0x825b43,'iron',16)
   beam([...pipe,x-2.85],[...pipe,x-2.19],1.425,orange,'wall',16)
   for(let j=0;j<6;j++){
     const a=j*.47-1.26
     beam([pipe[0]+1.43*cos(a),pipe[1]+1.43*sin(a),x-.53],[pipe[0]+1.43*cos(a),pipe[1]+1.43*sin(a),x+.52],.086,coal,'iron',5)
   }
 }
 // Ribbed barrel of the tunnel through the near pier.
 for(let i=0;i<7;i++){
   const x=-102.77-i*3.87
   slab(-4.98,4.98,11.46,11.95,x-.28,x+.28,steel)
   slab(-2.4,2.4,11.34,11.46,x-.13,x+.13,lamp,'lit')
   for(const s of [-1,1]){
     slab(s*4.76,s*5.16,4,11.51,x-.35,x+.35,ash)
     slab(s*4.69,s*4.76,4.56,6.4,x-.21,x+.21,orange)
     if(!i){
       slab(s*4.94,s*5.055,4.38,4.69,-126.9,-101.54,steel)
       slab(s*4.91,s*4.94,4.56,4.61,-126.9,-101.51,gold,'iron')
     }
     beam([s*4.74,9.35,x],[s*3.19,11.51,x],.45,steel)
   }
 }
 // The shutter hall presents its blank west return to the gate. Run a
 // recessed air intake along it behind the maple, with an uneven fall
 // of ivy from the roof and a pair of aged uprights framing the vents.
 const west=(a,b,h,H,d,D,c,m)=>slab(a,b,h,H,-44-D,-44-d,c,m)
 west(6.1,27.55,4.37,5.09,-.07,.12,steel,'wall')
 west(6.1,27.55,15.43,16.14,-.09,.33,stone)
 west(8.25,26.93,11.15,11.42,-.04,.14,rust,'wall')
 for(const u of [14.37,26.8]){
   west(u,u+.64,4.39,15.51,-.04,.43,stone)
   west(u-.024,u+.663,6.04,7.2,.433,.481,rust,'wall')
   west(u+.15,u+.49,7.2,9.1,.43,.476,steel,'iron')
 }
 for(let j=0;j<2;j++){
   const u=15.64+j*5.55
   west(u,u+5.12,8.27,10.86,-.02,.09,ink,'iron')
   west(u-.16,u+5.29,10.81,11.08,-.025,.53,ash)
   for(let i=0;i<6;i++){
     const h=8.44+.381*i
     if(j!==1||i!==3)west(u+.09,u+5.04,h,h+.098,.08,.292,steel,'iron')
   }
 }
 for(const [u,y,d,w,h] of [[9.1,16.13,.36,4.3,4.8],[15,16.12,.47,2.83,3.12],
    [16.4,16.14,.37,2.3,1.49],[24.2,16.14,.49,5.31,6.46],[25.25,16.15,.36,3.1,3.21],
    [23.71,11.1,.56,2.73,3.18],[16.42,11.08,.56,1.71,1.79]]){
   ivy.push([-44-d,y,-218-u,w,h,'z',0,-1])
 }
 // Bent grass seen close against the parapet, with the maple at the turn.
 maple(kit,-48.48,4,-227.25,8.54,167)
 for(const x of [-49.02,-46.98])beam([4.47,-2.3,x],[11.61,3.39,x],.57,steel)
 for(let i=0;i<80;i++){
   const x=-47.2-rnd()*51,s=i%3?1:-1,u=s*(4.86+rnd()*.53)
   for(let q=0;q<11;q++){
     const v=u+rnd()*.32-.16,w=x+rnd()*.63-.315,h=.22+rnd()*.66
     const a=rnd()-.5,b=rnd()-.5
     if(s>0&&x>-56&&x< -51.4)continue
     face([[v-.048,4,w],[v+.048,4,w],[v+a*.54,4+h,w+b*.74]],q%3?0x95943c:0xebbb46,'iron',[[0,1,2],[2,1,0]])
   }
 }
 for(const x of [-51,-63,-72,-85,-92])ivy.push([x,9.71,-210.78,1.24,4.31,'x',0])
 quayGarden(kit,ivy)
}

// One scrolling material for the two curtains of water, airborne foam,
// ripples at the foot of each fall and wet patches on the service road.
function spray(scene){
 const pos=[],uv=[],flags=[],indices=[]
 function patch(a,b,c,d,kind,offset=0,p=0,q=1,l=0,r=1){
   const k=pos.length/3
   for(const v of [a,b,c,d]){
     pos.push(...world(v))
     flags.push(kind,offset)
   }
   uv.push(l,p,r,p,r,q,l,q)
   indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 for(const u of [18,38]){
   // A single stream passes under each raised gate, rolls over the sill
   // and fans out into three interleaved sheets in free fall. Negative
   // flight time measures distance upstream, continuous at the crest.
   const point=(s,t,j)=>{
     const f=max(0,t),width=2.31+f*f*.82
     const split=min(1,f*6),bow=split*(2-split)
     const x=-100.53+4.45*t+bow*(.18+j*.26*(1+s*width))
     return [u+s*width,37.82-51.96*f*f,x]
   }
   function strip(a,b,j,n){
     for(let i=0;i<n;i++){
       const l=i/n,r=(i+1)/n,s=l*2-1,S=r*2-1
       patch(point(s,a,j),point(S,a,j),point(S,b,j),point(s,b,j),
             j===0?0:.25,u+(j+1)*.78,a,b,l,r)
     }
   }
   strip(-3.02,-.3,0,32)
   for(let i=0;i<20;i++)strip((i-20)*.015,(i-19)*.015,0,32)
   for(const j of [0,-1,1]){
     for(let i=0;i<16;i++)strip(i/96,(i+1)/96,j,j===0?32:12)
     for(let i=4;i<24;i++)strip(i/24,(i+1)/24,j,1)
   }
   for(let j=0;j<7;j++){
     const a=PI*j/7,w=6+.82*j
     const p=(s,h)=>[u+s*w*cos(a),h,-95.84+s*w*sin(a)]
     patch(p(-1,-14),p(1,-14),p(1,-4.6),p(-1,-4.6),1,j+u)
   }
   patch([u-12,-13.88,-108],[u+12,-13.88,-108],[u+12,-13.88,-84],[u-12,-13.88,-84],2,u)
 }
 patch([-5.62,4.042,-44],[5.62,4.042,-44],[5.62,4.042,-99],[-5.62,4.042,-99],3)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('kind',new T.Float32BufferAttribute(flags,2))
 geo.setIndex(indices)
 let seed=6527
 const bytes=new Uint8Array(128*128*4)
 for(let i=0;i<bytes.length;i++)bytes[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24
 const cloud=new T.DataTexture(bytes,128,128)
 cloud.magFilter=T.LinearFilter
 cloud.minFilter=T.LinearMipmapLinearFilter
 cloud.generateMipmaps=true
 cloud.wrapS=cloud.wrapT=T.RepeatWrapping
 cloud.needsUpdate=true
 const time={value:0}
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:time,grain:{value:cloud}},
   vertexShader:`
     attribute vec2 kind;
     varying vec2 v;
     varying vec2 id;
     varying vec3 world;
     uniform float t;
     void main(){
       v=uv;id=kind;world=position;
       if(kind.x<.5 && v.y<.16667){
         float phase=(v.y-.38*t)*29.+kind.y;
         float ripple=.032*sin(phase+v.x*27.)+.025*sin(1.74*phase-v.x*54.);
         world.y+=ripple*(1.-smoothstep(0.,.16666,v.y))*smoothstep(-.31,-.2,v.y);
       }
       gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
     }`,
   fragmentShader:`
     varying vec2 v;
     varying vec2 id;
     varying vec3 world;
     uniform sampler2D grain;
     uniform float t;
     void main(){
       float k=id.y;
       float alpha;
       vec3 tint=vec3(.73,.86,1.);
       if(id.x<.5){
         float fall=v.y-t*.38;
         vec2 u=vec2(v.x,.94*fall)+vec2(k*.719,0.);
         vec3 a=texture2D(grain,u*vec2(.2,.08)).rgb;
         vec3 b=texture2D(grain,u*vec2(.64,.12)+a.xy*.014).rgb;
         float w=v.x+.046*(b.r-.5)+.09*(a.b-.5);
         float edge=smoothstep(0.,.126,min(w,1.-w));
         float f=smoothstep(.24,.74,a.r*.45+b.b*.55);
         alpha=(.08+f*.81)*edge*(.95-v.y*.31);
         tint=mix(vec3(.46,.6,.85),vec3(.98,.984,1.),f);
         if(v.y<.16){
           // Short reflected ripples above the drop break into white
           // threads as the current accelerates over the concrete.
           float lip=smoothstep(-.18,.035,v.y);
           float air=smoothstep(0.,.16,v.y);
           vec2 flow=vec2(v.x+k,fall);
           vec2 ripple=texture2D(grain,flow*vec2(.31,.8)+a.rb*.019).rg;
           float fleck=texture2D(grain,flow*vec2(.96,1.2)+ripple*.012).b;
           float wall=1.-smoothstep(0.,.09,min(v.x,1.-v.x));
           float foam=smoothstep(.46,.73,.35*b.b+.24*ripple.x+.19*fleck+.22*a.r+.22*lip+.19*wall);
           vec3 pool=mix(vec3(.095,.215,.34),vec3(.39,.68,.76),.65*a.g+.35*ripple.g);
           pool+=vec3(.44,.34,.29)*smoothstep(.67,.85,.65*ripple.g+.35*fleck);
           tint=mix(mix(pool,vec3(.89,.95,1.),foam),tint,air);
           alpha=id.x<.1?mix(.985,alpha,air):alpha*air;
         }
       }else if(id.x<1.5){
         vec2 q=vec2(v.x+k*.357,v.y-t*.157);
         float n=texture2D(grain,q*.071).x+texture2D(grain,q*.26).g*.59;
         float edge=length(vec2((v.x-.5)*2.,v.y));
         alpha=(1.-smoothstep(.22,1.09,edge))*smoothstep(.33,1.41,n)*.5;
       }else if(id.x<2.5){
         float n=texture2D(grain,v*.69+t*.05).x;
         float r=2.*length(v-.5)+n*.113;
         float ring=sin(32.*r-t*4.);
         alpha=(1.-smoothstep(.16,1.,r))*(.68+ring*.26+n*.25);
       }else{
         vec2 w=vec2(world.x*.046,world.z*.091);
         vec2 a=texture2D(grain,w*.083).rg;
         vec2 b=texture2D(grain,w*.36+a*.015).rg;
         vec3 d=normalize(world-cameraPosition);
         float gleam=pow(max(0.,dot(normalize(d.xz),normalize(vec2(-1.,-.32)))),18.);
         float pool=smoothstep(.59,.638,a.x*.57+b.x*.26+texture2D(grain,w*.019).r*.17);
         tint=mix(vec3(.26,.34,.48),vec3(.98,.68,.42),gleam*b.y);
         alpha=.48*pool*(1.-abs(d.y)*.84);
       }
       gl_FragColor=vec4(tint,alpha);
     }`
 })
 mat.forceSinglePass=true
 const mesh=new T.Mesh(geo,mat)
 mesh.name='rain • curtains and drift'
 scene.add(mesh)
 return (t,cam)=>{
   time.value=t
   mesh.visible=cam.position.z<0
 }
}
export function rainGate(solid,kit,ivy,scene){
 if(solid){
   underpass(solid)
   weatherRoom(solid)
   pumpRiser(solid)
   for(const hand of [1,-1])galleries(hand,solid)
   solid(-132,-44,2.44,4,-224,-212,{step:true})
   for(const s of [-1,1]){
     const z=-218+s*5.74
     for(const [a,b] of [[-132,-127],[-101,s<0?-55.6:-44]]){
       solid(a,b,4,5.53,z-.24,z+.24,{cameraPass:true})
       solid(a,b,5.53,13,z-.17,z+.17,{safety:true})
     }
     const side=(a,b,Y,y,x,X)=>solid(x,X,Y,y,-218+min(a*s,b*s),-218+max(a*s,b*s))
     side(5,s<0?11:14,-15,42,-127,-102)
     // The trim projects 38 cm only at the ends. Between those ribs
     // the pier tapers to u=11 at the height of the lower pipe.
     if(s<0)for(let y=-16;y<10;y++)side(11,11+(9.5-y)*3/26,y,y+1,-127,-102)
     side(4.74,5,4,11.97,-127,-102)
     side(5,7.59,4,13.31,-128,-127)
     side(5,7.59,4,13.31,-102,-100.36)
   }
   solid(-128,-100.36,11.35,42,-223,-213)
   solid(-121,-101,32.4,42.56,-264,-229)
   solid(-127,-101,-15,44,-287,-263)
   solid(-128.37,-127,-14,45,-229,-224.41)
   // The exposed steel ribs behind the near balcony meet the concrete jamb.
   solid(-102,-100.52,-12,45,-228,-225.2)
   for(const x of [-128,-101.8]){
     solid(x-.3,x+1.37,-14,49,-229.38,-228)
     solid(x-.3,x+1.37,-14,49,-264,-262.62)
   }
   solid(-101,-100.3,-15,45,-276.87,-263)
   solid(-107,-88,37.62,38.53,-278,-262,{step:true})
   return
 }
 const k=rainKit(kit)
 kit.group('rainTowers')
 lock(k)
 // Ferns take hold on the gallery lips, with breaks for ladders,
 // discharges and the doors. Coordinates follow the two reflected piers.
 for(const [x,h,u,w,drop] of [
   [-95.29,16.38,-11.4,3.32,5.84],[-95.29,26.7,7.36,3.74,5.1],
   [-95.29,11.8,12.54,2.51,4.63],[-100.93,37.6,12.83,3.76,5.47],
   [-100.92,37.6,24.41,5.69,6.87],[-100.92,37.6,33.29,2.76,3.3],
   [-87.99,38.53,54.85,4.11,5.7],[-87.99,38.53,46.72,2.63,3.41],
   [-95.29,16.4,66.19,3.32,6.67],[-95.29,16.4,71.83,1.89,3.62]
 ])ivy.push([x,h,-218-u,w,drop,'z',0,1])
 ivy.push([-121,28.34,-204.79,5.07,6,'x',0,1],
   [-111,9.29,-201.61,3.46,3.2,'x',0,1],[-103,38.54,-261.99,2.74,4.35,'x',0,1])
 kit.group('rainRoad')
 road(k,kit,ivy)
 crane(k)
 underpass(null,kit)
 const home=weatherRoom(null,kit,ivy,scene),mist=spray(scene)
 return (t,cam)=>{mist(t,cam);home?.(t,cam)}
}
