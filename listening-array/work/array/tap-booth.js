import * as T from 'three'
import {foreground} from './foreground.js'

const {cos,sin,PI}=Math
const X=-25.35,Y=18.45,Z=-213.72
const ink=0x171f24,black=0x101416,teal=0x34575b,steel=0x968775,
      cream=0xdec091,paper=0xffdfa5,rust=0x98411f,red=0xb93920,brass=0xcc8c44

// The long console runs along the front windows, with its return
// against the side glass. Keep the aisle from the hatch clear.
export function tapBooth(solid,k,scene){
 foreground(()=>{
   if(solid){
     for(const [l,r,n,f,h] of [
       [0,6.23,0,1.4,1.01],[4.84,6.23,1.4,4.36,1.01],
       [1.09,5.97,.04,.87,1.56],[4.93,6.08,.87,1.61,1.57],
       [3.24,4.13,2.04,2.92,1.21]
     ])solid(X+l,X+r,Y,Y+h,Z+n,Z+f,{noClimb:true})
     solid(-29.39,-28.64,Y,Y+2.33,-211.07,-209.57,{noClimb:true})
     solid(-29.21,-28.68,Y,Y+.414,-209.43,-208.83,{noClimb:true})
   }
   if(!k)return
   const before=k.group('tapBooth')
   const mount=frames(k,X,Z)
   worktop(mount)
   switchboard(mount)
   logbook(mount)
   dispatch(mount)
   operatorSeat(mount)
   const room=frames(k)
   stores(room)
   boots(room)
   bulletin(room,scene)
   fragments(room)
   k.group(before)
 })
}

// Each instrument is drawn in millimetre-scale detail in its own tilted
// frame, then baked straight into the two shared static geometry buffers.
function frames(k,cx=0,cz=0){
 return (x=0,y=0,z=0,yaw=0,tilt=0)=>{
   const c=cos(yaw),s=sin(yaw),a=cos(tilt),b=sin(tilt)
   function point([u,v,d]){
     const w=d*a-v*b
     return [cx+x+c*u-s*w,Y+y+v*a+b*d,cz+z+s*u+c*w]
   }
   const face=(p,col,m='prop')=>k.face(p.map(point),col,m)
   const beam=(p,q,r,col,n=6,m='prop')=>k.beam(point(p),point(q),r,col,m,n,true)
   const run=(p,r,col,n=5,m='prop')=>k.line(p.map(point),r,col,m,n)
   function panel(u,v,d,w,h,col,cut=0,depth=0,m='prop'){
     const l=u-w/2,r=u+w/2,t=v+h/2,g=v-h/2,e=cut
     const pts=e?[[l+e,g],[r-e,g],[r,g+e],[r,t-e],[r-e,t],[l+e,t],[l,t-e],[l,g+e]]:
       [[l,g],[r,g],[r,t],[l,t]]
     const front=pts.map(([i,j])=>[i,j,d])
     face(front,col,m)
     if(!depth)return
     const back=pts.map(([i,j])=>[i,j,d-depth])
     for(let i=0;i<pts.length;i++){
       const j=(i+1)%pts.length
       face([front[i],back[i],back[j],front[j]],col)
     }
     face(back.reverse(),col)
   }
   const disk=(u,v,d,r,col,n=12)=>face(Array.from({length:n},(_,i)=>
     [u+r*cos(i*2*PI/n),v+r*sin(i*2*PI/n),d]),col)
   return {face,beam,run,panel,disk}
 }
}

