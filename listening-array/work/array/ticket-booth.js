// West Cut, between the last promenade buttress and the western portal.
// u runs to the right along the sill, v east into the quarried recess.
export const ticketBay={x:-46,z:-107.435,half:3.065}
const {x:X,z:Z,half}=ticketBay
const fp=(u,h,v)=>[X+v,4+h,Z+u]
const red=0x923e29,stone=0xd9d0b8,trim=0x254044,inside=0x464443,bronze=0xa67744,
      gold=0xc18c47,ink=0x1e252b,wood=0x785039,paper=0xd0b987
const {cos,sin,PI}=Math
const pivot=.39,leafEnd=1.605,top=1.134,post=1.64
const enamel=0x385f60,slate=0x233839,cream=0xcab893,rust=0x863d2d

export function ticketBooth(solid,k,ivy){
 if(solid){
   // Continue the promenade under the hatch at its actual four-metre datum.
   solid(X,X+3,-16,4,Z-half,Z+half,{step:true})
   solid(X,X+.54,4,5,Z-post,Z+pivot-.04)
   solid(X-.315,X+.72,5,4+top,Z-1.69,Z+pivot)
   solid(X-.30,X+.70,5.038,4+top,Z+pivot,Z+leafEnd)
   solid(X,X+3,7.4,8.25,Z-half,Z+half)
   for(const [a,b] of [[-half,-post],[post,half]])solid(X,X+3,4,7.4,Z+a,Z+b)
   solid(X+2.65,X+3,4,7.4,Z-post,Z+post)
   solid(X+2.01,X+2.65,4,6.62,Z-post,Z+.23)
   solid(X+2.09,X+2.65,4,5.16,Z+.23,Z+post)
   solid(X+1.03,X+1.65,4,4.71,Z-.89,Z-.27)
   return
 }
 const previous=k.group('westCutTickets')
 const box=(a,b,h,t,n,f,c,m='iron')=>k.slab(X+n,X+f,4+h,4+t,Z+a,Z+b,c,m)
 const face=(a,c,m='iron')=>{
   const points=a.map(q=>fp(...q))
   k.face(points,c,m)
   k.face(points.reverse(),c,m)
 }
 const rod=(p,q,r,c,n=8,m='iron')=>k.beam(fp(...p),fp(...q),r,c,m,n,true)
 const run=(ps,r,c,n=5)=>k.line(ps.map(p=>fp(...p)),r,c,'iron',n)
 function ring(x,y,d,r,c,w=.012){
   run(Array.from({length:17},(_,i)=>[x+cos(i*PI/8)*r,y+sin(i*PI/8)*r,d]),w,c)
 }
 const wall=(a,b,h,t,n,f,c=stone)=>box(a,b,h,t,n,f,c,'wall')
 // Return the portal's stripe along both jambs and into the recess.
 box(-half,half,-20,0,0,3,stone,'floor')
 wall(-post,pivot-.04,0,1,0,.54)
 wall(-half,half,3.4,4.04,0,3)
 wall(-half,half,4.04,4.25,-.09,3)
 // Follow the rock back on the buttress side, ending at the gate pier.
 wall(-half,1.64,4.04,4.25,3,4.5)
 wall(half-.49,half+.18,4.2,6.88,.48,.98)
 wall(-post,post,0,3.4,2.65,3,inside)
 box(-half,half,4.002,4.038,-.015,0,0x675044)
 wall(-half,pivot-.04,0,.105,-.02,0,0x918271)
 wall(post,half,0,.105,-.02,0,0x918271)
 for(const side of [-1,1]){
   const [a,b]=side<0?[-half,-1.64]:[1.64,half]
   wall(a,b,0,1.66,0,3)
   wall(a,b,1.66,2.24,0,3,red)
   wall(a,b,2.24,3.4,0,3)
   const wedge=[[1.64*side,2.21],[1.64*side,3.4],[.83*side,3.4]]
   for(const d of [0,.38])face(wedge.map(q=>[...q,d]),stone,'wall')
   face([[1.64*side,2.21,0],[.83*side,3.4,0],[.83*side,3.4,.38],[1.64*side,2.21,.38]],0x867666,'wall')
   run([[1.64*side,side<0?1.05:0,-.032],[1.64*side,2.21,-.032],[.83*side,3.4,-.032],[0,3.4,-.032]],.084,trim,6)
   for(const [u,h] of [[1.64,2.21],[.83,3.4]]){
     rod([side*u,h,0],[side*u,h,-.119],.089,trim,8)
     rod([side*u,h,-.119],[side*u,h,-.129],.018,0x927756,9)
   }
   rod([side*1.64,1.24,-.101],[side*1.64,1.24,-.119],.018,0x927756,9)
 }
 const tools={box,rod,face,ring,run}
 serviceCounter(tools)
 ticketOffice(tools)
 deskTools(tools)
 wallHooks(tools)
 counterWear(tools)
 // A dead ceiling strip, with one end of the protective cage torn loose.
 box(-.49,.49,3.365,3.398,.67,1.41,ink)
 box(-.435,.435,3.351,3.366,.73,1.35,0x807762)
 for(const v of [.78,1.05,1.32])rod([-.44,3.346,v],[.44,3.21,v],.018,trim,5)
 rod([.44,3.21,.76],[.44,3.21,1.34],.024,trim,5)
 run([[.38,3.36,.98],[.49,3.155,1.03],[.53,3.03,1.04],[.495,2.98,1.05]],.011,ink)
 // Broken concrete radiating from the lip of the service window.
 function chip(u,h,r){
   for(let i=0;i<7;i++){
     const pt=(j,w,d)=>[u+cos(j*PI*2/7)*r*w,h+sin(j*PI*2/7)*r*w,d]
     face([[u,h,-.01],pt(i,1+(i%2)*.22,-.01),pt(i+1,1+((i+1)%2)*.22,-.01)],i%2?0x685045:0x9c7f67)
     if(i%2)run([pt(i,.9,-.014),pt(i+.22,1.52,-.014),pt(i,2.21,-.014),pt(i+.18,2.67,-.014)],.008,0x4b3830,4)
   }
 }
 chip(.094,.82,.074);chip(1.831,2.13,.087);chip(-.51,3.911,.061)
 ivy.push([X-.11,8.24,Z-1.88,1.54,1.18,'z',0,-1,{seed:12935}],
          [X-.11,8.24,Z+1.36,.84,2.69,'z',0,-1,{seed:12385,shade:.68}])
 // Hang the brass tokens from the outside of the two portal uprights,
 // clear of the pipe collars and the overhead leads within the gallery.
 const gate=-100-Z
 const cable=d=>[gate+d,5.02+.041*d*d,-.74]
 run(Array.from({length:25},(_,i)=>cable(3.82*(i/12-1))),.042,0x51362c,8)
 for(const d of [-3.82,3.82]){
   const [u,h]=cable(d)
   rod([u,h,-.8],[u,h,-.5],.149,bronze,10)
 }
 for(const d of [-.71,0,.71]){
   const [u,h,v]=cable(d)
   ring(u,h-.073,v,.094,bronze,.023)
   rod([u,h-.16,v],[u,h-.3,v],.024,bronze)
   rod([u,h-.51,v-.046],[u,h-.51,v+.046],.25,bronze,20)
   rod([u,h-.51,v-.056],[u,h-.51,v-.046],.214,0xf7b440,20)
   ring(u,h-.51,v-.06,.16,0x996324,.011)
   rod([u,h-.51,v-.089],[u,h-.51,v-.06],.054,0xffdb7e,8)
 }
 k.group(previous)
}

