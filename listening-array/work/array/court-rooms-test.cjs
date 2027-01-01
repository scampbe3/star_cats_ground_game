// Run after build.cjs. Place Rose once per entrance on the existing public
// walk, then drive the controller up to each room and all the way back.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function walks(){
 const results=[]
 const routes={
   // Walk the west terrace through the old shaft footprint in both directions.
   westWalk:[[-4.2,-253.5,8],[-4.2,-243,8],[3.35,-243,8]],
   // Enter the ticket booth from the landing and return through its only door.
   waiting:[[3.35,-243,8],[3.35,-251,8],[12.2,-251,8],[12.2,-255.85,8],
     [-1,-255.85,13.2],[-1,-251.48,13.2],[11.95,-251.48,13.2],[-1,-251.48,13.2],
     [-1,-243.3,13.2],[11.9,-243.3,13.2]],
   wash:[[3.35,-243,8],[3.35,-250.17,8],[.02,-250.17,8],[.65,-252.03,8]],
   boiler:[[21.5,-243,8],[21.5,-250.9,8],[28.85,-250.9,8],[28.85,-252.43,8]],
   kitchen:[[21.5,-243,8],[21.5,-250.4,8],[20.7,-251,8],[20.7,-255.8,8],
     [31,-255.8,12.8],[31,-251,12.8],[31,-249,12.8],[25,-249,12.8],[25,-247,12.8]],
   roost:[[30,-222,14],[37,-222,14],[37,-224,14],[42,-224,14],
     [42,-210.1,19.6],[33.83,-210.1,19.6],[33.83,-216.5,19.6],[32,-216.5,19.6]],
   sleeping:[[21,-200,14],[30,-200,14],[34.3,-200,14],[34.3,-202.6,14]],
   crew:[[37.91,-205.1,14],[37.91,-211,14],[34.15,-211,14],[34.15,-213.12,14]],
   // From the old court up both public flights, through the lower stair
   // hall, across the sleeping bay and out over its new gallery spur.
   circuit:[[20,-228,4],[20,-242,8],[30,-242,8],[30,-222,14],[37.91,-222,14],
     [37.91,-210.3,14],[37.91,-200,14],[21,-200,14],[21,-222,14],[30,-222,14]],
   laundry:[[20,-228,4],[20,-242,8],[21.5,-242,8],[21.5,-249,8],[21.5,-243,8],
     [6.15,-243,8],[3.35,-243,8],[3.35,-249.5,8]]
 }
 for(const hz of [30,60,120])for(const [name,route] of Object.entries(routes)){
   qa.start(3)
   const {keys,state:{g,player}}=qa,p=player.root.position
   const [x,z,y]=route[0]
   p.set(x,y,z);g.floor=y
   let frames=0,views=0
   const origin=p.clone(),arm=p.clone()
   const fail=message=>{throw Error(name+' at '+hz+' Hz, '+message+' near '+p.toArray().map(v=>v.toFixed(3)))}
   function tick(){
     qa.movePlayer(1/hz);frames++
     if(!Number.isFinite(p.x+p.y+p.z)||p.y<y-.1)fail('lost the walkway')
     // Check the real shoulder camera across doors, turns and landings,
     // including the shorter camera boom during a ladder dismount.
     if(frames%Math.round(hz/10)===0){
       qa.camera()
       origin.copy(p);origin.y+=1.51+(g.stepView||0)+.09*g.aim-.52*g.crouch
       arm.copy(qa.state.cam.position).sub(origin)
       const length=arm.length()
       if(!(length>.04&&length<4.3)||qa.range(origin,arm.normalize(),length+.1,true)<length-.001)
         fail('camera crossed wall')
       views++
     }
   }
   function walk([x,z,y]){
     keys.KeyW=true
     const until=frames+hz*7
     while(Math.hypot(p.x-x,p.z-z)>.2){
       if(frames>until)fail('blocked heading to '+[x,z])
       g.yaw=Math.atan2(p.x-x,p.z-z)
       tick()
     }
     keys.KeyW=false
     if(Math.abs(p.y-y)>.06)fail('expected floor '+y+' at '+[x,z])
   }
   function climb(up){
     keys.KeyE=true;tick();keys.KeyE=false
     if(!g.ladder||g.ladder.sign!==(up?1:-1))fail('missed ladder')
     const key=up?'KeyW':'KeyS'
     keys[key]=true
     for(let i=0;i<5*hz&&g.ladder;i++)tick()
     keys[key]=false
     for(let i=0;i<.15*hz;i++)tick()
     if(g.ladder||!g.grounded||Math.abs(p.y-(up?17.42:14))>.05||
       Math.hypot(p.x-34.3,p.z-(up?-204.41:-202.63))>.15)fail('ladder dismount')
   }
   for(let i=0;i<.2*hz;i++)tick()
   for(const point of route.slice(1))walk(point)
   if(name==='sleeping'){climb(true);climb(false)}
   if(name==='roost'){
     for(const [x,z] of [[36.9,-218],[36.9,-223.51],[40.06,-223.51],[40.06,-228.51],
       [40.06,-223.51],[36.9,-223.51],[36.9,-218],[33.83,-216.5]])walk([x,z,19.6])
   }
   for(const point of route.slice(0,-1).reverse())walk(point)
   results.push({name,hz,frames,views})
 }
 return results
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,
   args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,320)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
   page.setDefaultTimeout(100000)
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   const results=await page.evaluate(walks)
   console.table(results)
   assert.equal(results.length,30)
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(error=>{console.error(error.stack.slice(0,800));process.exitCode=1})
