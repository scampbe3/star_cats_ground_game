// The research station's quiet wings should be walkable without a boost.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
function route(){
 const {abs,atan2,cos,hypot,sin}=Math
 const results=[]
 for(const hz of [30,60,120]){
   qa.start(0)
   const {player,g,cam}=qa.state,p=player.root.position,keys=qa.keys
   let frames=0
   function check(ok,msg){
     if(!ok)throw Error(hz+'Hz '+msg+' at '+p.toArray().map(x=>x.toFixed(3)).join(', '))
   }
   function tick(n=1){for(let j=0;j<n;j++){qa.movePlayer(1/hz);frames++}}
   function go(x,z,y=.12,tolerance=.025){
     keys.KeyW=true
     for(let j=0;hypot(p.x-x,p.z-z)>.21;j++){
       check(j<14*hz,'blocked on way to '+[x,z])
       g.yaw=atan2(p.x-x,p.z-z);tick()
     }
     keys.KeyW=false;tick(hz*.35)
     check(g.grounded&&abs(p.y-y)<tolerance,'floor should be '+y)
   }
   const at=(degrees,r=5.42)=>[101+r*sin(degrees*Math.PI/180),-439+r*cos(degrees*Math.PI/180)]
   p.set(101,.082,-416.5);g.floor=.082;tick(.25*hz)
   // Complete a loop, approaching each portal from inside the rotunda.
   // Turn the camera against the glass to check the corrected collision.
   for(let angle=0;angle<=360;angle+=15){
     go(...at(angle))
     g.yaw=atan2(101-p.x,-439-p.z)
     tick(.15*hz)
     const d=hypot(cam.position.x-101,cam.position.z+439)
     check(d>3.33&&d<4.79,'camera missed tank at '+angle)
     if(angle===90){go(120,-439,0);go(...at(angle))}
     if(angle===180){
       // Both shoulders of the old planter obstruction must be clear.
       for(const x of [98.7,101,103.3]){
         go(x,-450)
         go(x,-461,0)
         go(x,-450)
       }
       go(...at(angle))
     }
   }
   // Pass the trestle in the outer aisle. Its former footprint straddled
   // the return on the front bed and closed off part of this route.
   go(101,-427.8)
   go(104.24,-430.61)
   go(104.24,-428.3)
   go(107,-427.85)
   go(107,-430.19)
   go(107,-427.85)
   go(101,-427.8)
   const stair=Array.from({length:25},(_,i)=>
     [...at(-45-(i+.5)*3.6,12.55),.12+.2*(i+1),.215])
   const gallery=Array.from({length:19},(_,i)=>[...at(-142-i*14.15,12.5),5.12])
   const circuit=[[...at(-36,12.55)],...stair,...gallery]
   for(const pt of [...circuit,...circuit.reverse()])go(...pt)
   go(101,-427.8);go(101,-416.5,.082)
   p.set(179,0,-395);g.floor=0;tick(.25*hz)
   // Step down into each basin, cross the dry drain, and test rain remnants
   // both underfoot and at the dry tiles just outside the large puddles.
   function basin(x,z,spots){
     go(x,z)
     const dry=()=>check(qa.waterAt(p.x,p.z)<p.y,'water over drain')
     dry()
     for(const [u,v] of spots){
       go(u,v)
       const depth=qa.waterAt(p.x,p.z)-p.y
       check(depth>.01&&depth<.04,'missing or too deep puddle')
     }
     go(x,z);dry()
     let wet=0
     for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++)
       if(qa.waterAt(x+i*.22,z+j*.22)>p.y)wet++
     check(wet>12&&wet<140,'basin too wet or too dry')
   }
   go(189,-395);basin(189,-384,[[189.66,-385.62],[187.04,-381.84],[190.44,-381.17]])
   go(189,-395);go(205,-395);basin(205,-400.64,[[205.64,-399.4],[203.75,-401.41],[206.33,-402.27]])
   go(205,-389);go(221,-389,0)
   // Cross the old invisible wall east of the pine, then walk the filled
   // bank both ways and step onto the exposed part of the rock.
   const bank=(x,z)=>{
     const y=qa.ground(x,z)
     check(y>=0,'hole behind baths at '+[x,z])
     go(x,z,y,.14)
   }
   bank(223,-399)
   const eye=p.clone().set(223,2.1,-399),east=p.clone().set(1,0,0)
   for(const pad of [false,true])check(qa.range(eye,east,14,pad)===14,'blocked shot or camera above grass')
   bank(230,-399);bank(228,-404);bank(229,-414);bank(228,-417);bank(228,-410)
   const rock=p.clone().set(234,3,-410),down=p.clone().set(0,-1,0)
   const y=rock.y-qa.range(rock,down,6)
   check(y>.45&&y<.8,'missing limestone surface')
   go(234,-410,y,.04);bank(228,-410);bank(223,-399)
   results.push({hz,frames,conservatory:true,tankLoop:true,clearExit:true,gallery:true,dryBaths:true,puddles:true,bathBank:true})
 }
 return results
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const p=await browser.newPage({viewport:{width:960,height:540},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(pathToFileURL(path.resolve(__dirname,'test.html')).href+'?mute=1')
   await p.waitForFunction(()=>window.ok&&window.qa)
   console.table(await p.evaluate(route))
   if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
