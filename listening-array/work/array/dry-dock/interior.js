import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {finish,toolkit} from '../crosscut/kit.js'
import {weatherTexture} from '../coast-air.js'
import {floor} from './floor.js'
import {cave} from './cave.js'
import {pump} from './pump.js'
import {ship} from './ship.js'
import {machinery} from './machinery.js'

// Collect the small static parts into material batches before uploading to WebGL.
// Keep glass effects, weld particles, the planar reflection and moving rotor separate.
function batch(root){
 const buckets=new Map()
 root.updateMatrixWorld(true)
 const inverse=root.matrixWorld.clone().invert()
 function visit(o){
   if(o.userData.moving)return
   if(o.isMesh&&!o.material.transparent&&!o.isReflector&&o.geometry.attributes.uv&&o.geometry.attributes.normal){
     const id=o.material.uuid+':'+o.castShadow+':'+o.receiveShadow
     if(!buckets.has(id))buckets.set(id,[])
     buckets.get(id).push(o)
   }
   for(const child of o.children)visit(child)
 }
 visit(root)
 for(const parts of buckets.values()){
   if(parts.length<2)continue
   const {material,castShadow,receiveShadow}=parts[0]
   const chunks=parts.map(o=>{
     const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
     return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
   })
   const mesh=new T.Mesh(mergeGeometries(chunks,false),material)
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
 const armor=finish(weatherTexture(rand))
 // Anchor the Crosscut patina field to dock coordinates in both the preview and game.
 const fieldOrigin='vec3('+[origin.x,origin.y,origin.z+15].map(v=>v.toFixed(2)).join(',')+')'
 for(const m of Object.values(armor))if(m.isMeshPhongMaterial){
  m.customProgramCacheKey=()=>'dry-dock-armour'
  const apply=m.onBeforeCompile
  m.onBeforeCompile=s=>{
    apply(s)
    s.fragmentShader=s.fragmentShader.replace('vec3(202.,84.51,-681.)',fieldOrigin)
      .replace('#include <opaque_fragment>',`
       // The overhead lamps pick up the upper edges of the armor.
       float bevel=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),3.);
       outgoingLight+=vec3(.062,.104,.188)*bevel*smoothstep(2.,8.,p.y);
       #include <opaque_fragment>
      `)
  }
 }
 const k={scene,T,renderer,playable,origin,tick,mat,add,beam,box,cyl,glow,rand,basic,tex,flare,armor,toolkit,point}
 function point(x,y,z,col,power,reach){
  let l=new T.PointLight(col,power,reach,1.8);l.position.set(x,y,z);scene.add(l);return l
 }
 function lighting(){
  scene.add(new T.HemisphereLight(0xd9dcff,0xbf8278,.70))
  function sun(x,y,z,col,intensity,sh){
  let d=new T.DirectionalLight(col,intensity);d.position.set(x,y,z);scene.add(d,d.target)
  if(sh){
  d.castShadow=true;Object.assign(d.shadow.camera,{left:-34,right:34,top:33,bottom:-28,near:.1,far:126})
  d.shadow.camera.updateProjectionMatrix();d.shadow.mapSize.set(playable?1536:2048,playable?1536:2048);d.shadow.bias=-.00022;d.shadow.normalBias=.035}
  }
  sun(-16,44,19,0xffe8d4,1.25,true)
  sun(25,17,-28,0xa4c4ff,1.16,false)
  sun(-24,16,42,0xe2e7ff,.59,false)
  sun(3,-8,25,0xffb574,.55,false)
  for(let [x,y,z] of fixtures){
   point(x,y-1.15,z+.15,0xb9caff,46,17)
   let l=new T.SpotLight(0xffe4c9,155,25,.51,.62,1.75)
   l.position.set(x,y,z);l.target.position.set(x-6,0,z+1);scene.add(l,l.target)
   glow(x,y-.15,z,0x70bcff,7,.5)
   const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){float a=sin(v.x*3.14159);gl_FragColor=vec4(.3,.6,1.,.34*pow(a,2.)*pow(v.y,2.)*(.8+.1*sin(v.x*55.)+.06*sin(v.x*124.)));}'})
   let g=new T.PlaneGeometry(1,1),p=g.attributes.position
   for(let i=0;i<4;i++){let q=p.getY(i)+.5;p.setXYZ(i,x-11*(1-q)+p.getX(i)*(8-4.4*q),q*(y-.025),z+(1-q)*3)}
   add(g,m)
  }
  for(const [x,y,z]of [[-7.83,4.06,.55],[16.8,7.08,3.51]])point(x,y-.2,z+.45,0x66beff,6,3)
  for(const x of [-8,0,10])point(x,3.45,12.5,0xff994c,9,8)
  for(const x of [-7,7,18])point(x,8.1,7.4+x*.125,0xffa565,8,8)
  point(-14.54,7.62,4.72,0xff8526,12,5)
  point(18.48,.86,2.25,0xff761c,13,6)
 }
 const fixtures=k.fixtures=[[-4.1,14.95,1.1],[5.4,16.05,1.2],[17.15,16.92,1.87]]

  lighting();floor(k);cave(k);pump(k)
  const docked=new T.Group()
  const newPart=()=>scene.children.length
  const attach=i=>docked.add(...scene.children.slice(i))
  const hullIndex=newPart()
  ship(k)
  attach(hullIndex)
  machinery({...k,newPart,attach})
  docked.position.x=4.27
  docked.rotation.y=-.125
  scene.add(docked)

 batch(scene)
 return {...k,update(t){for(const f of tick)f(t)}}
}
