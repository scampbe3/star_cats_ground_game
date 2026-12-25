// The crest links the broken catwalk to both buildings, the walk behind
// the falls and the first stretch of mountain trail.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
function route(){
 const results=[]
 const {hypot,atan2,abs}=Math
 for(const hz of [30,60,120]){
   qa.start(0)
   const {g,player}=qa.state,p=player.root.position,keys=qa.keys
   p.set(185.5,17.56,-521);g.floor=17.56
   let frames=0
   function tick(n=1){for(let i=0;i<n;i++){qa.movePlayer(1/hz);frames++}}
   function check(ok,msg){
     if(!ok)throw Error(hz+'Hz '+msg+' near '+p.toArray().map(v=>v.toFixed(3)).join(' '))
   }
   function go(x,z,y=17.56){
     const d=()=>hypot(x-p.x,z-p.z)
     keys.KeyW=true
     for(let i=0;i<10*hz;i++){
       if(d()<.25){keys.KeyW=false;break}
       if(keys.KeyW)g.yaw=atan2(p.x-x,p.z-z)
       tick()
     }
     keys.KeyW=false;tick(.4*hz)
     check(g.grounded&&abs(p.y-y)<.06&&d()<.46,'missed '+[x,y,z])
   }

   tick(hz*.34)
   // Probe all six high runs, their drops to the boxes and the space below.
   const ray=(x,y,z,u,v,w)=>qa.range(p.clone().set(x,y,z),p.clone().set(u,v,w),4)
   for(const d of [-1,1]){
     const towardWall=(y,z)=>ray(205+1.84*d,y,z,d,0,0)
     for(let i=0;i<3;i++){
       const dist=1.6-(.25+i*.155)-.068
       check(abs(towardWall(17.86+i*.235,-538)-dist)<.015,'missed high conduit')
       check(abs(towardWall(17.16+i*.245,-535.13+i*.345)-dist)<.015,'missed descending conduit')
     }
     check(towardWall(15.2,-538)>1.55,'low obstruction on stair')
   }
   // The soffit and its return are sealed. The sightline below stays clear.
   for(const x of [202.6,205,207.4]){
     check(abs(ray(x,4.8,-516.21,0,1,0)-.72)<.01,'gap above hood')
     check(ray(x,5.87,-517,0,0,1)<.55,'gap in lintel')
     check(ray(x,4.83,-515,0,0,1)===4,'view slit blocked')
   }
   // Walk the full circuit of the instrument room, including the aisle
   // between the switchboard and recorder, before visiting the slit.
   const hall=[[206.84,-529],[206.84,-544.6,9.44],[203.23,-544.6,9.44],[203.23,-533,3.12],
     [205,-531.41,3.12],[210.75,-531.41,3.12],[210.75,-522.32,3.12],[199.65,-522.32,3.12],
     [199.65,-531.41,3.12],[205,-531.41,3.12],[205,-513.3,3.12]]
   const crest=[[185.5,-526.87],[177.58,-526.87],[177.58,-530.9],[169.83,-530.9],[169.83,-529.61],[169.83,-530.9],[177.58,-530.9],[177.58,-526.87],[185.5,-526.87],[206.84,-526.87]]
   for(const pt of [...crest,...hall,...hall.slice(0,-1).reverse()])go(...pt)
   for(const pt of [[207,-527],[229,-527],[237,-527],[237,-512,17.68],[237,-505.6,17.68],[242.4,-505.6,17.68],[242.4,-511.8,17.68],[237,-511.8,17.68],[237,-527],[229,-527],[185.5,-527],[185.5,-521.5]])go(...pt)
   // The cliff used to extend through the window aisle. Reach the far
   // corner on foot and cross under the narrow part of the shaft.
   for(const pt of [[185.5,-526.87],[177.58,-526.87],[177.58,-521.65],[167.75,-521.65],[171.33,-521.65],[171.33,-530.4],[169,-530.4]])go(...pt)
   const press=(yaw)=>{g.yaw=yaw;keys.KeyW=true;tick(hz*.6);keys.KeyW=false;tick(hz*.4)}
   press(Math.PI)
   check(p.z< -528.4&&p.z> -528.95,'missed turbine housing')
   go(169.79,-530.4)
   press(0)
   check(p.z> -531.85&&p.z< -531.56,'missed vertical pipes')
   go(169.45,-530.4)
   press(Math.PI/2)
   check(p.x>168.61&&p.x<168.8,'missed rear cabinets')
   p.set(167.64,19.7,-524)
   g.grounded=false;g.speedY=0;tick(hz)
   check(g.grounded&&abs(p.y-18.97)<.015,'cabinet top obstructed')
   check(abs(ray(170.7,19,-521.65,-1,0,0)-3.7)<.01,'cliff through turbine wall')
   check(abs(ray(169.79,18,-530,0,0,-1)-2.222)<.01,'pipe shot missed')
   check(abs(ray(175,21,-532.38,0,1,0)-2.342)<.01,'overhead pipe missed')
   // Land on the outer pipe on each wall, clear of the coping.
   for(const d of [-1,1]){
     const x=205+2.88*d
     p.set(x,19.72,-538);g.grounded=false;g.speedY=0;tick(hz)
     check(g.grounded&&abs(p.y-18.398)<.01&&abs(p.x-x)<.05,'missed stair conduit')
   }
   let stops=0
   for(const s of [-1,1])for(let j=0;j<3;j++){
     const x=205+s*(5.76+j*4.13)
     p.set(x,18.78,-519.24)
     g.floor=17.36;g.grounded=false;g.speedY=0
     tick(hz)
     check(g.grounded&&abs(p.y-17.36)<.015&&abs(p.x-x)<.05,'missed spillway stop '+x)
     stops++
   }
   results.push({hz,frames,pillbox:true,gaugingRoom:true,crest:true,turbine:true,observatory:true,stops})
 }
 return results
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const p=await b.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(pathToFileURL(path.resolve(__dirname,'test.html')).href+'?mute=1')
   await p.waitForFunction(()=>window.ok&&window.qa)
   console.table(await p.evaluate(route))
   if(errors.length)throw Error(errors.join('\n'))
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
