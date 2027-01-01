import {spall} from './spall.js'

// The return wall faces -Z. Turn off the landing, then pass the door
// folded back inside the room. All moving space stays clear of the leaf.
const {sin,cos,PI}=Math
const deep=0x142125,edge=0x537c76,teal=0x2a575b,brass=0xcf9755,rust=0x824128,steel=0x756965
const left=-27.03,right=-24.61,mid=(left+right)/2
export function tapEntry(solid,k){
 solid?.(-24.59,-24.47,9,12.24,-206.55,-204.2,{noClimb:true})
 if(!k)return
 const before=k.group('tapEntry')
 const box=(...args)=>k.slab(...args,'prop')
 const rod=(a,b,r,c,s=6)=>k.beam(a,b,r,c,'prop',s,true)
 const face=(pts,c)=>k.face(pts,c,'prop')
 const bolt=(x,y,z,dir,r=.038)=>rod([x,y,z],[x,y,z+dir*.033],r,steel)
 // A folded sill, rubber seals and contrasting tread ribs. The inside
 // edge meets the grate at the same height as the concrete outside.
 box(left,right,8.99,9.022,-207.45,-206.44,deep)
 for(let i=0;i<7;i++){
   const z=-207.43+i*.145
   box(left+.03,right-.03,9.022,9.032,z,z+.105,i===0||i===6?brass:steel)
 }
 for(const s of [-1,1]){
   const x=s<0?left:right
   const post=(a,b,y,Y,z,Z,c)=>box(x+(s<0?-b:a),x+(s<0?-a:b),y,Y,z,Z,c)
   post(0,.28,9,12.68,-207.15,-206.41,deep)
   post(.042,.26,9.04,12.62,-207.212,-207.14,teal)
   post(.04,.21,9.04,12.39,-206.42,-206.36,teal)
   post(.015,.041,9.04,12.34,-207.219,-207.15,edge)
   post(.01,.055,9.04,12.26,-206.415,-206.35,steel)
   post(.036,.266,9.02,9.25,-207.234,-207.212,0x49362e)
   for(const h of [9.16,10.56,12.11]){
     bolt(x+s*.15,h,h<9.25?-207.234:-207.212,-1)
     bolt(x+s*.13,h,-206.36,1)
   }
 }
 box(left-.275,right+.275,12.28,12.76,-207.152,-206.42,deep)
 box(left-.256,right+.256,12.334,12.717,-207.217,-207.15,teal)
 box(left-.21,right+.21,12.303,12.474,-206.42,-206.362,teal)
 for(const s of [-1,1]){
   bolt(mid+1.35*s,12.53,-207.22,-1)
   bolt(mid+1.28*s,12.39,-206.36,1)
 }
 // Two fields of canted blades above the header.
 box(left-.25,right+.25,12.74,15.58,-207.047,-206.99,0x101922)
 for(const x of [left-.245,mid,right+.245])box(x-.048,x+.048,12.75,15.62,-207.24,-207.044,0x383b40)
 for(let i=0;i<8;i++){
   const y=12.85+.335*i,a=left-.22,b=right+.22
   face([[b,y,-207.23],[a,y,-207.23],[a,y+.18,-207.05],[b,y+.18,-207.05]],i===2?0x614638:0x394148)
   box(a,b,y-.043,y,-207.25,-207.21,0x514942)
 }
 box(left-.29,right+.29,15.52,15.64,-207.27,-207,deep)
 // The doorway circuit is dead. Both fixtures use reflected light only.
 box(mid-.76,mid+.76,12.298,12.73,-207.317,-207.211,0x3e3025)
 box(mid-.64,mid+.64,12.32,12.688,-207.389,-207.313,rust)
 box(mid-.586,mid+.586,12.373,12.63,-207.447,-207.38,0x382e27)
 box(mid-.55,mid+.55,12.393,12.6,-207.452,-207.446,0x89765a)
 for(const x of [-.59,-.19,.19,.59])box(mid+x-.017,mid+x+.017,12.334,12.668,-207.475,-207.384,0x975726)
 box(mid-.64,mid+.64,12.499,12.522,-207.48,-207.449,0x8c471b)
 for(const s of [-1,1])bolt(mid+s*.695,12.51,-207.317,-1,.045)

 // The other side carries a shaded gooseneck, visibly wired back to the wall.
 k.line([[mid,13.14,-206.56],[mid,13.14,-206.18],[mid,13.08,-206.07],[mid,13,-206.07]],.045,deep,'prop',7)
 rod([mid,13.14,-206.56],[mid,13.14,-206.46],.128,deep,10)
 for(let i=0;i<12;i++){
   const pt=(j,r,y)=>[mid+r*cos(j*PI/6),y,-206.07+r*sin(j*PI/6)]
   face([pt(i,.105,13.035),pt(i+1,.105,13.035),pt(i+1,.312,12.9),pt(i,.312,12.9)],0x795331)
 }
 rod([mid,12.87,-206.07],[mid,12.91,-206.07],.324,deep,12)
 rod([mid,12.858,-206.07],[mid,12.879,-206.07],.286,0x665f51,12)
 rod([mid,12.785,-206.07],[mid,12.864,-206.07],.114,0xb1ad9b,10)

 // An old vented door left open. The latch, slats and folded handle face
 // into the room, so they read clearly on the way back down the ladder.
 box(-24.59,-24.47,9.064,12.225,-206.55,-204.2,0x18353b)
 box(-24.609,-24.46,9.14,12.151,-206.475,-204.267,teal)
 for(const y of [9.425,11.82]){
   rod([-24.562,y-.138,-206.429],[-24.562,y+.138,-206.429],.09,brass)
   box(-24.64,-24.5,y-.108,y+.108,-206.531,-206.195,0xa46936)
 }
 box(-24.653,-24.425,9.245,9.831,-205.94,-204.786,deep)
 for(let i=0;i<5;i++){
   const y=9.315+i*.102
   box(-24.688,-24.39,y,y+.039,-205.881,-204.845,edge)
 }
 for(const s of [-1,1]){
   const x=-24.535+s*.106
   box(x-.018,x+.018,10.064,10.403,-204.588,-204.4,0x9e7344)
   rod([x,10.304,-204.49],[x+.11*s,10.304,-204.49],.051,steel)
   rod([x+.11*s,10.304,-204.49],[x+.11*s,10.304,-204.848],.045,brass)
 }
 exposure(k)
 k.group(before)
}

