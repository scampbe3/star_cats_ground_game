import {pumpCut} from './pump-cut.js'
import {viaduct} from './viaduct.js'
import {spans} from './bluff-plan.js'
import {handrail,incline} from './incline.js'
import {spall} from './spall.js'
const bone=0xe3d3b1,stain=0xbca987,rust=0x93371e,red=0xba4221

// Follow the edge of the grass after the first opening. The last lintel
// has sheared off, leaving the cracked sill and two lengths of reinforcement.
function bluffReturn(block,solid,k,ivy){
 const l=139.08,r=139.56,start=-310.58,end=start-4.08
 block(l,r,-3.4,3.54,end,start,bone)
 block(l,r,4.16,4.37,end,start,bone)
 for(const z of [start,start-2.04,end+.34])
   block(l,r,3.54,4.16,z-.34,z,bone)
 const scar=[ [end,3.54],[-315.04,3.53],[-315.22,3.36],[-315.43,3.42],
   [-315.76,3.21],[-315.93,3.32],[-316.31,3.13],[-316.55,3.17],[-316.94,2.84] ]
 // Both sides share the same broken line, including the low exposed face
 // above the cut. Each sloped contact ends at a vertex of that line.
 function broken(points,base){
   for(let j=1;j<points.length;j++){
     const [Z,Y]=points[j-1],[z,y]=points[j]
     solid?.(l,r,base,Math.max(y,Y),z,Z,incline('z',z,Z,y,Y))
     if(!k)continue
     const a=[l,y,z],b=[r,y,z],c=[l,Y,Z],d=[r,Y,Z]
     k.face([[l,base,z],[l,base,Z],c,a],bone)
     k.face([[r,base,Z],[r,base,z],b,d],bone)
     k.face([a,c,d,b],j%2?stain:0xcdba96,'floor')
     if(j===points.length-1)k.face([[r,base,z],[l,base,z],a,b],stain)
   }
 }
 broken(scar,-3.4)
 broken([[end,4.37],[-314.85,4.35],[-315.05,4.2]],4.16)
 if(!k)return
 for(const x of [l-.006,r+.006]){
   const stripe=[[x,3.22,start],[x,3.22,-315.62],[x,3.37,-315.13],[x,3.37,start]]
   k.face(x<l?stripe.reverse():stripe,red,'wall')
 }
 for(const [x,d,y] of [[l+.1,.54,4.24],[r-.08,.31,4.19]]){
   const elbow=[x,y,-314.98-d*.51]
   k.beam([x,y,-314.82],elbow,.028,rust)
   k.beam(elbow,[x+.045,y-d*.46,-314.98-d],.028,rust)
 }
 ivy.push([r+.05,4.38,-313.3,1.46,1.93,'z',0,1])
 spall(k,138.71,2.98,-316.17,.57,.79,14,.31)
}
export function crossing(solid,k,ivy){
 function block(x,X,y,Y,z,Z,c,m='shell',props){
   solid?.(x,X,y,Y,z,Z,props)
   k?.slab(x,X,y,Y,z,Z,c,m)
 }
 pumpCut(solid,k,ivy)
 k?.group('viaduct')
 // Only a short length of the coastal parapet survives beside the stair.
 for(const [x,n] of [[139.08,1],[148.4,2]]){
   const z=-310.58
   const span=x<145?2.52:2.04
   for(let j=0;j<n;j++){
     const u=x+j*span
     block(u,u+span-.02,.55,3.54,z,z+.48,bone)
     block(u,u+(x<145?.48:.34),3.54,4.16,z,z+.48,bone)
     block(u,u+span-.02,4.16,4.37,z,z+.48,bone)
     k?.slab(u,u+span-.02,3.22,3.37,z+.48,z+.493,red,'wall')
   }
   block(x+span*n-.31,x+span*n,3.47,4.23,z,z+.48,bone)
   ivy?.push([x+1.15,4.39,z+.53,1.8,1.44,'x',0,1])
 }
 bluffReturn(block,solid,k,ivy)
 for(let j=0;j<16;j++){
   const z=-306-.5*j,y=3-.2*j
   block(142.42,147.58,y-3.2,y,z-.5,z,bone,'floor',{step:true})
 }
 // Return the parapets into the cut. Continuous cheek walls retain the
 // bank down to the deck corners instead of leaving trenches at the sides.
 for(const side of [-1,1]){
   const x=145+side*2.99,l=x-.41,r=x+.41
   const n=-314,s=-310.58
   block(l,r,-3.1,3.54,s,-306,stain,'wall')
   const slope=incline('z',n,s,.37,3.54)
   for(let j=0;j<12;j++){
     const z=n+(s-n)*j/12,Z=n+(s-n)*(j+1)/12
     solid?.(l,r,-3.1,slope.incline(x,Z),z,Z,slope)
   }
   if(k){
     const p=[l,.37,n],q=[r,.37,n],u=[l,3.54,s],v=[r,3.54,s]
     k.face([[l,-3.1,n],[l,-3.1,s],u,p],stain,'wall')
     k.face([[r,-3.1,s],[r,-3.1,n],q,v],stain,'wall')
     k.face([[r,-3.1,n],[l,-3.1,n],p,q],stain)
     k.face([u,v,q,p],bone,'floor')
     const band=sign=>{
       const X=x+sign*.416
       const pts=[[X,.05,n],[X,3.22,s],[X,3.37,s],[X,.2,n]]
       k.face(sign<0?pts:pts.reverse(),red,'wall')
     }
     band(-1);band(1)
     k.slab(l-.006,r+.006,3.22,3.37,s,-305.994,red,'wall')
     ivy.push([x-side*.436,3.56,s+1.12,1.84,side>0?1.24:.82,'z',0,-side])
   }
   const rail=x-side*.91,hand=z=>4.08+.4*(z+306)
   for(const z of [-306.18,-308.56,-311.65,-313.82]){
     const h=hand(z)
     k?.beam([rail,h-.66,z],[rail,h,z],.075,0x44535a)
     k?.beam([rail,h-.56,z],[x,h-.56,z],.074,0x44535a)
   }
   k?.beam([rail,hand(-306),-306],[rail,hand(n),n],.09,rust,'iron',4,true)
   handrail(solid,[rail,hand(-306)+.065,-306],[rail,hand(n)+.065,n],.065,1.1)
 }
 viaduct(solid,k,ivy,spans)
}
