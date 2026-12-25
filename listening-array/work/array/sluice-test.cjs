// Check both directions of the stair route, the unbroken wading route,
// missed-jump recovery and the view slit of the rear-access lookout.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
function route(){
 const results=[]
 const {hypot,atan2,abs}=Math
 for(const hz of [30,60,120]){
   qa.start(0)
   const {g,player}=qa.state,p=player.root.position,keys=qa.keys
   p.set(191.5,0,-474);g.floor=0
   let frames=0,jumps=0
   function tick(n=1){for(let i=0;i<n;i++){qa.movePlayer(1/hz);frames++}}
   function check(ok,msg){
     if(!ok)throw Error(hz+'Hz '+msg+' near '+p.toArray().map(v=>v.toFixed(3)).join(' '))
   }
   function go(x,z,y,leap=0){
     const d=()=>hypot(x-p.x,z-p.z)
     if(leap){jumps++;g.jumpQueue=.14}
     keys.KeyW=true
     for(let i=0;i<10*hz;i++){
       if(d()<.25){keys.KeyW=false;if(!leap)break}
       if(leap===2&&i===Math.round(.31*hz))g.jumpQueue=.14
       if(keys.KeyW)g.yaw=atan2(p.x-x,p.z-z)
       tick()
       if(leap&&g.grounded)break
     }
     keys.KeyW=false;tick(.4*hz)
     check(g.grounded&&abs(p.y-y)<.06&&d()<(leap?1.8:.46),'missed '+[x,y,z])
   }
   tick(hz*.34)
   go(191.5,-496.52,7.04)
   go(191.5,-501.86,7.04,2)
   go(191.5,-505.12,7.04)
   go(185.5,-505.12,7.04)
   go(185.5,-521.78,17.56)
   go(185.5,-505.12,7.04)
   go(191.5,-505.12,7.04)
   go(193.16,-505.5,7.04)
   go(198.3,-505.5,0)
   go(197.15,-499.4,0)
   go(198.4,-493.6,0)
   go(196.5,-489.05,qa.ground(196.5,-489.05))
   go(196,-479,0)
   go(191.5,-474,0)
   go(191.5,-496.52,7.04)
   keys.KeyW=true;g.yaw=0
   tick(.37*hz)
   keys.KeyW=false;tick(1.1*hz)
   check(g.grounded&&abs(p.y)<.05,'missed gap recovery')
   go(194.8,-498.3,0);go(194.8,-479,0)
   // Even a double jump from the water cannot reach the deck.
   p.set(205,0,-508);g.floor=0;g.yaw=0
   keys.KeyW=true;g.jumpQueue=.14;tick(.31*hz);g.jumpQueue=.14;tick(1.25*hz)
   keys.KeyW=false;tick(.4*hz)
   check(g.grounded&&p.z> -512&&p.y<.1,'lookout front')
   p.set(205,3.12,-533.2);g.floor=3.12
   go(205,-513.4,3.12)
   g.yaw=Math.PI;keys.KeyW=true;g.jumpQueue=.14;tick(.31*hz);g.jumpQueue=.14;tick(1.25*hz)
   keys.KeyW=false;tick(.4*hz)
   check(g.grounded&&abs(p.y-3.12)<.05&&p.z< -512.6,'lookout slot')
   go(205,-533.2,3.12)
   // Guard the east-wall seam where the outcrops meet the old wall.
   p.set(229,qa.ground(229,-470),-470);g.floor=p.y
   for(const x of [228,229,231,233]){
     go(x,-470,qa.ground(x,-470))
     g.yaw=0;keys.KeyW=true;g.jumpQueue=.14;tick(.31*hz);g.jumpQueue=.14;tick(1.45*hz);keys.KeyW=false;tick(.31*hz)
     check(p.z> -477.2&&p.z< -472,'east rock contact')
     go(x,-470,qa.ground(x,-470))
   }
   // Stay on the gully floor beside the limestone. The old washout
   // allowed Rose to tumble through the grass near the outer toe.
   p.set(230,qa.ground(230,-431),-431);g.floor=p.y
   for(const z of [-440,-450,-456,-464,-471])go(230,z,qa.ground(230,z))
   for(let z=-472;z<=-431;z++)for(let x=229;x<=238;x++)check(qa.ground(x,z)>-.05,'gully hole')
   // The crest rocks and the lookout screens must stop a running jump
   // onto the inaccessible crags, including at the ends of the sill.
   for(const [x,z,y,yaw] of [[222,-520,17.56,Math.PI],[226,-520,17.56,Math.PI],
      [229.3,-520,17.56,Math.PI],[232,-518,17.68,Math.PI/2],[241,-506.3,17.68,Math.PI],
      [232,-506.42,17.68,Math.PI/2],[241.8,-507.72,17.68,-Math.PI/2]]){
     p.set(x,y,z);g.floor=y;g.yaw=yaw;tick(.33*hz)
     keys.KeyW=true;g.jumpQueue=.14;tick(.31*hz);g.jumpQueue=.14;tick(1.44*hz)
     keys.KeyW=false;tick(.34*hz)
     check(p.y>=17.55&&p.y<19.3&&p.z< -504.4&&(x<230?p.z< -516.9:p.x>=230&&p.x<=244),'east drop from '+x+' '+z)
   }
   results.push({hz,frames,jumps,damStairs:true,wadeOut:true,lookout:true,eastBank:true,gully:true})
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
