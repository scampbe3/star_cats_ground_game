import * as T from 'three'
import {handrail} from './incline.js'
import {feeders} from './feeders.js'
import {gaugingRoom,spillBeams} from './gauging-room.js'
import {basinContacts,basinGarden} from './basin.js'
import {bluffHeight} from './bluff-plan.js'
import {patch} from './botany.js'
import {cloudPine} from './cloud-pine.js'

const {sin,cos,PI,min,max}=Math
const stone=0xd8c7a8,red=0xc8492d,dark=0x27383e,rust=0x85472e,sky=0x364746
const chalk=0xcdd2c3,oxide=0x477776,slate=0x5a7479
const trees=[
 [186.4,2.1,-478.1,14,43],[183.2,10.4,-492.3,9,46],[181.3,14.7,-509.2,11,35],
 [225,22.68,-514.2,10.5,81],[224.83,13.52,-496.72,8.8,52],
 [222.7,4.31,-483.4,15,27,1.52] // narrow moss crown at the east pool wall
]
const walks=[[-497,-491],[-507.75,-499.6]]
const front=-516
function plan(solid){
 const step={step:true}
 for(let i=0;i<32;i++)solid(189.58,193.5,-.1,(i+1)*.22,-475.5-i*.5,-475-i*.5,step)
 for(const [l,r] of walks){
   solid(189.58,193.5,6.52,7.04,l,r,step)
   solid(193.32,193.48,7.04,8.18,l< -498?-503.61:l,r,{cameraPass:true})
 }
 basinContacts(solid)
 solid(220.5,228,-.1,9.8,-517,-491)
 solid(220.5,228,-.1,4,-491,-483)
 solid(189.58,196.9,-.1,16.52,-523,-517)
 solid(213.1,229,-.1,16.52,-523,-517)
 solid(196.9,213.1,9.4,16.52,-523,-517)
 solid(196.5,201.45,0,12,-517,-515.42)
 solid(208.55,213.5,0,12,-517,-515.42)
 solid(199.8,210.2,7.93,18.86,-522.73,-515.46)
 for(const [x,y,z,h] of trees)solid(x-h*.039,x+h*.039,y-.7,y+h*.6,z-h*.039,z+h*.039,{tree:true})
}

