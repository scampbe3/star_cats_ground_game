import {incline} from './incline.js'

// The two portals face opposite directions. Rise and change alignment
// inside the pier, leaving the old balcony and ladder deck at grade.
const west=-132.52,east=-100.48,low=9.2,high=11.8
const start=-126,end=-104.4,near=-271.9,far=-265.53,head=4.34
const {max,min,ceil}=Math
const ink=0x272837,steel=0x505363,ash=0x898894,ivory=0xd6c6a7
const rust=0xae4d2d,stripe=0xd09544,warm=0xffd78b,cool=0x94dae7
// Two straight service runs meet a flat transverse landing. Concrete
// thickness on the canal side fixes the width of the eastern run.
const left=-118.8,right=-113.2,landing=10.5
const A=near-2.01,B=near+2.01,C=far-1.38,D=far+1.38
const rise=incline('x',start,left,low,landing)
const exit=incline('x',right,end,landing,high)
const y=x=>x<=left?rise.incline(x):exit.incline(x)
const grade={step:true,incline:y}
const runs=[[west,start,A,B],[start,left,A,B],[left,right,A,D],
 [right,end,C,D],[end,east,C,D]]

// Rain Gate extrudes each layer of the far pier in local (z+274,y).
// Cut only the throat at each facade. The wider cavity in the core is
// lined below, including the infill beside the offset deck on the east.
const bores=[
 [-140,start,near-2.01,near+2.01,low,low+head],
 [start,end,-274.16,-263.88,low,16.4],
 [end,-96,far-1.38,far+1.38,high,high+head]
]
function half(q,d,b,sign){
 const r=[]
 for(let i=0;i<q.length;i++){
   const p=q[i],a=q[(i+1)%q.length],u=p[d]-b,v=a[d]-b
   if(sign*u>=0)r.push(p)
   if(u*v<0){
     const w=[b,b],j=1-d
     w[j]=p[j]+(a[j]-p[j])*u/(u-v)
     r.push(w)
   }
 }
 return r
}
export function cutGatePier(q,x,X,draw,...finish){
 if(q.every(([t,h])=>h<=low)||q.every(([t,h])=>h>=16.4)||
    q.every(([t])=>t<=-.16)||q.every(([t])=>t>=10.12))return draw(q,x,X,...finish)
 for(const [a,b,l,r,bottom,top] of bores){
   const L=max(x,a),R=min(X,b)
   if(R<=L)continue
   let core=q
   for(const [axis,k,s] of [[1,bottom,1],[1,top,-1],[0,274+l,1],[0,274+r,-1]]){
     if(core.length<3)break
     if(core.some(p=>s*(p[axis]-k)<-1e-6)){
       const outside=half(core,axis,k,-s)
       if(outside.length>=3)draw(outside,L,R,...finish)
       core=half(core,axis,k,s)
     }
   }
 }
}

export function gatePierBody(solid){
 // Preserve the stepped front of the original pier and its exterior
 // collision below the passage and all the way to the control room.
 for(const [x,X,z,h] of [[-127,-101,-287,44],[-101,-100.3,-276.87,45]]){
   solid(x,X,-15,low,z,-263)
   solid(x,X,16.4,h,z,-263)
 }
 solid(-127,start,low,16.4,-287,near-2.01)
 solid(-127,start,low,16.4,near+2.01,-263)
 solid(-127,start,low+head,16.4,near-2.01,near+2.01)
 solid(east,-100.3,low,16.4,-276.87,far-1.38)
 solid(east,-100.3,low,16.4,far+1.38,-263)
 solid(east,-100.3,low,high,far-1.38,far+1.38)
 solid(east,-100.3,high+head,16.4,far-1.38,far+1.38)
}

