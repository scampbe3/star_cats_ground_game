import * as T from 'three'
import {gateBays,stand,pitDepth,roofHeight} from './plan.js'

// Use the same haze in the game and in the standalone inspection camera.
export const dockFog=()=>new T.FogExp2(0x2e2129,.0065)

// Bake soft pools from the actual fixtures once, rather than adding a
// dynamic light for every triplet. Red is the deck, green the cornice
// and blue the contact shade under the repair lift.
function bakeSpill(scene){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#000'
 ctx.fillRect(0,0,512,512)
 ctx.setTransform(4,0,0,4,256,256)
 ctx.globalCompositeOperation='lighter'
 function pool(x,z,col,intensity,w,d=w,yaw=0){
   ctx.save()
   ctx.translate(x,z);ctx.rotate(-yaw);ctx.scale(w,d)
   const g=ctx.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,col);g.addColorStop(.36,col+'80');g.addColorStop(1,col+'00')
   ctx.globalAlpha=intensity
   ctx.fillStyle=g
   ctx.fillRect(-1,-1,2,2)
   ctx.restore()
 }
 const pos=new T.Vector3()
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{
   if(!o.isSprite)return
   for(let p=o;p;p=p.parent)if(p.userData.moving)return
   const {x,y,z}=pos.setFromMatrixPosition(o.matrixWorld).sub(scene.position)
   if(y<4)pool(x,z,'#ff0000',.65*o.material.opacity,1.55+o.scale.x)
   if(y>10.9&&y<11.2){
     pool(x,z,'#00ff00',.9,6.5)
     // The elevated slits spill inwards across the outer aisle.
     const yaw=Math.atan2(-x,-z)
     pool(x+6*Math.sin(yaw),z+6*Math.cos(yaw),'#ff0000',.34,2.9,11,yaw)
   }
 })
 for(const [x,z,yaw,s] of Object.values(gateBays)){
   pool(x+2.9*s*Math.sin(yaw),z+2.9*s*Math.cos(yaw),'#ff0000',.83,2.5*s,8*s,yaw)
 }
 pool(stand.x,stand.z,'#0000ff',1,3.3,2.36)
 const t=new T.CanvasTexture(canvas)
 t.flipY=false
 return t
}

