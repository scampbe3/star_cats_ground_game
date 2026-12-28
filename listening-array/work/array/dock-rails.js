import {handrail} from './incline.js'

const deck=-12.8,foot=0x34323a
export function channelRails(solid,k){
 // Close the outer quay edge from the transformer post to the sea wall.
 const end=-189.99,start=-200.05,edge=-299.83
 const at=(x,h)=>[x,deck+h,edge]
 handrail(solid,at(start,1.09),at(end,1.09),.068,1.09)
 if(k){
   for(let i=0;i<5;i++){
     const x=start+(end-start)*i/5
     k.slab(x-.113,x+.113,deck-.02,deck+.11,edge-.115,edge+.115,foot,'iron')
     k.beam(at(x,.07),at(x,1.11),.074,0x793f2b,'iron',4,true)
   }
   for(const h of [.42,.72,1.09]){
     const r=h>1?.091:.044,c=h>1?0xc57d3a:0x833f2b
     k.beam(at(start,h),at(end,h),r,c,'iron',4,true)
     k.beam(at(start,h),[start,deck+h,-300.05],r,c,'iron',4,true)
   }
 }
 // Run inboard from the sea steps. The first post clears the chained cleats.
 for(const boat of [true,false]){
   const z=boat?-256.23:-235.82
   const paint=boat?0xbc753c:0xd68b40,rust=boat?0x793f2b:0x91462b
   const point=(x,h)=>[x,deck+h,z]
   const at=i=>-226.75+2.43*i-(i===11?.46:0) // miss the lantern cleat
   const height=i=>boat&&i===10?.61:boat&&i===3?.88:1.09
   function bar(x,h,X,H,top,color){
     const a=point(x,h),b=point(X,H)
     if(top)handrail(solid,a,b,.068,1.09)
     k?.beam(a,b,top?.091:.044,color,'iron',4,true)
   }
   function torn(i,d,len,drop){
     const x=at(i),h=height(i)
     bar(x,h,x+d*len,h-drop,true,rust)
     bar(x,h*.66,x+d*len*.41,h*.53,false,foot)
     bar(x,h*.38,x+d*len*.72,.16,false,rust)
   }
   for(let i=0;i<=15;i++){
     const x=at(i),X=at(i+1),h=height(i),H=height(i+1)
     k?.slab(x-.116,x+.116,deck-.02,deck+.11,z-.116,z+.116,foot,'iron')
     if(boat&&i===4)continue // torn out down to its shoe
     k?.beam(point(x,.08),point(x,h+.01),.074,rust,'iron',4,true)
     if(i===15)break
     if(boat&&i===3){
       torn(3,1,1.24,.59)
       torn(5,-1,.62,.19)
       continue
     }
     const gold=boat&&[2,5,9,10,14].includes(i)?0x96522e:paint
     // A buckled handrail and a split crossbar on Lantern. The older
     // boat bed also has a crushed post and a second kink near shore.
     if(i===(boat?12:6)){
       const m=x+.96,dip=boat?.38:.19
       bar(x,h,m,h-dip,true,gold)
       bar(m,h-dip,X,H,true,gold)
       bar(x,.72,x+.82,.72-dip,false,rust)
       bar(x+1.24,.56-dip,X,.72,false,rust)
     }else{
       bar(x,h,X,H,true,gold)
       bar(x,h*.66,X,H*.66,false,rust)
     }
     if(!boat||i!==12)bar(x,h*.39,X,H*.39,false,rust)
   }
 }
}
