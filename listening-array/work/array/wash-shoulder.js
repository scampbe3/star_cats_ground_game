import {smooth} from './plains-cliff.js'
const {sin,cos,sqrt,min,max}=Math

// Landward edge of the sandstone on the inside of the second bend.
// Trace the hollows between the original buttes. Both ends return to
// the sea, so there is no way around the last spur from Split Wash.
const rim=[
 [99,665],[101,635],[96,625],[108,609],[109,600],[122,592],
 [126,578],[145,568],[158,571],[171,563],[183,572],[184,582],
 [195,594],[209,596],[216,603],[230,606],[238,621],[252,624],
 [264,630],[273,644],[271,659],[276,678],[269,697],[263,716],
 [277,735],[282,746],[274,758],[279,770],[289,783],[284,793],
 [267,805],[251,805],[234,798],[214,788],[182,788],[85,713]
]
const segments=rim.map(([a,b],i)=>{
 const [x,z]=rim[(i+1)%rim.length],u=x-a,v=z-b
 return {a,b,u,v,inv:1/(u*u+v*v)}
})

function depth(x,z){
 let inside=false,r=1e6
 for(const {a,b,u,v,inv} of segments){
   const dx=x-a,dz=z-b
   if((z>b)!==(z>b+v)&&dx<dz*u/v)inside=!inside
   const k=max(0,min(1,(dx*u+dz*v)*inv))
   r=min(r,(dx-u*k)**2+(dz-v*k)**2)
 }
 return (inside?1:-1)*sqrt(r)
}

// A talus apron and a continuous resistant bed beneath the broken tops.
// Only the old coastal shelf is raised. Keep the upper portions of the
// original buttes. Carry the last scarp right down to the tidal cut so
// the shoreline smoothing can't give the bike a ramp around either tip.
export function washShoulder(field,shore,strata,index,original){
 for(let z=544;z<=824;z++)for(let x=75;x<=306;x++){
   const k=index(x,z),tide=shore[k]
   if(!tide)continue
   const d=depth(x,z)
   if(d< -17)continue
   const fold=sin(.113*x+.145*z)+.52*cos(.25*x-.092*z)+.35*sin(.28*z+.23*x)
   const chip=.42*sin(.36*x+.25*z)+.26*cos(.53*x-.37*z)+.17*sin(.69*z+.59*x)
   const r=d+1.65*fold+chip
   const hill=smooth(113,193,x)
   const tooth=1.75*cos(.18*x-.13*z)+1.13*sin(.29*x+.089*z)
   const wall=17.45+4.6*hill+1.13*fold+.53*tooth+5.1*smooth(114,98,x)
   const crown=cos(.115*x-.071*z)+.69*sin(.125*x+.25*z)
   const cap=3.5*smooth(-1.05,.18,crown)+3.05*smooth(.36,.91,crown)
   const base=original[k]
   // Survey the high side of each nearby saddle. Steps across the
   // foothills must not double as a takeoff from a neighbouring butte.
   let high=base
   if(r<16){
     for(let v=-12;v<=12;v+=2)for(let u=-12;u<=12;u+=2){
       const radius=u*u+v*v
       if(radius<=144)high=max(high,original[index(x+u,z+v)]-.009*radius)
     }
   }
   const rise=max(wall-base, (10.7+.78*fold)*smooth(16,6,r),
     (high+6.9-base)*smooth(16,6,r))
   const apron=min(4.3+.53*fold,rise*.23)*smooth(-14,-1,r+chip)
   const layer=smooth(-1.33,1.46,r)
   const bench=smooth(2.4,6.8,r+tooth)
   const gain=(apron+(rise-apron)*layer+cap*bench)*smooth(.3,8.9,tide)
   field[k]+=gain
   // The bare rock gives way to grass on the apron. Stop plants at
   // the exposed beds using the same material mask as the old hills.
   if(x<212&&k<strata.length){
     const chalk=smooth(211,128,x)*smooth(.85,4.4,gain)*(.78+.14*chip)
     strata[k]=max(strata[k],Math.round(255*chalk))
   }
 }
}
