import {contacts} from './contact-shade.js'
import {foreground} from './foreground.js'
import {bluffHeight,pathAt} from './bluff-plan.js'

const {sin,cos,PI,abs,min,max}=Math
const metal=0x3b4247,ink=0x24262b,trim=0x8b8171,brass=0xc8873e,amber=0xf2b547,
      rust=0xae5434,clay=0x894528,linen=0xf6e1b6,wood=0x804e2c

// Both passes use the same coordinate frame. Small sections along the
// angled shelter keep the corner of its seat out of the footpath.
function frame(k,solid,x,y,z,yaw=0){
 const c=cos(yaw),s=sin(yaw)
 const at=([u,h,v])=>[x+c*u-s*v,y+h,z+s*u+c*v]
 function block(l,r,b,t,n,f,flags){
   if(!solid)return
   const count=s?Math.ceil((r-l)/.28):1
   for(let j=0;j<count;j++){
     const w=(r-l)/count,d=f-n,[X,,Z]=at([l+(j+.5)*w,0,(n+f)*.5])
     const dx=(abs(c)*w+abs(s)*d)*.5,dz=(abs(s)*w+abs(c)*d)*.5
     solid(X-dx,X+dx,b+y,t+y,Z-dz,Z+dz,flags)
   }
 }
 const face=(q,t,m='iron')=>k.face(q.map(at),t,m)
 function box(l,r,b,t,n,f,col,m='iron'){
   if(!s)return k.slab(x+l,x+r,y+b,y+t,z+n,z+f,col,m)
   const top=[[l,t,f],[r,t,f],[r,t,n],[l,t,n]]
   const low=top.map(([u,,v])=>[u,b,v])
   face(top,col,m)
   for(let i=0;i<4;i++)face([low[i],low[(i+1)%4],top[(i+1)%4],top[i]],col,m)
   face(low.reverse(),col,m)
 }
 const rod=(a,b,r,t,m='iron',n=8)=>k.beam(at(a),at(b),r,t,m,n,true)
 const line=(q,r,t,m='iron',n=5)=>k.line(q.map(at),r,t,m,n)
 // Eight-sided cushion with a raised soft edge and folded top corners.
 function pad(u,h,v,w,d,H,color,cut=.05){
   const chamfer=(a,b,e,Y)=>[[-a+e,b],[a-e,b],[a,b-e],[a,-b+e],[a-e,-b],[-a+e,-b],[-a,-b+e],[-a,b-e]].map(([x,z])=>[x+u,h+Y,v+z])
   const a=chamfer(w/2,d/2,cut,0),b=chamfer(w/2,d/2,cut,H*.68),t=chamfer(w/2-cut*.54,d/2-cut*.54,cut*.68,H)
   for(let i=0;i<8;i++){
     const j=(i+1)%8
     face([a[i],a[j],b[j],b[i]],k.mul(color,.76))
     face([b[i],b[j],t[j],t[i]],color)
   }
   face(t,color);face(a.reverse(),color)
 }
 return {at,block,box,face,rod,line,pad}
}

