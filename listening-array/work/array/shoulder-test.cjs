// Run after 'node build.cjs --test'. Requires playwright-core and Chrome.
// Attempt to reach the seaward side of the Badlands ridge on foot and by bike.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
function check(hz){
 const {bike,ground,movePlayer}=qa
 const dt=1/hz
 const trials=[[74,603,151,603,108],[70,611,151,611,106],[69,618,151,618,102],[69,620,151,620,101],[60,625,151,625,97],[100,575,139,615,126],[224,812,224,765,794],[216,811,216,761,790]]
 let attempts=0,blocked=0
 const results=[]
 for(const ride of [false,true]){
   for(const [x,z,u,v,start] of trials){
     const yaw=Math.atan2(u-x,v-z)
     const sx=Math.sin(yaw),sz=Math.cos(yaw)
     const y=ground(x,z)
     qa.start(31)
     const {g,player}=qa.state,p=player.root.position
     p.set(x,y,z)
     Object.assign(g,{floor:y,grounded:true,speedY:0,yaw:yaw+Math.PI,plainSafe:null})
     g.velocity.set(0,0,0)
     if(ride){
       bike.reset({x,z,yaw,y})
       const b=bike.state
       Object.assign(b,{front:ground(x+sx*1.06,z+sz*1.06),rear:ground(x-sx*1.06,z-sz*1.06),left:ground(x+sz*.47,z-sx*.47),right:ground(x-sz*.47,z+sx*.47)})
       p.set(x+sz*1.22,y,z-sx*1.22)
       bike.use(g)
       for(let t=0;t<hz*2;t++)movePlayer(dt)
       if(!g.riding||b.transfer)throw Error('cannot mount')
     }
     const b=bike.state
     qa.keys.KeyW=true
     if(!ride)qa.keys.ShiftLeft=true
     let maxProgress=-1,first=-1,second=false,landed=false,kick=false,high=0
     const span=Math.hypot(u-x,v-z)
     for(let t=0;t<14*hz;t++){
       const a=ride?b:p
       const progress=(a.x-x)*sx+(a.z-z)*sz
       const stepsToFace=sz<0?a.z-start:start-a.x
       if(!ride){
         if(first<0&&stepsToFace<3.45){g.jumpQueue=.14;first=t}
         if(!second&&first!=-1&&t-first>=hz*.365){g.jumpQueue=.14;second=true}
         if(second&&!g.jetAvailable)landed=true
       }else if(stepsToFace<9.4&&!kick){bike.control('ShiftLeft',g);kick=b.cool>0}
       movePlayer(dt)
       high=Math.max(high,a.y);maxProgress=Math.max(maxProgress,progress)
       if(!Number.isFinite(progress+a.y)||a.y<0)throw Error('invalid pose '+[x,z,ride,a.x,a.y,a.z])
       if(progress>=span-4)break
     }
     const ok=maxProgress<span-6
     attempts++
     if(ok)blocked++
     results.push((ride?'ride':'walk')+' '+x+','+z+' '+(ok?'stop':'passed')+' '+maxProgress.toFixed(1)+'/'+span.toFixed(1)+' '+(ride?kick?'boost':'normal':landed?'jets':'run'))
     if(!ok)throw Error('shortcut open '+results.at(-1))
   }
 }
 return {hz,attempts,blocked,results}
}
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const errors=[]
  const page=await browser.newPage({viewport:{width:700,height:395},offline:true})
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,360))})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,480))})
  page.setDefaultTimeout(100000)
  await page.goto(pathToFileURL(join(__dirname,'test.html')).href+'?mute=1')
  await page.waitForFunction(()=>window.ok&&window.qa)
  await page.evaluate(()=>{window.requestAnimationFrame=()=>{}})
  await page.waitForTimeout(170)
  for(const hz of [30,60,120]){
    const {attempts,blocked,results}=await page.evaluate(check,hz)
    console.log(hz,attempts,blocked)
    if(hz===60)console.log(results.join('\n'))
  }
  if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e.stack);process.exitCode=1})
