import {incline,inclineRange} from '../incline.js'
import {deckY as deck} from './levels.js'

const bone=0xeadcc4,sand=0xd3c2aa,red=0xb23c28,steel=0x354144
const shore=34.48,fold=36.42,track=41.22,north=-67.56,south=-46.44
const ribs=[-65.9,-60.1,-53.9,-48.1]
const top=x=>deck+4.53+Math.max((fold-x)*.15,(x-fold)*.14)
const soffit=x=>top(x)-.59+Math.max((fold-x)*.1,(x-fold)*.04)

// A short return over the footbridge balances the longer wing above
// the boarding edge. One spalled section interrupts the shore fascia.
const verge=[[north,shore],[-52.08,shore],[-51.91,34.7],[-51.79,34.63],
 [-51.57,34.97],[-51.34,34.88],[-50.97,35.13],[-50.68,34.8],
 [-50.46,34.84],[-50.28,34.59],[-50.19,shore],[south,shore]]
function wing(solid,k,edge,side){
 for(let i=1;i<edge.length;i++){
   const [n,x]=edge[i-1],[s,X]=edge[i]
   if(solid){
     // Slice the slope for clearance below. The top stays continuous
     // across those slices, including the change of pitch at the valley.
     const end=(x+X)/2,count=Math.ceil(Math.abs(end-fold)/.55)
     for(let j=0;j<count;j++){
       const a=fold+(end-fold)*j/count,b=fold+(end-fold)*(j+1)/count
       const l=Math.min(a,b),r=Math.max(a,b),low=soffit(a),high=top(b)
       const box={min:{x:l,y:low,z:n},max:{x:r,y:high,z:s}}
       solid(l,r,low,high,n,s,incline('x',a,b,top(a),high,{
         rayRange(p,d,len,pad){return pad?null:inclineRange(this,box,p,d,len)}
       }))
     }
     continue
   }
   const face=(points,c)=>k.face(side<0?points.reverse():points,c)
   const p=(x,z)=>[x,top(x),z],q=(x,z)=>[x,soffit(x),z]
   const a=p(fold,n),b=p(fold,s),u=p(x,n),v=p(X,s)
   const A=q(fold,n),B=q(fold,s),U=q(x,n),V=q(X,s)
   face([a,b,v,u],bone)
   face([A,U,V,B],sand)
   if(n===north)face([a,u,U,A],bone)
   if(s===south)face([b,B,V,v],bone)
   // Cast the red edge into the same surface as the concrete to keep
   // a clean silhouette from the low coast path.
   if(x===X){
     const down=([x,y,z],d)=>[x,y-d,z]
     const l=down(u,.075),r=down(v,.075),L=down(u,.295),R=down(v,.295)
     face([u,v,r,l],bone)
     face([l,r,R,L],red)
     face([L,R,V,U],sand)
   }else{
     const chip=[(x+X)/2+.08,top((x+X)/2)-.24,(n+s)/2]
     face([u,v,chip],0xbfad95)
     face([v,V,chip],0x9e8d79)
     face([V,U,chip],0x827163)
     face([U,u,chip],0xb39d87)
   }
 }
}

// Broad concrete knees grow out of the four piers. The middle pair
// frame the bridge without putting a support in front of the car doors.
function rib(solid,k,z){
 const l=z-.38,r=z+.38
 const arch=[[34.78,4.21],[35.49,3.91],[35.81,3.59],[35.97,3.22],
   [36.06,2.64],[36.06,0],[36.75,0],[36.75,2.54],[36.84,2.89],
   [37.03,3.2],[37.34,3.47],[37.96,3.74],[40.93,4.64]]
 if(solid){
   solid(36.06,36.75,deck,deck+4,l,r)
   for(let i=1;i<arch.length;i++){
     const [a,y]=arch[i-1],[b,h]=arch[i]
     if(a===b||!y)continue
     // Follow the underside out to the tram without carrying the low
     // inside knee across the entire boarding lane.
     const count=Math.ceil(Math.abs(h-y)/.12)
     for(let j=0;j<count;j++){
       const x=a+(b-a)*j/count,X=a+(b-a)*(j+1)/count
       const low=y+(h-y)*(h>y?j:j+1)/count
       solid(x,X,deck+low,Math.max(soffit(x),soffit(X)),l,r)
     }
   }
   return
 }
 const shape=p=>p.map(([x,h])=>[x,deck+h])
 k.profile([...shape(arch),[40.93,soffit(40.93)+.08],[fold,soffit(fold)+.08],
   [34.78,soffit(34.78)+.08]],l,r,bone)
 const stripe=shape([[36.48,.75],[36.48,2.6],[36.58,3.01],[36.83,3.4],
   [37.26,3.71],[37.95,3.96],[40.18,4.58],[40.18,4.45],[37.96,3.81],
   [37.3,3.53],[36.98,3.24],[36.77,2.9],[36.68,2.54],[36.68,.75]])
 for(const d of [-1,1]){
   const t=z+d*.387
   k.profile(stripe,t-.006,t+.006,red,'wall')
 }
 k.slab(36.05,36.76,deck+.56,deck+.76,l-.014,r+.014,red,'wall')
}

