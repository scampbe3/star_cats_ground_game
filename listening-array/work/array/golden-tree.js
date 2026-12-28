import {foreground} from './foreground.js'
import {Vector3} from 'three'

// Normalized to tree height. The two long limbs sweep down the promenade
// and out toward the street, with staggered sprays above the empty forks.
export function goldenTree(k,x,y,z,h){
 return foreground(()=>grow(k,x,y,z,h))
}
function grow(k,x,y,z,h){
 const v=(...p)=>new Vector3(...p),tau=2*Math.PI
 const world=p=>[x+h*p.z,y+h*p.y,z-h*p.x]
 const face=(pts,c,m='wall')=>k.face(pts.map(world),c,m)
 let seed=381
 const rnd=(a,b)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const bark=[0x553329,0x93603e,0x603b2a,0x995335,0x432923,0x814129,0xb06b3c,0x603329,0x7e5040]
 function branch(pts,radii,n){
   let prev,axis=v(0,0,1)
   for(let i=0;i<pts.length;i++){
     const p=pts[i],dir=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize()
     if(Math.abs(axis.dot(dir))>.95)axis=v(1,0,0)
     const side=dir.clone().cross(axis).normalize(),ring=[]
     axis=side.clone().cross(dir)
     for(let j=0;j<n;j++){
       const a=tau*j/n+.23*i,r=radii[i]*rnd(.86,1.14)
       ring.push(p.clone().addScaledVector(axis,r*Math.cos(a)).addScaledVector(side,r*Math.sin(a)))
     }
     if(prev)for(let j=0;j<n;j++){
       const b=(j+1)%n
       face([prev[j],prev[b],ring[b],ring[j]],bark[j])
     }
     prev=ring
   }
 }
 // A folded blade has two sunlit planes and a darker underside. Offset
 // the low leaves from the upper ones so the crown stays lacy in profile.
 function spray(p,r){
   const phase=rnd(0,tau)
   for(let i=0;i<11;i++){
     const a=phase+i*2.4,dx=Math.cos(a),dz=Math.sin(a)
     const reach=r*rnd(.59,1.07),rise=i%2?rnd(.09,.42):rnd(-.39,.05)
     const pt=(l,w,b)=>p.clone().add(v((dx*l-dz*w)*reach,(l*rise+b)*r,(dz*l+dx*w)*reach))
     const base=pt(0,0,-.03),left=pt(.67,-.34,rnd(-.05,.16)),right=pt(.66,.34,rnd(-.09,.18))
     const tip=pt(1,rnd(-.09,.09),-.13)
     face([base,right,tip],i%2?0xffd64a:0xf2a521,'iron')
     face([base,tip,left],i%2?0xffdd56:0xffbc27)
     face([base,left,tip,right],[0xc78320,0xf2b223,0xd89317,0xffc234,0xb16c16][i%5],'lit')
   }
 }
 const trunk=[v(0,-.04,0),v(0,.06,0),v(.031,.22,.012),v(.105,.34,.06),
   v(.142,.42,.105),v(.128,.51,.094),v(.167,.617,.15),v(.144,.71,.16),
   v(.201,.797,.124),v(.194,.876,.15),v(.268,.955,.14)]
 branch(trunk,[.082,.055,.046,.04,.035,.032,.026,.021,.016,.01,.004],9)
 for(let i=0;i<6;i++){
   const a=tau*i/6
   branch([trunk[1],v(.068*Math.cos(a),.021,.068*Math.sin(a)),
     v(.136*Math.cos(a+.32),-.013,.136*Math.sin(a+.32))],[.025,.018,.005],4)
 }
 spray(trunk[10],.105)
 for(const [joint,u,up,d] of [
   [3,.55,.604,.268],[4,-.231,.658,.104],[4,.093,.63,-.236],
   [5,.23,.693,.49],[6,.533,.753,-.063],[6,-.18,.767,.31],
   [7,-.021,.812,-.162],[7,.465,.852,.276],[8,.062,.898,.36],[9,.324,.94,-.087]
 ]){
   const start=trunk[joint],end=v(u,up,d),side=v(start.z-d,0,u-start.x).normalize()
   const knee=start.clone().lerp(end,.38).addScaledVector(side,.024)
   knee.y+=.019
   const fork=start.clone().lerp(end,.67)
   fork.y-=.021
   branch([start,knee,fork,end],[joint<6?.023:.016,.016,.009,.003],5)
   spray(end,rnd(.096,.134))
   if(joint<=6)spray(fork,.078)
   for(const sign of [-1,1]){
     const bud=fork.clone().lerp(end,rnd(.12,.52)).addScaledVector(side,sign*rnd(.071,.138))
     bud.y=end.y+rnd(-.023,.059)
     const bend=fork.clone().lerp(bud,.54)
     bend.y-=.019
     branch([fork,bend,bud],[.008,.005,.002],4)
     spray(bud,rnd(.068,.107))
   }
 }
}
