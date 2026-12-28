import {entrancePlan,gates,centre as C,steps} from './gate-plan.js'
import {gatePanels} from './gate-panels.js'
import {anteRelief} from './ante-relief.js'
import {saltAir,patina,spall} from './witness-weather.js'

const bone=0xf3e7cf,limestone=0xc6b7a2,slate=0x424d58,ink=0x18232c,red=0xd54828
const copper=0x935535,brass=0xc68a4b,light=0xf1bc69
const {sin,cos,PI,min,max}=Math
const tau=2*PI

// A deep, shuttered glass aperture over the processional entrance. Its large
// machined collar is visible against the sky from the terraces of Cloudbank.
function oculus({face,mul,line}){
 const n=64
 const point=(i,r,d)=>[C-r*cos(i*tau/n),11.08+r*sin(i*tau/n),-80.43-d]
 const wedge=(a,b,r,s,d,e,c,m='lit')=>face([point(a,r,d),point(b,r,d),point(b,s,e),point(a,s,e)],c,m)
 const rings=[
   [3.54,0],[3.39,.22,0x625b4e],[3.34,.24,0x282528],[3.17,.29,0xd5b486],
   [3.04,.29,0x26252b],[2.98,.37,0xd69344],[2.89,.4,0xffce7e],[2.81,.36,0x805033],
   [2.65,.16,0x403537],[2.51,.13,0x151f24],[2.46,.14,brass],[2.38,.14,0x674532],
   [2.02,.12,0x202932],[1.94,.36,0x90562a],[1.81,.4,0xeda949],[1.73,.3,0x6f472b],
   [1.65,.29,0x0b1723],[1.6,.28,0xffcd6e],[1.52,.28,0x11202c],
   [1.31,.41,0x30444c],[1,.5,0x1e313b],[.74,.53,0x152330],[.69,.54,0xd39041],
   [.59,.54,0x1c2328],[.36,.55,0x0d131e]]
 for(let i=0;i<n;i++){
   const a=tau*(i+.5)/n
   const gleam=.47+.14*cos(a-1)+.12*sin(3*a+1)+.055*sin(11*a)
   const lost=i>=35&&i<=40||i>=8&&i<=9
   for(let j=1;j<rings.length;j++){
     const [r,d]=rings[j-1],[s,e,color]=rings[j]
     const missing=lost&&j>=(i<10?6:5+Math.abs(38-i)*.43)&&j<15
     const tarnished=(j===3||j===6||j===14||j===15)&&cos(a*7.6+j*.17)+sin(i*8.2+j*3.4)>.81
     const metal=tarnished?0x5f7966:color
     wedge(i,i+1,r,s,d,e,missing?0x1a2224:mul(metal,j<18?gleam:.89+.16*cos(a-1.6)))
   }
   face([point(i,.36,.55),point(i+1,.36,.55),point(0,0,.55)],0x101d29,'lit')
   if(!lost&&i!==51&&i!==55)wedge(i+.19,i+.81,2.38,2.1,.17,.17,i%4?0x715039:light)
   if(!(i%4))wedge(i-.12,i+.12,3.14,3.05,.31,.31,0x976439)
   if(!(i%8)){
     face([point(i,1.51,.31),point(i+1.1,1.51,.31),point(i+7,.75,.546),point(i+6,.75,.546)],0x50626b,'lit')
     wedge(i-.17,i+.17,2.89,2.71,.42,.43,0x392d25)
   }
   if(i>12&&i<18||i===21||i===27)wedge(i,i+1,1.36,1.24,.445,.477,0x889f97)
 }
 // A blow to the bottom of the optical collar cracked the convex lens.
 // Follow its curvature so the branching fissures hold up from the stairs.
 const crack=path=>{
   const trace=path.map(([x,y])=>{
     const r=Math.hypot(x,y),j=rings.findIndex(p=>p[0]<=r)
     const [a,b]=rings[j===-1?rings.length-1:j-1],[u,v]=rings[j]||[0,.55]
     return [C+x,11.08+y,-80.45-b-(v-b)*(r-a)/(u-a)]
   })
   line(trace,.023,0x090f10)
   line(trace.map(([x,y,z])=>[x+.015,y+.014,z-.014]),.011,0x929781,'lit')
 }
 crack([[1.12,-1.01],[.86,-.72],[.49,-.49],[.28,-.11],[.13,.02],[-.18,.46],[-.41,.57],[-.71,1.25]])
 crack([[.49,-.49],[.11,-.54],[-.24,-.42],[-.57,-.53],[-1.24,-.83]])
 crack([[.49,-.49],[.78,-.26],[1.13,.15],[1.44,.21]])
 crack([[-.18,.46],[.04,.67],[.43,.71],[.85,1.17]])
}

