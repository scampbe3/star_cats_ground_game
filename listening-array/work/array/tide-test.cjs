// Run after node work/array/build.cjs. Drive the same character controller
// a player uses, with no teleports, jumps or camera overrides on either trip.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function trips(){
 const results=[]
 const home=[5.66,27.7]
 const approach=[home,[4,38],[0,53],[0,58],[0,81],[0,87,-5.4],[0,110,-5.4],
   [0,135,2.6],[0,165,2.6],[0,179,2.6],[0,195,2.6]]
 const dry=[[0,205,2.6],[0,225,2.6],[0,231,2.6],[0,243,2.6],[0,250,2.6],[0,266,2.6],[0,282,2.6]]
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
   const plains=await page.evaluate(plainsTrips)
   assert.equal(plains.length,3)
   console.table(plains)
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(error=>{console.error(error.stack.slice(0,800));process.exitCode=1})

function commonTrips(){
 const results=[]
 for(const hz of [30,60,120]){
   qa.start(29)
   const {player,g}=qa.state,p=player.root.position
   const fail=reason=>{throw Error(reason+' in Long Common at '+hz+' Hz near '+p.toArray().join(','))}
   if(Math.hypot(p.x+434.5,p.z-11.8,p.y-7.45)>.01)fail('Incorrect start')
   // From the track, pass on both sides of the fountain and enter the
   // ruined prefab. Check both staircases and aisles under the canopy.
   const route=[[-444,10],[-446,13.2],[-456,13.2],[-466,12],[-466,22,7.61],
    [-466,10],[-456,5.1],[-448,4.55],[-443,6],[-443,-2.9],[-447,-2.9,8.05],
    [-451,-3.2,8.05],[-451,-6.1,8.05],[-457,-6.1,8.05],[-457,.85,8.05],[-457,4.85]]
   qa.keys.KeyW=true
   let ticks=0
   for(const [x,z,y=7.45] of [...route,...route.slice(0,-1).reverse()]){
     const dist=()=>Math.hypot(x-p.x,z-p.z)
     const limit=ticks+hz*(dist()/4+2)
     while(dist()>.17){
       g.yaw=Math.atan2(p.x-x,p.z-z)
       qa.movePlayer(1/hz)
       if(++ticks>limit)fail('Blocked going to '+[x,z])
       if(!Number.isFinite(p.y)||p.y<7.44||p.y>8.08)fail('Off path')
     }
     if(Math.abs(p.y-y)>.045||!g.grounded)fail('Missed floor at '+[x,z])
   }
   qa.keys.KeyW=false
   results.push({hz,ticks,market:'both ways',ruin:'both ways'})
 }
 return results
}

