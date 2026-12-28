import {foreground} from './foreground.js'
// A roofless galley. Local u runs along the facade, v points toward
// the approach, and the rear landing hangs over a small tidal inlet.
import {handrail} from './incline.js'
import {spall} from './spall.js'
const {sin,cos}=Math
const bone=0xead6b5,rust=0xa04429,red=0xc44025,dark=0x302c2e,grey=0x514e4c
export function sunhouse(solid,k,ivy){
 const point=([u,y,v])=>[151-v,3+y,-303+u]
 const box=(a,b,c,d,e,f,color,mat='wall')=>k?.slab(151-f,151-e,3+c,3+d,-303+a,-303+b,color,mat)
 function block(a,b,c,d,e,f,col=bone,m='shell'){
   solid?.(151-f,151-e,3+c,3+d,-303+a,-303+b,{step:d<1})
   box(a,b,c,d,e,f,col,m)
 }
 k?.group('sunhouse')
 block(-7.9,8,-1.3,.62,-8.7,0,0xd8c4a2,'floor')
 for(let j=0;j<3;j++)block(-2.27,2.2,-.39,.46-j*.161,j*.45,(j+1)*.45,0xe8d4af,'floor')
 // The openings are through the wall, with no collision across the door.
 for(const s of [-1,1]){
   const bay=(u,v,h,H)=>block(s<0?-v:u,s<0?-u:v,h,H,-8.85,-8.25,0xb19878)
   bay(1.61,2.21,.6,4.31)
   bay(2.21,5.18,.6,1.98)
   bay(5.18,7,.6,4.31)
 }
 block(-7,7,4.31,5.86,-8.85,-8.25,0xbdab8d)
 // Narrow collision at the crumbling jamb edges and the fallen door.
 for(const [u,U,y,h,v,V] of [[-1.62,-1.31,.62,3.98,-8.89,-8.05],[1.29,1.62,.62,3.98,-8.89,-8.05],[1.78,3.2,.62,2.29,-8.25,-7.84]]){
   solid?.(151-V,151-v,3+y,3+h,-303+u,-303+U)
 }
 block(-1.65,1.65,3.98,4.32,-8.84,-8.25,0x947c62)
 block(-3.68,3.68,.15,.62,-12.65,-8.7,0xd1be9f,'floor')
 // Two wide treads span the pocket of water at the garden end.
 // The outer rail returns down the steps, leaving the full aisle open.
 block(3.68,4.37,-.19,.42,-12.65,-8.7,0xe0cba7,'floor')
 block(4.37,5.06,-.39,.22,-12.65,-8.7,0xd8c4a2,'floor')
 for(const [a,b,v,V] of [[-3.64,-3.48,-12.64,-8.84],[-3.5,3.54,-12.64,-12.46]]){
   solid?.(151-V,151-v,3.62,4.81,-303+a,-303+b,{cameraPass:true})
 }
 handrail(solid,[163.54,4.81,-299.46],[163.54,4.41,-298.08],.09,1.21)
 for(const s of [-1,1]){
   const u=6.8*s
   block(u-.48,u+.48,.48,5.52,-8.3,-.55)
   solid?.(150.6,159,2,7.8,-303+u-.62,-303+u+.64)
 }
 block(-5.04,5.04,5.04,6.12,-.78,.3,bone)
 block(-4.89,4.89,4.91,5.76,-8.25,-7.87,0x927f6c)
 block(-5.53,-2.04,.62,1.53,-8.24,-7.28,0x655945)
 block(3.45,5.69,.62,1.16,-4.55,-3.3,grey)
 foreground(()=>block(.59,2.53,.62,1.23,-3.6,-2.2,0x926441))
 block(-5.52,-3.6,.62,1.19,-2.06,-.85,0x745335)
 block(-7.96,-3.31,-.44,1.21,.01,.46)
 if(!k)return
 const face=(q,c,m='wall')=>k.face(q.map(point),c,m)
 const beam=(a,b,r,c,n=6,m='iron')=>k.beam(point(a),point(b),r,c,m,n,true)
 function skin(q,z,Z,c){
   const a=q.map(([x,y])=>[x,y,Z]),b=q.map(([x,y])=>[x,y,z])
   face(a,c,'shell');face(b.slice().reverse(),c,'shell')
   q.forEach((_,i)=>{const j=(i+1)%q.length;face([a[i],b[i],b[j],a[j]],c,'shell')})
 }
 for(const s of [-1,1]){
   const panel=(q,z,Z,c)=>skin(s===1?q:q.map(([x,y])=>[-x,y]).reverse(),z,Z,c)
   panel([[5.97,.43],[8.38,-.67],[6.81,5.84],[4.67,6.16],[4.46,5.03],[5.94,3.01]],-8.4,.19,bone)
   panel([[5.79,4.37],[7.54,2.63],[7.35,3.39],[5.97,4.84]],.191,.205,red)
   panel([[5.05,1.02],[6.69,-.31],[6.4,2.33],[4.48,5.32],[4.15,4.99]],-7.91,-7.11,0xbfb093)
   for(const h of [2.6,4.3]){
     beam([s*6.14,h,-7.92],[s*6.14,h,-.3],.098,rust)
     for(let j=1;j<=6;j++)beam([s*6.14,h,-j-.05],[s*6.14,h,-j+.045],.15,grey)
   }
 }
 // Roof panels are gone. Tapered broken beam ends project into the open
 // court and bent reinforcing rods hang down from the missing span.
 for(let i=0;i<4;i++){
   const z=-1.62-1.59*i
   for(const s of [-1,1]){
     const L=s<0?[1.83,3.45,3.86,2.11][i]:[3.65,3.27,2.78,3.69][i]
     const q=[[L,5.18],[L+.36,4.85],[5.43,4.85],[5.47,5.37],[L+.16,5.37]]
     skin(s>0?q:q.map(([u,h])=>[-u,h]).reverse(),z-.26,z+.04,0x978675)
     beam([s*4.51,4.92,z],[s*6.08,2.91,z],.17,grey,4)
     for(let j=0;j<2;j++){
       const a=[s*(L+.44),5.08+j*.18,z-j*.14],b=[s*(L-.19),5.05+j*.12,z-j*.14]
       beam(a,b,.041,rust,5)
       beam(b,[b[0]-.27*s,b[1]-.18-j*.19,b[2]+.03],.041,rust,5)
     }
   }
 }
 // Two deep window reveals, snapped mullions and fragments of green glass.
 for(const s of [-1,1]){
   const at=(a,y,z=-8.31)=>[s*a,y,z]
   for(const h of [1.99,4.27])beam(at(2.17,h),at(5.22,h),.106,dark,4)
   for(const x of [2.23,5.14])beam(at(x,1.99),at(x,4.26),.093,grey,4)
   const h=s>0?2.87:3.34
   beam(at(3.57,1.99),at(3.57,h),.065,grey,4)
   beam(at(3.57,h),at(3.72,h+.28),.063,grey,4)
   beam(at(3.57,4.28),at(3.57,3.86),.075,rust,4)
   const shards=[[[2.23,4.27],[2.23,3.29],[2.71,3.77],[2.96,4.26]],
    [[2.65,4.27],[3.33,3.68],[3.57,4.27]],[[3.57,4.27],[3.63,3.79],[4.36,4.27]],
    [[4.74,4.27],[5.14,3.19],[5.14,4.27]],[[5.14,2],[4.39,2],[4.97,2.24],[5.14,2.49]]]
   for(const [j,q] of shards.entries()){
     const p=q.map(([u,h])=>at(s>0?u:7.37-u,h,-8.33))
     face(p,j%2?0x375359:0x527373,'iron');face(p.slice().reverse(),0x345053,'iron')
     beam(p[0],p[1],.015,0x9fb3a7,4)
   }
   const l=s>0?2.07:-5.26
   box(l,l+3.19,1.81,1.99,-8.95,-8.05,0xcbad8a)
   box(l,l+3.19,4.53,4.71,-8.91,-8.22,red)
 }
 // The jambs have spalled back to the steel at different heights.
 skin([[-1.63,.59],[-1.21,.59],[-1.37,1.58],[-1.62,1.8]],-8.91,-8.05,0xa7957d)
 skin([[-1.7,4.13],[-1.71,2.18],[-1.49,2.42],[-1.38,3.24],[-.87,3.8],[-.93,4.26]],-8.93,-8.04,bone)
 skin([[1.62,.61],[1.63,2.96],[1.42,2.78],[1.24,1.05],[1.33,.61]],-8.93,-8.1,bone)
 skin([[1.64,3.22],[1.73,4.53],[.36,4.28],[.65,3.94],[1.12,3.9]],-8.95,-8.04,0xa69277)
 for(const [u,U,y,h] of [[-1.44,-1.54,1.43,2.72],[1.49,1.32,2.62,3.88],[-.53,-.18,4.05,3.84]])
   beam([u,y,-8.17],[U,h,-8.13],.033,rust,5)
 for(const path of [[[-1.98,4.91],[-1.62,4.45],[-1.71,4.22],[-1.35,3.94],[-1.59,3.49]],
    [[1.73,2.3],[1.86,2.79],[1.71,3.05],[2.23,3.47]],[[.81,4.12],[.43,4.36],[.52,4.53],[-.42,4.91]],
    [[-1.72,4.22],[-2.06,4.32],[-2.47,4.63]]]){
   const line=path.map(([u,h])=>[u,h,-8.22])
   k.line(line.map(point),.012,0x403a34)
 }
 // A derailed steel door leaf, its bottom corner crumpled against the wall.
 skin([[1.74,.63],[3.26,.63],[3.17,2.33],[2.66,2.07],[2.21,2.36],[1.95,2.26]],-8.01,-7.84,0x4e6666)
 beam([1.81,.76,-7.79],[2.02,2.16,-7.79],.057,rust,4)
 beam([2.33,1.31,-7.76],[2.33,1.75,-7.76],.055,dark)
 box(1.92,3.1,1.03,1.16,-7.84,-7.81,0xa24c2e)
 // Low wraparound guard with a clear sightline over the water.
 for(const s of [-1,1]){
   beam([s*3.49,-1.62,-8.05],[s*3.49,.26,-12.49],.26,grey,4)
   if(s>0)continue
   for(const v of [-8.93,-10.65,-12.53])beam([s*3.54,.56,v],[s*3.54,1.76,v],.077,grey,4)
   for(const h of [.78,1.19,1.74])beam([s*3.54,h,-8.86],[s*3.54,h,-12.59],h>1.6?.092:.058,h>1.6?rust:grey,4)
 }
 for(const u of [-1.83,0,1.83,3.54])beam([u,.58,-12.54],[u,1.75,-12.54],.067,grey,4)
 for(const h of [.78,1.19,1.74])beam([-3.54,h,-12.54],[3.54,h,-12.54],h>1.6?.092:.058,h>1.6?rust:grey,4)
 beam([4.92,.18,-12.54],[4.92,1.36,-12.54],.073,grey,4)
 for(const h of [.78,1.19,1.74])beam([3.54,h,-12.54],[4.92,h-.4,-12.54],h>1.6?.092:.058,h>1.6?rust:grey,4)
 // One patched, partially stripped counter with open cubbies.
 box(-5.64,-2.02,1.54,1.62,-8.25,-7.16,0xb6a281)
 for(let i=0;i<4;i++){
   const a=-5.49+i*.865
   box(a,a+.81,.79,1.48,-7.27,-7.23,i===2?0x2f2b27:0x657976)
   if(i===2)box(a,a+.84,1.02,1.08,-7.23,-7.06,grey)
   else box(a+.25,a+.59,1.31,1.38,-7.22,-7.09,0xaf8961)
 }
 // One mug and an old canteen in the lee of the broken window.
 for(const [x,r,h,c] of [[-4.23,.114,.21,bone],[-4.67,.145,.41,0x5c7c6d]]){
   beam([x,1.62,-7.64],[x,1.62+h,-7.64],r,c,10)
   beam([x,1.62+h,-7.64],[x,1.64+h,-7.64],r*.86,dark,10)
 }
 beam([-4.67,2.02,-7.64],[-4.67,2.12,-7.64],.069,rust,8)
 beam([-4.22,1.74,-7.65],[-4.02,1.74,-7.65],.033,bone)
 // Low pallet in place of the seats. A frayed roll tied with two straps
 // and a blanket hint at intermittent use without furnishing the whole bay.
 for(let j=0;j<6;j++)box(3.43,5.72,1.16,1.24,-4.56+j*.21,-4.37+j*.21,0x91694b)
 box(3.55,5.46,1.235,1.36,-4.41,-3.47,0x6a7f68)
 for(const [x,r,w,c] of [[3.55,.235,1.04,0x995138],[3.7,.249,.083,0x4b3f35],[4.34,.249,.08,0x4b3f35]])
   beam([x,1.56,-4.11],[x+w,1.56,-4.11],r,c,10)
 for(let j=0;j<5;j++){
   const x=4.75+j*.135,c=j===1||j===3?0x963f2a:0xcab691
   box(x,x+.136,1.35,1.4,-4.46,-3.27,c,'iron')
   box(x,x+.136,.93+.12*sin(j),1.38,-3.31,-3.23,c,'iron')
 }
 for(let j=0;j<3;j++)box(-5.56,-3.56,.64+j*.22,.79+j*.22,-.87,-.78,0xb2834b)
 for(let j=0;j<6;j++){
   const x=-5.14+(j%3)*.38,v=-1.17-.4*Math.floor(j/3)
   beam([x,1.19,v],[x,1.44+.043*sin(j),v],.17,j%2?0xf29228:0xdf6521,8)
   beam([x,1.4,v],[x+.13,1.54,v],.043,0x7a902b)
 }
 // Scorched, folded reflector. Several mirror tiles have fallen out.
 foreground(()=>{
   box(.52,2.6,1.2,1.32,-3.73,-2.13,dark)
   const p=(u,h)=>[u,1.3+h,-3.22-h*.57]
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
     const a=.64+i*.46,b=j*.51
     if(i===3&&j===2||i===0&&j===1)continue
     face([p(a,b),p(a+.45,b),p(a+.45,b+.49),p(a,b+.49)],[0xb08b5c,0xcab797,0x827b64,0x739591][(i+j)%4],'iron')
   }
   for(const a of [.58,1.5,2.54])beam(p(a,0),p(a,1.55),.041,grey)
   for(const h of [0,.52,1.54])beam(p(.6,h),p(2.55,h),.036,rust)
   const pot=(a,b,r,c)=>beam([1.5,a,-2.63],[1.5,b,-2.63],r,c,14)
   pot(1.32,1.72,.38,0x544846);pot(1.72,1.78,.43,0xa87c51);pot(1.78,1.89,.106,dark)
   for(const s of [-1,1])beam([1.5,1.62,-2.63],[1.5+s*.56,1.62,-2.63],.05,dark)
 })
 for(const [u,v,r,n] of [[-4.92,-3.61,.58,37],[-3.65,-6.92,.31,19],[3.56,-7.02,.37,27],
   [-1.49,-7.4,.185,18],[4.8,-1.46,.29,22],[2.47,-10.07,.23,12],[-2.36,-11.24,.22,13]]){
   const [x,y,z]=point([u,.62,v])
   spall(k,x,y,z,.89,.94,n,r,.066)
 }
 for(const [u,v,h,w,d] of [[-5,.2,5.94,2.7,2.4],[-1.49,.33,6.06,1.7,1.71],[4,.32,6.07,2.5,2.37],
    [5.4,.2,5.79,1,3.8],[-5.55,.48,1.14,3.72,1.23],[-5.28,-7.22,1.65,1.36,.71],
    [-3.51,-7.76,5.69,2.89,2.21],[2.95,-7.77,5.69,1.9,1.86],[5.55,-5.48,5.81,1.36,3.18],
    [-4.34,-3.24,5.21,.95,1.27]]){
   ivy.push([...point([u,h,v]),w,d,'z',0,-1])
 }
 for(const [u,h,w,d] of [[-5.28,5.83,2.78,3.65],[1.46,5.84,1.71,1.79],[5.91,5.81,1.69,2.42]])
   ivy.push([...point([u,h,-8.88]),w,d,'z',0,1])
}
