import * as T from 'three'
export function random(state) {
  return ()=>{ state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296 }
}
const v=(...a)=>new T.Vector3(...a)
function patina(kind) {
  const n=512, c=document.createElement('canvas')
  c.width=c.height=n
  const ctx=c.getContext('2d'), rand=random(37265)
  const canvas=kind==='cloth', sand=kind==='dust'
  ctx.fillStyle='#fff';ctx.fillRect(0,0,n,n)
  for(let j=0;j<7;j++){
    const m=4<<j, patch=document.createElement('canvas')
    patch.width=patch.height=m
    const pc=patch.getContext('2d'),a=pc.createImageData(m,m)
    for(let i=0;i<a.data.length;i+=4){
      a.data[i]=a.data[i+1]=a.data[i+2]=rand()*238
      a.data[i+3]=255
    }
    pc.putImageData(a,0,0)
    ctx.globalAlpha=(sand?.093:canvas?.055:.046)*(j<2?.45:1)
    ctx.drawImage(patch,0,0,n,n)
  }
  ctx.globalAlpha=1
  if(canvas) {
    ctx.fillStyle='rgba(20,0,0,.061)'
    for(let i=0;i<n;i+=4){ctx.fillRect(i,0,1,n);ctx.fillRect(0,i,n,1)}
  }
  if(kind==='iron'||canvas||kind==='wood'){
    for(let i=0;i<(canvas?90:175);i++){
      const x=n*rand(),y=n*rand(),s=rand()**3*(canvas?13:23)+1
      ctx.fillStyle=canvas?'rgba(42,20,5,.085)':'rgba(36,20,12,.36)'
      for(let t=0;t<13;t++)ctx.fillRect(x+s*(rand()-.5)*1.4,y+s*(rand()-.5)*1.7,rand()*s*.44,.9+rand()*s*.32)
    }
  }
  if(kind==='wood'){
    for(let i=0;i<1800;i++){
      ctx.fillStyle='rgba(47,14,3,'+rand()*.3+')'
      ctx.fillRect(n*rand(),n*rand(),rand()*1.8,rand()**2*170)
    }
  }
  const image=ctx.getImageData(0,0,n,n), pix=image.data
  for(let i=0;i<pix.length;i+=4){
    const f=pix[i]+(sand?30:canvas?25:12)+(rand()-.5)*(sand?43:17)
    pix[i]=pix[i+1]=pix[i+2]=f
  }
  ctx.putImageData(image,0,0)
  const tex=new T.CanvasTexture(c)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}
