import {solarWorkshop} from './solar-workshop.js'
import {mending} from './mending.js'
import {foreground} from './foreground.js'
import * as T from 'three'
import {maple} from './maple.js'
import {incline} from './incline.js'
import {liftNorth,liftSouth} from './dock-lift.js'

const concrete=0xd2cac2,ash=0x91949b,steel=0x515369,coal=0x252737,rust=0xa44c28,gold=0xe59742
const tau=2*Math.PI,{cos,sin,min,max}=Math,X=-161,Z=-223
// Ending at the first waterfall brings the overlook back to the residents.
// The edge slabs, rails and wet floor use the same span.
const quay=-236
const lights=[]
for(let j=0;j<12;j++)lights.push([X+4.46*cos(tau*j/12),4.58,Z+4.46*sin(tau*j/12)])

// The quay carries the Water Gate's raked blades down to the same tide
// line. Leave open channels between the six piers when seen from the bluff.
function quaySupports({face,slab}){
 const center=(quay-192)/2
 let top
 for(const [y,w,d,b,color] of [
   [2.7,28.95,21.95,.66],
   [2.03,28.52,21.52,1.18,concrete],
   [1.56,28.42,21.42,1.22,coal],
   [.67,27.62,20.62,1.51,ash]
 ]){
   const ring=[[-w+b,-d],[w-b,-d],[w,-d+b],[w,d-b],
     [w-b,d],[-w+b,d],[-w,d-b],[-w,-d+b]].map(([u,v])=>[X+u,y,center+v])
   if(top)for(let i=0;i<8;i++){
     const j=(i+1)%8
     face([top[i],top[j],ring[j],ring[i]],color)
   }
   top=ring
 }
 face(top,coal,'wall')
 // The narrow dark ribs stand just clear of the face, set back from the
 // outboard cheek walls. Each casting widens toward the sea on both sides.
 function blade(x,z,w,depth,rake,color,mat='wall'){
   function rim(y){
     const d=depth+(.75-y)*rake
     return [[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]]
   }
   const crown=rim(.75),tide=rim(-13.39+.07*sin(x+z)),foot=rim(-15.5)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     face([crown[i],crown[j],tide[j],tide[i]],color,mat)
     face([tide[i],tide[j],foot[j],foot[i]],0x5d6763,'wall')
   }
 }
 for(const side of [-1,1]){
   const z=center+side*12
   slab(X-25.5,X+25.5,-.45,.78,z-6.3,z+6.3,0x8c8582,'wall')
   for(const end of [-1,0,1]){
     const x=X+end*19.5
     blade(x,z,5,5.51,7/36,0x706d74)
     for(const s of [-1,1]){
       blade(x+s*2.06,z,.29,5.87,7/36,0x202631)
       blade(x+s*5.24,z,.58,6.14,.31,0xb5b4b4,'shell')
     }
   }
 }
}

// Bolt the high rail to the outer concrete fascia. The two planted edges
// have gaps for trailing vines, and the low row stops before the stair walk.
function solarRacks(solid,kit,edge,level){
 // Each run specifies its ends, module count and optional salvaged panel.
 const runs=level===2?[[-176.7,-164.3,10,3]]:[
   [-176.7,-173.58,3,level+1],[-171.48,-169.32,2],level===0?[-167.22,-166.22,1]:[-167.22,-164.3,3]
 ]
 const p=(x,t,h=0)=>[x,edge-.22-1.23*t+h,-208.15-1.4*t]
 const top=p(0,0),bottom=p(0,1)
 const slope=incline('z',top[2],bottom[2],top[1],bottom[1])
 for(const [l,r,count,patch] of runs){
   if(solid)for(let j=0;j<8;j++){
     const a=p(l,j/8),b=p(l,(j+1)/8)
     solid(l,r,b[1]-.09,a[1],b[2],a[2],slope)
   }
   if(!kit)continue
   const {beam,slab,face}=kit,w=(r-l)/count
   for(let k=0;k<count;k++){
     const x=l+w*k,c=k===patch?0xb27b54:0x414c84
     face([p(x,0),p(x+w,0),p(x+w,1),p(x,1)],c,'wall')
     for(let j=1;j<3;j++)beam(p(x+w*j/3,0,.014),p(x+w*j/3,1,.014),.012,0x97999f)
   }
   face([p(l,1,-.06),p(r,1,-.06),p(r,0,-.06),p(l,0,-.06)],coal,'iron')
   for(let j=1;j<5;j++)beam(p(l,j/5,.014),p(r,j/5,.014),.015,0xb4afb2)
   for(let j=0;j<=count;j++)beam(p(l+w*j,0,-.012),p(l+w*j,1,-.012),.057,ash)
   for(const t of [0,1])beam(p(l,t),p(r,t),.078,t?steel:rust,'iron',4,true)
   beam(p(l,.88,-.095),p(r,.88,-.095),.059,steel,'iron',4,true)
   const bays=Math.ceil(count/2)
   for(let j=0;j<=bays;j++){
     const x=l+.12+(r-l-.24)*j/bays
     slab(x-.09,x+.09,edge-.42,edge-.13,-208.16,-207.98,steel,'iron')
     slab(x-.09,x+.09,edge-.53,edge-.4,-208.12,-207.61,rust,'iron')
     beam([x,edge-.49,-207.66],p(x,.88,-.11),.082,rust)
   }
 }
}

