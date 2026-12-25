import * as T from 'three'
import {fabric} from './fabric.js'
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
import {surfaces} from './surfaces.js'
import {longCommon} from './long-common.js'
import {rollingPlains} from './plains.js'
import {coast} from './coast.js'
import {botany,vines} from './botany.js'
import {ground,coastEdge,trailX} from './heights.js'
export function buildScene(scene,renderer){
 scene.fog=new T.FogExp2(0xffebca,.0056)
 scene.background=new T.Color(0xa7dbce)
 const weather=coast(scene),meadow=botany(scene,ground,trailX,coastEdge)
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
 const updateCommon=longCommon(null,kit,ivy,scene)
 const runs=kit.finish()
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
 sun.shadow.camera.up.set(.31,0,-1)
 sun.shadow.mapSize.set(Math.min(6144,renderer.capabilities.maxTextureSize),Math.min(5376,renderer.capabilities.maxTextureSize))
 Object.assign(sun.shadow.camera,{left:-585,right:258,bottom:-351,top:866,near:20,far:648})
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
    const west=(.40*T.MathUtils.smoothstep(-x,162,302)+.60*T.MathUtils.smoothstep(-x,374,560))*T.MathUtils.smoothstep(z,-95,-56)*(1-T.MathUtils.smoothstep(z,90,128))
    const dusk=Math.max(.78*west,.74*exchange,T.MathUtils.smoothstep(-x,17,58)*T.MathUtils.smoothstep(-z,146,192))
    scene.fog.density=.0056-.00255*T.MathUtils.smoothstep(z,29,58)+.004*exchange-.00235*T.MathUtils.smoothstep(-z,232,278)*T.MathUtils.smoothstep(y,23,38)
    const inland=T.MathUtils.smoothstep(-x,15,64)*T.MathUtils.smoothstep(z,-104,-56)*(1-T.MathUtils.smoothstep(z,87,120))
    scene.fog.density+=(.00415-scene.fog.density)*inland
    weather(t,cam,dusk)
    updateIsland(t,cam)
    updateDistrict(t,cam)
    updateTide(t,cam)
    updatePlains(t,cam)
    updateCommon(t,cam)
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
      // The cabin is on the seaward face, visible on the return trip
      // even while the island below is hidden by the ridge.
      if(k==='ridgeHouse'||k==='ridgeProps'){
        m.visible=first||Math.hypot(x-357,z+694)<(k==='ridgeHouse'?205:95)
        continue
      }
      if(k==='plainHomes'||k==='plainMarket'||k==='plainPump'||k==='plainCommon'){
        m.visible=first||x< -87&&z> -224&&z<282
        continue
      }
      if(behindRidge){m.visible=false;continue}
      // Long view through the open Array doorway includes the full
      // Tide Lens silhouette. Keep the blades above the slotted roof.
      m.visible=first||(k.startsWith('plain')?z> -208&&z<282
       :k.startsWith('lens')?z>-116
       :k==='wings'||k==='structure'?true
       :k==='cape'?z>-77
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
