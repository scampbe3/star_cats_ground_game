import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {toolkit} from '../crosscut/kit.js'
import {edges} from '../crosscut/finish.js'
import {dockFinish} from './finishes.js'
import {cycle} from './cycle.js'
import {weatherTexture} from '../coast-air.js'
import {floor} from './floor.js'
import {hangar} from './cave.js'
import {pump} from './pump.js'
import {serviceEquipment} from './service.js'
import {assembly} from './assembly.js'
import {serviceRam} from './ram.js'
import {machinery} from './machinery.js'
import {expansion,berths} from './plan.js'

// Collect the small static parts into material batches before uploading to WebGL.
// Keep glass effects, weld particles and the moving rotor separate.
function batch(root){
 const buckets=new Map()
 root.updateMatrixWorld(true)
 const inverse=root.matrixWorld.clone().invert()
 function visit(o){
   if(o.userData.moving)return
   if(o.isMesh&&!o.material.transparent&&o.geometry.attributes.uv&&o.geometry.attributes.normal){
     const id=o.material.uuid+':'+o.castShadow+':'+o.receiveShadow
     if(!buckets.has(id))buckets.set(id,[])
     buckets.get(id).push(o)
   }
   for(const child of o.children)visit(child)
 }
 visit(root)
 for(const parts of buckets.values()){
   const {material,castShadow,receiveShadow}=parts[0]
   if(parts.length<2&&!material.userData.honed)continue
   const chunks=parts.map(o=>{
     const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
     return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
   })
   const geometry=mergeGeometries(chunks,false)
   // Measure real creases after all the panel transforms have been baked.
   if(material.userData.honed)edges(T,geometry)
   const mesh=new T.Mesh(geometry,material)
   mesh.castShadow=castShadow;mesh.receiveShadow=receiveShadow
   for(const p of parts)p.removeFromParent()
   root.add(mesh)
 }
}

