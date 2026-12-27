import * as T from 'three'
import {fabric} from './fabric.js'
import {random} from './highland-stone.js'
import {onTown} from './plains-bend.js'

// One datum for the shop fixtures in the settlement survey and the movable
// bike in world space. The saddle faces the open end of the annex (-X).
const X=-499.45,Y=7.61,Z=41.65
export function bikeBay(){
 const [x,z]=onTown(X,Z)
 return {x,y:Y,z,yaw:-Math.PI/2}
}

// The red jack stays bolted down. Only the three padded saddles reach the
// sockets on the belly. Keep the two long runners low enough to step over.
export function workStand(solid,k){
 const p=(x,y,z)=>[X-x,Y+y,Z-z]
 const bounds=(l,r,b,t,n,s)=>[X-r,X-l,Y+b,Y+t,Z-s,Z-n]
 const mounts=[[-.31,.46],[.31,.46],[0,-.54]]
 const ends=[-.54,.46]
 if(solid){
   const stop=(...q)=>solid(...bounds(...q),{step:true,bikeStand:true})
   for(const z of ends)stop(-.52,.52,0,.134,z-.087,z+.087)
   for(const x of [-.31,.31])stop(x-.046,x+.046,.025,.124,-.5,.42)
   for(const [x,z] of mounts)stop(x-.069,x+.069,.13,.49,z-.069,z+.069)
   return
 }
 const block=(l,r,b,t,n,s,c)=>k.slab(...bounds(l,r,b,t,n,s),c,'iron')
 const bar=(a,b,r,c,d=4)=>k.beam(p(...a),p(...b),r,c,'iron',d,true)
 const scarlet=0xc44d31,rust=0x8b3525,steel=0x453b36,bright=0xd3976b,black=0x251f1e
 const rand=random(754)
 for(const z of ends){
   block(-.47,.47,.025,.134,z-.055,z+.055,scarlet)
   for(const d of [-1,1]){
     const x=d*.43
     // Splayed feet, anchor plates, stud and socket-head nut.
     block(x-.108,x+.108,.001,.022,z-.094,z+.094,steel)
     const profile=[[-.088,.02],[.088,.02],[.05,.14],[-.05,.14]]
     k.profile(profile.map(([u,y])=>[X-x-u,Y+y]),Z-z-.077,Z-z+.077,rust,'iron')
     bar([x,.083,z+d*.076],[x,.083,z+d*.086],.022,bright,6)
     bar([x,.083,z+d*.086],[x,.083,z+d*.089],.011,steel,6)
     // Scrapes through the old red paint along each crossbar.
     for(let i=0;i<15;i++){
       const u=rand(-.33,.29),h=rand(.032,.109),v=z+.056*d
       const chip=[p(u,h,v),p(u+rand(.009,.057),h+.004,v),p(u+.008,h+rand(.007,.024),v)]
       k.face(d>0?chip:chip.reverse(),i%3?steel:bright,'iron')
     }
   }
 }
 for(const x of [-.31,.31]){
   block(x-.046,x+.046,.025,.124,-.49,.41,scarlet)
   block(x-.043,x+.043,.124,.13,-.436,-.352,rust)
   bar([x,.096,.156],[x,.342,.46],.036,rust)
   bar([x*.82,.11,-.54],[0,.345,-.54],.036,rust)
 }
 for(const [x,z] of mounts){
   block(x-.058,x+.058,.129,.368,z-.055,z+.055,scarlet)
   block(x-.064,x+.064,.15,.195,z-.061,z+.061,rust)
   block(x-.066,x+.066,.348,.378,z-.062,z+.062,steel)
   bar([x,.378,z],[x,.452,z],.045,bright,10)
   bar([x,.447,z],[x,.475,z],.079,rust,10)
   bar([x,.475,z],[x,.49,z],.071,black,10)
   bar([x-.066,.264,z],[x+.066,.264,z],.022,steel,6)
   bar([x-.07,.264,z],[x+.07,.264,z],.013,bright,6)
 }
}

function waxedCloth(){
 const sheet=document.createElement('canvas'),rand=random(6173)
 const n=sheet.width=sheet.height=512
 const c=sheet.getContext('2d'),pixels=c.createImageData(n,n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=(y*n+x)*4,grain=rand(-11,11)+((x&3)===0||(y&3)===0?-18:0)
   const fade=6*Math.sin(x*.06+Math.sin(y*.17))+5*Math.cos(y*.076)
   pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=242+grain+fade
   pixels.data[i+3]=255
 }
 c.putImageData(pixels,0,0)
 for(let i=0;i<105;i++){
   const x=rand(12,n-16),y=rand(12,n-16)
   c.fillStyle=i%3?'#512d1e52':'#fdf8e6bf'
   for(let j=0;j<10;j++)c.fillRect(x+rand(-9,9),y+rand(-6,6),rand(.5,5),rand(.4,1.8))
 }
 const map=new T.CanvasTexture(sheet)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
 map.repeat.set(2.5,2.5)
 return map
}

