import {buildPlates,saddleY} from './plan.js'

// The early builds expose the actual working surfaces. The crown is
// still off both hulls, leaving access across the center wing carry-through.
export function construction(k,stage,section){
 const {scene,box,cyl,beam,glow,toolkit,armor:m}=k
 const armored=stage==='armor'
 const {poly}=toolkit(scene,m)
 const deck=(points,top,base,finish,r=.02)=>
   poly(points.map(([x,z])=>[x,-z]),top,base,finish,r).rotateX(-Math.PI/2)
 const pieces=buildPlates(stage)
 for(const {path,base,top,finish,floorAt} of pieces){
   const {geometry}=deck(path,top,base,finish,.036)
   // Before the deck rotation, local Z is height. Rake the lower face
   // while retaining the level tread and the bevels along its perimeter.
   const p=geometry.attributes.position
   for(let i=0;i<p.count;i++){
     const z=p.getZ(i)
     p.setZ(i,z+(floorAt(p.getX(i))-base)*(top-z)/(top-base))
   }
   geometry.computeVertexNormals()
 }
 const h=pieces[1].top
 const sides=[-1,1]
 function mark(x,y,z,n=3){
   box(x,y,z,.64,.044,.274,m.seal)
   for(let i=0;i<n;i++)box(x+(i-(n-1)*.5)*.17,y+.029,z,.093,.033,.14,m.light)
 }
 // Deck expansion joints and two continuous load rails.
 for(let i=-5;i<=5;i++){
   const x=i*1.83
   const w=i===-5||i===5?1.48:1.76
   deck([[x-.87,-w],[x+.53,-w],[x+.87,-w+.35],[x+.87,w],[x-.53,w],[x-.87,w-.35]],h+.032,h-.02,i%3?'mantle':'hull')
   for(let j=-1;j<=1;j++)box(x+j*.26,h+.049,0,.128,.035,1.18,j?m.joint:m.iron)
 }
 // Flat bearing face beneath the rising prow for the forward saddle.
 box(7.15,saddleY+.585,0,3.6,1.17,3.5,m.hull)
 section('core')
 for(const s of sides){
   const face=(pts,t,b,finish)=>deck(pts.map(([x,z])=>[x,z*s]),t,b,finish)
   const skin=(pts,front,back,finish)=>poly(pts,s*front,s*back,finish,.024)
   box(0,h+.067,s*1.64,18.75,.078,.127,m.bronze)
   face([[-4.6,1.84],[-2.49,5.54],[2.28,5.54],[5.23,1.84],[2.88,2.1],[.05,2.47],[-2.69,2.1]],h+.048,h-.025,'hull')
   face([[-4.16,2.24],[-2.36,5.28],[2.02,5.28],[4.62,2.24],[1.61,3.19],[-2.09,3.19]],h+.063,h+.033,'joint')
   for(let i=-2;i<=2;i++){
     const x=i*.94
     face([[x-.44,3.08],[x+.44,3.08],[x+.37,5.12],[x-.37,5.12]],h+.087,h+.046,i===0?'wine':'plate')
   }
   box(0,h+.07,s*5.34,4.37,.077,.094,m.trim)
   for(const x of [-1.65,1.65])mark(x,h+.087,s*4.71)
   // Chines and staging couplings pick up the same swept angle as the
   // wing skins on the two ships across the aisle.
   if(armored){
     face([[-12.8,3.18],[-9.47,4.63],[6.63,4.08],[12.66,2.07],[8.83,1.34],[-5.2,1.94]],h-.012,h-.42,'mantle')
     face([[-10.83,3.29],[-8.18,4.44],[5.45,3.98],[10.33,2.48],[6.47,2.62],[-5.1,2.89]],h+.008,h-.05,'joint')
     for(const x of [-9,-8,-7,-6,4,5,6,7]){
       const z=x>0?3.9-(x-5)*.25:4.22
       face([[x,2.51],[x+.36,2.51],[x-.36,z],[x-.69,z]],h+.037,h-.06,x%3?'iron':'wine')
     }
     face([[-9.54,4.47],[-9.59,4.61],[6.4,4.10],[9,3.03],[5.82,3.87]],h+.026,h-.098,'bronze')
     // Closed reactor cowl behind the lane, unfinished bridge in front.
     face([[-11.26,.075],[-4.87,.075],[-3.61,1.12],[-4.66,1.97],[-8.46,2.25],[-11.23,2.32]],10.785,10.7,'plate')
     face([[-10.29,.36],[-5.06,.36],[-4.16,1.11],[-5.23,1.78],[-9.67,1.96]],10.813,10.76,'seal')
     for(let i=0;i<7;i++){
       const a=-9.59+i*.665
       face([[a,.46],[a+.39,.46],[a+1.17,1.66],[a+.82,1.66]],10.841,10.8,i===2?'wine':'iron')
     }
     skin([[-10.4,h-.3],[-8.67,10.13],[-5.49,10.41],[-3.91,h+.18],[-7,h-.65]],2.74,1.32,'plate')
     skin([[-9.91,h+.02],[-8.57,9.92],[-5.86,10.16],[-4.26,h+.38]],2.79,2.69,'wine')
     skin([[3.45,h+.01],[5.55,10.34],[13.16,10.27],[11.5,h+.36]],2.69,1.14,'mantle')
     skin([[4.07,h+.25],[5.91,9.98],[12.54,10.07],[10.66,h+.86]],2.76,2.64,'joint')
     for(let i=0;i<5;i++){
       const u=4.47+i*1.26
       skin([[u,8.29+i*.121],[u+.28,8.29+i*.121],[u+1.94,10.03],[u+1.61,10.03]],2.89,2.73,i===0?'bronze':'iron')
     }
     face([[3.5,.14],[5.64,2.41],[12.62,2.36],[20.26,.04],[11.08,1.49],[6.46,1.47]],10.551,10.43,'plate')
     face([[5.37,.13],[7.1,1.27],[10.9,1.27],[17.98,.045]],10.538,10.452,'seal')
     for(const x of [7.18,8.19,9.2,10.21])box(x,10.554,.63*s,.145,.091,1.18,m.bronze)
     mark(5.85,10.55,1.25*s)
   }else{
     // Bare frame. Open triangular trusses, twin engine rings and an
     // unfinished prow deliberately leave the pit visible through the hull.
     const spar=(a,b,w,mat)=>beam([a[0],a[1],s*a[2]],[b[0],b[1],s*b[2]],w,w,mat)
     for(const [a,b,z,v] of [[-13.9,-3.06,3.01,4.8],[3.08,14.71,4.72,2.14]]){
       const at=t=>[a+(b-a)*t,6.82+.49*t,z+(v-z)*t]
       spar(at(0),at(1),.37,m.plate)
       spar([a,5.89,2.03],[b,6.05,2.03],.28,m.bronze)
       for(let i=0;i<5;i++){
         const p=at(i/5),q=at((i+1)/5),r=[p[0],h-.21,1.75]
         spar(r,p,.235,m.iron)
         spar(r,q,.208,i===2?m.bronze:m.hull)
         spar([q[0],5.68,1.34],q,.26,m.mantle)
         cyl([p[0],p[1]-.28,s*p[2]],[p[0],p[1]+.25,s*p[2]],.222,m.trim,8)
       }
       spar([b,h-.2,1],at(1),.29,m.iron)
     }
     const hub=(a,b,r,metal)=>cyl([a,6.89,s*1.43],[b,6.89,s*1.43],r,metal,12)
     hub(-16.54,-13.38,1.31,m.mantle)
     hub(-16.68,-16.47,1.16,m.bronze)
     hub(-16.72,-16.66,1.02,m.seal)
     hub(-16.89,-16.69,.47,m.iron)
     hub(-16.93,-16.87,.29,m.light)
     glow(-17,6.89,s*1.43,0xff7c21,1.62,.47)
     face([[-16.15,.09],[-16.07,2.26],[-12.64,3.07],[-9.58,1.9],[-11.76,.26]],8.82,8.69,'hull')
     for(let i=0;i<4;i++)box(-15.57+i*1.19,8.84,s*1.13,.28,.11,2.16,m.iron)
     face([[9.22,.06],[10.48,2.11],[14.48,1.98],[20.07,.065],[13.06,1.23]],8.591,8.47,'iron')
     for(let i=0;i<4;i++){
       const x=10.13+i*1.28
       face([[x,.08],[x+.63,1.53],[x+1.02,1.53],[x+.38,.08]],8.63,8.48,i===0?'wine':'joint')
     }
     mark(13.01,8.603,s*1.75)
   }
   section(s===1?'right':'left')
 }
}
