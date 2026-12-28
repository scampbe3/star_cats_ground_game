import {foreground} from './foreground.js'
import {Vector3} from 'three'

const tau=2*Math.PI,vec=(...p)=>new Vector3(...p)
const bark=[0x352728,0x905338,0xc78051,0x653927,0x352729,0x955638,0x4b2f26,0xc57a48,0x36262a,0x875132,0x51312b,0xba844c]
const needles=[0x566830,0x718030,0x4c6831,0x889231,0x365335]

// A bent leader and horizontal fans of shoots. Everything, down to the
// needle tips, shares the same opaque static batch across the whole grove.
export function cloudPine(kit,x,y,z,h,seed=1,rootReach=Infinity){
 return foreground(()=>grow(kit,x,y,z,h,seed,rootReach))
}
function grow(kit,x,y,z,h,seed,rootReach){
 kit.group('cloudPines')
 let state=(Math.imul(seed,2654435761)>>>0)||1
 const rnd=(a,b)=>a+(b-a)*((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 // Warm up the generator before choosing orientation for consecutive seeds.
 rnd(0,1)
 const yaw=rnd(-1.1,1.1),c=Math.cos(yaw),s=Math.sin(yaw)
 const world=p=>[x+h*(p.x*c-p.z*s),y+h*p.y,z+h*(p.z*c+p.x*s)]
 const skin=(p,color)=>kit.face(p.map(world),color,'wall')
 // Transport each cross section around the bends to keep the dark grooves
 // continuous along the length of the bark.
 function wood(pts,radii,n){
   let last,axis=vec(0,0,1)
   const phase=rnd(0,tau)
   for(let i=0;i<pts.length;i++){
     const t=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize()
     if(Math.abs(t.dot(axis))>.98)axis=Math.abs(t.y)<.9?vec(0,1,0):vec(1,0,0)
     const side=t.clone().cross(axis).normalize()
     axis=side.clone().cross(t)
     const ring=[]
     for(let j=0;j<n;j++){
       const a=phase+tau*j/n+i*.25+rnd(-.11,.11),r=radii[i]*rnd(.84,1.16)
       ring.push(pts[i].clone().addScaledVector(axis,r*Math.cos(a)).addScaledVector(side,r*Math.sin(a)))
     }
     if(last)for(let j=0;j<n;j++){
       const k=(j+1)%n
       skin([last[j],last[k],ring[k],ring[j]],bark[j])
     }
     last=ring
   }
 }
 // Pointed outer fans break the outline of each tuft. The underside stays
 // dark while the folded blades along its upper edge catch the sun.
 function tuft(p,r){
   if(kit.fanScale){
     r*=kit.fanScale(...world(p))
     if(r<.004)return
   }
   const a0=rnd(0,tau),tilt=rnd(-.16,.16)
   const tip=(a,d,b)=>p.clone().add(vec(Math.cos(a)*d+.27*b,b+tilt*d*Math.cos(a),Math.sin(a)*d*.81).multiplyScalar(r))
   const top=tip(0,.08,.39),bottom=tip(0,-.07,-.27),rim=[]
   for(let j=0;j<10;j++)rim.push(tip(a0+tau*j/10,rnd(.64,1.09),rnd(-.17,.07)))
   for(let j=0;j<10;j++){
     const a=a0+tau*(j+.5)/10,b=rim[j],d=rim[(j+1)%10]
     const point=tip(a,rnd(.85,1.18),rnd(.12,.42)),mid=tip(a,.5,.14)
     skin([bottom,b,d],j%2?0x223832:0x364931)
     skin([top,d,b],needles[j%5])
     skin([b,d,point],j%3?0x49662c:0x85952c)
     skin([mid,d,tip(a+.29,rnd(.8,1.21),rnd(.3,.61))],j%3?0xa8b93d:0xeebe43)
     if(j%2===0)skin([mid,top,tip(a+.29,.64,rnd(.44,.67))],j%4?0xadb53e:0xeac34d)
   }
 }

 const bend=Math.min(.59,Math.max(rnd(.29,.39),1.48/h))
 const level=t=>bend+(1-bend)*t
 const lean=rnd(.7,1.3),bow=rnd(-.02,.02),knot=rnd(.03,.09)
 const trunk=[vec(0,-.09,0),vec(0,.02,0),vec(bow,bend*.45,.007),vec(-bow*.7,bend*.75,-.007),
   vec(0,bend,0),vec(.048,level(.12),.027),vec(.143*lean,level(.21),.02),
   vec(.19*lean,level(.35),-.01),vec(.19*lean-knot,level(.5),-.027),vec(.16*lean,level(.64),.012),
   vec(.242*lean,level(.73),0),vec(.23*lean,level(.84),-.025)]
 wood(trunk,[.075,.061,.044,.043,.047,.045,.044,.041,.038,.03,.022,.014],12)
 for(let i=0;i<5;i++){
   const a=i*tau/5+rnd(-.3,.3)
   const root=(d,b)=>vec(Math.cos(a)*d,b,Math.sin(a)*d)
   // On small shelves, turn the root down before it clears the stone.
   const reach=Math.min(rnd(.14,.22),rootReach/h)
   const tip=root(reach,-.05)
   // On a falling bank, keep the spread of the roots but turn the
   // downhill ends into the soil beneath them.
   if(kit.rootGround){
     const [X,,Z]=world(tip)
     tip.y+=Math.min(0,kit.rootGround(X,Z)-y)/h
   }
   wood([root(.014,.092),root(Math.min(.068,reach*.54),.034),tip],[.026,.033,.009],4)
 }

 // Each row gives a fork on the trunk, its reach along and across the wind,
 // and its height within the crown. Offset smaller tips flank each leading shoot.
 for(const [joint,dx,dz,up] of [[6,.49,.09,.31],[7,.34,-.29,.48],[8,-.31,-.14,.55],
     [8,-.16,.27,.61],[9,.24,.24,.68],[9,.27,-.07,.76],[10,-.09,-.21,.81],[11,.035,.045,.89]]){
   const start=trunk[joint],end=start.clone().add(vec(dx*rnd(.86,1.07),0,dz+rnd(-.04,.04)))
   end.y=level(up)+rnd(-.018,.018)
   const fork=start.clone().lerp(end,.55).add(vec(.014,-.031,rnd(-.035,.035)))
   const knee=start.clone().lerp(fork,.45).add(vec(-.01,.035,.012))
   const elbow=fork.clone().lerp(end,.66).add(vec(.016,-.025,-.008))
   wood([start,knee,fork,elbow,end],[.024,.021,.016,.009,.005],5)
   const cross=vec(-dz,0,dx).normalize()
   for(const sign of [-1,1]){
     const p=fork.clone().lerp(end,rnd(.24,.6)).addScaledVector(cross,sign*rnd(.077,.114))
     p.y=end.y+rnd(-.025,.048)
     const twig=fork.clone().lerp(p,.6).add(vec(.018,-.015,.006))
     wood([fork,twig,p],[.011,.008,.004],3)
     tuft(p,rnd(.086,.123))
   }
   tuft(end,rnd(.104,.14))
 }
}