// Build structural surfaces and their contact volumes from the same sections.
function civilWorks(solid,k,ivy){
 const step={step:true}
 const block=(a,b,y,Y,z,Z,c=stone,m='shell',flags)=>{
   solid?.(a,b,y,Y,z,Z,flags)
   k?.slab(a,b,y,Y,z,Z,c,m)
 }
 // Landing cut through the retaining wall. The upper flight is open at
 // the top, with a row of high openings toward the plunge pool on its right.
 block(181,189.42,-.14,2.28,-482,-476.4,0x80755f)
 block(181,189.58,-.14,10.1,-502.58,-482,0xa39b82)
 block(181,189.58,-.14,7.04,-506.9,-502.58,0xb8b6a3,'floor',step)
 block(180,182.96,-.14,15.32,-512.7,-502.58,0xa6a391)
 block(180,182.96,-.14,17.56,-519.5,-512.7,0xb9b6a0)
 block(182.96,187.98,-.14,6.52,-519.5,-506.9,slate)
 block(180,189.58,-.14,17.56,-523,-519.5,stone,'floor',step)
 block(180,189.58,11.77,13.1,-507.42,-502.58,0xa2a28c)
 block(181,189.58,10.1,13.1,-502.58,-498.22,0xa2a28c)
 block(187.98,189.58,-.14,13.1,-509.6,-506.9,0xa6a38e)
 block(187.98,189.58,-.14,12.06,-512.66,-509.6,0xa7aa91)
 block(187.98,189.58,14.21,15.32,-512.66,-509.6,stone)
 block(187.98,189.58,-.14,16.2,-513.9,-512.66,stone)
 block(187.98,189.58,-.14,15.42,-516.9,-513.9,0xa7aa91)
 block(187.98,189.58,17.61,18.45,-516.9,-513.9,stone)
 block(187.98,189.58,-.14,18.45,-519.5,-516.9,stone)
 block(188.95,189.58,17.56,18.45,-523,-519.5,chalk)
 block(220.42,229,16.52,17.56,-523,-517,chalk,'floor',step)
 block(220.42,221.05,17.56,18.45,-523,-517,chalk)
 // A broad staircase, continuous with the landing on the crest.
 for(let i=0;i<30;i++){
   const y=7.04+10.52*(i+1)/30,z=-506.9-.42*i
   block(182.96,187.98,y-.91,y,z-.42,z,i%3?0xb6b6a0:0xbfc4b1,'wall',step)
   if(!k)continue
   k.slab(183,187.95,y-.069,y,z,z+.024,chalk)
   for(const x of [183.25,187.44]){
     k.slab(x,x+.24,y+.004,y+.013,z-.42,z,i%13?oxide:slate,'wall')
   }
 }
 gaugingRoom(solid,k,ivy)
 spillBeams(solid,k,ivy)
 const sides=[183.46,187.48]
 for(const x of sides){
   handrail(solid,[x,8.06,-506.53],[x,8.3,-506.91],.078,1.22)
   handrail(solid,[x,8.3,-506.91],[x,18.66,-519.38],.078,1.37)
   handrail(solid,[x,18.66,-519.38],[x,18.66,-520.28],.078,1.12)
 }
 if(!k)return
 const {slab,line,beam,face}=k
 // Weathered horizontal band stops at the snapped door frame.
 slab(189.58,189.6,8.24,8.74,-502.58,-482,red,'wall')
 slab(189.58,189.6,8.24,8.74,-517,-506.9,red,'wall')
 for(const [a,b,h] of [[-498.22,-482,10.1],[-509.6,-498.22,13.1],[-512.66,-509.6,15.32],[-519.5,-516.9,18.45]]){
   slab(189.12,189.63,h-.29,h,a,b,0x76843f,'wall')
   for(let z=b-.72;z>a;z-=3.62){
     ivy.push([189.69,h,z,2.52,.92+2.37*sin(z)**2,'z',0,1])
   }
 }
 for(const [a,b,h] of [[-512.66,-509.6,12.06],[-516.9,-513.9,15.42]]){
   slab(187.91,189.66,h-.16,h,a,b,chalk)
   for(const y of [h+.26,h+1.82])beam([188.79,y,a],[188.79,y,b],.06,oxide)
   ivy.push([188.1,h+2.11,a+.6,.82,.94,'z',0,-1])
 }
 // Stepped wall coping, pipe hangers and an oxidized handrail inside.
 slab(182.94,183.02,9.44,9.68,-507.03,-502.58,oxide)
 for(const x of sides){
   line([[x,7.99,-506.53],[x,8.23,-506.91],[x,18.59,-519.38],[x,18.59,-520.28],[x,17.56,-520.28]],.071,oxide,'iron',7)
   for(let i=0;i<30;i+=5){
     const z=-507.11-i*.42,y=7.04+(i+1)*10.52/30
     beam([x,y,z],[x,y+1.06,z],.051,slate,'iron',6)
   }
 }
 for(const h of [10.61,11.01]){
   line([[183.1,h,-502.6],[183.1,h,-506.96],[183.1,h+3.52,-511.18],[183.1,h+3.52,-512.52]],.092,slate,'iron',8)
 }
 for(let i=0;i<5;i++){
   const z=-502.82-i
   slab(183,188,11.51,11.81,z-.19,z,slate,'wall')
   if(i%2===0)slab(183.16,184.68,11.42,11.52,z-.18,z-.01,0xc6f0db,'lamp')
 }
 // Fractured concrete jambs and delaminated reinforcing bars at the opening.
 for(const s of [-1,1]){
   const z=s<0?-502.58:-506.9
   slab(189.56,189.83,7.04,11.84,min(z,z-.37*s),max(z,z-.37*s),chalk)
   const rim=[[z,7.04],[z+.54*s,7.04],[z+.32*s,7.47],[z+.41*s,7.72],
     [z+.1*s,7.99],[z+.16*s,8.58],[z-.03*s,9.05],[z+.19*s,9.45],
     [z+.16*s,10.31],[z+.47*s,10.82],[z+.67*s,10.91],[z+.93*s,11.78],[z,11.78]]
   const q=(x,i)=>[x,rim[i][1],rim[i][0]]
   for(let i=1;i<rim.length-2;i++){
     const a=q(189.78,i),b=q(189.78,i+1)
     const tri=[a,b,[189.78,a[1],z-.04*s]],tri2=[b,[189.78,b[1],z-.04*s],tri[2]]
     const back=[a,q(188.93,i),q(188.93,i+1),b]
     for(const points of [tri,tri2,back])face(s<0?points:points.reverse(),i%3?0xb2a991:0x978c72)
   }
   line([[189.82,11.24,z],[189.88,10.95,z+s*.54],[190,10.78,z+s*.6]],.035,rust,'iron',5)
   line([[189.84,9.73,z],[189.94,9.51,z-s*.59],[189.67,9.13,z-s*1.43]],.019,dark)
 }
 slab(189.58,189.8,11.77,12.04,-507.16,-502.31,chalk)
 slab(189.6,189.83,12.04,12.16,-507.16,-502.31,oxide)
 for(let i=0;i<8;i++){
   const z=-506.1+.047*i
   slab(189.7,189.85,11.77-(i%3)*.14,11.91,z,z+.027,rust)
 }
}

