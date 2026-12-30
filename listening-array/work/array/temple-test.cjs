// End-to-end traversal on the offline Listening Array debug build.
// Exercise the real menu start, E handler, simulation, scene and camera.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
async function journey(){
 const {abs,hypot,atan2,PI}=Math,cover=document.getElementById('passage'),hint=document.getElementById('ladder')
 const data=[]
 const key=(code='KeyE')=>{
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   window.dispatchEvent(new KeyboardEvent('keyup',{code}))
 }
 for(const hz of [30,60,120]){
   document.getElementById('grotto').click()
   const {player,g,scene}=qa.state,p=player.root.position,field=qa.eq
   const scan=scene.getObjectByName('Crosscut · threshold scan'),entry=scene.getObjectByName('Crosscut · entry passage')
   const check=(ok,msg)=>{if(!ok)throw Error(hz+' Hz '+msg+' at '+p.toArray().join(', '))}
   const tick=(seconds=1/hz)=>{for(let i=0;i<Math.round(seconds*hz);i++)qa.movePlayer(1/hz)}
   const walk=(x,z,y)=>{
     qa.keys.KeyW=true
     for(let i=0;hypot(x-p.x,z-p.z)>.223&&i<8*hz;i++){g.yaw=atan2(p.x-x,p.z-z);tick()}
     qa.keys.KeyW=false;tick(.31)
     check(hypot(x-p.x,z-p.z)<.43&&abs(p.y-y)<.06&&g.grounded,'walking to '+[x,z,y])
   }
   qa.keys.KeyW=true;tick(11);qa.keys.KeyW=false;tick(.26)
   check(!qa.passage.busy&&!entry.visible&&!scan.children.some(o=>o.visible)&&hint.textContent.includes('enter temple'),'idle gate')
   key('Digit1')
   const selected=g.primary
   key()
   check(qa.passage.busy,'interaction')
   let beam=false,slide=false,through=false,dark=false,fade=false,swaps=0,last=0,top=0
   for(let i=0;i<8*hz&&qa.passage.busy;i++){
     if(i===hz){key();key('KeyF');key('Digit1')}
     tick()
     if(i%Math.max(1,hz/10)===0&&!qa.state.interior){
       qa.animate(g.time,qa.state.cam,qa.doors,false,p)
       const lit=scan.children.some(o=>o.visible)
       if(lit){
         check(!entry.visible,'scanner before opening')
         if(!top)top=scan.position.y
         if(scan.position.y<top-1.3)beam=true
       }
       if(entry.visible){check(beam,'complete scan');slide=true}
     }
     const alpha=+cover.style.opacity
     if(p.z> -670.5&&p.z< -662)through=true
     if(alpha===1&&!qa.state.interior)dark=true
     if(qa.state.interior&&swaps===0){
       check(dark&&through&&alpha===1&&last===1,'switch only between fully black frames')
       swaps++
     }
     if(swaps&&alpha>0&&alpha<1)fade=true
     last=alpha
   }
   const hub=qa.state.interior
   check(beam&&slide&&fade&&swaps===1&&!last&&!qa.passage.busy,'complete transition')
   check(hub&&qa.state.scene!==scene&&qa.eq!==field&&p.y===1.34&&g.primary===selected,'local space and loadout')
   const {front,ramp,gatePos}=hub.plan
   check(hypot(p.x,p.z)>28&&p.z>front[1][1]+2.5,'tree setback')
   check(abs(gatePos.x-(front[4][0]+front[5][0])/2)<.001&&gatePos.z===front[4][1]-.5,'entry centered on balcony wall')
   check(abs(p.x-gatePos.x)<.001,'arrival aligned with the gate')
   check(abs(front[3][0]-front[0][0]-29.2)<.01&&front[4][1]===front[5][1]&&front[5][0]<-16,'fixed lip, flush gate wall and widened return')
   for(const x of [0,.5,1,1.5,2]){
     const [a,b]=x<front[1][0]?front:front.slice(1)
     const lip=a[1]+(x-a[0])*(b[1]-a[1])/(b[0]-a[0])
     check(qa.ground(x,lip-.1)===0&&qa.ground(x,lip+.1)===1.34,'solid floor at entry lip')
   }
   check(!qa.nearby(p).length&&qa.waterAt(p.x,p.z)<-29&&qa.ground(-7,-21)===-29&&qa.ground(-25.5,1.8)===-29,'open pits')
   if(hz===60)qa.drawWorld()
   const v=(...args)=>p.clone().set(...args)
   // Probe the three passages two metres beyond their sills, in each wall's local axes.
   const profiles=[[3.62,1.25/3.26],[3.19,.87/2.51],[3.74,.87/2.85]]
   check(hub.plan.doorways.length===profiles.length,'three temple passages')
   for(const [i,{a,b,t,w,h,y}] of hub.plan.doorways.entries()){
     const [span,slope]=profiles[i],L=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L
     const x=a[0]+t*dx+2*dz,z=a[1]+t*dz-2*dx,inside=v(x,y+1,z)
     check(abs(h-3.5)<.001&&abs(w-2*h*slope-span)<.001,'matching headers and original jamb angle')
     check(qa.ground(x,z)===y&&abs(qa.range(inside,v(0,1,0))-(h-1))<.001,'passage headroom')
     for(const s of [-1,1]){
       check(abs(qa.range(inside,v(s*dx,0,s*dz))-(w/2-1.93*slope-.14))<.001,'passage side clearance')
     }
   }
   // The switchback rises over an open shaft. Check the broad walk at
   // several points around the bend, plus the void next to the landing.
   for(const a of [-.59,-.3,0,.3,.59]){
     const dx=Math.cos(a),dz=Math.sin(a)
     check(qa.ground(18*dx,18*dz)===0&&qa.ground(20*dx,20*dz)===-29,'east walk and shaft')
   }
   for(const [x,z] of [[24,-3],[26,0],[21,10]]){
     check(qa.ground(x,z)===-29&&qa.range(v(x,3,z),v(0,-1,0),10)===10,'open drop past the switchback')
   }
   check(abs(qa.range(v(0,1.5,6),v(0,0,-1))-5.26)<.02,'tree contact')
   const {inner,outer,y:base}=hub.plan.tier
   check(base<-.4&&hub.tree.position.y===base&&qa.ground(0,0)===base,'lowered tree and roots')
   for(let i=0;i<16;i++){
     const a=i*PI/8,dx=Math.cos(a),dz=Math.sin(a)
     for(const f of [-.25,0,.25,.5,.75,1,1.25]){
       const r=inner+f*(outer-inner),h=base*(1-Math.max(0,Math.min(1,f)))
       const x=dx*r,z=dz*r
       check(abs(qa.ground(x,z)-h)<.001,'tier and splayed rim')
       check(abs(qa.range(v(x,2,z),v(0,-1,0))-(2-h))<.001,'surface impact on tier')
     }
     const rr=(inner+outer)/2
     check(abs(qa.range(v(5*dx,base/2,5*dz),v(dx,0,dz))-(rr-5))<.001,'horizontal rim impact')
   }
   check(abs(qa.range(v(-7,5,-21),v(0,0,-1))-14.672)<.03,'chasm wall')
   check(abs(qa.range(v(0,5,6),v(0,1,0))-12.98)<.03,'raised ceiling')
   // Probe both sides of the joint, including the approach to the flat turn.
   const [low,high]=ramp, [x,z]=high.pts[2], [u,w]=high.pts[3]
   for(const f of [.02,.5,.98]){
     const [a,b]=low.pts[0].map((p,i)=>p+(low.pts[3][i]-p)*f)
     check(qa.ground(a-.05,b-.05)===0&&abs(qa.ground(a+.05,b+.05)-low.height(a+.05,b+.05))<.001,'full switchback approach')
   }
   check(hypot(low.pts[1][0]-x,low.pts[1][1]-z)<1e-6,'shared switchback corner')
   for(const f of [.01,.25,.5,.75,.99]){
     for(const [deck,side] of [[low,-1],[high,1]]){
       const a=x+(u-x)*f+side*.01,b=z+(w-z)*f-side*.01
       check(abs(qa.ground(a,b)-deck.height(a,b))<.001,'continuous switchback surface')
     }
   }
   // Check the full usable width of each descent, including both level seams.
   for(const deck of ramp.slice(4,6)){
     const [a,b,,d]=deck.pts
     for(const along of [0,.001,.5,.999,1]){
       for(const across of [.08,.5,.92]){
         const [x,z]=a.map((v,i)=>v+(b[i]-v)*across+(d[i]-v)*along)
         check(abs(qa.ground(x,z)-deck.height(x,z))<.001,'lower ramp support')
       }
     }
   }
   check(qa.eq.deploy(),'turret on entry deck')
   tick(1.2)
   check(abs(qa.eq.turret.root.position.y-1.34)<.02,'turret support')
   qa.keys.KeyW=true;tick(1.72);qa.keys.KeyW=false;tick(.33)
   check(g.grounded&&abs(p.y)<.005&&p.z<22,'default heading lands on the dais')
   walk(3,14,0);walk(3,8,base);walk(6,0,base)
   walk(14,0,0);walk(8,-13,0)
   const route=[
     [14.88,-18.26,0],[15.82,-17.29,0],[25.83,-7.01,2.1],[26.98,-5.83,2.1],
     [30.24,-9,2.1],[29.09,-10.18,2.1],[21.42,-18.06,4.2],[21.22,-20.24,4.2]
   ]
   for(const step of route)walk(...step)
   walk(24.51,-23.45,4.2)
   for(const step of route.reverse())walk(...step)
   walk(6.65,-11.1,0);walk(-12.1,-10.56,0);walk(-22.57,-14.2,0);walk(-27.7,-16.87,0)
   walk(-14,-9,0);walk(-10,9,0)
   // Approach from the tree, take the single turn, enter the lower passage and return.
   const descent=[[-7.5,17.21,0],[-11.9,17.21,0],[-16.19,17.21,-1.3],[-21.48,17.21,-2.6],
     [-24.6,21.16,-3.9],[-27.35,24.63,-5.2],[-30.07,28.08,-5.2]]
   for(const step of descent)walk(...step)
   check(!hint.textContent.includes('Return'),'lower passage distinct from summit gate')
   for(const step of descent.reverse())walk(...step)
   walk(-10,9.5,0);walk(-17.38,-9.37,0);g.yaw=PI;qa.keys.KeyW=true;tick(3.6)
   check(g.grounded&&qa.state.interior===hub&&abs(p.y-1.34)<.001&&!qa.passage.busy,'chasm recovery')
   qa.keys.KeyW=false;tick(.3)
   walk(10,19,0);walk(13.7,11,0);walk(16.4,0,0)
   g.yaw=-PI/2;qa.keys.KeyW=true
   for(let i=0;i<2*hz&&p.y> -2;i++)tick()
   check(p.x>18&&!g.grounded&&p.y<=-2,'fall off the east walk')
   qa.keys.KeyW=false;tick(2.6)
   check(g.grounded&&qa.state.interior===hub&&abs(p.y-1.34)<.001&&!qa.passage.busy,'switchback shaft recovery')
   walk(10,19,0);walk(1.7,21.9,0)
   g.yaw=PI;qa.keys.KeyW=true;tick(.8);qa.keys.KeyW=false;tick(.2)
   check(g.canClimb&&hint.textContent.includes('Climb'),'entry lip')
   key();tick(1.3)
   check(g.grounded&&abs(p.y-1.34)<.005,'climb onto balcony')
   walk(14.4,43,1.34)
   check(!hint.textContent.includes('Return'),'old gate position has no prompt')
   walk(gatePos.x,43,1.34)
   check(hint.textContent.includes('Return'),'return through centered entry')
   key();tick(1.3)
   check(qa.state.scene===scene&&qa.eq===field&&!qa.state.interior&&!qa.passage.busy&&abs(p.y-84.075)<.01&&!qa.eq.turret,'summit restored')
   qa.animate(g.time,qa.state.cam,qa.doors,false,p)
   check(!entry.visible&&!scan.children.some(o=>o.visible),'gate resealed')
   key();tick(1.5);check(qa.passage.busy,'second visit')
   qa.start(0)
   check(!qa.passage.busy&&+cover.style.opacity===0&&!qa.state.interior,'restart resets gate')
   data.push(hz)
 }
 return data
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({offline:true,viewport:{width:960,height:540}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
   await page.goto(pathToFileURL(path.resolve(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa,null,{timeout:90000})
   console.log('Crosscut round trips (Hz)',await page.evaluate(journey))
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
