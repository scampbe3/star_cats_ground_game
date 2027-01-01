import {benchX,benchZ,railSeats,seatFacing} from './cable-link.js'

// Mix the sunlit and sheltered parts of the station floor without a new
// draw call per bench. The stairwell only borrows light from the sky.
export function stationShade(mesh,arena,daylight){
 const floor=mesh.name.endsWith('-floor'),shell=mesh.name.endsWith('-shell')
 if(mesh.name.endsWith('-iron'))mesh.castShadow=true
 if(!floor&&!(shell&&arena))return
 // The floor is shared with the district. The shell already has a private
 // material with the building's weathering pass attached.
 if(floor)mesh.material=mesh.material.clone()
 const m=mesh.material,previous=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+(arena?'-arena-bays':'-court-bays')
 m.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer)
   shader.uniforms.stationDay=daylight
   const v='varying vec3 stationCoord;\n'
   shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nstationCoord=position;')
   const shade=arena?`
     if(site.z>122.96 && site.z<135.6 && site.y>12.55 && site.y<17.6){
       float bay=abs(mod(site.x+13.82,4.06)-2.03);
       float back=smoothstep(123.1,130.93,site.z)*(1.-smoothstep(131.,135.6,site.z));
       float feet=(1.-smoothstep(.23,.78,abs(site.z-129.96)))*(1.-smoothstep(1.27,1.71,bay));
       outgoingLight*=1.-.29*back-.35*feet*step(site.x,6.9);
     }
     if(site.z>132. && site.z<146.25 && site.x>=5.03 && site.x<=11.9){
       // Light from the open top flight falls across the turn. Modulate
       // the reflected colour so the landing stays dark after sundown.
       float edge=site.y+.43*(site.z-140.)-.32*(site.x-10.);
       float sky=smoothstep(8.8,9.23,edge)*(1.-smoothstep(11.48,11.85,edge));
       sky*=smoothstep(8.6,10.5,site.x)*smoothstep(135.,139.,site.z);
       outgoingLight*=1.+vec3(1.15,.86,.55)*sky*stationDay;
     }
   `:`
     if(site.y>13.98 && site.z< -187.){
       float bay=min(abs(site.x-${benchX[0]}),abs(site.x-${benchX[1]}));
       float feet=(1.-smoothstep(.22,.78,abs(site.z-(${benchZ}))))*(1.-smoothstep(1.48,1.89,bay));
       float wall=smoothstep(34.14,34.95,site.x)*(1.-smoothstep(-188.57,-187.1,site.z));
       outgoingLight*=1.-.46*feet-.28*wall;
     }
     if(site.y>13.98 && site.z>= -187.){
       vec2 facing=vec2(${seatFacing});
       vec2 axis=vec2(-facing.y,facing.x);
       vec2 a=site.xz-vec2(${railSeats[0]}),b=site.xz-vec2(${railSeats[1]});
       float bay=min(abs(dot(a,axis)),abs(dot(b,axis)));
       float feet=(1.-smoothstep(.22,.78,abs(dot(a,facing))))*(1.-smoothstep(1.45,1.83,bay));
       outgoingLight*=1.-.46*feet;
     }
   `
   shader.fragmentShader=v+'uniform float stationDay;\n'+shader.fragmentShader.replace(
     '#include <opaque_fragment>','vec3 site=stationCoord;\n'+shade+'\n#include <opaque_fragment>')
 }
}
