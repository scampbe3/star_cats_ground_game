import {foreground} from './foreground.js'
import {cushion} from './bedding.js'

// Looking east from the apron, u runs right along the wall. d runs
// inwards from the threshold. Both rooms share the existing dock level.
const deck=-12.8,Z=-198.28
const {sin,cos,PI}=Math
const iron=0x252932,steel=0x545564,teal=0x22444d,rust=0xb44b24,oak=0xc07639,
      dark=0x603725,brass=0xe3a344,cloth=0xf5d29d,cream=0xffebcd,red=0xbb3021
const loc=(u,h,d)=>[-190+d,deck+h,Z+u]

// One continuous strip from the loose foot of the quilt, round the
// mattress and up to its folded cuff. Carry the woven stripes over the bend.
function bedding(k,y){
 const upper=y>1,phase=upper?2.1:0
 const face=(p,c)=>k.face(p.map(q=>loc(...q)),c,'cloth')
 const seam=(p,c,r=.007)=>k.line(p.map(q=>loc(...q)),r,c,'cloth',5)
 cushion(k,loc,.91,2.07,.79,3.24,y,.169,0xc2ad88)
 const shift=upper?-.034:.035
 cushion(k,loc,1+shift,1.994+shift,upper?2.59:2.5,3.145,y+.158,upper?.238:.196,0xd5c6a7)
 const wool=upper?0xa14e3e:0x914a37,border=upper?0xc89469:0xc9ab83
 const widths=[.91,.975,1,1.05,1.091,1.115,1.2,1.29,1.41,1.52,1.62,1.74,1.86,1.888,1.927,1.977,2.008,2.07]
 const profile=u=>{
   const wave=17*u+phase,fold=sin(wave)+.55*cos(30*u)
   const corner=Math.abs(u-1.49)/.58
   const edge=(upper?-.079:-.134)+.035*fold+.075*corner**3
   const near=.655+.026*fold
   const head=(upper?2.38:2.17)+.047*fold+shift*(u-1.49)*4
   const roll=(d,rise=0)=>[u,y+.222+rise+.014*sin(wave+3*d)+.009*cos(8*d+u*7)-.07*corner**9,d]
   return [[u,y+edge,near],[u,y+edge+.025,near-.005],[u,y+.105,near+.016],
     [u,y+.176-.053*corner**6,.707+.013*fold],roll(.78),roll(.966),roll(1.21),
     roll(1.47),roll(1.72),roll(head-.21),roll(head-.222,.032),roll(head-.182,.05),
     roll(head,.025),roll(head+.025,-.082)]
 }
 const rows=widths.map(profile)
 const under=([u,h,d])=>[u,h,d+.041]
 for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i]
   face([b[0],a[0],under(a[0]),under(b[0])],k.mul(wool,.53))
   const stripe=[3,5,13,15].includes(i)
   for(let j=1;j<a.length;j++){
     const patch=!upper&&j===2&&(i===8||i===9)
     const c=patch?0x996957:stripe?border:wool
     const shade=(j===1||j===10?.62:j>=11?1.19:1)*(.94+.068*sin(3*i+j+phase))
     face([a[j-1],b[j-1],b[j],a[j]],k.mul(c,shade))
   }
 }
 for(const side of [rows[0],rows.at(-1)]){
   const inner=side.map(([u,h,d],j)=>[u+(u<1.49?-.008:.008),j<4?h:y+.092,d+(j<4?.041:0)])
   for(let j=1;j<side.length;j++){
     const q=[side[j-1],side[j],inner[j],inner[j-1]]
     face(side===rows[0]?q:q.reverse(),k.mul(wool,.7))
   }
 }
 for(const j of [1,11])seam(rows.map(a=>a[j]),j===1?0xb57a53:0x633831)
 // A few coarse hand stitches along the visible repair at the lower foot.
 if(!upper)for(const i of [7,8,9]){
   const [u,h,d]=rows[i][2]
   seam([[u-.005,h-.021,d-.012],[u+.009,h+.021,d-.012]],0xe0bc8a,.008)
 }
}

