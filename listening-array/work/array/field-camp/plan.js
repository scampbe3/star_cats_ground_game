import {smooth} from '../plains-cliff.js'
import {offsetX,offsetZ} from '../plains-bend.js'
import {plainY,plainStart,apronStart,plainCentre,plainHalfWidth,highRoad,clearance} from '../wastes-land.js'

// Local +x looks back to the fort. Local z runs along the front.
const {abs,sin,min,max,floor,sign}=Math
const station=(plainStart+apronStart)/2
export const campX=offsetX+plainCentre,campZ=offsetZ+station
export const span=Math.round(.7*plainHalfWidth),width=1.92
export const road=highRoad(station)-plainCentre
export const trenchY=-2.04
// Span the .78 m from the back wall to the last steep terrain vertex.
export const backfill=.86
const fill=z=>min(smooth(3.6,7.6,abs(z-road)),.039+.961*smooth(1,7,abs(z+31)),.062+.938*smooth(1,5,abs(z-69)))
export const base=z=>trenchY*fill(z)*smooth(span,span-7,abs(z))

// Recesses in the fort bank. x is the centre of the trench, not the
// back of the bay. Straight stretches leave a level sill at each mouth.
export const bays=[
 [-86,-1.5],[-78,-.84],[-67,.76,'stores'],[-58,-1.6],[-49,.16],
 [-20,-.84,'signals'],[-8,-1.9,'bunks'],[1,-.53],[12,-2.19,'water'],
 [24,-1.15,'workshop'],[51,-1.67],[61,-1.13],[78,.85],[87,-.68]
].map(([z,x,kind='pup'])=>{
 const small=kind==='pup'
 const half=small?3:4,depth=small?3.65:kind==='water'?5.4:7.4
 const front=x+2.04,ceiling=small?2.29:2.45
 return {z,x,kind,half,depth,front,ceiling,origin:[front,trenchY,z,-Math.PI/2]}
})
export const atBay=(z,pad=0)=>bays.find(b=>abs(z-b.z)<=b.half+pad)

// One continuous earth grade over all fourteen roofs, including the two deep flank shelters.
function rearBank(x,z){
 let high=0
 for(const b of bays){
   const side=max(0,abs(z-b.z)-b.half)
   if(side>=5.2)continue
   const back=max(0,x-b.front-b.depth-.42)
   const radius=Math.hypot(side/5.2,back/(2.74+.42*sin(z*.69)))
   high=max(high,(trenchY+b.ceiling+.21)*smooth(1,0,radius))
 }
 if(!high)return 0
 const along=x-line(z)-2.53
 const lip=(.193+.042*sin(z*2.44))*smooth(2.18,0,abs(along+.37*sin(.91*z)))
 const drift=.045*sin(.92*z-.26*x)+.026*sin(.72*x+.33*z)+.021*sin(2.7*x+1.46*z)
 return (high+(lip+drift)*min(1,high*2.55))*smooth(.45,1.84,-base(z))
}

export function roofY(b,u,d){
 const z=b.z+u
 return cutHeight(campX+z,campZ-max(line(z)+2.1,b.front+d),null,true)-plainY
}
// Cells between the toe and lip of the rear wall are open at bay doors.
export function bayMouth(X,Z){
 return Z===campZ-1.5&&bays.some(b=>abs(X-.5-campX-b.z)<b.half)
}
const bends=[[-span,-1.5],[-42,2.5],[-33,-.48],[33,1.22],[42,1.22],[69,1.46],[span,-.68]]
for(const {x,z,half} of bays)bends.push([z-half,x],[z+half,x])
bends.sort((a,b)=>a[0]-b[0])
function bend(z){
 const j=bends.findIndex(p=>p[0]>=z)
 if(j<0)return bends.at(-1)[1]
 if(!j)return bends[0][1]
 const [a,u]=bends[j-1],[b,v]=bends[j]
 return u+(v-u)*smooth(a,b,z)
}

