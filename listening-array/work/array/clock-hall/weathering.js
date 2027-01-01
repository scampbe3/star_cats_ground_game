import {hallY,deckY,soffitY,planter,middlePlanter,clockPlanter,pierX,pierZ} from './levels.js'

// The biggest clumps take hold beneath the broken roof and against the
// seaward sills. Each split in the paving is also the root of a colony.
// x, z, radius along X and Z, height, poppy scale, floor
const seams=[
 [-12.91,-1.27,1.52,.25,.45],[1.72,-1.43,1.8,.36,.64,.68],
 [3.96,-5.1,.48,2.65,.7,.51],[3.44,-12.7,.51,1.43,.38],
 [4.03,-18.6,.57,2.67,.89,.7],[2.18,-20.05,1.96,.19,.32],
 [planter.x-planter.w,planter.z+2.4,.24,1.07,.35],[planter.x+.67,planter.z-planter.d,1.31,.34,.5,.55],
 [3.48,-32.6,1.51,.83,.88,.87],[4.03,-36.23,.4,1.34,.59],
 [7.83,-42.97,2.36,.32,.74],[10.03,-47.7,.45,3.1,.82,.57],
 [9.93,-53.26,.49,1.45,.52],[9.78,-60.56,.45,.79,.31],
 [10,-68.6,.44,3.35,.68,.48],[8.36,-78.11,2.25,.36,.42],
 [-14.59,-6.4,.4,2.81,.42],[-16.8,-11.56,1.18,.33,.42],
 [-13.69,-29.08,.31,.89,.26],[-13.6,-36.31,.26,1.81,.35],
 [-13.72,-50.48,.34,2.18,.49],[-19.86,-58.41,.47,.63,.68],
 [-19.65,-55.02,.94,.23,.4],[-19.11,-61.72,1.59,.23,.49],
 [pierX[0]+.88,pierZ[0]+.06,.36,.88,.39],[pierX[1]-.91,pierZ[1]+.1,.28,.98,.42],
 [9.76,-66.7,.41,2.25,.53,.58,deckY],[9.81,-55,.36,.38,.24,0,deckY],
 [1.42,-54.95,1.02,.21,.4,0,deckY],[-8.53,-63.61,1.05,.24,.28,0,deckY],
 [-20.69,-60.85,.24,1.01,.58,0,deckY],[-15.36,-61.76,.58,.17,.52,0,deckY],
 [-18.39,-61.64,.53,.28,.33,0,deckY],
 [clockPlanter.x+clockPlanter.w,clockPlanter.z-1.84,.24,1.14,.41],
 [clockPlanter.x-.38,clockPlanter.z+clockPlanter.d,.94,.29,.38],
 [middlePlanter.x-middlePlanter.w,middlePlanter.z-1.3,.23,.96,.35],
 [middlePlanter.x+.22,middlePlanter.z+middlePlanter.d,.93,.28,.37]
]

// Add these plants to the existing coast foliage batch and wind shader.
export function hallPlants(pack,rnd){
 for(const [x,z,w,d,h,flowers,y=hallY] of seams){
   const count=Math.ceil(9+13*(w+d))
   for(let i=0;i<count;i++){
     const a=rnd(0,Math.PI*2),r=Math.sqrt(rnd())
     const X=x+w*r*Math.sin(a),Z=z+d*r*Math.cos(a)
     const H=h*(1-.6*r*r)*rnd(.38,1.32)
     pack.tuft(X,y-.036,Z,rnd(.27,.54)+H*.51,H,a,i%5?6:8,rnd(.72,1.16))
   }
   if(flowers)pack.poppies(x,y,z,flowers,rnd)
 }
}

