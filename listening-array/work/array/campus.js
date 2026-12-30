import {foreground} from './foreground.js'
import {cloudPine} from './cloud-pine.js'
import {maple} from './maple.js'
import {patch} from './botany.js'
import {spall} from './spall.js'
import {bluffHeight as height} from './bluff-plan.js'
import {redBridge,riverWater,bankSeat,nearBankSeat} from './river-plan.js'
import {serviceDeck,receiverRear} from './receiver.js'
import {highlandGround} from './highland-plan.js'
import {riverWear} from './river-stone.js'
import {handrail} from './incline.js'
const ivory=0xe1d4b7,paint=0xc54d2a,umber=0x90603c,grey=0x657073,ink=0x242c36,
   gold=0xe49632,light=0xffc15b,blue=0x4fa29e,green=0x728538
const {sin,cos,PI}=Math
const gardens=[
 [139,-384,5.4,1],[153,-383,7],[155,-389,4.8],[168,-381,7],[138,-400,4.3],
 [154,-403,8.4,1],[171,-404,5.5],[174,-409,7.1],[152,-417,4.7],[138,-421,6.6],
 [134,-419,8.1],[125,-415,5],[162,-424,6.7],[180,-439,9.1],[160,-437,7],
 [130,-439,6],[139,-449,7,1],[151,-449,5.5],[159,-450,6.4],[100,-385,5.7],
 [96,-389,7.4],[124,-381,6.3],[190,-412,5.8],[212,-418,4.5],[172,-389,6.7,1],
 [88,-409,6.9],[81,-420,5.3],[118,-423,7,1],[127,-432,4.2],[121,-448,7.7],
 [170,-445,5.3,1],[169,-372,6.2],[177,-383,7.3],[213,-372,6.9],[220,-399,8],
 [225,-415,6.3,1],[111,-371,4.6],[89,-459,7.2],[55,-402,5.9]
]

// The top flight once continued around the exposed lip to a socket in
// the lab wall. Bent sections keep their own slope and stop at the tear.
function labLandingRail(solid,k){
 const x=115.08,z=-407.5,rust=0x873f27
 function run(...points){
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i]
     handrail(solid,[a[0],a[1]+.067,a[2]],[b[0],b[1]+.067,b[2]],.072)
     k?.beam(a,b,.091,gold,'iron',4,true)
   }
   if(!k)return
   // A lip of exposed dark metal at the ragged end of the painted tube.
   const b=points.at(-1),a=points.at(-2)
   const offset=t=>b.map((v,i)=>v+(a[i]-v)*t)
   k.beam(offset(.2),offset(-.02),.094,rust,'iron',4,true)
   k.beam(offset(-.02),offset(-.044),.063,ink,'iron',4,true)
 }
 run([119,15,z],[117.97,15,z],[117.56,14.89,z],[117.27,14.54,z])
 run([x,15,z],[116.29,15,z],[116.72,14.91,z])
 run([x,15,z],[x,15,-406.88],[x,14.77,-406.54])
 run([x,15,-404.42],[x,15,-405.46],[x,14.91,-405.95])
 if(!k)return
 for(const [u,v] of [[117.97,z],[116.29,z],[x,z],[x,-405.46]]){
   k.slab(u-.105,u+.105,14,14.035,v-.095,v+.095,grey,'iron')
   k.beam([u,14.035,v],[u,14.99,v],.064,paint)
   k.beam([u,14.035,v],[u,14.145,v],.079,rust)
 }
 for(const u of [x,119])k.slab(u-.089,u+.089,14.908,15.078,z-.083,z+.083,rust,'iron')
 k.slab(x-.119,x+.119,14.87,15.13,-404.5,-404.41,ink,'iron')
}

