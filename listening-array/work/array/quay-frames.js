import {foreground} from './foreground.js'
// On this bank the original quay soffit has fallen in. Cast only around
// the perimeter so the sea is visible in the basin and under the passage.
import {bedY} from './quay-plan.js'

const ash=0x90909a,stone=0xc3bbb5,coal=0x292938,iron=0x545667,
      oxide=0x92442c,orange=0xc46032,brass=0xe29a48
const wx=-187.2,sz=-258.05
const {sin,PI,ceil,hypot,min,max}=Math

function foundations({face,slab}){
 // Clockwise in plan. Each fin leans away from the hollow caisson,
 // exposing the narrow dark webs between the supporting blades.
 const rim=(l,r,n,s,y)=>[[l,y,n],[r,y,n],[r,y,s],[l,y,s]]
 function wrap(a,b,c,m){
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     face([a[i],a[j],b[j],b[i]],c,m)
   }
 }
 function bay(l,r,n,s,dx,dz,c,m='wall',top=.83){
   const ring=(y,t)=>rim(l+min(0,dx*t),r+max(0,dx*t),n+min(0,dz*t),s+max(0,dz*t),y)
   const wet=ring(-13.45+.15*sin(l+s),.88)
   wrap(ring(top,0),wet,c,m)
   wrap(wet,ring(-15.6,1),0x565b5e,'wall')
 }
 const spans=[[-189.95,-184.46,-299.94,-256.05],
              [-184.46,-132.05,-259.92,-256.05],
              [-184.46,-132.05,-299.94,-294],
              [-135.85,-132.05,-262,-259.92]]
 for(const [l,r,n,s] of spans){
   slab(l,r,2.07,2.7,n,s,0xa5a0a1)
   slab(l+.11,r-.11,1.73,2.07,n+.14,s-.14,coal,'iron')
   slab(l+.18,r-.18,.72,1.73,n+.23,s-.23,ash,'wall')
 }
 // The west apron now has a solid dock wall with recessed service bays.
 for(let i=0;i<6;i++){
   const x=-184.68+i*9.63
   bay(x-4.18,x+4.18,-259.8,-257.22,0,1.58,0x736f78)
   bay(x-4.18,x+4.18,-298.86,-294.48,0,-2.67,0x6e6872)
   for(const d of [-2.44,2.44])bay(x+d-.27,x+d+.27,-258,-257.01,0,2.11,coal)
   bay(x-.81,x+.81,-258.4,-256.51,0,4.67,0xbab7b4,'shell')
 }
 // Return the last pier under the service hall. Only the short reach
 // between the front beam and the hall wall rises to the full deck.
 const seat=bedY-.84
 bay(-135.56,-132.26,-271,-259.8,0,0,0x736f78,'wall',seat)
 slab(-135.75,-131.82,seat,bedY-.4,-271,-259.8,ash,'wall')
 slab(-135.56,-132.26,bedY-.4,2.07,-262,-259.8,0x736f78,'wall')
 // Keep the dark lining inside the hall, with concrete facing the lock.
 slab(-132,-131.92,bedY-.4,2.7,-271,-262,0x736f78,'wall')
}

