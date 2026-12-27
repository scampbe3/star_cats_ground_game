// Run after 'node build.cjs --test'. Requires playwright-core and Chrome.
// Check both elevated gates, lower the bridge and walk the Badlands road both ways.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function run(hz){
 const {onPlains,ground,wash,captainSwitch:lever,bridge}=qa
 const station=s=>s>=640?onPlains(-s,wash(s)):[s-600,500+2.65*Math.sin(.056*(s-600))+1.53*Math.sin(.103*(s-600))]
 const [bridgeX,bridgeZ]=station(1850)
 const [switchX,switchZ]=onPlains(-1630.9,-18.9)
 const dt=1/hz
 const fmt=p=>p.toArray().map(n=>n.toFixed(2)).join(', ')
 const leaves=()=>['gorge','plain'].map(label=>qa.state.scene.getObjectByName('Freight bridge - '+label).rotation.x)
 const assert=(condition,message)=>{if(!condition)throw Error(hz+' Hz - '+message+' at ['+fmt(qa.state.player.root.position)+']')}
 const jump=(x,z,y=ground(x,z))=>{
   const {player,g}=qa.state
   player.root.position.set(x,y,z)
   g.floor=y
   g.grounded=true
   g.speedY=0
   g.velocity.set(0,0,0)
   g.plainSafe=null
 }
 const walk=(from,to)=>{
   const {player,g}=qa.state,p=player.root.position,old=p.clone()
   const dir=Math.sign(to-from)
   let distance=0,ticks=0,min=1e3,max=-1e3
   qa.keys.KeyW=true
   try{
     for(let s=from;s*dir<=to*dir;s+=2*dir){
       const [x,z]=station(s)
       const gap=()=>Math.hypot(x-p.x,z-p.z)
       const limit=hz*(gap()/3+1)
       let n=0
       while(gap()>.18){
         old.copy(p)
         g.yaw=Math.atan2(p.x-x,p.z-z)
         qa.movePlayer(dt)
         assert(++n<limit,'blocked toward station '+s)
         assert(p.distanceTo(old)<12*dt+.27,'noncontinuous movement')
         assert(g.grounded&&p.y>0,'lost floor')
         if(Math.abs(p.z-bridgeZ)<37.9)assert(Math.abs(p.y-7)<.07,'lost drawbridge deck')
         else assert(Math.abs(p.y-ground(p.x,p.z))<.14,'feet off road')
         min=Math.min(min,p.y);max=Math.max(max,p.y)
         distance+=Math.hypot(p.x-old.x,p.z-old.z)
         ticks++
       }
     }
   }finally{qa.keys.KeyW=false}
   return {from,to,ticks,distance:+distance.toFixed(1),min:+min.toFixed(2),max:+max.toFixed(2)}
 }
 // A raised span must stop a walking player at the approach from either side.
 for(const d of [-1,1]){
   qa.start(31)
   const {g,player}=qa.state,p=player.root.position
   assert(bridge.position===0&&leaves().every(a=>a< -1.45),'expected raised bridge')
   jump(bridgeX,bridgeZ+42*d)
   g.yaw=d<0?Math.PI:0
   qa.keys.KeyW=true
   for(let t=0;t<5*hz;t++)qa.movePlayer(dt)
   qa.keys.KeyW=false
   const clearance=(p.z-bridgeZ)*d
   assert(clearance>27.95&&clearance<29.1&&Math.abs(p.y-7)<.09,'raised gate did not stop player')
 }
 // Activate the actual captain's switch via E. Check rendering and collision
 // at both ends of its stroke, then use the road with the latch untouched.
 qa.start(31)
 assert(Math.hypot(lever.x-switchX,lever.z-switchZ)<.1,'control panel no longer aligned with fort')
 jump(lever.x,lever.z,lever.y)
 assert(bridge.at(qa.state.player.root.position,qa.state.g),'switch unreachable')
 for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyE',bubbles:true,cancelable:true}))
 for(let t=1;t<=7*hz;t++){
   qa.movePlayer(dt)
   if(t===3*hz)assert(bridge.position>0&&bridge.position<1,'switch did not start winch')
 }
 assert(bridge.at(qa.state.player.root.position,qa.state.g),'no standing surface at switch')
 assert(bridge.position===1&&leaves().every(a=>a===0),'leaves not down')
 assert(ground(bridgeX,bridgeZ)<qa.waterAt(bridgeX,bridgeZ),'terrain fills gap below bridge')
 jump(...station(600))
 const road=walk(600,2100)
 const reverse=walk(2100,600)
 return {hz,road,reverse}
}

async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true,
   args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:640,height:360},offline:true})
   const errors=[]
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,320))})
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
   page.setDefaultTimeout(105000)
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   await page.evaluate(()=>{window.requestAnimationFrame=()=>{}})
   await page.waitForTimeout(180)
   for(const hz of [30,60,120]){
     try{console.log(JSON.stringify(await page.evaluate(run,hz)))}
     catch(e){errors.push(e.message.split('\n')[0])}
   }
   if(errors.length)throw Error(errors.join('\n'))
   console.log('Raised span, winch, two-way drawbridge and badlands walk passed at 30, 60, 120 Hz.')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e.stack);process.exitCode=1})
