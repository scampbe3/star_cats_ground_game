import * as T from 'three'
import {exhaustPort} from './foil-model.js'
import {cruise} from './foil-drive.js'

// One draw for both pipes. The two pulse trains run half a beat apart.
// Give the hot gas a short rise at idle and let the slipstream flatten it.
export function makeExhaust(){
 const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(.12,.12))
 geometry.instanceCount=32
 const phase={value:0},power={value:0},flow={value:new T.Vector3()}
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{phase,power,flow,spacing:{value:exhaustPort.x}},
   vertexShader:`
     uniform float spacing,phase,power;
     uniform vec3 flow;
     varying vec2 local;
     varying float density,eddy;
     void main(){
       float side=gl_InstanceID%2==0?-1.:1.;
       float seed=float(gl_InstanceID)*13.719;
       float age=fract(phase+(float(gl_InstanceID/2)+side*.25)/16.);
       float pulse=.72+.28*sin((phase-age)*6.283+side*1.571);
       float reach=.39+.68*flow.x+.42*power+.71*flow.z;
       float drift=age*age*flow.y;
       vec3 p=vec3(side*(spacing+.09*age)+drift,age*(.32-.23*flow.x),-age*reach);
       eddy=seed+age*4.;
       p.xy+=age*.085*vec2(sin(eddy),cos(eddy*1.4));
       vec4 center=modelViewMatrix*vec4(p,1.);
       float radius=.064+age*(.205+.068*power)+.026*sin(eddy)*age;
       local=uv*2.-1.;
       center.xy+=local*radius;
       gl_Position=projectionMatrix*center;
       // Foreshortening stacks puffs behind one another in the chase view.
       float rear=abs(modelViewMatrix[2].z);
       density=(.147+.308*power+.125*flow.z)*pulse*(1.-.39*pow(rear,4.))
         *smoothstep(0.,.042,age)*(1.-smoothstep(.18,1.,age));
     }`,
   fragmentShader:`
     varying vec2 local;
     varying float density,eddy;
     void main(){
       float r=length(local)+.08*sin(local.y*8.+eddy)*cos(local.x*7.-eddy);
       float haze=1.-smoothstep(.32,.91,r);
       vec3 tint=mix(vec3(.14,.175,.20),vec3(.83,.85,.81),.5+.38*local.y+.12*sin(eddy));
       gl_FragColor=vec4(tint,haze*density);
       #include <colorspace_fragment>
     }`
 })
 const mesh=new T.Mesh(geometry,material)
 mesh.name='Twin exhaust'
 mesh.position.set(0,exhaustPort.y,exhaustPort.z)
 mesh.frustumCulled=false
 mesh.visible=false
 function reset(){
   mesh.visible=false
   power.value=phase.value=0
   flow.value.set(0,0,0)
 }
 function update(b,keys,dt,running){
   if(!running)return reset()
   mesh.visible=true
   const pace=Math.min(1,Math.abs(b.speed)/cruise)
   const throttle=!keys.Space&&!b.stop&&(!!keys.KeyW!==!!keys.KeyS)
   power.value=T.MathUtils.damp(power.value,throttle?1:0,9,dt)
   phase.value=(phase.value+dt*(1.7+pace*3.5+power.value+b.flare))%1
   flow.value.set(pace,-.076*b.slip+.12*b.turn,b.flare)
 }
 return {mesh,update,reset}
}
