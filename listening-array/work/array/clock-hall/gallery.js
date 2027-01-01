import {handrail,incline} from '../incline.js'
import {deckY as deck,hallY,stairBay,pierX,pierZ,spanCentre} from './levels.js'
import {lifts} from './lifts.js'
import {booth} from './booth.js'
import {fixture} from './fixtures.js'
import {floorStencil} from './signs.js'
import {galleryBreach} from './strike.js'
import {pierWreck} from './pier-wreck.js'
const pale=0xdfd3bd,red=0xb53522,black=0x1c292e,gold=0xe9a73d

export function gallery(solid,k,ivy){
 k?.group('clockHall')
 const build=(a,b,y,h,z,Z,c,m,flags)=>solid?solid(a,b,y,h,z,Z,flags):k.slab(a,b,y,h,z,Z,c,m)
 function rail(p,q){
   if(solid){handrail(solid,p,q,.085,1.17);return}
   const n=Math.ceil(Math.hypot(q[0]-p[0],q[2]-p[2])/1.65)
   const pt=(f,h)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f-h,p[2]+(q[2]-p[2])*f]
   for(let i=0;i<=n;i++)k.beam(pt(i/n,1.18),pt(i/n,0),.065,black)
   for(const h of [0,.45,.88])k.beam(pt(0,h),pt(1,h),h?.048:.088,h?black:gold,'iron',6)
 }
 // The first landing is cut into the bluff. The outside edge of the
 // whole stair is flush with the piers along the long wall.
 const {west,east,foot,top,back}=stairBay
 const left=west+.88,right=east,steps=15,landing=3.5
 const run=(foot-top-2*landing)/3,rise=(deck-hallY)/3
 for(let j=0;j<3;j++){
   const z=foot-(run+landing)*j,y=hallY+rise*j
   const s=z-run,Y=y+rise
   const slope=incline('z',z,s,y,Y)
   for(let i=0;i<steps;i++){
     const b=z-i*run/steps,h=y+rise*(i+1)/steps
     build(left,right,hallY,h,b-run/steps,b,i%2?pale:0xd3c9bd,'floor',slope)
     if(k)k.slab(left+.06,right-.06,h-.064,h+.008,b-.069,b+.006,i===0||i===steps-1?0xe1a044:0xab9d85,'iron')
   }
   if(j!==2)build(left,right,hallY,Y,s-landing,s,pale,'floor',{step:true})
   for(const x of [left+.095,right-.095]){
     const a=[x,y+1.08,z],b=[x,Y+1.08,s]
     rail(a,b)
     if(j!==2)rail(b,[x,Y+1.08,s-landing])
   }
   if(k){
     // Inlaid line follows the slope across the exposed cheek.
     for(const [a,b] of [[z,s],...(j===2?[]:[[s,s-landing]])]){
       const v=(t,h)=>[right+.012,slope.incline(0,t)-h,t]
       k.face([v(a,.38),v(b,.38),v(b,.16),v(a,.16)],red)
     }
     if(j){
       const d=z+1.75
       fixture(k,[right,y-1.15,d],'stair',2,j===1?'shattered':'cracked')
     }
   }
 }
 // The balcony runs clear back to the broken face of the clock.
 // Its west aisle serves the two shafts and its east aisle the platform.
 galleryBreach(solid,k)
 build(west,-15,deck-.6,deck,back,top,pale,'floor',{step:true})
 if(k)floorStencil(k,1.45,deck,-57,.66,pale)
 rail([right-.095,deck+1.08,top-.12],[10.55,deck+1.08,top-.12])
 rail([west,deck+1.08,top-.12],[left+.095,deck+1.08,top-.12])
 const lamps=[['cracked','shattered'],['stripped','clouded'],['clouded','cracked']]
 for(const [i,z] of pierZ.entries()){
   const [leftLamp,rightLamp]=lamps[i]
   const broken=i===pierZ.length-1
   for(const x of pierX){
     if(broken&&x===pierX[1]){
       pierWreck(solid,k)
       continue
     }
     build(x-.56,x+.56,hallY,deck-.53,z-.56,z+.56,pale)
     build(x-.7,x+.7,hallY,2.33,z-.7,z+.7,0xc2b7a5)
     if(!k)continue
     k.slab(x-.59,x+.59,2.33,2.64,z-.58,z+.58,red)
     k.slab(x-.61,x+.61,2.64,2.72,z-.595,z+.595,0x927445,'iron')
     const d=x<spanCentre?1:-1,u=x+d*.56
     // Draw each bracket as a continuous quarter-circle.
     const edge=[]
     for(let i=0;i<=9;i++){
       const t=i*Math.PI/18
       edge.push([u+d*2.5*(1-Math.cos(t)),6.63+2.5*Math.sin(t)])
     }
     k.profile([...edge,[u+2.5*d,9.8],[u-d*.48,9.8],[u-d*.48,6.63]],z-.56,z+.56,pale)
     k.profile([...edge.map(([a,b])=>[a-.12*d,b+.09]),...edge.map(([a,b])=>[a-.31*d,b+.27]).reverse()],z-.572,z+.572,red)
     fixture(k,[u,5.045,z],d>0?'east':'west',1.65,d>0?leftLamp:rightLamp)
   }
   if(k){
     k.slab(-14.97,broken?2.5:10.52,9.13,deck-.56,z-.56,z+.56,pale)
     fixture(k,[spanCentre,9.13,z],'ceiling',1.96,rightLamp)
   }
 }
 if(k){
   k.slab(right,10.45,deck-.46,deck-.32,top,top+.023,red)
   for(const x of [-12.61,3.72])ivy.push([x,deck+.12,top+.14,1.7,x<0?2.63:1.83,'x',0,1,{seed:Math.round(365+x*10)}])
 }
 lifts(solid,k,ivy)
 booth(solid,k,ivy)
}
