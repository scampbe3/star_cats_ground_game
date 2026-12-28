import * as T from 'three'
import { weatherStation } from './weather-station.js'
import { glazing } from './weather-light.js'
export { weatherLight } from './weather-light.js'

// Local origin at deck height on the open-water face of the far Rain Gate pier.
// The weather deck itself is part of the bridge, including the ladder landing.
const point=([x,y,z])=>[x-94,y+38.53,z-277.7]
const iron=0x343542,dark=0x191e29,stone=0xccc6b4,grey=0x878999,red=0xb64427,
      bronze=0x9c6132,lamp=0xffbb62
const {cos,sin,PI}=Math
function roomKit(solid,kit,ivy){
 let seed=98761
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const body=(x,X,y,Y,z,Z,flags)=>solid?.(x-94,X-94,y+38.53,Y+38.53,z-277.7,Z-277.7,flags)
 const box=(x,X,y,Y,z,Z,c,m='iron')=>kit?.slab(x-94,X-94,y+38.53,Y+38.53,z-277.7,Z-277.7,c,m)
 const wall=(x,X,y,Y,z,Z,c,m='shell')=>{body(x,X,y,Y,z,Z);box(x,X,y,Y,z,Z,c,m)}
 const beam=(a,b,r,c,n=4,m='iron',cap=n>4)=>kit.beam(point(a),point(b),r,c,m,n,cap)
 const line=(v,r,c,n=4,m='iron')=>kit.line(v.map(point),r,c,m,n)
 const face=(v,c,m='iron')=>kit.face(v.map(point),c,m)
 const both=(v,c,m)=>{face(v,c,m);face([...v].reverse(),c,m)}
 const trail=(p,w,h,axis='x',sign=1)=>ivy.push([...point(p),w,h,axis,0,sign])
 return {body,box,wall,beam,line,face,both,trail,point,rand}
}

