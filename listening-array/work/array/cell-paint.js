import * as T from 'three'

// Worn paint on the original concrete. Missing pigment reveals the wall beneath.
export function cellPaint(scene,P){
 let seed=339
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const cv=document.createElement('canvas')
 cv.width=1536;cv.height=288
 const c=cv.getContext('2d')
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function word(text,x,y,w,h,col){
   c.save()
   c.font='900 236px "Arial Black",Arial,sans-serif'
   const m=c.measureText(text)
   c.translate(x,y);c.scale(w/m.width,h/(m.actualBoundingBoxAscent||168))
   c.fillStyle=col;c.fillText(text,0,0);c.restore()
 }
 function path(pts,col){
   c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
   c.fillStyle=col;c.closePath();c.fill()
 }
 const ink='#202d30',yellow='#eca03b',bone='#ecdfbc'
 rect(3,22,1514,241,ink)
 rect(6,22,246,241,yellow)
 rect(60,72,136,144,ink)
 for(let x of [77,152])rect(x,52,28,28,ink)
 path([[137,83],[88,153],[119,153],[107,204],[168,129],[135,129],[153,83]],bone)
 word('CELL',284,225,414,163,bone)
 word('SWAP',742,225,507,163,bone)
 rect(1270,49,6,188,'#b98845')
 word('06',1303,182,190,122,yellow)
 for(let i=0;i<6;i++){
   const x=1301+32*i
   path([[x,230],[x+17,202],[x+35,202],[x+18,230]],'#bb5e32')
 }
 rect(278,135,1219,5,ink)
 for(let x of [854,1051,1172,1397])rect(x,49,4,185,ink)
 // Drips, old roller marks and scuffs left by a missing channel.
 c.globalCompositeOperation='source-atop'
 for(let i=0;i<190;i++){
   const x=rand()*1536,y=rand()*270
   rect(x,y,2+rand()*23,24+rand()*137,rand()>.5?'#92472233':'#dbbe8522')
   rect(x,y,2,110,'#583b2338')
 }
 c.globalCompositeOperation='destination-out'
 for(let i=0;i<3200;i++){
   const x=rand()*1536,y=i<2400?rand()*288:i%2===1?23+rand()**2*38:261-rand()**2*37
   const s=1+rand()**4*13
   for(let j=0;j<6;j++)c.fillRect(x+rand()*s*2,y+rand()*s,s*rand(),.6+s*rand()*.56)
 }
 // Blocks of paint missing where the old stucco came away.
 for(let i=0;i<112;i++){
   const x=rand()*1536,y=i<66?(i%2?23:258):rand()*223+42
   const size=12+rand()*48
   for(let j=0;j<15;j++){
     const d=rand()-.5
     c.fillRect(x+d*size,y+(rand()-.55)*size*(.5-Math.abs(d)),2+rand()*12,2+rand()*7)
   }
 }
 for(let i=0;i<22;i++)c.fillRect(rand()*1536,rand()*288,10+rand()*110,2)
 const map=new T.CanvasTexture(cv)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mesh=new T.Mesh(new T.PlaneGeometry(11.2,2.10),new T.MeshLambertMaterial({map,alphaTest:.46}))
 mesh.name='Rain Gate • Repainted cell exchange'
 mesh.rotation.y=Math.PI;mesh.position.set(...P(0,5.16,-.027))
 mesh.receiveShadow=true;scene.add(mesh)
}
