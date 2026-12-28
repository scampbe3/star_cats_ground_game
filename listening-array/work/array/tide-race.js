import {foreground} from './foreground.js'
import {cloudPine} from './cloud-pine.js'
import {ShapeUtils,Vector2} from 'three'
const {sin,cos,max,min,abs,PI}=Math
const at=(a,r,y)=>[sin(a)*r,y,224-r*cos(a)]
const cream=0xf6e6ca,limestone=0xd1c1a6,deep=0x111924,navy=0x1e3340,rust=0x873521,iron=0x3f484d
const orange=0xd03b1e,mustard=0xe7932f,lamp=0xffde84
const turn=.467
function position(a){
 return (t,r,h)=>[sin(a)*r+cos(a)*t,h,224-cos(a)*r+sin(a)*t]
}

// Timekeepers' box. Radially lofted shell over the first bend with
// slanted observation windows, a cracked dark ribbon and a split visor.
function timekeepers(solid,k,ivy){
 const pos=position(turn)
 const curve=(u,r,y)=>at(turn+u/48,r,y)
 if(solid)for(let j=-12;j<12;j+=2){
   const p=[curve(j,44,0),curve(j+2,44,0),curve(j,57.3,0),curve(j+2,57.3,0)]
   const x=p.map(q=>q[0]),z=p.map(q=>q[2])
   solid(min(...x),max(...x),6.75,13.2,min(...z),max(...z))
 }
 for(const t of [-6,6]){
   const [x,,z]=pos(t,55.23,2.6)
   solid?.(x-.89,x+.89,2.6,8,z-.87,z+.87)
 }
 if(!k)return
 const {face,beam,mul,line}=k
 const span=(P,Q,c,m='shell',from=-12,to=12)=>{
   const n=Math.ceil((to-from)/1.5)
   for(let j=0;j<n;j++){
     const a=from+j*(to-from)/n,b=a+(to-from)/n
     face([curve(a,...P),curve(b,...P),curve(b,...Q),curve(a,...Q)],c,m)
   }
 }
 const profile=[
   [46,6.8],[56,6.8],[57.4,7.8],[57.4,11.8],[55.5,13.2],[45,13.2],[43.95,12.5],
   [43.95,11.66],[45.3,11.36],[45.86,8.8],[44.3,8.6],[44.4,7.73]
 ]
 const colors=[iron,limestone,navy,cream,limestone,cream,orange,iron,navy,iron,cream,limestone]
 for(let i=0;i<profile.length;i++)span(profile[(i+1)%profile.length],profile[i],colors[i])
 const tris=ShapeUtils.triangulateShape(profile.map(([r,y])=>new Vector2(r,y)),[])
 for(const s of [-1,1]){
   const fan=profile.map(p=>curve(12*s,...p))
   face(fan,limestone,'shell',s===1?tris:tris.map(([a,b,c])=>[c,b,a]))
   const end=u=>curve(s*12.065,...u)
   const panel=[[46.5,8.61],[54.9,8.61],[56.6,10.19],[55.1,11.56],[46.5,11.56],[45.1,10.22]].map(end)
   face(s===1?panel:panel.slice().reverse(),navy,'wall')
   line(panel.concat([panel[0]]),.13,iron)
   for(let j=0;j<3;j++)beam(end([47.7+j*2.9,8.6]),end([47.3+j*2.9,11.6]),.066,deep)
   for(const u of [-.64,.64]){
     const p=(r,h)=>pos(s*6+u,r,h)
     line([p(55.23,2.6),p(55.23,4.46),p(53.4,6.23),p(50,7.16)],.81,limestone,'shell')
     line([p(55.23,4.27),p(55.23,6.8)],.84,cream,'shell')
     line([p(54.51,2.6),p(54.51,4.27),p(53,5.75),p(48.8,6.8)],.092,rust)
   }
 }
 span([57.44,10],[57.44,9.29],orange)
 span([43.91,11.72],[43.91,11.98],cream,'shell',-10.9,-4.5)
 for(let i=-2;i<=2;i++){
   const t=i*4.64
   const cell=[[-2.63,10.11],[-1.65,8.58],[1.64,8.58],[2.66,10.11],[1.62,11.61],[-1.6,11.61]]
   const pane=(x,y,r)=>curve(t+x*.855,r-.24*(y-10),y)
   const loop=(r,w)=>cell.map(([x,y])=>pane(x*w,10.1+w*(y-10.1),r))
   const lip=loop(43.69,1),glass=loop(44.08,.85),inner=loop(45.84,1)
   for(let j=0;j<6;j++){
     const l=(j+1)%6
     face([lip[j],lip[l],glass[l],glass[j]],j%3===1?cream:limestone)
     face([lip[l],lip[j],inner[j],inner[l]],j===4?cream:iron)
   }
   face(glass,i===-1?0x13242c:0x254054,'wall')
   for(const u of [-1.04,.84])beam(pane(u,8.83,44),pane(u,11.38,44),.052,deep)
   if(i===1||i===-1){
     const q=[[-1.24,11.29],[.6,11.31],[.63,10.23],[.09,10.58],[-.25,9.97],[-.52,10.57],[-1,10.23]].map(v=>pane(...v,43.98))
     face(q,deep,'iron',[[0,2,1],[0,3,2],[0,4,3],[0,5,4],[0,6,5]])
     line(q,.017,0x869495)
   }
   if(i!==-1)beam(curve(t-1.25,44.26,8.03),curve(t+1.26,44.26,8.03),.055,lamp,'lamp')
 }
 for(const t of [-10.6,-8.43,-3.84,1.5,7.76,8.26,10.36]){
   const [x,y,z]=curve(t,43.64,12.65)
   ivy.push([x,y,z,.94,1.2+1.9*abs(sin(t*2)),'x',0,1])
   beam(curve(t,45,13.4),[x,y,z],.081,0x6a732e)
 }
 for(let i=-5;i<=5;i++){
   const t=i*2.04
   line([curve(t,44.66,7.63),curve(t,46.2,6.34),curve(t,53.52,6.57),curve(t,55.3,7.19)],.154,mul(iron,i%3===0?1.26:1))
 }
 // The pads behind the shutters have lost one panel. A stranded lead
 // drapes over the lower run and comes to rest on the old guide wall.
 for(const t of [-8.73,-8.46,-8.31]){
   line([curve(t,48,6.68),curve(t,48.46,4.91),curve(t,49.81,4.02),curve(t,51.15,4.26),curve(t,53.44,6.45)],.061,deep,'iron',6)
 }
}

