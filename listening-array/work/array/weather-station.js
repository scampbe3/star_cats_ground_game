import {foreground} from './foreground.js'
// Instrument faces, optics and furnishings share the four station batches.
const {cos,sin,PI}=Math
const ink=0x191c29,steel=0x555465,iron=0x393744,paint=0x888598,worn=0x625462,rust=0x914632,bronze=0xa26438,
      brass=0xf5ac49,gold=0xffd26f,pale=0xf2e8ce,glow=0xffba53,rose=0xc33c2a

function desk(k){
 const {box,beam,line,rand}=k
 const y=.946
 // Rough spliced planks on an angle-iron frame.
 for(const x of [-.74,2.38])for(const z of [1.48,2.55]){
   box(x-.052,x+.052,0,y,z-.05,z+.05,worn)
   box(x-.091,x+.091,0,.15,z-.076,z+.076,ink)
   beam([x,.36,z],[x+(x<0?.5:-.5),y-.061,z],.045,steel)
 }
 for(let j=0;j<6;j++){
   const z=1.28+.24*j
   box(-.91-.01*rand(),2.58,y-.103,y,z,z+.231,j%3===1?0xa56840:0x995737,'floor')
   for(const x of [-.73,2.37])beam([x,y,z+.1],[x,y+.011,z+.1],.022,ink,6)
 }
 for(const x of [-.74,2.38]){
   box(x-.071,x+.071,.746,y,2.706,2.731,steel)
   beam([x,.86,2.731],[x,.86,2.765],.032,ink,6)
 }
 box(-.77,2.46,.73,.826,1.44,1.53,steel)

 // Segmented brass refractor with dark cap and a fork on the azimuth race.
 const cx=.57,cz=2.11
 const base=(h,H,r,c)=>beam([cx,h,cz],[cx,H,cz],r,c,16)
 base(y,y+.047,.312,ink);base(y+.046,y+.092,.274,brass)
 base(y+.093,y+.153,.198,worn);base(y+.153,y+.195,.2,brass)
 base(y+.19,1.49,.076,steel)
 for(const s of [-1,1]){
   beam([cx+s*.129,1.107,cz+s*.058],[cx+s*.081,1.45,cz+s*.036],.052,brass,6)
   beam([cx,1.449,cz],[cx+s*.169,1.449,cz+s*.073],.087,brass,10)
   beam([cx+s*.169,1.449,cz+s*.073],[cx+s*.19,1.449,cz+s*.082],.048,ink,8)
 }
 const axis=(t,side=0,lift=0)=>[cx+.87*t+.494*side,1.59+.124*t+lift,cz-.477*t+.867*side]
 const tube=(a,b,r,c)=>beam(axis(a),axis(b),r,c,16)
 tube(-.62,-.4,.053,brass);tube(-.63,-.59,.082,ink)
 tube(-.41,.19,.116,brass);tube(.18,.81,.097,brass);tube(.8,.91,.125,ink)
 for(const d of [-.41,-.31,.093,.18,.735,.84])tube(d,d+.037,d<.2?.129:.115,d===-.31||d===.18?ink:gold)
 tube(-.645,-.63,.048,0x4c869d);tube(.912,.923,.093,0x417084)
 beam(axis(-.4,.052,.106),axis(.82,.052,.106),.008,0xffda81,4,'lit')
 beam(axis(-.28,.115),axis(-.28,.176),.036,ink,8)
 beam(axis(-.28,.176),axis(-.28,.208),.053,brass,10)

 // Binoculars and a leather carrying loop draped off the edge.
 for(const x of [1.26,1.414]){
   beam([x,1.043,2.622],[x+.047,1.045,2.31],.084,ink,10)
   beam([x+.04,1.043,2.41],[x+.047,1.045,2.318],.093,bronze,10)
   beam([x,1.043,2.62],[x,1.043,2.67],.061,steel,10)
   beam([x,1.043,2.67],[x,1.043,2.684],.045,ink,10)
 }
 line([[1.26,1.06,2.61],[1.21,.961,2.74],[1.23,.721,2.79],[1.28,.634,2.82],
       [1.39,.592,2.82],[1.5,.676,2.79],[1.57,.955,2.74],[1.43,1.052,2.59]],.022,0x773929)
 lamp(k,2.1,y,1.96,1)

 // A field notebook and a pencil.
 box(-.67,-.19,y,.975,1.83,2.39,0x422f28)
 box(-.64,-.2,.975,.992,1.85,2.38,pale)
 for(let j=0;j<6;j++)box(-.56,-.29-rand()*.1,.992,.994,1.92+j*.05,1.926+j*.05,steel)
 beam([-.12,.977,2.34],[.014,.977,1.99],.015,brass,6)

 // Stool and a folded blanket with a loose fringe.
 for(const a of [-1,1])for(const b of [-1,1]){
   const p=[.56+a*.32,0,3.42+b*.25]
   beam(p,[.56+a*.255,.54,3.42+b*.21],.038,steel,6)
   beam([.56+a*.292,.218,3.42+b*.23],[.56-a*.292,.218,3.42+b*.23],.03,steel)
 }
 box(.2,.92,.491,.585,3.13,3.71,worn)
 box(.247,.905,.59,.692,3.155,3.68,0xe7c9a6)
 box(.247,.905,.44,.686,3.674,3.737,0xe7c9a6)
 for(const x of [.32,.41,.684,.731,.811]){
   box(x,x+.039,.693,.701,3.156,3.724,rose)
   box(x,x+.039,.456,.69,3.737,3.743,rose)
 }
 for(let i=0;i<17;i++){
   const x=.263+.038*i
   beam([x,.456,3.721],[x+.024*rand(),.32+.083*rand(),3.756],.009,pale)
 }
}
function lamp(k,x,y,z,s){
 const {beam,line}=k
 const foot=(a,b,r,c,m)=>beam([x,y+s*a,z],[x,y+s*b,z],r*s,c,10,m)
 foot(0,.062,.164,ink);foot(.062,.106,.146,brass)
 foot(.103,.428,.119,0xffbe39,'lamp');foot(.144,.344,.122,0xfff8a2,'lamp')
 foot(.435,.491,.147,bronze);foot(.49,.554,.108,ink)
 for(const a of [.154,.294,.403])foot(a,a+.012,.13,bronze)
 for(const d of [-1,1])for(const b of [-1,1]){
   line([[x+d*s*.11,y+s*.063,z+s*.059*b],[x+d*.141*s,y+s*.21,z+s*.089*b],
      [x+d*.084*s,y+s*.463,z+s*.077*b]],s*.014,ink)
 }
 line([[-.115,.47],[-.152,.647],[-.082,.698],[.082,.698],[.152,.647],[.115,.47]].map(([u,v])=>[x+u*s,y+v*s,z]),s*.018,ink)
}

