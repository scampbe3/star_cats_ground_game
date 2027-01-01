// Run after node array/build.cjs --test. Walk each route with the same
// movement, camera and equipment code used by the offline release.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function visit(){
 const {PI,abs,atan2,hypot}=Math
 const byId=id=>document.getElementById(id)
 const click=id=>byId(id).click()
 function tap(code){
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))
 }
 const {scene:outside,player,renderer}=qa.state
 const p=player.root.position,field=qa.eq
 const vec=(x,y,z)=>p.clone().set(x,y,z)
 const forward=vec(1,0,0),down=vec(0,-1,0)
 const deck=15.24,lanes=[-29.6,-15.15,15.15,29.6]
 let room,hz,filledAt
 function check(ok,what){
   if(!ok)throw Error(hz+' Hz '+what+' near '+p.toArray().join(', '))
 }
 function tick(seconds=1/hz){
   for(let i=0;i<Math.round(hz*seconds);i++)qa.movePlayer(1/hz)
 }
 function walk(x,z,y=0,sprint=true){
   const budget=hz*(2+hypot(x-p.x,z-p.z)/4)
   qa.keys.KeyW=true
   qa.keys.ShiftLeft=sprint
   for(let i=0;hypot(x-p.x,z-p.z)>.2;i++){
     check(i<budget,'blocked walking to '+[x,z])
     qa.state.g.yaw=atan2(p.x-x,p.z-z)
     tick()
     check(qa.state.g.grounded,'lost footing toward '+[x,z])
   }
   qa.keys.KeyW=qa.keys.ShiftLeft=false
   tick(.3)
   check(hypot(x-p.x,z-p.z)<.55&&abs(p.y-y)<.06,'landing '+[x,y,z])
 }
 function press(yaw,time=1){
   qa.state.g.yaw=yaw
   qa.keys.KeyW=true
   tick(time)
   qa.keys.KeyW=false
   tick(.28)
 }
 function verifyRoom(){
   check(qa.state.scene===room&&qa.state.interior?.scene===room&&qa.eq!==field,'room isolation')
   check(byId('daylight').hidden&&!qa.state.g.inDryDock&&!qa.nearby(p).length&&qa.waterAt(0,0)===-Infinity,'coast leaked into vault')
 }
 function checkRacks(){
   const {advance}=qa.state.interior
   const racks=room.getObjectByName('Launch racks'),bays=[],lifts=[]
   const original=['23120321','12302132','31231203','23013212']
   for(const [row,z] of lanes.entries()){
     const track=room.getObjectByName('Track '+(row+1))
     check(track.position.z===z,'misaligned track '+row)
     const lift=room.getObjectByName('Inbound ship '+(row+1))
     check(lift?.visible===(row===1),'initial load on row '+row)
     lifts.push({lift,z,below:false,pickups:0})
     for(let bay=0;bay<8;bay++){
       const rack=racks.getObjectByName('Row '+(row+1)+' · Bay '+(bay+1))
       check(rack?.position.z===z&&abs(rack.position.x-82.5-bay*14.8)<.01,'misaligned rack '+[row,bay])
       const slots=[]
       let y=rack.getObjectByName('Base plate').position.y
       for(let k=1;k<=3;k++){
         const ship=rack.getObjectByName('Ship '+k),cap=rack.getObjectByName('Platform '+k)
         check(ship&&cap&&abs(ship.position.y-y-.433)<.01,'unseated ship '+rack.name)
         y+=4.2
         check(abs(cap.position.y-y)<.01,'floating platform '+rack.name)
         slots.push({ship,cap})
       }
       bays.push({rack,slots,start:Number(original[row][bay]),count:0,capped:0})
     }
   }
   function inventory(reset=false){
     let total=0
     for(const b of bays){
       let count=0,capped=0
       for(const [k,{ship,cap}] of b.slots.entries()){
         if(ship.visible){
           check(k===count&&k===capped,'unsecured stack '+b.rack.name)
           count++
         }
         if(cap.visible){
           check(ship.visible&&k===capped,'unsupported crossbeam '+b.rack.name)
           capped++
         }
       }
       if(reset)check(count===b.start&&capped===b.start,'changed original layout '+b.rack.name)
       else check(count>=b.count&&capped>=b.capped,'removed a ship or platform '+b.rack.name)
       b.count=count;b.capped=capped
       total+=count
     }
     return total
   }
   // Probe a formerly empty cradle with a real projectile ray and player capsule.
   function checkContacts(occupied){
     for(const {rack,start} of bays){
       if(start)continue
       const {x,z}=rack.position
       const at=vec(x+6.04,.57,z),q=at.clone()
       qa.collide(q)
       check((q.distanceTo(at)>.1)===occupied,'hull contact '+rack.name)
       check((qa.range(vec(at.x,3.85,z),down,2.9)<2.9)===occupied,'hull ray '+rack.name)
     }
   }
   // All racks are in the overlook frustum. Check the submitted instances
   // as well as the scene graph so hidden future berths cannot show through.
   function checkDraw(expected){
     qa.drawWorld()
     let drawn=0
     room.traverseVisible(o=>{if(o.isInstancedMesh&&o.name==='Flight armor')drawn+=o.count})
     check(drawn===expected,'expected '+expected+' parked ships, drew '+drawn)
   }
   check(inventory(true)===57,'wrong starting inventory')
   checkContacts(false)
   checkDraw(57)
   // Sample the actual mechanism in simulation seconds, including a long
   // idle interval after the last berth closes. No wall-clock waiting.
   let total=57,finished=0,firstEmpty
   for(let t=1;t<=3600;t++){
     advance(t,p)
     for(const line of lifts){
       const {lift,z}=line
       if(!lift.visible)continue
       const pos=lift.position
       check(abs(pos.z-z)<.01,'ship off its lane')
       if(pos.y<0){
         check(abs(pos.x-61.265)<.01,'ship below solid floor')
         line.below=true
       }else if(line.below){
         check(abs(pos.x-61.265)<.01,'moving sideways before clearing pit')
         line.below=false
         line.pickups++
       }
     }
     const next=inventory()
     check(next-total<=1,'batch appeared at '+t)
     if(!firstEmpty&&next>total){
       const bay=bays.find(b=>b.start===0&&b.count===1)
       if(bay)firstEmpty={bay,t}
     }
     if(next===96&&!finished)finished=t
     if(t===600)check(next>57&&next<96,'expected gradual filling')
     total=next
   }
   check(finished&&lifts.every(o=>o.pickups),'not all four lines delivered from their shafts')
   check(lifts.reduce((sum,o)=>sum+o.pickups,0)===38,'unexpected pit pickup count')
   checkContacts(true)
   checkDraw(96)
   advance(7200,p)
   check(inventory()===96&&bays.every(b=>b.capped===3),'full racks missing ships or top beams')
   check(lifts.every(o=>!o.lift.visible),'retrieving extra ships after completion')
   // Repeat one bottom-berth approach with Rose inside it. The lift
   // must wait until she clears the platform, then finish the deposit.
   const {bay,t}=firstEmpty
   const {x,z}=bay.rack.position
   advance(0,p)
   for(let i=t-12;i<=t+10;i++)advance(i,vec(x+6,.57,z))
   check(!bay.slots[0].ship.visible,'lowered hull onto occupied berth')
   advance(t+40,p)
   check(bay.slots[0].cap.visible,'did not resume after Rose left berth')
   advance(0,p)
   inventory(true)
   checkContacts(false)
   checkDraw(57)
   return finished
 }
 for(hz of [30,60,120]){
   click('launchVault');tick(.2)
   const {scene,cam,g}=qa.state
   room??=scene
   check(room!==outside&&room.name==='Crosscut · Launch Vault','incorrect menu start')
   verifyRoom()
   const entry=p.clone()
   check(abs(p.y-deck)<.01&&p.x>10&&p.x<15&&abs(p.z)<2,'command balcony spawn')
   check(cam.getWorldDirection(vec(0,0,0)).x>.95&&cam.position.x<p.x-3,'clear view toward launch gate')
   if(hz===60){
     const shadow=renderer.shadowMap.enabled
     filledAt=checkRacks()
     check(renderer.shadowMap.enabled===shadow&&!renderer.getRenderTarget(),'renderer state leaked')
   }
   // Both approaches pass between the back wall and the stair rails.
   const sign=hz===60?-1:1
   walk(8,0,deck)
   walk(8,56*sign,deck)
   walk(hz===60?188:55,56*sign,deck)
   walk(8,56*sign,deck)
   walk(8,0,deck)
   walk(12.3,0,deck,false)
   walk(12.3,45.5*sign,0,hz!==120)
   if(hz===60){
     walk(12.3,0,deck)
     walk(12.3,45.5*sign)
   }
   walk(36,45.5*sign)
   walk(36,0)
   walk(76,0)
   // Walk the full cross-aisle between the first four bays and all four shafts.
   walk(76,-38)
   walk(76,38)
   for(const z of lanes){
     // Probe beside the incoming hull even when a hoist is lifting it.
     check(qa.range(vec(61.265,1,z+3.3),down,7)>6.8,'lift opening covered at '+z)
     check(abs(qa.range(vec(76,1,z),down)-1)<.02,'broken cross-aisle')
     const origin=vec(76,1.6,z+2.84)
     const front=qa.range(origin,forward,10)
     check(front>5.6&&front<6.6&&qa.range(origin,forward,10,true)<front,'rack post or camera padding at '+z)
   }
   walk(76,29.6+2.84)
   press(-PI/2,1.9)
   check(p.x>81&&p.x<82.45&&g.grounded,'ran through first rack')
   walk(76,29.6+2.84)
   walk(76,0)
   if(hz===60){
     walk(213,0)
     const gate=213+qa.range(vec(213,1.55,0),forward,8)
     check(gate>216&&gate<218,'missed launch gate')
     press(-PI/2,1.5)
     tap('KeyE');tick(.35)
     check(abs(gate-p.x)<1&&p.x<gate&&g.grounded,'gate collision')
     check(!qa.passage.busy&&byId('ladder').hidden,'gate must stay sealed')
     verifyRoom()
     tap('Digit3');tick(.55)
     byId('game').dispatchEvent(new MouseEvent('mousedown',{button:0}))
     tick();window.dispatchEvent(new MouseEvent('mouseup',{button:0}));tick(.1)
     check(g.shots===1&&g.ammo===11,'pistol')
     qa.drawWorld()
     walk(76,0)
   }
   // A real fall off the back lip must recover inside this room.
   walk(76,sign*29.6)
   qa.state.g.yaw=PI/2
   qa.keys.KeyW=true
   for(let i=0;i<3*hz&&p.y> -2;i++)tick()
   qa.keys.KeyW=false
   check(p.y<=-2,'missed pit fall')
   tick(2)
   verifyRoom()
   check(!qa.passage.busy&&qa.state.g.grounded&&p.y>=0&&abs(qa.ground(p.x,p.z)-p.y)<.05,'failed pit recovery')
   tap('KeyP');click('entry');tick()
   check(p.distanceTo(entry)<.001&&qa.state.scene===room&&!qa.state.g.shots,'restart')
   tap('KeyP');click('back')
   check(qa.state.scene===outside&&qa.eq===field&&!qa.state.interior&&!qa.passage.busy,'return to menu')
 }
 click('coast');tick()
 check(qa.state.scene===outside&&abs(p.x-5.66)<.01&&!byId('daylight').hidden,'return to coast')
 return filledAt
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,900))})
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa,null,{timeout:100000})
   await page.evaluate(async()=>{
     const done=new Promise(resolve=>requestAnimationFrame(resolve))
     window.requestAnimationFrame=()=>0
     document.getElementById('game').requestPointerLock=()=>{}
     await done
   })
   const filledAt=await page.evaluate(visit)
   assert.deepEqual(errors,[])
   console.log('Four pit lifts filled all 96 berths from 57 at '+filledAt+' seconds, held through two hours and reset')
   console.log('Launch Vault traversal, rack and gate collision, pit recovery and isolation passed at 30, 60 and 120 Hz')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
