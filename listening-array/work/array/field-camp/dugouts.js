import {bays,roofY,trenchY,backfill} from './plan.js'
import {random} from './kit.js'
import {entrance} from './fixtures.js'
import {bivouac} from './bivouac.js'

const {abs,sin,ceil}=Math
const wood=0x754932,steel=0x323339,rust=0x8f4c2c
const lumber=[0x7f573c,0x896448,0x644534,0x71523d,0x79523a]
const soil=[0x946847,0x996d4d,0x895c3f,0x9a6b48,0x86573b]
const pick=(r,list)=>list[Math.floor(r()*list.length)]

// Lay weatherboards against the cut, with a separate frame carrying
// the roof. Keep the heavy steel shoes at the foot of each timber bent.
function brace(g,side,top,d,rand){
 const {box,rod}=g
 const beam=pick(rand,lumber)
 for(const s of [-1,1]){
   const x=s*(side-.26)
   box(x,top*.5-.09,-d,.238,top-.12,.234,beam,'wood')
   box(x,.21,-d,.274,.42,.271,steel)
   box(x,.36,-d,.281,.077,.282,rust)
   box(x,top-.24,-d,.267,.29,.269,steel)
   box(x,top-.235,-d+.137,.16,.072,.016,0xb26a39)
   rod([x,top-.89,-d-.032],[x-s*.79,top-.12,-d-.032],.132,beam,4,'wood')
   for(const y of [.26,top-.16])rod([x,y,.13-d],[x,y,.158-d],.046,0x9d8f79,6)
 }
 box(0,top-.094,-d,side*2.02,.188,.236,beam,'wood')
 for(const x of [-side*.43,side*.48])box(x,top-.097,-d,.12,.208,.254,steel)
}

// Sun-bleached scrim caught under the feed and hanging over the eaves.
// Leave little holes around the knots and a few strands free of the hem.
function scrim(g,bay){
 const r=random(925+bay.z),n=50,rows=10
 const cloth=[0x777048,0x7f734b,0x736441,0x776143]
 const grid=Array.from({length:n+1},(_,i)=>{
   const u=(i/n-.5)*6.28+.024*r()
   const h=d=>roofY(bay,u,d)-trenchY
   const fall=.104+.128*sin(u*2.1)**2+.086*r()+.16*(i%17===0)
   const lip=.082+.043*sin(u*5.1)
   return Array.from({length:rows+1},(_,j)=>{
     const d=.91-.143*j+.029*r(),t=(j-6)/4
     const x=u+.035*sin(j*.81+u*2)+r()*.028
     if(j<=6)return [x,h(d)+.041+.032*sin(u*5.8+j*.71)+.025*r(),-d]
     return [x,h(.06)-t*t*fall+.015*sin(u*4.3),lip+.104*t+.017*r()]
   })
 })
 for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
   const a=grid[i][j],b=grid[i+1][j],c=grid[i+1][j+1],d=grid[i][j+1]
   const color=pick(r,cloth)
   if(r()<.19){
     g.rod(a,d,.009,color,4,'cloth')
     g.rod(a,b,.008,wood,4,'cloth')
   }else g.face(r()<.16?[a,b,d]:[a,b,c,d],color,'cloth')
   if(j===rows-1&&r()<.4)g.rod(d,[d[0]+.02,d[1]-.14*r(),d[2]+.01],.008,0x907955,4,'cloth')
 }
 for(const i of [5,38]){
   const at=grid[i][5],end=grid[i+6][5]
   g.rod(at,end,.073,wood,4,'wood')
 }
}

