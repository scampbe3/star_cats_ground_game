import {foreground} from './foreground.js'
import {random} from './highland-stone.js'
import {contacts} from './contact-shade.js'
import {patch} from './botany.js'
import {seedPorch,seedPathX} from './plains-plan.js'

const {sin,cos,PI,max,min}=Math
// Local +Z looks down the side path toward the Rolling Plains track.
const {x:X,z:Z}=seedPorch,porch=12,apron=.43
const p=([x,y,z])=>[X+x,y,Z+z]
const chalk=0xf5dfb8,ochre=0xd49948,red=0xcd4d2b,teal=0x29636a,steel=0x384549,
  dark=0x1a282c,bronze=0xb47839,linen=0xffeac1,lilac=0x9965b2,gold=0xf1b442
const step={step:true}
const arc=(x,i)=>1.77+1.36*i-.083*x*x
const half=3.41,soilTop=i=>10.17-.78*i

// Suppress the local plants after sampling to keep the rest of the meadow
// on the same seed. Grass can stand in the cracks beside the bottom step.
export function seedHousePlot(x,z){
 const u=x-X,v=z-Z
 return u> -5.99&&u<4.1&&v> -4.61&&v<(u< -2.75?9.5:5.15-.082*u*u)
}

export function seedHouse(solid,k,scene,ground){
 const rand=random(423383)
 const box=(x,X1,l,h,z,Z1,c,m='shell')=>k?.slab(X+x,X+X1,l,h,Z+z,Z+Z1,c,m)
 const hit=(x,X1,l,h,z,Z1,flags)=>solid?.(X+x,X+X1,l,h,Z+z,Z+Z1,flags)
 const bar=(a,b,r,c,n=7,m='iron')=>k?.beam(p(a),p(b),r,c,m,n,true)
 const face=(v,c,m='iron')=>k?.face(v.map(p),c,m)
 const shape=(v,a,b,c,m='iron')=>k?.profile(v.map(([x,y])=>[X+x,y]),Z+a,Z+b,c,m)
 const blocks={box,hit,bar,face,shape,rand,k}
 k?.group('plainSeedHouse')
 // Vertical stone courses under the porch embed directly in the hillside.
 hit(-5.2,3.59,6.2,porch,-3.95,apron,step)
 if(k){
   k.group('plainSeedStone')
   box(-5.2,3.59,7,porch-.17,-3.95,-.04,0x998e79,'wall')
   k.group('plainSeedHouse')
   for(let i=0;i<6;i++)for(let j=0;j<3;j++){
     const x=-5.2+i*1.465,z=-3.95+j*1.46
     box(x,x+1.455,porch-.19,porch,z,z+1.45,k.mul(0xd6c7a6,rand(.92,1.06)),'floor')
   }
   for(let j=0;j<5;j++)stone(blocks,-2.90+j*1.43,-.08,1.71,1.03,11.92-j%2*.055,9.28)
   for(const s of [-1,1]){
     const edge=s<0?-4.65:3.38
     for(let i=0;i<4;i++)stone(blocks,edge,-3.49+i*.9,1.15,1.42,11.86-.1*sin(i),6.02)
     for(let j=0;j<3;j++)stone(blocks,s*(3.16+j*.25),-3.68+j*1.02,1.20,2.04,14.22-j*.76,11.25)
     for(let j=0;j<3;j++)stone(blocks,s*(3.66+j*.34),-4.23,1.49,2.27,14.43-j*.97,8.41)
   }
   for(let j=0;j<5;j++)stone(blocks,-2.64+j*1.39,-4.86,1.92,1.33,14.95+.38*cos(j*1.57),9.61)
 }
 for(const s of [-1,1]){
   const a=s<0?-4.28:2.63
   hit(a,a+1.65,10,14.06,-4.15,-2.88)
   hit(a,a+1.37,11,13.25,-2.88,-1.97)
   hit(a,a+1.07,11,12.57,-1.97,-1.11)
 }
 hit(-3.38,3.38,10.1,14.95,-5.36,-3.84)
 // Toe boulders break up the sheer sides where the turf drops away.
 for(const [x,z,r,h,l] of [[-5.31,-2.18,1.28,10.65,7.1],[-5.54,-.28,1.03,10.36,7],[-5.48,1.54,1.18,9.91,7],[-5.52,3.61,1.19,9.17,6.6],[3.54,.14,1.04,10.69,6],[3.56,1.86,1.13,9.02,5.94],[3.89,3.29,.83,7.68,5.74]]){
   if(k)stone(blocks,x,z,r*1.42,r*1.97,h,l)
   hit(x-r*.59,x+r*.59,l,h,z-r*.75,z+r*.75)
 }
 // Individual cut stair treads and paired coping stones on the exposed cheek.
 for(let i=0;i<21;i++){
   const a=apron+.427*i,b=a+.427,h=porch-.25*i
   hit(-5.2,-3.46,6.25,h,a,b,step)
   if(!k)continue
   k.group('plainSeedStone')
   box(-5.18,-3.48,6.3,h-.145,a,b,0x8b7866,'wall')
   k.group('plainSeedHouse')
   const joint=-4.39+sin(i*7.9)*.32
   for(const [u,v] of [[-5.2,joint-.008],[joint+.007,-3.46]])
     box(u,v,h-.15,h,a-.005,b+.024,k.mul(0xe4c9a1,rand(.87,1.07)),'floor')
   if(i%2===0&&i<16)stone(blocks,-5.23,a+.28,.95,1.18,h-.16,6.52)
 }
 for(let i=0;i<3;i++){
   const h=soilTop(i)
   // Short chords follow the arc. The two narrow block courses and
   // the earth share a walkable top, so feet never catch on the joints.
   for(let j=0;j<18;j++){
     const a=-half+2*half*j/18,b=a+2*half/18
     hit(a,b,5.03,h+.047,i?arc((a+b)/2,i-1)-.14:0,arc((a+b)/2,i),step)
   }
   if(k)terrace(blocks,i)
 }
 // Continue the rock shoulder along the exposed stair cheek. Keep
 // the tallest edges below the tread and clear of the route up.
 const footing={...blocks,rand:random(17407)}
 for(const [x,z,w,d,h] of [[-3.31,3.57,.79,1.12,9.07],[-3.25,4.54,1.17,1.32,8.63],
    [-3.17,5.76,1.38,1.62,7.94],[-3.30,7.02,.97,1.56,7.53],[-3.29,8.06,.66,1.14,7.16]]){
   if(k)stone(footing,x,z,w,d,h,6.14)
   hit(-3.46,x+.48*w,6.16,h,z-.45*d,z+.45*d,step)
 }
 if(k){
   plant(blocks,scene,ground)
   contacts(scene,'Seed house · porch and cot',[
     [X-1.5,12.008,Z-.61,.78,.56,.74],[X-.89,12.009,Z-.56,.31,.28,.74],
     [X-.6,12.007,Z-2.87,1.7,.86,.85],[X+2.48,soilTop(2)+.006,Z+3.50,.37,.33,.78]
   ])
 }
 hut(blocks)
 foreground(()=>furnish(blocks))
}