function deskTools({box,rod,ring,run,face}){
 // A hand punch feeds a strip of perforated tickets onto the fixed top.
 box(-1.498,-.978,top,1.184,-.088,.468,slate)
 box(-1.466,-1.016,1.184,1.535,.078,.43,enamel)
 box(-1.477,-1.006,1.499,1.543,.064,.438,trim)
 box(-1.407,-1.071,1.226,1.369,.066,.089,bronze)
 box(-1.389,-1.09,1.27,1.308,.053,.069,ink)
 for(const u of [-1.429,-1.066])box(u,u+.042,1.51,1.728,.255,.309,trim)
 rod([-1.519,1.7,.28],[-.931,1.7,.28],.034,bronze)
 rod([-1.387,1.7,.28],[-1.067,1.7,.28],.141,cream,16)
 rod([-1.066,1.7,.28],[-1.048,1.7,.28],.074,wood,12)
 for(const [h,H,v,V] of [[1.7,1.537,.139,.196],[1.287,1.197,.048,-.077],[1.197,1.143,-.077,-.147],[1.143,1.136,-.147,-.238]]){
   face([[-1.364,h,v],[-1.102,h,v],[-1.102,H,V],[-1.364,H,V]],paper)
 }
 // Printed borders and the perforation between fares follow the bent strip.
 const slip=(x,t)=>[-1.364+x,1.29-.09*t,.045-.125*t]
 for(const t of [.23,.85])rod(slip(.014,t),slip(.248,t),.005,rust,4)
 for(const t of [.42,.58])rod(slip(.064,t),slip(.213,t),.0045,slate,4)
 for(let j=0;j<7;j++)rod(slip(.009+j*.037,.96),slip(.026+j*.037,.96),.004,wood,4)
 for(const t of [.072,.142])box(-1.335,-1.139,1.143,1.147,t-.298,t-.287,red)
 for(let j=0;j<4;j++)box(-1.399+j*.084,-1.331+j*.084,1.411,1.466,.05,.08,j===3?rust:cream)
 rod([-1.016,1.363,.262],[-.938,1.363,.262],.068,bronze)
 rod([-.958,1.363,.262],[-.958,1.627,.078],.022,bronze)
 rod([-.983,1.627,.078],[-.865,1.627,.078],.044,rust,10)

 // Open register with a cloth spine, ruled pages, punch marks and a pencil.
 const centre=-.182
 box(centre-.38,centre+.38,top,1.155,-.164,.394,0x733623)
 box(centre-.039,centre+.039,1.144,1.168,-.179,.401,wood)
 for(const s of [1,-1]){
   const u=centre+s*.191
   box(u-.16,u+.16,1.155,1.177,-.135,.373,0xc19359)
   const at=(x,v,h=0)=>[centre+s*x,1.164+Math.min(.029,.231*x)+h,v]
   for(const [l,r] of [[0,.13],[.13,.36]])face([at(l,-.143),at(r,-.143),at(r,.38),at(l,.38)],paper)
   for(let j=0;j<7;j++){
     const v=.266-j*.052
     rod(at(.051,v,.004),at(.33,v,.004),.003,0x997f58,4)
     if(s<0||j<3)rod(at(.143,v+.017,.004),at(.292-(j%3)*.05,v+.017,.004),.005,0x594135,4)
   }
   rod(at(.255,.322,.005),at(.255,-.111,.005),.003,rust,4)
 }
 rod([-.107,1.201,.36],[.14,1.204,.084],.011,gold,6)
 rod([.14,1.204,.084],[.156,1.202,.068],.007,ink,5)
 // Stamp, ink pad and the old glazed pencil pot.
 box(-.927,-.648,top,1.162,-.181,.019,ink)
 box(-.902,-.67,1.162,1.21,-.157,-.004,bronze)
 rod([-.785,1.21,-.08],[-.785,1.311,-.08],.029,slate)
 rod([-.867,1.313,-.08],[-.701,1.313,-.08],.046,0x962f23,12)
 rod([-.743,top,.472],[-.743,1.344,.472],.097,enamel,14)
 rod([-.743,1.34,.472],[-.743,1.357,.472],.1,bronze,14)
 rod([-.743,1.357,.472],[-.743,1.36,.472],.085,ink,14)
 ring(-.841,1.248,.482,.063,trim,.016)
 for(let j=0;j<4;j++)rod([-.752,1.34,.479],[-.843+j*.055,1.51+(j%2)*.069,.438+j*.016],.013,j%2?gold:rust)
 // Articulated reading lamp clamped to the left edge.
 box(-1.618,-1.46,1.115,1.22,.484,.643,ink)
 for(const v of [.526,.59]){
   run([[-1.539,1.18,v],[-1.496,2.04,v],[-.935,2.311,v],[-.761,2.177,v]],.02,trim,7)
 }
 for(const [u,h] of [[-1.496,2.04],[-.935,2.311]]){
   rod([u,h,.614],[u,h,.497],.061,slate,10)
   rod([u,h,.5],[u,h,.478],.024,gold,8)
 }
 const shade=(i,r,h)=>[-.761+r*cos(i*PI/8),h,.55+r*sin(i*PI/8)]
 for(let i=0;i<16;i++)face([shade(i,.084,2.174),shade(i+1,.084,2.174),shade(i+1,.246,2.037),shade(i,.246,2.037)],0x276664)
 rod(shade(0,0,2.032),shade(0,0,2.059),.253,bronze,16)
 rod(shade(0,0,2.016),shade(0,0,2.032),.23,0xb8864a,16,'lit')
 // A fallen enamel mug beside the flask. Its rim faces the promenade.
 for(const [h,H,r,c] of [[1.15,1.187,.121,slate],[1.187,1.537,.115,rust],[1.537,1.57,.112,bronze],[1.57,1.661,.092,cream]]){
   rod([1.399,h,2.314],[1.399,H,2.314],r,c,12)
 }
 rod([1.106,1.255,2.361],[.99,1.26,2.191],.105,cream,14)
 rod([.99,1.26,2.191],[.978,1.26,2.173],.11,trim,14)
 rod([.977,1.26,2.172],[.974,1.26,2.168],.092,0x322720,14)
 ring(1.141,1.304,2.221,.064,cream,.016)
 for(let j=0;j<4;j++)box(.308,.713-j*.026,1.15+.041*j,1.19+.041*j,2.13+.017*j,2.547,j%2?paper:0x718b86)
}

