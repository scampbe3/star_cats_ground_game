import {hallY,shaftEnd} from './levels.js'
import {incline} from '../incline.js'

const stone=0xd6c9b2,red=0xb53522,rust=0x874528,crack=0x53483c

export function pierWreck(solid,k){
 const z=shaftEnd
 // The haunch has landed on its long straight edge. Keep the same
 // 2.5 m inside radius and inset stripe as the brackets still in place.
 const arc=Array.from({length:7},(_,i)=>{
   const t=(i+1)*Math.PI/18
   return [2.52+2.5*Math.sin(t),hallY+.48+2.5*(1-Math.cos(t))]
 })
 const back=-66.82,front=-65.7
 // The foot, lying at a slight angle, points back towards the windows.
 const shaft=(u,h,d)=>[5.12+.96*u+.28*d,hallY+h,-67.15-.28*u+.96*d]
 if(solid){
   for(let i=1;i<arc.length;i++){
     const [a,h]=arc[i-1],[b,H]=arc[i]
     solid(a,b,hallY,H,back,front,incline('x',a,b,h,H))
   }
   solid(4.87,5.47,hallY,3.41,back,front)
   for(let i=0;i<6;i++){
     const [x,,s]=shaft(.39+.51*i,0,0),r=i<4?.56:.68
     solid(x-.26,x+.26,hallY,hallY+2*r,s-r,s+r)
   }
   solid(1.91,2.89,hallY,1.93,-73,-72.26)
   return
 }
 const bar=points=>k.line(points,.036,rust,'iron',6)
 // Facet the jagged cut edges of the profiles on both exposed ends.
 // Points follow the counterclockwise outline on the south face.
 function torn(edge,n,s){
   for(let i=1;i<edge.length;i++){
     const [a,h]=edge[i-1],[b,H]=edge[i]
     const r=(i%2?.08:.14)/Math.hypot(b-a,H-h)
     const peak=[(a+b)/2+(H-h)*r,(h+H)/2-(b-a)*r,n+(s-n)*(i%2?.37:.62)]
     const q=[[a,h,s],[a,h,n],[b,H,n],[b,H,s]]
     for(let j=0;j<4;j++)k.face([q[j],q[(j+1)%4],peak],(i+j)%2?0xa89379:0x8d806e)
   }
 }
 // Snapped beam and the start of the stripe, with the cage peeled down.
 const breakEnd=[[2.56,9.13],[2.97,9.11],[2.8,9.33],[3.09,9.42],[2.73,9.72],[2.8,9.84]]
 k.profile([[2.5,9.13],...breakEnd,[2.5,9.84]],z-.56,z+.56,stone)
 torn(breakEnd,z-.56,z+.56)
 k.profile([[2.55,9.21],[2.86,9.21],[2.78,9.28],[2.82,9.35],[2.59,9.39]],z-.57,z+.57,red)
 k.line([[2.81,9.58,z+.569],[2.46,9.5,z+.569],[2.29,9.62,z+.569],[1.91,9.56,z+.569]],.017,crack)
 bar([[2.63,9.3,z+.32],[3.13,9.18,z+.34],[3.48,8.81,z+.46],[3.56,8.18,z+.4]])
 bar([[2.54,9.25,z-.29],[3.18,9.21,z-.26],[3.68,9.01,z-.42]])
 bar([[2.6,9.66,z-.1],[3.33,9.51,z-.05],[3.62,9.3,z+.12],[3.95,9.29,z+.05]])

 const tip=[[5.44,3.49],[5.21,3.33],[5.15,3.72],[4.99,3.48],arc.at(-1)]
 k.profile([[2.83,hallY],[5.27,hallY],[5.49,1.61],[5.32,1.99],[5.5,2.24],...tip,...arc.slice(0,-1).reverse(),[2.76,1.73]],back,front,stone)
 torn(tip,back,front)
 k.profile([...arc.map(([x,y])=>[x+.09,y-.12]),...arc.map(([x,y])=>[x+.27,y-.31]).reverse()],back-.012,front+.012,red)
 k.line([[5.32,1.99,front+.013],[4.91,2.12,front+.013],[4.74,1.95,front+.013],[4.46,1.9,front+.013],[4.35,hallY,front+.013]],.021,crack)
 bar([[5.23,3.15,-66.47],[5.31,3.79,-66.49],[5.62,4.08,-66.45]])

 // Shaft, red collar, metal lip and flared plinth. Each torn end
 // is irregular in all three dimensions, down to the contact points.
 const ring=(u,r,h)=>[[0,r],[0,-r],[h,-r],[h,r]].map(([v,d])=>shaft(u,v,d))
 function span(a,b,c,m){
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     k.face([a[i],a[j],b[j],b[i]],c,m)
   }
 }
 const a=[shaft(.26,0,.56),shaft(-.1,0,-.56),shaft(.43,1.12,-.56),shaft(.08,1.12,.56)]
 const b=[shaft(3.36,0,.69),shaft(3.03,0,-.69),shaft(3.24,1.36,-.69),shaft(2.92,1.36,.69)]
 span(a,ring(1.96,.56,1.12),stone)
 span(ring(1.96,.56,1.12),ring(2.04,.595,1.19),0x927445,'iron')
 span(ring(2.04,.595,1.19),ring(2.35,.595,1.19),red)
 span(ring(2.35,.595,1.19),ring(2.38,.69,1.36),0xc2b7a5)
 span(ring(2.38,.69,1.36),b,0xc2b7a5)
 for(const [rim,core] of [[a.slice().reverse(),shaft(.52,.53,.1)],[b,shaft(2.89,.56,-.13)]]){
   for(let i=0;i<4;i++)k.face([rim[i],rim[(i+1)%4],core],i%2?0x998771:0xb7a78e)
 }
 bar([shaft(.69,.79,.32),shaft(-.27,.74,.32),shaft(-.69,.45,.53)])
 bar([shaft(2.77,.37,.31),shaft(3.63,.32,.24),shaft(3.8,.05,.44)])
 k.line([[.1,1.11],[.62,.86],[.7,.6],[1.02,.48],[1.13,.16]].map(([u,h])=>shaft(u,h,.572)),.023,crack)

 const chip=[[3,1.68],[2.61,1.95],[2.32,1.87],[2.18,2.09],[1.79,1.62]]
 k.profile([[1.87,hallY],[2.88,hallY],...chip],-73.03,-72.24,stone)
 torn(chip,-73.03,-72.24)
}
