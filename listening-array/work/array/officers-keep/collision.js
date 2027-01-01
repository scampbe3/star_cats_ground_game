import {Vector3,MathUtils} from 'three'
import {solidRange} from '../lower-collar/collision.js'

const {abs,hypot,min,max}=Math,{clamp}=MathUtils
const up=new Vector3(0,1,0)

// The officer decks and the two storeys share XZ footprints. Only a
// surface within stepping distance of the boots can support the player.
export function keepCollision(getY){
 const parts=[],decks=[]
 function solid(x0,x1,y0,y1,z0,z1,kind='wall'){
   const p={x0:min(x0,x1),x1:max(x0,x1),z0:min(z0,z1),z1:max(z0,z1),y0,y1,kind}
   parts.push(p)
   if(kind==='deck')decks.push(p)
   return p
 }
 function ramp(x0,x1,z0,z1,lo,hi,axis='z'){
   const p=solid(x0,x1,min(lo,hi)-.27,max(lo,hi),z0,z1,'deck')
   const start=axis==='z'?p.z0:p.x0,end=axis==='z'?p.z1:p.x1
   const grade=(hi-lo)/(end-start)
   p.slope=(x,z)=>lo+grade*(clamp(axis==='z'?z:x,start,end)-start)
   p.normal=new Vector3(axis==='x'?-grade:0,1,axis==='z'?-grade:0).normalize()
   return p
 }
 function support(x,z,y,out){
   let height=-40,n=up
   for(const b of decks){
     if(x<b.x0||x>b.x1||z<b.z0||z>b.z1)continue
     const h=b.slope?b.slope(x,z):b.y1
     if(h>height&&h<=y+.37){height=h;n=b.normal||up}
   }
   out?.copy(n)
   return height
 }
 function floor(x,z,y=getY()){return support(x,z,y)}
 function normal(x,z,out){support(x,z,getY(),out);return out}
 function ceiling(x,z,y=getY()){
   let top=40
   for(const b of parts){
     if(b.disabled||x<b.x0||x>b.x1||z<b.z0||z>b.z1)continue
     if(b.y0>=y+1.78&&b.y0<top)top=b.y0
   }
   return top
 }
 function collide(p,r=.365,y=p.y,falling=false,planted=true){
   // Resolve corners against a circle so the shoulders slide through
   // the tapered hatches even when approaching diagonally.
   for(const b of parts){
     if(b.disabled||p.x<b.x0-r||p.x>b.x1+r||p.z<b.z0-r||p.z>b.z1+r||p.y+1.91<=b.y0)continue
     const h=b.slope?b.slope(p.x,p.z):b.y1
     if(y+((planted||b.slope) ? .32 : .006)>=h)continue
     let dx=p.x-clamp(p.x,b.x0,b.x1),dz=p.z-clamp(p.z,b.z0,b.z1)
     const d=hypot(dx,dz)
     if(d>=r)continue
     if(d>.00001){
       p.x+=dx*(r/d-1);p.z+=dz*(r/d-1)
     }else{
       const face=min(p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z)
       if(face===p.x-b.x0)p.x=b.x0-r
       else if(face===b.x1-p.x)p.x=b.x1+r
       else if(face===p.z-b.z0)p.z=b.z0-r
       else p.z=b.z1+r
     }
   }
 }
 // Use exact bevels, staircase profiles, window frames and moving bodies
 // for camera clearance, projectiles and deployed equipment.
 function finish(arch,bodies){
   const fixed=solidRange(arch),q=new Vector3()
   const moving=bodies.map(body=>({body,probe:solidRange(body)}))
   function range(p,d,limit=120,pad=0,out){
     limit=fixed(p,d,limit,pad,out)
     for(const {body,probe} of moving)if(body.visible)limit=probe(q.copy(p).sub(body.position),d,limit,pad,out)
     return limit
   }
   return {floor,normal,ceiling,collide,range,ledge:()=>null}
 }
 return {solid,ramp,finish}
}
