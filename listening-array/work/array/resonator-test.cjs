// Follow the helix in both directions, then miss a jump and walk up
// from the flooded floor. Each run uses the normal traversal controller.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
function route(){
 const results=[]
 for(const hz of [30,60,120]){
   qa.start(0)
   const {g,player}=qa.state,p=player.root.position,keys=qa.keys
   p.set(148,0,-454.65);g.floor=0
   let frames=0,jumps=0
   const check=(q,msg)=>{if(!q)throw Error(hz+'Hz '+msg+' at '+p.toArray().map(t=>t.toFixed(3)).join(' '))}
   const tick=(n=1)=>{for(let i=0;i<n;i++){qa.movePlayer(1/hz);frames++}}
   const {sin,cos,atan2,hypot,PI,abs}=Math
   const at=a=>[148+15*sin(a*PI/180),-480+15*cos(a*PI/180)]
   function go(x,z,stop=true){
     keys.KeyW=true
     for(let i=0;hypot(x-p.x,z-p.z)>.22;i++){
       check(i<hz*5,'blocked on approach to '+[x,z])
       g.yaw=atan2(p.x-x,p.z-z);tick()
     }
     if(stop){keys.KeyW=false;tick(Math.ceil(hz*.35))}
   }
   function arc(a,b){
     const s=Math.sign(b-a)
     for(let i=a;s*(b-i)>0;i+=7*s)go(...at(i),false)
     go(...at(b))
     const expected=1.6+8.4*Math.min(1,Math.max(0,(b-20)/260))
     check(g.grounded&&abs(p.y-expected)<.22,'off ramp '+b)
   }
   function jump(angle){
     const [x,z]=at(angle)
     g.yaw=atan2(p.x-x,p.z-z)
     keys.KeyW=true
     g.jumpQueue=.14
     for(let i=0;i<2*hz;i++){
       if(i===Math.round(hz*.32))g.jumpQueue=.14
       tick()
       if(g.grounded)break
     }
     keys.KeyW=false;tick(hz*.41);jumps++
     check(g.grounded&&p.y>3,'missed leap toward '+angle)
   }
   tick(hz*.3)
   go(148,-465)
   check(g.grounded&&abs(p.y-1.6)<.02,'entry')
   arc(13,81);jump(103)
   arc(105,170);jump(193)
   arc(196,294)
   function booth(x,z){
     go(x,z)
     check(g.grounded&&p.y===10,'gallery')
   }
   // Walk a full loop around the desk. Each window must have a clear
   // eye-level line outdoors and both tines must be visible from the controls.
   function sight(x,z,label){
     const from=p.clone();from.y+=1.56
     const d=from.clone().set(x-from.x,0,z-from.z),len=d.length()
     check(qa.range(from,d.normalize(),len)>=len-.92,label+' blocked')
   }
   booth(129.8,-475.18);booth(124.18,-475.18)
   sight(124.18,-482,'north window')
   booth(122.12,-472.68);sight(116.1,-472.68,'west window')
   booth(125.33,-470.81)
   sight(145.98,-480,'near tine');sight(150.02,-480,'far tine')
   booth(124.28,-468.56);sight(124.28,-462.5,'south window')
   booth(130,-468.56);booth(130,-470.59)
   go(...at(294));arc(290,190);jump(166)
   arc(163,99);jump(78)
   arc(75,15);go(148,-465)
   check(g.grounded&&abs(p.y-1.6)<.02,'return')
   arc(13,81);go(...at(90));tick(hz)
   check(g.grounded&&p.y===0,'missed gap did not land in water')
   go(156,-480);go(148,-474);go(148,-465)
   check(g.grounded&&abs(p.y-1.6)<.02,'wet steps')
   go(148,-454.8)
   check(g.grounded&&abs(p.y)<.05,'exit')
   results.push({hz,frames,jumps,walkOut:true,boothLoop:true,windows:3,tines:2})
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
