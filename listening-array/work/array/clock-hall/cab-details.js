import {fixture} from './fixtures.js'
import {spall} from '../spall.js'
import {hallY} from './levels.js'

const iron=0x293439,dark=0x151f22,brass=0xbe884a,edge=0xe3bd78,steel=0x798686
const teal=0x366369,rust=0x925234,red=0xae3c2b,floor=hallY+.06

export function cabDetails(k){
 const {slab,beam,line}=k
 const box=(...a)=>slab(...a,'iron')
 // The pressed panels wrap around the car and stop at the door reveals.
 function wall(x,z,dx,dz,count){
   const at=(u,y,d)=>[x+dx*u-dz*d,y,z+dz*u+dx*d]
   const w=Math.hypot(dx,dz)
   dx/=w;dz/=w
   function panel(a,b,y,Y,d,D,c){
     const [l,,n]=at(a,y,d),[r,,s]=at(b,Y,D)
     box(Math.min(l,r),Math.max(l,r),y,Y,Math.min(n,s),Math.max(n,s),c)
   }
   panel(.03,w-.03,floor,1.78,0,.064,iron)
   panel(.07,w-.07,1.69,1.735,.064,.078,brass)
   panel(.03,w-.03,4.41,4.82,0,.07,iron)
   for(let i=0;i<3;i++)panel(.08,w-.08,4.49+.1*i,4.526+.1*i,.07,.095,i===0?brass:steel)
   for(let i=0;i<count;i++){
     const l=i*w/count+.04,r=(i+1)*w/count-.04
     panel(l,r,1.8,4.38,0,.041,i%2?0x4d7375:teal)
     panel(l,r,2.27,2.46,.041,.05,0x7a3930)
     panel(l,r,2.47,2.51,.041,.054,edge)
     line([[l+.085,2.66],[l+.085,4.01],[l+.27,4.2],[r-.27,4.2],[r-.085,4.01],[r-.085,2.66]]
       .map(([u,y])=>at(u,y,.057)),.024,steel,'iron')
   }
 }
 wall(-20.58,-63.34,0,-7.12,6)
 wall(-20.58,-70.46,4.58,0,4)
 wall(-16,-63.34,-4.58,0,4)
 wall(-16,-67.49,0,4.15,3)
 fixture(k,[-20.52,3.51,-68.68],'east',1.48,'stripped')
 fixture(k,[-18.29,3.51,-63.4],'north',1.48,'cracked')

 // One handrail mount pulled out of the casing with the falling hatch.
 for(const z of [-69.94,-68.93,-66.16,-64.1]){
   beam([-20.54,2.61,z],[-20.46,2.61,z],.105,iron,'iron',8,true)
   beam([-20.46,2.61,z],[-20.28,2.61,z],.041,brass,'iron',6)
 }
 line([[-20.28,2.61,-70.32],[-20.28,2.61,-68.93],[-20.16,2.43,-68.54],[-20.06,2.18,-68.09]],.057,edge,'iron',8)
 line([[-20.36,2.36,-67.81],[-20.28,2.61,-66.16],[-20.28,2.61,-63.55]],.057,brass,'iron',8)
 // Two call buttons and a recessed red stop below the speaker slots.
 box(-16.12,-16.04,2.03,3.64,-67.33,-66.86,iron)
 box(-16.145,-16.12,2.09,3.58,-67.28,-66.91,steel)
 for(let i=0;i<5;i++)box(-16.16,-16.145,3.19+i*.067,3.221+i*.067,-67.22,-66.97,dark)
 for(const h of [2.3,2.67,2.94]){
   beam([-16.14,h,-67.095],[-16.18,h,-67.095],.107,brass,'iron',10,true)
   beam([-16.18,h,-67.095],[-16.21,h,-67.095],.076,h<2.5?red:dark,'iron',10,true)
 }
 fallenHatch(k)
 debris(k)
}