// A spare line slung from two walls and a ceiling hook. Leave the
// opening by the foot of the cot loose, with no collision on the linen.
function screens(k,{face,rod,line}){
 const corner=[1.26,2.33,1.57],cord=0xb28a5d
 const span=(a,b,sag)=>{
   const point=t=>a.map((p,i)=>p+(b[i]-p)*t-(i===1?sag*4*t*(1-t):0))
   line(Array.from({length:17},(_,i)=>point(i/16)),.012,cord)
   return point
 }
 const head=span([-.75,2.24,1.57],corner,.09)
 const side=span(corner,[1.26,2.24,-2.43],.177)
 rod([1.26,3.6,1.57],[1.26,3.63,1.57],.076,metal)
 rod([1.26,3.61,1.57],corner,.012,cord)
 for(const [x,y,z] of [head(0),corner,side(1)])
   rod([x,y-.044,z],[x,y+.044,z],.033,wood)
 function sheet(at,a,b,folds,length,cloth,stripe,tie=false){
   const n=folds*8
   const point=(u,v)=>{
     const [x,y,z]=at(a+(b-a)*u),wave=u*folds*2*PI
     const crease=wave+.87*sin(4*u+v*3)*v
     const depth=(.039+.027*v)*sin(crease)+.064*sin(PI*v+u)*v
     const dip=.045*(1-cos(wave))*(1-v)**3
     const h=y-length*v-dip-.041*v*sin(8*u+1.4)-.017*v*cos(crease)
     const pull=tie?-(.55-.51*u)*Math.exp(-22*(v-.46)**2):.21*sin(v*2.95)*u**3
     return at===head?[x+pull*.35,h,z+depth]:[x+depth,h,z+pull]
   }
   const rows=[0,.025,.16,.32,.43,.46,.49,.59,.7,.9,.93,.949,.957,.986,1]
   for(let i=0;i<n;i++)for(let j=1;j<rows.length;j++){
     const l=i/n,r=(i+1)/n,t=rows[j-1],s=rows[j]
     const q=[point(l,t),point(r,t),point(r,s),point(l,s)]
     const tint=t===.9||t===.949?stripe:cloth
     const shade=(t===0||s===1?.77:1)*(.85+.14*sin((i+.5)*PI/4))
     const color=k.mul(tint,shade)
     face(q,color);face([q[2],q[1],q[0],q[3]],color)
   }
   if(tie){
     const [x,y,z]=point(0,.46)
     for(const h of [y,y+.035])
       line([[x-.13,h,z],[x,h,z+.016],[x+.097,h,z-.021],[x+.122,h,-2.41]],.018,cord)
     line([[x,y,z],[x+.073,y-.141,z+.028],[x+.04,y-.335,z+.064]],.016,cord)
   }
   for(let j=0;j<=folds;j++){
     const [x,y,z]=point(j/folds,0)
     const dx=at===head?0:.015,dz=at===head?.015:0
     for(const s of [-1,1])rod([x+s*dx*1.7,y+.056,z+s*dz*1.7],[x+s*dx,y-.059,z+s*dz],.018,brass,'iron',4)
   }
 }
 sheet(head,.014,.949,5,1.97,0x8ca49b,0x586d6c)
 sheet(side,.025,.414,5,1.87,0xeddcb4,0xa35636)
 sheet(side,.753,.984,3,1.92,0xb5c9ba,0x557773,true)
}

function cot(k,solid){
 const local=frame(k,solid,107.44,14.08,-401.32)
 const {block,box,face,rod,pad,line}=local
 block(-.57,.57,0,.62,-1.18,1.18,{step:true})
 if(!k)return
 screens(k,local)
 for(const u of [-.5,.5])for(const v of [-1.11,1.11]){
   box(u-.04,u+.04,0,.4,v-.04,v+.04,metal)
   box(u-.05,u+.05,0,.045,v-.05,v+.05,ink)
 }
 box(-.57,.57,.32,.43,-1.18,1.18,metal)
 box(.57,.58,.36,.4,-1.12,1.12,trim)
 pad(0,.43,0,1.1,2.31,.17,linen)
 pad(-.02,.59,.809,.8,.52,.151,0xffeccb,.09)
 // Blanket turns over the mattress and stops just below the frame.
 const edge=z=>[[-.53,.62,z],[.49,.62,z],[.555,.592,z],[.571,.55,z],[.596,.264+.018*sin(22*z),z]]
 const panels=[[-1.155,rust],[-.68,0xdb823d],[-.596,rust],[-.56,0xe3a154],[-.535,rust],[-.216,clay],[-.17]]
 for(let j=1;j<panels.length;j++){
   const a=edge(panels[j-1][0]),b=edge(panels[j][0]),color=panels[j-1][1]
   for(let i=1;i<a.length;i++){
     const q=[a[i],b[i],b[i-1],a[i-1]]
     face(q,color);face(q.reverse(),color)
   }
 }
 // Shirt laid across the foot, neckline at the wall and sleeves out.
 const shirt=([u,v])=>[-.367+u+.076*v,.626+.006*sin(u*24+v*3),-.84+v-.076*u]
 const tee=[[0,-.157],[.086,-.34],[.221,-.282],[.174,-.178],[.72,-.185],[.72,.186],[.176,.17],[.209,.29],[.064,.349],[0,.162]]
 for(let i=0;i<tee.length;i++)face([shirt([.18,0]),shirt(tee[(i+1)%tee.length]),shirt(tee[i])],i%3?0xfcefd6:0xf2debc)
 const collar=Array.from({length:13},(_,i)=>{const a=2*PI*i/12;return [-.302+.059*cos(a),.639,-.84+.086*sin(a)]})
 face(collar.slice().reverse(),0xaf8864)
 line(collar,.012,linen)
 // Clock bolts directly to the existing concrete side wall.
 const x=-.74
 const dial=(a,b,r,c)=>rod([x+a,2.37,0],[x+b,2.37,0],r,c,'iron',28)
 dial(-.012,.086,.415,ink);dial(.082,.105,.389,trim);dial(.1,.111,.365,linen)
 const tick=(a,r)=>[x+.12,2.37+r*cos(a),r*sin(a)]
 for(let i=0;i<12;i++)rod(tick(i*PI/6,.322),tick(i*PI/6,i%3?.284:.25),.011,ink,'iron',4)
 for(const [a,r] of [[-1.12,.283],[2.24,.18]])rod(tick(0,0),tick(a,r),.018,ink)
 dial(.115,.147,.035,clay)
}

