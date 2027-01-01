// Run after node work/array/build.cjs. Drive the same character controller
// a player uses. Keep route walks separate from the targeted prop checks.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function trips(){
 const results=[]
 const home=[5.66,27.7]
 const approach=[home,[4,38],[0,53],[0,58],[0,81],[0,87,-5.4],[0,110,-5.4],
   [0,135,2.6],[0,165,2.6],[0,179,2.6],[0,195,2.6]]
 const dry=[[0,205,2.6],[0,225,2.6],[0,231,2.6],[0,243,2.6],[0,250,2.6],[0,266,2.6],[0,282,2.6],
   [0,289,2.6],[0,313,2.6],[0,338,-5.4],[0,356,-5.4],[0,364,-5.4],[0,382],[0,394,6.55]]
 const wade=[[-15.5,225,-2.3],[-15.5,222,-2.3]]
 const upper=[[14.5,231,7.8],[14.5,218,7.8]]
 const back=p=>p.slice().reverse()
 const arc=(r,from,n,y)=>Array.from({length:n+1},(_,j)=>{
   const a=Math.PI*(from-j/40)
   return [r*Math.sin(a),224-r*Math.cos(a),y]
 })
 const track=arc(44.4,.5,80,-1.8)
 const route=[...approach,...dry.slice(0,2),...wade,...back(wade),dry[1],dry[2],...upper,...back(upper),...dry.slice(2)]
 const circuit=[[0,166,2.6],...arc(58,0,20,2.6),[-84,224,17.18],[-58,224,2.6],
    ...arc(44.4,-.5,40,-1.8),...track,[58,224,2.6],[84,224,17.18],[58,224,2.6],
    ...arc(58,.5,20,2.6)]
 for(const hz of [30,60,120]){
   for(const [name,path] of [
     ['coast, gates, flood, upper deck, south bridge',[...route,...back(route)]],
     ['west and east stands and full circuit',[...approach.slice(0,-2),...circuit,...back(circuit),...back(approach.slice(0,-2))]]
   ]){
     qa.start(0)
     const {g,cam,player}=qa.state,p=player.root.position
     const distance=(x,z)=>Math.hypot(p.x-x,p.z-z)
     const fail=reason=>{throw Error(name+' at '+hz+' Hz, '+reason+' near '+
       p.toArray().map(n=>n.toFixed(3)).join(', '))}
     if(distance(...home)>.1)fail('unexpected Array start')
     qa.keys.KeyW=true
     let frames=0
     for(const [x,z,y] of path){
       let count=0
       while(distance(x,z)>.24){
         g.yaw=Math.atan2(p.x-x,p.z-z)
         qa.movePlayer(1/hz)
         frames++
         if(++count>hz*16)fail('blocked on way to '+[x,z])
         if(!Number.isFinite(p.x+p.y+p.z+cam.position.x+cam.position.y+cam.position.z))fail('nonfinite position')
         if(p.y< -5.5)fail('fell below the walkway')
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
   assert.equal(results.length,6)
   console.table(results)
   const commons=await page.evaluate(commonTrips)
   assert.equal(commons.length,3)
   console.table(commons)
   await page.evaluate(workshopChecks)
   const plains=await page.evaluate(plainsTrips,require('./bend-roads.json').west)
   assert.equal(plains.length,3)
   console.table(plains)
   console.table(await page.evaluate(wastesTrips))
   console.table(await page.evaluate(shaftTrips))
   console.log(await page.evaluate(mineClearance))
   console.log(await page.evaluate(roofDashes))
   await page.evaluate(fortApproach)
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(error=>{console.error(error.stack.slice(0,800));process.exitCode=1})

function commonTrips(){
 const results=[]
 for(const hz of [30,60,120]){
   qa.start(29)
   const {player}=qa.state,p=player.root.position
   const fail=reason=>{throw Error(reason+' in Long Common at '+hz+' Hz near '+p.toArray().join(','))}
   const [sx,sz]=qa.onTown(-434.5,11.8)
   if(Math.hypot(p.x-sx,p.z-sz,p.y-7.45)>.01)fail('Incorrect start')
   // Pass on both sides of the fountain and enter the ruined prefab.
   // Cross the line before the market, use both short-end staircases and
   // walk the full boarding edge as well as the rear trading hall.
   const route=[[-444,10],[-446,13.2],[-456,13.2],[-466,12],[-466,22,7.61],
    [-466,10],[-456,6.3],[-448,6.3],[-437.5,6.8],[-437.5,3.64,7.605],
    [-437.5,-2.9],[-447,-2.9,8.05],
    [-451,-3.2,8.05],[-451,-6.1,8.05],[-457,-6.1,8.05],
    [-458.6,-7.3,8.05],[-458.6,-13.3,8.05],[-458.6,-18.6],
    [-458.6,-12.75,8.05],[-457,-6.1,8.05],[-457,1,8.05],[-446,1,8.05],
    [-465.9,1,8.05],[-465.9,.12,8.05],[-470,.12]]
   let ticks=0
   const dew=[[-430,10],[-411,10],[-411,3.64,7.605],[-411,-12],[-421.4,-12],[-421.4,-21,7.63],
     [-421.4,-12],[-407.35,-12],[-407.35,-25.6,13.662],[-410.8,-25.6,13.63]]
   const services=[[-444,10],[-447,13.22],[-457,13.22],[-466,10],[-498.8,10],
     [-498.8,-9.7],[-495.5,-11.8],[-495.5,-21.7,8.14],[-495.5,-25.1,8.14],
     [-502,-25.1,8.14],[-495.5,-25.1,8.14],[-495.5,-11.8],[-498.8,-9.7],
     [-498.8,10],[-518.4,10],[-518.4,32],[-518.4,46,7.61],[-510,46,7.61]]
   for(const path of [route,dew,services]){
    qa.start(29)
    const {g}=qa.state
    qa.keys.KeyW=true
    for(const [u,v,y=7.45] of [...path,...path.slice(0,-1).reverse()]){
     const [x,z]=qa.onTown(u,v)
     const dist=()=>Math.hypot(x-p.x,z-p.z)
     const limit=ticks+hz*(dist()/4+2)
     while(dist()>.17){
       g.yaw=Math.atan2(p.x-x,p.z-z)
       qa.movePlayer(1/hz)
       if(++ticks>limit)fail('Blocked going to '+[u,v]+' from '+[p.x,p.z])
       if(!Number.isFinite(p.y)||p.y<7.44||p.y>13.74)fail('Off path')
     }
     if(Math.abs(p.y-y)>.045||!g.grounded)fail('Missed floor at '+[u,v])
    }
   }
   qa.keys.KeyW=false
   results.push({hz,ticks,market:'through',dew:'cistern',clinic:'herb house',garage:'rear aisle'})
 }
 return results
}

function workshopChecks(){
 const p=qa.state.player.root.position,[X,Z]=qa.onTown(0,0)
 const ray=(x,y,z,d)=>qa.range(p.clone().set(x,y,z),p.clone().set(d,0,0),6)
 // Check open air and the neighbouring solid surface for each opening.
 if(ray(X-17,14.2,Z+416.8,-1)<5.9||ray(X-17,16.35,Z+416.5,-1)<5.9||
    ray(X-17,14.2,Z+418.53,-1)>=5.9||ray(X-17,17.25,Z+416.79,-1)>=5.9)
   throw Error('Dew Court sail does not match its tears')
 if(ray(X+36.35,9.56,Z+516.73,1)<5.99||ray(X+36.35,10.24,Z+516.73,1)>3)
   throw Error('Hanging wheel does not match its bore')
 for(const hz of [30,60,120]){
   function walk(x,y,z,yaw,time,jump){
     qa.start(29)
     const {g}=qa.state
     p.set(x,y,z)
     g.grounded=true;g.speedY=0;g.yaw=yaw
     if(jump)g.jumpQueue=.25
     qa.keys.KeyW=true
     for(let i=0;i<hz*time;i++)qa.movePlayer(1/hz)
     qa.keys.KeyW=false
     if(!g.grounded||Math.abs(p.y-y)>.03)throw Error('Missed landing at '+p.toArray())
   }
   walk(X-19,11.59,Z+416.8,Math.PI/2,.85,true)
   if(p.x>X-22.4)throw Error('Jump blocked by torn sail at '+hz)
   walk(X+41.6,10.32,Z+511.97,-Math.PI/2,.37,false)
   if(p.x<X+42.95)throw Error('Blocked on tractor at '+hz)
 }
}

function wastesTrips(){
 // Follow the graded wash to the gate, then check the actual ground
 // across both bridge seats and the runout beyond the far apron.
 let previous=18
 for(let s=1642;s<=1940;s++){
   if(s>1822&&s<1878)continue
   const [x,z]=qa.onPlains(-s,qa.wash(s)),y=qa.ground(x,z)
   if(Math.abs(y-previous)>.29)throw Error('Abrupt grade at '+s)
   previous=y
   if(s<1774)continue
   for(const dx of [-5,0,5]){
     const tolerance=s<=1888?.06:.86
     if(Math.abs(qa.ground(x+dx,z)-7)>tolerance)throw Error('Raised bridge approach at '+[s,dx])
   }
 }
 // Check both ends and the middle of all four steel thresholds,
 // including the side facing the drawbridge.
 for(const t of [-.69,33.29])for(const dir of [-1,1]){
   for(let dx=-2.5;dx<=2.5;dx+=.5)for(const d of [2.87,3.5,4.5]){
     const y=qa.ground(...qa.onPlains(-1774-d*dir,t+dx))
     if(Math.abs(y-7)>.01)throw Error('Shutter sill gap at '+[t,dir,dx,d,y])
   }
 }
 // Check the entire rim, not only the road through it. The cut
 // in the sea mesh must stay buried around its whole circumference.
 let lowest=Infinity,highest=-Infinity
 for(let i=0;i<120;i++){
   const a=i*Math.PI/60
   const height=r=>qa.ground(...qa.onPlains(-2525+r*Math.cos(a),-94+r*Math.sin(a)))
   let crest=-Infinity
   for(let r=184;r<=278;r+=2)crest=Math.max(crest,height(r))
   lowest=Math.min(lowest,crest)
   highest=Math.max(highest,crest)
   if(Math.min(height(259),height(261))<0)throw Error('Exposed sea cut')
 }
 if(!(lowest<10&&highest>15&&highest<19.6))throw Error('Crater skyline '+[lowest,highest])
 // Search from the road for a climb onto the coastal mesa, including
 // diagonal approaches around both shoulders of the former side wash.
 const visit=[[1249,-52]],seen=new Set()
 for(let i=0;i<visit.length;i++){
   const [s,t]=visit[i],y=qa.ground(...qa.onPlains(-s,t))
   if(t<=-140||s>=1180&&s<=1260&&t<=-75)throw Error('Break in coastal wall at '+[s,t])
   for(let u=s-1;u<=s+1;u++)for(let v=t-1;v<=t+1;v++){
     const id=u*200+v
     if(u<1123||u>1325||v>0||seen.has(id))continue
     if(qa.ground(...qa.onPlains(-u,v))-y>1.75*Math.hypot(u-s,v-t))continue
     seen.add(id)
     visit.push([u,v])
   }
 }
 // Check that the entire wedge between the two haul roads is level
 // with the loading apron, including the old peak at station 1470.
 for(let s=1446;s<1480;s++)for(let t=-37;t<=-25;t++){
   if(Math.abs(qa.ground(...qa.onPlains(-s,t))-9)>.2)throw Error('Mound in apron at '+[s,t])
 }
 const results=[]
 for(const hz of [30,60,120]){
   qa.start(31)
   const {player,g}=qa.state,p=player.root.position
   let frames=0
   const fail=why=>{throw Error(why+' at '+hz+' Hz near '+p.toArray().map(x=>x.toFixed(2)))}
   function place(x,z,y=qa.ground(x,z)){
     p.set(x,y,z)
     Object.assign(g,{floor:y,grounded:true,speedY:0,jumpQueue:0})
   }
   function walk(x,z,y,smooth=false){
     const distance=()=>Math.hypot(x-p.x,z-p.z)
     const end=frames+hz*(distance()/4+1)
     while(distance()>.19){
       g.yaw=Math.atan2(p.x-x,p.z-z)
       const prev=p.y
       qa.movePlayer(1/hz)
       if(smooth&&(!g.grounded||Math.abs(p.y-prev)>1.5/hz||p.y>42.17))fail('Rough crossing on buried flight')
       if(++frames>end||!Number.isFinite(p.x+p.y+p.z)||p.y<qa.waterAt(p.x,p.z)+1)fail('Blocked toward '+[x,z])
     }
     if(!g.grounded||Math.abs(p.y-(y??qa.ground(p.x,p.z)))>.09)fail('Lost floor toward '+[x,z])
   }
   const trail=(s,t)=>walk(...qa.onPlains(-s,t))
   qa.keys.KeyW=true
   // Follow both forks, including the floor of the wash beneath
   // the suspension bridge. The high route enters the ore yard.
   for(const branch of [qa.eastFork,qa.westFork]){
     place(...qa.onPlains(-1070,qa.wash(1070)))
     for(let s=1072;s<=(branch===qa.eastFork?1812:1448);s+=2){
       if(branch===qa.westFork&&s>=1330&&s<=1366)
         walk(...qa.onPlains(-s,-64),22+1.22*(((s-1348)/18)**2-1))
       else trail(s,s>=1100?branch(s):qa.wash(s))
     }
   }
   // Inspect the ruined arch booth and cross the cable house gallery
   // from the mine-side stairs. Return the same way.
   place(...qa.onPlains(-1211,-42))
   walk(...qa.onPlains(-1211,-47.7),5.88)
   walk(...qa.onPlains(-1211,-42))
   place(...qa.onPlains(-1392,-73))
   walk(...qa.onPlains(-1378,-73),27)
   walk(...qa.onPlains(-1378,-56),27)
   walk(...qa.onPlains(-1378,-73),27)
   walk(...qa.onPlains(-1392,-73))
   // Walk out from the road to the rock at the former turnoff.
   place(...qa.onPlains(-1249,qa.westFork(1249)))
   g.velocity.set(0,0,0)
   g.yaw=Math.PI/2
   for(let i=0;i<5*hz;i++)qa.movePlayer(1/hz)
   if(p.x<=qa.onPlains(-1249,-70)[0]||p.x>=qa.onPlains(-1249,-57)[0]||!g.grounded)fail('Coastal bank')
   trail(1249,qa.westFork(1249))
   // Enter the broken weigh booth, then cross the upper watch gallery.
   place(...qa.onPlains(-1241.5,33))
   walk(...qa.onPlains(-1241.5,40.5),6.01)
   walk(...qa.onPlains(-1241.5,33))
   place(...qa.onPlains(-1441,-4))
   walk(...qa.onPlains(-1441,4.27))
   walk(...qa.onPlains(-1427,4.27),14.1)
   walk(...qa.onPlains(-1426,-12),14.1)
   walk(...qa.onPlains(-1427,4.27),14.1)
   walk(...qa.onPlains(-1441,4.27))
   // Both flights of the final gate, up to the high watch room.
   place(...qa.onPlains(-1788,30.55))
   walk(...qa.onPlains(-1775.5,30.55),12.25)
   walk(...qa.onPlains(-1775.5,34.86),12.25)
   walk(...qa.onPlains(-1788,34.86),17.5)
   walk(...qa.onPlains(-1788,30.55),17.5)
   walk(...qa.onPlains(-1774,30.55),17.5)
   walk(...qa.onPlains(-1788,30.55),17.5)
   walk(...qa.onPlains(-1788,34.86),17.5)
   walk(...qa.onPlains(-1775.5,34.86),12.25)
   walk(...qa.onPlains(-1775.5,30.55),12.25)
   walk(...qa.onPlains(-1788,30.55))
   const low=t=>1348+6*Math.sin((t+64)*.053)+3*Math.cos((t+64)*.081)-3
   place(...qa.onPlains(-low(30),30))
   for(let t=28;t>=-88;t-=2)trail(low(t),t)
   // Walk through the dead end, then release movement during the fall.
   const [pitX,pitZ]=qa.onPlains(-1337,-99)
   if(qa.ground(pitX,pitZ)>-20||qa.waterAt(pitX,pitZ)>-20)fail('Shallow or flooded sinkhole')
   g.yaw=Math.atan2(p.x-pitX,p.z-pitZ)
   for(let i=0;i<4*hz&&p.y> -10;i++)qa.movePlayer(1/hz)
   if(p.y> -10||g.grounded)fail('Blocked sinkhole')
   qa.keys.KeyW=false
   const safe=g.plainSafe
   for(let i=0;i<hz;i++)qa.movePlayer(1/hz)
   if(!g.grounded||p.x<pitX+9||p.x>pitX+13||Math.hypot(p.x-safe[0],p.y-safe[1],p.z-safe[2])>.1)
     fail('Did not recover on the wash approach')
   qa.keys.KeyW=true
   // The leaves must be solid while raised. Operate the actual switch
   // from the captain's cabin, check a partial rotation and the latch.
   place(...qa.onPlains(-1816,24))
   g.yaw=Math.PI
   for(let i=0;i<3*hz;i++)qa.movePlayer(1/hz)
   if(p.z>qa.onPlains(-1822.5,24)[1]||p.z<qa.onPlains(-1819,24)[1]||qa.bridge.position)fail('Raised bridge')
   // Check the front of both rooms and their shared passage from
   // the yard, plus the side door and front porch of the barracks.
   for(const [x,z,u,v,end] of [[5.7,-15.33,16.1,-15.33,42.145],[12.55,-15.26,12.55,-6.4,42.145],
     [5.8,-6.29,17.1,-6.29,42.145],[-22,18.7,-30,18.7,42.145],[-30,18.7,-30,12.8,42]]){
     place(...qa.onPlains(-1600-z,x-40),x>10||x<-24?42.145:42)
     g.velocity.set(0,0,0)
     walk(...qa.onPlains(-1600-v,u-40),end)
   }
   for(const h of [.85,1.61]){
     const [x,z]=qa.onPlains(-1622,-40.225)
     const gap=qa.range(p.clone().set(x,42+h,z),p.clone().set(0,0,1),9)
     if(Math.abs(gap-2.45)>.02)fail('Missing cover beside the dish')
   }
   // The bandits can pass behind the lift, through the gap under
   // the landing and into either open bay of the ruined bungalow.
   for(const [x,z,u,v,h] of [[-5.6,9.76,7.68,9.76,42],[.11,9.21,.11,15.52,42],
     [14.1,6.38,20.4,6.38,42.119],[14.1,4.6,19.74,4.6,42.119]]){
     const start=qa.onPlains(-1600-z,x-40)
     place(...start,42)
     g.velocity.set(0,0,0)
     walk(...qa.onPlains(-1600-v,u-40),h)
     walk(...start,42)
   }
   // Cross the buried treads in both directions, including the
   // spread to the east. Check the entire walk for sudden bumps.
   for(const [x,z,u,v] of [[11.46,-1,11.46,4.5],[13.82,-1,13.82,9.43],[8.75,2.3,17.25,2.3]]){
     const a=qa.onPlains(-1600-z,x-40)
     place(...a)
     g.velocity.set(0,0,0)
     walk(...qa.onPlains(-1600-v,u-40),x===11.46?42.07:42,true)
     walk(...a,42,true)
   }
   for(const t of [-29.92,-28,-26.08]){
     const [x,z]=qa.onPlains(-1600.5,t)
     const origin=p.clone().set(x,43,z)
     if(qa.range(origin,p.clone().set(0,0,1),3)<3)fail('Stair remnant above rubble')
   }
   // Launch from the crown of the rubble. The first landing must
   // still be out of reach even with a running double jump.
   qa.keys.KeyW=false
   place(...qa.onPlains(-1602.47,-26.17),43.4)
   g.grounded=false
   g.velocity.set(0,0,0)
   for(let i=0;i<hz;i++)qa.movePlayer(1/hz)
   if(!g.grounded||p.y<42.15||p.y>42.17)fail('Missed the rubble crown')
   const takeoff=p.y
   qa.keys.KeyW=true
   g.velocity.set(0,0,7.25)
   g.yaw=Math.PI
   qa.keys.ShiftLeft=qa.keys.KeyE=true
   let peak=p.y,jet=false
   for(let j=0;j<2*hz;j++){
     if(j===0||j===Math.round(.38*hz))g.jumpQueue=.14
     qa.movePlayer(1/hz)
     peak=Math.max(peak,p.y)
     jet ||= !g.jetAvailable
     if(g.climb||p.y>=46.5)fail('Boosted up broken flight')
   }
   qa.keys.ShiftLeft=qa.keys.KeyE=false
   if(!jet||peak<takeoff+2.37||!g.grounded||p.y>42.01)fail('Missed jump off rubble')
   g.velocity.set(0,0,0)
   // First check the continuous yard from the kitchen to the tanks.
   place(...qa.onPlains(-1565,-8))
   const terrace=[[1573,-5],[1579,-1],[1595,2],[1604,2],
      [1619,2],[1630,2],[1646,-9],[1646,-28]]
   for(const [s,t] of terrace){
     trail(s,t)
     if(s===1646&&t===-9){
       // The orange tank and platform came down. Cross the loose
       // plate and climb the fallen lid from the yard side.
       trail(1648,-16.2)
       walk(...qa.onPlains(-1650.27,-16.2),24.32)
       trail(1648,-16.2)
       trail(1648,-19.1)
       walk(...qa.onPlains(-1651.73,-19.1),24.83)
       trail(1648,-19.1)
       const [x,z]=qa.onPlains(-1654.16,-16)
       const above=p.clone().set(x,32,z)
       if(qa.range(above,p.clone().set(0,-1,0),8)<4.7)fail('Old tank still obstructs the yard')
       trail(1646,-19.1)
     }
     if(s===1604){
       trail(1611,2)
       trail(1611,8.15)
       // The former flight is now level right up to the ladder.
       walk(...qa.onPlains(-1600.2,8.15),24)
       trail(1611,8.15)
       trail(1611,2)
     }
   }
   for(const [s,t] of terrace.reverse().slice(1))trail(s,t)
   trail(1565,-8)
   // Two walkable levels occupy the same spot in the cliff. Step
   // inside, check both sides of the radio bench and head back out.
   trail(1569.5,-6)
   trail(1569.5,-14)
   trail(1568.4,-14)
   trail(1570.5,-13.5)
   trail(1569.5,-6)
   // The diagonal screen leaves a walkable aisle around the desk.
   // At seated height the view clears the radio, screen and rock lip.
   trail(1571,-8.7)
   trail(1572.34,-9.03)
   trail(1572.34,-10.65)
   const [eyeX,eyeZ]=qa.onPlains(-1572.21,-11.62),[gateX,gateZ]=qa.onPlains(-1557,-8)
   const eye=p.clone().set(eyeX,25.35,eyeZ)
   const toGate=p.clone().set(gateX,25.35,gateZ).sub(eye)
   const gateDistance=toGate.length()
   if(qa.range(eye,toGate.normalize(),gateDistance)<gateDistance-.01)fail('Guard cannot see the gate')
   trail(1572.34,-8.8)
   trail(1569.5,-6)
   // Turn in under the canvas, walk the counter and come back out.
   // Check the open bays and the small step into the sleeping quarters.
   for(const [s,t] of [[1575,-3],[1586,-3],[1586,-6.38],[1589,-6.38],[1589,-3],[1596,1.5],[1609,1.5]])trail(s,t)
   walk(...qa.onPlains(-1609,-2.65),24.119)
   walk(...qa.onPlains(-1612,-2.65),24.119)
   trail(1612,1.5)
   // Step onto the small lookout, then retrace the landing directly
   // above the guard cave without dropping to its floor.
   place(...qa.onPlains(-1575,-14.5),36)
   for(const [s,t,y] of [[1569,-14.5,36],[1565,-15.24,36],[1557.65,-15.24,36.045],
     [1565,-15.24,36],[1575,-14.5,36]])walk(...qa.onPlains(-s,t),y)
   place(...qa.onPlains(-1442,qa.campLane(1442)))
   for(let s=1444;s<=1564;s+=2)trail(s,qa.campLane(s))
   if(Math.abs(p.y-24)>.1)fail('Missed lower gate')
   const way=[[1565,-8],[1575,-3],[1582,1],[1604,2],[1623,2],[1623,-14.5],
     [1619,-14.5],[1597,-14.5],[1575,-14.5],[1565,-14.5],[1565,-20],[1565,-33],[1565,-40],[1588,-40]]
   for(const route of [way,way.slice().reverse(),way])for(const [s,t] of route){
     if(s===1565&&t===-14.5)walk(...qa.onPlains(-s,t),36) // The landing now spans the guard cave.
     else trail(s,t)
   }
   trail(1598,-40)
   trail(1599,-48)
   walk(...qa.onPlains(-1613,-48),47.25)
   walk(...qa.onPlains(-1613,-28),47.25)
   walk(...qa.onPlains(-1628,-28),52.5)
   walk(...qa.onPlains(-1629,-23),52.5)
   const lever=qa.captainSwitch
   walk(lever.x,lever.z,lever.y)
   qa.keys.KeyW=false
   if(!qa.bridge.at(p,g))fail('Missed switch')
   for(const key of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(key,{code:'KeyE'}))
   for(let i=0;i<7*hz;i++){
     qa.movePlayer(1/hz)
     if(i===3*hz&&!(qa.bridge.position>.2&&qa.bridge.position<.6))fail('Winch stalled')
   }
   if(qa.bridge.position!==1)fail('Winch latch')
   qa.keys.KeyW=true
   place(...qa.onPlains(-1816,24))
   for(const s of [1889,1816,1889])walk(...qa.onPlains(-s,24),7)
   for(let s=1890;s<=2224;s+=2)trail(s,qa.wash(s))
   // Down the worn side of the slump and back up the same traverse.
   for(let r=300;r>=64;r-=2)trail(...qa.craterLane(r))
   if(Math.abs(p.y+66)>1)fail('Missed basin')
   for(let r=66;r<=300;r+=2)trail(...qa.craterLane(r))
   if(Math.abs(p.y-7)>.8)fail('Crater return')
   // Approach both doorways on the rotated farm's local axes.
   const [farmX,farmZ]=qa.onPlains(-2190,-116)
   const farm=(x,z)=>[farmX+(x-z)*Math.SQRT1_2,farmZ+(x+z)*Math.SQRT1_2]
   place(...farm(0,-44))
   for(const [x,z] of [[-24,14],[23,-9.4]]){
     walk(...farm(x,-28))
     walk(...farm(x,z),7.155)
     walk(...farm(x,-28))
   }
   qa.keys.KeyW=false
   results.push({hz,frames,bridges:2,forks:2,ramps:1})
 }
 return results
}

// Search for ground shortcuts around the gate jambs, the mine roof
// and the strip of rock behind the stockade. Close each choke point
// separately, then check the same search can climb the open route.
function fortApproach(){
 const width=413,size=483*width
 const floor=new Float32Array(size),mask=new Uint8Array(size)
 const id=(s,t)=>2*(s-1460)*width+2*(t+166)
 for(let s=1460;s<=1701;s+=.5)for(let t=-166;t<=40;t+=.5){
   const i=id(s,t),[x,z]=qa.onPlains(-s,t)
   const here=qa.nearby({x,z}).filter(b=>Math.abs(b.x-x)<b.w/2+.32&&Math.abs(b.z-z)<b.d/2+.32)
   let y=qa.ground(x,z)
   for(const b of here)if(b.bank||b.step&&b.incline&&!b.cameraPass)y=Math.max(y,b.incline(x,z))
   floor[i]=y
   if(here.some(b=>!b.bank&&b.base<y+1.69&&(b.incline?.(x,z)??b.h)>y+.31))mask[i]=1
   if(s===1557&&Math.abs(t+8)<4)mask[i]|=2
   if(s===1610&&t>-11&&t<14)mask[i]|=4
   if(s===1597&&t<=-11&&t>=-17)mask[i]|=8
   if(t===-23&&s>1559&&s<1571)mask[i]|=16
 }
 for(const closed of [3,5,9,17,1]){
   const queue=[id(1534,-23)],seen=new Uint8Array(size)
   for(let j=0;j<queue.length;j++){
     const n=queue[j]
     for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
       const k=n+u*width+v
       if(k<0||k>=size||Math.abs(n%width-k%width)>1||seen[k]||mask[k]&closed)continue
       if(floor[k]-floor[n]>.86*Math.hypot(u,v))continue
       seen[k]=1
       queue.push(k)
     }
   }
   if(closed!==1&&seen[id(1566,-70)])throw Error('Reached the pipe landing from the wash with checkpoint '+closed+' closed')
   if(!!seen[id(1567,-40)]!==(closed===1))
     throw Error(({3:'Bypassed lower gate',5:'Skipped lower yard',9:'Bypassed return flight',17:'Bypassed loading stair'})[closed]||'No fort route')
 }
}

function roofDashes(){
 // Jump, then dash up the rock above the fan passage. Include both
 // galleries, oblique crossings and the narrow roof by the lift.
 let runs=0
 function key(code){for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}))}
 for(const hz of [30,60,120])for(const [x,z,yaw,delay,walk] of [
   [10.3,28,Math.PI,.1,false],[10.3,28,Math.PI,.2,true],
   [10.75,25.5,Math.PI,.2,true],[8.15,29.41,Math.PI,.05,true],
   [5.4,25,Math.PI+.47,.13,true],[10.6,27,Math.PI-.62,.23,true],
   [-15.6,13.1,Math.PI,.1,true],[-15,24,Math.PI,.17,true],[-1.1,65,Math.PI,.15,true]
 ]){
   qa.start(38)
   const {player,g}=qa.state,p=player.root.position
   const top=()=>qa.nearby(p).find(b=>b.continuousTop&&Math.abs(p.x-b.x)<=b.w/2&&Math.abs(p.z-b.z)<=b.d/2).incline(p.x,p.z)
   const [wx,wz]=qa.onPlains(-1500-z,x-65)
   p.set(wx,0,wz);p.y=top()
   Object.assign(g,{yaw,oldYaw:yaw,grounded:true,floor:p.y,viewTime:undefined})
   g.velocity.set(-Math.sin(yaw),0,-Math.cos(yaw)).multiplyScalar(walk?4.8:0)
   qa.keys.KeyW=walk
   key('Space')
   let missed=0,jump=0,dashed=false,wasAir=false
   for(let i=0;i<1.4*hz;i++){
     const X=p.x,Z=p.z
     if(i===Math.round(hz*delay)){key('KeyF');dashed=g.dash>0&&!g.grounded}
     qa.movePlayer(1/hz)
     if(!g.grounded)wasAir=true
     jump=Math.max(jump,Math.hypot(p.x-X,p.z-Z))
     missed=Math.max(missed,top()-p.y)
   }
   qa.keys.KeyW=false
   if(!dashed||!wasAir||missed>.004||jump>13.5/hz+.002||!g.grounded)
     throw Error('Missed mine roof '+[x,z,yaw,hz,delay,jump,missed])
   runs++
 }
 return {roofDashes:runs}
}

