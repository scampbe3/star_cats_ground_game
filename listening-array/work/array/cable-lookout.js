import {fromLookout as world,sill} from './lookout-plan.js'
import {contacts} from './contact-shade.js'
import {ground} from './heights.js'
import {stripCollider} from './badlands.js'
import {foreground} from './foreground.js'
import {random} from './highland-stone.js'

const {sin,cos,PI,abs}=Math
const oak=0x995633,grain=0x753e25,bark=0x492719,ink=0x231e1c,brass=0xe7a349
const clay=0xaf3924,bone=0xf6dfb1,iron=0x414343,steel=0x75716a
const pt=p=>world(...p)
const rim=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]].map(([a,b])=>world(a,0,b))

// Work in the plane of the mouth. Rasterize the rotated furniture and
// rock fins in narrow strips for Rose, the camera and sight rays.
function tools(solid,k){
 const hit=(l,r,y,h,n,f,flags={})=>{
   if(solid)stripCollider(solid,rim(l,r,n,f),sill+y,sill+h,.18,flags)
 }
 const face=(points,c,m='iron')=>k.face(points.map(pt),c,m)
 const rod=(a,b,r,c,n=7,m='iron')=>k.beam(pt(a),pt(b),r,c,m,n,true)
 function box(x,y,z,w,h,d,c,m='iron'){
   const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2
   const ring=H=>[[a,H,l],[b,H,l],[b,H,r],[a,H,r]]
   const low=ring(y),high=ring(y+h)
   face(low,c,m);face([...high].reverse(),c,m)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     face([low[i],high[i],high[j],low[j]],c,m)
   }
 }
 function tube(points,r,c,n=5){
   for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c,n)
 }
 return {hit,face,box,rod,tube,k}
}

