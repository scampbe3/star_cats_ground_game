// Run after node array/build.cjs --test. Use the real controller both
// ways, including double jumps over the damaged Clock Hall bridge.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
function routes(){
 const curve=Array.from({length:13},(_,i)=>{
   const a=i*Math.PI/24
   return [20.5+35*Math.sin(a),86.52+35*Math.cos(a)]
 })
 const trips=[
   ['Arena entry, switchback and carriage',[
     [0,110,-5.4],[0,134.18,2.6],[8.32,134.18,2.6],[8.32,144.8,7.6],[10.73,144.8,7.6],
     [10.73,124.31,12.6],[3,124.31,12.6],[3,121.51,12.684],[8.1,121.51,12.684],
     [-2.1,121.51,12.684],[3,121.51,12.684],[3,124.31,12.6],[-12.86,124.31,12.6],
     [-12.86,127.5,12.6],[10.45,127.5,12.6]]],
   ['Arena alcove entrance by the old parapet',[[0,133.56,2.6],[8.24,133.56,2.6]]],
   ['Arena alcove along the cleared wall',[
     [0,133.8,2.6],[6.78,133.8,2.6],[6.78,132.56,2.6],[11.15,132.56,2.6],[11.15,134.86,2.6]]],
   ['Cable Court gallery, platform and track',[
     [20,-228,4],[20,-242,8],[30,-242,8],[30,-222,14],[21,-222,14],[21.46,-189,14],
     [34.82,-173.74,14],[38.1,-173.74,14],[38.1,-187.04,14],[38.1,-171.94,14],
     [38.1,-181.5,14],[42,-181.5],[42,-124],[42,-181.5],[38.1,-181.5,14]]],
   ['Arena approach and boarding kerb',[
     [11.56,124.48,12.6],[11.56,121.51],...curve,[55,80],[53.6,74],[51.45,65],
     [47.7,57],[44.42,47],[42.7,40],[42,33.5]]],
   ['Clock Hall under the canopy',[[33,-57,10.4],[38,-57,10.4],[38,-67.98,10.4],
     [38,-46.02,10.4],[38,-57,10.4],[40.05,-57,10.4]]],
   ['Clock Hall carriage',[[-3,-57,10.4],[9,-57,10.4],[13,-57,10.4],[32,-57,10.4],
     [42,-57,10.484],[42,-62,10.484]]]
 ]
 const results=[]
 for(const hz of [30,60,120])for(const [trip,points] of trips){
   qa.start(0)
   const {player,g}=qa.state,p=player.root.position,[x,z,y]=points[0]
   p.set(x,y,z)
   g.floor=y
   if(trip==='Clock Hall under the canopy'){
     const probe=p.clone(),dir=p.clone()
     for(const z of [-58.84,-57,-55.16]){
       if(qa.range(probe.set(33,12,z),dir.set(1,0,0),7.2)<7.2)throw Error('Blocked landing at '+z)
     }
     for(const [x,h] of [[35,15.143],[36.42,14.93],[40.92,15.56]]){
       const height=17-qa.range(probe.set(x,17,-57),dir.set(0,-1,0),4)
       if(Math.abs(height-h)>.015)throw Error('Canopy height at '+x+' is '+height)
     }
   }
   qa.keys.KeyW=true
   const check={trip,hz,passed:0}
   results.push(check)
   for(const [a,b,h] of [...points.slice(1),...points.slice(0,-1).reverse()]){
     const crossing=trip==='Clock Hall carriage'&&(a-23.25)*(p.x-23.25)<0
     let count=0,boostAt=-1
     while(Math.hypot(p.x-a,p.z-b)>.18&&count<12*hz){
       g.yaw=Math.atan2(p.x-a,p.z-b)
       if(crossing&&boostAt<0&&(a>23.25?p.x>=20.2:p.x<=26.3)){
         g.jumpQueue=.14
         boostAt=count+Math.round(.4*hz)
       }
       if(count===boostAt)g.jumpQueue=.14
       qa.movePlayer(1/hz)
       count++
     }
     if(count>=12*hz||!Number.isFinite(p.x+p.y+p.z)||h!=null&&Math.abs(p.y-h)>.09){
       check.at=p.toArray().map(n=>+n.toFixed(3)).join(',')
       check.goal=[a,h,b].join(',')
       break
     }
     check.passed++
   }
   qa.keys.KeyW=false
 }
 return results
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({offline:true,viewport:{width:960,height:540}}),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-380))})
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok,null,{timeout:120000})
   const results=await page.evaluate(routes)
   console.table(results)
   if(errors.length)throw Error(errors.join('\n'))
   if(results.some(r=>r.at))throw Error('Tram route obstructed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
