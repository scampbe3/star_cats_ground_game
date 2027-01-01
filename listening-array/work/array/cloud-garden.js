// Balcony growth is painted into one opaque batch. Folded leaves keep their
// silhouettes from the path below, the terrace above and the return stair.
const {sin,cos,min,max,round,PI}=Math
const ivy=[0x193227,0x334920,0x647428,0x9f9f24,0xd9bd29,0xffdf52]
const bush=[0x152b28,0x1a432e,0x315734,0x56782e,0x93a335,0xc4c345]
const petals=[0x951642,0xcd1c54,0xf02765,0xff4983,0xff86a4]

export function cloudGarden(kit){
 return function plant(x,y,z,width,drop,axis='x',pink=false){
   if(!(width>0&&drop>0))return
   kit.group('cloudPlant')
   let seed=(round(x*74291)^round(y*335543)^round(z*196613))>>>0
   const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   const point=(u,v,d)=>axis==='x'?[x+u,y+v,z+d]:axis==='north'?[x+u,y+v,z-d]:[x+d,y+v,z+u]
   const colors=pink?bush:ivy
   const scale=min(1.54,max(.89,.7+.16*width+.087*drop))
   // Both orientations share these faces. The second index pair closes
   // each fold without a new material or a second pass.
   const both=[[0,1,2],[2,1,0]],ribbon=[[0,1,2],[0,2,3],[2,1,0],[3,2,0]]
   function blade(u,v,d,a,size,k){
     const dx=sin(a)*size,dy=-cos(a)*size
     const tilt=(rand()-.42)*.82,skew=.245+rand()*.135
     const root=point(u,v,d),tip=point(u+dx,v+dy,d+size*tilt)
     for(const side of [-1,1]){
       const edge=point(u+dx*.41-dy*skew*side,v+dy*.41+dx*skew*side,
         d+size*(tilt*.41-.22+side*(rand()-.5)*.54))
       kit.face([root,edge,tip],colors[side<0?k+1:k],'painted',both)
     }
   }
   function bloom(u,v,d,r){
     // A bougainvillea flower has three overlapping, papery bracts.
     const angle=rand()*PI*2,k=rand()<.24?0:1,lean=rand()-.5
     const heart=point(u,v,d)
     for(let j=0;j<3;j++){
       const a=angle+j*PI*2/3,l=r*(.8+rand()*.43)
       const dx=cos(a)*l,dy=sin(a)*l
       const tip=point(u+dx,v+dy,d+l*.8+lean*dx)
       const lobe=s=>point(u+.55*dx-s*.5*dy,v+.55*dy+s*.5*dx,d+l*(.54+rand()*.36)+lean*dx*.55)
       const a1=lobe(axis==='x'?1:-1),a2=lobe(axis==='x'?-1:1)
       kit.face([heart,tip,a1],petals[k+j%2],'painted')
       kit.face([heart,a2,tip],petals[k+2+j%2],'painted')
       kit.face([heart,a1,a2],petals[k],'painted')
     }
   }
   // Allocate a fixed number of shoots according to the length of each
   // runner. One leader reaches the full drop, with shorter, offset tails.
   const n=min(5,max(2,round(width*1.4))),leader=Math.floor(rand()*n)
   const runners=[]
   let segments=0
   for(let i=0;i<n;i++){
     const adjacent=pink&&i===(leader?leader-1:1)
     const shift=adjacent?(leader ? .51 : -.51):0
     const u=width*((i+.32+rand()*.36+shift)/n-.5)
     const h=drop*(i===leader?1:adjacent ? .68 : .14+rand()*.43)
     const twist=rand()*6,drift=(rand()-.5)*.29
     const steps=min(7,Math.ceil(h*2.3)+1),stalk=[]
     segments+=steps
     let prev
     for(let j=0;j<=steps;j++){
       const t=j/steps,r=.028-.018*t
       const a=u+drift*t+.066*sin(t*h*4+twist),v=.057-t*h,d=.146+.047*cos(t*h*3+twist)+.055*(1-t)
       stalk.push([a,v,d])
       const edge=[point(a-r,v,d-.01),point(a+r,v,d+.01)]
       if(prev)kit.face([...prev,edge[1],edge[0]],0x403721,'painted',ribbon)
       prev=edge
     }
     runners.push({h,at:t=>{
       const f=t*steps,m=Math.floor(f)
       return stalk[m].map((a,j)=>a+(f-m)*(stalk[m+1][j]-a))
     }})
   }
   const total=runners.reduce((sum,b)=>sum+b.h,0)
   const nodes=min(11,Math.ceil(width*3))
   const sprays=pink?40:0,crownBlooms=round(.39*sprays)
   // Reserve the ridge, stems and flowers first, then fit the foliage
   // into the remaining triangle budget even on a long balcony.
   const budget=(pink?900:500)-8*nodes-4*segments-9*sprays
   const leaves=min(Math.floor(budget/4),pink?96:round(38+13*width+11*drop))
   const crown=round(leaves*min(.64,max(.32,width*1.36/(total+width*1.36))))
   // A dark, broken ridge under the crown roots the plants to the ledge.
   let prev
   for(let j=0;j<=nodes;j++){
     const u=width*(j/nodes-.5),rise=.14+rand()*.115
     const edge=[point(u,-.02,-.22),point(u,rise,.055),point(u,-rand()*.12,.245)]
     if(prev)for(let k=0;k<2;k++){
       kit.face([prev[k],prev[k+1],edge[k+1],edge[k]],colors[k],'painted',ribbon)
     }
     prev=edge
   }
   for(let i=0;i<crown;i++){
     const t=(i+rand())/crown,u=(t-.5)*width,d=i%3===0 ? .195 : .14-rand()*.31
     const h=.022+scale*.068*(1+sin(t*13))
     const angle=i%3===0?(rand()-.5)*2.85:PI*(.39+rand()*1.22)
     blade(u,h,d,angle,scale*(.22+rand()*.17),d<0?0:2+round(rand()*2))
     if(i<crownBlooms)bloom((rand()-.5)*width,.084+rand()*.086,.04+rand()*.12,scale*(.15+rand()*.09))
   }
   let remaining=total,countLeft=leaves-crown,buds=sprays-crownBlooms
   for(const {h,at} of runners){
     const count=round(countLeft*h/remaining),flowers=round(buds*h/remaining)
     countLeft-=count
     buds-=flowers
     remaining-=h
     for(let i=0;i<count;i++){
       const t=(i+rand()*.5)/count,[u,v,d]=at(t),s=i%2?1:-1
       const size=scale*(.29+rand()*.2)*(1-.52*t)
       const k=rand()<.4?0:2+round(rand()*2)
       blade(u,v,d,s*(.29+rand()*1.16),size,k)
     }
     for(let i=0;i<flowers;i++){
       const t=(i+rand()*.54)/flowers,[u,v,d]=at(t)
       bloom(u,v,d+.06,scale*(.158+rand()*.087)*(1-.51*t))
     }
   }
 }
}
