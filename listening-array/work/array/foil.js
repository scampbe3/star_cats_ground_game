import * as T from 'three'
import {makeFoilModel} from './foil-model.js'
import {makeFoilWake} from './foil-wake.js'
import {makeExhaust} from './foil-exhaust.js'
import {makeFoilState,drive,hitBoost,cruise} from './foil-drive.js'
import {ridePose,releasePose,rideWeapon,advanceRideWeapon,cancelRideWeapon} from './ride-pose.js'
import {bikeAudio} from './hover-audio.js'

// Reserve clearance for the waterjet under the keel, including idle bob.
export function foilWater(ground,waterAt,nearby){
 const point={},draft=.3
 return (x,z,r,head)=>{
   const y=waterAt(x,z)
   if(!(ground(x,z)<=y-draft))return NaN
   point.x=x;point.z=z
   for(const b of nearby(point)){
     if(b.skyGuard||b.base>=y+head||b.h<=y-draft)continue
     const dx=Math.max(0,Math.abs(x-b.x)-b.w*.5)
     const dz=Math.max(0,Math.abs(z-b.z)-b.d*.5)
     if(dx*dx+dz*dz<r*r&&(!b.incline||b.incline(x,z)>y-draft))return NaN
   }
   return y
 }
}

// Keep the contact shadow flat when the twin hulls bank.
function waterShadow(){
 const geometry=new T.PlaneGeometry(3.5,5.1,20,24),p=geometry.attributes.position
 const rgba=new T.BufferAttribute(new Float32Array(4*p.count),4)
 for(let i=0;i<p.count;i++){
   const x=Math.abs(p.getX(i)),z=.54-p.getY(i)
   const oval=(u,v,w,d)=>Math.max(0,1-((x-u)/w)**2-((z-v)/d)**2)**2
   rgba.setXYZW(i,1,1,1,Math.max(oval(0,-.22,.78,1.74),oval(.79,1.45,.54,1.49)))
 }
 geometry.setAttribute('color',rgba)
 const m=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,color:0x072937,transparent:true,depthWrite:false}))
 m.name='Water shadow'
 return m
}

// No scene, input handlers, spawn or world imports. The host owns mounting,
// camera and UI. Pass an actor in the same coordinate frame as root to ride.
// With a game state, the host runs its usual bladeCombat pass after update.
export function makeKestrel({x=0,z=0,yaw=0,water,audio}={}){
 const origin={x,z,yaw},state=makeFoilState(origin,water)
 const root=new T.Group(),model=makeFoilModel(),body=model.root,wake=makeFoilWake(),shade=waterShadow()
 const sound=audio&&bikeAudio(audio),exhaust=makeExhaust()
 const bladeAudio=audio||{play(){}}
 const solo={time:0,shots:0,hits:0}
 let rider,combat
 body.add(exhaust.mesh)
 root.name='Kestrel skimmer'
 root.add(body,shade,wake.root)
 function draw(){
   const b=state
   body.position.set(b.x,b.height,b.z)
   body.rotation.set(b.pitch,b.yaw,b.roll,'YXZ')
   model.update(b)
   shade.position.set(b.x+.54*Math.sin(b.yaw),b.y+.009,b.z+.54*Math.cos(b.yaw))
   shade.rotation.set(-Math.PI/2,b.yaw,0,'YXZ')
   shade.material.opacity=.63-.23*b.lift
 }
 function reset(pose=origin){
   Object.assign(state,makeFoilState(pose,water))
   wake.reset();exhaust.reset();sound?.stop();draw()
   if(rider){clearBlade();seat()}
 }
 function control(code){
   if(rider&&!state.stop&&rideWeapon(combat,code))return true
   if((code==='ShiftLeft'||code==='ShiftRight')&&hitBoost(state)){
     sound?.cue('kick')
     return true
   }
   return false
 }
 function seat(){
   rider.root.position.copy(body.position)
   rider.root.quaternion.copy(body.quaternion)
   ridePose(rider,state.time,state.speed,state.steer,state.flare,combat)
 }
 function clearBlade(){
   cancelRideWeapon(combat)
   combat.rideBlade=null
 }
 function release(){
   if(!rider)return
   clearBlade()
   releasePose(rider)
   rider.root.rotation.set(0,state.yaw,0,'YXZ')
   rider=combat=null
   exhaust.reset()
   sound?.stop()
 }
 function update(keys,dt,player,g=solo){
   const b=state,contact=b.contact
   if(rider&&(rider!==player||combat!==g))release()
   drive(b,keys,dt,water)
   draw()
   wake.update(b,dt)
   exhaust.update(b,keys,dt,!!player||!!b.flare||Math.abs(b.speed)>.1)
   if(player){
     rider=player
     combat=g
     if(g===solo)solo.time=b.time
     advanceRideWeapon(combat,dt,bladeAudio,b.yaw)
     seat()
     sound?.run(Math.abs(b.speed)/cruise,b.time,b.flare,(1-b.lift)*Math.min(1,Math.abs(b.speed)/5))
     if(b.contact&&!contact)sound?.cue('bump')
   }
 }
 function dispose(){
   release()
   root.removeFromParent()
   wake.dispose()
   const materials=new Set()
   root.traverse(m=>{
     if(m.isMesh){m.geometry.dispose();materials.add(m.material)}
   })
   for(const m of materials){m.map?.dispose();m.dispose()}
 }
 draw()
 return {root,body,state,update,control,release,reset,dispose}
}
