import {benchPlanks,splinter} from './clock-hall/benches.js'

// Cast-iron brackets and sun-bleached slats shared by the coastal termini.
// Face is the seated passenger's view, with the iron uprights behind.
export function stationBench(solid,k,[x,y,z],[fx,fz],length,wear=0){
 const half=length/2,foot=half-.32
 const p=(u,v,w)=>[x+fz*u+fx*w,y+v,z-fx*u+fz*w]
 if(solid){
   function bounds(a,b,c,d){
     // The collision grid uses axis-aligned boxes. Slice angled benches
     // along the slats so the invisible corners don't intrude on the aisle.
     const n=fx&&fz?Math.ceil(length/.18):1
     for(let i=0;i<n;i++){
       const l=length*i/n-half,r=length*(i+1)/n-half
       const pts=[p(l,0,a),p(l,0,b),p(r,0,a),p(r,0,b)]
       const xs=pts.map(q=>q[0]),zs=pts.map(q=>q[2])
       solid(Math.min(...xs),Math.max(...xs),y+c,y+d,Math.min(...zs),Math.max(...zs),{cameraPass:true})
     }
   }
   bounds(-.29,.36,0,.54)
   bounds(-.4,-.2,.54,1.15)
   return
 }
 const iron=0x383634,rust=0x78442a
 const bar=(a,b,r,c=iron,n=6)=>k.beam(p(...a),p(...b),r,c,'iron',n,true)
 for(const u of [-foot,foot]){
   for(const w of [-.24,.29]){
     bar([u-.085,.024,w],[u+.085,.024,w],.05,rust,4)
     const bend=w*.66
     bar([u,.02,w],[u,.31,bend],.056)
     bar([u,.30,bend],[u,.43,w*.28],.054)
   }
   bar([u,.445,.34],[u,.445,-.225],.062)
   bar([u,.43,-.195],[u,.545,-.31],.055)
   bar([u,.52,-.305],[u,1.12,-.41],.052)
 }
 bar([-foot,.37,0],[foot,.37,0],.043)
 // A slat is a bevel-ended strip. V runs up the back or across the seat.
 function slat(i,a,b,broken=0,loose=false,slope=0){
   const back=i>=4&&!loose,h=back?.155:.129
   const at=(u,v,d)=>{
     if(loose)return p(u,.032+d,(wear===4?.53-u*.24:.68+u*.147)-v)
     // Broken ends pivot around the last bolt still in the iron bracket.
     const drop=slope*(foot+broken*u)
     return back?p(u,.584+(i-4)*.19+v-drop,-.258-(i-4)*.032-v*.17+d)
      :p(u,.513+d-drop,.364-i*.152-v)
   }
   const grain=benchPlanks[(i>=4?i-4:i)%benchPlanks.length]
   const start=broken<0?[.08,.015,.22,.145,.24]:[.012,0,0,0,.014]
   const end=broken>0?[.01,.26,.14,.21,.05]:[.016,0,0,0,.012]
   const row=(j,d)=>[at(a+start[j],j*h/4,d),at(b-end[j],j*h/4,d)]
   for(let j=0;j<4;j++){
     const [l,r]=row(j,.029),[L,R]=row(j+1,.029),[m,n]=row(j,-.029),[M,N]=row(j+1,-.029)
     k.face([l,r,R,L],grain,'timber')
     k.face([n,m,M,N],grain,'timber')
     k.face([l,L,M,m],broken<0?splinter:grain,'timber')
     k.face([r,n,N,R],broken>0?splinter:grain,'timber')
     if(!j)k.face([l,m,n,r],grain,'timber')
     if(j===3)k.face([L,R,N,M],grain,'timber')
   }
   for(const u of [-foot,foot])if(!loose&&u>a&&u<b)
     k.beam(at(u,h*.52,.026),at(u,h*.52,.041),.021,iron,'iron',6,true)
   for(let j=0;j<3+wear*2;j++){
     const t=Math.sin(i*19+j*29+x+z)*.42+.5
     const u=a+.15+t*(b-a-.52),v=h*(j%3===0?.93:.12+.57*t)
     k.face([at(u,v,.031),at(u+.13+.15*t,v-.007,.031),at(u+.08,v+.009,.031)],j%2?0x654331:splinter,'iron')
   }
 }
 // The exposed pair have lost different sections of their backs and seats.
 // One still has both ends of its crest, the other has a slumped middle
 // board hanging over an empty lower section.
 if(wear===3||wear===4){
   const gaps=wear===3?{1:[-.63,.32],5:[.15,.94],6:[-.72,.83]}
    :{0:[-.26,.8],4:[-.9,.71],5:[-.91,.06]}
   for(let i=0;i<(wear===3?7:6);i++){
     if(!gaps[i])slat(i,-half,half)
     else{
       const [l,r]=gaps[i]
       slat(i,-half,l,1,false,i===0?.23:0)
       slat(i,r,half,-1,false,wear===4&&i===5?.205:0)
     }
   }
   if(wear===3)slat(6,-.88,.21,1,true)
   else slat(4,-.97,-.07,-1,true)
   return
 }
 for(let i=0;i<7;i++){
   if(wear===2&&i===6){
     slat(i,-half,-.25,1)
     slat(i,.58,half,-1)
   }else if(wear&&i===5)slat(i,-half,half-.13,1)
   else slat(i,-half,half)
 }
 if(wear===2)slat(6,-.48,.55,-1,true)
}
