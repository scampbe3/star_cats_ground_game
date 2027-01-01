import {hallPlanters} from './levels.js'
import {counterLamps} from './booth.js'
import {wearTexture} from '../surfaces.js'

// Use the nearest rounded rim, keeping each bed's two coordinates together.
const bedShadows=hallPlanters.map(({x,z,w,d,r})=>`
       root=min(root,length(max(abs(h.xz-vec2(${x.toFixed(3)},${z.toFixed(3)}))-vec2(${w},${d})+${r},0.))-${r});
`).join('')

// Keep light local to the live shades, clear of the broken socket.
const counterLight=counterLamps.filter(l=>!l.broken).map(({x,y,z})=>`
     lamp=(h-vec3(${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}))*vec3(.57,.74,.64);
     glow+=1.34/(1.+dot(lamp,lamp)*1.96);
`).join('')

// Project the window grid onto the interior. This is warm reflected
// light from the sea, alongside the moving direct shadows of the roof.
// In the gap over the tree the muntins disappear along with both bays.
export function shoreLight(mesh,solar){
 if(!mesh.material.isMeshLambertMaterial)return
 const m=mesh.material,compile=m.onBeforeCompile,key=m.customProgramCacheKey()
 const floorMark=mesh.name==='clockPaint-floor',paint=mesh.name==='clockPaint-shell'
 m.customProgramCacheKey=()=>key+(floorMark?'-paving-stencil':paint?'-stencil':'-shore')
 m.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   // Use the gallery's tile map, tint and joints even where the paint
   // has worn away. Both the arrow and the icon sample the same scuffs.
   if(floorMark){
     shader.uniforms.wearMap={value:wearTexture()}
     shader.fragmentShader='uniform sampler2D wearMap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float wear=texture2D(wearMap,vMapUv*.96).r;
       float grit=texture2D(wearMap,vMapUv*3.54).r;
       float pigment=.17+.71*(1.-smoothstep(.42,.68,wear+.24*(grit-.48)));
       diffuseColor.rgb*=mix(vec3(1.),vec3(.052,.19,.25),pigment);
     `)
   }
   // Same wear texture and UVs as the cast wall. Scrape the pigment
   // right back to bare concrete in the weathered patches.
   if(paint)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
     vec3 castWall=diffuseColor.rgb*vec3(.672,.59,.497);
     #include <color_fragment>
     float grit=texture2D(wearMap,vWear.xy*.59).r;
     float pigment=.12+.65*(1.-smoothstep(.40,.65,wear.r+.21*(grit-.48)));
     // The Arena sign shares this paint batch. Its recessed concrete is
     // darker than the hall and the sheltered paint has held up better.
     if(hallPoint.z>0.){
       castWall*=vec3(.72,.73,.75);
       pigment=.24+.82*pigment;
     }
     diffuseColor.rgb=mix(castWall,diffuseColor.rgb,pigment);
   `)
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
     float horizontal=abs(fract((height-2.38)/2.75+.5)-.5);
     float grid=smoothstep(.053,.086,framing)*smoothstep(.03,.069,vertical)*smoothstep(.02,.052,horizontal);
     float panes=mix(grid,1.,openBay)*smoothstep(2.39,2.54,height)*(1.-smoothstep(15.37,15.57,height));
     float beam=smoothstep(1.,1.49,run)*(1.-smoothstep(77.8,78.4,run))*smoothstep(0.,.42,reach);
     beam*=1.-step(0.5,wing)*smoothstep(53.6,54.,run)*(1.-smoothstep(60.,60.4,run))*(1.-smoothstep(10.1,10.4,height));
     beam*=1.-smoothstep(52.5,55.5,-h.z)*(1.-smoothstep(9.4,10.4,h.y));
     float side=max(0.,dot(normal,normalize(mat3(viewMatrix)*vec3(1.,.82,.345))));
     float warm=1.-smoothstep(13.07,13.6,height);
     vec3 bounce=mix(vec3(1.,.37,.08),vec3(1.,.70,.38),warm);
     float indoor=smoothstep(-21.35,-20.9,h.x)*smoothstep(.3,2.,-h.z)*smoothstep(-79.,-77.,h.z)*(1.-smoothstep(15.,16.5,h.y));
     if(h.y<1.46){
       float root=1.;
       ${bedShadows}
       float pool=smoothstep(-.04,.76,root);
       outgoingLight*=mix(.65,1.,pool)*(.56+.44*smoothstep(-21.,-16.,h.x));
     }
     // The strike beside the ticket window lets sky reach the lower
     // floor. Keep the crushed concrete dark around each cut edge.
     if(h.x>-.5 && h.z< -64. && h.z> -79.){
       vec2 r=h.xz-vec2(6.,-71.4);
       float rim=2.12+.66*smoothstep(3.,9.,h.y)+.56*smoothstep(11.,16.,h.y);
       float tear=.18*sin(4.4*r.x+2.5*r.y)+.14*sin(5.2*r.y-3.9*r.x)+.07*sin(23.*r.x+16.*r.y);
       float soot=1.-smoothstep(rim-.31,rim+2.06,length(r)+tear);
       float up=max(0.,dot(normal,mat3(viewMatrix)*vec3(0.,1.,0.)));
       float beamRadius=length(r+vec2(.135,-.16)*(16.8-h.y))+tear*.48;
       float clear=1.-smoothstep(2.,3.64,beamRadius);
       float spill=1.-smoothstep(2.7,5.92,length(r));
       outgoingLight+=shoreSun*diffuseColor.rgb*(.27*spill+clear*(.14+up*1.23))*vec3(1.,.86,.63);
       outgoingLight*=1.-soot*mix(.48,1.,smoothstep(.08,1.35,h.y))*vec3(.77,.79,.80);
       beam*=1.-soot*.86;
     }
     // The blast left a dark ring in the concrete. The landing and the
     // inside of the lift well pick up daylight through the missing roof.
     if(h.x< -11. && h.z< -55. && h.z> -72. && h.y>2.){
       float radial=length((h-vec3(-17.9,14.2,-61.1))*vec3(.84,1.,1.04));
       float scorch=1.-smoothstep(3.24,5.78,radial);
       float shaft=1.-smoothstep(3.08,6.,length(h.xz-vec2(-18.,-64.6)));
       float sky=smoothstep(9.8,13.5,h.y)*shaft;
       outgoingLight+=shoreSun*diffuseColor.rgb*sky*vec3(.31,.29,.25);
       outgoingLight*=1.-scorch*vec3(.57,.61,.63);
     }
     // Daylight reaches the loose cover and the floor through the
     // torn roof. Keep the recesses and the dead light fittings dark.
     if(h.x< -16. && h.x> -20.8 && h.z< -63.2 && h.z> -70.6 && h.y<5.2){
       vec2 offset=(h.xz-vec2(-18.48,-66.78))+vec2(-.12,-.17)*(h.y-1.46);
       float spill=1.-smoothstep(.52,1.24,length(offset*vec2(.54,.35)));
       float upFace=max(0.,dot(normal,mat3(viewMatrix)*vec3(0.,1.,0.)));
       outgoingLight+=shoreSun*diffuseColor.rgb*spill*(.095+.45*upFace)*vec3(1.,.91,.76);
     }
     outgoingLight+=indoor*shoreSun*beam*diffuseColor.rgb*(bounce*panes*(.12+1.48*side)+vec3(.20,.094,.042)*openBay);
     // Salvaged lighting over the dispatch counter and sleeping nook.
     vec3 lamp;
     vec3 mapLamp=(h-vec3(-8.95,13.65,-74.7))*vec3(.94,.64,.50);
     vec3 berth=(h-vec3(-8.65,12.35,-68.3))*vec3(.68,.55,.38);
     float glow=1.32/(1.+dot(mapLamp,mapLamp)*1.7)+1.67/(1.+dot(berth,berth)*2.4);
     ${counterLight}
     outgoingLight+=diffuseColor.rgb*vec3(1.,.51,.17)*glow*smoothstep(9.8,10.4,h.y);
     #include <opaque_fragment>
   `)
 }
}
