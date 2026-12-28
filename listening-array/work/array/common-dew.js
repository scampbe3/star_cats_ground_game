import {foreground} from './foreground.js'
import * as T from 'three'
import {incline} from './incline.js'

// Dew Court, beside the kitchen gardens. Local +Z faces the lane.
// A bowed collector drains into a filter room under the working half
// of the roof. The wash line and growing terraces face the afternoon sun.
const {cos,sin,sqrt,PI}=Math
const X=-418,Y=7.45,Z=-21,deck=.18,step={step:true}
const ink=0x1a3030,iron=0x364648,steel=0x8a9c9b,petrol=0x2c6461,teal=0x498681,
 chalk=0xf2e7ca,cast=0xc2b7a0,sand=0xa59780,red=0xbe4e32,gold=0xf0b348,
 brass=0xbb7536,bronze=0x87502a,lamp=0xffdf88,water=0x41b6ae
const point=([x,y,z])=>[X+x,Y+y,Z+z]
const corners=(l,r,b,t,n,s)=>[X+l,X+r,Y+b,Y+t,Z+n,Z+s]

export function commonDew(solid,k,ivy,scene){
 k?.group('plainCommon')
 function block(l,r,b,t,n,s,c,m='wall',flags){
   const bounds=corners(l,r,b,t,n,s)
   solid?.(...bounds,flags)
   k?.slab(...bounds,c,m)
 }
 const box=(l,r,b,t,n,s,c,m='iron')=>k.slab(...corners(l,r,b,t,n,s),c,m)
 const bar=(a,b,r,c,n=8,m='iron')=>k.beam(point(a),point(b),r,c,m,n,true)
 const face=(pts,c,m='iron')=>k.face(pts.map(point),c,m)
 const cloth=(pts,c,m)=>{face(pts,c,m);face(pts.slice().reverse(),c,m)}
 const vine=(x,y,z,w,h,axis='x',dir=1)=>ivy?.push([X+x,Y+y,Z+z,w,h,axis,0,dir,{seed:Math.abs(Math.round(x*721+z*345))}])
 const tools={block,box,bar,face,cloth,vine,k,solid}
 // Clipped north-east corner leaves room for the round tank.
 for(const [l,r,n] of [[-11.54,1.97,-5.16],[1.97,4.42,-1.52]]){
   block(l,r,-.45,deck,n,5.34,cast,'floor',step)
   block(l,r,3.62,4.14,n,4.45,chalk)
 }
 block(-5.72,1.97,deck,3.63,-5.08,-4.78,petrol)
 block(1.66,1.97,deck,3.63,-4.78,-1.35,petrol)
 block(1.95,4.31,deck,3.63,-1.53,-1.27,petrol)
 block(4.02,4.31,deck,3.63,-1.27,3.81,teal)
 block(-.95,1.67,deck,3.62,3.42,3.82,petrol)
 block(-.98,-.69,deck,3.62,-1.15,3.54,teal)
 block(-6.08,-5.6,deck,3.62,1.22,3.85,chalk)
 block(-6.08,-5.6,deck,3.62,-4.97,-1.22,chalk)
 // The old side bay has lost its panels. Keep a cross-passage to it.
 foreground(()=>{
   for(const x of [-11.21,-8.79]){
     for(const z of [-4.69,3.48])block(x-.24,x+.24,deck,3.65,z-.26,z+.26,x<-10?cast:sand)
   }
 })
 block(-11.37,-6.06,deck,1.39,-4.8,-4.46,sand)
 block(-6.05,-.83,3.18,3.65,3.39,3.92,chalk)
 block(-5.41,-.97,.17,.38,-4.69,-2.65,cast,'floor',step)
 foreground(()=>solid?.(...corners(-5.33,-1.07,.38,2.84,-4.24,-2.91)))
 block(1.74,4.03,deck,1.12,2.71,3.58,cast)
 block(-.83,1.42,deck,1.17,3.8,4.61,chalk)
 foreground(()=>{
   for(const [x,z,r,h] of [[-10.47,.42,.56,1.57],[-9.01,.25,.62,.89],[-7.92,.76,.5,.69],[-10.1,-3.2,.69,.8]]){
     block(x-r,x+r,deck,h,z-r,z+r,iron)
     if(k)for(let j=0;j<=3;j++)box(x-r,x+r,h-.54+j*.151,h-.455+j*.151,z+r,z+r+.065,j===2?red:steel)
   }
 })
 collectors(tools)
 cistern(tools)
 gardens(tools)
 solid?.(...corners(1.58,2.2,deck,1.15,4.05,4.67))
 if(!k)return
 fittings(tools)
 return standpipe(tools,scene)
}

