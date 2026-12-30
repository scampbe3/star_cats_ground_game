// Both paths to the new stairhead should work on foot. Test a full
// crossing from the viaduct and come back by the opposite bank.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
// Each return pipe, including its orange collar, should be one closed
// shell. Weld the actual flat-shaded mesh by position for this check.
function collectorPipes(){
 const {attributes:{position},index}=qa.state.scene.getObjectByName('island-iron').geometry
 for(const side of [-1,1]){
   const z=-451.8+side*1.33,vertices=new Set(),edges=new Map()
   let faces=0
   for(let i=0;i<index.count;i+=3){
     const tri=[]
     for(let j=i;j<i+3;j++){
       const id=index.getX(j),x=position.getX(id),y=position.getY(id),v=position.getZ(id)
       if(x<212||x>216||y<.6||y>3.3||Math.abs(v-z)>.42)break
       tri.push([x,y,v].join(','))
     }
     if(tri.length<3)continue
     faces++
     for(let j=0;j<3;j++){
       const a=tri[j],b=tri[(j+1)%3],key=a<b?a+'|'+b:b+'|'+a
       vertices.add(a)
       const e=edges.get(key)||{count:0,balance:0}
       e.count++;e.balance+=a<b?1:-1
       edges.set(key,e)
     }
   }
   for(const [pair,e] of edges)if(e.count!==2||e.balance!==0)throw Error('Open or reversed pipe seam '+pair)
   if(vertices.size<32||vertices.size-edges.size+faces!==2)throw Error('Missing or disconnected hub pipe at '+z)
 }
}
function route(){
 const results=[]
 const {abs,atan2,hypot}=Math
 for(const hz of [30,60,120]){
   qa.start(0)
   const {g,player}=qa.state,p=player.root.position,keys=qa.keys
   let frames=0
   function check(ok,info){
     if(!ok)throw Error(hz+'Hz '+info+' near '+p.toArray().map(n=>n.toFixed(3)).join(','))
   }
   function tick(n=1){
     for(let i=0;i<n;i++){qa.movePlayer(1/hz);frames++}
   }
   function start(x,z){
     p.set(x,qa.ground(x,z),z);g.floor=p.y;tick(hz*.35)
   }
   function go(x,z,y){
     keys.KeyW=true
     for(let i=0;hypot(p.x-x,p.z-z)>.2;i++){
       check(i<8*hz,'blocked walking to '+[x,z])
       g.yaw=atan2(p.x-x,p.z-z);tick()
     }
     keys.KeyW=false;tick(hz*.37)
     check(g.grounded,'sliding at '+[x,z])
     if(y!=null)check(abs(p.y-y)<.04,'expected '+y+' at '+[x,z])
   }
   start(145,-377)
   const deck=[[145,-395],[145,-418],[168,-418,2],[183,-418],[201,-418],[201,-426]]
   const ford=[[204,-431],[206.5,-434.15],[209.62,-439.64],[209,-445],[209.11,-451.86],[209,-445],[202,-445,.11],[195,-445],[191.5,-445]]
   const stair=[[191.4,-454],[194,-465],[191.5,-473.7,0]]
   const meadow=[[185,-443.95],[178,-442.17],[170,-440.96],[159,-440.08],[154,-439.6],[145,-439.6]]
   for(const target of [...deck,...ford,...stair,...stair.slice(0,-1).reverse(),ford.at(-1),...meadow])go(...target)
   // Wade across the open channel in both directions and along its centre.
   // The former deck and rail lines must have no remaining collision.
   for(const z of [-397.6,-395,-392.4]){
     start(156,z)
     for(const x of [165,174,165,156]){
       go(x,z)
       if(x===165)check(qa.waterAt(p.x,p.z)-p.y>.5,'obstruction in the lower channel')
     }
   }
   start(164,-401);go(164,-389);go(164,-401)
   // Follow the east bank past the maple, then cross the old hollow
   // from the stream to the upper lawn without jumping or climbing.
   start(170,-391);go(170,-379);go(170,-391)
   start(167,-385);go(174,-385);go(167,-385)
   check(qa.ground(170,-385)>-.2,'east bank collapsed below the grass')
   for(const pad of [false,true]){
     const ray=y=>qa.range(p.clone().set(204,y,-451.8),p.clone().set(1,0,0),8,pad)
     check(abs(ray(3.31)-(5.46-(pad?.17:0)))<.03,'broken shaft contact')
     check(abs(ray(4.14)-(6.03-(pad?.17:0)))<.03,'bearing contact')
   }
   start(206.28,-456.5)
   go(206.28,-447.5)
   go(206.28,-456.5)
   for(const [x,z] of [[168,-418]]){
     start(x,z-4)
     go(x,z)
     const depth=qa.waterAt(p.x,p.z)-p.y
     check(depth>.45&&depth<.87,'unwadeable underpass')
     go(x,z+4)
   }
   start(159,-380)
   go(159,-371)
   check(qa.waterAt(159,-368)>-.51&&qa.ground(159,-366)<-14,'ocean drop')
   const stream=qa.state.scene.getObjectByName('Spillway · mill stream and sea fall')
   check(stream&&stream.geometry.attributes.position.count>1000,'missing stream')
   results.push({hz,frames,arches:1,openChannel:true,hub:true,ford:true,stair:true,cliff:true})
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
   await p.evaluate(collectorPipes)
   console.table(await p.evaluate(route))
   if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