function aqueduct(k,ivy,rnd){
 const {slab,beam,line,profile}=k
 k.group('sluice')
 // Offset the retaining wall behind the outward-curving sheet of water.
 for(const s of [-1,1]){
   const l=s<0?189.58:207.83,r=s<0?202.17:229
   slab(l,r,9.4,16.52,-523,-517,sky,'wall')
   slab(s<0?l:213.1,s<0?196.9:r,-.13,9.4,-523,-517,sky,'wall')
   slab(l,r,13.6,16.16,-522.4,-516.86,0xa99b7c)
   slab(l,r,16.16,16.52,-522.4,-516.66,stone)
 }
 // Leaning red ribs wrap around a weather-stained black alloy throat.
 const prof=(pts,z,Z,c,m='wall')=>profile(pts.map(([x,y])=>[205+x,y]),z,Z,c,m)
 prof([[-6.1,8.3],[6.1,8.3],[3.87,18.32],[-3.87,18.32]],-522.35,front,0x263c45)
 for(const s of [-1,1]){
   const rib=(a,b,h,H,z,Z,c,m)=>{
     const side=(v,y)=>[(v-(y-h)*.172)*s,y]
     prof([side(a,h),side(b,h),side(b,9.4),side(a,9.4)],-517.32,Z,c,m)
     prof([side(a,9.4),side(b,9.4),side(b,H),side(a,H)],z,Z,c,m)
   }
   prof([[s*2.84,0],[s*7.7,0],[s*4.97,9],[s*2.36,9],[s*2.84,3.12]],-517.32,front,0x345461)
   const root=205+s*4.52
   for(let j=0;j<4;j++){
     const z=-515.12-.12*j,y=17.45-2.31*j,x=root+s*.43*j
     ivy.push([x,y,z,1.07,2.9,'x',0,1])
   }
   rib(6.16,8.53,0,18.52,-522.39,-515.58,0x2c454e)
   rib(6.43,8.29,0,18.63,-522.59,-515.31,red)
   rib(6.54,6.79,0,18.63,-522.71,-515.27,0xfd7644)
   rib(5.81,6.18,0,18.49,-522.4,-515.76,rust)
   for(let j=0;j<24;j++){
     const y=rnd(.41,18.46),x=rnd(6.58,8.21)-.172*y,w=rnd(.056,.23)
     prof([[s*x,y],[s*(x+w),y-.11],[s*(x+.07),y-rnd(.12,.56)]],-515.32,-515.292,j%2?0x7c4c32:0xbf6746)
   }
   for(let j=0;j<7;j++){
     const y=j*2.57+1.77,x=205+s*(7.08-.172*y)
     beam([x,y,-515.35],[x,y,-515.22],.103,dark,'iron',6,true)
   }
   ivy.push([205+s*4.12,18.84,-515.11,2.58,6.21,'x',0,1])
   ivy.push([205+s*4.02,18.78,-522.84,1.83,5.74,'x',0,-1])
   // The twin broken needles remain visible above the treeline from the court.
   const fin=q=>q.map(([x,y])=>[s*x,y])
   prof(fin([[8,16],[9.93,16],[11.7,24.94],[9.04,23.9]]),-521.56,-519.88,stone,'shell')
   prof(fin([[9.02,23.9],[11.7,24.94],[12.04,25.84],[9.11,24.55]]),-521.57,-519.87,red)
   prof(fin([[9.35,19.03],[9.71,19.03],[10.42,23.1],[9.86,23.1]]),-521.61,-519.77,dark)
 }
 prof([[-4.92,17.93],[4.92,17.93],[4.51,18.86],[-4.51,18.86]],-522.73,-515.42,red)
 for(const h of [9.06,11.46,13.86,16.26,17.74]){
   const w=6.47-.172*h
   slab(205-w,205+w,h,h+.17,-522.5,-515.79,0x4d676d)
   slab(205-w,205+w,h+.17,h+.245,-522.5,-515.73,0x779a96)
 }
 for(let i=-3;i<=3;i++)slab(204.92+.87*i,205.08+.87*i,9,17.8,-522.43,-515.96,dark,'wall')
 slab(220.5,228.36,-.23,9.81,-517,-491,0x988e79)
 slab(220.42,228.44,8.24,8.74,-517,-490.92,red,'wall')
 for(let i=0;i<6;i++){
   const z=-514.78+i*4.34
   const y=min(14.76,11.96+1.8*sin(i*1.17+1)+max(0,4-i))
   slab(220.63,228.21,9.31,y,z-2.22,z+2.18,0xa69b7b)
   slab(220.53,223.27,y-.49,y+.035,z-2.22,z+2.18,0xaaa18b,'wall')
   ivy.push([220.36,9.91,z,3.21,rnd(2.23,6.58),'z',0,-1])
   ivy.push([220.49,y,z-1.42,3.24,rnd(2.1,6.3),'z',0,-1])
 }
 slab(220.45,228.36,0,4,-491.02,-483,0x928466)
}

