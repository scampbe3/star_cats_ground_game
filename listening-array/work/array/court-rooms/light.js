import {contacts} from '../contact-shade.js'
import {weathered} from '../surfaces.js'

// Restrict local light and window spill to the residential block's
// existing material batches. Positions are in court coordinates.
export function courtLight(runs,{direct,lampPower},scene){
 const burner={value:.48}
 const shadows=[
   [32.48,14.011,-213.15,.87,1.32,.92],[32.61,14.011,-210.59,.69,1.99,.81],
   [33.23,14.012,-210.58,.33,1.01,.76,-.28],
   [30.88,4.011,-213.08,1.9,1.68,.76],[30.88,4.011,-209.93,1.72,1.42,.68],
   [5.67,13.209,-240.68,3.77,.96,.88],[8.38,13.209,-248.96,9.6,.78,.74],
   [20.17,12.811,-247.26,1.27,2.63,.88],[19.86,12.811,-245.49,.73,.91,.82],
   [20.92,12.811,-246.47,.59,.65,.62],
   [-1.8,8.011,-251.76,1.75,3.97,.94],[.66,8.011,-253.27,2.31,1.12,.89],
   [2.65,8.011,-253.27,1.66,.91,.73],
   [31,8.012,-251.66,2.15,2.3,.9],[31.55,8.011,-249.48,1.45,1.5,.81],
   [24.97,12.811,-245.42,3.53,1.01,.92],[21.91,12.811,-245.22,.77,.46,.87],
   [30.46,12.811,-246.16,1.8,1.27,.81],[30.82,12.812,-247.13,.72,.68,.82],
   [29.5,19.611,-226.48,4.2,1.82,.92],[35.95,19.611,-226.31,2.2,1.13,.93],
   [38.77,14.011,-228.53,3.7,1.45,.84],[42.99,14.011,-214.42,.94,2.36,.72],
   [42.48,14.011,-196.64,1.81,1.32,.86],
   [31.62,14.011,-204.56,.72,.64,.82],[31.66,14.011,-203.19,.91,.76,.85],
   [32.74,14.011,-203.19,.7,.63,.74],[34.3,14.011,-203.16,1.28,.52,.66],
   [29.76,17.431,-206.35,1.4,2.12,.9],[33.33,17.431,-203.9,.32,.33,.8],
   [31.75,14.009,-206.4,5.2,3.6,.55],[41.94,14.011,-215.87,2.27,6.9,.65]
 ]
 contacts(scene,'Cable Court · upper floors',shadows)
 // Fade the amber pools with their fixtures, leaving contact shadows intact.
 const pools=[]
 for(const x of [11.93,20.76])pools.push([x,8.012,-252.28,3.35,3.84,.17,0,[1,.52,.21]])
 for(const [x,y,z] of [[3.35,8,-247.64],[21.5,8,-247.64],[34.64,14,-222],[28.14,14,-200]])
   pools.push([x,y+.012,z,1.84,1.84,.055,0,[1,.43,.16]])
 contacts(scene,'Cable Court · lamp pools',pools).material.userData.lampHalo=true
 for(const [mesh,group] of runs){
   if(group!=='cableRooms'||!mesh.material.isMeshLambertMaterial)continue
   const mat=mesh.material=mesh.material.clone()
   if(!mesh.name.endsWith('-prop'))weathered(mat,mesh.name.endsWith('-iron'))
   const init=mat.onBeforeCompile,key=mat.customProgramCacheKey()
   mat.customProgramCacheKey=()=>key+'-cable-rooms'
   mat.onBeforeCompile=function(shader,renderer){
     init.call(this,shader,renderer)
     shader.uniforms.courtDay=direct
     shader.uniforms.lampPower=lampPower
     shader.uniforms.burnerHeat=burner
     const varying='varying vec3 courtPosition;\n'
     shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\ncourtPosition=position;')
     shader.fragmentShader=varying+functions+shader.fragmentShader.replace('#include <opaque_fragment>',
       tint+'\n#include <opaque_fragment>')
   }
 }
 return t=>{
   const sputter=.6+.14*Math.sin(6.8*t)+.065*Math.sin(14.3*t)
   burner.value=sputter*(1-.78*Math.max(0,Math.sin(1.56*t+.4*Math.sin(2.3*t)))**6)
 }
}
const functions=`
 uniform float courtDay,lampPower;
 uniform float burnerHeat;
 float courtBulb(vec3 origin,vec3 n,float radius){
   vec3 d=origin-courtPosition;
   float dist=dot(d,d);
   float falloff=max(0.,1.-dist/(radius*radius));
   return falloff*falloff*(.26+max(dot(n,d)*inversesqrt(dist+.04),.0))/(1.+dist*.62);
 }
 float courtBeam(float u,float pitch,float width){
   float p=abs(fract(u/pitch)-.5);
   return 1.-smoothstep(width-.07,width+.04,p);
 }
`
const tint=`
 vec3 cp=courtPosition;
 vec3 cn=inverseTransformDirection(normal,viewMatrix);
 float warm=0.,fire=0.,cool=.025,shaft=0.;
 const float porch=.68;
 if(cp.z < -236.){
   if(cp.y<(cp.x>17.?12.66:13.)){
     warm+=porch*courtBulb(vec3(3.35,11.18,-247.24),cn,4.3);
     warm+=porch*courtBulb(vec3(21.5,11.18,-247.24),cn,4.3);
     warm+=3.4*courtBulb(vec3(11.93,12.38,-252.18),cn,6.);
     warm+=3.4*courtBulb(vec3(20.76,11.93,-252.18),cn,6.);
     warm+=1.1*courtBulb(vec3(-.86,10.66,-251.63),cn,6.4);
     if(cp.x>25.){
       cool+=.095*smoothstep(25.,30.,cp.x);
       fire=(.3+1.3*burnerHeat)*courtBulb(vec3(29.36,8.7,-251.66),cn,3.8);
       // The flame is behind the slats of the boiler guard.
       if(abs(cp.x-29.79)<.003 && abs(cp.y-8.735)<.194 && abs(cp.z+251.66)<.402){
         float hot=1.-smoothstep(8.59,8.85+.12*burnerHeat,cp.y);
         outgoingLight+=vec3(1.3,.264,.026)*burnerHeat*hot;
       }
     }
   }
   warm+=2.36*courtBulb(vec3(1.64,17.98,-255.9),cn,7.3);
   warm+=2.36*courtBulb(vec3(29.8,16.72,-255.9),cn,7.);
   if(cp.y>12.76){
     warm+=1.76*courtBulb(vec3(30.59,15.05,-246.34),cn,5.55);
     float dz=(cp.x>17.?-244.37:-239.64)-cp.z;
     cool+=.154*(1.-smoothstep(0.,10.,abs(dz)))*(.36+max(cn.z,.0)+.43*max(cn.y,.0));
     float cut=cp.y+dz*.44;
     shaft=.28*courtBeam(cp.x+.44*dz,1.66,.39)*smoothstep(14.45,14.85,cut)*(1.-smoothstep(16.3,16.9,cut));
   }
 }else{
   if(cp.z< -208.2){
     if(cp.x>32.03 && cp.z> -214.66 && cp.y>13.99 && cp.y<19.2){
       vec3 railLight=vec3(33.06,16.31,-210.36);
       railLight.z+=clamp(cp.z-railLight.z,-.27,.27);
       warm+=1.09*courtBulb(railLight,cn,3.6);
       // Project the remaining rail from its surviving bolt down the wall.
       if(cp.x<32.06){
         vec2 p=vec2(-211.86-cp.z,cp.y-15.88);
         vec2 q=mat2(.958,-.286,.286,.958)*p;
         float rack=max(abs(q.x+1.235)-1.345,abs(q.y)-.074);
         float shade=.76*(1.-smoothstep(.0,.112,rack));
         warm*=1.-shade;
         outgoingLight*=1.-.42*shade;
       }
     }
     if(cp.y<19.36)warm+=porch*courtBulb(vec3(34.24,17.18,-222.),cn,4.3);
     else{
       float roof=length((cp.xz-vec2(31.45,-221.57))*vec2(.14,.124));
       cool+=.24*(1.-smoothstep(.22,1.,roof))*(.48+max(cn.y,.0));
     }
     if(cp.z> -221.){
       float wash=smoothstep(-221.,-216.,cp.z);
       cool+=.116*wash*(.36+max(-cn.x,.0)+.66*max(cn.y,.0));
       float h=cp.y+.49*(cp.x-36.);
       shaft=.62*wash*courtBeam(cp.z+cp.x*.44,1.51,.36)*smoothstep(19.56,20.09,h)*(1.-smoothstep(22.3,22.89,h));
     }
   }else{
     warm+=porch*courtBulb(vec3(27.74,17.18,-200.),cn,4.3);
     warm+=2.47*courtBulb(vec3(33.33,17.69,-203.9),cn,3.7);
     cool+=.14*(1.-smoothstep(29.,42.,cp.x))*(.28+max(-cn.x,.0)+.46*max(cn.y,.0));
     float h=cp.y+.57*(cp.x-28.6);
     shaft=.24*courtBeam(cp.z-.36*cp.x,1.61,.41)*smoothstep(17.8,18.1,h)*(1.-smoothstep(20.3,20.7,h));
   }
 }
 vec3 albedo=diffuseColor.rgb;
 outgoingLight+=(albedo+.018)*vec3(1.,.472,.147)*(warm*lampPower+fire);
 float incidence=max(dot(cn,normalize(vec3(-.69,.69,.21))),0.);
 if(cp.z< -236.&&cp.x>9.&&cp.x<14.){
   float breakZ=cp.z+.56*(13.6-cp.x);
   float opening=smoothstep(-244.4,-243.76,breakZ)*(1.-smoothstep(-242.1,-241.19,breakZ));
   cool+=.27*opening*smoothstep(9.,13.,cp.x)*smoothstep(13.15,13.23,cp.y);
 }
 outgoingLight+=albedo*vec3(.25,.46,.95)*(cool+shaft*incidence)*(1.-.72*courtDay);
`