// Wear follows the path from the steel sill to the stove, and the edges
// a hand or boot can reach. Keep it in the room's static geometry.
function galleyWear(k){
 const face=(p,c)=>k.face(p.map(q=>loc(...q)),c,'iron')
 function nick(u,h,d,w,t,c){
   face([[u,h,d],[u+w*.73,h+t*.12,d],[u+w,h+t*.65,d],[u+w*.29,h+t,d]],c)
 }
 for(const [l,w,h,d,col] of [[-1.87,1.02,1.951,2.885,0x795034],[-2.21,2.49,.923,2.582,0xb88960],
   [-2.18,2.43,.163,2.644,0x52392f]]){
   for(let i=0;i<14;i++){
     const x=l+w*((i*.618+h)%1),s=.028+.083*(.5+.5*cos(15*i+h))
     nick(x,h+.021*sin(i*9),d,s,.004+.008*(1+cos(i*17)),i%4?col:0x50382c)
   }
 }
 for(let i=0;i<24;i++){
   const x=-1.47+2.92*((i*.618)%1),s=.082+.05*cos(i*4)
   const z=i%3?.21+.64*(.5+.5*sin(7*i))**3:-.098,h=i%3?.004:.022
   face([[x,h,z],[x+.028,h,z+.012],[x-.009,h,z+s],[x-.037,h,z+s*.64]],i%3?0x79604f:0x978674)
 }
 // Worn finish behind the handles, and bright rubs on the brass.
 for(let i=0;i<3;i++){
   const x=-1.809+i*.855
   nick(x-.086,.677,2.644,.227,.077,0x65442e)
   nick(x-.096,.712,2.562,.126,.017,0xd6af79)
 }
 // Small enamel chips and the blackened lower rim of the kettle.
 for(const [x,y,d,w,c] of [[-1.611,2.198,2.988,.04,steel],[-1.147,2.063,2.988,.029,dark],
   [-.127,1.208,2.794,.057,iron],[-.075,1.189,2.794,.023,0xac8261]])nick(x,y,d,w,w*.68,c)
 for(const d of [1.04,1.95]){
   for(let i=0;i<11;i++){
     const a=2.1*sin(i*9.7)+d,w=.04+.15*(1+sin(i*2.1))
     const p=(r,t)=>[-1.295+r*cos(a+t),.559,d+r*sin(a+t)]
     face([p(.225+.019*sin(i),0),p(.25,0),p(.248,w),p(.238,w+.08)],i%3?0xb88052:0x774432)
   }
 }
 // Old mug rings on the worktop, worn away on the aisle side.
 for(const [u,d] of [[-1.39,2.88],[-.856,3.044]]){
   const p=(i,r)=>[u+cos(i*.315)*r,.985,d+sin(i*.315)*r]
   for(let i=0;i<20;i++)if(i!==7&&i!==12&&i<17)
     face([p(i,.114),p(i,.127),p(i+1,.127),p(i+1,.114)],0x73452f)
 }
}

