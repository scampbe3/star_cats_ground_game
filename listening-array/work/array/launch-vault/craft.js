// Use the game's dry dock geometry and its installed wing and hull profiles.
import {ship} from '../dry-dock/ship.js'
import {fitWing,hinges,taperHull} from '../dry-dock/airframe.js'
import {socket,ramHeight,shipScale} from '../dry-dock/plan.js'

// The two inserts in the game's dry-dock/assembly.js are separate from its hull.
function turbine(k){
 const {T,scene,armor:m,cyl,box}=k
 const start=scene.children.length,part=new T.Group()
 const disc=(x,x2,r,metal)=>cyl([-x,0,0],[-x2,0,0],r,metal,24)
 disc(-.14,.24,.55,m.joint)
 disc(.22,.36,.642,m.iron)
 disc(.355,.398,.605,m.trim)
 disc(.396,.41,.555,m.seal)
 disc(.405,.415,.498,m.light)
 disc(.414,.427,.443,m.joint)
 for(let i=0;i<18;i++){
   const a=Math.PI*i/9,c=Math.cos(a),s=Math.sin(a)
   box(-.459,c*.309,s*.309,.077,.256,.048,i%3?m.edge:m.bronze).rotation.x=a+.4
   if(i%6===0)box(-.3,c*.61,s*.61,.21,.102,.19,m.bronze).rotation.x=a
 }
 disc(.4,.5,.207,m.iron)
 disc(.497,.514,.15,m.white)
 disc(.512,.55,.111,m.light)
 part.add(...scene.children.slice(start))
 k.batch(part)
 part.name='Crosscut · turbine'
 return part
}

export function makeShip(T) {
 const scene=new T.Group(), up=new T.Vector3(0,1,0), hull=new T.Group()
 const mat=color=>new T.MeshPhongMaterial({color,side:T.DoubleSide})
 const basic=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
 const armor=Object.fromEntries('plate mantle hull iron joint seal edge bronze trim red wine'.split(' ').map(key=>[key,mat(0xbb2630)]))
 armor.white=basic(0xffda87);armor.light=basic(0xff9317)
 armor.edge.color.setHex(0xb5c2d2);armor.iron.color.setHex(0x535870)
 armor.trim.color.setHex(0xe4b678);armor.bronze.color.setHex(0xac653d)
 const cube=new T.BoxGeometry(), tubes={}
 function add(g,m,x=0,y=0,z=0){
   const part=new T.Mesh(g,m);part.position.set(x,y,z);scene.add(part);return part
 }
 function box(x,y,z,w,h,d,m){
   const part=add(cube,m,x,y,z);part.scale.set(w,h,d);return part
 }
 function join(part,a,b){
   const v=new T.Vector3(...a),w=new T.Vector3(...b)
   part.position.addVectors(v,w).multiplyScalar(.5)
   part.scale.y=v.distanceTo(w);part.quaternion.setFromUnitVectors(up,w.sub(v).normalize());return part
 }
 function cyl(a,b,r,m,n=12){
   const g=tubes[n]??=new T.CylinderGeometry(1,1,1,n)
   const part=add(g,m);part.scale.set(r,1,r);return join(part,a,b)
 }
 function beam(a,b,w,d,m){return join(box(0,0,0,w,1,d,m),a,b)}
 const k={T,scene,armor,add,mat,basic,box,beam,cyl,batch(){},glow(){}}
 ship(k,{stage:'ready'},(name,end)=>{
   const group=new T.Group().add(...scene.children.slice(0,end))
   if(name==='left'||name==='right')fitWing(group,name==='right'?1:-1)
   else if(name!=='stern') {
     taperHull(group)
     if(name==='core')group.add(hinges(k))
   }
   hull.add(group)
 })
 const engine=turbine(k)
 for(const sign of [-1,1]){
   const unit=engine.clone()
   unit.position.set(socket[0],ramHeight,sign*socket[1])
   unit.scale.setScalar(1/shipScale)
   hull.add(unit)
 }
 // Bake local poses and palette into two static draw calls. The finish
 // shaders expect the rest of the game, so the vault uses vertex colors.
 hull.updateMatrixWorld(true)
 const bounds=new T.Box3().setFromObject(hull,true)
 const center=bounds.getCenter(new T.Vector3())
 center.y=bounds.min.y
 const scale=12/(bounds.max.x-bounds.min.x)
 const bins=[{verts:[],colors:[]},{verts:[],colors:[]}]
 const v=new T.Vector3()
 hull.traverse(o=>{
   if(!o.isMesh)return
   const g=o.geometry,m=o.material,xyz=g.attributes.position
   const lit=m.isMeshBasicMaterial||m.emissiveIntensity===.63
   const {verts,colors}=bins[+lit]
   const color=m.emissiveIntensity===.63?new T.Color(0xf97a10):m.color.clone()
   if(!lit)color.multiplyScalar(1.55)
   const flip=o.matrixWorld.determinant()<0
   const count=g.index?.count??xyz.count
   for(let i=0;i<count;i++){
     const j=flip?i+2-2*(i%3):i
     v.fromBufferAttribute(xyz,g.index?g.index.getX(j):j).applyMatrix4(o.matrixWorld).sub(center).multiplyScalar(scale)
     verts.push(v.x,v.y,v.z);colors.push(color.r,color.g,color.b)
   }
 })
 const root=new T.Group();root.name='Crosscut interceptor'
 root.userData.nozzle={
  x:(socket[0]-.55/shipScale-center.x)*scale,
  y:(ramHeight-center.y)*scale,z:socket[1]*scale,
  r:.642*scale/shipScale
 }
 bins.forEach(({verts,colors},i)=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.computeVertexNormals()
   const opts={side:T.DoubleSide,vertexColors:true}
   const m=i?new T.MeshBasicMaterial(opts):new T.MeshPhongMaterial({...opts,specular:0x50536d,shininess:35,emissive:0x080812})
   const part=new T.Mesh(g,m)
   part.name=i?'Lamp inserts':'Flight armor'
   part.castShadow=part.receiveShadow=!i
   root.add(part)
 })
 return root
}
