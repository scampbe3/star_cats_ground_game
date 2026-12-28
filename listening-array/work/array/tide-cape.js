import {ground} from './heights.js'
import {incline} from './incline.js'
import {cloudPine} from './cloud-pine.js'

const sand=0xe3d2b5,ivory=0xffedd1,ash=0x968f80,red=0xd4422b
const iron=0x3b4040,rust=0x9c4b32,copper=0xe39a47
const pines=[[-8.65,56.7,4.7,116],[7.8,68.3,4.12,97]]
const step={step:true}

// The high path becomes an embankment, then a narrow aqueduct out to the Lens.
export function cape(solid,k,ivy,south=false){
 if(solid){
   const guard=incline('z',55,82,7.56,-4.44)
   if(!south)for(const [x,z,h] of pines)solid(x-.22,x+.22,ground(x,z)-.4,ground(x,z)+h*.68,z-.22,z+.22,{tree:true})
   for(let i=0;i<60;i++){
     const z=55+i*.45,h=6.6-i*.2
     solid(-3.4,3.4,-15,h,z,z+.45,step)
     for(const x of [-3.83,3.25])solid(x,x+.58,-15,h+.96,z,z+.45,guard)
   }
   solid(-3.25,3.25,-15,-5.4,82,112,step)
   // Tie the end of the playable beach into both bridge rails. The next
   // flight widens at 112, where the stadium's outer guards take over.
   for(const x of [-3.72,3.25])solid(x,x+.47,-16,-4.415,82,112,step)
   for(const x of [-4.38,3.98])solid(x,x+.4,-16,12,82,112,{safety:true})
   // Close the shoulders where the causeway widens into the gate stair.
   for(const x of [-5.18,3.25])solid(x,x+1.93,-16,12,111.52,112)
   if(!south){
     solid(-24,-3.98,-16,12,92,93)
     solid(3.98,24,-16,12,92,93)
   }
 }
 if(!k)return
 k.group(south?'southCape':'cape')
 const {slab,beam,face,profile}=k
 const grove={...k,group:()=>{},rootGround:ground}
 if(!south)for(const [x,z,h,seed] of pines)cloudPine(grove,x,ground(x,z),z,h,seed)

 // Extrude the sloping cheek blocks to a flat buried base. The joints
 // break up the long grade while leaving the walking surface continuous.
 function cheek(x,w,z,end,top,bottom,drop,col){
   const l=x-w/2,r=x+w/2
   const a=[l,bottom,z],b=[r,bottom,z],c=[r,top,z],d=[l,top,z]
   const e=[l,bottom,end],f=[r,bottom,end],g=[r,top-drop,end],h=[l,top-drop,end]
   face([a,e,h,d],col,'wall');face([f,b,c,g],col,'wall')
   face([e,f,g,h],col);face([b,a,d,c],col);face([h,g,c,d],col)
 }
 for(let i=0;i<60;i++){
   const z=55+i*.45,h=6.6-i*.2
   slab(-3.4,3.4,h-.46,h,z,z+.45,i%4?sand:ivory,'floor')
   for(const x of [-2.78,2.56])slab(x,x+.22,h-.16,h+.01,z,z+.461,i%10<2?red:ash,'wall')
 }
 cheek(0,6.56,55,82,6.39,-14,12,ash)
 for(const d of [-1,1]){
   const x=3.54*d
   for(let i=0;i<10;i++){
     const z=55+i*2.7,h=7.54-i*1.2
     cheek(x,.58,z,z+2.685,h,-14,1.193,i%3?ivory:sand)
     if(i===0||i===9)cheek(x,.604,z+.52,z+.89,h-.207,h-.58,.164,red)
     if(i===3||i===7)ivy?.push([x-.31*d,h-.42,z+.94,1.28,1.32,'z',-.2/.45,-d])
   }
   beam([x,7.56,55],[x,-4.44,82],.066,rust)
   beam([x-.3*d,7.23,55],[x-.3*d,-4.77,82],.045,copper)
 }

 // Crown each tapered pier with a forked concrete saddle. Dark service
 // channels and paired copper feeds run below the lip of the causeway.
 for(const z of [82,89.5,97,104.5,112]){
   profile([[-2.22,-15],[-1.56,-8.1],[-3.45,-6.47],[-3.45,-6.1],
     [3.45,-6.1],[3.45,-6.47],[1.56,-8.1],[2.22,-15]],z-.84,z+.84,sand,'wall')
   slab(-2.23,2.23,-13.7,-12.95,z-.9,z+.9,ash)
 }
 slab(-3.31,3.31,-6.14,-5.77,82,112,ash,'wall')
 for(let i=0;i<10;i++){
   const z=82+i*3
   slab(-3.66,3.66,-5.84,-5.4,z,z+2.979,i%3?ivory:sand,'floor')
   slab(-3.65,3.65,-5.73,-5.422,z+2.97,z+3,iron,'iron')
   for(const d of [-1,1]){
     const x=3.455*d
     slab(x-.21,x+.21,-5.42,-5.13,z,z+2.98,i===1||i===8?red:sand)
     slab(x-.085,x+.085,-5.13,-4.48,z+.06,z+.19,rust,'iron')
     if(i%3===0)slab(x-.205,x+.205,-5.15,-4.48,z,z+.49,ivory)
     if(i%3===0)slab(x-.214,x+.214,-4.71,-4.62,z-.008,z+.504,copper,'lamp')
     if((i+d)%4===0)ivy?.push([3.7*d,-5.16,z+1.41,1.82,2.89,'z',0,d])
   }
 }
 for(const d of [-1,1]){
   const x=3.455*d
   slab(d*4.23-.98,d*4.23+.98,-14,-4.23,111.54,112.1,ivory)
   slab(d*4.23-.98,d*4.23+.98,-4.89,-4.65,111.53,112.11,red)
   beam([x,-4.47,82],[x,-4.47,112],.078,iron)
   beam([x,-4.83,82],[x,-4.83,112],.034,rust)
   for(const y of [-5.98,-6.19])beam([x,y,82],[x,y,112],.109,y<-6?rust:copper,'iron',6)
 }
}

// A half turn keeps all cheek triangles and the rails aligned with the
// opposite end of the stadium. The mainland's north beach stops stay put.
export function southCape(solid,k,ivy){
 const pt=([x,y,z])=>[-x,y,448-z]
 const other=solid&&((l,r,b,h,n,s,flags)=>{
   const slope=flags?.incline
   if(slope)flags={...flags,incline:(x,z)=>slope(-x,448-z)}
   solid(-r,-l,b,h,448-s,448-n,flags)
 })
 const kit=k&&{...k,
   slab:(l,r,b,h,n,s,...args)=>k.slab(-r,-l,b,h,448-s,448-n,...args),
   beam:(p,q,...args)=>k.beam(pt(p),pt(q),...args),
   profile:(p,n,s,...args)=>k.profile(p.map(([x,y])=>[-x,y]),448-s,448-n,...args),
   face:(p,...args)=>k.face(p.map(pt),...args)
 }
 cape(other,kit,ivy&&{push:([x,y,z,w,h,axis,rise,dir])=>
   ivy.push([-x,y,448-z,w,h,axis,-rise,-dir])},true)
}