function desk(k,solid){
 const {block,box,face,rod,line,pad}=frame(k,solid,120.76,14.08,-397.01)
 block(-1.02,1.02,0,.856,-.51,.51)
 block(.62,.87,.85,1.37,.04,.32)
 for(const s of [-1,1]){
   const v=.99*s
   block(-.277,.277,0,.51,v-.27,v+.27,{step:true})
   block(-.258,.258,.51,.96,v+s*.249-.043,v+s*.249+.043)
   if(!k)continue
   for(const u of [-.23,.23]){
     line([[u,0,v-s*.236],[u,.43,v-s*.213],[u,.43,v+s*.216],[u,0,v+s*.24]],.023,metal)
     rod([u,.415,v+s*.214],[u,.96,v+s*.278],.021,metal)
   }
   pad(0,.44,v,.55,.535,.079,0x9e5e3f)
   const back=v+s*.253
   box(-.224,.224,.657,.934,back-.034,back+.034,0x9e5e3f)
   rod([-.23,.935,v+s*.278],[.23,.935,v+s*.278],.022,metal)
 }
 if(!k)return
 box(-1.02,1.02,.782,.851,-.51,.51,0x57514b,'wall')
 box(-1.01,1.01,.755,.79,-.497,.497,ink)
 box(-1.015,1.015,.83,.846,-.517,-.509,trim)
 for(const u of [-.95,.95])for(const v of [-.42,.42])box(u-.032,u+.032,0,.77,v-.032,v+.032,metal)
 box(-.975,.975,.45,.752,.309,.395,metal)
 box(.501,.968,.112,.762,-.442,.384,metal)
 for(let j=0;j<3;j++){
   const h=.122+j*.21
   box(.515,.955,h,h+.197,-.457,-.439,j===1?0x6e6255:0x565451)
   box(.645,.829,h+.123,h+.156,-.477,-.452,ink)
 }
 // A warm anglepoise with a separate diffuser and open shade.
 const u=.768,v=.18
 rod([u,.85,v],[u,.895,v],.161,ink)
 rod([u,.89,v],[u,.944,v],.107,brass)
 const joints=[[u,.924,v],[u+.044,1.393,v],[.438,1.569,.099]]
 for(const [a,b] of [[joints[0],joints[1]],[joints[1],joints[2]]]){
   for(const d of [-.027,.027])rod([a[0]+d,a[1],a[2]],[b[0]+d,b[1],b[2]],.021,metal)
 }
 for(const [x,y,z] of joints)rod([x,y,z-.044],[x,y,z+.044],.046,brass)
 line([[u,.875,v],[.976,.864,.293],[1.044,.828,.35],[1,.47,.403],[.965,.03,.433],[1.168,.014,.595],[1.284,.011,.578]],.012,ink)
 box(1.268,1.334,.002,.033,.555,.601,ink)
 for(const v of [.567,.589])rod([1.33,.017,v],[1.352,.017,v],.004,brass)
 const ring=(a,r,h)=>[.44-.4*h+.916*r*cos(a),1.526-.916*h-.4*r*cos(a),.1+r*sin(a)]
 for(let j=0;j<14;j++){
   const a=2*PI*j/14,b=2*PI*(j+1)/14
   const A=ring(a,.109,0),B=ring(b,.109,0),C=ring(b,.204,.19),D=ring(a,.204,.19)
   face([A,B,C,D],metal);face([B,A,ring(0,0,0)],metal)
   face([ring(0,0,.189),D,C],0xffdf87,'lit')
   rod(C,D,.013,brass,'iron',4)
 }
 rod([.372,1.38,.1],[.343,1.299,.1],.061,0xffefbb,'lit')
 // Open field notebook. One survey contour and two dated columns.
 box(-.159,.451,.852,.87,-.264,.185,clay)
 box(-.143,.434,.866,.884,-.25,.17,0xf9d897,'lit')
 box(.136,.145,.884,.887,-.247,.169,0x937353)
 for(let j=0;j<8;j++)box(-.115,.094-(j%3)*.021,.884,.887,-.2+j*.044,-.196+j*.044,trim)
 for(let j=0;j<3;j++){
   const loop=[]
   for(let i=0;i<=16;i++){
     const a=2*PI*i/16,r=(.109-.024*j)*(1+.15*sin(3*a))
     loop.push([.287+cos(a)*r,.889,-.018+1.33*sin(a)*r])
   }
   line(loop,.0031,trim,'iron',4)
 }
 for(const z of [-.343,-.413]){
   rod([-.055,.867,z],[.228,.867,z+.037],.011,amber)
   rod([.23,.867,z+.037],[.25,.867,z+.039],.012,rust)
   rod([-.055,.867,z],[-.079,.867,z-.004],.006,ink)
 }
 // Tilted cracked survey reader on its kickstand.
 const tab=(x,h,d=0)=>[-.461+x,.864+h,.218+.36*h+d]
 box(-.67,-.251,.852,.911,.195,.435,metal)
 for(const d of [-.031,.036]){
   const q=[tab(-.194,.015,d),tab(.194,.015,d),tab(.194,.316,d),tab(-.194,.316,d)]
   face(d>0?q:q.reverse(),metal)
 }
 const corners=[[-.194,.015],[.194,.015],[.194,.316],[-.194,.316]]
 for(let i=0;i<4;i++){
   const a=corners[i],b=corners[(i+1)%4]
   face([tab(...a,-.031),tab(...b,-.031),tab(...b,.036),tab(...a,.036)],brass)
 }
 face([tab(-.159,.061,-.033),tab(-.159,.287,-.033),tab(.159,.287,-.033),tab(.159,.061,-.033)],0x243844)
 for(const q of [[[-.078,.285],[-.05,.205],[.031,.159],[.012,.105],[.068,.061]],[[.031,.159],[.091,.175],[.158,.138]]])
   line(q.map(([u,v])=>tab(u,v,-.036)),.0034,0x8ea3a0,'iron',4)
 // Ceramic mug with dark coffee and a curved handle.
 rod([-.4,.853,-.123],[-.4,1.019,-.123],.088,linen,'iron',12)
 rod([-.4,1.018,-.123],[-.4,1.022,-.123],.075,0x45281c,'iron',12)
 line([[-.474,.88,-.123],[-.536,.88,-.123],[-.557,.916,-.123],[-.555,.969,-.123],[-.533,.997,-.123],[-.47,.997,-.123]],.013,linen)
}

