import {foreground} from './foreground.js'
import {cellPaint} from './cell-paint.js'
import {spall} from './spall.js'

// All dimensions from the sill. Positive u runs to the right from the street.
const P=(u,y,d)=>[-37.5-u,8+y,-245.6+d]
const ink=0x162129,tar=0x0d1518,slate=0x465259,tin=0x88918a,cream=0xe9d6ab
const rust=0xb34d29,oxide=0x733621,gold=0xe49a30,teal=0x427a76
const charge=0x67feee,warm=0xffcf80
export function cellWorks(solid,k){
 const bounds=(a,b,l,h,d,D)=>[-37.5-b,-37.5-a,8+l,8+h,-245.6+d,-245.6+D]
 const box=(a,b,l,h,d,D,c,m='iron')=>k?.slab(...bounds(a,b,l,h,d,D),c,m)
 function body(a,b,l,h,d,D,c,m){
   solid?.(...bounds(a,b,l,h,d,D))
   box(a,b,l,h,d,D,c,m)
 }
 k?.group('cableCells')
 // Broken shutter, south rack, and the bench. Keep the two approaches clear.
 body(-5.92,-2.2,0,3.5,0,.19,ink)
 body(-2.23,-1.95,0,3.42,-.35,.56,oxide,'wall')
 body(2.01,2.3,0,3.42,-.35,.51,slate,'wall')
 body(2.3,5.92,0,.49,-.07,1.1,slate,'shell')
 solid?.(...bounds(2.31,5.92,.49,3.42,.02,1.1))
 foreground(()=>{
   for(let i=0;i<3;i++){
     const x=-5.27+i*.9
     solid?.(...bounds(x-.43,x+.43,0,i===1?.69:1.38,-.94,-.31))
   }
 })
 body(-5.9,5.9,0,.94,4.16,6,ink,'wall')
 body(-5.91,-5.14,0,2.66,.35,4.16,slate,'wall')
 body(5.56,5.94,.47,2.91,1.54,3.79,slate,'wall')
 if(!k)return
 const tube=(a,b,r,c,n=8,m='iron')=>k.beam(P(...a),P(...b),r,c,m,n,true)
 const wire=(pts,r,c,n=6)=>k.line(pts.map(p=>P(...p)),r,c,'iron',n)
 const panel=(pts,d,D,c,m='iron')=>k.profile(pts.map(([u,y])=>[-37.5-u,8+y]),-245.6+d,-245.6+D,c,m)
 let seed=319
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 cellPaint(k.scene,P)
 // Parts bins made from salvaged traction batteries, complete with terminals.
 function pack(u,y,d,c,lit=false,s=1){
   const b=(a,w,l,h,z,Z,col,m)=>box(u+a*s,u+w*s,y+l*s,y+h*s,d+z*s,d+Z*s,col,m)
   b(-.37,.37,0,.47,0,.49,c,'wall')
   b(-.39,.39,.44,.54,-.02,.51,tar)
   for(const side of [-.255,.255]){
     b(side-.046,side+.046,.54,.62,.19,.31,side>0?rust:tin)
     b(side-.035,side+.035,.02,.44,-.017,0,ink)
   }
   b(-.18,.18,.11,.36,-.025,0,ink)
   for(let i=0;i<4;i++)b(-.135+i*.071,-.084+i*.071,.16,.30,-.041,-.02,lit?charge:i===0?gold:slate,lit?'lit':'iron')
   b(-.13,.13,.54,.66,.34,.4,tar)
   b(-.08,.08,.54,.61,.33,.41,tin)
 }
 function loop(u,y,d,w,h,c,r=.036){
   wire(Array.from({length:17},(_,i)=>[u+Math.sin(i*Math.PI/8)*w,
     y+Math.cos(i*Math.PI/8)*h,d+.035*Math.sin(i*Math.PI/4)]),r,c)
 }
 function hazard(u,y,d,n,space=.31){
   for(let i=0;i<n;i++){
     const a=u+i*space
     panel([[a,y],[a+space*.48,y],[a+space*.95,y+.23],[a+.47*space,y+.23]],d,d+.014,i%7===0?0x935b29:gold)
   }
 }
 // Exposed channel and bent, patched rolling door.
 for(let i=0;i<15;i++){
   const y=i*.225,l=-5.91+(i===4?.57:0),r=-2.24-(i<4?.38:0)
   panel([[l,y],[r,y-.13],[r,y+.068],[l,y+.2]],-.095,0,i===7||i===8?oxide:i===6?0x856041:i%5?slate:0x616356,'wall')
 }
 box(-5.91,-5.57,.1,3.42,-.17,-.09,ink)
 for(let i=0;i<17;i++){
   const u=-5.7+rand()*3.31,h=rand()*2.9
   box(u,u+.018+rand()*.034,h,h+.04+rand()*.49,-.103,-.09,i%3?oxide:tin)
 }
 foreground(()=>{
   for(let i=0;i<3;i++){
     const x=-5.27+i*.9,h=[2,1,2][i]
     for(let j=0;j<h;j++)pack(x+.07*rand(),j*.68,-.92+.085*rand(),[rust,tin,teal,slate,gold][i+j*2],false,1.09)
   }
 })
 box(-5.1,-4.39,1.88,2.94,-.21,-.11,ink)
 for(let i=0;i<5;i++)box(-5,-4.51,2+i*.17,2.06+i*.17,-.26,-.21,i===3?rust:slate)
 for(let i=0;i<3;i++)loop(-3.48+i*.075,2.25-i*.032,-.26-i*.06,.37-i*.035,.67,i===2?rust:tar,.046)
 tube([-3.5,2.89,-.47],[-3.5,2.89,.03],.063,tin)
 wire([[-3.5,2.87,-.43],[-3.13,2.69,-.46],[-2.95,1.68,-.39],[-2.98,.92,-.31],[-2.73,.36,-.48]],.04,tar)
 for(const u of [-2.09,2.15]){
   box(u-.20,u+.2,.05,.62,-.43,.61,slate,'wall')
   box(u-.17,u+.17,.62,.86,-.385,.48,gold)
   box(u-.13,u+.13,1.14,3.4,-.396,-.32,ink)
   for(const y of [1.24,2.74,3.25])tube([u,y,-.4],[u,y,-.44],.052,tin,6)
 }
 for(const x of [-4,-1.66,1.66,4])box(x-.082,x+.082,3.75,4,0,6,ink)
 for(let i=0;i<3;i++){
   const y=3.9-.12*i
   wire([[-6,y,-.36],[-5.35,y,-.36],[-3.28,y-.14,-.36],[-2,y,-.36],[1.16,y-.33,-.38],[2.18,y,-.4],[5.34,y,-.37],[6,y,-.37]],.036,i===2?rust:ink)
 }
 for(const u of [-5.35,-2,2.18,5.34])box(u-.06,u+.06,3.54,4.02,-.44,-.23,tin)
 // Lockable stock cage with two banks on rails and a yellow service box.
 box(2.3,5.92,.49,3.43,1,1.1,ink)
 for(let j=0;j<3;j++){
   const y=.49+j*.86
   box(2.3,5.92,y,y+.096,.06,1,slate)
   for(let i=0;i<4;i++){
     if(j===2&&i===2||j===0&&i===1)continue
     pack(2.76+.89*i,y+.096,.32,[teal,rust,cream,tin,oxide,gold,slate][(i+4*j)%7],false,1.08)
   }
 }
 box(2.29,5.95,.11,.401,-.104,-.055,tar)
 hazard(2.36,.14,-.116,10,.35)
 for(let i=0;i<13;i++){
   const u=2.36+.29*i
   box(u-.023,u+.023,.47,3.41,-.02,.035,i%3?ink:oxide)
 }
 for(const y of [.6,1.36,2.21,3.06])box(2.26,5.92,y,y+.04,-.041,.03,ink)
 box(4.64,5.61,1.02,2.36,-.19,.06,slate,'wall')
 box(4.7,5.56,1.1,2.31,-.23,-.19,0xc58828,'wall')
 panel([[4.81,1.55],[5.45,1.55],[5.13,2.12]],-.257,-.23,ink)
 panel([[5.19,2.03],[4.996,1.78],[5.13,1.78],[5.06,1.6],[5.27,1.86],[5.14,1.86]],-.265,-.25,gold)
 for(let i=0;i<3;i++)box(4.9,5.35,1.19+i*.083,1.226+i*.083,-.25,-.23,ink)
 for(const u of [5.03,5.21])wire([[u,2.34,-.12],[u,3.01,-.12],[u-.51,3.46,-.28],[u-.51,3.66,-.32]],.056,tar)
 for(const [u,d,w,y] of [[4.13,.18,2.73,3.12],[.02,.15,2.45,3.28],[.05,4.39,3.32,3.18],[-3.55,4.73,2.38,3.16]]){
   for(const a of [-.31,.31])tube([u+a*w,y,d],[u+a*w,3.99,d],.027,ink)
   box(u-w/2,u+w/2,y-.12,y+.08,d-.15,d+.14,slate)
   box(u-w*.43,u+w*.43,y-.146,y-.033,d-.178,d+.1,d>4||u>3?warm:cream,'lamp')
 }
 // Rear charging bench. Cut and salvaged paint on the drawers.
 box(-5.86,5.91,.925,1.06,4.02,5.95,tin,'wall')
 box(-5.86,5.91,.861,.955,4.056,4.19,oxide)
 for(let i=0;i<10;i++){
   const u=-5.79+i*1.16
   for(let j=0;j<3;j++){
     const y=.075+j*.25
     box(u,u+1.127,y,y+.216,4.11,4.16,(i===3||i===6)?rust:i===0?tin:teal,'wall')
     box(u+.31,u+.82,y+.096,y+.166,4.055,4.11,tar)
   }
 }
 for(const y of [1.36,2.43,3.36])box(-5.86,5.86,y,y+.054,5.61,5.99,ink)
 for(const u of [-5.22,-4.36,-2.17,2.34,3.29,4.94]){
   box(u-.036,u+.036,1,3.74,5.66,6,slate)
   wire([[u,3.98,4.97],[u,3.36,4.97],[u,3,5.46],[u,1.06,5.46]],.068,u>3?rust:ink)
 }
 for(let i=0;i<6;i++)pack(-5.27+.89*i,1.06,4.46,[rust,teal,cream,tin,gold,oxide][i])
 for(const u of [-3.44,3.09,4.28]){
   tube([u,2.65,5.73],[u,2.65,5.17],.048,ink)
   for(let i=0;i<3;i++)loop(u+i*.06,2.24,5.39-.07*i,.23+i*.032,.44+i*.07,i===2?rust:tar)
 }
 for(let j=0;j<3;j++){
   const y=.5+j*.72
   box(-5.16,-5.056,y,y+.087,.39,4.13,ink)
   for(let i=0;i<5;i++)box(-5.12,-5.07,y+.11,y+.641,.47+i*.715,1.1+i*.715,(j+i)%3?teal:oxide,'wall')
 }
 // Three caged transformer windings.
 for(let i=0;i<3;i++){
   const u=3.13+.92*i,h=i===1?2.16:1.91
   tube([u,1.07,4.74],[u,h,4.74],.364,ink,12)
   for(let j=0;j<6;j++){
     const y=1.18+j*(h-1.26)/6
     tube([u,y,4.74],[u,y+.082,4.74],.376,j%2?rust:0xd68141,12)
   }
   tube([u,h,4.74],[u,h+.18,4.74],.163,tin)
 }
 // Retrofitted extraction fan set into the patch panel on the side wall.
 tube([5.57,1.74,2.66],[5.48,1.74,2.66],.93,oxide,16)
 tube([5.49,1.74,2.66],[5.44,1.74,2.66],.86,tar,16)
 for(let i=0;i<7;i++){
   const a=i*.8976
   const point=(r,t)=>[5.416,1.74+Math.sin(a+t)*r,2.66+Math.cos(a+t)*r]
   k.face([point(.16,0),point(.75,.21),point(.8,.59),point(.35,.54),point(.17,.36)],tin,'wall',[[0,1,2],[0,2,3],[0,3,4],[2,1,0],[3,2,0],[4,3,0]])
 }
 tube([5.42,1.74,2.66],[5.35,1.74,2.66],.191,rust)
 for(let j=-4;j<=4;j++){
   const v=j*.18,L=Math.sqrt(.74-v*v)
   tube([5.345,1.74+v,2.66-L],[5.345,1.74+v,2.66+L],.022,slate,4)
 }
 for(let j=0;j<2;j++){
   const d=2.61+j*.16
   wire([[5.73,2.9,d],[5.73,3.28,d],[5.46,3.56,d],[5.46,3.56,d+2.13],[5.12,3.56,d+2.45],[4.94,3.56,d+2.45]],.061,j?rust:ink)
 }
 // Central dock. A single bright battery and charge ladder mark the pickup.
 box(-1.8,1.8,1.06,2.95,4.86,5.95,ink,'wall')
 box(-1.73,1.73,1.19,2.87,4.815,4.86,0x977659,'wall')
 box(-.96,.96,1.09,2.91,4.71,4.83,tar)
 for(const s of [-1,1]){
   const u=s*1.322
   tube([u,2.45,4.85],[u,2.45,4.68],.274,ink,14)
   tube([u,2.45,4.69],[u,2.45,4.67],.226,cream,14)
   for(let j=0;j<9;j++){
     const a=(j-4)*.52,f=r=>[u+Math.sin(a)*r,2.45+Math.cos(a)*r,4.656]
     tube(f(.157),f(.207),.014,j===8?rust:tar,4)
   }
   tube([u,2.45,4.64],[u+.126*s,2.54,4.64],.025,rust,4)
   box(u-.257,u+.257,1.32,2.049,4.76,4.83,slate)
   for(let i=0;i<4;i++){
     const y=1.39+i*.16
     box(u-.19,u+.06,y,y+.08,4.73,4.76,tar)
     box(u+.11,u+.18,y,y+.08,4.73,4.76,i===3?charge:warm,'lit')
   }
   wire([[s*1.07,2.826,4.76],[s*.73,2.72,4.44],[s*.61,2.19,4.39],[s*.37,2.10,4.41],[s*.37,1.99,4.41]],.056,s===1?rust:slate)
   box(s*.63-.057,s*.63+.057,1.23,2.09,4.19,4.7,tin)
 }
 box(-.74,.74,1.06,1.19,4.022,4.88,slate)
 k.group('cableCellReserve')
 pack(0,1.19,4.064,gold,true,1.43)
 for(let i=0;i<6;i++)box(-.48+.166*i,-.349+.166*i,2.445,2.61,4.675,4.71,charge,'lit')
 k.group('cableCells')
 for(let i=0;i<8;i++){
   const u=-1.88+i*.48
   box(u,u+.31,.012,.019,-.61,-.36,i%3?gold:0x9c6138,'wall')
 }
 for(const x of [-1.72,1.72]){
   box(x-.116,x+.116,.006,.018,-.19,4,ink)
   for(let i=0;i<22;i++)box(x-.091,x+.091,.018,.023,-.12+i*.182,-.062+i*.182,slate)
 }
 // Peeling paint around the old bolt holes and on the cabinet doors.
 const scuff=(u,y,d,w,h,count)=>{
   for(let i=0;i<count;i++){
     const x=u+rand()*w,Y=y+rand()*h,s=.018+rand()**2*.097
     k.face([P(x,Y,d),P(x+s,Y-.024,d),P(x+s*1.38,Y+s*.31,d),P(x+s*.44,Y+s*.57,d)],
       [oxide,tin,ink,0x8e5d3d][i%4],'iron')
   }
 }
 scuff(-5.76,.07,4.095,11.4,.76,84)
 scuff(-5.74,.81,-.112,3.28,2.4,51)
 scuff(4.71,1.13,-.239,.72,1.08,25)
 scuff(2.37,.145,-.124,3.36,.206,30)
 for(const u of [-2.09,2.15]){
   scuff(u-.109,1.3,-.407,.15,2.02,14)
   scuff(u-.137,.625,-.394,.21,.18,9)
 }
 // The stock cage has a latched access panel inside the workshop.
 for(let i=0;i<3;i++){
   const u=2.43+i*1.12
   box(u,u+1.04,.24,3.12,1.1,1.152,i===0?oxide:slate,'wall')
   for(let j=0;j<5;j++)box(u+.11,u+.93,2.35+.119*j,2.419+.119*j,1.151,1.192,ink)
   box(u+.78,u+.86,1.33,1.65,1.15,1.23,tin)
 }
 spall(k,...P(-4.01,0,-1.02),1.97,.43,37,.22,.22)
 spall(k,...P(5.21,0,-.68),.76,.46,21,.21,.16)
 spall(k,...P(-3.85,0,3.55),.79,.4,12,.2,.32)
 k.group('cablePlaza')
}