function grotto({hit,face,k}){
 // A single scalloped opening with two stone jambs. Both ends of the
 // vault tuck into the mesa. There is no separate room or level change.
 const line=[[-4.38,-1.7],[-3.74,.52],[-3.92,1.48],[-3.38,2.31],[-2.85,2.78],[-1.73,3.32],[-.79,3.11],
   [.31,3.23],[1.34,3.02],[2.38,3.08],[3.41,2.6],[3.85,1.89],[3.68,.7],[4.5,-1.7]]
 const crest=[[-6.43,-1.7],[-6.22,.86],[-5.99,2.44],[-5.12,3.8],[-4.51,4.19],[-3.9,4.98],[-1.65,5.26],
   [.37,5.25],[2.32,5.04],[3.65,4.86],[4.68,4.44],[5.62,3.25],[6.13,1.82],[6.65,-1.7]]
 hit(-3.94,3.94,-.5,4.72,-5.7,-4.12)
 for(const d of [-1,1]){
   const wing=(a,b,y,h)=>hit(...[a*d,b*d].sort((x,y)=>x-y),y,h,-5.1,2.98)
   wing(3.75,5.92,-1.1,2.46)
   wing(3.35,5.37,2.21,3.56)
   wing(2.55,4.68,2.67,4.49)
 }
 hit(-3.61,3.61,3.06,5.08,-5.24,3.47)
 // Fractured strata extend past the arch into the two banks.
 const spurs=[[-5.03,3.02,1.41,1.36,2.09],[-4.1,3.91,.98,1.03,.97],
   [4.72,3.48,1.66,1.5,1.37],[5.56,2.11,1.04,1.7,2.72],[3.55,4.12,.83,1.07,.45]]
 for(const [x,z,w,d,h] of spurs)hit(x-w*.78,x+w*.78,-1.18,h,z-d*.78,z+d*.78)
 if(!k)return
 let r=random(23013)
 const bed=(a,b,c,d,tone)=>{
   face([a,b,c],tone,'wall')
   face([a,c,d],k.mul(tone,r(.91,1.08)),'wall')
 }
 for(const [x,z,w,d,h] of spurs){
   const course=(height,scale,shift)=>Array.from({length:7},(_,i)=>{
     const a=i*2*PI/7
     return [x+w*(cos(a)*scale+shift),height+.17*sin(a+z),z+d*scale*sin(a)]
   })
   const base=course(-1.85,1.24,0),foot=course(h*.55,.96,.03),cap=course(h,.72,.09)
   for(let i=0;i<7;i++){
     const n=(i+1)%7
     bed(base[i],foot[i],foot[n],base[n],0xa49684)
     bed(foot[i],cap[i],cap[n],foot[n],0xb7a690)
     face([cap[n],cap[i],[x,h+.18,z]],0xc2ab8f,'wall')
   }
 }
 r=random(53713)
 let inside,outside
 for(const [v,scale,light] of [[-4.26,.82,.31],[-2.28,.98,.46],[-.32,1.04,.63],[1.76,.99,.78],[3.23,1,1]]){
   const hollow=line.map(([x,y])=>[x*scale+r(-.18,.18),y+r(-.11,.09),v+r(-.35,.32)])
   const crown=crest.map(([x,y])=>[x*scale+r(-.15,.17),y+r(-.13,.16),v+(v< -4?-2.03:.16)+r(-.37,.38)])
   if(inside){
     for(let i=1;i<line.length;i++){
       bed(inside[i-1],inside[i],hollow[i],hollow[i-1],k.mul(0x9e886f,light*r(.73,1.21)))
       bed(outside[i],outside[i-1],crown[i-1],crown[i],k.mul(0xab9c88,r(.88,1.13)))
     }
   }else{
     // Close the exposed back of the cap where the ridge falls away.
     for(let i=1;i<line.length;i++)face([crown[i-1],crown[i],[0,1,-6.52]],0xa49481,'wall')
     face([crown.at(-1),crown[0],[0,1,-6.52]],0xa49481,'wall')
     for(let i=1;i<line.length;i++)face([hollow[i],hollow[i-1],[0,1,-4.84]],k.mul(0x665449,r(.84,1.24)),'wall')
     face([hollow[0],hollow.at(-1),[0,1,-4.84]],0x56463d,'wall')
   }
   inside=hollow;outside=crown
 }
 const brow=inside.map(([x,y,z],i)=>[x*.65+outside[i][0]*.35,y*.69+outside[i][1]*.31,z+r(.15,.83)+.42*sin(i*1.9)])
 for(let i=1;i<line.length;i++){
   bed(inside[i-1],inside[i],brow[i],brow[i-1],k.mul(0x947e68,r(.76,1.17)))
   bed(brow[i-1],brow[i],outside[i],outside[i-1],k.mul(0xc2ad8d,r(.77,1.06)))
 }
}

