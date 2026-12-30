import {surveyRelief} from './relief.js'

// Clockwise from the edge facing the command landing, including the closing vertex.
export const tableOutline=(scale=1)=>[
 [-3.68,4.04],[3.68,4.04],[5.98,1.82],[5.98,-1.82],[3.68,-4.04],
 [-3.68,-4.04],[-5.98,-1.82],[-5.98,1.82],[-3.68,4.04]
].map(([x,z])=>[x*scale,z*scale])
export const inlayGap=6*.3048+.018 // include the plinth bevel

// Offset each plinth face by six feet, including the diagonal faces.
// The extra width of the mesh gives the narrow inlay antialiased edges at grazing angles.
function floorInlay(T,footprint,stepTrim){
 const vertices=[],offsets=[],triangles=[]
 const pts=footprint.map(p=>new T.Vector2(...p))
 const normal=pts.map((p,i)=>{
   const edge=pts[(i+1)%pts.length].clone().sub(p)
   return new T.Vector2(-edge.y,edge.x).normalize()
 })
 pts.forEach((p,i)=>{
   const a=normal[(i+pts.length-1)%pts.length],b=normal[i]
   const miter=a.clone().add(b).divideScalar(1+a.dot(b))
   for(const d of [-.18,.18]){
     const q=p.clone().addScaledVector(miter,inlayGap+d)
     vertices.push(q.x,.004,q.y)
     offsets.push(d)
   }
   const j=i*2,k=(j+2)%(2*pts.length)
   triangles.push(j,j+1,k,k,j+1,k+1)
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('offset',new T.Float32BufferAttribute(offsets,1))
 g.setIndex(triangles)
 const m=stepTrim.clone()
 m.transparent=true
 m.depthWrite=false
 m.forceSinglePass=true
 m.customProgramCacheKey=()=>'warTableInlay'
 m.onBeforeCompile=shader=>{
   stepTrim.onBeforeCompile(shader)
   shader.vertexShader='attribute float offset; varying float insetDist;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\ninsetDist=offset;')
   shader.fragmentShader='varying float insetDist;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float aa=max(.001,fwidth(insetDist));
     float w=.013;
     diffuseColor.a*=clamp((w-abs(insetDist))/aa+.5,0.,min(1.,2.*w/aa));
     #include <opaque_fragment>
   `)
 }
 const ring=new T.Mesh(g,m)
 ring.renderOrder=1
 return ring
}

export function projection(ctx){
 const {T,scene,kit,slab,line,shadow}=ctx
 const base=kit.root.children.length
 const yz=1.04
 const oct=tableOutline
 scene.add(floorInlay(T,oct(1.04).slice(0,-1),ctx.mat.bronze))
 for(let [s,y,h,m] of [[1.04,0,.12,'deep'],[1.024,.11,.18,'metal'],[1.006,.15,.83,'seal'],[.994,.83,1,'edge'],[.987,.997,1.02,'copper'],[.978,1.01,yz,'black']])slab(oct(s).slice(1),y,h,m,.018)
 line(oct(.976),yz+.001,.027,'bronze')
 line(oct(.95),yz+.002,.018,'ember')
 const corners=oct()
 for(let i=0;i<8;i++){
  const [x,z]=corners[i],[x1,z1]=corners[i+1]
  const L=Math.hypot(x1-x,z1-z)
  const P=new T.Group();P.position.set((x+x1)/2,0,(z+z1)/2);P.rotation.y=-Math.atan2(z1-z,x1-x);kit.root.add(P)
  function part(pts,f,d,m,r=.008){
    const p=kit.poly(pts,f,f+d,m,r);P.add(p)
  }
  const W=L/2
  part([[-W+.08,.16],[W-.08,.16],[W-.24,.85],[-W+.24,.85]],.034,.029,'wine')
  for(let side of [-1,1]){
    part([[W-.42,.12],[W+.02,.12],[W-.02,.91],[W-.31,.91]].map(([a,b])=>[side*a,b]),.023,.145,'blade',.022)
    part([[W-.38,.13],[W-.36,.13],[W-.251,.87],[W-.27,.87]].map(([a,b])=>[side*a,b]),.168,.012,'copper')
  }
  part([[-1.08,.12],[1.08,.12],[.79,.855],[-.79,.855]],.024,.19,'metal',.014)
  part([[-.83,.13],[.83,.13],[.665,.58],[-.665,.58]],.218,.036,'deep')
  part([[-.35,.61],[.35,.61],[.29,.807],[-.29,.807]],.221,.042,'seal')
  for(let q=-1;q<=1;q++)part([[q*.147-.041,.637],[q*.147+.041,.637],[q*.147+.041,.789],[q*.147-.041,.789]],.263,.025,'light')
  part([[-.012,.12],[.012,.12],[.012,.57],[-.012,.57]],.255,.017,'ember',0)
  const light=kit.flare(0,.72,.32,1.2,.58,0xff7218,.65);P.add(light)
  shadow((x+x1)*.53,0,(z+z1)*.53,L*1.85,2.55,Math.atan2(z1-z,x1-x),.75)
 }
 // Render the detailed relief once per view. Save the normals and the
 // contour's antialiasing width alongside actual scene depth. The material
 // resolves that pass on a single box, including correct depth for Rose.
 const positions=surveyRelief(ctx.overworld)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(positions,3))
 const scale=new T.Vector3(.0114,.0102,.011).divideScalar(64)
 const origin=new T.Vector3(.12,yz+.084,.11)
 const vertexShader=`
 varying vec3 p;
 uniform vec3 scaleMap,origin;
 void main(){
  p=position*scaleMap+origin;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
 const pre=new T.Scene()
 const rt=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const pass=new T.Mesh(g,new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{scaleMap:{value:scale},origin:{value:origin}},vertexShader,fragmentShader:`
  varying vec3 p;
  void main(){
   vec3 N=normalize(cross(dFdx(p),dFdy(p)));
   gl_FragColor=vec4(.5+.5*N,fwidth(p.y*10.5));
  }`}))
 pre.add(pass)
 const res=new T.Vector2(),unproject=new T.Matrix4()
 const mat=new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,uniforms:{
    shape:{value:rt.texture},surface:{value:rt.depthTexture},res:{value:res},unproject:{value:unproject},
    signal:{value:1}
  },vertexShader:`
    void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
  uniform sampler2D shape,surface;
  uniform mat4 unproject;
  uniform vec2 res;
  uniform float signal;
  float border(vec3 N,float depth,vec2 off){
    vec2 st=(gl_FragCoord.xy+off)/res;
    float z=texture2D(surface,st).x;
    if(z>=1.)return 1.;
    vec3 other=normalize(texture2D(shape,st).xyz*2.-1.);
    float dp=abs(depth-1./(unproject[2].w*(2.*z-1.)+unproject[3].w));
    return max(.67*smoothstep(.035,.7,1.-dot(N,other)),smoothstep(.036,.17,dp));
  }
  void main(){
   vec2 uv=gl_FragCoord.xy/res;
   float z=texture2D(surface,uv).x;
   if(z>=1.)discard;
   gl_FragDepth=z;
   vec4 local=unproject*vec4(uv*2.-1.,z*2.-1.,1.);
   float depth=1./local.w;
   vec3 p=local.xyz*depth;
   vec4 s=texture2D(shape,uv);
   vec3 N=normalize(s.xyz*2.-1.);
   float f=p.y-1.12;
   float bright=max(dot(N,normalize(vec3(-.6,1.,.32))),0.);
   float edge=max(max(border(N,depth,vec2(1,0)),border(N,depth,vec2(-1,0))),max(border(N,depth,vec2(0,1)),border(N,depth,vec2(0,-1))));
   float slice=f*10.5;
   float aa=max(.02,s.a);
   float iso=(1.-smoothstep(.024,.039+aa*.63,abs(fract(slice+.5)-.5)))*(1.-smoothstep(.28,.76,aa))*(1.-smoothstep(.87,.999,abs(N.y)));
   float bands=.92+.08*sin(750.*p.y);
   vec3 body=mix(vec3(.092,.004,.006),vec3(.56,.112,.023),bright)*bands;
   body+=vec3(.46,.066,.008)*pow(1.-abs(dot(N,normalize(cameraPosition-p))),3.);
   float k=max(iso*.57,edge*mix(.68,1.,smoothstep(.19,1.34,f)));
   vec3 light=body*vec3(.78,.57,.58)+vec3(2.12,.549,.076)*k*k;
   light+=vec3(.58,.111,.004)*(1.-smoothstep(.001,.022,f));
   gl_FragColor=vec4(light*signal,mix(.82,.94,k));
   #include <colorspace_fragment>
  }`})
 g.computeBoundingBox()
 const box=g.boundingBox
 box.min.multiply(scale).add(origin)
 box.max.multiply(scale).add(origin)
 box.expandByScalar(.02)
 g.boundingSphere=box.getBoundingSphere(new T.Sphere())
 const obj=new T.Mesh(new T.BoxGeometry(...box.getSize(new T.Vector3())),mat)
 obj.name='Crosscut · projected relief'
 obj.renderOrder=2 // Blend over the deck grid and filaments from either side.
 box.getCenter(obj.position)
 scene.add(obj)
 const deck=kit.mesh(new T.PlaneGeometry(11.94,7.98),new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:`
  varying vec2 coord;
  void main(){coord=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
  varying vec2 coord;
  void main(){vec2 p=coord;
   if(abs(p.x)+abs(p.y)>7.21) discard;
   vec2 f=abs(fract(p*2.+.5)-.5);
   float grid=1.-smoothstep(.002,.014,min(f.x,f.y));
   float light=exp(-.38*pow(p.y-.25*p.x,2.)-.036*p.x*p.x);
   gl_FragColor=vec4(vec3(.85,.166,.018),.078*light+grid*.033);
  }`}))
 deck.position.y=yz+.006;deck.rotation.x=-Math.PI/2;deck.receiveShadow=deck.castShadow=false
 for(let [x,z] of [[-4.91,1.67],[-3.38,-.4],[-1.4,2.43],[-.83,-.24],[.64,1.57],[1.37,-2.45],[2.88,1.61],[4.79,.54],[4.34,-1.89]]){
  const h=yz+.36+.57*(.5+.5*Math.sin(x*47.82))
  for(let j=-1;j<=1;j++){
   const m=kit.mesh(new T.BoxGeometry(.015,.065,.015),'light')
   m.position.set(x+j*.04,h,z);m.castShadow=false
  }
  const o=kit.mesh(new T.BoxGeometry(.007,h-yz,.006),new T.MeshBasicMaterial({color:0xff8a24,transparent:true,opacity:.33,depthWrite:false,blending:T.AdditiveBlending}))
  o.position.set(x,(yz+h)/2,z);o.castShadow=false
  kit.flare(x,h,z,.37,.26,0xff5912,.54)
  kit.flare(x,yz+.01,z,.35,.35,0xff7722,.47,true)
 }
 let seed=11
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const dust=[],filaments=[]
 for(let i=0;i<2000;i++){
   const n=Math.floor(r()*positions.length/9)*9
   const x=positions[n]*scale.x+origin.x,y=positions[n+1]*scale.y+origin.y,z=positions[n+2]*scale.z+origin.z
   if(i%3==0)filaments.push(x,y,z,x,yz,z)
   dust.push(x+(r()-.5)*.2,y+r()**3*.37,z+(r()-.5)*.18)
 }
 const bg=a=>new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(a,3))
 scene.add(new T.LineSegments(bg(filaments),new T.LineBasicMaterial({color:0xff7618,opacity:.062,transparent:true,depthWrite:false,blending:T.AdditiveBlending})))
 scene.add(new T.Points(bg(dust),new T.PointsMaterial({size:.009,color:0xffad55,transparent:true,opacity:.47,depthWrite:false,blending:T.AdditiveBlending})))
 scene.add(...kit.root.children.slice(base))
 scene.position.z=pass.position.z=ctx.tableZ
 const toLocal=new T.Matrix4().makeTranslation(0,0,-ctx.tableZ)
 const view=new T.Matrix4(),buffer=new T.Vector2(),frustum=new T.Frustum(),vp=new T.Matrix4()
 // Keep the signal moving even when the camera can reuse the relief pass.
 function drift(t){
  const {sin}=Math
  mat.uniforms.signal.value=1+.028*sin(17*t)+.016*sin(37*t+.7*sin(5*t))+.01*sin(59*t)
 }
 function normalPass(renderer,cam){
  const output=renderer.getRenderTarget()
  if(output)buffer.set(output.width,output.height)
  else renderer.getDrawingBufferSize(buffer)
  cam.updateMatrixWorld(true)
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  if(view.equals(vp)&&buffer.equals(res))return
  pass.updateMatrixWorld()
  if(!frustum.setFromProjectionMatrix(vp).intersectsObject(pass))return
  rt.setSize(buffer.x,buffer.y)
  renderer.setRenderTarget(rt)
  try{renderer.render(pre,cam)}
  finally{renderer.setRenderTarget(output)}
  res.copy(buffer);view.copy(vp)
  unproject.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
  unproject.premultiply(toLocal)
 }
 return {normalPass,drift}
}