function shell(k,draw){
 const {wall,box,body,beam,line,face,trail,rand}=k
 // Wraparound lookout. The sloped lights are divided into five bays.
 wall(-5.63,5.57,0,1.11,.75,1.12,stone)
 wall(-5.63,-5.25,0,5.36,.88,12.8,iron,'wall')
 wall(5.16,5.57,0,1.11,.78,12.8,stone)
 wall(5.16,5.57,1.11,5.36,8.9,12.8,stone)
 wall(-5.63,-4.06,0,5.36,12.26,12.8,stone)
 wall(-1.26,5.57,0,5.36,12.26,12.8,stone)
 wall(-4.06,-1.26,3.38,5.36,12.26,12.8,stone)
 wall(-5.64,5.69,5.1,5.52,-.02,12.99,stone)
 body(-5.63,5.57,1.11,5.12,.49,.65,{safety:true})
 body(5.23,5.53,1.11,5.12,.48,8.9,{safety:true})
 for(const x of [-5.35,-3.62,-1.88,.37,3.28,5.35])body(x-.065,x+.065,1.11,5.1,.3,1.03)
 for(const z of [.8,3.5,6.2,8.88])body(5.12,5.58,1.11,5.12,z-.09,z+.09)
 if(!draw)return

 // Heavy canted window frame and rusted drip edges.
 box(-5.65,5.64,.75,1.01,.66,.78,red,'wall')
 box(5.48,5.67,.75,1.01,.68,12.81,red,'wall')
 box(-5.64,5.68,1.04,1.19,.65,1.26,iron)
 box(5.02,5.69,1.04,1.19,.67,8.98,iron)
 box(-5.64,5.66,4.82,5.1,.015,.47,iron)
 box(5,5.67,4.82,5.1,.41,9.13,iron)
 const depth=h=>1.14-.19*h
 for(const x of [-5.35,-3.62,-1.88,.37,3.28,5.35]){
   const r=Math.abs(x)>5?.19:.093
   beam([x,1.11,depth(1.11)],[x,5.01,depth(5.01)],r,iron)
   beam([x-.03,1.11,depth(1.11)+r*.77],[x-.03,4.94,depth(4.94)+r*.77],.015,bronze)
   for(const h of [1.26,3.99,4.72]){
     const z=depth(h)
     box(x-.106,x+.106,h-.063,h+.063,z-.1,z+.1,iron)
     beam([x,h,z+.096],[x,h,z+.115],.025,grey,6)
   }
 }
 for(const h of [3.96,4.79])beam([-5.37,h,depth(h)],[5.36,h,depth(h)],.09,iron)
 for(const z of [.78,3.5,6.2,8.86]){
    beam([5.28,1.08,z],[5.28,5,z],.152,iron)
    for(const v of [1.21,3.92])box(5.11,5.53,v,v+.123,z-.15,z+.15,grey)
 }
 box(5.23,5.39,3.92,4.01,.43,8.9,iron)
 for(const [a,b] of [[-5.35,-3.62],[-3.62,-1.88],[3.28,5.35]]){
   const h=2.88
   beam([a,h,depth(h)],[b,h,depth(h)],.056,iron)
 }
 // Narrow orange ribbon streaming into the room, tied to a broken mullion.
 beam([-.02,3.88,.4],[1.16,3.81,.52],.038,iron)
 const strip=[[.37,3.66,.51],[-.1,3.34,.69],[-.56,3.25,.74],[-.91,3.21,.8],[-1.14,3.04,.78],[-1.52,2.94,.86],[-1.92,2.89,.84]]
 for(let i=1;i<strip.length;i++){
   const bottom=([x,h,z],w)=>[x,h-w,z+.067]
   const a=strip[i-1],b=strip[i]
   k.both([a,b,bottom(b,i===6?.04:.16),bottom(a,i===1?.061:.15)],i%2?0xde5623:0xfb7524,'lit')
 }
 k.both([[-1.52,2.91,.87],[-1.96,2.62,.92],[-1.41,2.82,.99]],0xc95530,'lit')
 beam([.37,3.56,.45],[.37,3.73,.46],.124,red,7)

 // Exterior plate, oversized sunshade, running stripe and roof-mounted mast.
 box(-5.85,5.93,5.28,5.75,-.46,13.22,stone,'shell')
 box(-5.63,5.7,5.75,5.86,-.05,12.9,iron,'wall')
 box(-5.76,5.86,5.36,5.57,13.22,13.26,red,'wall')
 box(5.92,5.96,5.36,5.57,-.37,13.24,red,'wall')
 box(-5.78,5.77,5.35,5.59,-.5,-.44,red,'wall')
 for(const z of [1.18,4.75,8.96,12.38]){
   box(-5.34,5.21,4.79,5.13,z-.106,z+.106,iron,'wall')
   if(z>8){
     box(5.46,5.82,.07,5.31,z-.26,z+.26,grey,'wall')
     box(5.53,5.94,.65,1.26,z-.25,z+.25,red)
   }
 }
 for(const s of [-1,1]){
   const x=s===1?-1.26:-4.06
   box(x-.23,x+.23,0,3.66,12.09,13.07,dark,'wall')
   box(x-.17,x+.17,.19,1.32,13.07,13.14,red)
   box(x-.052,x+.052,1.81,2.81,13.07,13.103,lamp,'lamp')
   beam([x,2.94,13],[x-.6*s,3.58,13],.166,dark)
 }
 box(-4.3,-1.02,3.35,3.75,12,13.09,iron)
 box(-3.5,-1.82,3.44,3.54,13.095,13.135,lamp,'lamp')
 box(-4.44,-.88,3.81,4,12.82,13.75,red,'wall')
 for(const x of [-4.15,-1.13])beam([x,3.97,13.61],[x,4.51,12.81],.063,iron)
 box(-.81,5.28,1.31,4.71,12.73,12.87,iron,'wall')
 // A single lit corner behind the external louvres, legible from the road.
 for(let i=0;i<3;i++){
   const x=-.59+1.977*i
   box(x,x+1.77,1.53,4.45,12.84,12.91,i===0?0xffaf53:0x1b293b,i===0?'window':'iron')
   for(let j=0;j<(i===0?3:8);j++){
     const h=1.64+.333*j
     box(x-.024,x+1.79,h,h+.164,12.9,13.16,grey,'wall')
   }
 }
 box(-.68,5.24,3.42,3.48,12.91,13.2,iron)
 box(-5.54,-4.62,.51,4.73,12.71,12.91,red,'wall')
 for(let i=0;i<3;i++){
   const x=1.24+1.02*i
   box(x,x+.44,.42,.93,12.78,12.88,red,'wall')
 }
 for(const [x,z,h] of [[-3.05,8.92,10.74],[4.07,11.74,7.94]]){
   box(x-.48,x+.48,5.8,6.36,z-.43,z+.43,iron)
   beam([x,6.15,z],[x,h,z],.09,dark,6)
   for(let i=0;i<3;i++)beam([x-1.09+i*.28,h-1.17+i*.39,z],[x+1.09-i*.28,h-1.17+i*.39,z],.041,grey)
   beam([x,h,z],[x,h+.16,z],.09,0xff7249,6,'lit')
 }
 for(let i=0;i<4;i++)box(-1.2+i*1.34,-.02+i*1.34,5.82,6.42,4.11,8.02,grey,'wall')
 trail([3.04,5.68,13.2],2.27,3.32)
 trail([5.82,5.69,5.81],1.27,2.28,'z')
 trail([-5.17,4.93,1.43],1.52,2.54)
 trail([4.62,4.91,.6],1.03,1.5)
 trail([-1.28,4.87,.59],.47,.92)
 for(const c of [-4.93,-4.55,4.98]){
   const pts=[]
   for(let j=0;j<=11;j++)pts.push([c,4.83-.55*sin(j/11*PI),1.21+j*.653])
   line(pts,.059,dark)
 }
 // Ragged shards clinging to the central light.
 for(let i=0;i<12;i++){
   const x=.45+rand()*2.77
   beam([x,3.97,.39],[x+.05,3.87-rand()*.12,.432],.023,iron)
 }
}

export function weatherRoom(solid,kit,ivy,scene){
 const k=roomKit(solid,kit,ivy)
 kit?.group('rainTowers')
 shell(k,!!kit)
 kit?.group('weather')
 weatherStation(k,!!kit)
 if(!kit)return
 kit.group('rainTowers')
 return glazing(scene,point,k.rand)
}