// Three independent screens. The intact sail is sewn from two colours
// of mesh, the last one has torn free of several of its fasteners.
function collectors({k,bar,face,solid,cloth,vine}){
 const ribs=[-11.03,-6.56,-2.09,2.38]
 function arm(t){
   return [4.14+6.28*sin(1.405*t),-.46+4.4*(1-cos(1.405*t))]
 }
 for(const x of ribs){
   for(let j=0;j<12;j++){
     const [y,z]=arm(j/12),[h,v]=arm((j+1)/12)
     solid?.(...corners(x-.25,x+.25,y,h,z-.46,v+.34))
     if(!k)continue
     const A=[x-.25,y,z-.5],B=[x+.25,y,z-.5],C=[x+.25,y,z+.33],D=[x-.25,y,z+.33]
     const a=[x-.25,h,v-.5],b=[x+.25,h,v-.5],c=[x+.25,h,v+.33],d=[x-.25,h,v+.33]
     const color=j===4?red:chalk
     for(const q of [[A,a,b,B],[B,b,c,C],[C,c,d,D],[D,d,a,A]])face(q,color,'wall')
     if(j===11)face([a,d,c,b],chalk,'wall')
   }
   if(k){
     bar([x-.33,4.65,-.14],[x+.33,4.65,-.14],.3,brass,10)
     bar([x,9.74,1.25],[x,10.44,3.48],.33,chalk,8,'wall')
     bar([x,10.37,3.26],[x,10.41,3.44],.22,red,8)
   }
 }
 for(let i=0;i<3;i++){
   const a=ribs[i]+.25,b=ribs[i+1]-.25
   const node=(u,t,d=0)=>{
     const tear=i===2&&u>.27&&u<.99&&t>.1&&t<.96
     return [a+(b-a)*u+(tear?.095*sin(117*u+23*t):0),
       4.75+t*5.54-.105*sin(u*PI)+(tear?.137*sin(53*u-17*t):0),
     -.13+3.04*t-.39*sin(t*PI)+.23*sin(u*PI)*sin(t*PI)+d]
   }
   const cols=11,rows=16
   const torn=(j,t)=>i===2&&(
     (t-5.7)**2+(j-7.6)**2<10+3*sin(t*73+j*22)||
     (t-12)**2+(j-9)**2<4||
     // The lower tear reaches within jumping distance of the roof.
     t>=1&&t<=8&&j>=(t===1?7:6)&&j<=9)
   // Merge adjacent intact panels in each row. Use the same cut pattern
   // as the cloth for the aperture, leaving both tears open to shots.
   if(solid)for(let t=0;t<rows;t++){
     for(let j=0;j<cols;){
       if(torn(j,t)){j++;continue}
       const left=j/cols
       while(j<cols&&!torn(j,t))j++
       const right=j/cols
       const y=4.69+5.54*t/rows,h=y+5.54/rows
       const z=Math.min(node(left,t/rows)[2],node(right,t/rows)[2])
       const v=node(Math.max(left,Math.min(.5,right)),(t+1)/rows)[2]
       solid(...corners(a+(b-a)*left,a+(b-a)*right,y,h,z-.032,v+.032))
     }
   }
   if(!k)continue
   for(const [y,z,r,c] of [[4.69,-.13,.203,teal],[10.28,2.91,.085,brass]]){
     bar([a-.1,y,z],[b+.1,y,z],r,c,12)
     for(const x of [a+.13,b-.13])bar([x-.074,y,z],[x+.074,y,z],r+.062,gold,10)
   }
   for(let j=0;j<cols;j++)for(let t=0;t<rows;t++){
     const u=j/cols,v=(j+1)/cols,w=t/rows,h=(t+1)/rows
     if(torn(j,t))continue
     const pt=(a,b)=>node(a,b)
     const patch=i===0&&j<5&&t>=7
     const c=patch?0xd0fff3:0x9ce2da
     const q=[pt(u,w),pt(v,w),pt(v,h),pt(u,h)]
     cloth(q,k.mul(c,1.37+.063*sin(t*19+j*14)+.154*cos(j*2.19+i)))
     if((j+t*7)%4===0){
       const m=u+.033,p=w+.019
       cloth([node(m,p,.013),node(m+.014,p+.009,.013),node(m+.009,p+.031,.013)],0xc7e3cc,'lit')
     }
     if(i!==2&&t%2===0)cloth([q[0],q[1],node(v,w+.004,.007),node(u,w+.004,.007)],0xb4e1cc)
     if(i!==2&&j%2===0)cloth([q[0],node(u+.004,w,.008),node(u+.004,h,.008),q[3]],0x558f8f)
     if(patch&&(j===4||t===7)){
       const p=node(v,w,.023),s=j===4?node(v,h,.023):node(u,w,.023)
       bar(p,s,.018,bronze,4)
       bar([p[0]-.085,p[1]-.046,p[2]],[p[0]+.08,p[1]+.07,p[2]+.063],.019,red,5)
     }
   }
   if(i===2)for(const [u,t] of [[5,5],[6,8],[7,9],[9,9],[8,14],[10,14]]){
     const p=node(u/cols,t/rows),q=node((u+.62)/cols,t/rows),r=node((u+.8)/cols,(t-1.37)/rows,.18)
     cloth([p,q,r],0xa4c9c6)
     bar(p,[r[0]-.065,r[1]-.28,r[2]],.018,bronze,5)
   }
   for(const u of [0,1])for(let j=0;j<rows;j++){
     bar(node(u,j/rows),node(u,(j+1)/rows),.031,brass,5)
     if(j%3===1)bar(node(u,j/rows),[u?b+.12:a-.12,arm(.06+.71*j/rows)[0],arm(.06+.71*j/rows)[1]],.029,bronze,5)
   }
 }
 if(!k)return
 for(const x of [-11.04,-6.54])vine(x,10.57,3.48,.71,x===-11.04?2.1:1.68)
 // A bolted common drain runs to the low elbow on the right.
 bar([-11.09,4.48,.17],[2.72,4.48,.17],.139,brass,10)
 for(const x of ribs)bar([x-.07,4.48,.17],[x+.07,4.48,.17],.184,bronze,10)
}