function plainsTrips(){
 const results=[]
 // The old spur stood over ten metres above the neighbouring stair crest.
 for(let z=50;z<=56;z++)for(let x=-24;x<=-10;x++){
   const rise=qa.ground(x,z)-qa.ground(-3,z)
   if(!Number.isFinite(rise)||Math.abs(rise)>3)throw Error('Uneven stair shoulder at '+[x,z]+', offset '+rise)
 }
 // Sample both triangles of every metre of the field. Gradients at the
 // opposite corners reveal abrupt ridges even if the average is level.
 let low=Infinity,high=-Infinity,grade=0,approachGrade=0
 for(let z=-20;z<55;z++)for(let x=-534;x< -395;x++){
   const a=qa.ground(x,z),b=qa.ground(x+1,z),c=qa.ground(x,z+1),d=qa.ground(x+1,z+1)
   const slope=Math.max(Math.hypot(b-a,c-a),Math.hypot(d-c,d-b))
   if(!Number.isFinite(slope)||Math.min(a,b,c,d)<=-13||slope>.08)
     throw Error('Field at '+[x,z]+' has heights '+[a,b,c,d]+' and grade '+slope)
   low=Math.min(low,a,b,c,d);high=Math.max(high,a,b,c,d)
   grade=Math.max(grade,slope)
 }
 if(high-low>2)throw Error('Field elevation varies by '+(high-low)+' metres')
 for(let x=-395;x< -345;x++){
   const slope=Math.abs(qa.ground(x+1,30)-qa.ground(x,30))
   if(!Number.isFinite(slope)||slope>.18)throw Error('Steep field approach at '+[x,30]+', grade '+slope)
   approachGrade=Math.max(approachGrade,slope)
 }
 for(const hz of [30,60,120]){
   qa.start(8)
   const {player,cam,g}=qa.state,p=player.root.position
   const fail=why=>{throw Error('Plains at '+hz+' Hz, '+why+' near '+p.toArray().map(v=>v.toFixed(3)))}
   let frames=0
   function walk(x,z,lane=true){
     const distance=()=>Math.hypot(p.x-x,p.z-z)
     const limit=frames+Math.ceil(hz*(2+distance()/4))
     while(distance()>.24){
       g.yaw=Math.atan2(p.x-x,p.z-z)
       const old=p.clone()
       qa.movePlayer(1/hz)
       if(++frames>limit)fail('blocked walking to '+[x,z])
       if(!Number.isFinite(p.x+p.y+p.z+cam.position.x+cam.position.y+cam.position.z))fail('nonfinite position')
       if(!g.grounded||p.y<=-13||Math.abs(p.y-qa.ground(p.x,p.z))>.05)fail('lost contact with turf')
       if(p.distanceTo(old)>8/hz)fail('discontinuous movement')
       if(lane&&p.x< -10&&Math.abs(p.z-z)>1)fail('deflected from lane '+z)
     }
   }
   // Walk both margins of the breach and the length of the valley, then
   // come back up to the stairhead without jumping or changing spawns.
   qa.keys.KeyW=true
   for(const [z,end] of [[54,-50],[27,-50],[40,-290]]){
     walk(-3,z)
     walk(end,z)
     walk(-3,z)
   }
   // Pass each wind station on the worn track as well as the open turf.
   const way=[[-3,49],[-9,47],[-19,41],[-32,43],[-46,36],[-55,37],[-67,30],
    [-88,34],[-110,18],[-122,19],[-150,47],[-160,49],[-167,45],[-194,14],
    [-217,22],[-244,4],[-265,8],[-297,30]]
   for(const [x,z] of way)walk(x,z,false)
   // Continue straight across the former shoreline and return along
   // the same line. Check for old colliders and gaps in either direction.
   walk(-540,30)
   walk(-520,30)
   // Return through the square to the trail, staying south of the well.
   for(const [x,z] of [[-520,10],[-491,10],[-465,10],[-455,13.3],[-445,13.3],[-442,10.5],
     [-405,12.5],[-355,22],[-320,31],[-297,30]])walk(x,z,false)
   for(const [x,z] of way.slice().reverse())walk(x,z,false)
   walk(0,54)
   qa.keys.KeyW=false

   qa.start(27)
   const state=qa.state,q=state.player.root.position
   const onTurf=()=>state.g.grounded&&q.y> -13&&Math.abs(q.y-qa.ground(q.x,q.z))<.05
   if(!onTurf()||q.x>=-3||q.x< -50||q.z<23||q.z>57)fail('bad direct start')
   qa.movePlayer(1/hz)
   // Move the fall far from the last safe stance. A simple floor snap
   // at the fall site must not pass for a working recovery checkpoint.
   q.set(-264,-13.25,40)
   state.g.grounded=false
   state.g.speedY=-10
   qa.movePlayer(1/hz)
   if(!onTurf()||q.x< -50||q.x>=-3||q.z<23||q.z>57)fail('bad fall recovery')
   results.push({hz,frames,lanes:4,west:-540,approachGrade:approachGrade.toFixed(4),
     fieldGrade:grade.toFixed(4),relief:(high-low).toFixed(3),respawn:q.toArray().map(v=>v.toFixed(2)).join(', ')})
   qa.start(28)
   qa.movePlayer(1/hz)
   const field=qa.state.player.root.position
   const offset=Math.hypot(field.x+323,field.z-30.5,field.y-qa.ground(-323,30.5))
   if(!qa.state.g.grounded||field.y<=-13||!Number.isFinite(offset)||offset>.05)
     fail('bad Outer Fields start')
 }
 return results
}
