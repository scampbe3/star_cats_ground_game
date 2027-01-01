// Exercise actual movement, in both directions on every sloped handrail.
const {chromium}=require('playwright-core')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
function exercise(){
 const {abs,atan2,hypot}=Math,checks=[],defects=[]
 // Each row describes a straight section by its centreline and boot height.
 const rails=[]
 const alongZ=(name,xs,z,Z,y,Y)=>xs.forEach(x=>rails.push([name,x,y,z,x,Y,Z]))
 const alongX=(name,zs,x,X,y,Y)=>zs.forEach(z=>rails.push([name,x,y,z,X,Y,z]))
 alongZ('Cloudbank entry',[-6.225,-1.775],-118,-123,4.81,6.81)
 alongZ('Cloudbank landing',[-10.225,-5.775],-126,-133.5,6.81,9.81)
 alongZ('Cloudbank gallery',[-10.225,-5.775],-139.5,-152,9.81,14.81)
 alongZ('Cloudbank upper',[-15.625,-11.175],-152,-139.5,14.81,19.81)
 alongZ('Cableway west',[-22.355,-13.645],-240,-250,5.23,9.23)
 alongZ('Cableway north',[-22.405,-17.595],-268,-258,5.23,9.23)
 alongZ('Cableway east',[16.515,23.485],-230,-240,5.23,9.23)
 alongZ('Cableway high',[27.195,32.805],-240,-225,9.23,15.23)
 alongZ('Cableway shop',[-47.8],-243.6,-233.6,9.11,5.11)
 alongZ('Cape',[-3.54,3.54],55,82,7.56,-4.44)
 alongZ('Stadium',[-4.84,4.84],112,131.7,-4.19,3.69)
 alongX('Lantern lower',[-207.24,-204.895],-164,-154.32,6.47,10.87)
 alongX('Lantern upper',[-204.305,-201.655],-154.32,-164,10.87,15.27)
 alongX('Pump',[-211.615,-207.165],-10.8,-20,5.22,10.22)
 alongX('Exchange lower',[223,227],-13,-2.6,-1.1,3.8)
 alongX('Exchange upper',[229,233],2.6,13,3.8,9)
 alongZ('Receiver',[135.42],-386,-403.5,1.067,8.067)
 alongX('Receiver upper',[-407.5],133,119,8.067,15.067)
 alongZ('Balcony',[163.54],-299.46,-298.08,4.81,4.41)
 alongZ('Viaduct',[142.92,147.08],-306,-314,4.145,.945)
 for(const [x,z] of [[168,-418]])
   for(const d of [-1,1])alongX('River',[z-2.68,z+2.68],x+d*9.38,x+d*5.16,1.31,3.18)
 alongZ('Dam gallery',[183.46,187.48],-506.91,-519.38,8.3,18.66)
 alongZ('Dam upper',[205.34],-531,-542.96,18.64,10.52)
 alongZ('Dam lower',[202],-534,-542.96,4.13,10.45)
 for(const hz of [30,60,120]){
   let passes=0,frames=0
   for(const [name,x,y,z,X,Y,Z] of rails)for(const rev of [false,true]){
     qa.start(0)
     const {g,cam,player}=qa.state,p=player.root.position,keys=qa.keys
     const len=hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len,dy=(Y-y)/len
     const margin=Math.min(.66,.13*len),t=rev?len-margin:margin
     p.set(x+dx*t,y+dy*t,z+dz*t)
     g.floor=p.y;g.yaw=atan2(rev?dx:-dx,rev?dz:-dz)
     keys.KeyW=true
     let good=false,why='blocked'
     for(let i=0;i<8*hz;i++){
       qa.movePlayer(1/hz);frames++
       const s=(p.x-x)*dx+(p.z-z)*dz
       if(!g.grounded||abs(p.y-(y+dy*s))>.03){why='lost support';break}
       if(!Number.isFinite(p.x+p.y+p.z+cam.position.x+cam.position.y+cam.position.z))throw Error('nonfinite')
       if(rev?s<margin*.8:s>len-margin*.8){good=true;break}
     }
     if(good)passes++
     else defects.push([hz,name,x,z,rev?'reverse':'forward',why,...p.toArray().map(n=>n.toFixed(3))])
   }
   // Steer around each curved section, using the player's actual bearing.
   const rad=Math.PI/180
   for(const [r,from,to] of [[11.14,-49,-131],[13.65,-49,-131],[12.76,18,78],[12.76,102,166],[12.76,194,302]]){
     const seed=from<0,cx=seed?101:148,cz=seed?-439:-480
     const height=t=>seed?1.27+(-45-t)/18:2.55+8.4*Math.max(0,Math.min(1,(t-20)/260))
     for(const [a,b] of [[from,to],[to,from]]){
       qa.start(0)
       const {g,player}=qa.state,p=player.root.position
       const dir=Math.sign(b-a)
       p.set(cx+r*Math.sin(a*rad),height(a),cz+r*Math.cos(a*rad))
       g.floor=p.y;qa.keys.KeyW=true
       let t=a
       for(let i=0;dir*(b-t)>0;i++){
         if(i>10*hz||!g.grounded||abs(p.y-height(t))>.05){
           defects.push([hz,'curve',r,a,b,t,...p.toArray()]);break
         }
         const dest=t*rad+dir*.046
         g.yaw=atan2(p.x-cx-r*Math.sin(dest),p.z-cz-r*Math.cos(dest))
         qa.movePlayer(1/hz);frames++
         t=atan2(p.x-cx,p.z-cz)/rad
         if(!seed&&t<0)t+=360
       }
       if(dir*(b-t)<=0)passes++
     }
   }
   // Run into the guards sideways on the actual stair treads.
   for(const [x,y,z,a,b] of [[-4,5.2,-120.68,-6,-2],[-8,7.2,-128.68,-10,-6],
     [20,6.2,-235.18,16.62,23.38],[133.75,2.2,-391.18,132,135.32]]){
     for(const sign of [-1,1]){
       if(x===133.75&&sign===-1)continue
       qa.start(0)
       const {g,player}=qa.state,p=player.root.position
       p.set(x,y,z);g.floor=y;g.yaw=-sign*Math.PI*.5;qa.keys.KeyW=true
       for(let i=0;i<2*hz;i++)qa.movePlayer(1/hz)
       if(!g.grounded||p.x<a+.18||p.x>b-.18||abs(p.y-y)>.01)defects.push([hz,'side',x,y,z,sign,...p.toArray()])
     }
   }
   // Jump from an ordinary tread onto the left parapet in Cloudbank.
   // Round the square landing, ascend the next flight and walk back.
   qa.start(0)
   const {g,player}=qa.state,p=player.root.position,keys=qa.keys
   p.set(-4,5,-120.25);g.floor=5;g.yaw=Math.PI*.5;g.jumpQueue=.14
   for(let j=0;j<hz;j++){
     keys.KeyW=j<Math.round(.46*hz)
     qa.movePlayer(1/hz)
   }
   const check=(ok,msg)=>{if(!ok)throw Error(hz+'Hz '+msg+' at '+p.toArray().map(v=>v.toFixed(3)).join(', '))}
   check(g.grounded&&abs(p.x+6.225)<.22&&abs(p.y-(4.81-.4*(p.z+118)))<.006,'missed left rail')
   for(const [x,z,y] of [[-6.225,-123.23,6.88],[-10.225,-123.23,6.88],[-10.225,-132.8,9.53],
                         [-10.225,-123.23,6.88],[-6.225,-123.23,6.88],[-6.225,-119,5.21]]){
     keys.KeyW=true
     for(let j=0;hypot(x-p.x,z-p.z)>.23;j++){
       check(j<4*hz,'stuck at return')
       g.yaw=atan2(p.x-x,p.z-z)
       qa.movePlayer(1/hz)
       check(g.grounded,'stepped off cap')
     }
     keys.KeyW=false
     for(let j=0;j<hz*.4;j++)qa.movePlayer(1/hz)
     check(g.grounded&&abs(p.y-y)<.085,'lost support on turn')
   }
   for(let x=-1.9;x<6.1;x+=.25)for(let z=-171;z>=-177;z-=.25){
     if(qa.ground(x,z)>3.94)throw Error('terrain meets bridge deck')
   }
   checks.push({hz,passes,frames,jump:true,turns:4,sideContacts:7})
 }
 return {checks,defects}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const p=await browser.newPage({viewport:{width:960,height:540},offline:true}),errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const build=process.argv.includes('--local')?'rails-test.html':'test.html'
   p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,450))}); await p.goto(pathToFileURL(join(__dirname,build)).href+'?mute=1')
   await p.waitForFunction(()=>window.ok&&window.qa||document.getElementById('status').textContent.includes('Unable'),undefined,{timeout:90000})
   const {checks,defects}=await p.evaluate(exercise)
   console.table(checks)
   if(defects.length){console.table(defects);throw Error('rail checks failed')}
   if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
