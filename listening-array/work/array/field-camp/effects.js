import * as T from 'three'
import {random} from './kit.js'
import {shellHoles} from './plan.js'

// Three draws for the whole line. All motion happens in the vertex shaders.
// Keep the game's normal fog and colour conversion, even in the trench.
function batch(group,name,time,animation,additive=false){
 const positions=[],colors=[],payload=[],indices=[]
 function poly(points,color,alpha,props){
   const tint=new T.Color(color),start=positions.length/3
   points.forEach((p,i)=>{
     positions.push(...p)
     colors.push(tint.r,tint.g,tint.b,alpha)
     payload.push(...props[i])
     if(i>=2)indices.push(start,start+i-1,start+i)
   })
 }
 function quad(x,y,z,w,h,color,alpha,seed=0,scale=0){
   const p=[x,y,z]
   poly([p,p,p,p],color,alpha,[[-w,-h],[w,-h],[w,h],[-w,h]].map(([u,v])=>[u*.5,v*.5,seed,scale]))
 }
 function commit(){
   if(!positions.length)return
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
   geo.setAttribute('plume',new T.Float32BufferAttribute(payload,4))
   geo.setIndex(indices)
   geo.computeBoundingSphere()
   geo.boundingSphere.radius+=19 // The centres omit the billboard extent and downwind travel.
   const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
     side:T.FrontSide,blending:additive?T.AdditiveBlending:T.NormalBlending})
   mat.customProgramCacheKey=()=>name
   mat.onBeforeCompile=shader=>{
     shader.uniforms.uCampTime=time
     shader.vertexShader='uniform float uCampTime; attribute vec4 plume; varying vec2 spot;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       spot=sign(plume.xy);
       vec2 corner=plume.xy;
       ${animation}
       vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);
       mvPosition.xy+=corner;
       gl_Position=projectionMatrix*mvPosition;
     `)
     shader.fragmentShader='varying vec2 spot;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         diffuseColor.a*=max(0.,1.-length(spot));
       `)
     // Additive glow must vanish into haze, not brighten to the fog colour.
     if(additive)shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
       #ifdef FOG_EXP2
         gl_FragColor.rgb*=exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
       #endif
     `)
   }
   const mesh=new T.Mesh(geo,mat)
   mesh.name='Dusty Plain - '+name
   mesh.renderOrder=name==='shade'?-1:name==='glow'?1:0
   group.add(mesh)
   positions.length=colors.length=payload.length=indices.length=0
 }
 return {poly,quad,commit}
}

export function effects(group){
 const rand=random(8075),time={value:0}
 const shade=batch(group,'shade',time,`
   transformed.xz+=vec2(corner.x,-corner.y);
   corner=vec2(0.);
 `)
 const smoke=batch(group,'smoke',time,`
   float seed=plume.z;
   float r=plume.w;
   float age=fract(abs(corner.x)+uCampTime*(.159+.028*sin(seed))+.15*sin(seed));
   float h=2.97*age*r;
   float size=(.52+age*1.37)*r;
   transformed.x-=h*(.58+.11*h)+.16*size*sin(uCampTime*.74+age*5.+seed);
   transformed.y+=.38*r+h;
   transformed.z+=.07*h+.23*size*sin(seed+age*4.+uCampTime*.61);
   corner=spot*vec2(.435,.585)*size;
   vColor.a*=smoothstep(0.,.09,age)*(1.-smoothstep(.43,1.,age));
 `)
 const halo=batch(group,'glow',time,'',true)
 function glow(x,y,z){
   halo.quad(x,y,z,.87,.83,0xff942a,.30)
   halo.quad(x,y,z,.40,.38,0xffbf69,.43)
 }
 function stain(x,y,z,w,d,strength=1){
   shade.quad(x,y+.013,z,w,d,0x2a1913,strength*.78)
 }
 // Disturbed soil and drifting smoke stay out on the plain.
 for(const [x,z,r] of shellHoles){
   if(Math.abs(x)<55&&Math.abs(z)<108||r<5.1)continue
   for(let j=0;j<23;j++){
     smoke.quad(x+(rand()-.5)*.76,-.87,z+(rand()-.5)*.79,2*(j+.5)/23,1,0x433a34,.211,x+z,.66*r)
   }
 }
 let pending=[shade,smoke,halo]
 function animate(seconds){
   time.value=seconds
   if(pending){
     for(const b of pending)b.commit()
     pending=null
   }
 }
 return {glow,stain,animate}
}
