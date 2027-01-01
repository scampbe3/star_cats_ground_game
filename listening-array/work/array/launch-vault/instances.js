import * as T from 'three'

// Coalesce tiny ship details at a distance. A shared edge gets the same
// endpoints on both faces. Hulls and rack decks always write opaque depth.
function distantArmor(g){
 const {position:p,color:c}=g.attributes,grid=new Map()
 const cell=new Array(p.count)
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const key=Math.round(x*6)*65536+Math.round(y*6)*256+Math.round(z*6)
   let v=grid.get(key)
   if(!v){v={x:0,y:0,z:0,n:0};grid.set(key,v)}
   v.x+=x;v.y+=y;v.z+=z;v.n++
   cell[i]=v
 }
 const xyz=[],rgb=[]
 for(let i=0;i<p.count;i+=3){
   if(cell[i]===cell[i+1]||cell[i+1]===cell[i+2]||cell[i+2]===cell[i])continue
   for(let j=i;j<i+3;j++){
     const {x,y,z,n}=cell[j]
     xyz.push(x/n,y/n,z/n)
     rgb.push(c.getX(j),c.getY(j),c.getZ(j))
   }
 }
 const low=new T.BufferGeometry()
 low.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 low.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 low.computeVertexNormals()
 return low
}

// All parts retain a reference to their visible ship or shelf after batching.
// Empty berths contribute neither solid geometry nor ghost engine lights.
function owner(o){
 for(let p=o.parent;p;p=p.parent)if(p.userData.rackPart)return p
}

// Replace hundreds of separate light sprites with one batch of camera-facing
// quads. Depth testing still hides each flare behind its own support.
function halos(scene,lights){
 if(!lights.length)return
 const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
 const centers=[],size=[],switches=[]
 for(const o of lights){
   const a=o.matrixWorld.elements
   const part=owner(o)
   if(part)switches.push({part,i:size.length/3,gain:o.material.opacity})
   centers.push(a[12],a[13],a[14])
   size.push(o.scale.x,o.scale.y,o.material.opacity)
   o.removeFromParent()
 }
 geo.setAttribute('centerPoint',new T.InstancedBufferAttribute(new Float32Array(centers),3))
 geo.setAttribute('span',new T.InstancedBufferAttribute(new Float32Array(size),3))
 geo.instanceCount=lights.length
 const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    attribute vec3 centerPoint;
    attribute vec3 span;
    varying vec3 local;
    void main(){
      vec4 eye=viewMatrix*vec4(centerPoint,1.);
      eye.xy+=position.xy*span.xy;
      gl_Position=projectionMatrix*eye;
      local=vec3(position.xy*2.,span.z);
    }`,
   fragmentShader:`
     varying vec3 local;
     void main(){
       float gain=pow(max(0.,1.-length(local.xy)),2.3)*local.z;
       gl_FragColor=vec4(1.,.463,.11,gain);
     }`
 })
 const o=new T.Mesh(geo,m)
 o.name='Lamp halos'
 o.frustumCulled=false
 o.renderOrder=3
 scene.add(o)
 const span=geo.attributes.span
 return ()=>{
   for(const {part,i,gain} of switches){
     const alpha=part.visible?gain:0
     if(span.getZ(i)===Math.fround(alpha))continue
     span.setZ(i,alpha)
     span.needsUpdate=true
   }
 }
}

export function consolidate(scene){
 const batches=new Map(),sprites=[],dynamic=[]
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{
   if(o.isSprite){sprites.push(o);return}
   if(!o.isMesh||o.material.isShaderMaterial)return
   const m=o.material
   const key=o.geometry.id+'/'+(m.transparent&&m.map?[m.map.id,m.opacity,m.color.getHex(),m.blending].join('/'):m.id)
   if(!batches.has(key))batches.set(key,[])
   batches.get(key).push(o)
 })
 const updateLights=halos(scene,sprites)
 for(const objects of batches.values()){
   if(objects.length<2)continue
   const sample=objects[0]
   function group(geometry,material){
     const mesh=new T.InstancedMesh(geometry,material,objects.length)
     mesh.name=sample.name||sample.parent.name
     mesh.frustumCulled=false
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
     scene.add(mesh)
     return mesh
   }
   const main=group(sample.geometry,sample.material)
   let far
   if(sample.name==='Flight armor'){
     const mat=sample.material.clone()
     mat.specular.setHex(0x11121a)
     far=group(distantArmor(sample.geometry),mat)
   }
   sample.geometry.computeBoundingSphere()
   const placements=objects.map(o=>{
     const bounds=sample.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld)
     const part=owner(o)
     o.removeFromParent()
     return {matrix:o.matrixWorld,bounds,part}
   })
   dynamic.push({main,far,placements})
 }
 const frustum=new T.Frustum(),vp=new T.Matrix4()
 return cam=>{
   updateLights?.()
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   for(const {main,far,placements} of dynamic){
     main.count=0
     if(far)far.count=0
     for(const {matrix,bounds,part} of placements){
       if(part&&!part.visible)continue
       if(!frustum.intersectsSphere(bounds))continue
       const mesh=far&&cam.position.distanceToSquared(bounds.center)>45*45?far:main
       mesh.setMatrixAt(mesh.count++,matrix)
     }
     main.instanceMatrix.needsUpdate=true
     if(far)far.instanceMatrix.needsUpdate=true
   }
 }
}