export function lantern(solid,kit,ivy,scene){
 kit?.group('lantern')
 mending(solid,kit,scene)
 solarWorkshop(solid,kit,ivy,scene)
 function mass(l,r,b,t,n,s,c=concrete,m='shell',flags){
   solid?.(l,r,b,t,n,s,flags)
   kit?.slab(l,r,b,t,n,s,c,m)
 }
 const step={step:true}
 function rail(x1,z1,x2,z2,y,boundary=false){
   const a=min(x1,x2)-.066,b=max(x1,x2)+.066,n=min(z1,z2)-.066,s=max(z1,z2)+.066
   solid?.(a,b,y,y+1.14,n,s,{cameraPass:true})
   if(boundary)solid?.(a,b,y+1.14,y+22,n,s,{safety:true})
   if(!kit)return
   const count=Math.ceil(Math.hypot(x2-x1,z2-z1)/2.5)
   for(let i=0;i<=count;i++){
     const x=x1+(x2-x1)*i/count,z=z1+(z2-z1)*i/count
     kit.beam([x,y,z],[x,y+1.11,z],.074,rust)
     kit.slab(x-.12,x+.12,y-.023,y+.12,z-.12,z+.12,coal,'iron')
   }
   for(const h of [.36,.72,1.09])kit.beam([x1,y+h,z1],[x2,y+h,z2],h>1?.091:.044,h>1?gold:rust)
 }
 mass(-190,-132,2.7,4,quay,-192,0xa4a1aa,'floor',step)
 if(kit){
   quaySupports(kit)
   // Salt-tolerant cascades on the exposed rim, tapering between the
   // braces. Their crowns sit at the drain line just below the rail.
   for(const [x,w,h] of [[-186,3.24,4.88],[-174,5.4,6.35],[-168,1.17,2.01],
       [-157,2.83,3.7],[-143,3.45,6.47],[-136,4.16,4.71]])
     ivy.push([x,3.99,quay,w,h,'x',0,-1])
   for(const [z,w,h] of [[-233,3.52,5.15],[-229.74,1.53,2.76],[-210,3.21,4.1],[-200,4.71,6.18]])
     ivy.push([-132,3.98,z,w,h,'z',0,1])
 }
 for(const [u,v] of [[quay,-229.4],[-212,-192]]){
   mass(-132.54,-132,4,4.72,u,v,ash)
   rail(-132.27,u,-132.27,v,4.72,true)
 }
 mass(-189.97,-132.04,4,4.73,quay,quay+.55,ash)
 mass(-189.97,-132.04,4,4.73,-192.55,-192,ash)
 rail(-189.74,quay+.3,-132.27,quay+.3,4.73,true)
 rail(-189.74,-192.28,-132.27,-192.28,4.73,true)
 // Open the western edge for the hydraulic platform and stair landing.
 rail(-189.74,quay+.3,-189.74,liftNorth,4,true)
 rail(-189.74,-224.6,-189.74,-192.28,4,true)
 // A ring of overlapping chords keeps the planter round underfoot.
 for(let j=-10;j<=10;j++){
   const dx=Math.sqrt(4.4**2-(j*.415)**2)
   solid?.(X-dx,X+dx,4,5.03,Z+j*.415-.208,Z+j*.415+.208,step)
 }
 solid?.(X-.86,X+.86,4.98,8.1,Z-.18,Z+1.57,{tree:true})
 solid?.(X-.76,X+.7,7.63,11.2,Z+1.35,Z+2.69,{tree:true})
 // Six shallow porch steps and two opposed steel flights.
 for(let i=0;i<6;i++){
   const z=-211+i*.5
   mass(-167.65,-164.35,4,4.2+.2*i,z,z+.5,concrete,'floor',step)
 }
 mass(-177,-164,4,5.2,-208,-196,ash,'floor',step)
 rail(-176.9,-207.87,-167.84,-207.87,5.2)
 const porchFace=-204.73,roomFace=-204.53
 for(let level=0;level<3;level++){
   const y=5.2+4.4*level
   mass(-177,-176.4,y,y+3.98,-204.75,-196)
   if(level===2){
     mass(-164.6,-164,y,y+3.98,-204.75,-204.43)
     mass(-164.6,-164,y,y+3.98,-201.65,-196)
     mass(-164.6,-164,y+3.23,y+3.98,-204.43,-201.65)
   }else mass(-164.6,-164,y,y+3.98,-204.75,-196)
   mass(-176.4,-164.6,y,y+3.98,-196.65,-196,ash,'wall')
   mass(-176.4,-172.3,y,y+3.98,porchFace,roomFace,coal,'iron')
   mass(-169.7,-164.6,y,y+3.98,porchFace,roomFace,coal,'iron')
   mass(-172.3,-169.7,y+3.07,y+3.98,porchFace,roomFace,coal,'iron')
   mass(-177,-164,y+3.98,y+4.4,-208,-196,concrete,'floor',step)
   solarRacks(solid,kit,y+4.4,level)
   rail(-176.92,-207.94,-176.92,-204.65,y)
   if(level>0)rail(-176.92,-207.94,level===1?-165.7:-164.1,-207.94,y)
   if(level!==1)foreground(()=>{
     mass(-175.7,-173.25,y,y+.78,-198.46,-197.12,0xb07855,'wall',{noClimb:false})
     mass(-166.42,-164.6,y,y+.67,-201.68,-197.29,0x623a34,'wall',{noClimb:false})
   })
 }
 const e=-154.32
 mass(e,-151,9.24,9.6,-207.75,-201.5,ash,'floor',step)
 rail(-151.09,-207.69,-151.09,-201.56,9.6)

 rail(e,-201.56,-151.09,-201.56,9.6)
 for(let j=0;j<2;j++){
   const n=-207.59+j*3.03,s=n+2.94,x=j?e:-164,d=j?-1:1,y=j?9.6:5.2
   // Set the rail feet back from the adjacent walk and the other
   // flight. Leave enough room for someone standing on either rail.
   const edges=j?[n+.255,s-.035]:[n+.35,s-.245]
   const guard=incline('x',x,x+d*9.68,y+1.27,y+5.67)
   for(let i=0;i<22;i++){
     const a=x+i*.44*d,b=a+d*.44,h=y+(i+1)*.2
     mass(min(a,b),max(a,b),h-.55,h,n,s,ash,'floor',step)
     for(const z of edges){
       solid?.(min(a,b),max(a,b),h-.55,h+1.27,z-.055,z+.055,guard)
       if(!kit)continue
       if(i%4===0)kit.beam([a,h,z],[a,h+1.07,z],.075,rust)
     }
     kit?.slab(min(a,b)+.013,max(a,b)-.013,h-.06,h+.003,n-.023,n+.005,concrete,'iron')
   }
   if(kit)for(const z of edges){
     for(const h of [.61,1.21])kit.beam([x,y+h,z],[x+d*9.68,y+h+4.4,z],.084,gold)
     kit.beam([x,y-.19,z],[x+d*9.68,y+4.21,z],.135,rust)
   }
 }
 // A walkway projects from the middle balcony above the front edge of the lower flight.
 mass(-164,-151,9.21,9.6,-210.52,-207.75,ash,'floor',step)
 rail(-165.7,-210.42,-151,-210.42,9.6)
 rail(-151.08,-210.42,-151.08,-207.75,9.6)
 rail(-165.7,-210.42,-165.7,-207.94,9.6)
 mass(-165.7,-164,9.21,9.6,-210.52,-208,ash,'floor',step)
 // Surviving skeleton of the transit block. The southwest facade broke
 // away above the homes, leaving steel and a severed skywalk.
 for(let i=0;i<8;i++){
   const x=-189+7.4*i
   mass(x,x+1.26,4,i===0?22:28-(i%3)*1.24,-195.92,-192.5,ash,'wall')
 }
 mass(-188.96,-134,4,23.3,-193.18,-192.59,coal,'wall')
 // Broken ribbon windows seen from the service walk across the inlet.
 if(kit)for(let i=0;i<7;i++){
   const x=-187.65+7.4*i
   for(let j=0;j<3;j++){
     const y=5.84+5.46*j
     kit.slab(x,x+5.97,y-.34,y,-192.82,-192.01,ash)
     kit.slab(x,x+5.97,y+3.41,y+4.92,-192.71,-192.39,j===1?rust:steel,'wall')
     for(let a=0;a<4;a++)if((a+i*3+j*2)%6!==0){
       const l=x+1.48*a
       kit.slab(l,l+1.36,y+.1,y+3.23,-192.62,-192.48,(a+j)%4?0x344453:0x515964,'iron')
     }
   }
   if(i%2===0)ivy.push([x+2,23.3,-192.36,3,3+i*.42,'x',0,1])
 }
 for(const x of [-188.4,-181,-177.99,-150.84,-144.1,-136.7]){
   const n=x< -178?-207.52:x===-151?-208.63:-201.38
   mass(x,x+.97,4,x===-188.4?23:26.7,n,n+1.2,ash,'wall')
 }
 mass(-189,-177.3,4,5.02,-207.3,-197.22,ash,'wall')
 mass(-188.94,-177.38,5.02,20,-199,-197.89,coal,'wall')
 mass(-146,-134.4,4,4.7,-204,-195,ash,'wall')
 mass(-145.95,-134.48,4.7,8.2,-199.5,-195.06,coal,'wall')
 // Pairs turn towards each other, or away from the prevailing wind.
 // Approximate each rotated seat with four short collidable sections.
 const seats=[[-141.7,-211.85,.42,1],[-171.9,-230.3,2.68,0],[-160,-233.75,-3.049,2],
   [-182.31,-216.25,1.78,0],[-149.47,-231.03,-2.89,0]]
 function local(x,z,a){
   const c=cos(a),s=sin(a)
   return (u,y,d)=>[x+c*u-s*d,y,z+s*u+c*d]
 }
 foreground(()=>{
   for(const [x,z,a] of seats){
     const p=local(x,z,a)
     for(let i=0;i<4;i++){
       const [l,,n]=p(-1.29+.86*i,4,0),w=.453*(Math.abs(cos(a))+Math.abs(sin(a)))
       solid?.(l-w,l+w,4,4.59,n-w,n+w,{noClimb:false})
       const [u,,v]=p(-1.29+.86*i,4,.42)
       const r=.43*Math.abs(cos(a))+.115*Math.abs(sin(a)),d=.43*Math.abs(sin(a))+.115*Math.abs(cos(a))
       solid?.(u-r,u+r,4.59,5.42,v-d,v+d)
     }
   }
 })
 // The break in the suspended track is framed by a surviving west
 // abutment and three lengths of concrete along the sea-facing edge.
 const legs=[[-188.14,-233.91,25],[-185.86,-233.91,24.6],[-178.53,-233.91,20.06],
   [-154.55,-233.91,13.83],[-144,-233.91,17.63],[-135.2,-233.91,18.92],
   [-188.14,-219.31,23.88],[-185.86,-219.31,23.88],[-188.14,-207.65,23.88]]
 foreground(()=>{
   for(const [x,z,h] of legs)mass(x-.63,x+.63,4,h,z-.66,z+.66,ash,'wall')
 })
 const beds=[[-182.2,-232.78,2.44],[-166.9,-233.19,2.85],[-150.37,-233.22,2.16],
   [-139.87,-233.18,2.16],[-187.17,-213.51,1.78]]
 foreground(()=>{
   for(const [x,z,w] of beds){
     mass(x-w,x+w,4,4.6,z-.84,z+.84,0x959396,'wall',{noClimb:false})
     mass(x-w+.12,x+w-.12,4.6,4.71,z-.76,z+.76,0x604e41,'wall')
   }
 })
 // Irregular capped chunks sit on their local slab, including the two
 // different foundations which project from the ruined block.
 const rubble=[]
 function broken(x,z,y,h,w,d){
   rubble.push([x,z,y,h,w,d])
   solid?.(x-w*.81,x+w*.81,y,y+h*.87,z-d*.82,z+d*.82,{noClimb:false})
 }
 for(const [x,z,y] of [[-185,-206.18,5.02],[-180.2,-206.18,5.02],
      [-147.16,-204.92,4],[-141.34,-202.97,4.7],[-150.37,-209.16,4]]){
    broken(x-.32,z,y,1.36,.76,.73)
    broken(x+.62,z-.39,y,.82,.49,.54)
    broken(x-.9,z-.51,y,.57,.58,.41)
    if(y===4)broken(x+.25,z-1.08,y,.41,.56,.39)
 }
 // Low tables, stacked grow boxes and a shaded crop stall.
 const tables=[[-174.98,-229.63],[-180.88,-215.62],[-143.95,-212.25]]
 const awning=[[-185.28,-218.36],[-179.37,-218.36],[-185.28,-212.11],[-179.37,-212.11]]
 const crops=[[-184.37,-216.4],[-184.37,-214.71],[-184.37,-213.18],[-180.65,-212.87],[-177.3,-231.21]]
 foreground(()=>{
   for(const [x,z] of tables)solid?.(x-.52,x+.52,4,4.72,z-.48,z+.48,{noClimb:false})
   for(const [x,z] of awning)solid?.(x-.12,x+.12,4,8,z-.12,z+.12)
 })
 for(let j=0;j<6;j++){
   const t=(j+.5)/6,y=8.35-.75*t-.45*sin(Math.PI*t)
   solid?.(-185.49+j*6.31/6,-185.49+(j+1)*6.31/6,y-.1,y+.1,-218.54,-211.96)
 }
 foreground(()=>{
   for(const [x,z] of crops)solid?.(x-.68,x+.68,4,4.64,z-.39,z+.39)
 })
 for(const x of [-150.93,-144.09,-136.82])mass(x,x+1.23,4,23.68,-207.66,-201.38,ash,'wall')

 if(!kit)return
 const {slab,face,line,beam,mul}=kit
 let seed=726
 const rnd=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const white=0xffedbf
 function herb(x,y,z,h,c=0x96af49){
   for(let j=0;j<11;j++){
     const a=j*2.4,r=h*rnd(.27,.75),up=h*rnd(.34,1)
     const p=(f,d,k)=>[x+f*r*cos(a)+d*h*sin(a),y+up*k,z+f*r*sin(a)-d*h*cos(a)]
     const b=p(0,0,0),m=p(.61,0,.96),t=p(1,0,.7)
     for(const s of [-1,1]){
       const q=p(.55,.136*s,.73)
       face([b,q,m],mul(c,rnd(.32,.82)),'lit')
       face([t,m,q],mul(c,rnd(.69,1.23)),'lit')
       face([b,t,q],0x3b5826,'lit')
     }
   }
 }
 function boxGarden(x,y,z,red=false){
   slab(x-.64,x+.64,y,y+.59,z-.36,z+.36,0xa47953,'wall')
   slab(x-.68,x+.68,y+.55,y+.64,z-.39,z+.39,0xccccbe)
   for(const u of [-.58,.58])slab(x+u-.03,x+u+.03,y,y+.61,z-.405,z+.408,coal,'iron')
   herb(x-.22,y+.61,z,.76);herb(x+.26,y+.61,z,.69,0x8a972f)
   if(!red)return
   for(const u of [-.44,0,.44])beam([x+u,y+.61,z],[x+u,y+2.3,z],.038,0xc79c56)
   for(let n=0;n<4;n++){
     const h=y+1.05+n*.37
     beam([x-.59,h,z],[x+.59,h,z],.032,0xd7a062)
     herb(x+rnd(-.32,.32),h-.15,z,.54,0x748a27)
     const u=x+rnd(-.36,.36)
     // Tie small clusters of ripe fruit to the trellis.
     beam([u,h,z],[u,h+.04,z-.26],.019,0x729446)
     const fruit=(a,b)=>[u+b*cos(a),h-.05,z-.26+b*sin(a)]
     for(let i=0;i<6;i++){
       const a=fruit(i*tau/6,.117),b=fruit((i+1)*tau/6,.117)
       face([a,b,[u,h-.166,z-.26]],0x973129,'iron')
       face([b,a,[u,h+.066,z-.26]],n%2?0xf96d32:0xe44324,'iron')
     }
   }
 }
 // Bent steel runners and individual reclaimed boards. Rotation, lean
 // and blanket placement vary, while the original wood palette remains.
 function board(p,l,r,b,t,n,s,c,m='wall'){
   const a=p(l,b,n),d=p(l,t,n),e=p(l,b,s),h=p(l,t,s)
   const B=p(r,b,n),C=p(r,t,n),F=p(r,b,s),G=p(r,t,s)
   face([e,F,G,h],c,m);face([B,a,d,C],c,m)
   face([F,B,C,G],c,m);face([a,e,h,d],c,m)
   face([h,G,C,d],mul(c,1.17),m);face([a,B,F,e],mul(c,.57),m)
 }
 foreground(()=>{
   for(const [x,z,a,blanket] of seats){
     const p=local(x,z,a),back=(u,h,d)=>p(u,h,d+.16*(h-4.61))
     for(const u of [-1.26,1.26]){
       board(p,u-.133,u+.133,4,4.094,-.47,.46,coal)
       line([p(u,4.04,-.38),p(u,4.45,-.25),p(u,4.45,.29),p(u,4.04,.38)],.094,coal)
       beam(p(u,4.42,.29),back(u,5.38,.402),.083,steel)
       line([p(u,4.55,-.27),p(u,4.87,-.33),p(u,4.88,.33)],.058,steel)
     }
     for(let i=0;i<4;i++)board(p,-1.71,1.71,4.48,4.57,-.45+i*.207,-.26+i*.207,i%2?0xa66b43:0xab7950)
     for(let i=0;i<3;i++)board(back,-1.73,1.73,4.658+i*.265,4.89+i*.265,.275,.356,i%2?0x975934:0xb98356)
     if(blanket){
       const tint=blanket===1?0xba3952:0x467381
       for(let i=0;i<9;i++){
         const u=-.86+i*.104,c=i%3?tint:0xebe2ba
         board(p,u,u+.103,4.578,4.62,-.46,.246,c,'iron')
         board(p,u,u+.103,4.276,4.619,-.504,-.452,c,'iron')
         beam(p(u,4.281,-.48),p(u-.026,4.167,-.49),.012,white)
       }
     }
     herb(...p(1.62,4,.32),.72)
   }
 })
 for(const [x,z,y,h,w,d] of rubble){
   const pts=[[-1,-.43],[-.45,-1],[.71,-.79],[1,.21],[.36,.94],[-.81,.75]]
   const base=pts.map(([a,b])=>[x+w*a,y-.087,z+d*b])
   const cap=pts.map(([a,b])=>[x+w*(a*.84-.11),y+h*(.84-.21*a+.09*b),z+d*b*.79])
   face(cap.slice().reverse(),concrete,'wall')
   for(let j=0;j<6;j++){
     const t=(j+1)%6
     face([base[j],cap[j],cap[t],base[t]],j%2?ash:0xb6ada3,'wall')
   }
   if(h>1.2)line([[x-.37,y+h*.71,z],[x-.47,y+h+.27,z],[x-.66,y+h+.31,z-.08]],.024,rust)
   herb(x+w*.53,y,z-d*.63,.56)
 }
 // Independent seeds keep the rest of the court fixed as the lift approach clears.
 seed=490855770
 foreground(()=>{
   for(const [x,z] of tables){
     slab(x-.47,x+.47,4,4.63,z-.398,z+.398,0x754934,'wall')
     for(const u of [-.31,.31])slab(x+u-.073,x+u+.073,4,4.66,z-.411,z+.411,steel,'iron')
     slab(x-.53,x+.53,4.64,4.72,z-.48,z+.48,0xb18b67,'wall')
     for(let i=0;i<2;i++){
       const u=x-.24+.43*i
       beam([u,4.72,z],[u,4.91,z],.091,i?white:0x59829f,'iron',7)
       beam([u,4.88,z],[u,4.916,z],.078,coal,'iron',7)
       line([[u+.051,4.77,z],[u+.14,4.76,z],[u+.14,4.87,z],[u+.06,4.87,z]],.014,ash)
     }
   }
   for(const [x,z] of crops)boxGarden(x,4,z,true)
   for(const [x,z] of awning){
     const y=x<-182?8.31:7.61
     beam([x,4,z],[x,y+.13,z],.134,rust)
     slab(x-.19,x+.19,4,4.25,z-.19,z+.19,coal)
     beam([x,y-.92,z],[x+(x<-182?1:-1),y+(x<-182?-.124:.124),z],.073,steel)
   }
 })
 // Five sewn, bowed strips form a little blue drying shelter. The
 // broken rail line overhead makes a natural anchor for utility wires.
 for(const z of [-218.36,-212.11])beam([-185.28,8.31,z],[-179.37,7.61,z],.108,coal)
 for(const x of [-185.28,-179.37]){
   const y=x<-182?8.31:7.61
   beam([x,y,-218.36],[x,y,-212.11],.089,steel)
 }
 for(let i=0;i<7;i++){
   const p=(u,v,s=0)=>[-185.49+6.31*u,8.35-.75*u-.45*sin(Math.PI*u)-s,-218.54+(i+v)*.94]
   const paint=i===2?0x947754:i===5?0x8a9fa0:0x3d6978
   for(let j=0;j<6;j++){
     const l=j/6,r=(j+1)/6,q=[p(l,0),p(l,1),p(r,1),p(r,0)]
     face(q,paint,'wall');face(q.slice().reverse(),0x30444f,'wall')
   }
   const trim=[p(1,0),p(1,1),p(1,1,.34),p(1,.4,.42),p(1,0,.35)]
   face(trim,paint,'wall');face(trim.slice().reverse(),0x475163,'iron')
 }
 for(let j=0;j<5;j++){
   const y=7.88+j*4.42
   slab(-189,-134.5,y,y+.55,-196.1,-192.8,ash,'wall')
   if(j<3)slab(-189,-177.41,y,y+.65,-207.34,-198.65,ash,'wall')
   if(j<4)slab(-150.76,-136,y,y+.62,-207.52,-197.6,ash,'wall')
   if(j>2)slab(-181,-144,y,y+.61,-207.36,-195.02,ash,'wall')
   if(j>1)for(const x of [-183,-161,-145]){
     const e=x-4.2
     slab(e,x+2,y+.53,y+.88,-207.5,-206.9,concrete)
     line([[e,y+1.79,-207.34],[x+2,y+1.79,-207.34]],.069,rust)
     for(let i=0;i<4;i++)beam([e+2*i,y+.86,-207.34],[e+2*i,y+1.79,-207.34],.042,coal)
     ivy.push([x,y+.84,-207.52,rnd(1,3.4),rnd(1.5,4.7),'x',0])
   }
 }
 for(let i=0;i<5;i++){
   const x=-162+i*1.6
   slab(x,x+.58,18.4,25.1,-207.48,-206.2,ash)
 }
 // A missing span separates the two broken ends of the elevated track.
 // The long upper opening keeps the sunset visible between the piers.
 foreground(()=>{
   for(const [x,z,h] of legs){
     slab(x-.77,x+.77,4,5.45,z-.81,z+.81,0x69616a,'wall')
     slab(x-.722,x+.722,5.44,5.71,z-.73,z+.73,0xa94e2f)
     slab(x-.73,x+.73,h-1.39,h-.84,z-.78,z+.78,concrete)
     slab(x-.261,x+.261,5.71,h-1.39,z+.66,z+.695,steel,'iron')
     for(let j=0;j<3;j++)slab(x-.232,x+.232,6.34+j*.25,6.46+j*.25,z+.698,z+.729,gold,'iron')
     if(x<-180)ivy.push([x+.67,h-.82,z,.85,2.66,'z',0,1])
     else ivy.push([x,h-.87,z+.79,1.39,2.95,'x',0,1])
   }
 })
 for(const [x,X,y] of [[-188.6,-173.13,19.02],[-161.9,-135.09,12.43],[-144.54,-134.54,16.28]]){
   slab(x,X,y,y+.86,-234.52,-233.16,ash,'wall')
   slab(x+.08,X-.12,y+.86,y+1.11,-234.64,-232.95,concrete)
   slab(x+.13,X-.09,y+.14,y+.33,-233.16,-233.1,rust,'iron')
   const points=legs.filter(([u,z])=>z===-233.91&&x<=u&&u<=X)
   for(const [u,z] of points){
     for(const s of [-1,1]){
       const x1=u+s*3.19
       if(x1<x||x1>X)continue
       beam([u,y-3.49,z],[x1,y+.19,z],.447,steel,'wall')
       beam([u,y-2.16,z],[x1,y+.27,z],.17,rust)
     }
   }
   const d=x<-170?X:x
   for(let j=0;j<6;j++){
     const z=-234.43+.198*j,h=y+.27+rnd(0,.39),t=x<-170?1:-1
     line([[d,h,z],[d+t*rnd(.46,1.07),h-.15,z],[d+t*rnd(1.1,2.3),h-rnd(.3,1.63),z-.17]],.047,rust)
   }
   ivy.push([d+(x<-170?-2.04:2.04),y+1.14,-232.99,2.67,3.44,'x',0,1])
 }
 // A surviving diagonal, two snapped rails, and a pair of gently sagging
 // conductors give the remains the same silhouette from both approaches.
 for(const [start,d,len] of [[-207,-1,4],[-234.45,1,2]]){
   for(let i=0;i<len;i++){
     const z=start+d*i*3.6,end=z+d*3.6
     for(const x of [-188.76,-185.2]){
       beam([x,21,z],[x,21,end],.166,rust)
       beam([x,21,z],[x,23.43,end],.135,ash)
       beam([x,21,z],[x,23.43,z],.09,coal)
     }
     slab(-189,-185,23.43,24,min(z,end),max(z,end),ash,'wall')
     beam([-185.13,24,z],[-185.13,25.08,z],.06,rust)
     beam([-185.13,25,z],[-185.13,25,end],.06,rust)
   }
   for(let j=0;j<11;j++){
     const x=rnd(-189,-185),z=start+d*3.6*len,y=rnd(23.43,24)
     line([[x,y,z],[x+.21,y-.08,z+d*rnd(.42,1.4)],[x+.14,y-rnd(.3,2.4),z+d*rnd(1.4,2.7)]],.041,rust)
   }
 }
 for(const [x,z,X,Z,y,Y,drop] of [[-178.5,-233.86,-154.6,-233.92,19,12.74,6.15],
   [-185.8,-219.31,-185.4,-233.98,22.28,22.71,6.22],[-188.14,-219.31,-188.14,-207.65,19.6,19.7,4.23]]){
   for(const d of [0,.42]){
     const q=[]
     for(let i=0;i<=17;i++){
       const t=i/17
       q.push([x+(X-x)*t+d*.4,y+(Y-y)*t-4*t*(1-t)*(drop+d),z+(Z-z)*t+d])
     }
     line(q,d?.045:.078,d?rust:coal)
   }
 }
 // Fixed saddles tie the surviving service lines back into the roof.
 for(const x of [-180,-162]){
   slab(x-.49,x+2.08,25.48,26.28,-207.78,-206.98,steel,'wall')
   for(let j=0;j<6;j++){
     const u=x+j*.31
     beam([u,26,-207.74],[u,26,-208.08],.167,rust,'iron',7)
   }
 }
 for(let j=0;j<6;j++){
   const x=-180+j*.31,points=[]
   for(let k=0;k<=12;k++){
     const f=k/12
     points.push([x+18*f,26-(5+j*.59)*sin(f*Math.PI),-207.86-(.45+.16*j)*sin(f*Math.PI)])
   }
   line(points,j%3?.076:.148,j===1?rust:coal)
 }
 for(const x of [-185,-180,-146.5,-141]){
   const z=x< -160?-207.33:-204.3
   for(let i=0;i<5;i++)herb(x+rnd(-2,2),4.01,z-rnd(.35,1.62),rnd(.6,1.33),i%2?0x829343:0x697531)
 }
 function home(y,i){
   const paint=[0x354880,0xa53c41,0x89a050][i],z=porchFace-.08
   // Both sides of a pane must clear the dark lattice. Use the same
   // amber paper on both faces and keep the split curtain in the opening.
   const inside=roomFace+.036
   for(const [l,r] of [[-176.39,-172.3],[-169.7,-164.61]]){
     const w=(r-l)/6
     for(let j=0;j<6;j++)for(let k=0;k<4;k++){
       const c=[0xe4893b,0xffb55c,0xffcd82,0xef8735][k]
       slab(l+j*w+.047,l+(j+1)*w-.047,y+.36+k*.675,y+.989+k*.675,z,inside,mul(c,rnd(.64,1.14)),'window')
     }
     for(let j=0;j<6;j++)slab(l+j*w+.019,l+(j+1)*w-.019,y+3.19,y+3.66,z,inside,0xd57a3c,'window')
   }
   for(let j=0;j<2;j++){
     const x=-172.27+1.28*j
     for(let k=0;k<7;k++){
       const u=x+.177*k,d=rnd(.01,.095)
       slab(u,u+.1765,y+2.32+rnd(0,.07),y+3.14,z-d,z+.019,mul(paint,k%2?.64:1.7),'iron')
     }
     beam([x+.62,y+2.46,z-.106],[x+.62,y+2.91,z-.106],.041,white,'lit')
     for(const d of [-1,1])beam([x+.62,y+2.56,z-.106],[x+.62+d*.19,y+2.77,z-.106],.038,white,'lit')
   }
   // The furnished middle apartment has its own cot, mat and workbench.
   if(i!==1){
     foreground(()=>{
       slab(-166.34,-164.65,y+.68,y+.87,-201.56,-197.43,paint,'wall')
       slab(-166.16,-164.83,y+.89,y+1.05,-198.27,-197.54,0xf8d4a6)
     })
     slab(-173.7,-168,y+.01,y+.034,-202.8,-198.7,paint,'wall')
     for(const x of [-172.56,-172.45,-169,-168.86])slab(x,x+.06,y+.034,y+.051,-202.77,-198.73,gold)
     foreground(()=>{
       slab(-175.53,-173.4,y+.76,y+.86,-198.51,-197,0xca843e)
       slab(-175.12,-174.69,y+.86,y+1.49,-198.19,-197.77,white,'lamp')
       slab(-175.16,-174.65,y+1.48,y+1.56,-198.24,-197.72,coal)
     })
   }
   slab(-173.62,-168.54,y+1.23,y+3.06,-196.71,-196.66,0x673a2b)
   slab(-173.47,-168.7,y+1.37,y+2.92,-196.74,-196.71,0xe49848,'window')
   for(let i=0;i<4;i++)slab(-172.67+i,-172.57+i,y+1.36,y+2.93,-196.79,-196.74,0x673a2b)
   foreground(()=>{
     boxGarden(-175.65,y,-206.88,i!==1)
     if(i!==0)boxGarden(-168.55,y,-207.26,false)
   })
 }
 for(let i=0;i<3;i++)home(5.2+i*4.4,i)
 line([[-164.5,12.62,-208.47],[-160.3,12.08,-208.47],[-154.54,12.75,-208.47]],.031,coal)
 for(let i=0;i<4;i++){
   const x=-164+i*2.28,y=12.08+.119*Math.abs(x+160.3),z=-208.49
   for(let j=0;j<9;j++){
     const u=x+.175*j
     slab(u,u+.1745,y-1.39+rnd(-.04,.05),y+.04,z-.045*sin(j*2),z+.065,mul(i===2?0x7d82a6:0xf3e1ce,.81+rnd(0,.24)),'iron')
   }
   if(!i||i===3)slab(x,x+1.54,y-1.14,y-1.05,z-.059,z-.045,0x913933,'iron')
 }
 // Segment joints trace the base of the reclaimed circular tree well.
 const pt=(a,r,y)=>[X+r*cos(a),y,Z+r*sin(a)]
 for(let i=0;i<36;i++){
   const a=(i+.02)*tau/36,b=(i+.98)*tau/36,c=i%3?0xc4b6a6:0xb2a8a3
   face([pt(a,4.4,4),pt(a,4.4,5.03),pt(b,4.4,5.03),pt(b,4.4,4)],c,'wall')
   face([pt(a,4.4,5.03),pt(a,3.89,5.03),pt(b,3.89,5.03),pt(b,4.4,5.03)],concrete)
   face([pt(a,3.89,4.98),pt(a,3.89,5.03),pt(a,4.4,5.03),pt(a,4.4,4.98)],0x684f48)
   face([[X,5,Z],pt(b,4.16,5),pt(a-.008,4.16,5)],0x544331,'wall')
   if(!(i%2))herb(...pt(a,rnd(2.35,3.72),5),rnd(.43,.89),i%6?0x8b9939:0x69832d)
   if(i%3===0)beam(pt(a,4.42,4),pt(a,4.42,5.05),.097,0x683b26)
 }
 maple(kit,X,5,Z,10.87,75)
 for(let i=0;i<12;i++){
   const [x,y,z]=lights[i],a=i*tau/12
   const q=(r,d,k)=>[x+cos(a)*d-sin(a)*r,y+k,z+sin(a)*d+cos(a)*r]
   beam(q(0,0,.25),q(0,.25,.25),.068,rust)
   const p=(j,v,r)=>q(r*cos(tau*j/10),.22+r*sin(tau*j/10),v)
   const mesh=[[-.285,.08],[-.187,.216],[0,.269],[.187,.216],[.285,.08]]
   for(let j=0;j<10;j++){
     for(let m=0;m<4;m++){
       const [v,r]=mesh[m],[w,R]=mesh[m+1]
       face([p(j,v,r),p(j,w,R),p(j+1,w,R),p(j+1,v,r)],m===0||m===3?0xffb928:0xfff19a,'lamp')
     }
     beam(p(j,0,.271),p(j+1,0,.271),.014,coal)
     if(j%2===0)line(mesh.map(([v,r])=>p(j,v,r+.006)),.019,0x874722)
   }
   beam(q(0,.22,.248),q(0,.22,.34),.1,coal,'iron',7)
 }
 // Fallen maple leaves form a loose drift away from the wind.
 for(let i=0;i<160;i++){
   const [x,y,z]=pt(rnd(0,tau),4.7+rnd()**2*12,4.039),r=rnd(.056,.18),a=rnd(0,tau)
   const point=(b,d)=>[x+r*d*cos(a+b),y+.017*d,z+r*d*sin(a+b)]
   for(let k=-2;k<=2;k++)face([[x,y,z],point(k*.91+.42,.49),point(k*.91,1.27-.19*Math.abs(k)),point(k*.91-.42,.49)],k%2?0xda3e2a:0xf3722c,'lit')
 }
 foreground(()=>{
   for(const [x,z,w] of beds){
     if(z===-213.51)seed=627838753
     for(let j=0;j<7;j++)herb(x+(j-3)*(w-.38)/3,4.69,z+rnd(-.38,.38),rnd(.65,1.24),j%2?0x789137:0x879a4b)
     for(let j=0;j<3;j++){
       const u=x+rnd(-w+.4,w-.4),v=z+rnd(-.53,.53),h=4.98+rnd(.18,.77)
       beam([u,4.69,v],[u+.13,h,v+.06],.021,0x839836)
       for(let i=0;i<5;i++){
         const a=i*tau/5
         beam([u+.13,h,v+.06],[u+.13+.106*cos(a),h+.034,v+.06+.106*sin(a)],.051,j%2?0xff9655:0xeb4571,'lit')
       }
     }
   }
 })
 // Fluted power trunks, shattered screens and exposed reclaimed service
 // lines give the unoccupied bays a silhouette behind the inhabited stack.
 for(const x of [-148.7,-141.2,-185.8,-182.6]){
   const wall=x<-160?-207.38:-207.6
   for(const y of [8.57,13.01,17.43]){
     const w=x<-160?2.65:4.84
     slab(x,x+w,y,y+.78,wall,wall+.43,ash,'wall')
     slab(x+.28,x+w-.28,y+.22,y+.51,wall-.03,wall,0x314660)
     for(let j=0;j<4;j++){
       const u=x+j*w/4
       beam([u,y+.76,wall+.14],[u,y+3.65,wall+.14],.063,coal)
       if(rnd()>.37)continue
       const h=y+rnd(1.15,2.11),s=u+w/4
       face([[u,y+3.65,wall+.14],[s,y+3.65,wall+.14],[s,h+.31,wall+.14],[u+.32,h+.74,wall+.14]],0x494358,'iron')
     }
     if(x>-160){
       const a=x+1.96
       slab(x-.12,x+w+.12,y-.14,y+.09,wall-.73,wall+.05,0xccb091)
       ivy.push([a,y+.06,wall-.74,rnd(1.58,3.4),rnd(2.1,5.8),'x',0])
     }
   }
 }
 for(const x of [-150.93,-144.09,-136.82]){

   slab(x+.15,x+1.08,5.21,22.75,-207.78,-207.64,coal,'wall')
   for(const i of [0,1,2]){
     const u=x+.35+i*.26
     beam([u,5.3,-207.91],[u,22.72,-207.91],.14,i===0?rust:0x68717c)
     for(let j=0;j<6;j++)beam([u,5.7+3*j,-207.91],[u,5.92+3*j,-207.91],.172,0x342b33)
   }
   for(const y of [5.3,9.62,14,19.62,23.52]){
     slab(x-.36,x+1.68,y,y+.32,-208.16,-207.62,0xc2926b)
     ivy.push([x+.56,y+.32,-208.16,rnd(.8,1.85),rnd(1.2,3.1),'x',0])
   }
   for(let j=0;j<7;j++)herb(x-1.3+j*.53,4,-208.17-rnd(.05,.81),rnd(.54,1.47),j%2?0x759734:0x94aa50)
 }
 for(const x of [-156.8,-170.4]){
   for(const y of [9.61,14.02]){
     if(x===-156.8&&y>10)continue
     const z=x===-156.8?-210.49:-207.98
     for(const u of [x-2.13,x+2.13]){
       slab(u-.88,u+.88,y,y+.22,z-.17,z+.38,0x725037,'wall')
       for(let i=0;i<4;i++)herb(u-.56+i*.38,y+.19,z+.09,rnd(.35,.72))
       ivy.push([u,y+.19,z-.21,1.43,rnd(.86,2.13),'x',0])
     }
   }
 }
 const extra=[]
 function porch(x,y,z){
   beam([x,y+.22,z],[x,y+.58,z],.038,coal)
   beam([x,y-.22,z],[x,y+.22,z],.183,0xffe69d,'lamp',8)
   for(const h of [y-.27,y+.22])beam([x,h,z],[x,h+.067,z],.226,0x662f2c,'iron',8)
   for(let j=0;j<6;j++){
     const u=x+.184*cos(j*tau/6),w=z+.184*sin(j*tau/6)
     beam([u,y-.22,w],[u,y+.22,w],.016,rust)
   }
   extra.push(new T.Vector3(x,y,z-.23))
 }
 // A string of salvaged lamps outlines the drying shelter.
 const twine=[]
 for(let i=0;i<=16;i++){
   const t=i/16
   twine.push([-179.32,7.57-1.98*t*(1-t),-218.36+t*6.25])
 }
 line(twine,.029,coal)
 for(const i of [2,6,10,14]){
   const [x,y,z]=twine[i]
   porch(x,y-.51,z)
 }
 for(let i=0;i<3;i++){
   const y=5.2+i*4.4
   for(const x of [-175.6,-165.95]){
     porch(x,y+2.69,-206.74)
     beam([x,y+3.26,-206.74],[x,y+3.94,-206.74],.038,coal)
     beam([x,y+3.9,-206.74],[x,y+3.99,-206.74],.13,rust,'iron',8,true)
   }
   for(const x of [-174.54,-167.75]){
     extra.push(new T.Vector3(x,y+1.64,-204.98))
     extra.push(new T.Vector3(x,y+1.64,-205.12))
   }
   slab(-176.85,-164.12,y+3.9,y+3.935,-207.85,-207.78,0xffad50,'lamp')
   slab(-176.84,-164.12,y-.138,y-.086,-208.01,-207.97,0xe69a47,'lamp')
 }
 // Keep the end lamps in place beneath the stair gallery.
 for(let i=0;i<8;i++)porch(-163.92+i*1.8,8.68,-210.27)
 for(let j=0;j<3;j++){
   const y=5.2+4.4*j
   for(let i=0;i<4;i++){
     const x=-173.5+i*1.67
     slab(x,x+1.63,y+.01,y+.035,-205.89,-204.78,0xc88645,'wall')
   }
 }
 // Fragile amber strips illuminate the stair nosings.
 for(let j=0;j<2;j++)for(let i=0;i<22;i+=2){
   const n=-207.59+j*3.03,x=(j?e:-164)+i*(j?-.44:.44),h=5.2+4.4*j+.2*(i+1)
   for(const z of [n+.19,n+2.41])slab(x-.022,x+.022,h-.062,h-.029,z,z+.27,0xffb963,'lamp')
 }
 return glow(scene,extra,kit)

}

