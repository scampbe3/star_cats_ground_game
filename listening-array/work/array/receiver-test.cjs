// Walk from the island landing, climb the receiver's short ladder, make a
// complete return trip around the optical barrel, then check underneath it.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

function route(){
 const results=[]
 for(const hz of [30,60,120]){
   qa.start(17)
   const {g,player}=qa.state,keys=qa.keys,p=player.root.position
   const check=(ok,msg)=>{if(!ok)throw Error(hz+'Hz '+msg+' at '+p.toArray().map(v=>v.toFixed(3)).join(' '))}
   function tick(seconds=1/hz){
     for(let i=0;i<Math.round(seconds*hz);i++)qa.movePlayer(1/hz)
   }
   function go(x,z,y=0){
     keys.KeyW=true
     for(let i=0;Math.hypot(x-p.x,z-p.z)>.23;i++){
       check(i<hz*5,'blocked on approach to '+[x,z])
       g.yaw=Math.atan2(p.x-x,p.z-z);tick()
       check(g.grounded&&Math.abs(p.y-y)<.04,'lost support')
     }
     keys.KeyW=false;tick(.4)
   }
   function push(yaw){
     g.yaw=yaw;keys.KeyW=true;tick(.72);keys.KeyW=false;tick(.36)
   }
   function climb(to,up){
     keys.KeyE=keys.climbPressed=true;tick()
     check(g.ladder&&g.ladder.sign===(up?1:-1),'missed ladder')
     if(!up){
       keys.KeyE=false;keys.KeyS=true;tick(.96)
       keys.KeyS=false;tick(.44)
       const h=p.y;tick(.4)
       check(g.ladder&&Math.abs(p.y-h)<.005,'rung drift')
       keys.KeyS=keys.ShiftLeft=true
     }
     for(let i=0;g.ladder;i++){
       check(i<hz*4,'climb timed out');tick()
     }
     keys.KeyE=keys.KeyS=keys.ShiftLeft=false;tick(.38)
     check(g.grounded&&Math.abs(p.y-to)<.01,'dismount')
   }
   go(145,-385);go(133.6,-385);go(128.65,-385)
   push(0)
   check(p.z> -386.09&&p.z< -385.66&&Math.abs(p.y)<.02,'ladder collision')
   climb(3.78,true)
   const deck=(x,z)=>go(x,z,3.78)
   deck(128.65,-388.14);deck(130.36,-388.14)
   push(-Math.PI/2)
   check(p.x>130.51&&p.x<130.91&&p.y===3.78,'long guard')
   deck(130.36,-388.14);deck(130.36,-398.61);deck(127.74,-398.61)
   push(0)
   check(p.z> -400.22&&p.z< -399.83&&p.y===3.78,'end guard')
   deck(127.74,-398.61);deck(130.36,-398.61);deck(130.36,-388.14)
   deck(128.65,-388.14);deck(128.65,-387.4)
   climb(0,false)
   go(128.65,-385);go(131.46,-385);go(131.46,-393)
   go(126.53,-393);go(131.46,-393);go(131.46,-385)
   // Walk the old footprint beside the pillar, then circle the bench
   // between the pine and the turn for the Seed Bank.
   go(136.55,-385);go(136.55,-387.62);go(139.42,-387.62)
   go(139.42,-392.8);go(141.05,-392.8);go(141.05,-403.24)
   go(141.05,-409.43);go(137.85,-409.43);go(137.85,-403.24);go(141.05,-403.24)
   p.set(139.54,1.89,-406.4);g.speedY=0;g.grounded=false;tick(.8)
   check(g.grounded&&Math.abs(p.y-.52)<.01,'bench seat')
   results.push({hz,ladderTrips:2,guards:2,walkway:true,undercroft:true,bench:true})
 }
 return results
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await b.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(pathToFileURL(path.join(__dirname,'test.html')).href)
   await page.waitForFunction(()=>window.ok&&window.qa)
   console.table(await page.evaluate(route))
   if(errors.length)throw Error(errors.join('\n'))
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})
