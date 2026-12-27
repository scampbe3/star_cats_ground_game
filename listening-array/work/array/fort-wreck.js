import {stripCollider} from './badlands.js'

const {cos,sin,PI,min,max}=Math
const iron=0x364044,ink=0x1c2729,steel=0x808b87,rust=0xa35431,cut=0xc2784a,
  oxide=0x713927,cream=0xe4d1a7,stone=0x897968
const scrap={step:true,loose:true,cameraPass:true}

// A piece of the original deck, specified by its exposed corners in
// the lower yard. Keep the same slope for footsteps on each slab.
function slab({solid,point,Y,X,Z,k,face},h,dx,dz,ring){
 const [x,z]=ring[0]
 const top=(u,v)=>h+dx*(u-x)+dz*(v-z)
 const hi=ring.map(([u,v])=>[u,top(u,v),v])
 const lo=hi.map(([u,y,v])=>[u,y-.32,v])
 if(solid){
   const H=max(...hi.map(p=>p[1]))
   stripCollider(solid,hi.map(point),Y-.09,Y+H,.28,
     {...(H<.69?scrap:{step:true}),incline:(u,v)=>Y+top(u-X,v-Z)})
 }
 if(!k)return
 for(let i=0;i<hi.length;i++){
   const j=(i+1)%hi.length
   face([lo[i],hi[i],hi[j],lo[j]],i%3?stone:0x73614d,'wall')
 }
 face(lo,stone,'wall')
 face(hi.reverse(),0xa3927b,'floor')
}

// Unroll the stripe and hoops along the tank's old axis. At each
// crease the two torn edges and the crush radius vary independently.
function shell({k,face,rod,solid,bounds},[x,y,z],yaw,tilt,angle,step,ribs){
 const c=cos(yaw),s=sin(yaw),C=cos(tilt),S=sin(tilt)
 function point(i,u,offset=0){
   const r=ribs[i][2]+offset,t=angle+i*step
   const v=r*cos(t),w=r*sin(t),d=C*u-S*w
   return [x+c*d+s*v,y+S*u+C*w,z+s*d-c*v]
 }
 for(let i=0;i<ribs.length-1;i++){
   const [l,r]=ribs[i],[L,R]=ribs[i+1]
   const panel=(u,v,U,V,col)=>{
     const a=point(i,u),b=point(i+1,U),p=point(i+1,V),q=point(i,v)
     face([a,b,p,q],col)
     face([q,p,b,a],i%3?0x392c26:0x492e22)
   }
   if(k){
     const paint=k.mul(rust,.87+.13*cos(i*3))
     panel(l,-.12,L,-.12,paint)
     panel(-.12,.27,-.12,.27,cream)
     panel(.27,r,.27,R,paint)
     rod(point(i,l),point(i+1,L),.043,cut)
     rod(point(i,r),point(i+1,R),.043,cut)
     for(const u of [-1.71,-.99,1.1,1.69]){
       if(u<max(l,L)||u>min(r,R))continue
       rod(point(i,u,.035),point(i+1,u,.035),.083,iron)
     }
   }
   // Short sections follow the fallen arc, leaving gaps between pieces.
   if(!solid)continue
   const n=Math.ceil(max(r-l,R-L)/.53)
   for(let j=0;j<n;j++){
     const a=point(i,l+(r-l)*(j+.5)/n),b=point(i+1,L+(R-L)*(j+.5)/n)
     const h=max(a[1],b[1])+.05
     if(h<.08)continue
     const dx=.06+Math.abs(c*C)*(r-l+R-L)/(4*n),dz=.06+Math.abs(s*C)*(r-l+R-L)/(4*n)
     solid(...bounds(min(a[0],b[0])-dx,max(a[0],b[0])+dx,-.09,h,
       min(a[2],b[2])-dz,max(a[2],b[2])+dz),h<.7?scrap:undefined)
   }
 }
 if(!k)return
 for(const i of [0,ribs.length-1])rod(point(i,ribs[i][0]),point(i,ribs[i][1]),.049,oxide)
}

