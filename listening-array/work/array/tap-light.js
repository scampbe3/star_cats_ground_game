import {contacts} from './contact-shade.js'
import {weathered} from './surfaces.js'

// Keep the service lights on these surfaces only. Fixed positions in
// building space avoid adding any lights to the outdoor forward pass.
export function tapLight(runs,{direct,lampPower},scene){
 contacts(scene,'Last Tap · contact shadows',[
   [-21.67,18.457,-211.28,1.12,.92,.89],[-22.24,18.457,-213.02,3.68,1.28,.86],
   [-19.81,18.457,-210.84,1.17,2.44,.86],[-29.02,18.457,-210.32,.73,1.26,.8],
   [-28.93,18.457,-209.12,.47,.42,.73],
   [-28.22,9.012,-206.21,1.04,.42,.75],[-24.57,9.012,-205.39,.35,1.48,.67],
   [-27.47,9.009,-198.5,2.26,3.43,.9],
   [-24.57,9.01,-190,.72,.67,.86],[-25.22,9.01,-189.91,.57,.51,.83],
   [-24.7,9.011,-190.65,.62,.33,.81,.39],[-25.49,9.01,-190.64,.22,.14,.69,-.37],
   [-24.23,9.01,-191.03,.16,.15,.65]
 ])
 for(const [mesh,group] of runs){
   if(!group.startsWith('tap')||!mesh.material.isMeshLambertMaterial)continue
   const m=mesh.material=mesh.material.clone()
   if(!mesh.name.endsWith('-prop')||group==='tapDrive'||group==='tapRotor'||group==='tapBay')
     weathered(m,mesh.name.endsWith('-iron'))
   const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
   m.customProgramCacheKey=()=>key+'-pump-house'
   m.onBeforeCompile=function(shader,renderer){
     compile.call(this,shader,renderer)
     shader.uniforms.tapDay=direct
     shader.uniforms.lampPower=lampPower
     const vary='varying vec3 tapPos;\n'
     shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\ntapPos=(modelMatrix*vec4(position,1.)).xyz;')
     shader.fragmentShader=vary+lamps+shader.fragmentShader.replace('#include <opaque_fragment>',
       light+'\n#include <opaque_fragment>')
   }
 }
}
const lamps=`
 uniform float tapDay,lampPower;
 float workLight(vec3 d,vec3 n,float range){
   float r2=dot(d,d);
   float f=max(0.,1.-r2/(range*range));
   return f*f*(.3+max(0.,dot(n,d)*inversesqrt(.03+r2)))/(1.+r2*.3);
 }
`
const light=`
 vec3 tp=tapPos;
 vec3 tn=inverseTransformDirection(normal,viewMatrix);
 vec3 basePaint=diffuseColor.rgb;
 // Keep the gauge and ladder lights on the room side of the return wall.
 float room=smoothstep(-207.,-206.55,tp.z);
 float pool=room*(1.65*workLight(vec3(-30.89,12.31,-205.94)-tp,tn,4.6)
                 +lampPower*2.38*workLight(vec3(-28.19,18.7,-205.92)-tp,tn,4.5));
 // Only the hatch extends behind the booth. Stop the ceiling light at
 // the stepped rear wall so it cannot paint a strip across the fan frame.
 float rear=tp.x< -26.7 ? -204.89 : (tp.x< -24. ? -207. : -207.2);
 float booth=step(18.44,tp.y)*step(tp.y,22.89)*step(-29.6,tp.x)*step(tp.x,-18.65)
            *step(-213.95,tp.z)*step(tp.z,rear);
 if(booth>.5){
   vec3 delta=vec3(-22.8,22.53,-211.56)-tp;
   delta.x-=clamp(delta.x,-.99,.99);
   pool+=lampPower*(4.08*workLight(delta,tn,7.8)+.18
                   +2.6*workLight(vec3(-28.19,22.58,-205.88)-tp,tn,5.));
   outgoingLight+=basePaint*vec3(.078,.11,.16)*(.95-.45*tapDay);
   // Alternating raised treads on the booth deck, fading before aliasing.
   if(abs(tp.y-18.45)<.002&&tn.y>.98){
     vec2 grid=tp.xz*7.;
     vec2 uv=fract(grid)-.5;
     float slope=2.*mod(dot(floor(grid),vec2(1.)),2.)-1.;
     float ridge=abs(uv.x+uv.y*slope)+.27*abs(uv.x-uv.y*slope);
     float detail=1.-smoothstep(.06,.4,length(fwidth(grid)));
     outgoingLight*=1.+detail*(.39*(1.-smoothstep(.11,.22,ridge))-.07);
   }
 }else if(tp.x< -21.32&&tp.x> -32.13&&tp.z> -206.57&&tp.z< -189.34&&tp.y>7.57){
   // Only sunlight bounces off the deck. The scene's sky and moon
   // already light the blades and machinery after sunset.
   float opening=1.-smoothstep(4.8,11.,length(tp.yz-vec2(16.02,-198.5)));
   float fill=.24+.64*max(.0,tn.x)+.19*max(.0,tn.y);
   outgoingLight+=basePaint*(.24+.76*opening)*vec3(.22,.42,.77)*fill*.49*tapDay;
   float edge=max(0.,dot(tn,vec3(-.32,.68,-.65)));
   outgoingLight+=basePaint*vec3(.19,.22,.26)*opening*edge*edge*tapDay;
   pool+=(.09+.14*opening)*tapDay;
 }
 outgoingLight+=(basePaint+.015)*vec3(1.,.475,.15)*pool;
`
