const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message.slice(0,300)))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))})
  await page.goto(pathToFileURL(path.join(__dirname,'test.html')).href+'?mute=1')
  await page.waitForFunction(()=>window.ok)
  await page.click('#cloudbank')
  await page.waitForFunction(()=>qa.state.mode==='play')
  await page.waitForTimeout(230)
  await page.screenshot({path:path.join(__dirname,'cloud-start.jpg')})
  const results=await page.evaluate(()=>{
   const p=qa.state.player.root.position
   const check=(ok,why)=>{if(!ok)throw Error(why+' near '+p.toArray().map(n=>n.toFixed(3)).join(', '))}
   check(Math.abs(p.z+104)<.01,'menu start')
   // Across the paving beside the breach, the bank must stop before the
   // inner edge. The route can slope gently in the direction of travel.
   for(let z=-16;z>=-38;z--){
     const x=12.76+.64*(-z-16)/22
     const left=qa.ground(x-1.6,z),right=qa.ground(x+1.6,z)
     check(Math.abs(left-right)<.025,'seaward paving slopes sideways at '+z)
   }
   // Scan through the left section of the blue-tiled balcony from both
   // sides. Require a broken opening, intact shards and a solid mullion.
   for(const side of [-1,1]){
     const ray=p.clone().set(0,0,side),probe=p.clone()
     let gaps=0,hits=0
     for(let i=0;i<33;i++)for(let j=0;j<38;j++){
       probe.set(4.79+.1*i,9.22+.1*j,-127.38-side*.77)
       const len=qa.range(probe,ray,1.54)
       if(len===1.54)gaps++
       else if(len>.69&&len<.79)hits++
       check(i!==0||len<.71,'shot passed through the mullion')
     }
     check(hits>800&&gaps>30,'balcony glass must include real holes')
   }
   const result=[]
   for(const rate of [30,60,120]){
     qa.start(0)
     const {g,cam}=qa.state
     qa.keys.KeyW=true
     let count=0
     function via(x,z,h=null){
       let frames=0
       while(Math.hypot(p.x-x,p.z-z)>.29){
         g.yaw=Math.atan2(p.x-x,p.z-z)
         qa.movePlayer(1/rate)
         check(frames++<rate*8,'blocked on way to '+[x,z,h])
         check(Number.isFinite(p.y+cam.position.x+cam.position.z),'camera')
       }
       if(h!==null)check(Math.abs(p.y-h)<.045,'expected y='+h)
       count++
     }
     const road=[[-3.5,10],[1,6],[9.2,1],[8.8,-5],[10.5,-10],[12.76,-16],[13.1,-28],[13.3,-36],[16.3,-46],[15.3,-60],[16,-70],[12,-80],[10,-94],[5.35,-104]]
     const stair=[[-4,-117.3,4],[-4,-124.6,6],[-8,-124.6,6],[-8,-136,9]]
     const suite=[[1,-136,9],[7,-136,9],[9.25,-132,9],[9.25,-126.55,9],[14.78,-126.55,9],[14.78,-133.13,9],[10,-133.13,9],[7,-136,9],[1,-136,9],[-8,-136,9]]
     const gallery=[[-8,-153.8,14],[-2.6,-153.8,14],[-2.6,-137,14],[-7,-137,14],[-7,-133.55,14]]
     const lookout=[[6.3,-153.8,14],[6.3,-129,14],[13.3,-129,14]]
     const upper=[[-13.4,-153.8,14],[-13.4,-137.42,19],[-7,-137.42,19],[-.78,-137.42,19],[-.78,-132.91,19]]
     const tunnel=[[3,-113],[2.1,-120,4],[2.1,-136,4],[2.1,-149],[2.1,-165]]
     const walk=arr=>arr.forEach(pt=>via(...pt))
     const back=arr=>walk([...arr].reverse())
     walk(road);walk(stair);walk(suite)
     walk(gallery);back(gallery)
     walk(lookout);back(lookout)
     walk(upper);back(upper)
     via(-8,-153.8,14);back(stair)
     via(2,-112);walk(tunnel);back(tunnel);back(road)
     result.push({rate,checkpoints:count,returned:p.toArray().map(n=>n.toFixed(1))})
   }
   return result
  })
  console.log(results)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