function stone({face,k,rand},x,z,w,d,h,l){
 k.group('plainSeedStone')
 const count=7
 const ring=(r,y,dx=0)=>Array.from({length:count},(_,i)=>{
   const a=2*PI*(i+.47)/count
   return [x+dx+cos(a)*w*r*rand(.91,1.12),y+(i%2?.068:0),z+sin(a)*d*r*rand(.89,1.09)]
 })
 const points=[ring(.69,l,rand(-.09,.09)),ring(.62,h-rand(.29,.54)),ring(.44,h,rand(-.08,.08))]
 const c=k.mul(0xbfb7a8,rand(.85,1.11))
 for(let i=0;i<count;i++){
   const j=(i+1)%count
   for(let t=0;t<2;t++){
     const a=points[t],b=points[t+1]
     face([a[i],b[i],a[j]],c,'wall')
     face([b[i],b[j],a[j]],k.mul(c,rand(.88,1.07)),'wall')
   }
   face([points[2][j],points[2][i],[x,h+.085,z]],c,'wall')
 }
 k.group('plainSeedHouse')
}

function terrace({face,box,k,rand},i){
 const h=soilTop(i),left=-half,right=half
 // In plan the winding runs along the front, from left to right.
 function block(a,b,backA,backB,frontA,frontB,y,H,c,m){
   const ring=t=>[[a,t,frontA],[b,t,frontB],[b,t,backB],[a,t,backA]]
   const q=ring(y),r=ring(H)
   face(r,c,m)
   for(let j=0;j<4;j++){
     const n=(j+1)%4
     face([q[j],q[n],r[n],r[j]],c,m)
   }
 }
 k.group('plainSeedStone')
 for(let j=0;j<16;j++){
   const a=left+j*half/8,b=a+half/8,back=u=>i?arc(u,i-1)-.06:-.18
   block(a,b,back(a),back(b),arc(a,i)-.04,arc(b,i)-.04,5,h,k.mul(0x70503a,rand(.88,1.08)),'wall')
 }
 for(let row=0;row<6;row++){
   const base=h+.048-.317*row
   for(let j=0;j<12;j++){
     const a=max(left,left+(j-(row%2)*.52)*.62)+.006,b=min(right,left+(j+1-(row%2)*.52)*.62)-.006
     if(a>=b)continue
     block(a,b,arc(a,i)-.22,arc(b,i)-.22,arc(a,i)+.042,arc(b,i)+.042,
       base-.309,base,k.mul(0xdbbf97,rand(.77,1.13)),'wall')
   }
   for(const a of [left,right-.185]){
     const z=i?arc(half,i-1)-.04:0
     box(a-.01,a+.195,base-.31,base,z,arc(half,i)-.035,k.mul(0xdbbf97,rand(.81,1.06)),'wall')
   }
 }
 k.group('plainSeedHouse')
}

