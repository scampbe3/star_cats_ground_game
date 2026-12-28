// Long Common's battery exchange and three-wheel tractor repair.
// In the local shop frame, +v points out of the open bay onto the lane.
import {foreground} from './foreground.js'
import {CanvasTexture,RepeatWrapping,SRGBColorSpace} from 'three'
import {fabric} from './fabric.js'
import {workStand} from './hover-service.js'
import {random} from './highland-stone.js'
const {sin,cos,PI}=Math
const ivory=0xeee4cc,chalk=0xd2c6aa,rust=0xb34d31,teal=0x326865,green=0x529291,
  ochre=0xe8a035,brass=0xc78b46,iron=0x424648,black=0x25272a,ink=0x182125,glow=0xffcf73
function point([u,y,v]){return [-510-u,7.45+y,42-v]}
const box=(l,r,a,b,n,s)=>[-510-r,-510-l,7.45+a,7.45+b,42-s,42-n]
export function commonGarage(solid,k,ivy,scene){
 k?.group('plainCommon')
 const B=(l,r,a,b,n,s,c,m='iron')=>k.slab(...box(l,r,a,b,n,s),c,m)
 const F=(q,c,m='iron')=>k.face(q.map(point),c,m)
 const L=(p,q,r,c,d=6,m='iron')=>k.beam(point(p),point(q),r,c,m,d,true)
 const P=(q,n,s,c,m='wall')=>k.profile(q.map(([u,y])=>[-510-u,7.45+y]),42-s,42-n,c,m)
 const vine=(u,y,v,w,h,dx=0,dz=1)=>ivy.push([...point([u,y,v]),w,h,dx?'z':'x',0,-(dx||dz),{seed:66942+ivy.length}])
 function chunk(l,r,a,b,n,s,c,m='wall',flags){
   if(solid)solid(...box(l,r,a,b,n,s),flags)
   else B(l,r,a,b,n,s,c,m)
 }
 const floor={step:true}
 chunk(-12.54,10.95,-.55,.16,-6.56,5.32,chalk,'floor',floor)
 chunk(-9.47,10.95,-.4,.136,5.32,8.44,chalk,'floor',floor)
 chunk(-8.5,-2.25,.16,7.18,-6.28,2.75,teal)
 chunk(-2.25,10.61,.16,5.82,-6.28,-5.9,teal)
 chunk(10.06,10.61,.16,5.82,-5.9,2.75,ivory)
 chunk(-2.35,-1.86,.16,5.82,-5.9,2.75,ivory)
 chunk(-8.04,-3.02,.16,2.32,2.75,4.04,iron)
 chunk(-.82,9.75,.16,1.13,-5.9,-5.04,teal)
 chunk(-12.29,-11.88,.16,1.13,-6.03,1.49,chalk)
 chunk(-11.88,-8.5,.16,2.05,-6.03,-5.67,chalk)
 workStand(solid,k)
 if(solid){
   const stop=(...q)=>solid(...box(...q))
   stop(-2.65,11,5.66,6.44,-6.54,6.78)
   stop(-8.85,-2.15,7.15,7.71,-6.54,3.74)
   stop(-7.89,-3.34,4.43,7.24,2.76,3.84)
   stop(-7.97,-3.14,2.8,3.54,2.77,5.57)
   stop(-7.73,-2.12,7.77,9.59,.62,3.11)
   stop(-4.27,-2.37,.16,1.04,4.33,5.15)
   for(const v of [-5.98,-3.15,1.29])stop(-12.32,-11.88,1.13,3.38,v,v+.23)
   stop(-12.34,-11.88,1.13,3.38,-5.95,-3.05)
   stop(-12.27,-8.49,3.38,4.61,-6.11,-2.06)
   stop(-12.27,-8.49,3.38,4.61,1.21,1.49)
   stop(-9.01,-8.49,2.2,4.05,-.78,1.48)
   foreground(()=>stop(-1.86,-1.15,.16,1.49,-3.31,-.17))
   stop(-1.2,9.88,1.13,3.79,-5.91,-5.29)
   foreground(()=>{
     // The suspended tread surrounds a through-bore. Short strips follow
     // the tilt, leaving room for a shot between the two sidewalls.
     for(let i=-5;i<5;i++){
       const u=(i+.5)*.2,v=2.78-.224*u
       const h=Math.sqrt(1-u*u),gap=Math.sqrt(Math.max(0,.48**2-u*u))
       const rubber=(a,b)=>stop(6.63+u,6.83+u,2.11+a,2.11+b,v-.394,v+.394)
       if(gap){rubber(-h,-gap);rubber(gap,h)}
       else rubber(-h,h)
     }
     stop(6.58,6.88,3.55,4.88,2.58,2.98)
     for(const d of [-1,1])for(let i=0;i<4;i++){
       const u=6.73+d*(i+.5)*.18,v=2.78-d*(i+.5)*.045
       stop(u-.116,u+.116,3.39-i*.22,3.68-i*.22,v-.07,v+.07)
     }
   })
   stop(-1.85,10.08,4.77,5.71,2.38,3.08)
   stop(-1.83,10.07,5.12,5.66,1.94,2.29)
   stop(9.45,10.06,.16,1.22,-4.29,.28)
   foreground(()=>tractorHull(solid))
   return
 }
 const kit={B,L,F,P,vine,mul:k.mul}
 canopy(kit)
 exchange(kit)
 workshop(kit)
 foreground(()=>tractor(kit,scene))
 wreck(kit)
 service(kit)
}

