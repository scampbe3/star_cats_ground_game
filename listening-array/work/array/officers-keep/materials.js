import * as T from 'three'
import {palette} from '../temple/room.js'
import {weatherTexture} from '../coast-air.js'

// Keep the Crosscut enamel, copper and signal colours. Different finishes
// get their own lighting response even under the same amber work light.
export function keepPalette(){
 const mat=palette({projectWalls:true})
 mat.copper.emissive.setHex(0x251612)
 mat.bronze.emissive.setHex(0x793d1d)
 for(const [name,color] of Object.entries({tint:0x462422,window:0x9e5128,filament:0xed9e4d})){
   mat[name]=new T.MeshBasicMaterial({color,side:T.DoubleSide})
 }
 let seed=6083
 const grain=weatherTexture(()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const finishes={
   // Diffuse paint, reflection colour, shininess and surface treatment.
   wall:[0x4b414e,0x342838,15,'hull'],side:[0x403741,0x413744,19,'hull'],
   roof:[0x352d3b,0x2a1f28,13,'hull'],panel:[0x574b54,0x413541,23,'hull'],
   floor:[0x423945,0x483740,16,'deck'],metal:[0x59505c,0x534963,35,'satin'],
   edge:[0x70616b,0x7e6960,42,'satin'],blade:[0x463f50,0x584e63,37,'satin'],
   seal:[0x211d29,0x241f24,18,'satin'],deep:[0x15121f,0x211925,16,'satin'],
   graphite:[0x23232d,0x363645,32,'satin'],locker:[0x475563,0x607181,46,'satin'],
   case:[0x613a31,0x483327,16,'satin'],alloy:[0x958987,0xb6a497,52,'brush'],
   pad:[0x66232a,0x32181a,12,'cloth'],cloth:[0x86786a,0x171720,8,'cloth'],
   console:[0x293040,0x596578,46,'satin']
 }
 for(const [name,[color,specular,shininess,finish]] of Object.entries(finishes)){
   const m=mat[name]=new T.MeshPhongMaterial({color,specular,shininess,side:T.DoubleSide,flatShading:true})
   m.name='Keep · '+name
   m.customProgramCacheKey=()=>'keep-'+finish
   m.onBeforeCompile=shader=>{
     shader.uniforms.grain={value:grain}
     shader.vertexShader='varying vec3 station;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nstation=(modelMatrix*vec4(position,1.)).xyz;')
     shader.fragmentShader='uniform sampler2D grain; varying vec3 station;\n'+shader.fragmentShader
       .replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 dir=abs(normalize(cross(dFdx(station),dFdy(station))));
          vec2 uv=dir.y>.65 ? station.xz : dir.x>.65 ? station.zy : station.xy;
          uv+=dir.y>.65 ? station.y*.37 : (dir.x>.65 ? station.x : station.z)*.13;
          ${surface[finish]}
       `).replace('#include <opaque_fragment>',`
          float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);
          outgoingLight+=vec3(.009,.006,.008)*rim+diffuseColor.rgb*.054;
          outgoingLight*=mix(.018,1.,smoothstep(-14.,-4.7,station.y));
          #include <opaque_fragment>
       `)
   }
 }
 return mat
}

// Layer differently oriented grain in metres, with a long nonuniform drift
// across the hull. The walkable slabs already have their own joint geometry.
const surface={
 hull:`
   vec2 longUV=mat2(.79,-.61,.61,.79)*uv;
   vec2 wash=texture2D(grain,longUV*vec2(.027,.041)).rg-.5;
   vec2 rolled=texture2D(grain,uv*vec2(.275,.058)+.18*wash).rg-.5;
   vec2 scuff=texture2D(grain,mat2(.88,.47,-.47,.88)*uv*.493+wash*.061).rg-.5;
   diffuseColor.rgb*=1.+wash.x*.39+rolled.x*.224+rolled.y*.089+scuff.y*.12;
   diffuseColor.rgb+=vec3(.011,.006,.003)*smoothstep(.17,.31,scuff.x+rolled.x*.39+wash.x*.46);
   diffuseColor.rgb*=1.-.22*exp(-4.*abs(station.y));
 `,
 deck:`
   vec2 a=texture2D(grain,uv*.071).rg-.5;
   vec2 b=texture2D(grain,mat2(.81,.58,-.58,.81)*uv*.721+a*.18).rg-.5;
   diffuseColor.rgb*=.94+.29*a.x+.19*b.x+.19*b.y;
   if(dir.y<.65) diffuseColor.rgb*=.62;
 `,
 satin:`
   vec2 mill=texture2D(grain,uv*vec2(.12,.34)).rg-.5;
   diffuseColor.rgb*=1.+.072*mill.x+.09*mill.y;
 `,
 brush:`
   float brushed=texture2D(grain,uv*vec2(.065,2.72)).g;
   diffuseColor.rgb*=.85+.3*brushed;
 `,
 cloth:`
   vec2 nap=texture2D(grain,uv*2.17).gb-.5;
   diffuseColor.rgb*=1.+.24*nap.x+.14*nap.y;
 `
}