// Each analog gauge has its own inclined dial, rim, tick marks and needle.
function controls(k){
 const {box,beam,face,trail,rand}=k
 function rack(p,n){
   const upright=p[1]>1.6
   const point=(x,y,z)=>[p[0]+n[2]*x+n[0]*z,p[1]+y,p[2]+n[2]*z-n[0]*x]
   function block(x,X,y,Y,z,Z,c,m){
     const a=point(x,y,z),b=point(X,Y,Z)
     box(Math.min(a[0],b[0]),Math.max(a[0],b[0]),a[1],b[1],Math.min(a[2],b[2]),Math.max(a[2],b[2]),c,m)
   }
   if(!upright){
     block(-.961,.961,0,.747,-.56,.15,steel,'wall')
     block(-.978,.978,.75,.813,-.6,.19,paint)
     block(-.96,.96,.008,.142,.135,.176,ink)
     for(let i=0;i<3;i++){
       const x=-.882+.602*i
       block(x,x+.566,.164,.705,.151,.173,i===2?worn:paint,'wall')
       if(i===0){
         for(let j=0;j<4;j++)block(x+.05,x+.51,.223+.065*j,.258+.065*j,.174,.184,ink)
       }else block(x+.153,x+.426,.613,.648,.176,.227,steel)
     }
   }
   const project=(a,b,h)=>upright?point(a,b,h):point(a,.812+b*.777+.629*h,.084-.629*b+.777*h)
   const quad=(x,X,y,Y,w,c)=>face([project(x,y,w),project(X,y,w),project(X,Y,w),project(x,Y,w)],c)
   quad(-.956,.956,0,.62,0,ink)
   for(const b of [-.956,.956]){
     const a=project(b,0,0),d=project(b,.62,0)
     beam(a,d,.017,steel)
     k.both([a,d,project(b,0,-.4)],steel)
   }
   beam(project(-.963,.619,.007),project(.963,.619,.007),.034,paint)
   for(let i=0;i<3;i++){
     const x=-.637+i*.633
     quad(x-.308,x+.308,.008,.596,.012,rand()<.5?steel:worn)
     for(const a of [-.257,.257])for(const b of [.059,.542]){
       beam(project(x+a,b,.018),project(x+a,b,.032),.021,bronze,5)
     }
     if((i===0&&rand()<.73)||(i===1&&rand()<.37)||i===2){
       const r=.139+rand()*.059,h=.353
       const radial=(t,R,z)=>project(x+R*cos(t),h+R*sin(t),z)
       const unit=(a,b,c,col)=>beam(project(x,h,a),project(x,h,b),c,col,12)
       unit(.015,.064,r+.026,ink);unit(.064,.072,r,0xffdda2)
       const t=rand()*2.52+.28
       for(let j=0;j<=6;j++)beam(radial(j*PI/6,r*.68,.08),radial(j*PI/6,r*.9,.08),.013,ink)
       beam(radial(t,-r*.26,.08),radial(t,r*.78,.08),.018,rust)
       unit(.076,.084,.025,ink)
       for(let j=-1;j<2;j++)beam(project(x+.138*j,.095,.018),project(x+.138*j,.095,.069),.038,j===0?rust:ink,6)
     }else{
       quad(x-.226,x+.226,.235,.511,.017,ink)
       for(let j=0;j<5;j++){
         const v=x-.175+j*.086
         const h=.29+rand()*.166
         quad(v,v+.046,.257,h,.023,rand()<.65?0x327b86:bronze)
         if(j%2)k.face([project(v,h-.024,.026),project(v+.046,h-.024,.026),project(v+.046,h,.026),project(v,h,.026)],0xffac53,'lit')
       }
       for(const a of [-.123,0,.123])beam(project(x+a,.118,.02),project(x+a,.118,.115),.049,ink,8)
     }
     // Chipped enamel along the low edges of each instrument.
     for(let j=0;j<7;j++){
       const u=x+.48*rand()-.24,v=.02+rand()*.04
       face([project(u,.018,.018),project(u+rand()*.046,.018,.018),
             project(u+.02,v,.018),project(u-.014,v*.73,.018)],j%3?0x6e3d2c:0xa66037)
     }
   }
 }
 for(const x of [-3.91,-1.956,3.88])rack([x,0,1.811],[0,0,1])
 for(let i=0;i<3;i++)rack([-4.62,0,2.971+i*1.957],[1,0,0])
 rack([4.51,0,2.971],[-1,0,0])
 for(const y of [1.6,2.24])rack([-5.026,y,3.27],[1,0,0])
 for(const z of [4.71,5.28,6.05,6.68,7.32]){
   box(-5.248,-5.053,1.71,3.396,z-.24,z+.24,steel,'wall')
   box(-5.046,-5.012,2.25,3.14,z-.178,z+.178,ink)
   for(let h=0;h<4;h++)box(-5.02,-5,2.34+h*.194,2.393+h*.194,z-.097,z+.108,rand()<.65?bronze:rust)
   const low=1.475+rand()*.281
   k.line([[-5,2.035,z],[-4.71,1.94,z],[-4.65,low,z+.22],[-4.78,low,z+.39],[-4.98,2.04,z+.48]],.033,rand()<.5?rust:ink)
 }
 for(let i=0;i<4;i++)k.line([[-4.88+i*.081,4.874,2.04],[-4.891+i*.081,3.3,2.12],
     [-4.915+i*.081,1.872,2.02],[-4.871+i*.081,1.6,2.45],[-5.042,1.969,2.79+i*.073]],.034,i===3?rust:ink)
 trail([-4.98,4.93,2.49],1.23,2.5,'z')
 trail([-4.91,1.51,1.74],.93,1.5)
 trail([4.74,1.38,1.85],.58,1.04)
 trail([-5.11,4.85,7.38],1.36,2.71,'z')
}

