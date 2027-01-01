import {plains} from './heights.js'
import {smooth} from './plains-cliff.js'
import {fixture} from './clock-hall/fixtures.js'
import {railRoute,railHeight,railZ,marketX,crossingX,boreStart,boreEnd,spanStart,spanEnd,
  sleeperOffset,sleeperPitch} from './market-rail-plan.js'

const cream=0xe0cfad,red=0xb1432b,iron=0x2a393c,gold=0xe99d29,rust=0x8c4c30

// Ballast, ties and running rails share the last Arena section's gauge.
// Sweep adjacent sections, including both sides of the quarter circle.
function permanentWay(solid,k){
 let sleeper=sleeperOffset
 for(let i=1;i<railRoute.length;i++){
   const a=railRoute[i-1],b=railRoute[i]
   if(a.s<boreStart)continue
   const span=a.s>=spanStart&&b.s<=spanEnd,bore=b.s<=boreEnd
   const len=b.s-a.s
   if(solid){
     const top=(x,z)=>{
       const t=((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(len*len)
       return a.y+(b.y-a.y)*Math.max(0,Math.min(1,t))
     }
     function band(u,w,h,base){
       const pts=[a.at(u-w),a.at(u+w),b.at(u-w),b.at(u+w)]
       const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[2])
       const flags={step:true}
       if(a.y!==b.y)flags.incline=(x,z)=>top(x,z)+h
       solid(Math.min(...xs),Math.max(...xs),Math.min(a.y,b.y)+base,
         Math.max(a.y,b.y)+h,Math.min(...zs),Math.max(...zs),flags)
     }
     // Blend across the gravel shoulder and the narrow iron caps when
     // crossing an unfenced track on foot, including the two farm lanes.
     if(!span&&!bore&&(a.x===b.x||a.z===b.z)){
       const width=1.82
       const dx=a.x===b.x?width:0,dz=dx?0:width
       solid(Math.min(a.x,b.x)-dx,Math.max(a.x,b.x)+dx,Math.min(a.y,b.y)-.2,
         Math.max(a.y,b.y)+.13,a.z-dz,b.z+dz,{step:true,incline:(x,z)=>{
           const u=Math.abs(dx?x-a.x:z-a.z)
           return top(x,z)+.07+.06*smooth(.29,.08,Math.abs(u-.735))-.18*smooth(1.21,width,u)
         }})
       continue
     }
     if(bore)band(0,2.72,0,-.43)
     band(0,1.26,.07,-.2)
     // On the curve, the walkable strip follows the sleeper tops. Avoid
     // diagonal bounding boxes that would lift feet outside the rail.
     if(a.x===b.x||a.z===b.z)for(const u of [-.735,.735])band(u,.082,.13,.05)
     continue
   }
   function ribbon(l,h,r,H,color,mat='iron'){
     k.face([a.at(l,h),b.at(l,h),b.at(r,H),a.at(r,H)],color,mat)
   }
   const width=bore||span?1.32:1.34
   ribbon(-width,0,width,0,bore?0x5e574d:0x817463,'wall')
   for(const d of [-1,1]){
     const u=d*.735
     if(!bore&&!span){
       const edge=d<0&&a.z>360?-1.45:d*1.96
       if(d<0)ribbon(edge,-.19,-width,0,0x766b5a,'wall')
       else ribbon(width,0,edge,-.19,0x766b5a,'wall')
     }
     ribbon(u-.055,.038,u-.055,.086,rust)
     ribbon(u+.055,.086,u+.055,.038,rust)
     ribbon(u-.081,.084,u-.081,.13,0x525658)
     ribbon(u-.081,.13,u+.081,.13,0x929799)
     ribbon(u+.081,.13,u+.081,.084,0x525658)
   }
   for(;sleeper<len;sleeper+=sleeperPitch){
     const at=u=>a.at(u,-.009).map((v,j)=>v+(b.at(u,-.009)[j]-v)*sleeper/len)
     k.beam(at(-1.25),at(1.25),.118,Math.floor(a.s+sleeper)%3?0x927052:0x795b45,'iron',4,true)
   }
   sleeper-=len
 }
}

function pathBridge(solid,k,ivy){
 const x=crossingX,y=railHeight(spanStart),z=railZ
 if(solid){
   solid(x-10,x+10,y-.83,y,z-2.21,z+2.21,{step:true})
   for(const d of [-1,1]){
     const foot=x+d*7.42,r=z+d*2.06
     solid(foot-1.02,foot+1.02,4,y-.81,z-2.47,z+2.47)
     solid(x-10,x+10,y,y+1.09,r-.08,r+.08,{cameraPass:true})
   }
   return
 }
 // A single short concrete span with haunches at the two hill crests.
 k.profile([[-10,-1.5],[-6.37,-1.5],[-4.2,-.83],[4.2,-.83],[6.37,-1.5],
   [10,-1.5],[10,-.02],[-10,-.02]].map(([u,h])=>[x+u,y+h]),z-2.21,z+2.21,cream)
 k.slab(x-10,x+10,y-.025,y-.006,z-2.21,z+2.21,0x8b7a64,'floor')
 for(const d of [-1,1]){
   const foot=x+d*7.42,r=z+d*2.06
   ivy.push([x+d*8.58,y+.08,z+d*2.24,1.42,2.18,'x',0,d,{seed:283+d}])
   k.slab(foot-1.02,foot+1.02,4,y-1.52,z-2.47,z+2.47,0xc9b894)
   k.slab(foot-1.18,foot+1.18,y-1.74,y-1.48,z-2.58,z+2.58,cream)
   k.slab(foot-1.04,foot+1.04,y-2.1,y-1.95,z-2.49,z+2.49,red,'iron')
   k.slab(x-10,x+10,y-.41,y-.264,r+d*.15-.014,r+d*.15+.014,red,'iron')
   k.slab(x-10,x+10,y-.03,y+.107,r-.15,r+.15,cream)
   for(let j=-5;j<=5;j++)k.beam([x+2*j,y+.1,r],[x+2*j,y+1.05,r],.065,iron)
   for(const h of [.46,1.05])k.beam([x-10,y+h,r],[x+10,y+h,r],h<1?.047:.073,h<1?iron:gold,'iron',4,true)
 }
}

// Cross sections are traversed from the north footing to the south one.
// The two bevels leave room for the full cab and its roof equipment.
const arch=[[-2.72,-.36],[-2.72,3.68],[-1.6,4.8],[1.6,4.8],[2.72,3.68],[2.72,-.36]]
const ring=(s,offset=0)=>arch.map(([u,h],i)=>[-s,railHeight(s)+h+(i===2||i===3?offset:i===1||i===4?.42*offset:0),
  railZ+u+Math.sign(u)*(i===2||i===3?.42:1)*offset])

// Start on the viaduct's last post and flare out to the service ledge
// inside the bore. Each strip uses the same end section as its neighbour.
function tunnelGuards(solid,k){
 const offset=s=>2.01+.53*smooth(boreStart,boreStart+3,s)
 for(const d of [-1,1])for(let s=boreStart;s<boreEnd;s++){
   const y=railHeight(s),Y=railHeight(s+1)
   const z=railZ+d*offset(s),Z=railZ+d*offset(s+1)
   if(solid){
     const n=Z===z?1:4
     for(let i=0;i<n;i++){
       const a=z+(Z-z)*i/n,b=z+(Z-z)*(i+1)/n
       solid(-s-(i+1)/n,-s-i/n,Y,y+1.095,Math.min(a,b)-.075,Math.max(a,b)+.075,
         {cameraPass:true,incline:x=>y+1.095+(Y-y)*Math.max(0,Math.min(1,-x-s))})
     }
     continue
   }
   function strip(w,lo,hi,c,shift=0){
     const end=(x,h,u)=>[[-w,lo],[w,lo],[w,hi],[-w,hi]].map(([a,b])=>[x,h+b,u+a+d*shift])
     const p=end(-s,y,z),q=end(-s-1,Y,Z)
     for(let i=0;i<4;i++){
       const j=(i+1)%4
       k.face([p[i],p[j],q[j],q[i]],c,'iron')
     }
     if(s+1===boreEnd)k.face(q,c,'iron')
   }
   strip(.16,-.03,.104,iron,-.02)
   strip(.032,.41,.474,iron)
   strip(.05,1,1.095,red)
   if((s+1-boreStart)%2===0)k.beam([-s-1,Y+.092,Z],[-s-1,Y+1.056,Z],.062,iron)
   if(s===boreStart){
     // A sleeve covers the colour change where the two railings meet.
     k.slab(-s-.095,-s+.095,y+.978,y+1.117,z-.077,z+.077,iron,'iron')
   }
 }
}

function tunnel(solid,k,ivy){
 tunnelGuards(solid,k)
 if(solid){
   solid(-boreEnd-1,-boreEnd,railHeight(boreEnd)-.4,railHeight(boreEnd)-.012,118,125,{step:true})
   solid(-boreStart,-boreStart+1,-8,railHeight(boreStart)-.04,118,125,{step:true})
   for(let x=-boreEnd;x< -boreStart;x++){
     const y=railHeight(-x)
     for(let z=118;z<125;z++){
       const top=Math.max(plains(x,z),plains(x+1,z),plains(x,z+1),plains(x+1,z+1))
       solid(x,x+1,y+4.8,top,z,z+1,{bank:true,step:true,continuousTop:true,
         incline:(u,v)=>plains(Math.min(x+1,Math.max(x,u)),Math.min(z+1,Math.max(z,v)))})
     }
   }
   for(const d of [-1,1]){
     const z=railZ+d*3.13
     solid(-boreEnd-.52,-boreStart+.52,6,13,z-.49,z+.49)
   }
   return
 }
 function join(a,b,c,mat='shell'){
   for(let i=1;i<a.length;i++)k.face([a[i-1],a[i],b[i],b[i-1]],c,mat)
 }
 for(let s=boreStart;s<boreEnd;s++){
   const y=railHeight(s),h=railHeight(s+1)
   join(ring(s),ring(s+1),0x948677,'wall')
   k.face([[-s,y-.011,118.8],[-s-1,h-.011,118.8],[-s-1,h-.011,124.25],[-s,y-.011,124.25]],0x716659,'floor')
   if((s-boreStart)%5===4){
     const a=ring(s,-.14),b=ring(s+.33,-.14)
     join(ring(s),a,cream)
     join(a,b,0xc0b094)
     join(b,ring(s+.33),cream)
   }
   if((s-boreStart)%7===3){
     const x=-s+((s-boreStart)%5===4?.55:0)
     for(const d of [-1,1]){
       const damage=['clouded','cracked','stripped','shattered'][(s+d)%4]
       fixture(k,[x,y+2.74,railZ+d*2.72],d>0?'north':'south',1.03,damage)
     }
   }
 }
 for(const s of [boreStart,boreEnd]){
   const d=s===boreStart?1:-1,y=railHeight(s),x=-s
   // The two shoulders end at the outer crown. Start the header on
   // exactly that edge so the three faces never cover the same area.
   const front=(p,c)=>k.face(d>0?p:p.reverse(),c)
   const frame=ring(s,.68),crown=frame[2][1]
   for(let z=118;z<125;z++)front([[x,crown,z],[x,plains(x,z),z],
     [x,plains(x,z+1),z+1],[x,crown,z+1]],0xb4a385)
   for(const j of [0,4]){
     const z=j?125:118,a=frame[j?4:1],b=frame[j?3:2]
     const wedge=[a,b,[x,b[1],z],[x,a[1],z]]
     front(j?wedge:wedge.reverse(),cream)
   }
   const outer=s-.57*d,back=ring(s),edge=ring(outer),rim=ring(outer,.68)
   join(d>0?edge:back,d>0?back:edge,0x917d67)
   join(d>0?rim:edge,d>0?edge:rim,cream)
   join(d>0?frame:rim,d>0?rim:frame,cream)
   const low=ring(outer-.018*d,.34),high=ring(outer-.018*d,.49)
   join(d>0?high:low,d>0?low:high,red,'iron')
   ivy.push([x+d*.61,y+5.48,railZ-1.65*d,1.48,1.16,'z',0,d,{seed:1274+s}])
   ivy.push([x+d*.71,y+4.13,railZ+3.58*d,.94,1.63,'z',0,d,{seed:1204+s}])
   for(const side of [-1,1]){
     // Close the 1 m return where each omitted terrain cell meets the
     // retaining wall, all the way up to the adjacent rock triangle.
     const lip=side<0?118:125
     const cheek=[[x,plains(x,lip),lip],[x,y-.12,lip],[x+d,y-.12,lip],[x+d,plains(x+d,lip),lip]]
     if(d>0)cheek.pop()
     k.face(side*d<0?cheek:cheek.reverse(),0xab997b)
     const z=railZ+side*3.49
     k.slab(x-.67,x+.67,y-2,y+4.06,z-.43,z+.43,cream)
     k.slab(x-.69,x+.69,y+.73,y+.94,z-.45,z+.45,red,'iron')
     k.slab(x-.71,x+.71,y+3.83,y+4.11,z-.48,z+.48,0xc7b694)
     fixture(k,[x+d*.67,y+2.29,z],d>0?'east':'west',1.42,side*d>0?'shattered':'clouded')
   }
   // The threshold spans the entire open cell, including the service
   // ledges on both sides of the rails.
   if(d>0)k.slab(x-.11,x+1,-8,y-.04,118,125,cream)
   else k.slab(x-1,x,y-.4,y-.012,118,125,0x716659,'floor')
 }
}

function buffer(solid,k){
 const x=marketX,z=437,y=railHeight(railRoute.at(-1).s)
 if(solid)return solid(x-1.28,x+1.28,y,y+1.05,z-.13,z+.68,{cameraPass:true})
 for(const d of [-1,1]){
   const u=x+d*.735
   k.slab(u-.1,u+.1,y+.12,y+1,z-.09,z+.09,iron,'iron')
   k.beam([u,y+.91,z],[u,y+.13,z+.82],.116,rust)
   k.slab(u-.16,u+.16,y+.63,y+1.02,z-.24,z-.13,cream,'iron')
 }
 k.slab(x-1.23,x+1.23,y+.63,y+1.02,z-.16,z-.01,red,'iron')
}
export function marketRail(solid,k,ivy){
 const old=k?.group('plainRail')
 permanentWay(solid,k)
 tunnel(solid,k,ivy)
 pathBridge(solid,k,ivy)
 buffer(solid,k)
 k?.group(old)
}
