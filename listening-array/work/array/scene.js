import {daylight,startMinutes,skyUniforms} from './daylight.js'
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
import {surfaces,weathered,sandScoured} from './surfaces.js'
import {ridge} from './highland-plan.js'
import {fadeProps} from './shoulder.js'
import {survey,townX,townZ,offsetX,offsetZ} from './plains-bend.js'
import {longCommon} from './long-common.js'
import {rollingPlains} from './plains.js'
import {washWind} from './badlands-wind.js'
import {farmPoint,farmYaw,terraceY} from './wastes-land.js'
import {coast} from './coast.js'
import {rockGrain} from './coast-air.js'
import {botany,vines} from './botany.js'
import {ground,coastEdge,trailX} from './heights.js'

export function buildScene(scene,renderer){
 scene.fog=new T.FogExp2(0xffebca,.0056)
 scene.background=new T.Color(0xa7dbce)
 const sky=skyUniforms()
 const {weather,rockMap,reefs}=coast(scene,sky),meadow=botany(scene,ground,trailX,coastEdge)
 const ivy=[],flowers=[],kit=fabric(scene,surfaces())
 const loads=[]
 function onLampPower(fn){
   loads.push(fn)
   fn(sky.lampPower.value)
 }
 kit.scene=scene
 kit.onLampPower=onLampPower
 kit.lampPower=sky.lampPower
 kit.lampHalo=m=>{m.userData.lampHalo=true}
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
 const runs=kit.finish({deferFade:true})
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
   if(m.name==='plainFortShelter-wall'){
     m.material=sandScoured(m.material.clone(),terraceY)
   }else if((k==='lanternDocks'||k==='lanternRuin'||k==='plainMine'||k.startsWith('plainFort')||k==='plainBridges'||k.startsWith('oreLift')||k.startsWith('plainOldDial'))&&!m.name.endsWith('-lit')){
     m.material=weathered(m.material.clone(),m.name.endsWith('-iron'))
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
 entranceLight(runs,sky.lampPower)
 weatherLight(runs,sky.direct,sky.lampPower)
 for(const [m,k] of runs)if(k==='witness'||k==='chamber')chamber.light(m,sky.direct)
 // Decorate the final materials, including site-specific light and wear.
 fadeProps(runs)
 const lowerCoast=scene.children.filter(m=>m.userData.lowerCoast)
 const [nearIvy,cityIvy]=vines(scene,ivy,flowers)
 lowerCoast.push(nearIvy)
 const updateSky=daylight(scene,renderer,sky)
 let lastPower=sky.lampPower.value
 function sunlight(minutes,eye){
   updateSky(minutes,eye)
   const power=sky.lampPower.value
   if(lastPower!==power){
     lastPower=power
     for(const load of loads)load(power)
   }
 }
 let first=true
 function animate(t,cam,doors,spareCell=false,visitor,minutes=startMinutes){
    const {x,y,z}=cam.position
    const exchange=1-T.MathUtils.smoothstep(Math.max(Math.abs(x),Math.abs(z-224)),17,27)
    const [px,pz]=survey(x,z)
    const latitude=pz+65*T.MathUtils.smoothstep(-px,66,134)
    scene.fog.density=.0056-.00255*T.MathUtils.smoothstep(z,29,58)+.004*exchange-.00235*T.MathUtils.smoothstep(-z,232,278)*T.MathUtils.smoothstep(y,23,38)
    const inland=T.MathUtils.smoothstep(-px,15,64)*T.MathUtils.smoothstep(latitude,-104,-56)*(1-T.MathUtils.smoothstep(pz,87,120))
    // The survey changes coordinate frames at the second bend. Feather
    // its local mist at the cut without changing visibility tests below.
    const bank=z<320?1:x<32?1-T.MathUtils.smoothstep(z,660,721):T.MathUtils.smoothstep(x,32,76)
    scene.fog.density+=(.00415-scene.fog.density)*inland*bank
    // From the captain's high windows the new crossing is visible
    // above the haze that hangs in the wash. Keep it dense at road level.
    const tower=1-T.MathUtils.smoothstep(Math.hypot(x-offsetX+19,z-offsetZ-1631),15,72)
    scene.fog.density*=1-.39*tower*T.MathUtils.smoothstep(y,41,54)
    // The air clears across the open plain towards the crater.
    scene.fog.density*=1-.54*T.MathUtils.smoothstep(z,offsetZ+2137,offsetZ+2317)
    sunlight(minutes,cam.position)
    weather(t,cam)
    slew(t)
    updateIsland(t,cam,visitor)
    updateDistrict(t,cam)
    updateTide(t,cam)
    updatePlains(t,cam)
    wind(t,cam)
    townCamera.position.set(townZ-z,y,x-townX)
    updateCommon(t,townCamera)
    meadow(t,cam)
    const inside=x>-6.62&&x<3.77&&z<-.13&&z>-41.87&&y<7.25
    const visible=first||z<176&&z>-116
    // Sightlines through the hall's two portals and the east clerestory.
    const room=first||z>-110&&z<106
    const enclosed=x>-16&&x<9.98&&z<-46&&z>-68&&y<7.55
    // Behind the high ridge the massif masks every building, including
    // the dam. Keep the west rim clear of this cut for views down the coast.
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
 return {animate,runs,reefs,sunlight,onLampPower}
}
