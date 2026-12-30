import * as T from 'three'
import {toolkit} from '../crosscut/kit.js'
import {batch} from '../temple/index.js'

const foot=1.55,head=.98,height=2.78, travel=foot+.1
// start and end are signed distances along the wall from the centre
// seam. The leaves slide along that same tangent, including at a mitre.
export function slidingGate(arch,scene,mat,site,start,end,top,name){
 const {x,y,z,thick,nx=1,nz=0}=site
 const frame=new T.Group()
 frame.name=name
 frame.position.set(x,y,z)
 frame.rotation.y=Math.atan2(-nx,-nz)
 arch.add(frame)
 const {poly,flare}=toolkit(frame,mat)
 const rect=(l,r,b,t,m='wall',f=-thick,d=thick)=>poly([[l,b],[r,b],[r,t],[l,t]],f,d,m,0)
 const leaves=[]
 rect(-2.07,2.07,3.36,top)
 rect(start,-2.07,-.09,top)
 rect(2.07,end,-.09,top)
 rect(-2.07,2.07,-.12,.005,'floor',-thick-.006,thick+.006)
 for(const s of [-1,1]){
   // Separate lintel and uprights leave an actual, unobstructed opening.
   const trim=(pts,m,d,b=0)=>poly(pts.map(([u,v])=>[s*u,v]),-d,d,m,b)
   trim([[2.07,-.02],[2.07,3.36],[1.22,3.36],[1.98,-.02]],'wall',thick)
   trim([[2.01,0],[1.27,3.36],[0,3.36],[0,height],[head,height],[foot,0]],'seal',thick+.06,.012)
   trim([[1.92,0],[1.23,3.28],[0,3.28],[0,2.88],[1.075,2.88],[1.66,0]],'metal',thick+.134,.016)
   trim([[1.618,.002],[1.029,2.838],[0,2.838],[0,2.795],[1.003,2.795],[1.584,.002]],'bronze',thick+.092,.002)
   trim([[1.89,.12],[1.23,3.198],[1.199,3.16],[1.85,.12]],'edge',thick+.14)
   const face=(l,r,b,t,m,off,depth)=>rect(l,r,b,t,m,s*(thick+off),s*(thick+off+depth))
   face(-.549,.549,2.913,3.244,'seal',.122,.056)
   for(const u of [-.32,0,.32]){
     face(u-.125,u+.125,2.99,3.164,'light',.177,.012)
     face(u-.102,u+.102,3.033,3.145,'white',.189,.005)
   }
   flare(0,3.06,s*(thick+.22),2.42,.96,0xff830b,.63)
   flare(0,.021,s*(thick+.55),2.96,2.06,0xff7c16,.47,true)
   // Build at the origin. batch() bakes the world transform, then each
   // complete rigid panel only translates along the wall.
   const leaf=new T.Group()
   leaf.name=name+' leaf '+s
   const t=toolkit(leaf,mat)
   const panel=(a,b,h,H,d,m)=>t.poly([[s*a,h],[s*b,h],[s*b,H],[s*a,H]],-d,d,m,0)
   panel(0,1.6,.003,2.86,.048,'side')
   panel(.046,1.595,.036,2.813,.064,'wine')
   panel(.035,.086,.012,2.81,.067,'copper')
   panel(.009,.047,.012,2.808,.074,'light')
   panel(.003,.023,.01,2.808,.076,'white')
   for(const front of [-1,1])t.flare(.028*s,1.38,.08*front,.84,3.7,0xff5b04,.51)
   batch(leaf)
   leaf.position.set(x,y,z)
   leaf.rotation.y=frame.rotation.y
   scene.add(leaf)
   leaves.push(leaf)
 }
 let gap=0,last=0
 return {
   site,leaves,
   update(time,p){
     const near=p&&Math.abs(p.y-y)<3.45&&Math.hypot(p.x-x,p.z-z)<3.48
     // Open early enough even for a full sprint. Never close on an actor
     // in the jamb, including during a dash or a reversed approach.
     const step=T.MathUtils.clamp(time-last,0,.1)
     last=time
     gap=!p?0:near?Math.min(travel,gap+step*7.8):Math.max(0,gap-step*4.8)
     if(near&&Math.abs((p.x-x)*nx+(p.z-z)*nz)<thick+.77&&
        Math.abs((p.z-z)*nx-(p.x-x)*nz)<1.5)gap=travel
     leaves[0].position.set(x+nz*gap,y,z-nx*gap)
     leaves[1].position.set(x-nz*gap,y,z+nx*gap)
   },
   clearance(h){
     return Math.min(gap,height<h?0:foot-(foot-head)*h/height)
   }
 }
}
