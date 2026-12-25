import {bluffHeight,ease,spillwaySpurs,cliffFoot} from './bluff-plan.js'
import {patch} from './botany.js'
import {cloudPine} from './cloud-pine.js'
const {cos,sin,hypot,PI,min,max,abs}=Math
// Each entry is a bedding column. The last two numbers describe the
// direction of the lean and the fraction that survives at the crown.
const ridge=[
 [174,-466.8,6.85,7.55,11,-.75,.67],[172,-474,6.45,9.68,17,.5,.69],
 [175.43,-484.8,8.67,10,22.7,-.74,.77],[171.7,-494,7.4,11,26.6,.2,.71],
 [175.2,-504.9,7.45,12,28.4,-3.51,.84],[162.6,-506.8,7.82,8.16,19.6,-.26,.83],
 [181,-467.5,4.35,6.64,8.46,-1.47,.55],[173.2,-460.8,3.66,5.76,6.95,.18,.67],
 [164.76,-467.7,3.37,5.75,8.19,.72,.68],[180.1,-473,5.44,5.71,11.21,-1,.71],
 [162.8,-515,6.62,11.52,27.46,-2,.7],[161,-532.3,7.3,13,32.62,-1.5,.68],
 [172.1,-543.45,10.2,8.25,25.6,-2,.76],[183.7,-545,7.7,10.28,24.34,-.5,.59]
]
const massif=[
 [155,-593,45,42,96,6,.36],[197,-605,47,43,128,-13,.28],[227,-593,42,49,97,5,.4],
 [139,-571,32,42,69,-6,.52],[139,-544,21,32,47,-2,.68],[174,-572,25,28,89,3,.82],
 [196,-570,22,22,76,-1.6,.64],[220,-570,25,23,86,2,.69],[237,-557,19,17,69,-1,.65],
 [180,-555,16,17,67,-2,.74],[188,-550,6.74,8,47,1.1,.76],
 [205,-560,9.21,10,64,.39,.7],[221,-553,8.55,12.7,51,2,.69],
 [225,-543,6.67,8.5,34,2,.76],[233,-540.51,5.8,8,26.2,-1,.63],
 [200.21,-552.9,3.15,4.8,33,.3,.76],[207.06,-553.7,4.54,5,45.18,-1.1,.77],
 [227.63,-534.52,3.64,3.1,21,.64,.72],[180.5,-540.5,6.8,5.79,21.92,.55,.87]
]
export const springs=[[194.4,52.8,-545.7,7.8],[215.12,43.24,-545.26,7.2]]
// Strata slant across all the exposed rock. Random breaks in one layer
// do not alter the footprint or open seams in the layers beside it.
export function headwall({tri},trace){
 let seed=46941
 const r=(a,b)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function stone(x,z,w,d,top,lean,tip,base,wet=false){
   const n=w>16?19:13,angle=r(-.43,.48),h=top-base
   const outline=Array.from({length:n},(_,i)=>{
     const a=angle+(i+r(-.21,.21))*2*PI/n
     const q=1/Math.pow(abs(sin(a))**3.1+abs(cos(a))**3.1,1/3.1)
     return [cos(a)*q*r(.9,1.03),sin(a)*q*r(.89,1.04),r(-.05,.06)]
   })
   const beds=h>32?7:h>11?4:2
   let row
   function band(t,reach,lip,cap=false){
     const R=(1-t+t*tip)*reach
     const next=outline.map(([a,b,dis],i)=>{
       const f=R*(1+.037*sin(t*24+i*3.73+x))
       const X=x+w*a*f+lean*t,Y=base+h*t+(a*.55+b*.18+dis)*min(w*.42,2.38)*(.1+.9*t)+.08*sin(31*i+t*h)
       let Z=z+d*b*f-.66*t*sin(x)
       // The pier was excavated from the two wet outcrops under the springs.
       if(wet&&Y<25&&X>200&&X<210)Z=min(-547.24,Z)
       return [X,Y,Z]
     })
     if(row)for(let i=0;i<n;i++){
       const j=(i+1)%n,a=row[i],b=row[j],A=next[i],B=next[j]
       const dx=b[0]-a[0],dz=b[2]-a[2],sun=(.58*dz-dx)/hypot(dx,dz)
       const lit=max(0,sun),f=.87+.21*lit+.065*sin(i*333+x)
       const c=cap?0x788d31:lip?0x514d4e:wet?0x486061:sun>.5?0xd4b791:sun>-.2?0xad9582:0x687477
       const shade=cap?.76:lip?.52:.68
       tri(a,b,A,c,shade*f,.92*f,1.05*f)
       tri(A,b,B,c,f,.93*f,f*r(.92,1.12))
       if(!lip&&!cap&&t>.24&&r(0,1)<.58){
         const p=(u,v)=>[a[0]+dx*u+(A[0]-a[0])*v+dz*.002,a[1]+(b[1]-a[1])*u+(A[1]-a[1])*v,a[2]+dz*u+(A[2]-a[2])*v-dx*.002]
         tri(p(.19,.02),p(.9,.02),p(.3,r(.03,.18)),0x352f31,1.19)
       }
     }
     row=next
   }
   band(0,1.035)
   if(base< -14)trace(row)
   for(let j=1;j<=beds;j++){
     const t=(j-.23)/beds
     band(t-.12/beds,.98)
     band(t,.915,false)
     band(t+.04/beds,1.015,true)
   }
   band(.985,.973)
   band(1,.932,false,true)
   for(let i=0;i<n;i++)tri(row[i],row[(i+1)%n],[x+lean,top+.2,z],0x7b9639,.84,1.1,1.01)
 }
 for(const spec of ridge)stone(...spec,spec[1]<-509?-18:-1)
 for(const spec of massif)stone(...spec,-19)
 for(const [x,y,z,width] of springs){
   // Undercut source ledge, recessed dark cleft and asymmetric brows.
   stone(x,z-5,width*.86,5.54,y,-.2,.97,9,true)
   stone(x,z-9,width*.74,5.91,y+7,.22,.92,y-1,true)
   stone(x,z-4.85,width,6.68,y+8.2,.76,.93,y+3.9)
   for(const s of [-1,1])stone(x+s*5.85,z-2,3,5.4,y+5.6+s*4.21,-.22,.85,12,true)
 }
}
export function bankGrove(solid,k,ivy,scene){
 // Bind collision to broad ledges, with two smaller slices at the foot.
 for(const [x,z,w,d,h] of ridge){
   for(let j=-2;j<=2;j++){
     const q=d*[.71,.92,.95,.92,.71][j+2]
     cliffFoot(solid,x+(j-.5)*w*.375,x+(j+.5)*w*.375,-4,h,z-q,z+q)
   }
 }
 const gully=[[230.8,-443.5,5.42,292],[227.74,-465.54,6.87,324]]
 for(const [x,z,h] of gully)solid?.(x-.23,x+.23,-.2,h*.65,z-.23,z+.23,{tree:true})
 if(!k)return
 k.group('summitRock')
 const patchwork=patch(),draw={group(){},face:k.face}
 let seed=73808
 const r=(a,b)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const [j,[x,z,w,d,h,lean,t]] of [...ridge,...massif].entries()){
   if(j!==12&&j%3!==0)cloudPine(draw,x+lean,h-.05,z,min(w*1.31,11.8),745*j+8)
   if(w>17||h<6)continue
   const front=z+d*t*.96-.66*sin(x)
   ivy.push([x+lean,h,front,w*.96,min(h*.64,9),'x',.035,1])
   for(let i=0;i<54;i++){
     const u=r(-w,w)*t*.83,v=d*t*r(.48,.9)
     patchwork.tuft(x+lean+u,h+.08+u*.13,z+v,1.74,r(.59,1.96),r(0,PI),i%2?6:8,1.12)
   }
 }
 // Break up the broad slope into stands of different heights. Leave
 // channels of bare lawn between them, with small echoes toward the path.
 for(let i=0;i<2860;i++){
    const x=r(153,185.4),z=r(-482,-441)
    if(hypot(x-148,z+480)<21.35||z< -470&&x>179||x<156&&z> -463||x>177&&z> -446)continue
    const y=bluffHeight(x,z)
    const drift=.49+.234*sin(x*.59+z*.45)+.283*cos(z*.86-.25*x)+.23*sin(x*1.31+.24*z)
    const rim=ease(-441,-456,z)*ease(153,160,x)
    const density=(.21+.79*rim)*(.046+.89*ease(.22,.85,drift))
    if(r(0,1)>density)continue
    const size=.54+.41*rim+.13*drift
    patchwork.tuft(x,y-.056,z,r(.84,1.62)*size,r(.35,1.18)*size,r(0,PI),i%6?i%4?6:7:8,r(.88,1.34),bluffHeight)
    if(i%32===0)patchwork.poppies(x,y,z,.8*size,r,bluffHeight)
 }
 for(const [x,z,h,seed] of gully)cloudPine(draw,x,bluffHeight(x,z)-.055,z,h,seed)
 for(const [x,z,w,d,h] of spillwaySpurs){
   if(z< -472)continue
   ivy.push([x-.73*w+.23,h-.15,z,d*.62,h*.77,'z',0,-1])
   ivy.push([x+.34,h-.16,z+.74*d,w*.81,h*.49,'x',0,1])
 }
 for(const [X,Z,s] of [[230.9,-443,2.33],[232.9,-437,2.61],[227.7,-465.6,2.18],
    [233.2,-451.5,3.18],[232.6,-467,2.23],[230,-473,2.39],[229.7,-455,1.33],[233,-431,1.7]]){
   for(let i=0;i<48;i++){
     const a=i*2.4,d=s*r(.15,1.29),x=X+cos(a)*d,z=Z+sin(a)*d*1.34
     const y=bluffHeight(x,z)
     patchwork.tuft(x,y-.04,z,r(.48,1.19),r(.23,.86),a,i%4?6:8,1.1,bluffHeight)
     if(i===7)patchwork.poppies(x,y,z,.71,r,bluffHeight)
   }
 }
 for(const [x,y,z,w] of springs){
   ivy.push([x-2,y+8,z+1.8,w*.46,7,'x',0,1],[x+2.9,y+8,z+1.6,w*.4,5.4,'x',0,1])
 }
 const plants=patchwork.finish(scene,'Headwaters · cliff garden')
 return (t,cam)=>{plants.visible=hypot(cam.position.x-189,cam.position.z+506)<149}
}
