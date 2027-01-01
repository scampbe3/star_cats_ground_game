import * as T from 'three'

export const startMinutes=15*60,dayMinutes=24*60
// The sky, both sea surfaces and shafts of sunlight share these by
// reference. Setting the time also works while simulation is paused.
export function skyUniforms(){
 return {sunDir:{value:new T.Vector3()},dusk:{value:0},night:{value:0},direct:{value:1},lampPower:{value:0}}
}

const {smoothstep}=T.MathUtils
const color=hex=>new T.Color(hex)
const day=color(0xe6f2ff),blue=color(0xa3adff),moonlit=color(0x7996db)
const earth=color(0xc8b7a6),cool=color(0x615b85)
const haze=color(0xffebca),twilight=color(0xe4a191),mist=color(0x354267)
const noon=color(0xffefcf),amber=color(0xff9456)
const white=color(0xffffff),late=color(0xf1c8c0),midnight=color(0x526ba2)

// Sunlight follows one orbit. The normal stays fixed, so the shadow grid
// never rolls as the sun moves, even at dawn or overhead.
const east=new T.Vector3(Math.cos(Math.PI/8),0,Math.sin(Math.PI/8))
const zenith=new T.Vector3(-east.z*.46,.89,east.x*.46).normalize()
const axis=new T.Vector3().crossVectors(east,zenith).normalize()
function orbit(minutes,out){
 const a=2*Math.PI*((minutes%dayMinutes)/dayMinutes-.25)
 return out.copy(east).multiplyScalar(Math.cos(a)).addScaledVector(zenith,Math.sin(a))
}

// Bracket the clock with two cached depth maps. The map that just faded
// out becomes the next sample, so only one new pass is needed per step.
function daylightShadows(scene,renderer){
 const size=Math.min(2048,renderer.capabilities.maxTextureSize)
 const span=448,pixel=span/size,step=.25
 const right=new T.Vector3(),delta=new T.Vector3(),dir=new T.Vector3()
 const center=new T.Vector3()
 let region=0
 const snap=x=>Math.round(x/pixel)*pixel
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 const samples=[0,1].map(i=>{
   const light=new T.DirectionalLight(noon,0),shadow=light.shadow
   light.name=i?'Sun · adjacent sample':'Sun'
   light.castShadow=true
   shadow.autoUpdate=false
   shadow.mapSize.set(size,size)
   shadow.camera.up.copy(axis)
   shadow.bias=-.00007
   shadow.normalBias=.042
   scene.add(light)
   return {light,index:null,region:0}
 })
 function follow(eye,sunDir){
   // Both samples turn around the same local point. Snapping an absolute
   // world projection every tick would sweep the grid through distant towns.
   const distance=center.distanceToSquared(eye)
   if(region&&distance<48*48)return
   if(!region||distance>span*span/4)center.copy(eye)
   else{
     right.crossVectors(axis,sunDir)
     delta.subVectors(eye,center)
     center.addScaledVector(right,snap(delta.dot(right)))
           .addScaledVector(axis,snap(delta.dot(axis)))
           .addScaledVector(sunDir,delta.dot(sunDir))
   }
   region++
 }
 function project(sample,index){
   const {light}=sample,shadow=light.shadow,cam=shadow.camera
   if(sample.index===index&&sample.region===region)return
   orbit(index*step,dir)
   light.position.copy(dir).multiplyScalar(600)
   right.crossVectors(axis,dir)
   let x=center.dot(right),y=center.dot(axis)
   const d=600-center.dot(dir)
   if(sample.index===index){
     // Keep a held or partly blended map on its exact texel grid.
     x=cam.left+snap(x-cam.left)
     y=cam.bottom+snap(y-cam.bottom)
   }
   Object.assign(cam,{left:x-span/2,right:x+span/2,bottom:y-span/2,top:y+span/2,near:d-512,far:d+512})
   cam.updateProjectionMatrix()
   sample.index=index;sample.region=region
   shadow.needsUpdate=renderer.shadowMap.needsUpdate=true
 }
 return (minutes,eye,sunDir,dusk,direct)=>{
   follow(eye,sunDir)
   const phase=minutes/step,lower=Math.floor(phase),fraction=phase-lower
   const energy=direct*(3.06-1.78*dusk)
   for(let i=0;i<2;i++){
     const sample=samples[i],light=sample.light
     const next=i!==(lower&1)
     light.color.copy(noon).lerp(amber,dusk)
     light.intensity=energy*(next?fraction:1-fraction)
     if(light.intensity>0||!light.shadow.map)project(sample,next?lower+1:lower)
   }
 }
}

