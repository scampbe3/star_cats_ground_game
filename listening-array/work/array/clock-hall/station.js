import {ends} from './ends.js'
import {gallery} from './gallery.js'
import {railway} from './rail.js'
import {court} from './court.js'
import {canopy} from './canopy.js'

// The old two-room footprint widens to the east at the landing. Both
// end doors stay on the original trail axis. +X faces the sea.
const north=-79.52
const cast=0xd6cabb,red=0xb53321,teal=0x163d43,bronze=0xb57940,iron=0x26282e
const bays=[[-1,-7.8,-14.6,-21.4,-28.2,-35,-42],[-42,-48.2,-54,-60,-66.2,-72.4,-78.52]]
export function station(solid,k,ivy=[]){
 const box=(a,b,y,Y,z,Z,c,m,flags)=>{
   if(solid)solid(a,b,y,Y,z,Z,flags)
   else k.slab(a,b,y,Y,z,Z,c,m)
 }
 k?.group('clockShell')
 for(const [n,s,x] of [[-42,0,5],[north,-42,11]]){
   box(-16,x,-4,1.4,n,s,0xe2d6c4,'floor',{step:true})
   box(-16,-15,1.4,20,n,s,cast)
 }
 // Floor-to-ceiling frames on the water side. The failed two spans
 // open onto a patch of turf at the same height as the station floor.
 for(const [j,list] of bays.entries()){
   const x=j?11:5
   for(let i=0;i<list.length-1;i++){
     const n=list[i+1],s=list[i],exit=j===1&&i===2
     if(!j&&(i===3||i===4))continue
     if(exit){
       box(x-.54,x,1.4,14,n,s,cast)
       box(x-.54,x,18.25,20,n,s,cast)
       for(const a of [n,s-1])box(x-.54,x,14,18.25,a,a+1,cast)
       if(k)portal(k)
     }else{
       box(x-.5,x,1.4,2.38,n,s,cast)
       box(x-.5,x,19.1,20,n,s,cast)
       // Mullions narrow each broken light. Keep real holes for shots.
       if(solid){
         for(let a=0;a<=3;a++){
           const z=n+(s-n)*a/3
           solid(x-.28,x,2.38,19.1,z-.085,z+.085,{cameraPass:true})
         }
         for(let a=0;a<5;a++){
           const y=2.38+a*3.52
           solid(x-.28,x,y,y+.12,n,s,{cameraPass:'open'})
         }
       }else windows(k,x,n,s,i+j*6)
     }
   }
   for(const z of list){
     if(z===-28.2)continue
     box(x-.84,x+.2,1.4,20,z-.39,z+.39,cast)
     if(k){
       k.slab(x-.87,x+.23,1.77,2.23,z-.4,z+.4,red)
       // Spine between the dark rubber glazing beads.
       k.slab(x+.195,x+.24,2.5,13.9,z-.18,z+.18,0xb9afa2)
       if(z!==-1&&z!==-78.52&&(z!==-42||!j))ribs(k,x,z,z===-21.4||z===-35)
     }
   }
 }
 box(4.76,10.9,1.4,20,-42.5,-42,cast)
 if(k){
   k.slab(4.94,10.95,2.11,2.49,-42.04,-41.96,red)
   k.slab(5.5,10.37,5.25,15.84,-42.04,-41.89,iron,'iron')
   for(let i=0;i<7;i++)k.slab(5.55+.69*i,5.87+.69*i,5.19,15.89,-41.93,-41.66,0xb6ac9b)
   k.slab(4.85,11.1,16.13,16.53,-42.04,-41.96,red)
   westWall(k,ivy)
 }
 canopy(solid,k,ivy)
 court(solid,k,ivy)
 ends(solid,k,ivy)
 gallery(solid,k,ivy)
 railway(solid,k)
}

