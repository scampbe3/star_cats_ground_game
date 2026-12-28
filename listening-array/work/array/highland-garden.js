import {dryness} from './highland-foliage.js'
import {crown,highlandGround as ground,ledges,vergeClearance} from './highland-plan.js'
import {random,strata} from './highland-stone.js'
import {grottoStone} from './grotto-rock.js'
import {patch} from './botany.js'
const {sin,cos,PI,min,max,abs,hypot}=Math
const C=crown
// In plan this is a broken horseshoe opening north, into the sun. Its
// lips roll back towards the open roof and the recessed entrance.
const piers=Array.from({length:27},(_,j)=>{
 const a=(j-13)*.6*PI/13,r=1+.041*sin(11*a)+.018*sin(6*a)
 return [200+r*24.5*sin(a),-691+r*25.6*cos(a)]
})
const buttresses=[
 [174,-699,5.4,7.3,102],[172,-690,6.4,8.6,107],[171,-678,9.2,11,109],
 [225,-698,4.4,5.1,102],[228,-688,6.5,8.6,109],[227,-676,7,9.1,108],
 [221,-665,12,8.1,111],[208,-659,14,9.4,117],[191,-658,12,9.4,113],[180,-663,9,9,111]
]
const boulders=[
 [200,-712,3.7,2,86.23],[191,-717,3.05,2,85.52],[216,-708,2.8,1.85,85.42],
 [224,-714,3.4,2.8,86.2],[178,-708,2.4,1.8,85.65],[177,-716,3.5,2.1,86.04],
 [182,-688,3.4,3.4,86.85]
]
// A few long, leaning spurs break up the back of the climbing wall.
const knuckle=[
 [232,-690,6.93,5.82,91.26],[239,-691.51,3.32,5.16,87.02],
 [246,-690.8,6.7,4.86,90.8],[250,-691.78,4.15,5.88,84.47],
 [256.63,-690,5.27,6.33,87.39],[263.3,-691.2,6.71,4.53,82.56]
]
export function gardenPlan(solid){
 // Only use the central portion of the rounded footprint at a corner.
 for(const [x,z,w,d,h] of [...buttresses,...boulders,...knuckle]){
   if(x===225&&z===-698){
     // At the last jump the walk wraps around the bevel. Fit the exposed
     // face at shoulder height, leaving the two cut corners clear.
     const edge=[[221.5,-697.54],[221.93,-699.76],[223.09,-701.47],[225.14,-702.18],
       [227.31,-701.93],[229.02,-699.86]]
     for(let i=1;i<edge.length;i++){
       const [a,b]=edge[i-1],[u,v]=edge[i],n=Math.ceil(abs(v-b)/.24)
       for(let k=0;k<n;k++){
         const near=b+(v-b)*(k+.5)/n
         solid(a+(u-a)*k/n,a+(u-a)*(k+1)/n,C-3,h,near,z+d*.91)
       }
     }
     continue
   }
   const r=h<95?.84:.91
   solid(x-w*r,x+w*r,min(C-3,h-5),h,z-d*r,z+d*r)
 }
 for(const [x,z] of piers)solid(x-1.97,x+1.97,C-4,C+19,z-2,z+2)
 for(const {rows,height} of ledges){
   const flags={step:true,incline:height}
   for(let i=1;i<rows.length;i++){
     const [z,l,r]=rows[i-1],[Z,L,R]=rows[i]
     const n=Math.ceil(max(Z-z,abs(l-L),abs(r-R))/.34)
     for(let j=0;j<n;j++){
       const t=(j+.5)/n,end=z+(Z-z)*(j+1)/n
       solid(l+(L-l)*t,r+(R-r)*t,74,height(0,end),z+(Z-z)*j/n,end,flags)
     }
   }
 }
 for(const z of [-709,-693])solid(228,230.1,74,84.42,z-4.6,z+4.6,{step:true})
}
export function tendril(leaves,x,y,z,w,drop,rnd,a=0,shade=1){
 const n=Math.ceil(w/.4),u=cos(a),v=sin(a)
 for(let i=0;i<n;i++){
   const side=(i+.5-n*.5)*.4,len=drop*(i===1?1:rnd(.27,.93))
   const k=Math.ceil(len/1.27),sway=rnd(.11,.63),d=rnd(-.3,.3)
   const P=(t,r)=>[x+u*(side+r+d*t)-v*sway*sin(t*PI),
     y-len*t,z+v*(side+r+d*t)+u*sway*sin(t*PI)]
   for(let j=0;j<k;j++){
     const p=(j-.06)/k,q=(j+1.06)/k,r=(1-.43*p)*rnd(.42,.57)
     leaves.card(P(q,-r),P(q,r),P(p,r),P(p,-r),j===0?12:rnd()<.6?13:14,.024,shade*rnd(.75,1.06))
   }
 }
}
// Fragrant pink bells like wild ginger and stars of mountain oxalis.
// Their short flower scapes and petal fans share the opaque cave draw.
export function blossoms(geo,x,y,z,rnd,scale=1){
 const d=dryness(x,z),petal=[0xf47983,0xfc6479,0xffde78,0xfcf6ca,0xf8fff0][Math.floor(rnd(0,5))]
 const tint=d>.72?0xb59a71:d>.38?0xead292:petal
 scale*=1-.54*d*d
 for(let i=0;i<7;i++){
   const a=i*2.4,r=.32*scale
   const X=x+r*cos(a),Z=z+r*sin(a),Y=y+scale*rnd(.48,1.04),u=.079*scale
   geo.tri([X-u*.16,y-.13,Z],[X+u*.16,y-.13,Z],[X,Y,Z],0x86ad47)
   geo.tri([X,y-.13,Z-u*.16],[X,y-.13,Z+u*.16],[X,Y,Z],0x6d8b31)
   for(const d of [-1,1]){
     const leaf=(v,w,t)=>[X+u*(d*v*cos(a)-w*sin(a)),y+(Y-y)*t,Z+u*(d*v*sin(a)+w*cos(a))]
     geo.quad(leaf(0,0,-.12),leaf(1.34,.81,.32),leaf(3.27,0,.48+.16*d),leaf(1.41,-.84,.24),
       d>0?0x9ebd3d:0x5e9c36,.38,1.08)
   }
   const flower=(t,v,h)=>[X+cos(t)*u*v,Y+h*u+.56*sin(t+a)*u*v,Z+u*v*sin(t)]
   for(let j=0;j<5;j++){
     const t=2*PI*j/5
     geo.quad(flower(t,0,0),flower(t-.58,1.11,.41),flower(t,1.41,.37),flower(t+.65,1.08,.41),tint,.87,1.22)
   }
   geo.tri(flower(0,.5,.33),flower(2,.5,.33),flower(4,.5,.33),d>.59?0x815a38:0xffab3a,1.4)
 }
}
// Fissures cut into one continuous mass of limestone. Bedding tilts up
// inland, grass clings to the shelf edges and the worn noses stay bare.
function scarp(geo,leaves){
 const rnd=random(58399),{tri,quad}=geo,scree=strata(geo,random(1994)),seeds=random(481)
 const ivy=random(8297)
 for(const [j,{rows,height}] of ledges.entries()){
   const top=rows.map(([z,l,r])=>{
     const w=r-l,m=(l+r)/2,h=height(m,z)
     return [[l,h,z],[l+w*rnd(.12,.28),h+rnd(-.02,.027),z],
       [m+w*rnd(-.11,.12),h+rnd(-.01,.032),z],[r-w*rnd(.13,.31),h+rnd(-.016,.026),z],[r,h,z]]
   })
   const turf=([x,y,z])=>{
     const lush=.43*cos(2.18*x+z*.59)+.49*sin(.94*x+z*.74)+.34*cos(z*1.44)-.19*max(0,z+699)
     return lush<-.72?0x678338:lush<-.16?0x90a34b:lush<.18?0xada46e:0xc7ac89
   }
   for(let k=1;k<top.length;k++){
     for(let i=0;i<4;i++){
       quad(top[k-1][i],top[k-1][i+1],top[k][i+1],top[k][i],turf,rnd(.79,1.13),rnd(.87,1.15),true)
     }
     for(let i=0;i<24;i++){
       const a=i%2===0?0:4,t=rnd(),u=rnd(.025,.21),q=top[k-1][a],p=top[k][a]
       const z=q[2]+(p[2]-q[2])*t
       const x=q[0]+(p[0]-q[0])*t+(a===0?u:-u)*(rows[k][2]-rows[k][1])
       if(i%6===2){
         const h=height(x,z),w=rnd(.091,z> -697?.52:.27)
         scree(x,z,w,.86*w,h-.43*w,h+.38*w)
       }
       if(k===1||z< -695.5&&sin(.94*x+z*.74)>.14)continue
       leaves.tuft(x,height(x,z)-.052,z,rnd(.35,.79),rnd(.19,z> -697?.71:.39),rnd(0,PI),i%3?6:8,1.08)
     }
   }
   const rim=top.map(r=>r[0]).concat(top.map(r=>r[4]).reverse())
   const base=75.33
   // The gaps between beds pinch almost closed at each end of a fault.
   // Each pair gives depth as a fraction of the face, and outward slip.
   const bands=[[.035,-.1],[.22,.07],[.28,-.14],[.47,-.055],[.52,.04],[.77,.015],[.84,-.16],[1,-.22]]
   const corners=rim.map(([x,y,z],i)=>{
     const a=.9*i+1.83*j
     const sign=i<top.length?-1:1
     return [sign,.33*cos(a),sin(.91*x+.29*z),rnd(.58,1.14),rnd(-.04,.08)]
   })
   let prev=rim
   for(const [k,[t,s]] of bands.entries()){
     const next=rim.map(([x,y,z],i)=>{
       const [sign,l,f,w,b]=corners[i]
       const apron=t*t*(z< -705?.13:.35)
       const split=sin(x*.55+z*.36+j)
       const u=t+sin(PI*t)*(.132*split+.075*f+.03*l)-(k===2||k===6?.039*max(0,f):0)
       const depth=u*(y-base)
       const slip=(s+b)*w+.077*sin(i*.51+k)+apron+.24*split*t
       return [x+sign*slip+.18*t*l,y-depth,z+min(1,(-692-z)*.11)*(-slip+l*t)]
     })
     for(let i=0;i<rim.length;i++){
       if(i===top.length-1)continue
       const n=(i+1)%rim.length,A=prev[i],B=prev[n],D=next[i],E=next[n]
       const light=.84+.13*sin(i*1.2+j)+.07*cos(.44*A[0])+(i>=top.length?.1:0)
       const dark=k===2||k===6
       const seam=sin(i*.84+j*2.72+k*.36)
       const stone=dark&&seam>.39?0x465253:k===0?turf:
         k===4&&seam<-.51?0x70634d:i%4===0?0x8f826e:i%4===2?0xc4ad87:0xb4a184
       tri(A,B,E,stone,light,light*.96,light*rnd(.72,.97),true)
       tri(A,E,D,stone,light,light*.91,light*rnd(.55,.93),true)
       // Root short drapes in the upper seam and the occasional lower
       // split. Follow the local face so they hang outside the limestone.
       const bay=rim.length-2-i
       if((k===0&&bay===3+j%2||k===2&&j%2&&bay===1)&&A[1]>77.1){
         const t=ivy(.28,.7),a=Math.atan2(B[2]-A[2],B[0]-A[0])
         const x=A[0]+(B[0]-A[0])*t-.16*sin(a),z=A[2]+(B[2]-A[2])*t+.16*cos(a)
         const y=A[1]+(B[1]-A[1])*t
         tendril(leaves,x,y,z,ivy(.55,.94),min(y-76.25,ivy(.82,1.57)),ivy,a,1.05)
         leaves.tuft(x+.16*sin(a),y-.04,z-.16*cos(a),.59,ivy(.22,.39),a,6,.91)
       }
       if(!dark&&k>0&&rnd()<.79){
         const p=(u,v)=>[A[0]+(B[0]-A[0])*u+(E[0]-A[0])*v+corners[i][0]*.006,
           A[1]+(B[1]-A[1])*u+(E[1]-A[1])*v,A[2]+(B[2]-A[2])*u+(E[2]-A[2])*v-.005]
         const u=seeds(.04,.28),v=seeds(.03,.21)
         if(seeds()<.71)tri(p(u,v),p(seeds(.42,.73),seeds(.02,.25)),p(u+.066,v+.041),0x6d6356,.57,.89,.83)
         if((k===1||k===5)&&seeds()<.48){
           tri(p(u,v),p(u+.024,v),p(u-.015,.59),0x60574d,.66,.71,.78)
           tri(p(u-.015,.59),p(u+.001,.49),p(u+.071,.47),0x4b463f)
         }
       }
     }
     prev=next
   }
   for(const side of [0,4]){
     const [x,y,z]=top[1+(j+side)%3][side]
     if(y>79)tendril(leaves,x+(side?.05:-.05),y,z,.96,min(y-76.4,rnd(1.1,3.14)),rnd,side?-PI*.5:PI*.5)
   }
   if(j===2||j>3){
     const [x,y,z]=top[0][1]
     tendril(leaves,x+.31,y,z-.09,.91,seeds(2,3.4),seeds,PI)
   }
 }
}
export function garden(scene,geology,fern){
 // Keep the surrounding scree and meadow independent of the grotto.
 const rnd=random(4070578131),geo=geology.bank(),rock=strata(geo,rnd),leaves=patch()
 // Reject whole leaf cards inside the hull. Keep the random sequence
 // of the surrounding cliffs intact, including the vines above the roof.
 const exposed=([x,y,z],r=0)=>z<=-678-r||abs(x-200)>=15.45+r||y>=91
 const rim={
   card(a,b,c,d,...rest){if([a,b,c,d].every(v=>exposed(v)))leaves.card(a,b,c,d,...rest)},
   tuft(x,y,z,w,...rest){if(exposed([x,y,z],w*.5))leaves.tuft(x,y,z,w,...rest)}
 }
 const ferns=(x,...rest)=>{if(x>231)fern(x,...rest)}
 const cave=grottoStone(geology,rim,piers,buttresses,boulders,tendril,ferns)
 scarp(geo,leaves)
 for(const z of [-709,-693])rock(225.3,z,5.22,5.5,73.87,84.42,1)
 // Retire the grass-topped columns below the shelf without reseeding
 // the boulders, broken branches and hangers on the walkable side.
 const omit=strata({tri(){},quad(){}},rnd)
 for(let j=0;j<10;j++)omit(171+j*6,(j===5||j===6?-715.5:-722)+sin(j*1.7)*2.83,6.4,5.1,-18,rnd(69,81.63),1)
 for(let j=0;j<16;j++){
   const x=rnd(174,228),z=rnd(-715,-696)
   const y=ground(x,z)
   if(y>84&&abs(x-202)>4)rock(x,z,1.02,.84,y-.73,y+rnd(.21,.63),j%3===1)
 }
 for(const [x,z,w,d,h] of knuckle){
   rock(x,z,w,d,74,h,1,false,1.29*sin(x*.86))
   rock(x-1.3,z+2.64,w*1.27,d*1.13,74,h+5.4+4.1*sin(x),0,false,-1.1)
   tendril(leaves,x,h,z-d*.77,rnd(1.4,3.9),rnd(3.41,6.88),rnd,0)
   ferns(x,h,z-d*.47,rnd(1.11,1.83),true)
 }
 for(let j=0;j<8;j++){
   const x=233+j*4.13,z=-699.8+2.5*sin(j*.75+5)
   for(let i=0;i<324;i++){
     const X=x+rnd(-3,2.67),Z=z+rnd(-10.84,8.5),y=ground(X,Z)
     const central=abs(Z+701)<5.85
     if(vergeClearance(X,Z)<1.58||y<75.8||y>79.1||central&&rnd()<.7||Z> -696)continue
     const size=central?.58:1.23
     leaves.tuft(X,y,Z,rnd(.84,1.48)*size,rnd(.63,1.04)*size,rnd(0,PI),i%3?6:8,1.13,ground)
     if(i%19===0&&!central)ferns(X,y,Z,rnd(.8,1.96),false)
     if(i%43===0&&X>=231)blossoms(geo,X,y,Z,rnd,size)
   }
 }
 const p=leaves.finish(scene,'Highland · grotto and hanging gardens')
 p.castShadow=false
 const shell=geo.finish('green vault')
 return (t,x,z)=>{
   const d=hypot(x-202,z+691)
   p.visible=d<128;cave.visible=shell.visible=z< -610&&d<230
 }
}
