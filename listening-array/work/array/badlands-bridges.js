import * as T from 'three'
import {offsetX,offsetZ} from './plains-bend.js'
import {crossings,plainY,cableLane} from './wastes-land.js'
import {fabric} from './fabric.js'
import {weathered} from './surfaces.js'
import {freightDeck} from './freight-deck.js'

const {PI,sin,cos,min,max}=Math
const iron=0x31383b,ink=0x272726,teal=0x436664,verdigris=0x6f9390,steel=0x837c70
const rust=0x90442a,signal=0xcf4931,brass=0xe7a843,cream=0xe5d5b8,stain=0xa7947c
const sides=[-1,1], step={step:true}, guard={cameraPass:'open'}
const foot={x:offsetX-64,y:22,z:offsetZ+crossings[0]}
const lift={x:offsetX+24,y:plainY,z:offsetZ+crossings[1]}
const span=28,width=11,open=PI*.468
export const bridgeSites=[foot,lift]
export const roadBike={x:lift.x,z:lift.z-span-28,y:lift.y,yaw:0}

// The service walk hangs in a shallow catenary between two shelves.
// Contacts use the same piecewise linear chord as the metal treads.
function serviceWalk(solid,k){
 const {x,y,z}=foot
 // The tower footing projects .265 m inboard of its post. Line up
 // this inner face with the clear opening at the cable house.
 const post=cableLane/2+.265,edge=post+.01
 const point=(u,h,v)=>[x+u,y+h,z+v]
 const rod=(a,b,r,c,n=5)=>k.beam(point(...a),point(...b),r,c,'iron',n,true)
 const box=(u,w,h,H,a,b,c,m='iron',flags)=>{
   const bounds=[x+u-w/2,x+u+w/2,y+h,y+H,z+min(a,b),z+max(a,b)]
   k?.slab(...bounds,c,m)
   if(flags)solid?.(...bounds,flags)
 }
 const sag=v=>1.22*((v/18)**2-1)
 const rope=v=>.37+4.18*(v/18)**2
 function plank(u,w,a,b,lo,hi,c,m='iron'){
   const ring=h=>[[u-w/2,a],[u-w/2,b],[u+w/2,b],[u+w/2,a]].map(([t,v])=>point(t,h+sag(v),v))
   const top=ring(hi),low=ring(lo)
   k.face(top,c,m);k.face([...low].reverse(),k.mul(c,.6),m)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     k.face([top[j],top[i],low[i],low[j]],k.mul(c,.85),m)
   }
 }
 for(let i=0;i<24;i++){
   const a=-18+i*1.5,b=a+1.5,h=sag(a),H=sag(b)
   solid?.(x-edge,x+edge,y+min(h,H)-.28,y+max(h,H),z+a,z+b,{
     step:true,incline:(_,Z)=>y+h+(H-h)*max(0,min(1,(Z-z-a)/1.5))
   })
   if(!k)continue
   plank(0,2*edge,a,b,-.26,-.054,iron)
   for(let j=0;j<2;j++){
     const g=a+.75*j,p=(i*2+j)%11
     // Paired runs of the original tread panels share a centre bearer.
     const w=edge-.07
     for(const d of sides){
       const patched=p===3&&d<0||p===6&&d>0
       plank(d*w/2,w-.02,g+.016,g+.736,-.079,0,
         patched?0x946450:p===10?0xb79777:k.mul(0xc9b89e,.8+.16*sin(i*37+j+d*.45)),'floor')
       if(patched){
         plank(d*w/2,2.24,g+.08,g+.64,0,.027,steel)
         for(const v of [g+.18,g+.32,g+.46])plank(d*w/2,2.03,v,v+.036,.027,.047,iron)
       }
       if(p!==1&&p!==6)plank(d*(edge-.55),.095,g+.04,g+.68,0,.009,p===2?signal:cream)
     }
   }
   for(const d of sides){
     plank(d*(edge-.07),.19,a,b,-.36,.078,i%5===3?rust:0xb35031)
     rod([d*(post+.06),sag(a)-.13,a],[d*(post+.06),sag(b)-.13,b],.055,ink)
     rod([d*(post+.02),rope(a),a],[d*(post+.02),rope(b),b],.093,rust,7)
   }
   plank(0,2*edge+.16,a,a+.15,-.44,-.26,steel)
   plank(0,.31,a,b,-.51,-.26,iron)
 }
 for(const d of sides){
   const u=d*post
   for(let i=0;i<=12;i++){
     const a=-18+3*i,b=a+3,h=sag(a),H=sag(b)
     box(u,.17,h-.42,h+1.16,a-.085,a+.085,rust,'iron',guard)
     box(u,.27,h-.39,h+.19,a-.17,a+.17,iron)
     if(k){
       rod([u,h+.08,a],[u,rope(a),a],.041,steel)
       rod([u-.14,rope(a),a],[u+.14,rope(a),a],.136,ink,7)
       rod([u-.18,rope(a),a],[u+.18,rope(a),a],.062,brass,6)
       for(const e of [-.21,0])rod([u-.16,h+e,a],[u+.16,h+e,a],.061,brass,6)
     }
     if(i===12)continue
     const broken=i===(d>0?7:3)
     if(!broken)solid?.(x+u-.064,x+u+.064,y+min(h,H)+.12,y+max(h,H)+1.13,z+a,z+b,guard)
     if(!k)continue
     if(broken){
       rod([u,h+1.07,a],[u+d*.32,h+.76,a+.92],.054,rust)
       rod([u,H+1.06,b],[u+d*.2,H+.31,b-.43],.054,rust)
       continue
     }
     rod([u,h+1.08,a],[u,H+1.08,b],.071,i%3?rust:brass)
     rod([u,h+.16,a],[u,H+.16,b],.036,iron)
     // Loose pieces of teal safety net stretch between the surviving posts.
     if((i+(d>0?1:0))%4<2){
       const tie=(f,t)=>[u+d*.105*sin(f*PI)*sin(t*PI),h+(H-h)*f+.16+.88*t-.095*sin(f*PI),a+3*f]
       for(let j=0;j<12;j++){
         const f=j/12,F=(j+1)/12
         if((i+j)%11)rod(tie(f,0),tie(F,1),.019,teal,3)
         rod(tie(f,1),tie(F,0),.018,verdigris,3)
       }
       for(const t of [.48,.96])for(let j=0;j<3;j++)rod(tie(j/3,t),tie((j+1)/3,t),.028,teal,4)
     }else rod([u,h+.58,a],[u,H+.58,b],.034,iron)
   }
   for(const end of sides){
     const v=18*end
     box(u+d*.13,.79,-4,.39,v-.71,v+.71,stain,'wall',{})
     box(u,.49,.38,4.61,v-.23,v+.23,teal,'shell',{})
     box(u,.53,2.96,3.46,v-.25,v+.25,cream)
     box(u,.68,4.42,4.71,v-.36,v+.36,iron)
     box(u,.39,4.71,4.95,v-.18,v+.18,0xffcc73,'lamp')
     box(u,.6,4.95,5.05,v-.3,v+.3,rust)
     const ax=d*(post+.42),av=v+end*3
     box(ax,.75,-2,.84,av-.47,av+.47,cream,'wall',{})
     if(k){
       rod([u,4.56,v],[ax,.61,av],.09,rust,6)
       rod([ax-.46,.58,av],[ax+.46,.58,av],.17,iron,7)
       rod([u,3.1,v],[u,.13,v+end*.74],.11,rust)
       rod([u,-2.1,v],[u,-.37,v-end*1.94],.158,teal)
     }
   }
   if(k){
     const hanging=Array.from({length:13},(_,i)=>{
       const q=i/12,v=d*(4.5+6*q)
       return point(u+d*.079,sag(v)-.26-(d>0?2.72:1.46)*4*q*(1-q),v)
     })
     k.line(hanging,.041,ink,'iron',5)
   }
 }
}

