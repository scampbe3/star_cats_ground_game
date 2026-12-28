// Ladder plane centre, outward normal, and the two walkable surfaces.
// Both the player and the construction pass use this same description.
export const ladders=[
 {x:-131.02,z:-226.66,nx:-1,nz:0,base:4,top:22.5},
 {x:-96.66,z:-261.84,nx:0,nz:1,base:26.7,top:38.53},
 {x:-95.14,z:-265.6,nx:1,nz:0,base:11.8,top:26.7}
]
const ochre=0xcc994b,rust=0x904c34,gun=0x384456,ink=0x1d2637,ash=0xa0a0a4,
      milk=0xe0d5bd,light=0xffd991,green=0x5f9290
const {min,max,sin,cos,ceil,hypot}=Math
export function ladder(solid,k,{x,z,nx,nz,base,top}){
 const p=(s,h,d=0)=>[x+d*nx+s*nz,h,z+d*nz-s*nx]
 const box=(l,r,b,t,w,flags)=>{
   const a=p(l,b,w),u=p(r,t,-w)
   solid?.(min(a[0],u[0]),max(a[0],u[0]),b,t,min(a[2],u[2]),max(a[2],u[2]),flags)
 }
 box(-.51,.51,base,top,.062,{cameraPass:true})
 for(const s of [-1,1]){
   const side=s*.45
   box(side-.05,side+.05,top,top+1.16,.05,{cameraPass:true})
   if(!k)continue
   k.beam(p(side,base),p(side,top+1.16),.064,ochre,'iron',6)
   k.beam(p(side,top+1.16),p(side,top+1.16,-.51),.065,ochre,'iron',6)
   k.beam(p(side,top+1.16,-.51),p(side,top,-.51),.063,ochre,'iron',6)
   k.beam(p(side,top+.68),p(side,top+.88),.07,milk,'iron',6)
   if(nx>=0)k.beam(p(side,base,-.42),p(side,top,-.42),.105,gun)
   for(let h=base+.22;h<top;h+=2.22){
     const depth=nx<0?2.79:.42
     k.beam(p(side,h),p(side,h,-depth),.073,gun)
     k.beam(p(side,h-.084),p(side,h+.09),.084,rust,'iron',6)
     if(nx<0&&h+1.32<top)k.beam(p(side,h,-.25),p(side,h+1.32,-depth),.05,gun)
   }
 }
 if(!k)return
 for(let j=1;base+j*.37<top-.1;j++){
   const h=base+j*.37
   k.beam(p(-.45,h),p(.45,h),.035,ochre,'iron',7)
   k.beam(p(-.28,h),p(.28,h),.037,j%4?0x827766:milk,'iron',7)
 }
 for(const s of [-1,1])for(const h of [base+.18,top-.185]){
   k.beam(p(s*.45,h),p(s*.45,h+.11),.076,light,'lamp',6)
 }
}

