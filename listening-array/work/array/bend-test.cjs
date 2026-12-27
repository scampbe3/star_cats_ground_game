// Run after 'node build.cjs --test'. Requires playwright-core and Chrome.
// Walk the stadium, Far Pasture and Long Common loop in both directions.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')

function circuit(){
 const {north:plan,west,spur}=require('./bend-roads.json')
 const north=plan.slice().reverse().map(([x,z])=>{
   if(z>=410&&z<=433)x=Math.max(x,-260.7-Math.max(413-z,z-423,0)*.43)
   return [x,z]
 })
 const crossing=west.slice().reverse()
 const home=[5.66,27.7]
 const gate=[home,[4,38],[0,53],[0,58],[0,81],[0,87,-5.4],[0,110,-5.4],
  [0,135,2.6],[0,165,2.6],[0,179,2.6],[0,195,2.6],[0,205,2.6],[0,225,2.6],
  [0,231,2.6],[0,243,2.6],[0,250,2.6],[0,266,2.6],[0,282,2.6],[0,289,2.6],
  [0,313,2.6],[0,338,-5.4],[0,356,-5.4],[0,364,-5.4],[0,382],[0,394,6.55],
  ...spur.slice(2)]
 return [['stadium',gate],['Far Pasture',crossing],['Long Common and plains',[...north,[4,38],home]]]
}

function run({steps,hz,reverse}){
 qa.start(0)
 const {g,player}=qa.state,p=player.root.position,old=p.clone()
 const parts=reverse?steps.slice().reverse().map(([name,way])=>[name,way.slice().reverse()]):steps
 const direction=reverse?'via Long Common':'via arena'
 let ticks=0
 const legs=[]
 qa.keys.KeyW=true
 try{
   for(const [name,route] of parts){
     let meters=0,low=Infinity,high=-Infinity,frames=0
     for(const [x,z,y] of route){
       const distance=()=>Math.hypot(x-p.x,z-p.z)
       const limit=hz*(distance()/3+1.55)
       const fail=msg=>{
         const points=[p.toArray(),[x,y??qa.ground(x,z),z]].map(pt=>pt.map(q=>Number(q.toFixed(3))))
         throw Error([direction,hz+'Hz',name,msg,'at '+points[0],'target '+points[1]].join(' · '))
       }
       let nt=0
       while(distance()>.19){
         old.copy(p)
         g.yaw=Math.atan2(p.x-x,p.z-z)
         qa.movePlayer(1/hz)
         const d=p.distanceTo(old)
         if(++nt>limit)fail('blocked')
         if(!Number.isFinite(d)||d>12/hz+.26)fail('discontinuous movement')
         if(p.y< -5.52)fail('fell below causeway')
         if(name!=='stadium'&&(!g.grounded||Math.abs(p.y-qa.ground(p.x,p.z))>.06))fail('lost turf contact')
         low=Math.min(low,p.y);high=Math.max(high,p.y)
         meters+=Math.hypot(p.x-old.x,p.z-old.z)
         ticks++;frames++
       }
       if(y!==undefined&&Math.abs(p.y-y)>.065)fail('missed landing')
     }
     legs.push({hz,direction,name,targets:route.length,frames,meters:+meters.toFixed(1),low:+low.toFixed(2),high:+high.toFixed(2)})
   }
 }finally{qa.keys.KeyW=false}
 if(Math.hypot(p.x-5.66,p.z-27.7)>.2)throw Error('Did not return to coastal start')
 return {direction,hz,ticks,legs}
}

async function main(){
 const steps=circuit()
 const browser=await chromium.launch({channel:'chrome',headless:true,
   args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const page=await browser.newPage({viewport:{width:640,height:360},offline:true})
   const errors=[]
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,320))})
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
   page.setDefaultTimeout(105000)
   await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
   await page.waitForFunction(()=>window.ok&&window.qa)
   await page.evaluate(()=>{window.requestAnimationFrame=()=>{}})
   await page.waitForTimeout(180)
   let count=0
   for(const hz of [30,60,120])for(const reverse of [false,true]){
     try{
       const result=await page.evaluate(run,{steps,hz,reverse})
       console.log(hz,result.direction,JSON.stringify(result.legs.map(x=>x.meters)))
       count++
     }catch(e){
       const failure=e.message.split('\n')[0]
       console.error(failure)
       errors.push(failure)
     }
   }
   if(errors.length)throw Error(errors.join('\n'))
   console.log(count+' continuous coast-to-coast circuits passed')
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error.stack);process.exitCode=1})