export function gatePassage(solid,k){
 const {slab,beam,face,line}=k||{}
 // Recess of the raised west shutter. The old upright pipes below the
 // balcony have been taken out, leaving the four actual support posts.
 const opening=(x,X,a,b,y,Y,z,Z,c)=>{
   slab?.(x,X,y,Y,z,a,c,'wall')
   slab?.(x,X,y,Y,b,Z,c,'wall')
   slab?.(x,X,Y,14.58,z,Z,c,'wall')
 }
 opening(west,-126.96,near-2.01,near+2.01,low,low+head,-279.7,-263,steel)
 slab?.(west,-126.96,8.55,low-.012,-279.7,-263,ink,'wall')
 slab?.(-132.65,-126.97,14.58,14.84,-279.83,-262.86,ash)
 for(const [l,r] of [[-279.7,near-2.01],[near+2.01,-263]]){
   solid?.(west,-127,low,14.58,l,r)
 }
 solid?.(west,-127,low+head,14.58,near-2.01,near+2.01)
 solid?.(west,-127,8.55,low,-279.7,-263)
 // The forward deck ends just inside the frame. Bridge the recessed
 // line of the old fins with a deep metal door surround.
 slab?.(-101.67,east,high-.52,high-.012,-267.12,-263.96,ash,'iron')
 for(const [a,b,z,Z] of runs){
   if(solid){
     const count=ceil((y(b)-y(a))/.19)||1
     for(let j=0;j<count;j++){
       const x=a+(b-a)*j/count,X=a+(b-a)*(j+1)/count
       solid(x,X,low-.43,y(X),z,Z,grade)
       solid(x,X,y(x)+head,16.5,z,Z)
     }
     if(a>=start){
       solid(a,b,low,16.4,-287,z+.075)
       solid(a,b,low,16.4,Z-.075,-263)
     }
   }
   if(!k)continue
   const floor=(x,v)=>[x,y(x)+.009,v]
   const lid=(x,v)=>[x,y(x)+head-.01,v]
   face([floor(a,z),floor(a,Z),floor(b,Z),floor(b,z)],a===left?0x847e78:0x948f8a,'floor')
   face([lid(a,z),lid(b,z),lid(b,Z),lid(a,Z)],0x595960,'wall')
 }
 if(!k)return
 dressPassage(k)
 // Original guides flank the lifted shutter. An ochre lip on each
 // overhead roll makes the passage readable from either approach.
 for(const z of [-279.24,-274.63,-268.92,-264.9]){
   slab(-132.81,-132.47,low,14.77,z,z+.37,ash)
   slab(-132.84,-132.48,10.31,11.14,z-.015,z+.391,rust,'iron')
 }
 for(const h of [8.56,8.89])slab(-139.84,-139.79,h,h+.17,-279.8,-263,h>8.7?rust:ink,'iron')
 for(const [x,h,z,w,sign] of [[west,low,near,2.01,-1],[east,high,far,1.38,1]]){
   const box=(l,r,a,b,d,D,c,m='iron')=>{
     const A=x+sign*d,B=x+sign*D
     slab(min(A,B),max(A,B),h+a,h+b,z+l,z+r,c,m)
   }
   for(const s of [-1,1]){
     const m=s*(w+.09)
     box(m-.155,m+.155,0,head+.33,-1.66,.23,ink)
     box(m-.11,m+.11,.06,head+.08,.2,.28,ash)
     box(m-.113,m+.113,.23,1.03,.28,.302,rust)
     for(const Y of [.32,1.87,3.78]){
       beam([x+sign*.28,h+Y,z+m],[x+sign*.322,h+Y,z+m],.052,steel,'iron',6,true)
     }
     for(let i=0;i<3;i++){
       const at=(d,H)=>[x+sign*d,h+H,z+s*(w-.056)]
       beam(at(-.08,2.28+.18*i),at(.2,2.28+.18*i),.044,i===1?ink:warm,i===1?'iron':'lit')
     }
   }
   box(-w-.25,w+.25,head-.06,head+.55,-1.69,.43,ink)
   for(let j=0;j<3;j++)box(-w,w,head-.33+.126*j,head-.227+.126*j,-.32,.08,j?steel:stripe)
   box(-1.02,1.02,head+.02,head+.31,.42,.46,steel)
   box(-.87,.87,head+.076,head+.25,.46,.48,warm,'lit')
   for(let i=-2;i<=2;i++)box(i*.51-.16,i*.51+.16,.006,.019,-.59,-.41,stripe)
 }
}

