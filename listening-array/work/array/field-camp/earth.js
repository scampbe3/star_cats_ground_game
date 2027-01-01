import * as T from 'three'
import {random} from './kit.js'
import {line,base,width,span,atBay,steps,cover,trenchY,cutHeight,campX,campZ,firingGaps,shellHoles} from './plan.js'
import {plates} from './plates.js'
import {plainY} from '../wastes-land.js'
const {abs,min,max,sin}=Math
const mix=(color,f)=>new T.Color(color).multiplyScalar(f)
const pt=(s,d,y,z)=>[line(z)+s*d,y,z]
const wall=(s,d,h,z)=>pt(s,width+.18*h+d,base(z)*(1-h),z)

// Two insulated leads hang from the timber uprights. The second has
// a little more slack. They turn into the earth at each walk-out.
function leads(k,a,b,rand){
 const sag=.09+.17*rand()
 const height=z=>base(z)*.222
 for(const i of [0,1]){
   const point=t=>{
     const z=a+(b-a)*t
     return pt(-1,1.665-.026*sin(Math.PI*t),height(z)-.054*i-(sag+.055*i)*4*t*(1-t),z)
   }
   for(let j=0;j<6;j++)k.rod(point(j/6),point((j+1)/6),i?.022:.029,i?0x2c2b2b:0x181c23,6)
 }
 const clip=(z,end)=>{
   const y=height(z)-.027
   const g=k.at(line(z)-1.665,y,z,Math.atan((line(z+.3)-line(z-.3))/.6))
   g.box(-.069,0,0,.127,.142,.11,0x473b33)
   g.box(0,0,0,.071,.116,.082,rand()<.71?0xbca47b:0x826444,'cloth')
   g.box(0,0,.018,.075,.12,.016,0x8b7550,'cloth')
   if(end)g.rod([0,0,0],[-.65,-.14,0],.041,0x1d2023,6)
 }
 clip(a,base(a-2)>-.65)
 if(base(b+2)>-.65)clip(b,true)
}

function shoring(k,rand){
 const {face,rod}=k
 // Each span follows two rows of the earth mesh. Leave the walk-outs open.
 for(const s of [-1,1])for(let a=2-span;a<span-2;a+=2){
   const b=a+2
   if(max(base(a),base(b))>-.65||s>0&&atBay(a+1,1))continue
   const height=.79+rand()*.18,metal=rand()<.33
   const clr=metal?[0x725248,0x476765,0x87503d,0x93553b,0x54676a][Math.floor(rand()*5)]:0x845c40
   const n=metal?22:8
   for(let j=0;j<n;j++){
     const z=a+j*(b-a)/n,t=z+(b-a)/n
     const top=height+rand()*.04-(rand()<.08?.11:0),low=-.025
     const v=-.102-(metal&&j%2?.073:0),w=-.102-(metal&&j%2?0:metal?.073:0)
     const tint=mix(clr,metal?.91+rand()*.14:.62+rand()*.65)
     face([wall(s,v,low,z),wall(s,w,low,t),wall(s,w,top-rand()*.028,t),wall(s,v,top,z)],tint,metal?'iron':'wood')
   }
   const heightA=cover(a)<.19?.966:1.01+rand()*.12
   rod(wall(s,-.247,-.05,a),wall(s,-.247,heightA,a),.14,0x754325,4,'wood')
   const brace=.64+rand()*.05
   for(let j=0;j<2;j++){
     const u=a+j
     rod(wall(s,-.20,brace,u),wall(s,-.20,brace,u+1),.093,0x614334,4,'wood')
   }
   rod(wall(s,-.32,brace,a),wall(s,-.366,brace,a),.034,0x443c32,6)
   if(s<0)leads(k,a,b,rand)
   for(let j=0;j<6;j++){
     const z=a+rand()*2,rock=.04+.175*rand()
     k.ball(...pt(s,1.34+rand()*.54,base(z)+.03,z),rock,.72*rock,rock*1.1,rand()<.5?0x8b6249:0x795541,'dust',5,3)
   }
 }
}

// Packed earth abuts the steel cheeks and falls away in loose clods.
// The slot itself and the centre of the neighbouring tread stay clear.
function shoulder(g,s,rand){
 const profile=[[.434,.21],[.52,.49],[.66,.56],[.796,.37],[1.01,-.024]]
 let previous
 for(const [w,h] of profile){
   const row=[[-.335,-.41],[-.247,.16],[-.128,.72],[.051,1],[.28,.71],[.51,.27],[.64,-.35]].map(([d,t])=>
     [s*(w+.016*rand()),t<0?t:t*h+.055*(rand()-.44),d])
   if(previous)for(let j=0;j<row.length-1;j++)g.face([previous[j],row[j],row[j+1],previous[j+1]],mix(0x9d7151,.88+.21*rand()),'dust')
   previous=row
 }
 for(let i=0;i<20;i++){
   const a=.024+rand()**2*.092,x=.507+.32*rand(),d=-.195+.27*rand()
   const y=(.524-.94*max(0,x-.635))*(1+min(0,d-.056)*2.15)
   g.ball(s*x,y,d,a,a*.85,a*1.25,i%2?0xa77851:0x85593d,'dust',5,3)
 }
}

