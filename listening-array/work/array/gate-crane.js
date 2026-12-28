import {foreground} from './foreground.js'
import {Group,MathUtils} from 'three'
import {ladder} from './underpass.js'
import {weathered} from './surfaces.js'

const cx=-82.5,cz=-203.5,landing=10.71,deck=16.68
const steel=0x51515e,edge=0x74717a,iron=0x30323f,ink=0x191922,
      ochre=0xe89331,cream=0xeee2ca,stone=0xa9a3a1
const {PI,sin,cos,ceil,min,max}=Math
export const craneLadders=[
 {x:-81,z:-212.86,nx:0,nz:-1,base:4,top:landing},
 {x:-81,z:-208.12,nx:0,nz:-1,base:landing,top:deck}
]

// The landings, rails, ladder returns and lower bearing stay on the piers.
export function gateCrane(solid,k,ivy){
 k?.group('rainRoad')
 function box(x,X,y,Y,z,Z,c,m='wall',flags){
   solid?.(x,X,y,Y,z,Z,flags)
   k?.slab(x,X,y,Y,z,Z,c,m)
 }
 function rail(x,z,X,Z,h,startPost=true,endPost=true){
   solid?.(min(x,X)-.06,max(x,X)+.06,h,h+1.06,min(z,Z)-.06,max(z,Z)+.06,{cameraPass:true})
   if(!k)return
   const n=ceil(Math.hypot(X-x,Z-z)/2.25)
   // The long sides already own the four corner posts.
   for(let i=startPost?0:1;i<=(endPost?n:n-1);i++){
     const a=x+(X-x)*i/n,b=z+(Z-z)*i/n
     k.beam([a,h,b],[a,h+1.03,b],.092,iron)
   }
   for(const y of [.51,1.04])k.beam([x,h+y,z],[X,h+y,Z],.078,y>1?ochre:iron)
 }
 for(const [i,l] of craneLadders.entries()){
   const [x,X,z,Z]=i?[-87,-78,-208,-199]:[-92,-78,-212.6,-201]
   box(x,X,l.top-(i?1.02:.79),l.top,z,Z,steel,'shell',{step:true})
   ladder(solid,k,l)
   rail(x+.13,z+.12,l.x-.69,z+.12,l.top,false)
   rail(l.x+.69,z+.12,X-.13,z+.12,l.top,true,false)
   rail(X-.13,z+.12,X-.13,Z-.12,l.top)
   rail(x+.13,z+.12,x+.13,Z-.12,l.top)
   rail(x+.13,Z-.12,X-.13,Z-.12,l.top,false,false)
 }
 foreground(()=>{
   for(const x of [-91,-79]){
     box(x-.4,x+.4,-14.5,9.97,-212.09,-211.4,stone)
     k?.beam([x,10,-212.01],[x,6.84,-208],.32,iron)
   }
   for(const x of [-86,-79]){
     for(const z of [-200,-207]){
       box(x-.58,x+.59,-15,15.9,z-.59,z+.59,stone)
       k?.slab(x-.65,x+.65,15.34,15.75,z-.66,z+.66,iron,'iron')
     }
     // Brace the sides. Leave the passage between the two ladders open.
     k?.beam([x,landing,-200],[x,15.72,-207],.23,steel)
     k?.beam([x,landing,-207],[x,15.72,-200],.23,steel)
     solid?.(x-.16,x+.16,landing,15.72,-206.42,-200.58,{cameraPass:'open'})
   }
 })
 if(solid){
   // An inscribed stepped footprint leaves the corners of the deck walkable.
   for(const [a,b] of [[1.99,.83],[1.57,1.57],[.83,1.99]])
     solid(cx-a,cx+a,deck,19.28,cz-b,cz+b)
   return
 }
 ivy.push([-79.3,deck,-208.04,1.28,2.43,'x',0,-1,{seed:742}],
   [-77.95,deck,-201.3,2.14,2.83,'z',0,1,{seed:743}],
   [-77.95,landing,-205,1.89,3.23,'z',0,1,{seed:744}],
   [-88,landing,-212.64,2.81,3.73,'x',0,-1,{seed:745}])
 const ring=(y,Y,r,c)=>k.beam([cx,y,cz],[cx,Y,cz],r,c,'iron',32)
 ring(deck,16.88,2.35,steel)
 ring(16.88,17.12,2.06,steel)
 ring(17.12,18.36,1.98,iron)
 ring(18.32,18.57,2.14,steel)
 ring(18.57,18.84,2.19,ink)
 ring(18.84,19.1,2.42,edge)
 for(let i=0;i<64;i++){
   const a=2*PI*i/64
   const at=(r,y)=>[cx+r*cos(a),y,cz+r*sin(a)]
   k.beam(at(2.2,18.58),at(2.2,18.83),.082,steel,'iron',4,false)
   if(i%4===0)k.beam(at(2.16,16.88),at(2.16,17.02),.1,edge,'iron',6,true)
 }
 k.group('rainCrane')
 machinery(k)
 jib(k)
}