function cistern({k,solid,bar,face,block,box,vine}){
 const x=5.93,z=-5.13,r=3.74,H=6.18
 const polar=(a,y,w=r)=>[x+w*cos(a),y,z+w*sin(a)]
 // Thin chords follow the round foot so the stairs have clear headroom.
 if(solid){
   for(let j=0;j<32;j++){
     const v=-r+2*r*(j+.5)/32,w=sqrt(r*r-v*v)
     solid(...corners(x-w,x+w,-.38,H,z+v-r/32,z+v+r/32),step)
   }
   solid(...corners(x-.84,x+.84,H,H+1.43,z-.84,z+.84))
   solid(...corners(9.59,11.75,-.35,H,-5.84,-3.04),step)
   solid(...corners(8.64,11.75,H-.31,H+.032,-5.84,-3.04),step)
 }
 // A single walking plane stops the toes catching on adjacent treads.
 const flight=incline('z',Z-3.04,Z+6.98,Y+H,Y)
 for(let j=0;j<30;j++){
   const n=-3.04+.334*j,t=H-(j+1)*.20
   block(9.67,11.75,-.49,t,n,n+.334,j%3?sand:cast,'floor',flight)
   if(k&&j%5===0)box(9.68,11.74,t-.044,t-.02,n+.33,n+.35,gold)
 }
 if(k){
   box(9.59,11.75,-.42,H,-5.84,-3.04,cast,'wall')
   // The return face carries on the oxide band; a maintenance grille
   // and a bypass riser sit under the upper half of the flight.
   box(9.59,11.76,3.9,4.73,-5.864,-5.838,red,'wall')
   box(11.75,11.772,3.9,4.73,-5.86,-.794,red,'wall')
   box(11.748,11.793,1.17,2.95,-4.45,-1.25,ink)
   for(let j=0;j<8;j++)box(11.79,11.855,1.27+.206*j,1.374+.206*j,-4.38,-1.31,petrol)
   for(const x of [10.14,10.62]){
     bar([x,-.19,-6],[x,5.73,-6],.116,teal,8)
     for(const h of [.37,1.57,3.24,5.62]){
       bar([x,h,-6],[x,h+.122,-6],.144,brass,8)
       bar([x,h,-6],[x,h,-5.8],.073,iron)
     }
   }
   vine(11.77,5.97,-4.55,1.84,1.92,'z')
   vine(10.82,6.21,-5.87,1.21,2.55,'x',-1)
   box(8.64,11.75,H-.31,H+.032,-5.84,-3.04,cast,'floor')
   // The landing lip overlaps the outer skin of the cistern.
   for(const xx of [9.74,11.68]){
     const A=[xx,H+1.07,-3.04],B=[xx,1.25,6.98]
     bar(A,B,.07,brass)
     bar([xx,H+.53,-3.04],[xx,.71,6.98],.039,bronze)
     for(let i=0;i<=10;i++){
       const a=H-i*.60,b=-3.04+i*1.002
       bar([xx,a-.255,b],[xx,a+1.07,b],.059,brass)
       bar([xx,a-.26,b],[xx,a-.07,b],.094,bronze)
     }
   }
   for(const [a,b] of [[[11.68,-3.04],[11.68,-5.78]],[[11.68,-5.78],[9.48,-5.6]],[[9.74,-3.04],[8.77,-2.95]]]){
     for(const h of [.53,1.07])bar([a[0],H+h,a[1]],[b[0],H+h,b[1]],.059,brass)
     bar([b[0],H,b[1]],[b[0],H+1.07,b[1]],.062,bronze)
   }
 }
 if(solid){
   for(let j=0;j<10;j++)for(const xx of [9.74,11.68]){
     const a=H-j*.6,b=-3.04+j*1.002
     solid(...corners(xx-.06,xx+.06,a-.9,a+.94,b,b+1.002),{cameraPass:true})
   }
   for(const [l,h,n,s] of [[11.62,11.74,-5.83,-3.04],[9.49,11.68,-5.83,-5.7],[8.97,9.79,-3.11,-2.98]])
     solid(...corners(l,h,H,H+1.07,n,s),{cameraPass:true})
 }
 const ring=[[-.44,r-.06],[.63,r-.06,sand],[.71,r,cast],[3.76,r,chalk],[3.9,r,cast],
   [4.73,r,red],[5.69,r,chalk],[5.75,r+.12,bronze],[6,r+.12,cast],[H,r,chalk]]
 for(let i=0;i<48;i++){
   const a=i*PI/24,b=(i+1)*PI/24
   // Break the handrail where the stairs meet the deck.
   if(i>=5&&i<47){
     const A=polar(a,H,r-.16),B=polar(b,H,r-.16)
     if(solid)solid(...corners(Math.min(A[0],B[0])-.05,Math.max(A[0],B[0])+.05,H,H+1.07,
       Math.min(A[2],B[2])-.05,Math.max(A[2],B[2])+.05),{cameraPass:true})
     if(k){
       for(const t of [.53,1.07])bar(polar(a,H+t,r-.16),polar(b,H+t,r-.16),.049,brass)
       if(i!==5&&i%3===2)bar(A,polar(a,H+1.07,r-.16),.063,bronze)
     }
   }
   if(!k)continue
   for(let j=1;j<ring.length;j++){
     const [y,w]=ring[j-1],[h,u,c]=ring[j]
     face([polar(a,y,w),polar(a,h,u),polar(b,h,u),polar(b,y,w)],k.mul(c,.95+.051*sin(i*15.55)),'wall')
   }
   face([polar(a,H),[x,H,z],polar(b,H)],cast,'floor')
   if(i%3===1){
     const u=a+.055
     face([polar(u,4.64,r+.011),polar(u-.043,4.74,r+.011),polar(u+.051,4.74,r+.011)],chalk)
   }
 }
 if(!k)return
 for(const [w,b,t,c] of [[.86,0,.17,ink],[.72,.17,1.19,petrol],[.86,1.19,1.42,brass],[.52,1.42,1.57,gold]])
   bar([x,H+b,z],[x,H+t,z],w,c,18)
 for(let j=0;j<7;j++)bar([x,H+.28+j*.12,z],[x,H+.322+j*.12,z],.753,iron,14)
 for(const a of [1.54,1.77]){
   const P=(h,w)=>polar(a,h,w)
   bar(P(.63,3.91),P(6.47,3.91),.121,brass,10)
   for(const h of [2.87,5.31,6.45])bar(P(h,3.91),P(h,3.38),.14,bronze,10)
   for(const h of [1.96,3.95,5.86])bar(P(h,3.91),P(h+.13,3.91),.153,gold,10)
   bar(P(6.45,3.38),P(6.18,3.38),.132,brass)
 }
 const run=[[2.72,4.48,.17],[3.29,4.48,.17],[3.6,4.59,.17],[3.88,4.89,.17],[4.16,5.02,.17],[5.26,5.02,.17],[5.26,5.02,-1.37]]
 for(let j=1;j<run.length;j++)bar(run[j-1],run[j],.185,teal,10)
 for(const a of run.slice(1,-1))bar([a[0],a[1]-.211,a[2]],[a[0],a[1]+.211,a[2]],.206,brass)
 vine(6.98,6.16,-1.39,1.15,2.36)
 vine(2.12,6.16,-5.63,1.44,2.36,'z',-1)
}

