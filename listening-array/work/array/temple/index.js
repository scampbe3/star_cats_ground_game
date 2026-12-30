import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {room} from './room.js'
import {addTree} from './tree.js'
import {makeIvy} from './ivy.js'
import {well} from './skylight.js'
import {beams} from './sun.js'

// Merge fixed, untextured armour only after ivy has been laid against its
// individual panels. Keep the separate trim flag for camera ray tests.
export function batch(arch,cast=false){
 const batches=new Map()
 arch.updateMatrixWorld(true)
 arch.traverse(o=>{
   if(!o.isMesh||Array.isArray(o.material)||o.material.transparent||o.material.map||o.userData.sunMask||o.material.isShaderMaterial)return
   const key=o.material.id*2+(o.userData.trim?1:0)
   if(!batches.has(key))batches.set(key,[])
   batches.get(key).push(o)
 })
 for(const parts of batches.values()){
   if(parts.length<2)continue
   const first=parts[0]
   const shapes=parts.map(o=>{
     const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
     g.deleteAttribute('uv')
     if(!g.attributes.normal)g.computeVertexNormals()
     g.applyMatrix4(o.matrixWorld)
     o.removeFromParent()
     return g
   })
   const geometry=mergeGeometries(shapes)
   geometry.computeBoundingBox()
   const obj=new T.Mesh(geometry,first.material)
   obj.castShadow=cast&&first.castShadow
   obj.receiveShadow=first.receiveShadow
   obj.userData.trim=first.userData.trim
   arch.add(obj)
 }
}

// Everything stays in temple-local metres, including the sun mask and
// the gameplay surfaces constructed alongside the visible floor.
export function createHub(){
 const scene=new T.Scene()
 scene.name='Crosscut · Grotto Hub'
 scene.background=new T.Color(0x110e16)
 scene.fog=new T.FogExp2(0x301d2e,.009)
 const ivy=makeIvy(scene)
 const {arch,plan}=room(scene,ivy)
 batch(arch)
 const tree=addTree(scene,ivy,plan.tier.y)
 ivy.finish()
 const ambient=new T.HemisphereLight(0xd5cdff,0xba8c8e,.68)
 const rim=new T.DirectionalLight(0xffdbc3,.69)
 rim.position.set(-5.9,6,2)
 const sun=new T.DirectionalLight(0xffca8c,8.2)
 sun.position.set(well.slopeX*45,45,well.slopeZ*45)
 sun.castShadow=true
 // Static daylight with a projection covering the whole chamber.
 // Rose keeps the game's separate contact shadow, so this pass runs once.
 sun.shadow.autoUpdate=false
 sun.shadow.needsUpdate=true
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.bias=-.00004
 sun.shadow.normalBias=.017
 // The entry corner projects to -48.71 along the light's horizontal
 // axis. Shift the shadow window without reducing texel density.
 Object.assign(sun.shadow.camera,{near:1,far:122,top:48,bottom:-48,left:-50,right:46})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.radius=2.65
 scene.add(ambient,sun,sun.target,rim)
 const point=(color,strength,range,decay,x,y,z)=>{
   const light=new T.PointLight(color,strength,range,decay)
   light.position.set(x,y,z)
   scene.add(light)
 }
 point(0xffbd6b,19.3,6.65,1.62,2.08,plan.tier.y+1.64,1.23)
 point(0xffbc75,23,13.3,1.46,well.x,well.y-2.35,well.z)
 point(0xffbb76,6.9,6.4,1.46,plan.arrival.x-1,3.9,plan.arrival.z+.45)
 point(0xffb077,8,5.6,1.55,-13.3,8.32,-7.7)
 point(0xffcf9e,22,7,1.51,-5.36,4.75,13.88+plan.entryShift)
 const halo=new T.SpotLight(0xffd093,202,32,.65,.93,1.46)
 halo.position.set(6.08,11.06,-3.68)
 halo.target.position.set(-.7,plan.tier.y+5.1,.7)
 scene.add(halo,halo.target)
 scene.updateMatrixWorld(true)
 return {scene,arch,tree,plan,render:daylitRoom(scene,sun,plan.tier.y)}
}

// Share the shadow state handoff with other Crosscut chambers.
export function daylitRoom(scene,sun,floorY,roof){
 let drawScene
 function render(renderer,cam,draw){
   drawScene??=beams(renderer,scene,floorY,null,roof)
   const {shadowMap,info}=renderer
   const {enabled,needsUpdate}=shadowMap
   const {autoReset}=info
   // Do not consume pending updates of the overworld's two sun maps.
   shadowMap.enabled=true
   shadowMap.needsUpdate=sun.shadow.needsUpdate
   if(autoReset){info.reset();info.autoReset=false}
   try{drawScene(cam,draw)}
   finally{
     shadowMap.enabled=enabled
     shadowMap.needsUpdate=needsUpdate
     info.autoReset=autoReset
   }
 }
 return render
}
