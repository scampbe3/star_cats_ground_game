// Exercise the actual menu, player and room in the offline debug build.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function visit(){
 const {abs,atan2,hypot}=Math
 const byId=id=>document.getElementById(id)
 const click=id=>byId(id).click()
 const key=code=>{
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))
 }
 const {scene:outside,player,renderer}=qa.state
 const p=player.root.position,field=qa.eq
 const vec=(...args)=>p.clone().set(...args)
 let room,hz
 const check=(ok,msg)=>{
   if(!ok)throw Error(hz+' Hz '+msg+' near '+p.toArray().join(', '))
 }
 function tick(seconds=1/hz){
   for(let i=0;i<Math.round(seconds*hz);i++)qa.movePlayer(1/hz)
 }
 function walk(x,z,y,sprint=false){
   qa.keys.KeyW=true;qa.keys.ShiftLeft=sprint
   for(let i=0;hypot(x-p.x,z-p.z)>.2;i++){
     check(i<20*hz,'blocked towards '+[x,z])
     qa.state.g.yaw=atan2(p.x-x,p.z-z)
     tick()
     check(qa.state.g.grounded,'lost footing')
   }
   qa.keys.KeyW=qa.keys.ShiftLeft=false;tick(.26)
   check(hypot(x-p.x,z-p.z)<.52&&abs(p.y-y)<.03,'landing '+[x,z,y])
 }
 for(hz of [30,60,120]){
   click('officersKeep');tick(.2)
   const {scene,interior,g}=qa.state
   room??=scene
   check(scene===room&&scene!==outside&&interior.scene===scene&&qa.eq!==field,'isolated scene')
   check(byId('daylight').hidden&&!g.inDryDock&&!qa.nearby(p).length&&qa.waterAt(0,0)===-Infinity,'overworld leak')
   const entry=p.clone(),doorHint=()=>!byId('ladder').hidden
   const shot=()=>qa.range(vec(0,1.5,-12),vec(0,0,-1))
   function push(yaw,duration){
     g.yaw=yaw;qa.keys.KeyW=true;tick(duration);qa.keys.KeyW=false;tick(.24)
   }
   function locked(s,x){
     push(-s*Math.PI/2,.64)
     check(s*p.x<x&&s*p.x>x-.9&&!doorHint(),'expected a fixed door')
     key('KeyE');tick(.35)
     check(!doorHint()&&!qa.passage.busy,'fixed hatch responded')
   }
   check(shot()<3,'gate initially open')
   const near=66,far=-6,mid=(near+far)/2,stair=near+1.65,farStair=far-1.65,balcony=near+11.6
   // Verify all 24 doorways from the gallery. The four open rooms have
   // an unobstructed line of sight to the opposite side of the cabin.
   for(const s of [-1,1])for(let i=0;i<12;i++){
     const z=near-3-i*6
     const open=(s<0?[0,7]:[2,10]).includes(i)
     const dist=qa.range(vec(10.5*s,1.48,z),vec(s,0,0))
     check(open?dist>6.4:abs(dist-3)<.2,'hatch '+[s,i,dist])
   }
   for(const z of [farStair,far+4,mid-5,mid+5,near-4,stair])check(interior.floor(0,z,-3.6)<-10,'pit blocked')
   for(const s of [-1,1]){
     for(const offset of [-.6,0,.6]){
       const hit=qa.range(vec(5*s,-2,mid+offset),vec(s,0,0))
       check(hit>2.7&&hit<3,'lower doors should start shut '+[s,offset,hit])
     }
     for(const [z,y,x0] of [[mid,-3.6,7.8],[-9.85,0,15.1]]){
       for(let x=x0;x<23;x+=.2){
         check(interior.floor(s*x,z,y)===y,'gap under cabin '+[s*x,z])
         check(interior.ceiling(s*x,z,y)>y+2.6,'passage clearance '+[s*x,z])
       }
     }
     // A full-width lower path, including the stretch beyond the hatch.
     for(let z=far;z<=near;z+=.5)for(const x of [5.1,6.25,7.35]){
       check(interior.floor(s*x,z,-3.6)===-3.6,'missing gallery floor '+[s*x,z])
     }
     for(const z of [stair,farStair]){
       for(const x of [6.65,8.95,11.25]){
         const h=interior.floor(s*x,z,0)
         check(abs(h-(-3.6+3.6*(x-6.65)/4.6))<.001,'stair alignment '+[s*x,z,h])
       }
     }
     // Probe both edges of each inner stair cap. No part of its run
     // may be hidden by the vertical face of the officers' deck.
     for(const z of [near+.07,near+.25,far-.07,far-.25])for(const x of [7,8.3,9.6,10.9]){
       const height=1-qa.range(vec(s*x,1,z),vec(0,-1,0))
       check(abs(height-(-3.6+3.6*(x-6.65)/4.6+.177))<.04,'stair cap obstructed '+[x,z,height])
     }
   }
   // Follow a lower gallery past the bridge and take the far stairs up
   // to the captain's door. Retrace the path to test both ramp directions.
   const farRoute=s=>{
     walk(5.75*s,mid,-3.6)
     walk(5.75*s,farStair,-3.6,true)
     walk(12.5*s,farStair,0)
     walk(12.5*s,-13,0)
     walk(0,-13,0)
     check(doorHint(),'far stair does not lead to gate')
     walk(12.5*s,-13,0)
     walk(12.5*s,farStair,0)
     walk(5.75*s,farStair,-3.6)
     walk(5.75*s,mid,-3.6,true)
   }
   const visitCabin=(s,z)=>{
     walk(10.5*s,z,0)
     walk(17*s,z,0)
     check(!doorHint(),'open quarters prompt')
     walk(10.5*s,z,0)
   }
   // Both lower routes meet at one transverse bridge.
   walk(12.27,balcony,2.4)
   walk(12.27,stair,0)
   walk(5.6,stair,-3.6)
   walk(5.6,mid,-3.6)
   const follow=points=>{for(const point of points)walk(...point)}
   function ride(up){
     check(doorHint()&&byId('ladder').textContent.includes(up?'Ride up':'Ride down'),'lift prompt')
     key('KeyE')
     for(let i=0;i<hz*4;i++){
       tick()
       check(g.grounded,'lost lift floor')
     }
     check(abs(p.y-(up?0:-3.6))<.01,'lift stopped off level')
     check(abs(qa.range(vec(40,p.y+1,10),vec(0,-1,0))-1)<.04,'lift collision')
   }
   // Enter under the starboard cabins, ride up and return by the stairs.
   const mess=[[11,mid,-3.6],[20,mid,-3.6],[24,mid,-3.6],[40,mid,-3.6],[40,14.7,-3.6]]
   follow(mess)
   check(!doorHint(),'docked lift should not need a call')
   walk(40,10,-3.6)
   ride(true)
   follow([[40,-9.85,0],[22,-9.85,0],[12.5,-9.85,0],[26,-9.85,0],[26,30,-3.6],[40,30,-3.6],[40,14.7,-3.6]])
   push(0,.58)
   check(p.z>=13.2,'empty landing rail')
   check(doorHint()&&byId('ladder').textContent.includes('Call lift'),'lower call')
   key('KeyE');tick(4)
   walk(40,10,-3.6)
   ride(true)
   ride(false)
   if(hz===60){
     // A player may reach an empty upper landing via the main court.
     follow([[40,30,-3.6],[26,30,-3.6],[26,-9.85,0],[40,-9.85,0],[40,5.32,0]])
     check(doorHint()&&byId('ladder').textContent.includes('Call lift'),'upper call')
     key('KeyE');tick(4)
     walk(40,10,0)
     ride(false)
   }
   follow(mess.reverse())
   farRoute(1)
   walk(-6,mid,-3.6)
   // Cross the ration court and the duty office to the port return.
   const rations=[[-12,mid,-3.6],[-24,mid,-3.6],[-36,mid,-3.6],[-36,23.9,-3.6],[-30,23.9,-3.6],
     [-30,14,0],[-30,8,0],[-30,-9.85,0],[-22,-9.85,0],[-12.5,-9.85,0]]
   follow(rations)
   follow(rations.reverse().slice(1))
   farRoute(-1)
   walk(-5.7,stair,-3.6)
   walk(-12.27,stair,0)
   walk(-12.27,near-3,0)
   visitCabin(-1,near-3)
   walk(-10.5,near-9,0)
   locked(-1,13.5)
   walk(-10.5,near-9,0)
   visitCabin(-1,near-45)
   walk(-10.5,far+3,0)
   walk(-12.5,far+3,0)
   walk(-12.5,-13,0)
   walk(0,-13,0)
   push(0,.8)
   check(p.z> -14.55&&doorHint()&&byId('ladder').textContent.includes('Open'),'gate blocked and prompt')
   key('KeyE');tick(1)
   check(shot()>9,'open gate blocked a shot')
   walk(0,-13.7,0)
   key('KeyE')
   walk(0,-14.72,0)
   tick(1)
   check(shot()>9&&!doorHint(),'closing leaves must reopen around Rose')
   walk(0,-16,0)
   check(doorHint()&&byId('ladder').textContent.includes('Close'),'inside prompt')
   key('KeyE');tick(1)
   check(shot()<3,'no inside lock')
   // Only the port flight connects the two rooms.
   for(const z of [-15.04,-16.6,-17.9,-18.8]){
     check(interior.floor(-5.95,z,0)===0&&interior.ceiling(-5.95,z,0)>3,'stair landing clearance')
   }
   walk(-5.95,-16.8,0)
   walk(-5.95,-27,4.4)
   walk(-2.86,-27,4.4)
   walk(-2.86,-15.31,4.4)
   push(Math.PI,1.2)
   check(p.z< -12&&p.y===4.4&&!doorHint(),'captain glazing')
   if(hz===60){
     const shadows=renderer.shadowMap.enabled
     qa.drawWorld()
     check(renderer.shadowMap.enabled===shadows,'render state leak')
   }
   walk(-2.86,-27,4.4)
   walk(-5.95,-27,4.4)
   walk(-5.95,-16.8,0)
   walk(0,-16,0)
   key('KeyE');tick(1)
   walk(0,-13,0)
   walk(12.5,-13,0)
   walk(12.5,far+3,0)
   visitCabin(1,near-63)
   visitCabin(1,near-15)
   walk(12.27,near-4,0)
   walk(12.27,balcony,2.4)
   walk(0,balcony,2.4)
   push(0,.62)
   check(p.z>near+10&&p.y===2.4,'arrival overlook sill')
   walk(12.27,balcony,2.4)
   walk(12.27,stair,0)
   walk(5.65,stair,-3.6)
   walk(5.65,near-5,-3.6)
   push(Math.PI/2,.8);tick(3.8)
   check(qa.state.scene===room&&!qa.passage.busy&&g.grounded&&p.distanceTo(entry)<.001,'chasm recovery')
   key('KeyP');click('entry');tick()
   check(qa.state.scene===room&&p.distanceTo(entry)<.001&&shot()<3,'restart')
   key('KeyP');click('back')
   check(qa.state.scene===outside&&qa.eq===field&&!qa.state.interior,'return to menu')
 }
 click('wartable');tick()
 check(qa.state.interior&&qa.state.scene!==room,'war table remains separate')
 click('coast');tick()
 check(qa.state.scene===outside&&!qa.state.interior&&!byId('daylight').hidden,'return to coast')
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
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
   console.log('Officers’ Keep galleries, stairs, both district loops, lift, doors, fall recovery and isolated restart passed at 30, 60 and 120 Hz')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
