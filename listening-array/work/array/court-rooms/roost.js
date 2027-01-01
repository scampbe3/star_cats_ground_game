import {turned} from '../court-props.js'

const {cos,sin,PI}=Math
const floor=19.6,back=-227.22
const at=(x,y,z)=>[x,floor+y,back+z]
const timber=0xba8e6c,old=0x8e7058,grain=0xe8b259,wire=0x626668,rust=0x874d2d
const straw=[0xc88a38,0xc99652,0xeac06a,0xf5d790]

// Reclaimed timber against the rear wall. Local z measures out into the room.
export function roost(solid,k,ivy){
 if(solid){
   const block=(l,r,h,n,s)=>solid(l,r,floor,floor+h,back+n,back+s,{cameraPass:h<1.4})
   block(27.13,28.6,3.4,0,1.53)
   block(28.6,30.45,3.1,0,1.27)
   block(30.45,32.95,1.89,0,1.07)
   block(32.95,33.51,3.1,0,.85)
   block(36.56,37.52,1.26,.23,1.22)
   block(35.18,36.5,.7,.8,1.42)
   return
 }
 let seed=135
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const {beam,face,slab,line,mul}=k
 const board=(l,r,b,t,n,s,c)=>slab(l,r,floor+b,floor+t,back+n,back+s,c,'wall')
 const plank=(x,y,X,Y,w,z,c,Z=z)=>{
   const a=Math.atan2(Y-y,X-x),h=w*cos(a)/2,u=w*sin(a)/2
   const front=[at(x+u,y-h,z),at(X+u,Y-h,Z),at(X-u,Y+h,Z),at(x-u,y+h,z)]
   const rear=front.map(([x,y,z])=>[x,y,z-.093])
   face(front,c,'wall')
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     face([front[i],rear[i],rear[j],front[j]],c,'wall')
   }
   face(rear.reverse(),c,'wall')
   for(const t of [.08,.92]){
     const p=x+(X-x)*t,q=y+(Y-y)*t,r=z+(Z-z)*t
     beam(at(p,q,r),at(p,q,r+.013),.017,0x3d3030,'iron',5,true)
   }
 }
 board(30.73,32.77,2.08,3.93,.02,.085,0x20262d)
 for(let i=0;i<9;i++)board(30.76,32.74,2.16+i*.2,2.25+i*.2,.08,.19,0x554844)
 for(let i=0;i<19;i++){
   const x=27.16+.334*i
   const top=i<10?1.22+.2*rnd():i<17?1.94:3.3+.22*rnd()
   board(x,x+.329,0,top,.17,.26,mul(i%3===1?0x6b7c7c:old,.6+.35*rnd()))
 }
 // Sagged square wire with one bent corner, lashed to the tilted post.
 const mesh=(u,v)=>at(27.16+3.34*u,1.05+v*(2.72-.94*u),1.45-.47*u+.11*sin(PI*v)*sin(2*PI*u))
 for(let i=0;i<=23;i++)line([0,.36,.68,1].map(v=>mesh(i/23,v)),.011,wire,'iron',3)
 for(let i=0;i<=16;i++)line([0,.21,.4,.65,.81,1].map(u=>mesh(u,i/16)),.011,wire,'iron',3)
 for(let i=0;i<14;i++){
   const x=27.16+i*.236,z=1.45-.04*i
   board(x,x+.23,0,1.1+.06*rnd(),z-.12,z,mul(i%4?old:0x707e82,.75+.25*rnd()))
 }
 plank(28.24,.013,28.69,3.42,.235,1.49,timber,1.32)
 plank(28.32,.62,30.46,.84,.3,1.35,timber,1.02)
 plank(28.44,1.12,30.4,1.19,.21,1.34,0x778789,1.04)
 plank(27.16,3.77,30.52,2.82,.2,1.51,old,1.03)
 plank(30.45,1.84,30.54,2.91,.098,1.055,old)
 plank(30.46,2.82,33.47,2.24,.26,1.04,timber,.56)
 plank(33.24,.02,33.53,3.24,.15,.6,old,.29)
 plank(31.63,1.84,31.52,2.7,.12,.94,timber)
 plank(32.05,1.85,33.31,4.8,.12,.67,old)
 // Six empty nest boxes. Loose straws hang over the lips.
 for(let row=0;row<=3;row++){
   const h=.61*row
   board(30.42,32.95,h,h+.06,.26,1.045,timber)
   if(row===3)continue
   for(let i=0;i<3;i++){
     const x=30.42+i*1.23
     board(x,x+.07,h+.06,h+.61,.27,1.07,i===1?old:timber)
     for(const y of [h+.12,h+.56])beam(at(x+.034,y,1.065),at(x+.034,y,1.077),.014,0x392925,'iron',4,true)
   }
 }
 for(const [x,row] of [[31.06,3],[31.1,0],[32.25,2],[32.37,1]]){
   const y=row*.61+.06
   for(let i=0;i<45;i++){
     const a=2.4*i,r=.22+rnd()*.18,l=.11+rnd()*.16,h=y+.015+.11*rnd()
     const p=at(x+r*cos(a),h,.69+.73*r*sin(a))
     const q=at(p[0]-l*sin(a),h+.08*rnd()-.01,p[2]-back+l*cos(a))
     beam(p,q,.012,straw[i%4],'iron',3)
   }
 }
 // Tie the corners to the lintel and back wall. Bunched folds flatten
 // at each tie. The split near the low point opens through the hem.
 const cloth=(points,c)=>{face(points,c);face(points.slice().reverse(),c)}
 const tarp=(u,v)=>{
   const sag=sin(PI*u),fold=.09*sin(PI*(4*v-.44*u))+.038*sin(PI*(9*v+u))
   return at(27.11+6.2*u,4.02+.78*u+sag*(fold-.49-1.01*v*v),.1+v*(2.52-1.85*u)-.085*sag)
 }
 for(let i=0;i<22;i++)for(let j=0;j<9;j++){
   const a=i/22,b=(i+1)/22,c=j/9,d=(j+1)/9
   const p=tarp(a,c),q=tarp(b,c),r=tarp(b,d),s=tarp(a,d)
   const col=mul(j===8&&i<12?0x60918d:0x357a82,.81+.34*rnd())
   if(i===6&&j>=7){
     if(j===7)cloth([p,q,r],col)
     else cloth([q,r,at(r[0]-.082,r[1]-floor-.145,r[2]-back+.052)],col)
   }else cloth([p,q,r,s],col)
 }
 for(const u of [0,1]){
   const [x,y,z]=tarp(u,1)
   beam(tarp(u,1),u?at(34.05,5.57,-.06):at(26.99,4.22,2.63),.037,0xae834d)
   for(let i=0;i<3;i++)beam([x-.04+i*.053,y+.08,z-.09],[x+i*.053,y-.09,z+.06],.028,0xc39354)
 }
 ivy.push([27.21,23.63,back+2.11,.71,3.11,'z',0,1,{seed:377}])
 // Board laid across the old sill with two small cantilever brackets.
 board(27,27.48,1.19,1.25,2.42,5.37,timber)
 for(const z of [2.69,5.08])beam(at(27.1,.85,z),at(27.44,1.19,z),.04,wire)
 feed(k,rnd)
 // Spalled sill fragments, heaviest beneath the broken panes.
 for(let i=0;i<19;i++){
   const x=27.27+rnd()**2*.86,z=2.5+rnd()*6.23,w=.04+.1*rnd()**2
   const p=at(x-w,.003,z),q=at(x,.003,z+w*.64),r=at(x+w,.003,z+.28*w)
   const s=at(x+.51*w,.003,z-.62*w),top=at(x-.11*w,.51*w,z+.06*w)
   for(const [a,b] of [[p,q],[q,r],[r,s],[s,p]])face([a,b,top],i%3?0xbdb19d:0xa79b86,'shell')
 }
}