function portal({slab}){
 for(const z of [-59.28,-54.72]){
   slab(10.12,11.25,14,18.26,z-.265,z+.265,0xece1cc)
   slab(10.045,10.14,15.14,17.45,z-.145,z+.145,iron,'iron')
   slab(10.025,10.06,15.2,17.39,z-.095,z+.095,0xffcc62,'lit')
 }
 slab(10.12,11.25,18.24,18.7,-59.55,-54.45,0xece1cc)
 slab(10.05,10.13,18.46,18.56,-59.55,-54.45,red)
}

function windows({slab,face,line},x,n,s,id){
 const w=(s-n)/3,p=x-.165
 for(let i=0;i<4;i++){
   const z=n+w*i
   slab(x-.29,x-.03,2.31,19.21,z-.075,z+.075,teal,'iron')
   slab(x-.304,x-.286,2.31,19.21,z+.03,z+.062,0x8b7860,'iron')
 }
 const heights=[2.38,5.9,9.42,12.94,16.46,19.1]
 for(const y of heights)slab(x-.33,x, y-.088,y+.088,n,s,teal,'iron')
 slab(x-.4,x+.015,16.22,16.41,n,s,iron,'iron')
 slab(x-.53,x+.035,2.33,2.46,n,s,teal,'iron')
 function pane(q,col,mat){
   const a=q.map(([z,y])=>[p,y,z])
   face(a,col,mat);face(a.reverse(),col,mat)
 }
 for(let i=0;i<3;i++)for(let j=0;j<5;j++){
   const z=n+w*i,y=heights[j],h=heights[j+1]-y,t=(i*13+j*21+id*23)%17
   if(j===4&&t>2){
     const a=w*(.31+.021*t),b=h*(.27+.018*t)
     pane([[z,y],[z+w,y],[z+w,y+h],[z,y+h]],t%2?0xd59038:0xf6b451,'lit')
     face([[p-.006,y,z],[p-.006,y+b,z+a],[p-.006,y+h,z+w],[p-.006,y+h,z]],0xeba341,'lit')
     for(const q of [p-.022,p+.022]){
       line([[q,y,z+.11],[q,y+b,z+a],[q,y+b+.21,z+a-.116],[q,y+h,z+w-.18]],.018,0x865031)
       line([[q,y+b,z+a],[q,y+b+.37,z+a+.21],[q,y+b+.51,z+w]],.013,0xb26c26)
     }
     continue
   }
   // Cold blue scraps with sharp, pale fracture edges. Most of the
   // volume is air so the route and stranded car remain visible.
   if(t<4)continue
   const right=t%2,top=t%3!==0
   const point=(a,b)=>[z+(right?1-a:a)*w,y+(top?1-b:b)*h]
   const drop=(j===4?.88:.22+.43*(t%5)/4)
   const u=.09+.037*(t%7),v=.54+.071*(t%4)
   const q=[point(0,drop),point(u,drop*.56),point(u+.05,drop*.68),point(v-.08,.084),point(v,.04+.042*(t%5)),point(v+.22,0)]
   for(let a=1;a<q.length;a++)pane([point(0,0),q[a-1],q[a]],a===2?0x608e99:0x355568,'iron')
   line(q.map(([z,y])=>[p,y,z]),.023,0xc3ede2)
 }
}

