import * as T from 'three'
import {keepPalette} from './materials.js'
import {entryShift} from './layout.js'
import {batch} from '../temple/index.js'
import {roomKit,batchLights} from './kit.js'
import {keepCollision} from './collision.js'
import {shaft} from './shaft.js'
import {decks,approach} from './decks.js'
import {wings} from './wings.js'
import {captainGate} from './doors.js'
import {captain} from './captain.js'
import {passages} from './passages.js'
import {rationCourt} from './rations.js'
import {liftWell} from './well.js'
import {keepLift} from './cage.js'

export {keepEntry} from './layout.js'

// Blind end of the arrival gallery. The iris is sealed in this test room.
function arrival(ctx){
 const {box,solid,point}=ctx
 // A low sill catches a forward step on arrival without hiding the bridge.
 box(0,2.563,21.94,approach*2,.347,.165,'side')
 box(0,2.734,21.94,approach*2,.043,.174,'bronze')
 solid(-approach,approach,2.4,2.755,21.85,22.03)
 const end=ctx.local(0,2.4,30,Math.PI)
 end.box(0,5.34,.005,32,10.68,.46,'wall')
 end.solid(-16,16,0,10.68,-.24,.24)
 end.box(0,10.83,1.9,32,.55,4.7,'blade')
 end.box(0,10.54,4.19,32,.15,.09,'copper')
 for(const s of [-1,1]){
   box(s*15.85,6.18,26,.51,9.16,8.06,'wall')
   solid(s*15.6,s*16.1,2.4,11,22,30)
   for(let i=0;i<2;i++){
     const y=2.24+i*2.25
     end.poly([[s*3,y-1.46],[s*6,y+.53],[s*15.6,y+.53],[s*15.6,y+2.13],[s*6,y+2.13],[s*3,y+.25]],.251,.45,'wine')
     end.beam([s*6,y+2.13,.459],[s*15.6,y+2.13,.459],.045,.045,'bronze')
   }
   end.box(s*5.6,.33,1.05,.59,.66,.69,'metal')
   end.box(s*5.6,.76,1.05,.4,.21,.47,'light')
   end.solid(s*5.25,s*5.95,0,.88,.65,1.43,'deck')
   end.point(s*4.97,1.62,1.92,6.5,6)
 }
 for(const [a,b,z,m] of [[0,4.52,.51,'seal'],[3.91,4.42,.559,'metal'],[4.34,4.386,.58,'bronze'],[0,3.78,.606,'wall']]){
   const disc=end.mesh(new T.RingGeometry(a,b,64),m)
   disc.position.set(0,4.47,z)
 }
 for(let i=0;i<16;i++){
   const a=i*Math.PI/8,s=Math.sin(a),c=Math.cos(a)
   end.beam([0,4.47,.612],[s*3.78,4.47+c*3.78,.612],.024,.024,'seal')
 }
 for(let i=0;i<4;i++){
   const arc=end.mesh(new T.RingGeometry(3.83,3.904,24,1,.27+i*Math.PI/2,1.01),'ember')
   arc.position.set(0,4.47,.639)
 }
 end.box(0,4.47,.659,2.89,.324,.118,'seal')
 end.box(0,4.47,.734,.37,.078,.036,'light')
 end.solid(-3.51,3.51,0,7,.23,.65)
 point(0,6,24,12,10)
}

export function createKeep(getY,audio){
 const scene=new T.Scene(),arch=new T.Group()
 scene.name='Crosscut · Officers’ Keep'
 scene.background=new T.Color(0x392c38)
 scene.fog=new T.FogExp2(0x332330,.0054)
 const mat=keepPalette(),physics=keepCollision(getY)
 scene.add(arch)
 const ctx=roomKit(scene,arch,mat,physics)
 decks(ctx)
 wings(ctx)
 arrival(ctx.local(0,0,entryShift))
 captain(ctx)
 const gate=captainGate(ctx,audio)
 const tunnels=passages(ctx,audio)
 rationCourt(ctx)
 liftWell(ctx)
 const lift=keepLift(ctx,audio)
 batch(arch)
 batchLights(arch)
 const collision=physics.finish(arch,[...gate.leaves,...tunnels.leaves,...lift.bodies])
 // Keep the distant, unreachable shell out of the collision tree.
 const distance=new T.Group()
 scene.add(distance)
 shaft(roomKit(scene,distance,mat,physics))
 batch(distance)
 const ambient=new T.HemisphereLight(0xe3d6ff,0xc79f9b,.77)
 const rim=new T.DirectionalLight(0xffd3b9,.76)
 rim.position.set(-5.5,6,2.75)
 scene.add(ambient,rim)
 scene.updateMatrixWorld(true)
 // Keep a fixed number of local lights in the shader. Fade distant pools
 // before exchanging them so a turn at a passage never recompiles it.
 const lamps=scene.children.filter(o=>o.isPointLight).map(light=>({light,power:light.intensity,d:0}))
 const budget=24
 function render(renderer,cam,draw){
   for(const l of lamps)l.d=l.light.position.distanceTo(cam.position)
   lamps.sort((a,b)=>a.d-b.d)
   const limit=Math.min(38,lamps[budget]?.d??38)
   for(let i=0;i<lamps.length;i++){
     const {light,power,d}=lamps[i]
     light.visible=i<budget
     light.intensity=power*(1-T.MathUtils.smoothstep(d,limit*.72,limit))
   }
   const shadows=renderer.shadowMap.enabled
   renderer.shadowMap.enabled=false
   try{draw()}finally{renderer.shadowMap.enabled=shadows}
 }
 function reset(){gate.reset();tunnels.reset();lift.reset()}
 function advance(dt,p,g){
   gate.advance(dt,p)
   tunnels.advance(dt,p)
   lift.advance(dt,p,g)
 }
 function prompt(p,g){return gate.prompt(p,g)||lift.prompt(p,g)}
 function toggle(p,g){
   if(lift.prompt(p,g))lift.start()
   else if(gate.prompt(p,g))gate.toggle()
 }
 reset()
 return {scene,render,reset,advance,prompt,toggle,...collision}
}