// The same crop at three stages, from the nursery against the ridge to
// the oldest heads on the dry, sunny outer wall.
function plant({face,k,bar,rand},scene,ground){
 const leaves=patch(true)
 function blade(x,y,z,a,r,h,w,c){
   const q=(d,t,l)=>[x+d*cos(a)+l*sin(a),y+t,z+d*sin(a)-l*cos(a)]
   const root=q(0,0,0),tip=q(r,h,0),spine=q(.62*r,.76*h,0)
   for(const s of [-1,1]){
     const wing=q(.53*r,.57*h,s*w)
     const v=[root,wing,tip,spine]
     const tint=k.mul(c,s>0?1.08:.81)
     face(v,tint)
     face(v.reverse(),tint)
   }
 }
 for(let j=0;j<2;j++)for(let i=-6;i<=6;i++){
   const x=i*.46+rand(-.06,.07),z=(arc(x,0)-.23)*(.29+.42*j),y=soilTop(0)
   const a=rand(0,2*PI),size=rand(.7,1.21)
   bar([x,y-.02,z],[x,y+.102,z],.014,0x789333,4)
   for(let s=0;s<3;s++)blade(x,y+.085,z,a+s*2.3,.15*size,(s===2?.19:.095)*size,.068*size,s===2?0x8fa829:0xb9c92b)
 }
 for(let i=-5;i<=5;i++){
   const x=i*.55,z=arc(x,1)-.81+rand(-.11,.11)
   leaves.poppies(X+x,soilTop(1),Z+z,rand(.94,1.07),rand)
   for(let n=0;n<7;n++)blade(x,soilTop(1)-.02,z,rand(0,6.28),rand(.22,.34),rand(.16,.47),.068,n%2?0x78902f:0x647728)
 }
 for(let i=-7;i<=7;i++)for(let j=0;j<3;j++){
   const x=i*.406+rand(-.06,.06),z=arc(x,2)-.45-.36*j+rand(-.07,.07),y=soilTop(2)
   if((x-2.48)**2+(z-3.50)**2<.32**2)continue
   if(i>=4&&rand()>.23){
     const h=rand(.45,.77),a=x+rand(-.069,.069)
     bar([x,y,z],[a,y+h,z],.015,0x92722c,4)
     pod(a,y+h,z,.077)
   }else for(let s=0;s<7;s++){
     const a=rand(0,PI*2),u=x+.076*cos(a),v=z+.07*sin(a)
     bar([u,y-.013,v],[u+.078*cos(a),y+rand(.12,.29),v+.078*sin(a)],.023,s%2?0xd89d44:0xeecc76,4)
   }
 }
 function pod(x,y,z,r){
   for(let j=0;j<8;j++){
     const q=(index,v,h)=>[x+cos(index*PI*.25)*r*v,y+r*h,z+sin(index*PI*.25)*r*v]
     for(const [a,b,h,t] of [[.24,1,-1.13,-.61],[1,.93,-.61,.49],[.93,.48,.49,1.03]]){
       face([q(j,a,h),q(j,b,t),q(j+1,b,t),q(j+1,a,h)],j%2?0xd8a754:0xa67537)
     }
   }
   bar([x,y+r*.95,z],[x,y+r*1.24,z],r*.74,bronze,8)
 }
 // A soft sack left by the uncut heads.
 const q=(i,r,h)=>[2.48+r*cos(i*PI/6),soilTop(2)+h,3.50+r*sin(i*PI/6)]
 for(let i=0;i<12;i++){
   for(const [a,b,h,t,c] of [[.19,.24,-.02,.11,linen],[.24,.18,.11,.32,chalk],
     [.18,.207,.32,.39,linen],[.207,.153,.39,.39,0xd2a774],[.153,.167,.39,.31,bronze]]){
     face([q(i,a,h),q(i,b,t),q(i+1,b,t),q(i+1,a,h)],k.mul(c,rand(.79,1)))
   }
 }
 bar(q(0,0,.21),q(0,0,.32),.176,0x76512a,10)
 for(let i=0;i<6;i++)pod(...q(2*i,.104,.353),.049)
 pod(...q(0,0,.392),.059)
 function ivy(x,y,z,size){
   for(let i=0;i<2;i++){
     const u=x+.13*i,h=y+.105,v=z+i*.075,s=size*(i?.68:1)
     leaves.card(p([u-.21,h-s,v+.19]),p([u+.24,h-s,v+.16]),p([u+.29,h,v]),p([u-.18,h,v]),12,.01,.92)
   }
 }
 for(const [i,x,s] of [[0,-2.51,.79],[0,.63,.53],[0,2.03,.53],[1,-1.65,.76],[1,1.27,.6],[2,-2.4,.62],[2,.25,.59],[2,3.06,.75]])
   ivy(x,soilTop(i),arc(x,i)+.097,s)
 for(const [x,y,z,s] of [[-2.26,11.91,.52,1.39],[1.05,11.91,.48,.61],[2.88,11.91,.54,1.24],[-3.15,13.32,-1.20,1.05],[3.07,13.24,-1.18,.82]])ivy(x,y,z,s)
 for(const [x,y,z] of [[-3.12,12,-.44],[3.17,12,-.63],[-2.46,12,.27],[2.89,12,.23],
    [-3,soilTop(0),.54],[2.92,soilTop(0),.58],[3.49,10.69,.48],[3.58,9.02,2.05],[3.91,7.68,3.39],
    [-5.23,10.84,2.39],[-5.23,9.84,4.16],[-5.23,8.84,5.87],[-5.23,8.34,6.66]]){
   for(let i=0;i<6;i++)
     leaves.tuft(X+x+rand(-.16,.16),y-.07,Z+z+rand(-.11,.11),rand(.38,.71),rand(.32,.68),i*2.38,i%3?6:5,1.04)
 }
 leaves.finish(scene,'Seed house · poppies and runners')
 // A few escaped flowers lead the eye into the fork, with larger groups
 // on the banks just below the garden. Keep the middle open to travel.
 const border=patch(true),rnd=random(57015)
 for(const [z,s,n] of [[59,1,4],[56,-1,2],[50,-1,3],[42,1,2],[34,1,3],[25,-1,2],[21,1,3],
    [10,1,4],[8,-1,2],[4,1,3],[-3,-1,3],[-8,1,2],
    [-13,-1,4],[-16,1,3],[-21,1,6],[-24,-1,5],[-26,1,6],[-27.5,-1,4]]){
   for(let i=0;i<n;i++){
     const v=z+rnd(-1.41,1.41)
     const dx=seedPathX(v+.5)-seedPathX(v-.5)
     const x=seedPathX(v)+s*rnd(1.92,3.7)*Math.sqrt(1+dx*dx)
     border.poppies(x,0,v,rnd(.86,1.33),rnd,ground)
   }
 }
 border.finish(scene,'Seed house · field path')
}