function earthCap(g,bay,r){
 const {depth,half,ceiling}=bay,side=half-.55
 const {box,face}=g
 // Staggered split planks, edges visible under the packed soil.
 const count=ceil(2*side/.32),w=2*side/count
 for(let i=0;i<count;i++){
   const end=.07+r()*.11
   box((i+.5)*w-side,ceiling+.051,-depth/2+end/2,w-.007,.095,depth+end,pick(r,lumber),'wood')
 }
 // Match each metre of the exposed soil face to the lip above it.
 for(let u=-half;u<half;u++){
   const top=x=>[x,roofY(bay,x,.06)-trenchY,-.06]
   const sill=x=>[x,abs(u+.5)>side?2.012:ceiling+.056,-.06]
   face([sill(u),sill(u+1),top(u+1),top(u)],pick(r,soil),'dust')
 }
 // Close the end of the cap against the sloped strip outside the doorway.
 for(const s of [-1,1]){
   const rise=roofY(bay,s*half,.06)-trenchY
   box(s*(half-.02),(rise+1.97)/2,-.345,.49,rise-2.012,.72,pick(r,soil),'dust')
   const cheek=g.at(s*(side+.64),1.125,.213,0,0,.071*s)
   cheek.box(0,0,0,.156,2.234,.091,wood,'wood')
   for(const v of [-.79,.41,.94])cheek.rod([0,v,0],[0,v,.08],.036,steel,6)
   cheek.at(0,.872,.067,0,0,-.108*s).box(0,0,0,1.43,.16,.085,pick(r,lumber),'wood')
 }
 // The spoil comes right over the plank ends, in loose uneven clumps.
 for(let i=0;i<half*19;i++){
   const u=(r()*2-1)*half,d=r()**2*.62+.025,a=.036+r()**2*.18
   const h=roofY(bay,u,d)-trenchY
   const q=g.at(u,h-.031,-d,6*r(),r()-.5,r()-.5)
   q.ball(0,0,0,a*1.38,a*.69,a*1.27,pick(r,soil),'dust',5,3)
 }
 for(let i=0;i<ceil(9*depth);i++){
   const u=(r()*2-1)*(side+1),d=r()**1.7*(depth+1),a=.045+r()**3*.19
   g.ball(u,roofY(bay,u,d)-trenchY-.014,-d,a*1.4,a*.64,a,r()>.52?0xb08b63:0x9b7759,'dust',5,3)
 }
}

export function excavate(k){
 let pup=0
 for(const bay of bays){
   const {origin,half,depth,ceiling,kind,z}=bay
   const g=k.at(...origin),{box,rod}=g,r=random(837+z)
   const side=half-.55,top=ceiling
   // Earth cheeks and backing hide the transition from square-cut
   // corners to the one-metre triangular terrain grid.
   for(const s of [-1,1]){
     box(s*(side+.785),.997,(.14-depth-backfill)/2,1.574,2.112,depth+backfill+.14,pick(r,soil),'dust')
     for(let i=0;i<5;i++){
       const x=(side+.15+.30*i)*s
       box(x,1.01,.151,.297,2.08,.093,pick(r,lumber),'wood')
     }
     box((side+.75)*s,1.55,.225,1.52,.13,.072,steel)
     box((side+.79)*s,.33,.213,1.51,.146,.083,wood,'wood')
     if((z-s)%3){
       // Scavenged tin screwed across the damp foot of the boards.
       const lip=j=>[s*(side+.07+.087*j),.281+(j%2)*.052]
       for(let j=0;j<16;j++){
         const p=(v,y)=>[lip(v)[0],y,lip(v)[1]]
         const h=v=>.94+.073*sin(z+v*.38)
         g.face([p(j,.101),p(j+1,.101),p(j+1,h(j+1)),p(j,h(j))],s<0?0x984d36:0x496969)
       }
       for(const j of [1,15]){
         const [x,d]=lip(j)
         for(const y of [.221,.791])rod([x,y,d-.07],[x,y,d+.024],.036,steel,6)
       }
     }
     for(let i=0;i<8;i++){
       const y=(i+.5)*top/8
       box(s*(side-.046),y,-depth/2,.093,top/8-.006,depth,pick(r,lumber),'wood')
     }
     box(s*(side+.18),(ceiling-trenchY)*.5,-depth/2,.37,ceiling+trenchY+.003,depth,wood,'wood')
     box(s*(side+.14),2.102,.106,.34,.23,.081,wood,'wood')
   }
   box(0,.997,-depth-backfill/2,side*2+.06,2.097,backfill,0x734936,'dust')
   for(let i=0;i<9;i++)box(0,(i+.5)*top/9,-depth+.051,side*2,top/9-.005,.11,pick(r,lumber),'wood')
   const intervals=ceil(depth/2.2)
   for(let i=0;i<=intervals;i++)brace(g,side,top,.045+i*(depth-.285)/intervals,r)
   earthCap(g,bay,r)
   if(kind==='bunks'||kind==='signals')scrim(g,bay)
   entrance(g,bay)
   // Repaired header and slack service cable at the mouth.
   for(const s of [-1,1]){
     const q=s*(side-.26)
     box(q,.98,.115,.253,.34,.047,rust)
     for(const y of [.88,1.07])box(q,y,.14,.17,.04,.017,steel)
   }
   if(kind!=='bunks'&&kind!=='signals'){
     const a=side*.79
     const p=j=>[a*(j/4.5-1),top-.046-.16*sin(j*Math.PI/9),.166]
     for(let i=0;i<9;i++)rod(p(i),p(i+1),.023,i===2?rust:steel,5)
     for(const j of [0,9])box(p(j)[0],top-.058,.11,.115,.126,.162,steel)
   }
   if(kind==='pup'){
     k.detail(true)
     bivouac(g,pup++)
     k.detail(false)
   }
 }
}
