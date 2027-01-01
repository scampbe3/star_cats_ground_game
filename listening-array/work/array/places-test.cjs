// Run against the offline test build. The large props should be solid to
// Rose and her shots while letting the shoulder camera keep its distance.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function routes({hz,stairs,sidePaths,spur}){
 const {ground,movePlayer,range}=qa
 const assert=(ok,why)=>{
   if(!ok)throw Error(hz+' Hz, '+why+' near '+qa.state.player.root.position.toArray().map(n=>n.toFixed(2)))
 }
 function walk(start,[x,z,y=ground(x,z)],points){
   qa.start(start)
   const {g,player}=qa.state,p=player.root.position,keys=qa.keys
   p.set(x,y,z)
   Object.assign(g,{floor:y,grounded:true,speedY:0,plainSafe:null})
   g.velocity.set(0,0,0)
   keys.KeyW=true
   try{
     for(const [u,v,h] of points){
       const gap=()=>Math.hypot(p.x-u,p.z-v)
       const limit=hz*(2+gap()/2)
       let n=0
       while(gap()>.21){
         assert(++n<limit,'blocked on route to '+[u,v])
         g.yaw=Math.atan2(p.x-u,p.z-v)
         const y=p.y
         movePlayer(1/hz)
         if(start===27&&p.z<=-27.8)assert(g.grounded&&Math.abs(p.y-y)<=.365,'lost footing on seed house steps')
         else if(start===37||start===27)assert(g.grounded&&Math.abs(p.y-ground(p.x,p.z))<.1,'lost the trail')
       }
       if(h!==undefined)assert(Math.abs(p.y-h)<.12,'expected floor at '+h)
     }
   }finally{keys.KeyW=false}
 }
 walk(7,[-153,-210.89,4],[[-162,-210.89,4]])
 walk(11,[10.8,210.35,2.6],[[9.18,214.25,2.6],[9.18,210.35,2.6],[0,210.35,2.6]])
 walk(17,[122.7,-399.4,14.08],[[118,-399.4,14.08]])
 walk(14,[2,-281],[[5,-281]])
 // Leave the main track between vanes, walk the length of the side
 // path, cross the porch and return to the same fork.
 const garden=[...spur,...stairs,[-178.9,-37.34,12],[-178.9,-39.28,12]]
 walk(27,garden[0],[...garden.slice(1),...garden.slice(0,-1).reverse()])
 // Check the inner and outer lines independently. A straight approach
 // up the middle misses snags at the rocks and the angled top landing.
 for(const path of sidePaths)walk(27,path[0],[...path.slice(1),...path.slice(0,-1).reverse()])
 const trail=[[245,1028],[237,1027],[232,1025],[226.4,1022.7],[223.7,1021.9],[214,1004.5],[212,1001,40.8],[210.9,999,40.8]]
 walk(37,trail[0],[...trail.slice(1),...trail.slice(0,-1).reverse()])
 // Sample the net, recovery desk, research desk, canvas, pack and crate.
 for(const [id,x,y,z,len,sign] of [[7,-157.45,5.34,-211.2,3.4,1],[11,11.26,3.5,211,3.6,1],
    [17,120.24,14.81,-398.64,2.45,1],[14,3.91,3.23,-282.54,2.59,-1],
    [27,-180.5,12.72,-37.05,1.26,-1],[37,213.82,41.36,998.6,1.96,1]]){
   qa.start(id)
   const pos=qa.state.cam.position.clone().set(x,y,z),dir=pos.clone().set(0,0,sign)
   const shot=range(pos,dir,len),cam=range(pos,dir,len,true)
   if(id===37){
     pos.y=41.99
     assert(range(pos,dir,len)===len,'obstruction above the crate')
   }
   assert(shot<len-.02&&cam>=len-.001,'unexpected shot/camera ranges '+[shot,cam]+' from '+pos.toArray())
 }
}

async function main(){
 // Sample both bends of the carved steps. The walk back uses the same
 // points in reverse, including the transition from stone to turf.
 const plan=require('esbuild').buildSync({entryPoints:[join(__dirname,'plains-plan.js')],bundle:true,write:false,format:'esm'}).outputFiles[0]
 const {seedStair,seedPorch,seedPathX}=await import('data:text/javascript;base64,'+Buffer.from(plan.contents).toString('base64'))
 const spur=[]
 for(let z=63;z> -28;z-=3)spur.push([seedPathX(z),z])
 function stairLine(offset){
   const path=Array.from({length:13},(_,i)=>{
     const [x,z]=seedStair(1-i/12,offset)
     return [seedPorch.x+x,seedPorch.z+z]
   })
   path.push([path.at(-1)[0],seedPorch.z+.31,12])
   return path
 }
 const stairs=stairLine(0)
 const sidePaths=[-.5,-.3,.3,.5].map(offset=>{
   const path=stairLine(offset)
   return [[path[0][0],seedPorch.z+11],...path]
 })
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:640,height:360},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
   page.setDefaultTimeout(105000)
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   await page.evaluate(()=>{window.requestAnimationFrame=()=>{}})
   await page.waitForTimeout(180)
   for(const hz of [30,60,120])await page.evaluate(routes,{hz,stairs,sidePaths,spur})
   if(errors.length)throw Error(errors.join('\n'))
   console.log('All six sites passed movement, shot and camera checks at 30, 60 and 120 Hz.')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e.stack);process.exitCode=1})