// Local +Z points out over the gap at each bank. The pivot housing
// stays fixed while its two inner drums and the roadway turn together.
function abutment(solid,k,dir){
 const {x,y,z}=lift
 const point=(u,h,v)=>[x+dir*u,y+h,z+dir*(v-span)]
 const box=(u,w,h,H,a,b,c,m='iron',flags)=>{
   const bounds=[x+dir*u-w/2,x+dir*u+w/2,y+h,y+H,z+dir*((dir>0?a:b)-span),z+dir*((dir>0?b:a)-span)]
   k?.slab(...bounds,c,m)
   if(flags)solid?.(...bounds,flags)
 }
 const rod=(a,b,r,c,n=6,m='iron')=>k.beam(point(...a),point(...b),r,c,m,n,true)
 box(0,11,-.76,.047,-10.05,.012,0x9f9282,'floor',step)
 // Comb joint at the pivot, with mismatched access covers over the
 // drive lines. The deck rotates clear of the teeth at both ends.
 box(0,11,-.71,.061,-.93,0,ink)
 for(let i=0;i<22;i++){
   const u=(i-10.5)*.48
   box(u,.4,.058,.079,-.97,-.21,i%7===3?0x965737:steel)
   box(u,.18,.076,.088,-.87,-.75,iron)
 }
 for(const side of sides){
   const hatch=side*3.97
   box(hatch,1.87,.04,.067,-7.62,-2.84,ink)
   for(let i=0;i<3;i++){
     const v=-7.55+1.56*i
     box(hatch,1.74,.062,.081,v,v+1.51,(side*dir+i===1)?rust:steel)
     box(hatch,1.48,.079,.093,v+.13,v+1.38,iron)
     if(side===dir&&i===1)box(hatch,1.52,.092,.113,v+.07,v+1.43,0x915336)
     else for(let j=0;j<6;j++){
       if(j===2&&side!==dir&&i===0)continue
       box(hatch,1.4,.091,.115,v+.21+.18*j,v+.3+.18*j,0x706153)
     }
   }
   // Cast barriers protect the old sodium lamps.
   const edge=side*5.38
   box(edge,.57,-1,.16,-10.26,-3.11,cream,'wall',step)
   for(const a of [-9.67,-5.27]){
     box(edge,.7,.16,1.01,a-.54,a+.54,cream,'wall',{})
     box(edge,.73,.58,.73,a-.55,a+.55,signal)
     if(!k)continue
     const dead=side===dir&&a<-8
     for(const [h,H,r,c,m] of [[1,1.1,.234,iron,'iron'],[1.08,1.46,.151,dead?0x544a3f:0xffd272,dead?'iron':'lamp'],[1.44,1.51,.188,brass,'iron']]){
       rod([edge,h,a],[edge,H,a],r,c,8,m)
     }
     for(const t of [-.16,.16])rod([edge+t,1.06,a],[edge+t,1.49,a],.021,iron,4)
   }
   for(const h of [.48,.84]){
     if(side===dir&&h===.48){
       if(k){
         rod([edge,h,-9.16],[edge+.21*side,.33,-7.76],.07,rust,4)
         rod([edge,h,-5.74],[edge-.08*side,.42,-7.54],.07,steel,4)
       }
     }else box(edge,.096,h,h+.112,-9.16,-5.74,brass,'iron',guard)
   }
   box(edge,.119,.16,.98,-7.53,-7.39,rust)
   const axis=side*8
   box(axis,4.98,-12,-1.44,-4.64,3.35,stain,'wall',{})
   box(axis,4.89,-1.44,-.29,-4.47,3.29,cream,'wall',{})
   box(axis,4.91,-1.09,-.73,-4.49,3.31,signal,'shell')
   box(axis,3.87,-11.98,-1.45,3.28,3.71,teal,'shell',{})
   // Recess the cooler on the outer shoulder so that the drum and
   // the curved housing remain visible on the way into the gorge.
   const cabinet=side*9.03
   box(cabinet,2.16,-.88,1.48,-5.7,-2.66,teal,'shell',{})
   box(cabinet,2.21,1.48,1.6,-5.77,-2.54,iron,'iron',{})
   box(cabinet,2.22,1.6,1.68,-5.83,-2.56,verdigris)
   box(cabinet,1.68,.19,1.02,-5.74,-5.65,ink)
   for(let j=0;j<7;j++){
     if(side===dir&&(j===1||j===2))continue
     box(cabinet,1.64,.24+.109*j,.292+.109*j,-5.79,-5.72,j===4?steel:teal)
   }
   box(cabinet,1.68,1.19,1.31,-5.74,-5.69,cream)
   box(cabinet+side*.6,.42,1.18,1.32,-5.752,-5.696,signal)
   for(const e of sides)box(cabinet+.98*e,.09,-.2,1.51,-5.79,-5.59,iron)
   box(side*6.41,1.3,-.88,.84,-4.74,-2.58,cream,'wall',{})
   box(side*6.41,1.32,.46,.65,-4.75,-2.56,signal)
   // Approximate the round surfaces with a few horizontal chords.
   for(const [u,w,r] of [[6.52,1.94,2.1],[8.51,2.12,3.58],[9.93,.72,2.35]]){
     for(let i=0;i<5;i++){
       const a=i*r/5,b=(i+1)*r/5,q=Math.sqrt(r*r-((a+b)*.5)**2)
       solid?.(x+dir*side*u-w/2,x+dir*side*u+w/2,y+a-.31,y+b-.31,
         z-dir*span-q,z-dir*span+q)
     }
   }
   for(const a of [-1,1])box(side*8.36,2.14,-1.53,-.31,3.02*a-.55,3.02*a+.55,cream,'wall',{})
   if(!k)continue
   for(const u of [6.19,6.56]){
     const v=u-10.43
     rod([side*u,.74,v],[side*u,1.02,v],.087,iron)
     rod([side*u,1,v],[side*(u+.22),1.23,v],.07,rust)
     rod([side*(u+.19),1.21,v],[side*8.09,1.21,v],.074,rust)
   }
   for(const [a,b,r,c] of [[5.52,10.28,1.88,steel],[5.95,9.96,2.12,teal],
        [6.45,9.66,2.58,stain],[6.83,9.05,2.8,ink],[5.62,5.77,1.73,iron],
        [5.93,6.11,2.17,rust],[9.96,10.16,1.84,iron],[10.13,10.32,1.52,verdigris],
        [10.3,10.43,.84,stain]]){
     rod([a*side,-.31,0],[b*side,-.31,0],r,c,24)
   }
   for(let i=0;i<12;i++){
     const h=1.36*sin(i*PI/6)-.31,v=1.36*cos(i*PI/6)
     rod([10.31*side,h,v],[10.42*side,h,v],.11,iron,6)
   }
   // Annular shell. Red identification bands follow the curve of
   // the original pour. Each section shares an edge with the next.
   const arch=(u,r,a)=>point(u,r*sin(a)-.31,r*cos(a))
   const l=side*8.36-1.07,r=l+2.14
   for(let i=0;i<16;i++){
     const a=i*PI/16,b=(i+1)*PI/16
     const c=i===2||i===13?0xb84831:i===6||i===11?stain:cream
     if(i===(side===dir?10:5)){
       for(const p of [a,b]){
         const gap=[arch(l,2.47,p),arch(l,3.57,p),arch(r,3.57,p),arch(r,2.47,p)]
         k.face(p===a?gap:gap.reverse(),stain,'wall')
       }
       for(const u of [l+.31,l+.67,r-.35]){
         k.beam(arch(u,3.19,a-.03),arch(u,3.21,b+.03),.041,rust,'iron',5)
       }
       continue
     }
     const out=[arch(l,3.57,a),arch(r,3.57,a),arch(r,3.57,b),arch(l,3.57,b)]
     const rim=[arch(l,2.47,a),arch(r,2.47,a),arch(r,2.47,b),arch(l,2.47,b)]
     k.face(out,c,'wall')
     k.face(rim.slice().reverse(),stain,'wall')
     for(const j of [1,3]){
       const m=(j+1)%4
       k.face([out[m],out[j],rim[j],rim[m]],c,'wall')
     }
   }
   // Recessed cooling fins and paired coolant pipes down the cliff.
   for(let j=0;j<14;j++)box(axis+side*(j*.22-1.42),.082,-11.88,-1.51,3.69,3.87,iron)
   for(const d of [-.68,.68]){
     const u=axis+d
     rod([u,-2.2,3.71],[u,-2.2,4.03],.231,steel,9)
     rod([u,-2.2,4],[u,-2.64,4.52],.196,rust,9)
     rod([u,-2.61,4.48],[u,-11.69,4.48],.196,rust,9)
     rod([u,-11.69,4.48],[u,-11.69,2.35],.209,rust,9)
     for(let i=0;i<4;i++)rod([u,-3.11-i*2.57,4.48],[u,-3.29-i*2.57,4.48],.246,iron,9)
   }
   for(let i=0;i<4;i++)box(axis,2.1,-3.3-i*2.57,-3.14-i*2.57,3.65,4.45,steel)
   for(const e of sides)rod([axis+e*1.56,-11.83,3.07],[axis+e*1.56,-16,-.15],.57,stain,4,'wall')
 }
}

