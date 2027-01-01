// Build first with node array/build.cjs --test. Exercise the actual menu,
// shoulder camera, movement and physics at each harbor location.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function walk(hz){
 const dt=1/hz,results=[]
 function route(menu,y,points){
   document.getElementById(menu).click()
   const {player,cam,g}=qa.state,p=player.root.position
   const initial=p.clone(),at=()=>p.toArray().map(v=>+v.toFixed(3))
   function tick(){
     g.time+=dt
     qa.movePlayer(dt)
     qa.camera()
     if(!g.grounded||Math.abs(p.y-y)>.035)throw Error(menu+' lost footing '+at())
     if(!Number.isFinite(cam.position.lengthSq()))throw Error(menu+' invalid view '+at())
   }
   const wait=()=>{for(let i=0;i<hz*.2;i++)tick()}
   wait()
   if(initial.distanceTo(p)>.07)throw Error(menu+' displaced at spawn '+at())
   for(const [x,z] of points){
     const dist=()=>Math.hypot(x-p.x,z-p.z)
     qa.keys.KeyW=true
     for(let i=0;i<10*hz&&dist()>.16;i++){
       g.yaw=Math.atan2(p.x-x,p.z-z)
       tick()
     }
     qa.keys.KeyW=false
     wait()
     if(dist()>.36)throw Error(menu+' blocked toward '+[x,z]+' at '+at()+' @ '+hz)
   }
   results.push({menu,hz,stops:points.length})
 }
 route('ticketBooth',4,[[-47.04,-107.435],[-47.04,-106.46],[-49,-106.46],[-49,-114],[-47,-114],[-49.6,-114],[-49.6,-100],[-30,-100],[-49,-100]])
 route('solarWorkshop',9.6,[[-171,-201.6],[-171,-205.85],[-168,-206],[-171,-206],[-171,-199]])
 route('dockBunker',-12.8,[[-193,-201],[-193,-205],[-193,-198.28],[-188.8,-198.28],[-193,-198.28],[-193,-195],[-196,-201]])
 // Check solid faces, not just free space. The doorway and its open
 // threshold must admit a shot, while the adjacent concrete stops it.
 const vec=(...v)=>qa.state.cam.position.clone().set(...v)
 function probe(p,d,expected){
   const hit=qa.range(vec(...p),vec(...d),4)
   if(Math.abs(hit-expected)>.035)throw Error('Harbor collision at '+p+' expected '+expected+' got '+hit)
 }
 // Solid sill and recessed shelves, a clear gate and the vacated Rain Gate bay.
 probe([-47.2,5.06,-107.435],[1,0,0],.885)
 probe([-47.2,5.51,-107.435],[1,0,0],3.21)
 // Clerk's hatch down, with a clear space below it. The inside floor
 // and the paving beside the booth have the same elevation.
 probe([-47.2,5.085,-106.46],[1,0,0],.9)
 probe([-47.2,4.65,-106.46],[1,0,0],3.29)
 probe([-47.2,4.65,-107.435],[1,0,0],1.2)
 for(const x of [-46.75,-45.72,-44.68])probe([x,4.94,-106.46],[0,-1,0],.94)
 for(const y of [6.95,7.2,8.21,10.46])probe([-47.2,y,-114],[1,0,0],1.2)
 probe([-47.2,5.51,-105.3],[1,0,0],1.2)
 probe([-47.2,5.51,-100],[1,0,0],4)
 probe([-96.2,5.51,-214.31],[-1,0,0],4)
 probe([-174.1,10.78,-201.54],[-1,0,0],1.02)
 probe([-169,10.4,-201.8],[1,0,0],.59)
 probe([-191.5,-11.35,-198.28],[1,0,0],4)
 probe([-191.5,-11.35,-200.12],[1,0,0],1.5)
 probe([-188.4,-11.37,-198.28],[0,0,1],.792)
 return results
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,320)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
   page.setDefaultTimeout(100000)
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   await page.evaluate(()=>{window.requestAnimationFrame=()=>{}})
   const rows=[]
   for(const hz of [30,60,120])rows.push(...await page.evaluate(walk,hz))
   assert.deepEqual(errors,[])
   console.table(rows)
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,780));process.exitCode=1})
