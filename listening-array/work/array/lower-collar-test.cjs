// After node array/build.cjs --test, exercise the room using the game's actual
// menu, movement, collision, weapons and camera. Never teleport Rose.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function visit(){
 const {abs,atan2,cos,hypot,sin,PI,SQRT1_2}=Math
 const byId=id=>document.getElementById(id)
 const click=id=>byId(id).click()
 function tap(code){
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))
 }
 const {scene:outside,player,renderer}=qa.state
 const p=player.root.position,field=qa.eq,ring=-11.2
 const vec=(x,y,z)=>p.clone().set(x,y,z)
 let room,hz
 function check(ok,what){
   if(!ok)throw Error(hz+' Hz '+what+' near '+p.toArray().join(', '))
 }
 function tick(seconds=1/hz){
   for(let i=0;i<Math.round(seconds*hz);i++)qa.movePlayer(1/hz)
 }
 function checkShoulder(){
   const {cam,g}=qa.state
   const {yaw,pitch}=g
   const back=3.93*cos(pitch)
   const eye=vec(p.x+back*sin(yaw)+.825*cos(yaw),p.y+1.776-3.93*sin(pitch),p.z+back*cos(yaw)-.825*sin(yaw))
   check(cam.fov===54&&cam.position.distanceTo(eye)<.01,'standard on-foot camera')
   byId('game').dispatchEvent(new MouseEvent('mousemove',{movementY:1300,bubbles:true}))
   tick()
   check(g.pitch===-.77&&cam.fov===54,'standard downward view')
   g.pitch=pitch
   tick()
 }
 function checkPress(){
   const stages=[1,2,3,4].map(n=>room.getObjectByName('Plunger '+n))
   const needles=room.getObjectsByProperty('name','Gallery pressure needle')
   const fans=room.getObjectsByProperty('name','Gallery impeller')
   check(needles.length===2&&fans.length===1,'unexpected gallery machinery count')
   const fan=fans[0].getWorldPosition(vec(0,0,0))
   check(fan.z< -35&&fan.x>52,'extractor on wrong side of bend')
   const meters=needles.map(n=>n.getWorldPosition(vec(0,0,0)))
   check(meters.every(m=>m.z< -63.7)&&abs((meters[0].x+meters[1].x)/2-17.095)<.02,
     'pressure gauges off center between end grates')
   const tool=stages[3],{g}=qa.state
   const to=t=>tick(t-g.time)
   const probe=y=>qa.range(vec(4,y,0),vec(-1,0,0))
   const rest=()=>{
     check(needles.every(n=>n.rotation.z>0),'gallery gauges did not return')
     check(stages.every(s=>s.position.length()<.0001),'press did not reset')
     check(abs(qa.range(vec(0,-35,0),vec(0,1,0))-19.75)<.01,'raised point')
     check(probe(-36)>6,'invisible extended tool')
   }
   rest()
   for(const start of [0,6.2]){
     const angles=fans.map(f=>f.rotation.z)
     to(start+1.9)
     check(fans.every((f,i)=>abs(f.rotation.z-angles[i])>.01),'stationary extractor')
     check(tool.position.y< -5&&tool.position.y> -12,'missing downstroke')
     to(start+2.6)
     check(needles.every(n=>n.rotation.z<0),'gallery gauges missed drill stroke')
     let prev=0
     for(const {position:v} of stages){
       check(v.x===0&&v.z===0&&prev-v.y>5.2&&prev-v.y<5.6,'telescoping stroke')
       prev=v.y
     }
     check(probe(-36)>3.3&&probe(-36)<3.65,'missed extended chisel')
     check(abs(probe(-14)-2.42)<.025,'piston collider at ring depth')
     const body=vec(.5,-11.2,0)
     qa.collide(body,.365,body.y)
     // The top of Rose's capsule reaches the wider second stage.
     check(abs(body.x-2.185)<.02,'player contact on extended sleeve')
     to(start+4.5)
     check(tool.position.y> -17&&tool.position.y< -7,'missing upstroke')
     to(start+6.1)
     rest()
   }
 }
 function walk(x,z,y,sprint=false){
   qa.keys.KeyW=true
   qa.keys.ShiftLeft=sprint
   for(let i=0;hypot(x-p.x,z-p.z)>.2;i++){
     check(i<6*hz,'blocked walking to '+[x,z])
     qa.state.g.yaw=atan2(p.x-x,p.z-z)
     tick()
     check(qa.state.g.grounded,'lost footing towards '+[x,z])
   }
   qa.keys.KeyW=qa.keys.ShiftLeft=false
   tick(.3)
   check(hypot(x-p.x,z-p.z)<.5&&abs(p.y-y)<.06,'wrong landing for '+[x,y,z])
 }
 function sealedDoor(x,z,y){
   const distance=()=>hypot(x-p.x,z-p.z)
   qa.state.g.yaw=atan2(p.x-x,p.z-z)
   qa.keys.KeyW=true;tick(.95);qa.keys.KeyW=false;tick(.2)
   tap('KeyE');tick(.5)
   check(distance()<1.35&&abs(p.y-y)<.05&&qa.state.g.grounded,'door collision '+[x,z])
   check(!qa.passage.busy&&qa.state.scene===room&&byId('ladder').hidden,'door connected to another room')
 }
 // s runs out from the middle of the ring face, t runs left from the bend.
 function passage(drop=false){
   const half=2.21,gateX=60.5,gateZ=5,landingZ=gateZ+4.4
   const turn=(gateX+landingZ)*SQRT1_2-8.35,end=(gateX-landingZ)*SQRT1_2
   const rise=10.25*.103,level=ring+rise+3.07
   const grade=3.07/(end-1.4-half)
   const along=vec(SQRT1_2,0,-SQRT1_2)
   function point(s,t,h){
     const a=8.35+s
     const y=ring+.103*Math.max(0,Math.min(s,10.25))+grade*Math.max(0,Math.min(t,end-1.4)-half)
     return vec((a+t)*SQRT1_2,y+h,(a-t)*SQRT1_2)
   }
   function hall(s,t=0){
     const target=point(s,t,0)
     walk(target.x,target.z,target.y,true)
   }
   const down=vec(0,-1,0)
   for(const sign of [-1,1]){
     const side=along.clone().multiplyScalar(sign)
     check(abs(qa.range(point(1,0,.76),side)-half)<.04,'bridge off centre')
     // The three lenses and the facing panels keep the same depth and
     // spacing all the way from the ring across the break in slope.
     const pitch=(turn-half-10.25)/5
     for(let i=-2;i<5;i++){
       const s=10.25+(i+.5)*pitch
       for(const dx of [-.256,0,.256]){
         const h=qa.range(point(s+dx,0,.372),side)
         check(abs(h-(half-.228))<.002,'unmatched side lamp at '+s)
       }
     }
     for(const s of [10.22,10.28]){
       check(abs(qa.range(point(s,0,.67),side)-(half-.095))<.002,'step in lamp panel')
     }
     const outward=vec(sign*SQRT1_2,0,sign*SQRT1_2)
     // Measure the wall panels between the projecting ribs on each leg.
     for(const s of [13,18,28])check(abs(qa.range(point(s,0,1.6),side)-half)<.02,'approach width')
     for(const t of [5,14,24])check(abs(qa.range(point(turn,t,1.6),outward)-half)<.02,'incline width')
     for(const s of [.02,3.4,6.4,10.2,12.4]){
       const h=qa.range(point(s,sign*(half-.29),1),down)
       check(abs(h-.993)<.001,'missing bridge inlay at '+s)
     }
   }
   check(abs(qa.range(point(-.05,0,1),down)-1)<.003,'band across ring entrance')
   const eye=vec(gateX,level+1.5,gateZ),out=vec(0,0,-1)
   function door(open){
     for(const dx of [-.66,0,.66]){
       const ray=qa.range(eye.clone().add(vec(dx,0,1.25)),out,3)
       check(open?ray>2.5:abs(ray-1.25)<.15,'far door '+(open?'blocked':'not square or closed'))
     }
   }
   const mitre=16.5*(Math.SQRT2-1)
   const route=[[60.5,3],[60.5,-13],[60.5,-22-mitre],[32.5+16.5*SQRT1_2,-33.5-16.5*SQRT1_2],
                [21+mitre,-61.5],[8.2,-61.5]]
   function ledge([x,z]){
     walk(x,z,level,true)
     check(abs(qa.range(vec(x,level+1,z),vec(0,-1,0))-1)<.05,'far walkway mesh missing')
   }
   for(const s of [3,9,17,turn])hall(s)
   hall(turn,12)
   door(false)
   // The ceiling rises with the ramp even where the new hall passes
   // outside the original chamber. A jumping player stays in this hall.
   if(!drop){
     hall(turn,25)
     const landing=p.clone()
     tap('Space');tick(.32)
     check(!qa.state.g.grounded&&p.y>landing.y+.9,'jump under inclined ceiling')
     tick(.86)
     check(qa.state.g.grounded&&p.distanceTo(landing)<.24,'jump left the incline')
   }
   hall(turn,end)
   ledge([gateX,gateZ+1.2])
   door(true)
   ledge([gateX,gateZ])
   ledge(route[0]);ledge(route[1])
   // The old path is open air, with a full chasm on the backs of the piers.
   for(const x of [46.5,51,57.8]){
     check(qa.range(vec(x,level+1,-13),down,6)>5,'deck still crosses the chasm')
     check(qa.state.interior.floor(x,-13,level)<level-6,'invisible chasm floor')
   }
   const viewer=vec(route[1][0],level+1.55,-13)
   const across=vec(23.5,1.58,-13).sub(viewer)
   const distance=across.length()
   check(qa.range(viewer,across.normalize(),distance+.5)>distance,
     'old chasm wall still blocks the other gallery')
   // The corner pier looks down the bisector. Probe both return pipes
   // above and below the deck, and the solid caps beyond either end.
   const spacing=(23*Math.SQRT2+27)/5
   for(let i=-2;i<=2;i++){
     const angle=i<0?PI/4:i>0?0:PI/8
     const inward=vec(-cos(angle),0,sin(angle))
     const x=44+i*spacing*inward.z,z=-22-i*spacing*inward.x
     for(const dx of [-.34,.34]){
       const sample=y=>qa.range(vec(x+dx*inward.z,y,z-dx*inward.x).addScaledVector(inward,-2),inward)
       for(const y of [3,-20])check(abs(sample(y)-1.703)<.01,'misaligned return pipe '+i)
       for(const y of [11,-28])check(sample(y)<1.65,'missing pipe frame '+i)
     }
   }
   door(false)
   check(qa.state.scene===room&&!qa.passage.busy,'far walkway left the drill room')
   if(drop)return fallAndRecover(ring,PI/2)
   for(const point of route.slice(2))ledge(point)
   for(const point of route.slice(0,-1).reverse())ledge(point)
   ledge([gateX,gateZ])
   door(true)
   hall(turn,end)
   hall(turn,12)
   door(false)
   for(const s of [turn,17,9,3,0])hall(s)
 }
 function checkWindow(){
   walk(-1.93,-17.4,0)
   qa.state.g.yaw=0
   qa.keys.KeyW=true;tick(.95);qa.keys.KeyW=false;tick(.2)
   check(p.z>-20.4&&p.z< -19&&qa.state.g.grounded,'walked through the observation pane')
   // A clear view must not let shots or the shoulder camera cross the pane.
   for(const side of [-1,1]){
     const eye=vec(-1.93,2.5,-20.72+side*3),toward=vec(0,0,-side)
     check(abs(qa.range(eye,toward)-3)<.12,'shot missed the glass from '+side)
     check(abs(qa.range(eye,toward,4,true)-2.83)<.12,'camera missed the glass from '+side)
   }
   walk(-1.93,-17.4,0)
 }
 function boothLip(){
   // Sight down the hatch seam. The lamp lenses project 55 mm past
   // each riser, and the recorder's central lamp faces the same line.
   for(const s of [-1,1])for(let i=0;i<3;i++){
     const lens=qa.range(vec(-1.93,.332+.18*i,-26.04),vec(s,0,0))
     check(abs(lens-(5.05+.48*i-.055))<.006,'stair lamp off axis')
   }
   const gauge=qa.range(vec(-1.93,4.107,-26.04),vec(-1,0,0))
   check(abs(gauge-7.805)<.01,'recorder off axis')
   // Walk straight at each face. Measure clearance against the rendered
   // riser so an invisible barrier in the old position also fails.
   const {g}=qa.state
   for(const side of [-1,1,0]){
     walk(-1.93+side*3.55,-27.3,.24)
     const dir=vec(side*.49,0,-1).normalize()
     g.yaw=atan2(-dir.x,-dir.z)
     qa.keys.KeyW=true;tick(.75);qa.keys.KeyW=false;tick(.3)
     const gap=qa.range(vec(p.x,.45,p.z),dir,1)
     check(g.grounded&&abs(p.y-.24)<.01&&abs(gap-.365)<.02,'operator well lip '+side)
   }
   qa.keys.KeyW=true;tap('Space');tick(.36);qa.keys.KeyW=false;tick(.65)
   check(g.grounded&&abs(p.y-.78)<.01,'could not jump onto rear walkway')
   g.yaw=PI
   qa.keys.KeyW=true;tick(.7);qa.keys.KeyW=false;tick(.35)
   check(g.grounded&&abs(p.y-.24)<.01,'could not step off rear walkway')
 }
 function gallery(){
   const landing=[22.8,-4.15,0],bend=[22.8,-12.83,0],corner=[9.65,-26.04,.78]
   const rim=[17.4,-4.15,0],booth=[5.15,-26.04,.78]
   function threshold(x,z,y){
     walk(x,z,y)
     check(qa.range(vec(x-1.25,y+1.5,z),vec(1,0,0))>2.5,'door panels blocking open passage')
   }
   walk(...rim)
   threshold(20.72,-4.15,0)
   walk(...landing)
   walk(...bend)
   walk(...corner,true)
   check(qa.range(vec(19.72,1.53,-4.15),vec(1,0,0),2)<1.1,'rim door failed to close')
   threshold(6.07,-26.04,.78)
   walk(...booth)
   walk(5.12,-22.14,.78)
   qa.state.g.yaw=PI
   qa.keys.KeyW=true;tick(.5);qa.keys.KeyW=false;tick(.25)
   check(p.z< -21.4&&p.z> -21.9,'crossed the wall beside the booth glass')
   walk(...booth)
   // Descend into the operator well, ascend opposite, then circle back
   // on the rear walkway without jumping or cutting through furniture.
   walk(-1.93,-26.04,.24)
   check(qa.state.scene===room&&!qa.passage.busy,'unexpected scene change in booth')
   if(hz===60)qa.drawWorld()
   boothLip()
   walk(-1.93,-26.04,.24)
   walk(-9.01,-26.04,.78)
   walk(-9.01,-30.65,.78)
   walk(5.15,-30.65,.78)
   walk(...booth)
   walk(...corner)
   walk(...bend,true)
   check(qa.range(vec(7.07,2.28,-26.04),vec(-1,0,0),2)<1.1,'booth door failed to close')
   walk(...landing)
   walk(...rim)
 }
 function face(i,r,y){
   const a=i*PI/4
   walk(sin(a)*r,-cos(a)*r,y,y===0)
 }
 // Approach every corner along the walkable deck. Both spawns lie on
 // the southwest face. A full loop must bring Rose back to that face.
 function circuit(y){
   const r=y===0?17.4:7.05
   for(let i=5;i<=13;i+=.5){
     face(i,i%1?r/cos(PI/8):r,y)
     if(y===0&&(i===8||i===10)){
       if(i===8)checkWindow()
       else gallery()
       face(i,r,y)
     }
     if(y===ring&&i===8){
       walk(-1.4,-12.4,ring)
       sealedDoor(-1.4,-14.5,ring)
       face(i,r,y)
     }
     if(y===ring&&i===11){
       passage()
       face(i,r,y)
     }
   }
 }
 function stepOff(yaw=atan2(p.x,p.z)){
   qa.state.g.yaw=yaw
   qa.keys.KeyW=true
   for(let i=0;qa.state.g.grounded;i++){
     check(i<hz*2,'could not step off the edge');tick()
   }
   qa.keys.KeyW=false
 }
 function fallAndRecover(y,yaw){
   stepOff(yaw)
   let lowest=p.y
   for(let i=0;i<5*hz;i++){
     tick();lowest=Math.min(lowest,p.y)
     if(lowest<-16&&qa.state.g.grounded)break
   }
   tick(.65)
   check(lowest<-16&&qa.state.g.grounded&&abs(p.y-y)<.06,'fall recovery on wrong deck')
   check(qa.state.scene===room&&!qa.passage.busy,'pit sent Rose out of the room')
 }
 function ridePress(){
   const {g,interior}=qa.state,tool=room.getObjectByName('Plunger 4')
   const top=()=>tool.position.y-2.99
   const side=hz===60?1:-1
   for(let i=5.5;i<=(side===1?10:6);i+=.5)face(i,i%1?7.05/cos(PI/8):7.05,ring)
   walk(side*6.32,0,ring)
   const start=Math.ceil((g.time-3.5)/6.2)*6.2+3.5
   tick(start-g.time)
   g.yaw=atan2(p.x,p.z)
   qa.keys.KeyW=true;tap('Space');tick(.9);qa.keys.KeyW=false
   tick(.4)
   check(g.grounded&&side*p.x>2&&side*p.x<2.76&&abs(p.y-top())<.002,'missed press from ring')
   let low=p.y,high=p.y
   for(let i=0;i<Math.round(6.2*hz);i++){
     tick()
     check(g.grounded&&abs(p.y-top())<.002&&!qa.passage.busy,'lost contact on press')
     check(abs(g.floor-top())<.002&&g.collarEntry[4]===ring,'press overwrote last safe walkway')
     low=Math.min(low,p.y);high=Math.max(high,p.y)
   }
   check(low< -25&&high> -3,'incomplete ride')
   // Jump from the rising shoulder. The piston must let go at the edge.
   g.yaw=-side*PI/2;qa.keys.KeyW=true;tap('Space');tick()
   check(!g.grounded&&g.speedY>0,'could not jump off the drill')
   tick(1);qa.keys.KeyW=false;tick(.65)
   check(g.grounded&&abs(p.y-ring)<.01&&side*p.x>5.76&&!qa.passage.busy,'missed ring on return')
 }
 for(hz of [30,60,120]){
   click('collar');tick(.2)
   const {scene,interior,g}=qa.state
   room??=scene
   check(scene===room&&scene!==outside&&interior.scene===scene&&qa.eq!==field,'room not isolated')
   check(!g.inDryDock&&byId('daylight').hidden&&!qa.nearby(p).length&&qa.waterAt(0,0)===-Infinity,'overworld leak')
   check(g.grounded&&abs(p.y)<.03,'upper spawn')
   const upper=p.clone()
   if(hz===60){
     const shadows=renderer.shadowMap.enabled
     qa.drawWorld()
     check(renderer.shadowMap.enabled===shadows&&!renderer.getRenderTarget(),'render state leak')
   }
   // The upper deck cannot serve as a hidden floor in the shaft.
   const down=vec(0,-1,0)
   check(abs(qa.range(vec(0,2,17),down)-2)<.08,'upper deck ray')
   check(abs(qa.range(vec(0,2,7),down)-13.2)<.08,'ring deck ray')
   check(qa.range(vec(0,2,4),down)>18,'false floor in pit')
   const shaft=qa.range(vec(0,1,7),vec(0,0,-1))
   check(shaft>4&&shaft<7,'missed central shaft')
   for(const sign of [-1,1]){
     const tip=qa.range(vec(sign*4,-14,0),vec(-sign,0,0))
     check(tip>3.3&&tip<3.6,'chisel contact')
   }
   checkShoulder()
   checkPress()
   // An about-face from the rim spawn should point straight at the seal.
   const back=vec(sin(g.yaw),0,cos(g.yaw))
   const seal=qa.range(vec(p.x,1.5,p.z),back)
   check(abs(seal-3.75)<.08,'missing rim entrance behind spawn')
   sealedDoor(upper.x+back.x*4.28,upper.z+back.z*4.28,0)
   check(abs(upper.distanceTo(p)+.365-seal)<.1,'rim entrance contact')
   circuit(0)
   fallAndRecover(0)
   // The open ledge beside the upper entrance drops into its own chasm.
   for(let i=5;i<=10;i+=.5)face(i,i%1?17.4/cos(PI/8):17.4,0)
   walk(17.4,-4.15,0)
   walk(22.8,-4.15,0)
   walk(22.8,-8,0)
   fallAndRecover(0,-PI/2)
   check(p.distanceTo(upper)<.1,'chasm recovery did not return to rim')
   tap('KeyP');click('entry');tick(.2)
   check(qa.state.scene===room&&p.distanceTo(upper)<.05,'upper restart')
   // The broad northern extension is a real landing below the upper rim.
   for(let i=5;i<=8;i+=.5)face(i,i%1?17.4/cos(PI/8):17.4,0)
   stepOff();tick(1.8)
   check(qa.state.g.grounded&&abs(p.y-ring)<.05&&p.z<-8.35,'missed the north landing')
   walk(0,-7.05,ring)
   fallAndRecover(ring)
   tap('KeyP');click('back')
   check(qa.state.scene===outside&&qa.eq===field&&!qa.state.interior,'menu exit')
   click('collarring');tick(.2)
   check(qa.state.scene===room&&qa.state.g.grounded&&abs(p.y-ring)<.05,'lower spawn')
   checkShoulder()
   checkPress()
   const lower=p.clone()
   for(let i=5;i>=3;i-=.5)face(i,i%1?7.05/cos(PI/8):7.05,ring)
   passage(true)
   check(p.distanceTo(lower)<.1,'far chasm recovery did not return to ring')
   circuit(ring)
   if(hz===60)qa.drawWorld()
   tap('Digit3');tick(.55)
   byId('game').dispatchEvent(new MouseEvent('mousedown',{button:0}))
   tick();window.dispatchEvent(new MouseEvent('mouseup',{button:0}));tick(.1)
   check(qa.state.g.shots===1&&qa.state.g.ammo===11,'pistol')
   tap('KeyP');click('entry');tick(.2)
   check(qa.state.scene===room&&p.distanceTo(lower)<.05&&!qa.state.g.shots,'ring restart')
   ridePress()
   tap('KeyP');click('entry');tick(.2)
   face(5,7.05,ring)
   qa.state.g.yaw=-3*PI/4
   const kit=qa.eq
   check(kit.deploy(),'sentry deployment');tick(1.2)
   check(kit.turret&&abs(kit.turret.root.position.y-ring)<.05,'sentry missed the ring')
   tap('KeyP');click('back')
   check(qa.state.scene===outside&&!qa.state.interior&&qa.eq===field&&!kit.turret,'equipment leaked')
 }
 click('grotto');tick()
 check(qa.state.scene===outside&&!qa.state.interior&&abs(p.z+715)<.1&&!byId('daylight').hidden,'grotto')
 click('coast');tick();qa.drawWorld()
 check(qa.state.scene===outside&&abs(p.x-5.66)<.01&&!qa.passage.busy,'coast')
 byId('game').dispatchEvent(new MouseEvent('mousemove',{movementY:1300,bubbles:true}));tick()
 check(qa.state.g.pitch===-.77,'shaft camera carried over to coast')
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540},offline:true}),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))})
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa,null,{timeout:100000})
   await page.evaluate(async()=>{
     const done=new Promise(resolve=>requestAnimationFrame(resolve))
     window.requestAnimationFrame=()=>0
     document.getElementById('game').requestPointerLock=()=>{}
     await done
   })
   await page.evaluate(visit)
   assert.deepEqual(errors,[])
   console.log('Lower Collar booth, both galleries, glass, drill rides, loops, doors, falls, gear and scene isolation passed at 30, 60 and 120 Hz')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