function worktop(mount){
 const front=mount(),side=mount(6.23,0,0,PI/2),top=mount(0,1,0,0,PI/2)
 // Rolled metal edge, exposed at the corners and along the operator's side.
 for(const [d,col,inset] of [[-.068,ink,0],[-.023,steel,.006],[0,teal,.024]]){
   top.panel(3.115,-.7,d,6.23-2*inset,1.4-2*inset,col,.115,.043)
   top.panel(5.53,-2.83,d-.001,1.4-2*inset,3.06-2*inset,col,.11,.043)
   top.face([[4.05,-1.34,d+.001],[4.9,-2.19,d+.001],[4.9,-1.34,d+.001]],col)
 }
 const joint=mount(4.11,0,1.4,PI/4)
 joint.panel(.517,.946,0,1.04,.094,steel,0,.05)
 joint.panel(.517,.948,.002,.943,.062,0x3b5655)
 for(const u of [.033,1.003])joint.disk(u,.944,.005,.019,ink,8)
 top.disk(.589,-.835,.003,.149,0x233635,12)
 top.panel(1.953,-1.047,.003,.986,.688,0x213335,.074)
 // The drawers are recessed, with one pulled out an inch.
 function drawers(a,u,offset){
   a.panel(u,.45,1.24,1.11,.9,ink,.035,1.13)
   for(let j=0;j<3;j++){
     const h=.207+j*.269,d=j===offset?1.37:1.266
     a.panel(u,h,d,1.045,.247,j===1?0x294049:0x2c484d,.024,d-1.23)
     a.panel(u,h+.027,d+.006,.35,.095,black,.013)
     a.panel(u,h+.044,d+.031,.307,.029,steel,.006,.031)
     a.panel(u-.388,h+.06,d+.008,.073,.026,0xa58865)
     for(let i=0;i<8;i++){
       const x=u+.38*sin(17*i+4*j),v=h-.116,dz=d+.003
       a.face([[x,v,dz],[x+.047,v,dz],[x+.021,v+.016+.011*cos(i*11),dz]],i%3?steel:rust)
     }
   }
 }
 drawers(front,.72,1)
 drawers(side,3.64,-1)
 front.panel(3.12,.455,.38,4.5,.9,0x1c2c31,0,.22)
 side.panel(1.95,.46,.41,2.7,.92,0x18292c,0,.22)
 front.panel(4.35,.45,1.21,.15,.9,ink,.02,1.06)
 side.panel(2.6,.45,1.21,.15,.9,ink,.02,1.06)
 for(const [a,start,end] of [[front,.18,4.06],[side,2.18,4.18]]){
   for(let i=0;i<26;i++){
     const x=start+(end-start)*(i+.25*cos(i*23))/26,y=.95+.012*sin(i*7)
     const w=.032+.026*cos(i*18.2)
     a.face([[x,y,1.402],[x+w,y-.014,1.402],[x+.71*w,y+.012,1.402]],i%3?0x62442f:cream)
   }
 }
 for(let i=0;i<47;i++){
   const x=.16+(i*.843)%3.86,d=-1.371+.096*(.5+sin(i*5)*.48)**3
   const w=.061+.049*sin(i*3.7)
   top.face([[x,d,.003],[x+w,d-.003,.003],[x+w*1.13,d+.023,.003],[x+.011,d+.013,.003]],i%3?steel:0x9b643e)
 }
 // The enamel near the edge has worn through to the zinc primer.
 for(const [u,v,width] of [[.153,-1.35,.21],[2.775,-1.32,.286],[3.68,-1.35,.14],[4.87,-2.99,.16],[5.06,-4.22,.307]]){
   for(let j=0;j<9;j++){
     const x=u+j*width/9,h=.04+.035*cos(2.41*j+v)
     top.face([[x,v,.005],[x+width/6,v-.007,.005],[x+width/10,v+h,.005],[x,v+h*.63,.005]],j%4?0xc49f76:0x803f28)
   }
 }
}

