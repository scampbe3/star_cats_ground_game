// Exercise the two new starts, stairs, apron, sea steps and lift in the game.
// Run after build.cjs, using the same offline Chrome runner as district-test.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function trips(hz){
 const results=[],dt=1/hz
 const quay=[[-196.5,-260],[-196.5,-295],[-191.84,-295],[-191.84,-277.5,-4.4],[-191.84,-259.64,4],[-184.5,-259.64,4]]
 const court=[[-197.34,-214],[-197.34,-213],[-191.75,-213],[-191.75,-226,-7.2],[-194.98,-226,-7.2],[-194.98,-211.72,-.8],[-191.75,-211.72,-.8],[-191.75,-226.16,4],[-186.9,-226.16,4]]
 function run(name,start,points){
   qa.start(start)
   const {g,player}=qa.state,q=player.root.position
   const pos=()=>q.toArray().map(v=>+v.toFixed(2))
   let air=0,flat=false
   const tick=()=>{
     g.time+=dt
     qa.movePlayer(dt)
     if(!g.grounded)air++
     if(flat&&(!g.grounded||Math.abs(q.y+14.78)>.001))report.err=['uneven cradle floor',pos()]
   }
   const wait=s=>{for(let i=0;i<Math.ceil(s*hz);i++)tick()}
   wait(.32)
   const report={name,hz,err:null,steps:0}
   results.push(report)
   for(const target of points){
     let [x,z,y=-12.8]=target
     if(x==='E'){
       for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}))
       // Travel must be continuous past the intermediate stair landing.
       let prev=qa.dockHoist.height
       for(let i=0;i<Math.ceil(5.35*hz);i++){
         tick()
         const h=qa.dockHoist.height
         if(Math.abs(prev+7.2)<.75&&(z-prev)*(h-prev)<=0)report.err=['unexpected stop',prev,h]
         prev=h
       }
       if(Math.abs(qa.dockHoist.height-z)>.06||Math.abs(q.y-y)>.06){
         report.err=['lift',target,pos(),qa.dockHoist.height,qa.dockHoist.prompt(q,g)]
         break
       }
     }else if(x==='fall'){
       qa.keys.KeyW=true;g.yaw=Math.PI/2
       for(let i=0;i<3*hz&&q.y>=-14.88;i++)tick()
       qa.keys.KeyW=false
       wait(.45)
       if(Math.abs(q.x-z)>.3||Math.abs(q.y+12.8)>.05||Math.abs(q.z-y)>.2)report.err=['recovery',target,pos()]
     }else{
       flat=y===-14.78&&Math.abs(q.y+14.78)<.001
       const dist=()=>Math.hypot(q.x-x,q.z-z)
       qa.keys.KeyW=true
       let stall=0,last=1e6
       for(let i=0;i<20*hz&&dist()>.16;i++){
         if(last<=dist()+.001)stall++;else stall=0
         if(stall>hz)break
         last=dist();g.yaw=Math.atan2(q.x-x,q.z-z)
         tick()
       }
       qa.keys.KeyW=false
       wait(.2)
       if(dist()>.35||Math.abs(q.y-y)>.12){
         report.err=['walk',target,pos()]
         break
       }
     }
     if(y===-14.78){
       const pitch=g.pitch
       for(const angle of [.15,.27,.6]){
         g.pitch=angle
         qa.camera()
         if(qa.state.cam.position.y<=-14)report.err=['submerged lens',pos()]
       }
       g.pitch=pitch
     }
     report.steps++
   }
   report.air=air
 }
 run('Quay ascent and descent',40,[...quay,...quay.slice(0,-1).reverse(),[-225,-260]])
 run('Quay stairs past the corner pillar',39,[[-188.68,-265,4],[-188.68,-260.45,4],
   [-191.84,-260.45,4],[-191.84,-277.5,-4.4],[-191.84,-295]])
 run('Lantern ascent and descent',41,[...court,...court.slice(0,-1).reverse(),[-225,-214]])
 // Cross both former pier positions on the continuous path below the stairs.
 // Run the full strip both ways so a lip on either face is caught.
 run('Lantern stairs rubble walk',41,[[-196.04,-214],[-196.04,-228],
   [-196.04,-209],[-196.04,-228]])
 run('Shutter, pipes and transformer deck',40,[[-196,-260],[-196,-267],[-186.73,-267],[-196,-267],[-196,-295],[-205,-295],[-216,-295],[-216,-288],[-227,-288]])
 run('Bench, three grates and broken ramp',41,[[-197.26,-214],[-197.26,-201],[-192.92,-201],[-197.23,-201],[-197.23,-196],...[-199.4,-210.7,-222].flatMap((x,i)=>[[x,-196],[x,-180.56,i===2?-13.87:-12.8],[x,-196]]),[-230.69,-196,-14.13],[-219,-196]])
 run('Call, ride up, walk off, ride down',41,[[-199,-214],[-199,-195],[-199,-229.9],[-195,-229.9],
   ['E',-12.77,-12.8],[-192,-229.9,-12.77],['E',4.03,4.03],[-192,-226.16,4],[-186.95,-226.16,4],
   [-186.95,-229.9,4],[-192,-229.9,4.03],['E',-12.77,-12.77],[-195,-229.9],[-197,-232.1],
   [-230.65,-232.1,-14.03],[-221,-232.1]])
 // Cross the lengthwise strips and all transverse pieces in both
 // directions. Test every frame, including the steel intersections.
 const basin=[[-209,-275],[-209,-270],[-209,-279],[-209,-275],[-229.72,-275],
   [-229.72,-272],[-229.72,-276.43],[-204.18,-276.43],[-204.18,-273.57],[-203,-275]]
 run('Wade out of the boat cradle',40,[[-209,-260],...basin.map(([x,z])=>[x,z,-14.78]),[-196,-275]])
 run('Pipe-side stair rail',40,[[-196,-260],[-196,-294.34],[-190.91,-294.34],
   [-190.91,-277.62,-4.4],[-190.91,-294.34],[-196,-294.34]])
 run('Transformer gate and walkway',40,[[-196,-260],[-196,-297.9],[-206.5,-297.9],
   [-206.5,-306.88],[-206.5,-301.29],[-211.4,-301.29],[-211.4,-298.13],
   [-206.5,-298.13],[-206.5,-301.51],[-206.5,-298.13],[-216,-298.13],[-216,-287.6]])
 run('Quay sea steps',40,[[-231,-260,-14],['fall',-225.2,-260]])
 run('Lantern sea steps',41,[[-230.64,-214,-14.02],['fall',-225.1,-214]])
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
   // Fire across the shank, jaw, open centre and clear walking space.
   const hits=await page.evaluate(()=>{
     qa.start(41)
     const vec=(...v)=>qa.state.player.root.position.clone().set(...v)
     const shoot=(y,z)=>qa.range(vec(-216,y,z),vec(1,0,0),9)
     return [shoot(-8.24,-214),shoot(-9.69,-214),shoot(-9.13,-214),shoot(-11.1,-214)]
   })
   assert.ok(hits[0]>4&&hits[0]<4.5&&hits[1]>4&&hits[1]<4.5)
   assert.deepEqual(hits.slice(2),[9,9])
   // Check Rose's body against the metalwork, including the deliberate
   // openings. Start just inside the contact radius, outside the metal.
   await page.evaluate(()=>{
     function contact(x,y,z,expected){
       const q=qa.state.player.root.position.clone().set(x,y,z)
       qa.collide(q,.38,y,false,true)
       if((Math.hypot(q.x-x,q.z-z)>.03)!==expected)
         throw Error('Unexpected contact at '+[x,y,z]+' -> '+q.toArray())
     }
     for(const y of [4.03,-7.2]){
       contact(-192,y,-227.56,false)
       contact(-195.2,y,-227.56,true)
     }
     for(const z of [-226.15,-211.6])contact(-196.04,-12.8,z,false)
     contact(-211.85,-12.8,-214,false)
     contact(-211.85,-11.5,-214,true)
     contact(-213,-12.8,-235.61,true)
     contact(-213,-12.8,-256.45,true)
     contact(-217,-12.8,-256.45,false)
     // Seaward rail, torn corner, empty doorway and the remaining wire.
     contact(-195,-12.8,-299.65,true)
     contact(-211.44,-12.8,-299.88,false)
     contact(-206.5,-12.8,-299.88,false)
     contact(-204,-12.8,-299.88,true)
     const v=(...a)=>qa.state.player.root.position.clone().set(...a)
     const ray=(p,d,r,expected)=>{
       const h=qa.range(v(...p),v(...d),r)
       if(Math.abs(h-expected)>.025)throw Error('Contact at '+p+': '+h+' expected '+expected)
     }
     // The former berth beside the middle pier is clear of the parked hull.
     // Check the water column all the way out past the pier ends.
     for(const z of [-219,-223])for(let x=-202.5;x>=-232.5;x-=2){
       const water=qa.waterAt(x,z)
       if(qa.ground(x,z)>water-.3)throw Error('Insufficient draft at '+[x,z])
       ray([x,water+2.3,z],[0,-1,0],2.6,2.6)
     }
     // Only a ray fits in the ventilation gap. Check the sagging roof
     // separately from the unobstructed hole and the step-free doorway.
     ray([-204,-8.25,-299],[0,0,-1],2,2)
     ray([-204,-8.6,-299],[0,0,-1],2,.975)
     ray([-212,-6,-301],[0,-1,0],3,3)
     ray([-204,-6,-301],[0,-1,0],3,1.17)
     for(const x of [-204.18,-211,-217.82,-224.64])for(const d of [-1,1]){
       if(d===-1&&x===-211||d===1&&x===-217.82)continue
       ray([x,-12,-275+d*5.45],[0,-1,0],3,2.23)
     }
   })
   const all=[]
   for(const hz of [30,60,120]){
     const rows=await page.evaluate(trips,hz)
     console.table(rows.map(r=>({...r,err:JSON.stringify(r.err)})))
     all.push(...rows)
   }
   assert.deepEqual(errors,[])
   assert.deepEqual(all.filter(r=>r.err),[])
   assert.deepEqual(all.filter(r=>!r.name.endsWith('sea steps')&&!r.name.startsWith('Wade')&&r.air>0),[])
   console.log('West docks, '+all.length+' trips passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1})
