import {cushion} from '../bedding.js'

const {sin,cos,PI}=Math
const leather=0x673927,web=0x3b3530,linen=0xe0caa1,teal=0x42646a,brass=0xc69c5e

// A single bedroll laid lengthwise along the wall, head toward the window.
export function traveler(k,spin,y){
 const {face,line,beam,mul}=k
 const at=(u,h,v)=>[20.17+v,y+h,-247.26+u]
 cushion(k,at,-1.14,1.14,-.491,.491,.005,.085,0x404e50)
 cushion(k,at,.56,1.084,-.347,.332,.085,.163,linen)
 // Each baffle swells between two pulled-in seams. From the toe to the
 // shoulders the bag widens, and the unzipped collar falls to one side.
 const path=[[-.76,0],[-.99,.22],[-1,.47],[-.86,.77],[-.51,.95],[-.16,.99],
   [.21,1],[.58,.96],[.88,.74],[1,.45],[.991,.23],[.76,0]]
 const rows=[]
 for(let i=0;i<=7;i++)for(const t of [0,.48,.88]){
   if(i===7&&t)break
   const s=(i+t)/7,puff=sin(PI*t),neck=s**12
   const w=.281+.15*sin(1.68*s)+.014*puff
   const ring=path.map(([v,h],j)=>{
     const z=-1.089+1.745*s+.017*sin(v*5+s*7)+.082*v*v*(1-s)**9-.119*v*neck
     const top=.108+.063*puff+.024*sin(s*10+v*3)+.052*neck
     const x=v*w+.026*sin(s*5)+.009*cos(j*7+i*5)
     return at(z,.068+h*top,x)
   })
   const previous=rows.at(-1)
   if(previous){
     const shade=t===0?.69:t<.7?1:.89
     for(let j=0;j<ring.length-1;j++){
       const c=j===1||j===9?web:i===0||i===1&&!t?0x874431:
         s>.86?0xc59761:i===3?0xc86b43:0xb25335
       face([previous[j],ring[j],ring[j+1],previous[j+1]],mul(c,shade),'cloth')
     }
   }
   rows.push(ring)
 }
 face(rows[0],0x753933,'cloth')
 face(rows.at(-1).slice().reverse(),0x654231,'cloth')
 line(rows.at(-1).slice(1,-1),.019,linen,'cloth',6)
 line(rows.map(row=>row[9]),.009,brass,'prop',4)
 const [x,h,z]=rows.at(-2)[9]
 line([[x,h,z],[x+.03,h-.009,z-.016],[x+.029,h-.049,z-.069]],.011,web,'prop')
 beam([x+.031,h-.049,z-.069],[x+.034,h-.06,z-.12],.016,brass,'prop',5,true)
 pack(k,spin,y)
 journal(k,spin,y)
 wallLine(k,y)
}

// A canvas rucksack with a cap over the front pocket, two compression
// straps and a stoppered bottle in the near side sleeve.
function pack({face,beam,line,slab,mul},spin,y){
 const olive=0x8a8455
 const pt=(u,h,d)=>[19.835+d,y+h,-245.48+u]
 function pouch(width,depth,center,levels,c){
   let prev
   for(const [h,scale,lean] of levels){
     const ring=[[-.71,-1],[.73,-1],[1,-.64],[1,.74],[.68,1],[-.65,1],[-1,.68],[-1,-.72]]
       .map(([u,d],i)=>pt(u*width*scale,h+.007*sin(i*8+h),center+d*depth*scale+lean))
     if(prev)for(let j=0;j<8;j++){
       const m=(j+1)%8
       face([prev[j],prev[m],ring[m],ring[j]],mul(c,.92+.075*cos(j)),'cloth')
     }
     prev=ring
   }
   face(prev,c,'cloth')
 }
 pouch(.263,.188,0,[[.004,.81,0],[.08,.99,0],[.24,1,.01],[.49,.96,-.026],[.632,.72,-.047]],olive)
 pouch(.214,.084,.181,[[.089,.8,0],[.149,1,0],[.363,.93,0],[.398,.71,-.015]],0x686740)
 pouch(.281,.206,-.013,[[.41,1,.02],[.539,1,.013],[.67,.87,-.018],[.701,.65,-.02]],0xaaa070)
 for(const u of [-.144,.144]){
   const rail=a=>[[.1,.23],[.164,.266],[.37,.26],[.409,.22],[.54,.214],[.675,.16],[.715,.082],[.713,-.152]]
     .map(([h,d])=>pt(u+a,h,d))
   const a=rail(-.022),b=rail(.022)
   for(let i=1;i<a.length;i++)face([a[i-1],a[i],b[i],b[i-1]],web,'prop')
   const [x,h,z]=pt(u,.33,.257)
   slab(x-.008,x+.016,h-.039,h+.039,z-.039,z+.039,brass,'prop')
   slab(x+.016,x+.021,h-.026,h+.026,z-.026,z+.026,leather,'prop')
 }
 line([pt(-.096,.681,0),pt(-.072,.776,0),pt(.072,.776,0),pt(.096,.681,0)],.022,web,'prop',5)
 line([pt(.13,.61,-.189),pt(.142,.46,-.333),pt(.24,.13,-.318),pt(.18,.061,-.074)],.027,leather,'prop')
 spin(...pt(-.323,.084,.003),.081,.456,[[.87,0],[1,.13],[1,.72],[.59,.83],[.59,.86],[.69,.86],[.69,1]],
   [web,0x9cb5ad,0xb5b9a6,0x53524a,web,web,web],10,'prop')
 spin(...pt(-.323,.054,.003),.097,.285,[[.8,0],[1,.24],[.95,.88],[1,1]], [web,olive,leather,web],9,'cloth')
}