function switchboard(mount){
 // Raked instrument face with a cast housing behind it.
 const casing=mount(1.11,0,0,PI/2)
 casing.face([[.03,1,0],[.82,1,0],[.545,1.575,0],[.03,1.575,0]],teal)
 mount().panel(2.944,1.28,.54,3.65,.56,ink,.02,.5)
 const bank=mount(1.11,1,.824,0,.45)
 bank.panel(1.835,.315,0,3.67,.642,teal,.069,.043)
 for(const [x,w] of [[.8,1.5],[2.08,1.02],[3.12,.98]]){
   bank.panel(x,.313,.015,w,.565,cream,.023,.016)
   for(const h of [.076,.543])for(const s of [-1,1])bank.disk(x+s*(w/2-.053),h,.019,.017,0x65452c,6)
   for(let j=0;j<11;j++){
     const u=x+(w-.18)*.5*sin(8.49*j+x),v=.03
     bank.face([[u,v,.019],[u+.042,v,.019],[u+.014,v+.022+.017*cos(j*3),.019]],j%3?steel:rust)
   }
 }
 for(const [x,angle] of [[.468,.73],[1.139,2.2]]){
   const y=.309
   bank.beam([x,y,.01],[x,y,.061],.232,ink,24)
   bank.disk(x,y,.065,.213,brass,24)
   bank.disk(x,y,.069,.198,paper,24)
   const tick=(r,a,h)=>[x+r*cos(a),y+r*sin(a),h]
   for(let j=0;j<17;j++){
     const a=3.78-j*.273
     bank.face([tick(.186,a-.044,.072),tick(.186,a+.044,.072),tick(j%4?.15:.114,a,.072)],j>13?red:ink)
   }
   bank.beam(tick(-.045,angle,.079),tick(.168,angle,.079),.01,ink,4)
   bank.disk(x,y,.092,.028,black,8)
 }
 for(const x of [1.802,2.08,2.358]){
   bank.panel(x,.31,.024,.068,.223,ink,.02)
   bank.disk(x,.299,.026,.074,steel,8)
   const h=x===2.08?.207:.398
   bank.beam([x,.299,.033],[x,h,.169],.032,ink)
   bank.beam([x,h,.124],[x,h,.188],.054,paper,7)
 }
 bank.panel(3.12,.22,.054,.48,.313,ink,.027,.04)
 for(const x of [2.925,3.315])bank.panel(x,.22,.122,.06,.28,0x84341e,.021,.073)
 bank.beam([3.12,.18,.073],[3.12,.424,.326],.044,steel,6)
 bank.beam([2.894,.424,.326],[3.346,.424,.326],.072,red,9)
 bank.beam([2.939,.458,.373],[3.303,.458,.373],.011,0xff8e54,4)
 const crt=mount(5.14,1,1.182,PI/4,.36)
 crt.panel(0,.29,0,1.43,.65,teal,.062,.38)
 crt.panel(0,.29,.012,1.31,.573,cream,.033,.019)
 crt.panel(-.177,.29,.036,.829,.496,ink,.066,.04)
 crt.panel(-.177,.29,.041,.745,.407,0x183a32,.05,0,'lit')
 for(let i=0;i<7;i++)crt.panel(-.48+.102*i,.29,.045,.004,.385,0x295043,0,0,'lit')
 crt.run([[-.524,.28],[-.4,.28],[-.34,.34],[-.284,.23],[-.211,.442],[-.156,.162],[-.079,.32],[.065,.274],[.174,.28]].map(([x,y])=>[x,y,.059]),.008,0xb7ffad,4,'lit')
 crt.panel(.409,.409,.034,.299,.115,ink,.008)
 for(const x of [.344,.471]){
   crt.panel(x,.411,.04,.106,.077,0xffbb47,0,0,'lit')
   crt.beam([x,.18,.013],[x,.18,.124],.051,ink,8)
 }
}

