import {foreground} from './foreground.js'
import * as T from 'three'
import {patch} from './botany.js'
import {maple} from './maple.js'
import {spall} from './spall.js'

const {PI,sin,cos,min,max,abs,hypot}=Math,turn=2*PI
const white=0xffefce,plaster=0xd8d2bd,sand=0xafa692,coal=0x293032,shadow=0x141b20,
 red=0xd14b2d,brass=0xb6793a,amber=0xffbb59,teal=0x376264,step={step:true}
const lerp=(a,b,t)=>a+(b-a)*t
// Coordinates are relative to the bathhouse, facing the promenade.
const springs=[[8,11,6.2,4.65,.58],[-8.64,-5,4,3.25,.47]]
// A few centimetres of rain in the broken tiles. These world-space contours
// define both the visible water and the exact limits of Rose's foot splashes.
const remnantY=.146
const remnants=[
 [189.66,-385.62,1.38,.75,.44],[187.04,-381.84,.56,1.19,.21],
 [190.44,-381.17,.94,.51,-.83],[187.96,-386.45,.32,.26,.16],
 [191.29,-384.77,.38,.19,-.27],[186.96,-383.19,.24,.17,-.62],
 [205.64,-399.40,.72,1.18,-.15],[203.75,-401.41,.51,.84,.22],
 [206.33,-402.27,.9,.32,-.41],[205.16,-402.06,.27,.15,.02]
].map(([x,z,w,d,a],i)=>{
 const edge=Array.from({length:28},(_,j)=>{
   const t=j*turn/28,r=.85+.13*sin(3*t+i)+.08*cos(5*t-i)+.047*sin(9*t+i)
   const u=r*w*cos(t),v=r*d*sin(t)
   return [x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)]
 })
 return {x,z,edge,reach:1.12*max(w,d)}
})
export function botanicalWater(x,z){
 if(x<184||x>209||z< -405||z> -377)return null
 for(const q of remnants){
   if(abs(x-q.x)>q.reach||abs(z-q.z)>q.reach)continue
   let wet=false,a=q.edge.at(-1)
   for(const b of q.edge){
     if((a[1]>z)!==(b[1]>z)&&x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))wet=!wet
     a=b
   }
   if(wet)return remnantY
 }
 return null
}
export function botanical(solid,k,ivy,scene){
 const clock={value:0},activity=[]
 let seed=315551
 const rnd=(l=0,r=1)=>lerp(l,r,(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function room(kind){
   const spa=kind==='bath',origin=spa?[200,-392]:[101,-439],[X,Z]=origin
   const p=spa?([x,y,z])=>[X-z,y,Z+x]:([x,y,z])=>[X+x,y,Z+z]
   const frame=(a,b,c,d,e,f)=>spa?[X-f,X-e,c,d,Z+a,Z+b]:[X+a,X+b,c,d,Z+e,Z+f]
   const hit=(a,b,c,d,e,f,o)=>solid?.(...frame(a,b,c,d,e,f),o)
   const box=(a,b,c,d,e,f,color,m='shell')=>k?.slab(...frame(a,b,c,d,e,f),color,m)
   const block=(a,b,c,d,e,f,color,m='shell',o)=>{
     hit(a,b,c,d,e,f,o)
     box(a,b,c,d,e,f,color,m)
   }
   const beam=(a,b,r,c,m='iron',n=4,cap)=>k?.beam(p(a),p(b),r,c,m,n,cap)
   const pipe=(a,r,c,m='iron',n=6)=>k?.line(a.map(p),r,c,m,n)
   const face=(q,c,m='shell')=>k?.face(q.map(p),c,m)
   const foil=(q,c,m)=>{face(q,c,m);face([...q].reverse(),c,m)}
   function volume(lo,hi,c,m='shell'){
     if(!k)return
     face(hi,c,m);face([...lo].reverse(),c,m)
     for(let j=0;j<lo.length;j++){
       const l=(j+1)%lo.length
       face([lo[j],lo[l],hi[l],hi[j]],c,m)
     }
   }
   // Threshold, walkway, and glazing geometry all use the same polar frame.
   function arc(a,b,base,top,r,R,c,m='shell',shift=0,at=point){
     if(!k)return
     const ring=(h,u)=>[at(a,R+u,h),at(b,R+u,h),at(b,r+u,h),at(a,r+u,h)]
     volume(ring(base,0),ring(top,shift),c,m)
   }
   function point(a,r,h){return [r*sin(a),h,r*cos(a)]}
   function fence(a,b,r,base,top,thick,o){
     if(!solid)return
     const count=Math.ceil((b-a)*r/.61)
     for(let i=0;i<count;i++){
       const [x,,z]=point(lerp(a,b,(i+.5)/count),r,0)
       hit(x-thick,x+thick,base,top,z-thick,z+thick,o)
     }
   }
   const group=(fine=false)=>k?.group(kind+(fine?'Detail':''))
   const leaves=scene&&patch()
   const keep=m=>{activity.push([m,X,Z]);return m}
   const hang=(x,y,z,w,h,facing=1,axis='x')=>{
     if(!k)return
     const dir=spa&&axis==='x'?-facing:facing
     ivy.push([...p([x,y,z]),w,h,spa?(axis==='x'?'z':'x'):axis,0,dir])
   }
   function shrub(x,y,z,w,h=w){
     if(!k)return
     for(let i=0;i<3;i++)leaves.tuft(...p([x,y,z]),w*1.22,h,rnd(-.28,.28)+i*PI/3,i===0?6:8,rnd(.76,1.17))
   }
   // Broad folded leaves in the seed beds. Fruit hangs below the stems.
   function rosette(x,y,z,h,pepper=false){
     if(!k)return
     const sprig=(r,u,a,b=0)=>[x+h*(r*cos(a)+b*sin(a)),y+u*h,z+h*(r*sin(a)-b*cos(a))]
     for(let i=0;i<10;i++){
       const a=i*2.41+z,j=i/10,l=.5-.24*j,base=.1+j*.45,tip=.31+.6*j+rnd(-.11,.12)
       const root=sprig(0,base,a),m=sprig(.57*l,tip+.09,a),end=sprig(l,tip-.08,a)
       const start=sprig(l*.32,tip*.79+.08,a)
       for(const s of [1,-1]){
         const side=sprig(.53*l,tip+.046,a,.116*s)
         const col=s===1?(j>.72?0xc1c634:0x699527):(j>.6?0x779022:0x406527)
         foil([root,start,side,m],col,'iron')
         foil([side,end,m],col,'iron')
       }
       if(pepper&&i%3===1){
         const u=sprig(l*.77,tip+.02,a),v=sprig(l*.8,tip-.15,a)
         beam(u,v,.05,i===7?0xffb625:0xf44314,'iron',5,true)
         beam(v,sprig(l*.78,tip-.21,a),.025,i===7?0xdd9f25:0xcc3717)
       }
     }
     beam([x,y,z],[x,y+h*.84,z],.036*h,0x384625)
   }
   function finish(){if(k&&leaves.count)keep(leaves.finish(scene,kind+' · shade garden'))}
   group()
   return {p,hit,box,block,beam,pipe,face,foil,volume,arc,point,fence,group,hang,shrub,rosette,finish,keep}
 }

 // The trunk, crop beds and stairs share the roundhouse's centreline.
 // Four breaks in the beds connect the inner walk to the outer aisle.
 function conservatory(){
   const {p,hit,box,block,beam,pipe,face,foil,arc,point:P,fence,group,hang,shrub,rosette,finish,keep}=room('flora')
   const n=24,d=turn/n
   const hx=5.12
   // Apron from the court, with a dark pair of channels flanking the entrance.
   block(-3.23,3.23,0,.082,15.47,23,plaster,'floor',step)
   for(const s of [-1,1]){
     box(s*2.61-.07,s*2.61+.07,.082,.093,15.89,23,red,'wall')
     for(let j=0;j<8;j++)shrub(s*(3.56+rnd(0,1)),.01,16.3+j*.86,1.24,rnd(.55,1.18))
   }
   // The round paving extends slightly beyond the main glazing line.
   for(let i=-12;i<12;i++){
     const a=i*d,b=a+d,gate=i===-1||i===0||i===11||i===-12||i===5||i===6
     const rim=(r,h)=>[P(a,r,h),P(b,r,h)]
     arc(a,b,-.12,.12,.02,16,plaster,'floor')
     const steel=(r,y,w,c)=>beam(...rim(r,y),w,c)
     arc(a,b,3.94,4.65,14.52,15.62,white)
     if(!gate){
       arc(a,b,.12,.82,14.32,15.77,white)
       arc(a,b,.82,1.11,14.54,15.48,red)
       arc(a,b,1.11,3.94,14.98,15.08,i%3===1?0x235352:0x3a7070,'iron')
       for(let j=0;j<3;j++){
         const h=1.53+j*.87
         steel(15.23,h,.126,coal)
         steel(14.73,h,.094,teal)
         beam(P(a+j*d/3,15.13,1.14),P(a+j*d/3,15.13,3.92),.061,brass)
       }
     }else {
       steel(15.11,3.87,.127,coal);steel(15.2,3.82,.054,amber)
       arc(a,b,4.4,4.73,15.1,16.78,red)
       arc(a,b,4.73,4.87,15.1,16.8,plaster)
     }
     fence(a,b,14.99,gate?3.78:0,10.97,.57)
     if(![0,6,-12].includes(i)){
       beam(P(a,14.92,.12),P(a,14.92,10.58),.58,white,'shell')
       beam(P(a,15.4,.12),P(a,16.65,4.65),.47,plaster,'wall')
       beam(P(a,16.65,4.65),P(a,15.6,5.42),.45,plaster,'wall')
       beam(P(a,15.74,4.21),P(a,16.2,4.27),.08,teal)
       for(let j=0;j<3;j++){
         const r=15.68+j*.105
         beam(P(a-.018,r,1.24+j*.4),P(a+.018,r,1.24+j*.4),.106,red,'wall')
       }
     }
     arc(a,b,4.65,5.33,14.27,16.37,white)
     steel(16.31,4.71,.143,red)
     arc(a,b,5.33,6.22,14.36,15.56,plaster)
     arc(a,b,6.22,6.48,14.35,15.56,red)
     arc(a,b,9.55,10.17,14.36,15.81,white)
     // Open upper clerestory with bronze storm louvers and occasional intact panes.
     if(i%3===1||i%3===-1)arc(a,b,6.48,9.55,14.92,15.01,teal,'iron')
     else if(i%2){
       foil([P(a,15,9.55),P(b,15,9.55),P(a+d*.79,15,8.7),P(a+d*.6,15,9.26)],0x5a8587,'iron')
     }
     steel(14.99,9.36,.113,coal)
     for(let j=0;j<3;j++)steel(15.3+j*.22,8.32+j*.46,.105,brass)
     // Openwork solar crown. Only the ribs continue over the oculus.
     arc(a,b,10.17,10.91,13.77,16.5,white,'shell',-.51)
     arc(a,b,10.91,11.15,13.26,15.99,red,'wall',-.15)
     if(i%4!==1&&i%4!==-2){
       foil([P(a,15.66,11.12),P(b,15.66,11.12),P(b,8,14.31),P(a,8,14.31)],i%3?0x417472:0x273c47,'iron')
     }
     beam(P(a,16,10.94),P(a,8,14.32),.227,plaster,'shell')
     beam(P(a,14.6,9.88),P(a,9.3,13.8),.11,brass)
     steel(8,14.29,.23,coal)
     steel(8,14.49,.096,brass)
     if(i%2===0){
       const [x,,z]=P(a,16.52,4.6)
       hang(x,5.5,z,1.14,rnd(1.48,4.9),abs(x)>abs(z)?Math.sign(x):Math.sign(z),abs(x)>abs(z)?'z':'x')
       shrub(x,5.19,z,1.9,1.28)
       const [u,,v]=P(a,8,14.39)
       hang(u,14.44,v,1.26,rnd(2.2,5))
     }
     // The gallery is interrupted only at the stair well.
     if(i>=-9&&i<-3)continue
     arc(a,b,4.48,hx,10.55,14.59,white,'floor')
     steel(10.51,4.82,.106,red)
     for(const h of [.48,1.04])steel(10.65,hx+h,.076,h===.48?coal:brass)
     beam(P(a,10.65,hx),P(a,10.65,hx+1.07),.078,coal)
     fence(a,b,10.61,hx,hx+1.05,.29,{cameraPass:true})
     if(i%2===0){
       const [x,,z]=P(a,10.38,hx)
       hang(x,hx,z,1.26,rnd(1.2,3.37),abs(x)>abs(z)?-Math.sign(x):-Math.sign(z),abs(x)>abs(z)?'z':'x')
       shrub(x,hx-.11,z,1.52,1.4)
     }
   }
   // Use horizontal slices to match the arc at the edge of the balcony.
   if(solid){
     const chord=(r,v)=>Math.sqrt(max(0,r*r-v*v))
     for(let z=-16;z<16;z+=.5){
       const u=z+.25,s=chord(15.9,u)
       hit(-s,s,0,.12,z,z+.5,step)
       if(abs(u)>14.5)continue
       const a=chord(10.5,u),b=chord(14.45,u)
       hit(a,b,4.48,hx,z,z+.5,step)
       if(abs(u)>7.43)hit(-min(b,abs(u)), -a,4.48,hx,z,z+.5,step)
     }
   }
   // Encircle the lower shell with broken clusters of orchard weeds.
   for(let i=0;i<29;i++){
     const a=i*.227
     if(abs(sin(a))<.29||sin(a)>.947)continue
     for(let j=0;j<4;j++){
       const [x,,z]=P(a+j*.024,rnd(15.61,16.9),0)
       shrub(x,0,z,rnd(1,1.96),rnd(.46,1.7))
     }
   }
   // Use short radial strips so collision follows the same wedges as the
   // visible stair and beds. Keep the stair in the open quadrant between
   // the two ends of the upper gallery, tight to the glazing.
   function wedge(a,b,r,R,base,y,count,flags){
     if(!solid)return
     for(let j=0;j<count;j++){
       const u=lerp(r,R,j/count),v=lerp(r,R,(j+1)/count)
       const q=[P(a,u,0),P(a,v,0),P(b,u,0),P(b,v,0)]
       const x=q.map(pt=>pt[0]),z=q.map(pt=>pt[2])
       hit(min(...x),max(...x),base,y,min(...z),max(...z),flags)
     }
   }
   const first=-3*d,rise=6*d/25,inner=11,outer=14.57
   const cap={cameraPass:true,step:true,incline:(x,z)=>
     1.27+.2*max(0,min(25,(first-Math.atan2(x-101,z+439))/rise))}
   for(let i=0;i<25;i++){
     const b=first-i*rise,a=b-rise,y=.12+.2*(i+1)
     wedge(a,b,inner,outer,.12,y,8,step)
     arc(a,b,.12,y,inner,outer,i%4?white:plaster,'floor')
     arc(b-.007,b,y,y+.009,inner+.06,outer-.24,red,'wall')
     beam(P(a,inner-.025,y-.11),P(b,inner-.025,y-.11),.069,teal)
     if(i>5&&i%3===1){
       arc(a+.006,b-.006,.27,y-.57,inner-.04,inner,coal,'iron')
       for(let h=.38;h<y-.57;h+=.18)beam(P(a+.006,inner-.057,h),P(b-.006,inner-.057,h),.04,teal)
     }
     for(const r of [inner+.14,13.65]){
       if(i%2===0)beam(P(b,r,y),P(b,r,y+.91),.065,coal)
       for(const h of [.38,.9])beam(P(b,r,y+h),P(a,r,y+h+.2),.072,h>.5?brass:coal)
       for(let j=0;j<3;j++)wedge(a+j*rise/3,a+(j+1)*rise/3,r-.09,r+.09,y-.15,y+1.16,1,cap)
     }
   }
   // Guard the gallery end overhead while leaving the first tread open.
   for(const h of [.48,1.04])beam(P(first,10.65,hx+h),P(first,14.42,hx+h),.076,h>.5?brass:coal)
   wedge(first-.007,first+.007,10.65,14.42,hx,hx+1,8,{cameraPass:true})
   for(const r of [11.14,13.65]){
     beam(P(-9*d,r,hx),P(-9*d,r,hx+1.1),.07,coal)
     beam(P(first,r,hx),P(first,r,hx+1.06),.07,coal)
   }
   beam(P(-9*d,10.65,hx+1.04),P(-9*d,11.14,hx+1.1),.076,brass)
   // A stepped planter off to the east keeps the whole north portal open.
   const treeX=8.7,treeZ=-20.1
   const at=(a,r,h)=>[treeX+r*sin(a),h,treeZ+r*cos(a)]
   for(let i=0;i<12;i++){
     const a=d*2*i,b=a+d*2
     arc(a,b,-.18,.46,.01,2.8,plaster,'shell',0,at)
     arc(a,b,.46,.69,.02,2.29,sand,'shell',0,at)
   }
   function drum(x,z,r,y,Y,o){
     if(!solid)return
     for(let i=0;i<32;i++){
       const a=PI*i/32,b=PI*(i+1)/32,w=r*sin((a+b)/2)
       hit(x-w,x+w,y,Y,z+r*cos(b),z+r*cos(a),o)
     }
   }
   drum(treeX,treeZ,2.75,0,.46,step)
   drum(treeX,treeZ,2.25,.46,.69,step)
   hit(treeX-.33,treeX+.33,.69,3.9,treeZ-.34,treeZ+.34,{tree:true})
   if(k)maple(k,...p([treeX,.69,treeZ]),6.12,1863)
   // Straight glass, ribs and cassettes concentric with the open crown.
   const radius=3.34
   drum(0,0,3.75,0,1.51)
   drum(0,0,radius+.13,1.51,12.94)
   drum(0,0,4.13,12.94,14.48)
   group(true)
   for(const x of [-6.42,-5.69,-4.93]){
     rosette(x,.12,9.52,1.71);shrub(x,.12,9.31,1.47,1.23)
   }
   const cassettes=[3,8,15,20]
   for(let i=0;i<24;i++){
     const a=i*d,b=a+d
     for(const [y,Y,r,R,c] of [[0,1,0,3.66,white],[1,1.27,0,3.75,coal],[1.27,1.51,0,3.6,brass],
       [12.94,13.41,0,4.13,coal],[13.41,14.27,0,3.96,white],[14.27,14.48,0,3.74,teal]])
       arc(a,b,y,Y,r,R,c)
     if(cassettes.includes(i)){
       arc(a,b,1.46,13.12,3.04,3.45,coal,'iron')
       for(const t of [a,a+d/2])wedge(t,t+d/2,3.28,3.77,1.51,12.94,1)
       for(let j=0;j<11;j++){
         const h=1.54+j*1.02,r=3.58
         beam(P(a,r,h),P(b,r,h),.086,sand)
         for(let l=0;l<3;l++){
           const t=a+d*(l+.5)/3
           beam(P(t,r,h+.08),P(t,r+.03,h+.85),.135,0x7d8751,'iron',6)
           beam(P(t,r+.03,h+.73),P(t,r+.03,h+.84),.139,brass,'iron',6)
         }
         if(j===2||j===7)beam(P(a,r+.1,h),P(b,r+.1,h),.041,amber,'lamp')
       }
     }
     const rib=cassettes.includes(i)||cassettes.includes(i-1)
     beam(P(a,rib?3.56:radius,1.44),P(a,rib?3.56:radius,12.98),rib?.13:.04,brass)
   }
   if(k){
     keep(vault(scene,P,p,rnd,radius))
     keep(wet(scene,clock,p([0,.129,0]),21,26))
   }
   // The two shorter beds nest inside the stair arc. The radial aisles
   // pass between beds, with over three metres clear around the tank.
   const beds=[[.48,1.29,8.55,8],[PI-1.29,PI-.48,8.55,8],
      [-1.26,-.68,8.03,5],[.68-PI,1.26-PI,8.03,5]]
   for(const [a,b,r,count] of beds){
     const w=.84,delta=(b-a)/count
     for(let j=0;j<count;j++){
       const u=a+delta*j,v=u+delta
       wedge(u,v,r-w,r+w,.12,.89,3,{noClimb:false})
       // Cast the colour band into the wall. Splitting the vertical
       // section leaves just one surface across each exposed short end.
       arc(u,v,.12,.41,r-w,r+w,white)
       arc(u,v,.41,.56,r-w,r+w,red,'wall')
       arc(u,v,.56,.88,r-w,r+w,white)
       arc(u+.001,v-.001,.88,.896,r-w+.12,r+w-.12,0x403731,'iron')
       for(const s of [-1,1]){
         const edge=r+s*(w+.03)
         beam(P(u,edge,.29),P(v,edge,.29),.064,teal)
         if(!(j%2))beam(P(u,edge,.12),P(u,edge,.87),.078,coal)
         rosette(...P(u+delta*.5,r+.4*s,.886),rnd(.83,1.28),true)
       }
     }
   }
   // Both watering heads pivot from the tank's front cassette frames.
   const heads=[]
   foreground(()=>{
     for(const [a,b,r] of [beds[0],beds[2]]){
       const angle=(a+b)*.5
       const arm=(v,y,u=0)=>[v*sin(angle)+u*cos(angle),y,v*cos(angle)-u*sin(angle)]
       pipe([arm(3.26,5.42),arm(4.37,4.22),arm(6.26,4.58),arm(r,3.51),arm(r,3.15)],.22,white,'shell')
       pipe([arm(3.28,5.22),arm(4.66,3.9),arm(5.52,4.05),arm(6.26,4.58)],.052,coal)
       for(const [u,y] of [[4.37,4.22],[6.26,4.58],[r,3.51]]){
         beam(arm(u,y,-.26),arm(u,y,.26),.263,coal,'iron',10,true)
         beam(arm(u,y,-.28),arm(u,y,.28),.15,brass,'iron',10,true)
       }
       beam(arm(r,3.24),arm(r,3),.39,white,'shell',12,true)
       beam(arm(r,3.04),arm(r,2.96),.419,brass,'iron',12,true)
       const head=arm(r,2.96)
       heads.push(head)
       hit(head[0]-.35,head[0]+.35,2.96,3.67,head[2]-.35,head[2]+.35)
     }
   })
   if(k)keep(mist(scene,clock,p,heads,rnd))
   // Shade cloth over the rear beds, rigged to the roof out of the way
   // of Rose on the upper flight of stairs.
   for(const [a,b,r] of [beds[1],beds[3]]){
     const sheet=(u,v)=>P(lerp(a,b,u),r+3.6*(v-.5),4.71-2*v*(1-v)+.13*sin(u*12))
     for(let j=0;j<8;j++)for(let i=0;i<4;i++){
       const u=j/8,v=i/4
       foil([sheet(u,v),sheet(u+.125,v),sheet(u+.125,v+.25),sheet(u,v+.25)],
         [white,0xc64d28,0x8d9169,white][j>>1],'wall')
       if(i===0)for(const l of [0,1])beam(sheet(u,l),sheet(u+.125,l),.052,coal)
     }
     for(const u of [0,1]){
       const angle=lerp(a,b,u)
       beam(sheet(u,0),P(angle,3.3,7.22),.032,coal)
       beam(sheet(u,1),P(angle,8,14.3),.032,coal)
     }
   }
   // Annular drain picks up the roof drip line clear of the seed bank.
   for(let i=0;i<192;i++){
     const a=i*turn/192,b=(i+1)*turn/192
     const grate=(h,t,c)=>face([P(a,6.31,h),P(t,6.31,h),P(t,6,h),P(a,6,h)],c,'iron')
     grate(.133,b,shadow)
     grate(.145,lerp(a,b,.44),0x726d5e)
   }
   // Park the trestle in the outer aisle, past the front bed's end.
   foreground(()=>{
     const lx=4.74,lz=9.86
     for(const u of [lx-.38,lx+.38])for(const v of [lz-.625,lz+.625]){
       beam([u,.12,v],[u,2.33,lz],.06,white,'iron',4,true)
       if(u<lx)for(let j=0;j<7;j++){
         const z=lerp(v,lz,(.28+j*.28)/2.21)
         beam([u,.4+j*.28,z],[u+.76,.4+j*.28,z],.05,plaster)
       }
     }
     hit(lx-.425,lx+.425,.12,2.36,lz-.64,lz+.64)
   })
   for(const a of [-2.45,-2.84,1.06,2.4,-.47,.63]){
     const [x,,z]=P(a,13.76,0)
     shrub(x,.13,z,2.4,2.89);rosette(x,.12,z,2.46)
   }
   // Chips from the missing skylight collect by the broken showers.
   // A few small fragments have washed into the dry edges of the baths.
   if(k)for(const [x,z,w] of [[4.66,-5.12,.97],[9.85,-5.89,.75],[8.27,-5.27,.67],
     [-1.93,-9.54,.89],[-11.45,-6.01,.63],[-11.87,-4.41,.35],[9.13,7.29,.62],
     [-3.77,-.36,.47],[-2.97,-1.1,.34]]){
     const bed=z>7||x<-11,h=bed?.134:.122
     spall(k,...p([x,h,z]),.57*w,1.16*w,22,.385*w)
     for(let j=0;j<8;j++){
       const a=j*2.4+x,X=x+w*.98*cos(a),Z=z+w*.5*sin(a),r=w*(.11+.13*cos(5*a)**2)
       const q=(u,v,d)=>[X+r*(u*cos(a)-v*sin(a)),h+d,Z+r*(u*sin(a)+v*cos(a))]
       const edge=[q(-1,-.57,.006),q(-.5,.82,.018),q(.76,.64,.014),q(1,-.5,.029)]
       face(edge,j%3===1?0x466565:0x86a299,'iron')
       beam(edge[1],edge[2],.009,0xb3d4c7,'iron',3)
     }
     if(bed)shrub(x,h-.03,z,w*.69,w*.49)
   }
   finish()
 }
 // The old shower block sits under twin pitched shells. The high western
 // petal collects rainfall, the low petal drains towards the chain cups.
 function baths(){
   const {p,hit,box,block,beam,pipe,face,foil,volume,group,hang,shrub,rosette,finish,keep}=room('bath')
   const tile=0x3462b1,porcelain=0x7cabe3,oxide=0x8c452c,patina=0x466962
   block(-19.4,19.4,-.04,.12,-17.1,18.6,plaster,'floor',step)
   const n=16,d=PI/n
   for(const s of [-1,1]){
     const high=s<0
     const start=high?-16:0
     // Split along an exposed spine. Both wings have true glazed openings.
     const roof=(a,r,h=0)=>[s*.89+16.96*sin(a)*r,(high?9.85:7.74)-abs(sin(a))*r*(high?4.07:2.9)-.73*r+h,-5+10.9*cos(a)*r]
     const wall=(a,y,q=0)=>[s*.89+(14.5+.27*min(y,5)+q)*sin(a),y,-5+(8.98+.21*min(y,5)+q*.63)*cos(a)]
     const trim=(a,b,r,h,w,c)=>beam(roof(a,r,h),roof(b,r,h),w,c)
     for(let i=start;i<start+n;i++){
       const a=d*i,b=d*(i+1)
       const portal=i===-1||i===-2||i===14||i===15
       const vent=i%4===1||i%4===-3||i===1||i===-4
       const outer=(u,y)=>y==null?roof(u,.965,-.6):wall(u,y)
       const strip=(y,Y,c,m='shell')=>{
         const v=t=>[outer(a,t),outer(b,t),wall(b,outer(b,t)[1],-1.07),wall(a,outer(a,t)[1],-1.07)]
         volume(v(y),v(Y),c,m)
       }
       const above=portal?3.36:.12
       // The old backlit panels are dead. Surviving panes are set midway
       // into the reveal, with irregular shards left around the openings.
       function glazing(lo,hi){
         const tint=i%2?0x446369:0x527570
         const glass=(t,h)=>{
           const y=lerp(lo,hi,h),l=wall(a,y,-.49),r=wall(b,y,-.49)
           return [lerp(l[0],r[0],t),y,lerp(l[2],r[2],t)]
         }
         if(!portal&&i%3!==0&&i!==-8&&i!==-5&&i!==7){
           strip(lo,hi,tint,'iron')
           return
         }
         const u=.29+.27*sin(i*2)**2
         foil([glass(0,0),glass(u*.77,0),glass(u,.25),glass(u*.48,.64),glass(0,1)],tint,'iron')
         foil([glass(.55,1),glass(.83,.71),glass(.88,.79),glass(1,.35),glass(1,1)],tint,'iron')
         foil([glass(.71,0),glass(1,.31),glass(1,0)],0x719497,'iron')
         beam(glass(0,1),glass(u*.48,.64),.018,0x9ab7af)
         beam(glass(u*.48,.64),glass(u,.25),.019,0x9ab7af)
         if(!portal)beam(glass(.24,0),glass(.3,.39),.015,shadow)
       }
       if(portal){
         strip(above,above+.32,coal,'iron')
         glazing(above+.32,above+.98)
         for(let j=0;j<6;j++){
           const u=a+d*j/6
           beam(wall(u,above+.25),wall(u,above+1),.069,coal)
         }
         strip(above+.98,null,white)
       }else{
         strip(.12,1,plaster)
         strip(1,1.27,red,'wall')
         strip(1.27,2.42,white)
         if(vent){
           strip(2.42,3.54,coal,'iron')
           for(let j=0;j<8;j++)beam(wall(a+d*j/8,2.43,.046),wall(a+d*j/8,3.53,.046),.071,0x5b6768)
         }else{
           glazing(2.42,3.54)
           for(let j=0;j<3;j++)beam(wall(a+d*j/3,2.42,.054),wall(a+d*j/3,3.54,.054),.065,brass)
         }
         strip(3.54,null,white)
       }
       if(solid)for(let h=0;h<5;h++){
         const [x,,z]=wall(a+d*(h+.5)/5,1.85,-.47)
         hit(x-.61,x+.61,above,roof(a,1)[1],z-.61,z+.61)
       }
       if(!portal){
         for(const h of [2.41,3.53])beam(wall(a,h,-1.16),wall(b,h,-1.16),.095,brass)
         beam(wall(a,2.41,-1.13),wall(a,3.53,-1.13),.081,coal)
         beam(wall(a,2.41),wall(b,2.41),.117,coal)
         beam(wall(a,3.58),wall(b,3.58),.126,teal)
         if([1,4,10,13,-3,-6,-10,-13].includes(i)){
           const q=wall(a,3.61,-1.19),side=abs(sin(a))>.79
           hang(...q,i%2?.85:1.36,2.28+.82*cos(i)**2,side?-s:cos(a)>0?-1:1,side?'z':'x')
           if(i%2===0)shrub(...wall(a,2.43,-1.08),.91,.72)
         }
       }
       if(!portal&&i%2===0){
         const [x,y,z]=roof(a,.98,-.47)
         beam(wall(a,.12,.19),[x,y,z],.56,white,'shell')
         beam(wall(a,1,.59),wall(a,1.33,.65),.202,red,'wall')
         beam(wall(a,3.51,-1.11),roof(a,.52,-.31),.27,plaster,'shell')
       }
       // The roof's rim and inset patterned blue strip catch light at a distance.
       for(const [r,R,c] of [[.776,.857,white],[.857,.891,red],[.891,1,white],[0,.25,white]]){
         const section=h=>[roof(a,R,h),roof(b,R,h),roof(b,r,h),roof(a,r,h)]
         const lo=section(-.64),hi=section(0)
         if(!r){lo.pop();hi.pop()}
         volume(lo,hi,c)
       }
       const lip=(t,h)=>roof(lerp(a,b,t),1.002,h)
       if(![1,6,7,-4,-5,-12].includes(i)){
         for(let j=0;j<2;j++)for(let v=0;v<9;v++){
           if(rnd()<.08)continue
           const y=-.59+.174*j,t=v/9
           face([lip(t,y),lip(t+.104,y),lip(t+.104,y+.159),lip(t,y+.159)],
             rnd()<.77?tile:rnd()<.45?porcelain:0x1b3986,'iron')
         }
       }
       for(const r of [.25,.44,.63,.78])trim(a,b,r,-.12,.117,brass)
       beam(roof(a,.22,-.13),roof(a,.804,-.13),.131,coal)
       for(const r of [.25,.44,.63]){
         if(i===-3||i===3||i===12||i===-11||i%3===0&&r===.44){
           const tip=roof(a+d*.75,r+.03,-.22)
           foil([roof(a,r,-.16),tip,roof(a+d*.31,r+.06,-.19),roof(a,r+.14,-.16)],0x486267,'iron')
           beam(tip,roof(a+d*.31,r+.06,-.19),.023,0x98bab7)
           if(r===.63&&i!==3)hang(...roof(a,.65,-.14),1.45,2.71+.7*sin(i))
           continue
         }
         const R=min(.78,r+.19)
         foil([roof(a,R,-.16),roof(b,R,-.16),roof(b,r,-.16),roof(a,r,-.16)],
           i%3===2?0x487079:i%3===-1?0x547776:0x8ab6ae,'iron')
         if(r===.25&&i%3===0)beam(roof(a,R,-.17),roof(b,r,-.17),.031,white)
       }
       if(i%4===1||i%4===-1){
         const [x,y,z]=roof(a,1,-.03),axis=abs(sin(a))>.81?'z':'x'
         hang(x,y,z,1.05,rnd(1.8,3.68),axis==='x'?Math.sign(cos(a)):s,axis)
         shrub(x,y,z,1.46,.84)
       }
     }
     for(const dir of [-1,1]){
       beam([s*.89,high?9.85:7.74,-5],roof(dir>0?0:PI,1),.263,white,'shell')
       box(s<0?-1.22:.61,s<0?-.61:1.22,.12,high?8.74:6.66,-5+dir*9.2-.41,-5+dir*9.2+.41,white)
       hit(s<0?-1.22:.61,s<0?-.61:1.22,.12,high?8.74:6.66,-5+dir*9.2-.41,-5+dir*9.2+.41)
     }
     box(s<0?-1.09:.71,s<0?-.71:1.09,5.6,high?8.99:6.9,-15.82,5.82,plaster)
     // A pair of alternating stepped chains replaces the failed drain.
     const a=d*s*(s<0?2.75:5),[x,y,z]=roof(a,1)
     pipe([roof(a,1,-.36),[x,y-.36,z+.68],[x,y-.74,z+.68]],.115,teal)
     beam([x,y-.75,z+.68],[x,.26,z+.68],.027,coal,'iron')
     for(let j=.8;j<y-.86;j+=.58){
       beam([x,j-.07,z+.68],[x,j+.08,z+.68],.136,brass,'iron',8,true)
       beam([x,j+.08,z+.68],[x,j+.19,z+.68],.201,teal,'wall',8,true)
       beam([x,j+.17,z+.68],[x,j+.21,z+.68],.214,brass,'iron',8,true)
     }
     beam([x,.12,z+.68],[x,.34,z+.68],.59,plaster,'shell',12,true)
     beam([x,.34,z+.68],[x,.351,z+.68],.44,shadow,'iron',12,true)
   }
   box(-.75,.75,5.38,5.68,-15.5,5.38,coal,'iron')
   box(-.9,.9,.12,5.62,3.79,4.57,sand)
   box(-.9,.9,.12,5.62,-14.53,-13.72,sand)
   for(const z of [4.12,-14.09])hit(-1,1,.12,5.74,z-.58,z+.58)
   for(let i=0;i<7;i++){
     const y=5.77+.42*i
     hang(-.47,y,5.38,1.6,2.86)
     shrub(-.19,y,5.37,1.87,1.7)
   }
   // Sunny terrace, open pool and changing room.
   for(let i=0;i<14;i++){
     const z=18.5-i*2.52
     block(18.58,18.99,.12,.41,z-2.52,z,plaster)
     box(18.58,18.99,.41,.56,z-2.52,z,red,'wall')
     box(18.58,18.99,.56,1.32,z-2.52,z-2,white)
     box(18.58,18.99,1.15,1.34,z-2.52,z,white)
     hit(18.58,18.99,.41,1.34,z-2.52,z,{cameraPass:true})
   }
   for(let i=0;i<3;i++){
     const z=4.69+i*3.88
     beam([16.71,.12,z],[16.71,3.78,z],.083,brass)
     beam([16.71,3.66,z],[16.71,3.66,z+3.88],.061,coal)
     const drop=(u,v)=>[16.71+.29*v*sin(4*u)+v*v*.72,3.67-v*(2.95+.25*sin(u*5.68+i*2)),z+u*3.46+.14+v*.21]
     for(let j=0;j<10;j++){
       const a=j*.1,b=a+.1,c=j===8&&i!==1?.84:1
       foil([drop(a,0),drop(b,0),drop(b,c),drop(a,1)],j%3===1?0xfbb344:0xf8c468,'wall')
       if(j%2)beam(drop(a,0),[16.71,3.8,z+a*3.46+.14],.026,shadow)
     }
   }
   beam([16.71,.12,16.33],[16.71,3.78,16.33],.083,brass)
   hit(16.42,17.02,.12,3.76,4.63,16.37)
   // Keep steps on both sides of the coping. The bath bottoms share the .12 floor.
   for(const [x,z,w,r,h] of springs){
     const shore=(a,radius,y)=>[x+w*sin(a)*radius,y,z+r*cos(a)*radius]
     for(let i=0;i<40;i++){
       const a=turn*i/40,b=turn*(i+1)/40,rough=i>21&&i<27||i>=35,steps=abs(i-(x<0?10:30))<=3
       const H=h+(rough?.23+rnd(0,.34):.12)
       const row=(f,y)=>[shore(a,1.14+f,y),shore(b,1.14+f,y),shore(b,.97-f,y),shore(a,.97-f,y)]
       volume(row(.039,.12),row(0,H),rough?i%3?0x625e4c:0x484342:white,rough?'wall':'floor')
       if(!steps&&!rough&&i%9!==4){
         const tile=(a,y)=>shore(a,.929+.039*(y-.12)/(H-.12),y)
         face([tile(b,.33),tile(a,.33),tile(a,.46),tile(b,.46)],i%3===0?teal:0x34566d,'iron')
       }
       if(rough){
         const [u,,v]=shore(a,1.13,H)
         shrub(u,H-.07,v,.65,.44)
       }
       const [u,,v]=shore((a+b)/2,1.057,H)
       hit(u-.48,u+.48,.12,H,v-.42,v+.42,steps?step:undefined)
       if(steps){
         for(const f of [.88,1.21]){
           const at=(d,y)=>[shore(a,f+d,y),shore(b,f+d,y),shore(b,f-d,y),shore(a,f-d,y)]
           volume(at(.11,.12),at(.11,.397),plaster,'floor')
           const [u,,v]=shore((a+b)/2,f,.397)
           hit(u-.71,u+.71,.11,.397,v-.68,v+.68,step)
         }
       }
     }
     if(k)keep(poolFloor(scene,p([x,.131,z]),r,w))
     beam([x,.122,z],[x,.14,z],.33,brass,'iron',16,true)
     beam([x,.14,z],[x,.146,z],.279,shadow,'iron',16,true)
     for(let j=-3;j<=3;j++){
       const u=j*.072,d=Math.sqrt(.28**2-u*u)
       box(x-d,x+d,.145,.158,z+u-.013,z+u+.013,teal,'iron')
     }
   }
   if(k)keep(puddles(scene))
   group(true)
   // Oxidized steel linen cases. Most doors have torn off their hinges.
   // Only a couple of ragged scraps remain caught on the shelf lips.
   function locker(x,z,w,t,i){
     hit(x,x+w,.12,t,z-.94,z+.025)
     if(i===2)hit(x+.06,x+w-.06,.22,1.41,z,z+.33)
     if(!k)return
     box(x,x+w,.12,t,z-.94,z-.87,coal,'wall')
     for(const u of [x,x+w-.065])box(u,u+.065,.12,t,z-.87,z,patina,'wall')
     for(const y of [.12,t-.087])box(x,x+w,y,y+.087,z-.88,z+.015,teal,'wall')
     if(i===0||i===4||i===5){
       box(x+.07,x+w-.07,.22,t-.11,z-.057,z+.023,i===4?0x664938:patina,'wall')
       for(let j=0;j<4;j++)box(x+.18,x+w-.18,t-.69+j*.11,t-.65+j*.11,z+.022,z+.037,shadow,'iron')
       beam([x+.17,1.13,z+.08],[x+.17,1.45,z+.08],.049,oxide)
       for(let j=0;j<8;j++){
         const u=x+.09+(w-.18)*j/8,v=j%2?.24:t-.13
         foil([[u,v,z+.034],[u+.08,v,z+.034],[u+.021,v+(j%2?1:-1)*rnd(.07,.52),z+.034]],oxide,'wall')
       }
     }else{
       for(let j=0;j<3;j++){
         const y=.63+j*.63
         if(i===2&&j<2)continue
         box(x+.062,x+w-.06,y,y+.066,z-.88,z-.08,0x766756,'wall')
         beam([x+.07,y,z-.08],[x+w-.07,y,z-.08],.037,oxide)
       }
       if(i===3||i===6){
         const y=i===3?1.33:.70
         const cloth=(j,down)=>[x+w*(.15+.079*j),down?y-.19-.21*sin(j*5)**2:y,z-.021+.033*cos(j*3)-down*.015]
         for(let j=0;j<8;j++){
           const c=j===2?0x78413b:j%2?0x8d7965:0xa89576
           foil([cloth(j,0),cloth(j+1,0),cloth(j+1,1),cloth(j,1)],c,'wall')
           foil([cloth(j,0),cloth(j+1,0),[x+w*(.24+.079*j),y+.06,z-.46],[x+w*(.15+.079*j),y+.06,z-.46]],c,'wall')
         }
       }
       if(i===2){
         const leaf=(u,h)=>[x+.064+u*(w-.18)+.05*h,.23+h-.014*u,z+.056+u*.29]
         foil([leaf(0,0),leaf(1,0),leaf(.94,1),leaf(.29,1.28),leaf(0,1.2)],patina,'wall')
         hang(x+w*.4,t,z+.03,.94,1.73)
       }
     }
   }
   foreground(()=>{
     for(let i=0;i<5;i++)locker(5.12+1.38*i,-8.42,1.38,2.88,i)
   })
   // A failed tiled partition between two disused shower stations.
   for(const x of [4.72,8.12,11.52]){
     const broken=x===8.12,h=broken?1.23:2.57
     block(x-.93,x+.93,.12,.34,-6.64,-5.61,sand,'floor',step)
     hit(x-.95,x+.97,.12,h,-6.79,-6.55)
     box(x-.95,x+.97,.32,h,-6.78,-6.56,0x928977,'wall')
     for(let j=0;j<7;j++)for(let m=0;m<(broken?3:8);m++){
       if((j*5+m*11)%13<2)continue
       const u=x-.938+.269*j,v=.35+m*.275
       box(u,u+.258,v,v+.265,-6.568,-6.538,m===5?0x456578:0xb1b49e,'wall')
     }
     if(broken){
       pipe([[x+.16,1,-6.6],[x+.16,1.59,-6.6],[x+.45,1.78,-6.36],[x+.54,1.46,-6.29]],.065,oxide)
       hang(x-.58,h,-6.51,.64,.91)
       shrub(x-.12,.33,-6.05,1.42,1.26)
       if(k)spall(k,...p([x,.34,-6.1]),.43,.87,12,.25)
     }else{
       beam([x,2.48,-6.71],[x,2.48,-6.06],.07,oxide)
       beam([x,2.42,-6.06],[x,2.54,-6.06],.251,patina,'iron',8,true)
       beam([x,2.41,-6.06],[x,2.425,-6.06],.207,coal,'iron',8,true)
     }
   }
   // A blue tile return and zigzag drain guide bathers to the springs.
   const channel=[[-10.7,4.5],[-10.7,7.12],[-8.86,8.93],[-4.31,8.93],[-2.38,10.8],[.92,10.8]]
   for(const shift of [0,.14]){
     pipe(channel.map(([x,z])=>[x,.127,z+shift]),.068,shift?tile:shadow)
   }
   for(const [x,z] of [[-12,4.14],[14.1,13.74],[-11.32,1.33]]){
     for(let j=0;j<13;j++){
       const u=x+rnd(-1.52,1.52),v=z+rnd(-1.36,1.36)
       shrub(u,.08,v,.69,rnd(.34,.9))
     }
   }
   // Severed conduit and empty sockets suspended from the gutter.
   for(const [x,z,h] of [[-2.38,-11.5,4.81],[3,-11.5,0],[-1.63,-5.31,0],[3,-5.31,3.86],[-2.38,1.2,4.41],[2.35,1.2,0]]){
     beam([x,5.34,z],[0,5.46,z],.082,patina)
     const y=h||4.15
     pipe([[x,5.35,z],[x-.17,5.1,z+.04],[x-.14,y+.23,z+.19],[x,y,z+.19]],.041,coal)
     if(!h){
       for(const s of [-1,1])beam([x,y,z+.19],[x+s*.19,y-.33,z+.32],.017,oxide)
       continue
     }
     beam([x,h,z+.19],[x+.13,h-.29,z+.24],.331,patina,'iron',8,true)
     beam([x+.13,h-.29,z+.24],[x+.156,h-.36,z+.25],.361,oxide,'iron',8,true)
     beam([x+.156,h-.36,z+.25],[x+.17,h-.4,z+.26],.296,shadow,'iron',8,true)
   }
   locker(-11.6,4.67,.96,2.62,5)
   locker(-10.64,4.67,.96,2.62,6)

   // Corroded pressed-metal bench on two stone feet by the indoor pool.
   foreground(()=>{
     const bx=-6.04,bz=-10.93
     hit(bx-1.81,bx+1.81,.12,.64,bz-.44,bz+.41,{noClimb:false})
     hit(bx-1.8,bx+1.8,.63,1.41,bz-.51,bz-.34)
     for(const u of [-1.33,1.33]){
       const x=bx+u
       box(x-.16,x+.16,.12,.54,bz-.35,bz+.31,0x8e8879)
       pipe([[x,.42,bz+.18],[x,.52,bz-.38],[x,1.4,bz-.58]],.082,oxide)
       pipe([[x,.54,bz+.24],[x,.84,bz+.23],[x,.88,bz-.42]],.043,coal)
     }
     for(let j=0;j<3;j++){
       const x=bx-1.8+1.21*j
       box(x,x+1.16,.53,.64,bz-.38,bz+.4,patina,'wall')
       const back=(u,h)=>[x+u,.63+h,bz-.37-.24*h]
       const height=j===2?.54:.81
       const panel=[back(0,0),back(1.16,0),back(1.16,height-.12),back(.99,height),back(.12,height),back(0,height-.11)]
       foil(panel,j===1?0x546766:patina,'wall')
       pipe(panel.slice(1),.039,oxide)
       for(let m=0;m<7;m++){
         const v=.17+.135*m
         beam(back(v,.125),back(v,height-.17),.028,shadow)
         beam([x+v,.645,bz-.18],[x+v,.645,bz+.24],.022,shadow)
       }
       for(let m=0;m<6;m++){
         const u=rnd(.01,1.04)
         foil([[x+u,.644,bz-.359],[x+u+.113,.644,bz-.359],[x+u+.042,.63+rnd(.09,.29),bz-.378]],oxide,'wall')
       }
     }
   })
   // Broken lips, stained stone and a pair of planters gone to gravel.
   for(const [x,z,w] of [[.05,5.47,2.6],[-13,3.9,2.4],[-16.48,-4.2,2.8],[8.1,3.19,1.84],[12.67,2.6,2.61],[-12.94,-.31,1.49],
      [-1.32,-9.04,1.63],[1.98,.06,1.82],[14.52,-2.54,1.11],[-16.45,10.51,2.91],[16.83,-12,2.18]]){
     const a=.55*w,b=.33*w,empty=x===-1.32||x===14.52
     hit(x-a,x+a,.12,.81,z-b,z+b,{noClimb:false})
     box(x-a,x+a,.12,.61,z-b,z+b,0xa2997f)
     box(x-a+.08,x+a-.08,.61,.63,z-b+.08,z+b-.08,0x493f30,'iron')
     for(const s of [-1,1]){
       const rim=z+s*(b-.061)
       box(x+s*(a-.061)-.061,x+s*(a-.061)+.061,.61,.81,z-b,z+b,sand)
       box(x-a+.12,x-.18,.61,.81,rim-.06,rim+.06,0x948973)
       box(x+.075,x+a-.12,.61,.81,rim-.06,rim+.06,sand)
       box(x-.18,x+.075,.61,s===1?.67:.81,rim-.06,rim+.06,0x867b65)
     }
     if(empty){
       if(k)spall(k,...p([x,.63,z]),b-.19,a-.19,15,.16)
     }else{
       rosette(x,.62,z,w)
       shrub(x,.64,z,w*1.11,w*.68)
       if(x<0||z>4)hang(x,.79,z+b,.84,.66)
     }
   }
   // Roots prise up the grout along the glass line. Small spalls leave
   // the approach and both pool steps unobstructed.
   if(k)for(const [x,z,r] of [[-13,-8.1,1.21],[-10.17,-10.1,.83],[-4.18,-11.21,.89],[-5.42,-10.38,.46],
      [-14.2,-3.85,.84],[1.89,-10.2,.86],[6,-10,.81],[10.48,-7.21,.52],[12.14,-4.2,.93],[4.03,-1.92,.61]]){
     spall(k,...p([x,.126,z]),.69*r,1.36*r,15,.24*r)
     pipe([[x-r,.123,z],[x-.47*r,.13,z-.23],[x,.132,z],[x+r*.74,.122,z+.12]],.036,0x544b32)
     for(let j=0;j<6;j++)shrub(x+r*rnd(-.84,.84),.098,z+r*rnd(-.44,.44),r*.91,r*rnd(.31,.86))
     if(r>.8)rosette(x,.12,z,1.24*r)
   }
   finish()
 }
 conservatory()
 baths()
 return (t,cam)=>{
   clock.value=t
   for(const [mesh,x,z] of activity)mesh.visible=abs(cam.position.x-x)<90&&abs(cam.position.z-z)<90
 }
}

// Layered silhouettes, vertical refraction and highlights are baked once.
// No transparent cylinders or extra scene render for the giant seed tubes.
function vault(scene,tube,p,rnd,radius){
 const el=document.createElement('canvas')
 el.width=1024;el.height=2048
 const c=el.getContext('2d')
 const glow=c.createLinearGradient(0,0,0,2048)
 for(const [q,col] of [[0,'#284843'],[.23,'#53b695'],[.53,'#b9fcaa'],[.82,'#6dc79d'],[1,'#1a5e58']])glow.addColorStop(q,col)
 c.fillStyle=glow;c.fillRect(0,0,1024,2048)
 function fern(x,y,w,d,color){
   c.save();c.translate(x,y);c.rotate(d);c.scale(w,w)
   c.strokeStyle=color;c.fillStyle=color;c.lineWidth=4
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(32,-148,108,-176,172,-162);c.stroke()
   for(let j=0;j<14;j++){
     const t=j/14,u=96*t+132*t*t-56*t*t*t,v=-444*t+360*t*t-78*t*t*t
     for(const sign of [-1,1]){
       c.save();c.translate(u,v);c.rotate(-1.3+t*1.36+sign*1.31)
       const size=1-t*.48
       c.scale(size,size)
       c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(11,-17,47,5)
       c.quadraticCurveTo(21,3,0,0);c.fill()
       c.restore()
     }
   }
   c.restore()
 }
 function tree(x,h,color){
   c.strokeStyle=color;c.lineWidth=h*.018
   const u=rnd(-180,180),r=h/2000
   c.beginPath();c.moveTo(x,2048);c.quadraticCurveTo(x,2048-h*.5,x+u,2048-h);c.stroke()
   for(let j=0;j<12;j++){
     const t=j/12,dir=j%2?1:-1
     fern(x+u*t*t,2048-h*t,rnd(.81,1.72)*r*dir,dir<0?-2.97+rnd(-.27,.34):rnd(-.36,.54),color)
   }
 }
 for(let i=0;i<20;i++)tree(rnd(0,1024),rnd(550,2100),'#388d71a5')
 for(let i=0;i<5;i++)tree(120+i*210,rnd(1220,1830),'#1b554cee')
 for(let j=0;j<4;j++){
   const gloss=c.createLinearGradient(j*256,0,(j+1)*256,0)
   for(const [q,col] of [[0,'#17272880'],[.05,'#ddffe599'],[.11,'#a4ffc41a'],[.23,'#fffcc385'],[.33,'#ccf79442'],[.66,'#c9fde304'],[.92,'#369c8320'],[1,'#17362c89']])gloss.addColorStop(q,col)
   c.fillStyle=gloss;c.fillRect(j*256,0,256,2048)
 }
 for(let i=0;i<1192;i++){
   c.fillStyle=rnd()<.53?'#e5ffd936':'#20574330'
   c.fillRect(rnd(0,1024),rnd(-350,2048),rnd(.2,4),rnd(7,800))
 }
 const map=new T.CanvasTexture(el)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4
 const points=[],uv=[],ix=[]
 for(let j=0;j<=24;j++){
   const a=turn*j/24,i=j*2
   points.push(...p(tube(a,radius,1.4)),...p(tube(a,radius,13.06)))
   uv.push(j/6,0,j/6,1)
   if(j)ix.push(i-2,i,i+1,i-2,i+1,i-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map}))
 mesh.castShadow=true;mesh.name='Seed bank · germplasm'
 scene.add(mesh);return mesh
}

// Bake the broken glaze, scale, missing tiles and fractures just once.
function poolFloor(scene,center,w,d){
 const canvas=document.createElement('canvas'),px=80
 const W=canvas.width=Math.round(2*w*px),H=canvas.height=Math.round(2*d*px)
 const g=canvas.getContext('2d')
 let seed=H
 const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 g.fillStyle='#554d40';g.fillRect(0,0,W,H)
 for(let u=0;u<W;u+=31)for(let v=0;v<H;v+=31){
   const r=hypot((u+15)*2/W-1,(v+15)*2/H-1)
   if(r>1.05||rand()<.036)continue
   const band=r>.772&&r<.856||r>.28&&r<.318
   g.fillStyle=band?'#2e575c':'#938d7b'
   g.fillRect(u+1,v+1,29,29)
   const chip=rand()<.17?rand()*21:0
   g.fillStyle=band?(rand()<.25?'#588988':'#4e7786'):['#cbc6ae','#b1bdaa','#c3c7b9','#b0b5a4','#c6c4a8'][Math.floor(rand()*5)]
   g.beginPath();g.moveTo(u+1,v+1);g.lineTo(u+29,v+1)
   g.lineTo(u+29,v+28-chip);g.lineTo(u+29-chip*.83,v+28)
   g.lineTo(u+1,v+28);g.closePath();g.fill()
   g.fillStyle='rgba(255,249,212,.48)';g.fillRect(u+1,v+1,28,1)
 }
 // White mineral crust on the high-water line and grit in the grout.
 g.translate(W/2,H/2);g.scale(W/2,H/2)
 const wash=g.createRadialGradient(0,0,.43,0,0,.96)
 wash.addColorStop(0,'rgba(88,84,61,0)');wash.addColorStop(.58,'rgba(68,73,49,.26)')
 wash.addColorStop(.86,'rgba(249,246,211,.32)');wash.addColorStop(1,'rgba(56,46,34,.74)')
 g.fillStyle=wash;g.fillRect(-1,-1,2,2);g.resetTransform()
 for(let i=0;i<W*18;i++){
   g.fillStyle=i%3?'rgba(37,33,25,.23)':'rgba(255,246,205,.45)'
   g.fillRect(rand()*W,rand()*H,1+3*rand()**4,1+2*rand()**4)
 }
 function split(x,y,a,n,width){
   g.beginPath();g.moveTo(x,y)
   let bx,by
   for(let j=0;j<n;j++){
     const t=a+rand()*1.75-.875,step=4+rand()*10
     x+=step*cos(t);y+=step*sin(t);g.lineTo(x,y)
     if(j===Math.floor(n*.45)){bx=x;by=y}
   }
   g.lineJoin='bevel'
   g.strokeStyle='#eddfbb';g.lineWidth=width+1.4;g.stroke()
   g.strokeStyle='#35322c';g.lineWidth=width;g.stroke()
   if(width>1.1)split(bx,by,a+(rand()<.5?1:-1)*.86,Math.floor(n*.58),width*.61)
 }
 for(let j=0;j<12;j++){
   const a=turn*j/12+rand()*.27
   split(W*(.5+.47*cos(a)),H*(.5+.47*sin(a)),a+PI+rand()-.5,14+Math.floor(rand()*W/25),2.6)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const floor=new T.CircleGeometry(1,40)
 floor.rotateX(-PI*.5)
 const mesh=new T.Mesh(floor,new T.MeshLambertMaterial({map}))
 mesh.position.set(...center);mesh.scale.set(w*.95,1,d*.95)
 mesh.receiveShadow=true;mesh.name='Thermal baths · broken tile'
 scene.add(mesh);return mesh
}

// Single transparent draw for both beds. The fallen roof breaks the indoor
// reflection into strips, while the outside basin catches open sky.
function puddles(scene){
 const points=[],rim=[],ix=[]
 for(const {x,z,edge} of remnants){
   const o=rim.length
   points.push(x,remnantY,z);rim.push(0)
   for(let i=0;i<edge.length;i++){
     points.push(edge[i][0],remnantY,edge[i][1]);rim.push(1)
     ix.push(o,o+1+(i+1)%edge.length,o+1+i)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('rim',new T.Float32BufferAttribute(rim,1));g.setIndex(ix)
 const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`
     attribute float rim;
     varying float edge;
     varying vec3 world;
     void main(){
       world=position;edge=rim;
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,
   fragmentShader:`
     varying float edge;
     varying vec3 world;
     void main(){
       vec3 v=normalize(world-cameraPosition);
       vec2 q=world.xz+v.xz*3.2/(.24+abs(v.y));
       float ribs=step(.12,fract(q.x*.67))*step(.09,fract(q.y*.55));
       float sky=step(.25,sin(q.y*.91+q.x*.57))*ribs;
       if(world.x<200.)sky=.59+.35*sin(q.x*.84+q.y*.36);
       vec3 c=mix(vec3(.07,.16,.18),vec3(.71,.92,.91),sky);
       c=mix(c,vec3(.95,.95,.76),smoothstep(.948,.984,edge)*sky);
       gl_FragColor=vec4(c,mix(.81,.42,abs(v.y)));
     }`
 })
 const mesh=new T.Mesh(g,m)
 mesh.name='Thermal baths · rain puddles'
 scene.add(mesh);return mesh
}

// One pass for the greenhouse irrigators.
function mist(scene,clock,p,origins,rnd){
 const pos=[],values=[],n=246
 for(const q of origins)for(let j=0;j<n;j++){
   pos.push(...p(q));values.push(rnd(),rnd(),rnd())
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('spray',new T.Float32BufferAttribute(values,3))
 g.computeBoundingSphere();g.boundingSphere.radius+=4
 const m=new T.ShaderMaterial({
   uniforms:{clock},transparent:true,depthWrite:false,
   vertexShader:`
     uniform float clock;
     attribute vec3 spray;
     varying float alpha;
     void main(){
       float a=spray.x*6.283;
       vec3 v=position;
       float t=fract(clock*(1.42+spray.y*.21)+spray.z);
       v.xz+=vec2(cos(a),sin(a))*(.16+t*.73)*sqrt(spray.y);
       v.y-=2.08*t*(.54+.46*t);
       alpha=.7-.17*t;
       float size=33.;
       vec4 mv=modelViewMatrix*vec4(v,1.);
       gl_Position=projectionMatrix*mv;
       gl_PointSize=clamp(size/max(.6,-mv.z),1.,198.);
     }`,
   fragmentShader:`
     varying float alpha;
     void main(){
       vec2 q=gl_PointCoord-.5;
       q.x*=3.;
       gl_FragColor=vec4(.87,1.,.98,alpha*(1.-smoothstep(.01,.5,length(q))));
     }`
 })
 const mesh=new T.Points(g,m)
 mesh.name='Seed bank · mist irrigation'
 mesh.renderOrder=4;scene.add(mesh);return mesh
}

// Broken pools of reflected skylight. The fixed reflection shapes are
// projected from the room's ceiling, with a shallow viewing-angle falloff.
function wet(scene,clock,center,w,d){
 const g=new T.PlaneGeometry(w,d)
 g.rotateX(-PI*.5)
 const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{clock},
   vertexShader:`
     varying vec3 world;
     varying vec2 xy;
     void main(){
       world=(modelMatrix*vec4(position,1.)).xyz;
       xy=uv*2.-1.;
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,
   fragmentShader:`
     uniform float clock;
     varying vec3 world;
     varying vec2 xy;
     void main(){
       vec2 q=world.xz;
       float f=sin(q.x*3.1+q.y*1.07)+.7*sin(q.y*4.16+q.x*.63)+.17*sin(q.y*31.14-q.x*18.);
       float a=smoothstep(.19,.48,f*.55+.67-length(xy)*.73)*(1.-smoothstep(.89,.999,max(abs(xy.x),abs(xy.y))));
       if(a<.02)discard;
       vec3 view=normalize(world-cameraPosition);
       vec2 roof=q+view.xz*3.1/(.23+abs(view.y))+.039*sin(4.6*q+clock)+.097*f;
       float stripes=step(.08,fract(roof.y*.67))*step(.058,fract(roof.x*.55));
       vec3 c=mix(vec3(.095,.153,.162),vec3(.72,.91,.941),step(.54,sin(roof.x*.57+roof.y*.99))*stripes);
       c=mix(c,vec3(.29,.92,.67),1.-smoothstep(3.4,4.9,distance(roof,vec2(101.,-439.))));
       gl_FragColor=vec4(c,a*mix(.34,.12,abs(view.y)));
     }`
 })
 const mesh=new T.Mesh(g,m)
 mesh.position.set(...center);mesh.name='Wet pavers'
 mesh.renderOrder=-1;scene.add(mesh);return mesh
}
