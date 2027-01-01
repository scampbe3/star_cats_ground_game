import {ShapeUtils,Vector2} from 'three'
import {cream,hangingCable} from './structure.js'

const bone=0xd9cbb6,steel=0x35444a,rust=0x994429,ink=0x1e282e

// Render both exposed tower returns up to their respective soffits.
// Stop at the riser on the west and at the green shutter jamb on the east.
function galleryCorner({face},ivy,top,west){
 const side=west?-1:1,x=west?13.96:19.04,z=-247.96
 const edge=west?[[10.6,-248],[10.6,z],[x,z],[x,-245],[14,-245]]:
   [[19,-245],[x,-245],[x,z],[19.9,z],[19.9,-248]]
 for(let i=1;i<edge.length;i++){
   const [a,b]=edge[i-1],[c,d]=edge[i]
   face([[a,8,b],[c,8,d],[c,top,d],[a,top,b]],cream,'shell')
 }
 // Taper the split and its branches down the tower return.
 function split(width,...points){
   let last
   for(const [i,[u,y]] of points.entries()){
     const r=width*(1-i/points.length)
     const left=[x+side*.006,y,z+u+side*r],right=[x+side*.006,y,z+u-side*r]
     if(last)face([last[0],left,right,last[1]],0x564c43,'prop')
     last=[left,right]
   }
 }
 if(!west){
   ivy.push([x,top,-245.96,1.46,2.86,'z',0,1,{seed:6534,shade:.87}],
     [x,top,-247.09,1.03,1.35,'z',0,1,{seed:6535,shade:.88}])
   split(.019,[1.62,top],[1.49,12.08],[1.54,11.96],[1.24,11.67],[1.3,11.48],
     [1.12,11.25],[1.09,11.03],[1.014,10.96],[.984,10.972],[.78,10.83],[.86,10.71],
     [.81,10.68],[.69,10.35],[.76,10.28],[.64,10.16],[.62,9.86],[.44,9.61],[.46,9.47],[.32,9.24])
   split(.012,[1.09,11.03],[1.15,10.91],[1.29,10.895],[1.32,10.794],[1.47,10.76],[1.54,10.56],[1.83,10.27],
     [1.8,10.2],[2.05,10.04],[2.18,9.78],[2.13,9.71],[2.26,9.48])
   split(.009,[.78,10.83],[.52,10.74],[.44,10.58],[.31,10.55],[.12,10.39])
   split(.011,[1.83,10.27],[1.59,10.1],[1.66,9.87],[1.5,9.74],[1.51,9.66],[1.38,9.61],[1.32,9.27],
     [1.17,9.15],[1.21,9.04],[1.09,8.88])
   split(.008,[1.5,9.74],[1.26,9.7],[1.18,9.57],[1.02,9.54])
   split(.007,[1.12,11.25],[1.23,11.21],[1.29,11.22],[1.49,11.14])
   return
 }
 ivy.push([12.38,top,z,2.38,3.43,'x',0,1,{seed:6517,shade:1.1}],
   [13.42,top,z,.83,1.61,'x',0,1,{seed:6518}])
 split(.018,[1.95,top],[1.88,12.46],[1.65,12.21],[1.7,12.13],[1.52,11.92],
   [1.56,11.73],[1.36,11.47],[1.17,11.41],[1.22,11.3],[1.04,10.92],
   [1.1,10.82],[.85,10.49],[.83,10.17],[.72,10.02],[.77,9.85],[.65,9.47])
 split(.012,[1.36,11.47],[1.56,11.27],[1.6,11.06],[1.99,10.88],[2.12,10.69],[2.44,10.54],[2.52,10.32])
 split(.009,[1.04,10.92],[.71,10.81],[.67,10.69],[.39,10.55],[.32,10.4])
 split(.011,[2.12,10.69],[2.02,10.43],[2.09,10.36],[2.05,10.01],[1.77,9.72],[1.85,9.36])
}