// One side of the lid is buried in the sand. The missing wedge exposes
// the ragged plate below the inspection hatch.
function lid({k,rod,face,solid,bounds,point,Y,Z}){
 const x=-19.02,z=51.99,c=cos(.43),s=sin(.43)
 const p=(u,v,h=0)=>[x+u,.81+v*s+h*c,z+v*c-h*s]
 const edge=[1.68,1.23,1.89,2.02,1.19,1.48,.81,1.27,1.74,2.16,2.16,2.16,2.16,2.16,2.16,2.16]
 const ring=edge.map((r,i)=>p(r*cos(i*PI/8),r*sin(i*PI/8)))
 if(solid){
   const incline=(_,v)=>Y+.855+(v-z-Z)*s/c
   const rim=ring.map(point)
   stripCollider(solid,rim,Y-.06,max(...rim.map(p=>p[1]))+.06,.19,{step:true,incline})
   solid(...bounds(x-.57,x+.57,.4,1.31,z-.62,z+.51),{step:true,incline:(u,v)=>incline(u,v)+.16})
 }
 if(!k)return
 for(let i=0;i<edge.length;i++){
   const j=(i+1)%edge.length,a=ring[i],b=ring[j]
   face([p(0,0),b,a],i%4?steel:0x747c77)
   face([p(0,0),a,b],ink)
   rod(a,b,i>=9?.121:.049,i>=9?iron:oxide,6)
   if(i%4===1)rod(p(0,0),a,.04,iron)
 }
 rod(p(0,0,-.04),p(0,0,.14),.69,ink,12)
 rod(p(0,0,.14),p(0,0,.2),.54,iron,12)
 for(let i=0;i<8;i++){
   const u=.61*cos(i*PI/4),v=.61*sin(i*PI/4)
   rod(p(u,v,.1),p(u,v,.18),.041,steel,6)
 }
}