// The conductor's bag hangs from a peg inside the jamb. The tokens
// clipped to its strap echo the three large brass discs above the gate.
function wallHooks({box,rod,run,face}){
 box(1.587,1.639,2.077,2.191,.764,1.981,trim)
 for(const v of [.89,1.37,1.854]){
   rod([1.6,2.133,v],[1.455,2.152,v],.024,bronze)
   rod([1.462,2.152,v],[1.434,2.156,v],.043,gold)
 }
 for(const s of [-1,1]){
   run([[1.526,2.162,1.37],[1.52,2.061,1.37+s*.108],[1.46,1.323,1.37+s*.293]],.029,0x663c22)
   rod([1.454,1.364,1.37+s*.289],[1.425,1.364,1.37+s*.289],.045,bronze,10)
 }
 box(1.368,1.596,.897,1.337,1.069,1.676,0x865534)
 box(1.343,1.615,1.14,1.362,1.052,1.692,0x9c6737)
 box(1.325,1.352,1.152,1.186,1.05,1.688,wood)
 for(const v of [1.15,1.59]){
   box(1.317,1.36,.977,1.355,v-.032,v+.032,0x462e24)
   box(1.306,1.319,1.062,1.136,v-.05,v+.05,bronze)
   box(1.298,1.309,1.08,1.118,v-.026,v+.026,wood)
 }
 run([[1.474,2.174,.89],[1.478,1.923,.84],[1.459,1.711,.92]],.011,ink)
 for(let i=0;i<3;i++){
   const v=.85+i*.063,h=1.87-i*.096
   rod([1.483,h,v],[1.433,h,v],.066,bronze,12)
   rod([1.435,h,v],[1.426,h,v],.049,gold,12)
   rod([1.426,h,v],[1.421,h,v],.015,slate,8)
 }
 // Clipped shift sheets on the return wall, clear of the lamp arm.
 box(-1.639,-1.578,1.305,2.31,.949,1.918,trim)
 box(-1.579,-1.556,1.347,2.27,.984,1.884,0x8c6442)
 for(const [v,h,d] of [[1.213,1.98,.053],[1.652,1.807,-.062]]){
   const page=(s,t)=>[-1.546,h+t+s*d,v+s-t*d]
   face([page(-.186,.245),page(.186,.245),page(.186,-.245),page(-.186,-.245)],paper)
   for(let i=0;i<6;i++)rod(page(-.134,.136-i*.059),page(.127-(i%3)*.025,.136-i*.059),i?.005:.013,i?slate:red,4)
   rod([-1.56,h+.222,v],[-1.52,h+.222,v],.026,red,8)
 }
}

