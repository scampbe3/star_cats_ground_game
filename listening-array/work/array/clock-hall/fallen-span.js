import {ShapeUtils,Vector2} from 'three'
import {ground} from '../heights.js'
import {incline} from '../incline.js'

const stone=0xdacdb3,red=0xc8452e,dark=0x26393c,gold=0xffb435,rust=0x823e2b

// Each slab keeps one painted outside edge. Depth runs from that edge
// towards the open strip of grass beneath the middle of the break.
const halves=[
 {z:-60.25,side:-1,low:-1.73,high:-1.31,edge:[
   [20.26,0],[23.38,0],[23.29,.28],[23.62,.57],[23.13,.91],[23.24,1.25],
   [22.86,1.3],[22.58,1.86],[21.97,1.54],[21.62,1.65],[21.51,1.27],
   [20.96,1.35],[20.71,1.72],[20.14,1.24],[20.42,.89],[20.07,.5]]},
 {z:-53.86,side:1,low:-2.03,high:-3.01,edge:[
   [23.66,0],[26.45,0],[26.27,.29],[26.56,.88],[26.14,1.12],[25.98,1.59],
   [25.48,1.4],[24.91,1.74],[24.57,1.43],[24.32,1.53],[24.19,1.24],
   [23.78,1.36],[23.53,.96],[23.82,.57]]}
]

// Leave just enough space around the slabs for the swaying grass tips.
const footprints=halves.map(({edge,z,side})=>{
 const xs=edge.map(([x])=>x),zs=edge.map(([,d])=>z-side*d)
 return [Math.min(...xs)-.37,Math.max(...xs)+.37,Math.min(...zs)-.37,Math.max(...zs)+.37]
})
export function underFallenSpan(x,z){
 return footprints.some(([l,r,n,s])=>x>l&&x<r&&z>n&&z<s)
}

export function fallenSpan(solid,k){
 const previous=k?.group('clockRail')
 for(const {z,side,low,high,edge} of halves){
   const a=edge[0][0],b=edge[1][0],rise=(high-low)/(b-a)
   const top=x=>low+(x-a)*rise
   if(solid){
     // Short steps in plan approximate the torn edge. The tilt along
     // the span is continuous, including the seam between the boxes.
     for(let i=0;i<5;i++){
       const x=a+(b-a)*i/5,u=x+(b-a)/5,t=(x+u)*.5
       let depth=0
       for(let j=2;j<edge.length;j++){
         const [l,d]=edge[j-1],[r,D]=edge[j]
         if((l<t)!==(r<t))depth=Math.max(depth,d+(D-d)*(t-l)/(r-l))
       }
       const v=z-side*depth
       solid(x,u,Math.min(top(x),top(u))-.96,Math.max(top(x),top(u)),Math.min(z,v),Math.max(z,v),incline('x',x,u,top(x),top(u)))
     }
     continue
   }
   const p=(x,d,h=0)=>[x,top(x)+h,z-side*d]
   const tris=ShapeUtils.triangulateShape(edge.map(v=>new Vector2(...v)),[])
   const reverse=tris.map(([i,j,l])=>[i,l,j])
   k.face(edge.map(([x,d])=>p(x,d)),stone,'floor',side>0?tris:reverse)
   k.face(edge.map(([x,d])=>p(x,d,-.6)),0xa79c89,'floor',side>0?reverse:tris)
   const wall=(q,c)=>k.face(side<0?q.reverse():q,c)
   for(const [lo,hi,c] of [[-.6,-.43,stone],[-.43,-.29,red],[-.29,0,stone]]){
     wall([p(a,0,lo),p(b,0,lo),p(b,0,hi),p(a,0,hi)],c)
   }
   for(let i=1;i<edge.length;i++){
     const [x,d]=edge[i],[u,D]=edge[(i+1)%edge.length]
     const m=p((x+u)/2+.16*(D-d),(d+D)/2+.16*(x-u),-.31+.09*Math.cos(i))
     const corners=[p(x,d,-.6),p(u,D,-.6),p(u,D),p(x,d)]
     for(let j=0;j<4;j++)wall([corners[j],corners[(j+1)%4],m],[0x8b7967,0xb8a68f,0xd2c3ac,0x9d907b][j])
     if(i%3===2){
       const a=(x+u)/2,b=(d+D)/2
       k.line([p(a,b-.25,-.33),p(a,b+.28,-.26),p(a-.12,b+.46,.05),p(a-.34,b+.49,.12)],.035,rust,'iron',6)
     }
   }
   const rail=(points,w,c)=>{
     for(let i=1;i<points.length;i++)k.beam(points[i-1],points[i],w*.707,c,'iron',4,true)
   }
   rail([p(a-.16,.42,-.78),p(b+.12,.42,-.78)],.38,dark)
   // One side remains upright at its buried end. The other handrail
   // has been folded back against the deck.
   const upright=side<0
   const post=(x,d,h)=>rail([p(x,.09,-.04),p(x,d,h)],.082,dark)
   post(a+.3,upright?.18:.83,upright?.99:.44)
   post(b-.37,upright?.56:1.07,upright?.68:.12)
   if(upright){
     rail([p(a-.19,.13,1.04),p(a+.3,.18,.99),p(b-1.18,.3,.95),p(b-.37,.56,.68),p(b+.25,.73,.23)],.106,gold)
     rail([p(a+.3,.13,.46),p(a+1.38,.22,.37),p(a+1.81,.44,.13)],.058,dark)
   }else{
     rail([p(a-.38,.55,.57),p(a+.3,.83,.44),p(b-1.18,.7,.19),p(b-.37,1.07,.12),p(b+.19,1.22,-.24)],.106,gold)
     rail([p(a+.3,.43,.19),p(b-.37,.58,.06)],.058,dark)
   }
 }
 if(!k)return
 // Scatter downhill, keeping the landing and the seaward path clear.
 let seed=5836
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const [x,z] of [[19.87,-59.51],[23.58,-59.89],[22.54,-54.43],[24.07,-53.99],[26.6,-55.23],[25.53,-58.89]]){
   for(let i=0;i<16;i++){
     const angle=roll()*Math.PI*2,r=roll()**1.6*1.86
     const X=x+r*Math.cos(angle),Z=z+r*Math.sin(angle)
     const size=i<3?.29+roll()*.36:.09+roll()*.25
     if(Math.abs(Z+57)<1.29+size||X<18.45||X>28)continue
     const h=ground(X,Z)+size*(1+roll()*.74)
     const base=[],cap=[],c=[0xbda88e,0xd9cbb4,0xb1a592,0x807565][i%4]
     for(let j=0;j<5;j++){
       const t=angle+j*Math.PI*.4,l=size*(.69+.5*roll())
       const u=Math.cos(t)*l,v=Math.sin(t)*l
       base.push([X+u,ground(X+u,Z+v)-.12,Z+v])
       cap.push([X+.59*u,h-u*.42+v*.19,Z+.59*v])
     }
     for(let j=0;j<5;j++){
       const m=(j+1)%5
       k.face([base[j],cap[j],cap[m],base[m]],c)
     }
     k.face(cap.reverse(),i===2?red:c)
   }
 }
 k.group(previous)
}