export function quayFrames(solid,kit){
 // Only the three seaward edges have guardrails. The fractured inside
 // of the deck remains open all the way down to the flooded floor.
 function rail(x,z,X,Z,y,edge){
   const l=min(x,X)-.08,r=max(x,X)+.08,n=min(z,Z)-.08,s=max(z,Z)+.08
   solid?.(l,r,y,y+1.13,n,s,{cameraPass:true})
   if(edge)solid?.(l,r,y+1.13,y+22,n,s,{safety:true})
   if(!kit)return
   const count=ceil(hypot(X-x,Z-z)/2.58)
   for(let i=0;i<=count;i++){
     const u=x+(X-x)*i/count,v=z+(Z-z)*i/count
     kit.slab(u-.11,u+.11,y,y+.13,v-.11,v+.11,iron,'iron')
     kit.beam([u,y+.1,v],[u,y+1.12,v],.083,oxide)
   }
   for(const h of [.45,1.11])kit.beam([x,y+h,z],[X,y+h,Z],h>1?.09:.053,h>1?brass:oxide)
 }
 rail(-189.75,-284,-189.75,-261.9,4,true)
 rail(-189.75,-258.3,-189.75,-256.3,4,true)
 rail(-189.75,-256.3,-132.25,-256.3,4,true)
 // The balcony and its doorway pass above this reach of the sea rail.
 // Keep the fall guard under the soffit without closing the upper route.
 rail(-132.25,-284,-132.25,-256.3,4)
 for(const [z,Z,h] of [[-284.08,-279.7,26],[-279.7,-263,8.55],[-263,-256.22,26]]){
   solid?.(-132.33,-132.17,5.13,h,z,Z,{safety:true})
 }
 const legs=[[wx,-280,19.02],[wx,-261,19.02],[-150,sz,12.43],[-134,sz,12.43]]
 foreground(()=>{
   for(const [x,z,y] of legs){
     solid?.(x-.77,x+.77,4,5.46,z-.79,z+.79)
     solid?.(x-.63,x+.63,5.46,y,z-.66,z+.66)
   }
 })
 solid?.(wx-1.1,wx+1.1,19.02,20.13,-280.88,-260.12)
 solid?.(-162.55,-133.18,12.43,13.54,sz-.85,sz+.85)
 rail(wx+.91,-280.6,wx+.91,-260.48,20.13)
 rail(-161.7,sz+.66,-133.6,sz+.66,13.54)
 if(!kit)return
 foundations(kit)
 const {slab,beam,line,profile}=kit
 foreground(()=>{
   for(const [x,z,y] of legs){
     slab(x-.63,x+.63,4,y,z-.66,z+.66,ash,'wall')
     slab(x-.77,x+.77,4,5.45,z-.79,z+.79,0x716b73,'wall')
     slab(x-.72,x+.72,5.43,5.73,z-.74,z+.74,orange,'iron')
     slab(x-.73,x+.73,y-.62,y-.11,z-.78,z+.78,stone)
     slab(x-.25,x+.25,5.72,y-.62,z+.66,z+.696,iron,'iron')
     for(let j=0;j<3;j++)slab(x-.23,x+.23,6.21+j*.25,6.32+j*.25,z+.697,z+.73,j===1?oxide:brass,'iron')
     for(const h of [7.65,11.53,15.41]){
       if(h+.65>y)break
       slab(x-.643,x+.643,h,h+.048,z-.671,z+.671,0x635c64,'wall')
     }
   }
 })
 function droop(p,a,b,d,r,c){
   const pts=[]
   for(let i=0;i<=16;i++){
     const t=i/16
     pts.push(p(a+(b-a)*t,d*4*t*(t-1)))
   }
   line(pts,r,c)
 }
 // The undropped bay across the front retains its short upper walk,
 // rusted carrier and insulated cables. The rest broke away to the south.
 slab(wx-.99,wx+.99,19.02,19.88,-280.88,-260.12,ash,'wall')
 slab(wx-1.1,wx+1.1,19.88,20.13,-280.9,-260.11,stone)
 slab(wx-.18,wx+.18,16.77,17.06,-280,-261,oxide,'iron')
 for(let j=0;j<5;j++){
   const z=-278.12+3.8*j
   beam([wx,16.81,z],[wx,19.1,z],.098,iron)
   slab(wx-.24,wx+.24,16.78,17.12,z-.1,z+.1,coal,'iron')
 }
 for(const d of [0,.38])droop((z,h)=>[wx-d,16.89+h,z],-279.57,-261.44,4.36+d,.114-d*.084,d?coal:0x191b28)

 // The matching lower crossbeam on the canal side has sheared through
 // between its fasteners. Carry the torn steel out of the ragged profile.
 const cut=[[-162.44,12.43],[-162.92,12.61],[-162.61,12.83],[-163.32,13.07],[-163.1,13.29]]
 profile([...cut,[-133.18,13.29],[-133.18,12.43]],sz-.68,sz+.68,ash,'wall')
 slab(-163.07,-133.22,13.29,13.54,sz-.85,sz+.85,stone)
 slab(-162.71,-133.23,12.57,12.78,sz+.68,sz+.75,oxide,'iron')
 for(let i=0;i<8;i++){
   const z=sz-.59+.17*i,h=12.69+.43*(i%3)/2
   const x=-163.58+.35*sin(i*4)
   line([[-162.36,h,z],[x,h-.14,z],[x-.64,h-.87+.42*sin(i),z+.18],[x-.98,h-1.13-.82*sin(i*2),z+.17]],.047,i%2?iron:oxide)
 }
 line([[-161.7,14.65,sz+.66],[-162.88,14.57,sz+.66],[-163.81,13.96,sz+.27]],.084,oxide)
 for(let i=0;i<3;i++){
   const x=-161.64+i*.36,z=sz+.21*i
   line([[x,12.46,z],[x-.08,11.7,z],[x-.57,10.92,z+.12],[x-.54,8.4+i*.86,z-.22],[x-.9,8.11+i*.86,z-.2]],.088-i*.018,i===1?oxide:coal)
 }
 droop((x,h)=>[x,12.33+h,sz],-150,-134,3.83,.1,coal)
}