function mineClearance(){
 qa.start(38)
 const {g,player}=qa.state,p=player.root.position
 const v=p.clone()
 let roof=0,overhang=0,blocked=0
 // Both sides of the diagonal, including the uneven rise next to the
 // yellow pipe. Check camera padding, projectile hits and tunnel soffit.
 for(let s=1504;s<1558;s+=3)for(let t=-85;t<=-69;t+=2)for(const f of [-.55,.55]){
   const [x,z]=qa.onPlains(-s,t+f)
   p.set(x,0,z)
   const tile=qa.nearby(p).find(b=>b.bank&&b.incline&&Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2)
   if(!tile)throw Error('No mine roof at '+[s,t])
   const h=tile.incline(x,z)
   p.y=h+1.51
   for(const pad of [false,true]){
     const down=qa.range(p,v.set(0,-1,0),4,pad)
     if(Math.abs(down-(pad?1.34:1.51))>.001)throw Error('Incorrect rock hit '+[s,t,f,down])
   }
   p.y=h
   Object.assign(g,{viewTime:undefined,yaw:Math.PI,pitch:-.37,floor:h,grounded:true})
   qa.camera()
   if(g.heroOpacity<1)throw Error('Unexpected camera fade '+[s,t,f,g.viewLength])
   roof++
   if(tile.h>h+1.51)overhang++
 }
 if(overhang<10)throw Error('Missing steep roof samples')
 const [roofX,roofZ]=qa.onPlains(-1505,-79)
 p.set(roofX,14,roofZ)
 const ceiling=qa.range(p,v.set(0,1,0),6,true)
 if(Math.abs(ceiling-2.43)>.001)throw Error('Camera entered gallery roof at '+ceiling)
 // Both bays below the captain's tower are open through the footing.
 for(const s of [1622.15,1625.38]){
   const [x,z]=qa.onPlains(-s,-20)
   for(const y of [42.2,43.5])for(const pad of [false,true]){
     p.set(x,y,z)
     if(qa.range(p,v.set(1,0,0),3.5,pad)<3.5)throw Error('Blocked tower breach at '+p.toArray())
   }
 }
 // The two concrete tower returns still stand.
 for(const [s,t,dx,dz,face] of [[1636,-30.58,0,-1,2.52],[1627.46,-14,-1,0,3.65]]){
   const [x,z]=qa.onPlains(-s,t)
   for(let y=42.2;y<45.2;y+=.5){
     p.set(x,y,z)
     if(Math.abs(qa.range(p,v.set(dx,0,dz),5)-face)>.001)throw Error('Open fort return at '+p.toArray())
     blocked++
   }
   p.set(x,42,z)
   for(let i=0;i<58;i++){
     const u=p.x,w=p.z
     p.x+=.1*dx;p.z+=.1*dz
     qa.collide(p,.38,42,null,true,u,w)
   }
   if(Math.abs(Math.hypot(p.x-x,p.z-z)-(face-.38))>.001)throw Error('Rose slipped through at '+[x,z])
 }
 return {roof,overhang,blocked}
}

