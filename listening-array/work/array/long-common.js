import {foreground} from './foreground.js'
import {incline} from './incline.js'
import * as T from 'three'
import {random} from './highland-stone.js'
import {homes,railZ,streetLights as lights} from './common-plan.js'
import {commonHome} from './common-home.js'
import {commonPump} from './common-pump.js'
import {commonDew} from './common-dew.js'
import {commonClinic} from './common-clinic.js'
import {commonGarage} from './common-garage.js'
import {commonMarket} from './common-market.js'

const floor=7.45
const teal=0x266568,cream=0xe3d6b7,rust=0xac4c30,brass=0xbb813d,
 iron=0x314044,black=0x222729
const {sin,cos,PI}=Math
// The lamp housings follow the wind instruments up the track. Slotted
// ceramic diffusers and hoops of tarnished brass survive on dead poles.
function lamp(k,x,z,lit){
 const p=(a,h,d=0)=>[x+d,floor+h,z+a]
 const rod=(a,b,r,c,n=8,m='iron')=>k.beam(a,b,r,c,m,n,true)
 const h=4.6
 for(const [lo,hi,r,c] of [[-.16,.42,.246,cream],[.39,.56,.185,iron],[.55,h,.085,teal],[.62,.7,.106,brass],
   [1.72,1.8,.121,brass],[3.17,3.24,.104,brass],[3.83,3.95,.14,iron]]){
   rod(p(0,lo),p(0,hi),r,c,8,c===cream?'wall':'iron')
 }
 const box=(a,b,l,u,d,e,c,m)=>k.slab(x+d,x+e,floor+l,floor+u,z+a,z+b,c,m||'iron')
 box(-.185,.185,.92,1.51,-.13,.21,brass)
 box(-.155,.155,.948,1.48,.21,.239,teal)
 for(let j=0;j<5;j++)box(-.117,.117,1.02+j*.055,1.052+j*.055,.237,.25,black)
 box(-.103,.103,1.375,1.414,.237,.25,lit?0xffc165:iron,lit?'lamp':'iron')
 rod(p(0,h,-.16),p(0,h,.16),.609,brass,24)
 rod(p(0,h,-.17),p(0,h,.17),.557,iron,24)
 rod(p(0,h,-.18),p(0,h,.18),.488,lit?0xffce79:0x627373,24,lit?'lamp':'iron')
 rod(p(0,h,-.194),p(0,h,.194),.376,lit?0xfff4ce:0x374546,24,lit?'lamp':'iron')
 for(let i=0;i<8;i++){
   const t=PI*i/4
   rod(p(.571*cos(t),h+.571*sin(t),-.179),p(.571*cos(t),h+.571*sin(t),.179),.027,black)
 }
 for(const s of [-1,1]){
   for(const a of [-.23,.23])rod(p(a,h-.456,.207*s),p(a,h+.456,.207*s),.021,brass)
   rod(p(-.5,h,.207*s),p(.5,h,.207*s),.019,brass)
   rod(p(.48*s,h-.32),p(.48*s,h-.56),.043,iron)
   rod(p(.48*s,h-.56),p(0,h-.82),.043,iron)
 }
}

// A salvaged battery cart now carries greens. One loose side panel
// still has the old red-and-ivory warning stripe.
function handcart(k,x,z){
 const p=(a,b,d)=>[x+a,floor+b,z+d]
 const bar=(a,b,r,c,n=5)=>k.beam(p(...a),p(...b),r,c,'iron',n,true)
 const box=(a,b,l,u,d,e,c,m='iron')=>k.slab(x+a,x+b,floor+l,floor+u,z+d,z+e,c,m)
 box(-.68,.68,.27,.44,-.37,.37,teal,'wall')
 box(-.64,.64,.44,.81,-.35,.35,0x956845,'wall')
 for(const side of [-1,1]){
   for(const a of [-.44,.44]){
     bar([a,.21,.31*side],[a,.21,.438*side],.21,black,12)
     bar([a,.21,.433*side],[a,.21,.451*side],.117,brass,10)
     bar([a,.21,.45*side],[a,.21,.462*side],.06,iron,8)
   }
   for(const y of [.44,.66])bar([-.67,y,.385*side],[.67,y,.385*side],.122,y>.5?cream:teal,4)
   bar([.61,.29,.328*side],[.92,1.06,.328*side],.036,iron)
   bar([-.68,.425,.388*side],[-.68,.84,.388*side],.044,iron)
   for(const y of [.52,.69])bar([.663*side,y,-.38],[.663*side,y,.38],.116,cream,4)
 }
 bar([.92,1.06,-.365],[.92,1.06,.365],.045,teal)
 for(let i=0;i<3;i++)bar([.772,.455,-.321+i*.22],[.772,.739,-.186+i*.22],.05,rust,4)
 for(let j=0;j<9;j++){
   const x0=(j%3-1)*.37,z0=(Math.floor(j/3)-1)*.214
   for(let i=0;i<5;i++){
     const t=i*2.4+j,dx=.18*sin(t),dz=.19*cos(t),h=1+.11*sin(j*4+i)
     const leaf=[p(x0,.79,z0),p(x0+dx-dz*.64,h-.087,z0+dz+dx*.64),
      p(x0+dx*1.31,h+.03,z0+dz*1.31),p(x0+dx+dz*.63,h-.087,z0+dz-dx*.63)]
     k.face(leaf,i%2?0x739436:0xa9bd48,'iron');k.face(leaf.reverse(),0x586932,'iron')
   }
 }
}

