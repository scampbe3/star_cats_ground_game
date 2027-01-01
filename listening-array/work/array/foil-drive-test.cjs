// Standalone water trials. No world, spawn, DOM or renderer required.
const assert=require('node:assert/strict')
const {Box3,Group}=require('three')
const {makeFoilState,drive,hitBoost,cruise,recharge}=require('./foil-drive.js')
const {makeKestrel,foilWater}=require('./foil.js')
const w={KeyW:true},s={KeyS:true},brake={Space:true}

function trial(hz,water,origin){
 const b=makeFoilState(origin,water)
 function run(seconds,keys={}){
   for(let i=0;i<Math.round(hz*seconds);i++){
     drive(b,keys,1/hz,water)
     assert(Number.isFinite(b.x+b.z+b.speed+b.roll+b.pitch+b.height+b.yaw+b.slip))
     assert(b.lift>=0&&b.lift<=1&&Math.abs(b.roll)<.06)
     // The higher of the two keel centres at z=.9 must still touch water.
     const keel=.357*Math.cos(b.roll)+.79*Math.abs(Math.sin(b.roll))
     assert(b.height+keel*Math.cos(b.pitch)-.9*Math.sin(b.pitch)<=b.y+.001,'hull lifted clear of water')
   }
 }
 return {b,run}
}

let reference
for(const hz of [30,60,120,144]){
 const {b,run}=trial(hz)
 run(1,{KeyD:true})
 assert.equal(b.yaw,0,'rudder turned a stationary hull')
 run(1,w)
 assert(b.speed>2.8&&b.speed<4&&b.height<-.42)
 run(1,w)
 assert(b.pitch<0&&b.lift>.1&&b.lift<.5,'missing transition onto plane')
 run(4,w)
 assert.equal(b.speed,cruise)
 assert(Math.abs(b.height-b.y+.408)<.01&&b.lift>.99,'unexpected cruising waterline')
 assert(hitBoost(b))
 run(.5,w)
 assert(b.flare>.9&&b.speed>cruise+2&&!hitBoost(b))
 run(1,{...w,KeyD:true})
 assert(b.yaw<-.45&&b.roll>.02&&b.x<0&&b.slip>2.5,'missing outward drift')
 assert(!b.flare&&b.speed<cruise+1)
 const yaw=b.yaw
 run(.5)
 assert(b.yaw<yaw-.1&&b.speed>13&&b.slip>0,'should carry momentum after release')
 if(!reference)reference=[b.x,b.z]
 assert(Math.hypot(reference[0]-b.x,reference[1]-b.z)<.06,'frame rate changed path')
 run(3,brake)
 assert(!b.speed&&!b.slip&&b.lift<.01&&b.height<-.42)
 run(recharge-5)
 assert(hitBoost(b),'boost did not recharge')
 run(.25,w)
 run(.5,{...w,...s})
 assert(!b.flare&&!b.speed,'brake must cancel the burst')
 run(2,s)
 const before=b.yaw
 run(1,{...s,KeyA:true})
 assert(b.speed< -3&&b.yaw<before-.7&&b.lift<.01,'reverse should swing the stern')
}

// A small post clips just one bow during a burst, even on a long frame.
for(const side of [-1,1]){
 const post=(x,z,r)=>Math.hypot(x-side*.79,z-73)<r+.05?NaN:-14
 const {b,run}=trial(10,post)
 run(6,w)
 assert(hitBoost(b))
 run(1,w)
 assert(b.contact&&!b.speed&&!b.flare&&b.z>70&&b.z<70.47)
 assert(!hitBoost(b))
 run(1,s)
 assert(!b.contact&&b.z<69.4&&b.height< -14.4)
}

// Close clearance over the bows is fine until Rose reaches the lintel.
const bridge=(x,z,r,head)=>z+r>8&&head>1.6?NaN:2
const under=trial(60,bridge)
under.run(4,w)
assert(under.b.contact&&under.b.z>6.7&&under.b.z<6.9)
assert.throws(()=>makeFoilState({z:7},bridge),RangeError)
const lock=trial(60,(x,z)=>z>12?-9:0)
lock.run(5,w)
assert(lock.b.contact&&lock.b.z<9.7&&lock.b.y===0,'drove over a spillway')
const stern=trial(60,(x,z,r)=>x-r< -4?NaN:0,{yaw:Math.PI/2})
stern.run(3,s)
assert(stern.b.contact&&stern.b.x> -2.5&&stern.b.x< -2.4)
// The hull centre stays clear but turning the long bow would hit the quay.
const side=trial(60,(x,z,r)=>x-r< -1.26?NaN:0)
side.run(1,{...w,KeyD:true})
assert(side.b.contact&&side.b.yaw>-.07&&side.b.yaw<-.05)
side.run(1,s)
assert(!side.b.contact&&side.b.speed< -2)