// Sections run from battery rack to nose. Each is [z, crown height,
// crown half width, skirt half width, shoulder height]. Leave the feet
// of the jack in view below a loose, doubled hem.
export function makeCover(){
 const cover=new T.Group(),k=fabric(cover,{shell:waxedCloth()})
 cover.name='Garage • Waxed canvas'
 const line=(a,b,r,c,d=5)=>k.beam(a,b,r,c,'iron',d,true)
 const rows=[
   [-1.73,.46,.32,.52,.4],[-1.67,1.03,.39,.55,.89],[-1.54,1.28,.41,.54,1.11],
   [-1.33,1.4,.4,.54,1.16],[-1.09,1.41,.39,.51,1.19],[-.84,1.28,.38,.49,1.1],
   [-.63,1.21,.35,.52,.99],[-.42,1.16,.33,.5,.93],[-.21,1.13,.33,.53,.92],
   [.04,1.12,.34,.54,.94],[.27,1.19,.36,.55,1.02],[.48,1.39,.51,.61,1.19],
   [.59,1.51,.58,.66,1.33],[.71,1.51,.58,.65,1.31],[.83,1.44,.53,.63,1.21],
   [1.02,1.28,.41,.56,1.08],[1.22,1.23,.4,.59,1],[1.43,1.15,.39,.57,.94],
   [1.58,.99,.37,.55,.81],[1.68,.69,.32,.54,.58],[1.74,.45,.3,.48,.38]
 ].map(([z,y,w,r,h],i)=>{
   const side=d=>{
     const pleat=Math.sin(2.58*i+d),hem=.208+.047*Math.sin(i*1.78+d)+.017*d
     const q=(x,b)=>[d*x,b,z]
     return [q(w,y-.034),q((w+r)*.5,h),q(r+.022*pleat,.52*h+.48*hem),
       q(r+.046*pleat,.23*h+.77*hem),q(r+.057*pleat+.021,hem+.059),
       q(r+.057*pleat+.026,hem)]
   }
   return [...side(-1).reverse(),[.029*Math.sin(2*i),y,z],...side(1)]
 })
 const blue=0x648da0,navy=0x2f485e,brass=0xce9352,ink=0x242a32
 for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i]
   for(let j=0;j<12;j++){
     const patch=i>=8&&i<=9&&j>=8&&j<=9
     const base=j===0||j===11?navy:i===18?0xccc4a6:patch?0x457571:blue
     const c=k.mul(base,.99+.09*Math.cos(i*1.4+j*2.9))
     k.face([a[j],b[j],b[j+1]],c)
     k.face([b[j+1],a[j+1],a[j]],k.mul(c,.975))
   }
   for(const j of [5,7]){
     const seam=([u,y,v])=>[u,y+.004,v]
     line(seam(a[j]),seam(b[j]),.008,0x9fb6b6)
   }
   if(i%3===1)for(const j of [0,12]){
     const [x,y,z]=b[j],d=Math.sign(j-6)
     line([x-.018*d,y+.03,z],[x+.011*d,y+.03,z],.023,brass,8)
     line([x+.011*d,y+.03,z],[x+.014*d,y+.03,z],.013,ink,8)
   }
 }
 for(const end of [0,rows.length-1]){
   const a=end?[...rows[end]].reverse():rows[end]
   const z=a[0][2],mid=[0,.23,z],low=[0,.17,z]
   for(let j=1;j<11;j++)k.face([mid,a[j],a[j+1]],blue)
   k.face([low,a[0],a[1],mid],navy)
   k.face([low,mid,a[11],a[12]],navy)
   for(const j of [5,7])line(a[j],mid,.008,0x9fb6b6)
 }
 // Uneven hand stitching outlines the replacement panel above the hem.
 function stitch(a,b){
   const pt=t=>[a[0]+(b[0]-a[0])*t+.009,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
   for(let j=0;j<4;j++)line(pt(j*.25),pt(j*.25+(j%2?.148:.174)),.006,0xcfb987,4)
 }
 for(let i=7;i<9;i++){
   for(const j of [8,10])stitch(rows[i][j],rows[i+1][j])
   for(const j of [7,9])stitch(rows[j][i+1],rows[j][i+2])
 }
 // Over-centre webbing tightens the folds on both sides of the saddle.
 for(const i of [5,15]){
   const strap=rows[i].map(([x,y,z],j)=>[x+.025*Math.sign(j-6),y+.019,z])
   for(let j=1;j<strap.length;j++)line(strap[j-1],strap[j],.043,0xc78736,4)
   for(const j of [2,10]){
     const [x,y,z]=strap[j],d=Math.sign(j-6)
     k.slab(x-.03,x+.03,y-.061,y+.061,z-.055,z+.055,brass,'iron')
     line([x+.03*d,y-.03,z],[x+.03*d,y+.03,z],.033,ink,4)
     line([x+.045*d,y-.014,z],[x+.076*d,y-.147,z-.03],.028,0xa86a28,4)
   }
 }
 // The level caches its sun shadow at load. Nothing removable should
 // leave an imprint in it once the player has ridden away.
 for(const [m] of k.finish())m.castShadow=false
 return cover
}
