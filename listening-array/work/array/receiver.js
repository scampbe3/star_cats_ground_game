import {ladder} from './underpass.js'

const centreX=117,centreZ=-393
const south=6.42,east=14.36,deckY=3.78
export const receiverLadder={x:centreX+11.65,z:centreZ+south+.18,nx:0,nz:1,base:0,top:deckY}

// The short south end faces the landing lawn. Keep the climb and the
// service walk clear of both the barrel and the stairway to the lab.
export function serviceDeck(solid,k){
 const steel=0x555667,ash=0xa4a2a1,ink=0x192132,brass=0xc68747
 const at=([u,y,v])=>[centreX+u,y,centreZ+v]
 const volume=(a,b,h,H,c,d,props)=>solid?.(centreX+a,centreX+b,h,H,centreZ+c,centreZ+d,props)
 const box=(a,b,h,H,c,d,props)=>{
   volume(a,b,h,H,c,d,props)
   k?.slab(centreX+a,centreX+b,h,H,centreZ+c,centreZ+d,steel,'wall')
 }
 const beam=(a,b,r,color,n=4)=>k?.beam(at(a),at(b),r,color,'iron',n,n>4||r>.28)
 // Slice inclined members along their length. A single enclosing box
 // would close the usable space beside the piers and under the deck.
 function brace(a,b,r,n){
   if(!solid)return
   let p=a
   for(let i=1;i<=n;i++){
     const q=a.map((v,j)=>v+(b[j]-v)*i/n)
     volume(Math.min(p[0],q[0])-r,Math.max(p[0],q[0])+r,p[1]-.05,q[1]+.05,
       Math.min(p[2],q[2])-r,Math.max(p[2],q[2])+r)
     p=q
   }
 }
 if(solid){
   volume(-7.8,7.8,-16,14,-6,6)
   for(const s of [-1,1])for(const t of [-1,1]){
     const u=7.4*s,v=5.6*t
     volume(u-1.14,u+1.14,-16,12,v-1.14,v+1.14)
     brace([u,.2,v],[u+4*s,12,v+2.9*t],.65,9)
   }
   volume(-8.04,1.7,-6.05,7.91,5.75,9.67)
   for(const u of [-7.87,-3.19,1.59])volume(u-.26,u+.26,-5.57,7.93,9.04,9.99)
   for(const u of [2.87,4.54])volume(u-.78,u+.78,-5.62,7.37,7.6,9.16)
   volume(7.79,8.23,-9,10,-3.9,3.9)
   volume(8.2,8.43,-8,9,-2.13,-.43)
 }
 // The nested twelve-sided rings get progressively smaller toward the
 // lens. Match the lower chamfers so Rose can pass beneath the lip.
 box(7.91,10.4,4.1,10.1,-3.54,3.58)
 function optic(a,b,r,color){
   beam([a,7.04,0],[b,7.04,0],r,color,12)
   if(!solid)return
   const levels=[-.966,-.837,-.707,-.259,.259,.707,.837,.966]
   for(const [i,m] of [.39,.62,.87,.966,.87,.62,.39].entries())
     volume(a,b,7.04+levels[i]*r,7.04+levels[i+1]*r,-m*r,m*r)
 }
 optic(9,11.33,3.28,ash)
 optic(11.31,11.91,2.94,0x954331)
 optic(11.91,12.22,2.53,ink)
 optic(12.21,12.41,2.12,steel)
 optic(12.4,12.48,1.68,0x203644)
 box(8.03,east,3.24,deckY,-7.7,south,{step:true})
 for(const v of [-6,-2,2,5.25]){
   const a=[8,-1.4,v],b=[east-.22,3.31,v]
   beam(a,b,.35,steel)
   brace(a,b,.25,8)
 }
 function rail(x,z,X,Z){
   volume(x-.065,X+.065,deckY,deckY+1.16,z-.065,Z+.065,{cameraPass:true})
   if(!k)return
   const n=Math.ceil(Math.hypot(X-x,Z-z)/2.7)
   const p=(t,h)=>[x+(X-x)*t,deckY+h,z+(Z-z)*t]
   for(let j=0;j<=n;j++)beam(p(j/n,0),p(j/n,1.18),.086,steel)
   for(const h of [.61,1.16])beam(p(0,h),p(1,h),.082,h>1?brass:steel)
 }
 const right=east-.16,edge=south-.1
 rail(right,-7.53,right,edge)
 rail(8.08,-7.53,right,-7.53)
 rail(9.18,edge,10.98,edge)
 rail(12.32,edge,right,edge)
 ladder(solid,k,receiverLadder)
 // The two returns turn inward on top of the deck, framing the exit.
 for(const u of [11.2,12.1]){
   volume(u-.05,u+.05,deckY,deckY+1.16,south-.38,south+.18,{cameraPass:true})
   volume(u-.07,u+.07,0,3.24,south-.3,south+.18,{cameraPass:true})
 }
}

