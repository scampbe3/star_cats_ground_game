import {ShapeUtils,Vector2} from 'three'

// Plan polygons at the top of the shell. The two missing sections over
// the portals are separate from the strike over the yellow tree.
const near=[[-16,-42],[-16,1.4],[-2.5,1.4],[-2.1,.7],[-2.52,.13],[-2.38,-1.2],[-1.97,-1.74],[-2.28,-2.16],[-1.5,-2.31],[.4,-3.72],[2.6,-3.29],[2.44,-2.38],[3.25,-2.07],[3.48,-.55],[3.6,-.12],[3.93,1.4],[6.25,1.4],[7,1.25],[7.57,.87],[7.94,.14],[8,-.55],[8,-20.12],[6.55,-20.39],[6.02,-19.72],[4,-20.72],[3.84,-21.65],[2.39,-21.28],[1.42,-22.46],[-1,-21.69],[-1.78,-23.5],[-3.65,-23.03],[-3.72,-24.13],[-5,-25],[-4.49,-26.27],[-6.38,-28],[-5.86,-29.06],[-6.26,-30.18],[-4.75,-32.17],[-2.55,-32.63],[-2.87,-33.82],[-.98,-33.3],[.55,-34.73],[1.51,-34],[1.82,-35],[3.69,-34.55],[5.74,-35.61],[6.2,-34.8],[8,-35.71],[8,-42]]
const far=[[-16,-80.92],[-6.54,-80.92],[-6.4,-79.55],[-6,-78.38],[-5.37,-78.13],[-5.5,-77.22],[-4.1,-77.51],[-2.82,-76.64],[-2.1,-78.25],[-1.12,-79.08],[-1.47,-79.88],[-.74,-80.92],[12.25,-80.92],[13,-80.76],[13.56,-80.35],[13.93,-79.68],[14,-79],[14,-42],[-16,-42]]
export function canopy(solid,k,ivy){
 let seed=562
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const plan of [near,far]){
   const south=plan===near
   if(solid){
     // Trace the torn eaves with a strip per change of outline.
     const zs=[...new Set(plan.map(q=>q[1]))].sort((a,b)=>a-b)
     for(let j=1;j<zs.length;j++){
       const n=zs[j-1],s=zs[j],h=(n+s)/2,xs=[]
       for(let i=0;i<plan.length;i++){
         const [x,z]=plan[i],[u,v]=plan[(i+1)%plan.length]
         if((z<h)!==(v<h))xs.push(x+(u-x)*(h-z)/(v-z))
       }
       xs.sort((a,b)=>a-b)
       for(let m=0;m<xs.length;m+=2)solid(xs[m],xs[m+1],20,21,n,s)
     }
     continue
   }
   const {face,beam,line}=k
   const pts=plan.map(a=>new Vector2(...a))
   const idx=ShapeUtils.triangulateShape(pts,[])
   // In x,z space positive winding points down.
   face(plan.map(([x,z])=>[x,20,z]),0x645145,'wall',idx)
   face(plan.map(([x,z])=>[x,21,z]),0xbfb19b,'shell',idx.map(([a,b,c])=>[a,c,b]))
   for(let i=0;i<plan.length;i++){
     const [x,z]=plan[i],[u,v]=plan[(i+1)%plan.length]
     if(z===-42&&v===-42)continue
     const torn=south?(i>=2&&i<14||i>=20&&i<46):(i>=1&&i<11)
     const band=(lo,hi,c)=>{
       const q=[[x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z]]
       face(q,c);face(q.reverse(),c)
     }
     if(torn){
       band(20,21,rnd()<.46?0xb5a189:0x928577)
       const h=19.57+rnd()*.64
       const a=[x,20.36,z],b=[u,20.33,v],c=[(x+u)*.5+.42*rnd(),h,(z+v)*.5+.27]
       for(const p of [[a,b,c],[a,c,[x-.19,20,z]],[b,[u-.31,20,v],c]]){
         const tint=rnd()<.46?0xb3a89b:0x867367
         face(p,tint);face(p.reverse(),tint)
       }
       if(rnd()<.56){
         const dx=south?(z<-12?1.12:.1):.41,dz=south?(z<-12?.43:1.05):-.93
         line([[x,20.37,z],[x+dx*.68,20.53,z+dz*.57],[x+dx,20.78-rnd(),z+dz],[x+dx*1.4,20.99-rnd()*2,z+dz*1.21]],.056,0x884221,'iron',6)
       }
     }else{
       band(20,20.16,0xcbbfac)
       band(20.16,20.9,0xbe3925)
       band(20.9,21,0xe2d0b4)
     }
   }
   // Wood soffit battens under the surviving slab.
   for(let j=-15;j<(south?8:14);j++){
     const lo=south?-42:(j>=-6&&j<=-.5?-76.62:-79.62)
     const hi=south?(j>=-5&&j<5?-3.76:0):-42
     const slat=(a,b)=>beam([j,19.981,a],[j,19.981,b],.046,0x352c28,'iron',4)
     if(south&&j>=-6){slat(lo,-35.72);slat(-19.69,hi)}
     else slat(lo,hi)
   }
 }
 if(!k)return
 for(const [x,z,w,d] of [[8,-9,2.2,4.5],[8,-19.3,1.3,4.2],[-4.9,-25,.88,5.42],[-2.8,-32,1.14,3.92],[8,-37.4,3.5,6.77],[14,-46.72,2.3,5.8],[14,-69.6,3.75,7.42],[14,-75.66,1.21,2.96]]){
   ivy.push([x,21.03,z,w,d,'z',0,1,{seed:138+z*52,shade:1.15}])
 }
}