// Unpowered fluorescent troughs, like those over Cableway Court.
// One cracked diffuser has slipped out of its tray.
function trough(k,z,broken){
 const x=39.22,y=soffit(x)
 const inset=(w,d,h,l,r,c)=>k.profile([[x-w,y-.18*w-d],[x+w,y+.18*w-d],
   [x+w,y+.18*w+h],[x-w,y-.18*w+h]],l,r,c,'iron')
 inset(.21,.094,.013,z-1.19,z+1.19,steel)
 inset(.169,.106,-.09,z-1.125,z+1.125,0x151c1c)
 if(broken){
   for(const offset of [-.077,.077]){
     k.beam([x+offset,y-.115,z-1.08],[x+offset,y-.117,z-.33],.025,0x757970,'iron',6,true)
   }
   k.line([[x,y-.092,z+.83],[x,y-.27,z+.68],[x,y-.38,z+.72]],.014,steel)
 }else inset(.136,.113,-.104,z-1.056,z+1.056,0x656963)
}

export function platformRoof(solid,k,ivy){
 wing(solid,k,verge,-1)
 wing(solid,k,[[north,track],[south,track]],1)
 for(const z of ribs)rib(solid,k,z)
 if(!k)return

 // Continue the painted band around the sloping ends, breaking it at
 // the drain. Recessed panel joints show the spacing of the cast bays.
 for(const [z,d] of [[north,-1],[south,1]]){
   for(const [a,b] of [[shore,fold-.08],[fold+.08,track]]){
     const p=(x,h)=>[x,top(x)-h]
     const t=z+d*.009
     k.profile([p(a,.075),p(b,.075),p(b,.295),p(a,.295)],t-.007,t+.007,red,'wall')
   }
 }
 k.slab(fold-.086,fold+.086,top(fold),top(fold)+.026,north,south,steel,'iron')
 for(const [i,z] of [-63,-57,-51].entries()){
   trough(k,z,i===2)
   for(const dz of [-1.48,1.48]){
     const joint=x=>[x,soffit(x)-.003,z+dz]
     k.line([joint(shore+.04),joint(fold),joint(track-.04)],.012,0x796b5b,'wall')
   }
 }
 for(const [z,x,drop] of [[-51.53,34.41,.34],[-51.09,34.58,.16],[-50.86,34.53,.57]]){
   const y=top(shore)-.26
   k.line([[35.26,y,z],[x,y-.03,z+.04],[x-.083,y-drop,z-.14]],.034,0x86422b,'iron',6)
 }
 for(const [x,z,w,h,axis,slope,d] of [[shore,-65.6,2.32,2.3,'z',0,-1],
   [shore,-60.15,.87,1.21,'z',0,-1],[shore,-49.02,1.46,1.98,'z',0,-1],
   [38.57,south,1.79,1.69,'x',.14,1],[35.22,north,.97,1.19,'x',-.15,-1],
   [track,-66.29,1.22,1.63,'z',0,1],[track,-48.03,1.44,1.28,'z',0,1]]){
   ivy.push([x,top(x),z,w,h,axis,slope,d,{seed:Math.round(x*141-z*32)}])
 }
}