export function dockBunker(solid,k){
 const box=(l,r,y,Y,n,f,c,m='iron')=>k?.slab(-190+n,-190+f,deck+y,deck+Y,Z+l,Z+r,c,m)
 function block(l,r,y,Y,n,f,flags){
   solid?.(-190+n,-190+f,deck+y,deck+Y,Z+l,Z+r,flags)
 }
 // Recess in the cast seawall. A continuous, walkable slab spans the
 // sill and both sides of the folded steel partition.
 block(-2.32,2.32,-2.8,0,0,3.6,{step:true,dockSurface:true})
 box(-2.32,2.32,-2.8,0,0,3.6,0xac9180,'floor')
 const cast=(l,r,y,Y,n,f,c)=>{
   block(l,r,y,Y,n,f)
   box(l,r,y,Y,n,f,c,'wall')
 }
 cast(-2.32,2.32,3,15.5,0,3.6,0xbcb6b2)
 cast(-2.32,2.32,0,3,3.39,3.6,0xa7886c)
 for(const [l,r] of [[-2.32,-1.57],[1.94,2.32]])cast(l,r,0,3,0,.19,0xbcb6b2)
 cast(-1.57,1.94,2.86,3,0,.19,0xbcb6b2)
 block(1.58,1.95,0,2.86,-.11,.41)
 block(-1.59,-1.5,0,2.86,-.07,.21)
 foreground(()=>{
   block(.792,2.32,.01,2.47,.69,3.35)
   block(-2.32,.42,.01,1.05,2.57,3.38)
   block(-2.32,-1.62,.01,.89,.54,2.55)
   for(const d of [1.04,1.95])block(-1.55,-1.03,.01,.55,d-.26,d+.26)
   block(2.47,4.56,0,1.75,-.64,0)
   block(-8.92,-7.82,0,.93,-2.65,-1.56)
   block(-3.37,-2.63,0,.69,-.55,0)
 })
 if(!k)return
 const rod=(a,b,r,c,n=8,m='iron')=>k.beam(loc(...a),loc(...b),r,c,m,n,true)
 const run=(ps,w,c,n=6)=>k.line(ps.map(q=>loc(...q)),w,c,'iron',n)
 function circle(u,h,d,r,c,w=.014){
   run(Array.from({length:21},(_,i)=>[u+cos(i*PI/10)*r,h+sin(i*PI/10)*r,d]),w,c)
 }
 // Flush ceiling diffuser with a shadow reveal and no projecting stem.
 box(-.68,.68,2.96,2.999,1.28,2.12,iron)
 box(-.607,.607,2.954,2.963,1.338,2.062,0xffe198,'lit')
 for(const z of [-2.285,2.285])box(z-.032,z+.032,.01,2.997,.195,3.383,0xa08b7b,'wall')
 for(const [l,r] of [[-9.19,-1.63],[2.01,4.78]])box(l,r,2.15,2.49,-.032,-.014,rust,'wall')
 for(const x of [-1.573,1.943])box(x-.059,x+.059,0,2.935,-.071,.21,teal)
 box(-1.63,2.00,2.8,2.924,-.083,.213,teal)
 box(-1.515,1.83,.004,.019,-.15,.14,steel)
 for(let i=0;i<4;i++){
   const x=1.59+i*.091
   box(x,x+.071,.029,2.815,-.096,.38,i%2?teal:0x315963)
   for(const h of [.44,1.33,2.316])box(x-.012,x+.076,h,h+.108,-.12,-.092,brass)
 }
 foreground(()=>{
   const previous=k.group('lanternDockRoom')
   // Two stacked bunks with warm quilts, turned edges and bolster seams.
   for(const u of [.866,2.123])for(const d of [.78,3.261]){
     rod([u,.022,d],[u,2.42,d],.053,dark)
     rod([u,.012,d],[u,.145+.027*cos(11*u+d),d],.058,0x382e2e)
     rod([u,2.38,d],[u,2.444,d],.057,0xa47a46)
   }
   for(const y of [.42,1.624]){
     box(.836,2.166,y-.129,y,.722,3.3,0x55392e,'timber')
     bedding(k,y)
     for(const d of [.85,3.195])rod([.88,y+.37,d],[2.121,y+.37,d],.036,dark)
   }
   // Compact galley. Mugs on an open shelf above the red kettle.
   box(-2.24,.389,.022,.894,2.677,3.357,0x49372c,'timber')
   box(-2.247,.41,.893,.982,2.588,3.38,0xb16d41,'timber')
   for(let i=0;i<3;i++){
     const a=-2.205+i*.855
     box(a,a+.825,.14,.844,2.65,2.677,i===1?0x87593c:0x805035,'timber')
     box(a+.055,a+.77,.208,.62,2.641,2.651,0x73462f,'timber')
     box(a+.266,a+.537,.705,.742,2.568,2.66,0xab7a41)
   }
   box(-1.966,-.717,1.921,2.004,2.89,3.382,0xad7043,'timber')
   for(const x of [-1.871,-.842])rod([x,1.62,3.362],[x,1.939,2.923],.028,iron)
   for(const x of [-1.58,-1.135]){
     rod([x,2.004,3.12],[x,2.248,3.12],.131,0xd8c8a9,14)
     rod([x,2.248,3.12],[x,2.264,3.12],.134,teal,14)
     rod([x,2.264,3.12],[x,2.265,3.12],.118,dark,14)
     circle(x+.126,2.129,3.12,.073,0xd8c8a9,.021)
   }
   box(-.453,.256,.982,1.077,2.724,3.29,iron)
   for(const [y,Y,r] of [[1.077,1.112,.18],[1.11,1.263,.225],[1.263,1.303,.212],[1.303,1.319,.178]])
     rod([-.092,y,3.021],[-.092,Y,3.021],r,y===1.077?0x422c26:0x94372a,16)
   rod([-.092,1.319,3.021],[-.092,1.362,3.021],.167,iron,14)
   rod([-.092,1.36,3.021],[-.092,1.404,3.021],.036,brass)
   run([[-.302,1.19,3.02],[-.403,1.311,3.02],[-.477,1.362,3.02]],.048,iron)
   run(Array.from({length:13},(_,i)=>[-.092+.227*cos(i*PI/12),1.29+.31*sin(i*PI/12),3.021]),.023,iron)
   // Breakfast counter with two round stools and enamel bowls.
   box(-2.23,-1.619,.808,.899,.534,2.558,0xb36e43,'timber')
   for(const d of [1.04,1.95]){
     rod([-2.221,.391,d],[-1.71,.811,d],.029,dark)
     rod([-1.295,.48,d],[-1.295,.556,d],.267,0x985a33,14,'timber')
     for(let i=0;i<4;i++){
       const x=cos(i*PI/2),z=sin(i*PI/2)
       rod([-1.295+.209*x,0,d+.209*z],[-1.295+.138*x,.483,d+.138*z],.041,dark)
     }
     for(let j=0;j<4;j++)rod([-1.886,.901+j*.034,d],[-1.886,.936+j*.034,d],.11+j*.024,cream,12)
     rod([-1.886,1.037,d],[-1.886,1.05,d],.184,teal,12)
   }
   galleyWear(k)
   k.group(previous)
   // Ticket press on the right wall and three individually punched tags.
   box(2.463,4.551,1.211,1.311,-.63,0,oak,'wall')
   for(const x of [2.52,4.461])rod([x,.809,-.025],[x,1.215,-.569],.04,iron)
   box(2.819,3.323,1.314,1.399,-.538,-.141,brass)
   box(2.934,3.156,1.39,1.711,-.282,-.122,brass)
   rod([3.04,1.661,-.218],[3.04,1.769,-.486],.051,0x98612b)
   rod([2.923,1.775,-.489],[3.155,1.775,-.489],.061,dark)
   for(let i=0;i<8;i++)box(3.602,4.084,1.315+.029*i,1.342+.029*i,-.483,-.123,i%2?0xf3a080:0xeac0a3)
   for(let j=0;j<3;j++){
     const u=3.029+j*.437
     circle(u,1.121,-.394,.084,brass)
     rod([u,1.048,-.394],[u,.932,-.394],.023,brass)
     rod([u,.814,-.419],[u,.814,-.369],.154,brass,10)
     rod([u,.812,-.43],[u,.812,-.419],.068,dark,[10,3,4][j])
   }
   // Slatted rope crate, boots by the bench, a shop rag and radio.
   box(-8.907,-7.831,0,.62,-2.65,-1.57,dark,'wall')
   for(let j=0;j<3;j++)box(-8.927,-7.81,.025+j*.201,.21+j*.201,-2.683,-1.541,j%2?0xa56131:oak,'wall')
   for(const x of [-8.86,-7.893])box(x-.04,x+.04,.017,.661,-2.699,-1.536,steel)
   box(-8.527,-8.217,.445,.541,-2.686,-2.679,0x211819)
   for(let j=0;j<4;j++)run(Array.from({length:21},(_,i)=>[-8.37+(.42-.042*j)*cos(i*PI/10),.638+j*.08,-2.11+(.415-.041*j)*sin(i*PI/10)]),.061,brass,7)
   for(const x of [-3.18,-2.861]){
     rod([x,.073,-.238],[x,.625,-.238],.139,teal,10)
     rod([x,.59,-.238],[x,.628,-.238],.145,brass,10)
     box(x-.137,x+.137,.028,.184,-.563,-.088,teal)
     box(x-.143,x+.143,.009,.059,-.589,-.082,iron)
   }
   box(-6.87,-6.391,1.379,1.42,-1.429,-.574,cloth)
   box(-6.87,-6.391,.96,1.41,-1.46,-1.413,cloth)
   for(const x of [-6.788,-6.697])box(x,x+.034,.959,1.41,-1.472,-1.455,red)
   box(-5.189,-4.172,1.372,1.804,-1.16,-.731,0x835d38)
   box(-5.138,-4.221,1.413,1.769,-1.188,-1.149,iron)
   for(let j=0;j<9;j++)box(-5.083+j*.044,-5.065+j*.044,1.45,1.731,-1.203,-1.171,steel)
   for(const x of [-4.511,-4.335])rod([x,1.549,-1.223],[x,1.549,-1.18],.059,brass)
   box(-4.591,-4.278,1.665,1.709,-1.196,-1.188,0xffb344,'lit')
   rod([-4.314,1.793,-.849],[-4.005,2.374,-.849],.014,iron)
 })
}