function crossing(k,ivy,rnd){
 const {slab,beam,line}=k
 for(let i=0;i<32;i++){
   const y=(i+1)*.22,z=-475-i*.5
   const w=rnd(-.07,.11)
   slab(189.58-w,193.5+w,-.16,y,z-.5,z,i%4?0xa89c82:0xc3b997,'wall')
   slab(189.58-w,193.5+w,y-.087,y,z-.078,z+.03,0xddcea4)
   for(let j=0;j<2;j++){
     const x=rnd(189.58,190.34)+(j?2.88:0)
     k.face([[x,y+.015,z-.48],[x+.27,y+.015,z-.42],[x+.4,y+.015,z-.11],[x+.23,y+.015,z-.04],[x-.11,y+.015,z-.16]].reverse(),j?0x85802a:0x536323,'wall')
   }
 }
 for(const [l,r] of walks){
   slab(189.58,193.5,6.52,7.04,l,r,stone,'floor')
   slab(189.53,193.54,6.54,6.68,l,r,0x9e8460)
   for(const z of [l+.94,r-.94]){
     beam([189.42,4.41,z],[193.34,6.42,z],.24,0x766959,'shell')
     beam([189.58,6.27,z],[193.4,6.27,z],.34,0x8a806b,'shell')
     ivy.push([193.52,7.035,z,1.53,rnd(1.56,2.86),'z',0,1])
   }
   const edge=l< -498?-503.61:l
   for(let j=0;j<4;j++){
     const z=edge+(r-edge)*j/3
     beam([193.4,7.04,z],[193.4,8.15,z],.068,0x922e23,'iron',6)
     slab(193.27,193.53,7.04,7.17,z-.13,z+.13,dark,'wall')
   }
   for(const h of [7.46,8.15]){
     line([[193.4,h,r],[193.4,h,edge],[193.69,h-.35,edge-.32]],.061,red,'iron',6)
   }
   const z=l< -498?r:l,s=z===l?-1:1
   for(let j=0;j<9;j++){
     const x=189.9+j*.42
     beam([x,6.78,z],[x+.05,6.73-rnd(.03,.42),z+s*rnd(.24,.72)],.034,rust)
     if(j%2===0)slab(x-.18,x+.1,6.52,7.02,z-.137,z+.137,0x796b52)
   }
 }
 line([[193.41,7.07,-507.54],[193.41,7.84,-507.54],[193.75,7.48,-507.14],[194.04,7.29,-506.98]],.072,red,'iron',6)
}