// The open stretches between spoil heaps have matching raised duckboards.
// Keep the first tread back from the through aisle on the trench floor.
export const firingGaps=[-85,-78,-69,-59,-48,-20,-7,1,11,24,52,61,78,86]
// One long windrow tight to the parapet. Only the firing steps and
// the walkouts interrupt it. The outer toe recedes first at each gap.
export const cover=(z,taper=0)=>{
 const distance=min(...firingGaps.map(t=>abs(t-z)))
 return smooth(1+taper,2.95+taper,distance)*smooth(.35,1.72,-base(z))
}
const nosing=[.43,.84,1.22,1.85]
export const steps=firingGaps.flatMap(z=>nosing.slice(0,-1).map((start,i)=>({
 z,l:line(z)-nosing[i+1],r:line(z)-start,h:trenchY+.33*(i+1)
})))

// Use the same metre grid and diagonals for the visible excavation,
// floor contacts, sight lines and projectiles. The extra close pairs on
// the +x bank form the near-vertical back walls at three different depths.
const rear=[.48,width,2.1,2.75,4.1,5.1,6.07,6.42,7.87,8.22,9.87,10.22,11.4,12.7,14.1,15.5]
const reach=rear.at(-1),rows=[]
for(let z=-span;z<=span;z++){
  const shift=bend(z),depth=base(z),row=[],bay=atBay(z)
  const peak=.711+.059*sin(z*.71)+.043*sin(z*1.78)
  const crest=2.68+.072*sin(z*.54)+.036*sin(z*1.45)
  for(let j=-reach;j<=reach;j++){
    const a=abs(j),side=sign(j)
    let d=rear[floor(a)],h=0
    if(a<=1.5)h=depth
    else if(side<0){
      if(a===2.5)h=peak*.68*cover(z)
      if(a===3.5){d=crest;h=peak*cover(z)}
      if(a===4.5){d=crest+.37;h=peak*.808*cover(z,.08)}
      if(a===5.5){d=crest+.97;h=peak*.342*cover(z,.24)}
      if(a===6.5)d=crest+1.65+.11*sin(.87*z)
    }else if(bay&&d<2.04+bay.depth+.51)h=depth
    const x=shift*min(1,(reach-d)/(reach-10.22))+side*d
    let skin=h
    if(side>0&&a>1.5){
      skin=rearBank(x,z)
      if(!h)h=skin
    }
    row.push({x,h,skin})
  }
  rows.push(row)
}
// The inner rim is the third vertex out from the centre on either
// side. Carry that edge over the shoring, continuous over the dugouts.
export function rimY(z,side){
 const i=side>0?rear.length+2:rear.length-3
 return max(0,rows[span+z][i].skin)
}
export function line(z){
  const a=floor(z),u=z-a
  return bend(a)*(1-u)+bend(a+1)*u
}
export function clearCamp(s,t,r){
  const x=abs(s-station)-r,z=abs(t-plainCentre)-r
  return x<14&&z<span+1||x<25&&z<28
}
// Older shell depressions sit well outside the excavation. Index both the
// gameplay heights and the mesh colours with the same disturbed terrain cells.
export const shellHoles=[
 [22.5,-8,4.5],[33.5,-23,6],[21.5,-35,3],[51.5,-13,4],[64.5,8,5],
 [25.5,14,4],[39.5,21,3.4],[48.5,5,6.5],[68.5,-27,7],[77.5,-15,4],
 [91.5,-51,6],[51.5,-63,3],[28.5,-78,5],[57.5,83,6],[32.5,68,4],
 [-24.5,-12,5],[-35.5,3,3],[-57.5,-21,6],[-77.5,-9,4],[-23.5,-44,4],
 [-27.5,-79,5.2],[-19.5,86,3.7],[18.5,76,4.6],[4.5,112,6],[-12.5,133,6.8],
 [16.5,-113,6],[-11.5,-126,6],[-48.5,78,4.7],[28.5,-57,4],[34.5,1,3.8],
 [21.5,2,2.9],[32.5,-13,3.8],[46.5,-32,4.7],[38.5,11,3.1],[27.5,-30,3.1],
 [-47.5,-54,5],[-25.5,64,4],[-35.5,81,5],[-67.5,74,5],[18.5,87,4]
].filter(([x,z,r])=>clearance(station-x,plainCentre+z)>1.3*r)
function shellCells(W,left,north,apply){
 for(const [x,z,r] of shellHoles){
   const edge=Math.ceil(1.4*r)
   for(let i=-edge;i<=edge;i++)for(let j=-edge;j<=edge;j++){
     const t=Math.hypot(i+.29*sin(j*1.7+x),j+.26*sin(i+z))/r
     if(t>=1.22)continue
     const bowl=smooth(.81,.04,t),rim=smooth(.36,.84,t)*smooth(1.22,.84,t)
     apply((campZ-x-i-north)*W+campX+z+j-left,bowl,rim,r)
   }
 }
}
export function gradeCamp(field,W,left,north){
  for(let z=-span-12;z<=span+12;z++)for(let i=-48;i<=47;i++){
    const x=i+.5
    const yard=smooth(47,36,abs(x))*smooth(37,32,abs(z))
    const front=smooth(25,16,abs(x))*smooth(span+12,span,abs(z))
    const n=(campZ-x-north)*W+campX+z-left
    field[n]+=(plainY-field[n])*max(yard,front)
  }
  shellCells(W,left,north,(n,bowl,rim,r)=>{
    field[n]+=r*(.08*rim-.18*bowl)
  })
}
// The upper surface is part of the continuous plains grid. Add only the
// hidden floors here, sharing the toe vertices with the open trench.
export function cutPlain(cells,W,left,north,pos,plan,uv,colors,seams,indices){
  shellCells(W,left,north,(n,bowl,rim)=>{
    const offset=3*cells[n]
    const shade=.74*bowl+.31*rim
    for(let j=0;j<3;j++)colors[offset+j]*=1-shade*(1+j*.13)
  })
  for(const b of bays){
    let last
    for(let u=-b.half;u<=b.half;u++){
      const X=campX+b.z+u,Z=campZ-b.front-b.depth-.2
      const toe=cells[(campZ-1.5-north)*W+X-left],n=pos.length/3
      pos.push(X,plainY+trenchY,Z)
      plan.push(offsetZ-Z,X-offsetX)
      uv.push((-112-Z)/6.2,uv[toe*2+1])
      seams.push(seams[toe])
      colors.push(colors[toe*3]*.37,colors[toe*3+1]*.29,colors[toe*3+2]*.26)
      if(last!=null)indices.push(last,toe,n,last,n,n-1)
      last=toe
    }
  }
  for(let z=-span;z<=span;z++){
    const row=rows[z+span]
    for(let i=0;i<row.length;i++){
      const {x,skin:h}=row[i],Z=campZ-x
      const n=cells[(campZ+reach-i-north)*W+campX+z-left]
      pos[n*3+1]=plainY+h
      pos[n*3+2]=Z
      plan[n*2]=offsetZ-Z
      uv[n*2]=(-112-Z)/6.2
      const cut=abs(base(z)/trenchY)
      const stain=h<0?cut*.54:i>reach?.37*smooth(.01,.86,h):min(.49,h*.63)
      colors[n*3]*=1-stain
      colors[n*3+1]*=1-stain*1.19
      colors[n*3+2]*=1-stain*1.27
    }
  }
}
export function inCut(X,Z){return abs(Z-campZ)<reach&&abs(X-campX)<span}
// Sample the same diagonal as turnedCell, including the almost vertical
// slice between the toe and lip. Normal is the unnormalised uphill test.
export function cutHeight(X,Z,normal,upper=false){
  const z=X-campX,x=campZ-Z,j=floor(z),t=z-j
  const a=rows[span+j],b=rows[span+j+1]
  let i=0
  while(i<a.length-2&&x>a[i+1].x*(1-t)+b[i+1].x*t)i++
  const left=a[i+1],right=b[i],diagonal=left.x*(1-t)+right.x*t
  const lo=x<diagonal?a[i]:right,hi=x<diagonal?left:b[i+1]
  const key=upper?'skin':'h'
  const slope=(hi[key]-lo[key])/(hi.x-lo.x)
  if(normal)normal.set(left[key]-right[key]+slope*(right.x-left.x),1,slope)
  return plainY+left[key]*(1-t)+right[key]*t+(x-diagonal)*slope
}
