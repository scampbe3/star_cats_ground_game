import {buildingForeground} from './foreground.js'
import {fadeProps} from './shoulder.js'
import {sprayMaterial} from './tree-sprays.js'
// Static geometry is assembled once. Each material gets one indexed buffer per
// visibility group. World-space UVs keep scale consistent across neighboring bays.
import * as T from 'three'
const V=(...v)=>new T.Vector3(...v)
export function fabric(scene,maps){
 const groups=new Map(),colors=new Map()
 const lit=new T.MeshBasicMaterial({vertexColors:true})
 // Hand-shaded surfaces follow the sky without sharing a tint with lamps.
 const painted=new T.MeshBasicMaterial({vertexColors:true,userData:{painted:true}})
 // Small props need their own scale of detail. Keep the six-metre
 // building maps off painted equipment, paper and soft furnishings.
 const materials={lit,painted,prop:new T.MeshLambertMaterial({vertexColors:true})}
 for(const key of ['shell','wall','floor','iron','cloth','timber']){
   materials[key]=new T.MeshLambertMaterial({map:maps[key]||null,vertexColors:true})
 }
 function tint(c){
   if(c.isColor)return c
   if(!colors.has(c))colors.set(c,new T.Color(c))
   return colors.get(c)
 }
 function mul(c,n){return tint(c).clone().multiplyScalar(n)}
 let block='structure'
 function group(key){const previous=block;block=key;return previous}
 function batch(mat){
   const key=block+'-'+mat
   if(!groups.has(key))groups.set(key,{key,mat,block,spray:mat.endsWith('Spray'),
     unlit:mat==='lit'||mat==='painted',p:[],n:[],c:[],u:[],i:[],fixture:[]})
   return groups.get(key)
 }
 function face(points,col,mat='shell',indices=null){
   // Keep window glass and lamp lenses in the existing accent draw.
   const fixture=mat==='lamp'?1:mat==='window'?2:0
   if(fixture)mat='lit'
   const b=batch(mat),k=b.p.length/3
   // Faces own their vertices. Record contiguous spans so props can share
   // the surrounding building's draw call, transforms and visibility rules.
   if(buildingForeground){
     const spans=b.foreground??=[]
     if(spans.at(-1)===k)spans[spans.length-1]+=points.length
     else spans.push(k,k+points.length)
   }
   // A whole spray uses the full texture, shaded from twig to tip. Keep
   // the same group transforms, visibility and camera fade as the trunk.
   if(b.spray){
     const color=tint(col)
     for(let j=0;j<4;j++){
       const shade=j<2?.48:1.2
       b.p.push(...points[j]);b.c.push(color.r*shade,color.g*shade,color.b*shade)
     }
     b.u.push(0,0,1,0,1,1,0,1)
     b.i.push(k,k+1,k+2,k,k+2,k+3)
     return
   }
   const [i0,i1,i2]=indices?.[0]||[0,1,2]
   const a=V(...points[i0]),n=V(...points[i1]).sub(a).cross(V(...points[i2]).sub(a)).normalize()
   // Project the cut faces of wash boulders along the dominant normal.
   // Thresholds alone can leave diagonal faces edge-on to the texture.
   const rock=(block==='plainDesert'||block==='plainMineRock')&&mat==='wall'
   const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z)
   const u=(rock?ax>=ay&&ax>=az:ax>.75)?2:0,v=(rock?ay>ax&&ay>=az:ay>.7)?2:1
   for(const q of points){
     b.p.push(...q);b.n.push(n.x,n.y,n.z)
     let color=tint(col)
     const solid=mat==='shell'||mat==='floor'||mat==='wall'
     // Sea-level docks are outside the darkened building skirting.
     const ao=solid&&!block.startsWith('lanternDock')?(.55+.45*T.MathUtils.smoothstep(q[1],-.7,2.38)):1
     if(mat==='lit')b.fixture.push(fixture)
     b.c.push(color.r*ao,color.g*ao,color.b*ao)
     if(mat==='cloth'){
       // A metre of woven fabric. Project onto the dominant plane even
       // on the bias, where a fold rolls over the side of the mattress.
       b.u.push(q[ax>ay&&ax>az?2:0],q[ay>=ax&&ay>=az?2:1])
     }else if(mat==='timber'){
       b.u.push(q[u]/2,q[v]/2)
     }else if(solid){
       const offset=(block==='hall'||block==='wings')&&Math.abs(n.z)>.92?Math.round(-q[2]/9):0
       b.u.push(q[u]/6+offset*.25,q[v]/6+offset*.5)
     }
   }
   if(indices)for(const tri of indices)b.i.push(k+tri[0],k+tri[1],k+tri[2])
   else for(let i=1;i<points.length-1;i++)b.i.push(k,k+i,k+i+1)
 }
 // Only coincident, overlapping, outward-facing rectangles need a
 // reveal. Preserve the clean shared edge between neighbouring slabs.
 // This is baked into the vertex buffers once; no render-order passes.
 const planes=new Map()
 function reveal(axis,s,d,u,U,v,V){
   const key=Math.round(d*1e4)*8+axis*2+(s+1)/2
   let list=planes.get(key)
   if(!list)planes.set(key,list=[])
   let layer=0
   for(const p of list){
     if(u<p.U-.0001&&U>p.u+.0001&&v<p.V-.0001&&V>p.v+.0001)layer=Math.max(layer,p.layer+1)
   }
   list.push({u,U,v,V,layer})
   return d+s*layer*.0065
 }
 function slab(l,r,lo,hi,z1,z2,col,mat='shell'){
   const x=reveal(0,-1,l,lo,hi,z1,z2),X=reveal(0,1,r,lo,hi,z1,z2)
   const y=reveal(1,-1,lo,l,r,z1,z2),Y=reveal(1,1,hi,l,r,z1,z2)
   z1=reveal(2,-1,z1,l,r,lo,hi);z2=reveal(2,1,z2,l,r,lo,hi)
   l=x;r=X;lo=y;hi=Y
   const a=[l,lo,z1],b=[r,lo,z1],c=[r,hi,z1],d=[l,hi,z1],e=[l,lo,z2],f=[r,lo,z2],g=[r,hi,z2],h=[l,hi,z2]
   face([e,f,g,h],col,mat);face([b,a,d,c],col,mat)
   face([f,b,c,g],col,mat);face([a,e,h,d],col,mat)
   face([h,g,c,d],col,mat);face([a,b,f,e],col,mat)
 }
 // Extrude a profile in the x/y plane. Normalized winding for front and back.
 function profile(points,z1,z2,col,mat='shell',shade=.78){
   let q=points.map(p=>new T.Vector2(...p))
   if(T.ShapeUtils.isClockWise(q))q.reverse()
   const idx=T.ShapeUtils.triangulateShape(q,[])
   const front=q.map(p=>[p.x,p.y,z2]),back=q.map(p=>[p.x,p.y,z1])
   face(front,col,mat,idx)
   face(back,col,mat,idx.map(([a,b,c])=>[c,b,a]))
   for(let j=0;j<q.length;j++){
     const k=(j+1)%q.length
     face([front[j],back[j],back[k],front[k]],mul(col,q[k].x>q[j].x?shade:1),mat)
   }
 }
 // Sweep a rectangular or cylindrical cross section along a straight span.
 function beam(p1,p2,r,c,mat='iron',sides=4,cap=r>.17){
   const p=V(...p1),q=V(...p2),along=q.clone().sub(p).normalize()
   const a=V(0,Math.abs(along.y)<.9?1:0,Math.abs(along.y)<.9?0:1).cross(along).normalize(),b=along.clone().cross(a)
   let prev,opp
   const start=[],end=[]
   for(let j=0;j<=sides;j++){
     const theta=(j+.5)*Math.PI*2/sides
     const vec=a.clone().multiplyScalar(r*Math.cos(theta)).addScaledVector(b,r*Math.sin(theta))
     const x=vec.clone().add(p).toArray(),y=vec.add(q).toArray()
     if(j)face([prev,x,y,opp],c,mat)
     if(cap&&j<sides){start.push(x);end.push(y)}
     prev=x;opp=y
   }
   if(cap){face(start.reverse(),c,mat);face(end,c,mat)}
 }
 function line(pts,r,c,mat='iron',sides=4){
   for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],r*(i%2?.987:1),c,mat,sides)
 }
 function finish({deferFade=false}={}){
   const meshes=[]
   for(const b of groups.values()){
     const geo=new T.BufferGeometry()
     for(const [name,values,n] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]]){
       if(values.length&&(name!=='normal'||!b.unlit))geo.setAttribute(name,new T.Float32BufferAttribute(values,n))
     }
     if(b.mat==='lit')geo.setAttribute('fixture',new T.Uint8BufferAttribute(b.fixture,1))
     if(b.foreground){
       const flags=new Uint8Array(b.p.length/3)
       for(let i=0;i<b.foreground.length;i+=2)flags.fill(1,b.foreground[i],b.foreground[i+1])
       geo.setAttribute('propFade',new T.BufferAttribute(flags,1))
     }
     geo.setIndex(b.i);geo.computeBoundingSphere()
     const mesh=new T.Mesh(geo,b.spray?sprayMaterial(b.mat):materials[b.mat]);mesh.name=b.key
     mesh.castShadow=!b.unlit&&b.mat!=='iron'&&b.block!=='details'
     mesh.receiveShadow=!b.unlit
     mesh.matrixAutoUpdate=false
     scene.add(mesh);meshes.push([mesh,b.block])
   }
   if(!deferFade)fadeProps(meshes)
   groups.clear();planes.clear()
   return meshes
 }
 return {face,slab,profile,beam,line,finish,group,mul}
}
