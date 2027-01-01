import {smooth} from './plains-cliff.js'

// Chainage s increases west off the Arena, then south towards Long Common.
// The terrain, track, planting and contacts all use the same centre line.
export const railZ=121.52,marketX=-270.36,crossingX=-224
export const boreStart=102,boreEnd=130,spanStart=-crossingX-10,spanEnd=-crossingX+10
export const sleeperOffset=.37,sleeperPitch=.94
const radius=32,cx=marketX+radius,cz=railZ+radius,turnEnd=-cx+radius*Math.PI/2
const south=z=>turnEnd+z-cz
const profile=[[14.85,12.03],[22,12.03],[boreStart,9.58],[boreEnd,8.72],[151,8.15],
 [181,9.36],[207,10.1],[-cx,10.1],[turnEnd,8.15],[south(182),7.58],
 [south(228),7.83],[south(294),7.38],[south(365),7.48],[south(438),7.48]]
export function railHeight(s){
 for(let i=1;i<profile.length;i++)if(s<=profile[i][0]){
   const [a,y]=profile[i-1],[b,h]=profile[i]
   return y+(h-y)*smooth(a,b,s)
 }
 return profile.at(-1)[1]
}
export function railSection(s){
 const angle=Math.min(Math.PI/2,Math.max(0,(s+cx)/radius)),u=Math.sin(angle),v=Math.cos(angle)
 const x=s<=-cx?-s:s>=turnEnd?marketX:cx-radius*u
 const z=s<=-cx?railZ:s>=turnEnd?cz+(s-turnEnd):cz-radius*v
 const y=railHeight(s)
 return {x,y,z,s,at:(d,h=0,t=0)=>[x+d*u-t*v,y+h,z+d*v+t*u]}
}
export const railRoute=[railSection(14.85)]
for(const end of [22,26,45,64,83,boreStart,boreEnd,151,181,207,spanStart,spanEnd,-cx,
  turnEnd,south(182),south(228),south(294),south(365),south(413.3),south(438)]){
 const start=railRoute.at(-1).s,n=Math.ceil((end-start)/(end===turnEnd?1.35:2.5))
 for(let i=1;i<=n;i++)railRoute.push(railSection(i===n?end:start+(end-start)*i/n))
}
function nearest(x,z){
 if(z>=cz)return [south(z),Math.abs(x-marketX)]
 if(x>=cx)return [-x,Math.abs(z-railZ)]
 return [-cx+radius*Math.atan2(cx-x,cz-z),Math.abs(Math.hypot(x-cx,z-cz)-radius)]
}
export function railClear(x,z,width){
 if(x> -93||x< -277||z<115||z>441||z>160&&x> -263)return false
 const [s,d]=nearest(x,z)
 // The bridge can carry weeds on the deck but tall meadow grass should
 // stay off the trail underneath. The bore has a separate ground layer.
 if(s>98&&s<131)return d<4.55
 if(s>=spanStart&&s<=spanEnd)return d<Math.max(2.25,width??0)
 return d<(width??1.27+.22*Math.sin(x*.66+z*.55)+.14*Math.cos(z*1.81-x))
}

// Leave the continuous terrain surface over the bore. Only the lower
// ground query drops to the track, with the ridge carried by a second floor.
export function boreFloor(x,z,y){
 if(x< -131||x> -101||z<118||z>125)return y
 const h=railHeight(-x)-.13
 return h+(y-h)*smooth(2.75,3.5,Math.abs(z-121.5))
}
export function gradeRail(field,width,left,north,avenue){
 for(let z=96;z<=372;z++)for(let x=-289;x<=(z>174?-252:-90);x++){
   const k=(z-north)*width+x-left,[s,d]=nearest(x,z)
   let y=field[k]
   const h=railHeight(s)
   if(s<=boreEnd){
     if(s>=boreStart){
       const crown=h+6.3+.42*Math.sin(.25*x+.54*z)
       y+=Math.max(0,crown-y)*smooth(10,3.6,d)
     }else y+=Math.min(0,h-1.45-y)*smooth(7.5,3.6,d)
   }else{
     const shelf=smooth(167,137,s)
     const turf=h-.095+.065*smooth(320,365,z)
     y+=(turf-y)*smooth(13+4*shelf,3.1+1.8*shelf,d)
     // Opposing grass banks rise to the deck seats. Keep a flat bottom
     // across the full walking path, including its bends off the bridge.
     if(s>199&&s<249&&d<23){
       const valley=4.25+(turf-4.25)*smooth(3.3,10,Math.abs(x-avenue(z)))
       y+=(valley-y)*smooth(21,4,d)*smooth(22,11,Math.abs(x-crossingX))
     }
   }
   field[k]=y
 }
 // Carry the path's shallow floor out past the bridge. The approach
 // crosses a side slope, so bank the turf beyond the walking line.
 for(let z=76;z<158;z++){
   const x=avenue(z)
   const y=4.25+2.25*smooth(116,96,z)+6.15*smooth(126,154,z)
   const blend=smooth(76,92,z)*smooth(158,144,z)
   const bank=3.3+5.4*smooth(4,17,Math.abs(z-railZ))
   for(let i=Math.floor(x)-9;i<=x+9;i++){
     const k=(z-north)*width+i-left
     field[k]+=(y-field[k])*blend*smooth(bank,1.9,Math.abs(i-x))
   }
 }
 // Ease the outer cheeks of the cutting into the field. Keep the vertical
 // cut only within the lined opening, between the two concrete returns.
 for(let z=104;z<=139;z++){
   const d=Math.abs(z-121.5)
   if(d<3.6)continue
   const k=(z-north)*width-124-left
   for(let i=1;i<15;i++){
     const fall=smooth(0,15,i)
     const y=field[k]+(field[k-15]-field[k])*fall
     field[k-i]+=(y-field[k-i])*smooth(17,10,d)
   }
 }
 // Round the small rocky step on the south side of the crossing. Blend
 // into both shoulders of the foot route before deriving the roof tiles.
 for(let x=-122;x<=-109;x++){
   const k=(122-north)*width+x-left
   const blend=smooth(-122,-116,x)*smooth(-109,-113,x)
   for(let j=1;j<8;j++){
     const i=k+j*width
     const top=field[k]+(field[k+8*width]-field[k])*smooth(0,8,j)
     field[i]+=(top-field[i])*blend
   }
 }
}