// An open pocket notebook, a pencil at the fold and a chipped enamel mug.
function journal({face,beam,line},spin,y){
 const paper=(u,h,d)=>[20.901+.958*u+.287*d,y+h,-246.634-.287*u+.958*d]
 for(const sign of [-1,1]){
   const page=(a,b,h,c)=>{
     const pts=[paper(sign*a,h,-.116),paper(sign*a,h,.116),paper(sign*b,h+.004,.116),paper(sign*b,h+.004,-.116)]
     face(sign<0?pts.reverse():pts,c,'prop')
   }
   page(0,.157,.006,leather)
   page(.003,.146,.021,linen)
   for(let i=0;i<7;i++){
     const z=-.075+.022*i
     beam(paper(sign*.018,.024,z),paper(sign*(.108+.02*sin(i*4)),.027,z),.0025,0x776351,'prop',3)
   }
 }
 beam(paper(.027,.032,-.104),paper(-.032,.033,.076),.009,0xd08636,'prop',5,true)
 const X=20.83,Z=-246.328
 spin(X,y,Z,.083,.152,[[.94,0],[1,.88],[1,.95],[.95,1],[.88,1],[.88,.67]],
   [teal,linen,linen,web,linen,0x452d22],12,'prop')
 line([[X+.068,y+.126,Z],[X+.136,y+.116,Z],[X+.139,y+.054,Z],[X+.073,y+.035,Z]],.013,teal,'prop',5)
}

// Two landscape prints clipped to the cord beside a drying striped towel.
function wallLine({beam,face,line,mul},y){
 const cord=t=>[19.57,y+1.64-.146*sin(PI*t),-248.51+2.7*t]
 line(Array.from({length:13},(_,i)=>cord(i/12)),.009,leather,'prop')
 for(const t of [0,1]){
   const [x,h,z]=cord(t)
   beam([19.44,h,z],[x+.018,h,z],.025,web,'iron',6,true)
 }
 const peg=t=>{
   const [x,h,z]=cord(t)
   beam([x+.018,h-.063,z],[x+.033,h+.042,z+.006],.021,brass,'prop')
 }
 for(const [t,tilt,c] of [[.525,.08,0xcc8a64],[.664,-.102,0x79989a]]){
   const [x,h,z]=cord(t)
   const panel=(pts,d,col)=>face(pts.map(([u,v])=>[x+d-v*.13,h+v-u*tilt,z+u+v*tilt]),col,'prop')
   panel([[-.154,-.23],[-.154,.011],[.154,.011],[.154,-.23]],.001,linen)
   panel([[-.135,-.18],[-.135,-.009],[.135,-.009],[.135,-.18]],.005,c)
   panel([[-.135,-.18],[-.135,-.13],[-.071,-.053],[-.023,-.128],[.08,-.081],[.135,-.124],[.135,-.18]],.009,0x424e58)
   panel([[-.135,-.18],[-.135,-.151],[.135,-.151],[.135,-.18]],.012,teal)
   peg(t)
 }
 const drape=(u,v)=>{
   const [x,h,z]=cord(.122+u*.214)
   return [x+.014+.039*sin(20*u+v)*(.33+v),h+.014-v*(.836+.062*u)+.019*v*sin(u*11),z+.048*v*v]
 }
 const bands=[0,.109,.146,.166,.916,.944,.958,1]
 for(let j=0;j<16;j++)for(let i=1;i<bands.length;i++){
   const u=j/16,w=(j+1)/16,v=bands[i-1],r=bands[i]
   const tint=i===2||i===6?linen:i===3?0xba6c41:teal
   face([drape(u,v),drape(w,v),drape(w,r),drape(u,r)],mul(tint,.9+.11*cos(j*1.3)),'cloth')
 }
 peg(.14);peg(.313)
}