// Cut the entire sill and jagged left jamb from one profile. The broken
// edge folds back on itself, so a triangle fan would overlap at the foot.
function brokenSill(k,inside,outside){
 const cut=[[-244.14,13.68],[-241.12,13.68]]
 const heights=[13.92,13.76,13.69,13.72,13.92,13.8,13.94,14.24]
 for(let i=heights.length-1;i>=0;i--){
   const z=-241.12-(heights.length-i)*.302,h=heights[i]
   cut.push([z+.302,h],[z,h])
   if(i%3===1)k.line([[inside+.23,h,z+.14],[inside+.23,h+.41,z+.14],[inside+.19,h+.53,z+.28]],.035,rust)
 }
 cut.push([-243.68,14.31],[-243.53,14.39],[-243.8,15.1],[-243.69,15.44],[-244.14,17.63])
 const triangles=ShapeUtils.triangulateShape(cut.map(([z,y])=>new Vector2(z,y)),[])
 const panel=x=>cut.map(([z,y])=>[x,y,z])
 const front=panel(inside),back=panel(outside)
 k.face(front,bone,'shell',triangles)
 k.face(back,bone,'shell',triangles.map(([a,b,c])=>[a,c,b]))
 for(let i=2;i<cut.length-1;i++){
   k.face([front[i],back[i],back[i+1],front[i+1]],cut[i][1]===cut[i+1][1]?0xa59a84:0x938974)
 }
}

