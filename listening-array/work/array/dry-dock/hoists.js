import {berths,shipScale,pitDepth,roofHeight} from './plan.js'

// Build a single detailed unit, batch its finishes once, then pose every
// copy from the same set of joint matrices. The static room pass skips
// these meshes so the units can still extend and swivel after assembly.
export function fixture(k,name,count,draw){
 const {T,scene}=k,unit=new T.Group(),start=scene.children.length
 draw()
 unit.add(...scene.children.slice(start))
 k.batch(unit)
 unit.updateMatrixWorld(true)
 const parts=[]
 unit.traverse(o=>{
   if(!o.isMesh)return
   const mesh=new T.InstancedMesh(o.geometry,o.material,count)
   mesh.name='Dry dock · '+name
   mesh.userData.moving=true
   mesh.receiveShadow=true
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.frustumCulled=false
   scene.add(mesh)
   parts.push({mesh,bind:o.matrixWorld.clone()})
 })
 const matrix=new T.Matrix4()
 return (i,pose)=>{
   for(const {mesh,bind} of parts){
     mesh.setMatrixAt(i,matrix.multiplyMatrices(pose,bind))
     if(i===count-1)mesh.instanceMatrix.needsUpdate=true
   }
 }
}

// Both lifting beds use the same hardware. The top pair seats on the
// flat shoulder aft of the fin and the bridge roof ahead of it.
export function hoists(k){
 const {T,scene,cyl,armor,toolkit}=k
 const {joint,hull,mantle,iron,seal,bronze,trim,edge,wine}=armor
 const count=2*berths.length+2
 const part=(name,build)=>fixture(k,name,count,build)
 const band=(lo,hi,r,m,n=16)=>cyl([0,lo,0],[0,hi,0],r,m,n)
 const tube=(name,r,m,n)=>part(name,()=>band(0,1,r,m,n))
 const barrel=tube('Lift barrel',1.17,hull)
 const sleeve=tube('Lift sleeve',.955,iron)
 const rod=tube('Lift piston',.74,edge,24)
 const collar=part('Barrel collar',()=>{
   band(-1.29,-1.14,1.22,joint)
   band(-1.14,-.47,1.19,wine)
   band(-.48,-.26,1.25,mantle)
   band(-.27,-.13,1.22,bronze)
   band(-.14,0,1.09,seal)
 })
 const gland=part('Sleeve collar',()=>{
   band(-.83,-.42,1,joint)
   band(-.75,-.65,1.015,bronze)
   band(-.49,-.24,1.06,mantle)
   band(-.25,-.14,1.03,trim)
   band(-.15,0,.89,seal)
 })
 const clamp=part('Locking saddle',()=>{
   band(-1,-.81,.81,joint)
   band(-.89,-.77,.834,bronze)
   band(-.78,-.54,.87,iron)
   band(-.56,-.19,.93,hull)
   band(-.2,-.135,.98,bronze)
   band(-.15,0,.95,seal)
   const shoe=new T.Group(),{poly}=toolkit(shoe,armor)
   poly([[-.48,-.21],[.48,-.21],[.4,-.58],[0,-.79],[-.4,-.58]],.945,.65,'mantle',.015)
   poly([[-.4,-.27],[.4,-.27],[.34,-.54],[0,-.69],[-.34,-.54]],.966,.93,'wine',.007)
   for(const x of [-.18,0,.18]){
     poly([[x-.09,-.5],[x-.023,-.35],[x+.09,-.35],[x+.023,-.5]],.98,.961,'trim',0)
   }
   for(let i=0;i<4;i++){
     const lock=shoe.clone()
     lock.rotation.y=i*Math.PI/2
     scene.add(lock)
   }
 })
 const bed=new T.Matrix4(),unit=new T.Matrix4(),pose=new T.Matrix4()
 function lift(i,x,z,contact,yaw,upper=false){
   const base=upper?roofHeight+pitDepth:-pitDepth
   const length=Math.abs(contact-base)
   bed.makeRotationY(yaw)
   if(upper)bed.multiply(unit.makeRotationX(Math.PI))
   bed.setPosition(x,base,z)
   function put(draw,h,scale=1){
     unit.makeScale(1,scale,1).setPosition(0,h,0)
     draw(i,pose.multiplyMatrices(bed,unit))
   }
   // Split the free stroke across all three stages. Keep the collars,
   // clamps and wear bands rigid even during the deep reset in bay one.
   const stroke=length-3.4,a=1.35+.56*stroke,b=a+.88+.24*stroke
   put(barrel,0,a-.36)
   put(collar,a)
   put(sleeve,a-.05,b-a-.36)
   put(gland,b)
   put(rod,b-.04,length-b-.91)
   put(clamp,length)
 }
 return ({bays})=>{
   let j=0
   for(let i=0;i<berths.length;i++){
     const {x,z}=berths[i],{seat,yaw}=bays[i]
     for(const dx of [-8.9,7.15]){
       const u=dx*shipScale
       lift(j++,x+u*Math.cos(yaw),z-u*Math.sin(yaw),seat,yaw)
     }
   }
   const {x,z}=berths[2],{grip}=bays[2]
   lift(j++,x-8.9*shipScale,z,grip+2.77,0,true)
   lift(j++,x+11.5*shipScale,z,grip+3.62,0,true)
 }
}
