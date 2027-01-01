import {Color} from 'three'
import {ground} from './heights.js'

// World X,Z, facing, scale. In trail order at survey stations 676,
// 862, 1358 and 2041.5. Keep the last stump clear of the trench ramp.
export const oldDials=[
 [76,506.68,-2.78,1.05],
 [274.57,558.4,-2.91,1.02],
 [339.82,1069,-1.26,1.04],
 [326.1,1752.5,-1.94,1.06]
]
const {sin,cos,PI,min}=Math
const rust=0xa34926,dark=0x392c23,brass=0xb67c40,metal=0x44423a,teal=0x286062,red=0xbf4726
const faded=[0,.10,.24,.39,.51]
export function agedPaint(age){
 if(!age)return c=>c
 const cache=new Map(),dust=new Color(0x97734d)
 return c=>{
   if(!cache.has(c)){
     const paint=new Color(c)
     paint.lerp(dust,faded[age]*(c===red||c===0xcd4f31?.58:.88))
     cache.set(c,paint)
   }
   return cache.get(c)
 }
}

// The fallen hoop leans against the side of the casting in the wash.
// A short section of the same rolled brass peeks over the final drift.
function fragment(age,i,r=1.057,d=0){
 const a=i*PI/18
 return age===3?[-1.1+r*cos(a),.63+.97*r*sin(a),.38-.14*r*sin(a)+d]:
   [1.01+r*cos(a),-.58+.88*r*sin(a),-.28+.48*r*sin(a)+d]
}
export function ruinCollision(solid,point,s,age){
 const box=(a,h,d,w,b,t)=>{
   const [x,y,z]=point(a,h,d)
   solid(x-s*w,x+s*w,y-s*b,y+s*t,z-s*w,z+s*w)
 }
 const top=[0,3.45,3.45,2.62,.85][age]
 for(let h=.22;h<top;h+=.48){
   const span=min(.48,top-h)
   box(0,h+span*.5,0,h<2.1?.44:.31,span*.5,span*.5)
 }
 if(age<3){
   for(let i=0;i<36;i+=2){
     if(age===2&&i>0&&i<8)continue
     const a=i*PI/18
     box(1.06*cos(a),4.45+1.06*sin(a),0,.19,.19,.19)
   }
   box(0,4,0,.17,.58,.57)
   box(0,5.75,0,.09,.24,.31)
 }else if(age===3){
   for(let i=2;i<=20;i+=2)box(...fragment(age,i),.176,.19,.19)
 }
}