export function buildInterior(scene,renderer,playable=false){
 const origin=scene.position,tick=[]
 const V=T.Vector3
 let seed=477
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function texture(){
  const w=512,c=document.createElement('canvas');c.width=c.height=w
  const ctx=c.getContext('2d'),a=ctx.createImageData(w,w),buf=new Float32Array(w*w)
  for(const [n,s] of [[8,22],[24,25],[64,28],[128,26],[512,40]]){
   let m=Float32Array.from({length:n*n},()=>s*(rand()-.5))
   for(let j=0;j<w;j++)for(let i=0;i<w;i++){
    const u=i*n/w,v=j*n/w,x=u|0,y=v|0,du=u-x,dv=v-y
    const r=y*n,t=(y+1)%n*n,z=(x+1)%n
    buf[i+j*w]+=(1-dv)*(m[r+x]*(1-du)+m[r+z]*du)+dv*(m[t+x]*(1-du)+m[t+z]*du)
   }
  }
  for(let i=0;i<w*w;i++){
  const v=216+buf[i]-(rand()<.009?80:0)
  a.data.set([v,v*.992,v*.98,255],4*i)
  }
  ctx.putImageData(a,0,0)
  for(let i=0;i<1700;i++){
   ctx.fillStyle=rand()<.5?'#07091833':'#fff4e364'
   ctx.fillRect(rand()*512,rand()*512,rand()*rand()*12+.3,rand()+.2)
  }
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
  return t
 }
 const tex=texture(),cache=new Map()
 function mat(col,metalness=.42,roughness=.55){
  const key=[col,metalness,roughness].join()
  if(!cache.has(key))cache.set(key,new T.MeshStandardMaterial({color:col,map:tex,metalness,roughness,flatShading:true,side:T.DoubleSide}))
  return cache.get(key)
 }
 function basic(color){return new T.MeshBasicMaterial({color,side:T.DoubleSide})}
 function add(g,m,x=0,y=0,z=0){
  const obj=new T.Mesh(g,m);obj.position.set(x,y,z);obj.receiveShadow=true;obj.castShadow=!m.transparent&&!m.isMeshBasicMaterial;scene.add(obj);return obj
 }
 const cube=new T.BoxGeometry(),up=new V(0,1,0)
 function box(x,y,z,w,h,d,m){
  const obj=add(cube,m,x,y,z);obj.scale.set(w,h,d);return obj
 }
 function join(o,a,b){let v=new V(...b),p=new V(...a);o.position.addVectors(v,p).multiplyScalar(.5)
  o.scale.y=v.distanceTo(p);o.quaternion.setFromUnitVectors(up,v.sub(p).normalize());return o}
 function beam(a,b,w,d,m){return join(box(0,0,0,w,1,d,m),a,b)}
 const cylCache={}
 function cyl(a,b,r,m,n=12){const g=cylCache[n]??=new T.CylinderGeometry(1,1,1,n)
  let obj=add(g,m);obj.scale.set(r,1,r);return join(obj,a,b)}
 const gradient=document.createElement('canvas');gradient.width=gradient.height=128
 const ctx=gradient.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64)
 for(let [p,a]of[[0,1],[.1,.74],[.27,.38],[.52,.115],[.75,.034],[1,0]])gr.addColorStop(p,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
 const flare=new T.CanvasTexture(gradient)
 function glow(x,y,z,color,size,opacity=.7){
  let s=new T.Sprite(new T.SpriteMaterial({map:flare,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
  s.position.set(x,y,z);s.scale.setScalar(size);scene.add(s);return s
 }
 const field=weatherTexture(rand)
 const {armor,matte,bake}=dockFinish(field,origin)
 const k={batch,armPaths:[],scene,T,renderer,playable,origin,tick,mat,add,beam,box,cyl,glow,rand,basic,flare,armor,matte,toolkit,point,field}
 function point(x,y,z,col,power,reach){
  let l=new T.PointLight(col,power,reach,1.8);l.position.set(x,y,z);scene.add(l);return l
 }
 function lighting(){
  scene.add(new T.HemisphereLight(0xd9dcff,0xbf8278,.70))
  function sun(x,y,z,col,intensity,sh){
  let d=new T.DirectionalLight(col,intensity);d.position.set(x,y,z);scene.add(d,d.target)
  if(sh){
  d.position.multiplyScalar(expansion)
  d.castShadow=true;Object.assign(d.shadow.camera,{left:-34*expansion,right:34*expansion,top:33*expansion,bottom:-28*expansion,near:.1,far:126*expansion})
  d.shadow.camera.updateProjectionMatrix();d.shadow.mapSize.set(playable?1536:2048,playable?1536:2048);d.shadow.bias=-.00022;d.shadow.normalBias=.035}
  }
  sun(-16,44,19,0xffe8d4,1.25,true)
  sun(25,17,-28,0xa4c4ff,1.16,false)
  sun(-24,16,42,0xe2e7ff,.59,false)
  sun(3,-8,25,0xffb574,.55,false)
  for(const z of [-20.4,20.4])for(const x of [-10,0,13])point(x,3.45,z,0xff994c,9,8)
  for(const {x,z,seat} of berths)point(x,seat+4.3,z+3.9,0xffb475,13,9)
  point(0,4.2,-24,0xffb074,23,12)
 }

  lighting();floor(k);hangar(k);pump(k);serviceEquipment(k)
 const press=serviceRam(k),ships=assembly(k),arms=machinery(k)
 const weldLights=k.armPaths.map(()=>point(0,0,0,0x66beff,0,3.2))
 const ramLights=[0,1].map(()=>point(0,0,0,0xff8526,10,4))
 batch(scene)
 bake(scene)
 function update(t){
   const state=cycle(t)
   ships(state);press(state,t);arms(state,t)
   for(const f of tick)f(t)
   for(const [i,path] of k.armPaths.entries()){
     const light=weldLights[i]
     light.position.copy(path.points[3]).lerp(path.points[2],.24)
     light.intensity=path.active?5+.9*Math.sin(45*t+i):0
   }
   state.presses.forEach(({x,y,z,grip},i)=>{
     ramLights[i].position.set(x+(i?1:-1),y+1,z)
     ramLights[i].intensity=4+9*grip
   })
   return state
 }
 update(0)
 return {...k,update}
}