// A west-facing ladder reaches a torn section of maintenance walk.
// Intact trusses and two cable-slung fragments alternate on the crossing.
export function underpass(solid,k){
 k?.group('underpass')
 const slab=(...a)=>k?.slab(...a),beam=(...a)=>k?.beam(...a)
 function rail(x,z,X,Z,h,broken=false){
   const length=hypot(X-x,Z-z),n=ceil(length/2.2)
   const p=(i,y)=>[x+(X-x)*i,h+y,z+(Z-z)*i]
   solid?.(min(x,X)-.05,max(x,X)+.05,h,h+1.08,min(z,Z)-.05,max(z,Z)+.05,{cameraPass:true})
   if(!k)return
   for(let j=0;j<=n;j++){
     const t=j/n,[a,,b]=p(t,0)
     slab(a-.108,a+.108,h,h+.1,b-.108,b+.108,rust,'iron')
     beam(p(t,.03),p(t,1.1),.069,ochre)
   }
   for(const y of [.54,1.09]){
     beam(p(0,y),p(1,y),.061,ochre)
     if(broken){
       const tip=p(1+.39/length,y-.17)
       beam(p(1,y),tip,.062,ochre)
       beam(tip,p(1+.57/length,y-.45),.049,rust)
     }
   }
 }
 function deck(x,X,z,Z,y){
   solid?.(x,X,y-.54,y,z,Z,{step:true})
   if(!k)return
   slab(x+.08,X-.08,y-.31,y-.08,z+.08,Z-.08,ink,'iron')
   const rows=ceil((Z-z)/1.24),pitch=(Z-z)/rows
   for(let j=0;j<rows;j++){
     const q=z+j*pitch
     slab(x+.1,X-.1,y-.115,y,q+.012,q+pitch-.012,j%3===1?0x85828a:0x989497,'floor')
     for(const a of [x+.21,X-.32])slab(a,a+.11,y,y+.012,q+.13,q+pitch-.07,gun,'iron')
   }
   for(const x0 of [x,X-.14]){
     slab(x0,x0+.14,y-.51,y,z,Z,gun,'iron')
     slab(x0-.005,x0+.146,y-.13,y+.014,z,Z,ochre,'iron')
   }
   for(const z0 of [z,Z-.13]){
     slab(x+.014,X-.014,y-.54,y+.01,z0,z0+.13,gun,'iron')
     for(let a=x+.31;a<X-.47;a+=.71)slab(a,a+.37,y-.166,y+.018,z0-.006,z0+.136,ochre,'iron')
   }
 }
 // Folded brackets, links and tension rods fasten the surviving bays
 // to the underside, leaving the gap-facing edges clear for jumping.
 function stay(x,z,y,dx,dz){
   const ax=x+dx,az=z+dz
   beam([x,y-.44,z],[ax,32.54,az],.105,gun,'iron',7)
   beam([x,y-.35,z],[x,y+.57,z],.172,rust,'iron',7)
   slab(ax-.35,ax+.35,31.91,32.69,az-.35,az+.35,gun)
   slab(ax-.22,ax+.22,31.86,32.06,az-.22,az+.22,ochre,'iron')
   for(const u of [.21,.74,.91]){
     const q=t=>[x+dx*t,y-.44+(32.98-y)*t,z+dz*t]
     beam(q(u),q(u+.028),.131,ochre,'iron',6)
   }
 }
 function lamp(x,y,z){
   slab(x-.12,x+.12,y,y+.42,z-.12,z+.12,gun,'iron')
   slab(x-.078,x+.078,y+.42,y+.68,z-.078,z+.078,light,'lamp')
   slab(x-.115,x+.115,y+.68,y+.73,z-.115,z+.115,ochre,'iron')
 }
 function fragment(x,X,z,Z,y,side){
   // Chamfered broken concrete. The collision surface stays within
   // a boot width of the bevels. The longest faces are fully walkable.
   solid?.(x,X,y-1.16,y,z,Z,{noClimb:false,fixedGrip:true})
   if(!k)return
   const outline=[[x+.28,z],[x,z+.32],[x+.05,Z-.16],[x+.31,Z],[X-.16,Z],
      [X,Z-.21],[X-.02,z+.32],[X-.25,z+.02]]
   const top=outline.map(([a,b])=>[a,y,b])
   const foot=outline.map(([a,b],i)=>[a+.14*sin(3*i),y-.85-.31*cos(1.1*i),b+.18*cos(2*i)])
   k.face(top,milk,'floor')
   for(let i=0;i<8;i++){
     const j=(i+1)%8
     k.face([top[i],foot[i],foot[j],top[j]],i%2?0x9f9890:0xcabeae)
   }
   k.face(foot.reverse(),ash)
   const a=side>0?X-.18:x+.18
   for(const q of [z+.47,Z-.47]){
     const tip=[a+side*(q===z+.47?1.1:.68),32.7,q]
     beam([a,y-.52,q],tip,.069,ink,'iron',8)
     beam([a,y-.05,q],[a,y+.31,q],.148,gun,'iron',8)
     beam([a,y+.16,q],[a,y+.23,q],.16,ochre,'iron',8)
     slab(tip[0]-.3,tip[0]+.3,32.23,32.8,q-.21,q+.21,rust)
   }
   // Tie the free side back to its own ceiling fastener. Staying outside
   // the slab keeps the centre of the jumping line unobstructed.
   const b=side>0?x+.09:X-.09,mid=(z+Z)/2
   beam([b,y-.83,mid],[b-side*.91,32.6,mid],.073,ink,'iron',7)
   slab(b-side*.91-.23,b-side*.91+.23,32.21,32.74,mid-.26,mid+.26,rust)
   slab(b-.08,b+.08,y-.76,y+.08,mid-.12,mid+.12,gun,'iron')
   for(const s of [z+.37,Z-.51]){
     slab(x+.15,X-.15,y+.002,y+.016,s,s+.115,ochre,'iron')
     slab(x-.03,x+.054,y-.8,y,s,s+.12,gun,'iron')
     slab(X-.043,X+.016,y-.8,y,s,s+.12,gun,'iron')
   }
   for(let i=0;i<5;i++){
     const a=x+.5+i*.53,b=y-.42-.18*sin(i*1.94)
     k.line([[a,b,Z-.33],[a+.12,b,Z+.23],[a+.23,b-.37-i*.07,Z+.26]],.035,rust,'iron',5)
   }
   // A second broken lead hangs loose below the slab.
   const q=Z-.66
   k.line([[a,y-.35,q],[a+side*.32,y-1.72,q],[a+side*.5,y-2.97,q-.27],
      [a+side*.8,y-3.68,q-.56],[a+side*.9,y-4.53,q-.37]],.053,ink,'iron',6)
 }
 for(const l of ladders)ladder(solid,k,l)
 // Foot of the tower. This infill meets the end of the Lantern Court
 // quay at grade. The railing on the road is on the opposite side.
 deck(-132.08,-128.19,-229.46,-224,4)
 rail(-132.25,-229.36,-128.38,-229.36,4)
 lamp(-131.66,4,-228.82)
 for(const dz of [-.79,.79])for(let j=0;j<3;j++)
   slab(-133.41+.48*j,-133.12+.48*j,4.033,4.045,-226.74+dz,-226.58+dz,ochre,'iron')
 deck(-130.86,-128.09,-229.57,-224.24,22.5)
 deck(-130.86,-123.5,-233.16,-229.57,22.5)
 rail(-130.72,-224.4,-128.34,-224.4,22.5)
 rail(-130.76,-227.54,-130.76,-233.03,22.5)
 rail(-130.76,-233.03,-125.79,-233.03,22.5,true)
 lamp(-129.9,22.5,-232.69)
 for(const z of [-225,-228.7,-232.5])beam([-130.46,22.1,z],[-127.1,18.75,max(-228.8,z)],.22,gun)
 beam([-123.92,22.03,-231.57],[-123.92,18.4,-228.31],.27,gun)
 // The first gap is forgiving. A boost is required for the step up
 // from the central landing. Both slung stones can be caught with E.
 deck(-121.2,-116.7,-238.22,-233.13,22.94)
 rail(-116.83,-233.29,-116.83,-235.25,22.94,true)
 stay(-117,-233.53,22.94,.63,.88)
 stay(-120.97,-237.84,22.94,2.6,-1.8)
 beam([-121.03,22.44,-233.35],[-121.03,18.37,-228.16],.16,gun)
 fragment(-117.55,-114.06,-244.69,-241.15,23.58,1)
 deck(-116.39,-110.15,-253.08,-248.01,24.05)
 rail(-116.24,-248.19,-116.24,-252.93,24.05)
 rail(-116.24,-252.93,-113,-252.93,24.05,true)
 rail(-110.3,-248.18,-112.39,-248.18,24.05,true)
 stay(-116.17,-248.34,24.05,-1.74,.21)
 stay(-116.17,-252.84,24.05,-1.74,-1.64)
 stay(-110.42,-248.34,24.05,.7,.7)
 lamp(-115.74,24.05,-252.42)
 fragment(-107.32,-103.68,-254.5,-250.86,25.5,1)
 deck(-108.06,-103.64,-261.82,-257.16,26.25)
 rail(-107.91,-261.64,-107.91,-258.68,26.25,true)
 rail(-107.91,-261.64,-103.82,-261.64,26.25)
 for(const a of [-107.58,-104.16])beam([a,25.86,-257.55],[a,20,-263.6],.268,gun)
 // The dogleg walkway passes behind the rain curtain and comes out on
 // the old upper yellow balcony. A second ladder serves the lower pipes.
 for(let j=0;j<2;j++)deck(-103.64+j*.62,-103.02+j*.62,-261.82,-258.57,26.4+.15*j)
 deck(-102.4,-95.3,-261.82,-258.57,26.7)
 deck(-100.52,-95.3,-269.3,-261.82,26.7)
 rail(-103.56,-258.69,-95.43,-258.69,26.7)
 rail(-95.43,-258.69,-95.43,-264.72,26.7)
 rail(-95.43,-266.43,-95.43,-269.17,26.7)
 rail(-95.43,-269.17,-100.21,-269.17,26.7)
 lamp(-95.83,26.7,-259.18)
 for(const z of [-263.55,-268.81])beam([-95.66,26.23,z],[-101.95,22.53,z],.35,gun)
 deck(-100.53,-92.86,-267.14,-259.21,11.8)
 rail(-93,-259.37,-93,-267,11.8)
 for(const z of [-259.37,-267]){
   rail(-93,z,-100.29,z,11.8)
   beam([-93.28,11.29,z],[-101.9,7.41,z],.37,gun)
 }
 // Dark edging and flush marker lamps replace the former rooftop rails.
 for(const a of [-99.92,-94.02,-90.04]){
   slab(a,a+1.57,38.1,38.24,-262.045,-261.99,ink,'iron')
   slab(a+.21,a+1.36,38.14,38.19,-261.98,-261.96,light,'lamp')
 }
}