const frame=(x,y,z,t)=>(u,h,v)=>[x+u*cos(t)+v*sin(t),y+h,z+v*cos(t)-u*sin(t)]
const chassis=frame(1.97,.16,-.52,-.37)

// Slice the angled body in the shop frame. A single roof elevation
// keeps the beacons and grab rails from becoming steps under Rose.
function tractorHull(solid){
 function layer(w,n,s,y,steps){
   const v=chassis(w,0,s)[2],a=chassis(-w,0,n)[2]
   const pitch=(v-a)/steps
   for(let i=0;i<steps;i++){
     const m=a+pitch*(i+.5),t=m+.52
     const l=1.97+Math.max((-w-t*sin(.37))/cos(.37),(t*cos(.37)-s)/sin(.37))
     const r=1.97+Math.min((w-t*sin(.37))/cos(.37),(t*cos(.37)-n)/sin(.37))
     solid(...box(l,r,.16,y,m-pitch*.5,m+pitch*.5),{step:true})
   }
 }
 layer(1.95,-2.27,2.42,2.1,14)
 layer(1.72,-2.18,2.06,2.64,16)
 layer(1.42,-1.96,1.88,2.87,16)
 layer(1.84,2.62,3.47,.87,7)
}

function canopy({B,L,P,F,vine}){
 // Cast ribs roll down on both jambs. A deep cantilever shelters
 // the lift even with the roll-up door closed behind the crane.
 function band(l,r,y,n,s){
   const cap=(h,d)=>[[l+d,y],[l+d,y+h-.34],[l+d+.09,y+h-.16],[l+d+.42,y+h],
     [r-d-.42,y+h],[r-d-.09,y+h-.16],[r-d,y+h-.34],[r-d,y]]
   P(cap(.73,0),n,s,ivory)
   B(l+.02,r-.02,y+.137,y+.334,s,s+.018,rust,'wall')
   B(l+.02,r-.02,y+.137,y+.334,n-.018,n,rust,'wall')
   for(const u of [l-.018,r-.012])B(u,u+.03,y+.137,y+.334,n,s,rust,'wall')
 }
 band(-2.67,11,5.69,-6.55,6.79)
 band(-8.86,-2.17,7.13,-6.56,3.79)
 for(const s of [-1,1]){
   const u=s<0?-1.86:10.06
   const profile=[[0,3.95],[-.14,4.53],[-.47,5.08],[-1.01,5.46],[-1.78,5.71],[0,5.71]]
   P(profile.map(([x,y])=>[u+s*x,y]),-5.9,2.86,ivory)
   B(s<0?u-.81:u,s<0?u:u+.81,.16,5.71,2.75,2.87,ivory,'wall')
   B(u-.06,u+.06,.16,5.1,2.09,2.28,iron)
   B(u-.11,u+.11,.24,1.13,2.06,2.34,ochre)
   for(const y of [.38,.72])B(u-.12,u+.12,y,y+.112,2.05,2.35,ink)
   L([u+.28*s,2.85,2.88],[u+.28*s,2.85,3.12],.35,iron,12)
   L([u+.28*s,2.85,3.12],[u+.28*s,2.85,3.24],.285,glow,12,'lamp')
   for(const d of [-1,1])L([u+.28*s+d*.1,2.56,3.25],[u+.28*s+d*.1,3.14,3.25],.018,brass)
   L([u+.28*s-.29,2.85,3.25],[u+.28*s+.29,2.85,3.25],.018,brass)
 }
 for(const u of [-.89,2.4,5.69,8.98]){
   const disc=(a,b,r,c,m)=>L([u,a,5.42],[u,b,5.42],r,c,16,m)
   disc(5.55,5.69,.55,iron);disc(5.47,5.56,.48,brass)
   disc(5.33,5.48,.41,glow,'lamp');disc(5.29,5.34,.22,0xffedb1,'lamp')
 }
 for(let j=0;j<4;j++)B(-1.86,10.06,5.12+j*.14,5.246+j*.14,2.05,2.19,j?0x627976:iron)
 for(let j=0;j<20;j++){
   const u=-1.6+j*.61
   const chip=.04+.13*sin(5.8*j)**2
   if(j%3)F([[u,5.818,6.82],[u+chip,5.821,6.82],[u+.036,5.94,6.82]],chalk,'wall')
 }
 // Crane girders ride on two tracks. Hoist ropes split into slings
 // at the hook, leaving the hollow centre of the spare tire visible.
 for(const u of [-1.1,9.32]){
   B(u-.13,u+.13,5.26,5.7,-5.9,4.82,iron)
   B(u-.22,u+.22,5.19,5.27,-5.9,4.86,black)
 }
 B(-1.42,9.64,4.87,5.25,2.65,2.92,ochre,'wall')
 for(let i=0;i<4;i++){
   const a=-.57+i*.34
   F([[a,4.891,2.933],[a+.152,4.891,2.933],[a+.32,5.18,2.933],[a+.17,5.18,2.933]],black)
 }
 for(const y of [4.78,5.19])B(-1.42,9.64,y,y+.108,2.5,3,ochre)
 for(const u of [-1.34,-.99,9.16,9.53,6.48,6.98]){
   B(u-.06,u+.06,4.76,5.35,2.47,3.036,u>6&&u<7?iron:brass)
   for(const y of [4.89,5.18])L([u,y,3.01],[u,y,3.078],.04,black)
 }
 foreground(()=>{
   L([6.73,4.58,2.43],[6.73,4.58,3.13],.326,ochre,12)
   L([6.73,4.58,3.14],[6.73,4.58,3.19],.183,black,10)
   for(const d of [-1,1]){
     L([6.73+d*.118,4.46,2.78],[6.73+d*.095,3.8,2.78],.031,iron)
     L([6.73,3.63,2.78],[6.73+d*.83,2.6,2.78-d*.21],.055,brass)
   }
   L([6.73,3.82,2.78],[6.73,3.55,2.78],.143,ochre)
 })
}

