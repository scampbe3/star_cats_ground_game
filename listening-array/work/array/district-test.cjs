// Run after node work/array/build.cjs. Drive the same character controller
// a player uses, with no teleports, jumps or camera overrides on either trip.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function trips(){
 const results=[]
 const low=[
   [3,-113],[2.1,-120,4],[2.1,-136,4],[2.1,-149],[2.1,-159],[2.1,-173,4],
   [2.1,-182,4],[2.1,-191,4],[2.1,-209,4],[-9,-209.35,4]
 ]
 const tap=[[-26.5,-209.35,9],[-9,-209.35,4],[-7,-204,4],[-7,-194,4],
   [-12,-185,4],[-31,-185,4],[-38,-191,4],[-38,-208,4],[-38,-218,4]]
 const shop=[[-53.8,-218,4],[-53.8,-228.95,4],[-48.5,-228.95,4],[-48.5,-232.1,4],[-46.1,-232.1,4],[-46.1,-247.5,8],
   [-37.5,-247.5,8],[-37.5,-242.7,8]]
 const gate=[
   [-42,-218,4],[-46,-218,4],[-72,-218,4],
   [-94,-218,4],[-105,-218,4],[-114,-218,4],[-125,-218,4],[-137,-218,4]
 ]
 const lantern=[
   [-150,-214.3,4],[-166,-214.3,4],[-166,-212,4],[-166,-206,5.2],
   [-152.6,-206,9.6],[-152.6,-203,9.6],[-168,-203,14],[-171,-203,14],[-171,-206,14]
 ]
 const high=[
   [-4,-117.3,4],[-4,-124.6,6],[-8,-124.6,6],[-8,-136,9],
   [-8,-153.8,14],[5.15,-153.8,14]
 ]
 // Sample the center of the curved upper span at three-metre intervals.
 for(let j=0;j<=11;j++){
   const t=j/11
   high.push([5.15+15.85*t*t*(3-2*t),-156-3*j,14])
 }
 const court=[
   [21,-202,14],[21,-222,14],[30,-222,14],[30,-242,8],
   [20,-242,8],[20,-228,4],
   // Cross the former stair cheek, enter the shelter, then retrace the walk.
   [26,-228,4],[27.9,-231,4],[27.9,-235.67,4],[27.9,-231,4],[26,-228,4],
   [20,-228,4],[10,-221,4],[-9,-218,4]
 ]
 const home=[5.35,-104]
 const west=[[-2,-100],[-14,-100,2.4],[-19,-100,2.43],[-31,-100,4],[-43,-100,4],
   [-54,-100,4],[-54,-126,4],
   [-54,-139.5,4],[-51.31,-139.5,4],[-54,-139.5,4],[-54,-153,4],[-54,-184.8,4],[-38,-184.8,4],[-38,-218,4]]
 const reverse=path=>path.slice().reverse()
 for(const hz of [30,60,120]){
   {
     qa.start(6)
     const {g,player}=qa.state,p=player.root.position
     const use=()=>{
       for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}))
       qa.movePlayer(1/hz)
     }
     use()
     if(g.spareCell)throw Error('cell outside workshop')
     p.set(-37.5,8,-242.65);g.floor=8
     for(let i=0;i<3;i++)qa.movePlayer(1/hz)
     if(!document.getElementById('ladder').textContent.includes('Take spare'))throw Error('no bench hint')
     use();use()
     if(!g.spareCell||g.ladder)throw Error('reserve pickup')
     const {scene,cam}=qa.state
     const reserve=scene.children.filter(m=>m.name.startsWith('cableCellReserve-'))
     const onBench=()=>{
       qa.animate(1,cam,qa.doors,g.spareCell)
       return reserve.length>0&&reserve.every(m=>m.visible)
     }
     if(onBench())throw Error('cell still on bench after pickup')
     g.stamina=19
     qa.movePlayer(1/hz)
     if(!onBench())throw Error('empty bench after use')
     if(g.stamina!==100||g.spareCell)throw Error('reserve discharge')
     g.stamina=19
     qa.movePlayer(1/hz)
     if(g.stamina>20)throw Error('repeated discharge')
     g.stamina=90;use()
     if(!g.spareCell)throw Error('could not replace depleted cell')
     qa.start(6)
     if(qa.state.g.spareCell)throw Error('cell after restart')
   }
   // The narrow shutter return is solid. Both aisles by the bench and
   // the door cut through every amber screen must still be walkable.
   function pass(x,z,y,X,Z,blocked=false){
     qa.start(3)
     const {g,player}=qa.state,p=player.root.position
     p.set(x,y,z);g.floor=y;g.yaw=Math.atan2(x-X,z-Z)
     const distance=()=>Math.hypot(p.x-X,p.z-Z)
     qa.keys.KeyW=true
     for(let j=0;j<2*hz&&distance()>.23;j++)qa.movePlayer(1/hz)
     qa.keys.KeyW=false
     if(Math.abs(p.y-y)>.05||(blocked?distance()<.65||Math.hypot(p.x-x,p.z-z)<.37:distance()>.24))
       throw Error('Unexpected passage at '+p.toArray()+' toward '+[X,Z]+' at '+hz+' Hz')
   }
   for(const y of [5.2,9.6,14]){
     pass(-171,-206,y,-171,-201)
     pass(-171,-201,y,-171,-206)
   }
   for(const x of [33.26,33.99])pass(x,-227,4,x,-224,true)
   for(const z of [-193.18,-190.22])pass(18,z,4,25,z)
   pass(21.6,-193,4,21.6,-191.34,true)
   // Hold a diagonal input against each rail all the way around the
   // bend. The camera can pass outside the guard while Rose stays in.
   for(const s of [-1,1]){
     qa.start(3)
     const {g,player,cam}=qa.state,p=player.root.position
     g.floor=14;p.set(5.18+s*1.98,14,-157)
     qa.keys.KeyW=true
     for(let i=0;i<hz*12&&p.z>-188;i++){
       const u=(-p.z-156)/33
       g.yaw=-Math.atan(15.85*6*u*(1-u)/33)-s*.37
       qa.movePlayer(1/hz)
       if(!player.root.visible||p.y<13.95||p.y>14.05)throw Error('skywalk rail collision '+p.toArray())
       if(i%5===0){
         g.yaw=s*Math.PI/2
         qa.camera()
         if(!player.root.visible||cam.position.distanceTo(p)<3.8)throw Error('skywalk camera at '+p.toArray())
       }
     }
     if(p.z>-188)throw Error('stuck along guard '+p.toArray())
     qa.keys.KeyW=false
   }
   for(const [name,path] of [
     ['west cut, corner shop and pump arcade',[...west,...shop,...reverse(shop),...gate,...reverse(gate),...reverse(west),home]],
     ['tunnel, pump deck, gate and Lantern balconies',[...low,...tap,...gate,...lantern,
       ...reverse(lantern),...reverse(gate),[-16,-218,4],[-9,-218,4],...reverse(low),home]],
     ['skywalk, high gallery and Cableway stairs',[...high,...court,
       ...reverse(court),...reverse(high),home]]
   ]){
     qa.start(3)
     const {g,cam,player}=qa.state,p=player.root.position
     const distance=(x,z)=>Math.hypot(p.x-x,p.z-z)
     const fail=reason=>{throw Error(name+' at '+hz+' Hz, '+reason+' near '+
       p.toArray().map(n=>n.toFixed(3)).join(', '))}
     if(distance(...home)>.1)fail('unexpected Cloudbank start')
     qa.keys.KeyW=true
     let frames=0
     for(const [x,z,y] of path){
       let count=0
       while(distance(x,z)>.24){
         g.yaw=Math.atan2(p.x-x,p.z-z)
         qa.movePlayer(1/hz)
         frames++
         if(++count>hz*10)fail('blocked on way to '+[x,z])
         if(!Number.isFinite(p.x+p.y+p.z+cam.position.x+cam.position.y+cam.position.z))fail('nonfinite position')
         if(p.y<0)fail('fell below the walkway')
       }
       if(y!==undefined&&Math.abs(p.y-y)>.05)fail('expected floor '+y+' at '+[x,z])
     }
     qa.keys.KeyW=false
     results.push({name,hz,checkpoints:path.length,frames})
   }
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
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   const results=await page.evaluate(trips)
   assert.equal(results.length,9)
   console.table(results)
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(error=>{console.error(error.stack.slice(0,800));process.exitCode=1})