function facade(kit,ivy){
 const {profile,slab,group,line}=kit
 group('gatefront')
 // The roof of the entry hall recedes into the original optical housing.
 slab(C-6.8,C+6.8,8.21,12.75,-80.15,-69.65,ink,'wall')
 profile([[C-7.63,12.6],[C+7.63,12.6],[C+5.71,14.34],[C+2.65,15.67],[C-2.65,15.67],[C-5.71,14.34]],-80.18,-69.65,0x827565)
 profile([[C-5.4,7.33],[C+5.4,7.33],[C+6.09,12.33],[C+2.68,15.82],[C-2.68,15.82],[C-6.09,12.33]],-80.48,-80.13,0x282f39,'wall')
 slab(C-2.91,C+2.91,15.74,15.98,-80.72,-71.9,bone)
 // A three-layer overhang throws a strong wedge of shade across the doors.
 slab(C-5.91,C+5.91,6.55,6.79,-81.76,-80.15,ink,'wall')
 slab(C-5.89,C+5.89,6.78,7.46,-81.65,-80.15,limestone)
 slab(C-3.69,C+3.69,6.87,7.36,-81.69,-81.65,red)
 slab(C-2.62,C+2.62,6.86,7.38,-81.72,-81.69,ink)
 for(let i=-15;i<=15;i++){
   const x=C+.161*i
   if(i!==7&&i!==8&&i!==-11)slab(x-.032,x+.032,6.938,7.3,-81.741,-81.72,i%5?0x815f47:light,i%5?'lit':'lamp')
 }
 for(const s of [-1,1]){
   const x=u=>C+s*u
   const part=(coords,z0,z1,c,m)=>profile(coords.map(([u,h])=>[x(u),h]),z0,z1,c,m)
   const bar=(u,v,b,t,n,f,c,m)=>slab(min(x(u),x(v)),max(x(u),x(v)),b,t,n,f,c,m)
   const detail=(coords,z,c,r,m)=>line(coords.map(([u,y])=>[x(u),y,z]),r,c,m)
   // Massive raked spars cradle the central instrument. The long upper
   // fins share the lifted tips and broken vermilion edges of the Array.
   const tip=s>0?[[13.06,18.15],[9.45,16.86]]:[[11.2,15.36],[10.63,15],[10.18,15.68],[9.72,15.49],[9.31,16.08],[9.02,15.77],[8.74,16.21]]
   part([[2.65,7.37],[4.3,7.37],[10.9,14.85],...tip,[6.91,14.56]],-78.51,-69.41,bone)
   part([[5.34,8.22],[7.2,8.22],[11.87,12.76],[12.59,15.45],[8.57,13.69]],-76.35,-69.51,0x957e6a)
   if(s>0)part([[5.6,11.38],[9.69,16.09],[12.77,17.86],[11.97,16.37],[9.69,15.26]],-78.57,-78.51,red)
   else{
     part([[5.6,11.38],[8.86,15.28],[9.18,15.07],[9.7,15.39],[9.49,14.97]],-78.57,-78.51,red)
     for(const u of [9.04,9.46,9.94,10.27])detail([[u,15],[u+.18,15.88],[u+.7,16.35+(u%1)]],-78.39,0x6b4835,.05)
   }
   const crest=s<0?[[9.61,16.73],[6.38,15.18]]:[[8.67,14.19],[8.14,13.93],[7.92,14.49],[7.18,14.08],[6.91,14.33],[6.25,13.91],[6.15,14.64]]
   part([[3.15,7.4],[4.48,7.4],[8.22,12.99],...crest],-80.81,-78.4,bone)
   part([[4.48,7.46],[5.67,7.46],[8.7,12.47],[8.79,14.7]],-80.51,-78.43,0xa59784)
   if(s>0){
     part([[3.61,7.47],[4.11,7.47],[7.71,13.46],[7.52,13.85],[7.12,13.73],[6.94,13.97],[6.8,13.89]],-80.84,-80.81,0xb64d31)
     part([[3.74,8.74],[6.06,13.99],[6.38,13.48],[6.6,13.69]],-80.87,-80.81,0x7d3e2c)
     for(const [u,h] of [[6.6,15.29],[6.86,15.91],[7.63,15.57],[7.98,14.97]])
       detail([[u,13.67],[u+.21,14.67],[u+.46,h]],-80.62,0x743f2d,.046)
     detail([[6.91,14.24],[7.48,13.54],[7.14,13.38],[7.22,12.67],[6.43,12.19],[6.71,11.38]],-80.9,ink,.038)
   }else{
     part([[3.61,7.47],[4.11,7.47],[7.82,13.55],[8.89,16.11],[7.34,15.3]],-80.84,-80.81,red)
     part([[3.74,8.74],[6.28,14.49],[8.97,16.3],[6.57,15.21]],-80.87,-80.81,0x8a3524)
   }
   const feed=[[3.42,7.47],[5.04,10.8],[5.04,11.39],s>0?[6.18,13.79]:[6.84,15.14]]
   detail(feed,-80.88,ink,.064)
   detail(feed,-80.922,brass,.024,'lit')
   for(let j=0;j<3;j++){
     const u=j*.169
     detail([[1.75+u,14.28],[2.81+u,14.28],[4.82+u,12.27],[4.82+u,11.3]],-80.52,j===1?brass:copper,.047)
     detail([[2.67+u,7.48],[2.67+u,8.15],[4.32+u,9.8]],-80.55,j===0?brass:copper,.045)
   }
   // Dark louvred side screens end in weathered sandstone jambs.
   // Terminate the outer louvre backing inside the seal wall. Extending it
   // into the room obscures the light posts at the corners.
   bar(4.05,9.06,1,10.37,-79.74,-78.94,ink,'wall')
   for(let j=0;j<15;j++){
     const u=5.58+j*.245
     const snapped=s===1&&j>=3&&j<7
     const top=snapped?3.1+sin(j*4):10.51
     const shift=snapped?-.16*j:.46
     part([[u,.27],[u+.117,.27],[u+.1+shift,top],[u+shift,top]],-80.34,-79.67,j%3?slate:0xaa936a)
     if(snapped)part([[u+.36,top+2.07],[u+.57,top+1.78],[u+.56,10.51],[u+.46,10.51]],-80.34,-79.67,slate)
   }
   part([[8.69,-2.31],[10.47,-2.31],[10.47,4.61],[11.75,12.23],[10.38,11.43],[8.69,5.5]],-79.78,-74.51,bone)
   part([[8.7,1.23],[10.48,1.23],[10.48,2.01],[8.69,2.01]],-79.82,-79.78,red)
   part([[7.51,-2.64],[8.72,-2.64],[8.72,5.68],[10.35,10.85],[9.09,10.26],[7.51,6.83]],-81.12,-79.58,limestone)
   part([[7.51,1.52],[8.72,1.52],[8.72,2.3],[7.51,2.3]],-81.16,-81.12,red)
   part([[2.95,1.4],[5.58,1.4],[5.58,6.67],[7.6,11.59],[6.42,11.28],[3.82,6.55],[2.95,5.76]],-81.43,-80.12,bone)
   part([[3.44,1.44],[4.85,1.44],[4.85,6.4],[4.22,6.4],[3.44,5.54]],-81.49,-81.43,slate,'wall')
   part([[3.66,1.44],[4.73,1.44],[4.73,6.23],[4.31,6.23],[3.66,5.48]],-81.51,-81.49,ink)
   bar(3.93,4.12,2.33,5.54,-81.53,-81.51,s>0?0x54453b:light,s>0?'lit':'lamp')
   for(let i=0;i<10;i++)bar(4.37,4.61,2.1+i*.352,2.195+i*.352,-81.57,-81.51,s>0&&i<7?0x4e463d:i%3?copper:brass,'lit')
   bar(3.19,5.32,1.4,1.99,-81.58,-81.43,limestone)
   // Thin stepped light tracks pick out the opening inside the overhang.
   bar(2.25,2.99,1.4,6.55,-80.52,-80.15,ink)
   bar(2.31,2.42,1.4,6.55,-80.54,-80.52,brass,'lit')
   bar(2.55,2.81,1.4,6.55,-80.55,-80.52,red)
   for(const {a,y} of steps){
     bar(.01,4.5,y-.047,y,-.031+a,a+.008,0x705e4c,'wall')
     bar(3.89,4.21,y-.078,y-.009,a-.043,a-.03,light,'lamp')
   }
   bar(4.5,6.83,1.86,1.96,-83.27,-80.15,bone)
   bar(4.51,6.78,.82,1.02,-83.235,-83.21,copper)
   // Layers visible when walking back along the seaward wall.
   for(let j=0;j<3;j++){
     const z=-77.79+j*1.19
     bar(10.63,10.77,2.21,5.52,z,z+.81,ink,'wall')
     for(let i=0;i<7;i++)bar(10.77,10.89,2.54+i*.42,2.62+i*.42,z,z+.81,0x837764)
     bar(10.77,10.81,2.31,2.37,z+.14,z+.67,brass,'lit')
   }
   bar(10.63,10.94,5.52,5.83,-78.06,-74.58,limestone)
   bar(10.63,10.86,1.32,2.06,-78.35,-74.58,red)
   bar(11.86,11.93,1.32,2.06,-74.58,-69.65,red)
   bar(11.86,11.96,3.44,9.59,-74.13,-70.18,ink,'wall')
   for(let i=0;i<10;i++){
     const z=-73.92+i*.378
     bar(11.96,12.09,3.63,9.41,z,z+.097,0x756455)
   }
   bar(11.94,12.15,5.51,5.85,-74.15,-70.15,0xb7a895)
   bar(11.94,12.15,7.78,8.15,-74.15,-70.15,0xb7a895)
   bar(11.86,12.16,9.58,10.13,-74.58,-69.65,bone)
   bar(11.86,12.16,3.18,3.44,-74.58,-69.65,bone)
   ivy.push([x(s<0?7.11:6.67),s<0?15.47:13.96,-80.846,s<0?1.04:1.47,s<0?1.26:3.89,'x',s<0?-.475:.07],
     [x(10.9),11.72,-79.77,1.39,s<0?3.91:1.84,'x',.58*s])
 }
 ivy.push([C-1.57,15.94,-80.74,2.52,3.26,'x',0],[C-.48,15.96,-80.71,.75,1.1,'x',0],
   [C-4.52,7.45,-81.66,2.51,3.61,'x',0],[C-2.8,7.45,-81.69,1.39,1.53,'x',0],
   [C+5.54,7.44,-81.62,.95,1.61,'x',0],[C+2.11,7.45,-81.74,.84,.92,'x',0],
   [C+6.8,10.43,-80.35,1.51,4.82,'x',0],[C+7.69,6.63,-81.14,.81,1.77,'x',0],
   [C-5.67,1.96,-83.29,1.98,1.16,'x',0],[C+3.96,2.01,-81.61,1.01,.52,'x',0])
 spall(kit,C-3.81,1.4,-82.41,1.41,473)
 spall(kit,C+5.68,1.96,-82.46,1.13,768)
 spall(kit,C+3.24,1.4,-82,1.22,217)
 // Ruptured feeders hang from the missing teeth of the crown.
 for(const [u,h] of [[1.17,6.12],[1.35,5.72],[-1.76,6.4]])
   line([[C+u,7.18,-81.75],[C+u-.12,6.86,-81.96],[C+u+.12,h+.34,-81.87],[C+u+.08,h,-81.79]],.037,ink)
 oculus(kit)
}