// Water from the commons runs along a shallow raised flume to the
// plots. The gaps between covers let the stream show through.
function channel(k){
 const z=15.9
 const block=(a,b,lo,hi,c,d,tint,m='wall')=>k.slab(a,b,floor+lo,floor+hi,z+c,z+d,tint,m)
 block(-426,-412,.02,.089,-.25,.25,0x358d89,'iron')
 for(let i=0;i<14;i++){
   const x=-426+i
   for(const s of [-1,1])block(x,x+.989,-.045,.156,.3*s-.073,.3*s+.073,i%4?0xbeb49f:0x9f967b)
   if(i===2||i===3||i===12){
     block(x,x+.989,.156,.212,-.45,.45,0x636562,'wall')
     for(let j=0;j<7;j++)block(x+.014+.14*j,x+.088+.14*j,.209,.219,-.27,.27,iron,'iron')
   }else for(let j=0;j<3;j++){
     const b=sin(9*x+4.4*j)*.175
     block(x+.25*j,x+.25*j+.082+.05*sin(x+j),.089,.095,b,b+.026,0x98d8c5,'lit')
   }
 }
 for(const x of [-426,-412]){
   block(x-.17,x+.17,-.03,.37,-.4,.4,0xc4b59e)
   block(x-.14,x+.14,.37,.413,-.36,.36,teal,'iron')
 }
}
function kitchenGarden(k){
 const rnd=random(913)
 const pipe=(a,b,r,c)=>k.beam(a,b,r,c,'iron',8,true)
 pipe([-412,7.85,15.9],[-412,8.06,15.9],.106,brass)
 pipe([-412,8,15.9],[-412,8,16.8],.089,teal)
 pipe([-412,8.07,16.8],[-412,7.55,16.8],.084,teal)
 pipe([-412,7.57,16.8],[-412,7.57,27.4],.077,iron)
 for(let row=0;row<7;row++){
   const z=18+row*1.5
   pipe([-412,7.58,z],[-425.8,7.49,z],.034,iron)
   pipe([-412.18,7.58,z],[-412.29,7.58,z],.082,row===3?teal:rust)
   for(let i=0;i<16;i++){
     if(rnd()<.09||row===3&&i<10)continue
     const x=-425.35+i*.816+rnd(-.095,.095),v=z+rnd(-.07,.07)
     const size=rnd(.72,1.28)*(row===5?.61:1)
     for(let j=0;j<8;j++){
       const a=i+j*2.4,w=size*(.39-.027*j),h=(.23+.04*j)*size
       const p=(u,y,t)=>[x+w*(cos(a)*u-sin(a)*t),floor+y*h,v+w*(sin(a)*u+cos(a)*t)]
       const c=j<3?0x5d8036:j<6?0x8eaa45:0xb1ba50
       for(const side of [-1,1]){
         const leaf=[p(0,.05,0),p(.52,.92,.46*side),p(1.1,1,0),p(.58,.67,0)]
         k.face(leaf,c,'iron')
         k.face(leaf.reverse(),k.mul(c,.77),'iron')
       }
     }
     if(row===1||row===4){
       // Small gourds nestle into the centre of the leaf crown.
       const y=floor+.375*size,c=i%3?0xe38324:0xb54125
       const point=(j,h,width)=>[x+cos(j*PI/4)*width*size,y+h*size,v+sin(j*PI/4)*width*size]
       for(let j=0;j<8;j++){
         const shade=k.mul(c,j%2?1:.86)
         for(const [a,w,b,W] of [[-.135,.046,-.04,.156],[-.04,.156,.077,.143],[.077,.143,.123,.038]]){
           k.face([point(j,a,w),point(j,b,W),point(j+1,b,W),point(j+1,a,w)],shade,'iron')
         }
       }
       pipe([x,y+.096*size,v],[x+.032,y+.18*size,v+.017],.04*size,0x647337)
     }
   }
 }
}

