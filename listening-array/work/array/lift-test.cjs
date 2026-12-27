const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function trips(){
 const {lift,eq}=qa,[x,z]=qa.onPlains(-1586.5,-65.5)
 const results=[]
 for(const hz of [16,23,30,60,90,120]){
   qa.start(38)
   const {g,player}=qa.state,p=player.root.position
   const check=(ok,why)=>{if(!ok)throw Error(why+' at '+hz+' Hz, t='+g.time+', deck='+lift.height)}
   const close=(a,b)=>Math.abs(a-b)<.002
   const press=code=>{
     for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))
   }
   const secondary=slot=>{
     if(g.secondary!==slot)press('Digit2')
     document.getElementById('game').dispatchEvent(new MouseEvent('mousedown',{button:2}))
   }
   let turret,base,aboard
   function run(seconds,inspect){
     for(let i=0;i<Math.round(hz*seconds);i++){
       qa.movePlayer(1/hz)
       if(turret){
         check(eq.turret===turret,'Lost sentry')
         const q=turret.root.position,h=aboard?lift.height:base.y
         check(close(q.y,h)&&close(q.x,base.x)&&close(q.z,base.z),'Sentry drifted to '+q.toArray())
         check(close(eq.turretZones()[0].center.y,h+.17),'Hit zone left sentry')
       }
       if(inspect)inspect()
     }
   }
   function stand(dx,dz,landing){
     const h=landing??lift.height
     p.set(x+dx,h,z+dz)
     g.floor=h;g.yaw=0;g.pitch=-.76
     run(.2)
     check(g.grounded&&close(p.y,landing??lift.height),'Lost footing')
   }
   function deploy(onCar){
     secondary(1)
     check(eq.turret&&eq.turret!==turret&&eq.turret.dropping,'Placement failed')
     turret=eq.turret;aboard=onCar;base=turret.root.position.clone()
     run(.7)
     check(turret.planted&&!turret.dropping,'Sentry did not unfold')
   }
   // Throw from the back of the car so both rebounds stay on the deck.
   // Check the shell itself during flight, then the full rest of the fuse.
   function toss(){
     stand(1,3.5)
     secondary(0)
     const bomb=eq.grenades[0]
     check(bomb?.held,'Throw failed')
     let blast,rest=0
     run(2,()=>{
       if(bomb.held||!eq.grenades.includes(bomb))return
       const gap=bomb.root.position.y-lift.height-.083
       check(gap>=-.002,'Grenade passed through deck by '+(-gap))
       if(!blast&&bomb.bounces){
         check(gap<.22&&bomb.fuse>0,'Missed first deck bounce')
         blast=bomb.impact.clone()
       }
       if(bomb.rest){
         check(close(gap,0)&&!bomb.water,'Resting grenade separated from deck')
         rest++
       }
     })
     check(blast&&rest>1&&!eq.grenades.length&&bomb.fuse===0,'Missing bounce, rest or detonation')
     check(blast.distanceTo(bomb.root.position)<.06,'Predicted blast missed the moving deck')
   }
   function throwThroughGate(open){
     stand(0,0)
     g.pitch=-.2
     secondary(0)
     const bomb=eq.grenades[0]
     check(bomb?.held,'Gate throw failed')
     run(.9)
     if(open)check(!bomb.bounces&&bomb.root.position.z<z-5,'Invisible gate blocked exit')
     else check(bomb.bounces&&bomb.root.position.z>z-4.6,'Throw bypassed closed gate')
     run(2.3)
   }
   function depart(){
     press('KeyE')
     check(lift.moving,'Lift failed to depart')
     run(4)
   }
   function arrive(h){
     run(12)
     check(!lift.moving&&close(lift.height,h),'Wrong landing')
   }
   stand(-1.5,3.5)
   deploy(true)
   throwThroughGate(true)
   toss()
   depart()
   toss()
   arrive(42.065)
   throwThroughGate(false)
   toss()
   depart()
   stand(-1.5,3.5)
   deploy(true)
   toss()
   arrive(9.065)
   // Replace the rider with a unit on the stationary gallery floor.
   stand(0,-6.4,9)
   deploy(false)
   stand(0,0)
   depart()
   check(lift.height>14&&close(turret.root.position.y,9),'Lift carried a gallery sentry')
   results.push({hz,deployments:3,throws:6})
 }
 return results
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,320)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa,null,{timeout:90000})
   console.table(await page.evaluate(trips))
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,950));process.exitCode=1})
