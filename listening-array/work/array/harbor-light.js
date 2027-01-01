import {ticketBay} from './ticket-booth.js'
import {contacts} from './contact-shade.js'
import {weathered} from './surfaces.js'

// The fixtures here stay on inside deep recesses, even in daylight. Each
// falloff is local to its structure. Keep the harbor off the global light list.
export function harborLight(runs,day,scene){
 const {x,z}=ticketBay
 contacts(scene,'West Cut · service counter',[
   [x+.26,4.009,z-.67,.97,1.82,.64],[x+1.39,4.009,z-.58,.62,.64,.66],
   [x+2.21,4.009,z,.61,2.55,.72],[x+.38,4.009,z+1.63,.94,.52,.54],
   [x+2.315,5.155,z+1.398,.23,.2,.72],[x+2.26,5.155,z+1.04,.23,.17,.74],
   [x+2.317,5.155,z+.51,.34,.31,.56],[x+2.32,5.155,z-.711,.395,1.32,.62],
   [x-.07,5.138,z-.785,.19,.23,.67],[x+.46,5.138,z-.744,.18,.15,.53],
   [x+.19,5.138,z-1.24,.45,.44,.71],[x+.12,5.138,z-.182,.46,.5,.72]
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
   const ticket=key==='westCutTickets'
   const finish=ticket?weathered(material,mesh.name.endsWith('-iron'),4):source
   const compile=finish.onBeforeCompile,program=finish.customProgramCacheKey()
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
   // The upper bunk shelters the lower mattress from the ceiling lamp.
   // Let warm light reach the aisle, fading at the kickboards and corners.
   float inside=room*smoothstep(.02,.32,p.x);
   float bunk=smoothstep(.68,1.36,p.z)*(1.-smoothstep(1.19,1.52,p.y))*smoothstep(.42,.79,p.x);
   float skirting=(1.-smoothstep(.0,.48,p.y))*(.44+.56*smoothstep(1.1,2.21,abs(p.z)));
   float rear=smoothstep(2.55,3.4,p.x);
   float edge=.32*skirting+.16*rear+.22*bunk;
   outgoingLight*=1.-edge*inside;
   float glow=room*(.36+2.43*pool)*(1.-.59*bunk-.32*skirting-.15*rear)+1.58*bench;
   outgoingLight+=vec3(1.,.48,.15)*(diffuseColor.rgb+.014)*glow;
 }
`
// The ceiling fitting is dead. Light from the promenade falls off into
// the recess, with just a small patch of warm light under the desk shade.
const booth=`
 vec3 p=harborPos-vec3(${ticketBay.x.toFixed(2)},4.,${ticketBay.z});
 vec3 n=inverseTransformDirection(normal,viewMatrix);
 float interior=smoothstep(-.27,1.78,p.x);
 float depth=smoothstep(.37,2.64,p.x);
 float edge=smoothstep(1.15,1.68,abs(p.z));
 float ceiling=smoothstep(2.56,3.42,p.y);
 outgoingLight*=1.-interior*(.22+.29*depth+.21*ceiling+.14*edge);
 vec3 desk=vec3(.55,1.989,-.761)-p;
 float cone=length(desk.xz+vec2(-.25,.27)*desk.y);
 float task=lamp(desk,n,1.73)*smoothstep(.0,.21,desk.y)*(1.-smoothstep(.2,.49+.68*max(0.,desk.y),cone));
 float bounce=.34*lamp(vec3(.77,1.5,-.45)-p,n,3.8);
 outgoingLight+=(diffuseColor.rgb+.006)*vec3(1.,.57,.24)*(1.04*task+bounce);
 outgoingLight+=vec3(.064,.07,.081)*diffuseColor.rgb*depth*(1.-.75*edge);
 float shelf=smoothstep(2.1,2.55,p.x)*(1.-smoothstep(.17,.24,p.z))*smoothstep(1.12,1.24,p.y)*(1.-smoothstep(2.51,2.57,p.y));
 outgoingLight*=(1.-.68*shelf)*(.56+.44*smoothstep(.0,.57,abs(p.y)));
 // Salt blooms, soot and water trails at the scale of the fittings,
 // using the same wear atlas as the exposed concrete.
 vec3 flecks=texture2D(wearMap,vWear.xy/1.24).rgb;
 float grime=smoothstep(.46,.76,wear.g+.32*(flecks.g-.5)+.24*(wear.b-.5))*(1.-abs(n.y));
 grime*=.46+.54*smoothstep(1.3,1.73,abs(p.z));
 outgoingLight*=1.-grime*vec3(.46,.54,.58);
 outgoingLight*=.72+.42*(flecks.r-.38)+.22*(flecks.b-.46);
 outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.24,.65,.11))),.16);
`
// Keep the cot lantern and the reading lamp local to the dry landing.
const refuge=`
 vec3 p=harborPos;
 if(p.x>8. && p.x<15. && p.z>205. && p.z<216. && p.y>2.5 && p.y<5.2){
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   float bedside=lamp(vec3(12.94,3.79,208.5)-p,n,2.86);
   vec3 bulb=vec3(11.17,4.37,213.62)-p;
   float reading=lamp(bulb,n,2.45)*smoothstep(-.08,.43,bulb.y);
   outgoingLight+=vec3(1.,.52,.19)*(diffuseColor.rgb+.025)*(1.-.46*harborDay)*(1.76*bedside+1.54*reading);
 }
`
const lights={lantern:workshop,lanternDocks:bunker,lanternDockRoom:bunker,westCutTickets:booth,
 exchangeRefuge:refuge,exchangeDecks:refuge}
