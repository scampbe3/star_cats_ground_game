import * as T from 'three'
const V=(...args)=>new T.Vector3(...args)
export function finish(field){
 const mat={}
 const tones={iron:0x554e51,bronze:0x7f4c3b,rub:0x885340,pipe:0x252327,slate:0x625c5e,oak:0x462a29,glass:0x100e12,seal:0x18181d,edge:0x9a8280,mantle:0x3e3c46,shoulder:0x3a3841,joint:0x292932,lip:0x524b49,hull:0x32303a,plate:0x474450,dark:0x1e1e26,void:0x0f0f14,trim:0xb17b52,gateWine:0x551c1d,wine:0x551c1d,red:0x77272a}
 for(const [id,value] of Object.entries(tones)){
   const m=new T.MeshPhongMaterial({color:value,specular:id==='trim'?0xb58b68:0x494450,shininess:28,side:T.DoubleSide,flatShading:true})
   m.onBeforeCompile=o=>{
     o.uniforms.weather={value:field}
     o.vertexShader='varying vec3 pMetal;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npMetal=(modelMatrix*vec4(position,1.)).xyz;')
     o.fragmentShader='uniform sampler2D weather; varying vec3 pMetal;\n'+o.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 p=pMetal-vec3(202.,84.51,-681.);
       vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))));
       vec2 plane=vec2(p.x+.39*p.z-.09*p.y,p.y+.72*p.z-.16*p.x);
       vec2 uv=(n.z>.67?p.xy:(n.y>.7?p.xz:p.zy));
       vec3 ox=texture2D(weather,uv*vec2(.087,.126)).rgb;
       vec3 grain=texture2D(weather,plane*.43).rgb;
       vec3 fine=texture2D(weather,uv*vec2(1.4,.7)).rgb;
       float patina=.47*grain.g+.4*ox.r+.13*fine.g;
       float salt=smoothstep(.582,.654,patina+.035*(grain.b-.5));
       float tint=.67+.48*ox.g+.27*(grain.g-.38)+.64*(fine.r-.46);
       diffuseColor.rgb*=tint*mix(vec3(.75,.84,1.04),vec3(1.18,1.02,.88),ox.r);
       diffuseColor.rgb+=vec3(.041,.021,.009)*salt;
       diffuseColor.rgb*=.76+.24*smoothstep(-.65,2.7,p.y);
     `).replace('#include <opaque_fragment>',`
       float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
       outgoingLight*=1.-.27*smoothstep(-3.,9.5,p.z)*(1.-smoothstep(4.2,6.,p.y));
       outgoingLight += vec3(.067,.04,.019)*edge+diffuseColor.rgb*.106;
       #include <opaque_fragment>
     `)
   }
   m.customProgramCacheKey=()=>'grotto-armour'
   mat[id]=m
 }
 mat.light=new T.MeshBasicMaterial({color:0xffb044,side:T.DoubleSide})
 mat.white=new T.MeshBasicMaterial({color:0xffefae,side:T.DoubleSide})
 return mat
}
export function glowMap(){
 const c=document.createElement('canvas');c.width=c.height=256
 const g=c.getContext('2d'),r=g.createRadialGradient(128,128,0,128,128,128)
 for(const [p,t] of [[0,1],[.12,.72],[.37,.29],[.63,.095],[1,0]])r.addColorStop(p,'rgba(255,255,255,'+t+')')
 g.fillStyle=r;g.fillRect(0,0,256,256)
 return new T.CanvasTexture(c)
}
let glow
export function toolkit(root,mat){
 const mesh=(g,m)=>{
   const a=new T.Mesh(g,typeof m==='string'?mat[m]:m)
   a.castShadow=a.receiveShadow=true
   root.add(a);return a
 }
 function poly(pts,f,b,m='hull',bevel=.04){
   const z=Math.min(f,b),d=Math.abs(b-f),r=Math.min(bevel,d*.26)
   const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
   const geom=new T.ExtrudeGeometry(shape,{depth:d-r*2,steps:1,bevelEnabled:r>0,bevelSegments:1,bevelSize:r,bevelThickness:r,curveSegments:1})
   geom.translate(0,0,z+r)
   return mesh(geom,m)
 }
 function beam(a,b,w,d,m='trim'){
   const dir=V(...b).sub(V(...a))
   const q=mesh(new T.BoxGeometry(w,d,dir.length()),m)
   q.position.copy(V(...a).lerp(V(...b),.5))
   q.quaternion.setFromUnitVectors(V(0,0,1),dir.normalize());return q
 }
 function flare(x,y,z,w,h,tint,opacity,ground=false){
   const g=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:glow??=glowMap(),transparent:true,color:tint,blending:T.AdditiveBlending,opacity,depthWrite:false,side:T.DoubleSide}))
   g.position.set(x,y,z)
   if(ground)g.rotation.x=-Math.PI/2
   g.renderOrder=5;root.add(g);return g
 }
 function gate(x,z,w,h,lean=0,drive){
   const part=(pts,f,b,m,bv=.018)=>poly(pts.map(([u,v])=>[x+u*w+lean*v,v*h]),z+f,z+b,m,bv)
   const outline=[[-.53,-.3],[-.48,.88],[-.39,1],[.41,1],[.48,.91],[.53,-.3]]
   if(drive)outline.push([.409,-.3],[.394,.816],[.34,.877],[-.34,.877],[-.394,.816],[-.409,-.3])
   part(outline,.0,.94,'dark',.04)
   for(const side of [-1,1]){
     const panel=(p,f,b,m,k)=>part(p.map(([u,v])=>[u*side,v]),f,b,m,k)
     const first=root.children.length
     panel([[.002,-.23],[.002,.897],[.342,.897],[.403,.835],[.45,-.23]],-.045,.15,'gateWine',.012)
     panel([[.036,.08],[.029,.67],[.3,.88],[.391,.82],[.393,.36],[.242,.3],[.2,.097]],-.065,-.04,'red',.003)
     panel([[.044,.115],[.038,.653],[.306,.862],[.376,.811],[.385,.371],[.233,.31],[.194,.113]],-.071,-.061,'gateWine',.002)
     panel([[.012,-.2],[.005,.893],[.02,.893],[.04,-.2]],-.077,-.063,'trim',.002)
     if(drive){
       // Twin strips meet as a single pressure seal when both leaves are seated.
       panel([[0,-.2],[0,.884],[.004,.884],[.023,-.2]],-.081,-.068,'light',0)
       panel([[0,-.2],[0,.845],[.002,.845],[.009,-.2]],-.087,-.081,'white',0)
       drive.leaf(root.children.slice(first),side)
     }
     panel([[.523,-.21],[.473,.896],[.395,.99],[.344,.912],[.414,.843],[.454,-.21]],-.212,.18,'hull',.032)
     panel([[.425,-.2],[.393,.845],[.34,.897],[.35,.905],[.406,.847],[.442,-.2]],-.11,-.063,'trim',.006)
     panel([[.419,.15],[.418,.29],[.463,.315],[.463,.175]],-.25,-.17,'dark')
     panel([[.434,.19],[.43,.267],[.44,.272],[.444,.196]],-.258,-.249,'light',0)
   }
   part([[-.424,.912],[-.383,1.015],[.406,1.015],[.444,.916],[.119,.89],[-.151,.89]],-.231,.124,'plate',.02)
   part([[-.26,.926],[-.229,.965],[.259,.965],[.211,.926]],-.258,-.231,'void',.005)
   part([[-.145,.94],[-.128,.954],[.112,.954],[.094,.94]],-.261,-.257,'light',0)
   if(!drive){
     part([[-.021,-.2],[-.004,.884],[.004,.884],[.024,-.2]],-.081,-.068,'light',0)
     part([[-.009,-.2],[-.002,.845],[.002,.845],[.009,-.2]],-.087,-.081,'white',0)
   }
   const glowStart=root.children.length
   flare(x+lean*.335,.31*h,z-.1,.43*w,1.17*h,0xff5713,.85)
   flare(x,.18,z-.26,1.07*w,.49*h,0xff770a,.74)
   flare(x,.092,z-.8,.98*w,4.7,0xff8b21,.76,true)
   const lamp=new T.PointLight(0xff751e,8,4.7,1.6)
   lamp.position.set(x+lean*.22,.88,z-.85);root.add(lamp)
   drive?.signal(root.children.slice(glowStart))
 }
 return {T,root,poly,beam,mat,gate,flare,mesh}
}