function bunk(k){
 const {box,beam,line,trail,rand}=k
 box(3.22,5.15,0,.32,8.63,11.65,0x5e3731,'floor')
 box(3.26,5.096,.32,.53,8.67,11.62,0xeac9a4)
 box(3.13,5.14,.456,.613,8.59,10.69,0xb63c23,'wall')
 for(const z of [8.81,8.874,9.91,10.35])box(3.12,5.14,.615,.626,z,z+.052,pale)
 box(3.13,3.35,.613,.696,8.61,10.65,rose)
 box(3.52,4.79,.53,.695,10.965,11.607,0xeedaaf)
 box(4.33,5.14,0,.846,7.61,8.45,worn)
 for(const h of [.14,.47]){
   box(4.29,4.33,h,h+.27,7.67,8.38,paint)
   box(4.23,4.29,h+.12,h+.16,7.91,8.13,ink)
 }
 lamp(k,4.69,.85,8.1,1.18)
 // A sun-bleached rug, patched in a second colour at the foot of the bunk.
 box(.36,3.06,.031,.046,8.88,11.07,0x802b25,'floor')
 for(const x of [.43,.55,2.84,2.96])box(x,x+.042,.046,.053,8.88,11.07,0xdaad65)
 for(let j=0;j<21;j++)for(const z of [8.81,11.07]){
   const x=.41+.126*j
   box(x,x+.047,.034,.044,z-.04*rand(),z+.079,pale)
 }
 for(let j=0;j<3;j++){
   const x=.999+j*.71
   for(const z of [9.38,10.04,10.64]){
     const p=(d,D)=>[x+d,.054,z+D]
     k.face([p(-.32,0),p(0,.219),p(.32,0),p(0,-.219)],j===1?0xc68131:0xc35334)
     k.face([p(-.145,0),p(0,.124),p(.145,0),p(0,-.124)],0x6b2925)
   }
 }
 // Plot the barometer readings in chalk above her pillow.
 box(5.05,5.16,1.23,3.15,9.25,11.92,bronze)
 box(5.01,5.05,1.32,3.05,9.33,11.83,0x213538)
 for(let i=0;i<9;i++)box(5.002,5.01,1.44,2.83,9.49+i*.27,9.5+i*.27,0x55706b)
 for(let i=0;i<5;i++)box(5.003,5.01,1.48+i*.33,1.49+i*.33,9.49,11.65,0x55706b)
 for(const j of [0,1]){
   const pts=[]
   for(let i=0;i<17;i++){
     const z=9.49+i*.135
     pts.push([4.991,2.16+.36*sin(i*.54+j*3)+.22*sin(i*.93+.6*j),z])
   }
   line(pts,.017,j===0?0xdf9c51:0xbad1cf)
 }
 // A salvage locker made into a galley along the back of the room.
 box(-.66,2.68,0,.92,11.43,12.25,steel,'wall')
 box(-.73,2.73,.92,.98,11.38,12.25,0x9a623e,'floor')
 for(let i=0;i<4;i++){
   const x=-.53+.782*i
   box(x,x+.724,.121,.811,11.39,11.42,paint)
   box(x+.23,x+.49,.638,.678,11.35,11.39,ink)
 }
 for(const h of [1.81,2.57]){
   box(-.56,2.64,h,h+.084,11.78,12.24,0x966040)
   for(let i=0;i<9;i++){
     const x=-.43+i*.311
     const top=h+.283+rand()*.24
     beam([x,h+.081,11.996],[x,top,11.996],.115,[paint,rust,pale,steel][i%4],8)
     beam([x,top,11.996],[x,top+.032,11.996],.119,ink,8)
     if(i%3)box(x-.069,x+.069,h+.155,h+.226,11.882,11.9,0xecc173)
   }
 }
 box(1.25,2.41,.981,1.08,11.45,12.17,ink)
 beam([1.98,1.08,11.75],[1.98,1.351,11.75],.196,rust,10)
 beam([1.98,1.347,11.75],[1.98,1.387,11.75],.161,ink,10)
 beam([1.855,1.163,11.75],[1.679,1.325,11.75],.053,bronze,7)
 line([[1.82,1.27,11.75],[1.804,1.49,11.75],[2.149,1.49,11.75],[2.127,1.27,11.75]],.02,ink)
 for(let i=0;i<2;i++){
   const x=1.378+i*.207
   beam([x,1.036,11.449],[x,1.036,11.413],.039,rust,8)
 }
 for(let i=0;i<3;i++){
   const x=-.06+i*.241
   beam([x,.985,11.674],[x,1.18,11.674],.099,pale,9)
   beam([x,1.178,11.674],[x,1.186,11.674],.085,ink,9)
 }
 for(let i=0;i<3;i++){
   const x=-4.84+i*.27
   box(x,x+.231,0,.83,10.02,11.37,steel,'wall')
   box(x,x+.234,.77,.91,10.02,11.37,i%2?rust:bronze)
 }
 for(const z of [9.21,11.51]){
   box(-5.23,-5.064,0,4.93,z,z+.21,iron)
 }
 box(-5.22,-5.1,1.26,3.39,9.542,11.277,0xb87134)
 box(-5.11,-5.06,1.36,3.28,9.621,11.177,0x525969)
 for(let j=0;j<3;j++){
   const z=9.77+.43*j
   box(-5.067,-5.02,2.535,3.076,z,z+.35,pale)
   box(-5.016,-5.005,2.672,3.023,z+.03,z+.32,[0x424986,0x7ba992,0xa06e6c][j],'lit')
   box(-5.012,-4.995,3.03,3.103,z+.137,z+.226,rose)
 }
 trail([3.26,4.86,12.1],2.37,2.86,'x',-1)
 trail([-5.04,4.8,11.61],.77,2.32,'z')
 // One string of warm low-watt cabin lights above the bunk.
 let prev=[5,3.96,7.72]
 for(let i=1;i<=9;i++){
   const t=i/9,pt=[5-4.67*t,3.99-2.26*t*(1-t),7.72+4.5*t]
   beam(prev,pt,.014,ink)
   beam(pt,[pt[0],pt[1]-.109,pt[2]],.056,glow,7,'lamp')
   prev=pt
 }
}

