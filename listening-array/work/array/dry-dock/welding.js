import {berths,shipScale} from './plan.js'

// A pair of welds starts at the forward end of the reactor housing.
// Distances are in metres along the ship, relative to the lift centre.
const clamp=x=>Math.min(1,Math.max(0,x))
function ramp(x,a,b){
 const t=clamp((x-a)/(b-a))
 return t*t*(3-2*t)
}
export function weldSpan(build){
 const start=-3.25
 return {
   rear:start-7.65*ramp(build,.08,.54),
   front:start+14.85*clamp((build-.08)/.8),
   working:build>.08&&build<.88,done:build>=.88
 }
}

// The two overhead torches trade the forward seam at the shoulder of the
// bridge. The other head clears the plating before traversing to its start.
const contour=[[-3.25,2.96],[-.25,3.29],[1.5,3.62],[3.3,3.56],
 [8.5,3.74],[9.5,3.59],[9.75,3.52],[11.45,3.32]]
function height(x){
 for(let i=1;i<contour.length;i++){
   const [u,y]=contour[i-1],[v,h]=contour[i]
   if(x<=v)return y+(h-y)*clamp((x-u)/(v-u))
 }
 return contour.at(-1)[1]
}
export function guideTorch(tip,build,bow,sweep,bend){
 const {x,z,seat}=berths[1],{front}=weldSpan(build)
 const begin=bow?.43:.08,end=bow?.88:.43
 const approach=ramp(build,bow?.26:0,begin)
 const retreat=ramp(build,end,bow?1:.55)
 const reach=approach-retreat
 const station=bow?Math.max(3.25,front):Math.min(3.25,front)
 const home=bow?6.9:3
 const u=home+.29*sweep
 const target=u+(station-u)*reach
 const parked=build<begin?(bow?2.91:2.9):height(target)
 const lift=Math.sin(Math.PI*reach)
 tip.x=x+target
 tip.y=seat+parked+(height(station)-parked)*reach+.94*lift
 tip.z=z+(bow?1:-1)*(.8+.12*bend)*(1-.98*ramp(target,8.52,11.3))
 return lift<.085&&station<11.43
}