// Faceted shelves stay distinct from the dark alcove at the back.
function shelf({k,face,hit},x,z,w,d,h){
 hit(x-w*.46,x+w*.46,-.64,h,z-d*.43,z+d*.42,{step:true})
 if(!k)return
 const outline=[[-.51,-.36],[-.36,-.55],[.09,-.49],[.3,-.55],[.48,-.31],[.52,.16],[.46,.47],[.21,.51],[-.37,.5],[-.5,.24]]
 let last
 for(const [s,y,c] of [[1.28,-.71,0],[1.16,h*.27,0x796652],[.98,h*.68,0x94816f],[.96,h*.88,0x857263],[.89,h,0xb29d82]]){
   const ring=outline.map(([p,q],i)=>[x+p*s*w+.08*sin(i+y*7),y+(y===h?0:.056*sin(i*6.95+y*14)),z+q*d*s])
   if(last)for(let i=0;i<ring.length;i++){
     const j=(i+1)%ring.length
     face([last[i],ring[i],ring[j],last[j]],k.mul(c,.92+.14*cos(67*i)),'wall')
   }
   last=ring
 }
 face(last.reverse(),0xb69f83,'wall')
}
function bedding(a){
 const {box,rod,tube,k}=a
 const x=2.97,z=2.04
 shelf(a,x,z,2.94,1.86,.64)
 a.hit(x-1,x+1,.64,.78,z-.48,z+.48,{step:true})
 if(!k)return
 box(x,.64,z,2.1,.105,1.05,0x826546)
 box(x,.745,z,2.03,.037,1,0xbe9463)
 rod([2.31,.988,2.25],[3.35,.988,2.25],.229,0x5c5638,12)
 for(const u of [2.52,3.13]){
   rod([u-.04,.988,2.25],[u+.04,.988,2.25],.24,bark,12)
   box(u-.002,1.215,2.212,.113,.023,.102,brass)
   box(u,1.238,2.212,.078,.006,.068,bark)
 }
 for(const u of [2.302,3.358]){
   const spiral=Array.from({length:33},(_,i)=>{
     const q=.022+.0055*i
     return [u,.988+sin(.42*i)*q,2.25+cos(.42*i)*q]
   })
   tube(spiral,.011,0x353022,4)
 }
}
function notebook({box,rod,face},x,y,z){
 box(x,y,z,.43,.026,.293,bark)
 for(const d of [-1,1]){
   const p=(t,v,h=0)=>[x+d*t,y+.036+t*.076+h,z+v]
   const page=[p(.003,-.138),p(.003,.138),p(.206,.138),p(.206,-.138)]
   face(d>0?page:page.reverse(),bone)
   for(let i=0;i<6;i++){
     const v=.086-.029*i
     rod(p(.035,v,.002),p(.16+.022*sin(i*2),v,.002),.0026,0x97754e,4)
   }
 }
 rod([x-.185,y+.061,z-.096],[x-.032,y+.056,z+.063],.009,0xe6a334,6)
 rod([x-.032,y+.056,z+.063],[x-.012,y+.056,z+.085],.005,bark)
}
function radioBench(a){
 const {k,box,rod,tube,hit}=a
 shelf(a,-2.29,1.75,3.35,1.65,.91)
 hit(-3.81,-.79,.9,1.01,1.21,2.25)
 hit(-1.49,-.97,1.01,1.36,1.57,1.85)
 if(!k)return
 for(let i=0;i<3;i++){
   const z=1.37+.331*i
   box(-2.32,.91,z,3.11,.103,.322,i===0?oak:grain,'shell')
   for(const u of [-3.69,-1.01])rod([u,1.014,z],[u,1.02,z],.023,iron)
 }
 // Field receiver, slotted grille, knurled dial and a coiled handset lead.
 box(-1.23,1.014,1.715,.53,.327,.284,iron)
 box(-1.23,1.035,1.564,.485,.28,.034,0x282526)
 for(let i=0;i<6;i++)box(-1.314,1.065+.036*i,1.544,.247,.013,.018,steel)
 for(const [x,y,r] of [[-1.086,1.215,.071],[-1.086,1.102,.03]]){
   rod([x,y,1.551],[x,y,1.526],r,brass,10)
   rod([x,y,1.528],[x,y,1.495],r*.79,iron,10)
 }
 box(-1.312,1.272,1.541,.213,.023,.013,0xffb835,'lit')
 for(const x of [-1.39,-1.07])box(x,1.34,1.72,.03,.069,.044,bark)
 box(-1.23,1.4,1.72,.345,.031,.048,grain)
 tube(Array.from({length:47},(_,i)=>[-1.42-i*.009+.016*sin(i*2),1.17-.143*sin(i*PI/52)+.014*cos(i*2),1.53-i*.003]),.009,ink,4)
 box(-1.818,1.016,1.542,.14,.071,.267,ink)
 for(let i=0;i<4;i++)box(-1.818,1.087,1.582+i*.02,.095,.008,.01,steel)
 // Binoculars pointed toward the cable house.
 for(const x of [-2.29,-2.10]){
   for(const [l,r,w,c] of [[1.41,1.79,.083,iron],[1.78,1.92,.104,bark],[1.38,1.43,.069,ink],
      [1.56,1.601,.089,brass],[1.923,1.934,.085,0x345359],[1.369,1.38,.05,0x352925]])
     rod([x,1.122,l],[x,1.122,r],w,c,10)
 }
 box(-2.193,1.08,1.61,.14,.084,.088,iron)
 tube([[-2.372,1.12,1.65],[-2.51,1.022,1.47],[-2.56,1.022,1.289],[-2.33,1.022,1.26],[-2.18,1.046,1.41]],.014,grain)
 notebook(a,-2.95,1.014,1.558)
}

