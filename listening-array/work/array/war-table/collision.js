import {Raycaster,Vector3} from 'three'
import {watchZ,watchSolids,halfWidth,landingRib} from './watch.js'
import {speakerZ} from './architecture.js'
import {commandSolids} from './command.js'
const {abs,min,max,hypot}=Math
const signs=[-1,1]

// A solid is a box cut by planes ax + by + cz <= d. Use the same
// surfaces for foot support, capsule clearance and projectile contacts.
export function warCollision(tableZ=2.45,watch=[]){
 const blocks=[],decks=[],walls=[]
 const up=new Vector3(0,1,0)
 function block(x0,x1,y0,y1,z0,z1,cuts=[],type='wall'){
   if(x0>x1)[x0,x1]=[x1,x0]
   const planes=[[-1,0,0,-x0],[1,0,0,x1],[0,0,-1,-z0],[0,0,1,z1],
     [0,-1,0,-y0],[0,1,0,y1],...cuts].map(([x,y,z,d])=>{
       const size=hypot(x,y,z)
       return {n:new Vector3(x/size,y/size,z/size),limit:d/size,span:hypot(x,z)/size}
     })
   const item={x0,x1,y0,y1,z0,z1,planes,cuts:planes.slice(6)}
   blocks.push(item)
   if(type!=='wall')decks.push(item)
   if(type!=='stairs'&&y0<7&&y1>0)walls.push(item)
 }
 const W=halfWidth
 block(-W,W,-1,0,-23,watchZ)
 block(-W,W,19,20,-23,watchZ)
 block(-W,W,0,19,watchZ,watchZ+1)
 block(-W,W,0,19,-24,-22.84)
 block(-3.45,3.45,0,4.25,-23,-22.6)
 block(-3.6,3.6,4.15,5.25,-23,-22.22)
 for(const s of signs){
   block(s*W,s*17.8,2.96,13.65,-18.46,2.46)
   for(const z of [-18.65,2.65])block(s*W,s*17.2,2.95,13.75,z-.36,z+.36)
   block(s*17.8,s*W,5.19,7.07,speakerZ-2.64,speakerZ+2.64,
     signs.flatMap(k=>signs.map(j=>[0,j,k,2.95+j*6.13+k*speakerZ])))
   block(s*17.57,s*17.84,5.35,6.91,speakerZ-.42,speakerZ+.42)
   block(s*18.12,s*19,0,19,-23,watchZ)
   block(s*2.1,s*4.7,0,5.25,-23,-22.28,[[-s,-.26,0,-3.32],[s,.26,0,4.68]])
   for(const z of [8.9,landingRib]){
     block(s*15.72,s*W,0,6.4,z-.82,z+.82,[[-s,.18125,0,-15.72]])
     block(s*14.3,s*W,6.4,14.5,z-.82,z+.82,[[-s,-.319,0,-18.92]])
     block(s*9.32,s*W,14.5,19,z-.82,z+.82,[[-s,-1.107,0,-30.35]])
   }
 }

 // Each flight is a continuous slope through the tread centres. The
 // additional planes follow the clipped corners and widening stair ends.
 const run=.58/.19,wing=1.58/(W-10.36)
 block(-W,W,0,2.66,11.31,watchZ,[[0,run,-1,-11.31],
   ...signs.map(s=>[s*wing,run,-1,10.36*wing-11.31])],'stairs')
 commandSolids(block)
 for(const s of signs){
   const x=s*15.5
   // The middle advances .4 per step, the clipped ends .5.
   block(s*12.705,s*W,0,1.52,-4.2,.6,[[0,.4/.19,1,.6],
     ...signs.map(k=>[k,.5/.19,1,k*x+2.7])],'stairs')
   // The exposed end of the flight is now a vertical face along the aisle.
   block(s*12.705,s*12.75,0,1.52,-4.2,-.095,[[0,.5/.19,1,-.095]])
   block(s*12.705,s*W,0,1.52,-18.09,-4.2,[[-s,0,-1,4.935]],'deck')
   for(let i=0;i<5;i++){
     const z=-5.8-2.64*i
     block(s*13.43,s*14.45,1.52,2.42,z-.62,z+.62,[[s,.73,0,15.7]],'deck')
     block(s*14.76,s*15.4,1.52,2.09,z-.36,z+.36,[],'deck')
     block(s*15.22,s*15.69,1.89,2.99,z-.36,z+.36,[],'deck')
   }
 }
 // Solid octagonal table. Both the projected landscape and the gold
 // line are light only, with no obstacle through the centre of the room.
 const bevel=2.3/2.22
 block(-5.98,5.98,0,1.04,tableZ-4.04,tableZ+4.04,
   signs.flatMap(s=>signs.map(k=>[s,0,k*bevel,5.98+bevel*(1.82+k*tableZ)])),'deck')
 // The hood has a recessed centre and a lower outer rim. Its octagonal
 // section narrows toward the ceiling.
 const mid=tableZ+.28-1.285*.5,angle=3.06/1.95,corner=5+1.05*angle
 const oct=signs.flatMap(s=>[[s/5.85,0],[0,s/3.855],
   ...signs.map(k=>[s/(1.17*corner),k*angle/(1.285*corner)])])
 const rim=oct.map(([a,b])=>[a,0,b,1+b*mid])
 for(const [a,b] of oct)block(-5.85,5.85,9.33,10.65,mid-3.855,mid+3.855,
   [...rim,[-2*a,-1,-2*b,-11.3-2*b*mid]])
 block(-5.85,5.85,10.64,19,mid-3.855,mid+3.855,
   oct.map(([a,b])=>[a,.05,b,1.46+b*mid]))

 // The player and padded sweeps use the simple shapes. For a shot
 // that reaches the wall, resolve the thin layered rims themselves.
 const hallCount=blocks.length,ray=new Raycaster(),hits=[]
 watchSolids(block)

 function floor(x,z,out){
   let y=0,normal=up
   next:for(const b of decks){
     if(x<b.x0||x>b.x1||z<b.z0||z>b.z1||b.y1<=y)continue
     let h=b.y1,face=up
     for(const {n,limit} of b.cuts){
       const d=limit-x*n.x-z*n.z
       if(!n.y){if(d<0)continue next}
       else if(d<h*n.y){h=d/n.y;face=n}
     }
     if(h>y){y=h;normal=face}
   }
   out?.copy(normal)
   return y
 }
 function normal(x,z,out){floor(x,z,out);return out}

 // Separate along the nearest horizontal face of the solid at Rose's
 // height. Test angled supports at head height, tapered seats at the feet.
 function collide(p,r=.365,y=p.y,falling=false,planted=true){
   const feet=y+(planted?.35:.004),head=p.y+1.92
   next:for(const b of walls){
     if(feet>=b.y1||head<=b.y0||p.x<b.x0-r||p.x>b.x1+r||p.z<b.z0-r||p.z>b.z1+r)continue
     const margin=falling?r*min(1,(b.y1-y)/.34):r
     let depth=Infinity,face,dx=0,dz=0
     for(const {n,limit,span} of b.planes){
       if(!span)continue
       const h=n.y<0?min(head,b.y1):max(feet,b.y0)
       const d=margin+(limit-p.x*n.x-p.z*n.z-h*n.y)/span
       if(d<=0)continue next
       if(d<margin){
         if(!n.z)dx=n.x*(margin-d)/span
         if(!n.x)dz=n.z*(margin-d)/span
       }
       if(d<depth){depth=d;face=n}
     }
     // Slide around the ends of the ribs and desks instead of catching
     // the capsule on a square, radius-wide extension of each corner.
     if(dx&&dz){
       const push=max(0,margin/hypot(dx,dz)-1)
       p.x+=dx*push;p.z+=dz*push
       continue
     }
     const shift=depth/hypot(face.x,face.z)
     p.x+=face.x*shift;p.z+=face.z*shift
   }
 }
 function ledge(p,dir,reach){
   const s=p.x<0?-1:1,x=abs(p.x),z=p.z-tableZ
   function lip(axis,sign,face,h){
     const across=axis==='x'?'z':'x',gap=(face-p[axis])*sign
     if((dir[axis]??0)*sign<.53||gap<=0||gap>reach||p.y>=h-.09)return null
     return {axis,across,sign,face,gap,cross:p[across],b:{h}}
   }
   if(x<3.55&&abs(z)>4.04){
     const k=Math.sign(z)
     return lip('z',-k,tableZ+k*4.04,1.04)
   }
   if(abs(z)<1.7)return lip('x',-s,s*5.98,1.04)
   if(x>=13.45&&x<=16.35&&p.z< -18.09)return lip('z',1,-18.09,1.52)
   if(p.z< -17.52||p.z> -4.1)return null
   // A pull-up lands 62 cm inside the lip. Leave room for the consoles.
   for(let i=0;i<5;i++)if(abs(p.z+5.8+2.64*i)<1.02)return null
   return lip('x',s,s*12.705,1.52)
 }
 // Clip the finite ray against every half-space. Expand along unit
 // normals so the camera and grenade get their own clearance on slopes.
 function range(p,d,limit,pad=0,out){
   const x=p.x+d.x*limit,y=p.y+d.y*limit,z=p.z+d.z*limit
   const x0=min(x,p.x)-pad,x1=max(x,p.x)+pad,y0=min(y,p.y)-pad,y1=max(y,p.y)+pad
   const z0=min(z,p.z)-pad,z1=max(z,p.z)+pad
   const detail=!pad&&watch.length
   const reachesWatch=z1>=watchZ-1.6||z1>=landingRib&&max(x1,-x0)>=W-1.6
   const count=detail||!reachesWatch?hallCount:blocks.length
   next:for(let i=0;i<count;i++){
     const b=blocks[i]
     if(b.x0>x1||b.x1<x0||b.z0>z1||b.z1<z0||b.y0>y1||b.y1<y0)continue
     let enter=-Infinity,leave=limit,face
     for(const f of b.planes){
       const delta=f.limit+pad-f.n.dot(p),rate=f.n.dot(d)
       if(abs(rate)<1e-9){if(delta<0)continue next}
       else if(rate<0){
         const hit=delta/rate
         if(hit>enter){enter=hit;face=f.n}
       }else leave=min(leave,delta/rate)
       if(leave<enter||leave<0)continue next
     }
     if(enter>=-1e-6&&enter<limit){limit=max(0,enter);out?.copy(face)}
   }
   if(detail&&reachesWatch&&max(p.z,p.z+d.z*limit)>=landingRib){
     ray.set(p,d);ray.far=limit;hits.length=0
     ray.intersectObjects(watch,false,hits)
     if(hits.length){
       const hit=hits[0]
       limit=hit.distance
       out?.copy(hit.normal).transformDirection(hit.object.matrixWorld)
     }
   }
   return limit
 }
 const origin=new Vector3(),vertical=new Vector3(0,1,0)
 function ceiling(x,z){
   const y=floor(x,z)+.01
   return y+range(origin.set(x,y,z),vertical,19-y)
 }
 return {floor,normal,collide,ledge,range,ceiling}
}