function shaftTrips(){
 const [liftX,liftZ]=qa.onPlains(-1586.5,-65.5)
 const results=[]
 for(const hz of [30,60,120]){
   qa.start(31)
   const {g,player}=qa.state,p=player.root.position
   const fail=reason=>{throw Error(reason+' in the mine at '+hz+' Hz near '+p.toArray().map(x=>x.toFixed(2)))}
   let frames=0
   function move(){
     qa.movePlayer(1/hz)
     if(!Number.isFinite(p.x+p.y+p.z)||p.y<8)fail('Lost ground')
     frames++
   }
   function walk(t,s,y=9){
     const [x,z]=qa.onPlains(-s,t)
     const distance=()=>Math.hypot(p.x-x,p.z-z)
     const end=frames+hz*(distance()/3.8+1)
     qa.keys.KeyW=true
     while(distance()>.2){
       if(frames>end)fail('Blocked toward '+[t,s])
       g.yaw=Math.atan2(p.x-x,p.z-z)
       move()
     }
     if(!g.grounded||Math.abs(p.y-y)>.14)fail('Wrong height toward '+[t,s])
   }
   function startAt(t,s,y=9){
     const [x,z]=qa.onPlains(-s,t)
     p.set(x,y,z)
     g.velocity.set(0,0,0)
     Object.assign(g,{floor:y,speedY:0,grounded:true,jumpQueue:0})
   }
   function roundTrip(route){
     startAt(...route[0])
     for(const stop of route.slice(1))walk(...stop)
     for(const stop of route.slice(0,-1).reverse())walk(...stop)
   }
   // A low chip near the disused entrance takes a walking step.
   // The taller spill below the grab must also support a landing.
   roundTrip([[-57.5,1491.76],[-55.51,1491.76,9.27]])
   startAt(-57.9,1482.47,10.5)
   qa.keys.KeyW=false
   g.grounded=false
   for(let i=0;i<hz;i++)move()
   if(!g.grounded||Math.abs(p.y-9.55)>.12)fail('Missed the sorter rubble')
   // Both flights, then the passage beside the cabinets under the deck.
   roundTrip([[-87.5,1454],[-87.5,1462,11.36],[-89.84,1462,11.36],
     [-89.84,1477.77,11.36],[-82.8,1477.77]])
   roundTrip([[-89.43,1488],[-89.43,1462],[-86.2,1462]])
   // Cross both edges of the mine roof beneath the last span of pipe.
   for(const s of [1565,1567.7]){
     const h=t=>qa.ground(...qa.onPlains(-s,t))
     roundTrip([[-60,s,h(-60)],[-77,s,h(-77)]])
   }
   // Enter the powered bore, inspect the cutter and return by the
   // crosscut. Circle behind the wrecked press in the disused adit.
   startAt(-81,1456)
   for(const pair of [[-81,1557],[-81,1534],[-57,1534],[-57,1500],
      [-57,1534],[-55.3,1540],[-55.3,1544],[-57,1549],[-57,1558],[-65,1558]])walk(...pair)
   walk(-65.5,1586.5,9.065)
   qa.keys.KeyW=false
   const press=()=>{
     for(const key of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(key,{code:'KeyE'}))
   }
   function stroke(destination,aboard){
     const start=qa.lift.height
     for(let j=0;j<hz*.45;j++)move()
     press()
     if(!qa.lift.moving)fail('Lift did not start')
     let count=0
     while(qa.lift.moving){
       const old=qa.lift.height
       move()
       if(++count>hz*18)fail('Stalled hoist')
       if(count===hz*4)press()
       if(abs(qa.lift.height-old)*hz>3)fail('Too fast')
       if(aboard&&(!g.grounded||abs(p.y-qa.lift.height)>.002))fail('Footing on lift')
       if(count===hz*8){
         if(abs(qa.lift.height-start)<12||abs(qa.lift.height-start)>22)fail('Lift easing')
         const origin=p.clone().set(liftX,qa.lift.height+1,liftZ)
         if(abs(qa.range(origin,p.clone().set(0,-1,0),2)-1)>.001)fail('Moving floor ray')
       }
     }
     if(count<hz*12||abs(qa.lift.height-destination)>.001)fail('Wrong floor')
   }
   const abs=Math.abs
   stroke(42.065,true)
   walk(-65.5,1592.6,42)
   walk(-65.5,1586.5,42.065)
   qa.keys.KeyW=false
   stroke(9.065,true)
   walk(-65.5,1579.7)
   // Call from the courtyard. The closed landing gate stops a walk
   // into the empty shaft. Both controls work without a passenger.
   p.set(liftX,42,liftZ+6.5)
   g.yaw=0;g.velocity.set(0,0,0)
   for(let i=0;i<hz;i++)move()
   if(p.z<liftZ+4.98||p.z>liftZ+5.9)fail('Upper landing gate')
   qa.keys.KeyW=false
   stroke(42.065,false)
   p.set(liftX,9,liftZ-5.95)
   g.floor=9
   stroke(9.065,false)
   walk(-65.5,1586.5,9.065)
   qa.keys.KeyW=false
   results.push({hz,frames,bores:2,liftRides:2,calls:2})
 }
 return results
}