function orchard(k,ivy,rnd,scene){
 const {face}=k
 const leaves=patch()
 k.group('sluice')
 for(const [x,y,z,h,seed,rootReach] of trees){
   cloudPine({face,group:()=>{}},x,y,z,h,seed,rootReach)
 }
 k.group('sluiceNear')
 basinGarden(k,leaves)
 for(const side of [-1,1]){
   const x=side<0?188.1:221.9
   for(let j=0;j<85;j++){
     const z=side<0?rnd(-498.1,-482):rnd(-514,-491)
     leaves.tuft(x-side*1.24,side<0?10.01:9.72,z,1.84,rnd(.66,1.17),rnd(0,PI),8,1.15)
   }
   for(let j=0;j<83;j++){
     const z=rnd(-482,-469),u=side<0?rnd(180,189):rnd(212,228)
     leaves.tuft(u,-.08,z,1.45,rnd(.61,1.13),rnd(0,PI),j%4?6:8,1.1)
   }
 }
 for(let i=0;i<32;i++){
   for(const x of [189.67,193.41]){
     leaves.tuft(x,.22*(i+1)-.06,-475.21-i*.5,.92,rnd(.23,.82),rnd(0,PI),i%2?8:6,1.14)
   }
 }
 for(let i=0;i<300;i++){
   const x=rnd(193.9,220.4),z=rnd(-486.6,-481.1)
   if(x>199.9&&x<210.1||sin(x*2+z)+cos(x-2*z)<-.25)continue
   const y=bluffHeight(x,z)
   if(y<.42)continue
   leaves.tuft(x,y-.034,z,rnd(.6,1.24),rnd(.28,.82),rnd(0,PI),i%5?6:8,1.12,bluffHeight)
 }
 return [leaves.finish(scene,'Sluice · river ferns')]
}
function fernGrove(scene,rnd){
 // Paint once, then curve each frond across four indexed quads. The
 // crossed fans share one cutout material, even on the upper dam walls.
 const c=document.createElement('canvas')
 c.width=256;c.height=512
 const g=c.getContext('2d')
 g.strokeStyle='#849944';g.lineWidth=7
 g.beginPath();g.moveTo(128,512);g.lineTo(128,23);g.stroke()
 for(let i=0;i<14;i++)for(const s of [-1,1]){
   const u=i/13,w=117*(.97-u**3*.87)*rnd(.92,1.03),y=475-u*417+s*6
   const tip=128+w*s
   const shade=g.createLinearGradient(128,y,tip,y-49)
   shade.addColorStop(0,'#4c7325');shade.addColorStop(.52,s<0?'#9dbb3f':'#b8c93a');shade.addColorStop(1,'#e3d745')
   g.fillStyle=shade;g.beginPath();g.moveTo(126,y)
   g.quadraticCurveTo(128+s*w*.73,y-52,tip,y-51)
   g.quadraticCurveTo(128+s*w*.75,y-12,128,y+6)
   g.fill();g.strokeStyle='#30431e';g.lineWidth=1.65;g.stroke()
   g.strokeStyle='#f9d846';g.beginPath();g.moveTo(128,y);g.lineTo(tip,y-51);g.stroke()
 }
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace
 const pos=[],uv=[],color=[],ix=[]
 function frond(x,y,z,h,j){
   const a=j*2.4,shade=rnd(.61,1.44),lift=rnd(.61,1.44)
   for(let i=0;i<=4;i++){
     const u=i*.25,w=h*.22,off=h*u
     const v=pos.length/3
     for(const d of [-1,1]){
       const b=shade*(.33+.77*u)
       pos.push(x+cos(a)*off+sin(a)*w*d,y+h*(u*lift+.4*sin(u*PI)-.54*u*u)+w*d*.19,z+sin(a)*off-cos(a)*w*d)
       color.push(b,b,b);uv.push((d+1)/2,u)
     }
     if(i)ix.push(v-2,v-1,v,v,v-1,v+1)
   }
 }
 for(const [x,y,z,h] of [[188.2,2.16,-477,3.3],[195,.07,-479,2.6],[197,.12,-482.1,2.3],[194.2,.07,-475,1.8],
  [218.4,.9,-485,2.7],[190,7.02,-507.32,.93],[189.51,9.18,-498,2.77],[189.2,9.19,-492,2.46],
  [182.7,15.19,-508.11,1.42],[188.84,13.04,-507.36,1.28],[182.33,17.42,-519.16,1.32],
  [187,8,-484,2.8],[222,8,-501,3.5],[190,9.36,-484,2.94],[222,4,-490,3.8],[215.9,1.31,-484,2.5],
  [188.25,1.32,-473,2.23],[201.4,18.72,-515.58,2.1],[201.44,5.52,-513.1,1.07]]){
   for(let i=0;i<19;i++)frond(x,y,z,h*rnd(.44,1.24),i)
 }
 const geo=new T.BufferGeometry()
 for(const [key,array,n] of [['position',pos,3],['uv',uv,2],['color',color,3]])geo.setAttribute(key,new T.Float32BufferAttribute(array,n))
 geo.setIndex(ix)
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,alphaTest:.37,vertexColors:true}))
 m.name='Sluice · maidenhair';m.castShadow=true
 scene.add(m)
 return m
}

