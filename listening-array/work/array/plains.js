import {ground} from './heights.js'
import {passN,escarpment,farX,smooth,lipX,vanes,inland,tread,track} from './plains-plan.js'
import {farmTurf,yard,plot} from './common-plan.js'
import {patch} from './botany.js'
import {cloudPine} from './cloud-pine.js'
import {maple} from './maple.js'
import {windVanes} from './plains-vane.js'

const {max,cos,sin,abs,hypot,floor}=Math
// The small pine on the right of the cut is on its own roots now.
// Keep the rest in little families on hilltops, with long open runs.
const trees=[
 [-26.53,24.2,3.34,117],[-37,53.4,6.62,225],
 [-70,21.75,6.28,872,true],[-82,54,5.15,53],[-87,55.3,3.68,38],
 [-92,7,5.6,89],[-97,3,4.1,71],
 [-112,30,4.44,35],[-118,27,3.8,17],[-117,32.4,3.23,127],
 [-130,-17,5.1,105],[-137,-20,4,68],[-147,62,4.9,202],
 [-171,6,4.1,91],[-191,56,5.17,222],[-195,60,3.7,53],
 [-201,-6,5.3,21],[-204,-15,4.7,116,true],
 [-221,-23,5,65],[-223,25,3.9,75],[-242,52,5.9,183],
 [-245,59,4.3,66],[-274,29,5.6,65],[-278,24,4.2,79],[-281,26,3.74,38],
 [-292,-27,4.51,11],[-301,61,4.9,237],[-314,7,4.42,91],
 [-327,-26,5.6,101],[-331,-29,4.48,179],[-343,48,4.8,341],[-359,13,6.6,222],
 [-371,-12,4.6,512],[-374,-13,3.6,654],[-397,46,5.9,221],[-403,44,4.7,386],
 [-408,-19,6.2,232],[-420,53,5.1,221],[-422,51,4.1,847],[-432,-23,5.2,518],
 [-456,38,5.9,923],[-462,39,3.8,172],[-473,-25,5.8,219],[-482,-29,4.2,242],
 [-489,47,4.9,141],[-493,46,4,314],[-502,-15,5.2,276],[-517,-9,4.9,41],
 [-544,25,5,27],[-559,58,4.5,732],[-554,55,3.6,341],[-565,-22,6.5,652]
]
function sweep(scene){
 const cells=[]
 let seed=14692
 const r=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const growth=(x,z)=>{
   if(x> -24||x> -45&&z<passN||inland(x,z)<7.65||z<escarpment(x)-.04)return 0
   if(x< -392&&(yard(x,z)>.92||plot(x,z)>.28))return 0
   for(const [a,b,,s] of vanes)if(abs(a-x)<2&&hypot(a-x,b-z)<s*1.19)return 0
   return (1-.9*tread(x,z))*(1-yard(x,z))*(x> -45?smooth(80,71,z):1)
 }
 // One atlas and a shared wind clock from the stair all the way to the
 // point. The poppy crowns remain visible beyond the grass fade.
 const size=32
 for(let x1=-24;x1>farX;x1-=size)for(let z0=-64;z0<88;z0+=size){
   const pack=patch(true)
   for(let a=x1;a>x1-size;a-=.68)for(let b=z0;b<z0+size;b+=.68){
     const x=a-r(0,.68),z=b+r(0,.68)
     const fit=growth(x,z)
     if(!fit)continue
     const wave=sin(.32*x-.46*z+sin(.21*z))+cos(.66*z+.29*x)+.66*sin(x*.93+z*.16)
     const pasture=smooth(306,372,-x)*(1-farmTurf(x,z))
     const ear=r(-1.6,1.6)+wave>.42+pasture*2.2
     const tile=ear?floor(r(0,3)):pasture>.47&&r()<pasture||wave<-.84&&r()<.7||ground(x,z)<3&&r()<.31?6:floor(r(3,6))
     const h=fit*(ear?.93:.68)*r(.78,1.26)*(1+.097*wave)*(1-.36*pasture)
     const w=r(1.26,1.85)*(.68+.32*fit)
     pack.tuft(x,0,z,w,h,r(-2,2),tile,r(1.01,1.36)+.076*wave,ground)
   }
   const farStart=pack.count
   if(!farStart)continue
   for(let i=0;i<203;i++){
     const x=x1-r(0,size),z=z0+r(0,size)
     if(growth(x,z)<.82||inland(x,z)<9)continue
     const line=sin(.154*z-.086*x+.89*sin(.164*x+.075*z))
     const drift=abs(track(x)-z+1.26*sin(.22*x))
     if(r()<.043||line>.89&&sin(x*.153+z*.19)>-.38||drift>1.7&&drift<4.5&&r()<.83)
       pack.poppies(x,0,z,r(1.12,1.59),r,ground)
   }
   const mesh=pack.finish(scene,'Rolling Plains · Oats and poppies')
   mesh.castShadow=false
   cells.push([x1-size*.5,z0+size*.5,mesh,farStart])
 }
 return ({x,z})=>{
   for(const [a,b,m,limit] of cells){
     const d=max(abs(x-a),abs(z-b))-size*.5
     m.visible=d<144
     if(m.visible)m.geometry.setDrawRange(d>96?limit:0,Infinity)
   }
 }
}

export function rollingPlains(solid,k,scene){
 if(solid){
   // Guard the remaining north ridge and carry the cape's beach
   // boundary around the exposed corner at the foot of the stairs.
   solid(-44.4,lipX+.05,-18,29,-76,passN+.33)
   solid(-32,-24,-16,12,92,93,{safety:true})
 }
 const grove=k&&{...k,group(){},rootGround:ground}
 if(k)k.group('plainTrees')
 for(const [x,z,h,seed,red] of trees){
   const y=ground(x,z),rad=h*(red?.076:.053)
   if(solid)solid(x-rad,x+rad,y-.38,y+.63*h,z-rad,z+rad,{tree:true})
   if(k)(red?maple:cloudPine)(grove,x,y-.06,z,h,seed)
 }
 const sites=vanes.map(([x,z,a,s])=>[x,ground(x,z),z,a,s])
 const animate=windVanes(solid,k,scene,sites)
 if(!k)return
 const grass=sweep(scene)
 return (t,cam)=>{grass(cam.position);animate(t,cam)}
}
