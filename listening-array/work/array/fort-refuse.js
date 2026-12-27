import * as T from 'three'
import {random} from './highland-stone.js'

const tar=0x252526,rust=0x8d482e,ochre=0xb57632,ash=0x66605a,
  iron=0x43474a,tin=0x868178,clay=0x9b7454,rag=0xb79e76
const {sin,cos,PI}=Math

// Keep the rubbish against the stockade. Lids and sacks below knee
// height can be stepped over, bigger pieces have their own contacts.
export function yardWear(a){
 const {k,solid,bounds,block,box,rod,sheet,face}=a
 const r=random(12568)
 const stop=(x,z,w,d,h)=>solid?.(...bounds(x-w,x+w,0,h,z-d,z+d))
 function sack(x,z,s,c){
   if(s>.61)stop(x,z,s*.35,s*.32,s*.8)
   if(!k)return
   const rings=[[.38,-.04],[.51,.31],[.39,.61],[.085,.88],[.2,1.01]]
   const rows=rings.map(([rad,h],j)=>Array.from({length:8},(_,i)=>{
     const t=i*PI/4+z+j*.09,b=rad*r(.82,1.12)
     return [x+s*(cos(t)*b+h*.11),s*(h+r(-.037,.037)),z+s*(sin(t)*b*.92-h*.07)]
   }))
   for(let i=0;i<8;i++){
     const u=(i+1)%8
     for(let j=0;j<4;j++){
       const l=rows[j],v=rows[j+1]
       face([l[i],v[i],v[u],l[u]],k.mul(c,r(.78,1.21)))
     }
     face([rows[4][u],rows[4][i],[x+.1*s,.9*s,z-.06*s]],tar)
   }
   rod([x+s*.086,s*.85,z-s*.06],[x+s*.1,s*.905,z-s*.061],.124*s,ochre,8)
 }
 function scraps(x,z,w,d,n){
   if(!k)return
   for(let i=0;i<n;i++){
     const u=x+r(-w,w),v=z+r(-d,d),t=r(0,6.28)
     if(i%9===0){
       const p=f=>[u+cos(t)*f,.073,v+sin(t)*f]
       rod(p(0),p(.21),.082,tin,8)
       rod(p(.02),p(.14),.085,i%2?rust:ochre,8)
       rod(p(.206),p(.218),.062,tar,8)
     }else if(i%3===0){
       const p=(m,h,b)=>[u+m*cos(t)-b*sin(t),h,v+m*sin(t)+b*cos(t)]
       const e=p(.03,.06,0),f=p(.07,.043,.15),c=i%2?rag:clay
       sheet([p(-.16,.002,0),e,f,p(-.2,.003,.14)],c)
       sheet([e,p(.24,.004,0),p(.17,.018,.1),f],c)
     }else{
       const h=r(.046,.114)
       rod([u,-.045,v],[u+.065,h,v-.02],h*1.28,i%4?0x87715a:rust,5,'wall')
     }
   }
 }
 // Parts skip beside the gate. The loose hood is still pinned at
 // one corner and the broken channel sections stick out through it.
 block(-19,-16.05,.12,1.12,-27.28,-25.83,0x674739,'iron')
 for(const x of [-18.77,-16.28]){
   box(x-.13,x+.13,0,.13,-27.24,-25.89,iron)
   box(x-.067,x+.067,.18,1.2,-27.32,-25.78,rust)
 }
 box(-19.09,-15.96,1.09,1.22,-27.34,-25.76,rust)
 box(-18.9,-16.15,1.218,1.232,-27.18,-25.91,tar)
 box(-18.23,-17.49,.57,.81,-25.83,-25.81,rag)
 for(let j=0;j<5;j++){
   const x=-18.57+j*.44
   rod([x,1.16,-26.5],[x+.45,1.45+.36*sin(j*.72),-26-.26*j],.122,j%2?ash:iron)
 }
 sheet([[-19,1.14,-27.23],[-16,1.14,-27.23],[-16.1,1.82,-27.53],[-18.8,1.69,-27.43]],iron)
 rod([-18.8,1.69,-27.43],[-16.1,1.82,-27.53],.069,rust)
 sack(-16.06,-25.32,.92,tar)
 sack(-15.24,-25.8,.69,0x5a5045)
 sack(-16.88,-25.41,.56,iron)
 scraps(-16.9,-24.95,2.4,.76,21)

 // A seized extractor. Its lower grille has torn loose, leaving
 // the hub and just four vanes in the old ventilator housing.
 stop(18.8,-26.68,1.08,.63,1.91)
 box(17.73,19.87,0,1.93,-27.35,-26.04,iron)
 rod([18.8,.98,-26.14],[18.8,.98,-25.92],.93,rust,14)
 rod([18.8,.98,-25.93],[18.8,.98,-25.89],.82,tar,14)
 const blade=(i,d,v,h=0)=>[18.8+d*cos(i)-v*sin(i),.98+d*sin(i)+v*cos(i),-25.84+h]
 for(const i of [.14,1.18,2.24,4.33]){
   sheet([blade(i,.08,0),blade(i,.7,.06),blade(i,.65,.34,.045),blade(i,.13,.09,.025)],tin)
 }
 rod([18.8,.98,-25.92],[18.8,.98,-25.68],.184,ash,9)
 rod([18.8,.98,-25.69],[18.8,.98,-25.62],.09,ochre,6)
 for(const x of [17.69,19.83]){
   box(x,x+.08,.12,1.82,-27.22,-26.15,tar)
   for(let j=0;j<5;j++)box(x-.027,x+.107,.46+.24*j,.54+.24*j,-27.12,-26.25,ash)
 }
 a.wire([17.74,1.64,-27.04],[17.1,1.04,-27.62],.94,.057)
 box(16.85,17.35,.86,1.55,-27.92,-27.59,iron)
 box(16.94,17.26,1.27,1.45,-27.61,-27.568,ochre)
 for(let j=0;j<11;j++){
   const x=17.92+.16*j
   rod([x,.016,-24.63],[x-.09,.69,-25.82],.033,iron)
 }
 rod([17.9,.019,-24.63],[19.54,.019,-24.63],.054,rust)
 rod([17.81,.69,-25.82],[19.45,.69,-25.82],.054,iron)
 for(const x of [17.92,19.27])rod([x,.69,-25.81],[x,.68,-26.09],.062,ash)
 stop(18.63,-25.32,.78,.41,.48)
 sack(20.49,-26.54,.78,0x3e3c38)
 sack(20.13,-25.85,.63,tar)
 scraps(19.1,-24.21,1.83,.4,14)

 // The crew has stripped the corrugated facing from a fallen bay.
 // Each sheet is buckled at a different joist and torn at the foot.
 for(const [x,z,w,d,h] of [[-39.34,-15.87,2.34,1.26,2.17],[-39.12,-13.46,1.83,1.1,1.45]]){
   stop(x+d*.27,z,d*.41,w*.5,h*.78)
   const p=(j,v)=>[x+(j%2?.13:0)+d*(1-v),v*h+.041*sin(j)-.024,z+w*(j/12-.5)]
   const bend=(j,t)=>{const b=p(j,t);b[0]-=.27;return b}
   for(let i=0;i<12;i++){
     const t0=.23+.018*i,t1=t0+.018
     sheet([p(i,0),p(i+1,0),bend(i+1,t1),bend(i,t0)],rust)
     sheet([bend(i,t0),bend(i+1,t1),p(i+1,1),p(i,1)],i<4?ash:iron)
   }
   for(const edge of [z-w/2,z+w/2])rod([x+d,.026,edge],[x-.3,h+.39,edge],.081,rust)
 }
 sack(-38.73,-17.85,1.02,tar)
 sack(-37.97,-17.51,.62,iron)
 scraps(-37.62,-15.49,.71,2.91,23)

 // Broken skids and part of the old feed line behind the barracks.
 for(const [x,z,w] of [[-33,31.74,2.31],[-30.39,31.95,1.96]]){
   for(const side of [-1,1])box(x+side*.37*w-.069,x+side*.37*w+.069,0,.18,z-.74,z+.74,side===1?clay:0x694635)
   for(let j=0;j<6;j++){
     if(j===3)continue
     const v=z-.73+j*.251
     box(x-.5*w,x+.5*w,.18,.252,v,v+.225,j%2?clay:0x79553a)
   }
   if(x> -32)rod([x-.53*w,.319,z+.71],[x+.45*w,.323,z-.16],.097,rag)
 }
 rod([-33.89,.69,31.44],[-32.22,.69,31.53],.46,iron,10)
 for(const x of [-33.76,-32.48])rod([x,.69,31.48],[x+.087,.69,31.48],.49,ochre,10)
 stop(-33.06,31.47,.85,.4,1.08)
 sack(-29.02,32.02,.88,iron)
 sack(-28.56,31.44,.63,tar)
 scraps(-31.37,30.63,3.91,.65,21)
 sack(-38.27,-26.62,.91,0x584736)
 sack(-37.4,-26.73,.77,tar)
 scraps(-37.69,-26.69,1.45,.8,12)

 // Discarded hydraulic fittings beside the pumps.
 for(const [x,z,l,c] of [[20.93,16.85,2.57,ash],[20.12,17.39,2.07,rust]]){
   rod([x,.34,z],[x,.34,z+l],.322,c,10)
   for(const v of [z+.035,z+l-.16])rod([x,.34,v],[x,.34,v+.126],.356,iron,10)
   rod([x,.34,z+.01],[x,.34,z-.02],.258,tar,10)
   stop(x,z+l*.5,.31,l*.5,.65)
 }
 scraps(20.28,16.31,.83,.65,11)

 // The gate lane is swept clear. Loose wrappers, drink tins and
 // a single sack have collected against the two door returns.
 sack(-12.21,-23.51,.57,tar)
 scraps(-11.62,-22.48,1.35,.48,8)
 scraps(11.28,-22.49,1.7,.37,9)
 scraps(-7.39,-12.43,.48,.87,5)
 scraps(8.14,-16.88,.46,.69,5)
 scraps(-5.89,-1.06,.71,.44,4)
 scraps(8.39,.02,.83,.6,4)
 drainCart(a)
 // A frayed shop rag caught under the workbench lid.
 for(let i=0;i<5;i++){
   const p=(n,h,d)=>[-7.41+d+.022*(n%2),h,-14.78+.075*n]
   sheet([p(i,1.062,-.5),p(i+1,1.062,-.5),p(i+1,1.07,0),p(i,1.07,0)],rust)
   sheet([p(i,1.07,0),p(i+1,1.07,0),p(i+1,.67+.073*sin(i+1),-.015),
      p(i,.67+.073*sin(i),-.015)],i===1?clay:rust)
 }
 if(k?.scene)apron(a)
}

