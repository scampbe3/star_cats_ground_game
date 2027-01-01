// Broken outboard beds follow the contour under the turf. The original
// promenade faces are drawn by coast.js. Use the same projected material,
// changing the horizontal frame for each column along the new shore.
import {smooth} from './plains-cliff.js'
const {min,max,floor,round,sin,cos,hypot,abs}=Math
const hash=(x,z)=>z*1024+x
// Share the section, triangle contacts and lighting, keeping the two
// coastlines independent when the plains survey is rebuilt.
export function bedField(mountain=false){
 const groups=[],bins=new Map()
 function index(a,b,c){
  const x=b[0]-a[0],z=b[2]-a[2],u=c[0]-a[0],v=c[2]-a[2],det=x*v-z*u
  if(abs(det)<.00001)return
  const tri=[a[0],a[1],a[2],v/det,-u/det,-z/det,x/det,b[1]-a[1],c[1]-a[1]]
  for(let i=floor(min(a[0],b[0],c[0])/6);i<=floor(max(a[0],b[0],c[0])/6);i++)
  for(let j=floor(min(a[2],b[2],c[2])/6);j<=floor(max(a[2],b[2],c[2])/6);j++){
    const key=hash(i,j)
    if(!bins.has(key))bins.set(key,[])
    bins.get(key).push(tri)
  }
 }
 function ground(x,z,y,normal){
  let hit
  const bin=bins.get(hash(floor(x/6),floor(z/6)))
  if(bin)for(const t of bin){
    const a=x-t[0],b=z-t[2],u=a*t[3]+b*t[4],v=a*t[5]+b*t[6]
    if(u<0||v<0||u+v>1)continue
    const h=t[1]+t[7]*u+t[8]*v
    if(h>y){hit=t;y=h}
  }
  if(hit&&normal)normal.set(-hit[3]*hit[7]-hit[5]*hit[8],1,-hit[4]*hit[7]-hit[6]*hit[8])
  return y
 }
 function add(rows){
   groups.push(rows)
   for(let i=1;i<rows.length;i++)for(let j=1;j<rows[i].length;j++){
     const a=rows[i-1],b=rows[i]
     index(a[j-1],b[j-1],b[j]);index(b[j],a[j],a[j-1])
   }
 }
 return {ground,add,clear(){groups.length=0;bins.clear()},draw:(tri,trace)=>draw(groups,tri,trace,mountain)}
}
const plains=bedField()
export const {ground:bedsGround,draw:drawBeds}=plains

