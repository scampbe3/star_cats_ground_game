// Use the actual jump queue and climb inputs to cross the sluice in both directions.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function route(){
 const {hypot,abs,atan2,PI}=Math
 const results=[]
 for(const hz of [30,60,120]){
   qa.start(12)
   const {g,player,cam}=qa.state,p=player.root.position,keys=qa.keys
   let jumps=0,frames=0
   const expect=(flag,msg)=>{if(!flag)throw Error(hz+'Hz '+msg+' at '+p.toArray().map(n=>n.toFixed(3)).join(' '))}
   function tick(n=1){
     for(let i=0;i<n;i++){
       qa.movePlayer(1/hz)
       frames++
       expect(Number.isFinite(p.x+p.z+p.y+cam.position.x+cam.position.z),'nonfinite')
     }
   }
   function walk(x,z,y){
     const d=()=>hypot(x-p.x,z-p.z)
     keys.KeyW=true
     for(let i=0;d()>.24;i++){
       expect(i<4*hz,'blocked walking to '+[x,z,y])
       g.yaw=atan2(p.x-x,p.z-z);tick()
     }
     keys.KeyW=false;tick(Math.round(hz*.31))
     expect(g.grounded&&abs(p.y-y)<.05,'missing support at '+[x,z,y])
   }
   function mount(y,down=false){
     keys.climbPressed=true;tick(1)
     expect(g.ladder,'missed ladder')
     const key=down?'KeyS':'KeyW'
     keys[key]=true
     tick(hz)
     keys[key]=false;tick(hz/2)
     const a=p.y;tick(hz/2)
     expect(abs(a-p.y)<.005,'drifting off rung')
     keys[key]=keys.ShiftLeft=true
     for(let i=0;g.ladder;i++){
       expect(i<hz*10,'stuck on ladder');tick()
     }
     keys[key]=keys.ShiftLeft=false
     tick(hz/3)
     expect(g.grounded&&abs(p.y-y)<.01,'bad dismount')
   }
   function jump(x,z,y,boost=true){
     g.yaw=atan2(p.x-x,p.z-z);keys.KeyW=true
     g.jumpQueue=.14
     for(let i=0;i<hz*2;i++){
       if(i===Math.round(.31*hz)&&boost)g.jumpQueue=.14
       if(hypot(x-p.x,z-p.z)<.28)keys.KeyW=false
       tick()
       if(g.grounded)break
     }
     keys.KeyW=false;tick(hz/3)
     expect(g.grounded&&abs(p.y-y)<.01,'missed gap '+jumps+' to '+[x,z,y])
     jumps++
   }
   walk(-131.7,-226.66,4);mount(22.5)
   walk(-129,-231.7,22.5)
   walk(-124,-232.62,22.5)
   jump(-120.54,-234.37,22.94)
   walk(-118.3,-237.64,22.94)
   jump(-116.2,-242.76,23.58)
   walk(-115.81,-244.1,23.58)
   jump(-115,-249.53,24.05)
   walk(-110.83,-251.6,24.05)
   jump(-105.87,-252.26,25.5)
   walk(-105.7,-253.85,25.5)
   jump(-105.7,-259.41,26.25)
   walk(-96.66,-260.33,26.7)
   walk(-96.66,-261.03,26.7)
   mount(38.53)
   walk(-96.66,-267,38.53);walk(-96.66,-272.9,38.53)
   walk(-96.66,-263,38.53);mount(26.7,true)
   walk(-98.23,-260.72,26.7);walk(-98.23,-265.58,26.7);walk(-96.27,-265.6,26.7)
   mount(11.8,true);mount(26.7)
   walk(-98,-265.6,26.7);walk(-98,-260.27,26.7)
   walk(-105.8,-260,26.25)
   walk(-105.5,-257.72,26.25)
   jump(-105.6,-252.56,25.5)
   walk(-106.67,-252,25.5)
   jump(-112.12,-251.26,24.05)
   walk(-115,-248.58,24.05)
   jump(-115.74,-243.15,23.58)
   walk(-116.68,-241.85,23.58)
   jump(-118.47,-236.81,22.94)
   walk(-120.62,-234.47,22.94)
   jump(-124.94,-231.67,22.5)
   walk(-129,-231.43,22.5);walk(-129.98,-226.63,22.5)
   mount(4,true)
   walk(-134,-226.63,4)
   // Drop once. Recovery must land on the first deck, not in the sea.
   walk(-131.7,-226.66,4);mount(22.5)
   walk(-129,-232.38,22.5)
   g.yaw=-PI/2;keys.KeyW=true
   for(let i=0;i<6*hz;i++){tick();if(p.y<0)break}
   keys.KeyW=false
   expect(p.y<0,'miss fixture did not fall')
   tick(2*hz)
   expect(g.grounded&&p.y===22.5,'recovery')
   // Land on each lower return, follow its bend, jump up to the
   // balcony and run into its outer guard. Test both reflected piers.
   const crown=9.22+1.41*Math.cos(PI/12)
   for(const s of [1,-1]){
     const z=-246+s*15.04
     p.set(-108,crown+4,z+s)
     g.velocity.set(0,0,0);g.grounded=false;g.speedY=0
     tick(hz)
     expect(g.grounded&&abs(p.y-crown)<.05,'missed pipe elbow')
     walk(-107.35,z+s*.27,crown)
     walk(-106.26,z,crown)
     walk(s>0?-104.3:-101.9,z,crown)
     jump(-98.31,z,11.8,false)
     g.yaw=-PI/2;keys.KeyW=true;tick(2*hz)
     keys.KeyW=false;tick(hz/3)
     expect(g.grounded&&p.y===11.8&&abs(p.x-(s>0?-95.88:-93.42))<.08,'lower guard')
     if(s>0){
       walk(-98,-227,11.8)
       g.yaw=PI/2;keys.KeyW=true;tick(hz)
       keys.KeyW=false;tick(hz/3)
       expect(g.grounded&&abs(p.x+100.05)<.08,'walked into pier ribs')
     }
   }
   // The pier face is flush here. Only the end ribs jut into the gap.
   const test=p.clone().set(-111,10.55,-229.54)
   qa.collide(test,.365,test.y,false)
   expect(abs(test.z+229.54)<.001,'invisible wall past the elbow')
   results.push({hz,frames,jumps,ladderTrips:7,checkpoint:true,returns:2})
   function place(x,z,y){
     p.set(x,y,z)
     Object.assign(g,{grounded:true,floor:y,speedY:0,jumpQueue:0})
     g.velocity.set(0,0,0)
   }
   // Walk back to the lower ladder too. The road guard below this landing
   // must finish beneath the floor or it blocks the return approach.
   place(-81,-217,4)
   walk(-81,-213.71,4);mount(10.71)
   walk(-81,-208.97,10.71);mount(16.68)
   walk(-79.36,-206.95,16.68)
   walk(-81,-207.15,16.68);mount(10.71,true)
   walk(-81,-211.89,10.71);mount(4,true)
   walk(-81,-217,4)
   results.at(-1).craneLadders=4
   // Walk through the full width under the gallery, including the
   // former ladder position. Approach the ladder from the yard.
   for(const x of [-44.4,-43.2,-35.6]){
     place(...qa.onPlains(-1570,x),42)
     walk(...qa.onPlains(-1578,x),42)
   }
   walk(...qa.onPlains(-1575.6,-33.44),42)
   mount(48.57)
   walk(...qa.onPlains(-1573.54,-44.8),48.57)
   mount(54.52)
   walk(...qa.onPlains(-1573.54,-49.6),54.52)
   walk(...qa.onPlains(-1573.54,-46.58),54.52)
   mount(48.57,true)
   walk(...qa.onPlains(-1573.77,-33.44),48.57)
   mount(42,true)
   // Three ordinary jumps onto the cargo and a fourth onto the roof.
   place(...qa.onPlains(-1606.75,-78.4),42)
   for(const [x,y] of [[-75.9,42.94],[-73.87,43.88],[-71.91,44.82],[-69.8,45.64]])
     jump(...qa.onPlains(-1606.75,x),y,false)
   // From the lower yard, climb up to the searchlight and back down.
   place(...qa.onPlains(-1610,8.15),24)
   walk(...qa.onPlains(-1600.2,8.15),24)
   mount(29.25)
   walk(...qa.onPlains(-1593,8.15),29.25)
   walk(...qa.onPlains(-1598.2,8.15),29.25)
   mount(24,true)
   walk(...qa.onPlains(-1610,8.15),24)
   // Land from above, then cross the cloth without losing speed or
   // leaving the ground at a stitched seam. Keep clear of the tears.
   const [fx,fz]=qa.onPlains(-1600,-40)
   const sails=[
     ['repair',42,-2.9,7.8,5.8,7.8],['repair uphill',42,1.47,5.1,1.47,10.27],
     ['bunks',42,-36.24,-3.95,-31.8,1.67],['filter',42,-15.85,2.8,-15.85,8.55],
     // Drop directly onto a full row seam and run along it.
     ['bunk seam',42,-36.3,-2.64,-31.95,-2.64],
     ['command',42,-29.76,3.68,-21.3,3.68],['tools',42,-7.7,-18.2,-7.7,-14.43],
     ['kitchen',24,32.83,-18.8,32.83,-10.42]
   ]
   for(const [name,base,x,z,X,Z] of sails)for(const reverse of [false,true]){
     const dx=reverse?x-X:X-x,dz=reverse?z-Z:Z-z,length=hypot(dx,dz)
     const a=fx+(reverse?X:x),b=fz+(reverse?Z:z)
     place(a,b,base+5.5)
     g.grounded=false;g.yaw=atan2(-dx,-dz)
     tick(hz)
     expect(g.grounded&&p.y>base+2.4&&hypot(p.x-a,p.z-b)<.01,name+' awning landing')
     keys.ShiftLeft=reverse;keys.KeyW=true
     for(let i=0;hypot(p.x-a,p.z-b)<length-.15;i++){
       expect(i<hz*3,name+' stalled on cloth')
       const u=p.x,v=p.z,h=p.y
       tick()
       const forward=((p.x-u)*dx+(p.z-v)*dz)/length
       expect(g.grounded&&forward>.99*g.velocity.length()/hz,name+' caught on seam')
       expect(abs(p.y-h)<.7*forward+.002,name+' vertical step')
     }
     keys.ShiftLeft=keys.KeyW=false
   }
   Object.assign(results.at(-1),{fortLadders:6,roofJumps:4,awningCrossings:sails.length*2})
 }
 return results
}
// The view down onto the water just upstream of each lip used to be a
// solid blue slab. Compare the centre of that surface at two times.
function runningWater(){
 const {cam,scene,renderer,player}=qa.state
 player.root.visible=player.shadow.visible=false
 const gl=renderer.getContext()
 function frame(t){
   qa.animate(t,cam,qa.doors)
   renderer.render(scene,cam)
   const pixels=new Uint8Array(64*64*4)
   gl.readPixels((gl.drawingBufferWidth-64)>>1,(gl.drawingBufferHeight-64)>>1,64,64,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   return pixels
 }
 for(const z of [-236,-256]){
   cam.position.set(-99.7,39.4,z)
   cam.fov=20;cam.lookAt(-100.83,37.82,z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
   const a=frame(1),b=frame(1.35)
   let changed=0
   for(let k=0;k<a.length;k+=4)if(Math.abs(a[k]-b[k])>10)changed++
   if(changed<300)throw Error('Still water above Rain Gate fall at '+z)
 }
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(pathToFileURL(path.resolve(__dirname,'test.html')).href+'?mute=1')
   await p.waitForFunction(()=>window.ok&&window.qa)
   console.table(await p.evaluate(route))
   await p.evaluate(runningWater)
   if(errors.length)throw Error(errors.join('\n'))
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
