import {ground} from './heights.js'
import {incline} from './incline.js'
import {rearParapet} from './cloud-ruins.js'

// The structure, tread heights, glass openings and collision all come from
// this plan. North is -Z, the apartments are set into the western cliff.
export const grove=[
 [-13.71,-85.18,6.9,17],[-9.8,-94.6,5.3,12],[18.7,-97,4.7,71],
 [-14.2,-113,6.1,11],[-16.6,-109,3.3,78],[17.7,-122,3.25,56],
 [-10,-164,6.3,22],[10.4,-161,4.3,7]]
export const boulders=[
 [-12.5,-81.9,1.9,1.3],[-10.3,-83.5,1.15,.72],[5.91,-87.9,1.53,1.18],
 [17.5,-94,1.31,.97],[19.6,-93.6,.95,.49],[-9.6,-105,2.7,1.85],
 [-7.5,-106.5,1.48,.91],[-13.6,-119.5,2.26,1.76],[-11.3,-118,1.05,.85],
 [10.3,-129.3,1.76,1.18],[11.9,-129.7,.83,.63],[16,-118.7,1.12,.96],
 [13.2,-147,1.55,1.2],[8.7,-165,1.32,.94],[-5.3,-162,1.7,1.38]]
const bone=0xe5ddcb,pale=0xf6efdc,dull=0xb2ad9f,slate=0x59616a
export function cloudPlan(solid,art){
 function mass(l,r,b,t,n,s,c=bone,mat='shell',flags={}){
   solid?.(l,r,b,t,n,s,flags)
   art?.slab(l,r,b,t,n,s,c,mat)
 }
 function deck(l,r,y,n,s){
   mass(l,r,y-.78,y,n,s,bone,'shell',{step:true})
   art?.paving(l,r,y,n,s)
 }
 function guard(l,r,y,n,s,axis='x',blue=false){
   mass(l,r,y,y+.72,n,s,pale)
   solid?.(l,r,y+.72,y+1.12,n,s,{noClimb:false})
   art?.rail(l,r,y,n,s,axis,blue)
 }
 function window(x,y,z,w,axis='x',door=false,awning=false){
   const h=4.22
   for(const [a,b] of door?[[0,w/2-1.2],[w/2+1.2,w]]:[[0,w]]){
     if(axis==='x')solid?.(x+a,x+b,y,y+h,z-.07,z+.07,{glass:true})
     else solid?.(x-.07,x+.07,y,y+h,z+a,z+b,{glass:true})
   }
   art?.glass(x,y,z,w,h,axis,door,awning)
 }
 function flight(x,z,y,count,dir=-1){
   const low=(a,b)=>Math.min(a,b),high=(a,b)=>Math.max(a,b)
   const guard=incline('z',z,z+.5*count*dir,y+.81,y+.81+.2*count)
   for(let i=0;i<count;i++){
     const a=z+i*.5*dir,b=a+.5*dir,h=y+(i+1)*.2
     mass(x-2,x+2,y-.76,h,low(a,b),high(a,b),i%3?bone:pale,'floor',{step:true})
     for(const l of [x-2.45,x+2])
       solid?.(l,l+.45,y-.76,h+.81,low(a,b),high(a,b),guard)
   }
   art?.cheeks(x,z,y,count,dir)
 }
 // Low opening facing the horizon, looking straight through the building.
 mass(-20,-2.65,-1,8.22,-151,-133.5,dull,'wall')
 mass(6.85,9.6,-1,8.22,-151,-133.5,dull,'wall')
 deck(-20,9.6,9,-151,-133.5)
 deck(-5.55,4,9,-133.5,-131.55)
 guard(-5.55,4,9,-131.83,-131.55)
 guard(-5.55,-5.27,9,-133.5,-131.83,'z')
 rearParapet(guard,solid,art?.kit)
 guard(9.32,9.6,9,-150.72,-139.6,'z')
 for(const z of [-151,-142,-134.35]){
   for(const x of [-2.65,6.52])mass(x,x+.33,1.15,8.22,z,z+.85)
   solid?.(-2.65,6.85,7.85,8.22,z,z+.85)
   art?.portal(z)
 }

 // Broad approach offset at a square landing. The upper two flights
 // wrap around the light well to a roof looking back over the Array.
 flight(-4,-118,4,10)
 mass(-10.45,-1.55,2.8,6,-126,-123,bone,'wall',{step:true})
 art?.paving(-10.45,-1.55,6,-126,-123)
 // The flat returns carry both sloping walls around the landing.
 mass(-10.45,-10,6,6.88,-126,-123,bone,'shell',{step:true})
 mass(-2,-1.55,6,6.88,-126,-123,bone,'shell',{step:true})
 mass(-10,-6,6,6.88,-123.45,-123,bone,'shell',{step:true})
 mass(-6,-2,6,6.88,-126,-125.55,bone,'shell',{step:true})
 flight(-8,-126,6,15)
 mass(-10.45,-5.55,2.85,5.24,-133.5,-126,dull,'wall')
 flight(-8,-139.5,9,25)
 deck(-16.4,8.45,14,-156,-152)
 guard(-16.4,8.45,14,-156,-155.7,'x',true)
 guard(8.15,8.45,14,-155.7,-149,'z')
 mass(-16.4,-15.97,14,15,-155.7,-152)
 mass(-16.4,-10.45,8.99,13.22,-151,-139.5,dull,'wall')
 mass(-16.4,-10.45,-1.6,13.22,-154,-151,dull,'wall')
 mass(-10.45,-5.55,-1.6,8.22,-154,-151,dull,'wall')
 mass(-10.45,-5.55,8.22,13.22,-154,-152,dull,'wall')
 mass(-5.55,-2.65,-1.6,13.22,-154,-151,dull,'wall')
 mass(6.85,8.45,-1.6,13.22,-154,-151,dull,'wall')
 deck(-5.55,8.45,14,-152,-139.6)
 deck(-5.55,4,14,-139.6,-139.5)
 deck(-16.4,-10.45,14,-152,-139.5)
 flight(-13.4,-152,14,25,1)
 deck(-11.4,-5.55,19,-139.5,-135)
 // Low retaining wall and terraces on the open side of the stair.
 mass(-5.55,-5.26,14,15.08,-152,-139.5)
 mass(-10.75,-10.45,14,15.08,-152,-139.5)
 // Keep the stair throat open beneath the overhanging top floor.
 mass(-11.4,-10.45,9,13.22,-139.5,-138.94,dull)
 // Bring the stair return all the way to the apartment wall.
 mass(-5.55,-4.6,9,13.22,-150.72,-139.5,dull)
 // Projecting seaward apartment. Enter through the west jamb, then
 // walk through the broken screen onto the wraparound tiled balcony.
 deck(4,15.8,9,-133.5,-125.4)
 deck(9.6,15.8,9,-139.6,-133.5)
 mass(4,4.75,9,13.22,-134.55,-125.4)
 mass(4,4.75,9,13.22,-139.6,-137.45)
 mass(4,4.75,12.24,13.22,-137.45,-134.55)
 mass(4.75,15.8,9,13.22,-139.6,-138.94)
 deck(4,15.8,14,-139.6,-125.4)
 guard(4.75,15.8,9,-125.7,-125.4,'x',true)
 guard(15.5,15.8,9,-138.94,-125.7,'z',true)
 window(4.75,9,-127.38,9.04,'x',true)
 window(13.79,9,-138.94,11.56,'z',true)
 // Roof terrace reached from the stairwell via the open north gallery.
 guard(4,15.8,14,-125.68,-125.4)
 guard(15.5,15.8,14,-139.6,-125.68,'z')
 guard(8.45,15.5,14,-139.6,-139.32)
 guard(8.15,8.45,14,-149,-139.6,'z')

 // Long apartment over the arch and an open gallery on its roof.
 mass(-4.6,4,9,13.22,-149,-140,slate,'wall')
 mass(-4.6,-4,9,13.22,-140,-138.3)
 mass(3.35,4,9,13.22,-140,-138.3)
 window(-4,9,-139.81,7.35)
 deck(-5.55,4,14,-139.5,-131.55)
 deck(-11.4,-5.55,14,-139.5,-132.65)
 mass(-11.4,-10.78,14,18.22,-139.5,-132.65)
 mass(-10.78,-5.55,14,18.22,-139.5,-138.97,dull)
 mass(-3.97,-3.41,14,18.22,-139.5,-138.6)
 mass(-3.97,-3.41,14,18.22,-135.6,-131.55)
 mass(-3.97,-3.41,17.33,18.22,-138.6,-135.6)
 // Guard the ungated end of this gallery while leaving the stair open.
 guard(-10.78,-3.97,14,-132.94,-132.65)
 guard(-3.41,4,14,-131.85,-131.55)
 window(-10.78,14,-134.44,6.81,'x',true,true)
 window(-3.41,14,-133.48,7.41,'x',true)
 deck(-5.55,4,19,-148.4,-131.55)
 deck(-11.4,-5.55,19,-135,-132.65)
 mass(-1.1,4,14,18.22,-148.4,-137.9,dull,'wall')
 mass(3.36,4,14,18.22,-137.9,-131.55)
 // Walkable high terrace. A last glass-fronted penthouse is built into
 // its east side. A slit between the west modules overlooks the trail.
 guard(-11.4,-5.55,19,-132.94,-132.65)
 guard(-5.55,4,19,-131.85,-131.55,'x',true)
 guard(3.71,4,19,-135,-131.85,'z')
 // The penthouse wall itself protects this side. Stop the parapet at
 // the return so that it doesn't share a face with the wall below.
 guard(-5.55,4,19,-148.4,-148.11)
 mass(-5.55,-4.88,19,23.22,-148.11,-139.1)
 mass(-5.55,-4.88,19,23.22,-136.25,-135)
 mass(-5.55,-4.88,22.15,23.22,-139.1,-136.25)
 mass(3.31,4,19,23.22,-148.11,-135)
 window(-4.88,19,-135.66,8.19,'x',true)
 window(-4.88,19,-147.8,8.19)
 deck(-5.55,4,24,-148.4,-135)

 // Three cliff units. Each setback exposes a different balcony depth.
 mass(-20,-11.4,2,8.22,-133.5,-127.6,dull,'wall')
 mass(-11.4,-10.45,2,6,-133.5,-126.2,dull,'wall')
 for(const [i,s] of [-124.3,-127.1,-130.6].entries()){
   const y=9+5*i,n=-139.5
   deck(-20,-11.4,y,-133.5,s)
   if(i>0)deck(-20,-11.4,y,n,-133.5)
   mass(-20,-18.35,y,y+4.22,n,s)
   mass(-18.35,i===2?-15.45:-11.4,y,y+4.22,n,n+.54,dull)
   if(i===2){
     mass(-15.45,-11.4,y+3.43,y+4.22,n,n+.54,dull)
   }
   if(i!==2)mass(-12.04,-11.4,y,y+4.22,n+.54,s-3.8)
   else{
     mass(-12.04,-11.4,y,y+4.22,n+.54,-138.84)
     mass(-12.04,-11.4,y,y+4.22,-135.45,s-3.8)
   }
   window(-18.35,y,s-1.4,6.31,'x',false,i!==2)
   window(-12.04,y,s-3.8,2.4,'z')
   guard(-18.35,-11.4,y,s-.3,s,'x',i===2)
   guard(-11.7,-11.4,y,s-3.8,s-.3,'z',i===2)
   mass(-20,-11.4,y+4.22,y+5,s-.1,s+.09)
   const next=[-127.1,-130.6,-139.5][i]
   mass(-20,-11.4,y+4.22,y+5,next,s-.1)
 }
 // Recessed planting bed and long built-in bench on the upper terrace.
 mass(9.26,13.37,14,14.64,-137.52,-134.27,0xc1b9ad,'wall',{noClimb:false})
 mass(9.26,13.37,14,14.46,-134.27,-133.6,dull,'floor',{noClimb:false})
 mass(5.12,9.67,9,9.74,-138.94,-138.14,slate,'wall',{noClimb:false})
 mass(-4.87,-3.82,19,19.59,-146.35,-140.76,dull,'wall',{noClimb:false})
 // All tall trunks and larger embedded outcrops have physical contacts.
 if(solid){
   solid(10.94,11.46,14.64,17.49,-136.22,-135.7,{tree:true})
   for(const [x,z,h] of grove){
     const a=.048*h,b=ground(x,z)
     solid(x-a,x+a,b-.36,b+.61*h,z-a,z+a,{tree:true})
   }
   for(const [x,z,r,h] of boulders){
     const a=r*.62,b=ground(x,z)
     solid(x-a,x+a,b-r,b+h*.88,z-a*.84,z+a*.84,{noClimb:false})
   }
 }
}
