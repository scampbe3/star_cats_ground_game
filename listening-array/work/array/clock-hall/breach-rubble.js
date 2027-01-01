import {ground} from '../heights.js'
import {hallY} from './levels.js'

const {cos,sin,PI}=Math
const rock=[0xa99a88,0xc2b5a0,0xcebea6,0x8e8071,0xb4a38e,0x756656]
const ink=0x214548,reed=0x844328,paint=0xb63c28

// The fallen slabs straddle the hall lip. Ground outside falls quite
// steeply under the grass, so bury each toe in the local terrain.
const height=(x,z)=>x>5||z>0?ground(x,z):hallY
export function looseChip(k,rnd,y,x,z,r,h,a,c){
 const depth=.43+.48*rnd(),lean=rnd()-.28
 const pts=[[-.98,-.51],[-.7,.65],[.36,.83],[1,.18],[.66,-.8]].map(([u,v])=>{
   const d=u*r,w=v*depth*r,X=x+d*cos(a)-w*sin(a),Z=z+d*sin(a)+w*cos(a)
   return [X,(y??height(X,Z))+h*(.68+lean*u+.16*v),Z]
 })
 const toe=pts.map(([u,,v])=>{
   const X=x+(u-x)*1.12,Z=z+(v-z)*1.12
   return [X,(y??height(X,Z))-.018,Z]
 })
 k.face(pts,c,'wall')
 for(let i=0;i<pts.length;i++){
   const j=(i+1)%pts.length
   k.face([toe[i],toe[j],pts[j],pts[i]],k.mul(c,.72),'wall')
 }
}

export function breachRubble(solid,k){
 // Broken sill and fascia panels with one finished edge, a ripped
 // concrete core and a few bars still attached to the heavier pieces.
 function slab(x,z,a,w,d,h,lift,band=false){
   const y=height(x,z)
   const p=(u,v,t)=>[x+u*w*cos(a)-v*d*sin(a),y+t+lift*u,z+u*w*sin(a)+v*d*cos(a)]
   const edge=[[-1,-.47],[-.81,.26],[-.88,.73],[-.51,1],[.89,1],[1,-.29],[.61,-.85],[-.12,-1]]
   const top=edge.map(([u,v])=>p(u,v,h))
   if(solid){
     // Limit the collision to the body of the fragment. The smaller
     // slivers are flush enough for the boots to pass over them.
     const dx=.81*Math.hypot(w*cos(a),d*sin(a)),dz=.81*Math.hypot(w*sin(a),d*cos(a))
     solid(x-dx,x+dx,y-.62,y+h+Math.abs(lift),z-dz,z+dz,{step:true,cameraPass:true,
       incline:(u,v)=>y+h+lift*Math.max(-1,Math.min(1,((u-x)*cos(a)+(v-z)*sin(a))/w))})
     return
   }
   const base=top.map(([u,,v])=>[u,height(u,v)-.11,v])
   k.face(top,0xd8cbb6,'shell',[[0,1,7],[1,2,3],[1,3,7],[7,3,4],[7,4,6],[6,4,5]])
   for(let i=0;i<edge.length;i++){
     const j=(i+1)%edge.length
     if(i===3||i===6)k.face([base[i],base[j],top[j],top[i]],0xc4b49c)
     else{
       const [u,v]=edge[i],[U,V]=edge[j]
       const tip=p((u+U)*.57,(v+V)*.57,h*.46)
       const side=[base[i],base[j],top[j],top[i]]
       for(let t=0;t<4;t++)k.face([side[t],side[(t+1)%4],tip],rock[(i+t)%rock.length])
     }
   }
   if(band){
     k.face([p(-.51,1.012,h-.31),p(.89,1.012,h-.31),p(.89,1.012,h-.11),p(-.51,1.012,h-.11)],paint)
     for(const v of [-.43,.02,.32])k.line([p(-.57,v,h*.63),p(-1.21,v,h*.61),p(-1.46,v+.21,h*(.64+v))],.029,reed,'iron',6)
   }
 }
 // Yellow tree. The two main piles flank the opening to the trail.
 slab(2.16,-30.12,-.34,1.14,.56,.65,.23,true)
 slab(.78,-29.64,.48,.56,.46,.35,-.09)
 slab(3.22,-23.23,2.39,.95,.49,.53,.23)
 slab(6.63,-23.69,-1.44,1.33,.7,.95,.38,true)
 slab(8.24,-24.83,.21,.69,.66,.68,-.15)
 slab(6.84,-29.61,1.2,.99,.54,.82,.29)
 // Arena facade. The fragments follow the torn right corner out
 // into the bank between the entrance path and its seaward fork.
 slab(1.65,-2.35,2.88,1.21,.6,.81,.28,true)
 slab(2.76,-3.51,.51,.69,.46,.44,-.1)
 slab(1.29,1.83,.3,1.31,.68,1.13,-.22,true)
 slab(-.65,2.63,-.47,.66,.53,.69,.15)
 if(!k)return
 let seed=2106
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function spray(x,z,w,d,count,scale=1){
   for(let j=0;j<count;j++){
     const a=rnd()*PI*2,s=Math.sqrt(rnd()),u=x+w*s*cos(a),v=z+d*s*sin(a)
     if(v> -1.2&&v<.47||v> -11&&u< -2.94||v< -15&&u< -3.62)continue
     const glass=j%6===3,r=(.046+rnd()**2*.46*(1.22-.88*s))*scale
     const c=glass?0x527879:j%24===7?paint:rock[Math.floor(rnd()*rock.length)]
     looseChip(k,rnd,null,u,v,r,glass?.028:r*(.3+.53*rnd()),a*1.8,c)
   }
 }
 spray(2.3,-29.66,4.36,2.57,58)
 spray(2.18,-23.8,4.34,2.78,50)
 spray(5.92,-23.36,3.5,2,41,1.36)
 spray(6.36,-30.27,3.3,2.01,44,1.38)
 spray(1.25,-3.04,3.94,2.86,71)
 spray(-1.77,-5.56,1.36,2.15,24,.72)
 spray(.79,2.77,3.51,2.71,68,1.41)
 // Disconnected lengths of the green window frames.
 for(const path of [
   [[.85,-24.1,.07],[2.63,-23.55,.15],[3.05,-23.63,.61]],
   [[2.92,-29.89,.57],[3.61,-29.01,.08],[4.84,-28.52,.07]],
   [[6.61,-23.48,.74],[7.7,-22.27,.38],[8.12,-21.68,.1]],
   [[1.81,-2.36,.64],[.42,-3.06,.08],[-.12,-3.91,.064]],
   [[.08,2.72,.36],[1.98,2.44,.94],[2.83,2.16,.38]]
 ])k.line(path.map(([x,z,h])=>[x,height(x,z)+h,z]),.085,ink,'iron',4)
}