// Exercise the actual asset and coast adapter without loading a level.
const pier={x:-.79,z:60,w:.2,d:.3,base:-18,h:2}
const bridgeDeck={x:0,z:18,w:10,d:4,base:-11,h:-10}
const water=foilWater((x,z)=>x>5?-14.15:-14.35,()=>-14,()=>[pier,bridgeDeck])
assert.throws(()=>makeKestrel({x:5,water}),RangeError)
const craft=makeKestrel({water})
const wash=craft.root.getObjectByName('Kestrel · hull wash').children[0]
const exhaust=craft.body.getObjectByName('Twin exhaust')
assert(!craft.root.parent&&!wash.visible&&!exhaust.visible)
assert(new Box3().setFromObject(craft.body,true).min.y-craft.body.position.y>=.15,'protruding skate')
let triangles=0
craft.body.traverse(m=>{
 if(!m.isMesh)return
 const g=m.geometry
 triangles+=g.index.count/3
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
 assert(g.index.array.every(i=>i<g.attributes.position.count))
})
assert(triangles>0&&triangles<10000)
for(let i=0;i<240;i++)craft.update(w,1/60)
assert(craft.state.z>18&&Math.abs(craft.body.position.y+14.408)<.01&&wash.visible)
assert(exhaust.visible&&exhaust.material.uniforms.power.value>.99)
assert(wash.geometry.drawRange.count>0&&wash.geometry.drawRange.count<=wash.geometry.attributes.position.count)
assert(craft.control('ShiftRight')&&!craft.control('ShiftLeft'))
for(let i=0;i<120;i++)craft.update(w,1/60)
assert(craft.state.contact&&craft.state.z<57.5&&!wash.visible)
craft.reset()
assert(!exhaust.visible&&!exhaust.material.uniforms.power.value)
assert(!craft.state.cool&&craft.body.position.z===0&&craft.body.position.y===-14.46)

// Exercise the controller without an audio bus or the browser's rig loader.
const actor={root:new Group(),back:new Group(),primary:1,setPrimary(i){this.primary=i},pose(){}}
const g={time:30,shots:0,hits:0}
function mounted(frames,keys={}){
 for(let i=0;i<frames;i++){
   g.time+=1/60
   craft.update(keys,1/60,actor,g)
 }
}
assert(!craft.control('KeyX'))
mounted(1)
assert(!craft.control('KeyF'))
assert(craft.control('Mouse0'))
mounted(2)
assert(g.rideBlade.drawn&&!g.rideBlade.queue.length&&!g.slash&&actor.primary===0)
craft.control('Mouse0')
craft.control('Mouse0')
mounted(38,w)
const fore=g.slash
assert(fore.kind==='light'&&actor.primary===1)
assert(fore.dir.x===-Math.cos(craft.state.yaw))
assert(craft.control('ShiftLeft'))
mounted(25,{...w,KeyA:true})
assert(g.slash.kind==='medium'&&g.slash.hits!==fore.hits&&g.shots===2)
assert(craft.state.flare>0&&craft.state.yaw>0&&g.slash.dir.z===-Math.sin(craft.state.yaw))
mounted(27,w)
assert(!g.slash&&craft.state.speed>0)
assert(!craft.control('Mouse2'))
mounted(8)
assert(!g.slash&&g.shots===2)
craft.control('Mouse0')
mounted(8)
assert(g.slash.kind==='light'&&g.shots===3)
craft.reset()
assert(!g.slash&&!g.rideBlade&&actor.primary===0)
craft.update({},0,actor)
assert(craft.control('KeyX'))
for(let i=0;i<32;i++)craft.update({},1/60,actor)
assert(actor.primary===1)
craft.release()
assert(actor.primary===1&&!craft.control('Mouse0'))
craft.dispose()
console.log('Kestrel water trials passed')
