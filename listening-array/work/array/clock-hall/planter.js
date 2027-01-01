import {hallY} from './levels.js'

// The long edges and quarter circles use the same cross section. Sweep
// the faded band around the returns and drop the rim at two impact sites.
export function castBed({face,line,mul},soil,{x,z,w,d,r},fractureOffset){
 const {PI,cos,sin}=Math
 const cast=0xdacebc,lip=0xeadfc8,red=0xb43e2a,raw=0xa2947e
 const bed=[],earth=[x,soil,z]
 let seed=fractureOffset<0?17231:37281
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function section(X,Z,n,m,cut=0){
   const p=(h,inset=0)=>[X-n*inset,hallY+h,Z-m*inset]
   const crown=.93-cut,edge=cut?.04+rnd()*.082:.03
   // Outer plinth, raked cast wall, rounded bevel, lip and inner return.
   const top=p(crown,.152+edge)
   const inner=p(.93-cut*(.54+rnd()*.4),.375)
   const dirt=p(soil-hallY-.41*cut,.41)
   bed.push([p(0),p(.078),p(.34,.046),p(.475,.07),
     p(crown-.035,.15-.17*cut),top,inner,dirt,cut])
 }
 for(let i=0;i<4;i++){
   const sx=i===1||i===2?-1:1,sz=i<2?1:-1
   for(let j=0;j<=14;j++){
     const a=(i+j/14)*PI/2,n=cos(a),m=sin(a)
     section(x+sx*(w-r)+n*r,z+sz*(d-r)+m*r,n,m)
   }
   if(i===1||i===3){
     const s=sx,base=z+fractureOffset*(s<0?1.54:-1.73)
     const fracture=s<0?
       [[-.66,0],[-.53,.12],[-.39,.09],[-.17,.35],[.05,.39],[.13,.31],[.34,.29],[.45,.12],[.6,0]]:
       [[-.46,0],[-.31,.24],[-.13,.19],[.08,.32],[.27,.23],[.31,.09],[.49,0]]
     for(const [a,drop] of fracture)section(x+s*w,base+s*a,s,0,drop)
     const split=(path,radius)=>line(path.map(([a,h])=>[x+s*(w-.175*(h-.078)+.005),hallY+h,base+s*a]),radius,0x564638)
     if(s<0){
       split([[-.17,.58],[-.21,.49],[-.15,.42],[-.27,.24],[-.25,.18],[-.34,.083]],.012)
       split([[-.15,.42],[-.06,.37],[.02,.39],[.12,.31]],.007)
     }else split([[.08,.61],[.19,.51],[.16,.45],[.29,.39],[.34,.27],[.54,.23]],.011)
     rubble(s,base,fracture)
   }
 }
 const tones=[0x958679,cast,red,cast,lip,lip,0xb0a18a]
 for(let i=0;i<bed.length;i++){
   const a=bed[i],b=bed[(i+1)%bed.length]
   const broken=a[8]||b[8]
   for(let j=0;j<7;j++){
     const c=broken&&j>=4?mul(raw,.76+rnd()*.58):tones[j]
     face([a[j],a[j+1],b[j+1],b[j]],c)
   }
   face([a[7],earth,b[7]],0x56422c,'wall')
   // Scuffs follow the curved face and flake through the painted belt.
   const span=Math.hypot(a[0][0]-b[0][0],a[0][2]-b[0][2])
   const flakes=Math.floor(span*(broken?17:4)+rnd())
   for(let n=0;n<flakes;n++){
     const t=.12+.76*rnd(),h=.344+.12*rnd(),width=.013+.084*rnd()**2
     const at=(u,v)=>{
       const t1=t+u/span,H=h+v
       const dx=b[0][0]-a[0][0],dz=b[0][2]-a[0][2],q=(.175*(H-.078)-.006)/span
       return [a[0][0]+dx*t1-dz*q,hallY+H,a[0][2]+dz*t1+dx*q]
     }
     const chip=[at(-width*.5,0),at(-width*.24,.005+.022*rnd()),at(width*.59,.008),at(width*rnd()*.4,-width*.45)]
     face(chip,rnd()<.62?raw:cast)
   }
 }

 // Lay the two broken lengths on their backs. The floor pieces inherit
 // the actual jagged edge of the gap; fresh aggregate shows along the cut.
 function rubble(s,base,fracture){
   const a=s<0?.38:-.54,c=cos(a),t=sin(a)
   const point=(u,h,v)=>[x+s*(w+.51+c*v-t*u),hallY+h,base+s*(.16+t*v+c*u)]
   const piece=fracture.map(([u,drop],j)=>{
     const h=.144+.039*cos(j*2.6)
     return [point(.74*u,0,-.16),point(.74*u,h,-.16),
             point(.74*u,h+.036,-.132+drop),point(.74*u,0,-.09+drop)]
   })
   for(let j=1;j<piece.length;j++){
     const a=piece[j-1],b=piece[j]
     face([a[0],b[0],b[1],a[1]],lip)
     face([a[1],b[1],b[2],a[2]],cast)
     face([a[2],b[2],b[3],a[3]],mul(raw,.65+.46*rnd()))
   }
   face(piece[0],raw)
   face(piece.at(-1).slice().reverse(),raw)
   for(let j=0;j<46;j++){
     const u=(rnd()-.5)*1.97,v=(rnd()-.42)*1.01
     if(Math.abs(u)<.39&&Math.abs(v)<.195)continue
     const size=.019+.153*rnd()**3
     const pts=Array.from({length:5},(_,i)=>{
       const a=i*2*PI/5+j,R=size*(.59+.58*rnd())
       return point(u+cos(a)*R,-.005,v+sin(a)*R*.76)
     })
     const peak=point(u+.35*size,(.23+.46*rnd())*size,v-.22*size)
     for(let i=0;i<5;i++)face([pts[i],pts[(i+1)%5],peak],mul(raw,.65+rnd()*.89))
   }
 }
}