function exchange({B,L,F,vine}){
 // Splayed observation window over the battery lockers.
 const rim=[[-7.82,2.75],[-7.23,3.78],[-3.99,3.78],[-3.38,2.75]]
 const edge=(i,y,t=0)=>[rim[i][0],y,rim[i][1]+t+(y-5.2)*.105]
 for(let i=0;i<3;i++){
   for(const [a,b,c] of [[4.44,4.65,iron],[4.65,5.16,teal],[5.16,5.27,brass],[5.27,6.95,0x385158],[6.95,7.17,iron]])
     F([edge(i,a),edge(i+1,a),edge(i+1,b),edge(i,b)],c,'wall')
   const p=(f,y,t=.018)=>edge(i,y,t).map((x,j)=>x+(edge(i+1,y,t)[j]-x)*f)
   for(let j=0;j<(i===1?4:1);j++){
     const a=j/(i===1?4:1),b=(j+1)/(i===1?4:1)
     F([p(a,5.31),p(b,5.31),p(b,6.76),p(a,6.76)],j===2?0xe69f52:0xffce7e,'window')
     F([p(a,5.96,.029),p(b,5.8,.029),p(b,6.38,.029),p(a,6.64,.029)],0xffe6a7,'window')
     L(p(a,5.27,.059),p(a,6.98,.059),.06,iron)
   }
   L(edge(i,6.32,.072),edge(i+1,6.32,.072),.039,iron)
 }
 F([0,1,2,3].map(i=>edge(i,4.44)).reverse(),iron)
 B(-8.39,-2.41,7.05,7.19,2.73,4.02,chalk,'wall')
 for(let u=-8.37;u< -2.3;u+=.225)B(u,u+.041,.25,7.13,2.75,2.789,0x224248)
 for(const u of [-8.32,-2.83]){
   L([u,.18,2.99],[u,7.15,2.99],.082,brass)
   for(const y of [.46,3.28,5.54])B(u-.11,u+.11,y,y+.14,2.74,3.12,iron)
 }
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){
   const u=-7.99+i*.988,y=.21+1.052*j
   B(u,u+.933,y,y+1,4.04,4.104,j?chalk:green,'wall')
   B(u+.706,u+.829,y+.31,y+.56,4.104,4.159,iron)
   B(u+.102,u+.181,y+.59,y+.846,4.104,4.142,i===1||j&&i===3?glow:iron,'lit')
   for(let n=0;n<3;n++)B(u+.246,u+.576,y+.133+n*.072,y+.164+n*.072,4.104,4.119,black)
 }
 // Sun-faded retractable fabric on brass stays.
 const fabric=(u,t)=>[u,3.5-.62*t-.52*t*(1-t),2.87+t*2.68]
 for(let j=0;j<6;j++){
   const t=j/6,q=[fabric(-8,t),fabric(-8,t+1/6),fabric(-3,t+1/6),fabric(-3,t)]
   F(q,0xf5b643,'wall');F(q.reverse(),0xc1802d,'wall')
 }
 for(const u of [-8,-3])L([u,2.39,2.75],fabric(u,1),.046,brass)
 L(fabric(-8,1),fabric(-3,1),.041,iron)
 for(const u of [-7.73,-5.85,-3.97]){
   const p=(a,b,y=0)=>[u+a,9.58-b*.58+y,.65+b]
   const panel=[p(0,2.39),p(1.8,2.39),p(1.8,0),p(0,0)]
   F(panel,0xb3bdb8);F(panel.reverse(),iron)
   for(let a=0;a<4;a++)for(let b=0;b<5;b++){
     const x=.045+.435*a,z=.044+.461*b
     F([p(x,z+.438,.022),p(x+.412,z+.438,.022),p(x+.412,z,.022),p(x,z,.022)],(a+b)%4?0x223951:0x355375)
   }
   for(const a of [0,1.79]){
     L(p(a,0),p(a,2.39),.048,brass)
     for(const b of [.11,2.29])L([u+a,7.76,.65+b],p(a,b),.058,iron)
   }
 }
 // Battery trolley plugged into the yard supply.
 B(-4.21,-2.45,.48,1.04,4.44,5.07,green,'wall')
 B(-4.26,-2.41,.95,1.11,4.43,5.08,ivory,'wall')
 B(-4.16,-2.56,.59,.74,5.07,5.1,rust)
 for(const u of [-3.93,-2.7]){
   L([u,.39,4.29],[u,.39,5.19],.231,black,12)
   L([u,.39,5.18],[u,.39,5.21],.109,brass,8)
 }
 const cable=[[-5.58,.6,4.12],[-5.53,.52,4.51],[-5.19,.22,4.88],[-4.78,.2,4.96],[-4.48,.37,4.95],[-4.21,.68,4.84]]
 for(let i=1;i<cable.length;i++)L(cable[i-1],cable[i],.043,black)
 vine(-8.44,7.5,3.75,.84,3.39)
 vine(-2.71,7.56,3.72,1.06,1.66)
 vine(-8.51,7.4,-4,2,3.6,-1,0)
}

