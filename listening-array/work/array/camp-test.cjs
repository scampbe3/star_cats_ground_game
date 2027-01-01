// Run after node build.cjs --test. Uses the live movement and bike solvers.
const {chromium}=require('playwright-core'),{join}=require('path'),{pathToFileURL}=require('url')
function probes({hz,fullLine,bays,firingGaps}){
 const {abs,min,max,hypot,atan2,sin,cos,PI}=Math
 const fail=[],report=[],dt=1/hz
 const clean=o=>JSON.parse(JSON.stringify(o,(key,v)=>typeof v==='number'?Math.round(1000*v)/1000:v))
 const world=(x,z)=>[280+z,1763.5-x]
 const local=p=>[1763.5-p.z,p.x-280,p.y-7]
 const height=(x,z)=>qa.ground(...world(x,z))
 if(bays.length!==14||!['stores','workshop','signals','bunks','water'].every(k=>bays.some(b=>b.kind===k)))throw Error('Missing Forward Camp shelter')
 if(fullLine.length!==197||height(0,0)>5.02||height(14,0)!==7)throw Error('Check extent and depth of the excavation')
 function foot(name,waypoints,check){
   qa.start(49)
   const {g,player}=qa.state,p=player.root.position,k=qa.keys
   const [x,z]=world(...waypoints[0]);p.set(x,qa.ground(x,z),z)
   g.grounded=true;g.floor=p.y;g.speedY=0;g.velocity.set(0,0,0)
   g.yaw=0;g.pitch=-.09;k.KeyW=false
   for(let i=0;i<5;i++)qa.movePlayer(dt)
   let steps=0,air=0,firstAir,stuck=0,lowest=p.y,highest=p.y,last=p.clone(),trace=[]
   const note=()=>trace.push(clean(local(p)))
   note();k.KeyW=true
   for(let j=1;j<waypoints.length;j++){
     const [u,v]=world(...waypoints[j])
     const lastPoint=j===waypoints.length-1
     while(hypot(p.x-u,p.z-v)>(lastPoint?.15:.31)){
       g.yaw=atan2(p.x-u,p.z-v)
       qa.movePlayer(dt)
       if(!g.grounded){air++;firstAir??=local(p)}
       if(!isFinite(p.y+p.x+p.z))throw Error('nonfinite '+name)
       lowest=min(lowest,p.y);highest=max(highest,p.y)
       stuck=last.distanceTo(p)<.003?stuck+1:0
       last.copy(p)
       if(++steps%(hz/2)===0)note()
       if(stuck>.42*hz||steps>hz*95){
         fail.push(name+' stuck at '+clean(local(p))+' aiming for '+waypoints[j])
         k.KeyW=false;report.push({name,j,near:trace.slice(-5)})
         return
       }
     }
   }
   k.KeyW=false
   for(let i=0;i<hz*.5;i++){qa.movePlayer(dt);lowest=min(lowest,p.y);highest=max(highest,p.y)}
   note()
   const result={name,steps,air,firstAir,lowest,highest,end:trace.at(-1)}
   if(check&&!check(result))fail.push(name+' height/air issue')
   report.push(result)
 }
 const center=fullLine.filter(([,z])=>abs(z)<=7)
 foot('central aisle',center,r=>r.highest<5.57)
 for(const {kind,z,front,depth} of bays){
   const x=front-2.04
   // Follow each aisle from the trench and back. Waypoints are [right,
   // depth] looking into the dugout. No jumping or stepping onto cargo.
   function aisle(name,points){
     const path=points.map(([u,d])=>[front+d,z+u])
     foot(name+' '+z,[...path,...path.slice(0,-1).reverse()],r=>r.highest<5.15&&!r.air)
   }
   if(kind==='stores'||kind==='workshop')for(const u of [-.55,.55])aisle('service aisle '+u,[[u,-2.04],[u,depth-.7]])
   if(kind==='signals')aisle('left of radio table',[[-1.1,-2.04],[-1.1,.24],[-2,1.1],[-2,3.65],[0,3.65]])
   if(kind==='water')aisle('right of kitchen table',[[1.72,-2.04],[1.72,3.55],[0,3.55]])
   if(kind==='bunks')aisle('cot entrance',[[.3,-2.04],[.3,depth-.86]])
   const end=front+(kind==='signals'?1.04:kind==='water'?1.39:depth-.86)
   foot(kind+' '+z,[[x,z],[end,z],[x,z]],r=>r.highest<5.15&&!r.air)
   foot('drop from roof '+z,[[front+depth+2.16,z],[x+.27,z]],r=>r.air>0&&r.highest>7.39&&r.end[2]<-1.9)
   foot('roof '+z,[[front+depth+2.16,z],[front+.53,z],[front+depth+2.16,z]],r=>r.lowest>6.96&&r.highest>7.39&&r.air<3)
 }
 function crest(z){
   // Follow the dogleg at the flank itself. The peak drifts across
   // the bank, so sample the full crest instead of just its centre.
   const [x]=fullLine.find(row=>row[1]===z)
   let h=height(x-2.65,z)
   for(let i=0;i<=11;i++)h=max(h,height(x-(2.48+.04*i),z))
   return h-7
 }
 for(const z of firingGaps){
   const [x]=fullLine.find(row=>row[1]===z)
   foot('step '+z,[[x,z],[x-1.46,z]],r=>abs(r.end[2]+1.05)<.025&&!r.air)
   if(crest(z)>.06||max(crest(z-3),crest(z+3))<=.55)fail.push('cover at '+z)
 }
 // The slot passes a shot from the firing step. Both lips stop it.
 for(const [station,side] of [[-59,1],[-7,-1],[11,1],[78,-1]]){
   const [x]=fullLine.find(row=>row[1]===station),[u,v]=world(x-1.36,station+side*1.07)
   const origin=qa.state.player.root.position.clone(),out=origin.clone().set(0,0,1)
   const shot=y=>qa.range(origin.set(u,7+y,v),out,1.55)
   if(shot(.45)<1.54||shot(.195)>1||shot(.78)>1)fail.push('sight slot '+station)
 }
 for(const z of [-31,69,40.2])foot('walkout '+z,[[7.5,z],[-7.5,z]],r=>r.lowest>6.65&&r.air<5)

 for(const sign of [1,-1]){
   const march=sign>0?fullLine:fullLine.slice().reverse()
   foot('traverse '+sign,march,r=>r.lowest<5.58&&r.highest<7.35&&!r.air)
 }
 for(const z of [-82,-39,29,65,74]){
   const [x]=fullLine.find(row=>row[1]===z)
   for(const s of [1,-1])foot('drop '+z+' '+s,[[x+4.5*s,z],[x-.52*s,z]],r=>r.air>0&&r.lowest<5.65&&r.highest<7.94&&r.end[2]<-1.34)
 }
 // Pause on the seam, then leave it toward the plain or along the roof.
 // Positions measure across the trench from its centre at station z.
 for(const [z,start,target,rise=0] of [
   [-20,-1.34,2.05,.99], // Firing step to signals roof
   [-23,-4.1,-2.03],[-26,0,-2.03],[24,0,-2.03],
   // Like signals, the bank is above the jet ceiling from the trench floor.
   // Use the actual top tread opposite each entrance.
   [-69,-1.34,2.05,.99],[24,-1.34,2.05,.99]
 ]){
   qa.start(49)
   const {g,player}=qa.state,p=player.root.position,k=qa.keys
   const [line]=fullLine.find(row=>row[1]===z)
   const [x,v]=world(line+start,z),dir=Math.sign(target-start)
   const d=()=>1763.5-p.z-line
   p.set(x,qa.ground(x,v)+rise,v)
   g.grounded=true;g.floor=p.y;g.speedY=0;g.velocity.set(0,0,0)
   g.yaw=dir>0?0:PI;g.pitch=-.09;k.KeyW=false
   for(let i=0;i<5;i++)qa.movePlayer(dt)
   g.jumpQueue=.14
   let boosted=false
   for(let i=0;i<hz*2;i++){
     if(i===Math.round(hz*.375))g.jumpQueue=.14
     // Brake before touchdown to let the remaining air speed coast onto the lip.
     k.KeyW=dir*(target-d())>.25
     qa.movePlayer(dt)
     boosted||=g.jetTrail
     if(g.grounded)break
   }
   k.KeyW=false
   for(let i=0;i<hz/2;i++)qa.movePlayer(dt)
   const lip=d(),at=p.clone()
   let stable=g.grounded
   for(let i=0;i<hz/2;i++){qa.movePlayer(dt);stable&&=g.grounded}
   stable&&=at.distanceTo(p)<.01
   g.yaw=target>0?0:PI;k.KeyW=true
   for(let i=0;i<hz*.65;i++){qa.movePlayer(dt);stable&&=g.grounded}
   k.KeyW=false
   const name='jet landing '+z+' at '+target
   if(!boosted||!stable||at.y<6.95||abs(lip-target)>.24||abs(d())<abs(target)+2)fail.push(name+' '+clean(local(at))+' to '+clean(local(p)))
   report.push({name,boosted,stable,lip,end:local(p)})
 }

 // Test the former crossings independently of the current layout.
 // Include both edges since the broken span had a hole in the middle.
 for(const z of [-73,-42,-14,6,18,56,82]){
   const [x]=fullLine.find(row=>row[1]===z)
   foot('drop at former span '+z,[[x-4.5,z],[x+.52,z]],r=>r.air>0&&r.end[2]<-1.9)
   const origin=qa.state.player.root.position.clone(),up=origin.clone().set(0,1,0)
   for(const dx of [-1.4,0,1.4]){
     const [u,v]=world(x+dx,z)
     origin.set(u,qa.ground(u,v)+1.2,v)
     if(qa.range(origin,up,4)<4)fail.push('overhead obstacle at '+z+' offset '+dx)
   }
 }

 const key=code=>{for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))}
 qa.start(32)
 const {g}=qa.state,b=qa.bike.state,k=qa.keys
 const run=t=>{for(let i=0;i<Math.round(t*hz);i++)qa.movePlayer(dt)}
 run(.14);key('KeyE');run(.14);key('KeyE');run(2.5)
 if(!g.riding)throw Error('ride failed')
 function ride(name,waypoints,speed=11){
   const [[x,z],[u,v]]=waypoints,f=qa.ground
   const yaw=atan2(u-x,v-z),s=sin(yaw),c=cos(yaw)
   Object.assign(b,{x,z,yaw,speed,y:f(x,z),height:f(x,z),contact:null,steer:0,cool:0,
       fall:null,safe:null,previousSafe:null,impact:0,hold:false,splash:0,
       front:f(x+1.06*s,z+1.06*c),rear:f(x-1.06*s,z-1.06*c),
       left:f(x+.47*c,z-.47*s),right:f(x-.47*c,z+.47*s)})
   g.yaw=yaw+PI;g.pitch=-.15;g.viewTime=undefined
   let next=1,low=Infinity,high=-Infinity,slow=b.speed,trace=[],steps=0
   for(;next<waypoints.length&&steps<hz*92;steps++){
      const [u,v]=waypoints[next],x=u-b.x,z=v-b.z
      if(hypot(x,z)<(next===waypoints.length-1?1:4)){next++;continue}
      const angle=atan2(x,z)-b.yaw,turn=atan2(sin(angle),cos(angle))+.15*b.steer
      k.KeyA=turn>.035;k.KeyD=turn<-.035;k.KeyW=b.speed<speed
      qa.movePlayer(dt)
      if(b.fall||b.splash||b.contact||b.speed<3){
        fail.push(name+' failed '+JSON.stringify(clean({at:local(b),speed:b.speed,fall:!!b.fall,splash:!!b.splash,contact:!!b.contact})))
        break
      }
      if(abs(1763.5-b.z)<9){
         low=min(low,b.y);high=max(high,b.y);slow=min(slow,b.speed)
         if(steps%max(1,Math.round(hz/10))===0)trace.push(clean(local(b)))
      }
   }
   k.KeyW=k.KeyA=k.KeyD=false
   if(next<waypoints.length)fail.push(name+' missed finish')
   report.push({name,steps,low,high,slow,crossing:trace[Math.floor(trace.length/2)]})
 }
 const route=Array.from({length:45},(_,i)=>2011+2*i).map(s=>qa.onPlains(-s,qa.wash(s)))
 ride('bike forward',route)
 ride('bike return',route.reverse())
 qa.bridge.reset(true)
 const haul=Array.from({length:271},(_,i)=>1685+2*i).map(s=>qa.onPlains(-s,qa.wash(s)))
 ride('haul forward',haul)
 ride('haul return',haul.reverse())
 return clean({hz,report,fail})
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await browser.newPage({viewport:{width:720,height:405},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message.slice(0,320)))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
  await page.goto(pathToFileURL(join(__dirname,'test.html')).href,{timeout:90000})
  await page.waitForFunction(()=>window.ok&&window.qa,null,{timeout:90000})
  await page.evaluate(()=>{window.requestAnimationFrame=()=>{}})
  // The game sources use ES modules inside a CommonJS build.
  const {outputFiles}=require('esbuild').buildSync({entryPoints:[join(__dirname,'field-camp/plan.js')],bundle:true,write:false,format:'esm'})
  const {line,span,bays,firingGaps,cutHeight,campX,campZ}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
  // Check the full slope, including the doglegs, against travel's
  // planted grade limit. The inner revetment itself is vertical.
  const normal={set(x,y,z){if(Math.hypot(x,z)>1.17)throw Error('Steep spoil bank')}}
  for(let z=1-span;z<span;z+=.08)for(let d=2.11;d<5.1;d+=.1)cutHeight(campX+z,campZ-line(z)+d,normal)
  const fullLine=Array.from({length:span*2+3},(_,i)=>[line(i-span-1),i-span-1])
  for(const hz of [30,60,120]){
   const out=await page.evaluate(probes,{hz,fullLine,bays,firingGaps})
   if(process.env.DETAIL)console.log(JSON.stringify(out))
   else console.log(JSON.stringify({hz,checks:out.report.length,dropped:out.report.filter(r=>r.firstAir&&!r.name.startsWith('drop')),fail:out.fail}))
   if(out.fail.length)process.exitCode=1
  }
  if(errors.length){console.error(errors);process.exitCode=1}
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,1500));process.exitCode=1})