function gardens({k,block,box,bar,cloth,vine}){
 for(let i=0;i<3;i++){
   const n=-.88+i*2.53,y=2.89-i*.92,l=4.58+i*.3,r=9.3
   block(l,r,-.19,y,n,n+2.51,cast)
   if(!k)continue
   box(l-.07,r+.07,y-.16,y,n-.04,n+2.57,chalk,'wall')
   box(l+.11,r-.11,y,y+.022,n+.16,n+2.35,0x5f412f,'wall')
   for(let j=0;j<11;j++){
     const x=l+.41+(j%6)*(r-l-.69)/5,z=n+.54+Math.floor(j/6)*1.11
     const h=.69+.2*sin(i*3+j*1.24)
     for(let t=0;t<6;t++){
       const a=j*1.21+t*2.399,q=(u,b,d)=>[x+cos(a)*u+sin(a)*d,y+b*h,z+sin(a)*u-cos(a)*d]
       const c=[0x728c31,0x8eaa3a,0x4b783c,0x92ae51][(j+t)%4]
       cloth([q(0,0,0),q(.27,.65,-.145),q(.44,.85,0),q(.26,.45,.12)],c)
     }
     if((j+i)%3===0||i===0){
       const b=y+h*.79
       bar([x,y,z],[x,b+.28,z],.022,0x698434,5)
       bar([x,b-.076,z],[x,b+.14,z],.147,j%2?0xda4223:0xf4a02a,7)
       bar([x,b+.14,z],[x,b+.184,z],.061,0x7d922e,5)
     }
   }
   if(i<2)vine(i?7.36:8.53,y,n+2.56,1.01,1.1)
 }
}