export function freightBridges(solid,k){
 k?.group('plainBridges')
 serviceWalk(solid,k)
 for(const dir of sides)abutment(solid,k,dir)
}

// Four lenses share one additive pass per leaf. Bias the glint
// toward the road surface so the lens cover does not occlude it.
function beacons(points){
 const data=new Uint8Array(32*32*4)
 for(let i=0;i<32*32;i++){
   const r=Math.hypot(i%32-15.5,(i>>5)-15.5)/16
   data.set([255,255,255,Math.round(255*max(0,1-r)**2.8)],4*i)
 }
 const glow=new T.DataTexture(data,32,32)
 glow.magFilter=T.LinearFilter
 glow.needsUpdate=true
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 return new T.Points(geometry,new T.PointsMaterial({map:glow,size:1.97,transparent:true,
   blending:T.AdditiveBlending,depthWrite:false,fog:false}))
}

function leaf(){
 const group=new T.Group(),k=fabric(group,{})
 const lenses=[]
 k.group('drawbridge')
 const box=(u,w,h,H,a,b,c,m='iron')=>k.slab(u-w/2,u+w/2,h,H,a,b,c,m)
 const rod=(a,b,r,c,n=5)=>k.beam(a,b,r,c,'iron',n,true)
 const last=span-.006
 // The textured plate closes the top of this tray. A second metal
 // face even a few centimetres below it fights for depth at the fort.
 const bottom=[[-width/2,-.55,0],[width/2,-.55,0],[width/2,-.55,last],[-width/2,-.55,last]]
 const rim=bottom.map(([x,,z])=>[x,0,z])
 k.face(bottom,iron,'iron')
 for(let i=0;i<4;i++){
   const j=(i+1)%4
   k.face([bottom[j],bottom[i],rim[i],rim[j]],iron,'iron')
 }
 // Both sides are visible when the drawbridge is raised. Two missing
 // inspection covers expose the cable tray on the underside.
 for(let i=0;i<8;i++){
   const v=i*3.5
   box(0,10.47,-.97,-.52,v+.06,v+.26,teal)
   box(0,10.59,-1.04,-.96,v+.01,v+.31,steel)
   if(i===2||i===5){
     box(0,2.84,-.63,-.54,v+.31,v+3.49,ink)
     for(let j=-2;j<=2;j++){
       const u=.43*j
       const flex=j===1&&i===5
       k.line([[u,-.7,v+.14],[u+(flex?.34:0),flex?-1.51:-.71,v+1.31],
         [u,flex?-1.34:-.71,v+2.53],[u,-.7,v+3.63]],.082,j>0?rust:steel,'iron',6)
     }
   }else box(0,2.86,-.67,-.53,v+.36,v+3.39,i%3?0x69605b:0x847163)
   for(const d of sides){
     const u=d*5.41
     const end=i===7?last-.43:v+3.61
     rod([d*1.49,-.77,v+.2],[d*4.86,-.77,end],.151,i===4?rust:steel)
     if(i===(d>0?3:6)){
       rod([d*4.86,-.77,v+.2],[d*3.66,-1.13,v+.88],.151,rust)
       rod([d*1.49,-.77,end],[d*1.95,-.82,end-.41],.151,steel)
     }else rod([d*4.86,-.77,v+.2],[d*1.49,-.77,end],.151,steel)
     if(i===(d>0?5:2)){
       box(u,.14,-.36,.11,v+.024,v+1.1,rust)
       rod([u,.06,v+1.09],[u+.32*d,-.12,v+2.11],.075,rust,4)
       box(u,.14,-.36,.059,v+2.76,v+3.476,steel)
     }else box(u,.14,-.36,.11,v+.024,v+3.476,i%3===2?steel:0xa7452f)
     box(u,.16,-.69,.14,v+.11,v+.31,ink)
     box(u,.196,-.19,.15,v+.16,v+.26,steel)
     rod([d*5.46,-.43,v+.21],[d*5.53,-.43,v+.21],.071,brass,6)
     box(d*3.24,.62,-.87,-.73,v+1.58,v+2.08,teal)
     for(const x of [1.81,2.31]){
       box(d*x,.194,-1.07,-.61,v+.1,v+.27,stain)
     }
   }
 }
 for(const d of sides){
   for(const x of [1.51,4.98]){
     box(d*x,.24,-1.08,-.47,.27,last-.69,teal)
     box(d*x,.48,-1.19,-1.06,.19,last-.76,rust)
   }
   for(const x of [1.81,2.31]){
     rod([d*x,-.94,.74],[d*x,-.94,26.98],.084,x<2?brass:rust,6)
   }
   // Recessed jack points. A pair of marker lights sits just outside
   // the usable width so that the deck is clear when the leaves meet.
   for(const v of [12.19,27.66]){
     const u=d*5.275
     box(u,.42,-.37,.19,v-.246,v+.246,ink)
     rod([u,.18,v],[u,.264,v],.221,steel,8)
     k.beam([u,.26,v],[u,.546,v],.19,0xffffff,'lit',8,true)
     rod([u,.54,v],[u,.594,v],.192,iron,8)
     lenses.push(u,.615,v)
   }
   // Twin pivot rings are bolted to the rotating assembly.
   rod([d*5.48,0,0],[d*5.91,0,0],1.54,teal,24)
   rod([d*5.59,0,0],[d*5.67,0,0],1.58,rust,24)
   rod([d*5.39,0,0],[d*5.52,0,0],1.31,steel,24)
   rod([d*5.345,0,0],[d*5.43,0,0],1.14,iron,24)
   rod([d*5.31,0,0],[d*5.39,0,0],.89,teal,16)
   rod([d*5.26,0,0],[d*5.33,0,0],.49,stain,16)
   for(let j=0;j<10;j++){
     const h=.73*sin(j*PI/5),v=.73*cos(j*PI/5)
     rod([d*5.24,h,v],[d*5.32,h,v],.056,brass,6)
   }
 }
 box(0,10.81,-.81,-.42,last-.71,last-.009,teal)
 for(let i=0;i<18;i++)box(-5.1+.6*i,.23,-.6,-.25,last-.06,last+.002,brass)
 const parts=k.finish()
 for(const [m] of parts){
   m.castShadow=false
   if(m.name==='drawbridge-iron')weathered(m.material)
 }
 const signalMaterial=parts.find(([m])=>m.name==='drawbridge-lit')[0].material
 const glow=beacons(lenses)
 group.add(glow)
 return {group,signalMaterial,glow:glow.material}
}

