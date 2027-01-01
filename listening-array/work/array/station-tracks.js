import {maplePierZ} from './cable-link.js'
import {railRoute,boreStart,railZ as berthZ} from './market-rail-plan.js'

// The two terminal viaducts stop short of Clock Hall's broken approaches.
// A section carries the centre of the rail bed and a cross-track unit axis.
// Positive offsets face the stadium once the line turns west.
const cream=0xe0cfad,red=0xb1432b,iron=0x2a393c,ochre=0xe99d29,rust=0x8c4c30
const turnX=20.5,radius=35,arcZ=berthZ-radius
function section(x,y,z,dx,dz,rail,guard,outside,inside){
 const len=Math.hypot(dx,dz)
 return {x,y,z,rail,guard,outside,inside,
   at:(u,h=0,t=0)=>[x+(u*dz+t*dx)/len,y+h,z+(t*dz-u*dx)/len]}
}
function viaduct(solid,k,rows,arena){
 const end=rows.length-1
 let sleeper=.37
 for(let i=1;i<=end;i++){
   const a=rows[i-1],b=rows[i],len=Math.hypot(b.x-a.x,b.z-a.z)
   const open=arena&&a.x<=turnX+.001&&a.x> -14.849&&a.z===berthZ
   const lerp=(p,q,t)=>p.map((x,j)=>x+(q[j]-x)*t)
   if(solid){
     // Bound the curved walking strip by short chords, leaving the ends at
     // the missing spans open. A single grade continues across each joint.
     function band(l,r,L,R,base,h,H,guard=false){
       const n=a.x===b.x||a.z===b.z?1:Math.ceil(len/(guard?.6:1.05))
       const top=(x,z)=>a.y+h+(b.y+H-a.y-h)*Math.min(1,Math.max(0,
         b.z===a.z?(x-a.x)/(b.x-a.x):(z-a.z)/(b.z-a.z)))
       const flags=guard?{cameraPass:true}:{step:true}
       if(a.y+h!==b.y+H)flags.incline=top
       for(let j=0;j<n;j++){
         const pts=[]
         for(const t of [j/n,(j+1)/n])pts.push(lerp(a.at(l),b.at(L),t),lerp(a.at(r),b.at(R),t))
         const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[2])
         solid(Math.min(...xs),Math.max(...xs),Math.min(a.y,b.y)+base,
           Math.max(a.y+h,b.y+H),Math.min(...zs),Math.max(...zs),flags)
       }
     }
     band(-a.outside,a.inside,-b.outside,b.inside,-1.28,0,0)
     band(-1.23,1.23,-1.23,1.23,-.04,.07,.07)
     for(const d of [-1,1]){
       const u=d*.735
       band(u-.09,u+.09,u-.09,u+.09,.04,a.rail,b.rail)
       if(open&&d>0)continue
       const s=d*((d>0?a.inside:a.outside)-.14),S=d*((d>0?b.inside:b.outside)-.14)
       band(s-.075,s+.075,S-.075,S+.075,0,a.guard,b.guard,true)
     }
     continue
   }
   // Sweep each profile with shared end sections so the kerbs, guard
   // rails and colour bands meet cleanly throughout the bend.
   function strip(l,r,lo,hi,c,mat='iron',L=l,R=r,bot=lo,top=hi){
     const p=a.at(l,lo),q=a.at(r,lo),u=a.at(r,hi),v=a.at(l,hi)
     const P=b.at(L,bot),Q=b.at(R,bot),U=b.at(R,top),V=b.at(L,top)
     for(const loop of [[V,U,u,v],[p,q,Q,P],[p,P,V,v],[Q,q,u,U]])k.face(loop,c,mat)
     if(i===1)k.face([q,p,v,u],c,mat)
     if(i===end)k.face([P,Q,U,V],c,mat)
   }
   const l=-a.outside,r=a.inside,L=-b.outside,R=b.inside
   strip(l,r,-1.015,-.025,arena?iron:cream,'shell',L,R)
   strip(l+.25,r-.25,-1.335,-1,0x243638,'iron',L+.25,R-.25)
   strip(l,r,-.026,0,0x6c6456,'floor',L,R)
   for(const d of [-1,1]){
     const u=d*.735
     strip(u-.055,u+.055,.053,a.rail-.046,rust,'iron',u-.055,u+.055,.053,b.rail-.046)
     strip(u-.081,u+.081,a.rail-.046,a.rail,0x8b9090,'iron',u-.081,u+.081,b.rail-.046,b.rail)
     const edge=d<0?l:r,tip=d<0?L:R
     const band=(w,offset,lo,hi,c,Lo=lo,Hi=hi)=>{
       const s=edge-d*offset,S=tip-d*offset
       strip(s-w,s+w,lo,hi,c,'iron',S-w,S+w,Lo,Hi)
     }
     band(.014,0,-.57,-.42,red)
     if(open&&d>0)continue
     band(.16,.16,-.03,.104,arena?iron:cream)
     band(.032,.14,.41,.474,iron)
     band(.05,.14,a.guard-.095,a.guard,ochre,b.guard-.095,b.guard)
     const count=Math.ceil(len/2.87)
     for(let j=0;j<count+(i===end?1:0);j++){
       const pos=(h,H)=>lerp(a.at(edge-d*.14,h),b.at(tip-d*.14,H),j/count)
       k.beam(pos(.095,.095),pos(a.guard-.047,b.guard-.047),.062,iron)
     }
   }
   for(;sleeper<len;sleeper+=.94){
     const q=u=>lerp(a.at(u,-.009),b.at(u,-.009),sleeper/len)
     k.beam(q(-1.25),q(1.25),.118,(Math.floor(sleeper*3+i)%3)?0x927052:0x795b45,'iron',4,true)
   }
   sleeper-=len
 }
 // Torn rail ends and projecting reinforcement face their partners across the water.
 const torn=rows[arena?0:end],d=arena?-1:1
 if(k){
   for(const u of [-.735,.735])k.beam(torn.at(u,.12),torn.at(u+.08,-.18,d*.73),.092,rust)
   for(let j=0;j<7;j++){
     const u=-1.83+j*.61
     k.beam(torn.at(u,-.46),torn.at(u-.09,-.62-j%3*.14,d*(.45+j%4*.18)),.027,iron,'iron',5)
   }
 }
}