function dressPassage(k){
 const {face,slab,beam,line,mul}=k
 let seed=19705
 function random(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 // Local u runs along a wall, d goes into the passage. Keep the floor
 // and ceiling aligned at each of the two changes of slope.
 function lining(x,z,X,Z){
   const length=Math.abs(X-x)+Math.abs(Z-z)
   const dx=(X-x)/length,dz=(Z-z)/length
   const at=(u,h,d=0)=>[x+u*dx-d*dz,y(x+u*dx)+h,z+u*dz+d*dx]
   const panel=(a,b,l,r,d,c,m)=>face([at(a,l,d),at(b,l,d),at(b,r,d),at(a,r,d)],c,m)
   panel(0,length,0,head,.007,0x928d88,'wall')
   panel(0,length,.08,.91,.013,0x565869,'wall')
   panel(0,length,.96,1.13,.017,0x90432d,'iron')
   panel(0,length,3.52,head,.014,0x555763,'wall')
   beam(at(0,.084,.087),at(length,.084,.087),.081,ink)
   beam(at(0,.029,.31),at(length,.029,.31),.036,0xc38b48)
   beam(at(0,3.43,.095),at(length,3.43,.095),.093,ink,'iron',7,true)
   const count=ceil(length/2.98)
   for(let j=0;j<count;j++){
     const a=length*(j+.5)/count
     beam(at(a-.099,3.43,.095),at(a+.099,3.43,.095),.13,steel,'iron',7,true)
     // Most wall lights have lost their diffuser, exposing a black trough.
     const intact=random()<.23
     panel(a-.52,a+.52,.56,.79,.039,ink,'iron')
     panel(a-.43,a+.43,.61,.738,.043,0x1a1921,'iron')
     if(intact)panel(a-.39,a+.35,.64,.71,.047,x<-116?warm:cool,'lit')
     else if(random()>.4){
       beam(at(a-.4,.58,.047),at(a+.17,.36,.16),.045,ash)
       line([at(a+.36,.65,.05),at(a+.22,.36,.127),at(a+.34,.22,.18)],.018,ink)
     }
     // Rust and lime wash bleed down from the pipe clamps.
     for(let q=0;q<6;q++){
       const u=a+(random()-.5)*.65,h=3.37-random()**2*2.07
       face([at(u,h,.029),at(u+.07+random()*.13,3.48,.029),at(u-.024,3.48,.029)],
          mul(q%3?0x795749:0xb8aa90,.69+.24*random()),'wall')
     }
   }
   return at
 }
 const front=lining(west,A,start,A),back=lining(start,B,west,B)
 const long=lining(start,A,left,A),short=lining(left,B,start,B)
 const elbow=lining(right,A,right,C),reverse=lining(left,D,left,B)
 lining(left,A,right,A)
 lining(right,D,left,D)
 const inlet=lining(right,C,end,C),outlet=lining(end,D,right,D)
 const port=lining(end,C,east,C),starboard=lining(east,D,end,D)
 // Large, irregular sections of the facing have come away. Faceted
 // lips surround a dark core of rebar and shattered aggregate.
 function spall(p,u,h,w,H){
   const n=15,lip=[],base=[]
   for(let j=0;j<n;j++){
     const a=(j+random()*.51)*Math.PI*2/n,l=.72+.27*random()
     const U=w*l*Math.cos(a),v=H*l*Math.sin(a)
     lip.push(p(u+U,h+v,.047+random()*.069))
     base.push(p(u+U*.79,h+v*.8,.037))
   }
   for(let j=0;j<n;j++){
     const i=(j+1)%n
     face([p(u,h,.04),base[j],base[i]],mul(0x483d39,.57+.43*random()),'wall')
     face([lip[j],lip[i],base[i],base[j]],mul(0x958475,.56+.65*random()),'wall')
     if(j%3===0){
       const [x,Y,z]=lip[j]
       const pt=t=>[x+(x-p(u,h)[0])*t,Y+(Y-p(u,h)[1])*t,z+(z-p(u,h)[2])*t]
       const b=pt(.24)
       b[1]+=.095
       line([lip[j],b,pt(.48)],.019,ink)
     }
   }
   for(const t of [-.41,-.07,.295]){
     const a=u+t*w
     line([p(a,h+.64*H),p(a-.06,h+.24*H,.162),p(a+.04,h-.26*H,.23),p(a+.17,h-.61*H,.035)],.031,0x71341f,'iron',5)
   }
   for(const v of [-.28,.17])
     line([p(u-.7*w,h+H*v),p(u-.43*w,h+v*H,.135),p(u+.21*w,h+v*H-.06,.166),p(u+.67*w,h+v*H,.02)],.033,ink,'iron',5)
 }
 spall(front,2.42,1.56,1.62,1.43)
 spall(short,3.22,2.39,2.11,1.31)
 spall(elbow,1.16,2.2,1.14,1.96)
 spall(reverse,1.18,1.75,1.29,1.6)
 spall(inlet,2.98,1.77,1.88,1.76)
 spall(outlet,2.25,2.84,1.68,1.19)
 spall(starboard,1.98,1.04,1.19,.88)
 // Right-turn chevrons survive where each passage meets the offset.
 for(const [p,u] of [[elbow,3.3],[reverse,2.9]]){
   for(const a of [u-.44,u+.23]){
     const q=(s,h)=>p(a+s,h,.043)
     face([q(0,1.34),q(.34,1.34),q(.81,1.98),q(.47,1.98)],0xc28e49,'iron')
     face([q(.47,1.98),q(.81,1.98),q(.34,2.62),q(0,2.62)],0xc28e49,'iron')
   }
   beam(p(u-.63,3.19,.1),p(u+.85,3.19,.1),.153,ink)
   beam(p(u-.51,3.16,.219),p(u+.71,3.16,.219),.056,warm,'lit')
 }
 // Damaged utility runs remain bolted to the roof. Two snapped
 // feeders droop towards the wall on the outside of each turn.
 for(const [a,b,z,s] of [[west,left,A,1],[right,east,D,-1]]){
   for(const [h,r,c] of [[3.68,.16,0xb6764e],[4.03,.117,ivory]]){
     const p=x=>[x,y(x)+h,z+s*.24]
     const joints=[a,a===west?start:end,b]
     line(joints.map(p),r,c,'wall',10)
     for(let x=a+1;x<b;x+=3.04){
       beam(p(x),p(x+.18),r+.042,steel,'iron',10,true)
       if(h>4)beam([x,y(x)+3.47,z+s*.42],[x,y(x)+head,z+s*.42],.05,steel)
     }
   }
   for(let j=0;j<3;j++){
     const x=a===west?start:end
     const p=(t,h,d)=>[x+t,y(x+t)+h,z+s*(d+j*.079)]
     line([p(-3.2,4.34,.36),p(-2.3,3.34,.57),p(-.41,2.74-j*.23,.66),
        p(.82,2.66-j*.18,.71),p(2.92,4.34,.42)],.047,ink,'iron',6)
   }
 }
 // One service hatch is still secured. The other has peeled off
 // the lower mounts and hangs over a run of instrument wires.
 for(const [p,u,broken] of [[back,2.86,true],[long,4.43,false],[port,1.49,true]]){
   const at=(a,h,d)=>p(a+u,h,d)
   face([at(-.68,1.36,.034),at(.68,1.36,.034),at(.68,2.99,.034),at(-.68,2.99,.034)],ink)
   if(broken)for(let j=0;j<5;j++){
     const a=-.52+j*.21
     line([at(a,2.93,.04),at(a+.17,2,.151),at(a,1.63,.13),at(a-.22,1.18,.046)],.042,j%2?steel:rust)
   }
   const panel=(u,v,H,h,d,c)=>{
     const q=(a,b)=>at(a,b,d+(broken?.235*(2.9-b):0))
     face([q(u,h),q(v,h),q(v,H),q(u,H)],c,'iron')
   }
   panel(-.62,.62,2.94,broken?1.97:1.41,.069,steel)
   for(let j=0;j<6;j++)panel(-.48,.48,2.92-j*.145,2.84-j*.145,.079,ink)
 }
 // The slab joints and roof beams remain straight. Buckled lights
 // hang on their remaining straps or have lost their glass entirely.
 for(const [x,z,w,state] of [
   [-130.64,near,2.01,1],[-126,near,2.01,2],[-122.4,near,2.01,0],
   [left,near,2.01,-1],[right,far,1.38,2],[-109.4,far,1.38,1],
   [end,far,1.38,0],[-101.63,far,1.38,-1]]){
   const h=y(x),b=(l,r,a,B,c)=>slab(x-.106,x+.106,h+a,h+B,z+l,z+r,c,'iron')
   for(const s of [-1,1]){
     const edge=s*(w-.047)
     b(edge-.075,edge+.075,0,4.28,steel)
     b(edge-.11,edge+.11,.04,.33,ink)
     beam([x,h+3.68,z+edge],[x,h+4.19,z+s*(w-.68)],.085,steel)
   }
   b(-w,w,4.16,head+.01,ink)
   b(-w+.17,w-.17,-.06,.022,steel)
   if(state===2||state===-1){
     const a=[x,h+4.05,z-.84],q=[x+.29,h+(state===2?3.14:3.55),z+.73]
     beam(a,q,.16,steel,'iron',4,true)
     beam(a,[x,h+4.27,z-.84],.064,ink)
     line([q,[x+.32,h+3.86,z+.68],[x,h+4.2,z+.43]],.036,ink)
     if(state===-1)beam([x+.03,h+3.94,z-.8],[x+.109,h+3.77,z-.31],.063,x===left?warm:cool,'lit')
   }else{
     slab(x-.22,x+.22,h+4.04,h+4.18,z-.94,z+.94,steel,'iron')
     slab(x-.16,x+.16,h+4.009,h+4.05,z-.81,z+.81,state?(x<-117?warm:cool):ink,state?'lit':'iron')
   }
 }
 // Tie the two legs into the landing, where an open cable tray has failed.
 for(const z of [B+.23,C-.27]){
   slab(left,right,landing+4.09,landing+4.36,z-.12,z+.12,steel,'iron')
   for(const x of [left+.1,right-.1]){
     slab(x-.105,x+.105,landing,landing+head,z-.119,z+.119,steel,'iron')
   }
 }
 for(let i=0;i<5;i++){
   const x=left+.62+i*.15
   line([[x,14.71,B-1.94],[x,14.38,B],[x-.1,13.68-i*.091,B+1.24],
      [x+.12,13.72-i*.086,C-.48],[x+.09,14.64,C+.28]],.041,i===1?rust:ink,'iron',5)
 }
 // Fractured plate edges and small fields of loose concrete. Leave
 // the central walking line and both portal thresholds clear.
 function debris(x,z,r,h,c){
   const n=5+Math.floor(3*random()),top=[],base=[]
   for(let j=0;j<n;j++){
     const angle=(j+.47*random())*Math.PI*2/n
     const d=r*(.69+random()*.33)
     const u=x+Math.cos(angle)*d,v=z+Math.sin(angle)*d*.8
     base.push([u,y(u)-.01,v])
     const a=x+(u-x)*.81
     top.push([a,y(a)+h*(.68+random()*.48)+.021,z+(v-z)*.88])
   }
   for(let j=0;j<n;j++){
     const i=(j+1)%n
     face([base[j],top[j],top[i],base[i]],mul(c,.56+.17*random()),'wall')
   }
   face(top.reverse(),c,'floor')
 }
 for(const [x,z,r] of [[-130.1,A+.38,.55],[-127,B-.34,.43],
    [-122.3,A+.41,.64],[-121.4,B-.53,.51],[-114.02,A+.81,.96],
    [-117.93,D-.78,.84],[-113.66,B+.68,.51],[-110.07,C+.38,.47],
    [-106.91,D-.32,.39],[-102.09,D-.33,.34]]){
   debris(x,z,r,.64*r,0x918375)
   for(let i=0;i<16;i++){
     const a=random()*Math.PI*2,d=r*(.4+random()*1.57)
     const s=r*(.084+.49*random()**2)
     debris(x+d*Math.cos(a),z+.84*d*Math.sin(a),s,s*(.32+.42*random()),mul(0x978a7d,.68+.62*random()))
   }
 }
 for(const [x,z,sign] of [[-128.94,A,1],[-122.57,B,-1],[-114.7,A,1],[-117.34,D,-1],[-108,C,1],[-102.54,D,-1]]){
   const q=(u,v)=>[x+u,y(x+u)+.021,z+sign*v]
   const edge=[q(0,.14),q(.17,.61),q(-.32,1.14),q(.02,1.31),q(.45,2.07),q(.22,2.32),q(.34,2.59)]
   line(edge,.024,ink)
   line([edge[2],q(-.74,1.27),q(-.88,1.85),q(-1.31,1.99)],.019,ink)
   for(let j=0;j<8;j++){
     const [u,,v]=edge[1+Math.floor(random()*5)]
     debris(u+random()*.33-.17,v+.1*random(),.036+random()*.109,.041,0x716860)
   }
 }
}