function workshop({B,L,F,vine}){
 // Ribbed rear glazing, storage racks and two surviving work lights.
 for(const v of [-5.89,-6.37]){
   B(-2.25,10.14,3.42,5.41,v,v+.083,iron)
   for(let j=0;j<14;j++){
     const u=-2.19+.875*j
     for(const y of [3.51,4.44])B(u,u+.79,y,y+.86,v-.018,v+.103,(j%5)?0x78847f:0x456166)
   }
 }
 for(const u of [-7.73,-4.5,-1.49,2.06,5.61,9.16]){
   B(u-.13,u+.13,.15,5.66,-6.47,-6.26,chalk,'wall')
   B(u-.13,u+.13,3.71,3.97,-6.48,-6.46,rust)
 }
 for(const y of [1.13,2.06,2.98,3.46])B(-.92,9.85,y,y+.074,-5.91,-4.98,brass)
 for(let i=0;i<5;i++){
   const u=-.89+i*2.64
   B(u,u+.081,1.12,3.51,-5.19,-5.06,iron)
   if(i===4)break
   for(const y of [1.21,2.14])for(let n=0;n<3;n++){
     if(i===1&&y<2)continue
     const a=u+.14+.82*n,h=y+.46+.19*cos(i+n)
     B(a,a+.76,y,h,-5.81,-5.16,[rust,teal,chalk][(i+n)%3],'wall')
     B(a+.24,a+.53,h-.17,h-.09,-5.16,-5.13,black)
   }
 }
 for(const u of [.55,6.28])for(const v of [-3.66,.21]){
   B(u-1.33,u+1.33,5.36,5.7,v-.18,v+.18,iron)
   B(u-1.26,u+1.26,5.31,5.36,v-.129,v+.129,glow,'lamp')
 }
 for(let i=0;i<4;i++){
   const v=.89-i*1.79
   B(10.61,10.67,.34,4.67,v-1.44,v+.03,teal,'wall')
   B(10.67,10.76,2.17,4.12,v-1.35,v-.06,ink)
   for(let j=0;j<8;j++)B(10.76,10.86,2.23+j*.23,2.34+j*.23,v-1.31,v-.1,0x536664)
 }
 // Spare hydraulic oil, scuffed parking marks and grated drains.
 foreground(()=>{
   for(let i=0;i<3;i++){
     const v=-2.92+i*1.11
     L([-1.53,.16,v],[-1.53,1.42,v],.414,i?rust:teal,12,'wall')
     for(const y of [.24,1.34,.61])L([-1.53,y,v],[-1.53,y+.088,v],.431,y>.3&&y<1?ivory:iron,12)
   }
 })
 for(const u of [-.18,4.9]){
   for(let i=0;i<12;i++){
     const v=-3.76+i*.737
     B(u,u+.091,.162,.17,v,v+.44+(i%3)*.1,ochre)
   }
   B(u-.22,u+.22,.14,.151,5.91,7.55,ink)
   for(let j=0;j<14;j++)B(u-.22,u+.22,.151,.159,5.93+j*.117,5.984+j*.117,iron)
 }
 for(let j=0;j<9;j++){
   const x=-8.6+j*.94
   F([[x,.145,8.46],[x+.51,.145,8.46],[x+.92,.146,7.91],[x+.41,.146,7.91]],j%2?ivory:rust,'wall')
 }
 vine(10.7,6.3,.12,1.8,3.24,1,0)
 vine(9.66,6.26,6.71,1.09,1.34)
 vine(-2.71,6.19,-6.49,1.78,3.1,0,-1)
}