function vestibule(kit,ivy){
 const {slab,group,profile,face,beam}=kit
 group('anteInterior')
 anteRelief(kit)
 ivy.push([C+2.93,7.51,-70,2.16,3.17,'x',0,-1],[C+4.36,7.49,-70.76,.88,2.22,'z',0,-1],
   [C-3.59,7.51,-78.53,1.41,2.4,'x',0,1],[C-4.66,6.55,-76.37,1.92,2.77,'z',0,1],
   [C-4.67,6.54,-74.67,.79,.97,'z',0,1],[C+4.68,6.53,-72.36,1.18,1.87,'z',0,-1],
   [C+4.78,2.23,-76.4,1.18,.82,'z',0,-1],[C-4.81,2.18,-71.74,.82,.65,'z',0,1])
 spall(kit,C+3.47,1.4,-71.06,1.68,856)
 spall(kit,C-3.99,1.4,-75.93,1.21,172)
 // A quiet, square chamber between the two seals. Deep corner returns
 // terminate the side reliefs, and a suspended lantern lights the inlay.
 for(const s of [-1,1]){
   const x=u=>C+s*u
   const bar=(u,v,b,t,n,f,c,m)=>slab(min(x(u),x(v)),max(x(u),x(v)),b,t,n,f,c,m)
   for(const [z,d,w] of [[-78.9,1,2.25],[-69.65,-1,1.5]]){
     const a=z+d*1.23
     bar(4.46,5.2,1.4,7.62,min(a,z),max(a,z),limestone,'wall')
     bar(4.43,4.46,1.42,7.62,min(a,z)+.25,max(a,z)-.25,slate)
     bar(4.415,4.43,1.61,6.97,min(a,z)+.55,max(a,z)-.55,brass,'lit')
     const h=d===1?6.5:5.4
     const coat=(u,v,b,t,depth,c,m)=>bar(u,v,b,t,min(z,z+depth*d),max(z,z+depth*d),c,m)
     coat(w+.59,4.46,1.4,7.62,.04,0x685d53,'wall')
     coat(w,w+.59,h+.56,7.62,.04,0x685d53,'wall')
     coat(w,w+.59,1.4,h+.56,.21,slate,'wall')
     coat(0,w,h,h+.56,.21,slate,'wall')
     coat(w+.62,w+.81,1.4,h+.81,.23,copper)
     coat(0,w+.62,h+.59,h+.81,.23,copper)
     coat(w+.082,w+.163,1.4,h+.19,.225,light,'lamp')
     coat(0,w+.082,h+.105,h+.19,.225,light,'lamp')
     coat(w+.87,4.37,1.8,5.76,.106,ink)
     for(let j=0;j<9;j++){
       const u=w+.94+j*(3.32-w)/9
       coat(u,u+.065,1.83,5.76,.146,0xa08c76)
     }
     const q=pts=>pts.map(([u,h])=>[x(u),h])
     const at=z+d*.181
     profile(q([[w+.88,4.8],[w+.88,5.61],[4.45,7.43],[4.45,6.62]]),at-.063,at+.063,red)
   }
   // Broken bands of gold along the low ledges, beneath the strings.
   bar(4.79,4.91,2.07,2.2,-77.59,-70.94,ink)
   bar(4.78,4.8,2.12,2.161,-77.53,-71,brass,'lit')
   bar(4.68,4.84,6.25,6.58,-77.57,-70.94,slate)
   bar(4.65,4.69,6.29,6.38,-77.51,-71,light,'lamp')
   for(let i=0;i<5;i++){
     const z=-77.32+i*1.53
     profile([[x(3.33),7.62],[x(4.68),6.4],[x(4.84),6.4],[x(4.84),7.62]],z-.11,z+.11,0xc39463)
   }
 }
 const z=-74.27
 const point=(i,r,h)=>[C+r*cos((i+.5)*PI/4),h,z-r*sin((i+.5)*PI/4)]
 const band=(r,R,h,H,c,m='iron')=>{
   for(let i=0;i<8;i++){
     const q=[point(i,R,H),point(i+1,R,H),point(i+1,r,h),point(i,r,h)]
     const failed=r<.1&&[1,2,6].includes(i)
     face(h<3?q:q.reverse(),failed?0x5f5145:c,m)
   }
 }
 band(3.51,3.53,7.46,7.62,limestone)
 band(3.14,3.51,7.37,7.46,slate)
 band(3,3.14,7.33,7.37,copper)
 band(2.95,3,7.34,7.33,light,'lamp')
 band(1.41,2.95,7.12,7.34,0x2e353b)
 band(1.23,1.41,6.98,7.12,brass)
 band(.035,1.23,6.95,6.98,0xffd78b,'lamp')
 for(let i=0;i<8;i++){
   beam(point(i,1.28,6.94),point(i,3.36,7.35),.075,0x92755a)
   beam(point(i,.12,6.91),point(i,1.22,6.95),.036,ink)
 }
 band(2.47,2.82,1.407,1.407,ink)
 band(2.72,2.774,1.413,1.413,copper,'lit')
 band(2.54,2.62,1.413,1.413,brass,'lit')
 for(const u of [-.26,0,.26]){
   slab(C+u-.095,C+u+.095,1.414,1.416,-82.34,-68,ink,'iron')
   slab(C+u-.062,C+u+.062,1.416,1.426,-82.34,-68,0xe7a33f,'lit')
 }
 for(const g of gates)for(const d of [-1,1]){
   const a=g.z+d*.335
   slab(C-g.w,C+g.w,1.405,1.414,a-.052,a+.052,ink,'iron')
 }
}

