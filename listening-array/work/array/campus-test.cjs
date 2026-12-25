// Test the ordinary walks linking all of the campus spaces and the shoals.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
function route(){
 const results=[]
 for(const hz of [30,60,120]){
   qa.start(0)
   const {g,player}=qa.state,p=player.root.position,keys=qa.keys
   p.set(145,0,-376.5);g.floor=0
   let frames=0
   const check=(q,msg)=>{if(!q)throw Error(hz+'Hz '+msg+' at '+p.toArray().map(t=>t.toFixed(3)).join(' '))}
   const tick=(n=1)=>{for(let i=0;i<n;i++){qa.movePlayer(1/hz);frames++}}
   const {sin,cos,atan2,hypot,PI,abs}=Math

   function go(x,z,stop=true){
     keys.KeyW=true
     for(let i=0;hypot(x-p.x,z-p.z)>.22;i++){
       check(i<hz*5,'blocked on approach to '+[x,z])
       g.yaw=atan2(p.x-x,p.z-z);tick()
     }
     if(stop){keys.KeyW=false;tick(Math.ceil(hz*.35))}
   }

   function series(...q){for(const [x,z] of q)go(x,z)}
   series([145,-385],[133.6,-385],[133.6,-405.7],[117,-405.7],[117,-398])
   check(abs(p.y-14.08)<.01,'receiver lab')
   series([117,-405.7],[133.6,-405.7],[133.6,-385],[145,-385],[145,-395],
     [164,-395],[180,-395],[166,-395],[145,-395],[145,-412],
     [125,-412],[102,-412],[102,-420],[102,-412],[122,-412],[145,-412],
     [145,-418],[164,-418],[186,-418],[186,-413],[186,-409])
   check(g.grounded&&abs(p.y-.12)<.01,'bath terrace via the red bridge')
   series([186,-413],[186,-418],[201,-418],[201,-425],[201,-418],
     [182,-418],[162,-418],[145,-418],[145,-436],[148,-454])
   check(g.grounded&&abs(p.y)<.1,'court')
   series([145,-436],[145,-412],[125,-412],[102,-412],[82,-412.5],[75,-412.5],
     [75,-423],[55,-423],[47,-423],[47,-416.5])
   check(g.grounded&&abs(p.y-1.05)<.06,'archive deck')
   series([47,-414],[43,-418],[36,-418])
   check(g.grounded&&abs(p.y)<.12,'archive breach to shore')
   series([43,-418],[43,-413],[48,-413],[67,-414])
   check(g.grounded&&abs(p.y)<.03,'archive wading')
   // Pass the new alloy crate on the dry side and return to the stair.
   series([75,-414],[76.23,-412.5],[76.23,-407.33],[76.23,-412.5])
   check(g.grounded&&abs(p.y-1.05)<.02,'clear deck around archive crate')
   series([83,-412.5],[102,-412.5])
   check(g.grounded&&abs(p.y)<.05,'archive exit')
   p.set(60,qa.ground(60,-287),-287);g.floor=p.y
   go(60,-296)
   check(p.y<-14.06&&g.grounded,'wading')
   series([54,-295],[61,-294],[66,-294],[66,-287])
   check(p.y>-13.85&&g.grounded,'shore')
   series([60,-287],[60,-283.5],[60,-277.3],[58.7,-277.3],[58.7,-278.65],[53.64,-278.65])
   check(g.grounded&&abs(p.y+13.4)<.02,'recessed pump bays')
   series([59.8,-278.65],[60,-282.4])
   series([60,-287],[60,-296],[70,-296],[75,-301],[80,-306])
   check(g.grounded&&p.y<-14,'shoals at the far bend')
   series([80,-298],[72,-290],[62,-287],[51,-287],[44,-292],[46,-296])
   check(g.grounded&&p.y<-14,'shoals at the near bend')
   series([49,-292],[52,-287])
   check(g.grounded&&p.y>-13.8,'returned to the path')
   p.set(106,qa.ground(106,-307),-307);g.floor=p.y
   series([106,-299],[110,-298],[115,-301],[115,-306],[116,-311])
   check(g.grounded&&p.y>-10,'meadow')
   p.set(145,qa.ground(145,-303),-303);g.floor=p.y
   series([151.7,-303],[152,-304],[156.5,-304])
   check(g.grounded&&abs(p.y-3.62)<.01,'inside solar kitchen')
   series([159,-303],[161.6,-303],[162.7,-305.69],[162.7,-300.33])
   check(g.grounded&&abs(p.y-3.62)<.01,'rear balcony')
   series([161.45,-303],[158.88,-303],[156.5,-304],[152,-304],[151.7,-303],[145,-303])
   check(g.grounded&&abs(p.y-3)<.12,'kitchen exit')
   p.set(145,0,-320);g.floor=0
   tick(hz*.3)
   g.yaw=0;keys.KeyW=true
   for(let j=0;j<4*hz&&p.y>-15.16;j++)tick()
   keys.KeyW=false
   check(p.y<=-15.16,'fall')
   tick(.4*hz)
   check(p.y===0&&abs(p.z+319)<.1,'recovery')
   results.push({hz,frames,station:true,archive:true,kitchen:true,pumps:true,meadow:true,wade:true,recovery:true})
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
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await p.evaluate(()=>{
     const {scene,renderer,cam}=qa.state
     cam.position.set(53,6,-413);cam.lookAt(53,.46,-419)
     const water=scene.getObjectByName('Flooded Archive · ceiling and water')
     for(const weather of ['sun','raining','residualRain','dry']){
       const wet=weather==='raining'||weather==='residualRain'
       scene.userData.raining=weather==='raining'
       scene.userData.residualRain=weather==='residualRain'
       qa.animate(1,cam,qa.doors)
       renderer.render(scene,cam)
       const leak=scene.getObjectByName('Flooded Archive · roof leak')
       if(!water.visible||!!leak?.visible!==wet||!!water.material.defines.ROOF_LEAKS!==wet)throw Error('Weather mismatch '+weather)
       if(weather==='sun'&&leak)throw Error('Unexpected rain geometry')
       if(!wet)continue
       const a=leak.geometry.attributes.position
       const {drops,t}=water.material.uniforms
       if(drops.value.length!==a.count/2||!a.count||leak.material.uniforms.t!==t)throw Error('Drop timing or count mismatch')
       drops.value.forEach(({x,y:z,z:phase},j)=>{
         if(x<49.74||x>56.26||z< -420.26||z> -417.89)throw Error('Drip outside skylight')
         if(Math.hypot(a.getX(j*2)-x,a.getY(j*2)-phase,a.getZ(j*2)-z)>.001)throw Error('Misaligned impact')
       })
     }
   })
   // Track the same patch of the east jamb from the opposite shore.
   // When the end walls overlapped, entire strips alternated between
   // light and dark as the camera moved east, even in clear weather.
   console.log('Archive corner',await p.evaluate(()=>{
     qa.start(0)
     const {renderer,cam,scene,player}=qa.state
     player.root.visible=player.shadow.visible=false
     renderer.setPixelRatio(1);renderer.setSize(1280,720)
     cam.fov=3.8;cam.updateProjectionMatrix()
     const crop=document.createElement('canvas')
     crop.width=48;crop.height=160
     const ctx=crop.getContext('2d',{willReadFrequently:true})
     let previous,worst=0
     for(let i=0;i<=40;i++){
       cam.position.set(78+i*.2,-6.5,-299)
       cam.lookAt(77.53,11.46,-405);cam.updateMatrixWorld()
       qa.animate(1,cam,qa.doors);renderer.render(scene,cam)
       ctx.drawImage(renderer.domElement,616,280,48,160,0,0,48,160)
       const pixels=ctx.getImageData(0,0,48,160).data
       if(previous){
         let delta=0
         for(let j=0;j<pixels.length;j+=4)delta+=Math.abs(pixels[j]-previous[j])
         worst=Math.max(worst,delta/(48*160))
       }
       previous=pixels
     }
     if(worst>5)throw Error('Unstable wall at archive corner '+worst)
     return {views:41,worst}
   }))
   if(errors.length)throw Error(errors.join('\n'))
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