// Staff access is a drop leaf. Both straps turn on the long edge of
// the fixed desk. The free edge rests on a cleat on the right jamb.
function serviceCounter({box,rod,run}){
 const joint=pivot-.014,leaf=pivot+.014
 box(-1.69,joint,1,1.096,-.31,.72,trim)
 box(-1.64,joint,1.068,1.084,-.315,-.308,bronze)
 box(-1.63,joint,1.096,top,-.30,.72,wood,'wall')
 box(pivot-.069,pivot-.028,0,1,-.021,.566,trim)
 box(pivot-.058,pivot-.037,.098,.93,-.033,-.02,bronze)
 box(1.52,1.64,.985,1.038,-.153,.58,trim)
 for(const v of [-.04,.47])rod([1.623,.83,v],[1.53,1.012,v],.023,trim,5)
 box(leaf,leafEnd,1.038,top,-.30,.7,0x966c49,'wall')
 // A dark edge band, fine brass lip and recessed pull distinguish the leaf.
 box(leaf,leafEnd,1.04,1.079,-.306,-.296,slate)
 box(leaf,leafEnd,1.071,1.079,-.311,-.305,bronze)
 for(const v of [.022,.36])box(leaf,leafEnd,top,top+.002,v,v+.006,0x593c2c)
 box(1.32,1.5,top,top+.005,.074,.347,bronze)
 box(1.335,1.485,top+.005,top+.009,.092,.329,ink)
 run([[1.408,1.143,.107],[1.348,1.159,.146],[1.348,1.159,.28],[1.408,1.143,.31]],.014,gold)
 for(const v of [-.139,.548]){
   for(const s of [-1,1]){
     const x=pivot+s*.094
     box(x-.076,x+.076,top,top+.011,v-.068,v+.068,bronze)
     for(const d of [-.041,.041]){
       const u=x+s*.043
       rod([u,top+.011,v+d],[u,top+.017,v+d],.013,ink,6)
     }
   }
   for(let j=0;j<5;j++){
     const b=v-.092+j*.037
     rod([pivot,top+.015,b],[pivot,top+.015,b+.036],.027,j%2?bronze:gold,10)
   }
 }
 // Bumper plate under the opening and a brass stop at the edge of the desk.
 box(1.601,1.639,.01,.21,.012,.725,slate)
 for(const u of [-1.57,pivot-.082])rod([u,1.044,-.31],[u,1.044,-.325],.022,bronze)
}