function plainsTrips(west){
 const turf=(x,z)=>qa.ground(...qa.onPlains(x,z))
 const results=[]
 // Faces use separate vertices for flat lighting. Match edges by position
 // so an exposed fin fails even if it looks solid from one direction.
 const stone=qa.state.scene.getObjectByName('plainDesert-wall').geometry
 const a=stone.attributes.position,idx=stone.index.array,edges=new Map()
 // The approach has loose gravel, with larger boulders past the fields.
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),z=a.getZ(i)
   if(-qa.survey(x,z)[0]<900&&a.getY(i)-qa.ground(x,z)>1)
     throw Error('Oversized rock on approach at '+[x,z])
 }
 const startZ=qa.onPlains(-920,0)[1]
 let bank=0,cape=0
 qa.state.scene.traverse(mesh=>{
   if(mesh.name!=='Rolling Plains · Oats and poppies'||mesh.geometry.boundingBox.max.z<startZ)return
   const pos=mesh.geometry.attributes.position
   for(let i=0;i<pos.count;i++){
     const s=-qa.survey(pos.getX(i),pos.getZ(i))[0]
     if(s>=920&&s<990)bank++
     if(s>=990&&s<1060)cape++
   }
 })
 if(!cape||cape>=bank)throw Error('Dry grass fade '+[bank,cape])
 for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
   const u=idx[i+j],v=idx[i+(j+1)%3]
   const x=(a.getX(u)+a.getX(v))/2,z=(a.getZ(u)+a.getZ(v))/2
   if((a.getY(u)+a.getY(v))/2<qa.ground(x,z))continue
   const key=[u,v].map(k=>[a.getX(k),a.getY(k),a.getZ(k)].join(',')).sort().join('/')
   edges.set(key,(edges.get(key)||0)+1)
 }
 if(!edges.size)throw Error('Missing Badlands boulders')
 for(const [key,count] of edges)if(count!==2)throw Error('Open rock edge at '+key)
 // Round-trip the track and cliff line, including both parts of the turn.
 for(let x=-55;x>=-1070;x-=3)for(let z=-105;z<=75;z+=5){
   const [X,Z]=qa.onPlains(x,z),[u,v]=qa.survey(X,Z)
   if(Math.hypot(u-x,v-z)>1e-6)throw Error('Lost station '+[x,z])
 }
 // Sample the open channel along the curved shore, on radial transects.
 for(let i=-70;i<=79;i++){
   const a=i*Math.PI/180
   const h=r=>qa.ground(-r*Math.cos(a),224+r*Math.sin(a))
   for(let r=104;r<=130;r+=2)if(h(r)>-13.9)throw Error('Blocked stadium channel '+[i,r])
   let top=-Infinity
   for(let r=131;r<=199;r++)top=Math.max(top,h(r))
   if(top<13)throw Error('Missing inner ridge at '+i)
 }
 // Under the north stairs the cliffs turn into the beach. Keep the
 // channel navigable and the former shoreline buried under the turf.
 for(let x=-50;x<=-30;x++){
   const z=224-Math.sqrt(130**2-x**2)
   if(qa.ground(x,z)>-13.9)throw Error('Cliff in arena inlet at '+[x,z])
 }
 for(let z=69;z<=75;z++)for(let x=-41;x<=-35;x++){
   if(qa.ground(x,z)<1)throw Error('Trench behind arena beach at '+[x,z])
 }
 // The new shoulder should close the cleft, leave water along the
 // promenade and give the exposed lower faces real ground contact.
 for(let x=-48;x>=-58;x--)if(qa.ground(x,-26)<5)throw Error('Gap beside hall at '+x)
 for(let x=-50;x>=-280;x--)if(qa.ground(x,-90)>-14)throw Error('Promenade channel at '+x)
 for(const bank of ['Promenade','Stadium']){
   const rock=qa.state.scene.getObjectByName('Headlands • '+bank+' cliffs')
   const v=rock.geometry.attributes.position.array
   let faces=0,corner=0
   for(let i=0;i<v.length;i+=9){
     const x=(v[i]+v[i+3]+v[i+6])/3,y=(v[i+1]+v[i+4]+v[i+7])/3,z=(v[i+2]+v[i+5]+v[i+8])/3
     if(y<=-14)continue
     if(bank==='Promenade'){
       if(x<=-265||x>=-45||y>=5)continue
     }else{
       const s=-qa.survey(x,z)[0]
       const beach=x>-50&&x<-25&&z>72&&z<103
       if(!beach&&(s<55||s>778||y>=0))continue
       // Projected seams can collapse to a line. Where beds overlap, the
       // collision surface must match the uppermost exposed triangle.
       const area=(v[i+3]-v[i])*(v[i+8]-v[i+2])-(v[i+5]-v[i+2])*(v[i+6]-v[i])
       if(Math.abs(area)<.0001||qa.ground(x,z)>y+.002)continue
       if(beach)corner++
     }
     if(Math.abs(qa.ground(x,z)-y)>.002)throw Error('Cliff contact at '+[x,y,z])
     faces++
   }
   if(faces<(bank==='Stadium'?2000:1))throw Error('Missing cliffs on '+bank+' side')
   if(bank==='Stadium'&&corner<40)throw Error('Missing cliff return above the beach')
 }
 // Check both outer banks around the village and the eastern return.
 function bankProfile(point,start,end){
   let top=-Infinity
   for(let i=start;i<=end;i++)top=Math.max(top,qa.ground(...point(i)))
   if(top<13||qa.ground(...point(end))>-14)throw Error('Ridge or channel at '+point(end))
 }
 for(let z=150;z<=460;z+=2)bankProfile(r=>[-r,z],325,489)
 for(let x=-300;x<=60;x+=2)bankProfile(r=>[x,r],550,700)
 for(let x=34;x<=182;x+=2)bankProfile(r=>[x,540-r],55,220)
 // The first limestone bed must meet the end of the hall cliff across
 // the old cleft, then fall away before the northern walking lane.
 for(let x=-46;x<=-40;x+=.5){
   for(let z=14;z<=20;z+=.5){
     if(!(qa.ground(x,z)>9+.68*(20-z)))throw Error('Pass notch at '+[x,z])
   }
   if(qa.ground(x,27)>6.5)throw Error('Pass shoulder in trail at '+x)
 }
 // The old spur stood over ten metres above the neighbouring stair crest.
 for(let z=50;z<=56;z++)for(let x=-24;x<=-10;x++){
   const rise=qa.ground(x,z)-qa.ground(-3,z)
   if(!Number.isFinite(rise)||Math.abs(rise)>3)throw Error('Uneven stair shoulder at '+[x,z]+', offset '+rise)
 }
 // Sample both triangles of every metre of the field. Gradients at the
 // opposite corners reveal abrupt ridges even if the average is level.
 const fieldHeight=(x,z)=>qa.ground(...qa.onTown(x,z))
 let low=Infinity,high=-Infinity,grade=0,approachGrade=0
 for(let z=-20;z<55;z++)for(let x=-534;x< -395;x++){
   const a=fieldHeight(x,z),b=fieldHeight(x+1,z),c=fieldHeight(x,z+1),d=fieldHeight(x+1,z+1)
   const slope=Math.max(Math.hypot(b-a,c-a),Math.hypot(d-c,d-b))
   if(!Number.isFinite(slope)||Math.min(a,b,c,d)<=-13||slope>.08)
     throw Error('Field at '+[x,z]+' has heights '+[a,b,c,d]+' and grade '+slope)
   low=Math.min(low,a,b,c,d);high=Math.max(high,a,b,c,d)
   grade=Math.max(grade,slope)
 }
 if(high-low>2)throw Error('Field elevation varies by '+(high-low)+' metres')
 for(let x=-395;x< -345;x++){
   const slope=Math.abs(fieldHeight(x+1,30)-fieldHeight(x,30))
   if(!Number.isFinite(slope)||slope>.18)throw Error('Steep field approach at '+[x,30]+', grade '+slope)
   approachGrade=Math.max(approachGrade,slope)
 }
 for(const hz of [30,60,120]){
   qa.start(8)
   const {player,cam,g}=qa.state,p=player.root.position
   const fail=why=>{throw Error('Plains at '+hz+' Hz, '+why+' near '+p.toArray().map(v=>v.toFixed(3)))}
   let frames=0
   function walk(u,v,lane=true,project=qa.onPlains){
     const [x,z]=project(u,v)
     const distance=()=>Math.hypot(p.x-x,p.z-z)
     const limit=frames+Math.ceil(hz*(2+distance()/4))
     while(distance()>.24){
       g.yaw=Math.atan2(p.x-x,p.z-z)
       const old=p.clone()
       qa.movePlayer(1/hz)
       if(++frames>limit)fail('blocked walking to '+[x,z])
       if(!Number.isFinite(p.x+p.y+p.z+cam.position.x+cam.position.y+cam.position.z))fail('nonfinite position')
       // Two open-field transects now step over the sleepers and rail
       // heads. Keep the original terrain tolerance outside the track.
       const crossesRail=(p.x< -188&&p.x> -210&&Math.abs(p.z-121.52)<1.82)||
         (Math.abs(p.x+270.36)<1.82&&p.z>180&&p.z<365)
       const above=p.y-qa.ground(p.x,p.z)
       if(!g.grounded||p.y<=-13||above<-.05||above>(crossesRail?.26:.05))fail('lost contact with turf')
       if(p.distanceTo(old)>8/hz)fail('discontinuous movement')
       if(lane&&p.x< -10&&Math.abs(qa.survey(p.x,p.z)[1]-v)>1)fail('deflected from lane '+z)
     }
   }
   // Walk both margins of the breach and the length of the valley, then
   // come back up to the stairhead without jumping or changing spawns.
   qa.keys.KeyW=true
   for(const [z,end] of [[54,-50],[27,-50],[40,-290]]){
     walk(-3,z)
     const arc=[]
     for(let x=-106;x>end;x-=6)arc.push(x)
     for(const x of arc)walk(x,z)
     walk(end,z)
     for(const x of arc.reverse())walk(x,z)
     walk(-3,z)
   }
   // Pass each wind station on the worn track as well as the open turf.
   const world=(x,z)=>walk(x,z,false,(u,v)=>[u,v])
   const way=[[-3,49],[-9,47],[-19,41],[-32,43],[-46,36],[-55,37],[-67,30],
    [-88,34],[-110,18],[-122,19],[-150,47],[-160,49],[-167,45],[-194,14]]
     .map(([u,v])=>qa.onPlains(u,v))
   for(let z=77;z<=176;z+=3)way.push([qa.avenue(z),z])
   way.push(qa.onPlains(-297,30))
   for(const [x,z] of way)world(x,z)
   const town=(u,v)=>walk(u,v,false,qa.onTown)
   // Cross the old shoreline, the west field, and both sides of the
   // village. Return via the surveyed avenue and the market square.
   for(const [u,v] of [[-380,30],[-380,-59],[-412,-59],[-412,-81],[-412,-59],
     [-338,-59],[-338,-99],[-338,-59],[-300,-59]])walk(u,v,false)
   for(let x=-294;x<=-162;x+=6)walk(x,-59,false)
   for(let x=-168;x>=-300;x-=6)walk(x,-59,false)
   walk(-380,-59,false)
   town(-540,-59)
   town(-540,30)
   town(-520,30)
   town(-520,10)
   // Follow the quarter-circle south of the square, the pasture and
   // the dry wash. Walk the entire trail back to the market.
   const trail=west.slice()
   for(let x=4;x<=100;x+=4){
     const a=Math.min(1,Math.max(0,(x-37)/63)),u=a*a*(3-2*a)
     const z=500+2.65*Math.sin(.056*x)+1.53*Math.sin(.103*x)
     trail.push([x,z*(1-u)+(510-qa.wash(600+x))*u])
   }
   for(let s=702;s<=1070;s+=2)trail.push(qa.onPlains(-s,qa.wash(s)))
   for(const [x,z] of [...trail,...trail.slice(0,-1).reverse()])world(x,z)
   for(const [x,z] of [[-491,10],[-465,10],[-455,13.3],[-445,13.3],[-442,10.5],
     [-405,12.5]])town(x,z)
   for(let z=370;z>=186;z-=4)world(qa.avenue(z),z)
   for(const [x,z] of way.reverse())world(x,z)
   walk(0,54)
   qa.keys.KeyW=false

   qa.start(27)
   const state=qa.state,q=state.player.root.position
   const onTurf=()=>state.g.grounded&&q.y> -13&&Math.abs(q.y-qa.ground(q.x,q.z))<.05
   if(!onTurf()||q.x>=-3||q.x< -50||q.z<23||q.z>57)fail('bad direct start')
   qa.movePlayer(1/hz)
   // Move the fall far from the last safe stance. A simple floor snap
   // at the fall site must not pass for a working recovery checkpoint.
   const [seaX,seaZ]=qa.onPlains(-264,-132)
   q.set(seaX,-13.25,seaZ)
   state.g.grounded=false
   state.g.speedY=-10
   qa.movePlayer(1/hz)
   if(!onTurf()||q.x< -50||q.x>=-3||q.z<23||q.z>57)fail('bad fall recovery')
   results.push({hz,frames,lanes:4,lastStation:1070,approachGrade:approachGrade.toFixed(4),
     fieldGrade:grade.toFixed(4),relief:(high-low).toFixed(3),respawn:q.toArray().map(v=>v.toFixed(2)).join(', ')})
   qa.start(28)
   qa.movePlayer(1/hz)
   const field=qa.state.player.root.position
   const fx=qa.avenue(211)
   const offset=Math.hypot(field.x-fx,field.z-211,field.y-qa.ground(fx,211))
   if(!qa.state.g.grounded||field.y<=-13||!Number.isFinite(offset)||offset>.05)
     fail('bad Outer Fields start')
   for(const [id,s] of [[30,600],[31,894]]){
     qa.start(id)
     qa.movePlayer(1/hz)
     const {player,g}=qa.state,p=player.root.position,[x,z]=id===30?[0,500]:qa.onPlains(-s,qa.wash(s))
     if(!g.grounded||Math.hypot(p.x-x,p.z-z,p.y-qa.ground(x,z))>.06)fail('bad start '+s)
   }
   // Approach the irregular boulders from both sides of the wash.
   for(const [s,t,dx,dz,edge] of [[909,qa.wash(909)+16,3.69,0,1.97],
     [909,qa.wash(909)+16,-3.81,0,-1.42],[987,qa.wash(987)-19,-3,-.1,-1.74],
     [1068.57,-3,0,0,-2.82]]){
     const [cx,cz]=qa.onPlains(-s,t),x=cx+dx,z=cz+dz,contact=cx+edge
     qa.start(31)
     const {g,player}=qa.state,p=player.root.position
     p.set(x,qa.ground(x,z),z);g.floor=p.y
     g.yaw=g.oldYaw=Math.sign(x-contact)*Math.PI/2
     qa.keys.KeyW=true
     for(let i=0;i<hz;i++)qa.movePlayer(1/hz)
     qa.keys.KeyW=false
     if(!g.grounded||Math.abs(p.x-contact)>.12)fail('boulder contact at '+p.toArray())
   }
 }
 return results
}
