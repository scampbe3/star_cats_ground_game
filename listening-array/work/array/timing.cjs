// Display cadence and frame cost are different measurements. Use perf.cjs
// for presented frame times. This separate diagnostic submits full frames
// in small batches and drains the GPU before taking the end timestamp.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
const assert=require('node:assert/strict')
const views=[
 ['Spillway',21],['Dam crest',23],['Fern Trail',24],['Boulder climb',25],
 ['Mountain grotto',26],['Stream crossing',17],['Turbine room',23],
 ['Arch',24],['Seaward view',26],['Cloudbank parapet',3],['Cracked Cove pumps',15],
 ['Viaduct',16],['Island paths',17],['Archive crate',22],['Nursery',18],['Gate overlook',14]
]
async function blank(){
 const times=[]
 for(let i=0;i<56;i++)times.push(await new Promise(r=>requestAnimationFrame(r)))
 return +(50000/(times[55]-times[5])).toFixed(2)
}
function sample([name,start]){
 const {qa}=window
 qa.start(start)
 const {player,g,renderer}=qa.state,gl=renderer.getContext()
 const pixel=new Uint8Array(4)
 const setup=(x,y,z,yaw,pitch)=>{
   g.floor=y??qa.ground(x,z)
   player.root.position.set(x,g.floor,z)
   g.yaw=yaw;g.pitch=pitch
   g.viewTime=undefined
   qa.camera()
 }
 if(name==='Cloudbank parapet')setup(-6.225,5.05,-118.6,0,-.125)
 if(name==='Cracked Cove pumps')setup(55.84,-13.4,-278.5,0,-.07)
 if(name==='Viaduct')setup(145,0,-316,0,-.24)
 if(name==='Island paths')setup(140,0,-418,-Math.PI/2,-.18)
 if(name==='Archive crate')setup(76.23,1.05,-412.5,2.86,-.23)
 if(name==='Nursery')setup(104,.12,-426,.04,-.08)
 if(name==='Gate overlook')setup(-16,null,-278,1.82,.158)
 if(name==='Stream crossing')setup(159,0,-418,-Math.PI/2,-.11)
 if(name==='Turbine room')setup(178,17.56,-526.85,Math.PI/2,.112)
 if(name==='Arch')setup(377,null,-592,.02,.11)
 if(name==='Seaward view')setup(202,null,-704,0,-.06)
 const finish=()=>gl.readPixels(6,6,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 const yaw=g.yaw
 let triangles=0,calls=0
 const frame=()=>{
   qa.frame(window.simulatedTime+=1000/60)
   if(renderer.domElement.width!==1920||renderer.domElement.height!==1080)throw Error('Not native resolution')
 }
 for(let i=0;i<20;i++)frame()
 finish()
 const msPerFrame=[]
 for(let j=0;j<10;j++){
   const a=performance.now()
   for(let i=0;i<10;i++){
     const t=(j*10+i)/100
     g.yaw=yaw+.41*Math.sin(t*Math.PI*2)
     qa.keys.KeyW=t<.3&&name!=='Turbine room'
     frame()
     calls+=renderer.info.render.calls
     triangles+=renderer.info.render.triangles
   }
   finish()
   msPerFrame.push((performance.now()-a)/10)
 }
 qa.keys.KeyW=false
 if(!calls||!triangles||gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Invalid WebGL sample at '+name)
 return {name,meanMs:+(msPerFrame.reduce((a,b)=>a+b)/10).toFixed(2),
   batchMeansMs:msPerFrame.map(x=>+x.toFixed(2)),averageDraws:Math.round(calls/100),averageTriangles:Math.round(triangles/100)}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const p=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1,offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const blankHz=await p.evaluate(blank)
   await p.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await p.waitForFunction(()=>window.ok&&window.qa,null,{timeout:60000})
   const adapter=await p.evaluate(async()=>{
     const next=()=>new Promise(r=>requestAnimationFrame(r))
     for(let j=0;j<12;j++)await next()
     window.simulatedTime=await next()
     window.requestAnimationFrame=()=>0
     const gl=qa.state.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
     return gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
   })
   const results=[]
   for(const v of views)results.push(await p.evaluate(sample,v))
   assert.deepEqual(errors,[])
   console.log(JSON.stringify({chrome:browser.version(),adapter,blankHz,viewport:[1920,1080],
     method:'100 frames per scene at 1/60 s simulation steps, measured in blocks of 10 with a synchronous GPU readback per block. Excludes presentation and display scheduling.',results},null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
