// Cross the new garden steps both ways, test the exposed pump piers
// and shutter, and check the old notch beside the nursery.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
function route(){
 const results=[]
 const {abs,atan2,hypot}=Math
 for(const hz of [30,60,120])for(const sprint of [false,true]){
   qa.start(0)
   const {player,g}=qa.state,p=player.root.position,keys=qa.keys
   let frames=0,treads=new Set()
   function check(ok,msg){
     if(!ok)throw Error(hz+'Hz '+(sprint?'sprint ':'walk ')+msg+' at '+p.toArray().map(v=>v.toFixed(3)).join(' '))
   }
   function at(x,z,y=qa.ground(x,z)){
     p.set(x,y,z);g.floor=y;g.speedY=0;g.grounded=true;g.velocity.set(0,0,0);g.stamina=100
     keys.KeyW=false;keys.ShiftLeft=false;tick()
   }
   function tick(){
     const y=p.y
     qa.movePlayer(1/hz);frames++
     check(g.grounded&&abs(p.y-y)<.34,'lost ground')
     if(p.x>159&&p.x<164&&p.z< -297&&p.z> -300)treads.add(p.y.toFixed(2))
   }
   function go(x,z){
     keys.KeyW=true;keys.ShiftLeft=sprint
     for(let j=0;hypot(x-p.x,z-p.z)>.18;j++){
       check(j<hz*5,'blocked on way to '+[x,z])
       g.yaw=atan2(p.x-x,p.z-z)
       tick()
     }
     keys.KeyW=keys.ShiftLeft=false
     for(let j=0;j<hz*.31;j++)tick()
   }
   for(const x of [160.6,161.7,162.8]){
     at(x,-294.8)
     for(const z of [-302,-294.8]){
       treads.clear();go(x,z)
       check(treads.has('3.22')&&treads.has('3.42'),'did not land on both treads')
       check(z===-302?abs(p.y-3.62)<.01:abs(p.y-qa.ground(p.x,p.z))<.005,'missed landing')
     }
   }
   // Traverse the space immediately behind the old phantom wall, then
   // take the small opening next to the slats in each direction.
   at(57.99,-279.27,-13.4);go(55.23,-279.27)
   at(55.84,-278.5,-13.4);go(55.84,-283);go(55.84,-278.5)
   for(const dir of [1,-1])for(const x of [52.9,53.8,54.82,55.19]){
     at(x,dir>0?-283:-278.3,-13.4)
     g.yaw=dir>0?Math.PI:0
     keys.KeyW=true;keys.ShiftLeft=sprint
     for(let i=0;i<hz*.9;i++)tick()
     check(dir>0?p.z< -281.04:p.z> -280.54,'passed shutter')
   }
   at(123,-294);go(134,-294)
   check(qa.ground(126,-293)<3.35,'high knoll')
   for(const x of [111,112,113,114,115,116,117]){
     at(x,-462,qa.ground(x,-462))
     g.yaw=0;keys.KeyW=true;keys.ShiftLeft=sprint
     for(let i=0;i<hz*2;i++)tick()
     check(p.y>-.1,'fell into nursery notch')
   }
   // Drop onto both sides of the viaduct and the three shelves framing
   // the waterfall. Check the raking top as well as the centre of each.
   for(const [x,z,h] of [[153,-319.04,-.997],[151.9,-320,-.893],
       [157.52,-320.04,.289],[160.97,-320.04,.3],[164.4,-320.04,-.278],
       [136.8,-320,-1.324],[133.37,-322,-1.035],[153.47,-371.61,.62],
       [151,-369.86,-.363],[164.78,-368.82,1.18]]){
     p.set(x,h+1.9,z);g.speedY=0;g.grounded=false;g.velocity.set(0,0,0)
     keys.KeyW=keys.ShiftLeft=false
     for(let j=0;j<hz;j++){qa.movePlayer(1/hz);frames++}
     check(g.grounded&&abs(p.y-h)<.02,'missed shore at '+[x,z,h])
   }
   at(152,-320,-.893);go(153,-319.1)
   at(138,-313)
   g.yaw=-Math.PI*.5;keys.KeyW=true;keys.ShiftLeft=sprint
   for(let i=0;i<hz*.7;i++)tick()
   check(p.x>138.5&&p.x<139.08,'failed to meet parapet return')
   results.push({hz,sprint,frames,steps:true,aisle:true,shutter:true,meadow:true,nursery:true,shore:true,parapet:true})
 }
 return results
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const p=await browser.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(pathToFileURL(path.resolve(__dirname,process.argv[2]||'test.html')).href+'?mute=1')
   await p.waitForFunction(()=>window.ok&&window.qa)
   console.table(await p.evaluate(route))
   if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