export function damage(age,face,rod,plate,point,scale){
 function wire(path,r,color){
   for(let i=1;i<path.length;i++)rod(path[i-1],path[i],r,color)
 }
 // Spalled corners and ochre run-off on the original white casting.
 for(const sign of [-1,1]){
   const z=.307*sign
   for(let j=0;j<age+2&&age<4;j++){
     const a=-.32+.62*((j*.617+age*.37)%1)
     const h=1.54+.48*sin(j*2.8+age)
     const l=.06+.05*age+.113*cos(j*1.6)
     const p=[[a,h,z],[a+.012,h-l,z],[a+.045,h-.084,z],[a+.032,h+.03,z]]
     face(sign>0?p:p.reverse(),j%2?rust:dark,'wall')
   }
   if(age<4){
     // Angular hairline fractures cross the painted collar.
     wire([[sign*.25,2.08,z],[sign*.23,2.13,z],[sign*.29,2.19,.295*sign],
       [sign*.22,2.33,.268*sign],[sign*.24,2.4,.262*sign]],.006+.002*age,dark)
   }
 }
 if(age===1){
   // A last working light and a field repair across the brass splice.
   for(let i=0;i<3;i++){
     const a=3.38+i*.058
     rod([.977*cos(a),4.45+.977*sin(a),.016],[1.14*cos(a),4.45+1.14*sin(a),.016],.026,teal)
   }
   return
 }
 if(age===2){
   // The torn rim still supports the mast on its long side. A loose
   // return conductor curls off the split, with its copper core exposed.
   wire([[.18,5.49,0],[.39,5.46,.05],[.54,5.31,.14]],.038,rust)
   wire([[.53,5.32,.14],[.6,5.12,.16],[.63,4.94,.14],[.57,4.81,.11]],.015,dark)
   rod([.57,4.81,.11],[.58,4.73,.07],.01,brass)
   wire([[1.04,4.62,0],[1.09,4.74,-.032],[1.19,4.8,-.12]],.036,metal)
   wire([[.18,1.705,.467],[.07,1.685,.467],[.015,1.74,.467],[-.07,1.84,.467]],.009,dark)
   plate(-.24,-.21,.83,1.22,.39,.43,rust)
   wire([[-.23,1.08,.41],[-.06,1.046,.49],[.091,.94,.46]],.021,teal)
   return
 }
 // Exposed tie bars, bent into different planes at the fracture.
 const broken=age===3?2.53:.78
 for(const sign of [-1,1]){
   const a=sign*.15,b=broken+(sign>0?.4:.24)
   wire([[a,broken-.32,.13],[a,b-.14,.13],[a+.077*sign,b,.15],
     [a+.21*sign,b+.03,.21]],.032,rust)
   for(let i=0;i<3;i++)rod([a,b-.18-i*.05,.13],[a,b-.16-i*.05,.13],.042,dark,7)
 }
 if(age===3){
   wire([[.085,1.76,.48],[.149,1.58,.57],[.16,1.39,.63],[.1,1.24,.64],[-.034,1.12,.59]],.018,rust)
   wire([[-.12,1.71,.48],[-.07,1.63,.66],[-.024,1.46,.64],[-.092,1.31,.58]],.015,dark)
   // The axle has sheared out of the upper ring and caught on the foot.
   rod([-.04,.29,.38],[-.41,.47,.37],.056,teal)
   rod([-.41,.47,.25],[-.41,.47,.54],.168,metal,12)
   rod([-.41,.47,.55],[-.41,.47,.61],.096,brass,10)
   rod([-.41,.47,.595],[-1.11,.81,.44],.043,red)
 }
 const edge=age===3?[1,23]:[4,15]
 const band=[[1,.048],[1,-.048],[1.094,-.048],[1.116,0],[1.094,.048]]
 for(let i=edge[0];i<edge[1];i++){
   if(age===4&&i>10&&i<13)continue
   for(let j=0;j<band.length;j++){
     const a=band[j],b=band[(j+1)%band.length]
     const at=(step,p)=>fragment(age,step,...p)
     face([at(i,a),at(i+1,a),at(i+1,b),at(i,b)],
       j===0?dark:i%9===0?teal:i%5===2?rust:j===3?brass:0x975729)
   }
 }
 // Broken masonry and a piece of the red stripe rest on the actual
 // terrain. Split the faces so the fragments catch the low light.
 const floor=(a,d)=>{
   const [x,y,z]=point(a,0,d)
   return (ground(x,z)-y)/scale
 }
 function shard(a,d,w,r,h,tint){
   const y=floor(a,d),lower=[],upper=[]
   for(let i=0;i<6;i++){
     const theta=i*PI/3+2.61*a
     const scale=1+.24*cos(i*4.13+2.16*d)
     const dx=w*cos(theta)*scale,dz=r*sin(theta)*scale
     lower.push([a+dx,y-.13,d+dz])
     upper.push([a+dx*.73+w*.19,y+h*(.73+.31*sin(i*2.7+a)),d+dz*.74-r*.17])
   }
   for(let i=0;i<6;i++){
     const n=(i+1)%6
     face([lower[i],upper[i],upper[n],lower[n]],tint,'wall')
   }
   face(upper.reverse(),tint,'wall')
 }
 for(let i=0;i<(age===4?17:9);i++){
   const a=2.41*i,t=1.13+.64*sin(i*4.1),w=.08+.113*(1+sin(i*5.6))
   shard(t*cos(a),t*sin(a),w,w*.74,w*.81,i%4?0x907960:0xafa28a)
 }
 if(age===4){
   shard(-1.1,.48,.43,.28,.26,0xbba583)
   const h=floor(-1.14,.51)
   rod([-.92,h+.24,.57],[-1.23,h+.17,.56],.12,red,6)
   wire([[-.19,.7,.32],[-.43,.61,.41],[-.63,.31,.52],[-.84,h+.13,.57]],.031,dark)
   plate(-.27,.13,.38,.64,.303,.335,teal)
   plate(-.26,.07,.42,.55,.333,.35,dark)
 }
}

// Sand has banked against the last casting and over part of the hoop.
// Keep the thin outer lip beneath the wash even on the sloping shoulder.
export function drift(k,point,scale){
 k.group('plainDialSand')
 const n=29
 let last
 for(const [r,h] of [[.05,.49],[.3,.43],[.61,.254],[.81,.138],[1.06,-.065]]){
   const bank=[]
   for(let i=0;i<n;i++){
     const t=i*2*PI/n,w=r*(1+.061*sin(t*4)+.08*cos(t*3.4))
     const [x,,z]=point(.31+.87*w+1.55*w*cos(t),0,-.15+1.22*w*sin(t))
     bank.push([x,ground(x,z)+scale*(h+.026*sin(3*t+r*2)+.013*cos(7*t)+.062*sin(t-.36)*(1-r)),z])
   }
   if(!last)k.face([...bank].reverse(),0xdcb57e,'wall')
   else for(let i=0;i<n;i++){
     const j=(i+1)%n
     k.face([last[i],last[j],bank[j],bank[i]],k.mul(0xdcb57e,.93+.06*cos(i*1.2)),'wall')
   }
   last=bank
 }
}