function angle(progress){return open*(1-T.MathUtils.clamp(progress,0,1))}

export function liftBridge(scene){
 const {group,signalMaterial,glow}=leaf()
 const leaves=[group,group.clone()]
 const skin=new T.PlaneGeometry(width,span-.006)
 for(let i=0;i<2;i++){
   const m=leaves[i]
   const surface=new T.Mesh(skin,weathered(new T.MeshLambertMaterial({map:freightDeck(58523+i)})))
   surface.rotation.set(-PI/2,PI,0,'YXZ')
   surface.position.z=(span-.006)/2
   surface.receiveShadow=true
   m.add(surface)
   m.name=i?'Freight bridge - plain':'Freight bridge - gorge'
   m.position.set(lift.x,lift.y,lift.z+(i?span:-span))
   m.rotation.order='YXZ'
   m.rotation.y=i?PI:0
   scene.add(m)
 }
 function update(progress,t=performance.now()*.001){
   const a=angle(progress)
   for(const m of leaves)m.rotation.x=-a
   const strobe=sin(t*(progress>0?14:5.1))>-.31
   signalMaterial.color.setHex(a===0?0x7affc1:strobe?0xff3425:0xa42017)
   glow.color.copy(signalMaterial.color)
   glow.opacity=a===0?.36:strobe?.93:.03
 }
 update(0)
 return update
}

// Fixed-size set of moving proxy boxes for the spatial index. At high
// angles the leaves act as walls. Near the horizontal the same strips
// use the plane of the wearing surface for smooth ride and foot contact.
export function bridgeDecks(solid,progress){
 const {x,y,z}=lift
 const a=angle(progress),c=cos(a),s=sin(a),walkable=a<.55
 for(const dir of sides){
   const pivot=z-dir*span
   for(let i=0;i<16;i++){
     const l=i*span/16,r=(i+1)*span/16
     const u=pivot+dir*l*c,v=pivot+dir*(r*c+s*.9)
     solid(x-width/2,x+width/2,y+l*s-1.08*c,y+r*s,min(u,v),max(u,v),{
       step:walkable,
       incline:walkable?(_,Z)=>y+s*max(l,min(r,dir*(Z-pivot)/c)):null
     })
   }
 }
}