export function labStation(solid,k){
 k?.group('labNear')
 foreground(()=>{
   desk(k,solid)
   cot(k,solid)
 })
 if(k)contacts(k.scene,'Receiver · reading light and shadows',[
   [107.44,14.084,-401.32,.83,1.8,.82],
   [108.7,14.084,-400.5,.36,1.22,.42],
   [108.7,14.084,-403.21,.32,.71,.47],
   [120.76,14.084,-397.01,1.56,1,.74],
   [121.46,14.084,-397.01,.54,.82,.66],
   ...[-1,1].map(s=>[120.76,14.084,-397.01+s*.99,.51,.52,.57]),
   [120.99,14.934,-396.99,.733,.49,.36,-.023,[1,.46,.12]]
 ])
}

// Fit between the existing pine and the rangefinder, facing back toward
// the path. Trim grass under the bed without changing nearby random seeds.
const pineX=2,pineZ=pathAt(pineX)-4.2,angle=-.253
export function inShelter(x,z){
 if(x<.8||x>7)return false
 const dx=x-pineX,dz=z-pineZ
 const u=dx*cos(angle)+dz*sin(angle),v=dz*cos(angle)-dx*sin(angle)
 return u>-.09&&u<3.68&&v>-.72&&v<1.36
}
function shelter(solid,k){
 const y=2.23
 const {at,block,box,rod,face,pad,line}=frame(k,solid,pineX,y,pineZ,angle)
 const grade=(u,v)=>{
   const [x,,z]=at([u,0,v])
   return bluffHeight(x,z)-y
 }
 const poles=[[.25,-.46,2.15],[.29,1.09,1.94],[3.41,-.46,1.98],[3.41,1.09,2.06]]
 for(const [x,z,h] of poles){
   const b=grade(x,z)-.09
   block(x-.04,x+.04,b,h,z-.04,z+.04)
   if(k){
     rod([x,b,z],[x,h+.08,z],.044,wood)
     for(const H of [b+.13,h-.021,h+.015])rod([x,H,z],[x,H+.033,z],.054,brass)
   }
 }
 block(.4,3.25,-.34,.515,-.294,.675)
 block(.26,3.41,.16,1.58,-.475,-.447)
 // The tarp can be landed on. Fit the collision to its tension curve.
 const roof=(u,v)=>[.25+3.16*u,2.15-.17*u-.21*v+.29*u*v-.215*sin(PI*u)-.079*sin(PI*v),-.46+1.55*v]
 for(let i=0;i<12;i++){
   const [l,h]=roof(i/12,.5),[r,H]=roof((i+1)/12,.5)
   block(l,r,min(h,H)-.046,max(h,H)+.076,-.46,1.09,{step:true})
 }
 if(!k)return
 const [cx,,cz]=at([1.83,0,.205])
 contacts(k.scene,'Bluff · canvas shade',[[cx,0,cz,2.02,1.032,.69,angle],[cx,0,cz,1.68,.599,.43,angle]],bluffHeight)
 // Amber canvas with a doubled seam and turned hems.
 function cloth(q,color){
   face(q,color);face(q.slice().reverse(),k.mul(color,.76))
 }
 for(let j=0;j<5;j++)for(let i=0;i<12;i++){
   const a=i/12,b=(i+1)/12,c=j/5,d=(j+1)/5
   const A=roof(a,c),B=roof(b,c),C=roof(b,d),D=roof(a,d)
   cloth([A,D,C,B],j===0||i%12===0?0xcc8626:0xe8a537)
   if(!i)rod(A,D,.015,wood,'iron',4)
   if(i===11)rod(B,C,.015,wood,'iron',4)
   if(j===4||!j)rod(j?D:A,j?C:B,.017,0xf7c662,'iron',4)
 }
 const cord=0xe2b76a
 for(let j=0;j<3;j++){
   const wrap=[]
   for(let i=0;i<=14;i++){
     const a=i*PI/7
     wrap.push([.246*cos(a)-.006,1.5+j*.044+.015*sin(a),.249*sin(a)-.005])
   }
   for(let j=1;j<wrap.length;j++)rod(wrap[j-1],wrap[j],.025,cord,'iron',5)
 }
 line([[.01,1.58,.246],[.29,1.94,1.09],[.25,2.15,-.46],[-.12,1.53,-.19]],.022,cord)
 rod([3.41,2.06,1.09],[4.14,grade(4.14,.38)+.064,.38],.012,cord)
 rod([4.14,grade(4.14,.38)-.11,.38],[4.18,grade(4.14,.38)+.123,.38],.036,wood)
 // Olive canvas windbreak.
 for(let i=0;i<12;i++)for(const [h,H,color] of [[.14,.44,0x61602a],[.44,.55,0xcb8a2c],[.55,1.59,0x727332]]){
   const panel=(j,b)=>[.25+3.16*j/12,b-.078*sin(j*PI/12),-.46+.031*sin(j*2)]
   cloth([panel(i,h),panel(i+1,h),panel(i+1,H),panel(i,H)],color)
 }
 for(let i=0;i<7;i++){
   const x=.25+3.16*i/6
   rod([x,1.59-.078*sin(i*PI/6),-.46],[x,roof(i/6,0)[1],-.46],.011,cord)
 }
 cloth([[.25,.14,-.46],[.29,.18,1.09],[.29,.55,1.09],[.25,1.59,-.46]],0x61602a)
 line([[.29,.56,1.09],[.25,1.59,-.46]],.018,0x867234)
 for(const x of [.69,2.92])box(x-.184,x+.184,-.35,.274,-.254,.624,0xbeb299,'shell')
 box(.4,3.25,.27,.387,-.294,.675,0xe1d1b5,'shell')
 pad(1.472,.387,.19,2.04,.896,.146,0xad4b2d,.086)
 for(let i=0;i<4;i++)box(.661+i*.082,.674+i*.082,.401,.522,.628,.639,0xe28b49)
 // Shelf with a tin, a blackened pot and folded cloth.
 box(.282,2.382,.866,.931,-.422,-.107,wood,'wall')
 for(const x of [.421,2.222])rod([x,.663,-.437],[x,.876,-.138],.034,wood)
 for(const [h,H,r,color] of [[.93,1.26,.111,linen],[.968,.996,.114,rust],[1.205,1.235,.114,rust],[1.259,1.29,.114,metal]])
   rod([.692,h,-.252],[.692,H,-.252],r,color,'iron',12)
 for(const [h,H,r,color] of [[.93,1.124,.161,metal],[1.124,1.144,.169,ink],[1.144,1.175,.145,metal],[1.175,1.222,.034,ink]])
   rod([1.199,h,-.243],[1.199,H,-.243],r,color,'iron',14)
 rod([.981,1.083,-.24],[1.426,1.083,-.24],.023,ink)
 for(let j=0;j<2;j++)pad(1.838,.93+.06*j,-.246,.506,.279,.062,0xe3b775,.034)
 // A short high-visibility oilskin, left hanging by its hood.
 line([[2.83,1.594,-.451],[2.83,1.65,-.396],[2.83,1.52,-.276]],.021,brass)
 const coat=[[2.586,.777],[3.065,.78],[3.034,1.183],[3.115,.922],[3.224,.964],[3.084,1.391],[2.975,1.423],[2.94,1.532],[2.741,1.532],[2.701,1.419],[2.573,1.35],[2.453,.923],[2.575,.902],[2.625,1.183]]
 for(let i=0;i<coat.length;i++){
   const a=coat[i],b=coat[(i+1)%coat.length]
   const shoulder=a=>[...a,-.268]
   if(i===2||i===3||i===11||i===12)continue
   cloth([[2.836,1.18,-.146],shoulder(a),shoulder(b)],i%2?0xc74a1b:0xe95b21)
 }
 for(const [a,b,c,d] of [[2,3,4,5],[10,11,12,13]])cloth([a,b,c,d].map(i=>[...coat[i],-.268]),0xd4581e)
 // Follow the central fold across the waist.
 const waist=(x,h)=>[x+(2.836-x)*(h-.78)/.4,h,-.261+.122*(h-.78)/.4]
 for(const x of [2.586,3.065]){
   const side=x===2.586?2.604:3.049
   cloth([[side,.907,-.245],waist(x,.907),waist(x,.981),[side,.981,-.24]],amber)
 }
 cloth([waist(2.586,.907),waist(3.065,.907),waist(3.065,.981),waist(2.586,.981)],amber)
 line([[2.836,.786,-.263],[2.836,1.18,-.142],[2.836,1.384,-.207]],.009,amber)
 cloth([[2.704,1.418,-.21],[2.836,1.275,-.128],[2.96,1.426,-.209]],clay)
 // A continuous coil, with its working end dropped over the edge.
 const rope=[]
 for(let j=0;j<=72;j++){
   const a=j*PI/8
   rope.push([2.851+.297*sin(a),.42+.065*j/16,.232+.3*cos(a)])
 }
 rope.push([3.04,.677,.604],[3.11,.418,.699],[3.087,.097,.762],[2.921,.021,.802],[2.829,.068,.781],[2.781,.386,.712],[2.721,.466,.499])
 for(let j=1;j<rope.length;j++)rod(rope[j-1],rope[j],.036,cord,'iron',6)
}

export function ropeCamp(solid,k){
 k?.group('bluff')
 foreground(()=>shelter(solid,k))
}
