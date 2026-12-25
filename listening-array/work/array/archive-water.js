import * as T from 'three'

// The flooded archive is a rectangular recess. Trace the reflected view
// against its four walls and roof analytically to avoid a second scene pass.
export function archiveWater(scene,weather=scene.userData){
 const time={value:0}
 const m=new T.Mesh(new T.PlaneGeometry(37.7,23.8),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{t:time},
   vertexShader:`varying vec3 wp;
   void main(){
     wp=(modelMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
   fragmentShader:`uniform float t;
   varying vec3 wp;
   #ifdef ROOF_LEAKS
   uniform vec3 drops[8];
   #endif
   float box(vec2 p,vec2 r){return 1.-smoothstep(.0,.17,max(abs(p.x)-r.x,abs(p.y)-r.y));}
   void main(){
     vec2 p=wp.xz;
     vec2 uv=p*vec2(1.83,1.25);
     float a=sin(t*1.5+uv.x*4.+sin(uv.y*3.+t*.66));
     float b=sin(t*1.23+uv.y*4.17+cos(uv.x*2.12-t*.48));
     float c=sin(uv.x*16.78+uv.y*6.79+sin(uv.y*9.5+t)+t*2.42);
     vec3 n=vec3(.012*a+.009*c,1.,.015*b+.005*c);
     #ifdef ROOF_LEAKS
     float spray=0.;
     // Only the open water below the skylight, excluding both walkways.
     if(p.x>49.&&p.x<57.&&p.y> -421.&&p.y< -417.15){
       for(int i=0;i<8;i++){
         vec2 f=p-drops[i].xy;
         float r=length(f);
         if(r>.74)continue;
         float age=fract(.81*t+drops[i].z);
         float band=r-.67*age;
         float wave=cos(band*48.)*exp(-21.*abs(band))*(1.-age);
         n.xz+=f*wave*.53;
         spray+=max(0.,wave);
       }
     }
     #endif
     n=normalize(n);
     vec3 eye=normalize(cameraPosition-wp);
     vec3 d=reflect(-eye,n);
     vec3 delta=(vec3(59.,7.,-417.)+sign(d)*vec3(18.91,6.9,11.)-wp)/(d+vec3(.000001));
     delta.y=d.y<.001?10000.:delta.y;
     float h=min(delta.x,min(delta.y,delta.z));
     vec3 q=wp+d*h;
     vec3 dark=vec3(.036,.105,.13),gold=vec3(1.,.56,.19);
     vec3 sky=mix(vec3(.42,.77,.75),vec3(1.,.89,.57),smoothstep(-.5,6.,q.y));
     vec3 refl=vec3(.19,.2,.21);
     if(h==delta.y){
       refl+=.09*step(.84,fract(q.x*.51));
       refl=mix(refl,sky,box(q.xz-vec2(51.5,-420.5),vec2(5.5,4.5)));
     }else if(h==delta.z){
       vec2 panel=abs(fract(q.xy*.98)-.5);
       refl=vec3(.085,.115,.15)+.08*step(.44,max(panel.x,panel.y));
       refl+=gold*box(vec2(fract(q.x*.153)-.5,q.y-4.),vec2(.005,.78));
       refl+=gold*exp(-45.*length(panel));
       if(q.y>6.&&q.y<6.68)refl=vec3(.53,.25,.14);
     }else if(q.x<41.){
       float u=q.z+421.;
       float edge=11.-abs(u)*mix(2.2,1.,step(0.,u))+sin(q.z*3.)*.44;
       refl=mix(refl,sky,1.-smoothstep(edge-.4,edge+.2,q.y));
       if(q.z< -420.&&q.z> -426.&&q.y<edge)refl*=.48+.4*sin(q.z*4.+q.y);
     }
     // Dark stripes reflect the walkway sill and the hanging carriage.
     vec3 s=wp+d*(8.3-wp.y)/max(d.y,.001);
     refl=mix(refl,vec3(.11,.12,.14),box(s.xz-vec2(61.,-415.),vec2(2.46,2.3))*step(8.3,q.y));
     vec3 low=wp+d*.54/max(.001,d.y);
     refl*=1.-.73*box(low.xz-vec2(59.,-423.),vec2(14.,2.16));
     float glint=pow(max(0.,sin(uv.x*19.8+a*2.1+uv.y*2.51+t)*cos(uv.y*4.2+t)),6.);
     float fres=pow(1.-abs(eye.y),3.);
     vec3 col=mix(dark+vec3(.0,.047,.032)*(1.+b*.61),refl,.53+fres*.46);
     #ifdef ROOF_LEAKS
     col+=vec3(.71,.88,.92)*spray*.59;
     #endif
     col+=glint*refl*vec3(.76,.69,.56);
     gl_FragColor=vec4(col,.79+fres*.2);
   }`
 }))
 m.position.set(58.95,.42,-417);m.rotation.x=-Math.PI/2
 m.name='Flooded Archive · ceiling and water'
 scene.add(m)
 // Sunny weather compiles a drip-free water shader and allocates no
 // particles. Both effects use the same clock and wet-roof switch.
 let rain,wet=false
 return (t,cam)=>{
   time.value=t
   const dist=Math.hypot(cam.position.x-59,cam.position.z+417)
   m.visible=dist<126
   const active=weather.raining===true||weather.residualRain===true
   if(wet!==active){
     wet=active
     if(wet){
       rain??=roofLeaks(scene,m.material.uniforms)
       m.material.defines.ROOF_LEAKS=1
     }else delete m.material.defines.ROOF_LEAKS
     m.material.needsUpdate=true
   }
   if(rain)rain.visible=wet&&m.visible
 }
}

// A drop and its impact share (x,z,phase). Neither reaches the service
// walk, landing or overhead carriage rail within the 11 x 9 m opening.
function roofLeaks(scene,uniforms){
 const a=[]
 const drops=[]
 for(let i=0;i<8;i++){
   const x=50+2*(i%4)+.19*Math.sin(4.7*i),z=(i<4?-420:-418.19)+.18*Math.cos(6.8*i)
   const phase=i*.61803%1
   drops.push(new T.Vector3(x,z,phase))
   a.push(x,phase,z,x,phase,z)
 }
 uniforms.drops={value:drops}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 g.boundingSphere=new T.Sphere(new T.Vector3(53,7,-419),8.3)
 const rain=new T.LineSegments(g,new T.ShaderMaterial({
   uniforms:{t:uniforms.t},transparent:true,depthWrite:false,
   vertexShader:`uniform float t;
    void main(){
      vec3 p=position;
      float age=fract(.81*t+p.y);
      p.y=13.61-13.19*age*age+float(gl_VertexID%2)*(.05+.21*age);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
   fragmentShader:'void main(){gl_FragColor=vec4(.84,.93,1.,.44);}'
 }))
 rain.name='Flooded Archive · roof leak'
 scene.add(rain)
 return rain
}
