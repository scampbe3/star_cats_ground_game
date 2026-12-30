import {contacts} from './contact-shade.js'
import {foreground} from './foreground.js'

const {cos,sin,PI}=Math
const timber=0xa96439, oak=0xc5844e, warm=0xc67942, end=0xe2a763, dark=0x603521
const brass=0xe9ab55, copper=0x9f5735, thread=0xffb623, flax=0xc0b871, cord=0x92955e

// East end of the lamp gallery, safely outside both stair flights. The
// fallen hem is soft enough to walk over; only the easel has a footprint.
export function mending(solid,k,scene){
 foreground(()=>{
   const x=-157.45,z=-208.94,base=4
   const p=(u,h,d)=>[x-u,base+h,z-d]
   const block=(u,h,d,w,top,l)=>solid?.(x-u-w/2,x-u+w/2,base+h,base+top,z-d-l/2,z-d+l/2)
   block(0,0,.07,2.46,1.87,1.1)
   block(-2.17,0,.13,.85,.62,.81)
   block(-2.29,.62,-.23,.79,1.38,.42)
   block(-1.66,0,1.19,.84,.61,.84)
   if(!k)return
   contacts(scene,'Lantern Court · net and trestles',[
     [x,4.005,z,1.83,1.16,.51],[x,4.005,z-1.17,1.52,.81,.47],
     [x+2.17,4.005,z-.13,.83,.72,.59],[x+1.66,4.005,z-1.19,.64,.56,.69]
   ])
   const {beam,line,face,mul}=k
   const rod=(a,b,r,c,s=5)=>beam(p(...a),p(...b),r,c,'wall',s,true)
   const wrap=(pts,r,c,s=4)=>line(pts.map(a=>p(...a)),r,c,'iron',s)

   // Anchor both side braces on ferruled feet. A pegged spar on the
   // front pair lets the hung lines pull a little forward of the trestle.
   for(const side of [-1,1]){
     const u=side*1.16
     for(const d of [-.49,.61]){
       const pt=t=>[u,.014+1.785*t,d*(1-t)]
       rod(pt(0),pt(1),.094,timber,4)
       for(const t of [.01,.63,.88])rod(pt(t),pt(t+.043),.101,t===.01?dark:copper,4)
     }
     rod([u,.42,-.37],[u,.42,.48],.043,dark,4)
     rod([u-.094,1.72,.025],[u+.094,1.72,.025],.055,brass,7)
   }
   rod([-1.23,.31,-.41],[1.23,.31,-.41],.076,dark,4)
   rod([-1.34,1.79,.03],[1.34,1.79,.03],.082,oak,10)
   for(const s of [-1,1]){
     rod([s*1.26,1.79,.03],[s*1.33,1.79,.03],.091,brass,10)
     rod([s*1.33,1.79,.03],[s*1.35,1.79,.03],.065,dark,8)
   }

   // Half-diamond courses meet on the same warped lattice. Below the
   // foot of the frame the warp changes direction and pools in folds.
   const cols=11,rows=23
   function knot(i,j){
     const u=i/cols,t=Math.min(j/14,1)
     const bow=sin(PI*u),ripple=sin(11*u+t*3.8)
     let h=1.79-1.68*t-.16*bow*sin(PI*t)-.058*bow*t
     let d=.107+.61*t*t+.062*ripple*t-.044*bow*sin(PI*t)
     if(j>14){
       const f=(j-14)/(rows-14)
       h=.023+.023*(1-f)+(.157+.04*cos(u*7))*sin(PI*f)*sin(7.8*f+u*2)**2
       d+=f*(.95+.105*sin(7*u)+.08*ripple)
     }
     return [2.1*(u-.5)+.066*t*ripple+.08*t*t,h,d]
   }
   for(let i=0;i<=cols;i++){
     const u=knot(i,0)[0]
     wrap([[u,1.76,-.018],[u,1.86,-.023],[u,1.89,.061],[u,1.84,.118],knot(i,0)],.022,i%3?flax:brass)
   }
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
     const a=knot(i,j),b=knot(i+1,j),c=knot(i+1,j+1),d=knot(i,j+1)
     // A few bright replacement strands identify the last repair.
     const tint=i<3&&j>=5&&j<10?0xd6a12f:(i*3+j*5)%7<3?cord:0x72794d
     wrap([a,c],.0145,tint)
     wrap([b,d],.0145,mul(tint,1.26))
     if(i===0)wrap([a,d],.025,flax)
     if(i===cols-1)wrap([b,c],.025,flax)
     if(j===rows-1)wrap([d,c],.025,flax)
   }
   // Yellow tape bow on the opposite edge.
   const [u,h,d]=knot(cols,4)
   for(const s of [-1,1]){
     wrap([[u,h,d],[u+s*.117,h+.084,d+.02],[u+s*.18,h+.067,d+.03],
       [u+s*.139,h+.008,d+.043],[u,h,d+.037],[u+s*.084,h-.21+s*.037,d+.092]],.024,thread)
   }

   // A slightly turned slatted chair. The seat and top rail use local
   // coordinates so their corners sit cleanly on all four uprights.
   const A=.32
   const chair=(u,y,d)=>p(-2.17+u*cos(A)+d*sin(A),y,.13-u*sin(A)+d*cos(A))
   const board=(l,r,b,t,n,s,col)=>{
     const a=chair(l,b,n),B=chair(r,b,n),c=chair(r,t,n),d=chair(l,t,n)
     const e=chair(l,b,s),f=chair(r,b,s),g=chair(r,t,s),h=chair(l,t,s)
     for(const q of [[e,f,g,h],[B,a,d,c],[f,B,c,g],[a,e,h,d],[h,g,c,d],[a,B,f,e]])face(q,col,'wall')
   }
   for(const s of [-1,1]){
     for(const t of [-1,1])beam(chair(.34*s,.013,.34*t),chair(.305*s,.53,.29*t),.071,timber,'wall',4,true)
     beam(chair(.32*s,.223,-.33),chair(.32*s,.223,.33),.04,dark,'wall')
     beam(chair(.308*s,.52,-.29),chair(.308*s,1.37,-.413),.068,timber,'wall',4,true)
   }
   board(-.367,.367,.421,.52,-.34,.34,dark)
   for(let j=0;j<4;j++)board(-.417,.417,.508,.584,-.41+j*.208,-.21+j*.208,j%2?oak:warm)
   board(-.39,.39,.77,.883,-.39,-.305,timber)
   board(-.438,.438,1.073,1.363,-.448,-.338,warm)
   for(const s of [-1,1])for(const y of [1.135,1.29])
     beam(chair(.31*s,y,-.34),chair(.31*s,y,-.326),.022,brass,'iron',6,true)

   // Three-legged low stool, wound spool, shuttle with a hollow eye.
   const post=(y,Y,r,c,u=-1.66,d=1.19)=>rod([u,y,d],[u,Y,d],r,c,14)
   for(let j=0;j<3;j++){
     const point=(i,r,y)=>[-1.66+r*sin(i*PI*2/3),y,1.19+r*cos(i*PI*2/3)]
     rod(point(j,.356,.008),point(j,.235,.537),.069,timber,4)
     rod(point(j,.315,.17),point(j+1,.315,.17),.034,dark,4)
   }
   post(.473,.533,.41,timber)
   post(.533,.592,.429,oak)
   for(const h of [.592,.934])post(h,h+.032,.153,warm,-1.79,1.14)
   post(.62,.94,.116,thread,-1.79,1.14)
   for(let j=0;j<7;j++)post(.638+j*.04,.655+j*.04,.12,j%3?0xf39929:0xffce62,-1.79,1.14)
   post(.966,.977,.042,dark,-1.79,1.14)
   wrap([[-1.69,.79,1.15],[-1.53,.71,1.04],[-1.33,.727,.85],[-1.12,.861,.51],knot(0,6)],.017,thread)
   const eye=(a,b)=>[-1.5+a*.54+b*.84,.617+a*.043,1.28-a*.84+b*.54]
   wrap([eye(-.265,0),eye(-.124,.066),eye(.118,.071),eye(.264,0),eye(.12,-.076),eye(-.115,-.067),eye(-.265,0)],.027,end)
   wrap([eye(-.211,0),eye(.086,0)],.018,brass)
 })
}