// Cut the old and new skins at exactly the same stations. All new geometry
// stays at its final coordinates. The weld passes over it, including the
// spars, trim and their shadows, without sliding a solid through the deck.
export function weldHull(k,root,oldParts,newParts){
 const {T}=k,center=k.origin.x+berths[1].x
 const limits=new T.Vector2(),lamps=[],triangles=[]
 const local=new T.Matrix4(),v=new T.Vector3()
 root.updateMatrixWorld(true)
 const inverse=root.matrixWorld.clone().invert()
 function bind(parts,adding){
   const cache=new Map()
   const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
   function shader(s){
     s.uniforms.weldLimits={value:limits}
     s.vertexShader='varying float station;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       station=(modelMatrix*vec4(position,1.)).x;
     `)
     s.fragmentShader='varying float station; uniform vec2 weldLimits;\n'+s.fragmentShader
       .replace('#include <clipping_planes_fragment>',`
         #include <clipping_planes_fragment>
         float weldGap=min(station-weldLimits.x,weldLimits.y-station);
         if(weldGap${adding?'<':'>='}0.) discard;
       `)
     if(adding)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       float heat=1.-smoothstep(0.,.125,weldGap);
       outgoingLight+=vec3(1.,.245,.035)*heat*heat+
         vec3(1.3,.96,.57)*(1.-smoothstep(.006,.022,weldGap));
       #include <opaque_fragment>
     `)
   }
   depth.onBeforeCompile=shader
   depth.customProgramCacheKey=()=>'dock-weld-depth-'+adding
   for(const part of parts)part.traverse(o=>{
     if(!o.isSprite&&!o.isMesh)return
     local.multiplyMatrices(inverse,o.matrixWorld)
     if(o.isSprite){
       lamps.push({o,adding,x:local.elements[12]*shipScale})
       return
     }
     const source=o.material
     if(!cache.has(source)){
       const m=source.clone()
       m.customProgramCacheKey=()=>source.customProgramCacheKey()+'-dock-weld-'+adding
       m.onBeforeCompile=(s,renderer)=>{source.onBeforeCompile(s,renderer);shader(s)}
       cache.set(source,m)
     }
     o.material=cache.get(source)
     o.customDepthMaterial=depth
     // Cache only the geometry needed for the exposed cross section.
     const {index,attributes:{position}}=o.geometry
     const n=index?index.count:position.count
     for(let i=0;i<n;i+=3){
       const face=[]
       for(let j=i;j<i+3;j++)face.push(v.fromBufferAttribute(position,index?index.getX(j):j).applyMatrix4(local).clone())
       const [a,b,c]=face
       triangles.push({face,lo:Math.min(a.x,b.x,c.x),hi:Math.max(a.x,b.x,c.x)})
     }
   })
 }
 bind(oldParts,false)
 bind(newParts,true)
 // Each intersected triangle contributes one strip from its cut edge
 // to the centreline. This closes the leading face even from the nose.
 const geometry=new T.BufferGeometry()
 const coords=new T.BufferAttribute(new Float32Array(triangles.length*2*6*3),3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',coords)
 // The exposed end shows the stacked ribs under the skin. Use the
 // same local coordinates on each strip so the bands line up at corners.
 const rib=new T.MeshBasicMaterial({color:0x292735,side:T.DoubleSide})
 rib.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 ribUV;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nribUV=position.zy;')
   s.fragmentShader='varying vec2 ribUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 grid=vec2(abs(ribUV.x)+ribUV.y*.3,ribUV.y)*vec2(1.3,2.8);
     vec2 line=abs(fract(grid)-.5);
     vec2 cut=1.-smoothstep(vec2(.02),vec2(.055)+fwidth(grid),line);
     diffuseColor.rgb*=.8+.17*cos(ribUV.y*8.);
     diffuseColor.rgb+=vec3(.12,.053,.017)*cut.x+vec3(.024,.015,.01)*cut.y;
   `)
 }
 const cap=new T.Mesh(geometry,rib)
 cap.name='Crosscut · weld faces'
 cap.frustumCulled=false
 root.add(cap)
 const p=new T.Vector3(),q=new T.Vector3()
 let count=0
 function section(x){
   for(const {face,lo,hi} of triangles){
     if(x<lo||x>=hi)continue
     let first=true
     for(let i=0;i<3;i++){
       const a=face[i],b=face[(i+1)%3]
       if((a.x>x)===(b.x>x))continue
       const point=first?p:q
       point.lerpVectors(a,b,(x-a.x)/(b.x-a.x))
       first=false
     }
     coords.setXYZ(count++,x,p.y,p.z)
     coords.setXYZ(count++,x,q.y,q.z)
     coords.setXYZ(count++,x,p.y,0)
     coords.setXYZ(count++,x,p.y,0)
     coords.setXYZ(count++,x,q.y,q.z)
     coords.setXYZ(count++,x,q.y,0)
   }
 }
 return build=>{
   const {rear,front,working,done}=weldSpan(build)
   for(const part of oldParts)part.visible=!done
   for(const part of newParts)part.visible=done||working
   // Outside the welding window the finished ship is free to turn
   // and leave the station, with no clipping plane following it.
   if(working)limits.set(center+rear,center+front)
   else limits.set(done?-1e4:1e4,done?1e4:-1e4)
   for(const {o,adding,x} of lamps)o.visible=adding===(rear<=x&&x<=front)
   cap.visible=working
   if(!working)return
   count=0
   section(rear/shipScale);section(front/shipScale)
   geometry.setDrawRange(0,count)
   coords.clearUpdateRanges()
   coords.addUpdateRange(0,count*3)
   coords.needsUpdate=true
 }
}