// Build the rotating machinery in its own frame. Local +X runs out along
// the boom and +Z is the operator's side facing the approach road.
function machinery(k){
 const box=(...a)=>k.slab(...a,'iron')
 const axle=(x,y,z,Z,r,c,n=12)=>k.beam([x,y,z],[x,y,Z],r,c,'iron',n,true)
 box(-5.95,4.05,19.1,19.56,-2.26,2.26,iron)
 box(-6.02,4.12,19.54,19.74,-2.34,2.34,steel)
 for(const z of [-2.19,2.19]){
   box(-5.96,4.06,19.19,19.52,z-.15,z+.15,edge)
   for(const x of [-5.8,-3.85,1.95,3.91])axle(x,19.36,z-.19,z+.19,.09,iron,6)
 }
 // Stacked ballast in a retaining cradle, separate from the winding drum.
 for(let i=0;i<3;i++){
   k.slab(-5.88,-3.73,19.74+i*.77,20.46+i*.77,-2,2,0xc6bcb2,'wall')
   if(i<2)box(-5.74,-3.88,20.46+i*.77,20.51+i*.77,-1.86,1.86,iron)
 }
 const head=[-1.55,25.82]
 for(const s of [-1,1]){
   const z=s*2.08
   for(const x of [-5.88,-3.73])box(x-.09,x+.09,19.71,21.85,z-.1,z+.1,iron)
   k.beam([-3.74,21.76,z],[-2.91,19.7,z],.127,steel)
   k.beam([-3.22,19.64,z],[...head,s*1.04],.235,steel)
   k.beam([.65,19.64,z],[...head,s*1.04],.205,steel)
   axle(-5.84,21.76,z-.19,z+.19,.19,edge,8)
   k.beam([-5.84,21.76,z],[...head,s*1.04],.052,ink,'iron',6)
   k.beam([head[0],head[1]+.22,s*1.04],[19.24,28.23,s*.71],.052,ink,'iron',6)
 }
 // The drum winds across the visible side of the chassis.
 const drum=(a,b,r,c)=>k.beam([a,20.74,.7],[b,20.74,.7],r,c,'iron',16,true)
 drum(-3.18,.48,.23,edge)
 drum(-2.88,.18,.72,ink)
 for(const x of [-2.88,.18]){
   drum(x-.08,x+.08,.92,steel)
   const bearing=x<0?x-.17:x+.17
   box(bearing-.08,bearing+.08,19.73,20.74,.46,.94,steel)
 }
 for(let i=0;i<22;i++){
   const x=-2.79+i*.132
   drum(x,x+.095,.77,0x625155)
 }
 axle(...head,-1.24,1.24,.4,edge,8)
 axle(...head,-1.35,1.35,.17,iron,6)
 k.beam([-1.88,20.74,-.06],[-1.88,26.04,0],.048,ink,'iron',6)
 k.beam([-1.88,26.04,0],[19.24,28.23,0],.048,ink,'iron',6)

 // A light enamel cab on the outboard edge, with wraparound glazing.
 box(.78,3.27,19.47,19.75,1.48,3.43,iron)
 box(.84,3.2,19.75,21.18,1.56,3.36,cream)
 box(.823,3.217,20.13,20.54,1.545,3.38,ochre)
 box(.83,3.21,21.18,22.82,1.55,3.37,ink)
 // Break up the glass with a broad sky reflection below the visor.
 function pane(x,z,X,Z,side){
   const p=(t,y)=>[x+(X-x)*t,y,z+(Z-z)*t]
   const a=p(0,21.29),b=p(1,21.29),c=p(1,22.71),d=p(0,22.71)
   const l=p(0,21.5),r=p(1,22.24)
   k.face([a,b,r,l],side?0x37405b:0x2b344c,'lit')
   k.face([l,r,c,d],side?0x2a334b:0x222b42,'lit')
 }
 for(const x of [.94,2.06]){
   pane(x,3.38,x+1.04,3.38,true)
   pane(x+1.04,1.54,x,1.54,true)
 }
 pane(3.22,3.24,3.22,1.68,false)
 pane(.82,1.68,.82,3.24,false)
 box(.8,3.24,21.12,21.18,1.52,3.41,edge)
 for(const x of [.84,3.2])for(const z of [1.56,3.36])
   box(x-.063,x+.063,21.14,22.86,z-.064,z+.064,0xafa69c)
 box(.71,3.33,22.82,23.02,1.44,3.48,steel)
 box(.76,3.28,23.02,23.1,1.49,3.43,0xada69d)
}

