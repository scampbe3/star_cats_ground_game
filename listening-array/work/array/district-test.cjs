// Run after node work/array/build.cjs. Drive the same character controller
// a player uses, with no teleports, jumps or camera overrides on walking trips.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function quayTrips(){
 const paths={
 passage:[[-185.3,-280.42],[-153.62,-280.46],[-153.78,-274.05],[-136.21,-274.03],
   [-133.9,-271.9],[-126.6,-271.9],[-116,-271.9],[-116,-265.53],[-103.8,-265.53],[-96.18,-265.6],[-97.1,-260.56],
   [-99,-265.53],[-103.8,-265.53],[-116,-265.53],[-116,-271.9],[-126.6,-271.9],[-135.5,-271.9],[-137.33,-274.04],[-154.3,-274.04]],
 westSlope:[[-185.5,-259.63],[-179.8,-259.6],[-179.8,-275.65],[-179.8,-259.6]],
 eastSlope:[[-185.5,-259.63],[-175.4,-259.6],[-175.4,-275.65],[-175.4,-259.6]],
 under:[[-185.5,-259.66],[-177.7,-259.66],[-177.7,-275.74],[-173,-275.67],[-173,-265.7],[-181.8,-265.7],[-173,-265.7],[-173,-275.67],[-177.7,-275.67],[-177.7,-259.68]],
 route:[[-185.5,-259.66],[-177.7,-259.66],[-177.7,-275.74],[-162.2,-275.67],[-162.2,-268.83],[-154.3,-268.83],[-149.3,-268.83],[-134,-268.83],[-134,-265.6],[-161,-265.6],[-162,-275.67],[-177.7,-275.67],[-177.7,-259.68]],
 gallery:[[-185.25,-282.52],[-185.25,-280.39],[-174.15,-280.35],[-174.15,-282.52],[-182.5,-282.52],[-182.5,-285.1],[-168.4,-285.1],[-168.4,-289.4],[-141,-289.4]],
 east:[[-185.46,-259.61],[-144,-259.61],[-144,-269.54],[-153.8,-269.54],[-153.8,-274.16],[-137.3,-274.16],[-137.3,-266.14],[-137.3,-274.16],[-153.8,-274.16],[-153.8,-281.15],[-185.34,-280.74],[-185.34,-263.62]],
 loop:[[-185.3,-259.65],[-137,-259.65],[-137,-261.95],[-153.32,-261.95],[-153.32,-281],[-185.4,-280.68],[-185.4,-263.3]]
 }
 const out={}
 for(let [name,pts] of Object.entries(paths))for(let hz of [60,30,120]){
   qa.start(39)
   const {g,player}=qa.state,q=player.root.position,dt=1/hz
   const p=()=>q.toArray().map(v=>+v.toFixed(2))
   let trace=[],air=0
   const tick=()=>{qa.movePlayer(dt);if(!g.grounded)air+=dt}
   for(let i=0;i<hz/3;i++)tick()
   let err=null
   for(let [x,z] of pts){
     let i=0,dist=()=>Math.hypot(q.x-x,q.z-z)
     qa.keys.KeyW=true
     let prev=1e4,stall=0
     while(dist()>.16&&++i<20*hz){
       if(prev<=dist()+.001)stall++;else stall=0
       if(stall>hz)break
       prev=dist()
       g.yaw=Math.atan2(q.x-x,q.z-z)
       tick()
     }
     if(dist()>.21){err=[x,z,p()];break}
     qa.keys.KeyW=false
     for(let j=0;j<hz*.19;j++)tick()
     trace.push(p())
   }
   qa.keys.KeyW=false
   out[name+hz]={err,y:trace.map(q=>q[1]),air:+air.toFixed(2)}
 }
 qa.start(39)
 const q=qa.state.player.root.position
 q.set(-144,-13.1,-259);qa.movePlayer(1/60)
 out.recovered=q.toArray()
 return out
}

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
 const diagonal=[[21.46,-189,14],[34.82,-173.74,14],[38.1,-173.74,14]]
 // Cross the former inside rail from Rose's end, pass the seats and
 // continue through the old platform railing along the vacated bench row.
 const apron=[[23.1,-188.35,14],[25.3,-186.65,14],[32.5,-186.65,14],
   [35.67,-186.65,14],[35.67,-177,14],diagonal[2]]
 const court=[
   [21,-202,14],[21,-222,14],[30,-222,14],[30,-242,8],
   [20,-242,8],[20,-228,4],
   // Cross the former stair cheek, enter the shelter, then retrace the walk.
   [26,-228,4],[27.9,-231,4],[27.9,-235.67,4],[27.9,-231,4],[26,-228,4],
   // Pass beneath the blue awning and between the tea counter and its
   // rack, then take the open arcade past the nursery and photo berth.
   [20,-228,4],[10,-228,4],[10,-236.45,4],[10,-228,4],
   [15.4,-218,4],[15.4,-208.4,4],[15.4,-212,4],[20.46,-212,4],
   [20.46,-208,4],[20.46,-202.12,4],[29.35,-202.12,4],
   [29.35,-219.8,4],[26.58,-221.19,4],[15.4,-221.19,4],[10,-221,4],[-9,-218,4]
 ]
 const home=[5.35,-104]
 const west=[[-2,-100],[-14,-100,2.4],[-19,-100,2.43],[-31,-100,4],[-43,-100,4],
   [-54,-100,4],[-54,-126,4],
   [-54,-139.5,4],[-51.31,-139.5,4],[-54,-139.5,4],[-54,-153,4],[-54,-184.8,4],[-38,-184.8,4],[-38,-218,4]]
 const reverse=path=>path.slice().reverse()
 // From Cloudbank, enter through the former rail, cross the rubble apron
 // and climb the fallen floor to the west wall. Return down the same slab.
 const yard=(u,d,y=3.52)=>[-59.12-d,-109.57-u,y]
 const entrance=[...west.slice(0,6),[-54,-123.57,4],yard(14,2.1)]
 const slope=[yard(15.2,3.9),yard(13.95,5.03,3.67),yard(10.32,7.54,5.765),
   yard(6.69,10.05,7.86),yard(4.65,10.95,7.86),yard(4.65,18.6,7.86)]
 const westWall=yard(4.65,20.05,7.86)
 const promenade=[...entrance,yard(5,2.1),yard(-2,2.1,4),yard(21,2.1),yard(15.2,2.1),
   ...slope,westWall,...reverse(slope),...reverse(entrance),home]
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
   function pass(x,z,y,X,Z,blocked=false,endY=y){
     qa.start(3)
     const {g,player}=qa.state,p=player.root.position
     p.set(x,y,z);g.floor=y;g.yaw=Math.atan2(x-X,z-Z)
     const distance=()=>Math.hypot(p.x-X,p.z-Z)
     qa.keys.KeyW=true
     let crossedStep=false
     for(let j=0;j<2*hz&&distance()>.23;j++){
       qa.movePlayer(1/hz)
       if(Math.abs(p.y-(y+endY)*.5)<.01)crossedStep=true
     }
     qa.keys.KeyW=false
     if(Math.abs(p.y-endY)>.05||y!==endY&&!crossedStep||(blocked?distance()<.65||Math.hypot(p.x-x,p.z-z)<.37:distance()>.24))
       throw Error('Unexpected passage at '+p.toArray()+' toward '+[X,Z]+' at '+hz+' Hz')
   }
   for(const y of [5.2,9.6,14]){
     pass(-171,-206,y,-171,-201)
     pass(-171,-201,y,-171,-206)
   }
   for(const x of [33.26,33.99])pass(x,-227,4,x,-224,true)
   for(const z of [-193.18,-190.22])pass(18,z,4,25,z)
   pass(21.6,-193,4,21.6,-191.34,true)
   // Last Tap: both the old pier footprints and the strip reclaimed from
   // the landing and shutter wall must stay clear at walking height.
   for(const z of [-205.7,-198.5,-191.3]){
     pass(-42.75,z-2,4,-42.75,z+2)
     pass(-42.75,z,4,-44.75,z,true)
   }
   for(const z of [-213,-205,-197])pass(-33.25,z,4,-33.25,z+8)
   pass(-34,-198.5,4,-31,-198.5,true)
   const p0=qa.state.player.root.position
   // Probe below the hanging pipe mouths at the rim, bars and centre.
   // The submerged drain belongs to the pool bed, not the waterline.
   const down=p0.clone().set(0,-1,0)
   for(const z of [-203.78,-198.5,-193.22]){
     const floor=z===-198.5?3.7:4
     for(const dx of [-1.6,-1.28,-.65,0,.65,1.28,1.6]){
       const hit=qa.range(p0.clone().set(-19.17+dx,floor+.1,z),down,.5)
       if(Math.abs(hit-.1)>.001)throw Error('Uneven Last Tap grate at '+[dx,z,hit])
     }
   }
   // The pine remains in place, but the low wall is gone. The rail
   // should only begin past the side steps, where the water starts.
   for(const z of [-133.45,-133.569,-133.571,-133.8]){
     const d=qa.range(p0.clone().set(-58,4.4,z),p0.clone().set(-1,0,0),8)
     if(Math.abs(d-(z< -133.57?2.04:6.62))>.005)throw Error('West Cut planter seam at '+[z,d])
   }
   pass(-63.97,-134.8,4,-63.97,-131.5,false,3.52)
   pass(-63.97,-131.5,3.52,-63.97,-134.8,false,4)
   pass(-63.51,-134.85,4,-66.5,-134.85,true)
   pass(-58.99,-132,4,-58.99,-137)
   pass(-58.99,-137,4,-58.99,-132)
   // Cross the old rear wall downstairs and on the second balcony.
   pass(-72.3,-121.6,3.52,-78.3,-121.6)
   pass(-72.3,-129.1,7.6,-78.3,-129.1)
   // The seaward corner is open to the camera. Both broken floors
   // must still stop Rose before the drop.
   for(const y of [3.52,7.6]){
     const [x,z]=yard(20.7,22)
     const gap=qa.range(p0.clone().set(x,y+1,z),p0.clone().set(1,0,0),9)
     if(gap<4.5||gap>7)throw Error('West Cut exposed corner at '+[y,gap])
     pass(...yard(20.7,17.18,y),x,z,true)
   }
   // Walk through both damaged door frames, then check the concrete
   // beside each opening and the broken divider in the upper office.
   const passage=[2.8,9.6,15.6,21.3]
   for(let i=1;i<passage.length;i++){
     const [a,z,y]=yard(passage[i-1],17.98),[,Z]=yard(passage[i],17.98)
     pass(a,z,y,a,Z)
     pass(a,Z,y,a,z)
   }
   pass(-74.22,-120.27,3.52,-74.22,-116.27,true)
   pass(-74.46,-129.34,3.52,-74.46,-126.18,true)
   pass(-71.11,-111.55,7.86,-74.7,-111.55,true)
   // Follow the pitch out to the intact edge and the broken corner.
   for(const [u,h,near,far] of [[5.33,8.11,78.9,79.68],[21.93,7.28,76.2,77.4]]){
     qa.start(3)
     const {g,player}=qa.state,p=player.root.position
     const roofY=x=>3.52+h+.055*(-59.12-x-12)
     p.set(-72.12,roofY(-72.12),-109.57-u)
     g.floor=p.y;g.yaw=Math.PI/2
     qa.keys.KeyW=true
     for(let j=0;j<2*hz;j++){
       qa.movePlayer(1/hz)
       if(!g.grounded||Math.abs(p.y-roofY(p.x))>.08)
         throw Error('West Cut roof support at '+p.toArray()+' at '+hz+' Hz')
     }
     qa.keys.KeyW=false
     if(p.x> -near||p.x< -far)throw Error('West Cut roof edge at '+p.toArray())
   }
   for(const [x,y,z,depth] of [[-36,6,-209,3.65],[-36,6,-204,3.53],[-48,12,-201.5,4],[-48,12,-198.5,3.02]]){
     const d=qa.range(p0.clone().set(x,y,z),p0.clone().set(1,0,0),6)
     if(Math.abs(d-depth)>.02)throw Error('Last Tap face at '+[z,y,d])
   }
   // The Cloudbank terrace ends at a guard. Keep the old crossing clear
   // and the rectangular opening along the apartment facade unobstructed.
   pass(5.15,-153.8,14,5.15,-158,true)
   if(qa.range(p0.clone().set(13.075,16,-172.5),down,4)<4)throw Error('Old Cloudbank crossing')
   const deck=qa.range(p0.clone().set(32.5,16,-187.04),down,3)
   if(Math.abs(deck-2)>.01)throw Error('Missing level tram apron')
   pass(30.1,-186.65,14,30.1,-190.5,true)
   for(const x of [25.6,29.1,32.5,34.1])for(const z of [-191.8,-190.65,-189.5]){
     if(qa.range(p0.clone().set(x,16,z),down,3)<3)throw Error('Platform fills facade gap at '+[x,z])
   }
   // Slide along each exposed stretch of rail in both directions, then
   // walk the full aisle just inside the two ruined benches.
   const [[x0,z0],[x1,z1]]=diagonal
   const len=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/len,uz=(z1-z0)/len
   const runs=[[1.9,4.3,true],[9.7,11,true],[16.3,len-1.9,true],[1.6,len-1.6,false]]
   for(const [a,b,edge] of runs)for(const dir of [-1,1]){
     qa.start(3)
     const {g,player,cam}=qa.state,p=player.root.position
     const along=()=>ux*(p.x-x0)+uz*(p.z-z0)
     const start=dir>0?a:b,offset=edge?1:-.3,push=edge?.4:0
     const yaw=Math.atan2(uz*push-dir*ux,-ux*push-dir*uz)
     g.floor=14;p.set(x0+start*ux-offset*uz,14,z0+start*uz+offset*ux)
     qa.keys.KeyW=true
     for(let i=0;i<hz*8&&dir*(along()-start)<b-a;i++){
       g.yaw=yaw
       qa.movePlayer(1/hz)
       const side=ux*(p.z-z0)-uz*(p.x-x0)
       if(!g.grounded||Math.abs(p.y-14)>.05||(edge?side>1.34||side<.95:Math.abs(side-offset)>.05))
         throw Error('Tram walkway collision '+p.toArray())
       if(edge&&i%5===0){
         g.yaw=Math.atan2(-uz,ux)
         qa.camera()
         if(!player.root.visible||cam.position.distanceTo(p)<3.8)throw Error('Tram walkway camera at '+p.toArray())
       }
     }
     if(dir*(along()-start)<b-a)throw Error('Stuck on tram walkway '+p.toArray())
     qa.keys.KeyW=false
   }
   // Approaching either seat head-on must stop the player before the rail.
   for(const t of [7,13.65]){
     const x=x0+t*ux,z=z0+t*uz
     pass(x+uz,z-ux,14,x-uz,z+ux,true)
   }
   for(const [name,path] of [
     ['West Cut courtyard and fallen slab',promenade],
     ['west cut, corner shop and pump arcade',[...west,...shop,...reverse(shop),...gate,...reverse(gate),...reverse(west),home]],
     ['tunnel, pump deck, gate and Lantern balconies',[...low,...tap,...gate,...lantern,
       ...reverse(lantern),...reverse(gate),[-16,-218,4],[-9,-218,4],...reverse(low),home]],
     ['Cloudbank upper terrace',[...high,...reverse(high),home]],
     ['lower crossing, Cableway stairs and tram',[...low,...reverse(court),...diagonal,...reverse(apron),...apron,
       ...reverse(diagonal),...court,...reverse(low),home]]
   ]){
     qa.start(3)
     const {g,cam,player}=qa.state,p=player.root.position
     const distance=(x,z)=>Math.hypot(p.x-x,p.z-z)
     const fail=reason=>{throw Error(name+' at '+hz+' Hz, '+reason+' near '+
       p.toArray().map(n=>n.toFixed(3)).join(', '))}
     if(distance(...home)>.1)fail('unexpected Cloudbank start')
     qa.keys.KeyW=true
     let frames=0
     const tick=()=>{
       const previousY=p.y
       qa.movePlayer(1/hz)
       frames++
       if(!Number.isFinite(p.x+p.y+p.z+cam.position.x+cam.position.y+cam.position.z))fail('nonfinite position')
       if(p.y<0)fail('fell below the walkway')
       if(path===promenade&&p.x< -59.12&&(!g.grounded||Math.abs(p.y-previousY)>.37))
         fail('lost footing in the courtyard')
     }
     for(const point of path){
       const [x,z,y]=point
       if(point===westWall){
         g.yaw=Math.PI/2
         for(let i=0;i<hz*1.5;i++)tick()
         if(Math.abs(p.x-x-.47)>.16||Math.abs(p.y-y)>.06)
           fail('missing support or collision at the west wall')
         continue
       }
       let count=0
       while(distance(x,z)>.24){
         g.yaw=Math.atan2(p.x-x,p.z-z)
         tick()
         if(++count>hz*10)fail('blocked on way to '+[x,z])
       }
       // A waypoint can finish up to 24 cm before the target on the incline.
       const tolerance=slope.includes(point) ? .2 : .05
       if(y!==undefined&&Math.abs(p.y-y)>tolerance)fail('expected floor '+y+' at '+[x,z])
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
   page.setDefaultTimeout(100000)
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   const results=await page.evaluate(trips)
   const quay=await page.evaluate(quayTrips)
   for(const hz of [30,60,120]){
     for(const [trip,expected] of Object.entries({
       passage:[4,4,4,9.2,9.2,9.2,10.5,10.5,11.8,11.8,11.8,11.8,11.8,10.5,10.5,9.2,9.2,9.2,4],
       westSlope:[4,4,-3.86,4],eastSlope:[4,4,-3.73,4],
       under:[4,4,-3.8,-3.81,-3.82,-3.82,-3.82,-3.81,-3.8,4],
       route:[4,4,-3.8,-4.44,-4.44,-4.44,-2.88,-2.88,-2.88,-4.44,-4.44,-3.8,4],
       gallery:[4,4,4,4,6.4,6.4,8.8,8.8,8.8],
       east:[4,4,4,4,4,9.2,9.2,9.2,4,4,4,4],
       loop:[4,4,4,4,4,4,4]
     })){
       const t=quay[trip+hz]
       assert.equal(t.err,null,trip+' at '+hz+' Hz stopped at '+JSON.stringify(t.err))
       // The stopping radius spans a few cm of relief on the rubble.
       assert.equal(t.y.length,expected.length)
       expected.forEach((h,i)=>{
         const tolerance=h>-4&&h<-3.6 ? .04 : 0
         assert.ok(Math.abs(t.y[i]-h)<=tolerance,trip+' at '+hz+' Hz, point '+i+' expected '+h+', got '+t.y[i])
       })
       assert.equal(t.air,0,'Unexpected airborne frame on '+trip)
     }
   }
   assert.deepEqual(quay.recovered,[-184.92,4,-266.6])
   console.log('Ruined Quay, 24 trips and fall recovery passed')
   assert.equal(results.length,15)
   console.table(results)
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(error=>{console.error(error.stack.slice(0,800));process.exitCode=1})
