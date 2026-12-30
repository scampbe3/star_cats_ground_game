import * as T from 'three'
import {shipScale} from './plan.js'

const V=T.Vector3
const mountY=8.72,mountZ=3.24,offset=.4/shipScale
// The installed blade rolls around its upper spar. Its parent is free to
// move during assembly without overwriting the seated angle or offset.
export function fitWing(wing,side,angle=Math.PI/4){
 const hinge=new V(0,mountY,side*mountZ)
 wing.rotation.x=-side*angle
 wing.position.copy(hinge).sub(hinge.clone().applyQuaternion(wing.quaternion))
 wing.position.z+=side*offset
}

export function hinges(k){
 const start=k.scene.children.length
 const graphite=k.mat(0x1c2230),steel=k.mat(0x525465),gasket=k.mat(0x0b0e15)
 for(const side of [-1,1]){
  const z=side*(mountZ+offset)
  const journal=(x1,x2,r,m)=>k.cyl([x1,mountY,z],[x2,mountY,z],r,m,12)
  journal(-6.86,-2.41,.218,graphite)
  for(const x of [-6.17,-3.13]){
   k.beam([x+.51,mountY-.22,1.63*side],[x,mountY,z],1.02,.456,graphite)
   journal(x-.56,x+.56,.318,gasket)
   journal(x-.415,x+.415,.35,graphite)
   for(const sign of [-1,1]) journal(x+.42*sign,x+.485*sign,.342,steel)
  }
 }
 const group=new T.Group()
 group.add(...k.scene.children.slice(start))
 k.batch(group)
 return group
}

// Cross sections are in the ship's local frame. Keep the engine seats and
// spine fixed while lifting the chine and narrowing the bridge at the brow.
const stations=[[-12,1],[-8,1],[-3,1],[3,.99],[8,.82],[12,.49],[17,-.02],[21,-.18]]
const sections=[[5.2,-.42],[6.5,-.22],[7.6,.16],[8.65,.49],[9.72,.52],[10.3,.31],[11.05,-.065],[11.76,-.49],[12.26,-.735],[13,-.765]]
const at=(list,x)=>{
 let i=1
 while(i<list.length-1&&list[i][0]<x)i++
 const [lo,a]=list[i-1],[hi,b]=list[i]
 return T.MathUtils.lerp(a,b,T.MathUtils.clamp((x-lo)/(hi-lo),0,1))
}
function shape(p){
 const z=Math.abs(p.z),x=p.x,y=p.y
 const s=Math.sign(p.z),rim=T.MathUtils.clamp((z-.25)/1.65,0,1),aft=T.MathUtils.clamp((x+12)/4,0,1)
 const taper=at(stations,x),nose=T.MathUtils.clamp((x-6)/11,0,1)
 p.z+=s*rim*aft*(at(sections,y)*(1-.2*nose)+.34*(taper-1))
 p.z*=1-.495*T.MathUtils.clamp((y-12.13)/.84,0,1)
 p.y-=Math.max(0,Math.min((z-.81)*.28,(y-11.56)*.71))
 return p
}
// Cut long flat plates at each bend so that both faces of a seam meet even
// if their source triangles ran across the entire length of the fuselage.
function cut(polygon,axis,v){
 const a=[],b=[]
 let p=polygon.at(-1),x=p[axis]-v
 for(const q of polygon){
  const y=q[axis]-v
  if((x<0&&y>0)||(x>0&&y<0)){
   const t=x/(x-y),r=p.map((e,i)=>e+(q[i]-e)*t)
   r[axis]=v
   a.push(r);b.push(r)
  }
  if(y<=0)a.push(q)
  if(y>=0)b.push(q)
  p=q;x=y
 }
 if(a.length===polygon.length&&b.length===polygon.length)return [polygon]
 return [a,b].filter(f=>f.length>=3)
}
const cuts=[stations.map(a=>a[0]),[...sections.map(a=>a[0]),11.56,12.13].sort((a,b)=>a-b),[-1.9,-.81,-.25,0,.25,.81,1.9]]
// Bake the 100% study profile once per rigid hull section, in ship space.
export function taperHull(root){
 root.updateMatrixWorld(true)
 const v=new V()
 root.traverse(o=>{
  const local=o.matrixWorld.clone().invert()
  if(o.isSprite){
   const p=o.getWorldPosition(new V())
   o.position.copy(shape(p).applyMatrix4(o.parent.matrixWorld.clone().invert()))
   return
  }
  if(!o.isMesh)return
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
  const {position:p,uv,edgeSpace:e}=g.attributes
  const pos=[],st=[],creases=[]
  function emit(q){
   v.fromArray(q)
   shape(v).applyMatrix4(local)
   pos.push(v.x,v.y,v.z);st.push(q[3],q[4])
   if(e)creases.push(q[5],q[6],q[7])
  }
  for(let i=0;i<p.count;i+=3){
   const face=[]
   for(let j=i;j<i+3;j++){
    v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld)
    face.push([v.x,v.y,v.z,uv.getX(j),uv.getY(j),e?.getX(j)??1,e?.getY(j)??1,e?.getZ(j)??1])
   }
   let grid=[face]
   for(let a=0;a<3;a++){
    const coords=face.map(q=>q[a]),l=Math.min(...coords),r=Math.max(...coords)
    for(const z of cuts[a])if(l<z&&z<r)grid=grid.flatMap(poly=>cut(poly,a,z))
   }
   for(const poly of grid)for(let j=2;j<poly.length;j++){
    emit(poly[0]);emit(poly[j-1]);emit(poly[j])
   }
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  mesh.setAttribute('uv',new T.Float32BufferAttribute(st,2))
  mesh.computeVertexNormals()
  // Interpolate the authored rim distances. The new tessellation is internal.
  if(e)mesh.setAttribute('edgeSpace',new T.Float32BufferAttribute(creases,3))
  o.geometry=mesh
 })
 return root
}