function hut({hit,box,shape,face,bar,k}){
 // The rear of the little flat-roofed field station is cut into limestone.
 hit(-2.56,2.56,porch,14.65,-3.98,-3.72)
 hit(-2.56,-2.24,porch,14.65,-3.72,-1.22)
 hit(2.24,2.56,porch,14.65,-3.72,-1.22)
 hit(-2.61,2.61,14.32,14.7,-3.84,-.94)
 hit(-2.62,-.69,12,14.34,-1.47,-1.02)
 hit(1.25,2.62,12,14.34,-1.47,-1.02)
 const panelTop=z=>14.91-.50*(z+1.2)
 foreground(()=>hit(-1.12,1.65,14.68,panelTop(-2.6),-2.6,-1.2,{step:true,incline:(x,z)=>panelTop(z-Z)}))
 if(!k)return
 box(-2.56,2.56,12,14.36,-3.98,-3.72,0xb49e7b,'wall')
 box(-2.56,-2.24,12,14.36,-3.72,-1.22,0xb6a788,'wall')
 box(2.24,2.56,12,14.36,-3.72,-1.22,0xb6a788,'wall')
 box(-2.61,2.61,14.32,14.7,-3.9,-.95,chalk,'floor')
 box(-2.25,2.25,11.97,12.142,-3.74,-3.59,steel,'iron')
 for(const x of [-2.25,2.17])box(x,x+.08,11.97,12.142,-3.6,-1.34,steel,'iron')
 for(const s of [-1,1]){
   const a=s<0?-1.94:1.27
   shape([[s*2.9,12],[s*2.6,14.62],[a,14.62],[a,12]],-1.5,-.99,chalk,'wall')
   box(min(a,2.68*s),max(a,2.68*s),14.37,14.52,-1.53,-.965,red,'wall')
   box(a-.055,a+.055,12,14.34,-1.48,-.935,steel,'iron')
 }
 box(-2.61,2.61,14.368,14.52,-.963,-.923,red,'wall')
 box(-2.03,1.39,14.2,14.34,-1.43,-.942,steel,'iron')
 box(-1.98,1.31,14.254,14.285,-1.18,-.918,bronze,'iron')
 // Slatted sliding shutter left open, with the brass handhold accessible.
 box(-1.96,-.69,12,14.24,-1.32,-1.105,0x163d43,'wall')
 for(let i=0;i<7;i++){
   const u=-1.92+.174*i
   box(u,u+.163,12.02,14.23,-1.14,-1.068,i%2?0x29636a:0x326f70,'wall')
   for(const y of [12.27,13.93])bar([u+.08,y,-1.07],[u+.08,y,-1.047],.018,bronze)
 }
 for(const h of [12.84,13.2])bar([-.823,h,-1.11],[-.823,h,-.947],.023,bronze)
 bar([-.823,12.82,-.947],[-.823,13.22,-.947],.032,ochre)
 // Louver, pressure gauge and armored conduit continued from the roof.
 box(1.5,2.42,13.45,14.09,-1.08,-.913,steel,'iron')
 box(1.56,2.36,13.5,14.04,-.94,-.898,dark,'iron')
 for(let i=0;i<6;i++)box(1.59,2.33,13.52+i*.088,13.563+i*.088,-.91,-.841,0x82735e,'iron')
 box(1.49,2.44,12.31,13.33,-1.05,-.846,teal,'wall')
 box(1.54,2.4,12.35,13.27,-.858,-.818,0x467775,'wall')
 for(const [r,z,c] of [[.291,-.78,steel],[.255,-.737,bronze],[.232,-.725,linen]])
   bar([1.89,12.93,z-.045],[1.89,12.93,z],r,c,16)
 for(let i=0;i<12;i++){
   const a=i*PI/6
   bar([1.89+cos(a)*.17,12.93+sin(a)*.17,-.719],[1.89+cos(a)*.207,12.93+sin(a)*.207,-.719],.008,dark,4)
 }
 bar([1.89,12.93,-.705],[1.994,13.04,-.705],.014,red,4)
 for(let j=0;j<2;j++)bar([2.27,12.98+j*.134,-.82],[2.27,12.98+j*.134,-.75],.051,j?gold:red)
 for(const x of [1.64,1.84])bar([x,12.51,-.82],[x,12.51,-.75],.055,bronze)
 const cable=[[2.18,12.47,-.82],[2.18,12.4,-.69],[2.49,12.4,-.69],[2.57,12.54,-.77],
   [2.57,14.53,-.78],[2.49,14.78,-1.04],[1.42,14.78,-1.43],[1.42,15.08,-2]]
 for(let i=1;i<cable.length;i++)bar(cable[i-1],cable[i],.045,steel)
 for(const y of [12.75,13.37,14.16])box(2.49,2.64,y,y+.081,-.991,-.713,bronze,'iron')
 foreground(()=>{
   // Solar panel has a walkable sloped face.
   const a=-1.12,b=1.65
   for(const x of [a+.32,b-.32])for(const z of [-1.42,-2.39])
     bar([x,14.68,z],[x,panelTop(z)-.05,z],.052,steel)
   const top=(x,z,off=0)=>[x,panelTop(z)+off,z]
   const fill=(l,r,f,t,h,c)=>face([top(l,t,h),top(r,t,h),top(r,f,h),top(l,f,h)],c)
   fill(a,b,-2.6,-1.2,0,linen)
   face([top(a,-2.6,-.1),top(b,-2.6,-.1),top(b,-1.2,-.1),top(a,-1.2,-.1)],steel)
   const rim=[[a,-1.2],[b,-1.2],[b,-2.6],[a,-2.6]]
   for(let j=0;j<4;j++){
     const u=rim[j],v=rim[(j+1)%4]
     face([top(...u,-.10),top(...v,-.10),top(...v),top(...u)],steel)
     bar(top(...u),top(...v),.032,steel,4)
   }
   for(let i=0;i<9;i++)for(let j=0;j<5;j++){
     const l=a+.064+i*.295,t=-2.54+j*.257
     fill(l,l+.282,t,t+.244,.014,(i+j)%4===0?0x345c87:0x254672)
   }
 })
}