export function hallWear(k,ivy){
 const {face,line}=k
 // Let a few long runners hang over the torn lintel and gallery. The
 // shorter, denser growth follows the wet joints where ribs meet glass.
 for(const [i,[x,y,z,w,d,axis,dir,creep]] of [
   [-9.21,15.54,-1.04,2.39,5.47,'x',-1,true],
   [-8.59,8.22,-1.04,1.55,2.61,'x',-1],
   [.26,8.21,-1.06,2.26,4.86,'x',-1,true],
   [-.84,soffitY+1,-2.85,1.31,6.38,'x',1],
   [4.12,8.04,-14.58,1.61,4.46,'z',-1,true],
   [4.34,5.22,-20.03,1.42,2.71,'z',-1],
   [-6.07,soffitY+.85,-28.67,2.76,7.83,'z',1],
   [.28,soffitY+.9,-34.66,2.88,4.38,'x',1],
   [4.21,10.73,-36.01,2.24,4.47,'z',-1,true],
   [6.79,12.99,-41.83,2.39,5.84,'x',1],
   [10.5,8,-46.73,2.58,4.64,'z',-1],
   [10.25,13.31,-73.09,2.11,3.31,'z',-1],
   [-20.28,10.43,-21.4,1.62,3.26,'z',1,true],
   [-20.93,14.2,-42.1,1.92,3.34,'z',1],
   [pierX[0]+.47,deckY+.12,-54.46,2.9,3.95,'x',1],
   [pierX[1]+.86,deckY+.11,-54.47,2.05,5.14,'x',1],
   [9.84,deckY+.08,-54.48,1.41,3.13,'x',1],
   [pierX[1]+.58,9.14,pierZ[1]-.03,1.31,3.19,'z',1],
   [3.25,9.73,-78.48,2.98,4.18,'x',1,true],
   [-12.06,9.59,-78.48,1.6,3.39,'x',1],
   [-20.91,9.78,-59.55,2.72,5.53,'z',1,true],
   [-19.79,9.78,-54.65,1.9,3.14,'x',-1]
 ].entries())ivy.push([x,y,z,w,d,axis,0,dir,{seed:7502+i*63,shade:1.12,creep}])

 // Narrow dark joints, flecks of exposed aggregate and lifted fragments.
 // All chips are below ankle height. The clear route stays level.
 for(const [id,[x,z,w,d,,flowers,y=hallY]] of seams.entries()){
   const alongZ=d>w,span=Math.max(w,d),width=Math.min(w,d)
   const point=(u,v,h)=>[x+(alongZ?v:u),y+h,z+(alongZ?u:v)]
   const fissure=[]
   for(let j=0;j<=8;j++){
     const a=(j/4-1)*span
     const b=Math.sin(5*id+j*4)*width*.34
     fissure.push(point(a,b,.009))
     if(j%2===1){
       const r=Math.min(width*.69,.2)*(.79+.29*Math.sin(id+j))
       const corners=[point(a-r,b,.003),point(a-.23*r,b+r,.004),point(a+r,b+.55*r,.006),point(a+r*.6,b-r,.004)]
       const peak=point(a+.21*r,b,.032+.38*r)
       for(let t=0;t<4;t++){
         const tri=[corners[t],corners[(t+1)%4],peak]
         face(alongZ?tri.reverse():tri,t===2?0x756758:0xb6a993)
       }
     }
   }
   line(fissure,flowers ? .029 : .017,0x564432,'iron',4)
 }

 // The two diagonal cracks at the arena end continue from the torn
 // window down both faces of the wall. Small rusted bars show at the lip.
 const fractures=[
   [[.38,8.27],[.52,7.75],[.4,7.26],[1.21,6.67],[1.09,5.69],[1.25,5.44],[1.08,4.85],[1.86,3.82],[1.75,3.48]],
   [[1.21,6.67],[1.91,6.35],[2.21,5.94],[2.68,5.92],[3.21,5.16]],
   [[-9.09,8.21],[-9.76,7.6],[-10.1,7.6],[-10.74,6.43],[-11.14,6.33],[-11.02,5.82],[-11.55,5.2]]
 ]
 for(const depth of [-1.012,.041]){
   for(const [i,path] of fractures.entries()){
     line(path.map(([x,y])=>[x,y,depth]),i===1?.019:.032,0x645049,'iron',4)
   }
 }
 for(const x of [-2.52,-1.44,-.61]){
   const bend=Math.sin(x*8)
   line([[x,8.03,-.33],[x,8.42,-.33],[x+.22*bend,8.66,-.53],[x+.38*bend,8.84+.29*bend,-.85]],.045,0x773e27)
 }
 // Runoff splits the cast panels at the back of the seating recess.
 const split=[[9.8,-59.56],[8.62,-59.63],[8.39,-59.38],[7.17,-59.43],[6.56,-58.71],[5.86,-58.6],[5.53,-58.74],[4.59,-58.39],[4.08,-57.63],[3.21,-57.24]]
 for(const path of [split,[split[4],[6.52,-59.56],[6.17,-60.11],[6.19,-60.65],[5.96,-60.87]]]){
   line(path.map(([y,z])=>[-20.99,y,z]),.023,0x635146,'iron',4)
 }
}
