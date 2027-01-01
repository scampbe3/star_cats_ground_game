import * as T from 'three'

// Cross-sections through dusty light entering the two open roof wells. Each
// sample depth-tests against the ship and structure, including the rack faces.
export function addLight(hall){
 function bundle(x0,sign,energy){
   const count=12,positions=[],uv=[]
   for(let i=0;i<count;i++){
    const slice=(i+.5)/count*2-1
    for(const [s,t] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
     const h=t*54,span=12+6*t
     positions.push(x0+slice*span-h*.615,54.16-h,sign*(h*.533+s*span))
     uv.push(s,t,slice)
    }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geo.setAttribute('ray',new T.Float32BufferAttribute(uv,3))
   const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
     attribute vec3 ray;
     varying vec3 p;
     void main(){
      p=ray;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    fragmentShader:`
     varying vec3 p;
     void main(){
      vec2 uv=abs(p.xz);
      float t=p.y;
      float core=1.-smoothstep(.43-.21*t,.81+.19*t,max(max(uv.x,uv.y),.62*(uv.x+uv.y)));
      float seam=smoothstep(.009,.095+.12*t,uv.x);
      float gate=smoothstep(.01,.064+.048*t,abs(fract(p.z*3.4)-.5));
      float shade=(.45+.55*seam)*(.21+.79*gate);
      float dust=.44+.56*pow(1.-t,5.);
      float v=core*shade*dust*(1.1-.62*t)*(.94+.06*sin(p.z*103.));
      // Stochastic rounding keeps a faint shaft neutral on eight-bit displays.
      vec3 n=fract(vec3(gl_FragCoord.xy,p.z*257.)*vec3(.1031,.103,.0973));
      n+=dot(n,n.yzx+33.33);
      float jitter=fract((n.x+n.y)*n.z);
      vec3 flux=vec3(1.,.623,.31)*v*${(energy*255/count).toFixed(7)};
      gl_FragColor=vec4(floor(flux+jitter)/255.,1.);
     }`
   })
   const beam=new T.Mesh(geo,m)
   beam.renderOrder=5
   hall.add(beam)
 }
 bundle(92,-1,.61)
 bundle(151.2,-1,.23)
 const dust=[],lights=[]
 let seed=55378
 const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<1650;i++){
   const height=rand()*49+3,d=54-height
   dust.push(92-d*.615+rand()*17-8.5,height,-d*.533+rand()*17-8.5)
   lights.push(rand()**2)
 }
 const motes=new T.BufferGeometry()
 motes.setAttribute('position',new T.Float32BufferAttribute(dust,3))
 motes.setAttribute('lit',new T.Float32BufferAttribute(lights,1))
 const clock={value:0}
 const pointMat=new T.ShaderMaterial({
   uniforms:{clock},
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   vertexShader:`attribute float lit; varying float t; uniform float clock;
    void main(){t=lit;vec3 mote=position+vec3(.35*sin(position.y+clock*.27),.58*cos(position.x+clock*.33),.29*sin(position.z+clock*.36));
     vec4 eye=modelViewMatrix*vec4(mote,1.);
     gl_Position=projectionMatrix*eye; gl_PointSize=clamp(65./max(1.,-eye.z),1.,2.7)*(.64+.76*t);}`,
   fragmentShader:`varying float t; void main(){
    gl_FragColor=vec4(1.,.76,.39,.41*t*(1.-smoothstep(0.,.5,distance(gl_PointCoord,vec2(.5)))));}`
 })
 const cloud=new T.Points(motes,pointMat)
 cloud.renderOrder=6
 hall.add(cloud)
 return t=>{clock.value=t}
}
