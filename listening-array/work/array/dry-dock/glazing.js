import {shipX,roofHeight,domeCurve,glassLift} from './plan.js'

// The ship and service bay are stationary. Capture them once before the
// glass is installed and before the player or the exterior join the scene.
export function glazeDome({T,scene,renderer,add,field}){
 const probeHeight=glassLift(0)-.3
 const target=new T.WebGLCubeRenderTarget(128,{
   generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 })
 const probe=new T.CubeCamera(.1,115,target)
 probe.position.set(shipX,roofHeight+probeHeight,0).add(scene.position)
 const shadows=renderer.shadowMap.enabled
 try{
   renderer.shadowMap.enabled=false
   probe.update(renderer,scene)
 }finally{
   renderer.shadowMap.enabled=shadows
 }

 const radius=23.71
 const profile=Array.from({length:41},(_,i)=>{
   const r=i*radius/40
   return new T.Vector2(r,glassLift(r))
 })
 const pane=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{
     bay:{value:target.texture},probeHeight:{value:probeHeight},
     mottle:{value:field},cockpit:{value:new T.Color(0xe4600d)},lamp:{value:new T.Color(0xffcf67)},
     radius:{value:radius},slope:{value:-2*domeCurve}
   },
   vertexShader:`
     varying vec3 p,incident;
     void main(){
       p=position;
       vec4 world=modelMatrix*vec4(position,1.);
       incident=world.xyz-cameraPosition;
       gl_Position=projectionMatrix*viewMatrix*world;
     }`,
   fragmentShader:`
     uniform samplerCube bay;
     uniform sampler2D mottle;
     uniform vec3 cockpit,lamp;
     uniform float probeHeight,radius,slope;
     varying vec3 p,incident;
     void main(){
       vec3 eye=normalize(incident);
       vec3 n=normalize(vec3(p.x*slope,1.,p.z*slope));
       vec3 ray=reflect(eye,n);
       float grazing=1.-clamp(dot(eye,n),0.,1.);
       // Approximate the round bay by an ellipsoid for parallax. Its
       // lowest point sits at the keel, its sides at the outer walkways.
       vec3 offset=p-vec3(0.,probeHeight,0.);
       vec3 scale=vec3(1.,2.,1.);
       vec3 ro=offset*scale,rd=ray*scale;
       float a=dot(rd,rd),b=dot(ro,rd);
       float t=(sqrt(b*b+a*(38.*38.-dot(ro,ro)))-b)/a;
       vec3 reflected=textureLod(bay,offset+t*ray,1.65).rgb;
       float r=length(p.xz);
       float fresnel=.014+.036*pow(grazing,3.);
       // Project through the crown in metres, so the tint is continuous
       // across the lathe seam and stays put as the player looks around.
       vec2 uv=p.xz*.023;
       float cloud=texture2D(mottle,uv).r;
       float fleck=texture2D(mottle,mat2(2.2,1.7,-1.7,2.2)*uv+cloud*.048).r;
       float haze=texture2D(mottle,uv*14.5).r;
       float amber=smoothstep(.21,.84,dot(vec3(cloud,fleck,haze),vec3(.38,.35,.27)));
       float depth=mix(1.,.36,smoothstep(.32,1.,r/radius));
       vec3 tint=mix(cockpit,lamp,.68*amber)*mix(.108,.237,amber);
       vec3 color=tint*depth+min(reflected,vec3(.24))*fresnel;
       float u=dot(eye,normalize(vec3(.88,.36,.53)));
       color+=vec3(.021,.016,.008)*(1.-smoothstep(.0,.11,abs(u+.36)));
       gl_FragColor=vec4(color,.965+.035*grazing);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 const glazing=add(new T.LatheGeometry(profile,144),pane,shipX,roofHeight,0)
 glazing.name='Crosscut · smoked amber glass'
 glazing.receiveShadow=false
 glazing.renderOrder=-1
}