export function campus(solid,k,ivy,scene){
 const block=(a,b,y,Y,c,d,color=ivory,m='shell',props)=>{
   solid?.(a,b,y,Y,c,d,props)
   k?.slab(a,b,y,Y,c,d,color,m)
 }
 k?.group('island')
 // Follow the original two-metre casting joints. Each worn panel owns
 // its top and exposed edges. Missing corners open onto the turf itself.
 const plants=k&&patch()
 let seedPaving=9251
 const noise=()=> (seedPaving=Math.imul(seedPaving,1664525)+1013904223>>>0)/4294967296
 const axes=(l,r)=>{
   const out=[l]
   for(let x=2*Math.ceil((l+.53)/2);x<r-.53;x+=2)out.push(x)
   return out.concat(r)
 }
 function walk(a,b,c,d,crest=false){
   if(!k)return
   const long=b-a>d-c,cols=axes(a,b),rows=axes(c,d)
   const base=crest?(x,z)=>Math.max(17.56,highlandGround(x,z)):()=>0
   const below=([x,,z],depth)=>[x,base(x,z)-depth,z]
   for(let j=1;j<rows.length;j++)for(let i=1;i<cols.length;i++){
     const L=cols[i-1],R=cols[i],N=rows[j-1],S=rows[j]
     const x=(L+R)*.5,z=(N+S)*.5
     const edging=long?j===1||j===rows.length-1:i===1||i===cols.length-1
     const arrival=z>-378&&a===141.6
     // Tree roots, salt and the crumbling verges produce local clusters
     // of damage, leaving longer stretches of whole slabs between them.
     const root=crest?(x===239&&N===c||x>242&&(N===c||S===d)):
       gardens.some(([u,v])=>u>=L-.22&&u<=R+.22&&v>=N-.22&&v<=S+.22)
     const scar=.52+.21*sin(x*.52+z*.21)+.27*cos(z*.66-x*.34)
     const damage=crest?.18+.44*scar+.41*((x-a)/(b-a))**2:(edging?.38:.09)+scar*.67
     const wear=arrival?0:root?1:Math.min(1,damage)
     const gap=()=>.009+.29*wear**2*noise()**3
     const l=L+gap(),r=R-gap(),n=N+gap(),s=S-gap()
     const sprout=(u,v,f)=>{
       for(let h=0;h<2+4*f;h++){
         const t=noise()*6.28,q=noise()*.32*f
         plants.tuft(u+cos(t)*q,base(u,v)-.032,v+sin(t)*q,.23+.54*f,(.13+noise()*.39)*f,t,h%4?4:8,.94)
       }
     }
     if(root||wear>.8&&noise()<.31||r-l<.14||s-n<.14){
       sprout(x,z,.77+noise()*.52)
       sprout(x+(R-L)*.31,z-.32,.81)
       spall(k,x,base(x,z)+.007,z,(R-L)*.47,(S-N)*.47,11,.23)
       continue
     }
     const cut=()=>.01+.43*wear*noise()**2
     const corner=[cut(),cut(),cut(),cut()]
     const dx=r-l,dz=s-n
     const pts=[[l,n+corner[0]*dz],[l,s-corner[1]*dz],[l+corner[1]*dx,s],[r-corner[2]*dx,s],
       [r,s-corner[2]*dz],[r,n+corner[3]*dz],[r-corner[3]*dx,n],[l+corner[0]*dx,n]]
     const level=.03+wear*(noise()*.029-.004),tilt=(noise()-.5)*.023*wear
     const top=(u,v,lift=0)=>[u,base(u,v)+level+tilt*(u-x+v-z)+lift,v]
     const edge=pts.map(([u,v])=>top(u,v))
     const tone=k.mul(crest?0xc2beae:0xcbb691,1.04-wear*noise()*.39)
     // A few slabs have parted across a diagonal. Leave a real split
     // between the two pieces and put the displaced fragments in it.
     const split=wear>.48&&dx>.94&&dz>.94&&noise()<.26
     if(split){
       const q=noise()<.5?edge:edge.slice(2).concat(edge.slice(0,2))
       const mid=(i,j,f)=>q[i].map((v,k)=>v+(q[j][k]-v)*f)
       const A=mid(0,1,.16),B=mid(4,5,.13)
       const C=mid(0,1,.24),D=mid(4,5,.21)
       k.face([q[0],A,D,...q.slice(5)],tone,'floor')
       k.face([C,...q.slice(1,5),B],k.mul(tone,.87),'floor')
       k.face([D,A,below(A,.09),below(D,.09)],0x786b56,'wall')
       k.face([C,B,below(B,.09),below(C,.09)],0x786b56,'wall')
       spall(k,x,base(x,z)+.012,z,.22,.22,4,.12)
       if(noise()<.55)sprout(x,z,.69)
     }else k.face(edge,tone,'floor')
     for(let e=0;e<edge.length;e++){
       const A=edge[e],B=edge[(e+1)%edge.length]
       k.face([B,A,below(A,.12),below(B,.12)],e%2?0x93816a:0x786b56,'wall')
       if(e%2&&corner[((e+1)%8)>>1]>.18&&noise()<.64){
         const u=(A[0]+B[0])*.5,v=(A[2]+B[2])*.5
         sprout(u,v,.63+noise()*.44)
       }
     }
     // Fade the old red alignment stripe on surviving pieces only.
     // Its ragged ends stop before the chipped corners of the same tile.
     const across=crest?(z< -527?-529.78:-524.42):long?c+.48:a+.48
     if(!split&&across>(long?n:l)+.08&&across<(long?s:r)-.08&&noise()>.12+wear*.22){
       const start=long?l+dx*Math.max(corner[0],corner[1]):n+dz*Math.max(corner[0],corner[3])
       const end=long?r-dx*Math.max(corner[2],corner[3]):s-dz*Math.max(corner[1],corner[2])
       const u=start+.02+wear*.43*noise(),v=end-.02-wear*.24*noise()
       const paintAt=(t,f)=>long?top(t,across+f,.012):top(across+f,t,.012)
       if(v-u>.22){
         const q=[paintAt(u,-.062),paintAt(u+.085*wear,.059),paintAt(v-.13*wear,.058),paintAt(v,-.045)]
         k.face(long?q:q.reverse(),crest?0x467979:noise()<.24?0xb67350:0xba5437,'wall')
         if(crest&&i%2&&v-u>.73){
           k.face([paintAt(u+.06,.12),paintAt(u+.09,.21),paintAt(v-.23,.21),paintAt(v-.18,.12)],0xb35839,'wall')
         }
       }
     }
   }
 }
 walk(141.6,148.4,-435,-375.98)
 walk(141.6,154,-455.51,-435)
 walk(78,141.6,-414.85,-410.14)
 walk(98,104,-418,-414.85)
 // Keep the red bridge approaches and older paving independent of
 // upstream edits to the pattern of chipped corners and missing slabs.
 seedPaving=4179336659
 const {x:bx,z:bz}=redBridge
 walk(148.4,bx-9.8,bz-2.8,bz+2.8)
 walk(bx+9.8,204,bz-2.8,bz+2.8)
 walk(198,204,-426,-421)
 walk(132,141.6,-388,-382)
 // The dam road continues to the last lookout pier. Use the island's
 // casting joints and chipped slabs as the path rises into Fern Trail.
 k?.group('summit')
 walk(230,244,-531,-523,true)
 k?.group('island')
 // A short branch between the pine and the corner of the baths.
 const west=184,east=188,terrace=-411.4
 walk(west,east,bz+2.8,terrace)
 const onBathWalk=(x,z)=>x>west-.15&&x<east+.15&&z>bz+2.8&&z<terrace+4
 for(const [x,z,h,red] of gardens){
   const y=height(x,z)
   solid?.(x-.27,x+.27,y-.36,y+h*.64,z-.27,z+.27,{tree:true})
   if(!k)continue
   if(red)maple({...k,rootGround:height},x,y,z,h,x*17)
   else cloudPine({...k,group(){}},x,y,z,h,x*13-z)
 }
 // Split advertising fins from the former campus colonnade. One beam
 // survives with the thermal-system motif repeated on the low benches.
 foreground(()=>{
   for(const [x,z,h] of [[139,-377,5.1],[151,-378,8.4],[139,-394,4.8],[150.43,-390.37,7.8],
      [138,-430,9],[153,-430,2.6],[157,-444,6.2],[137,-444,6.2]]){
     block(x-1,x+1,0,h-.47,z-.72,z+.72)
     block(x-1,x+1,h-.47,h,z-.72,z+.72,paint)
     if(!k)continue
     k.slab(x-.59,x+.59,.66,h-.84,z+.722,z+.76,ink)
     for(let j=0;j<3;j++)k.slab(x-.39+j*.29,x-.24+j*.29,1,h-1.12,z+.762,z+.79,j===1?gold:grey)
     if(h>5){
       k.profile([[x-1,h],[x-1.38,h+1.21],[x-.1,h+1.14],[x+1,h]],z-.72,z+.72,ivory)
       ivy.push([x,h+.91,z+.77,1.44,2.8,'x',0,1])
     }
   }
 })
 block(136.34,158.35,6.02,7.12,-445,-443.05)
 for(let j=0;j<4;j++){
   k?.slab(138.5+j*4,141.61+j*4,5.93,6.03,-444.76,-443.18,ink)
   k?.slab(139+j*4,141+j*4,5.86,5.96,-444.5,-444.08,j===2?grey:light,j===2?'lit':'lamp')
   ivy?.push([138+j*5.46,7.14,-443,3.8,1.61+j%3,'x',0,1])
 }
 // Face the avenue from the grass just before the Seed Bank turn.
 for(const [x,z,turned] of [[139.42,-406.4,true],[154,-408],bankSeat,[163,-435],[129,-424],[124.4,-383.46]]){
   const span=(r,a,b,y,Y)=>turned?[x+a,x+b,y,Y,z-r,z+r]:[x-r,x+r,y,Y,z+a,z+b]
   block(...span(2.28,-.67,.67,-.4,.47),ivory,'wall')
   k?.slab(...span(2.28,-.67,-.36,.48,.61),paint)
   for(let j=0;j<3;j++)k?.slab(...span(2.21,-.32+j*.31,-.054+j*.31,.47,.52),umber,'floor')
   if(turned){
     solid?.(...span(2.28,-.67,-.36,.47,.61))
     solid?.(...span(2.21,-.32,.566,.47,.52))
   }
 }
 // Instrument tower at the western end of the quay.
 k?.group('receiver')
 serviceDeck(solid,k)
 solid?.(92.87,106.7,-1,24.14,-406.6,-396.73)
 for(let j=0;j<5;j++){
   const x=93+j*2.68
   block(x,x+.61,-.2,17.6,-397.21,-395.71,grey,'wall')
   k?.slab(x+.63,x+2.53,.3,16.6,-397.04,-396.92,ink)
   for(let i=0;i<12;i++)k?.slab(x+.63,x+2.52,1+i*1.25,1.28+i*1.25,-396.97,-396.7,i%4?grey:paint)
 }
 // Enter the dish from behind, via two perpendicular stair flights.
 for(let j=0;j<35;j++){
   const a=-386-j*.5,b=133-j*.4
   for(const [l,r,n,s,h] of [[132,135.5,a-.5,a,.2*(j+1)],[b-.4,b,-407.6,-404.1,7+.2*(j+1)]]){
     block(l,r,h-.79,h,n,s,ivory,'floor',{step:true})
     if(j%7===5)foreground(()=>block(l+.23,l+.59,-1,h-.82,n+.06,n+.36,grey))
   }
 }
 block(132,135.5,6.17,7,-407.6,-403.5,ivory,'floor',{step:true})
 block(114.94,119.13,13.48,14,-407.6,-403,ivory,'floor',{step:true})
 for(const [a,b] of [[[135.42,1,-386],[135.42,8,-403.5]],[[135.42,8,-403.5],[135.42,8,-407.5]],
    [[135.42,8,-407.5],[133,8,-407.5]],[[133,8,-407.5],[119,15,-407.5]]]){
   handrail(solid,[a[0],a[1]+.067,a[2]],[b[0],b[1]+.067,b[2]])
   k?.beam(a,b,.091,gold)
   const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/2)
   for(let j=0;j<=n;j++){
     const p=a.map((v,i)=>v+(b[i]-v)*j/n)
     k?.beam(p,[p[0],p[1]-1.14,p[2]],.064,paint)
   }
 }
 labLandingRail(solid,k)
 block(104.95,129.05,13.68,14.08,-403.96,-382.31,0xa99d87,'floor',{step:true})
 block(104.98,129.02,17.71,18.36,-403.91,-382.5,grey)
 for(const [a,b] of [[105,115.39],[118.63,129]])block(a,b,14,17.79,-404.42,-403.72)
 for(const x of [105,128.54])block(x,x+.46,14,17.82,-403.71,-382.55,grey)
 solid?.(105,129,14,17.71,-382.64,-382.33,{safety:true})
 k?.group('labNear')
 foreground(()=>{
   for(const x of [108.1,125.88])block(x-.85,x+.85,14,15.27,-398.28,-385,grey,'wall')
   block(114.43,119.57,14,15.02,-394.43,-391.57,ink,'wall')
 })
 if(!k)return
 receiverRear(k,ivy)
 const {slab,beam}=k
 foreground(()=>{
   for(const x of [108.1,125.88])for(let i=0;i<6;i++){
     const z=-397.5+i*2.08
     slab(x-.69,x+.69,15.27,15.42,z-.65,z+.66,ink)
     beam([x,15.4,z],[x,16.25,z],.44,i===4?blue:0x79989b,'iron',10)
     beam([x,16.23,z],[x,16.34,z],.46,ink,'iron',12)
     for(let j=0;j<3;j++)slab(x-.52+j*.28,x-.35+j*.28,15.42,15.45,z+.4,z+.58,i%3?light:blue,'lit')
   }
 })
 for(let i=0;i<5;i++){
   const z=-401+i*3.77
   slab(105.1,128.9,17.27,17.72,z,z+.31,ink)
   for(const x of [110,121])slab(x,x+2.44,17.2,17.27,z,z+.28,i%3?light:grey,i%3?'lamp':'iron')
 }
 // Some of the signal drawers are still live. Missing panels reveal
 // connection looms and the instruments fixed to the surviving racks.
 foreground(()=>{
   for(let i=0;i<6;i++)for(const s of [-1,1]){
     const z=-397.55+2.08*i,x=s<0?109:125
     for(let j=0;j<2;j++){
       const h=14.23+j*.51
       slab(x-.081,x+.081,h,h+.47,z-.71,z+.71,i===2&&j?ink:0x635a54)
       slab(x-.098,x+.098,h+.28,h+.35,z-.25,z+.25,ink)
       if(j)for(let v=0;v<5;v++){
         const b=z-.61+v*.074
         slab(x-.11,x+.11,h+.12,h+.21,b,b+.04,i%3===2?grey:v===2?light:blue,'lit')
       }
     }
     for(let j=0;j<6;j++){
       const a=x+s*(2.22-.11*j)
       slab(a-.036,a+.036,14.14,17.68,z-.5,z+.49,j===4?umber:ink)
       beam([a,17.51,z],[a,15.07,z+.4],.043,j%3?grey:gold)
     }
     if(i%2===0){
       const u=x+s*2.57
       k.line([[u,17.68,z],[u-s*1.28,17.34,z],[x,16.66,z+.58],[x-s*.31,16.74,z+1.2],[x-s*.62,17.5,z+1.8]],.048,ink)
       ivy.push([x+s*1.6,17.55,z+.41,.82,2.22,'z',0,-s])
     }
   }
 })
 for(const x of [111.5,122.5]){
   slab(x-.05,x+.05,14.082,14.096,-401,-383,0xbaa158)
   for(let i=0;i<20;i++)slab(x+.24,x+.64,14.082,14.096,-401+i*.87,-400.91+i*.87,0x877962)
 }
 foreground(()=>{
   for(const z of [-394.39,-391.64]){
     for(let i=0;i<6;i++){
       const x=114.53+i*.83
       slab(x,x+.79,14.26,14.89,z-.13,z+.13,i===1?grey:0x475359)
       for(let j=0;j<4;j++)slab(x+.1,x+.68,14.36+j*.097,14.41+j*.097,z-.17,z+.17,i%4===2&&j===3?gold:ink,'iron')
     }
   }
   // Channel plot in luminous sounding contours. Outlying points denote the
   // last returning echoes from the ruined crossing.
   for(let i=0;i<8;i++){
     const line=[]
     for(let j=0;j<=29;j++){
       const a=j*PI*2/29,r=(1+.17*sin(3*a+i*.12)+.14*cos(5*a))*(1-i*.116)
       line.push([117+2.12*cos(a)*r,15.07+i*.149,-393+1.19*sin(a)*r])
     }
     k.line(line,.021,i===7?light:0x87ffff,'lit')
   }
   for(let i=0;i<7;i++)beam([115.4+i*.56,15.05,-392],[115.4+i*.56,15.19+.48*sin(i)**2,-392],.04,light,'lit')
 })
 for(let j=0;j<6;j++){
   const x=107.6+j*3.63
   slab(x,x+.18,14,17.71,-382.83,-382.29,ink)
 }
 let seed=32429
 const rnd=(a=0,b=1)=>a+(b-a)*(seed=Math.imul(seed,16807)>>>0)/4294967296
 for(const [x,z,h] of gardens){
   for(let i=0;i<218;i++){
     const a=rnd(0,PI*2),r=rnd(.4,h*.84)
     const X=x+cos(a)*r,Z=z+sin(a)*r
     if(riverWear(X,Z)>.26||X>141&&X<149||Z<-410&&Z>-415||onBathWalk(X,Z)||
       Z<-415&&Z>-421&&X>148||X>131&&X<136&&Z> -409&&Z<-385||nearBankSeat(X,Z)||riverWater(X,Z)!=null)continue
     const y=height(X,Z)
     plants.tuft(X,y,Z,rnd(.6,1.4),rnd(.28,.93),a,i%3?i%6:8,rnd(.81,1.14),height)
     if(i%52===0)plants.poppies(X,y,Z,rnd(.61,1.13),rnd,height)
   }
 }
 // Bands of windblown grasses trace the shoreline, broken by open lawns.
 for(const [cx,cz,w,d] of [[95,-416,8,1.05],[84,-407,6,2],[95,-407,3,1.5],
   [84,-440,2,14],[117,-438,2.35,12],[126,-453,7,3],[121,-459,9,2],
   [126,-426,3,6],[137,-434,3,5],[104,-374,9,2],[128,-375,9,2],[157,-374,7,2.8],
   [175,-378,2,9],[164,-411,10,2.6],[167,-387,7,3],[183,-411,5,2.4],
   [201,-413,10,1.7],[196,-373,11,2.6],[220,-391,3,17],[173,-461,3,10]]){
   for(let j=0;j<Math.ceil(4*w*d);j++){
     const a=rnd(0,PI*2),r=rnd(.15,1.08),x=cx+cos(a)*w*r,z=cz+d*sin(a)*r
     const y=height(x,z)
     if(y<-.4||riverWater(x,z)!=null||riverWear(x,z)>.26)continue
     // Grasses frame the short branch and stop at the bath terrace.
     if(onBathWalk(x,z)||x>181.4&&x<217.1&&z>=terrace&&z<=-372.6)continue
     plants.tuft(x,y,z,rnd(.66,1.68),rnd(.55,1.37)*(1.15-.54*r),a,j%5,rnd(.82,1.14),height)
     if(j%64===0)plants.poppies(x,y,z,.94,rnd,height)
   }
 }
 // Low banks of oat grass and small ferns around the broken stone
 // below the nursery maple, with gaps for the scattered limestone chips.
 for(const [cx,cz,w,d] of [[109.26,-466.73,.87,1.74],[111.19,-464.12,1.58,.91],
   [114.42,-464.37,2.11,.79],[117.3,-465.84,.81,1.49],[118.36,-468.44,.69,1.95]]){
   for(let i=0;i<57;i++){
     const a=rnd(0,2*PI),r=rnd(.14,1.13),x=cx+w*r*cos(a),z=cz+d*r*sin(a)
     const h=rnd(.44,.86)*(1.08-r*.48)
     plants.tuft(x,height(x,z),z,rnd(.57,1.1),h,a,i%4===0?8:i%7,rnd(.88,1.17),height)
   }
 }
 // Short grass catches along the shaded footings. Leave open turf
 // through the middle, with a few poppies on the sunlit outer verge.
 for(const [cx,cz,w,d,n,bloom] of [
   [139.1,-409.36,1.13,.48,22,1],[138.36,-407.61,.36,.59,9],
   [135.66,-407.12,1.53,.92,29],[134.17,-408.68,.74,.62,13,1],
   [132.64,-403.17,.89,1.65,25],[132.19,-398.77,.74,.98,13],
   [129.58,-407.24,2.34,.64,31],[124.83,-407.54,1.68,.8,27],
   [119.94,-407.15,1.23,.51,13],[126.3,-400.55,.64,1.27,16],
   [136.06,-390.07,.49,1.66,22],[138.13,-393.12,.61,.45,14],
   [139.97,-393.19,.45,.31,9],[137.84,-405.03,.74,.88,11],
   [135.78,-406.02,.73,.94,9],[136.63,-409.11,.8,.48,7]
 ]){
   for(let i=0;i<n;i++){
     const a=rnd(0,2*PI),r=Math.sqrt(rnd()),x=cx+w*r*cos(a),z=cz+d*r*sin(a)
     const h=rnd(.39,.79)*(1.08-.48*r)
     plants.tuft(x,height(x,z),z,rnd(.45,1.08),h,rnd(0,2*PI),i%4?i%7:8,rnd(.84,1.13),height)
   }
   if(bloom)plants.poppies(cx,height(cx,cz),cz,.69,rnd,height)
 }
 plants.finish(scene,'Station · orchard understory').userData.lowerCoast=true
}
