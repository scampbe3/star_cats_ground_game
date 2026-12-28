import * as T from 'three'
import {random} from './highland-stone.js'

const {sin,cos,PI}=Math
const tar=0x1c2425,steel=0x89918a,rust=0x9f5031,iron=0x434c4b,brass=0xdca053,
 ivory=0xe8d2a8,teal=0x43746e,red=0xb43223,lamp=0xffdb8c,mint=0x86f8cf

// The survey sheet has become a ledger of the crew's ambushes.
function surveySheet({k,point}){
 const c=document.createElement('canvas'),r=random(317)
 c.width=1024;c.height=512
 const g=c.getContext('2d')
 const glow=g.createRadialGradient(490,-12,46,490,-12,636)
 glow.addColorStop(0,'#ffe7aa');glow.addColorStop(1,'#886444')
 g.fillStyle=glow;g.fillRect(0,0,1024,512)
 g.strokeStyle='#68473748'
 for(let x=0;x<1024;x+=64)for(let y=0;y<512;y+=64)g.strokeRect(x,y,64,64)
 for(const [x,y,w,h] of [[0,212,175,95],[331,27,231,87],[384,451,236,108],
   [658,259,111,178],[960,458,195,138],[995,60,169,88]]){
   for(let j=1;j<=12;j++){
     g.beginPath()
     for(let i=0;i<=96;i++){
       const a=i*PI/48,t=(1.22-j*.087)*(1+.14*sin(3*a+y)+.083*sin(7*a)+.054*sin(11*a+x)+r(-.03,.03))
       g.lineTo(x+w*t*cos(a),y+h*t*sin(a))
     }
     g.lineWidth=j%4?1:2.6;g.strokeStyle='#714025a1';g.stroke()
   }
 }
 function trail(coords,width,color){
   g.beginPath()
   for(const p of coords)g.lineTo(...p)
   g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 const gorge=[[891,-2],[824,95],[853,167],[785,283],[802,347],[679,518]]
 trail(gorge,55,'#674830');trail(gorge,35,'#47716b')
 const route=[[-5,362],[137,342],[250,230],[405,236],[490,168],[549,171],[573,81],[693,47],[796,104],[938,76],[1031,98]]
 trail(route,13,'#543922');trail(route,5,'#f2cf8c')
 g.fillStyle='#442f24';g.font='bold 27px monospace'
 for(const [x,y,t] of [[137,342,'MILL'],[405,236,'PIT 3'],[573,81,'FORT'],[815,98,'SPAN']]){
   g.fillRect(x-10,y-10,20,20);g.fillText(t,x-27,y+47)
   g.strokeStyle='#9c261a';g.lineWidth=6
   g.beginPath();g.ellipse(x,y,51,32,-.55,.12,7.18);g.stroke()
 }
 g.setLineDash([14,8])
 trail([[137,342],[157,201],[340,146],[432,169],[563,86]],6,'#a02313')
 g.setLineDash([])
 g.fillStyle='#393425';g.fillRect(14,14,259,53)
 g.fillStyle='#ffd596';g.font='bold 31px monospace';g.fillText('ORE HAUL  07',32,50)
 g.translate(534,377);g.rotate(-.23)
 g.fillStyle='#84190d';g.font='bold italic 40px monospace';g.fillText('TAKE THE LAST',0,0);g.fillText('TRUCK',72,45)
 trail([[41,58],[230,52],[168,64]],5,'#84190d')
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const board=new T.Mesh(new T.PlaneGeometry(4.4,2.2),new T.MeshBasicMaterial({map}))
 board.position.set(...point([18.44,12.61,25.63]))
 k.scene.add(board)
}

export function watchRoom(a){
 const {box,block,rod,face,k,wire}=a
 // Keep furniture against the two blind walls, clear of the approach
 // to the switch and the open corner where the bridge comes into view.
 block(15.94,20.98,10.5,11.36,25.43,26.2,teal,'iron')
 block(23.16,23.84,10.5,13.66,26.3,28.77,iron,'iron')
 if(!k)return
 box(15.89,21.03,11.31,11.41,25.45,26.27,brass)
 box(16.09,20.79,11.43,13.84,25.43,25.59,tar)
 if(k.scene)surveySheet(a)
 for(const x of [16.3,20.57]){
   for(const y of [11.58,13.63])rod([x,y,25.59],[x,y,25.68],.053,red,7)
   box(x-.06,x+.06,13.82,14,25.43,25.98,iron)
 }
 box(16.15,20.73,13.9,14.09,25.86,26.13,rust)
 box(16.23,20.65,13.86,13.97,25.95,26.16,lamp,'lamp')
 for(let i=0;i<5;i++){
   const x=16.47+i*.986
   box(x-.44,x+.44,10.64,11.23,26.2,26.24,i===1?rust:iron)
   box(x-.14,x+.14,11.02,11.07,26.24,26.31,steel)
   box(x-.11,x+.11,10.84,10.94,26.24,26.25,ivory)
 }
 // Crew tally, spare survey rolls, and bundles of stolen scrip.
 for(const [x,y,d] of [[19.91,11.93,.08],[20.29,12.11,-.05],[16.46,12.59,-.14]]){
   const p=(u,v)=>[x+u+d*v,y+v-u*d,25.66]
   face([p(-.16,-.32),p(.16,-.32),p(.16,.32),p(-.16,.32)],ivory)
   rod(p(0,.254),[x+d*.254,y+.254,25.704],.038,red,6)
   for(let i=0;i<5;i++)rod(p(-.115,.153-i*.077),p(.106,.153-i*.077),.009,tar)
 }
 for(const [x,y] of [[16.23,11.51],[16.46,11.51],[16.34,11.69]]){
   rod([x,y,25.54],[x,y,26.18],.103,ivory,9)
   rod([x,y,26.17],[x,y,26.19],.051,tar,8)
   rod([x,y,25.87],[x,y,25.94],.111,rust,9)
 }
 for(const [x,y,z] of [[18.1,11.41,25.9],[18.52,11.41,25.94],[18.21,11.53,25.93],[18.99,11.41,26.11]]){
   box(x-.196,x+.196,y,y+.12,z-.108,z+.108,0xabc08d)
   box(x-.041,x+.041,y,y+.124,z-.113,z+.113,brass)
 }
 // A salvaged ranging scope. Broken sweep lines radiate from the
 // centre, with a cluster of targets coming up the haul road.
 box(23.08,23.19,11.41,13.59,26.42,28.65,tar)
 const dial=(h,z,d,r,c,m)=>rod([23.11,h,z],[d,h,z],r,c,28,m)
 dial(12.5,27.53,23.03,1.04,rust)
 dial(12.5,27.53,22.998,.948,steel)
 dial(12.5,27.53,22.96,.881,0x11302d,'lit')
 const pt=(a,d)=>[22.947,12.5+d*sin(a),27.53+d*cos(a)]
 for(const d of [.27,.54,.82])for(let j=0;j<32;j++){
   const t=j*PI/16
   rod(pt(t,d),pt(t+PI/16,d),.009,0x428f79,4,'lit')
   if(d===.82)rod(pt(t,.746),pt(t,.81),.012,mint,4,'lit')
 }
 for(let j=0;j<8;j++)rod(pt(0,0),pt(j*PI/4,.82),.008,0x428f79,4,'lit')
 rod(pt(.54,0),pt(.54,.84),.019,mint,6,'lit')
 for(const [t,d] of [[.27,.5],[.32,.36],[.39,.21],[3.62,.64]]) {
   const [,h,z]=pt(t,d)
   rod([22.91,h,z],[22.95,h,z],.047,lamp,7,'lit')
 }
 for(let j=0;j<7;j++){
   const z=26.62+j*.3
   box(23.084,23.18,10.68,11.23,z,z+.19,tar)
   box(23.05,23.086,11.08,11.16,z+.026,z+.16,j===3?rust:j<2?lamp:mint,'lit')
 }
 for(const z of [26.54,26.88,27.22,28.56]){
   rod([23.48,13.66,z],[23.48,14.69,z],.091,z===26.88?rust:tar,7)
   rod([23.48,13.7,z],[23.48,13.8,z],.136,brass,7)
 }
 // Ribbed rubber under the old operating position. The centre is
 // scuffed through where the captain stands to throw the lever.
 box(18.72,21.63,10.502,10.516,29.79,31.39,tar)
 for(const x of [18.78,21.48])box(x,x+.086,10.515,10.522,29.87,31.31,brass)
 for(let j=0;j<15;j++){
   const z=29.91+j*.096
   box(18.96,20.71+.11*sin(j),10.516,10.527,z,z+.046,iron)
   box(21.27+.068*cos(j),21.4,10.516,10.527,z,z+.046,iron)
 }
 // The tea things share a counter with the captain's radio. Its old
 // overhead rack has a warm strip light recessed into the lip.
 box(15.74,19.29,13.39,13.5,34.68,35.35,iron)
 box(15.74,19.29,13.36,13.56,34.64,34.71,rust)
 box(16.12,18.91,13.31,13.4,34.67,34.85,lamp,'lamp')
 for(const x of [15.83,17.42,19.18]){
   rod([x,13.49,34.71],[x,14.69,35.32],.063,steel)
   box(x-.06,x+.06,13.5,14.01,35.23,35.37,iron)
 }
 for(const x of [16.09,16.38,16.66,18.24,18.57]){
   const h=x<17?13.94:13.78
   rod([x,13.5,34.95],[x,h,34.95],.128,x<17?teal:rust,8)
   rod([x,h-.04,34.95],[x,h,34.95],.137,steel,8)
   rod([x,13.59,34.95],[x,13.68,34.95],.13,ivory,8)
 }
 box(17.57,18.37,11.39,11.95,34.52,34.9,rust)
 box(17.61,18.33,11.44,11.91,34.49,34.53,tar)
 for(let j=0;j<6;j++)box(17.67,17.95,11.51+j*.061,11.53+j*.061,34.46,34.5,steel)
 box(18.01,18.26,11.75,11.84,34.46,34.49,mint,'lit')
 for(const x of [18.06,18.21])rod([x,11.58,34.44],[x,11.58,34.5],.061,brass,7)
 rod([17.71,11.94,34.76],[17.4,12.83,34.76],.021,steel)
 wire([18.32,11.91,34.85],[19.07,13.42,34.79],.45,.024)
 // The kettle bail and the handles on the chipped mugs.
 for(const x of [17.8,19.32]){
   rod([x+.08,11.57,33.76],[x+.19,11.56,33.76],.023,ivory)
   rod([x+.19,11.56,33.76],[x+.19,11.45,33.76],.023,ivory)
   rod([x+.19,11.45,33.76],[x+.08,11.44,33.76],.023,ivory)
 }
 for(const side of [-1,1])rod([18.45+.29*side,11.77,34.2],[18.45+.19*side,12.18,34.2],.036,steel,6)
 rod([18.26,12.18,34.2],[18.64,12.18,34.2],.056,rust,8)
 rod([18.45,11.91,34.2],[18.45,12,34.2],.091,tar,7)
}