// Timing gantry across the back straight. One arm has torn loose and
// hangs from its wiring, with just two working amber lamps on the other.
function gantry(solid,k){
 const a=-2.14,pt=position(a)
 if(solid)for(let i=0;i<10;i++){
   const [x,,z]=pt(0,36.46+2*i,0)
   solid(x-1.28,x+1.28,6.48-.37*max(0,i-5),8.84,z-1.23,z+1.23)
 }
 for(const radius of [35.8,55.12]){
   const [x,,z]=pt(0,radius,0)
   solid?.(x-.88,x+.88,2.6,9,z-.88,z+.88)
 }
 if(!k)return
 const {face,line,beam}=k
 const both=(v,c,m='shell')=>{face(v,c,m);face(v.slice().reverse(),c,m)}
 for(const side of [-1,1]){
   const r=45.46+side*9.66
   for(const t of [-.46,.46]){
     line([pt(t,r,2.6),pt(t,r,6.39),pt(t,r-2.45*side,8.58),pt(t,45.46,8.58)],.51,limestone,'shell')
     line([pt(t,r-side*.44,2.6),pt(t,r-side*.44,5.96),pt(t,r-2.4*side,7.76),pt(t,45.46,7.76)],.22,iron)
     line([pt(t*1.78,r,2.6),pt(t*1.78,r,6.29),pt(t*1.78,r-2.45*side,8.58)],.13,orange)
   }
   for(let i=0;i<8;i++){
     const x=45.46+i*side*.89
     beam(pt(0,x,7.6),pt(0,x+.89*side,8.61),.19,rust)
   }
 }
 for(let j=0;j<3;j++)for(let l=0;l<30;l++){
   const r=38+l*.5,t=j*.5
   const tile=(u,v)=>pt(t+u,r+v,-1.736)
   face([tile(0,0),tile(.5,0),tile(.5,.5),tile(0,.5)],(j+l)%2?iron:cream,'wall')
 }
 for(let j=0;j<9;j++){
   const r=39.8+j*1.43,h=7.3-(j>4?.31*(j-4):0)
   beam(pt(0,r,h-.45),pt(0,r,8.29),.25,iron)
   beam(pt(0,r-.7,h-.2),pt(0,r+.7,h-.2),.78,deep,'wall')
   for(const d of [-1,1]){
     const lens=(t,rad)=>pt(.57*d,r+rad*cos(t),h-.21+rad*sin(t))
     for(let i=0;i<10;i++){
       const u=i*PI/5,v=(i+1)*PI/5
       both([lens(u,0),lens(u,.34),lens(v,.34)],j===1||j===3?lamp:0x66251b,j===1||j===3?'lamp':'iron')
       both([lens(u,.36),lens(u,.42),lens(v,.42),lens(v,.36)],rust,'iron')
     }
   }
 }
 for(let j=0;j<3;j++)line(Array.from({length:15},(_,i)=>pt(.44+j*.108,43.3+i*.71,7.5-(2+j*.32)*sin(i*PI/14))),.062,deep)
}