// The radial profile runs round the tyre and back through the bore.
// The loose wheel hangs at an angle below the slings on the gantry.
export function tire({F,L},at,r,hubs=true){
 const Q=(u,h,v)=>at(u*r,h*r,v*r)
 const circle=(u,w,t)=>Q(u,w*sin(t*PI/8),w*cos(t*PI/8))
 const ring=[[-.39,.48],[-.39,.82],[-.31,.94],[.31,.94],[.39,.82],[.39,.48],[-.39,.48]]
 for(let j=0;j<16;j++){
   for(let n=1;n<ring.length;n++){
     const [a,b]=ring[n-1],[c,d]=ring[n]
     F([circle(a,b,j),circle(c,d,j),circle(c,d,j+1),circle(a,b,j+1)],n===3||n===6?ink:0x2e3134)
   }
   // Staggered lugs project above the sidewalls.
   const tooth=(i,w)=>[circle(-.325,w,i),circle(.325,w,i+.29)]
   const [a,b]=tooth(j,.916),[c,d]=tooth(j,1.022),[e,f]=tooth(j+.57,1.022),[g,h]=tooth(j+.57,.916)
   F([a,b,d,c],iron);F([c,d,f,e],0x43464a);F([e,f,h,g],ink)
   F([a,c,e,g],black);F([b,h,f,d],black)
 }
 if(!hubs)return
 for(const [w,c,d] of [[.33,brass,.563],[.38,iron,.423],[.43,rust,.188],[.46,black,.086]]){
   L(Q(-w,0,0),Q(w,0,0),r*d,c,12)
 }
 for(let i=0;i<6;i++){
   const y=sin(i*PI/3)*.28,v=cos(i*PI/3)*.28
   L(Q(-.409,y,v),Q(.409,y,v),r*.047,ivory)
 }
}

