import {well,skyAxes} from './skylight.js'
import * as T from 'three'
// Use the same depth, dust, contact and bloom passes for the roof well
// and the horizontal slits in the west wall of the war room.
export function beams(renderer,scene,floorY,shutters=null,roof=well){
 let seed=555
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const {across,along}=skyAxes(roof)
 const {x,y,z,slopeX,slopeZ,width,length,spacing}=shutters||roof
 const rays=new T.Group();rays.position.set(x,shutters?y:y+.19,z);scene.add(rays)
 const uv=shutters?new T.Matrix4().set(
   -shutters.slopeY,1,0,0, -slopeZ,0,1,0, 1,0,0,0, 0,0,0,1
 ):new T.Matrix4().set(
  across[0],-across[0]*slopeX-across[1]*slopeZ,across[1],0,
  along[0],-along[0]*slopeX-along[1]*slopeZ,along[1],0,
  0,-1,0,0,
  0,0,0,1
 )
 const pts=[]
 if(shutters){
   for(let i=0;i<1100;i++){
     const d=rand()*23
     pts.push(d,(i%4-1.5)*spacing+shutters.slopeY*d+(rand()-.5)*.76,slopeZ*d+(rand()-.5)*length)
   }
 }else for(let i=0;i<290;i++){
   const depth=rand()*(y-floorY+.07), a=(i%4-1.5)*spacing+(rand()-.5)*(width+.03*depth),b=(rand()-.5)*length
   pts.push(a*across[0]+b*along[0]-depth*slopeX,-depth,a*across[1]+b*along[1]-depth*slopeZ)
 }
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),new T.PointsMaterial({size:.012,color:0xffeacb,transparent:true,depthWrite:false,opacity:.255,blending:T.AdditiveBlending}))
 rays.add(dust);rays.updateMatrixWorld(true)
 const target=new T.WebGLRenderTarget(2,2,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)})
 const post=new T.Scene(),flatCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={lit:{value:target.texture},surface:{value:target.depthTexture},from:{value:new T.Vector3()},projection:{value:new T.Matrix4()},aperture:{value:uv.multiply(rays.matrixWorld.clone().invert())},spec:{value:new T.Vector3(width,length,spacing)},power:{value:1},res:{value:new T.Vector2(2,2)}}
 const mat=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
 defines:shutters?{SIDE_LIGHT:1}:roof.shaft?{SHAFT:1}:{},
 vertexShader:`
 varying vec2 st;
 void main(){st=uv; gl_Position=vec4(position.xy,0.,1.);}
 `,fragmentShader:`
 varying vec2 st;
 uniform sampler2D lit, surface;
 uniform mat4 projection,aperture;
 uniform vec3 from;
 uniform float power; uniform vec3 spec;
 uniform vec2 res;
 float rand(vec2 v){return fract(52.982 * fract(dot(v,vec2(.06711056,.00583715))));}
 vec3 world(vec2 v){
   vec4 p=projection*vec4(v*2.-1.,texture2D(surface,v).r*2.-1.,1.);
   return p.xyz/p.w;
 }
 float contact(vec3 p,vec3 n,float r,float noise){
   float amt=0.;
   float phi=noise*6.283;
   vec2 d=vec2(cos(phi),sin(phi));
   vec2 scl=vec2(res.y/res.x,1.)*min(.25,.91/r);
   for(int i=0;i<10;i++){
     float k=(float(i)+.5)/10.;
     vec3 v=world(st+d*scl*(.019+1.12*k*k))-p;
     float ln=length(v)+.0001;
     float score=max(0.,dot(n,v)/ln-.09);
     amt+=score*(1.-smoothstep(.14,1.32,ln))*smoothstep(.003,.014,ln);
     d=mat2(-.737,.676,-.676,-.737)*d;
   }
   return 1.-min(.7,amt*.196);
 }
 void main(){
   vec4 pt=projection*vec4(st*2.-1.,texture2D(surface,st).r*2.-1.,1.);
   vec3 end=pt.xyz/pt.w, ray=end-from;
   float seg=length(ray);
   vec3 val=texture2D(lit,st).rgb;
   float noise=rand(gl_FragCoord.xy);
   vec3 n=normalize(cross(dFdx(end),dFdy(end)));
   if(dot(n,n)>.91)val*=contact(end,n,seg,noise);
   vec3 org=(aperture*vec4(from,1.)).xyz;
   vec3 dir=(aperture*vec4(ray/seg,0.)).xyz;
   vec3 inv=1./dir,bb=vec3(6.4,${shutters?'10.36,12.':'5.,'+((y-floorY)*.5+.2).toFixed(3)});
   vec3 t0=(vec3(0.,0.,bb.z)-org)*inv,dt=bb*abs(inv);
   vec3 tin=t0-dt,tout=t0+dt;
   float nearT=max(0.,max(max(tin.x,tin.y),tin.z));
   float farT=min(seg,min(min(tout.x,tout.y),tout.z));
   float v=0.;
   if(farT>nearT){
     float stepD=(farT-nearT)/24.;
     vec3 p=org+dir*(nearT+stepD*noise);
     for(int j=0;j<24;j++,p+=dir*stepD){
       float r=p.z;
       float x=abs(p.x);
       float edge=min(abs(x-.5*spec.z),abs(x-1.5*spec.z));
       float hw=.5*spec.x;
       float pen=.094+r*.056;
       float core=1.-smoothstep(hw-pen,hw+pen,edge);
       core*=1.-smoothstep(.5*spec.y-pen,.5*spec.y+pen,abs(p.y));
       float soft=exp(-1.56*edge*edge-.24*p.y*p.y);
       float spill=exp(-.12*dot(p.xy,p.xy));
       #ifdef SIDE_LIGHT
         float density=.018*core*exp(-.006*p.y*p.y)+.002*soft+.0003*spill;
         v+=stepD*density*exp(-r*.117);
       #elif defined(SHAFT)
         float density=.289*core*(1.+.25*sin(p.x*1.52+.4)-.44*p.y)*exp(-.48*p.y*p.y)+.025*soft+.011*spill;
         v+=1.22*stepD*density*exp(-r*.177);
       #else
         float density=.289*core*(1.+.25*sin(p.x*1.52+.4)-.44*p.y)*exp(-.48*p.y*p.y)+.025*soft+.009*spill;
         v+=stepD*density*exp(-r*.223);
       #endif
     }
   }
   #ifdef SHAFT
     val*=1.-.145*smoothstep(9.,19.2,length(end.xz))*(1.-smoothstep(.17,.59,val.r));
   #else
     val*=1.-.30*smoothstep(${shutters?'9.8,24.3':'5.8,14.3'},length(end.xz))*(1.-smoothstep(.17,.59,val.r));
   #endif
   val+=power*v*vec3(1.,.435,.167)*(1.-.51*pow(abs(dir.z),4.));
   #ifdef SHAFT
     // Leave the walkable levels clear. Haze accumulates towards the ore.
     float veil=smoothstep(12.18,36.7,-end.y)*(1.-exp(-max(seg-6.,0.)*.018));
     val=val*(1.-.43*veil)+vec3(.011,.009,.02)*veil;
   #endif
   vec3 sum=vec3(0.);
   vec2 gDir=vec2(.001,.999);
   for(int i=0;i<7;i++){
     float rad=(float(i)+noise)*.0044;
     vec3 glow=texture2D(lit,st+vec2(res.y/res.x,1.)*rad*gDir).rgb;
     sum+=min(max(glow-vec3(.53,.31,.14),0.),vec3(1.));
     gDir=mat2(-.737,.676,-.676,-.737)*gDir;
   }
   val+=sum*vec3(.018,.014,.012);
   // Keep detail in luminous bark and amber lights.
   vec3 hi=max(val-.39,0.);
   val=min(val,vec3(.39))+hi/(1.+hi*1.51);
   float f=1.-dot(st-.5,st-.5)*.46;
   val*=f;
   #ifdef SHAFT
     val=pow(max(val,vec3(.0001)),vec3(1.045,1.045,1.025))*vec3(1.06,1.07,1.14);
   #endif
   gl_FragColor=vec4(val,1.);
   #include <colorspace_fragment>
   gl_FragColor.rgb+=(noise-.5)*.004;
 }
 `})
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 const buffer=new T.Vector2()
 return function renderBeams(cam,draw){
   const output=renderer.getRenderTarget()
   if(output)buffer.set(output.width,output.height)
   else renderer.getDrawingBufferSize(buffer)
   if(target.width!==buffer.x||target.height!==buffer.y){
      target.setSize(buffer.x,buffer.y)
      target.samples=buffer.x*buffer.y<=(roof.shaft?2100000:1050000)?Math.min(renderer.capabilities.maxSamples,2):0
      uniforms.res.value.copy(buffer)
   }
   cam.updateMatrixWorld(true)
   uniforms.from.value.setFromMatrixPosition(cam.matrixWorld)
   uniforms.projection.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
   renderer.setRenderTarget(target)
   try{
     if(draw)draw()
     else renderer.render(scene,cam)
   }finally{renderer.setRenderTarget(output)}
   renderer.render(post,flatCam)
 }
}
