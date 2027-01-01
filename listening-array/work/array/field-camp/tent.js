// The old tent flies now line the dugouts. Leave the uprights and the
// end of every transverse beam visible through the gaps between panels.
import {random} from './kit.js'
const {sin,cos,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const web=0x6c4933,thread=0xd3b583,clamp=0x92806d
const teal=0x3d5856,sand=0xb49369,repair=0xb25c32

function lining(k,at,tint,patched,rand,back=false){
 const start=rand()*6,scallop=.035+rand()*.09
 const fold=(u,v)=>.041*sin(u*19+v*1.3+start)+.044*sin(v*PI)
 const p=(u,v,d=0)=>at(u,2.214-1.91*v-scallop*sin(u*PI)-.063*v*sin(u*13+start),fold(u,v)+d)
 // A patch is sewn into the same mesh as the lining. Offset the
 // replacement panel's corners and leave several stitches missing.
 const patch=tint===sand?teal:rand()<.5?sand:repair
 const i0=rand()<.5?1:3,j0=rand()<.5?1:3
 const q=(i,j)=>p(i/6+.022*sin(j*1.4)*sin(i*PI/6),j/6+.026*sin(i*1.8)*sin(j*PI/6))
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   const cloth=patched&&i>=i0&&i<i0+2&&j>=j0&&j<j0+2?patch:tint
   k.face([q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)],cloth,'cloth')
 }
 if(patched)for(const i of [i0,i0+2])for(let j=j0;j<j0+2;j++)for(const f of [.18,.5,.82]){
   if(rand()<.08)continue
   const a=lerp(q(i,j),q(i,j+1),f)
   const b=lerp(q(i-1,j),q(i-1,j+1),f+.055)
   const c=lerp(q(i+1,j),q(i+1,j+1),f-.055)
   k.rod(lerp(a,b,.12),lerp(a,c,.12),.012,thread,4,'cloth')
 }
 for(let j=0;j<6;j++)for(const v of [0,1]){
   const a=p(j/6,v),b=p((j+1)/6,v)
   k.rod(a,b,v?.014:.024,v?web:0x493830,5,'cloth')
   if(!v&&j%2===0)k.rod(a,at(j/6,2.309,back?-.16:-.39),.022,clamp,5)
 }
}

function curtain(k,side,command,rand){
 // Pleats spread at the header, pinch under a webbing tie, and hang
 // free again below. The dish side is pulled tight to the post.
 const tight=command&&side<0
 const edges=tight?[2.93,2.97,2.91,2.9]:[command?1.76:1.87,2.63,2.39,2.23]
 const fabric=[0x506761,teal,sand]
 const folds=[]
 for(let i=0;i<=12;i++){
   const u=i/12
   const points=edges.map((x,j)=>{
     const z=-.205+.069*cos(i*2.87+j*.2)+.056*sin(PI*u)
     const y=[2.29,1.04,.54,.139+.087*rand()][j]
     return [side*mix(x,3.04,u),y,z]
   })
   folds.push(points)
   if(!i)continue
   const prev=folds[i-1]
   for(let j=1;j<points.length;j++){
     const color=i<3?fabric[2]:fabric[i%2]
     k.face([prev[j-1],points[j-1],points[j],prev[j]],color,'cloth')
   }
   const tip=points.at(-1)
   k.rod(prev.at(-1),tip,.012,web,5,'cloth')
   if(i%3===0)k.rod(points[0],[points[0][0],2.37,-.05],.02,clamp,5)
 }
 if(!tight){
   k.box(2.85*side,1.04,-.09,.54,.117,.055,web,'cloth')
   k.box(2.743*side,1.04,-.055,.086,.142,.043,clamp)
   k.rod([2.67*side,1.05,-.087],[2.55*side,.78,-.036],.034,sand,4,'cloth')
 }
}

// A faded fly is pinned under the roof boards. A few dropped stitches,
// shallow nicks in the free edge and short tie cords break up the hem.
function fly(k,command,rand){
 const columns=30,edge=[]
 for(let i=0;i<=columns;i++){
   const t=i/columns,x=(t-.5)*6.04,ripple=.033*sin(i*1.58)
   const sag=sin(PI*t)**2
   const y=2.36-(command?.126:.199)*sag+ripple
   const end=.24+.086*sin(i*.41)
   const hem=[x,y-.035-rand()*.075,end]
   const row=[[x,2.5,-.03],[x,2.43+.6*ripple,.126],[x,y,end+.027],hem]
   edge.push(row)
   if(!i)continue
   const prev=edge[i-1]
   for(let j=0;j<3;j++){
     const patch=i>=5&&i<=8&&j>0||i>=22&&i<=24&&j===1
     const faded=command?0x71583e:0x425e5b
     k.face([prev[j],row[j],row[j+1],prev[j+1]],patch?i<9?sand:repair:j===2?0x4d4636:faded,'cloth')
   }
   if(i%4===1)k.rod(hem,[x+.024,hem[1]-.093,hem[2]-.026],.009,web,4,'cloth')
   if(i===4||i===8)for(let a=.12;a<1;a+=.23){
     const p=lerp(row[1],row[2],a)
     k.rod([p[0]-.04,p[1],p[2]+.01],[p[0]+.04,p[1]-.02,p[2]+.01],.009,thread,4,'cloth')
   }
 }
}

export function tent(k,kind='bunk'){
 const command=kind==='command',rand=random(command?52:373)
 fly(k,command,rand)
 const tones=command?[0x86503a,teal,0x7f714e,0x624338]:[teal,0x596c61,sand,0x455955]
 for(const s of [-1,1]){
   curtain(k,s,command,rand)
   for(let j=0;j<4;j++){
     if(command&&s===1&&j===2||!command&&s===-1&&j===1)continue
     const at=(u,y,d)=>[s*(2.984-d),y,-.185-j*1.81-1.65*u]
     const i=j+(s===1?1:0)
     lining(k,at,tones[i%4],i%2===0,rand)
   }
 }
 for(let j=0;j<3;j++){
   if(command&&j===2)continue
   const at=(u,y,d)=>[-2.87+j*1.94+1.86*u,y,-7.16+d]
   lining(k,at,tones[(j+1)%4],j!==1,rand,true)
 }
}