// A six metre sheet of abraded enamel. Long scuffs and small clusters
// of chips break up the pressed panels without masonry seams or cracks.
function enamel(){
 const rand=random(18774),sheet=document.createElement('canvas')
 const n=sheet.width=sheet.height=512
 const c=sheet.getContext('2d'),pixels=c.createImageData(n,n)
 for(let i=0;i<n;i++){
   const buff=rand(-3,3)+5*sin(i*.031)
   for(let j=0;j<n;j++){
     const k=(i*n+j)*4
     pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=241+buff+rand(-7,8)
     pixels.data[k+3]=255
   }
 }
 c.putImageData(pixels,0,0)
 for(let j=0;j<174;j++){
   const x=rand(18,n-18),y=rand(16,n-16)
   c.save()
   c.translate(x,y);c.rotate(rand(-.4,.4))
   for(let i=0;i<8;i++){
     const a=rand(-8,8),b=rand(-3,3),w=i?rand(.3,2):rand(2,10)
     c.fillStyle='#ffffff';c.fillRect(a,b+.94,w,1)
     c.fillStyle=i?'#936c5466':'#61463888';c.fillRect(a,b,w,rand(.6,1.7))
   }
   c.restore()
 }
 const map=new CanvasTexture(sheet)
 map.wrapS=map.wrapT=RepeatWrapping;map.colorSpace=SRGBColorSpace
 return map
}

