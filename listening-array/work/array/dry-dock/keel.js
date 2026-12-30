import {keelY} from './plan.js'

// Cross sections in ship space. The bottom stays broad between the saddles
// and narrows as it sweeps up under the bridge. Each row is longitudinal X,
// keel height, flat half-width, shoulder half-width, shoulder rise and cap Y.
const frames=[
 [-19.42,5.15,.06,.12,.025,5.19],
 [-15,4.68,1.18,2.18,.42,5.49],
 [-12,5.21,1.70,2.17,.23,6.19],
 [-11,keelY,1.78,2.10,.19,6.39],
 [9.46,keelY,1.78,2.10,.19,6.43],
 [10.62,5.79,1.29,2.14,.47,6.98],
 [12.8,6.59,.59,2.17,1.03,8.22],
 [15.55,8.53,.49,2.32,.98,9.96],
 [17.45,9.73,.34,2.4,.29,10.39],
 [20.70,11.27,.03,.095,.023,11.31]
]

export function keel({T,armor,glow},strip){
 const {hull,plate,mantle,joint,trim,iron,seal,bronze,light,white,wine}=armor
 // A chamfered panel on a sloping surface. The vanes, vents and lights
 // share the rake of the skin under them, even on the rising bow.
 function panel(at,x,end,z,out,depth,m,rim=iron,bevel=.032){
   const quad=(inset,h)=>[
     at(x+inset,z+inset,h),at(end-inset,z+inset,h),
     at(end-inset,out-inset,h),at(x+inset,out-inset,h)
   ]
   const foot=quad(0,0),face=quad(bevel,depth)
   strip(...face,m)
   for(let j=0;j<4;j++){
     const n=(j+1)%4
     strip(foot[j],foot[n],face[n],face[j],j===3?rim:joint)
   }
 }
 function vent(at,x,z,w){
   panel(at,x,x+1.46,z,z+w,.072,seal,bronze)
   for(let j=0;j<5;j++){
     const u=x+.12+j*.255
     panel(at,u,u+.16,z+.07,z+w-.07,.113,j===4?light:iron,trim,.022)
   }
 }
 for(const side of [-1,1]){
   // Follow the bottom, sloping cheek and return into the fuselage.
   const point=([x,y,w,r,rise,cap],lane,t,drop)=>{
     const [h,z]=lane===0?[y,w*t]:lane===1?[y+rise*t,w+(r-w)*t]:
       lane===2?[y+rise+(cap-y-rise)*t,r]:[cap,r*(1-t)]
     return new T.Vector3(x,h-drop*Math.min(w*2,1),z*side)
   }
   const bottom=[[0,.24,joint,0,0],[.24,.30,iron,0,.058],[.30,.91,mantle,.058,.058],
     [.91,.95,trim,.058,.042],[.95,1,hull,.042,0]]
   for(let i=1;i<frames.length;i++){
     const a=frames[i-1],b=frames[i]
     function band(lane,start,end,m,d=0,e=d){
       strip(point(a,lane,start,d),point(b,lane,start,d),point(b,lane,end,e),point(a,lane,end,e),m)
     }
     for(const section of bottom)band(0,...section)
     band(1,0,.19,hull)
     band(1,.19,.24,iron)
     band(1,.24,.81,plate)
     band(1,.81,.96,joint)
     band(1,.96,1,bronze)
     band(2,0,1,hull)
     band(3,0,1,joint)
     // Split the central strip around each pair of lifting sockets.
     if(i===4){
       const bed=(x,z,d)=>new T.Vector3(x-.32*z,a[1]-.058-d,z*side)
       const seams=[-10.36,-7.47,-4.81,-2.63,-.45,1.81,3.5,5.77,8.14,9.55]
       for(let j=1;j<seams.length;j++){
         panel(bed,seams[j-1]+.034,seams[j]-.034,.56,1.58,.028,j%2?hull:mantle)
       }
       vent(bed,-6.97,.77,.6)
       vent(bed,-2.31,.77,.6)
       const center=(x,z,d)=>new T.Vector3(x-.32*z,a[1]-d,z*side)
       for(let x=-10.31;x<9;x+=2.16){
         panel(center,x,x+1.98,0,.395,.035,seal,hull,.015)
         for(let j=0;j<3;j++){
           const u=x+.32+j*.36
           panel(center,u,u+.15,.055,.35,.069,iron,bronze,.018)
         }
       }
     }
     if(i===1||i===5||i===6||i===7){
       const cheek=(x,t,d)=>{
         const f=(x-a[0]-.24*t)/(b[0]-a[0])
         const p=point(a,1,t,0).lerp(point(b,1,t,0),f)
         p.y-=d
         return p
       }
       panel(cheek,a[0]+.28,b[0]-.06,.26,.79,.049,i===5?wine:mantle,trim)
       if(i===6||i===1){
         const x=a[0]+.65
         panel(cheek,x-.12,x+.81,.33,.70,.082,seal,bronze)
         for(let j=0;j<3;j++){
           const u=x+j*.244
           panel(cheek,u,u+.157,.414,.614,.102,white,light,.016)
         }
         glow(...cheek(x+.32,.51,.17).toArray(),0xff8a1c,1.16,.47)
       }
     }
   }
   for(const row of [frames[0],frames[frames.length-1]]){
     const p=(t,d=0)=>point(row,0,t,d)
     const c=t=>point(row,3,1-t*row[2]/row[3],0)
     for(const [l,r,m,d,e] of bottom)strip(p(l,d),p(r,e),c(r),c(l),m)
     strip(p(1),point(row,1,1,0),point(row,2,1,0),c(1),hull)
   }
 }
 // Emit these with the starboard blade so they share its hinge and mirror.
 return function shields(wingEdge){
   for(let i=1;i<wingEdge.length;i++){
     const [x,y]=wingEdge[i-1],[end,h]=wingEdge[i]
     const skin=(u,z,d)=>{
       const along=u-.62*(z-2.62)
       return new T.Vector3(along,y+(along-x)*(h-y)/(end-x)-d,z)
     }
     const count=Math.max(1,Math.round((end-x)/3)),pitch=(end-x-.84)/count
     for(let j=0;j<count;j++){
       const u=x+.72+pitch*j
       panel(skin,u,u+pitch-.1,2.65,3.66,.071,j===1?joint:mantle,iron,.05)
       if(j===1)vent(skin,u+.79,2.84,.59)
       else panel(skin,u+.22,u+Math.min(1.85,pitch-.24),3.36,3.54,.09,wine,bronze,.02)
     }
   }
 }
}
