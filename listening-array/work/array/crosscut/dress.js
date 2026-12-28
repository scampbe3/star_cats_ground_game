import {gatehouse} from './gatehouse.js'
import {vestibule} from './vestibule.js'
import {visorDetail} from './visorDetail.js'
import {edges,honed} from './finish.js'
import {keelDetail} from './keelDetail.js'
import {wingDetail} from './wingDetail.js'
import {apron,sillLights} from './apron.js'
export function dress({T,mat,folds,frames,base,overhang,wall,visor,keel,toolkit,ground}){
 // Keep the solid parts of each assembly in the coordinate frame it follows.
 const banks=[],surface=new Map(),heads=[]
 const leaves=[new T.Group(),new T.Group()],keys=[new T.Group(),new T.Group()],seam=[]
 const drive={
   leaf:(pieces,side)=>leaves[side>0?1:0].add(...pieces),
   key:(pieces,side)=>keys[side>0?1:0].add(...pieces),
   signal:pieces=>{
     for(const node of pieces)seam.push([node,node.isLight?node.intensity:node.material.opacity])
   }
 }
 function attach(parent,name,fn){
   const root=new T.Group();root.name=name;parent.add(root)
   fn({...toolkit(root,mat),ground,drive,bank:(pieces,side)=>{
      const g=new T.Group();root.parent.add(g);g.add(...pieces);banks.push({g,side})
   },carriage:(pieces,y)=>{
      const group=new T.Group();root.parent.add(group);group.add(...pieces);heads.push({group,y})
   }})
   batch(root)
 }
 function batch(root,detail=true){
   root.updateWorldMatrix(true,true)
   const inverse=root.matrixWorld.clone().invert(),solids=new Map(),parts=[]
   root.traverse(node=>{
     if(!node.isMesh||node.isInstancedMesh||!node.geometry||node.material.transparent||Array.isArray(node.material))return
     const m=node.material
     if(!solids.has(m))solids.set(m,[])
     const pos=solids.get(m),src=node.geometry.attributes.position,index=node.geometry.index
     const local=new T.Matrix4().multiplyMatrices(inverse,node.matrixWorld)
     const v=new T.Vector3()
     for(let i=0;i<(index?.count||src.count);i++){
       v.fromBufferAttribute(src,index?index.getX(i):i).applyMatrix4(local)
       pos.push(v.x,v.y,v.z)
     }
     parts.push(node)
   })
   for(const o of parts){o.removeFromParent();o.geometry.dispose()}
   for(const [m,points] of solids){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(points,3))
      g.computeVertexNormals()
      if(detail&&!surface.has(m))surface.set(m,honed(m))
      if(detail&&m.isMeshPhongMaterial)edges(T,g)
      const obj=new T.Mesh(g,detail?surface.get(m):m);obj.castShadow=obj.receiveShadow=m!==mat.light&&m!==mat.white&&m!==mat.lamp
      root.add(obj)
   }
 }
 // All large plates are seated now. Merge the fixed shell before detailing.
 batch(base,false)
 wall.add(...leaves,...keys)
 attach(wall,'Crosscut · guard and release',gatehouse)
 for(const group of [...leaves,...keys])batch(group)
 const tunnel=vestibule(T,wall)
 attach(base,'Crosscut · sill and drains',apron)
 attach(visor,'Crosscut · drive',kit=>visorDetail(kit,folds))
 attach(base,'Crosscut · corner lights',kit=>sillLights(kit,wall.position.z))
 attach(wall,'Crosscut · vane casings',({poly})=>{
    for(const s of [-1,1]){
       const points=[[6.42,-.41],[9.87,-.41],[11.93,4.77],[8.52,4.77]].map(([x,y])=>[2.5+s*x,y])
       poly(points,-1.25,4.28,'dark',.05)
       // A recessed return on the inward face ties each forward vent to the wall.
       function cheek(outline,depth,m,b=.016){
           const p=poly(outline,0,depth,m,b),g=p.geometry,attr=g.attributes.position
           for(let i=0;i<attr.count;i++){
              const y=attr.getY(i)
              attr.setXYZ(i,2.5+s*(6.59+.405*y-attr.getZ(i)),y,attr.getX(i))
           }
           g.computeVertexNormals()
       }
       cheek([[-1.17,.28],[3.43,.28],[3.6,1.39],[3.25,4.62],[-1.17,4.62]],.079,'hull')
       cheek([[-.89,2.91],[2.49,2.91],[3.14,3.74],[-.89,3.74]],.108,'joint')
       for(const y of [3.09,3.38]){
           cheek([[-.82,y],[2.51,y],[2.62,y+.108],[-.82,y+.108]],.135,'iron',.009)
       }
       for(const z of [-.61,1.65]){
           cheek([[z,2.78],[z+.23,2.78],[z+.33,3.88],[z+.097,3.88]],.19,'shoulder')
           cheek([[z+.044,3.046],[z+.189,3.046],[z+.223,3.457],[z+.091,3.457]],.216,'bronze',.008)
       }
    }
 })
 attach(keel,'Underslung · supply spine',keelDetail)
 attach(overhang,'Overhang · blade drives',kit=>wingDetail(kit,frames))
 for(const {g,side} of banks){g.position.set(3.36*side,0,-5.38);batch(g)}
 for(const {group} of heads)batch(group)
 const line=new T.Group();wall.add(line)
 const rays=[]
 for(const [r,op,tint] of [[.006,1,0xffbc52],[.018,.2,0xff8a28],[.06,.065,0xff6609]]){
   const ray=new T.Mesh(new T.CylinderGeometry(r,r,4.3,8),new T.MeshBasicMaterial({color:tint,transparent:true,depthWrite:false,opacity:op,blending:T.AdditiveBlending}))
   ray.rotation.z=Math.PI*.5;ray.position.set(2.5,0,2.04)
   line.add(ray);rays.push([ray,op])
 }
 const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
 function scan(t,open=0){
    const fy=3.202-2.416*smooth(t,.24,.74)
    const amt=smooth(t,0,.215)*(1-smooth(t,.789,1))
    for(const {group,y} of heads)group.position.y=(fy-y)*amt
    const pulse=smooth(t,.217,.254)*(1-smooth(t,.74,.786))
    line.position.y=fy
    for(const [m,op] of rays){m.visible=pulse>0;m.material.opacity=pulse*op}
    // Release the shear shoes before the leaves move off the gasket and
    // retreat into their pockets. Reverse progress also seals the gate.
    const slide=smooth(open,.18,1),recess=smooth(open,.105,.245)
    for(let i=0;i<2;i++){
      const side=i?1:-1
      keys[i].position.x=side*.86*smooth(open,0,.174)
      leaves[i].position.set(side*1.69*slide,0,.237*recess)
    }
    const hot=1-smooth(open,.045,.29)
    for(const [node,value] of seam){
      if(node.isLight)node.intensity=value*(.08+.92*hot)
      else node.material.opacity=value*hot
    }
    tunnel.visible=open>.1
 }
 line.name='Crosscut · threshold scan'
 scan(0)
 return scan
}
