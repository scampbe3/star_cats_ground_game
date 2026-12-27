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
   check(abs(ray(20,-198.74)-3.8)<.02,'wheel spoke')
   walk(-20.84,-190.7,9.42)
   walk(-20.84,-198.5,9.42)
   walk(-20.84,-209.35,9)
   walk(-9,-209.35,4)
   place('Cableway shelters',26,4,-222)
   walk(26,-193,4)
   walk(26,-222,4)

   place('East overlook rail',36,8,-242.1)
   hold('KeyW',-PI/2,2)
   // The old invisible world boundary would stop Rose past 43.5.
   check(p.x>43.2&&p.x<43.44&&abs(p.y-8)<.04,'did not stop at the rail')
   place('Conductor, south approach',9.5,8,-242.1)
   hold('KeyW',0,1.2)
   check(p.z> -245.28&&p.z< -245,'crossed or stopped short of the sagging conductor')
   place('Conductor, north approach',9.5,8,-247.35)
   hold('KeyW',PI,1)
   check(p.z> -246.2&&p.z< -245.86,'reverse conductor collision')
   place('Conductor, raised end',6,8,-242.1)
   walk(6,-247.1,8)
   walk(6,-242.1,8)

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