// A portable jetting reel at the right-hand drain. Only the wheeled
// frame has a collision volume. The loose hose lies flat on the apron.
function drainCart({k,solid,bounds,rod,box,sheet}){
 const x=-3.45,z=6.35,paint=0x38716b,brass=0xd79940
 solid?.(...bounds(x-.81,x+.81,0,1.54,z-.66,z+.66))
 if(!k)return
 const p=(u,h,v)=>[x+.866*u+.5*v,h,z-.5*u+.866*v]
 const tube=(a,b,r,c,n=7)=>rod(p(...a),p(...b),r,c,n)
 const disc=(v,w,r,c)=>tube([0,.97,v],[0,.97,w],r,c,16)
 for(const v of [-.47,.47]){
   tube([-.81,.27,v],[.81,.27,v],.093,paint)
   for(const u of [-.65,.65]){
     tube([u,.27,v],[0,.97,v],.068,paint)
     tube([u,.2,v-.063],[u,.2,v+.063],.204,tar,10)
     tube([u,.2,v-.076],[u,.2,v+.076],.115,tin,8)
   }
   tube([-.71,.27,v],[-1.06,1.06,v],.051,paint)
 }
 tube([-1.06,1.06,-.5],[-1.06,1.06,.5],.064,tar)
 for(const u of [-.71,.71])tube([u,.27,-.47],[u,.27,.47],.072,iron)
 for(let i=0;i<6;i++){
   const v=-.33+.11*i
   disc(v,v+.092,.49,0x252933)
 }
 disc(-.32,.32,.461,tar)
 for(const side of [-1,1]){
   const v=side*.35
   disc(v,v+side*.067,.611,brass)
   disc(v+side*.061,v+side*.074,.506,rust)
   for(let i=0;i<6;i++){
     const t=i*PI/3+.14,d=v+side*.075
     tube([0,.97,d],[.514*cos(t),.97+.514*sin(t),d],.034,brass,4)
   }
   disc(v,v+side*.188,.163,iron)
   disc(v+side*.18,v+side*.21,.088,tin)
 }
 tube([0,.97,-.57],[.14,1.24,-.57],.047,iron)
 tube([.14,1.24,-.53],[.14,1.24,-.78],.056,tar)
 // Slack on the inboard side, with a weighted nozzle in the grate.
 const line=new T.CatmullRomCurve3([p(.41,.78,-.23),p(.74,.53,-.23),p(1.05,.12,-.23),
    [-1.83,.065,5.24],[-1.67,.065,5.97],[-2.35,.065,6.08],[-2.62,.2,5.39],
    [-2.35,.065,4.36],[-2.8,.065,3.82],[-3.68,.065,3.91],[-4.33,.16,4.33]
 ].map(q=>new T.Vector3(...q))).getPoints(50)
 for(let j=1;j<line.length;j++)rod(line[j-1].toArray(),line[j].toArray(),.067,tar,6)
 rod([-4.03,.13,4.13],[-4.34,.16,4.34],.093,brass,8)
 rod([-4.34,.04,4.34],[-4.34,.22,4.34],.126,iron,8)

 // The spare couplings are set out in a shallow tray by the other grille.
 box(3.84,5.14,.006,.218,5.13,5.76,rust)
 box(3.88,5.1,.216,.225,5.17,5.72,tar)
 for(const u of [3.88,5.08]){
   box(u-.032,u+.032,.01,.233,5.11,5.78,iron)
   rod([u,.21,5.43],[u,.47,5.43],.029,tin)
 }
 rod([3.88,.47,5.43],[5.08,.47,5.43],.039,tin)
 rod([4.33,.47,5.43],[4.63,.47,5.43],.06,tar,7)
 for(const u of [4.06,4.38,4.87]){
   rod([u,.21,5.23],[u,.21,5.65],.121,tin,8)
   rod([u,.21,5.25],[u,.21,5.33],.15,brass,8)
   rod([u,.21,5.22],[u,.21,5.24],.083,tar,8)
 }
 sheet([[4.54,.28,5.34],[4.78,.29,5.34],[4.81,.24,5.09],[4.51,.24,5.09]],rag)
 sheet([[4.51,.24,5.09],[4.81,.24,5.09],[4.78,.04,5.03],[4.52,.11,5.02]],rag)
 rod([3.58,.12,4.37],[3.86,.12,4.63],.119,ash,8)
 rod([3.62,.12,4.4],[3.68,.12,4.46],.134,brass,8)
 rod([3.57,.12,4.36],[3.6,.12,4.39],.082,tar,8)
}

