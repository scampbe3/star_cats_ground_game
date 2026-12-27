// Run node work/array/perf.cjs [viewportWidth] [sampleSeconds] [warmupSeconds]
// Uses a fresh Chrome profile and the test build's normal game loop. Leave
// the game clock, adaptive resolution, requestAnimationFrame and vsync alone.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
const {accessSync}=require('node:fs')

const width=Number(process.argv[2]||1600),height=Math.round(width*9/16)
const duration=Number(process.argv[3]||6)*1000,warmup=Number(process.argv[4]||2.6)*1000
const file=join(__dirname,'test.html')
const round=n=>Number(n.toFixed(2))
function stats(values){
  return {min:round(Math.min(...values)),mean:round(values.reduce((sum,v)=>sum+v,0)/values.length),max:round(Math.max(...values))}
}
function percentiles(values){
  const sorted=values.slice().sort((a,b)=>a-b)
  const at=p=>round(sorted[Math.ceil(sorted.length*p)-1])
  return {p05:at(.05),p50:at(.5),p95:at(.95),p99:at(.99)}
}

async function run({drop,warmup,duration}){
  const {qa}=window
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  qa.start(drop>=32?drop-5:drop===31?17:drop>=19?drop-4:drop===15?12:drop===16?13:drop===17?3:drop===18?14:drop===14?3:drop>=6?drop-2:drop===4?3:drop>=3?0:drop)
  const {renderer,player,g}=qa.state
  if(drop===6)g.yaw=.22
  if(drop===7)g.yaw=-.07
  if(drop===8){g.yaw=Math.PI/2;g.pitch=.24}
  if(drop===9){player.root.position.set(-140,4,-214.3);g.yaw=Math.PI/2;g.pitch=.19}
  if(drop===13)g.yaw=Math.PI/2
  if(drop===14){player.root.position.set(-54,4,-107);g.floor=4;g.yaw=0;g.pitch=.076}
  if(drop===17){player.root.position.set(-55,4,-153);g.floor=4;g.yaw=-2.81;g.pitch=.08}
  if(drop===18){player.root.position.set(-20,4,-269);g.floor=qa.ground(-20,-269);g.yaw=0;g.pitch=-.16}
  if(drop===31){player.root.position.set(159,0,-418);g.floor=0;g.yaw=-Math.PI/2;g.pitch=-.11}
  if(drop===5){
    const {g}=qa.state
    g.floor=qa.ground(-1.5,-91.5)
    player.root.position.set(-1.5,g.floor,-91.5)
    g.yaw=Math.PI;g.pitch=.107
  }
  if(drop===3){
    const {g}=qa.state
    g.floor=qa.ground(20,-26)
    player.root.position.set(20,g.floor,-26)
    g.yaw=.55;g.pitch=.26
  }
  const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
  const adapter=gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
  const canvas=renderer.domElement
  const position=()=>player.root.position.toArray().map(x=>Number(x.toFixed(2)))
  const begin=await frame()
  let now=begin
  while(now-begin<warmup)now=await frame()
  const start=now,from=position(),dt=[],calls=[],triangles=[],scales=[],buffers={}
  const yaw=qa.state.g.yaw
  qa.keys.KeyW=true
  try{
    while(now-start<duration){
      const prev=now
      now=await frame()
      const {mode,perfScale,g}=qa.state
      if(document.hidden||mode!=='play'||gl.isContextLost())throw Error('Invalid sample in '+mode+' mode')
      if(now<=prev)continue
      dt.push(now-prev)
      const info=renderer.info.render
      calls.push(info.calls)
      triangles.push(info.triangles)
      scales.push(perfScale??canvas.width/innerWidth)
      const px=canvas.width+'x'+canvas.height
      buffers[px]=(buffers[px]||0)+1
      // Walk the hall straight. Sweep gently across the fins on approach.
      if(drop===15&&player.root.position.x> -132.3&&!g.ladder)qa.keys.climbPressed=true
      if(drop===16){
        const u=(now-start)/duration
        qa.keys.KeyW=u<.2
        g.yaw=yaw+.48*Math.sin(u*Math.PI*2)
      }
      if(drop===17&&player.root.position.z> -143.4){
        qa.keys.KeyW=false
        g.yaw=-Math.PI*.5
      }
      if(drop===18){
        const p=player.root.position
        const [x,z]=p.z> -273.74&&p.x< -18?[-20,-274]:p.x< -7?[-6,-275]:p.x<3?[4,-281]:[10,-284]
        g.yaw=Math.atan2(p.x-x,p.z-z)
      }
      if(drop>=19){
        const p=player.root.position
        if(drop===26)g.yaw=p.z>-422.6&&p.x>73.8?0:Math.PI/2
        if(drop===19)g.yaw=Math.atan2(p.x-49,p.z+287)
        if(drop===22){
          const [x,z]=p.z>-435.3?[106.35,-435.5]:p.z>-442.25?[106.35,-442.5]:[101.7,-449]
          g.yaw=Math.atan2(p.x-x,p.z-z)
        }
        if(drop===20&&p.x>143){qa.keys.KeyW=false;g.yaw=yaw+(now-start)*1.82/duration}
        if(drop===21||drop===23||drop===25||drop===27||drop===29||drop===30){qa.keys.KeyW=now-start<duration*.36;g.yaw=yaw+.38*Math.sin((now-start)*6.28/duration)}
      }
      if(drop===0)g.yaw=yaw+.11*Math.sin(2*Math.PI*(now-start)/duration)
      if(drop===12){
        const p=player.root.position
        g.yaw=Math.PI/2-Math.atan2(p.x,224-p.z)
      }
      if(drop===13){
        const p=player.root.position
        const [x,z]=p.x>.22&&p.z<212?[0,210.35]:p.z<224.83?[0,225]:[-16,225]
        g.yaw=Math.atan2(p.x-x,p.z-z)
      }
      if(drop===4){
        const p=player.root.position
        const [x,z]=p.z>-118?[-4,-119]:p.z>-124?[-4,-125]:p.x>-7.7?[-8,-124.6]:[-8,-141]
        g.yaw=Math.atan2(p.x-x,p.z-z)
        g.pitch=.18-.18*(now-start)/duration
      }
      if(drop===2&&prev-start<duration*.42&&now-start>=duration*.42){
        g.yaw=Math.PI;g.pitch=.056
      }
      if(drop===3&&now-start>duration*.26){
        g.yaw=.91;qa.keys.KeyD=true
      }
    }
  }finally{
    qa.keys.KeyW=false
    qa.keys.KeyD=false
    qa.state.g.yaw=yaw
  }
  return {adapter,dt,calls,triangles,scales,buffers,from,to:position()}
}
async function main(){
  if(!Number.isInteger(width)||width<=0||!Number.isFinite(duration)||duration<=0||
    !Number.isFinite(warmup)||warmup<0)throw Error('Use a positive viewport width and duration, and a nonnegative warmup.')
  accessSync(file)
  const browser=await chromium.launch({channel:'chrome',headless:true,
    args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio','--allow-file-access-from-files']})
  try{
    console.log(JSON.stringify({chrome:browser.version(),viewport:[width,height],warmupMs:warmup,sampleMs:duration}))
    for(const drop of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36]){
      // Separate pages prevent adaptive scale from carrying into the next run.
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,offline:true})
      const errors=[]
      page.on('pageerror',error=>errors.push(error.message.slice(0,240)))
      try{
        await page.goto(pathToFileURL(file).href)
        await page.waitForFunction(()=>window.ok===true&&window.qa!==undefined,null,{timeout:60000})
        const {adapter,dt,calls,triangles,scales,buffers,from,to}=await page.evaluate(run,{drop,warmup,duration})
        const total=dt.reduce((sum,t)=>sum+t,0)
        console.log(JSON.stringify({
          route:['Listening Array','Harmonic Hall','Witness Chamber','Seaward facade','Cloudbank','North entrance','Cableway Court','The Last Tap','Rain Gate','Lantern Court','Tide Lens','Arena Stadium','Skimmer Cut','Drowned Exchange','West promenade','Rain Gate climb','Weather Room','Patchwork Arcade','Bluff Path','Cracked Cove','Solar Kitchen','Research Island','Seed Bank','Resonator Hall','Thermal Baths','Spillway','Flooded Archive','Dam crest','Fern Trail','Boulder climb','Mountain grotto','Stream crossing','Rolling Plains','Outer Fields','Long Common','Far Pasture','Badlands'][drop],adapter,from,to,
          frames:dt.length,elapsedMs:round(total),frameMs:percentiles(dt),
          fps:{mean:round(1000*dt.length/total),...percentiles(dt.map(t=>1000/t))},
          drawSizeFrames:buffers,scale:stats(scales),triangles:stats(triangles),drawCalls:stats(calls)
        }))
        if(!triangles.some(t=>t>0))throw Error('No triangles recorded. Check renderer.info.reset timing.')
        if(Math.hypot(to[0]-from[0],to[2]-from[2])<.05)throw Error('Player did not move.')
      }finally{
        await page.close()
        if(errors.length)throw Error(errors.join('\n'))
      }
    }
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error.message);process.exitCode=1})