function shields(k){
 const rand=random(2810)
 for(const {x,z,parts} of plates){
   const g=k.at(x,0,z,-Math.PI/2)
   for(const [b,t,l,r,d] of parts)g.box((l+r)/2,(b+t)/2,0,r-l,t-b,d,0x744336)
   // Burnished lip inside the opening and a few old strikes in the steel.
   g.box(0,.257,0,.87,.014,.167,0xbb7951)
   g.box(0,.22,-.095,.91,.058,.085,0x916541,'wood')
   g.box(0,.659,-.055,.89,.021,.035,0x3d3130)
   g.box(0,.92,0,1.18,.016,.108,0x8f5940)
   for(const s of [-1,1]){
     // Timber cheeks carry the sheet down into the earth on the trench side.
     g.box(s*.515,.21,-.107,.123,1.01,.085,0x785036,'wood')
     g.box(s*.514,.612,-.154,.129,.082,.019,0x514542)
     for(const y of [.31,.612,.85]){
       const d=y>.72?.041:.16
       g.rod([s*.514,y,-d],[s*.514,y,-d-.024],.032,0x352d2a,6)
     }
     shoulder(g,s,rand)
     for(const u of [-.26,.115,.28]){
       const h=.761+.051*sin(54*u+z)
       g.rod([u,h,s*.044],[u,h,s*.048],.039,0xa26742,6)
       g.rod([u,h,s*.047],[u,h,s*.05],.027,0x321f1c,5)
     }
   }
 }
}

function duckboards(k,rand){
 // Three slats per metre, so a plank never bridges a change of slope.
 // Ease to the right past the firing steps and leave worn patches bare.
 for(let a=3-span;a<span-3;a++){
   const y=base(a),rise=base(a+1)-y
   if(max(y,y+rise)>-.4||sin(.64*a+.53)>.93)continue
   for(let j=0;j<3;j++){
     if(rand()<.055)continue
     const f=(j+.5)/3,z=a+f
     const step=max(0,min(1,2.55-min(...firingGaps.map(t=>abs(z-t)))))
     const w=1.46-.32*step+.11*(rand()-.5)
     const x=line(z)+.26*step+.07*sin(z*1.24)*(1-step)+.043*(rand()-.5)
     const slat=k.at(x,y+rise*f-.025,z,.023*(rand()-.5),-Math.atan(rise),.012*(rand()-.5))
     slat.box(0,0,0,w,.089,(.282+.021*rand())*Math.hypot(1,rise),mix(0x916847,.67+.57*rand()),'wood')
     for(const s of [-1,1])slat.rod([s*(w/2-.102),.043,0],[s*(w/2-.102),.05,0],.019,0x453729,5)
   }
 }
}

export function earth(k){
 const rand=random(130314),{rod}=k
 shoring(k,rand)
 shields(k)
 duckboards(k,rand)
 // Chunks of excavated earth break up the long silhouette on the
 // exposed bank. Keep them down on the slopes and out of the gaps.
 for(let i=0;i<1710;i++){
   const z=(rand()*2-1)*(span-2)
   if(cover(z)<.35)continue
   const d=2.16+1.78*rand()**1.32,x=line(z)-d
   const h=cutHeight(campX+z,campZ-x)-plainY
   const a=.036+.16*rand()**2
   k.at(x,h-.044,z,rand()*6,.19*rand(),rand()-.5).ball(0,0,0,a*1.33,a*.74,a*1.55,rand()<.5?0xb38e68:0x947155,'dust',5,4)
 }
 for(const {z,l,r,h} of steps){
   for(const s of [-1,1]){
     k.box((l+r)/2,(trenchY+h)/2-.03,z+s*.883,r-l-.028,h-trenchY-.05,.15,0x5e402c,'wood')
   }
   for(let i=0;i<2;i++){
     const x=l+(r-l)*(.25+.5*i)
     k.box(x,h-.048,z,(r-l)/2-.012,.096,2.12,mix(0x93694b,.78+.41*rand()),'wood')
     for(const s of [-1,1])rod([x,h-.002,z+.899*s],[x,h+.009,z+.899*s],.029,0x43372d,6)
   }
   k.box(r-.038,h-.211,z,.065,.226,2.066,0x614333,'wood')
 }
 for(let i=0;i<1580;i++){
   const z=rand()*70-35,x=rand()*70-35
   if(abs(x-line(z))<4.8||x>0&&x<12&&atBay(z,1.2)||abs(z)>30)continue
   if(shellHoles.some(([u,v,r])=>Math.hypot(x-u,z-v)<1.22*r+1.5))continue
   const gravel=.016+rand()**5*.087
   k.ball(x,.003,z,gravel,gravel*.69,gravel*1.25,rand()>.5?0x856551:0x946f51,'dust',5,3)
 }
}
