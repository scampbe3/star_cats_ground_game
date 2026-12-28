// The middle of the five West Cut service bays has been converted into
// a secondhand store. In this local frame u runs right across the storefront,
// h starts at pavement level, and d runs out towards the sea.
const {PI,sin,cos}=Math
const ink=0x182129,metal=0x374555,slate=0x556174,bronze=0xb4793e,brass=0xe0b069,
      ash=0x9d8b7d,alloy=0xbeb9a5,cream=0xf1ddbd,red=0xc24f30,orange=0xf79f23,rust=0x944524,
      pine=0x84512f,indigo=0x444b70,white=0xffdc91
const base=-49.3,center=-139.5,pitch=5.72
const point=([u,h,d])=>[base-d,4+h,center+u]

export function patchwork(solid,k,ivy){
 if(solid){
   const box=(u,U,h,H,d,D)=>solid(base-D,base-d,4+h,4+H,center+u,center+U)
   for(const sign of [-1,1]){
     const side=(a,b,...rest)=>box(sign>0?a:-b,sign>0?b:-a,...rest)
     side(2.4,14.65,0,6.13,0,2.01)
     for(const u of [2.86,8.58,14.3])side(u-.46,u+.46,0,6.13,2,2.75)
   }
   box(-2.4,2.4,4.86,6.13,0,2.7)
   for(let i=0;i<4;i++)box(-2.58,2.58,4.81-.292*i,5.39-.292*i,2.21+.48*i,2.69+.48*i)
   box(-2.42,2.42,0,1.14,0,1.31)
   box(-2.42,-1.32,1.14,3.41,0,1.05)
   box(1.32,2.42,1.14,3.41,0,1.05)
   box(-1.32,1.32,1.14,3.54,0,.74)
   box(-1.46,1.06,1.14,2.06,.74,1.29)
   box(-1.86,1.86,2.92,3.67,2.83,2.93)
   box(-3.68,-2.46,0,1.48,2.68,3.5)
   box(2.57,3.24,0,.71,2.75,3.44)
   box(3.4,4.78,0,1.37,2.04,2.95)
   box(4.86,6.08,0,.82,2.07,2.97)
   return
 }
 const {face,mul}=k
 const panel=(pts,c,m='iron')=>face(pts.map(point),c,m)
 const slab=(u,U,h,H,d,D,c,m='wall')=>k.slab(base-D,base-d,4+h,4+H,center+u,center+U,c,m)
 const rod=(a,b,r,c,m='iron',n=4,cap)=>k.beam(point(a),point(b),r,c,m,n,cap)
 const line=(pts,r,c,m='iron')=>k.line(pts.map(point),r,c,m)
 const flat=(p,d,c,m)=>panel(p.map(([a,b])=>[a,b,d]),c,m)
 const sheet=(p,c,m)=>{panel(p,c,m);panel(p.slice().reverse(),c,m)}
 let seed=507
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function scar(u,h,d,w,l,c){
   flat([[u,h],[u+w*.26,h-l*.41],[u+w*.63,h-l*.58],[u+w,h-l*.06],
     [u+w*.65,h+l*.34],[u+.4*w,h+l*.23]],d,c,'wall')
 }
 // Layered lintels, roll-up doors and narrow air vents in the piers.
 slab(-14.65,14.65,4.95,6.12,-.02,2.7,cream,'shell')
 for(let i=-2;i<=2;i++){
   const u=pitch*i
   if(i){
     slab(u-2.48,u+2.48,0,5,0,1.89,ink)
     for(let j=0;j<11;j++){
       const h=.065+j*.44,c=[0x717782,0x767d88,0x636e79][(j+Math.abs(i))%3]
       slab(u-2.34,u+2.34,h,h+.421,1.87,2,c)
       slab(u-2.33,u+2.33,h,h+.044,1.99,2.035,slate,'iron')
       for(let n=0;n<5;n++){
         const a=u-2.22+rnd()*4.11,b=h+.085+rnd()*.24
         scar(a,b,2.01,.035+rnd()*.31,.025+rnd()*.11,rnd()<.5?rust:alloy)
       }
     }
     for(const x of [u-1.38,u+1.38]){
       slab(x-.37,x+.37,.39,.59,2,2.055,metal)
       slab(x-.25,x+.25,.45,.53,2.04,2.084,ink,'iron')
     }
     for(const s of [-1,1]){
       const a=u+2.35*s
       slab(a-.09,a+.09,0,4.92,1.99,2.37,metal,'iron')
       rod([a,3.91,2.27],[u+1.56*s,4.97,2.27],.159,metal)
     }
   }
   for(const s of [-1,1]){
     // The cut corner carries the red livery line around the opening.
     const chamfer=[[2.36,3.95],[2.61,3.95],[2.61,5.08],[1.57,5.08]]
     const points=d=>chamfer.map(([a,b])=>[u+s*a,b,d])
     const p=points(2.7),q=points(1.85)
     panel(s<0?p.slice().reverse():p,cream,'shell')
     sheet([p[0],p[3],q[3],q[0]],alloy,'shell')
     if(i){
       const path=[[u,5.67],[u+1.89*s,5.67],[u+2.86*s,4.38]]
       for(let j=0;j<2;j++){
         const [a,b]=path[j],[x,y]=path[j+1]
         const stripe=[[a,b-.16],[x,y-.16],[x,y+.16],[a,b+.16]]
         flat(s<0?stripe.reverse():stripe,2.72,red,'wall')
       }
     }
   }
   // Broken clerestory glass with sections of the dark room visible.
   slab(u-2.71,u+2.71,6.31,10.28,2.69,2.78,ink,'iron')
   slab(u-2.74,u+2.74,6.19,6.41,2.68,2.92,alloy)
   for(let j=0;j<5;j++){
     const a=u-2.63+1.054*j
     slab(a-.048,a+.041,6.36,10.26,2.75,2.87,metal,'iron')
     const glass=mul(0x678893,.47+.43*rnd())
     const H=6.45+rnd()*2.4
     const bottom=[[a+.04,6.42],[a+1,6.42],[a+1,H+.15],[a+.63,H+.53],[a+.46,H+.19],[a+.04,H+.71]]
     const top=[[a+.04,H+1.28],[a+.5,H+.85],[a+.61,H+1.24],[a+1,H+.68],[a+1,10.19],[a+.04,10.19]]
     if((j+i)%3===0)flat([[a+.04,6.42],[a+1,6.42],[a+1,10.19],[a+.04,10.19]],2.796,glass)
     else{
       for(const edge of [bottom,top]){
         const core=[a+.6,edge===top?10.18:6.43]
         for(let v=0;v<5;v++)flat([core,edge[v],edge[v+1]],2.796,glass)
       }
       line(bottom.slice(2).map(([x,y])=>[x,y,2.813]),.015,alloy)
       line([[a+.63,H+.53,2.81],[a+.74,H+.12,2.81],[a+.63,H-.018,2.81],[a+.88,6.44,2.81]],.012,alloy)
     }
   }
   slab(u-2.68,u+2.68,8.92,9.01,2.79,2.86,metal,'iron')
   ivy.push([base-2.91,15.46,center+u+(i%2?-1.65:2.23),1.2+rnd()*1.6,2.5+rnd()*3.1,'z',0,-1])
 }
 for(let j=0;j<6;j++){
   const a=(j-2.5)*pitch
   slab(a-.46,a+.46,0,5.42,-.04,2.7,cream,'shell')
   slab(a-.426,a+.426,0,.31,2.68,2.87,alloy)
   for(const h of [1.51,4.97]){
     slab(a-.139,a+.139,h,h+.65,2.68,2.73,ink,'iron')
     for(let n=-1;n<=1;n++)slab(a+n*.082-.017,a+n*.082+.017,h,h+.65,2.73,2.77,alloy,'iron')
   }
   for(let j=0;j<9;j++)scar(a-.35+rnd()*.55,.38+rnd()*4.52,2.713,.03+.12*rnd(),rnd()*.21,ash)
 }
 // Three salvaged yellow hatch leaves share a pitched frame. The end
 // links are hydraulic stays and the faded indigo skirt hangs inside.
 const lid=(u,f,h=0)=>[u,5.36-1.21*f+h,2.53+1.68*f]
 for(let j=-1;j<=1;j++){
   const u=j*1.71,l=u-.832,r=u+.832
   const edge=[[l,0],[r,0],[r,.93],[r-.08,1],[l+.08,1],[l,.93]]
   const p=edge.map(([a,b])=>lid(a,b)),q=edge.map(([a,b])=>lid(a,b,-.113))
   panel(p.slice().reverse(),j===1?0xeb9725:0xffb62d,'wall')
   panel(q,bronze,'wall')
   for(let i=0;i<6;i++)panel([p[i],p[(i+1)%6],q[(i+1)%6],q[i]],orange)
   for(const a of [l+.15,r-.15]){
     rod(lid(a,.09,-.16),lid(a,.91,-.16),.084,metal)
     for(const f of [.028,.71])rod(lid(a,f,.028),lid(a,f+.082,.028),.067,slate)
   }
   rod(lid(l+.35,.91,.023),lid(l+.92,.91,.023),.069,ink)
   rod(lid(l+.35,.91,.065),lid(l+.86,.91,.065),.046,alloy)
   for(let i=0;i<14;i++){
     const a=l+.02+rnd()*1.34,f=.72+.27*rnd(),w=.018+.17*rnd()
     panel([lid(a,f,.011),lid(a+w*.45,f-.043,.011),lid(a+w,f,.011)],i%2?alloy:rust)
   }
 }
 slab(-2.32,2.32,3.74,4.08,2.34,2.54,metal)
 slab(-2.22,2.22,3.83,3.91,2.52,2.56,bronze,'iron')
 rod([-2.47,3.76,2.52],[2.47,3.76,2.52],.052,ink)
 for(let j=0;j<7;j++){
   const u=-1.89+j*.54
   const drop=.64+rnd()*.21
   const flap=(a,t)=>[u+.526*a-.08*t,3.77-drop*t+.066*t*cos(8*a+j),2.565+t*(.14+.06*cos(6*a))]
   for(let n=0;n<4;n++){
     const a=n/4,b=a+.25,c=n%2?0x50597d:indigo
     sheet([flap(a,0),flap(a,.95),flap(b,.95),flap(b,0)],c,'wall')
     if(.6<rnd())sheet([flap(a,.95),flap(a,1),flap(b,.95)],bronze)
   }
 }
 for(const s of [-1,1]){
   const x=s*2.45
   rod([x,3.37,2.69],[x,4.28,3.87],.099,metal)
   rod([x,3.77,3.21],[x,4.34,3.92],.078,alloy,'iron',6)
   rod([x,3.52,2.69],[x,4.77,2.72],.07,rust)
   const u=s*2.19
   rod([u,4.94,3.09],[u,3.57,3.09],.036,ink)
   const lamp=(h,H,r,c,m='iron')=>rod([u,h,3.09],[u,H,3.09],r,c,m,8,true)
   lamp(3.04,3.66,.213,white,'lamp')
   for(const h of [3.01,3.19,3.48,3.64])lamp(h,h+.036,.24,bronze)
   for(const h of [2.95,3.67])lamp(h,h+.079,.152,ink)
   for(const a of [-1,1])rod([u+a*.156,3,3.244],[u+a*.156,3.66,3.244],.021,metal)
   line([[x,3.4,2.73],[x,2.27,2.81],[s*2.32,2.14,2.83],[u,2.29,2.91],[u,3,3.05]],.032,orange)
   slab(x-.093,x+.093,2.78,3.58,2.68,2.84,metal)
   for(const h of [2.86,3.22,3.46])rod([x,h,2.79],[x,h,2.9],.061,h===3.22?orange:brass,'iron',6,true)
   const edge=2.374*s
   slab(edge-.044,edge+.044,.02,3.96,1.62,1.78,metal,'iron')
   for(const h of [.51,1.72,3.39])slab(edge-.06,edge+.06,h,h+.094,.063,1.73,bronze,'iron')
   rod([edge,1.67,1.61],[edge,1.87,1.61],.069,metal,'iron',6,true)
 }
 // Rough lettering painted across two reclaimed blue boards. A pair
 // of opposing arrows and a brass balance distinguish this bay at dusk.
 for(const x of [-1.61,1.61]){
   slab(x-.053,x+.052,2.91,3.92,2.77,2.86,rust,'iron')
   slab(x-.054,x+.053,3.807,3.91,2.51,2.778,metal,'iron')
 }
 for(const [h,top,col] of [[2.92,3.294,0x245255],[3.304,3.67,0x346469]]){
   slab(-1.86,1.86,h,top,2.838,2.924,col)
   for(const x of [-1.785,1.79])rod([x,h+.21,2.918],[x,h+.21,2.953],.038,bronze,'iron',6,true)
 }
 const marks={
   B:[[[0,0],[0,1],[.49,1],[.67,.86],[.67,.63],[.51,.51],[0,.51]],[[.5,.51],[.69,.36],[.69,.14],[.51,0],[0,0]]],
   U:[[[0,1],[0,.16],[.15,0],[.52,0],[.66,.17],[.66,1]]],
   Y:[[[0,1],[.34,.5],[.68,1]],[[.34,.5],[.34,0]]],
   S:[[[.65,.89],[.54,1],[.13,1],[0,.87],[0,.66],[.15,.52],[.52,.47],[.67,.33],[.67,.13],[.53,0],[.11,0],[0,.09]]],
   E:[[[.61,1],[0,1],[0,0],[.64,0]],[[0,.51],[.5,.51]]],
   L:[[[0,1],[0,0],[.58,0]]]
 }
 for(const [name,left] of [['BUY',-1.636],['SELL',.235]]){
   for(let i=0;i<name.length;i++){
     const h=3.091+rnd()*.029,x=left+.385*i,lean=.052*rnd()-.021
     for(const path of marks[name[i]])for(let j=1;j<path.length;j++){
       const [a,b]=path[j-1],[c,d]=path[j],s=.037/Math.hypot(c-a,d-b)
       const dx=(c-a)*s,dy=(d-b)*s
       const pt=(u,v,p,q)=>[x+.39*u+v*lean+p*dx-q*dy,h+.39*v+p*dy+q*dx]
       flat([pt(a,b,-.66,-1),pt(c,d,.66,-1),pt(c,d,.66,1),pt(a,b,-.66,1)],2.939,0xffe9bb)
     }
   }
 }
 for(const s of [-1,1]){
   const arrow=pts=>flat(pts.map(([x,y])=>[-.117+s*x,3.3+s*(y+.101)]),2.941,orange)
   arrow([[-.217,-.03],[.047,-.03],[.047,.03],[-.217,.03]])
   arrow([[.047,-.095],[.218,0],[.047,.095]])
 }
 for(let i=0;i<72;i++){
   const u=rnd()*3.56-1.805,h=i%3?2.958+rnd()*.669:i%2?2.95:3.637
   scar(u,h,2.95,.018+.128*rnd(),.006+.03*rnd(),i%3?0x295556:bronze)
 }
 // A folded market counter with banked drawers, shelves built from
 // crate ends and a pair of iron uprights carrying the heavy things.
 slab(-2.4,2.4,0,4.96,0,.118,ink)
 for(let j=0;j<16;j++){
   const a=-2.4+j*.3
   slab(a,a+.278,.81,4.7,.101,.17,j%3?0x805037:0x624026)
 }
 slab(-2.37,2.37,1.01,1.13,.19,1.31,pine)
 slab(-2.37,2.37,.94,1.005,1.16,1.29,alloy,'iron')
 for(const u of [-2.29,-1.46,.84,2.28])slab(u-.062,u+.062,0,1.02,1.07,1.2,metal)
 for(let j=0;j<10;j++){
   const u=-1.8+j%5*.87,h=j<5?.029:.48,d=1.06+rnd()*.118
   slab(u-.39,u+.39,h,h+.41,.19,d,[slate,bronze,alloy,rust,metal,alloy,metal,slate,bronze,alloy][j])
   slab(u-.4,u+.4,h+.36,h+.41,d-.04,d+.035,alloy,'iron')
   slab(u-.135,u+.135,h+.17,h+.276,d,d+.032,ink,'iron')
   if(j%3)slab(u+.19,u+.33,h+.06,h+.15,d,d+.02,cream,'iron')
 }
 const crock=0x4b9386,ochre=0xd49433,ruby=0xbc4f38
 const tin=(x,h,d,t,r,c,n=9)=>rod([x,h,d],[x,h+t,d],r,c,'iron',n,true)
 const round=(x,h,d,t,r,c,n=10)=>rod([x,h,d],[x,h,d+t],r,c,'iron',n,true)
 for(const s of [-1,1]){
   for(const x of [s*2.303,s*1.334])slab(x-.036,x+.036,1.13,3.43,.48,.56,metal,'iron')
   for(const h of [1.817,2.436]){
     const u=s*1.835
     slab(u-.492,u+.492,h,h+.064,.17,.899,bronze)
     for(const x of [u-.4,u+.4])rod([x,h-.191,.52],[x,h,.79],.041,metal)
   }
 }
 slab(-2.37,2.37,3.39,3.54,.13,.94,metal)
 slab(-1.39,1.84,3.41,3.48,.92,.96,0xd59c51,'lamp')
 // Bound manuals, enamelled tins, corked bottles and a tied parcel.
 for(let j=0;j<4;j++){
   const x=-1.853+.055*sin(j*4),h=1.134+.132*j,d=.985+.094*cos(j*2)
   const c=[ruby,slate,ochre,crock][j] // faded cloth on the spine
   slab(x-.375,x+.375,h,h+.125,.46,d,c,'iron')
   slab(x-.361,x+.362,h+.022,h+.106,.457,d-.034,cream,'iron')
   for(const u of [-.28,-.22,.264])slab(x+u,x+u+.023,h,h+.125,d,d+.007,brass,'iron')
   slab(x-.138,x+.068,h+.038,h+.079,d,d+.007,alloy,'iron')
 }
 for(let i=0;i<3;i++){
   const x=-2.15+.311*i,c=[ruby,ochre,crock][i],h=1.886
   tin(x,h,.697,.429,.148,alloy)
   tin(x,h+.046,.697,.33,.154,c)
   tin(x,h+.153,.697,.111,.159,cream)
   scar(x-.072,h+.213,.862,.145,.042,c)
   tin(x,h+.418,.697,.036,.154,slate)
 }
 for(const [x,r,H,c] of [[-2.15,.129,.375,crock],[-1.87,.129,.48,rust],[-1.583,.113,.36,0x81a755],[1.514,.125,.401,crock]]){
   const y=2.5+H
   tin(x,2.5,.653,H-.125,r,c)
   tin(x,y-.133,.653,.132,r*.59,c)
   tin(x,y-.026,.653,.047,r*.64,brass)
   tin(x,2.572,.653,.113,r*1.041,cream)
 }
 slab(1.73,2.273,2.5,2.798,.3,.82,ash)
 for(const x of [1.85,2.14])slab(x-.017,x+.017,2.49,2.804,.29,.829,pine,'iron')
 slab(1.717,2.284,2.6,2.64,.294,.835,pine,'iron')
 // A field radio with a telescoping aerial and a rack of rolled blankets.
 slab(1.269,2.264,1.137,1.706,.46,1.046,ruby,'iron')
 slab(1.309,2.224,1.176,1.661,1.046,1.066,cream,'iron')
 round(1.566,1.417,1.06,.032,.211,ink,13)
 for(let j=-2;j<3;j++){
   const r=.204-.017*j*j
   slab(1.566-r,1.566+r,1.413+.064*j,1.436+.064*j,1.09,1.111,slate,'iron')
 }
 slab(1.848,2.18,1.454,1.592,1.066,1.08,ink,'iron')
 slab(1.871,2.137,1.492,1.514,1.08,1.096,white,'lit')
 slab(2.035,2.051,1.46,1.584,1.096,1.101,orange,'lit')
 for(const u of [1.93,2.101]){
   round(u,1.317,1.075,.062,.073,metal)
   rod([u,1.317,1.14],[u+(u<2?.029:-.029),1.371,1.14],.011,alloy)
 }
 for(let i=0;i<12;i++){
   const u=1.322+rnd()*.811,h=i%2?1.193:1.641
   scar(u,h,1.07,rnd()*.062,.012+rnd()*.023,i%3?rust:ash)
 }
 rod([1.34,1.675,.925],[1.114,2.271,.912],.017,alloy)
 line([[1.54,1.7,.749],[1.54,1.79,.749],[1.977,1.79,.749],[1.977,1.7,.749]],.029,ink)
 for(const [u,h,c] of [[1.552,2.027,crock],[1.917,2.027,cream],[1.742,2.302,orange]]){
   round(u,h,.297,.548,.161,c)
   round(u,h,.845,.023,.105,mul(c,.49))
   round(u,h,.867,.016,.061,c)
 }
 // Salvage hangs above the scales. Cookware, short spanners, a coil
 // of cable and a battered red fuel can sit ready to be weighed.
 rod([-1.36,3.09,.42],[1.36,3.09,.42],.047,metal)
 for(const x of [-.993,-.49,-.15,.74])line([[x,2.866,.6],[x+.06,3.062,.553],[x,3.16,.43],[x-.054,3.071,.35]],.017,alloy)
 rod([-.993,2.988,.6],[-.962,2.579,.6],.06,ink)
 round(-.957,2.391,.36,.312,.326,alloy,14)
 round(-.957,2.391,.67,.023,.291,metal,14)
 round(-.957,2.391,.692,.007,.231,slate,14)
 for(const [x,h,c] of [[-.49,2.244,brass],[-.15,2.417,alloy]]){
   round(x,2.881,.54,.072,.09,c,7)
   round(x,2.881,.611,.01,.043,ink,7)
   rod([x,2.868,.593],[x,h,.593],.068,c)
   for(const s of [-1,1])line([[x,h,.593],[x+s*.097,h-.047,.593],[x+s*.097,h-.164,.593]],.052,c)
 }
 for(let i=0;i<3;i++){
   const loop=Array.from({length:15},(_,j)=>[.713+(.29+i*.034)*cos(j*PI/7),2.619+.327*sin(j*PI/7),.49+.072*i])
   for(let j=1;j<loop.length;j++){
     const a=loop[j-1],b=loop[j]
     const extend=(p,q)=>p.map((v,k)=>v+(v-q[k])*.09)
     rod(extend(a,b),extend(b,a),.057,i===1?rust:ochre,'iron',6,true)
   }
 }
 line([[.58,2.898,.647],[.397,2.624,.72],[.471,2.29,.716],[.415,2.126,.7]],.045,ochre)
 slab(.66,.777,2.886,3.013,.413,.724,ink,'iron')
 slab(.665,1.086,1.13,1.766,.562,.936,ruby,'iron')
 line([[.791,1.746,.731],[.853,1.861,.731],[1.023,1.861,.731],[1.023,1.734,.731]],.034,alloy)
 tin(.747,1.754,.733,.064,.074,ink)
 for(const s of [-1,1])rod([.731,1.446-.214*s,.939],[1.032,1.446+.214*s,.939],.028,rust)
 for(let i=0;i<9;i++)scar(.695+rnd()*.27,1.18+rnd()*.54,.941,.023+.07*rnd(),.025,i%2?bronze:alloy)
 // Two mismatched pans on the barter scale. Keep clear space under
 // the arms so the fine chains still read from across the walkway.
 const x=-.325,d=1.099
 slab(x-.273,x+.273,1.135,1.237,.835,1.281,metal,'iron')
 tin(x,1.227,d,.094,.153,brass)
 tin(x,1.304,d,.734,.046,bronze)
 rod([x-.862,2.038,d],[x+.862,1.943,d],.044,brass)
 round(x,1.993,1.059,.11,.1,metal)
 round(x,1.993,1.158,.042,.049,orange)
 for(const s of [-1,1]){
   const u=x+s*.767,y=1.991-s*.043
   for(const t of [-1,1])rod([u,y,d],[u+t*.253,y-.504,d],.014,cream)
   tin(u,y-.584,d,.084,.271,s>0?brass:alloy,10)
   tin(u,y-.631,d,.049,.18,bronze)
   tin(u,y-.516,d,.022,.279,brass,10)
 }
 for(const u of [.352,.491])tin(u,1.444,d,u>.4?.073:.129,.062,metal)
 // Paper labels on wire, marked with two strokes of ink.
 for(const [x,h,d] of [[-1.87,1.815,.913],[1.569,2.438,.938],[-.824,2.298,.699],[.973,2.46,.739],[1.859,1.163,1.33],[-.92,1.132,1.33]]){
   rod([x,h,d-.08],[x+.03,h-.106,d+.03],.009,alloy)
   flat([[x-.041,h-.268],[x+.121,h-.233],[x+.088,h-.061],[x-.067,h-.073]],d+.029,cream)
   for(let j=0;j<2;j++)flat([[x-.022,h-.162-j*.042],[x+.086,h-.145-j*.042],[x+.082,h-.128-j*.042],[x-.026,h-.145-j*.042]],d+.036,j?metal:rust)
 }
 // Split oil cans planted with greens, a folding rack and some salvage.
 function pot(x,y,z,r,h,flowers){
   const can=(a,b,w,c,m='iron')=>rod([x,y+a*h,z],[x,y+b*h,z],r*w,c,m,9,true)
   can(0,.98,1,cream,'wall')
   can(.52,.73,1.02,red)
   for(const a of [0,.93])can(a,a+.068,1.06,metal)
   for(let i=0;i<20;i++){
     const t=i*2.4,a=r*(.84+rnd()),b=r*(.97+rnd())
     const p=(d,v,w=0)=>[x+d*a*cos(t)-w*sin(t),y+h+b*v,z+d*a*sin(t)+w*cos(t)]
     const c=[0x899a3e,0xc9c848,0x6e9434,0x557330,0xa8b534][i%5]
     sheet([p(0,0),p(.47,.8,r*.31),p(1,.39+rnd()*.74),p(.57,.65,-r*.23)],c)
     if(i%3===1){
       sheet([p(.18,.53),p(.81,.79,r*.4),p(1.16,-.5),p(.82,.67,-r*.41)],c)
       sheet([p(1,.06),p(1.06,-.43,.084),p(1.2,-1.13),p(1.13,-.31,-.087)],mul(c,.77))
     }
     if(flowers&&i%2){
       const stem=p(.44,1.4)
       rod(p(.2,.57),stem,.015,0x8a9435)
       rod(stem,p(.49,1.79),.044,0xba88e5,'iron',4,true)
     }
   }
 }
 for(const a of [-3.61,-2.51])for(const d of [2.73,3.41])rod([a,.04,d],[a,1.02,d],.052,metal)
 slab(-3.68,-2.45,.91,.997,2.65,3.49,pine)
 for(const u of [-3.36,-2.78])for(const h of [0,1])pot(u,h,3.09,.26,.54,u>-3&&h===1)
 pot(2.91,0,3.12,.32,.67)
 for(const [u,h,c] of [[5.17,.79,bronze],[5.83,.57,alloy]]){
   slab(u-.28,u+.28,.027,h,2.06,2.88,c)
   for(const a of [-.12,.12])slab(u+a-.028,u+a+.028,.04,h+.014,2.05,2.9,rust,'iron')
 }
 const sign=(u,f)=>[u,.03+1.33*f,2.91-.83*f]
 sheet([sign(3.44,0),sign(4.7,0),sign(4.7,1),sign(3.44,1)],alloy,'shell')
 for(let j=0;j<2;j++){
   const a=3.54+j*.51
   sheet([sign(a,.62),sign(a+.27,.62),sign(a+.55,.91),sign(a+.28,.91)].map(([u,h,d])=>[u,h,d+.017]),red,'wall')
 }
 for(let i=0;i<17;i++){
   const u=3.1+rnd()*2.77,r=.044+.154*rnd(),d=2.95+.22*rnd()
   rod([u,.007,d],[u+.41*r,.83*r,d],r,i%2?alloy:ash,'wall',5,true)
 }
 for(const a of [-8.38,-3.19,3.38,8.62])ivy.push([base-2.83,10.28,center+a,1.31,a===-3.19?3.49:2.43,'z',0,-1])
 // Warm reflected colour under the counter and soot at the wall base.
 for(const [u,U,d,D] of [[-2.41,2.41,.12,1.6],[-3.79,-2.39,2.64,3.55],[2.55,6.21,2.19,3.23],[-14.52,-2.4,1.97,2.3],[2.4,14.52,1.97,2.3]]){
   for(let j=0;j<3;j++){
     const y=.019-j*.0011,p=.092*j
     panel([[u-p,y,d],[u-p,y,D+p],[U+p,y,D+p],[U+p,y,d]],[0x847362,0xb9a38c,0xdac8b4][j],'floor')
   }
 }
 // Tread plates and parallel drain slots set into the old paving.
 for(let i=-4;i<=4;i++){
   const u=i*.462
   slab(u-.215,u+.215,.018,.045,2.11,2.89,slate)
   for(let j=-2;j<=2;j++)slab(u+.079*j-.021,u+.079*j+.021,.04,.051,2.21,2.81,ink,'iron')
 }
}