// The two service elevations face the maple walk. Anchor the vines to
// projecting ledges so their silhouettes follow the wall from below.
export function receiverRear(k,ivy){
 const {slab,beam,line,profile}=k
 const sand=0xc6b79b,rust=0xaf482d,slate=0x364856,iron=0x1e2b34
 function vent(x,y,z,w){
   const end=x+w
   profile([[x,y],[end-.4,y],[end,y+.4],[end,y+1.44],
     [x+.38,y+1.44],[x,y+1.06]],z-.18,z+.02,iron,'wall')
   for(let j=0;j<4;j++){
     const h=y+.19+j*.29
     slab(x+(j===3?.45:.14),end-(j===0?.51:.17),h,h+.122,z-.259,z-.17,slate,'iron')
   }
   for(const u of [x+w*.33,x+w*.67])slab(u,u+.092,y+.06,y+1.38,z-.29,z-.18,0x858477)
   slab(x-.1,end+.1,y+1.44,y+1.59,z-.39,z+.01,sand,'wall')
 }
 // Upper louvres and a bent copper downpipe on the concrete annex.
 vent(95.18,11.71,-406.56,7.84)
 slab(92.98,106.68,10.17,10.52,-406.59,-406.54,rust,'wall')
 slab(106.66,106.71,10.17,10.52,-406.59,-402.32,rust,'wall')
 for(const [i,c] of [slate,0x99603b].entries()){
   const x=104.89+i*.32,z=-406.7
   line([[x,18.84,z],[x,8.47+i*.22,z],[x-1.42,7.05+i*.22,z],[x-1.42,0,z]],.106,c,'iron',7)
 }
 for(const y of [2.11,5.91,9.44,13.21,16.91]){
   const x=y<7?103.47:104.89
   slab(x-.19,x+.51,y,y+.11,-406.86,-406.55,iron)
 }
 ivy.push([103.84,19.45,-407.62,3.82,7.2,'x',0,-1],
   [106.44,19.39,-406.32,2.11,5.44,'z',0,1],
   [96.28,19.41,-407.62,1.46,3.32,'x',0,-1],
   [97.32,13.31,-406.96,2.8,4.89,'x',0,-1])
 // Recessed back of the instrument tower, behind the lab landing.
 vent(114.34,7.39,-399,6.85)
 for(const x of [109.6,124.4]){
   slab(x-1.14,x+1.14,5.58,5.96,-399.77,-399.73,rust,'wall')
   slab(x-1.15,x+1.15,9.92,10.15,-399.98,-399.69,sand,'wall')
 }
 for(let i=0;i<2;i++){
   const x=112.02+i*.36
   beam([x,.04,-399.17],[x,10.81,-399.17],.115,i?slate:0xad7440,'iron',8)
   for(const y of [1.68,4.04,7.18,9.77])beam([x,y,-399.17],[x,y+.14,-399.17],.159,iron,'iron',8)
 }
 slab(107.08,114.88,13.02,13.29,-404.56,-404.48,rust,'wall')
 ivy.push([110.16,10.17,-399.99,1.63,4.09,'x',0,-1],
   [119.95,9.01,-399.41,1.97,3.28,'x',0,-1],
   [108.98,13.88,-404.56,3.03,4.25,'x',0,-1],
   [112.52,13.86,-404.56,1.14,1.81,'x',0,-1])
}

