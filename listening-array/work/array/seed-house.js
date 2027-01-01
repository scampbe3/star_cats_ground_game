import {foreground} from './foreground.js'
import {weathered} from './surfaces.js'
import {cushion} from './bedding.js'
import {random} from './highland-stone.js'
import {contacts} from './contact-shade.js'
import {patch} from './botany.js'
import {seedPorch,seedPathX,seedStair,seedBed} from './plains-plan.js'
import {limestoneGarden,soilTop,arc,porchEdge,sack} from './seed-ledge.js'

const {sin,cos,PI,max,min}=Math
// Local +Z looks down the side path toward the Rolling Plains track.
const {x:X,z:Z}=seedPorch,porch=12
const step={step:true}
const p=([x,y,z])=>[X+x,y,Z+z]
const chalk=0xf5dfb8,ochre=0xd49948,red=0xcd4d2b,teal=0x29636a,steel=0x384549,
  dark=0x1a282c,bronze=0xb47839,linen=0xffeac1,gold=0xf1b442

// Suppress the local plants after sampling to keep the rest of the meadow
// on the same seed. Grass can stand in the cracks beside the bottom step.
export function seedHousePlot(x,z){
 const u=x-X,v=z-Z
 if(u< -16||u>16||v< -11||v>10.55)return false
 // The two lowest rock spurs project beyond the terrain mask. Their
 // flowers grow from the rock shelves, above the meadow root height.
 if(u< -5.84&&u> -11.25&&v>3.2&&v<10.51-.34*(u+7.68)**2)return true
 if(u> -4&&u<4.95&&v>4&&v<7.5-.058*(u+1.94)**2)return true
 if(seedBed(x,z)>.36)return true
 return v>0&&Math.abs(u-seedStair(min(1,max(0,(v-1.15)/8.4)))[0])<1.53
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
 limestoneGarden(blocks,solid)
 if(k){
   plant(blocks,scene,ground)
   contacts(scene,'Seed house · porch and cot',[
     [X-1.5,12.008,Z-.61,.78,.56,.74],[X-.89,12.009,Z-.56,.31,.28,.74],
     [X-.6,12.007,Z-2.87,1.7,.86,.85],[X+sack[0],soilTop(2)+.006,Z+sack[1],.37,.33,.78]
   ])
 }
 hut(blocks)
 foreground(()=>furnish(blocks))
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
   const x=i*.46+rand(-.06,.07),z=porchEdge(x)+(arc(x,0)-porchEdge(x)-.26)*(.29+.42*j),y=soilTop(0)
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
   if((x-sack[0])**2+(z-sack[1])**2<.32**2)continue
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
 const q=(i,r,h)=>[sack[0]+r*cos(i*PI/6),soilTop(2)+h,sack[1]+r*sin(i*PI/6)]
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
 for(const [x,s] of [[-2.26,1.08],[1.05,.61],[2.88,.96]])ivy(x,11.99,porchEdge(x)+.09,s)
 for(const [x,y,z] of [[-3.12,12,-.44],[3.17,12,-.63],[-2.46,12,porchEdge(-2.46)-.08],[2.89,12,porchEdge(2.89)-.14],
    [-3,soilTop(0),1.68],[2.92,soilTop(0),1.81],[4.88,12.53,.29],[5.62,11.44,2.11],[4.51,9.43,4.72],
    [-3.53,11.21,2.19],[-4.05,10.33,3.34],[-3.83,8.76,5.6],[-3.37,7.66,7.3]]){
   for(let i=0;i<6;i++)
     leaves.tuft(X+x+rand(-.16,.16),y-.07,Z+z+rand(-.11,.11),rand(.38,.71),rand(.32,.68),i*2.38,i%3?6:5,1.04)
 }
 // Windblown grass collects against the back of a shelf. Keep the
 // tops of the exposed shelves and the cut route through them clear.
 const drift=random(91619)
 for(const [x,y,z,spread,flowers] of [
    [-7.62,10.89,2.33,.53,1],[-8.72,9.92,4.86,.88,0],[-8.1,9.12,6.61,.66,0],
    [-7.43,8.1,8.96,.63,1],[-6.16,12.04,-.23,.42,0],[-4.21,13.62,-1.85,.57,0],
    [4.23,13.82,-1.98,.54,0],[5.1,12.53,-.21,.61,0],[6.38,11.44,1.43,.61,1],
    [4.67,10.66,2.83,.37,0],[5.69,9.81,4,.7,0],[4.74,8.56,5.63,.7,1],
    [-3.95,9.66,4.81,.38,0],[2.87,8.13,5.96,.48,0],[-1.26,7.9,6.26,.65,0]
 ]){
   for(let i=0;i<20;i++){
     const u=drift(-1,1)
     leaves.tuft(X+x+u*spread,y-.07,Z+z+drift(-.23,.2),drift(.42,.94),
       drift(.38,.79)*(1-.42*u*u),drift(0,6.28),i%5?6:5,drift(.94,1.21))
   }
   if(flowers)leaves.poppies(X+x,y,Z+z,.84,drift)
 }
 for(let i=0;i<950;i++){
   const u=drift(-12,12),v=drift(-4.5,8.5),x=X+u,z=Z+v
   const edge=seedBed(x,z)
   if(edge<.18||edge>.65||u> -7.65&&u<4.8)continue
   leaves.tuft(x,0,z,drift(.48,1.21),drift(.42,.85),drift(0,6.28),i%4?6:5,drift(.93,1.25),ground)
 }
 leaves.finish(scene,'Seed house · poppies and runners')
 // A few escaped flowers lead the eye into the fork, with larger groups
 // on the banks just below the garden. Keep the middle open to travel.
 const border=patch(true),rnd=random(57015)
 for(const [z,s,n] of [[59,1,4],[56,-1,2],[50,-1,3],[42,1,2],[34,1,3],[25,-1,2],[21,1,3],
    [10,1,4],[8,-1,2],[4,1,3],[-3,-1,3],[-8,1,2],
    [-13,-1,4],[-16,1,3],[-21,1,6],[-24,-1,5],[-26,1,6],[-26.6,-1,4]]){
   for(let i=0;i<n;i++){
     const v=max(-26.68,z+rnd(-1.41,1.41))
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
 // The door, louver and switch box are painted metal. Keep the slab
 // joints on the surrounding concrete, off the individual fittings.
 box(-1.96,-.69,12,14.24,-1.32,-1.105,0x163d43,'prop')
 for(let i=0;i<7;i++){
   const u=-1.92+.174*i
   box(u,u+.163,12.02,14.23,-1.14,-1.068,i%2?0x305a60:0x386866,'prop')
   for(const y of [12.27,13.93])bar([u+.08,y,-1.07],[u+.08,y,-1.047],.018,bronze)
 }
 for(const h of [12.84,13.2])bar([-.823,h,-1.11],[-.823,h,-.947],.023,bronze)
 bar([-.823,12.82,-.947],[-.823,13.22,-.947],.032,bronze,8,'prop')
 bar([-.823,12.91,-.947],[-.823,13.065,-.947],.033,0xd6ac6c,8)
 // Louver, pressure gauge and armored conduit continued from the roof.
 box(1.5,2.42,13.45,14.09,-1.08,-.913,steel,'prop')
 box(1.56,2.36,13.5,14.04,-.94,-.898,dark,'iron')
 for(let i=0;i<6;i++){
   const y=13.52+i*.088,dip=i===2?.057:.006
   shape([[1.59,y],[2.33,y-dip],[2.33,y+.043-dip],[1.59,y+.043]],-.91,-.841,0x82735e,'prop')
 }
 box(1.49,2.44,12.31,13.33,-1.05,-.846,0x19393e,'prop')
 box(1.54,2.4,12.35,13.27,-.858,-.818,0x47716c,'prop')
 for(const u of [1.575,2.36])for(const y of [12.39,13.23])
   bar([u,y,-.82],[u,y,-.798],.02,0x99613c,6)
 for(const [r,z,c] of [[.291,-.78,steel],[.255,-.737,0x966234],[.232,-.725,0xdac6a1]])
   bar([1.89,12.93,z-.045],[1.89,12.93,z],r,c,16)
 for(let i=0;i<12;i++){
   const a=i*PI/6
   bar([1.89+cos(a)*.17,12.93+sin(a)*.17,-.719],[1.89+cos(a)*.207,12.93+sin(a)*.207,-.719],.008,dark,4)
 }
 bar([1.89,12.93,-.705],[1.994,13.04,-.705],.014,red,4)
 bar([1.89,12.93,-.721],[1.89,12.93,-.695],.023,steel,8)
 for(let j=0;j<2;j++)bar([2.27,12.98+j*.134,-.82],[2.27,12.98+j*.134,-.75],.051,j?gold:red)
 for(const x of [1.64,1.84])bar([x,12.51,-.82],[x,12.51,-.75],.055,bronze)
 const cable=[[2.18,12.47,-.82],[2.18,12.4,-.69],[2.49,12.4,-.69],[2.57,12.54,-.77],
   [2.57,14.53,-.78],[2.49,14.78,-1.04],[1.42,14.78,-1.43],[1.42,15.08,-2]]
 for(let i=1;i<cable.length;i++)bar(cable[i-1],cable[i],.045,steel,7,'prop')
 for(const y of [12.75,13.37,14.16])box(2.49,2.64,y,y+.081,-.991,-.713,0xa16a3e,'prop')
 porchWear(face,bar)
 foreground(()=>{
   // Solar panel has a walkable sloped face.
   const a=-1.12,b=1.65
   for(const x of [a+.32,b-.32])for(const z of [-1.42,-2.39])
     bar([x,14.68,z],[x,panelTop(z)-.05,z],.052,steel)
   const top=(x,z,off=0)=>[x,panelTop(z)+off,z]
   const fill=(l,r,f,t,h,c)=>face([top(l,t,h),top(r,t,h),top(r,f,h),top(l,f,h)],c,'prop')
   fill(a,b,-2.6,-1.2,0,0xb9afa1)
   face([top(a,-2.6,-.1),top(b,-2.6,-.1),top(b,-1.2,-.1),top(a,-1.2,-.1)],steel)
   const rim=[[a,-1.2],[b,-1.2],[b,-2.6],[a,-2.6]]
   for(let j=0;j<4;j++){
     const u=rim[j],v=rim[(j+1)%4]
     face([top(...u,-.10),top(...v,-.10),top(...v),top(...u)],steel)
     bar(top(...u),top(...v),.032,steel,4)
   }
   for(let i=0;i<9;i++)for(let j=0;j<5;j++){
     const l=a+.064+i*.295,t=-2.54+j*.257
     fill(l,l+.282,t,t+.244,.014,(i+j)%4===0?0x395973:0x2b4966)
   }
   // A chipped pane with two fine, branching cracks in the glazing.
   for(const line of [[[1.17,-1.25],[1.24,-1.4],[1.21,-1.52],[1.38,-1.73],[1.41,-1.87]],
      [[1.21,-1.52],[1.06,-1.59],[.98,-1.75]],[[1.24,-1.4],[1.37,-1.46],[1.58,-1.41]]]){
     for(let i=1;i<line.length;i++)
       bar(top(...line[i-1],.02),top(...line[i],.02),.0065,0xa1b7b3,4)
   }
 })
}

// Rubbed edges, paint lost along the drip line and rusty fasteners.
// Cluster marks around contact points so the door still reads as teal.
function porchWear(face,bar){
 const r=random(8701)
 function chip(x,y,z,w,h,c){
   face([[x-w,y],[x-.38*w,y-h],[x+.91*w,y-.52*h],[x+w,y+.42*h],
     [x+r(-.62,.57)*w,y+h]].map(([u,v])=>[u,v,z]),c)
 }
 for(const [x,y,z,w] of [[-2.38,14.43,-.96,.24],[-1.08,14.39,-.919,.32],
   [.91,14.48,-.919,.39],[2.27,14.41,-.959,.24]]){
   for(let i=0;i<15;i++)chip(x+r(-w,w),y+r(-.028,.028),z,r(.006,.054),r(.004,.022),i%4?0xc09b78:0x704e38)
 }
 for(const [x,y,z] of [[-.827,12.85,-1.061],[-.763,13.21,-1.061],[-1.05,12.14,-1.061],
   [1.63,12.45,-.81],[2.30,12.7,-.81],[2.28,13.19,-.81]]){
   for(let i=0;i<14;i++)chip(x+r(-.067,.055),y+r(-.072,.058),z,r(.007,.039),r(.003,.016),i%3?0x834f32:0xb59a74)
 }
 for(const [x,y,z,h] of [[1.58,13.45,-.984,.11],[2.31,13.45,-.984,.09],
   [1.61,12.31,-.984,.24],[1.79,12.31,-.984,.16],[2.29,12.31,-.984,.12],
   [-1.84,13.93,-1.06,.21],[-1.31,13.93,-1.06,.11]]){
   for(let i=0;i<3;i++){
     const u=x+r(-.028,.028)
     face([[u-.016,y,z],[u+.005,y-h*r(.44,1.24),z],[u+.009,y,z]],i?0x865338:0x67412c)
   }
 }
 // The grip-side shutter has scraped repeatedly against the guide.
 for(let i=0;i<6;i++){
   const x=r(-1.8,-1.07),y=r(12.64,12.76)
   bar([x,y,-1.061],[x+r(.07,.24),y+.005,-1.061],r(.003,.007),i%2?0x927354:0x658078,4)
 }
}

// A sun-faded quilt over the front rail. The hem, stripes and narrow
// binding follow the same curve so none of them float above the folds.
function cotLinen(k,face,bar){
 const at=(z,y,x)=>p([x,y,z])
 cushion(k,at,-3.46,-2.43,-1.78,.55,12.39,.15,0xdac39e)
 cushion(k,at,-3.38,-2.55,-1.75,-1.15,12.535,.218,0xe6d5b7)
 const section=i=>{
   const x=-1.155+i*.0618,f=sin(i*.98)+.52*sin(i*1.83),edge=12.22+.038*f-.051*cos(i*.26)
   const z=-2.357+.024*f,t=12.576+.016*sin(i*.74),dx=.02*sin(i*.34)
   return [[x+dx,edge,z],[x+dx,edge+.026,z+.005],[x+dx,edge+.062,z],
     [x+dx,edge+.088,z],[x+dx,edge+.114,z],[x+dx,edge+.123,z],
     [x,12.483,z-.012],[x,t-.03,-2.406+.012*f],[x,t,-2.486],
     [x,t+.016*f,-2.68],[x,t+.024*cos(i*.77),-2.96],[x,t+.013*f,-3.22],
     [x,t-.014,-3.425],[x,12.445,-3.444]]
 }
 const rows=Array.from({length:28},(_,i)=>section(i))
 for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i]
   const panel=[0x966c97,0x815877,0x805c88,0x956c90,0x80587c,0x8a6087,0x916a92,0x644766,0x875d86][Math.floor((i-1)/3)]
   for(let j=1;j<a.length;j++){
     const c=j===1?0x654762:j===3||j===5?0xdeb26d:panel
     face([a[j-1],b[j-1],b[j],a[j]],k.mul(c,.94+.065*sin(i*3.2+j*.72)),'cloth')
   }
   if(i%2)bar(a[1],b[1],.005,0xcaa08d,4,'cloth')
 }
 for(const side of [rows[0],rows.at(-1)]){
   const back=side.map(([x,y,z],i)=>[x,i<7?y:12.453,i<7?z-.04:z])
   for(let j=1;j<side.length;j++){
     const q=[side[j-1],side[j],back[j],back[j-1]]
     face(side===rows[0]?q:q.reverse(),0x704d70,'cloth')
   }
 }
}

