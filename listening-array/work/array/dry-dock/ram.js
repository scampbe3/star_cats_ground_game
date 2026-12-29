import {ramLength,ramYaw,ramStages,ramRod,ramSleeve,sleeveStart} from './plan.js'

// The dock's hydraulic press shares the engine axis but uses the same
// heavy painted armor and warm steel as the service pier.
export function serviceRam(k,base,axis){
 const {T,armor:m}=k
 const press=new T.Group()
 press.name='Crosscut · engine service press'
 press.position.copy(base).addScaledVector(axis,ramLength)
 press.rotation.y=ramYaw
 k.scene.add(press)
 const {poly}=k.toolkit(press,m)
 const {joint,iron,hull,mantle,plate,seal,bronze,trim,edge,light}=m
 const [foundation,body,rails,head,nose]=ramStages
 const cyl=(a,b,r,metal,n=16)=>press.add(k.cyl(a,b,r,metal,n))
 const drum=(a,b,r,metal,n=24)=>cyl([0,0,a],[0,0,b],r,metal,n)
 const glow=(x,y,z,size)=>press.add(k.glow(x,y,z,0xff8423,size,.5))
 function casing(w,h,cut,back,front,metal){
   poly([[-w,-h+cut],[-w,h-cut],[-w+cut,h],[w-cut,h],
     [w,h-cut],[w,-h+cut],[w-cut,-h],[-w+cut,-h]],front,back,metal,.05)
 }

 // Keep the plug seated inside the original starboard engine. The chrome
 // rod runs inside the second stage as far as the fixed cylinder.
 const plug=(a,b,r,metal)=>drum(ramLength-b,ramLength-a,r,metal,32)
 plug(-.68,.38,1.24,joint)
 plug(.37,.435,1.1,seal)
 plug(.42,.56,.92,hull)
 plug(.53,.69,.81,bronze)
 plug(.66,1.08,.7,joint)
 plug(.88,1.01,.73,trim)
 plug(.98,ramLength-1.2,ramRod,edge)
 plug(sleeveStart,ramLength-6.34,ramSleeve,iron)
 plug(sleeveStart-.14,sleeveStart+.26,.801,joint)
 plug(sleeveStart-.13,sleeveStart-.01,.821,trim)
 plug(sleeveStart+.28,sleeveStart+.392,.755,bronze)

 // Broad, stepped socket let into the wall. The pressure drum is visible
 // between the two projecting guide carriages.
 casing(foundation[2],foundation[3],1.26,foundation[0],-2.44,'joint')
 casing(3.66,3.22,1.2,-2.57,-2.28,'iron')
 casing(3.53,3.09,1.16,-2.34,foundation[1],'hull')
 casing(3.33,2.86,1.03,-1.55,-1.22,'wine')
 casing(3.02,2.66,1.03,-1.33,-.92,'seal')
 drum(-1,.48,2.43,joint)
 drum(.36,.55,2.48,bronze)
 drum(.54,4.81,1.96,hull)
 for(const d of [.72,1.08,1.44,3.34,3.7,4.06])drum(d,d+.184,2.07,iron)
 drum(1.82,3.16,2.03,seal)
 drum(1.99,3,2.06,m.wine)
 // Thick front yoke and a concentric set of retaining rings, with a
 // narrow luminous gap recessed behind the split locking shoes.
 casing(head[2],head[3],1.16,4.36,5.37,'joint')
 casing(2.12,2.06,1.12,5.31,5.55,'iron')
 casing(2.01,1.98,1.09,5.46,5.73,'hull')
 drum(5.66,6.28,1.94,seal)
 drum(5.81,6.04,1.972,bronze)
 drum(6.01,6.16,1.98,iron)
 drum(6.22,6.41,1.83,light)
 drum(6.38,6.67,1.89,mantle)
 drum(6.61,7.69,nose[2],joint)
 drum(7.16,7.5,1.49,bronze)
 drum(7.56,7.87,1.54,plate)
 drum(7.83,8.06,1.33,seal)
 drum(8,8.21,1.17,trim)
 drum(8.15,nose[1],1.03,iron)
 drum(nose[1]-.06,nose[1]+.06,.91,seal)
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a)
   const lock=k.box(1.73*c,1.73*s,6.43,.5,.65,.99,i%3?mantle:bronze)
   lock.rotation.z=a
   press.add(lock)
   const at=d=>[1.72*c,1.72*s,d]
   cyl(at(6.9),at(7.02),.133,seal,8)
   cyl(at(7),at(7.065),.084,i%3?iron:light,6)
   if(i%3===0)glow(...at(7.12),1.1)
 }

 // Side elevation in the press frame. Sweep the red cheek guards over
 // the return rods and leave the polished lengths exposed in the slots.
 const flank=new T.Group()
 flank.rotation.y=-Math.PI/2
 press.add(flank)
 const {poly:sidePanel}=k.toolkit(flank,m)
 for(const sign of [-1,1]){
   const side=(points,x,depth,material,bevel=.034)=>
     sidePanel(points,-sign*x,-sign*(x-depth),material,bevel)
   const guide=(a,b,r,metal)=>cyl([sign*2.62,0,a],[sign*2.62,0,b],r,metal)
   guide(-1.12,4.23,.39,edge)
   guide(-1.22,1.38,.596,hull)
   guide(1.22,1.54,.612,bronze)
   guide(1.51,1.69,.488,iron)
   guide(3.58,4.14,.551,joint)
   guide(3.63,3.78,.572,trim)
   side([[-2.74,-2.17],[-2.74,2.27],[-.54,2.27],[.55,1.27],[.55,-1.19],[-.76,-2.17]],body[2],1.52,'mantle')
   side([[-2.46,-1.9],[-2.46,2.07],[-.67,2.07],[.27,1.12],[.27,-1.04],[-.87,-1.9]],3.49,.1,'joint')
   for(let j=0;j<6;j++){
     const y=j*.426-1.22
     side([[-2.22,y],[-2.22,y+.24],[-.31,y+.47],[-.53,y+.21]],3.56,.11,'iron',.016)
   }
   for(const vertical of [-1,1]){
     const fin=(pts,x,d,metal)=>side(pts.map(([z,y])=>[z,y*vertical]),x,d,metal)
     fin([[-1.35,.71],[-1.35,2.77],[.85,2.77],[3.51,2.03],[5.12,.58],[2.77,.58]],3.17,1.96,'joint')
     fin([[-1.18,1],[-1.18,2.62],[.83,2.62],[3.43,1.91],[4.59,.81],[2.66,.81]],3.24,.12,'plate')
     fin([[-.97,1.15],[-.97,2.47],[.68,2.47],[3.31,1.78],[4.14,.95],[2.5,.95]],3.31,.12,'wine')
     fin([[-.81,1.32],[-.81,1.65],[1.26,2.19],[3.17,1.68],[3.39,1.42]],3.365,.085,'red')
     fin([[-.93,2.53],[.68,2.53],[3.21,1.86],[.6,2.45]],3.37,.17,'trim')
   }
   // A transverse pin ties each moving guide to the front pressure head.
   side([[3.9,-1.21],[3.9,1.26],[4.65,1.61],[6.07,.64],[6.07,-.73],[4.67,-1.63]],rails[2],1.49,'hull')
   const pin=(a,b,r,metal)=>cyl([sign*a,0,4.84],[sign*b,0,4.84],r,metal,12)
   pin(2.89,3.11,.92,seal)
   pin(3.08,3.21,.78,bronze)
   pin(3.18,3.28,.63,plate)
   pin(3.26,3.31,.48,joint)
   pin(3.29,3.37,.27,iron)
   side([[.35,1.44],[.59,1.95],[2.28,1.95],[2.05,1.44]],3.424,.16,'seal')
   for(let j=0;j<3;j++){
     const z=.69+j*.455
     side([[z,1.57],[z+.11,1.83],[z+.39,1.83],[z+.28,1.57]],3.451,.064,'light',0)
   }
   glow(3.48*sign,1.7,1.32,2.05)

   // Feed hoses loop under the guide, clear of the service aisle.
   for(let j=0;j<2;j++){
     const x=sign*(2.49-j*.5)
     const hose=new T.CatmullRomCurve3([
       [x,-2.35,-1.66],[x,-2.97,-.24],[x,-3.13+j*.16,1.39],
       [x*.91,-2.9+j*.21,3.48],[x*.72,-1.46,4.82]
     ].map(p=>new T.Vector3(...p)))
     press.add(new T.Mesh(new T.TubeGeometry(hose,20,.167,8,false),seal))
     for(const t of [.16,.74,.94]){
       const point=u=>hose.getPoint(t+u).toArray()
       cyl(point(-.019),point(.019),.216,j===0?bronze:iron,10)
     }
   }
 }
}