export function wreckedTank(a){
 const {k,block,rod,wire,yardShadows}=a
 k?.group('plainFort')
 yardShadows.push([-16,54,5.68,3.61],[-18.83,52,3.1,2.55],[-12.6,53.7,2.31,3.02],
   [-15.1,51.3,3.6,1.47,.38],[-12.44,51.42,2.3,.79,-.32],[-19.48,54.51,2.11,.7,-.19],
   [-16.26,50.29,2.18,1.25,.29],[-11.42,52.83,1.3,.7,-.89],[-13.67,55.58,2.2,1.3])
 // Four sheared leg ends mark the old footprint.
 for(const [x,z,h] of [[-17.63,52.49,1.23],[-14.37,52.49,.51],[-17.63,55.88,1.61],[-14.37,55.88,.68]]){
   block(x-.27,x+.27,-.1,.19,z-.26,z+.26,stone,'wall',scrap)
   block(x-.16,x+.16,.17,h,z-.16,z+.16,iron,'iron',h<.7?scrap:undefined)
 }
 slab(a,.26,.02,.24,[[-18.71,51.51],[-17.66,51.09],[-15.53,52.11],[-15.89,53.9],
   [-17.4,54.91],[-18.85,54.57]])
 slab(a,.28,-.04,.31,[[-15.43,51.68],[-13.15,51.49],[-12.83,52.83],[-13.81,53.75],
   [-14.77,53.61],[-15.27,52.59]])
 slab(a,.95,-.17,-.07,[[-18.63,55.07],[-16.42,53.07],[-14.95,54.14],[-15.47,56.45],
   [-18.24,56.45]])
 slab(a,.65,-.21,-.08,[[-14.42,54.03],[-12.58,53.09],[-11.88,54.2],[-11.96,55.43],
   [-13.71,55.93],[-14.63,55.17]])
 slab(a,.26,-.073,.16,[[-15.77,50.29],[-14.9,49.92],[-13.86,51.24],[-15.44,51.39]])
 shell(a,[-17.08,.61,54.11],.57,-.52,-.48,.31,[
   [-1.4,.78,1.93],[-1.81,1.63,2.03],[-1.18,1.22,2.07],[-1.87,1.85,2.13],
   [-1.86,1.85,1.82],[-1.85,1.34,2.02],[-1.31,1.87,1.84],[-1.78,.72,1.98],
   [-.65,1.36,1.72],[-1.12,.83,1.93],[-.48,.45,1.56]])
 shell(a,[-14.22,.01,54.34],1.82,.51,-.19,.3,[
   [-1.36,1.58,2.09],[-1.62,1.84,2.2],[-1.83,1.83,1.99],[-1.48,.57,2.06],
   [-.56,1.37,1.69],[-1.35,1.04,1.88],[-.42,.48,1.51]])
 shell(a,[-16.22,-1.05,50.13],.08,-.04,.86,.31,[
   [-.34,.48,1.04],[-.83,.81,1.15],[-1.23,.41,1.24],[-.72,1.16,1.36],[-.31,.73,1.14],[-.55,1.31,1.03]])
 lid(a)
 // Bent uprights, torn cross-braces and exposed reinforcing bars.
 const bent=(r,tint,...ps)=>{
   for(let i=1;i<ps.length;i++){
     const start=ps[i-1],end=ps[i]
     rod(start,end,r,tint,r>.23?8:4)
     if(!a.solid||r<.12)continue
     const [x,y,z]=start,[u,h,v]=end
     const n=Math.ceil(Math.hypot(u-x,v-z)/.39)
     for(let j=0;j<n;j++){
       const t=(j+.5)/n,X=x+(u-x)*t,Z=z+(v-z)*t,H=y+(h-y)*t+r
       a.solid(...a.bounds(X-r,X+r,-.05,H,Z-r,Z+r),H<.82?scrap:{cameraPass:true})
     }
   }
 }
 bent(.213,iron,[-17.63,1.53,55.88],[-17.22,1.93,55.71],[-15.42,1.1,55.27])
 bent(.206,iron,[-14.37,.45,52.49],[-13.69,.71,51.71],[-11.34,.14,51.05])
 bent(.129,rust,[-17.63,.31,55.88],[-15.62,1.63,55.76],[-14.38,.64,55.88])
 bent(.128,rust,[-14.37,.33,52.49],[-16.01,.91,51.57],[-17.63,1.19,52.49])
 bent(.137,rust,[-17.63,.41,52.49],[-16.32,1.16,51.69],[-15.36,.94,51.06],[-14.19,.05,49.97])
 bent(.242,steel,[-20.29,.24,54.57],[-18.12,.73,54.15])
 if(!k)return
 // The hoops have sprung away from the crushed shell.
 bent(.083,iron,[-12.59,1.24,55.35],[-11.81,1.23,55.15],[-11.27,.81,54.87],
   [-11.13,.2,54.26],[-11.28,.06,53.81],[-11.79,.045,53.36])
 bent(.077,iron,[-14.85,.87,53.26],[-14.48,1.42,52.28],[-13.64,.89,52.14],
   [-13.02,.33,52.22],[-12.73,.05,52.58])
 bent(.081,iron,[-18.76,.045,50.07],[-18.31,.089,49.47],[-17.67,.052,49.12],[-17.04,.06,49.08])
 for(const x of [-14.44,-14.04,-13.64])
   bent(.036,oxide,[x,.19,51.89],[x+.08,.14,51.23],[x+.36,.037,50.95])
 // Loose inter-tank coupling and the cable pulled off the old roof.
 rod([-20.41,.21,54.6],[-20.21,.26,54.56],.349,iron,10)
 rod([-20.43,.2,54.605],[-20.39,.21,54.6],.18,ink,10)
 wire([-20.29,.24,54.57],[-18.1,.7,55.46],.29,.04)
 wire([-18.1,.7,55.46],[-17.62,1.61,55.88],.33,.04)
}
