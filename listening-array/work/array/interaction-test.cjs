// Run with node work/array/interaction-test.cjs after the debug build.
// Each fixture places Rose once. All travel, including changes of direction
// and attempts to push against obstacles, uses the normal movement controls.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function interactions(){
 const {PI,cos,sin,hypot,atan2,abs}=Math
 const results=[]
 for(const hz of [30,60,120]){
   let p,g,cam,name,frames=0,checks=0
   function check(ok,why){
     if(!ok)throw Error(name+' at '+hz+' Hz, '+why+' near '+p.toArray().map(x=>x.toFixed(3)).join(', '))
     checks++
   }
   function place(label,x,y,z){
     name=label
     qa.start(z>0?9:4)
     const state=qa.state
     p=state.player.root.position
     g=state.g
     cam=state.cam
     p.set(x,y,z)
     g.floor=y
     g.grounded=true
     g.speedY=0
     g.velocity.set(0,0,0)
   }
   function frame(yaw){
     g.yaw=yaw
     qa.movePlayer(1/hz)
     frames++
     check(Number.isFinite(p.x+p.y+p.z+cam.position.x+cam.position.y+cam.position.z),'nonfinite player or camera')
     check(p.y>1.9,'fell through floor')
   }
   function hold(key,yaw,seconds){
     qa.keys[key]=true
     for(let i=0;i<Math.round(seconds*hz);i++)frame(typeof yaw==='number'?yaw:yaw())
     qa.keys[key]=false
   }
   function walk(x,z,y){
     qa.keys.KeyW=true
     for(let i=0;hypot(p.x-x,p.z-z)>.19;i++){
       check(i<8*hz,'blocked on way to '+[x,z])
       frame(atan2(p.x-x,p.z-z))
     }
     qa.keys.KeyW=false
     check(abs(p.y-y)<.13,'expected floor '+y)
   }
   place('Cableway bypass',-10.45,4,-237)
   walk(-10.45,-244,6)
   walk(-10.45,-252,8)
   walk(-10.45,-244,6)
   walk(-10.45,-237,4)

   // The new sea cut runs from the west rock wall to the open reach
   // under the bridge. Both parapets must stop walk and boost attempts.
   for(const x of [-18,-14,-9]){
     place('Pump inlet '+x,x,4,-182)
     hold('KeyW',PI,.7)
     check(p.z<-180.5,'walked through parapet')
     g.jumpQueue=.14
     hold('KeyW',PI,1.36)
     check(p.z<-180.5&&g.grounded,'jumped out into pump inlet')
   }
   for(let x=-20;x<=7;x+=.25)for(let z=-179.5;z<=-177.25;z+=.25)
     check(qa.ground(x,z)===qa.waterAt(x,z)&&qa.waterAt(x,z)===-14,'cut blocked at '+x+','+z)
   for(let x=-20;x< -2;x+=.5)for(let z=-177;z<=-171.25;z+=.25)
     check(qa.ground(x,z)===-14,'old bank remains at '+x+','+z)
   // The extra rail and the short wall below it are both gone.
   for(const y of [5.14,4.25,1]){
     const cut=qa.range(p.clone().set(-9,y,-178),p.clone().set(1,0,0),6)
     check(cut>5.99,'stale wall over water at height '+y)
   }
   for(const x of [-19,-14,-8,-3.25]){
     place('Cliff rim '+x,x,qa.ground(x,-165),-165)
     qa.keys.KeyW=true
     for(let i=0;i<2*hz;i++){
       g.yaw=0
       if(i===hz)g.jumpQueue=.14
       qa.movePlayer(1/hz)
       check(qa.ground(p.x,p.z)>-12&&p.y>=-1,'walked off cliff')
     }
     qa.keys.KeyW=false
     check(g.grounded&&p.z< -166&&abs(p.y-qa.ground(p.x,p.z))<.05,'rim support')
   }
   for(const z of [-172,-175,-178]){
     place('Bridge edge '+z,.5,4,z)
     hold('KeyW',PI/2,.6)
     g.jumpQueue=.14
     hold('KeyW',PI/2,1.4)
     check(p.x>-1.9&&p.x<-.6&&g.grounded,'unprotected bridge edge')
   }
   check(qa.ground(2.1,-182)<-12,'bridge channel filled')
   place('Last Tap gallery',-9,4,-209.35)
   walk(-20.84,-209.35,9)
   walk(-20.84,-204,9.42)
   walk(-20.84,-198.5,9.42)
   hold('KeyW',PI/2,.75)
   check(p.x>-21.58&&p.x< -21.19,'turbine collision')
   const ray=(y,z)=>qa.range(p.clone().set(-18,y,z),p.clone().set(-1,0,0),7)
   check(abs(ray(16.02,-198.5)-3.18)<.02,'wheel hub')
   check(abs(ray(22.68,-198.5)-3.86)<.02,'wheel rim')
   qa.animate(0,cam,qa.doors)
   check(abs(ray(20,-198.74)-4.236)<.02,'wheel spoke')
   qa.animate(1,cam,qa.doors)
   check(ray(20,-198.74)>6.9,'wheel spoke did not clear')
   qa.animate(24,cam,qa.doors)
   check(abs(ray(20,-198.74)-4.236)<.02,'wheel missed its full turn')
   walk(-20.84,-190.7,9.42)
   walk(-20.84,-198.5,9.42)
   walk(-20.84,-209.35,9)
   // Follow the landing around the fan, cross the threshold, and use
   // the same ladder in both directions without resetting Rose.
   walk(-25.82,-209.35,9)
   walk(-25.82,-203.65,9)
   // Both sides of the channel and the unobstructed pipe crown.
   walk(-29.98,-203.65,9)
   walk(-29.98,-193.54,9)
   walk(-31.29,-193.54,9)
   walk(-31.29,-203.65,9)
   walk(-30.635,-203.65,9)
   walk(-30.635,-193.54,9)
   walk(-30.635,-203.65,9)
   walk(-28.19,-203.65,9)
   walk(-28.19,-205.38,9)
   function climbTap(y){
     qa.keys.KeyE=true
     frame(0)
     check(g.ladder,'missed pump ladder')
     for(let i=0;g.ladder&&i<hz*8;i++)frame(0)
     qa.keys.KeyE=false
     for(let i=0;i<8;i++)frame(0)
     check(!g.ladder&&g.grounded&&abs(p.y-y)<.03,'bad ladder exit')
   }
   climbTap(18.45)
   const paneRay=(j,h,padded=false)=>qa.range(p.clone().set(-29.57+1.3575*j,19.54+h,-212.6),
     p.clone().set(0,0,-1),3,padded)
   check(paneRay(4.5,1.5)>2.9,'shot blocked by missing pane')
   check(paneRay(4.5,1.5,true)<1.55,'camera left booth')
   check(paneRay(4,1.5)<1.6&&paneRay(3.5,1.5)<1.6,'missing mullion or intact pane')
   walk(-27.23,-209.2,18.45)
   walk(-27.23,-210.78,18.45)
   walk(-23.71,-210.78,18.45)
   walk(-23.71,-208.45,18.45)
   walk(-27.23,-208.45,18.45)
   walk(-28.19,-207.25,18.45)
   climbTap(9)
   walk(-28.19,-203.65,9)
   walk(-25.82,-203.65,9)
   walk(-25.82,-209.35,9)
   walk(-9,-209.35,4)
   place('Cableway shelters',26,4,-222)
   walk(26,-193,4)
   walk(26,-222,4)

   place('East overlook rail',36,8,-242.1)
   hold('KeyW',-PI/2,2)
   // The old invisible world boundary would stop Rose past 43.5.
   check(p.x>43.2&&p.x<43.44&&abs(p.y-8)<.04,'did not stop at the rail')
   // The span under the waiting room is clear all the way to the wall.
   for(const x of [6,9.5,11.8]){
     place('Laundry walk '+x,x,8,-242.1)
     walk(x,-247.1,8)
     walk(x,-242.1,8)
   }

   // Cover each radial aisle at 60 Hz, plus a diagonal and both gallery
   // stairs at the lower and upper rates. Both ends of the axis are tunnels.
   const stairs=hz===60?Array.from({length:15},(_,i)=>i+1).filter(i=>i!==8):[1,4,12]
   for(const i of stairs){
     const a=i*PI/8,x=sin(a),z=-cos(a)
     place('Stadium stair '+i,60*x,2.6,224+60*z)
     walk(84*x,224+84*z,17.18)
     walk(60*x,224+60*z,2.6)
   }
   for(const side of [-1,1]){
     place('Stadium tunnel '+side,0,2.6,224+60*side)
     walk(0,224+84*side,2.6)
     walk(0,224+60*side,2.6)
   }
   const radius=()=>hypot(p.x,p.z-224)
   const inward=()=>atan2(p.x,p.z-224)
   // Start in the east stairs, strafe into the row, push against each
   // seat back, then strafe back out. The two wider terraces stay clear.
   for(const r of [64.15,68.29,72.43,76.57,80.71]){
     const row=r!==68.29&&r!==76.57
     const y=qa.ground(r,224)
     place((row?'Seat lane ':'Cross aisle ')+r,r,y,224)
     hold('KeyA',inward,2.1)
     check(p.z>230&&abs(radius()-r)<.22,'could not strafe into lane')
     if(row){
       for(const key of ['KeyW','KeyS']){
         hold(key,inward,.85)
         check(abs(radius()-r)<.22&&abs(p.y-y)<.19,'walked across a seat back with '+key)
       }
     }
     hold('KeyD',inward,2.1)
     check(abs(p.z-224)<.65&&abs(radius()-r)<.32,'could not strafe back to stairs')
   }
   results.push({hz,stairs:stairs.length,checks,frames})
 }
 return results
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,
   args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message.slice(0,320)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   const results=await page.evaluate(interactions)
   assert.equal(results.length,3)
   assert.deepEqual(errors,[])
   console.table(results)
 }finally{await browser.close()}
})().catch(error=>{console.error(error.stack.slice(0,900));process.exitCode=1})