// A single survey outpost seen from the Weather Room and the cliff walk.
// Local X / Z around the original interferometer, heights in world metres.
// All the geometry is static and shares the Rain Gate material batches.
function fieldStation(kit,x,z){
 const {sin,cos,ceil,hypot,PI}=Math
 const ivory=0xd4cbb4,ash=0xa4a2a1,blue=0x446273,ink=0x192132,
       coal=0x2f3641,steel=0x555667,rust=0x954331,paint=0xdc4f2b,
       glass=0x203644,brass=0xc68747
 const at=([u,y,v])=>[x+u,y,z+v]
 const box=(a,b,h,H,c,d,col,m='wall')=>kit.slab(x+a,x+b,h,H,z+c,z+d,col,m)
 const beam=(a,b,r,col,n=4,m='iron')=>kit.beam(at(a),at(b),r,col,m,n,n>=6||r>.28)
 const face=(v,c,m='wall')=>kit.face(v.map(at),c,m)
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 let seed=734
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function cable(a,b,depth,r=.081,drift=0){
   let prev=a
   for(let j=1;j<=9;j++){
     const q=mix(a,b,j/9)
     q[1]-=depth*4*j*(9-j)/81
     q[2]+=drift*4*j*(9-j)/81
     beam(prev,q,r,coal)
     prev=q
   }
 }
 function guard(a,b){
   const n=ceil(hypot(a[0]-b[0],a[2]-b[2])/2.7)
   const p=(t,h)=>{const q=mix(a,b,t);q[1]+=h;return q}
   for(let j=0;j<=n;j++)beam(p(j/n,0),p(j/n,1.18),.086,steel)
   for(const h of [.61,1.16])beam(p(0,h),p(1,h),.082,h>1?brass:steel)
 }
 // Stepped shear piers driven into the exposed end of the island. Leave
 // large openings between them so the broken rock still reads underneath.
 box(-7.8,7.8,-16,14,-6,6,steel)
 for(const s of [-1,1]){
   for(const t of [-1,1]){
     const u=7.4*s,v=5.6*t
     box(u-1.14,u+1.14,-16,12,v-1.14,v+1.14,ash)
     box(u-1.28,u+1.28,-11.8,-10.9,v-1.28,v+1.28,rust)
     beam([u,.2,v],[u+4*s,12,v+2.9*t],.88,ash,4,'wall')
     beam([u,4.4,v],[u+4*s,11.73,v+1.25*t],.41,ink)
   }
   for(let i=0;i<3;i++){
     const p=1.46+i*.86
     beam([s*p,11,6.09],[s*p,i===1?1.1:-14,6.09],.37,i===0?rust:coal,7)
   }
 }
 box(7.79,8.23,-9,10,-3.9,3.9,coal)
 box(8.2,8.37,-8,9,-2.13,-.43,paint)
 // A sloping concrete collar bites into the sea stacks rather than exposing
 // a raw intersection where the natural outcrop emerges from the rock.
 box(-8.2,8.2,-15.1,-5.9,6,10.36,steel)
 box(-8.35,8.35,-6.08,-5.52,5.83,10.57,rust)
 for(const u of [-6.33,-2.11,2.11,6.33]){
   box(u-1.82,u+1.82,-15,-6.25,10.33,10.62,ash)
   beam([u,-15,12.36],[u,-6,10.41],.98,ash,4,'wall')
 }
 // The intake screen stands off the pier. Extend the side web all the
 // way down to the collar where the cliff toe meets the concrete.
 box(-8.04,1.7,-6.05,7.91,5.75,9.15,steel)
 box(-7.72,1.47,-4.93,7.49,9.14,9.36,coal)
 for(let i=0;i<9;i++){
   const h=-4.4+i*1.33
   box(-7.52,1.21,h,h+.45,9.32,9.67,ash)
 }
 for(const u of [-7.87,-3.19,1.59])box(u-.26,u+.26,-5.57,7.93,9.04,9.99,rust)
 for(const u of [2.87,4.54]){
   beam([u,-5.62,8.38],[u,7.37,8.38],.704,steel,8)
   beam([u,7.18,8.38],[u,8.47,5.17],.704,steel,8)
   for(const h of [-4.82,1.92,6.83])beam([u,h,8.38],[u,h+.38,8.38],.83,rust,8)
 }
 for(let i=0;i<4;i++){
   box(8.35,8.48,1.6*i-.13,1.6*i+.09,-2.27,2.33,steel)
 }
 // The seaward faces of the cantilevered laboratory are two facets of
 // the same wraparound strip. Each course has a separate battered edge.
 function rim(w,d,y){
   const a=w-3.4,b=d-3.4
   return [[-a,y,-d],[a,y,-d],[w,y,-b],[w,y,b],[a,y,d],[-a,y,d],[-w,y,b],[-w,y,-b]]
 }
 function belt(lo,hi,c){
   for(let j=0;j<8;j++){
     const b=(j+1)%8
     face([lo[j],hi[j],hi[b],lo[b]],j%2?kit.mul(c,.81):c)
   }
 }
 const under=rim(9.2,7.6,10.7),chin=rim(13.7,11.55,12.65),
       sill=rim(13.58,11.43,13.93),glassFoot=rim(12.87,10.72,14.06),
       glassHead=rim(13.52,11.37,17.63),eaves=rim(14.21,12.06,17.69),
       crown=rim(13.97,11.82,18.67),cap=rim(12.08,9.93,19.91)
 face(under,coal)
 belt(under,chin,steel);belt(chin,sill,ivory);belt(sill,glassFoot,coal)
 // Leave the north entry and the south lookout open through the shell.
 for(const j of [1,2,3,5,6,7]){
   const b=(j+1)%8
   face([glassFoot[j],glassHead[j],glassHead[b],glassFoot[b]],ink)
   face([glassFoot[b],glassHead[b],glassHead[j],glassFoot[j]],steel)
 }
 belt(glassHead,eaves,coal)
 belt(eaves,crown,ivory);belt(crown,cap,ash)
 face([...cap].reverse(),steel)
 for(let j=1;j<=5;j++){
   const k=(j+1)%8,n=j%2?2:j===4?9:7
   const A=glassFoot[j],B=glassFoot[k],C=glassHead[j],D=glassHead[k]
   const point=(s,t,d=.045)=>{
     const a=mix(mix(A,B,s),mix(C,D,s),t)
     const len=hypot(B[0]-A[0],B[2]-A[2])
     a[0]+=d*(B[2]-A[2])/len;a[2]-=d*(B[0]-A[0])/len
     return a
   }
   for(let i=0;i<n;i++){
     const a=i/n,b=(i+1)/n
     beam(point(a,0,.14),point(a,1,.14),.123,ash)
     const color=rnd()<.5?glass:0x294554
     if(j===4&&i>2&&i<7){
       beam(point(a,.82,.14),point(b,.82,.14),.087,steel)
       beam(point(a,.26,.14),point(b,.26,.14),.052,brass)
     }else if((j===2&&i===5)||(j===4&&i===2)){
       face([point(a,.05),point(a,.94),point(b,.94),point(b,.05)],0xdd7932,'lit')
       for(let p=1;p<5;p++)beam(point(a,p*.2,.105),point(b,p*.2,.105),.117,ink)
     }else if(rnd()<.58){
       const center=a+(b-a)*(.23+.43*rnd()),cut=.36+rnd()*.46
       face([point(a,0),point(a,1),point(center,cut),point(a+.05*(b-a),.25)],color,'iron')
       face([point(a,1),point(b,1),point(b,.11+rnd()*.44),point(b-.24*(b-a),cut*.8),point(center,cut)],blue,'iron')
       if(i%2)beam(point(center,cut,.08),point(a,.89,.08),.029,ash)
       if(j===4||i===3)beam(point(a,.94,.2),point(b,.25,.2),.083,steel)
     }else{
       face([point(a,0),point(a,1),point(b,1),point(b,0)],color,'iron')
       beam(point(a,.73,.093),point(b,.73,.093),.055,steel)
     }
   }
   if(j===2||j===4){
     for(let i=0;i<3;i++){
       const a=.121+i*.052
       const mark=(s,t)=>{
         const q=mix(mix(chin[j],chin[k],s),mix(sill[j],sill[k],s),t)
         q[j===4?2:0]+=.038
         return q
       }
       face([mark(a,0),mark(a+.031,1),mark(a+.067,1),mark(a+.036,0)],paint,'iron')
     }
   }
 }
 // Aperture blades on the seaward side of the instrument.
 for(let i=0;i<8;i++){
   const a=i*PI/4+.19
   beam([12.55,7.04+1.8*sin(a),1.8*cos(a)],[12.55,7.04+.68*sin(a+.34),.68*cos(a+.34)],.205,blue)
 }
 beam([12.51,7.04,0],[12.62,7.04,0],.74,ink,9)
 // Field annex partly set into the grass shelf with a collapsed corner.
 box(-24.03,-10.32,-2,21.89,-13.56,-3.95,ash)
 box(-25.54,-10.55,18.67,19.43,-14.62,-2.94,steel)
 box(-23.57,-10.12,19.43,23.41,-13.34,-3.85,ink)
 box(-24.2,-9.43,23.39,24.16,-14.06,-3.18,ivory)
 for(let j=0;j<5;j++){
   const u=-23+j*2.57
   box(u,u+.27,19.38,23.54,-4,-3.21,ash)
   if(j!==1)box(u+.32,u+2.52,20.51,22.9,-4.1,-3.76,blue,'iron')
   if(j>1)box(u+.24,u+2.41,19.41,20.37,-3.91,-3.34,rust)
 }
 beam([-22.52,24.1,-3.24],[-20.22,27.62,-3.19],.19,steel)
 beam([-20.22,27.62,-3.19],[-14.7,27.56,-3.19],.19,steel)
 beam([-15.37,24.1,-3.24],[-17.68,27.52,-3.19],.19,steel)
 cable([-20.1,27.6,-3.25],[-15.13,27.56,-3.25],3.04)
 // Bent rangefinder boom with one surviving red tip and a disconnected
 // cable loom sagging back toward the locked elevation drive.
 const foot=[10.44,19.89,-5.1],elbow=[10.45,26.2,-5.1],tip=[15.67,32.02,-4.2]
 box(9.04,11.71,19.77,21.6,-6.4,-3.42,steel)
 beam(foot,elbow,.48,paint)
 beam(elbow,tip,.334,ash)
 beam(tip,[16.15,32.54,-4.17],.239,0xff734b,6,'lit')
 for(let j=0;j<3;j++){
   const p=mix(elbow,tip,.21+j*.26),r=2.9-.57*j
   beam([p[0],p[1],p[2]-r],[p[0],p[1],p[2]+r],.111,steel)
 }
 for(const v of [1,-1]){
   beam([10.27,19.74,-5.16+v*3],elbow,.15,coal)
   cable([1.52,30.43,v],elbow,v===1?5.23:6.71,.11)
 }
 guard([-10.9,19.91,9.71],[-3.5,19.91,9.71])
 guard([2.25,19.91,9.71],[8.59,19.91,9.71])
 guard([11.84,19.91,6],[11.84,19.91,-1.7])
 for(let j=0;j<3;j++)cable([-6.5+j*.34,19.97,9.64],[9.14,19.84,8.95],9.9+j*1.72,.108,4.51+j*.17)
 for(let j=0;j<2;j++)cable([12.83,12.28,7.9],[east-.09,deckY,-1.2+j*.74],1.54+j*.41,.087,1.33)
 // Wind-shredded vegetation clings to the broken roof and the clifftop.
 for(const [a,h,b,n,side] of [[-7.8,19.97,10.09,10,0],[5.36,19.93,9.97,6,0],
      [12.14,19.94,4.4,5,1],[12.07,19.89,-3.01,8,1],[-21.95,24.27,-3.09,7,0]]){
   const pt=(u,y,d)=>[a+(side?d:u),h-y,b+(side?u:d)]
   for(let j=0;j<n;j++){
     const u=(j-n/2)*.48,d=.86+rnd()*(h>21?.51:1.52),w=.3+rnd()*.34
     const length=1.8+rnd()*6.9
     const c=rnd()<.51?0x758138:0x566a33
     const rootL=pt(u-w,.16,-.39),rootR=pt(u+w,-rnd()*.49,-.12)
     const m=pt(u-w,1.27,d),p=pt(u+w,1.23,d)
     const e=pt(u-.04,length,d+.31)
     const q=[rootL,m,p,rootR],v=[m,e,p]
     face(q,c,'iron');face(q.reverse(),c,'iron')
     face(v,c,'iron');face(v.reverse(),c,'iron')
     for(let j=0;j<4;j++){
       const t=.19+j*.19,g=mix(m,e,t),r=rnd()<.5?-1:1
       const leaf=[g,pt(u+r*.52,1.27+(length-1.27)*t+.29,d+.49),
         pt(u+r*.17,1.27+(length-1.27)*t+.93,d+.53)]
       face(leaf,0x8d9842,'iron');face(leaf.reverse(),0x6e7935,'iron')
     }
   }
 }
}