// A single turned wall continues over each rolled rim and down the
// inside. The mouths stay open, with no overlapping cylinder end caps.
function standpipe({bar,face},scene){
 const spout=-.125,outlet=4.91
 for(const x of [spout,.525]){
   bar([x,1.01,4.47],[x,1.01,4.68],.16,bronze)
   bar([x,1.01,4.65],[x,1.01,outlet],.078,brass)
   bar([x,1.06,outlet],[x,.85,outlet],.082,gold)
   bar([x,.869,outlet],[x,.846,outlet],.091,brass,12)
   bar([x,.848,outlet],[x,.837,outlet],.05,ink,12)
   bar([x,1.045,4.68],[x,1.28,4.68],.037,bronze)
   bar([x-.14,1.26,4.68],[x+.14,1.26,4.68],.039,red,6)
 }
 function vessel(x,z,r,profile){
   const p=([h,w],i)=>[x+w*r*cos(PI*i/6),deck+h*r,z+w*r*sin(PI*i/6)]
   for(let j=1;j<profile.length;j++){
     const a=profile[j-1],b=profile[j]
     for(let i=0;i<12;i++)face([p(a,i),p(b,i),p(b,i+1),p(a,i+1)],b[2])
   }
   const bottom=profile.at(-1)
   face(Array.from({length:12},(_,i)=>p(bottom,-i)),bottom[3])
 }
 for(const [x,z,r] of [[1.89,4.36,.31],[1.31,4.86,.19]]){
   vessel(x,z,r,[[0,.92],[.16,1,iron],[1.85,1,steel],[1.89,1.067,iron],
     [2.08,1.067,iron],[2.15,.94,steel],[2.24,.67,steel],[2.49,.67,steel],
     [2.54,.73,iron],[2.63,.73,iron],[2.66,.58,0xcad2c8],[2.11,.58,iron,ink]])
   for(const a of [-1,1])bar([x+r*a,deck+1.91*r,z],[x+r*a,deck+3.13*r,z],.02,brass)
   bar([x-r,deck+3.13*r,z],[x+r,deck+3.13*r,z],.029,bronze)
 }
 // A reused sea-green bottle with a cream enamel band.
 vessel(spout,outlet,.143,[[0,.79],[.13,.98,ink],[.28,1,teal],
   [.61,1,petrol],[1.48,1,chalk],[1.62,1,red],[1.92,1,teal],
   [2.37,.51,0x6cbfb4],[2.77,.51,petrol],[2.81,.61,teal],
   [2.97,.61,teal],[3,.43,0xa8e0ca],[2.25,.43,ink,water]])
 if(!scene)return
 const drop=new T.Mesh(new T.IcosahedronGeometry(1,1),
   new T.MeshLambertMaterial({color:0xc9ffff,emissive:0x68c7db}))
 drop.name='Dew Court · leaky tap'
 drop.position.set(...point([spout,.837,outlet]))
 scene.add(drop)
 return (time,cam)=>{
   // The bead clings to the nozzle until it breaks free, then falls
   // under gravity through the neck. Leave a pause before it reforms.
   const age=time%1.08
   drop.visible=age<.897&&cam.position.distanceToSquared(drop.position)<27**2
   if(!drop.visible)return
   const grow=Math.min(1,age/.64),fall=Math.max(0,age-.64)
   const w=.028*Math.sqrt(grow),h=.043*grow
   drop.scale.set(w,h,w)
   drop.position.y=Y+.837-h*.85-4.905*fall*fall
 }
}

