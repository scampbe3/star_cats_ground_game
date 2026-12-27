import * as T from 'three'
import {ground} from './heights.js'
import {random} from './highland-stone.js'
import {westFork,eastFork,craterS,homesteadS} from './wastes-land.js'
import {onPlains} from './plains-bend.js'

// Small, local bursts of dust crossing the road. The same gust picks
// grit up from the two exposed flats and winds it into a rising spiral.
export function washWind(scene,noise){
 const pos=[],phase=[],uv=[],index=[],r=random(8842)
 function puff(s,t,mode,seed,height){
   const [x,z]=onPlains(-s,t),y=ground(x,z),n=pos.length/3
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     pos.push(x,y,z)
     phase.push(mode,seed,height)
     uv.push(u,v)
   }
   index.push(n,n+1,n+2,n,n+2,n+3)
 }
 for(const [s,t] of [[1123,8],[1174,eastFork(1174)],[1199,westFork(1199)],
   [1248,3],[1296,eastFork(1296)],[1348,-30],[1398,19],[1427,-23],
   [1476,7],[1508,31],[1590,24],[1708,25],[1773,14],
   [homesteadS-136,-11],[homesteadS-35,32],[homesteadS+60,-31],[craterS-70,-53]]){
   for(let i=0;i<11;i++)puff(s+r(-2,2),t+r(-3,3),0,r(),r(.66,1.35))
 }
 for(const [s,t,h] of [[1396,16,9],[homesteadS-80,-68,14],[homesteadS+33,47,16],
   [homesteadS+105,-128,11],[craterS+14,-141,9]]){
   for(let i=0;i<68;i++)puff(s,t,1,(i+r())/68,h)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('drift',new T.Float32BufferAttribute(phase,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(index)
 const time={value:0}
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{time,grain:{value:noise}},
   vertexShader:`
    uniform float time;
    attribute vec3 drift;
    varying vec2 corner;
    varying float seed,alpha;
    void main(){
      seed=drift.y;
      corner=uv;
      vec3 p=position;
      float gust=.5+.5*sin(time*.47+position.z*.36);
      vec2 size;
      if(drift.x<.5){
        float t=fract(seed+time*.168);
        p+=vec3((t-.5)*12.,.14+t*.55,t*1.7);
        size=vec2(4.8,.86)*drift.z*(.74+.6*t);
        alpha=.145*gust*sin(3.14159*t);
      }else{
        float t=fract(seed+time*.177);
        float a=seed*161.+time*3.5+5.*t;
        float radius=(.28+1.1*t+.38*cos(seed*56.))*(1.+1.3*exp(-20.*t));
        p.xz+=radius*vec2(sin(a),cos(a));
        p.x+=2.2*sin(time*.25+position.x)+t*(2.4+.77*sin(time+4.*t));
        p.y+=t*drift.z;
        size=vec2(1.15+.65*t,1.41)*(1.+1.1*exp(-18.*t));
        alpha=.125*(.22+.78*gust)*(1.-smoothstep(.36,1.,t))*smoothstep(0.,.08,t);
      }
      vec4 v=modelViewMatrix*vec4(p,1.);
      alpha*=smoothstep(2.,7.,-v.z)*(1.-smoothstep(92.,225.,-v.z));
      v.xy+=uv*size;
      gl_Position=projectionMatrix*v;
    }`,
   fragmentShader:`
    uniform sampler2D grain;
    uniform float time;
    varying vec2 corner;
    varying float seed,alpha;
    void main(){
      vec2 p=corner*.25+vec2(seed-.032*time,seed+.018*time);
      vec2 n=texture2D(grain,p).rg;
      float density=max(0.,1.-dot(corner,corner)+.45*(n.r-.55));
      float dust=density*density*smoothstep(.26,.71,n.r+.25*n.g);
      gl_FragColor=vec4(.99,.845,.63,alpha*dust);
    }`
 })
 const dust=new T.Mesh(geometry,material)
 dust.name='Badlands · Crosswind'
 scene.add(dust)
 return (t,cam)=>{
   dust.visible=cam.position.z>760
   time.value=t
 }
}