function fallenHatch({beam,line,face}){
 // The hinge end buckled over a block of concrete. Carry the same crease
 // through the skin, rim and edge of the recessed centre panel.
 const fold=-.48
 function at(u,v,h){
   const bent=Math.max(0,fold-v),t=.947*v+.46*bent
   return [-19.47+.975*t+.222*u,floor+.32*(.8-v)+.55*bent+h,-68.3-.222*t+.975*u]
 }
 const patch=(pts,c)=>face(pts.map(p=>at(...p)),c,'iron')
 const plate=(a,b,v,V,h,c)=>patch([[a,v,h],[b,v,h],[b,V,h],[a,V,h]],c)
 for(const [v,V] of [[-.8,fold],[fold,.8]]){
   plate(-.85,.85,v,V,.093,steel)
   plate(-.85,.85,V,v,0,iron)
   plate(-.77,.77,Math.max(v,-.725),Math.min(V,.725),.102,dark)
   plate(-.69,.69,Math.max(v,-.64),Math.min(V,.46),.111,teal)
   for(const s of [-1,1]){
     const u=s*.85,a=s>0?v:V,b=s>0?V:v
     patch([[u,a,0],[u,b,0],[u,b,.093],[u,a,.093]],iron)
   }
 }
 for(const s of [-1,1]){
   const v=s*.8,u=s*.48
   patch([[s*.85,v,0],[-s*.85,v,0],[-s*.85,v,.093],[s*.85,v,.093]],iron)
   beam(at(u-.15,-.78,.1),at(u+.15,-.78,s<0?.1:.19),.062,rust,'iron',8,true)
   for(const t of [-1,1])beam(at(s*.8,t*.73,.092),at(s*.8,t*.73,.124),.033,edge,'iron',6,true)
 }
 for(let i=0;i<7;i++){
   const a=-.74+i*.2
   patch([[a,.49,.113],[a+.104,.49,.113],[a+.25,.702,.113],[a+.146,.702,.113]],0xf1b94b)
 }
 plate(-.335,.335,-.14,.16,.12,iron)
 line([[-.22,0,.12],[-.22,0,.237],[.22,0,.237],[.22,0,.12]].map(p=>at(...p)),.044,edge,'iron',7)
}

function debris(k){
 // The larger slabs landed along the sides of the escape route.
 for(const [x,z,r,h] of [[-20,-68.1,.47,.61],[-19.95,-68.86,.38,.49],[-19.59,-69.47,.36,.26],
   [-18.93,-67.16,.24,.15],[-16.52,-67.69,.38,.32],[-16.79,-67.31,.27,.16],
   [-15.83,-67.78,.26,.14],[-15.1,-69.38,.24,.19],[-14.41,-67.75,.31,.26],[-13.72,-67.54,.31,.23],
   [-14.01,-67.36,.46,.41],[-13.37,-67.87,.27,.15],[-13.69,-69.62,.33,.23],[-14.21,-69.78,.38,.34],
   [-19.64,-65.04,.37,.23],[-19.93,-64.59,.45,.4],[-16.65,-65.44,.28,.22]]){
   const y=x< -16?floor:x< -14.16?hallY+.07:hallY
   const angle=97*z+53*x,c=Math.cos(angle),s=Math.sin(angle)
   const at=(a,b,t)=>[x+r*(a*c-b*s-.17*t),y-.012+h*t,z+r*(b*c+a*s)]
   const base=[at(-1,-.4,0),at(-.71,.8,0),at(.87,.58,0),at(.79,-.76,0)]
   const cap=[at(-.6,-.27,.85),at(-.36,.65,1),at(.89,.45,.58),at(.72,-.52,.31)]
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     k.face([base[i],base[j],cap[j],cap[i]],i%2?0x90806e:0x76695c)
   }
   k.face(cap,h>.3?0xb29e82:0xd4c4a7)
 }
 spall(k,-19.32,floor,-68.36,.82,1.95,34,.23)
 spall(k,-16.73,floor,-67.36,.67,.88,26,.21)
 spall(k,-17.46,floor,-69.75,1.34,.54,21,.19)
 spall(k,-19.37,floor,-64.97,.95,1.26,36,.27)
 spall(k,-16.94,floor,-65.31,.74,1.19,24,.21)
 for(const d of [-1,1]){
   spall(k,-15.1,hallY+.07,-68.6+.77*d,.91,.33,21,.16)
   spall(k,-13.55,hallY,-68.6+1.05*d,.91,.7,33,.22)
 }
 k.line([[-14.33,1.53,-67.48],[-13.81,1.66,-67.27],[-13.56,1.44,-67.22],[-13.08,1.42,-67.64]],.043,rust,'iron',6)
 k.line([[-13.78,1.47,-69.55],[-13.46,1.45,-69.51],[-13.16,1.43,-69.19]],.038,steel,'iron',5)
 spall(k,-15.03,hallY+.07,-68.6,.78,.51,13,.054)
 spall(k,-17.14,floor,-68.46,.94,.65,12,.059)
}