// Forks turn with each cross-section and clear the public stairs.
function pier(solid,k,q){
 const {x,y,z,at}=q
 if(solid){
   solid(x-1,x+1,-15.5,y-1,z-1,z+1)
   return
 }
 k.slab(x-.86,x+.86,-15.6,y-5.84,z-.95,z+.95,cream)
 k.slab(x-1.04,x+1.04,-15.1,-12.86,z-1.12,z+1.12,0x828f7b)
 k.slab(x-.92,x+.92,y-6.25,y-5.87,z-1,z+1,0xd2b18c)
 for(const d of [-1,1]){
   k.beam(at(0,-6.03),at(1.86*d,-1.32),.97,cream,'shell',4,true)
   for(const t of [-.697,.697])
     k.beam(at(0,-6,t),at(1.79*d,-1.52,t),.148,red,'iron',4,true)
 }
 k.beam(at(-2.27,-1.35),at(2.27,-1.35),.62,cream,'shell',4,true)
}

export function terminalTracks(solid,k,northHeight,southHeight,parkedTram){
 const court=[],stadium=[]
 const courtSection=(y,z)=>section(42,y,z,0,1,.254,1.455,2.65,2.65)
 // Preserve both fractures. The south remnant eases out over the sea
 // before its quarter turn into the straight boarding face.
 for(let i=0;i<=20;i++){
   const t=i/20,y=13.615+(northHeight-.254-13.615)*t*t*(3-2*t)
   court.push(courtSection(y,-169+46*t))
 }
 for(let i=0;i<=20;i++){
   const t=i/20,s=t*t*(3-2*t),dx=turnX+radius-42
   stadium.push(section(42+s*dx,12.03+(southHeight-12.16)*(1-s),32+t*(arcZ-32),
     dx*6*t*(1-t),arcZ-32,.13,1.095,2.15,2.15))
 }
 for(let i=1;i<=24;i++){
   const t=Math.PI/2*i/24,c=Math.cos(t),s=Math.sin(t)
   const f=Math.min(1,(24-i)/4)
   stadium.push(section(turnX+radius*c,12.03,arcZ+radius*s,-s,c,.13,1.095,2.15,1.46+f*.69))
 }
 // Flare under the platform end wall so the first guard post is already
 // outside the carriage envelope as it leaves the boarding face.
 for(let i=1;i<=13;i++)stadium.push(section(turnX-(turnX+14.85)*i/13,12.03,berthZ,-1,0,.13,1.095,2.15,i===13?2.15:1.46))
 for(const q of railRoute){
   if(q.s>boreStart)break
   if(q.s===14.85)continue
   stadium.push(section(q.x,q.y,q.z,-1,0,.13,1.095,2.15,2.15))
   if([26,45,64,83].includes(q.s))pier(solid,k,q)
 }
 viaduct(solid,k,court,false)
 viaduct(solid,k,stadium,true)
 // Split the distance from the maple to the last pier equally. Sample the
 // actual deck segment at the midpoint so the fork meets the sloping bed.
 const last=court[18],midZ=(maplePierZ+last.z)/2
 const i=court.findIndex(q=>q.z>=midZ),a=court[i-1],b=court[i]
 pier(solid,k,courtSection(a.y+(b.y-a.y)*(midZ-a.z)/(b.z-a.z),midZ))
 pier(solid,k,last)
 for(const i of [1,7,13,19,26,33,40])pier(solid,k,stadium[i])
 // The low lip gives a passenger who dropped onto the ballast a way back.
 for(const [a,b] of [[-14.85,-4.54],[10.54,20.5]]){
   solid?.(a,b,12,12.32,122.62,122.98,{step:true})
   k?.slab(a,b,12,12.32,122.62,122.98,iron,'iron')
 }
 parkedTram(solid,k,3,12.6,berthZ,true)
}