// A single translucent wear map follows the flat, 42 m high loading pad.
// Put the heaviest grease at the drains and old service equipment. The
// broad turning marks in the open dust should almost disappear at range.
function apron({k,X,Y,Z}){
 const r=random(8239),map=document.createElement('canvas')
 map.width=map.height=1024
 const ctx=map.getContext('2d')
 ctx.scale(16,16)
 ctx.translate(41,30)
 ctx.fillStyle=ctx.strokeStyle='#442d20'
 const stain=(x,z,w,d,a)=>{
   for(let i=0;i<64;i++){
     const t=r(0,2*PI),b=r()**1.37,size=r(.045,.41)
     ctx.globalAlpha=a*r(.13,.6)
     ctx.beginPath()
     ctx.ellipse(x+b*w*cos(t),z+b*d*sin(t),w*size,d*size,r(-.43,.43),0,2*PI)
     ctx.fill()
   }
 }
 for(const z of [-21,-9,4,17])for(const x of [-4.4,5.1]){
   stain(x,z+.33,r(.64,1),r(.71,1.48),.155)
   stain(x+.11,z+.64,.42,.88,.19)
 }
 for(const [x,z,w,d] of [[-16.91,-25.48,2.9,1.52],[18.53,-25.17,2.49,1.39],
   [-37.6,-14.44,1.19,2.63],[-31.7,31.25,3.18,1.01],[20.51,17.61,1.07,2.05],
   [-11.39,-23.18,1.76,1.21],[10.4,-23.03,1.66,1.21],[9,-13.12,1.31,1.68],
   [-7.36,-15.81,1.47,2.38],[-13.6,-6.5,2.64,1.26],[10,-1,1.41,.71],
   [-6.68,-.69,1.32,.78],[1.77,7.45,.97,.76],[-2.75,-15.2,.84,.46]]){
   stain(x,z,w,d,.23)
   if(x< -15||x>16)stain(x,z+.46,w*.89,d*.96,.25)
   for(let i=0;i<10;i++)stain(x+r(-w,w),z+r(-d,d),r(.04,.21),r(.05,.14),.18)
 }
 for(const [x,z,rad,start,end] of [[-8,-19,8.62,-.24,1.19],[3,-6,6.4,1.99,3.94],
   [2.84,-11.74,3.6,.19,1.87],[-9.69,-18.6,4.15,4.83,6.34],[.7,4.43,5.84,3.74,5.02]]){
   for(let i=0;i<58;i++){
     const t=r(start,end),d=rad+r(-.22,.22)
     ctx.lineWidth=r(.028,.119)
     ctx.globalAlpha=r(.045,.157)
     ctx.beginPath()
     ctx.arc(x,z,d,t,t+r(.024,.33))
     ctx.stroke()
   }
 }
 stain(-3.46,6.34,1.46,.94,.37)
 stain(-3.55,4.18,1.23,.59,.24)
 stain(4.42,5.36,1.17,.57,.31)
 // Dust caught under the two heaps of broken stair treads.
 stain(10.18,1.85,1.39,1.31,.28)
 stain(13.22,2.04,1.71,1.45,.31)
 stain(11.93,3.22,2.37,.71,.18)
 const tex=new T.CanvasTexture(map)
 tex.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const wear=new T.Mesh(new T.PlaneGeometry(64,64),mat)
 wear.rotation.x=-PI/2
 wear.position.set(X-9,Y+.002,Z+2)
 k.scene.add(wear)
}