// One draw for the transparent water. Surface, curtains, curls and
// impact clouds are appended in layer order to avoid sorting by centre.
function falls(scene,rnd){
 const pos=[],uv=[],id=[],index=[]
 function quad(a,b,c,d,kind,seed,v=0,V=1){
   const i=pos.length/3
   for(const q of [a,b,c,d]){pos.push(...q);id.push(kind,seed)}
   uv.push(0,v,1,v,1,V,0,V)
   index.push(i,i+1,i+2,i,i+2,i+3)
 }
 quad([189,.54,-485],[221,.54,-485],[221,.54,-517],[189,.54,-517],0,0)
 for(const side of [-1,1]){
   const x=205+side*10.5
   quad([x-4.5,16.76,-517.18],[x+4.5,16.76,-517.18],[x+4.5,16.76,-523.04],[x-4.5,16.76,-523.04],0,0)
   for(let layer=0;layer<3;layer++){
     for(let j=0;j<6;j++){
       const base=j*1.14+8.28+rnd(-.31,.31),dy=rnd(-.09,.14)
       const reach=rnd(3,4.67)+layer*.69,drift=rnd(-.4,.4)
       const point=(u,t)=>[205+side*(base+u*(.99+t*.25)+drift*t-(1.-t*t)*2.11*(1.-j*.18)),16.76+dy-16.39*t*t,-517.47+reach*t+.28*u*t]
       const seed=rnd()
       for(let i=0;i<16;i++){
         const a=i/16,b=(i+1)/16
         quad(point(-1,a),point(1,a),point(1,b),point(-1,b),1,seed,a,b)
       }
     }
   }
   for(let i=0;i<7;i++){
     const x=205+side*(7.27+i*1.2),z=-513+rnd(-.45,1.46),w=rnd(2.8,4.49)
     quad([x-w,.57,z-w],[x+w,.57,z-w],[x+w,.57,z+w],[x-w,.57,z+w],2,rnd())
   }
   for(let i=0;i<14;i++){
     const x=205+side*rnd(7.2,15.65),z=rnd(-513.27,-510.46),w=rnd(1.1,3.48),a=i*2.4
     const h=rnd(2.34,6.7)
     const p=(d,v)=>[x+d*w*cos(a),.34+v*h,z+d*w*sin(a)+1.84*v]
     quad(p(-1,0),p(1,0),p(1,1),p(-1,1),3,rnd())
   }
 }
 feeders(quad,rnd)
 const bytes=new Uint8Array(128*128*4)
 for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(rnd(0,256))
 const grain=new T.DataTexture(bytes,128,128)
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.needsUpdate=true
 const clock={value:0}
 const g=new T.BufferGeometry()
 for(const [key,array,n] of [['position',pos,3],['uv',uv,2],['kind',id,2]])g.setAttribute(key,new T.Float32BufferAttribute(array,n))
 g.setIndex(index)
 const m=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock,grain:{value:grain}},
  vertexShader:`
    varying vec2 v,style;
    attribute vec2 kind;
    varying vec3 wp;
    void main(){
      wp=position;v=uv;style=kind;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 v,style;
    varying vec3 wp;
    uniform sampler2D grain;
    uniform float clock;
    void main(){
      float seed=style.y;
      vec3 c;
      float a;
      if(style.x<.5){
        vec2 p=wp.xz*vec2(.011,.024);
        vec3 n=texture2D(grain,p*.46+clock*.012).rgb;
        vec3 q=texture2D(grain,p*vec2(.94,1.41)+n.xy*.019-clock*.015).rgb;
        float f=.65*q.y+.35*n.b;
        float edge=min(min(v.x,1.-v.x),min(v.y,1.-v.y));
        c=mix(vec3(.12,.69,.63),vec3(.04,.33,.29),smoothstep(.13,.26,edge));
        c=mix(c,vec3(.55,.87,.81),smoothstep(.4,.77,f));
        c+=smoothstep(.771,.81,f)*.46;
        a=.78+.15*abs(f-.5);
      }else if(style.x<1.5){
        float t=v.y-clock*(.51+.09*seed);
        vec2 p=vec2(v.x+seed*13.,t);
        vec3 n=texture2D(grain,vec2(.064,.089)*p).rgb;
        vec3 q=texture2D(grain,vec2(.23,.13)*p+n.xy*.007).rgb;
        float u=v.x+.13*(n.z-.5)+.042*(q.y-.5)+.063*sin(13.*v.y+23.*seed+clock);
        float edge=smoothstep(.04,.27,min(u,1.-u));
        float f=.51*q.x+.49*n.r;
        c=mix(vec3(.32,.61,.64),vec3(.99,1.,1.),smoothstep(.14,.74,f));
        a=edge*(.18+.64*smoothstep(.24,.65,f));
      }else if(style.x<2.5){
        vec2 p=(v-.5)*2.;
        float r=length(p);
        vec3 n=texture2D(grain,v*.16+clock*.016+seed).rgb;
        float foam=sin(28.*r+4.*n.x-6.*clock);
        a=(1.-smoothstep(.16,.98,r))*(.66+.36*foam);
        c=vec3(.87,.992,.97);
      }else{
        vec2 p=vec2(v.x+seed*6.,v.y-clock*.24);
        float f=.7*texture2D(grain,p*.061).x+.3*texture2D(grain,p*.21).y;
        float d=length(vec2((v.x-.5)*2.,v.y));
        a=(1.-smoothstep(.14,.99,d))*smoothstep(.14,.85,f);
        c=vec3(.91,.99,1.);
      }
      gl_FragColor=vec4(c,a);
    }`
 })
 m.forceSinglePass=true
 const mesh=new T.Mesh(g,m)
 mesh.name='Sluice · aerated water';mesh.renderOrder=1
 scene.add(mesh)
 // A single particle stream for both spillways. Time of flight and
 // crest height vary independently to break up the white curtain.
 const dots=[]
 for(let i=0;i<2400;i++)dots.push(rnd(),rnd(),rnd())
 const spray=new T.BufferGeometry()
 spray.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 spray.boundingSphere=new T.Sphere(new T.Vector3(205,2,-511),21)
 const points=new T.Points(spray,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock},
    vertexShader:`
      varying float alpha;
      uniform float clock;
      void main(){
        float x=position.x;
        float t=fract(clock*(.68+.24*position.y)+x*3.27);
        float b=position.z*6.283;
        float s=x>.5?1.:-1.;
        vec3 p=vec3(205.+s*(7.4+7.5*fract(x*2.))+cos(b)*2.48*t,.54+t*(1.-t)*(1.+16.*position.y),-512.+t*(2.+3.*sin(b)));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(104.*(.38+x*.8)/max(1.,-mv.z),1.,19.);
        alpha=(1.-t)*.85;
      }`,
    fragmentShader:`
      varying float alpha;
      void main(){
        gl_FragColor=vec4(.86,.99,1.,alpha*(1.-smoothstep(.14,.49,length(gl_PointCoord-.5))));
      }`
 }))
 points.name='Sluice · fine spray';points.renderOrder=2
 scene.add(points)
 return (t,cam,d)=>{
   clock.value=t
   mesh.visible=d<198
   points.visible=d<89
 }
}
export function sluice(solid,k,ivy,scene){
 k?.group('sluice')
 civilWorks(solid,k,ivy)
 if(solid)return plan(solid)
 let seed=105
 const rnd=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 aqueduct(k,ivy,rnd)
 k.group('sluiceNear')
 crossing(k,ivy,rnd)
 const grove=orchard(k,ivy,rnd,scene)
 grove.push(fernGrove(scene,rnd))
 const flow=falls(scene,rnd)
 return (t,cam)=>{
   const d=Math.hypot(cam.position.x-205,cam.position.z+506)
   for(const m of grove)m.visible=d<93
   flow(t,cam,d)
 }
}