function logbook(mount){
 const {panel,beam}=mount(1.93,1,1.035,-.14,PI/2)
 panel(0,0,.025,.923,.576,0x772a1b,.018,.025)
 // Two separate page blocks sag towards the spine.
 for(const s of [-1,1]){
   const x=s*.216
   panel(x,0,.049,.424,.534,0xbe884d,.01,.024)
   panel(x,0,.055,.419,.524,paper,.006,.007)
   for(let i=0;i<7;i++){
     panel(x,.185-i*.061,.059,.398,.004,0x8d8771)
     panel(x-.019+.047*sin(i),.203-i*.061,.06,.137+.04*cos(i),.009,0x766049)
   }
   panel(x-.12,0,.061,.006,.487,0xa75b41)
 }
 beam([.087,.147,.075],[.339,-.144,.075],.012,brass)
 beam([.339,-.144,.075],[.36,-.169,.075],.008,ink)
 const cup=mount(.607,1,.858,-.24)
 for(const [base,h,c] of [[0,.054,paper],[.054,.125,red],[.125,.196,paper],[.196,.239,red]])
   cup.beam([0,base,0],[0,h,0],.119,c,16)
 cup.beam([0,.237,0],[0,.247,0],.122,paper,16)
 cup.beam([0,.247,0],[0,.25,0],.102,0x3e2817,16)
 cup.run([[-.107,.062,0],[-.171,.057,0],[-.202,.098,0],[-.193,.17,0],[-.16,.194,0],[-.094,.185,0]],.019,red)
}

function dispatch(mount){
 const radio=mount(5.41,1,2.59,1.29)
 radio.panel(0,.165,0,.57,.32,ink,.031,.385)
 radio.panel(0,.167,.016,.514,.256,0x605345,.029,.019)
 for(let j=0;j<5;j++)radio.panel(-.102,.079+.04*j,.022,.219,.016,black)
 for(const x of [.082,.178])radio.beam([x,.113,.015],[x,.113,.063],.036,ink,8)
 radio.panel(.127,.212,.024,.177,.051,0xffcb67,.004,0,'lit')
 radio.beam([-.17,.257,-.28],[-.233,.774,-.43],.011,ink)
 const mic=mount(5.197,1,2.404,1.26,.59)
 mic.panel(0,.12,.14,.209,.308,black,.035,.143)
 for(let j=0;j<4;j++)mic.panel(0,.122+j*.031,.145,.163,.013,steel)
 // A handset lead curls over the edge of the counter.
 const cord=[[5.068,1.079,2.464]]
 for(let i=0;i<=68;i++){
   const t=i/68,a=12*PI*t
   cord.push([4.738+.42*(2*t-1)**2+.032*cos(a),1.047-.32*sin(PI*t)**5+.027*sin(a),2.42+t*.522])
 }
 cord.push([5.35,1.085,2.808],[5.57,1.11,2.75])
 mount().run(cord,.014,black,4)
}