function tractor(kit,scene){
 const {F,L}=kit
 tire(kit,frame(6.73,2.11,2.78,-1.35),1,false)
 const p=chassis
 const line=(a,b,r,c,n=4,m='iron')=>L(p(...a),p(...b),r,c,n,m)
 const panel=(q,c,m='iron')=>F(q.map(a=>p(...a)),c,m)
 const paint=fabric(scene,{shell:enamel()})
 paint.group('Tractor • Enamel')
 const body=(w,y,z,l,c)=>{
   const a=p(-w,y,z),b=p(w,y,z),d=p(w,y,-l),e=p(-w,y,-l)
   return {q:[a,b,d,e],c}
 }
 for(const z of [-1.31,1.32]){
   line([-1.78,.89,z],[1.78,.89,z],.212,iron,10)
   for(const s of [-1,1]){
     if(z>0&&s===1){
       // The wheel on the crane came off this axle. Keep the exposed
       // studs beyond the shaft and pick out the brass retaining nut.
       line([1.23,.89,z],[1.65,.89,z],.37,iron,12)
       line([1.65,.89,z],[1.81,.89,z],.29,0x817467,12)
       line([1.81,.89,z],[1.86,.89,z],.118,brass,6)
       for(let i=0;i<6;i++){
         const y=.89+.216*cos(i*PI/3),v=z+.216*sin(i*PI/3)
         line([1.8,y,v],[1.924,y,v],.037,0xb7b09d,6)
       }
       line([1.51,0,z],[1.51,.69,z],.12,ochre)
       line([1.51,0,z],[1.51,.17,z],.33,brass)
       continue
     }
     tire(kit,(u,y,v)=>p(1.61*s+u,.92+y,z+v),.91)
   }
 }
 const shell=[body(1.24,.6,2.26,2.04,iron),body(1.32,1.5,2.33,2.06,0x343336),
    body(1.95,1.94,2.42,2.27,0xc34426),body(1.72,2.48,2.06,2.18,0xe3532b),
    body(1.57,2.54,2,2.1,ivory),body(1.42,2.71,1.88,1.96,ivory)]
 for(let i=1;i<shell.length;i++){
   const {q:low}=shell[i-1],{q,c}=shell[i]
   for(let j=0;j<4;j++){
     const n=(j+1)%4
     paint.face([low[j],low[n],q[n],q[j]].map(point),c)
   }
 }
 F(shell[0].q.slice().reverse(),ink)
 paint.face(shell[shell.length-1].q.map(point),ivory)
 paint.finish()
 // Pressed access lid between the rails, with a recessed louvre bank
 // and fasteners. A thin rub strip protects each painted shoulder.
 const lid=(w,n,s,h,c)=>panel([[-w,h,s],[w,h,s],[w,h,n],[-w,h,n]],c)
 lid(.388,-1.63,.77,2.717,iron)
 lid(.359,-1.6,.74,2.727,0xadb9ae)
 lid(.29,-1.42,-.17,2.735,ink)
 for(let i=0;i<9;i++){
   const z=-1.33+.13*i
   line([-.28,2.74,z],[.28,2.74,z],.053,0x728585)
 }
 for(const d of [-1,1]){
   for(const z of [-1.52,.16,.664])line([d*.286,2.72,z],[d*.286,2.75,z],.035,iron,6)
   line([d*1.724,2.477,2.068],[d*1.724,2.477,-2.18],.027,0x862e1c)
   for(const z of [-1.45,-.33,1.27])line([d*.42,2.716,z],[d*1.411,2.716,z],.012,0x93745d)
 }
 // The tractor is parked for repairs. Its lenses and beacons are unpowered.
 const front=(a,y)=>[a,y,2.44-.674*(y-1.94)]
 panel([front(-.93,1.96),front(.93,1.96),front(.93,2.43),front(-.93,2.43)],black)
 for(let i=0;i<5;i++){
   const h=1.995+i*.09
   line(front(-.88,h),front(.88,h),.029,iron)
 }
 for(const s of [-1,1]){
   line([s*1.32,1.46,2.33],[s*.73,1.46,2.33],.141,ink)
   line([s*1.27,1.46,2.43],[s*.78,1.46,2.43],.064,0x627476,6)
   line([s*1.1,2.66,.92],[s*1.1,2.87,.92],.17,iron,8)
   line([s*1.1,2.87,.92],[s*1.1,3.01,.92],.142,0x824324,8)
   line([s*.43,2.728,1.62],[s*.43,2.728,-1.77],.058,rust)
   // Side louvers and worn white fleet stripe.
   const side=(h,z)=>[s*(1.98-(h-1.94)*.43),h,z]
   const q=[side(1.97,-1.9),side(1.97,-.11),side(2.44,-.11),side(2.44,-1.9)]
   panel(s>0?q.reverse():q,black)
   for(let j=0;j<8;j++){
     const z=-1.8+.21*j
     line(side(1.98,z),side(2.41,z+.09),.042,iron)
   }
   line(side(1.97,1.57),side(2.43,1.38),.096,ivory)
   line(side(1.97,1.39),side(2.43,1.2),.041,ivory)
   for(const z of [.05,.86]){
     line(side(1.96,z),side(2.445,z),.014,0x762617)
     for(const y of [2.03,2.36]){
       const q=side(y,z+.098)
       line(q,[q[0]+s*.026,y,q[2]],.035,0xd2bda2,6)
     }
   }
   line(side(2.32,.31),side(2.32,.62),.037,iron)
   for(let i=0;i<3;i++){
     const z=.21+i*.139
     line(side(2.03,z),side(2.14,z+.053),.037,ochre)
   }
 }
 for(const u of [-.59,.59]){
   line([u*.68,1.38,2.39],[u,.74,2.58],.067,brass,8)
   line([u,.74,2.58],[u,.48,2.99],.105,iron,8)
 }
 for(let i=0;i<7;i++)line([-.59,1.09+i*.046,2.352],[.59,1.09+i*.046,2.352],.024,iron)
 // The cutting drum sits clear of the ground on its service forks.
 line([-1.84,.39,2.96],[1.84,.39,2.96],.29,iron,10)
 for(const u of [-1.68,-.96,.96,1.68]){
   line([u,.38,2.96],[u*.53,.95,2.02],.133,rust)
   line([u,.36,2.96],[u,.36,3.37],.124,0xd3491d)
 }
 for(let j=0;j<12;j++){
   const x=-1.65+j*.297
   line([x,.51,3.16],[x,.07,3.53],.065,brass)
 }
}

