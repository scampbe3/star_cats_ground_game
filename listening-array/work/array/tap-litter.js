// Service refuse pushed into the dead corner beneath the old louvres.
// Only the sacks occupy Rose's walking space. Filter, cans and scraps
// sit below step height and share a single untextured enamel batch.
const {PI,cos,sin}=Math
const ink=0x1c2830,rim=0x99958a,rust=0x914326,brass=0xc88135,paper=0xdac9a8
export function tapLitter(solid,k){
 solid?.(-25.47,-24.19,9,9.71,-190.29,-189.56,{noClimb:true,cameraPass:true})
 if(!k)return
 const group=k.group('tapLitter')
 const draw=(points,c)=>k.face(points,c,'prop')
 const tube=(p,q,r,c,n=8)=>k.beam(p,q,r,c,'prop',n,true)
 const at=(x,z,a)=>(u,h,v)=>[x+u*cos(a)-v*sin(a),9+h,z+u*sin(a)+v*cos(a)]
 let seed=216
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

 // Asymmetric pleats tighten toward an offset neck. Pull a ripped flap
 // down one side of the larger bag and expose a folded packing label.
 function sack(x,z,r,h,angle,color,torn){
   const p=at(x,z,angle),n=13
   const rings=[[0,.64,0],[.095,.94,0],[.43,1,.04],[.67,.83,-.03],
     [.81,.54,-.14],[.9,.14,-.25],[.97,.164,-.27],[1.08,.38,-.389]]
   const points=rings.map(([y,w,shift],j)=>Array.from({length:n},(_,i)=>{
     const a=2*PI*i/n+.04*j
     const radius=w*r*((i%2 ? .88:1.025)+.075*rand())
     return p(r*shift+radius*cos(a),h*(y+(j===7 ? .15:j===5||j===6 ? .016:.084)*(rand()-.5)),.916*radius*sin(a))
   }))
   for(let j=1;j<points.length;j++)for(let i=0;i<n;i++){
     const b=(i+1)%n,lo=points[j-1],hi=points[j]
     if(torn&&j===3&&(i===8||i===9)){
       const tip=p((i===8?-.36:.29)*r,.29*h,-r)
       draw([lo[b],lo[i],tip],0x55647b)
       draw([lo[b],tip,lo[i]],ink)
       continue
     }
     const c=j===6?brass:color
     const shade=(j===1 ? .45:j===2 ? .85:1)*(i%2 ? .87:1.11)
     draw([lo[i],hi[i],hi[b]],k.mul(c,shade*(.8+.52*rand())))
     draw([lo[i],hi[b],lo[b]],k.mul(c,shade*(.82+.5*rand())))
   }
   draw(points[6].slice().reverse(),ink)
   tube(p(-r*.12,h*.949,0),p(-r*.56,h*.99,-.08*r),.017,brass,5)
   if(torn){
     draw([p(-.44*r,.41*h,-.53*r),p(-.44*r,.63*h,-.52*r),p(.32*r,.61*h,-.55*r),p(.3*r,.42*h,-.55*r)],ink)
     draw([p(-r*.38,.48*h,-r*.8),p(-r*.24,.615*h,-r*.63),p(r*.187,.59*h,-r*.66),p(r*.1,.45*h,-r*.84)],paper)
     draw([p(-r*.38,.48*h,-r*.8),p(r*.1,.45*h,-r*.84),p(.18*r,.404*h,-1.1*r),p(-.31*r,.39*h,-1.07*r)],0xad8b68)
   }
 }
 sack(-24.57,-190,.457,1.016,-.19,0x344559,true)
 sack(-25.22,-189.91,.353,.733,.746,0x38524f,false)

 // A sideways oil strainer with a buckled cartridge and recessed inlet.
 const f=at(-24.7,-190.65,.39)
 const round=(u,v,r,c)=>tube(f(u,.222,0),f(v,.222,0),r,c,16)
 round(-.35,.35,.151,ink)
 for(let i=0;i<20;i++){
   const a=i*PI/10
   const pt=(u,r,t)=>f(u,.222+r*cos(t),r*sin(t))
   const flute=(u,r)=>[pt(u,r-.029,a),pt(u,r,a+.14),pt(u,r-.029,a+.3)]
   const bent=i>11&&i<17
   const plies=[flute(-.314,.198),flute(bent?-.156:.086,bent ? .129:.201),flute(.31,.197)]
   for(let j=1;j<plies.length;j++)for(let side=0;side<2;side++){
     const l=plies[j-1],r=plies[j]
     draw([l[side],l[side+1],r[side+1],r[side]],side?0x59402b:bent?0x8d5228:0xd19e55)
   }
 }
 for(const s of [-1,1]){
   round(s*.306,s*.372,.223,0x425665)
   round(s*.328,s*.346,.229,rust)
   round(s*.371,s*.383,.188,rim)
   round(s*.382,s*.39,.139,ink)
   round(s*.387,s*.403,.083,brass)
   round(s*.402,s*.405,.061,ink)
 }
 // Heavy black gasket and one sheared threaded stud.
 const g=at(-25.3,-190.32,-.51)
 k.line(Array.from({length:16},(_,i)=>g(cos(i*.36)*.183,.027,.129*sin(i*.36))),.022,ink,'prop',5)
 tube(g(.058,.04,-.062),g(.244,.037,-.014),.022,rust,6)
 tube(g(.042,.04,-.067),g(.088,.04,-.055),.046,rim,6)

 function can(x,z,angle,standing,color){
   const turn=at(x,z,angle)
   const p=(u,v,w)=>standing?turn(-v,u+.135,w):turn(u,.086+v,w)
   const band=(lo,hi,r,c)=>tube(p(lo,0,0),p(hi,0,0),r,c,10)
   const sections=[[-.13,.073,0],[-.103,.085,0],[-.069,.085,0],[-.035,.085,0],
     [.016,.061,-.025],[.085,.084,0],[.117,.074,0]]
   for(let i=0;i<10;i++){
     const ring=(j,t)=>{
       const [u,r,h]=sections[j],a=t*PI/5
       const fold=j===4 ? .021*cos(5*a):0
       return p(u+fold,r*cos(a)+h,r*sin(a))
     }
     for(let j=1;j<sections.length;j++)
       draw([ring(j-1,i),ring(j-1,i+1),ring(j,i+1),ring(j,i)],j===3?paper:color)
   }
   band(-.135,-.123,.076,rim)
   band(.113,.125,.076,0xb3b7b5)
   tube(p(.124,.035,0),p(.128,.035,0),.026,ink,7)
   tube(p(.125,-.035,0),p(.128,-.035,0),.018,0x786857,6)
 }
 can(-25.49,-190.64,-.37,false,0xc4452a)
 can(-24.23,-191.03,.87,true,0x3797a5)
 can(-24.84,-191.36,-2.24,false,0xb97621)

 // Crumpled job slips. Fold one ragged edge up, mark the top copy
 // with a stripe, narrow tear-off stubs and a few dim carbon lines.
 function slip(x,z,a,w,d,c){
   const t=at(x,z,a)
   const p=(u,v,h=0)=>t(u*w,.016+h,v*d)
   draw([p(-.5,-.48),p(-.5,.5),p(.5,.5),p(.5,-.36)],c)
   const torn=Array.from({length:7},(_,i)=>p(-.5+i/6,-.61+.122*rand(),.019+rand()*.037))
   for(let i=0;i<6;i++){
     const q=j=>p(-.5+j/6,-.48+.02*j)
     draw([q(i),q(i+1),torn[i+1],torn[i]],k.mul(c,.63+.25*rand()))
   }
   for(let i=0;i<4;i++){
     const l=-.39+i*.14,v=.32-.29*rand()
     draw([p(l,-.28,.003),p(l,.39,.003),p(l+.04,v,.003),p(l+.04,-.28,.003)],0x887461)
   }
   draw([p(.28,-.26,.003),p(.28,.5,.003),p(.42,.5,.003),p(.42,-.26,.003)],rust)
 }
 slip(-25.89,-190.32,.41,.357,.281,paper)
 slip(-26.39,-190.91,-.55,.185,.309,0xb3a27d)
 slip(-25.22,-191.27,1.28,.297,.327,0xc2b59d)
 slip(-24.26,-190.39,-.4,.221,.16,0xd1c5b2)

 // A broken scattering of oily grit and slivers of mortar.
 for(let i=0;i<43;i++){
   const u=-25.34+1.129*(rand()*2-1),v=-190.52+.928*(rand()*2-1)
   const t=at(u,v,rand()*PI),d=.019+.062*rand()**2
   const c=i%3?0x59544c:0xad9881
   const edge=[t(-d,0,d*.28),t(.12*d,0,.72*d),t(.87*d,0,-.12*d),t(-.51*d,0,-.56*d)]
   for(let j=0;j<4;j++)
     draw([edge[j],edge[(j+1)%4],t(.16*d,d*.88,0)],k.mul(c,.58+.47*rand()))
 }
 k.group(group)
}
