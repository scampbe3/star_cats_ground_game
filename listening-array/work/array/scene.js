import * as T from 'three'
import {fabric} from './fabric.js'
import {mountCrane} from './gate-crane.js'
import {shell} from './array.js'
import {hall} from './hall.js'
import {witness} from './witness.js'
import {entrance,entranceLight} from './entrance.js'
import {weatherLight} from './weather-room.js'
import {research,researchVisible} from './research.js'
import {bluffDetails} from './bluff-details.js'
import {district} from './district.js'
import {tide} from './tide.js'
import {cloudbank} from './cloudbank.js'
import {surfaces,weathered} from './surfaces.js'
import {ridge} from './highland-plan.js'
import {softOccluder} from './shoulder.js'
import {survey,townX,townZ,offsetX,offsetZ} from './plains-bend.js'
import {longCommon} from './long-common.js'
import {rollingPlains} from './plains.js'
import {washWind} from './badlands-wind.js'
import {farmPoint,farmYaw} from './wastes-land.js'
import {coast} from './coast.js'
import {rockGrain} from './coast-air.js'
import {botany,vines} from './botany.js'
import {ground,coastEdge,trailX} from './heights.js'

export function buildScene(scene,renderer){
 scene.fog=new T.FogExp2(0xffebca,.0056)
 scene.background=new T.Color(0xa7dbce)
 const {weather,rockMap}=coast(scene),meadow=botany(scene,ground,trailX,coastEdge)
 const ivy=[],flowers=[],kit=fabric(scene,surfaces())
 kit.scene=scene
 shell(kit,ivy,flowers)
 const shafts=hall(scene,kit,ivy,flowers)
 const chamber=witness(scene,kit,ivy)
 entrance(kit,ivy)
 cloudbank(kit)
 const updateDistrict=district(null,kit,ivy,scene)
 bluffDetails(kit,ivy)
 const updateIsland=research(null,kit,ivy,scene)
 const updateTide=tide(null,kit,ivy,scene)
 const updatePlains=rollingPlains(null,kit,scene)
 const wind=washWind(scene,rockMap)
 // The entire town lies past the bend. Keep prop batches, lights and
 // animated water in one rigid frame, and project ivy into the world atlas.
 const village=new T.Group(),tendrils=[],townCamera={position:new T.Vector3()}
 village.rotation.y=Math.PI/2
 village.position.set(townX,0,townZ)
 scene.add(village)
 const updateCommon=longCommon(null,kit,tendrils,village)
 for(const [x,y,z,w,h,axis,rise=0,dir=1,site] of tendrils){
   const along=axis==='x'
   ivy.push([z+townX,y,townZ-x,w,h,along?'z':'x',along?-rise:rise,along?dir:-dir,site])
 }
 const runs=kit.finish()
 const slew=mountCrane(scene,runs)
 const local=new Set(['plainHomes','plainMarket','plainPump','plainCommon'])
 for(const [m,k] of runs){
   if(local.has(k))village.add(m)
   if(k==='plainRuin'){
     const [x,z]=farmPoint(0,0)
     m.geometry.rotateY(farmYaw).translate(x,0,z)
   }
   // The cabin shell takes the weather. Leave the glass, lamps and the
   // separate indoor equipment batch on their original materials.
   if(k==='ridgeHouse'&&!m.name.endsWith('-lit')){
     m.material=weathered(m.material.clone(),/-(iron|wall)$/.test(m.name),ridge[1])
   }
   if((k==='lanternRuin'||k==='plainMine'||k.startsWith('plainFort')||k==='plainBridges'||k.startsWith('oreLift')||k.startsWith('plainOldDial'))&&!m.name.endsWith('-lit')){
     m.material=weathered(m.material.clone(),m.name.endsWith('-iron'))
     if(k==='plainFortPosts')softOccluder(m.material)
   }
   if(m.name==='plainDesert-wall'||m.name==='plainMineRock-wall'||m.name==='plainDialSand-wall'){
     m.material=new T.MeshLambertMaterial({map:rockMap,vertexColors:true})
     m.material.onBeforeCompile=shader=>{
       // Fabric UVs tile every six metres. Match the mesa projection.
       shader.fragmentShader=rockGrain+shader.fragmentShader.replace('#include <map_fragment>',
        'diffuseColor.rgb*=rockGrain(map,vMapUv*6.*vec2(.121,.17));')
     }
   }
 }
 entranceLight(runs)
 weatherLight(runs)
 for(const [m,k] of runs)if(k==='witness'||k==='chamber')chamber.light(m)
 const lowerCoast=scene.children.filter(m=>m.userData.lowerCoast)
 const [nearIvy,cityIvy]=vines(scene,ivy,flowers)
 lowerCoast.push(nearIvy)
 const ambient=new T.HemisphereLight(0xe6f2ff,0xc8b7a6,1.24)
 scene.add(ambient)
 const haze=new T.Color(0xffebca),twilight=new T.Color(0x9b80a4)
 const amberHaze=new T.Color(0xde9991)
 const blue=new T.Color(0x909aff),day=new T.Color(0xe6f2ff),daySun=new T.Color(0xffefcf),amber=new T.Color(0xff9256)
 const sun=new T.DirectionalLight(0xffefcf,3.06)
 sun.target.position.set(0,4,0)
 sun.position.copy(sun.target.position).add(new T.Vector3(68,256,116))
 sun.castShadow=true
 // Align the long side with the headlands and keep the original sun angle.
 sun.shadow.camera.up.set(0,0,-1)
 sun.shadow.mapSize.set(Math.min(6144,renderer.capabilities.maxTextureSize),Math.min(5376,renderer.capabilities.maxTextureSize))
 Object.assign(sun.shadow.camera,{left:-585,right:665,bottom:-2575,top:866,near:-900,far:725})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00013
 sun.shadow.normalBias=.036
 sun.shadow.radius=1.6
 scene.add(sun.target,sun)
 // The rig moves but the building doesn't. Cache this depth pass only once.
 // Rose has a separate, floor-aligned moving contact shadow.
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 let first=true
 function animate(t,cam,doors,spareCell=false){
    const {x,y,z}=cam.position
    const exchange=1-T.MathUtils.smoothstep(Math.max(Math.abs(x),Math.abs(z-224)),17,27)
    const [px,pz]=survey(x,z)
    const latitude=pz+65*T.MathUtils.smoothstep(-px,66,134)
    const west=(.40*T.MathUtils.smoothstep(-px,162,302)+.60*T.MathUtils.smoothstep(-px,374,560))*T.MathUtils.smoothstep(latitude,-95,-56)*(1-T.MathUtils.smoothstep(pz,90,128))*(1-T.MathUtils.smoothstep(-px,590,877))
    const dusk=Math.max(.78*west,.74*exchange,T.MathUtils.smoothstep(-x,17,58)*T.MathUtils.smoothstep(-z,146,192))
    scene.fog.density=.0056-.00255*T.MathUtils.smoothstep(z,29,58)+.004*exchange-.00235*T.MathUtils.smoothstep(-z,232,278)*T.MathUtils.smoothstep(y,23,38)
    const inland=T.MathUtils.smoothstep(-px,15,64)*T.MathUtils.smoothstep(latitude,-104,-56)*(1-T.MathUtils.smoothstep(pz,87,120))
    scene.fog.density+=(.00415-scene.fog.density)*inland
    // From the captain's high windows the new crossing is visible
    // above the haze that hangs in the wash. Keep it dense at road level.
    const tower=1-T.MathUtils.smoothstep(Math.hypot(x-offsetX+19,z-offsetZ-1631),15,72)
    scene.fog.density*=1-.39*tower*T.MathUtils.smoothstep(y,41,54)
    // The air clears across the open plain towards the crater.
    scene.fog.density*=1-.54*T.MathUtils.smoothstep(z,offsetZ+2137,offsetZ+2317)
    weather(t,cam,dusk)
    slew(t)
    updateIsland(t,cam)
    updateDistrict(t,cam)
    updateTide(t,cam)
    updatePlains(t,cam)
    wind(t,cam)
    townCamera.position.set(townZ-z,y,x-townX)
    updateCommon(t,townCamera)
    scene.fog.color.copy(haze).lerp(twilight,dusk).lerp(amberHaze,west*.32)
    sun.color.copy(daySun).lerp(amber,dusk)
    sun.intensity=3.06-1.82*dusk
    ambient.color.copy(day).lerp(blue,dusk)
    ambient.intensity=1.24+.08*dusk
    meadow(t,cam)
    const inside=x>-6.62&&x<3.77&&z<-.13&&z>-41.87&&y<7.25
    const visible=first||z<176&&z>-116
    // Sightlines through the hall's two portals and the east clerestory.
    const room=first||z>-110&&z<106
    const enclosed=x>-16&&x<9.98&&z<-46&&z>-68&&y<7.55
    // Behind the high ridge the massif masks every building, including
    // the dam. Keep the west rim clear of this cut for views down the coast.
    // The initial frame still includes all meshes for the cached shadow pass.
    const behindRidge=!first&&z< -677&&x>192&&x<325&&y>66
    // The cut exposes long views behind Rain Gate. Match the hanging
    // growth to the district instead of leaving ivy over open sea.
    cityIvy.visible=first||(!behindRidge&&z< -38)
    for(const m of lowerCoast)m.visible=!behindRidge
    for(const [m,k] of runs){
      if(k.startsWith('oreLift')||k==='plainBridges'||k.startsWith('plainFort')||k==='plainQuarters'||k==='plainRuin'||k==='plainMine'||k==='plainMineTrim'||k==='plainMineRock'||k==='plainSurvey'){
        m.visible=first||z>560
        continue
      }
      // The cabin is on the seaward face, visible on the return trip
      // even while the island below is hidden by the ridge.
      if(k==='ridgeHouse'||k==='ridgeProps'){
        m.visible=first||Math.hypot(x-357,z+694)<(k==='ridgeHouse'?205:95)
        continue
      }
      if(local.has(k)){
        m.visible=first||Math.hypot(x-townX,z-(townZ+457))<435
        continue
      }
      if(behindRidge){m.visible=false;continue}
      // Long view through the open Array doorway includes the full
      // Tide Lens silhouette. Keep the blades above the slotted roof.
      m.visible=first||(k==='plainDesert'?z>160:k.startsWith('plain')?z> -208
       :k.startsWith('lens')?z>-116
       :k==='wings'||k==='structure'?true
       :k==='cape'?z>-77
       :k==='southCape'?z>75&&z<968
       :k.startsWith('bowl')?z>55||y>22
       :k==='exchangeShell'?z>-25
       :k.startsWith('exchange')?z>85
       :k.startsWith('cut')||k==='skimmers'?z>62||y>22
       :z>210?false
       :k.startsWith('lantern')?z<-66
       :k==='bluff'?z< -112
       :/^(receiver|pumphut|sunhouse|viaduct|island|labNear|flora|bath|fork|sluice|vault|river|summit)/.test(k)?researchVisible(k,x,z)
       :k==='weather'?x< -63&&z< -230&&y>16
       :k==='underpass'?x<12&&(z< -168||inland>.05)
       :k.startsWith('rain')?(z<-38||inland>.05)&&!inside&&!enclosed
       :k==='cableCellReserve'&&spareCell?false
       :k.startsWith('cableCell')?z< -108&&z> -378&&x<98
       :k.startsWith('cable')||k.startsWith('tap')||k==='plaza'||k==='crossings'||k==='westCut'?z<-46&&!enclosed
       :k==='hall'||k==='details'?visible:k==='witness'?room
       :k==='anteInterior'?z<-30&&z>-128
       :k==='gatefront'?z<-30
       :k==='cloudRooms'?z<-48:k.startsWith('cloud')?z<70&&!enclosed&&!inside:true)
    }
    shafts(visible,t)
    chamber.update(t,room)
    first=false
 }
 return {animate,runs}
}
