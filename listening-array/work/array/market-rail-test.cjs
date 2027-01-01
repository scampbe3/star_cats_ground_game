// Run node build.cjs --test first. Exercise both layers of the tunnel and
// both layers of the footpath crossing with the same controller as the game.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function checkRoutes(rail){
 const results=[],errors=[]
 const describe=p=>p.toArray().map(n=>n.toFixed(3)).join(', ')
 const assert=(ok,why)=>{if(!ok)errors.push(why)}
 // The last four metres are reserved for the terminal buffers.
 const end=rail.at(-1)
 const track=[[-10,121.52,12.1]]
 for(const {x,y,z} of rail){
   if(Math.hypot(x-end.x,z-end.z)<4)break
   track.push([x,z,y+.07])
 }
 assert(track.at(-1)[1]>end.z-8,'Route stops short of market platform')
 const path=Array.from({length:100},(_,i)=>[qa.avenue(77+i),77+i])
 const ridge=Array.from({length:16},(_,i)=>[-114,114+i])
 const trips=[['Arena to market',track],['Under the bridge',path],['Over the tunnel',ridge]]
 for(const hz of [30,60,120])for(const [name,points] of trips){
   qa.start(0)
   const {player,g,cam}=qa.state,p=player.root.position
   const [x,z,h]=points[0]
   p.set(x,h??qa.ground(x,z),z)
   g.floor=p.y
   qa.keys.KeyW=true
   let count=0
   for(const [a,b,y] of [...points.slice(1),...points.slice(0,-1).reverse()]){
     const dist=()=>Math.hypot(p.x-a,p.z-b)
     let frames=0,why
     const limit=hz*(3+dist())
     while(dist()>.23&&frames++<limit){
       g.yaw=Math.atan2(p.x-a,p.z-b)
       qa.movePlayer(1/hz)
       if(!g.grounded&&points!==ridge){why='Lost support';break}
     }
     if(dist()>.23||!Number.isFinite(p.x+p.y+p.z+cam.position.lengthSq()))why??='Blocked'
     else if(y!=null&&Math.abs(p.y-y)>.22)why='Left track bed'
     else if(points===ridge&&Math.abs(p.z-121.52)<1&&p.y<qa.ground(p.x,p.z)+3)
       why='Dropped into tunnel'
     if(why){
       errors.push(why+' on '+name+' at '+hz+' Hz, '+describe(p)+' heading to '+[a,y,b])
       break
     }
     count++
   }
   qa.keys.KeyW=false
   results.push({name,hz,checkpoints:count})
 }
 // Check the actual underside directly above the pedestrian route and
 // through the centre of the bore, not just the planned deck heights.
 const vector=qa.state.player.root.position.clone(),up=vector.clone().set(0,1,0)
 // Start above the upper bound of each sloping sleeper segment.
 const clearance=(x,y,z)=>.22+qa.range(vector.set(x,y+.22,z),up,20)
 const cross=qa.avenue(121.52)
 assert(Math.abs(qa.avenue(123.52)-qa.avenue(119.52))<.7,'Bridge crossing is more than 10 degrees off square')
 const bridge=Math.min(...[-1,0,1].map(dx=>clearance(cross+dx,qa.ground(cross+dx,121.52),121.52)))
 assert(bridge>=2.7&&bridge<20,'Footpath overhead clearance '+bridge)
 const mid=rail.reduce((best,q)=>Math.abs(q.x+114)<Math.abs(best.x+114)?q:best)
 const bore=clearance(mid.x,mid.y+.07,mid.z)
 assert(bore>=3.5&&bore<20,'Tunnel overhead clearance '+bore)
 // The existing tram has a wider cabin and a narrower raised roof unit.
 // Probe both profiles, including the side facing the market awning.
 scan:for(let i=1;i<track.length;i++){
   const [x,z,h]=track[i-1],[X,Z,H]=track[i]
   const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz),n=Math.ceil(len/.25)
   assert(Math.abs(H-h)<.07*len,'Grade exceeds 7% near '+[x,z])
   for(let j=0;j<n;j++)for(const side of [-1.35,-.9,0,.9,1.35]){
     const a=x+dx*j/n-side*dz/len,b=z+dz*j/n+side*dx/len
     const y=h+(H-h)*j/n-.07,limit=Math.abs(side)>1?3.47:3.83
     const hit=qa.range(vector.set(a,y+.47,b),up,limit-.47)
     if(hit<limit-.471){
       errors.push('Tram clearance at '+describe(vector)+' hit after '+hit.toFixed(2)+' m')
       break scan
     }
   }
 }
 return {results,bridge,bore,errors}
}

;(async()=>{
 const {railRoute}=await import('./market-rail-plan.js')
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({offline:true,viewport:{width:960,height:540}}),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-380))})
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa,null,{timeout:120000})
   const rail=railRoute.map(({x,y,z})=>({x,y,z}))
   const {results,bridge,bore,errors:failures}=await page.evaluate(checkRoutes,rail)
   console.table(results)
   console.log('Footpath clearance',bridge.toFixed(2),'m, tunnel clearance',bore.toFixed(2),'m')
   if(errors.length||failures.length)throw Error([...errors,...failures].join('\n'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