// The rear slot of each projecting bay is an enclosed stair. The two
// flights run in opposite directions and open into the rooms at the top.
export function laundryWalk({k,ivy,volume,deck,facade,stack,rail,flight}){
 for(const [l,r,door,floor,ceiling,front,first] of [
   [-3,14,3.35,13.2,18.35,-239.64,true],
   [19,32.8,21.5,12.8,17.1,-244.37,false]
 ]){
   const underside=floor-.4,el=first?-4.6:l
   const stairStart=first?10.95:22,stairEnd=first?.4:29.88
   const a=l+.44,b=r-.44
   const street=facade('x',-248)
   street.door(l,r,8,underside,door,2.88,true,first?0x275268:0x38685f)
   volume(l,r,8,ceiling,-258,-257.56)
   volume(l,a,8,ceiling,-257.56,-248)
   volume(b,r,8,ceiling,-257.56,-248)
   // Keep the opening on the low side of the stair clear of the upper landing.
   volume(first?a:stairStart,first?stairStart:b,8,floor,-254.18,-253.8,steel,'wall')
   if(first)volume(stairEnd,b,floor,ceiling,-254.18,-253.8,steel,'wall')
   else{
     // A broken-out return lets the stair lamp reach the kitchen landing.
     volume(a,25.7,floor,ceiling,-254.18,-253.8,steel,'wall')
     volume(25.7,stairEnd,16.26,ceiling,-254.18,-253.8)
     rail(25.7,-253.98,stairEnd,-253.98,floor)
   }
   flight('x',stairStart,stairEnd,-257.56,-254.18,8,floor)
   deck(first?a:stairEnd,first?stairEnd:b,floor,-257.56,-254.18,underside)
   deck(a,b,floor,-254.18,-248,underside)
   deck(el,r,floor,-248,front,underside)
   volume(l,r,ceiling,first?18.8:17.51,-258,-248)
   volume(el,r,ceiling,first?18.8:17.51,-248,front)
   volume(el,a,floor,ceiling,-248,front-.44)
   if(first){
     const side=facade('z',b)
     side.fill(-248,-244.14,floor,ceiling)
     side.fill(-241.12,front-.44,floor,ceiling,steel,'wall')
     side.fill(-244.14,-241.12,floor,13.68)
     if(k){
       brokenSill(k,b,r)
       for(const y of [17.79,17.96])k.line([[b+.13,y,-244.17],[b+.16,y-.17,-242.72],[b+.12,y,-241.09]],.034,rust)
       ivy.push([b-.02,18.35,-241.57,1.24,2.76,'z',0,-1])
     }
   }else volume(b,r,floor,ceiling,-248,front-.44)
   facade('x',front).windows(el,r,floor,ceiling,floor+1.18,ceiling-1,first?11:8,first?2:4,first?1.12:.81)
   stack(first?13.15:19.89,-257.21,8,ceiling)
   stack(first?12.77:20.25,-257.21,8,ceiling,.104)
   stack(first?-.62:26.56,-247.76,8,underside)
   if(!k)continue
   galleryCorner(k,ivy,underside,first)
   ivy.push([first?-1.5:28.46,ceiling+.38,front+.02,2.38,3.67,'x',0,1],
     [first?9.7:21.58,ceiling+.36,front+.015,1.39,1.89,'x',0,1],
     [first?2.78:25.8,underside-.23,-247.81,1.09,1.49,'x',0,1])
   if(!first)ivy.push([29.36,16.21,-244.89,1.24,1.48,'x',0,-1],
     [21.38,16.18,-244.9,1.8,1.81,'x',0,-1])
   const {slab,line,beam}=k
   if(first){
     // Loose leads cross the open stairwell below the soffit.
     slab(4.67,5.41,16.42,16.75,-257.56,-257.43,steel,'iron')
     slab(7.23,7.86,15.38,15.73,-254.29,-254.18,steel,'iron')
     for(let j=0;j<3;j++){
       const x=4.84+j*.19,X=7.39+j*.15
       beam([x,16.58,-257.45],[x,16.58,-257.34],.068,rust,'iron',8,true)
       beam([X,15.55,-254.28],[X,15.55,-254.38],.063,rust,'iron',8,true)
       hangingCable(k.face,[x,16.58,-257.44],[X,15.55,-254.26],1.06+j*.38,.034+j*.005,22)
     }
   }
   // Light from the rear landing can be seen through the door and
   // continues round the turn. Ducts and empty mounts under the stair.
   for(const [x,y,z] of [[first?11.93:20.76,underside,-252.18],[first?1.64:29.8,ceiling,-255.9]]){
     slab(x-.8,x+.8,y-.18,y,z-.25,z+.25,ink,'iron')
     slab(x-.72,x+.72,y-.22,y-.18,z-.16,z+.16,0xffd495,'lamp')
   }
   // Return a handrail around each blind corner of the stair core.
   const sign=first?1:-1
   const start=stairStart+sign*.15
   line([[start-sign*.48,9.01,-253.62],[start,9.01,-253.62],[start,9.01,-254.35],
     [stairEnd,floor+1.01,-254.35],[stairEnd-sign*.19,floor+1.01,-254.35]],.058,0xd7a25c)
   for(let j=0;j<=4;j++){
     const x=start+(stairEnd-start)*j/4,h=9+(floor-8)*j/4
     beam([x,h-1.01,-254.35],[x,h,-254.35],.046,0x7d422c)
   }
   const end=first?8.83:29.88
   for(const z of [-249.11,-249.54]){
     line([[a+.27,8,z],[a+.27,underside-.76,z],[a+.65,underside-.33,z],[b,underside-.33,z]],.122,z===-249.11?rust:0x68645c,'wall',8)
     for(let x=a+1.6;x<b-.1;x+=3.35)beam([x,underside-.33,z],[x+.12,underside-.33,z],.166,0xa69579,'iron',8)
   }
   for(const x of [end-3.06,end]){
     slab(x-1.23,x+1.23,8.6,11.28,-253.81,-253.69,ink,'wall')
     for(let i=0;i<9;i++){
       const y=8.75+i*.274
       slab(x-1.17,x+1.17,y,y+.156,-253.69,-253.55,0x586164,'iron')
     }
     slab(x-1.3,x+1.3,11.28,11.41,-253.8,-253.4,bone)
   }
   // Clear the sliding door on the west bay and keep both risers
   // and their collars to the right of each grille.
   const vent=first?9:29.22
   slab(vent-1.02,vent+1.02,9.12,10.22,-247.99,-247.8,0x48595c,'wall')
   for(let j=0;j<4;j++)slab(vent-.89,vent+.89,9.24+j*.22,9.33+j*.22,-247.81,-247.72,ink,'iron')
   for(const x of [vent+1.6,vent+2.09])stack(x,-247.79,8,underside,.108)
   for(const z of [front-.88,-247.18,-251.6])slab(a,b,ceiling-.14,ceiling,z,z+.136,steel,'iron')
   for(const x of [a+.5,b-.5])slab(x,x+.125,underside-.14,underside,-248,front,steel,'iron')
 }
}