function furnish({hit,box,face,shape,bar,k}){
 hit(-1.81,.58,12,12.56,-3.48,-2.4,step)
 hit(-1.92,-1.08,12,12.94,-1.05,-.32)
 hit(-1.06,-.72,12,12.44,-.77,-.43,step)
 if(!k)return
 // Sleeping platform and a quilt folded over the near edge.
 for(const x of [-1.7,.42])for(const z of [-3.41,-2.57])
   box(x,x+.09,12,12.35,z,z+.09,steel,'iron')
 box(-1.81,.58,12.28,12.39,-3.48,-2.4,0x6d412b,'floor')
 box(-1.78,.55,12.39,12.54,-3.46,-2.43,linen,'floor')
 shape([[-1.76,12.54],[-1.67,12.76],[-1.27,12.72],[-1.15,12.55]],-3.37,-2.59,linen)
 const seam=i=>[-1.16+i*.187,12.58+.013*sin(i*7.48),12.19+.039*sin(i*1.51)]
 for(let i=0;i<9;i++){
   const [u,y,base]=seam(i),[v,t,end]=seam(i+1)
   const c=i===7?0x765294:i%3?lilac:0xa574bb
   shape([[u,y],[v,t],[v,t-.059],[u,y-.059]],-3.45,-2.417,c)
   shape([[u,y],[v,t],[v,end],[u,base]],-2.417,-2.365,c)
   shape([[u,base+.062],[v,end+.062],[v,end+.096],[u,base+.096]],-2.37,-2.355,gold)
 }
 box(-1.47,.84,13.27,13.36,-3.72,-3.37,0x75472c,'floor')
 for(const x of [-1.29,.68])bar([x,13.05,-3.73],[x,13.28,-3.41],.034,steel)
 for(let j=0;j<4;j++){
   const x=-1.12+j*.49,z=-3.54,y=13.61+.045*sin(j*7),c=[bronze,teal,0xa76236,0x718535][j]
   bar([x,13.36,z],[x,y,z],.145,c,9)
   bar([x,13.41,z],[x,13.52,z],.15,linen,9)
   if(j===0||j===2)bar([x,y,z],[x,y+.053,z],.129,ochre,9)
   else{
     // A few cuttings in the open jars echo the first terrace.
     bar([x,y,z],[x,y+.012,z],.132,0x422e1d,9)
     for(let i=0;i<3;i++){
       const a=i*2.46+j,dx=.092*cos(a),dz=.092*sin(a),h=y+.12+.05*i
       const tip=[x+dx,h,z+dz]
       bar([x,y,z],tip,.008,0x798137,5)
       const leaf=[tip,[x+dx*1.61-dz*.42,h+.083,z+dz*1.61+dx*.42],
         [x+dx*2.03,h+.11,z+dz*2.03],[x+dx*1.45+dz*.42,h+.024,z+dz*1.45-dx*.42]]
       face(leaf,0xa1ab37)
       face(leaf.reverse(),0x748433)
     }
   }
 }
 // Warm hanging shade and a red-woven reed doormat.
 const x=-.48,z=-2.74
 bar([x,14.33,z],[x,14.28,z],.095,steel,9)
 bar([x,14.33,z],[x,13.79,z],.025,steel)
 bar([x,13.92,z],[x,13.75,z],.088,bronze)
 for(let i=0;i<12;i++){
   const q=(n,r,h)=>[x+r*cos(n*PI/6),h,z+r*sin(n*PI/6)]
   const v=[q(i,.24,13.64),q(i,.08,13.81),q(i+1,.08,13.81),q(i+1,.24,13.64)]
   face(v,ochre);face(v.reverse(),0xffcc68,'lit')
 }
 bar([x,13.573,z],[x,13.72,z],.089,0xffd374,9,'lit')
 box(-.65,1.21,12.006,12.037,-.899,-.137,0xc88939,'floor')
 for(let i=0;i<16;i++)bar([-.66,12.037,-.88+i*.047],[1.22,12.037,-.88+i*.047],.016,i%2?ochre:gold,5)
 for(const u of [-.56,-.51,1.061,1.114])box(u,u+.027,12.048,12.06,-.893,-.137,red,'iron')
 // A rolled spare blanket strapped over an olive field pack.
 box(-1.86,-1.15,12,12.63,-.98,-.49,0x62713a,'floor')
 box(-1.79,-1.22,12.036,12.42,-.55,-.404,0x6f782b,'floor')
 box(-1.85,-1.16,12.38,12.57,-.663,-.395,0x87913d,'floor')
 bar([-1.94,12.77,-.688],[-1.061,12.77,-.688],.165,lilac,12)
 for(const s of [-1,1]){
   const u=-1.50+s*.182
   bar([u-.029,12.77,-.688],[u+.029,12.77,-.688],.178,0x633e27,12)
   box(u-.029,u+.029,12.24,12.63,-.49,-.369,0x633e27,'iron')
   box(u-.045,u+.045,12.32,12.41,-.38,-.349,gold,'iron')
 }
 for(const [h,t,r,c] of [[12,12.124,.134,linen],[12.124,12.191,.137,red],[12.191,12.36,.134,linen],[12.36,12.45,.079,bronze]])
   bar([-.896,h,-.554],[-.896,t,-.554],r,c,9)
}

// Bake the pendant's falloff into the nearby indoor finishes. It costs
// no point light elsewhere in the world and coexists with the prop fade.
export function seedHouseLight(mesh){
 const material=mesh.material=mesh.material.clone()
 material.customProgramCacheKey=()=>'seed-house-pendant'
 material.onBeforeCompile=shader=>{
   const v='varying vec3 vSeedLamp;\n'
   shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vSeedLamp=position-vec3(${X-.48},13.56,${Z-2.74});
   `)
   shader.fragmentShader=v+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float falloff=max(0.,1.-dot(vSeedLamp,vSeedLamp)*.28);
     outgoingLight+=diffuseColor.rgb*vec3(1.06,.42,.092)*falloff*falloff;
     #include <opaque_fragment>
   `)
 }
}