// Shallow chips with dark edges, faceted aggregate and spreading cracks.
// Surface coordinates follow the two faces around the landing corner.
function exposure(k){
 let seed=2273
 const pick=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const front=(x,y,d)=>[-x,y,-207-d],end=(z,y,d)=>[-29+d,y,-z]
 const skirt=(x,y,d)=>[-x,y,-211.74-d],paint=(x,y,d)=>[-x,y,-207.214-d]
 const leaf=(z,y,d)=>[-24.61-d,y,z]
 const tri=(p,c)=>k.face(p,c,'prop')
 function scar(p,x,y,w,h,d,stone=false){
   const n=stone?25:7
   const outer=[],inner=[]
   for(let i=0;i<n;i++){
     const a=i*2*PI/n,r=stone ? .82+.28*pick()+.115*sin(3*a+.6)+.086*cos(5*a) : .57+.59*pick()
     const point=(t,b)=>p(x+w*cos(a)*t,y+h*sin(a)*t,d+b)
     outer.push(point(r,0))
     inner.push(point(r*(.81+.17*pick()),.004))
   }
   const center=p(x,y,d+.003)
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     tri([center,inner[i],inner[j]],stone?k.mul(0x725849,.56+pick()*.48):0x8b5d39)
     tri([inner[i],outer[i],outer[j],inner[j]],stone?(i<n/2?0x433532:0xb2875d):0xcfa86e)
   }
   if(!stone)return
   for(let i=0;i<13;i++){
     const a=i*2.4,r=.685*Math.sqrt(i/13)
     const u=x+r*w*cos(a),v=y+r*h*sin(a)
     const tone=k.mul(0xbdab92,.53+.9*pick())
     const edge=[]
     for(let j=0;j<5;j++){
       const b=j*2*PI/5+a,t=.09+pick()*.134
       edge.push(p(u+t*w*cos(b),v+t*h*sin(b),d+.008))
     }
     for(let j=0;j<5;j++)tri([p(u,v,d+.023),edge[j],edge[(j+1)%5]],k.mul(tone,j<2?1:.58))
   }
 }
 function split(p,pts,width=.03){
   let last
   for(let i=1;i<pts.length;i++){
     const [x,y]=pts[i-1],[u,v]=pts[i],l=Math.hypot(u-x,v-y)
     const dx=(v-y)/l,dy=(x-u)/l,count=Math.ceil(l/.105)
     last??=[p(x+dx*width,y+dy*width,.011),p(x-dx*width,y-dy*width,.011)]
     for(let j=1;j<=count;j++){
       const t=j/count,h=j===count?0:(pick()-.5)*.055
       const w=width*(pts.length-i-t+.25)/pts.length*(.55+.45*pick())
       const q=d=>p(x+t*(u-x)+d*dx,y+t*(v-y)+d*dy,.011)
       const next=[q(h+w),q(h-w)]
       tri([last[0],next[0],next[1],last[1]],0x46352c)
       last=next
     }
   }
 }
 scar(front,22.95,10.94,.53,.71,.012,true)
 scar(front,23.06,13.52,.235,.26,.012,true)
 split(front,[[22.86,11.31],[22.6,11.61],[22.65,11.83],[22.58,11.97],[22.72,12.57],[22.93,12.95],[22.9,13.27],[23,13.53]])
 split(front,[[22.72,12.57],[22.52,12.63],[22.47,12.73],[22.31,12.78]],.017)
 split(front,[[22.84,10.87],[22.51,10.83],[22.29,10.61],[22.23,10.64],[21.9,10.44]])
 split(front,[[23.06,10.85],[23.09,10.37],[23.4,10.22],[23.51,9.79],[23.67,9.67],[23.67,9.43]],.027)
 split(front,[[23.08,13.56],[23.4,13.24],[23.69,13.2],[23.95,12.93]],.026)
 scar(end,208.37,9.32,.69,.38,.012,true)
 split(end,[[208.63,9.36],[209.05,9.63],[209.3,9.66],[209.9,10.2],[210.13,10.21],[210.54,10.69],[210.87,10.71],[211.16,10.98],[211.5,11.06]],.052)
 split(end,[[210.56,10.68],[210.8,10.4],[211.1,10.26],[211.11,10.03]],.022)
 scar(skirt,20.37,8.84,.32,.52,.014,true)
 split(skirt,[[20.46,8.76],[20.83,8.4],[20.76,8.17],[21.15,7.97],[21.23,7.64],[21.66,7.21]])
 scar(skirt,17.92,7.93,.18,.19,.019,true)
 split(skirt,[[17.92,7.99],[18.09,7.75],[18.3,7.59],[18.28,7.39],[18.51,7.25]],.024)
 // Rust runs originate under the brackets of the two booth outriggers.
 for(const z of [209,211.18]){
   k.slab(-29.01,-28.92,14.58,15.45,-z-.365,-z+.365,0x463529,'prop')
   for(const s of [-1,1])for(const t of [-1,1]){
     const h=15.01+s*.345,v=-z+t*.277
     k.beam([-28.92,h,v],[-28.85,h,v],.055,rust,'prop',6,true)
   }
   for(let j=0;j<7;j++){
     const u=z-.32+.098*j,w=.021+.034*pick(),h=14.65-1.25*pick()-(j===1?1.33:.2)
     tri([end(u-w,14.64,.013),end(u,h,.013),end(u+w,14.64,.013)],j%2?0x905537:0x723e2b)
   }
 }
 // Pitted door edges and primer showing through near the kick plate.
 for(let i=0;i<20;i++){
   const t=i%2,x=t?27.17:24.46,y=9.37+pick()*2.91
   scar(paint,x+(pick()-.5)*.094,y,.008+pick()*.042,.013+pick()*.084,.012)
   scar(leaf,-206.33+pick()*1.97,9.18+pick()**2*2.81,.006+pick()*.078,.008+pick()*.064,.008)
   if(i%3===0)scar(leaf,-204.306-pick()*.017,9.29+pick()*2.68,.029,.138,.018)
 }
 // Worn patches sit on the sloping handrail's upper face, rather than
 // replacing long sections of intact ochre paint.
 for(const z of [-211.62,-207.16]){
   const top=(x,side)=>[x,5.229+(-10.8-x)*5/9.2,z+side]
   for(let i=0;i<19;i++){
     const x=-11.12-i*.473+pick()*.291,w=.042+pick()*.136
     tri([top(x,-.04),top(x+.044,.018),top(x+w,.039),top(x+w*.92,-.021)],i%3?0x694630:0xbbafa0)
   }
 }
 for(const [x,y,z] of [[-22.82,9.42,-207.3],[-28.78,9,-208.16],[-18.91,8.5,-211.34],[-16.93,7.5,-207.42]]){
   for(let i=0;i<11;i++){
     const a=i*2.4,r=.046+pick()*.16,h=.1+pick()*.2
     const u=x+.11*sin(a),v=z+.08*cos(a),d=.018+pick()*.035
     const tip=[u+cos(a)*r,y+h,v+sin(a)*r],l=[u+d*sin(a),y,v-d*cos(a)],b=[u-d*sin(a),y,v+d*cos(a)]
     tri([l,tip,b],i%2?0x788636:0x4a632e)
     tri([b,tip,l],0x5d7230)
   }
 }
 spall(k,-22.82,9.426,-207.33,.51,.23,13,.123)
 spall(k,-28.64,9.008,-208.4,.28,.72,16,.146)
 spall(k,-18.87,8.51,-211.21,.19,.23,8,.087)
}