// The paths to the dew court and the market cross the tracks at grade.
// Leave 5 cm beside each inner rail face for the wheel flanges.
function crossing(solid,k,x){
 const l=x-1.56,r=x+1.56,top=7.605
 function boards(a,b,count){
   const n=railZ+a,s=railZ+b,pitch=(s-n)/count
   if(solid)return solid(l,r,floor,top,n,s,{step:true})
   for(let j=0;j<count;j++){
     const u=n+j*pitch,v=u+pitch-.009
     k.slab(l,r,floor-.014,top,u,v,k.mul(0x9f805e,.94+.1*cos(x+17*j)),'timber')
     for(const p of [l+.18,r-.18]){
       k.slab(p-.023,p+.023,top,top+.004,v-.13,v-.084,iron,'iron')
     }
   }
 }
 boards(-.604,.604,5)
 for(const side of [-1,1]){
   if(side<0)boards(-1.36,-.835,2)
   else boards(.835,1.36,2)
   const a=railZ+side*1.36,b=railZ+side*1.98
   const n=side<0?b:a,s=side<0?a:b
   if(solid){
     solid(l,r,floor-.05,top,n,s,incline('z',a,b,top,floor))
     continue
   }
   const h=side<0?floor:top,t=side<0?top:floor
   k.face([[l,h,n],[l,t,s],[r,t,s],[r,h,n]],0xbaa98d,'floor')
   for(const p of [l,r]){
     const q=[[p,floor-.05,n],[p,floor-.05,s],[p,t,s],[p,h,n]]
     k.face(p===l?q:q.reverse(),0x95856f,'wall')
   }
 }
}

// Broken bits of the old hardstanding survive at the road edges.
function fragments(k){
 const r=random(1776)
 for(const [x,z] of [[-451,14],[-427,14.3],[-445,7.6],[-465,7.9],[-444,9.5],[-435,15],[-472,6],[-480,13.4],[-417,7.5],[-465,18.6],[-457,34]]){
   for(let j=0;j<20;j++){
     const a=x+r(-2.1,2.1),b=z+r(-.96,.96),s=r(.04,.21)
     const corners=[]
     for(let i=0;i<5;i++){
       const t=i*1.2566+j
       corners.push([a+cos(t)*s,floor+.009,b-sin(t)*s*.71])
     }
     for(let i=0;i<5;i++)
       k.face([corners[i],corners[(i+1)%5],[a,floor+.01+s*.32,b]],i%3?0x9a896d:0x80735f,'iron')
   }
 }
}

export function longCommon(solid,k,ivy,scene){
 for(const house of homes)commonHome(solid,k,ivy,...house)
 commonMarket(solid,k,ivy)
 for(const x of [-411,-437.5])crossing(solid,k,x)
 const dew=commonDew(solid,k,ivy,scene)
 commonClinic(solid,k,ivy,scene)
 commonGarage(solid,k,ivy,scene)
 const pump=commonPump(solid,k,ivy,scene)
 if(solid){
   foreground(()=>{
     for(const [x,z] of lights)solid(x-.154,x+.154,floor,floor+5.14,z-.154,z+.154)
     solid(-440.76,-439.24,floor,floor+1.02,12.7,13.55)
   })
   solid(-412.12,-411.88,floor,floor+.59,15.8,16.9,{step:true})
   solid(-426,-412,floor,floor+.14,15.52,16.28,{step:true})
   for(const x of [-426,-412])solid(x-.17,x+.17,floor,floor+.41,15.5,16.3,{step:true})
   return
 }
 k.group('plainCommon')
 foreground(()=>{for(const site of lights)lamp(k,...site)})
 channel(k)
 kitchenGarden(k)
 fragments(k)
 foreground(()=>handcart(k,-440,13.12))
 // The feeds to the last occupied plots droop from ceramic terminals.
 for(const [i,j] of [[2,3],[3,5],[8,9]]){
   const [x,z]=lights[i],[X,Z]=lights[j]
   const point=t=>[x+(X-x)*t,floor+3.9-4*t*(1-t)*.88,z+(Z-z)*t]
   k.line(Array.from({length:17},(_,n)=>point(n/16)),.023,black)
 }
 const sprite=document.createElement('canvas')
 sprite.width=sprite.height=128
 const ctx=sprite.getContext('2d'),falloff=ctx.createRadialGradient(64,64,0,64,64,64)
 falloff.addColorStop(0,'#ffbf66a6');falloff.addColorStop(.31,'#ffae5345');falloff.addColorStop(1,'#ff993300')
 ctx.fillStyle=falloff;ctx.fillRect(0,0,128,128)
 const halo=new T.SpriteMaterial({map:new T.CanvasTexture(sprite),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 k.lampHalo(halo)
 const lamps=lights.filter(p=>p[2]).map(([x,z])=>{
   const glow=new T.Sprite(halo)
   glow.position.set(x,floor+4.6,z);glow.scale.setScalar(3.35)
   scene.add(glow)
   return glow
 })
 return (t,cam)=>{
   for(const m of lamps)m.visible=cam.position.distanceToSquared(m.position)<180**2
   pump(t,cam)
   dew(t,cam)
 }
}