export function weatherStation(k,draw){
 const {body,box,beam,face,rand}=k
 // Leave a broad clear route along the door axis and around the field table.
 body(-5.25,-.98,0,1.3,1.03,1.97)
 body(2.89,5.19,0,1.3,1.03,1.97)
 body(-5.25,-4.43,0,1.3,1.9,7.95)
 body(4.36,5.19,0,1.3,1.9,3.97)
 foreground(()=>{
   body(-.91,2.58,0,.95,1.22,2.731)
   body(.16,.954,0,.68,3.11,3.75)
   body(.13,1.02,.94,1.727,1.32,2.71)
   body(1.92,2.26,.94,1.55,1.8,2.12)
 })
 body(3.13,5.16,0,.622,8.59,11.65)
 body(4.33,5.14,0,1.5,7.61,8.45)
 // The wall cabinet, kettle and shelves share the counter's footprint.
 body(-.73,2.73,0,3.17,11.38,12.25)
 body(-5.2,-4.08,0,.91,10.02,11.37)
 if(!draw)return
 // Grating over the original bridge floor. Clear central band for movement.
 box(-5.28,5.2,.002,.017,1.075,12.26,0x3d3a44,'floor')
 for(let i=-5;i<=5;i++)box(i-.014,i+.014,.017,.024,1.13,12.26,0x231f2a)
 for(let j=2;j<=12;j++)box(-5.24,5.16,.017,.024,j-.014,j+.014,0x231f2a)
 for(const z of [4.08,8.06]){
   box(-4.34,4,.02,.029,z,z+.65,ink)
   for(let j=0;j<6;j++)box(-4.34,4,.029,.035,z+.027+.108*j,z+.064+.108*j,steel)
   for(let i=0;i<47;i++)box(-4.34+.18*i,-4.31+.18*i,.029,.035,z,z+.65,steel)
 }
 for(let i=0;i<44;i++){
   const x=rand()*8.9-4.25,z=rand()*8.9+2.11,r=.037+.086*rand()
   for(let j=0;j<5;j++){
     const a=i+j*1.24
     const v=(b,l)=>[x+cos(b)*r*l,.046+.022*l,z+sin(b)*r*l]
     face([v(a,0),v(a+.7,.45),v(a,1),v(a-.7,.45)],i%3?rose:rust)
   }
 }
 controls(k)
 foreground(()=>desk(k))
 bunk(k)
}
