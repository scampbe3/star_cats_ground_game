// Project the window grid onto the interior. This is warm reflected
// light from the sea, alongside the moving direct shadows of the roof.
// In the gap over the tree the muntins disappear along with both bays.
export function shoreLight(mesh,solar){
 if(!mesh.material.isMeshLambertMaterial)return
 const m=mesh.material,compile=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'-shore'
 m.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   shader.uniforms.shoreSun=solar
   const v='varying vec3 hallPoint;\n'
   shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhallPoint=position;')
   shader.fragmentShader=v+'uniform float shoreSun;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 h=hallPoint;
     float wing=step(42.,-h.z);
     float reach=mix(4.82,10.82,wing)-h.x;
     float run=-h.z-.345*reach;
     float height=h.y+.82*reach;
     float openBay=smoothstep(21.7,22.3,run)*(1.-smoothstep(34.4,34.95,run));
     float u=mix((run-1.)/6.8,(run-42.)/6.09,wing);
     float framing=abs(fract(u+.5)-.5);
     float vertical=abs(fract(3.*u+.5)-.5);
     float horizontal=abs(fract((height-2.38)/3.52+.5)-.5);
     float grid=smoothstep(.053,.086,framing)*smoothstep(.03,.069,vertical)*smoothstep(.02,.052,horizontal);
     float panes=mix(grid,1.,openBay)*smoothstep(2.39,2.54,height)*(1.-smoothstep(18.97,19.17,height));
     float beam=smoothstep(1.,1.49,run)*(1.-smoothstep(77.8,78.4,run))*smoothstep(0.,.42,reach);
     beam*=1.-step(0.5,wing)*smoothstep(53.6,54.,run)*(1.-smoothstep(60.,60.4,run))*(1.-smoothstep(13.7,14.,height));
     beam*=1.-smoothstep(52.5,55.5,-h.z)*(1.-smoothstep(12.2,14.,h.y));
     float side=max(0.,dot(normal,normalize(mat3(viewMatrix)*vec3(1.,.82,.345))));
     float warm=1.-smoothstep(15.88,16.74,height);
     vec3 bounce=mix(vec3(1.,.37,.08),vec3(1.,.70,.38),warm);
     float indoor=smoothstep(-15.4,-14.9,h.x)*smoothstep(.3,2.,-h.z)*smoothstep(-79.,-77.,h.z)*(1.-smoothstep(18.,20.,h.y));
     float root=length((h.xz-vec2(1.47,-26.))*vec2(1.,.38));
     float pool=smoothstep(1.,2.23,root);
     float occlusion=mix(.65,1.,pool)*(.56+.44*smoothstep(-15.,-11.,h.x));
     if(h.y<1.46)outgoingLight*=occlusion;
     outgoingLight+=indoor*shoreSun*beam*diffuseColor.rgb*(bounce*panes*(.12+1.48*side)+vec3(.20,.094,.042)*openBay);
     // A warm pool beneath the raised shutter is visible after dark.
     vec3 toLamp=(h-vec3(-8.4,16.7,-60.1))*vec3(.32,.65,.88);
     outgoingLight+=vec3(1.,.53,.15)*diffuseColor.rgb*(1.55/(1.+dot(toLamp,toLamp)*1.86));
     #include <opaque_fragment>
   `)
 }
}