// Draughts carry paper and leaves in from the quay. Keep everything
// inside the fixed geometry batches and clear of the hinge knuckles.
function counterWear({face,rod}){
 // Broken tea rings, old gouges and chipped varnish along the front lip.
 for(const [u,v,r,a] of [[.876,.19,.108,.2],[.907,.206,.103,2.9],[1.14,.365,.091,1.3]]){
   const point=(i,w)=>[u+w*cos(a+i*.27),top+.004,v+w*sin(a+i*.27)]
   for(let i=0;i<19;i++){
     if((i+Math.round(4*a))%6===0)continue
     face([point(i,r),point(i+1,r),point(i+1,r-.009),point(i,r-.012)],0x4a3120)
   }
 }
 for(let j=0;j<32;j++){
   const x=[-1.45,-.87,-.57,.17,.47,.92,1.3,1.49][j%8]+.072*sin(4*j)
   const v=-.298+.061*sin(j*14)**4,w=.014+.068*cos(j*2)**2
   face([[x,top+.002,v],[x+w,top+.002,v+.004],[x+w*.27,top+.002,v+.012]],j%3?0xab8053:0x42271b)
 }
 // The last tickets have unspooled down the face of the open drawer.
 const curl=[[-.111,1.211,2.17],[-.109,1.162,2.095],[-.102,1.158,1.99],
   [-.049,1.147,1.81],[.024,1.089,1.669],[.058,.926,1.638],[.116,.826,1.61],[.192,.769,1.564]]
 const strip=(i,w)=>[curl[i][0]+w,curl[i][1],curl[i][2]]
 for(let i=1;i<curl.length;i++){
   face([strip(i-1,0),strip(i-1,.126),strip(i,.126),strip(i,0)],i%2?0xb49a69:0xcbb383)
   rod(strip(i,.012),strip(i,.115),.006,rust,4)
 }
 // Slips blew off the desk and collected against the wall.
 for(const [x,v,a] of [[.61,.36,-.39],[1.22,1.38,.49],[1.29,1.27,-.11],[.37,1.68,1.46],[.93,-.24,.71]]){
   const p=(u,d,h=.008)=>[x+u*cos(a)+d*sin(a),h,v+d*cos(a)-u*sin(a)]
   face([p(-.09,-.14),p(.09,-.14),p(.09,.06),p(-.09,.06)],0x9e8962)
   face([p(-.09,.06),p(.09,.06),p(.09,.11,.018),p(-.09,.157,.041)],paper)
   for(let i=0;i<3;i++)rod(p(-.064,-.102+i*.038),p(.052-i*.013,-.102+i*.038),.005,i?slate:rust,4)
 }
 // Folded, two-tone dead leaves gather below the overhanging ivy.
 for(let i=0;i<52;i++){
   const sill=i<10,x=sill?1.51-.47*sin(i*5)**2:1.55-1.12*sin(i*2.21)**4
   const v=sill?.52+.14*sin(i*13):.54+1.29*cos(i*9.13),a=i*3.71
   const size=.033+.064*cos(i*13)**2,y=(sill?top:0)+.006
   const p=(u,d,h)=>[x+size*(u*cos(a)+d*sin(a)),y+h*size,v+size*(d*cos(a)-u*sin(a))]
   const stem=p(-1,0,.06),tip=p(1,0,.16),ridge=p(.1,0,.31)
   for(const s of [-1,1]){
     const side=p(-.22,.48*s,0)
     face([stem,side,ridge],s<0?0x806130:0xb88b39)
     face([side,ridge,tip],i%3?0x78612b:0x97602a)
   }
 }
}

