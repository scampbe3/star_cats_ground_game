// Run node work/array/west-test.cjs after rebuilding the test page.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function testWestWall(){
 const traces=[]
 const p=qa.state.player.root.position
 function check(ok,why){
   if(!ok)throw Error(why+' at ('+p.toArray().map(x=>x.toFixed(3)).join(', ')+')')
 }
 function press(code){
   for(const event of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(event,{code}))
 }
 function place(x,z,yaw,inside=false){
   qa.start(inside?1:0)
   const {g}=qa.state
   g.floor=inside?1.4:qa.ground(x,z)
   p.set(x,g.floor,z)
   g.yaw=yaw
   qa.keys.KeyW=true
   return g
 }
 // Both portals now share the same west wall.
 for(const [where,side,end,start,joint,sprint] of [
   ['hall front',1,0,17,-12.3,-14],
   ['north entrance',-1,-79.52,-91,-15,-15.5]
 ]){
   for(const [action,x,hz] of [['walk',joint-3,60],['sprint',sprint,30],['boost',joint-4,60],['dash',joint-2,30],['joint',joint,60]]){
     const label=where+' '+action
     const z=start
     const g=place(x,z,side===1?0:Math.PI)
     qa.keys.ShiftLeft=action!=='walk'
     let fired=false,boosted=false,dashed=false
     const gap=()=>side*(p.z-end)
     for(let i=0;i<hz*(action==='walk'?5.5:4);i++){
       if(!fired&&gap()<12){
         if(action==='boost')press('Space')
         if(action==='dash')press('KeyF')
         fired=true
       }
       if(action==='boost'&&!boosted&&g.speedY>0&&p.y-qa.ground(p.x,p.z)>.68)press('Space')
       qa.movePlayer(1/hz)
       boosted||=g.jetTrail
       dashed||=g.dash>0
       check(Number.isFinite(p.x+p.y+p.z),label+' produced a nonfinite position')
       check(gap()>=-.01,label+' passed the west corner')
     }
     check(gap()<(action==='joint'?2:13),label+' never reached the rock face')
     if(action==='boost')check(boosted,label+' did not exercise the second jump')
     if(action==='dash')check(dashed,label+' did not exercise the dash')
     traces.push([label,...p.toArray().map(x=>+x.toFixed(2))])
   }
 }
 // Approach the west gate from the grass, across the side of the
 // concrete apron. The old drop trapped the player against this lip.
 for(const x of [-19.15,-17,-15.3]){
   const g=place(x,-93.67,0)
   for(let i=0;i<120&&p.z>-98;i++)qa.movePlayer(1/60)
   check(p.z<=-98&&Math.abs(p.y-2.43)<.01,'gate apron blocked from the grass')
   g.yaw=Math.PI
   for(let i=0;i<120&&p.z< -94;i++)qa.movePlayer(1/60)
   check(p.z>=-94&&g.grounded,'gate apron blocked on return')
 }
 // The cliff must leave the aisle to the east of the station stair clear.
 place(-9,-1.6,0,true)
 for(let i=0;i<600&&p.z>-40;i++){
   qa.movePlayer(1/60)
   check(Math.abs(p.y-1.4)<.01&&Math.abs(p.x+9)<.01,'west aisle obstructed')
 }
 check(p.z<=-40,'west aisle ended early')
 return traces
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   const traces=await page.evaluate(testWestWall)
   assert.deepEqual(errors,[])
   console.log(JSON.stringify(traces))
   console.log('Both west corners blocked on foot, sprint, double jump and dash. Gate apron and west aisle clear.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,720));process.exitCode=1})
