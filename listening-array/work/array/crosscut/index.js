import * as T from 'three'
import {random} from '../highland-stone.js'
import {highlandGround as ground,crown} from '../highland-plan.js'
import {impactRocks} from './collision.js'
import {weather} from './weather.js'
import {finish,toolkit} from './kit.js'
import {horizon} from './horizon.js'
import {canopy} from './canopy.js'
import {keel,keelMount} from './keel.js'
import {dress} from './dress.js'

// Gameplay owns both clocks. The visible frame can be restored exactly after
// pausing or returning, without proximity or a daylight update starting a pass.
let inspection=0,opening=0
export function setGate(scanProgress=0,openProgress=0){
 inspection=T.MathUtils.clamp(scanProgress,0,1)
 opening=T.MathUtils.clamp(openProgress,0,1)
}

function debris(base,geo){
 const bank=geo.bank()
 impactRocks(bank)
 const stones=bank.finish('impact')
 stones.material=stones.material.clone();stones.material.color.setHex(0x857569)
 base.add(stones)
 // Chips from the impact collect against the sides of the old pool.
 const rng=random(778),geom=new T.DodecahedronGeometry(1,0)
 const dirt=new T.MeshLambertMaterial({color:0x735943})
 const pebbles=new T.InstancedMesh(geom,dirt,210),tmp=new T.Object3D()
 let n=0
 for(const [x,z,r] of [[-6,.68,2.9],[-4.8,4.32,1.31],[-3,5.3,.81],[8.8,3.25,1.65],[9.6,.7,1.7],[7,-3.2,.86],[-4.65,-4.5,1.1]]){
   for(let k=0;k<30;k++){
     const a=rng(0,6.283),t=rng(),X=x+r*Math.cos(a)*t,Z=z+r*Math.sin(a)*t,sz=(.033+.21*rng()**4)*(1.14-.66*t)
     const y=ground(202-X,-681+Z)-crown+.51
     tmp.position.set(X,y-.018,Z);tmp.rotation.set(rng(-.32,.32),a,rng(-.23,.23))
     tmp.scale.set(sz*1.42,sz*rng(.41,.98),sz);tmp.updateMatrix()
     pebbles.setMatrixAt(n,tmp.matrix)
     pebbles.setColorAt(n++,new T.Color().setScalar(rng(.39,.96)))
   }
 }
 pebbles.receiveShadow=true;pebbles.castShadow=true;base.add(pebbles)
}

function dryBed(geo,origin,setback){
 const {position:p,color:c}=geo.floor.geometry.attributes,v=new T.Vector3()
 for(let i=0;i<p.count;i++){
   if(p.getY(i)>=crown-.04||c.getX(i)>=c.getZ(i)||v.fromBufferAttribute(p,i).distanceTo(origin)>=20)continue
   const d=p.getZ(i)+681, m=1-.39*T.MathUtils.smoothstep(d,-5.7,3)-.38*T.MathUtils.smoothstep(d,setback+.41,setback+3.6)
   const tone=c.getY(i)*m
   c.setXYZ(i,tone*1.18,tone*.81,tone*.52)
 }
 c.needsUpdate=true
}

export function crosscut(scene,geo,onLampPower){
 const mat=finish(geo.field)
 // Separate exterior lighting from the moving scanner and gate signals.
 mat.lamp=mat.light.clone()
 const world=new T.Group(),base=new T.Group()
 world.name='Crosscut Summit VII'
 world.scale.x=-1
 world.position.set(202,crown,-681)
 scene.add(world)
 base.position.y=-.51
 world.add(base)

 const shell=new T.Group(),overhang=new T.Group(),underside=new T.Group()
 base.add(shell,overhang,underside)
 const {wall,visor,shutters,folds}=horizon(toolkit(shell,mat))
 wall.position.z=7
 visor.position.z=-4
 overhang.position.y=-2
 const frames=canopy(toolkit(overhang,mat),shutters,-visor.position.z,overhang.position.y)
 const {scale,lipY,lipZ}=keelMount
 underside.scale.setScalar(scale)
 underside.position.set(0,lipY*(1-scale),lipZ*(1-scale)-1.12*scale)
 keel(toolkit(underside,mat))
 const scan=dress({T,mat,base,overhang,wall,visor,keel:underside,toolkit,folds,frames,
   ground:(x,z)=>ground(202-x,-681+z)-crown+.51})
 debris(base,geo)
 dryBed(geo,world.position,wall.position.z)
 weather(base,geo)

 // Keep the extra grazing light and the gate lamps local to the summit.
 const rim=new T.DirectionalLight(0xffd4a6,1.27)
 rim.target.position.set(202,90,-696)
 rim.position.copy(rim.target.position).add(new T.Vector3(105,43,-115))
 scene.add(rim.target,rim)
 const lights=[rim],lamps=[]
 world.traverse(o=>{
   if(o.isLight)lights.push(o)
   if(o.userData.gateLamp)lamps.push([o,o.intensity])
 })
 const glass=new T.Color(0x606e6b)
 onLampPower(power=>{
   mat.lamp.color.lerpColors(glass,mat.light.color,power)
   for(const [lamp,intensity] of lamps)lamp.intensity=intensity*power
 })
 for(const l of lights)l.visible=false

 let lastScan=0,lastOpen=0
 return (time,cam)=>{
   const d=Math.hypot(cam.position.x-202,cam.position.z+691)
   world.visible=d<350
   rim.intensity=1.27*(1-T.MathUtils.smoothstep(d,52,95))
   for(const l of lights)l.visible=d<99
   if(lastScan!==inspection||lastOpen!==opening){
     scan(inspection,opening)
     lastScan=inspection
     lastOpen=opening
   }
 }
}
