import {foreground} from './foreground.js'
import {sprayQuad} from './tree-sprays.js'
import {Vector3} from 'three'

// Normalized to tree height. The two long limbs sweep down the promenade
// and out toward the street, with staggered sprays above the empty forks.
export function goldenTree(k,x,y,z,h,spread=1,forked=false,halfTurn=false){
 return foreground(()=>grow(k,x,y,z,h,spread,forked,halfTurn))
}
function grow(k,x,y,z,h,spread,forked,halfTurn){
 const v=(...p)=>new Vector3(...p),tau=2*Math.PI
 const scale=halfTurn?-h:h
 const world=p=>[x+scale*p.z,y+h*p.y,z-scale*p.x]
 const face=(pts,c,m='wall')=>k.face(pts.map(world),c,m)
 let seed=halfTurn?2411:forked?1729:381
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
 // Stagger bright fans along the upper boughs over honey-coloured skirts.
 function spray(p,r){
   r*=spread
   const phase=rnd(0,tau)
   for(let i=0;i<11;i++){
     const reach=r*rnd(.7,1.26),rise=r*(i%2?rnd(.19,.59):rnd(-.54,.09))
     const width=r*rnd(.43,.77),roll=r*rnd(-.19,.19),a=phase+i*2.4+rnd(-.1,.1)
     const tint=i%2?(i%3?0xffdd50:0xffee81):(i%3?0xffad2d:0xd9831d)
     const points=sprayQuad(p.toArray(),a,reach,width,rise,roll)
     face(points.map(q=>v(...q)),tint,'goldSpray')
     if(i%2){
       const inner=sprayQuad(p.toArray(),a+1,reach*.91,width*1.27,-rise*.2,-roll)
       face(inner.map(q=>v(...q)),0xf7be35,'goldSpray')
     }
   }
 }
 // Below the clock gallery the tree forks low and grows toward the
 // open court. From either door the lower sunward crown sits off-axis.
 const trunk=forked?[
   v(0,-.04,0),v(0,.06,0),v(-.014,.157,-.022),v(-.038,.26,.005),
   v(-.065,.36,-.082),v(-.10,.46,-.124),v(-.13,.56,-.113),v(-.198,.693,-.19),
   v(-.184,.79,-.169),v(-.23,.87,-.185),v(-.277,.935,-.187)
 ]:[v(0,-.04,0),v(0,.06,0),v(.031,.22,.012),v(.105,.34,.06),
   v(.142,.42,.105),v(.128,.51,.094),v(.167,.617,.15),v(.144,.71,.16),
   v(.201,.797,.124),v(.194,.876,.15),v(.268,.955,.14)]
 branch(trunk,[.082,.055,.046,.04,.035,.032,.026,.021,.016,.01,.004],9)
 for(let i=0;i<6;i++){
   const a=tau*i/6
   branch([trunk[1],v(.068*Math.cos(a),.021,.068*Math.sin(a)),
     v(.136*Math.cos(a+.32),-.013,.136*Math.sin(a+.32))],[.025,.018,.005],4)
 }
 function bough(stem,[joint,u,up,d]){
   const start=stem[joint],end=v(u,up,d),side=v(start.z-d,0,u-start.x).normalize()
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
 spray(trunk[10],.105)
 if(forked){
   const second=[trunk[3],v(.011,.334,.096),v(.057,.456,.141),v(.108,.529,.126),
     v(.112,.654,.19),v(.1,.75,.236),v(.011,.804,.279),v(.008,.824,.32)]
   branch(second,[.036,.032,.027,.023,.018,.013,.009,.004],7)
   spray(second.at(-1),.103)
   for(const limb of [
     [4,.227,.594,-.246],[5,-.414,.637,-.286],[6,-.055,.731,-.42],
     [6,-.473,.744,-.035],[7,.115,.81,-.079],[8,-.318,.854,.081]
   ])bough(trunk,limb)
   for(const limb of [
     [2,-.243,.557,.211],[3,.32,.634,.09],[4,-.107,.676,.394],[5,.235,.765,.293]
   ])bough(second,limb)
 }else for(const limb of [
   [3,.55,.604,.268],[4,-.231,.658,.104],[4,.093,.63,-.236],
   [5,.23,.693,.49],[6,.533,.753,-.063],[6,-.18,.767,.31],
   [7,-.021,.812,-.162],[7,.465,.852,.276],[8,.062,.898,.36],[9,.324,.94,-.087]
 ])bough(trunk,limb)
}