// Each transverse beam grows from a pair of curved haunches. The outer
// arm flares beyond the glazing to carry the cantilever over the coast.
function ribs(k,x,z,broken){
 const {profile,slab}=k
 const a=z-.45,b=z+.45
 const shoulder=(edge,sign)=>{
   const curve=[]
   for(let i=0;i<=10;i++){
     const t=Math.PI*.05*i
     curve.push([edge+sign*(4.6-4.6*Math.cos(t)),14.6+4.6*Math.sin(t)])
   }
   const points=[...curve,[edge+sign*4.6,20],[edge-sign*.68,20],[edge-sign*.68,14.6]]
   profile(points,a,b,0xe2d4bd)
   const arc=curve.map(([u,v],i)=>[u-sign*(.16+.44*(1-i/10)),v+.13])
   const stripe=[...arc,...arc.map(([u,v],i)=>[u-sign*.21*(1-i/10),v+.42]).reverse()]
   profile(stripe,a-.012,b+.012,red)
 }
 shoulder(-14.28,1)
 if(!broken){
   shoulder(x-.85,-1)
   slab(-9.68,x-5.45,19.2,20.01,a,b,0xd7c7b1)
 }else{
   const cut=x-8.8
   profile([[-9.68,19.2],[cut,19.2],[cut+.53,19.42],[cut+.25,19.62],[cut+1.15,20],[-9.68,20]],a,b,0xd1c2af)
   for(const d of [-.21,0,.24])k.line([[cut,19.41,z+d],[cut+1.1,19.45+d,z+d],[cut+1.8,19.1+2*d,z+.1+d]],.065,0x8a422b)
 }
 profile([[x-.12,12.9],[x+.22,15.34],[x+.61,16.72],[x+1.19,17.92],[x+1.96,18.95],[x+3,19.8],[x+3,20],[x-.28,20]],a,b,cast)
 const stripe=[[x+.01,15.3],[x+.39,16.88],[x+1,18.1],[x+1.92,19.3],[x+2.5,19.93],[x+1.78,19.93],[x+.95,18.86],[x+.26,17.21]]
 profile(stripe,a-.012,b+.012,red)
}

function westWall({slab},ivy){
 for(const list of bays)for(const z of list.slice(0,-1)){
   slab(-15.1,-14.28,1.4,14.61,z-.45,z+.45,0xddd0bd)
   slab(-14.31,-14.25,2.13,2.58,z-.46,z+.46,red)
   const base=Math.min(15.58,3.2+Math.max(0,-z-16)*.327)
   for(const y of (base<10?[base,13.12]:[base])){
     slab(-14.27,-14.07,y,y+1.77,z-.16,z+.16,iron,'iron')
     slab(-14.08,-14.025,y+.1,y+1.67,z-.108,z+.108,0xffbe52,'lit')
     for(const v of [y+.05,y+1.67])slab(-14.29,-13.99,v,v+.08,z-.19,z+.19,bronze,'iron')
   }
   const y=base+3.65
   if(y<15){
     slab(-15,-14.89,y,y+1.8,z-4.85,z-1.74,iron,'iron')
     for(let i=0;i<7;i++)slab(-14.91,-14.77,y+.08+.25*i,y+.178+.25*i,z-4.76,z-1.83,0x634e40,'iron')
   }
 }
 // An oversized enamel tram stencil marks the foot of the main stair.
 const stripe=(y,h,z,w,c=teal)=>slab(-15,-14.954,y,y+h,z,z+w,c,'iron')
 stripe(3.86,2.48,-13.26,3.16)
 stripe(6.46,.135,-13.15,2.94)
 stripe(6.61,.31,-11.87,.38)
 stripe(6.87,.124,-12.88,2.4)
 for(const z of [-13,-11.53]){
   slab(-14.95,-14.934,4.94,6.087,z,z+1.18,cast)
   slab(-14.95,-14.931,4.14,4.44,z+.04,z+.31,0xd4c9ae)
   stripe(3.34,.43,z+.28,.42)
 }
 stripe(3.01,.22,-13.45,3.52)
 for(const [x,y,z,w,h,sign] of [[-14.2,14.64,-7.8,1.7,4,1],[-14.1,15,-35,1.1,2,1],[4.35,16.23,-10,2.3,4.1,-1],[4.1,18.9,-21,1.6,7,-1],[4.1,17.7,-35,2.7,4.5,-1],[10.4,16.35,-49.8,2.2,5.1,-1],[10.4,16.38,-68.5,2.2,3.1,-1]]){
   ivy.push([x,y,z,w,h,'z',0,sign,{seed:100-z*11,shade:1.17}])
 }
}