// Dented enamel, peeling paint and a sack with its cuff folded back.
function feed(k,rnd){
 const {face,beam,line}=k,spin=turned(k)
 function chipped(x,z,r,h,color){
   for(let i=0;i<20;i++){
     const a=i*PI*.1,b=a+.16*rnd()
     const p=(t,y)=>at(x+(r+.004)*cos(t),y,z+(r+.004)*sin(t))
     face([p(a,h*.025),p(b,h*(.07+.26*rnd())),p(b,h*.025)],color,'iron')
   }
 }
 for(const [x,z,h,paint] of [[35.48,1.01,.7,0xe0d8c2],[36.16,1.19,.64,0x335378]]){
   spin(...at(x,0,z),.316,h,[[.9,0],[.9,.75],[.99,.76],[.99,.8],[.95,.81],[.95,.92],[1,.93],[1,1],[.89,1],[.86,.66]],
     [paint,wire,paint,wire,paint,paint,paint,paint,0x4b4845,0x29262b],12,'prop')
   chipped(x,z,.284,h,rust)
   for(const s of [-1,1])beam(at(x+.31*s,h*.78,z),at(x+.345*s,h*.78,z),.043,wire,'iron',7,true)
   line(Array.from({length:9},(_,i)=>at(x+.34*cos(PI*i/8),h*.78-.23*sin(PI*i/8),z+.34*sin(PI*i/8))),.017,wire)
 }
 spin(...at(37.04,0,.74),.51,1.26,[[1,0],[.91,.1],[.98,.44,.04],[.82,.76,-.06],[.96,.8,-.1],[1,.91,-.06],[.89,1],[.71,.94],[.71,.83],[.6,.87]],
   [0x876b4f,0xc5a377,0xcaae87,0x816144,0xb79b77,0xc3ab8d,0xe0c193,0x70543b,0xb6894c,0xcd9948],10,'shell')
 spin(...at(32.51,0,6.29),.48,.175,[[.89,0],[.89,.4],[.98,.85],[1,.86],[1,1],[.93,1],[.84,.29]],
   [0xcac3af,0xe7dac0,rust,rust,0xbcaa94,0xd4c8b9,0xa9a599],16,'prop')
 chipped(32.51,6.29,.427,.175,rust)
 // A trail of spilled kernels leads away from the sack.
 for(let i=0;i<153;i++){
   const a=i*2.4,t=rnd(),f=i<48?.297*rnd():i<125?.105+.57*t*t:.19*rnd()
   const x=(i<48?37.04:i<125?31.47:31.6+t*5.36)+cos(a)*f
   const z=(i<48?.74:i<125?5.48:5.51-t*4)+sin(a)*f
   const p=(dx,h,dz)=>at(x+dx*cos(a)-dz*sin(a),h+(i<48?1.098:0),z+dx*sin(a)+dz*cos(a))
   const l=.015+.015*rnd()
   face([p(-l,.004,0),p(0,.006,.014),p(l,.01,0)],straw[i%4],'iron')
   face([p(-l,.004,0),p(l,.01,0),p(0,.006,-.016)],grain,'iron')
 }
}