function furnish({hit,box,face,bar,k}){
 hit(-1.81,.58,12,12.56,-3.48,-2.4,step)
 hit(-1.92,-1.08,12,12.94,-1.05,-.32)
 hit(-1.06,-.72,12,12.44,-.77,-.43,step)
 if(!k)return
 // Sleeping platform and a quilt folded over the near edge.
 for(const x of [-1.7,.42])for(const z of [-3.41,-2.57])
   box(x,x+.09,12,12.35,z,z+.09,steel,'iron')
 box(-1.81,.58,12.28,12.39,-3.48,-2.4,0x6d412b,'timber')
 cotLinen(k,face,bar)
 box(-1.47,.84,13.27,13.36,-3.72,-3.37,0x75472c,'timber')
 for(const x of [-1.29,.68])bar([x,13.05,-3.73],[x,13.28,-3.41],.034,steel)
 for(let j=0;j<4;j++){
   const x=-1.12+j*.49,z=-3.54,y=13.61+.045*sin(j*7),c=[bronze,teal,0xa76236,0x718535][j]
   bar([x,13.36,z],[x,y,z],.145,c,12,'prop')
   bar([x,13.41,z],[x,13.52,z],.15,0xe1c69a,12)
   for(const h of [13.37,y-.01])bar([x,h-.008,z],[x,h+.008,z],.15,0x776146,12)
   // Faded ink on the reused seed tins.
   for(let n=0;n<3;n++){
     const h=13.446+n*.022
     bar([x-.036,h,z+.148],[x+.011+.019*((n+j)%3),h,z+.148],.005,0x857052,4)
   }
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
   bar(v[0],v[3],.011,0x824d34,5)
   face(v,0xbb7236,'prop');face(v.reverse(),0xf5b360,'lit')
 }
 bar([x,13.573,z],[x,13.72,z],.089,0xffd374,9,'lit')
 box(-.61,1.166,12.006,12.031,-.899,-.137,0x946337,'cloth')
 const r=random(2930)
 for(let i=0;i<16;i++){
   const z=-.88+i*.047,c=i%2?0xb38349:0xc99c57
   const a=[r(-.71,-.625),12.038,z],b=[r(1.176,1.245),12.038,z]
   const u=[r(-.33,.09),12.039,z],v=[r(.41,.8),12.039,z]
   bar(a,u,.021,c,6,'cloth')
   bar(u,v,.017,k.mul(c,r(.54,.85)),6,'cloth')
   bar(v,b,.021,c,6,'cloth')
   if(i%3)bar(b,[b[0]+r(.043,.126),12.014,z+r(-.04,.04)],.009,c,4,'cloth')
 }
 for(const u of [-.56,-.51,1.061,1.114])box(u,u+.027,12.049,12.06,-.893,-.137,0x994a33,'cloth')
 // A rolled spare blanket strapped over an olive field pack.
 box(-1.86,-1.15,12,12.63,-.98,-.49,0x62713a,'cloth')
 box(-1.79,-1.22,12.036,12.42,-.55,-.404,0x6f7439,'cloth')
 box(-1.85,-1.16,12.38,12.57,-.663,-.395,0x7c8245,'cloth')
 bar([-1.94,12.77,-.688],[-1.061,12.77,-.688],.165,0x845e86,12,'cloth')
 for(const radius of [.111,.059])bar([-1.065,12.77,-.688],[-1.057+(.111-radius)*.07,12.77,-.688],
   radius,radius>.1?0x634568:0x996f90,12,'cloth')
 for(let i=0;i<16;i++)bar([-1.835+i*.041,12.41,-.389],[-1.814+i*.041,12.41,-.389],.004,0xb4a579,4,'cloth')
 for(const s of [-1,1]){
   const u=-1.50+s*.182
   bar([u-.029,12.77,-.688],[u+.029,12.77,-.688],.178,0x633e27,12)
   box(u-.029,u+.029,12.24,12.63,-.49,-.369,0x633e27,'iron')
   box(u-.045,u+.045,12.32,12.41,-.38,-.349,gold,'iron')
 }
 for(const [h,t,r,c] of [[12,12.124,.134,linen],[12.124,12.191,.137,red],[12.191,12.36,.134,linen],[12.36,12.45,.079,bronze]])
   bar([-.896,h,-.554],[-.896,t,-.554],r,c,9,'prop')
}

// Bake the pendant's falloff into the nearby indoor finishes. It costs
// no point light elsewhere in the world and coexists with the prop fade.
export function seedHouseLight(mesh){
 const material=mesh.material=mesh.material.clone()
 // Rain marks on the cast shell and exterior enamel only. The cot,
 // plants and hanging shade share the light but stay out of the rain.
 if(/-(prop|wall|floor)$/.test(mesh.name))weathered(material,mesh.name.endsWith('-prop'),porch)
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>key+'-seed-house-pendant'
 material.onBeforeCompile=shader=>{
   compile(shader)
   const v='varying vec3 vSeedLamp;\n'
   shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vSeedLamp=position-vec3(${X-.48},13.56,${Z-2.74});
   `)
   shader.fragmentShader=v+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float falloff=max(0.,1.-dot(vSeedLamp,vSeedLamp)*.28);
     outgoingLight+=diffuseColor.rgb*vec3(.84,.38,.13)*falloff*falloff;
     #include <opaque_fragment>
   `)
 }
}