// Keep equipment lights, paint and flowers in the same batches. Only the
// tagged faces fade between cool glass and their authored light colour.
function switchFixtures(m,lampPower){
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'-fixtures'
 m.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   shader.uniforms.lampPower=lampPower
   shader.vertexShader='attribute float fixture; uniform float lampPower;\n'+shader.vertexShader.replace('#include <color_vertex>',`
     #include <color_vertex>
     if(fixture>.5){
       float shade=.4+.65*dot(vColor.rgb,vec3(.22,.68,.1));
       vec3 glass=fixture>1.5?vec3(.045,.075,.085):vec3(.135,.167,.159);
       vColor.rgb=mix(glass*shade,vColor.rgb,lampPower);
     }
   `)
 }
}

// Painted cliffs, leaves and water bypass Three's light loop. Bind them
// once, before the player, vehicles and their luminous effects are added.
function paintedSurfaces(scene,solar,lampPower){
 const painted=new Map(),seen=new Set(),shafts=[],halos=new Map()
 const tint=new T.Color(),water=new T.Color()
 function bind(m,geo){
   if(!m||seen.has(m))return
   seen.add(m)
   if(geo?.attributes.fixture)switchFixtures(m,lampPower)
   if(m.userData.lampHalo){
     halos.set(m,m.opacity)
     return
   }
   if(m.isMeshBasicMaterial&&m.vertexColors&&(m.side===T.DoubleSide||m.userData.painted)){
     if(!m.transparent)painted.set(m,m.color.clone())
     else if(m.blending===T.AdditiveBlending)shafts.push(m)
   }
   if(!m.isShaderMaterial||m.uniforms.sunDir)return
   if(m.uniforms.sheet){
     m.uniforms.fieldLight={value:tint}
     m.uniforms.direct=solar
   }else if(!m.lights&&m.blending!==T.AdditiveBlending){
     // Local water, spray and airborne dust are painted in display space.
     // Apply the same light after each surface's own reflections and foam.
     m.uniforms.airTint={value:water}
     m.fragmentShader=`
       uniform vec3 airTint;
       #define main paintSurface
       ${m.fragmentShader}
       #undef main
       void main(){paintSurface();gl_FragColor.rgb*=airTint;}
     `
   }
 }
 scene.traverse(({material,geometry})=>{
   if(Array.isArray(material))for(const m of material)bind(m,geometry)
   else bind(material,geometry)
 })
 return (dusk,night)=>{
   tint.copy(white).lerp(late,dusk).lerp(midnight,night)
   for(const [m,base] of painted)m.color.copy(base).multiply(tint)
   for(const m of shafts)m.opacity=solar.value
   for(const [m,opacity] of halos)m.opacity=opacity*lampPower.value
   water.copy(tint).convertLinearToSRGB()
 }
}

export function daylight(scene,renderer,uniforms){
 const sky=new T.HemisphereLight(day,earth,1.24)
 const moon=new T.DirectionalLight(0xa4caff,0)
 moon.name='Moon'
 scene.add(sky,moon)
 const shadows=daylightShadows(scene,renderer)
 const paint=paintedSurfaces(scene,uniforms.direct,uniforms.lampPower)
 const dir=uniforms.sunDir.value
 function update(minutes,eye){
   orbit(minutes,dir)
   const dusk=1-smoothstep(dir.y,.045,.47),night=1-smoothstep(dir.y,-.32,.035)
   const direct=smoothstep(dir.y,-.05,.2)
   uniforms.dusk.value=dusk;uniforms.night.value=night;uniforms.direct.value=direct
   // Fade over roughly 23 game minutes around either horizon crossing.
   uniforms.lampPower.value=1-smoothstep(dir.y,-.035,.055)
   moon.position.copy(dir).multiplyScalar(-600)
   moon.intensity=.55*night*smoothstep(-dir.y,.03,.46)
   sky.color.copy(day).lerp(blue,dusk).lerp(moonlit,night)
   sky.groundColor.copy(earth).lerp(cool,night)
   sky.intensity=1.24+.08*dusk-.52*night
   scene.fog.color.copy(haze).lerp(twilight,dusk).lerp(mist,night)
   paint(dusk,night)
   shadows(minutes,eye,dir,dusk,direct)
 }
 update(startMinutes,new T.Vector3())
 return update
}