function worktop({box,rod,tube,k,hit}){
 const x=1.91,z=.11,h=.8
 hit(x-.69,x+.69,-.12,h,z-.44,z+.44)
 if(!k)return
 box(x,-.01,z,1.37,h-.052,.86,grain,'shell')
 for(let i=0;i<5;i++){
   box(x,h-.062,z-.354+i*.177,1.44,.062,.174,i%2?oak:0xab643a,'shell')
   box(x-.544+i*.272,.105,z-.438,.268,.601,.028,i%2?oak:0x8e4d2b,'shell')
 }
 for(const d of [-1,1]){
   box(x+.635*d,.01,z,.105,.782,.921,grain,'shell')
   for(const y of [.074,.73]){
     box(x,y-.044,z-.465,1.39,.084,.045,bark)
     rod([x+.628*d,y,z-.484],[x+.628*d,y,z-.498],.022,steel)
   }
 }
 const m=x-.408,v=z+.062
 rod([m,h,v],[m,h+.187,v],.095,bone,14)
 rod([m,h+.061,v],[m,h+.125,v],.097,clay,14)
 rod([m,h+.187,v],[m,h+.19,v],.083,ink,14)
 tube(Array.from({length:12},(_,i)=>[m-.083-.065*sin(i*PI/11),h+.102+.052*cos(i*PI/11),v]),.013,bone)
 rod([x-.618,h+.014,z+.286],[x-.418,h+.015,z+.363],.018,bark)
 rod([x-.421,h+.013,z+.363],[x-.318,h+.012,z+.404],.011,steel)
}

function scree({k,face,rod}){
 const r=random(51042)
 // Small cairns on the path make the turn visible from the bridge road.
 for(const [u,v] of [[-2,4.45],[1.92,10],[-2.24,17.4],[1.7,23.6],[6.6,26.1]]){
   const [x,,z]=world(u,0,v),h=ground(x,z)-sill
   for(let i=0;i<3;i++){
     const w=.303-.066*i,y=h+.13*i
     rod([u,y-(i?0:.32),v],[u,y+.145,v],w,i===1?0x9e8063:0xb6a387,6,'wall')
   }
   rod([u,h+.39,v],[u,h+.65,v],.074,grain,5)
   rod([u,h+.53,v],[u,h+.64,v],.078,clay,5)
 }
 for(let i=0;i<112;i++){
   const u=(i%2?1:-1)*r(1.1,4.26),v=r(-3.72,6.17)
   if(abs(u)<2.62&&v<3.35)continue
   const [x,,z]=world(u,0,v),h=ground(x,z)-sill
   const w=r(.032,.185),color=k.mul(0xbda483,r(.47,1.1))
   const base=Array.from({length:5},(_,j)=>[u+w*cos(j*1.257),h-w*.54,v+w*.82*sin(j*1.257)])
   const top=base.map(([a,,b])=>[u+(a-u)*.67,h+w*.54+(a-u)*.16,v+(b-v)*.49])
   for(let j=0;j<5;j++){
     const t=(j+1)%5
     face([base[j],top[j],top[t],base[t]],color,'wall')
   }
   face(top.reverse(),k.mul(color,1.27),'wall')
 }
}
export function cableLookout(solid,k){
 const a=tools(solid,k)
 k?.group('plainMineRock')
 grotto(a)
 if(k){
   scree(a)
   const shade=(x,z,w,d,alpha)=>[...world(x,.007,z),w,d,alpha,-Math.atan(.56)]
   contacts(k.scene,'Cable lookout · shade',[
     shade(1.91,.11,1.26,.85,.9),shade(2.6,1.87,2.37,1.58,.86),
     shade(-2.36,1.78,2.62,1.51,.94),shade(0,-3.76,5.29,2.31,.52)
   ])
 }
 k?.group('plainMine')
 foreground(()=>{
   radioBench(a)
   bedding(a)
   worktop(a)
 })
}