// Dry wind pockets have built up around the washouts. Cracks, tufts and
// loose precast shards are rendered together with the timing equipment.
function damage(solid,k,ivy){
 const trees=[[.523,35.89,5.7,959],[1.25,33.65,4.1,123],[-.33,35.46,6,83],[-1.86,32.3,6.82,126],[2.8,33.8,4.93,312]]
 for(const [a,r,h,seed] of trees){
   const [x,y,z]=at(a,r,2.6)
   solid?.(x-.19,x+.19,y,y+h*.62,z-.19,z+.19,{tree:true})
   if(k)cloudPine({...k,group:()=>{}},x,y,z,h,seed)
 }
 if(!k)return
 const {face,line,beam,slab,mul}=k
 let state=3585
 const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 function tuft(x,y,z,h,wet=false){
   for(let j=0;j<8;j++){
     const a=rnd()*PI*2,u=rnd()*.23,w=.055+rnd()*.081
     const n=h*(.41+rnd()*.72),b=(t,l,v)=>[x+u*cos(a)+t*sin(a)+v*l,l+y,z+u*sin(a)-t*cos(a)+.14*l*sin(a)]
     const c=wet?[0x8a9b49,0xd1b232,0x48602a,0x859930][j%4]:[0xb9ad3f,0xddbc4a,0x576528,0x979530][j%4]
     const end=b(.09,n,.34*cos(a)+.22)
     face([b(-w,-.03,0),b(w,-.03,0),end],mul(c,.64+rnd()*.66),'iron',[[0,1,2],[0,2,1]])
     if(wet&&j===1)beam(end,[end[0]+.038,end[1]+.23,end[2]],.046,0x9b5527)
   }
 }
 function spall(x,y,z,size){
   const c=rnd()>.38?0xaa9984:0x756558
   const rad=size*(.6+rnd()*.4),h=rad*(.31+rnd()*.73)
   const rock=(i,t)=>[x+cos(1.25664*i)*rad*(1.09-.34*t)+t*rad*.11,y-.032+t*h*(1-.45*sin(1.25664*i)),z+sin(1.25664*i)*rad*(.73-.31*t)]
   for(let i=0;i<5;i++){
     face([rock(i,0),rock(i,1),rock(i+1,1),rock(i+1,0)],mul(c,.76+.32*rnd()))
     face([[x,y+h*1.31,z],rock(i+1,1),rock(i,1)],mul(c,.9+.26*rnd()))
   }
 }
 // Salt-tolerant grasses, shingle and reeds along the old race channel.
 for(const [a,r] of [[.33,37.55],[.54,37.7],[.78,37.53],[.95,38.04],[1.03,37.78],
    [1.23,52.92],[1.87,37.64],[2.46,53.35],[3.43,37.9],[3.7,53.3],[4.34,37.73],[5.14,52.93],[5.69,37.6],[5.99,53.2]]){
   for(let j=0;j<23;j++){
     const [x,y,z]=at(a+.124*(rnd()-.5),r+rnd()*1.25-.62,-1.795)
     if(j%4===0)spall(x,y,z,.12+rnd()*.59)
     else tuft(x,y,z,.28+rnd()*.91,a<1.12)
   }
 }
 for(const [a,r] of [...trees,[.93,35.47],[-.45,28],[.52,30],[-1.39,27.89],[1.67,26.66],[2.14,30.74],
   [-2.63,35.48],[-1.05,35.75],[.257,54.77],[1.03,55.15],[2.68,55.32],[3.56,55.27],[4.67,55.43],[5.15,55.2]]){
   const angle=Math.max(abs(sin(a)),abs(cos(a)))
   for(let j=0;j<39;j++){
     const [x,y,z]=at(a+(rnd()-.5)*.16,min(r>50?56.52:36.7,max(r>50?54.17:24/angle,r+2.18*(rnd()-.5))),2.615)
     if(j%3===0)spall(x,y,z,.083+.81*rnd()**2)
     else tuft(x,y,z,.29+rnd()*.73)
   }
   if(r<37&&r>33){
     for(let i=0;i<8;i++){
       const [x,y,z]=at(a+.009*i,37.15,2.69)
       const dir=abs(x)>abs(z-224)
       ivy.push([x,y,z,.38,.81+2.71*rnd(),dir?'z':'x',0,Math.sign(dir?x:z-224)])
     }
   }
 }
 // Frame the island's east and west relay faces with a mirrored pair
 // of burnt-out induction drums. One has lost a quarter of its casing.
 for(const s of [-1,1]){
   const shift=s>0?0:7,C=221+shift
   const P=(u,y,z)=>[u*s,y,z]
   const box=(l,r,b,t,z,Z,c,m)=>slab(min(l*s,r*s),max(l*s,r*s),b,t,z,Z,c,m)
   for(let j=0;j<6;j++){
     const z=203+j*7,h=s>0?21.7+j*.47:17.22
     if(j===(s===1?2:3))continue
     box(24.025,24.18,3.16,6.19,z+.64,z+6.96,deep,'wall')
     for(let u=0;u<7;u++)box(24.16,24.34,3.36+u*.395,3.52+u*.395,z+.71,z+6.9,u===2?rust:iron,'iron')
     if(j===0||j===5)continue
     for(let q=0;q<3;q++){
       const d=z+1.64+q*1.52
       line([P(24.1,h-.4,d),P(24.1,h-1.38,d+.21),P(24.1,h-1.93,d-.41),P(24.1,h-2.65,d-.29)],.044,0x625443)
     }
     const top=s===1?h-.06:16.08
     ivy.push([s*24.3,top,z+3.9,1.5+2*rnd(),3+5.9*rnd(),'z',0,s])
   }
   for(const d of [-1,1]){
     const v=C+3.52*d
     box(24,26.47,2.6,19.8,v-.41,v+.41,iron,'wall')
     box(26.39,26.67,4.1,17.6,v-.14,v+.14,orange)
     for(const height of [5,5.42,15.5,16.06])box(24,26.93,height,height+.24,v-.59,v+.59,limestone)
     line([P(25.84,18.89,v),P(25.51,22.45,v),P(24,23.96,v),P(21,23.96,v)],.281,navy,'wall')
   }
   box(24,25.57,2.6,20.8,C-3.32,C+3.32,deep,'wall')
   for(let j=0;j<7;j++)box(25.52,25.76,3.1,18.21,C-2.84+j*.93,C-2.48+j*.93,j%3?iron:rust,'wall')
   const disc=(i,r,d)=>P(d,11.88+cos(i*PI/24)*r,C+sin(i*PI/24)*r)
   for(let i=0;i<48;i++){
     const arc=(r,d,R,D,c,m='shell')=>{
       const v=[disc(i,r,d),disc(i+1,r,d),disc(i+1,R,D),disc(i,R,D)]
       face(v,c,m);face(v.slice().reverse(),mul(c,.73),m)
     }
     if(i>12&&i<(s>0?16:23))continue
     arc(4.48,25.49,4.48,27.3,navy,'wall')
     arc(4.48,27.3,3.92,27.42,i%12<3?orange:limestone)
     arc(3.92,27.42,3.67,26.3,iron)
     arc(3.67,26.3,3.31,26.3,rust)
     arc(3.31,26.3,.01,26.3,navy,'wall')
     if(i%4===0)beam(disc(i,.61,26.62),disc(i+.71,3.35,26.62),.143,0x86725b)
     if(i<10||i>32)arc(2.55,26.82,2.67,26.82,i%8===0?iron:mustard,'iron')
     arc(1.1,27.03,.78,27.03,limestone)
     arc(.78,27,.01,27,deep)
   }
   for(let j=0;j<5;j++){
     const z=C+1+j*.43
     line([P(26.7,11.6,z),P(27.28,8.06,z-.79),P(27.14,6.66-rnd()*2.06,z-.16),P(26.86,5.1,z+1.94)],.082,deep,'iron',6)
   }
 }
}

export function trackside(solid,k,ivy){
 k?.group('cutRaces')
 timekeepers(solid,k,ivy)
 foreground(()=>gantry(solid,k))
 for(const s of [-1,1]){
   const z=s>0?221:228
   solid?.(min(24*s,26.6*s),max(24*s,26.6*s),2.6,20.77,z-3.96,z+3.96)
 }
 damage(solid,k,ivy)
}

