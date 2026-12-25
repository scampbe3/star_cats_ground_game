// Walk and sprint from Cableway Court to the point, then retrace the
// cliff walk. Test both branches of the viaduct in both directions.
const {chromium}=require('playwright-core'),path=require('node:path')
const {pathToFileURL}=require('node:url')
function route({centres,spans}){
 const {hypot,atan2,abs,min}=Math,results=[]
 for(const hz of [30,60,120])for(const sprint of [false,true]){
  qa.start(14)
  const {player,g,cam}=qa.state,p=player.root.position,keys=qa.keys
  const speed=sprint?'sprint':'walk'
  let frames=0,low=8,stairs=new Set()
  function expect(ok,msg){
   if(!ok)throw Error(hz+'Hz '+speed+' '+msg+' at '+p.toArray().map(v=>v.toFixed(3)).join(' '))
  }
  function tick(){
   const x=p.x,y=p.y,z=p.z
   qa.movePlayer(1/hz);frames++
   expect(Number.isFinite(p.x+p.y+p.z+cam.position.x+cam.position.y+cam.position.z),'nonfinite pose')
   expect(g.grounded&&abs(g.floor-p.y)<.01,'lost footing')
   expect(p.y> -14.9,'entered deep water')
   expect(hypot(x-p.x,z-p.z)<7.26/hz&&abs(y-p.y)<.32,'position snapped')
   if(p.z< -268.1&&p.z> -306&&p.x<140)expect(abs(p.y-qa.ground(p.x,p.z))<.005,'off trail surface')
   if(p.z< -258&&p.z> -268)stairs.add(Math.round(5*(p.y-4)))
   if(keys.KeyW)expect(g.sprinting===sprint,'wrong gait')
   low=min(low,p.y)
  }
  function go(x,z){
   keys.KeyW=true;keys.ShiftLeft=sprint
   for(let i=0;hypot(p.x-x,p.z-z)>.29;i++){
    expect(i<hz*4,'blocked heading to '+[x,z])
    g.yaw=atan2(p.x-x,p.z-z)
    tick()
   }
  }
  function rest(){
   keys.KeyW=keys.ShiftLeft=false
   for(let i=0;i<.35*hz||sprint&&g.stamina<99.9;i++){
    expect(i<hz*8,'stamina did not recover')
    tick()
   }
  }
  function trail(dir){
   for(let s=dir>0?1:164;s>=0&&s<=165;s+=dir){
    go(s-20,centres[s])
    if(sprint&&s%25===0)rest()
   }
   expect(low< -13,'missed low bench')
  }
  function flight(){
   for(let tread=1;tread<=20;tread++)expect(stairs.has(tread),'missed tread '+tread)
   stairs.clear()
  }
  expect(abs(p.y-8)<.01,'wrong starting deck')
  go(-20,-256.8);go(-20,-258);go(-20,-268);go(-20,-274)
  expect(abs(p.y-4)<.1,'missing dry landing below steps')
  flight()
  if(sprint)rest()
  trail(1);rest()
  expect(p.y>2.95&&abs(p.x-145)<.46,'missed solar kitchen')
  keys.ShiftLeft=false
  function move(x,z){
    keys.KeyW=true
    for(let j=0;hypot(p.x-x,p.z-z)>.21;j++){
       expect(j<4*hz,'blocked moving to '+[x,z])
       g.yaw=atan2(p.x-x,p.z-z)
       qa.movePlayer(1/hz)
    }
    keys.KeyW=false
    for(let i=0;i<hz*.41;i++)qa.movePlayer(1/hz)
  }
  move(145,-317)
  expect(abs(p.y)<.05,'missed bridge')
  for(const id of [0,7]){
    const [x,a,b,y,w]=spans[id]
    for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){
      expect(qa.ground(x+w*(i/20-.5),-a-(b-a)*j/20)<y-.03,'terrain through abutment '+id)
    }
  }
  // A pair of safe edge positions (x, distance north) for each jump.
  // Walk to the takeoff and aim through the other point, including the
  // lateral leap from the broken low pier to the next deck.
  const lower=[
    [0,1,143.46,323.35,142.31,327.35],
    [1,2,140.67,331,139.47,334.67],
    [2,3,139.69,336.9,142.93,339.2],
    [3,4,144.54,340.84,145.29,344.95]
  ]
  const high=[
    [0,8,147.52,323.52,148.38,328.17],
    [8,9,149.52,332,150.69,336.5],
    [9,4,150.58,339.93,148.08,344.95]
  ]
  const beam=[
    [4,5,148.12,348.94,149.28,352.4],
    [5,6,149.06,358.41,145.36,361.25],
    [6,7,144.73,365.44,144.73,370.56]
  ]
  let jumps=0,runningJumps=0,edge=Infinity
  function margin(id){
    const [x,a,b,y,w,dx,dz]=spans[id]
    const surface=y+dx*(p.x-x)+dz*(p.z+(a+b)/2)
    return g.grounded&&abs(p.y-surface)<.01?min(w/2-abs(p.x-x),-p.z-a,b+p.z):-1
  }
  function cross(branch,reverse){
    const legs=branch.concat(beam)
    if(reverse)legs.reverse()
    for(const leg of legs){
      const [u,v,x1,z1,x2,z2]=leg
      const [from,to,x,d,X,D]=reverse?[v,u,x2,z2,x1,z1]:leg
      const gap=hypot(X-x,D-d),dx=(X-x)/gap,dz=(D-d)/gap
      const run=from===4&&to===9
      const label=from+' → '+to
      move(x-(run?1.24*dx:0),-d+(run?1.24*dz:0))
      g.yaw=atan2(p.x-X,p.z+D)
      keys.KeyW=true
      if(run){
        keys.ShiftLeft=true
        for(let j=0;hypot(X-p.x,D+p.z)>gap+.1;j++){
          expect(j<hz,'blocked on run-up '+label)
          qa.movePlayer(1/hz)
        }
        expect(g.sprinting,'no sprint '+label)
        runningJumps++
      }
      expect(margin(from)>.15,'bad takeoff '+label)
      g.jumpQueue=.14
      for(let j=0;j<2*hz;j++){
        if(j===Math.round(.4*hz))g.jumpQueue=.14
        if((p.x-X)*dx-(p.z+D)*dz>.24)keys.KeyW=false
        qa.movePlayer(1/hz)
        keys.ShiftLeft=false
        if(!j)expect(g.leap&&g.airCarry===run,'bad launch '+label)
        if(g.grounded)break
      }
      expect(margin(to)>.15,'missed landing '+label)
      edge=min(edge,margin(to))
      keys.KeyW=false
      for(let j=0;j<hz*.64;j++)qa.movePlayer(1/hz)
      expect(margin(to)>.15,'slid off landing '+label)
      if(to!==0&&to!==7){
        const [x,a,b,y]=spans[to],safe=g.reefSafe
        expect(safe&&hypot(safe[0]-x,safe[1]-y,safe[2]+(a+b)/2)<.005,'missed recovery point '+label)
      }
      jumps++
    }
  }
  for(const branch of [lower,high]){
    cross(branch,false)
    move(145,-380)
    cross(branch,true)
    move(145,-318)
  }
  move(145,-303)
  low=8
  trail(-1)
  go(-20,-258);go(-20,-256.8);flight()
  go(-11.85,-254);rest()
  expect(abs(p.y-8)<.01,'failed to return to terrace')
  results.push({hz,speed,frames,clearance:+(low+14).toFixed(2),jumps,runningJumps,minLanding:+edge.toFixed(2)})
 }
 return results
}
// Sample the actual triangles looking into the cut from the stairwell.
// A missing return used to expose the ocean through the back of this grid.
function bluffEdge(centres){
 const {scene}=qa.state
 const data=scene.getObjectByName('Headlands • Cracked Cove').geometry.attributes.position.array
 const face=[]
 for(let i=0;i<data.length;i+=9){
   if(data[i]<-30||data[i]>-6||Math.abs(data[i+2]+268)>.31)continue
   if(Math.abs(data[i+5]+268)>.31||Math.abs(data[i+8]+268)>.31)continue
   face.push(data.slice(i,i+9))
 }
 let samples=0
 for(let x=-24.9;x< -10.2;x+=.28){
   const h=qa.ground(x,-268)
   for(let y=-13.92;y<h-.01;y+=.27){
     if(!face.some(([X,Y,,a,b,,c,d])=>{
       const det=(a-X)*(d-Y)-(b-Y)*(c-X)
       const u=((x-X)*(d-Y)-(y-Y)*(c-X))/det,v=((y-Y)*(a-X)-(x-X)*(b-Y))/det
       return u>=-1e-6&&v>=-1e-6&&u+v<=1.000001
     }))throw Error('Open cliff at '+[x,y])
     samples++
   }
 }
 const log=[]
 for(const hz of [30,60,120]){
   // Land on the crest of each rock beside the stair and on the sea side.
   for(const [x,y,z] of [[-13,4.207,-267.36],[-23.99,3.95,-268.99],[-24.65,3.63,-273.34],[-11.06,1.98,-278.99]]){
     qa.start(14)
     const {player,g}=qa.state,p=player.root.position
     p.set(x,y+1.3,z);g.grounded=false;g.speedY=0
     for(let i=0;i<hz;i++)qa.movePlayer(1/hz)
     if(!g.grounded||Math.abs(p.y-y)>.04)throw Error('Missed limestone at '+[x,y,z]+' got '+p.toArray())
   }
   for(const run of [false,true])for(const [from,to,d] of [[32,38,3.53],[94,109,10]]){
     qa.start(14)
     const {g,player}=qa.state,p=player.root.position,z=centres[from+20]+d
     g.floor=qa.ground(from,z);p.set(from,g.floor,z)
     qa.keys.ShiftLeft=run;qa.keys.KeyW=true
     for(let x=from+1;x<=to;x++)for(let i=0;p.x<x-.18;i++){
       g.yaw=Math.atan2(p.x-x,p.z-centres[x+20]-d)
       qa.movePlayer(1/hz)
       if(i>hz*1.5||!g.grounded)throw Error('Obstructed meadow or pine gap at '+p.toArray())
     }
   }
   log.push({hz,samples,crests:4,pine:true,meadow:true})
 }
 return log
}
// Approach the flagstones by way of both western shoulders. Also check
// the crossfall of every sloping rock above the surf and the joins along
// the coast. Start each leg with a drop onto the actual collision surface.
function rockWalks(centres){
 const lines=[
   [-25.7,-273.9,-20,-273.9],[-25.5,-275.72,-21,-275.72],
   [-25.72,-270.44,-21,-270.44],[-25.6,-268.82,-21,-268.82],
   [-24.03,-274.9,-24.03,-267.57],[-25.35,-272,-25.35,-267.83],
   [-25.4,-274,-23.65,-268.48],[-23.89,-268.97,-20,-272],
   [23,-285.52,38,-285.52],[23,-286.33,38,-286.33],
   [10,centres[30]+3,14,centres[34]+3]
 ]
 for(const x of [14,16,19,22,24,26,28,29,30,31,33,35,37,39]){
   const z=centres[x+20]
   lines.push([x,Math.max(x>24?-286.75:-289,z-5.39),x,z-.32])
 }
 const log=[]
 for(const hz of [30,60,120])for(const run of [false,true]){
   let frames=0
   for(const [a,b,c,d] of lines)for(const back of [false,true]){
     qa.start(14)
     const {g,player}=qa.state,p=player.root.position
     const [x,z,X,Z]=back?[c,d,a,b]:[a,b,c,d]
     const dist=Math.hypot(X-x,Z-z),dt=1/hz
     p.set(x,x<0?5.7:qa.ground(x,z)+2,z);g.grounded=false;g.speedY=0
     for(let i=0;i<.75*hz;i++)qa.movePlayer(dt)
     const fail=why=>{throw Error(why+' on '+[x,z,X,Z]+' at '+p.toArray())}
     if(!g.grounded||Math.hypot(x-p.x,z-p.z)>.05||x<0&&p.y<3.15)fail('Missed crown')
     qa.keys.KeyW=true;qa.keys.ShiftLeft=run
     for(let i=0;Math.hypot(X-p.x,Z-p.z)>.17;i++){
       if(i>hz*(dist/3+1))fail('Blocked')
       g.yaw=Math.atan2(p.x-X,p.z-Z)
       const y=p.y
       qa.movePlayer(dt);frames++
       if(!g.grounded||Math.abs(p.y-y)>.37||x<0&&p.y<3.15)fail('Lost surface')
     }
   }
   log.push({hz,run,crossings:2*lines.length,frames})
 }
 return log
}
// The jump routes clear the crowns. Drop directly between the slabs to
// exercise the lower surfaces, then walk uphill across a change in slope.
function arches(){
 const results=[]
 for(const hz of [30,60,120]){
   function drop(x,y,z){
     qa.start(14)
     const {player,g}=qa.state,p=player.root.position
     p.set(x,y+1.1,z)
     g.grounded=false;g.speedY=0
     for(let j=0;j<hz*.65;j++)qa.movePlayer(1/hz)
     if(!g.grounded||Math.hypot(p.x-x,p.y-y,p.z-z)>.012)throw Error('Rib missed at '+[x,y,z]+' got '+p.toArray())
     return p
   }
   drop(140.3,-2.5875,-332.25)
   drop(145,-.91,-343)
   drop(146,-1.9,-360)
   const p=drop(150.19,1.19-.71*.7/3,-333.3),{g}=qa.state
   g.yaw=-Math.atan(.28);qa.keys.KeyW=true
   for(let j=0;p.z> -334.82;j++){
     if(j>=hz)throw Error('Blocked on east arch')
     qa.movePlayer(1/hz)
     const h=1.19+(-p.z-334)*(p.z> -334?.71:.39)/3
     if(!g.grounded||Math.abs(p.y-h)>.01)throw Error('Lost arch surface at '+p.toArray())
   }
   qa.keys.KeyW=false
   // Padded chase ray and an unpadded shot into the same side wall,
   // then through empty space below the soffit.
   const ray=(y,pad)=>qa.range(p.clone().set(154,y,-334),p.clone().set(-1,0,0),7,pad)
   const camera=ray(0,true),shot=ray(0,false)
   if(Math.abs(camera-2.4)>.1||Math.abs(shot-2.57)>.1||ray(-2,true)<6.99)
     throw Error('East arch ray distances '+[camera,shot,ray(-2,true)])
   const side=p.clone().set(151.54,-.24,-334)
   qa.collide(side,.38,side.y,false,false,151.85,-334)
   if(Math.abs(side.x-151.9)>.1)throw Error('East arch side contact '+side.toArray())
   // Having missed an upper slab, Rose can still jump back into the route.
   qa.keys.KeyW=true;g.jumpQueue=.14
   for(let j=0;j<2*hz;j++){
     if(j===Math.round(.4*hz))g.jumpQueue=.14
     if(p.z< -337.3)qa.keys.KeyW=false
     qa.movePlayer(1/hz)
     if(g.grounded)break
   }
   qa.keys.KeyW=false
   qa.movePlayer(1/hz)
   if(!g.grounded||p.y<2.35||g.reefSafe?.[0]!==151.25)throw Error('Cannot rejoin upper route from east arch')
   results.push({hz,drops:4,walk:true,rejoined:true,side:+side.x.toFixed(3),camera:+camera.toFixed(3),shot:+shot.toFixed(3)})
 }
 return results
}
;(async()=>{
 // Load the same ES module as the game, without writing a separate bundle.
 const plan=require('esbuild').buildSync({entryPoints:[path.join(__dirname,'bluff-plan.js')],bundle:true,write:false,format:'esm'}).outputFiles[0]
 const {pathAt,spans}=await import('data:text/javascript;base64,'+Buffer.from(plan.contents).toString('base64'))
 const centres=Array.from({length:166},(_,s)=>pathAt(s-20))
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.join(__dirname,'test.html')).href+'?mute=1')
  await page.waitForFunction(()=>window.ok&&window.qa)
  console.table(await page.evaluate(route,{centres,spans}))
  console.table(await page.evaluate(arches))
  console.table(await page.evaluate(bluffEdge,centres))
  console.table(await page.evaluate(rockWalks,centres))
  if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})
