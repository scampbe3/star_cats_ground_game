import {foreground} from './foreground.js'

// Looking east from the apron, u runs right along the wall. d runs
// inwards from the threshold. Both rooms share the existing dock level.
const deck=-12.8,Z=-198.28
const {sin,cos,PI}=Math
const iron=0x252932,steel=0x545564,teal=0x22444d,rust=0xb44b24,oak=0xc07639,
      dark=0x603725,brass=0xe3a344,cloth=0xf5d29d,cream=0xffebcd,red=0xbb3021
const loc=(u,h,d)=>[-190+d,deck+h,Z+u]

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
     rod([u,2.38,d],[u,2.444,d],.057,brass)
   }
   for(const y of [.42,1.624]){
     box(.836,2.166,y-.129,y,.722,3.3,dark,'wall')
     box(.911,2.07,y,y+.168,.791,3.24,0xe4b883)
     box(.88,2.1,y+.151,y+.224,.794,2.26,0xb05024,'wall')
     box(.87,2.109,y-.036,y+.222,.75,.827,rust,'wall')
     for(const u of [1.017,1.113,1.849,1.945]){
       box(u,u+.044,y-.042,y+.225,.745,.75,cloth)
       box(u,u+.044,y+.223,y+.228,.75,2.243,cloth)
     }
     for(const d of [.85,3.195])rod([.88,y+.37,d],[2.121,y+.37,d],.036,dark)
     // Rolled pillow at the head of each mattress.
     rod([1.028,y+.311,2.858],[1.958,y+.311,2.858],.187,cream,12)
     box(.995,2.017,y+.181,y+.369,2.572,3.118,cloth)
   }
   // Compact galley. Mugs on an open shelf above the red kettle.
   box(-2.24,.389,.022,.894,2.677,3.357,0x593e2c,'wall')
   box(-2.247,.41,.893,.982,2.588,3.38,oak,'wall')
   for(let i=0;i<3;i++){
     const a=-2.205+i*.855
     box(a,a+.825,.14,.844,2.65,2.677,0x855137,'wall')
     box(a+.266,a+.537,.705,.742,2.568,2.66,brass)
   }
   box(-1.966,-.717,1.921,2.004,2.89,3.382,0xab673a)
   for(const x of [-1.871,-.842])rod([x,1.62,3.362],[x,1.939,2.923],.028,iron)
   for(const x of [-1.58,-1.135]){
     rod([x,2.004,3.12],[x,2.248,3.12],.131,cream,14)
     rod([x,2.248,3.12],[x,2.264,3.12],.134,teal,14)
     rod([x,2.264,3.12],[x,2.265,3.12],.118,dark,14)
     circle(x+.126,2.129,3.12,.073,cream,.021)
   }
   box(-.453,.256,.982,1.077,2.724,3.29,iron)
   for(const [y,Y,r] of [[1.077,1.112,.18],[1.11,1.263,.225],[1.263,1.303,.212],[1.303,1.319,.178]])
     rod([-.092,y,3.021],[-.092,Y,3.021],r,red,16)
   rod([-.092,1.319,3.021],[-.092,1.362,3.021],.167,iron,14)
   rod([-.092,1.36,3.021],[-.092,1.404,3.021],.036,brass)
   run([[-.302,1.19,3.02],[-.403,1.311,3.02],[-.477,1.362,3.02]],.048,iron)
   run(Array.from({length:13},(_,i)=>[-.092+.227*cos(i*PI/12),1.29+.31*sin(i*PI/12),3.021]),.023,iron)
   // Breakfast counter with two round stools and enamel bowls.
   box(-2.23,-1.619,.808,.899,.534,2.558,oak,'wall')
   for(const d of [1.04,1.95]){
     rod([-2.221,.391,d],[-1.71,.811,d],.029,dark)
     rod([-1.295,.48,d],[-1.295,.556,d],.267,oak,14)
     for(let i=0;i<4;i++){
       const x=cos(i*PI/2),z=sin(i*PI/2)
       rod([-1.295+.209*x,0,d+.209*z],[-1.295+.138*x,.483,d+.138*z],.041,dark)
     }
     for(let j=0;j<4;j++)rod([-1.886,.901+j*.034,d],[-1.886,.936+j*.034,d],.11+j*.024,cream,12)
     rod([-1.886,1.037,d],[-1.886,1.05,d],.184,teal,12)
   }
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
   // Slatted rope crate, boots by the coiled hose, a shop rag and radio.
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