function operatorSeat(mount){
 // The chair is turned a little towards the chart.
 const x=3.68,z=2.438,a=.225
 const base=mount(x,0,z,a),pad=mount(x,.55,z,a,PI/2)
 for(let j=0;j<5;j++){
   const theta=j*2*PI/5,c=cos(theta),s=sin(theta)
   base.beam([0,.155,0],[.473*c,.062,.473*s],.049,steel)
   base.beam([.478*c,.012,.478*s],[.478*c,.081,.478*s],.055,black)
 }
 base.beam([0,.096,0],[0,.455,0],.091,ink,9)
 base.beam([0,.288,0],[0,.404,0],.058,steel,9)
 pad.panel(0,0,-.1,.866,.735,0x442920,.1,.084)
 pad.panel(0,0,-.026,.844,.723,rust,.099,.076)
 pad.panel(0,0,0,.806,.692,0xca5726,.087,.029)
 pad.face([[-.325,.093,.004],[-.274,-.031,.004],[.033,-.055,.004],[.183,-.006,.004],[.055,.037,.004]],0x662410)
 pad.face([[-.3,.037,.006],[-.083,-.045,.006],[.109,-.007,.006],[.021,.025,.006]],0xe0ac55)
 for(const u of [-.234,.021]){
   pad.face([[u,-.186,.01],[u+.085,-.178,.01],[u+.113,.33,.01],[u+.03,.33,.01]],cream)
   base.face([[u+.03,.56,-.33],[u+.113,.56,-.33],[u+.113,.519,-.37],[u+.03,.519,-.37]],cream)
   base.face([[u+.03,.519,-.37],[u+.113,.519,-.37],[u+.112,.414,-.37],[u+.03,.428,-.37]],cream)
 }
 const back=mount(x-sin(a)*.309,.57,z+cos(a)*.309,a,-.192)
 back.panel(0,.288,.064,.78,.587,rust,.096,.132)
 back.panel(0,.288,.071,.763,.573,0xcd5922,.091,.014)
 back.panel(0,.288,.075,.747,.557,rust,.092,.004)
 back.panel(0,.066,.114,.15,.443,0x302b27,.022,.044)
 for(const v of [.239,.106])back.disk(0,v,.117,.023,steel,6)
 for(let i=0;i<17;i++){
   const u=-.3+.035*i
   back.face([[u,.559,.077],[u+.018,.524-.014*sin(3*i),.077],[u+.026,.553,.077]],i%3?0xc96d38:cream)
 }
 base.beam([0,.391,0],[0,.399,.376],.055,ink)
 const floor=mount(x,.009,z,0,PI/2)
 for(let i=0;i<45;i++){
   const r=.45+.06*sin(i*173),b=cos(i)*r,d=sin(i)*r
   floor.face([[b,d,.004],[b+.13*d,d-.13*b,.004],[1.026*b,1.026*d,.004]],i%4?0x332e2d:0x856951)
 }
}

function stores(mount){
 const wall=mount(-29.38,0,-209.57,-PI/2)
 wall.panel(.75,1.159,.67,1.487,2.318,ink,.048,.659)
 const flank=mount(-28.71,0,-211.064,PI)
 flank.panel(.34,1.156,.007,.614,2.17,0x374741,.019,.01)
 for(const y of [.184,2.131]){
   flank.panel(.342,y,.019,.594,.037,steel,.003,.012)
   for(const x of [.09,.59])flank.disk(x,y,.022,.014,ink,6)
 }
 for(let i=0;i<22;i++){
   const v=.19+i*.081+.04*cos(i*5)
   flank.face([[.034,v,.011],[.045,v-.047,.011],[.074+.024*cos(6.94*i),v+.023,.011]],i%3?steel:rust)
 }
 for(const u of [.389,1.108]){
   wall.panel(u,1.188,.706,.688,2.187,0x41504b,.027,.046)
   wall.panel(u,1.796,.712,.253,.083,steel,.007)
   wall.panel(u,1.795,.716,.208,.046,cream)
   for(const h of [.242,1.932])for(let i=0;i<4;i++){
     wall.panel(u,h+i*.058,.71,.48,.036,black,.013)
     wall.panel(u,h+.01+i*.058,.729,.48,.014,0x71715e,0,.022)
   }
   wall.panel(u+.211,1.101,.714,.114,.303,ink,.02)
   wall.panel(u+.215,1.099,.748,.029,.162,steel,.008,.039)
   for(let i=0;i<13;i++){
     const v=.17+.14*i+.031*sin(i)
     wall.face([[u-.331,v,.711],[u-.317,v-.079,.711],[u-.284+.029*sin(3.4*i),v,.711]],i%2?rust:steel)
   }
 }
}