// Ticket blocks and correspondence above, register drawers below. The
// shallow cabinet on the right leaves a place for the route diagram.
function ticketOffice({box,rod,face,ring,run}){
 const metal=0x41605c,ivory=0xb9a578,ochre=0xa58150
 const stock=[0x893f32,0x477571,0xac834f,0x536670,0x764438,0xaf9c75]
 box(-1.635,1.63,.02,.13,2.19,2.64,ink)
 box(-1.62,.23,.13,1.078,2.04,2.64,slate)
 box(.23,1.62,.13,1.078,2.125,2.64,slate)
 box(-1.635,.25,1.078,1.15,1.993,2.64,wood,'wall')
 box(.25,1.625,1.078,1.15,2.084,2.64,wood,'wall')
 for(const u of [-1.579,-.99,-.401]){
   for(let j=0;j<3;j++){
     const h=.157+j*.302,d=j===2&&u>-.5?.286:0
     box(u,u+.561,h,h+.274,2.012-d,2.05-d,metal)
     box(u+.19,u+.37,h+.137,h+.207,1.998-d,2.013-d,bronze)
     box(u+.211,u+.352,h+.15,h+.192,1.994-d,1.999-d,paper)
     run([[u+.212,h+.094,2.02-d],[u+.212,h+.075,1.963-d],[u+.35,h+.075,1.963-d],[u+.35,h+.094,2.02-d]],.012,bronze)
     if(d){
       for(const x of [u+.024,u+.503])box(x,x+.028,h+.021,h+.233,2.04-d,2.05,slate)
       box(u+.049,u+.505,h+.025,h+.17,2.04-d,2.05,ink)
       for(let i=0;i<5;i++){
         const x=u+.063+.023*sin(3*i),v=1.79+.049*i
         box(x,x+.4,h+.16,h+.304+.048*cos(5*i),v,v+.026,i%2?ivory:ochre)
       }
     }
   }
 }
 for(const a of [.265,.934]){
   box(a,a+.631,.156,1.052,2.092,2.128,metal)
   box(a+.044,a+.587,.203,1.004,2.08,2.093,0x375354)
   const x=a+(a>.5?.089:.54)
   box(x,x+.035,.677,.899,2.044,2.084,bronze)
 }
 box(-1.63,.23,1.15,2.555,2.565,2.648,0x332c28)
 for(const u of [-1.619,.171])box(u,u+.056,1.15,2.55,2.064,2.57,slate)
 for(const h of [1.57,1.89,2.206,2.526]){
   box(-1.628,.243,h,h+.04,2.046,2.57,metal)
   box(-1.63,.246,h+.018,h+.037,2.032,2.047,bronze)
 }
 for(let j=1;j<5;j++)box(-1.563+j*.346,-1.535+j*.346,1.61,2.528,2.11,2.57,metal)
 for(let row=0;row<3;row++)for(let i=0;i<5;i++){
   const h=[1.61,1.93,2.246][row],u=-1.555+i*.346
   if([2,5,8,12,14].includes(i+5*row))continue
   const c=stock[(2*row+5*i)%6],d=2.001+.056*((i*3+row)%5)
   box(u,u+.291,h,h+.145,d,2.453,c)
   box(u+.026,u+.264,h+.145,h+.172,d+.015,2.431,ivory)
   box(u+.068,u+.204,h+.048,h+.109,d-.007,d+.002,paper)
   box(u+.084,u+.155,h+.069,h+.085,d-.011,d-.006,ink)
   if((i+row)%3===0)box(u+.03,u+.245,h+.172,h+.212,d-.075,2.425,ochre)
 }
 for(let i=0;i<5;i++){
   const u=-1.514+.113*i,h=1.442+.052*cos(i*1.7)
   box(u,u+.097,1.15,h,2.108,2.452,stock[i%6])
   box(u+.003,u+.093,1.22,1.244,2.101,2.109,ivory)
   box(u+.017,u+.085,h-.083,h-.045,2.101,2.109,ink)
 }
 // The end volumes have slumped into the gap left by the missing rolls.
 for(const [u,s] of [[-.906,.093],[-.762,.174]]){
   const spine=(x,h,d)=>[u+x+s*h,1.15+.296*h,d]
   face([spine(0,0,2.09),spine(.099,0,2.09),spine(.099,1,2.09),spine(0,1,2.09)],rust)
   face([spine(.099,0,2.09),spine(.099,0,2.42),spine(.099,1,2.42),spine(.099,1,2.09)],wood)
   face([spine(0,1,2.09),spine(.099,1,2.09),spine(.099,1,2.42),spine(0,1,2.42)],ivory)
   rod(spine(.009,.27,2.085),spine(.09,.27,2.085),.012,ivory,4)
 }
 rod([-.309,1.257,2.21],[-.309,1.257,2.48],.107,paper,12)
 rod([-.309,1.257,2.212],[-.309,1.257,2.2],.04,0x382519,10)
 rod([-.102,1.248,2.279],[.043,1.248,2.068],.098,ochre,12)
 rod([.043,1.248,2.068],[.049,1.248,2.06],.034,ink,10)
 // Shortwave set, canvas handle, tuning scale and loose power cord.
 box(-1.36,-.56,2.566,2.94,2.12,2.48,0x96532e)
 box(-1.337,-.583,2.59,2.919,2.099,2.126,ink)
 for(let j=0;j<10;j++)box(-1.308+j*.04,-1.294+j*.04,2.62,2.88,2.084,2.101,0x937057)
 box(-.891,-.615,2.786,2.864,2.09,2.1,ivory)
 for(let j=0;j<9;j++)box(-.872+j*.028,-.863+j*.028,2.823,2.861,2.084,2.092,ink)
 box(-.718,-.704,2.79,2.853,2.077,2.084,rust)
 for(const u of [-.819,-.681]){
   rod([u,2.685,2.099],[u,2.685,2.049],.056,bronze,10)
   rod([u,2.685,2.051],[u,2.685,2.043],.04,slate,10)
 }
 run([[-1.222,2.93,2.24],[-1.184,3.032,2.24],[-.768,3.032,2.24],[-.732,2.93,2.24]],.018,ink)
 rod([-1.29,2.925,2.36],[-1.49,3.328,2.36],.009,0xcdbb95)
 run([[-.56,2.73,2.31],[-.46,2.68,2.37],[-.363,2.57,2.37],[-.22,2.57,2.6],[-.11,2.96,2.655]],.012,ink)
 // Enamel route board with a coastal branch and beach-side interchange.
 box(.292,1.563,1.765,2.99,2.55,2.65,0x182832)
 box(.333,1.524,1.812,2.946,2.533,2.552,0x205058)
 const route=[[.41,2.067],[.613,2.067],[.915,2.369],[1.168,2.369],[1.418,2.619]]
 run(route.map(([u,h])=>[u,h,2.513]),.02,0xe4773f)
 run([[.55,2.761,2.514],[.764,2.761,2.514],[.915,2.61,2.514],[.915,2.369,2.514],[1.092,2.192,2.514],[1.375,2.192,2.514]],.018,0x71c9c2)
 for(const [u,h] of [...route,[.55,2.761],[.915,2.61],[1.375,2.192]]){
   rod([u,h,2.52],[u,h,2.494],.046,cream,10)
   rod([u,h,2.495],[u,h,2.49],.023,ink,10)
 }
 for(let i=0;i<3;i++)box(.421,.69+i%2*.072,2.337+.058*i,2.349+.058*i,2.522,2.534,ivory)
 // A crack through the enamel runs from the loose top mounting screw.
 for(const path of [
   [[1.24,2.946],[1.177,2.78],[1.197,2.727],[1.08,2.644],[1.066,2.56],[.984,2.504]],
   [[1.197,2.727],[1.262,2.694],[1.487,2.743]],
   [[1.08,2.644],[1.02,2.696],[.991,2.689],[.964,2.762]]
 ])run(path.map(([x,h])=>[x,h,2.527]),.007,0x978564,4)
 // Tag board to the left, with the old brass keys and a lighthouse print.
 box(-.426,.205,2.567,3.147,2.496,2.642,0x51382a)
 box(-.477,.241,3.051,3.095,2.407,2.551,bronze)
 for(let j=0;j<3;j++){
   const u=-.318+j*.202,c=j===1?0x8ac7b7:gold,y=2.728-j*.027
   rod([u,3.07,2.492],[u,3.07,2.342],.017,bronze)
   if(j===2)continue
   ring(u,3.018,2.364,.054,gold)
   ring(u,2.925,2.364,.048,c,.014)
   rod([u,2.878,2.365],[u,y,2.365],.012,c)
   for(const t of [y,y+.045])box(u,u+.045,t,t+.021,2.354,2.377,c)
 }
 box(1.163,1.51,1.719,2.11,2.443,2.53,paper)
 box(1.183,1.49,1.766,2.087,2.437,2.445,0x8dc8c9)
 box(1.183,1.49,1.766,1.89,2.432,2.438,0x275471)
 face([[1.305,1.846,2.425],[1.34,2.017,2.425],[1.383,2.017,2.425],[1.397,1.846,2.425]],cream)
 box(1.31,1.405,1.985,2.039,2.416,2.425,red)
 rod([1.342,2.089,2.45],[1.342,2.089,2.411],.018,bronze)
 // A steel stool is tucked under the work side, clear of the hinged leaf.
 const leg=(u,y,d)=>[-.58+u,y,1.34+d]
 for(const s of [-1,1])for(const d of [-1,1]){
   rod(leg(.19*s,.68,.19*d),leg(.27*s,.03,.27*d),.021,slate)
   rod(leg(.27*s,.052,.27*d),leg(.27*s,.01,.27*d),.032,ink)
 }
 run(Array.from({length:17},(_,i)=>leg(.326*cos(i*PI/8),.247,.326*sin(i*PI/8))),.016,bronze)
 rod(leg(0,.65,0),leg(0,.694,0),.305,ink,16)
 rod(leg(0,.694,0),leg(0,.753,0),.302,0x923a25,16)
 for(const u of [-.204,.204])rod(leg(u,.62,.194),leg(u,1.046,.236),.018,slate)
 box(-.83,-.33,.974,1.119,1.552,1.607,0x923a25)
}