// Bare metal only shows along actual folds. Average the worn strip over
// a pixel so that fine edges don't sparkle when seen across the pits.
export function burnish(s,ship=false){
 s.vertexShader='attribute vec3 edgeSpace; varying vec3 fold;\n'+s.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nfold=edgeSpace;')
 s.fragmentShader='varying vec3 fold;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float mm=min(fold.x,min(fold.y,fold.z));
   float span=clamp(fwidth(mm),.001,.15);
   float nick=.009+.018*smoothstep(.35,.66,grain.g);
   float lineWear=clamp((nick-mm)/span+.5,0.,1.)*min(1.,nick/span);
   float rubbed=(1.-smoothstep(.0,.135,mm))*(.28+.72*grain.r);
   float glint=(.19+.81*abs(dot(normal,normalize(vec3(-.36,.81,.46)))))*(.29+.86*grain.r);
   vec3 lipColor=${ship?'mix(vec3(.54,.23,.074),vec3(.53,.63,.77),smoothstep(7.,11.,p.y))':'vec3(.36,.155,.052)'};
   outgoingLight+=lipColor*(lineWear+.11*rubbed)*glint;
   #include <opaque_fragment>
 `)
}

export function dockFinish(field,origin){
 const tones={
   seal:0x100d15,void:0x090810,dark:0x181520,joint:0x211b25,pipe:0x25202a,
   hull:0x302931,mantle:0x413642,plate:0x594854,iron:0x655251,slate:0x63565a,
   edge:0x957b68,bronze:0x925338,trim:0xd19a64,rub:0x8c5034,
   gateWine:0x370f19,wine:0x571620,red:0x701f20
 }
 const armor={},matte={},spill={value:null}
 function metal(id,tint,flat=false){
   const trim=id==='trim'||id==='bronze'
   const honed=!flat&&['plate','mantle','hull','wine','red'].includes(id)
   const m=new T.MeshPhongMaterial({color:tint,side:T.DoubleSide,flatShading:true,
     specular:flat?0:trim?0xab7754:0x342831,shininess:trim?28:18})
   if(trim&&!flat)m.emissive.setHex(id==='trim'?0x743610:0x2e150c)
   m.userData.honed=honed
   m.customProgramCacheKey=()=>flat?'dock-matte':honed?'dock-plates':'dock-metal'
   m.onBeforeCompile=s=>{
     s.uniforms.weather={value:field}
     s.uniforms.spill=spill
     s.uniforms.dockOrigin={value:origin}
     s.uniforms.wellDepth={value:pitDepth}
     s.vertexShader='uniform vec3 dockOrigin; varying vec3 vDock;\n'+s.vertexShader.replace(
       '#include <begin_vertex>','#include <begin_vertex>\nvec4 localDock=vec4(position,1.);\n#ifdef USE_INSTANCING\nlocalDock=instanceMatrix*localDock;\n#endif\nvDock=(modelMatrix*localDock).xyz-dockOrigin;')
     s.fragmentShader='uniform sampler2D weather,spill; uniform float wellDepth; varying vec3 vDock;\n'+s.fragmentShader
       .replace('#include <color_fragment>',`
         #include <color_fragment>
         vec3 p=vDock;
         vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))));
         vec2 uv=n.y>.7?p.xz:(n.z>.67?p.xy:p.zy);
         vec3 oxide=texture2D(weather,uv*vec2(.083,.119)).rgb;
         vec3 grain=texture2D(weather,uv*mat2(.28,.16,-.16,.28)).rgb;
         vec3 fine=texture2D(weather,uv*vec2(.8,1.27)).rgb;
         vec3 pool=texture2D(spill,p.xz/128.+.5).rgb;
         float rub=smoothstep(.59,.71,dot(vec3(oxide.r,grain.g,fine.g),vec3(.34,.49,.17)));
         diffuseColor.rgb*=.89+.78*(oxide.r-.5)+.71*(grain.g-.5)+.52*(fine.r-.5);
         diffuseColor.rgb+=vec3(.023,.010,.004)*rub;
       `)
       .replace('#include <opaque_fragment>',`
         ${flat?`
         // Diffuse light on the deck and the upper shaft surrounds.
         float roof=smoothstep(16.,19.,p.y);
         float wash=roof*(1.-smoothstep(19.3,24.8,p.y));
         outgoingLight=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+
           diffuseColor.rgb*(.04+.09*roof+vec3(.68,.34,.15)*wash);
         outgoingLight*=mix(.76-.61*pool.b,.78,roof);
         outgoingLight+=diffuseColor.rgb*vec3(6.7,3.54,1.19)*pool.r*(1.-roof);
         `:`
         float height=p.y;
         float cove=1.-smoothstep(0.,3.4,abs(height-18.25));
         float band=1.-smoothstep(0.,2.2,abs(height-11.05));
         float rim=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),4.);
         float upper=pool.g*(1.-smoothstep(.4,6.8,abs(height-11.05)));
         float lower=pool.r*(1.-smoothstep(.4,4.1,abs(height-.5)));
         outgoingLight*=.37+.34*smoothstep(-2.,2.3,height);
         outgoingLight+=diffuseColor.rgb*vec3(1.,.53,.22)*(.77*cove+.19*band+3.8*upper+2.5*lower);
         outgoingLight+=vec3(.031,.014,.009)*rim;
         `}
         #include <opaque_fragment>
       `)
     if(honed)burnish(s)
     // Occlude by height below the deck, including the welder columns.
     // Apply after the room haze so the lowest part stays completely black.
     s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`
       #include <fog_fragment>
       float shaftLight=1.-smoothstep(1.7,wellDepth*.74,max(-vDock.y,vDock.y-${roofHeight}));
       gl_FragColor.rgb*=shaftLight*shaftLight;
     `)
   }
   return m
 }
 for(const [id,tint] of Object.entries(tones))armor[id]=metal(id,tint)
 for(const [id,tint] of Object.entries({
   mantle:0x443c48,hull:0x352e3b,plate:0x584956,joint:0x28212c,
   dark:0x1d1824,seal:0x16121c,bronze:0xbd8750,iron:0x655255,wine:0x511923
 }))matte[id]=metal(id,tint,true)
 armor.light=new T.MeshBasicMaterial({color:0xffb044,side:T.DoubleSide})
 armor.white=new T.MeshBasicMaterial({color:0xffefae,side:T.DoubleSide})
 return {armor,matte,bake:scene=>{spill.value=bakeSpill(scene)}}
}
