import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {toolkit,glowMap} from '../crosscut/kit.js'

// The only transforms used for rooms are quarter turns. Transform the
// gameplay boxes and the light locations alongside the art.
export function roomKit(scene,arch,mat,physics){
 const spot=glowMap()
 const make=(root,X=0,Y=0,Z=0,turn=0)=>{
   const kit=toolkit(root,mat)
   const {mesh,poly}=kit,c=Math.round(Math.cos(turn)),s=Math.round(Math.sin(turn))
   function box(x,y,z,w,h,d,m){
     const o=mesh(new T.BoxGeometry(w,h,d),m)
     o.position.set(x,y,z)
     return o
   }
   function slab(points,y0,y1,m='floor',r=.012){
     const o=poly(points.map(([x,z])=>[x,-z]),y0,y1,m,r)
     o.rotation.x=-Math.PI/2
     return o
   }
   function point(x,y,z,power,range,color=0xffaf65){
     const lamp=new T.PointLight(color,power,range,1.72)
     lamp.position.set(X+x*c+z*s,Y+y,Z+z*c-x*s)
     scene.add(lamp)
     return lamp
   }
   function shadow(x,y,z,w,d,rot=0,alpha=.8){
     const m=new T.MeshBasicMaterial({map:spot,color:0x090512,transparent:true,opacity:alpha,depthWrite:false})
     const o=mesh(new T.PlaneGeometry(w,d),m)
     o.position.set(x,y+.01,z)
     o.rotation.set(-Math.PI/2,rot,0,'YXZ')
     o.renderOrder=3;o.castShadow=false
     return o
   }
   function solid(x0,x1,y0,y1,z0,z1,kind){
     return physics.solid(X+c*x0+s*z0,X+c*x1+s*z1,Y+y0,Y+y1,Z+c*z0-s*x0,Z+c*z1-s*x1,kind)
   }
   function local(x,y,z,rotation=0){
     const group=new T.Group()
     const wx=X+x*c+z*s,wz=Z+z*c-x*s
     group.position.set(wx,Y+y,wz);group.rotation.y=turn+rotation
     arch.add(group)
     return make(group,wx,Y+y,wz,turn+rotation)
   }
   function ramp(x0,x1,z0,z1,lo,hi,axis='z'){
     const alongX=axis==='x'
     const reversed=(alongX?c-s:c+s)<0
     const worldAxis=s?(alongX?'z':'x'):axis
     return physics.ramp(X+c*x0+s*z0,X+c*x1+s*z1,Z+c*z0-s*x0,Z+c*z1-s*x1,
                         Y+(reversed?hi:lo),Y+(reversed?lo:hi),worldAxis)
   }
   return {...kit,arch:root,scene,mat,box,slab,point,shadow,solid,ramp,local}
 }
 return make(arch)
}

// Share one draw per kind of static glow or contact shadow, including its
// per-vertex opacity. These translucent cards are never collision surfaces.
export function batchLights(arch){
 const sets=new Map()
 arch.updateMatrixWorld(true)
 arch.traverse(o=>{
   const m=o.material
   if(!o.isMesh||!m.isMeshBasicMaterial||!m.transparent||!m.map||m.depthWrite)return
   const key=[o.renderOrder,m.map.id,m.side,m.blending].join('/')
   if(!sets.has(key))sets.set(key,[])
   sets.get(key).push(o)
 })
 for(const planes of sets.values()){
   const {material,renderOrder}=planes[0]
   const parts=planes.map(o=>{
     const {geometry:g,material:m}=o
     const color=new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*4),4)
     for(let i=0;i<color.count;i++)color.setXYZW(i,m.color.r,m.color.g,m.color.b,m.opacity)
     g.setAttribute('color',color)
     g.applyMatrix4(o.matrixWorld)
     o.removeFromParent()
     return g
   })
   const m=material.clone()
   m.color.setHex(0xffffff);m.opacity=1;m.vertexColors=true
   const group=new T.Mesh(mergeGeometries(parts),m)
   group.renderOrder=renderOrder
   arch.add(group)
 }
}
