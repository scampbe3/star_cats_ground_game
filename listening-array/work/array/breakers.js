import * as T from 'three'

// Five wave impacts at different phases. One static buffer seeds both
// ballistic spray and the much slower, turbulent cloud of mist behind it.
export function breakers(scene,rnd,field){
 const seed=[],source=[],pulse=[]
 for(const [x,z,h,w,phase] of [[49,-301.3,14.6,5.8,0],[60,-299,8.7,6,.21],
    [68,-303,11,5,.32],[45,-309,6,4.5,.81],[70,-311,5,4.8,.63]]){
   for(let j=0;j<1860;j++){
     const cloud=j<106
     source.push(x,h,z)
     seed.push(rnd(),rnd(),rnd())
     pulse.push(phase,w,cloud?rnd(.86,2.36):rnd(.029,.192))
   }
 }
 const geom=new T.BufferGeometry()
 for(const [key,data] of [['position',source],['seed',seed],['pulse',pulse]])geom.setAttribute(key,new T.Float32BufferAttribute(data,3))
 const clock={value:0},shader=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{clock,field:{value:field}},
   vertexShader:`
   uniform float clock;
   attribute vec3 seed, pulse;
   varying vec3 vary;
   void main(){
     float foam=step(.55,pulse.z);
     float t=fract(clock*.385+seed.x+pulse.x);
     float crest=pow(.5+.5*cos(6.283*(seed.x-.46)),4.);
     float f=t*(1.-t)*4.;
     float lift=(.12+.88*crest)*(.24+.76*seed.y)*f;
     float r=pulse.y*(t*1.79+.11)*(1.26-seed.y*.91);
     vec3 p=vec3(position.x+cos(6.283*seed.z)*r+t*1.77,
       -14.18+position.y*lift*(1.-.19*foam),position.z+sin(6.283*seed.z)*r+1.6*t);
     vec4 v=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*v;
     gl_PointSize=clamp(pulse.z*(1.02+.34*t)*880./max(1.,-v.z),1.1,145.);
     vary=vec3((1.-smoothstep(.41,1.,t))*mix(.98,.243,foam),foam,seed.x+t*.12);
   }`,
   fragmentShader:`
   uniform sampler2D field;
   varying vec3 vary;
   void main(){
     vec2 uv=gl_PointCoord-.5;
     float grit=texture2D(field,uv*.42+vary.z).g;
     float mist=1.-smoothstep(.155,.51,length(uv*vec2(1.34-.34*vary.y,1.))+vary.y*(grit-.43)*.72);
     gl_FragColor=vec4(mix(vec3(.6,.895,.94),vec3(1.),grit+.25),mist*vary.x);
   }`
 })
 const obj=new T.Points(geom,shader)
 geom.boundingSphere=new T.Sphere(new T.Vector3(57,-8,-304),30)
 obj.name='Cracked Cove · breaking swell'
 scene.add(obj)
 return (t,cam)=>{clock.value=t;obj.visible=Math.hypot(cam.position.x-57,cam.position.z+304)<160}
}
