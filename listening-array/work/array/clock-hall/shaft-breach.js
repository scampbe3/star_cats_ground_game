import {deckY,hallY,shaftEnd,soffitY,stairBay} from './levels.js'
import {ShapeUtils,Vector2} from 'three'
import {fallenCab,cabTop} from './fallen-cab.js'

const stone=0xc3b59e,aggregate=0x8f826f,red=0xac3928,iron=0x293539,steel=0x748082
const rust=0x984b2a,ochre=0xcb8c39,dark=0x182326
const edge=[[-22,16.4],[-20.98,16.4],[-20.82,14.42],[-20.21,13.64],[-20.53,13.08],
 [-19.74,12.65],[-19.81,11.87],[-19.31,11.99],[-18.81,11.19],[-18.48,11.27],
 [-17.64,11.02],[-16.97,11.28],[-16.6,11.15],[-15.85,11.73],[-15.49,11.64],[-15,12.09]]

// The stair head looks directly into the near lift well. A low concrete
// sill survives across the landing, then the casing turns north.
export function shaftBreach(solid,k,ivy){
 const z=stairBay.back,west=stairBay.west
 const box=(l,r,y,h,n,s,c,m='shell')=>solid?solid(l,r,y,h,n,s):k.slab(l,r,y,h,n,s,c,m)
 box(west-1,west,hallY,soffitY,shaftEnd,z-1,stone)
 box(west,-15.96,hallY,15.42,shaftEnd,shaftEnd+.57,0x766f65)
 box(west,-15.96,-3,hallY,shaftEnd,z-1,dark,'iron')
 box(-16,-15,hallY,11.76,-65.1,z-1,stone)
 fallenCab(solid,k)
 if(solid){
   solid(west,-19.58,15.42,16.3,shaftEnd,shaftEnd+.65)
   solid(-17.29,-15.96,15.42,16.21,shaftEnd,shaftEnd+.63)
   // The low centre of the sill stops a walking player but clears a jump.
   solid(west-1,-15,hallY,11,z-1,z)
   for(let i=1;i<edge.length;i++){
     const [l,y]=edge[i-1],[r,h]=edge[i]
     solid(Math.min(l,r),Math.max(l,r),11,(y+h)/2,z-1,z)
   }
   solid(-16,-15,11.76,15.02,-65.1,-64.52)
   solid(-16,-15,11.76,13.68,-64.52,-64.13)
   solid(-16,-15,11.76,12.94,-64.13,-63.57)
   solid(-16,-15,11.76,12.06,-63.57,-63)
   solid(-20.95,-16,13.78,14.18,-67.54,-67.04)
   solid(-19.48,-17.82,12.93,14.68,-67.08,-66.56)
   for(const x of [-20.44,-16.52])solid(x-.16,x+.16,cabTop,14.45,-67.4,-67.1)
   return
 }
 const {slab,beam,line,face,profile}=k
 const rod=(p,q,r,c,n=5)=>beam(p,q,r,c,'iron',n,true)
 const bar=pts=>line(pts,.042,rust,'iron',5)
 // Only the ends of the shaft cap remain above the wheel.
 profile([[west,15.41],[west,16.49],[-19.66,16.29],[-19.91,15.99],[-19.36,15.76],[-19.46,15.41]],shaftEnd,shaftEnd+.65,stone)
 profile([[-17.84,15.41],[-17.17,15.89],[-17.24,16.27],[-16.43,16.12],[-15.96,16.54],[-15.96,15.41]],shaftEnd,shaftEnd+.63,stone)
 bar([[-19.95,16.1,-70.99],[-19.23,16,-70.66],[-18.85,16.34,-70.52]])
 bar([[-17.08,16.01,-70.97],[-17.44,16.57,-70.77],[-18.23,16.73,-70.29],[-18.32,17.04,-70.18]])
 line([[-20.97,16.09,-64.5],[-20.15,15.47,-65.45],[-19.87,14.92,-65.83],[-19.89,14.17,-66.27],[-20.38,14.02,-67.26]],.048,iron,'iron',6)
 // Draw only the two skins here. The fractured aggregate below is the
 // entire cut surface, including the steep west edge beside the rebar.
 const skin=[[-15,hallY],...edge.slice().reverse(),[-22,hallY]]
 const triangles=ShapeUtils.triangulateShape(skin.map(p=>new Vector2(...p)),[])
 face(skin.map(([x,h])=>[x,h,z]),stone,'shell',triangles)
 face(skin.map(([x,h])=>[x,h,z-1]),stone,'shell',triangles.map(([a,b,c])=>[a,c,b]))
 face([[-15,hallY,z],[-15,hallY,z-1],[-15,12.09,z-1],[-15,12.09,z]],stone)
 for(let i=1;i<edge.length;i++){
   const [a,h]=edge[i-1],[b,H]=edge[i]
   const q=[[a,h,z],[b,H,z],[b,H,z-1],[a,h,z-1]]
   const d=(.12+.078*Math.sin(i*2))/Math.hypot(b-a,H-h)
   const v=[(a+b)*.5-(H-h)*d,(h+H)*.5+(b-a)*d,z-.45]
   for(let j=0;j<4;j++){
     face([q[j],q[(j+1)%4],v],j%2?aggregate:0xaa9780)
   }
   if(i%3!==1&&a!==-20.98&&(a< -19||a> -16)){
     const d=Math.sin(i*7.1)
     const t=.68+.27*d
     bar([[a,h-.28,z-.25],[a+.1,h+.24,z-.22],[a+.38*d,h+t,z+.04],[a+.64*d,h+t+.39*Math.cos(i),z+.22]])
   }
 }
 // Splintered return and exposed rebar next to the lift lobby.
 for(const [n,s,h,H] of [[-65.1,-64.52,16.4,13.55],[-64.52,-64.13,13.55,13.84],[-64.13,-63.57,13.84,12.03],[-63.57,-63,12.03,12.09]]){
   const t=[[-16,h,n],[-16,H,s],[-15,H,s],[-15,h,n]]
   face(t,aggregate)
   for(const x of [-16,-15]){
     const side=[[x,11.76,n],[x,h,n],[x,H,s],[x,11.76,s]]
     face(x===-16?side.reverse():side,stone)
   }
 }
 bar([[-15.4,13.2,-64.58],[-15.42,14.28,-64.66],[-15.96,14.32,-64.19],[-16.27,14.06,-64.07]])
 bar([[-15.88,11.9,-63.95],[-15.6,12.8,-63.51],[-15.88,13.11,-62.82]])
 // The stripe ends with the broken shoulder of the arch at the stair.
 profile([[-21,12.09],[-20.26,12.09],[-19.94,13.48],[-19.64,13.97],[-20.24,14.03],[-20.52,14.65],[-21,14.3]],-60.43,-59.57,stone)
 profile([[-20.63,12.32],[-20.31,12.46],[-19.99,13.52],[-19.73,13.95],[-20.17,14.01],[-20.4,13.48]],-60.448,-59.552,red)
 for(const d of [-60.21,-59.9]){
   bar([[-20.48,13.62,d],[-20.11,14.31,d],[-19.64,14.68,d+.1],[-19.26,14.51+(d+60)*2,d+.28]])
   bar([[-12.39,16.06,d],[-13.26,15.96,d],[-13.55,15.47,d-.28],[-13.42,15.21,d-.42]])
 }
 // The uprights terminate on the two surviving strips of the car roof.
 for(const x of [-20.44,-16.52]){
   slab(x-.16,x+.16,cabTop,14.45,-67.4,-67.1,iron,'iron')
   slab(x-.064,x+.064,cabTop,14.45,-67.12,-67.03,steel,'iron')
   for(let j=1;j<5;j++){
     const y=3.66+j*2.32
     slab(x-.25,x+.25,y,y+.18,-70.94,-67.26,iron,'iron')
     slab(x-.18,x+.18,y,y+.14,-67.04,-66.99,ochre,'iron')
   }
 }
 for(const x of [-20.84,-18.41,-16.21])slab(x-.124,x+.124,hallY,15.46,-70.91,-70.64,0x514c46,'iron')
 slab(-21,-15.97,12.03,12.43,-70.82,-70.78,0x742e24)
 slab(-20.95,-15.92,13.78,14.18,-67.54,-67.04,iron,'iron')
 for(const y of [13.77,14.11])slab(-20.97,-15.9,y,y+.088,-67.65,-66.99,steel,'iron')
 for(const [x,dir] of [[-20.44,1],[-16.52,-1]]){
   rod([x,12.88,-67.17],[x+dir*.78,13.81,-67.16],.118,iron,4)
   for(let i=0;i<3;i++){
     const l=x+dir*.46+.222*(i-1)
     face([[l-.12,13.86,-67.03],[l-.01,13.86,-67.03],[l+.13,14.1,-67.03],[l+.02,14.1,-67.03]],ochre,'iron')
   }
 }
 // Hoist sheave and twin suspension ropes. One rope has parted.
 const wheel=(t,r,d)=>[-18.65+r*Math.cos(t),13.79+r*Math.sin(t),d]
 for(const d of [-67.01,-66.77]){
   const rim=Array.from({length:23},(_,i)=>wheel(i*Math.PI/11,.799,d))
   line(rim,.102,d===-67.01?iron:ochre,'iron',7)
 }
 for(let i=0;i<6;i++){
   const t=i*Math.PI/3
   rod(wheel(0,0,-66.8),wheel(t,.814,-66.8),.107,iron)
   rod(wheel(t,.586,-66.78),wheel(t,.586,-66.69),.048,steel,6)
 }
 line(Array.from({length:23},(_,i)=>wheel(i*Math.PI/11,.68,-66.72)),.046,steel,'iron',6)
 rod(wheel(0,0,-67.26),wheel(0,0,-66.59),.241,iron,12)
 rod(wheel(0,0,-66.59),wheel(0,0,-66.55),.139,ochre,8)
 for(const d of [-66.96,-66.84]){
   const cable=Array.from({length:18},(_,i)=>wheel(i*Math.PI/17,.849,d))
   // The explosion tore the ropes loose above the hatch.
   line([[-16.87,8.08,d],[-16.97,9.54,d-.08],[-17.8,11.56,d],...cable,[-19.5,10.04,d],[-19.97,cabTop,d]],.043,d===-66.96?steel:dark,'iron',6)
 }
 line([[-16.78,14,-66.99],[-16.82,12.87,-66.72],[-17.3,12.36,-66.59],[-17.48,11.63,-66.6],[-17.09,10.6,-66.55]],.061,dark,'iron',6)
 for(const x of [-17.23,-17.03,-16.96])rod([-17.09,10.61,-66.55],[x,10.3,-66.46],.021,rust)
 // Split off flakes of concrete, including part of the red arch stripe.
 // The longer, heavier pieces lie up against the broken wall.
 for(let i=0;i<87;i++){
   const x=-20.36+5.6*((i*43)%67)/67,d=z+.12+4.67*((i*23)%61/61)**2
   const r=(.05+.55*((i*19)%41/41)**2)*(1-(d-z)*.179)
   const h=r*(.35+i%3*.27),theta=i*2.399
   const at=(j,t)=>{
     const a=theta-j*1.257,w=r*(.85+.26*Math.sin(7*i+j*4))*(1-.32*t)
     return [x+Math.cos(a)*w+.21*r*t,deckY-.02+t*h*(.7+.3*Math.cos(a+theta)),d+Math.sin(a)*w*.72]
   }
   const cap=[]
   for(let j=0;j<5;j++){
     const a=at(j,1),b=at(j+1,1)
     cap.push(a)
     face([at(j,0),at(j+1,0),b,a],(i+j)%3?aggregate:0x6e6050)
   }
   face(cap,i%13===0?red:i%3===0?0x908372:stone)
 }
 profile([[-20.19,10.37],[-20.06,10.91],[-19.48,11.24],[-19.56,11.04],[-18.45,10.73],[-18.3,10.38]],-61.54,-60.83,stone)
 profile([[-20.15,10.71],[-20.1,10.87],[-18.42,10.62],[-18.47,10.47]],-60.835,-60.815,red)
 bar([[-18.65,10.61,-61.16],[-18.08,10.52,-60.98],[-17.84,10.43,-60.64]])
 for(const [x,y,s] of [[-19.76,12.51,-1],[-18.92,11.51,-1],[-16.43,11.22,1]]){
   const pts=[[x,y],[x+.16*s,y-.21],[x+.5*s,y-.31],[x+.48*s,y-.58],[x+.85*s,y-.99]]
   line(pts.map(([a,h])=>[a,h,z+.015]),.021,0x5a4639)
 }
 for(const x of [-19.1,-16.27]){
   line([[x,deckY+.014,z],[x+.15,deckY+.014,z+1.07],[x-.34,deckY+.014,z+1.46],[x-.31,deckY+.014,z+1.79],[x-.93,deckY+.014,z+2.72]],.022,0x54423a)
 }
 ivy.push([-19.42,17.39,-58.59,1.57,2.32,'x',0,-1,{seed:6253}],[-12.93,17.43,-62.29,1.42,3.1,'z',0,-1,{seed:6267}])
}
