// Low, partly submerged stones. All heights use the pool datum of 0.54.
const {sin,cos,PI,hypot,max}=Math
const shoals=[
 [200.85,-488.95,1.32,1.18,.84],[201.92,-489.68,.68,.48,.72],
 [193.45,-510.32,1.81,1.06,1.08],[195.06,-510,.67,.71,.79],
 [213.33,-498.87,1.32,1.15,1.14],[212.1,-499.64,.84,.59,.78],
 [215.94,-506.73,1.13,.7,.87],[217.13,-506.36,.73,.54,.73],
 [209.14,-492.4,.81,.75,.76],[208.58,-492.21,.41,.37,.63],
 [219.17,-490.45,1.16,1.66,.92],[218.35,-489.26,.55,.42,.73],
 [201.28,-503.73,1.43,.85,.92],[200.21,-503.23,.6,.55,.65]
]
const banks=[
 [186.2,-478,3.21,3.3,2.35],[187.4,-474,1.87,1.74,1.54],[182.4,-482,2.5,4.6,6.1],
 [222.6,-483,2.67,3.57,4.43],[221.95,-480,2.53,2.15,2.1],
 [215.98,-484.14,2.03,1.75,1.45],[217.67,-483.3,1.39,1.17,1.19]
]
for(let j=0;j<8;j++)banks.push([221.9,-488-j*3.51,2.45,2.4,2.87+1.65*sin(j)])
export function basinContacts(solid){
 for(const [x,z,w,d,h] of [...banks,...shoals]){
   // A narrower crown above the submerged foot. Leave the water clear
   // between clusters, including the old line of jumping columns.
   for(let i=-1;i<=1;i++){
     const dz=d*(i?.51:.8)
     solid(x+(i-.5)*w*.54,x+(i+.5)*w*.54,-.21,h*(i?.88:1),z-dz,z+dz)
   }
 }
}
export function basinStones(tri){
 let seed=1305
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const [x,z,w,d,h] of [...banks,...shoals]){
   const a=2*PI*r(),n=h>1?13:9,dip=.72*r()+.29
   const rim=Array.from({length:n},(_,i)=>{
     const t=a+2*PI*(i+.36*r())/n
     return [cos(t)*(.89+.16*r()),sin(t)*(.87+.18*r()),r()]
   })
   let prev
   for(const [j,[u,f]] of [[-.48,1.13],[.5,1.04],[.78,.93],[.89,.68],[.96,.56]].entries()){
     const next=rim.map(([v,b,q])=>{
       const s=f*(.9+.16*r())
       return [x+w*(s*v+.09*u*sin(a)),h*(u+(.18*v-.13*b+.16*(q-.5))*dip*(1-.68*u)),z+d*(s*b+.097*u*cos(a))]
     })
     if(prev)for(let i=0;i<n;i++){
       const m=(i+1)%n,A=prev[i],B=prev[m],C=next[m],D=next[i]
       const sun=max(0,(B[2]-A[2]+.67*(A[0]-B[0]))/hypot(B[0]-A[0],B[2]-A[2]))
       const shade=.81+.21*sun
       const c=j===1?0x375251:j===4&&rim[i][2]>.28?0x76833c:j===3?0x928772:sun>.45?0xb3a082:0x67665b
       tri(A,B,D,c,shade*.66,shade*.8,shade)
       tri(B,C,D,c,shade*.79,shade*1.06,shade)
     }
     prev=next
   }
   for(let i=0;i<n;i++){
     const c=rim[i][2]<.16?0xa99c75:r()>.52?0x86993c:0x70893a
     tri(prev[i],prev[(i+1)%n],[x,h,z],c,.87,.95,1.17)
   }
 }
}
// The leaves form low, open rosettes. A wedge of water remains visible
// along the cleft in each pad, and each flower has two cupped whorls.
export function basinGarden(k,leaves){
 const {face,beam}=k
 for(const [x,z,w,d,h] of [...banks,...shoals]){
   if(h<.8)continue
   for(let i=0;i<Math.ceil(7*w);i++){
     const a=i*2.4,u=.29*sin(a),v=.24*cos(a)
     leaves.tuft(x+w*u,h*.93-.04,z+d*v,w*.29,.14+.15*w*(.65+.31*sin(i)),a,i%4?6:8,1.14)
   }
 }
 function lily(x,y,z,R,start,rose){
   const at=(a,r,h)=>[x+cos(a)*r*R,y+h*R,z+sin(a)*r*R]
   const o=at(0,0,0)
   for(let j=0;j<11;j++){
     const a=start+j*.534,b=a+.534
     const edge=t=>at(t,.94+.08*sin(3*t+z),.028+.021*cos(t*3))
     face([o,edge(b),edge(a)],(j%3?[0x588545,0x4b7837,0x508143]:[0x709344,0x668c40,0x63893c])[Math.floor(R*41)%3],'iron')
     if(j%2===0)face([o,at(a+.032,.75,.059),at(a,.74,.057)],0x95af5c,'iron')
     face([edge(a),edge(b),at(b,.95,-.11),at(a,.95,-.11)],0x274e39,'iron')
   }
   if(!rose)return
   for(let ring=0;ring<2;ring++)for(let j=0;j<8;j++){
     const a=start+PI*(j/4+ring/8),r=ring?.36:.61
     const tip=at(a,r,.29+.27*ring+.047*cos(a*5)),l=at(a-.34,r*.63,.22),s=at(a+.34,r*.63,.22)
     const m=at(a,r*.54,.14+ring*.19)
     const col=rose===1?(ring?0xffefdf:0xffa9b8):(ring?0xfff9e9:0xffe3db)
     for(const p of [[o,s,m],[o,m,l],[l,m,tip],[m,s,tip]]){
       face(p,col,'iron')
       face([...p].reverse(),ring?0xffce9a:rose===1?0xc6687f:0xddb2a2,'iron')
     }
   }
   beam(o,at(0,0,.37),R*.163,0xffb12f,'iron',8,true)
 }
 const groups=[[197.9,-490.87,1],[203.26,-494.2,2],[211.81,-496.7,2],
   [217.06,-491.79,1],[202.52,-505.16,2],[214.59,-504.65,1],[193.68,-507.89,2]]
 for(const [x,z,flower] of groups){
   lily(x,.586,z,.45,x,flower)
   for(let i=0;i<7;i++){
     const a=i*2.4+z,r=.77+.152*i
     lily(x+r*cos(a),.568+.002*i,z+.86*r*sin(a),.19+.142*(.5+.5*sin(i*3+x)),a,i===4?flower:0)
   }
 }
}