function jib(k){
 const axle=(x,y,z,Z,r,c,n=12)=>k.beam([x,y,z],[x,y,Z],r,c,'iron',n,true)
 const root=3.25,tip=19.24,high=27.77
 const lower=(i,s)=>[root+(tip-root)*i/8,20.37+(high-20.37)*i/8,s*(1.19-.057*i)]
 const upper=(i,s)=>{
   const [x,y,z]=lower(i,s)
   return [x-(i===8?0:.67),y+2.23-.185*i,z]
 }
 axle(root,20.37,-1.62,1.62,.31,iron)
 for(const s of [-1,1]){
   const z=s*1.43
   k.profile([[2.69,19.52],[3.84,19.52],[3.8,20.66],[3.53,20.96],[3,20.96],[2.72,20.7]],z-.115,z+.115,steel,'iron')
   axle(root,20.37,z-.21,z+.21,.2,edge,6)
   k.beam(lower(0,s),lower(8,s),.235,ochre)
   for(let i=0;i<8;i++){
     k.beam(upper(i,s),upper(i+1,s),.195,steel)
     k.beam(lower(i,s),upper(i,s),.121,iron)
     k.beam(upper(i,s),lower(i+1,s),.135,steel)
   }
   const plate=[[tip-1.06,high-.44],[tip+.32,high-.44],[tip+.71,high-.1],
     [tip+.71,high+.48],[tip+.34,high+.9],[tip-.48,high+.9],[tip-1.06,high+.42]]
   k.profile(plate,s*.76-.13,s*.76+.13,steel,'iron')
   axle(tip,high+.18,s*.76-.21,s*.76+.21,.226,edge,6)
 }
 for(let i=0;i<8;i++){
   k.beam(lower(i,-.91),lower(i,.91),.126,iron)
   k.beam(upper(i,-1),upper(i,1),.11,steel)
   k.beam(lower(i,-.92),lower(i+1,.92),.106,steel)
 }
 // Tackle runs over the tip sheaves, with both falls vertical at any yaw.
 axle(tip,high+.18,-.74,.74,.29,ink)
 for(const z of [-.38,.38]){
   axle(tip,high+.18,z-.14,z+.14,.54,iron,16)
   k.beam([tip,high,z],[tip,19.84,z],.051,ink,'iron',7)
 }
 k.slab(tip-.57,tip+.57,18.86,19.95,-.55,.55,ochre,'iron')
 for(const x of [tip-.39,tip+.39])for(const y of [19.05,19.76])
   axle(x,y,-.595,.595,.08,0x97632f,6)
 k.beam([tip,18.56,0],[tip,18.91,0],.235,ink,'iron',10)
 const hook=[[-.14,.04],[.14,.04],[.14,-.23],[.44,-.45],[.54,-.73],[.48,-1.02],
   [.27,-1.22],[-.07,-1.29],[-.35,-1.17],[-.5,-.95],[-.51,-.68],[-.41,-.58],
   [-.33,-.85],[-.16,-.99],[.07,-.99],[.22,-.85],[.22,-.67],[-.14,-.35]]
 k.profile(hook.map(([x,y])=>[tip+x,18.61+y]),-.135,.135,iron,'iron')
}

export function mountCrane(scene,runs){
 const pivot=new Group()
 pivot.name='Water Gate crane'
 pivot.position.set(cx,0,cz)
 scene.add(pivot)
 for(const [m,key] of runs)if(key==='rainCrane'){
   pivot.add(m)
   if(!m.name.endsWith('-lit'))m.material=weathered(m.material.clone(),false)
   m.castShadow=false // leave the moving arm out of cached shadows
 }
 // Park on the original heading between short, slow sweeps away from the dam.
 return t=>{
   const cycle=t%54
   const swing=MathUtils.smoothstep(cycle,12,28)-MathUtils.smoothstep(cycle,34,50)
   pivot.rotation.y=PI/2-.34*swing
 }
}