export function entrance(kit,ivy){
 kit.group('gateshell')
 entrancePlan(null,kit)
 facade(kit,ivy)
 vestibule(kit,ivy)
 for(const g of gates)gatePanels(kit,g.z,g.w,g.h,g.id)
}

// The ceiling lantern, wall resonators and recess lighting are fixed. Shade
// only the entrance batches, without a shadow pass or extra scene lights.
export function entranceLight(runs,lampPower){
 const cache=new Map(),tile=saltAir()
 for(const [mesh,key] of runs){
   const material=mesh.material
   if(!['anteInterior','gateshell','gatefront'].includes(key)&&
      !gates.some(g=>key===g.id+'L'||key===g.id+'R'))continue
   if(!cache.has(material)){
     const m=material.clone()
     m.onBeforeCompile=shader=>{
       shader.uniforms.saltAir={value:tile}
       shader.uniforms.lampPower=lampPower
       shader.vertexShader='varying vec3 foyer; varying vec2 stoneCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         foyer=(modelMatrix*vec4(position,1.)).xyz;
         #ifdef LAMBERT
         stoneCoord=abs(normal.y)>.72?position.xz:abs(normal.x)>.75?position.zy:position.xy;
         #else
         stoneCoord=position.xy+position.z*vec2(.71,.62);
         #endif
         stoneCoord*=.229;
       `)
       shader.fragmentShader='varying vec3 foyer; varying vec2 stoneCoord; uniform sampler2D saltAir; uniform float lampPower;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         #ifdef LAMBERT
         vec3 q=abs(foyer-vec3(-1.5,4.22,-74.27));
         float oct=max(max(q.x,q.z),.7071*(q.x+q.z));
         float pool=(1.-smoothstep(.25,3.62,oct))*(1.-smoothstep(1.43,1.76,foyer.y));
         vec3 side=vec3((q.x-4.7)*.92,q.y*.56,q.z*.4);
         float wallGlow=.73*exp(-dot(side,side));
         float doorGlow=.58*exp(-1.9*abs(q.z-5.28))*(1.-smoothstep(.6,3.2,q.y))*(1.-smoothstep(1.,3.,q.x));
         vec3 port=vec3((q.x-4.)*.9,max(0.,q.y-1.5),foyer.z+81.62);
         float amber=pool*.85+wallGlow+doorGlow+.63*exp(-dot(port,port))*smoothstep(-1.,1.,-foyer.x-1.5);
         outgoingLight+=lampPower*amber*vec3(1.,.51,.125)*(diffuseColor.rgb+vec3(.028));
         #endif
         ${patina}
         #include <opaque_fragment>
       `)
     }
     cache.set(material,m)
   }
   mesh.material=cache.get(material)
 }
}