// Bake the small, irregular salvage models into a few shaded batches.
export function buildKit(group,glow){
 const batches=new Map(),palette=new Map()
 // Bucket fixtures by metre of trench. Bake their falloff once so the whole
 // line can share the same materials, independent of the scene light budget.
 const lights=new Map()
 function illuminate(p,range){
   glow(p.x,p.y,p.z)
   for(let z=Math.floor(p.z-range);z<=Math.floor(p.z+range);z++){
     if(!lights.has(z))lights.set(z,[])
     lights.get(z).push({p,range})
   }
 }
 function lampWeights(points){
   const weight=new Float32Array(points.length/3)
   for(let i=0;i<weight.length;i++){
     const x=points[3*i],y=points[3*i+1],z=points[3*i+2]
     const nearby=lights.get(Math.floor(z))
     if(!nearby||y>.38)continue
     for(const {p,range} of nearby){
       const d=Math.sqrt((x-p.x)**2+(y-p.y)**2+(z-p.z)**2)
       if(d<range)weight[i]+=(1-d/range)**2
     }
   }
   return new T.BufferAttribute(weight,1)
 }
 let detail=false
 function bake(pts,hex,key,fine=false){
   if(!batches.has(key))batches.set(key,{p:[],uv:[],i:[],near:[],c:[]})
   const batch=batches.get(key),{p,uv,c}=batch,idx=p.length/3
   const i=fine||detail?batch.near:batch.i
   if(!palette.has(hex))palette.set(hex,new T.Color(hex))
   const col=palette.get(hex)
   const n=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0]))
   const a=Math.abs(n.x),b=Math.abs(n.y),d=Math.abs(n.z)
   const dim=a>=b&&a>d?'z':'x',ord=b>=a&&b>d?'z':'y'
   const scale=key==='dust'?.165:key==='wood'?.39:key==='iron'?.47:.36
   for(const q of pts) {
     p.push(q.x,q.y,q.z)
     c.push(col.r,col.g,col.b)
     uv.push(q[dim]*scale,q[ord]*scale)
   }
   for(let j=2;j<pts.length;j++)i.push(idx,idx+j-1,idx+j)
 }
 function kit(M){
   const point=(...a)=>v(...a).applyMatrix4(M)
   const face=(points,c,m='iron')=>bake(points.map(p=>point(...p)),c,m)
   function box(x,y,z,w,h,d,c,m='iron'){
     const a=x-w/2,b=x+w/2,l=y-h/2,r=y+h/2,f=z+d/2,t=z-d/2
     const P=[[a,l,f],[b,l,f],[b,r,f],[a,r,f],[a,l,t],[b,l,t],[b,r,t],[a,r,t]].map(p=>point(...p))
     for(const poly of [[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7],[3,2,6,7],[4,5,1,0]])bake(poly.map(i=>P[i]),c,m,Math.max(w,h,d)<.19)
   }
   function rod(a,b,r,c,sides=7,m='iron'){
     const A=v(...a),B=v(...b),dir=B.clone().sub(A).normalize()
     const axis=v(0,Math.abs(dir.y)>.94?0:1,Math.abs(dir.y)>.94?1:0).cross(dir).normalize(),up=dir.clone().cross(axis)
     const low=[],high=[]
     for(let i=0;i<sides;i++){
       const t=(i+.5)*2*Math.PI/sides,p=axis.clone().multiplyScalar(Math.cos(t)*r).addScaledVector(up,r*Math.sin(t))
       low.push(p.clone().add(A).applyMatrix4(M))
       high.push(p.add(B).applyMatrix4(M))
     }
     for(let i=0;i<sides;i++){
       const j=(i+1)%sides
       bake([low[i],low[j],high[j],high[i]],c,m,r<.032)
     }
     bake(low.reverse(),c,m,r<.032);bake(high,c,m,r<.032)
   }
   function ball(x,y,z,rx,ry,rz,c,m='iron',sides=9,rings=6){
     let prev
     for(let i=0;i<=rings;i++){
       const t=(i/rings-.5)*Math.PI,s=Math.cos(t),row=[]
       for(let j=0;j<sides;j++){
         const u=j*Math.PI*2/sides
         row.push(point(x+Math.sin(u)*s*rx,y+Math.sin(t)*ry,z+Math.cos(u)*s*rz))
       }
       if(prev)for(let j=0;j<sides;j++){
         const q=(j+1)%sides
         bake(i===1?[prev[j],row[q],row[j]]:i===rings?[prev[j],prev[q],row[j]]:[prev[j],prev[q],row[q],row[j]],c,m,Math.max(rx,ry,rz)<.17)
       }
       prev=row
     }
   }
   function at(x,y,z,yaw=0,pitch=0,roll=0,scale=1){
     const local=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')).setPosition(x,y,z).scale(v(scale,scale,scale))
     return kit(M.clone().multiply(local))
   }
   const light=(x,y,z,r=2.35)=>illuminate(point(x,y,z),r)
   return {face,box,ball,rod,at,point,light}
 }
 // Store distant silhouettes first in the same index buffer. No extra
 // draws or duplicate meshes for the aerial view and far approaches.
 function finish(){
   const levels=[]
   for(const [key,batch] of batches){
     const geo=new T.BufferGeometry()
     for(const [name,data,count] of [['position',batch.p,3],['color',batch.c,3],['uv',batch.uv,2]]) {
       if(!data.every(Number.isFinite))throw Error('invalid '+key+' '+name)
       geo.setAttribute(name,new T.Float32BufferAttribute(data,count))
     }
     geo.setIndex(batch.i.concat(batch.near));geo.computeVertexNormals()
     levels.push([geo,batch.i.length])
     // Lens and screen geometry is closed. Keep its light independent of
     // the day/night tint applied to painted double-sided surfaces.
     const options={side:key==='lit'?T.FrontSide:T.DoubleSide,vertexColors:true}
     if(key!=='lit'&&key!=='plain') options.map=patina(key)
     const mat=key==='lit'?new T.MeshBasicMaterial(options):new T.MeshLambertMaterial(options)
     if(key!=='lit') {
       geo.setAttribute('lamp',lampWeights(batch.p))
       mat.onBeforeCompile=shader=>{
         shader.vertexShader='attribute float lamp; varying float warmth;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n warmth=lamp;')
         shader.fragmentShader='varying float warmth;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
           outgoingLight+=vec3(1.,.405,.102)*warmth*(.13+diffuseColor.rgb*2.4);
           #include <opaque_fragment>
         `)
       }
     }
     const mesh=new T.Mesh(geo,mat)
     mesh.castShadow=mesh.receiveShadow=key!=='lit'
     mesh.name='Dusty Plain - '+key
     group.add(mesh)
   }
   batches.clear()
   palette.clear()
   return near=>{
     for(const [geo,n] of levels)geo.setDrawRange(0,near?geo.index.count:n)
   }
 }
 return {...kit(new T.Matrix4()),finish,detail:enabled=>{detail=enabled}}
}