function wreck({L,B,P,F,vine}){
 // The rear two ribs survived. Torn corrugated sheets hang from the
 // short front span and the west side of the annex is open to the wind.
 for(const v of [-5.98,-3.15,1.29]){
   P([[-12.32,.16],[-12.32,3.23],[-12.04,4.05],[-11.31,4.6],[-8.5,4.6],
      [-8.5,4.22],[-11.18,4.22],[-11.76,3.78],[-11.92,3.13],[-11.92,.16]],v,v+.23,chalk)
   L([-12.09,2.34,v+.13],[-10.47,4.35,v+.13],.061,iron)
 }
 B(-11.42,-8.52,4.34,4.57,-6.03,-2.12,rust,'wall')
 B(-12.31,-12.18,1.13,3.53,-5.96,-3.08,teal,'wall')
 for(let i=0;i<9;i++){
   const v=-5.89+i*.339
   B(-12.375,-12.31,1.13,3.46+.04*cos(i*6),v,v+.086,i%3?iron:rust)
 }
 for(let j=0;j<9;j++){
   const u=-11.29+j*.3
   const y=3.89+.26*sin(j*3),v=-2+.52*cos(j*2)
   const q=[[u,y,v],[u+.3,y,v],[u+.3,4.46,-2.26],[u,4.46,-2.26]]
   F(q,j%3?teal:iron,'wall');F(q.reverse(),iron)
 }
 // Leave the chase camera a clear opening above the moving saddle.
 for(let i=0;i<5;i++){
   const u=-8.67-.27*i
   L([u,4.41,1.29],[u-.06,3.66+.36*sin(2.68*i),.84],.155,i%2?rust:iron,4,'wall')
 }
 vine(-11.48,4.51,1.49,1.14,2.02)
 vine(-12.24,3.45,-3.92,2.07,2.1,-1,0)
}

function service({L,F,B,vine}){
 // Shallow mechanics' bench with lathe drawers and a rack of spanners.
 B(9.47,10.06,.16,1.15,-4.29,.28,iron,'wall')
 B(9.45,10.06,1.15,1.22,-4.29,.28,brass)
 B(9.96,10.06,1.29,2.93,-4.29,.28,0x795641,'wall')
 for(let j=0;j<5;j++){
   const v=-4.2+j*.891
   for(let i=0;i<3;i++){
     const y=.25+i*.288
     B(9.42,9.47,y,y+.242,v,v+.81,j===1?rust:teal)
     B(9.372,9.42,y+.13,y+.187,v+.22,v+.59,black)
   }
   for(let i=0;i<2;i++){
     const z=v+.18+i*.375,h=2.03+.22*sin(i+j*3)
     L([9.882,2.61,z],[9.882,h,z],.044,chalk)
     L([9.98,2.55,z],[9.84,2.55,z],.079,iron)
     for(const d of [-1,1])L([9.882,h,z],[9.882,h-.134,z+.084*d],.049,chalk)
   }
 }
 B(9.66,10.06,2.92,3.04,-4.39,.38,black)
 B(9.7,9.78,2.869,2.92,-4.29,.26,glow,'lamp')
 // Air hose coiled on the post, the compressor line feeding it from behind.
 for(const x of [-1.98,-1.97])for(let i=0;i<18;i++){
   const p=t=>[x+.216*cos(t*.349),1.45+.42*sin(t*.349),3.03+(x+1.98)*6]
   L(p(i),p(i+1),.035,x===-1.98?black:rust,5)
 }
 B(-2.125,-1.83,1.75,1.83,2.84,3.17,iron)
 L([-1.99,1.05,3.06],[-2.01,.63,3.05],.034,rust)
 L([-2.01,.63,3.05],[-2.12,.56,3.08],.054,brass)
 for(const u of [-8.14,-3.8]){
   L([u,.14,-6.39],[u,6.82,-6.39],.121,brass,8)
   for(const y of [.44,2.84,5.16])L([u,y,-6.39],[u,y+.132,-6.39],.162,iron,8)
 }
 B(-8.39,-2.38,5.13,6.53,-6.31,-6.28,black)
 for(let j=0;j<7;j++)B(-8.18,-2.53,5.25+.18*j,5.33+.18*j,-6.43,-6.31,green)
 vine(-6.46,7.63,-6.52,1.74,3.26,0,-1)
 // Dust beneath the parked machines and a trail of dark drips.
 for(const [x,z,w,d,y] of [[1.79,-.26,2.08,2.2,.167],[-3.35,4.82,1.07,.505,.171],
   [-10.55,.38,.8,1.8,.165],[3.3,1.37,.84,.57,.17],[4.52,2.42,.19,.25,.17],
   [5.3,3.06,.097,.084,.17],[5.74,3.52,.23,.17,.17]]){
   const p=i=>[x+w*cos(i*PI/6)*(1+.13*sin(i*4.58)),y,z-d*sin(i*PI/6)]
   for(let i=0;i<12;i++)F([[x,y,z],p(i),p(i+1)],x>3?0x776954:0x857768,'floor')
 }
}