// Wet pavement catches the sunset and lantern reflections in one additive
// pass. Broken highlights follow the player's view without a second camera.
function glow(scene,extra,kit){
 const plane=new T.PlaneGeometry(57.8,-192-quay-.2)
 const mat=new T.ShaderMaterial({
   uniforms:{lampPower:kit.lampPower},
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    varying vec3 P;
    void main(){
      P=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
   fragmentShader:`
    varying vec3 P;
    uniform float lampPower;
    float hash(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*.1031);
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    void main(){
      vec2 q=P.xz-vec2(${X}.0,${Z}.0);
      vec2 eye=P.xz-cameraPosition.xz;
      float n=hash(floor(P.xz*vec2(7.,24.)));
      float gleam=hash(floor(P.xz*vec2(25.,15.)));
      vec2 wobble=vec2(n-.5,gleam-.5);
      vec2 R=eye/max(.24,cameraPosition.y-4.);
      vec2 m=q+.58*R+wobble*.27;
      float dist=length(m);
      float theta=atan(m.y,m.x)*1.9098593;
      vec2 nearest=vec2(dist-4.68,(fract(theta+.5)-.5)*2.4);
      float lantern=1.-smoothstep(.08,.46,length(nearest));
      float edge=smoothstep(4.38,4.47,length(q));
      float glow=exp(-1.34*abs(length(q)-4.48));
      float h=(-204.75-P.z)/max(.15,R.y);
      float u=P.x+h*R.x+wobble.x*.83+170.;
      float room=smoothstep(-5.,-4.,u)*(1.-smoothstep(4.4,5.3,u));
      room*=smoothstep(1.65,2.,h)*(1.-smoothstep(12.6,13.06,h))*smoothstep(-.03,.15,R.y);
      room*=smoothstep(.05,.27,fract((h-1.2)/4.4))*(1.-smoothstep(.63,.87,fract((h-1.2)/4.4)));
      vec2 joint=fract(P.xz*.5);
      float wet=.17+.83*n*gleam;
      vec3 pigment=vec3(1.,.51,.23)*(room*.91+lantern*.97+glow*.43)*lampPower;
      pigment+=vec3(.38,.36,.59)*smoothstep(2.,8.,length(R))*.39;
      pigment+=vec3(.65,.27,.08)*exp(-.09*length(P.xz-vec2(-171.,-207.)))*.43*lampPower;
      gl_FragColor=vec4(pigment,edge*wet*step(.014,min(joint.x,joint.y)));
    }`
 })
 const pavement=new T.Mesh(plane,mat)
 pavement.rotation.x=-Math.PI/2;pavement.position.set(-161,4.022,(quay-192)/2)
 pavement.name='Lantern Court · reflections'
 scene.add(pavement)
 // One atlas of light halos shared by the twelve lamps.
 const data=new Uint8Array(64*64*4)
 for(let j=0;j<4096;j++){
   const r=Math.hypot((j%64)-31.5,Math.floor(j/64)-31.5)/32
   data.set([255,109,24,Math.round(155*max(0,1-r)**2.5)],j*4)
 }
 const tex=new T.DataTexture(data,64,64);tex.needsUpdate=true;tex.magFilter=T.LinearFilter
 const g=new T.BufferGeometry().setFromPoints(lights.map(([x,y,z])=>new T.Vector3(X+(x-X)*1.103,y,Z+(z-Z)*1.103)).concat(extra))
 const halos=new T.Points(g,new T.PointsMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,size:5.1}))
 kit.lampHalo(halos.material)
 halos.name='Lantern Court · amber bloom'
 scene.add(halos)
 const trees=scene.children.filter(m=>m.userData.mapleX!==undefined)
 return (t,cam)=>{
   const {z}=cam.position
   for(const tree of trees)tree.visible=z<-28
   pavement.visible=halos.visible=z<-45
 }
}