// Offsets run from the buried root to the submerged toe. The mountain
// uses the same beds in a tighter horizontal space beneath its lip.
export function bedProfile(L,topY,point){
 const flute=sin(.67*L)+.62*cos(1.83*L)+.38*sin(2.84*L)
 const cleft=.5+.5*sin(.083*L+.61*cos(.2*L))
 const spur=.71*sin(.186*L)+.78*cos(.079*L)+.41*flute
 const drop=max(3.6,6.5+1.83*sin(.25*L)+1.51*cos(.47*L)-.84*flute)
 const top=topY-drop
 const knee=top-(top+14)*(.34+.39*cleft+.032*flute)
 const lip=2.9+.66*spur+.31*flute
 const toe=8.12+.93*spur+.58*flute
 const bend=lip+(toe-lip)*(.26+.22*cleft+.043*flute)
 const shelf=.24+1.15*smooth(.25,.94,sin(.26*L+.86*cos(.091*L)))
 const reef=smooth(.01,1.35,sin(.119*L+.65*cos(.31*L))+.51*cos(.35*L)+.34*flute)
 const tide=min(knee-1.5,-12.54+5.12*reef)
 return [point(-2.5,topY-9.3),point(.1,topY-3.4-.2*flute),
   point(lip,top),point(bend,knee),point(bend+shelf,knee-.53),
   point(toe-.54,tide),point(toe+.84*reef,tide-.58),point(toe+2.11*reef,-14),point(toe+2.13*reef+.41,-18)]
}
// The surf contour ends at the beach. Turn its last beds inland around
// the nose and bury them progressively in the grassy saddle. The two
// surveyed lines follow the upper lip and the foot of the rock in metres.
function stairReturn(rows){
 const [x,,z]=rows.at(-1)[0]
 if(x< -55||x> -30||z<83||z>96)return
 // Keep the last full outcrop. The number of partial columns after
 // it varies with the shoreline mask on the sloping beach.
 while(rows.length&&rows.at(-1)[2][0]>-51)rows.pop()
 for(const [a,h,b,u,v] of [
   [-49.6,14.4,96.7,-48.2,101.7],[-46.3,14.1,95.8,-43.5,99.8],
   [-43.7,12.6,95.3,-40.5,99.1],[-41.3,9.8,92.3,-37,97.1],
   [-38.4,11.7,91.9,-32.7,95.4],[-36.7,9.6,88.8,-30.4,91.3],
   [-34.8,8.8,86.4,-28.4,87.3],[-35.4,5.5,83.3,-28.6,83.5],
   [-33.8,6.9,80.7,-27.4,80],[-34.7,4.8,78.9,-27.9,78.1],
   [-32.9,1.8,77.7,-26.5,76.7],[-34.2,.6,76.3,-28.5,75.9],
   [-36.5,1.5,74.6,-31.6,73.6],[-38.8,2.2,72.5,-34.9,71.3],
   [-41,3,69,-37,68]
 ]){
   const pt=(t,y)=>[Math.fround(a+t*(u-a)),Math.fround(y),Math.fround(b+t*(v-b))]
   const flute=sin(a*.84+b*.35),knee=h-(h+14)*(.51+.13*flute)
   const ledge=.46+.08*flute,shelf=-11.8+1.8*flute
   rows.push([pt(-1.1,h-8),pt(-.52,h+1.55+.6*flute),pt(0,h),
     pt(ledge,knee),pt(ledge+.12,knee-.53),pt(.81,shelf),
     pt(.94,shelf-.55),pt(1,-14),pt(1.05,-18)])
 }
}
export function layBeds(field,d,W,left,top,faces,fault,bridgeX){
 plains.clear()
 const iso=6.94
 // Link each crossing to its neighbours using shared grid edges.
 const links=new Map()
 function cross(k,b){
   const a=k*2+(b===1?0:1)
   if(!links.has(a)){
     const f=(iso-d[k])/(d[k+b]-d[k])
     links.set(a,{x:left+k%W+(b===1?f:0),z:top+floor(k/W)+(b===1?0:f),next:[],k})
   }
   return links.get(a)
 }
 for(let k=(44-top)*W;k<d.length-18*W;k++){
   const a=d[k]>=iso,b=d[k+1]>=iso,c=d[k+W]>=iso,e=d[k+W+1]>=iso
   if(a===b&&a===c&&a===e)continue
   const nodes=[]
   if(a!==b)nodes.push(cross(k,1))
   if(b!==e)nodes.push(cross(k+1,W))
   if(e!==c)nodes.push(cross(k+W,1))
   if(c!==a)nodes.push(cross(k,W))
   for(let i=0;i<nodes.length;i+=2){
     nodes[i].next.push(nodes[i+1]);nodes[i+1].next.push(nodes[i])
   }
 }
 function span(first){
   let t=first,rows=[],last=null,L=0
   const flush=()=>{
     if(rows.length>3){
       stairReturn(rows)
       // Sink the ends back into the bank instead of leaving open fins.
       for(const j of [0,rows.length-1]){
         const row=rows[j],p=row[0]
         for(let i=1;i<row.length;i++)row[i]=[p[0],min(p[1],row[i][1]),p[2]]
       }
       plains.add(rows)
     }
     rows=[];last=null
   }
   while(t&&!t.seen){
     const {x,z,k}=t
     t.seen=true
     t=t.next.find(q=>!q.seen)
     if(last&&hypot(x-last.x,z-last.z)<2.25+.82*(1+sin(L*1.13)))continue
     const ax=d[k-2]-d[k+2],az=d[k-2*W]-d[k+2*W],len=hypot(ax,az)
     const portal=x> -111&&x< -85&&z>=115&&z<=128
     if(portal||len<1.3||z<90||z>fault+212||abs(z-fault)<58&&abs(x-bridgeX)<19||abs(x)<26&&z<410){
       if(last)flush()
       continue
     }
     const ux=ax/len,uz=az/len
     const at=r=>k+round(r*ux)+W*round(r*uz)
     const topY=min(field[at(-4)],field[at(-3)],field[k]+4)
     if(faces[at(3)]<112||topY<2){if(last)flush();continue}
     if(last)L+=hypot(x-last.x,z-last.z)
     last={x,z}
     // Index the exact Float32 vertices sent to the GPU. A few microns
     // of horizontal error can shift contact on a near-vertical shelf.
     const point=(r,y)=>[Math.fround(x+r*ux),Math.fround(y),Math.fround(z+r*uz)]
     rows.push(bedProfile(L,topY,point))
   }
   flush()
 }
 for(const a of links.values())if(!a.seen&&a.next.length===1)span(a)
 for(const a of links.values())if(!a.seen)span(a)
}
// Upper and lower vertex light for each course. Carry mountain stone
// through the surf. Only the submerged toe has a strong wet shadow.
const lowlandLight=[[0,.9,1.11,1.26,.88,.94,.78,.63,.44],[0,1.1,.96,.71,.99,.58,.93,.45,.34]]
const mountainLight=[[0,.85,1.08,1.17,.96,1,.93,.89,.76],[0,1,1.12,.96,1.09,.86,.93,.78,.46]]
function draw(groups,tri,trace,mountain){
 const [upper,lower]=mountain?mountainLight:lowlandLight
 for(const rows of groups){
   const tide=[],inside=[]
   for(let i=0;i<rows.length;i++){
     const b=rows[i]
     tide.push(b[7]);inside.push(b[0])
     if(!i)continue
     const a=rows[i-1],s=i*2.87,fold=sin(.41*s)+.6*cos(1.06*s)
     const grey=fold>.97?0x87867e:fold>.12?0x71726f:fold<-.86?0x535e63:0x646967
     for(let j=1;j<b.length;j++){
       const p=a[j-1],q=b[j-1],r=b[j],t=a[j]
       const dx=p[0]-q[0],dz=p[2]-q[2]
       const sun=.96+.26*dz/max(.1,hypot(dx,dz))+.08*sin(s*.83)
       let tint=j<3?0x81837e:j===4||j===6?0x777c77:j>6?0x4b5959:grey
       if(mountain){
         // Break the seams across columns instead of colouring an
         // entire vertical strip from the summit to the water.
         const vein=.48*fold+.72*sin(.32*q[0]-.23*q[2]+.081*r[1])
         tint=vein>.87?0x838079:vein>.12?0x797a76:vein<-.79?0x676e71:0x737573
       }
       const hi=upper[j]*sun,lo=lower[j]*sun
       tri(p,q,r,tint,hi,hi,lo);tri(r,t,p,tint,lo*(mountain?.96:.92),lo,hi*(mountain?.96:.88))
     }
   }
   trace(tide.concat(inside.reverse()))
 }
}
