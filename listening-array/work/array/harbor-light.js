import {contacts} from './contact-shade.js'

// The fixtures here stay on inside deep recesses, even in daylight. Each
// falloff is local to its structure. Keep the harbor off the global light list.
export function harborLight(runs,day,scene){
 contacts(scene,'Rain Gate · service counter',[
   [-97.65,4.009,-214.35,1.19,2.65,.60],[-97.63,4.009,-215.94,.95,1.07,.44],
   [-97.21,5.139,-214.08,.31,.29,.64],[-97.26,5.139,-213.17,.22,.26,.65],
   [-97.38,5.139,-214.98,.49,.69,.63]
 ])
 contacts(scene,'Docks · workshop and galley',[
   [-190.78,-12.791,-203.98,1.46,3.77,.69],[-192.12,-12.791,-206.64,1.18,.92,.72],
   [-190.33,-12.791,-201.3,.57,.75,.63],[-188,-12.791,-196.81,2.36,1.16,.74],
   [-187.04,-12.791,-199.13,1.19,1.96,.65],[-188.98,-12.791,-199.57,.54,.51,.6],
   [-188.05,-12.791,-199.57,.54,.51,.6],[-190.82,-11.421,-202.98,.58,.87,.66]
 ])
 for(const [mesh,key] of runs){
   const room=lights[key],source=mesh.material
   if(!room||!source.isMeshLambertMaterial)continue
   const material=mesh.material=source.clone()
   const compile=source.onBeforeCompile,program=source.customProgramCacheKey()
   material.customProgramCacheKey=()=>program+'-harbor-'+key
   material.onBeforeCompile=function(shader,renderer){
     compile.call(this,shader,renderer)
     shader.uniforms.harborDay=day
     const link='varying vec3 harborPos;\n'
     shader.vertexShader=link+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nharborPos=position;')
     shader.fragmentShader=link+uniforms+shader.fragmentShader.replace('#include <opaque_fragment>',
       room+'\n#include <opaque_fragment>')
   }
 }
}

const uniforms=`
 uniform float harborDay;
 float lamp(vec3 toLamp,vec3 n,float r){
   float d=dot(toLamp,toLamp);
   float edge=max(0.,1.-d/(r*r));
   return edge*edge*(.28+max(0.,dot(n,toLamp)*inversesqrt(.04+d)))/(1.+d*.43);
 }
`

// Lattice light on the woven mat. A pair of open sliding leaves breaks
// the grid, throwing a wide shaft through the center of the pattern.
const workshop=`
 vec3 p=harborPos-vec3(-171.,9.6,-204.53);
 if(p.z>-.015&&p.z<7.9&&p.y>-.01&&p.y<4.02&&abs(p.x)<6.5){
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   vec3 lantern=vec3(.5,3.21,3.91)-p;
   float pool=1.69*lamp(lantern,n,6.4)+.31+1.23*lamp(vec3(-4.6,2.33,3.1)-p,n,2.4);
   outgoingLight+=vec3(1.,.59,.31)*(diffuseColor.rgb+.014)*pool;
   vec2 hit=p.xy+vec2(.31,.66)*p.z;
   float width=hit.x<0.?.68167:.84833;
   vec2 bars=abs(fract((vec2(abs(hit.x),hit.y)-vec2(1.3,.338))/vec2(width,.675))-.5);
   float grid=1.-smoothstep(.395,.469,max(bars.x,bars.y));
   float door=1.-smoothstep(1.21,1.33,abs(hit.x));
   float light=mix(.46*grid,1.,door)*(1.-smoothstep(3.,3.18,hit.y+door*.66));
   float side=1.-smoothstep(4.9,5.38,abs(hit.x));
   float sun=harborDay*side*light*max(0.,dot(n,normalize(vec3(.31,.66,-1.))));
   outgoingLight+=vec3(1.,.64,.34)*(diffuseColor.rgb*2.1+.13)*sun;
 }
`

const bunker=`
 vec3 p=harborPos-vec3(-190.,-12.8,-198.28);
 if(p.y>=-.02&&p.y<5.7&&abs(p.z)<10.&&abs(p.x)<6.){
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   float room=smoothstep(-1.25,.13,p.x)*(1.-smoothstep(1.26,1.5,abs(p.z)))*(1.-smoothstep(2.38,2.8,p.y));
   room=max(room,step(.01,p.x)*step(abs(p.z),2.33)*step(p.y,3.01));
   float pool=lamp(vec3(1.7,2.89,0.)-p,n,5.);
   float bench=lamp(vec3(-.79,3.98,-5.72)-p,n,4.4);
   float glow=room*(.44+2.7*pool)+1.58*bench;
   outgoingLight+=vec3(1.,.48,.15)*(diffuseColor.rgb+.014)*glow;
 }
`
const booth=`
 vec3 p=harborPos-vec3(-97.26,4.,-214.31);
 vec3 n=inverseTransformDirection(normal,viewMatrix);
 float pool=lamp(vec3(-1.04,3.22,0.)-p,n,4.);
 float glow=(.24+2.28*pool)*smoothstep(-.04,.45,-p.x);
 outgoingLight+=vec3(1.,.55,.22)*(diffuseColor.rgb+.015)*glow;
`
const lights={lantern:workshop,lanternDocks:bunker,lanternDockRoom:bunker,rainTickets:booth}