// Broken reflector above the laboratory. The missing facets preserve
// a view through the spokes from Rose's window across the channel.
export function receiver(kit){
 const {beam}=kit
 const {cos,sin,PI,hypot}=Math
 const night=0x272635,rust=0x9d4832,steel=0x514e60
 kit.group('receiver')
 const x=centreX,z=centreZ
 fieldStation(kit,x,z)
 for(const s of [-1,1]){
   for(const t of [-1,1])beam([x+7*s,19,z+5*t],[x+s*2.2,39,z+1*t],.8,steel)
   beam([x+6*s,19,z+4],[x-5*s,29.3,z+3],.27,rust)
   beam([x+5*s,29,z+3],[x-2*s,38,z+1],.27,rust)
 }
 beam([x,20,z],[x,39,z],2.5,night,'iron',12)
 beam([x,38,z],[x,41.5,z],3.7,steel,'iron',12)
 const d=hypot(.26,.69,.815),a=-.26/d,b=.69/d,c=.815/d,w=hypot(a,c)
 const at=(i,r,h=.023*r*r)=>{
   const u=cos(i*PI/16)*r,v=sin(i*PI/16)*r
   return [x+a*h+(c*u-a*b*v)/w,41+b*h+w*v,z+c*h-(a*u+c*b*v)/w]
 }
 for(let i=0;i<32;i++){
   const broken=i>=4&&i<=7||i===18
   for(let j=0;j<5;j++){
     if(broken&&j>=(i%2?3:2))break
     const r=3.56*j,R=r+3.56
     beam(at(i,r),at(i,R),.142,night)
     beam(at(i,R),at(i+1,R),j===4?.23:.113,j===4?rust:steel)
     if(j>0)beam(at(i,r),at(i+1,R),.081,night)
     if((i+j)%3===0||j===0||i%9===0){
       const q=[at(i,r),at(i+1,r),at(i+1,R),at(i,R)]
       if(j===0)q.shift()
       kit.face(q,(i+j)%4===0?0xac8769:0x786a60,'wall');kit.face(q.reverse(),night,'iron')
     }
   }
   if(i%8===1)beam(at(i,14.24),at(i,.72,11),.183,night)
 }
 beam(at(0,0,10.3),at(0,0,12.3),1.07,rust,'iron',8)
 beam(at(0,0,12.3),at(0,0,12.76),.51,0xff7740,'lit',8)
}