function bulletin(mount,scene){
 const wall=mount(-25.46,0,-207,PI)
 wall.panel(0,2.41,.089,2.656,1.48,0x483527,.037,.085)
 wall.panel(0,2.41,.093,2.534,1.352,0x945e36)
 for(const [x,v,w,h,diagram] of [[-.773,2.687,.786,.623,true],[-.848,2.036,.689,.417]]){
   const note=mount(-25.46-x,v,-207.102,PI)
   note.panel(0,0,.001,w,h,paper)
   if(diagram){
     // The larger sheet is a section through the pressure main.
     note.run([[-.32,.087,.011],[-.15,.087,.011],[-.15,.177,.011],[.1,.177,.011],[.1,-.127,.011],[.321,-.127,.011]],.009,teal)
     note.run([[-.3,-.088,.011],[-.023,-.088,.011],[-.023,.045,.011],[.31,.045,.011]],.008,red)
     for(const x of [-.15,.1])note.disk(x,.177,.022,.033,teal,8)
     note.panel(-.107,-.234,.006,.437,.016,0x4d4b45)
   }else for(let i=0;i<6;i++)note.panel(0,(.27-.115*i)*h,.004,w*(.65+.15*cos(2.7*i)),.01,0x796749)
   note.disk(0,.431*h,.009,.024,red,7)
 }
 const pin=mount(-25.929,2.356,-207.112,PI)
 pin.panel(0,0,0,1.438,1.088,paper,.016,.016)
 for(const u of [-.652,.652])pin.beam([u,.476,.004],[u,.476,.043],.029,red,8)
 if(scene)portraits(scene)
}

function fragments(mount){
 // A fallen repair slip and glass from the damaged corner pane.
 const floor=mount(-20.78,.011,-209.05,.2,PI/2)
 floor.panel(0,0,.005,.35,.476,0xb79d73,.033)
 for(let j=0;j<4;j++)floor.panel(0,.093-j*.043,.009,.267,.011,0x6b6050)
 // Loose splinters under the two broken banks, plus a few still on
 // the sill. Their facets follow the outdoor light.
 for(const [x,y,z,yaw] of [[-20.15,.012,-209.27,.2],[-23.87,.011,-213.32,-.21],
   [-26.56,.013,-213.41,.17],[-24.11,1.165,-213.91,0],[-19.74,.012,-211.39,-PI/2]]){
   const glass=mount(x,y,z,yaw,PI/2)
   for(let i=0;i<15;i++){
     const u=.038*i+.08*sin(i*3.47+x),v=.056*cos(i*3.71+z)*(y>1?1:4.97)
     const r=.043+.032*cos(7.23*i+z)
     glass.face([[u,v,.004],[u+r,v+.007,.004],[u+.015,v+r*.8,.007]],i%4?0x7797a9:0xbdd2d9,'painted')
   }
 }
}

// Two slouched leather shaft boots. The sole, toe cap and rolled mouth
// have different profiles so the pair still reads from the stair.
function boots(mount){
 const n=12
 for(const [x,z,a,lean] of [[-29.065,-209.289,-1.726,.034],[-28.967,-208.987,-1.34,-.029]]){
   const boot=mount(x,0,z,a)
   let last
   function ring(h,w,front,back,c,roll=0){
     const points=Array.from({length:n},(_,i)=>{
       const theta=(i+.5)*PI*2/n,u=cos(theta),v=sin(theta)
       return [w*u*(1+.1*v)+lean*h*h*4,h+roll*u,back+(front-back)*(.5+v*.5)]
     })
     if(last)for(let i=0;i<n;i++){
       const j=(i+1)%n
       boot.face([last[i],points[i],points[j],last[j]],c)
     }
     last=points
   }
   ring(.008,.122,.321,-.158)
   ring(.045,.127,.329,-.16,black)
   ring(.061,.126,.325,-.159,0x926038)
   ring(.095,.116,.311,-.147,0x422923)
   ring(.13,.102,.263,-.147,0x8e4e28)
   ring(.185,.101,.124,-.138,0x69381d)
   ring(.221,.107,.111,-.139,0x513120)
   ring(.269,.095,.092,-.129,0x784221,.013)
   ring(.347,.115,.093,-.149,0x8f572d,-.012)
   ring(.367,.13,.102,-.154,0xb57334,lean*.43)
   ring(.423,.13,.102,-.154,0xd09347,lean*.64)
   ring(.429,.093,.084,-.125,0xffce89,lean*.63)
   ring(.316,.065,.048,-.089,0x2b1b15)
   boot.face(last.reverse(),black)
   for(let j=0;j<4;j++){
     const h=.179+j*.046,d=[.148,.123,.111,.104][j]
     for(const sign of [-1,1]){
       const u=sign*.063+lean*h*h*4
       boot.beam([u,h,d-.064],[u,h,d],.015,brass)
       boot.beam([u,h,d],[-sign*.057+lean*h*h*4,h+.042,d-(j?.003:.017)],.009,cream,4)
     }
   }
   for(let j=-2;j<=2;j++){
     const d=.306-.033*j*j
     boot.face([[j*.039,.084,d],[j*.039+.031,.086,d-.011],[j*.039+.01,.118,d-.014]],0xe2ab67)
   }
   for(const s of [-1,1])for(let j=0;j<4;j++)
     boot.panel(s*.105,.024,.005+.047*j,.041,.034,ink,.006,.023)
 }
}