function fittings({k,box,bar,face,cloth,vine}){
 const pipe=(pts,r,c)=>{for(let i=1;i<pts.length;i++)bar(pts[i-1],pts[i],r,c)}
 // Rolled reveal and scattered patches of flaking oxide paint.
 const arch=[[-6.09,2.16],[-5.6,2.16],[-5.54,2.52],[-5.43,2.77],[-5.23,2.99],
   [-4.91,3.12],[-4.56,3.18],[-2.11,3.18],[-1.71,3.11],[-1.39,2.96],
   [-1.13,2.68],[-.94,2.22],[-.72,2.22],[-.72,3.68],[-6.09,3.68]]
 k.profile(arch.map(([x,y])=>[X+x,Y+y]),Z+3.32,Z+4.03,chalk,'wall')
 box(-11.53,4.43,3.63,3.76,4.43,4.48,bronze)
 for(let j=0;j<21;j++){
   const x=-11.47+.749*j
   box(x,x+.741,3.787,3.959,4.449,4.464,red,'wall')
   const y=3.86+.067*sin(j*8)
   face([[x+.15,y,4.475],[x+.44,y+.038,4.475],[x+.25,3.951,4.475]],j%5===3?bronze:chalk)
 }
 for(const [l,r,z,y] of [[-5.55,1.63,-4.76,3.53],[-.77,1.6,3.84,3.58],[1.65,3.98,-1.25,3.6]]){
   for(let x=l;x<r;x+=.226)box(x,x+.04,deck,y,z,z+.071,0x224644)
 }
 for(const [x,y,z] of [[-5.89,2.61,4.14],[1.24,2.72,4.21],[4.23,2.59,3.97]]){
   bar([x,y-.28,z],[x,3.68,z],.045,bronze)
   bar([x,y,z-.28],[x,y,z+.072],.342,brass,16)
   bar([x,y,z+.071],[x,y,z+.16],.295,lamp,16,'lamp')
   for(const d of [-1,1])bar([x+d*.139,y-.27,z+.168],[x+d*.139,y+.27,z+.168],.021,bronze)
   bar([x-.32,y,z+.174],[x+.32,y,z+.174],.025,bronze)
 }
 // Broken piping and a detached louvre panel in the disused bay.
 foreground(()=>{
   for(const x of [-11.21,-8.79,-5.83]){
     box(x-.245,x+.245,2.11,2.42,3.73,3.787,red,'wall')
     box(x-.27,x+.27,deck,.42,3.18,3.79,sand,'wall')
   }
   for(let j=0;j<14;j++){
     const p=j/13
     bar([-9.52,.28+p*1.3,.87-p*.68],[-8.5,.28+p*1.3,.87-p*.68],.057,j%4?teal:bronze,4)
   }
   for(const x of [-10.82,-10.32,-9.82]){
     pipe([[x,deck,-1.11],[x,2.07,-1.11],[x,2.24,-1.28],[x,2.24,-3.52],[x,2.09,-3.72],[x,.84,-3.72]],.128,bronze)
     bar([x,1.67,-1.11],[x,1.84,-1.11],.163,teal)
   }
   // Cartridge vessels, inspection glasses, pressure dials and manifold.
   for(const x of [-4.56,-3.18,-1.8]){
     for(const [y,h,r,c] of [[.38,.63,.42,iron],[.63,.72,.5,bronze],[.72,2.13,.515,chalk],
       [2.13,2.32,.535,brass],[2.32,2.41,.44,iron],[2.41,2.52,.33,bronze]]){
       bar([x,y,-3.59],[x,h,-3.59],r,c,16,'wall')
     }
     for(const y of [.93,1.88])bar([x,y,-3.59],[x,y+.06,-3.59],.54,brass,16)
     box(x-.21,x+.21,1.16,1.69,-3.117,-3.04,petrol)
     for(const h of [1.34,1.49])box(x-.11,x+.11,h,h+.048,-3.047,-3.018,h<1.4?lamp:0x76d6bc,'lit')
     bar([x,2.53,-3.51],[x,2.53,-3.04],.174,brass,12)
     bar([x,2.53,-3.05],[x,2.53,-3.015],.133,chalk,12)
     bar([x,2.53,-3],[x+.082,2.56,-3],.016,red)
     bar([x,2.42,-3.59],[x,3.02,-3.59],.094,bronze)
     bar([x,.55,-3.59],[x,.55,-2.83],.091,teal)
   }
   pipe([[-5.66,3.04,-3.59],[-1.04,3.04,-3.59],[-1.04,3.04,2.86],[-1.04,1.07,2.86]],.107,brass)
   bar([-5.63,.55,-2.81],[-.89,.55,-2.81],.094,teal)
 })
 for(const z of [-2.04,2.47]){
   box(-4.46,-2.39,3.46,3.62,z-.18,z+.18,ink)
   box(-4.31,-2.54,3.4,3.46,z-.12,z+.12,lamp,'lamp')
 }
 // Brass feed in the near reveal, left open to reach the bypass wheel.
 pipe([[-1.18,3.04,2.83],[-1.18,2.92,3.11],[-1.18,1.16,3.11],[-.93,1.06,3.11]],.105,teal)
 for(const y of [1.36,2.43,2.93])bar([-1.18,y,3.11],[-1.18,y+.081,3.11],.135,brass)
 bar([-1.18,1.89,3.11],[-1.18,1.89,3.42],.071,bronze)
 for(let i=0;i<10;i++){
   const p=j=>[-1.18+.274*sin(j*PI/5),1.89+.274*cos(j*PI/5),3.43]
   bar(p(i),p(i+1),.032,red,6)
   if(i%2===0)bar([-1.18,1.89,3.43],p(i),.026,red)
 }
 // Resurfaced counter and an old allocation placard.
 box(-.85,1.44,1.16,1.24,3.785,4.64,sand,'wall')
 // Keep the floor drain flush for hand carts. The bypass gauges look
 // onto it from the return beside the open doorway.
 box(-5.34,-1.22,deck,deck+.009,-2.12,-1.76,ink)
 for(let j=0;j<39;j++){
   const x=-5.31+j*.105
   box(x,x+.046,deck+.009,deck+.018,-2.116,-1.763,steel)
 }
 box(-1.054,-.974,.82,2.29,-.721,.84,bronze)
 box(-1.12,-1.046,.891,2.22,-.658,.773,iron)
 box(-1.138,-1.12,1.61,2.11,-.55,.63,0x255254)
 for(const z of [-.37,.03,.43]){
   bar([-1.126,1.86,z],[-1.16,1.86,z],.172,brass,12)
   bar([-1.16,1.86,z],[-1.175,1.86,z],.136,chalk,12)
   bar([-1.19,1.86,z],[-1.19,1.96,z+.096*sin(z*17)],.018,ink,4)
   bar([-1.111,1.39,z],[-1.141,1.39,z],.049,z>0?lamp:water,7,'lit')
   bar([-1.028,.81,z],[-1.028,deck,z],.041,brass)
 }
 for(let j=0;j<3;j++)box(-1.151,-1.117,1.03+j*.08,1.078+j*.08,-.47,.59,ink)
 // The same feed runs behind the room to the shutoff on the roof.
 for(const x of [-5.03,-4.55,-4.07]){
   bar([x,.13,-5.27],[x,4.36,-5.27],.126,teal)
   bar([x,4.36,-5.27],[x,4.36,-.536],.126,teal)
   bar([x,4.36,-.57],[x,4.66,-.138],.126,brass)
   for(const z of [-3.52,-1.15])box(x-.145,x+.145,4.14,4.42,z-.07,z+.07,bronze)
   for(const y of [1.12,2.88,4.29]){
     bar([x,y,-5.27],[x,y+.117,-5.27],.153,brass)
     bar([x,y,-5.26],[x,y,-5.02],.058,bronze)
   }
 }
 for(let i=0;i<16;i++){
   const x=-3.57+i*.32
   box(x,x+.048,deck,3.58,-5.124,-5.064,0x224644)
 }
 box(-2.84,.838,1.08,2.83,-5.18,-5.09,ink)
 for(let j=0;j<7;j++){
   const x=-2.79+j*.513
   box(x,x+.472,1.14,2.77,-5.194,-5.171,j%3?0x547473:0x475d67)
   box(x,x+.472,2.38,2.45,-5.218,-5.18,iron)
 }
 vine(-.26,4.14,-5.22,2.23,1.5,'x',-1)
 box(-.24,.6,1.69,2.72,3.84,3.948,bronze)
 box(-.19,.55,1.74,2.68,3.948,3.969,chalk)
 for(let i=0;i<5;i++){
   const y=2.51-i*.16
   box(-.11,i===0?.45:.2+.24*cos(i*4.12)**2,y,y+(i===0?.09:.054),3.965,3.984,i===0?red:ink)
 }
 for(const x of [-.91,1.54])box(x-.061,x+.061,deck,3.51,3.85,3.94,bronze)
 for(const h of [.48,1.05,1.62,2.19,2.76]){
   box(-5.58,-5.526,h,h+.12,1.24,3.6,bronze)
   box(-5.56,-5.48,h,h+.16,1.37,1.51,brass)
 }
 // Slatted drying shelf, patched sun shade and a line of towels.
 box(1.59,4.12,1.12,1.18,2.67,3.76,bronze)
 box(1.96,3.86,.34,.97,3.57,3.61,ink)
 for(let j=0;j<10;j++){const x=1.98+j*.19;box(x,x+.143,.36,.95,3.6,3.63,teal)}
 const canopy=(x,t)=>[x,3.51-t*.62-.071*sin(t*PI)+.041*sin(x*15),3.27+t*1.69]
 for(let j=0;j<14;j++)for(let t=0;t<3;t++){
   const x=1.57+j*.196,u=x+.196
   cloth([canopy(x,t/3),canopy(u,t/3),canopy(u,(t+1)/3),canopy(x,(t+1)/3)],j%4===0?0xf9cd70:gold,'wall')
 }
 // Set the struts inboard of the caged lamps and carry the overhang
 // on a separate front rod.
 for(const x of [1.83,3.69]){
   bar([x,3.64,3.29],[x,2.82,3.29],.052,bronze)
   bar([x,2.86,3.29],[x,2.86,4.96],.042,iron)
   bar([x,3.49,3.29],[x,2.86,4.62],.039,iron)
 }
 bar([1.57,2.86,4.96],[4.32,2.86,4.96],.042,bronze)
 bar([1.6,2.62,3.56],[4.23,2.62,3.56],.021,bronze)
 for(let j=0;j<3;j++){
   const x=1.78+j*.76,h=[.64,.94,.81][j],col=[0xffe0a3,red,0x9dc1b1][j]
   const p=(i,t)=>[x+i*.11,2.62-h*t+.04*t*sin(i),3.58+t*.16+.046*cos(i*1.96)]
   for(let i=0;i<5;i++)cloth([p(i,0),p(i,1),p(i+1,1),p(i+1,0)],k.mul(col,1+.13*cos(i*3)),'wall')
   for(const d of [.064,.491])bar([x+d,2.54,3.627],[x+d,2.71,3.627],.034,brass,4)
   bar([x+.3,1.18,3.12],[x+.3,1.43,3.12],.212,j===2?iron:steel)
 }
 for(const [x,z,w,h] of [[-10.95,4.51,1.09,1.61],[-8.62,4.51,1.14,2.11],
   [-6.44,4.52,1.62,1.27],[-5.24,4.51,.82,.73],[.19,4.53,1.12,1.34],[3.48,4.5,1.65,.87]])vine(x,4.17,z,w,h)
 vine(-11.56,4.15,.73,3.24,2.51,'z',-1)
}
