import {foreground} from './foreground.js'
import {contacts} from './contact-shade.js'

const {sin,cos,PI}=Math
const teal=0x236466,dark=0x162f32,wood=0xa9582c,oak=0xea964b,cream=0xffdda7,
      iron=0x25232b,brass=0xd68c37,linen=0xebc28d,red=0xb23422
// Relative to the open middle balcony. The bench, panel and mattress
// each have separate footprints. The center of the mat stays clear.
export function solarWorkshop(solid,k,ivy,scene){
 const p=(u,h,d)=>[-171+u,9.6+h,-204.5+d]
 foreground(()=>{
   for(const [l,r,n,f,h] of [[-5.39,-4.12,1.1,5.12,3.04],[-3.91,-2.83,1.12,1.91,1.4],
      [-2.67,-1.32,.92,1.92,1.91],[-2.38,-1.77,2.2,2.81,.65],[2.59,4.16,1.41,4.71,1.03]]){
     solid?.(-171+l,-171+r,9.6,9.6+h,-204.5+n,-204.5+f)
   }
 })
 if(!k)return
 const box=(a,b,l,r,n,f,c,m='iron')=>k.slab(-171+a,-171+b,9.6+l,9.6+r,-204.5+n,-204.5+f,c,m)
 const rod=(a,b,w,c,n=6,m='iron')=>k.beam(p(...a),p(...b),w,c,m,n,true)
 const run=(ps,w,c,n=6)=>k.line(ps.map(q=>p(...q)),w,c,'iron',n)
 const panel=(ps,c,m='iron')=>{const pts=ps.map(q=>p(...q));k.face(pts,c,m);k.face(pts.reverse(),c,m)}
 const wheel=(x,y,z,r,c,w=.015)=>run(Array.from({length:19},(_,i)=>[x+cos(i*PI/9)*r,y,z+sin(i*PI/9)*r]),w,c)
 // Warm rice paper behind the lattice, timber beams, and copper conduit.
 for(const [a,b] of [[-5.39,-1.3],[1.3,6.39]]){
   const w=(b-a)/6
   for(let i=0;i<6;i++)for(let j=0;j<5;j++){
     const y=.36+.675*j
     const l=a+i*w+.047,r=a+(i+1)*w-.047,t=j===4?3.66:y+.624
     const color=k.mul([0xe49748,0xffb85a,0xffc064,0xffb45a,0xf19944][j],.9+.09*sin(i*3+j))
     k.face([p(l,y,.015),p(r,y,.015),p(r,t,.015),p(l,t,.015)],color,'lit')
   }
 }
 for(const x of [-.65,.63]){
   box(x-.622,x+.622,2.341,3.073,.021,.047,0x882026,'wall')
   const stem=[x,2.57,.071]
   rod([x,2.46,.071],[x,2.918,.071],.033,cream,4,'lit')
   for(const u of [-1,1])rod(stem,[x+u*.187,2.787,.071],.031,cream,4,'lit')
 }
 for(const h of [.09,3.74])box(-5.39,6.35,h,h+.136,.018,.13,0x372323)
 for(const x of [-4.49,-2.99,1.68,4.45])box(x,x+.21,3.8,3.98,0,7.81,0x3b2421)
 for(const x of [-4.16,-3.81]){
   run([[x,3.79,7.79],[x,3.79,.39],[x,3.67,.19],[x,3.65,.02]],.082,0xb55525,10)
   for(const d of [.91,3.12,5.33])rod([x,3.79,d],[x,3.79,d+.105],.095,iron,10)
 }
 // Four-sided lantern and a narrow stepped brass shade.
 const cx=.5,dz=3.91
 const lamp=(r,y,h,c,m)=>box(cx-r,cx+r,y,y+h,dz-r,dz+r,c,m)
 rod([cx,3.55,dz],[cx,3.98,dz],.039,iron)
 lamp(.105,3.879,.1,iron)
 lamp(.168,3.917,.06,brass);lamp(.186,3.01,.509,0xffdf7c,'lit')
 for(const h of [2.975,3.07,3.453,3.54])lamp(.224,h,.047,brass)
 for(const u of [-1,1])for(const v of [-1,1])rod([cx+u*.184,3,dz+v*.184],[cx+u*.184,3.56,dz+v*.184],.023,wood)
 // Rug with alternating warp and two red selvedges.
 box(-3.3,2.03,.004,.032,3.14,6.38,0xd6924f)
 for(let i=0;i<37;i++)box(-3.27,2,.032,.035,3.16+i*.086,3.195+i*.086,0xad6d38)
 for(let i=0;i<49;i++)box(-3.25+.106*i,-3.238+.106*i,.035,.036,3.17,6.36,0xcd8742)
 for(const x of [-3.14,-2.96,1.52,1.7])box(x,x+.115,.036,.04,3.17,6.36,red)
 for(let i=0;i<44;i++)box(-3.22+i*.118,-3.16+i*.118,.01,.022,3.027,3.139,linen)
 foreground(()=>{
   // The lift-up repair cupboard with a propped lid, task strip and tool rail.
   box(-5.39,-5.18,.02,2.96,1.13,5.17,dark)
   for(const d of [1.12,4.95])box(-5.36,-4.32,.08,3,d,d+.2,teal,'wall')
   for(const h of [.1,.96,2.83])box(-5.36,-4.26,h,h+.13,1.12,5.13,teal,'wall')
   box(-5.2,-4.07,1.04,1.15,1.14,5.11,oak,'wall')
   for(let j=0;j<6;j++){
     const pt=(u,d)=>[-5.15+u,2.81-.51*u,d]
     const a=.018+j*.172,b=a+.167
     panel([pt(a,1.23),pt(a,5.04),pt(b,5.04),pt(b,1.23)],j%2?oak:0xc5783c,'wall')
   }
   for(const d of [1.39,4.91]){
     rod([-4.91,1.46,d],[-4.16,2.34,d],.067,iron)
     rod([-4.25,2.27,d],[-4.22,2.3,d],.079,brass)
   }
   box(-4.27,-4.103,2.258,2.38,1.19,5.08,wood)
   box(-4.098,-4.042,2.234,2.391,3.029,3.217,brass)
   box(-4.044,-4.022,2.284,2.346,3.089,3.154,dark)
   box(-4.89,-4.73,2.397,2.498,2.18,4,0xffd98b,'lit')
   box(-5.158,-5.109,2,2.095,1.46,4.8,brass)
   for(let j=0;j<6;j++){
     const d=1.81+j*.496
     rod([-5.066,2.032,d],[-5.066,1.51+.1*(j%3),d],.038,0xbdb3a1,8)
     if(j%3===2)box(-5.14,-5.003,1.93,2.085,d-.166,d+.166,iron)
     else rod([-5.066,2.089,d],[-5.066,1.818,d],.066,j%2?iron:red,8)
   }
   box(-4.96,-4.42,1.15,1.486,1.55,2.24,teal)
   box(-4.988,-4.393,1.485,1.554,1.52,2.27,0x406c6a)
   box(-4.412,-4.38,1.43,1.511,1.832,1.959,brass)
   for(const x of [-4.478,-4.824]){
      rod([x,1.152,4.54],[x,1.386,4.54],.118,x< -4.6?wood:iron,12)
      for(let i=0;i<5;i++)rod([x,1.24,4.54],[x+.05*sin(i),1.49+.17*sin(3*i)+.11,4.44+i*.052],.016,i%2?brass:linen)
   }
   for(let j=0;j<4;j++)box(-5.24,-4.55,2.96,3.36+j*.107,1.44+j*.63,1.99+j*.63,j%2?0x573f37:0x776051)
   rod([-4.68,.517,1.73],[-4.68,.517,3.79],.286,0xdf942e,12)
   for(const d of [2.1,3.31])rod([-4.68,.517,d],[-4.68,.517,d+.097],.29,0x72331f,12)
   for(const d of [4.01,4.404]){
     box(-4.99,-4.382,.237,.312,d,d+.26,cream)
     box(-4.97,-4.41,.316,.488,d+.01,d+.25,0x344958)
     box(-4.9,-4.71,.46,.625,d+.01,d+.25,0x344958)
   }
   box(-4.72,-4.053,1.15,1.162,3.57,4.12,linen)
   box(-4.076,-4.041,.62,1.158,3.57,4.12,linen)
   for(const d of [3.65,3.75])box(-4.047,-4.036,.63,1.161,d,d+.058,red)
   for(const d of [1.39,4.91]){
     box(-4.309,-4.225,.372,.586,d-.1,d+.1,brass)
     rod([-4.226,.475,d],[-4.186,.475,d],.042,dark)
   }
   // Two trestles, twin spools, and the fractured photovoltaic panel.
   function table(x,d,w,h){
     box(x-w,x+w,h-.095,h,d-.45,d+.45,oak,'wall')
     for(const i of [-1,1])for(const j of [-1,1])
       rod([x+i*(w-.14),h-.08,d+j*.27],[x+i*(w-.065),.019,d+j*.395],.061,wood,4)
     box(x-w+.095,x+w-.095,.24,.313,d-.28,d+.28,wood)
   }
   table(-3.391,1.55,.512,.81);table(-1.994,1.49,.656,.91)
   for(const x of [-3.57,-3.182]){
     const h=x< -3.3?1.185:1.04
     rod([x,.81,1.57],[x,h,1.57],.147,0xda5e24,16)
     for(let j=.853;j<h;j+=.051)wheel(x,j,1.57,.148,0xff952b)
     for(const y of [.81,h])rod([x,y,1.57],[x,y+.037,1.57],.18,iron,16)
   }
   const pt=(u,h,d=0)=>[-1.986+u,.926+h,1.787-.49*h+d]
   const corners=[pt(-.525,0),pt(.525,0),pt(.525,.87),pt(-.525,.87)]
   panel(corners,0x203579)
   run([...corners,corners[0]],.041,brass,6)
   for(let j=1;j<6;j++)rod(pt(-.52+.174*j,0,.013),pt(-.52+.174*j,.857,.013),.006,0x799ed7,4)
   for(let j=1;j<5;j++)rod(pt(-.5,.174*j,.013),pt(.5,.174*j,.013),.006,0x799ed7,4)
   for(const i of [-.445,.445])rod(pt(i,.69),[-1.986+i,.91,1.132],.033,wood)
   for(let j=0;j<7;j++)rod(pt(.17,.664,.02),pt(.17+.16*sin(j*1.81),.664+.146*cos(j*1.81),.02),.007,cream)
   run([[-.46,.053],[-.54,.11],[-.49,.204],[-.37,.237],[-.24,.195],[-.03,.228],[.076,.346],[.154,.298],[.233,.137],[.31,.067],[.414,.089],[.47,.175]].map(([u,h])=>pt(u,h,.042)),.016,0xffb347)
   for(const [u,h] of [[-.46,.053],[.47,.175]])rod(pt(u,h,.008),pt(u,h,.065),.033,iron)
   rod([-2.05,.56,2.57],[-2.05,.655,2.57],.323,oak,16)
   for(let j=0;j<4;j++)rod([-2.05+cos(j*PI/2)*.19,.56,2.57+sin(j*PI/2)*.19],[-2.05+cos(j*PI/2)*.26,0,2.57+sin(j*PI/2)*.26],.046,wood)
   // Folding field cot and striped blanket over the foot.
   box(2.6,4.15,.485,.648,1.43,4.704,0x485135,'wall')
   // Softly bevel the pillow and add a continuous piped edge.
   const rim=[[-.55,-.36],[.55,-.36],[.65,-.26],[.65,.26],[.55,.36],[-.55,.36],[-.65,.26],[-.65,-.26]]
   const pillow=(r,y)=>rim.map(([x,z])=>[3.38+r*x,y-z*.128,1.9+r*z])
   let loop=pillow(.83,.639)
   for(const [r,y] of [[1,.717],[.975,.78],[.81,.886],[.51,.932]]){
     const next=pillow(r,y)
     for(let j=0;j<8;j++)panel([loop[j],loop[(j+1)%8],next[(j+1)%8],next[j]],cream)
     loop=next
   }
   for(let j=1;j<7;j++)panel([loop[0],loop[j],loop[j+1]],cream)
   const seam=pillow(1.004,.753)
   run([...seam,seam[0]],.013,linen)
   for(const x of [2.61,4.14])rod([x,.592,1.49],[x,1.026,1.49],.049,wood)
   rod([2.61,1.026,1.49],[4.14,1.026,1.49],.048,wood)
   // Canvas satchel and a patched flap on a peg to the right of the bunk.
   box(4.564,5.659,.011,3.863,.019,.098,0xb6a798,'wall')
   box(4.56,4.624,.01,3.871,.096,.124,dark)
   box(4.784,4.982,2.584,2.793,.101,.15,dark)
   box(4.59,5.289,1.293,1.974,.195,.436,0x755234,'wall')
   box(4.572,5.31,1.605,1.96,.427,.473,0x896748,'wall')
   box(4.885,4.987,1.539,1.877,.471,.503,brass)
   box(5.04,5.194,1.361,1.504,.435,.456,red)
   rod([4.89,2.676,.139],[4.89,2.676,.313],.039,brass)
   rod([4.89,2.676,.31],[4.89,2.759,.31],.034,brass)
   run([[4.66,1.96,.29],[4.89,2.685,.278],[5.229,1.96,.28]],.026,wood)
   for(const x of [2.59,4.16]){
     rod([x,.6,1.42],[x,.6,4.75],.067,wood,8)
     for(const d of [1.55,4.56])rod([x,.013,d],[x,.619,d],.064,iron)
   }
   box(2.547,4.182,.65,.701,3.76,4.405,linen,'wall')
   box(2.52,2.563,.273,.701,3.76,4.405,linen)
   for(const d of [3.89,4.19]){
     box(2.518,4.182,.7,.708,d,d+.087,red)
     box(2.51,2.521,.273,.701,d,d+.087,red)
   }
 })
 ivy.push([-175.23,13.27,-200.37,1.69,1.22,'z',0,1,{seed:73165}])
 contacts(scene,'Workshop · field cot and trestles',[[-167.63,9.609,-201.43,1.37,2.35,.69],[-173.08,9.608,-202.01,.69,.68,.6],[-173.5,9.61,-203.1,2.53,.84,.57]])
}