// Two portraits in ink on a single, lightly ruled page from the shift book.
function portraits(scene){
 const sheet=document.createElement('canvas')
 sheet.width=960;sheet.height=720
 const p=sheet.getContext('2d')
 const pen='#28232d',wash='#ba6650',stock='#ffe3ac',blue='#3b4450'
 p.fillStyle=stock;p.fillRect(0,0,960,720)
 p.fillStyle='#ddbd91'
 for(let j=44;j<720;j+=36)p.fillRect(0,j,960,1.7)
 p.lineCap='round';p.lineJoin='round'
 function stroke(d,fill='',w=6,c=pen){
   const shape=new Path2D(d)
   if(fill){p.fillStyle=fill;p.fill(shape)}
   p.lineWidth=w;p.strokeStyle=c;p.stroke(shape)
 }
 function dot(x,y,r,c=pen){
   p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,2*PI);p.fill()
 }
 for(let j=0;j<2;j++){
   p.save()
   p.translate(j?686:274,j?333:324)
   p.rotate(j?-.102:.092)
   if(j)p.scale(-1,1)
   // Loose ponytail and soft curls behind the ears.
   if(j){
     stroke('M-99 -122 C-218 -263 -270 -57 -167 -66 Q-197 -67 -190 -37 Q-150 -69 -135 -37','#e1ac80')
     stroke('M-128 -119 Q-180 -166 -211 -113 M-169 -112 Q-185 -106 -173 -83','',3)
   }else{
     stroke('M-143 -41 Q-197 -8 -175 106 Q-160 161 -215 166 Q-176 193 -149 153 Q-228 260 -86 253 L137 232 Q187 177 134 20Z',blue)
     stroke('M-152 81 Q-135 151 -176 167 M-130 120 Q-195 255 -96 230','',4,stock)
   }
   // Jacket lapels and scarf.
   stroke('M-168 322 Q-178 233 -90 198 L-58 166 L-50 97 L55 112 L68 183 Q147 201 182 310',j?'#e3c18f':stock)
   stroke('M-66 164 Q-48 219 72 175 L104 211 L17 303 L-101 198Z',j?blue:wash)
   stroke('M-142 318 L-140 272 M-102 201 L-132 251 L-83 248 L-12 323 M101 203 L131 246 L101 248 L60 325')
   stroke('M-56 203 Q-10 236 56 212','',4,stock)
   // Cat ears, cheek tufts and muzzle.
   stroke('M-135 -39 L-161 -199 Q-155 -238 -54 -129 Q24 -164 81 -134 Q158 -218 151 -180 L136 -40 Q173 19 150 61 L173 89 L138 82 L152 102 Q110 96 64 130 Q31 158 -11 137 L-100 91 L-142 91 L-119 71 L-159 64 Q-130 27 -135 -39Z',stock)
   stroke('M-128 -72 L-143 -178 L-76 -125Z M92 -116 L136 -165 L124 -70Z','#df9682',4)
   if(j){
     stroke('M-126 -31 L-57 -19 L-130 -4 M-139 16 L-74 18 L-123 43 M131 7 L105 23 L143 30',wash,4,wash)
     stroke('M-133 -53 Q-161 -123 -58 -147 Q58 -183 132 -96 L146 -51 Q87 -129 47 -110 Q89 -84 38 -45 Q49 -82 9 -85 Q-37 -90 -97 -44 L-71 -87 Q-136 -53 -135 36 Q-159 13 -133 -53Z','#cc8c69')
     stroke('M-115 -98 Q-55 -160 42 -132 M-70 -104 Q-24 -138 18 -121 M65 -127 L95 -100','',4)
   }else{
     stroke('M-158 91 Q-185 -144 -17 -164 Q127 -185 152 -45 Q135 -91 58 -109 Q54 -58 118 -47 Q32 -37 14 -84 Q-10 -48 -87 -38 L-64 -78 Q-140 -32 -130 68 L-140 41Z',blue)
     stroke('M-132 -55 Q-94 -144 2 -147 M-61 -83 Q-28 -89 -12 -120 M53 -133 L89 -120','',4,stock)
   }
   stroke('M-77 -24 Q-44 -47 3 -22 M78 -24 Q105 -42 130 -28','',6)
   // One wink, dark winged lashes and reflected pinpoints.
   if(j)stroke('M-83 -4 Q-65 12 -49 4 Q-19 -7 6 21 Q-51 7 -72 20Z',pen,5)
   else{
     stroke('M-92 -10 Q-66 0 -44 -1 Q-17 -3 10 23 Q-55 51 -92 -10Z','#fff2cf')
     stroke('M-86 -14 Q-72 6 -30 1 L-58 -6 Q-66 -4 -86 -14Z',pen,6)
     dot(-27,17,14);dot(-23,11,4,stock)
   }
   stroke('M65 23 Q86 -6 108 0 L131 -6 Q116 34 65 23Z','#fff2cf')
   dot(j?86:96,14,11);dot(j?84:98,10,3,stock)
   stroke('M19 51 Q38 45 54 53 L38 65Z',wash,4)
   stroke('M38 65 Q30 93 -6 73 M38 65 Q50 91 75 73','',5)
   if(j)stroke('M-3 76 Q31 127 63 80 Q49 87 38 72 Q26 88 -3 76Z',wash,4)
   else stroke('M8 96 Q27 111 45 92','',4)
   for(const s of [-1,1]){
     for(let i=0;i<3;i++){
       const u=s<0?-36:112
       stroke('M'+u+' '+(48+i*10)+' q'+s*60+' '+(i*12-12)+' '+s*98+' '+(i*21-14),'',3.4)
     }
   }
   stroke('M-98 75 Q-127 106 -103 119 Q-79 113 -87 91',stock,5)
   dot(-103,117,8,wash)
   p.restore()
 }
 stroke('M460 138 C375 66 457 51 469 90 C509 36 547 88 460 138Z',wash,6)
 stroke('M432 64 l-22 -27 M479 49 l5 -22 M513 67 l28 -20 M830 539 q29 2 35 -30 q3 30 35 36 q-31 8 -37 37 q-1 -37 -33 -43Z','',5,wash)
 stroke('M97 667 Q354 645 477 665 T862 657','',4)
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const material=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x9c714c})
 const art=new T.Mesh(new T.PlaneGeometry(1.404,1.053),material)
 art.rotation.y=PI
 art.position.set(-25.929,Y+2.356,-207.119)
 art.name='Last Tap · shift book sketches'
 scene.add(art)
}
