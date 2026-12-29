import {Box3,MathUtils,Ray,Triangle,Vector3} from 'three'
import {hi,wall,mid,inside,outside} from './room.js'
import {bay,half,grade,run,turn,end,H,hallFacet} from './passage.js'
import {pointY} from './hammer.js'

const {min,max,abs,hypot,SQRT1_2:k}=Math,{clamp}=MathUtils
const voidY=-48, width=outside*Math.tan(Math.PI/8)
const mouth=hi-outside, back=2*turn-run, rise=run*grade, roof=mid+rise+H
const oct=(x,z)=>max(abs(x),abs(z),(abs(x)+abs(z))*k)
const faces=Array.from({length:8},(_,i)=>[Math.sin(i*Math.PI/4),-Math.cos(i*Math.PI/4)])
const incline=s=>mid+grade*clamp(s,0,run)

// Build a small tree over the room's fixed triangles once. The camera,
// crosshair and bouncing grenades then see the actual cutouts and bevels.
// Discard the non-solid flares, leaf cards and the invisible sun mask.
function solidRange(arch){
 const tris=[]
 arch.updateMatrixWorld(true)
 arch.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent||o.material.map?.isTexture||o.userData.sunMask)return
   const {attributes:{position},index}=o.geometry
   const vertex=i=>new Vector3().fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(o.matrixWorld)
   for(let i=0,n=index?.count??position.count;i<n;i+=3){
     const t=new Triangle(vertex(i),vertex(i+1),vertex(i+2))
     if(t.getArea()<1e-8)continue
     t.centre=t.getMidpoint(new Vector3())
     tris.push(t)
   }
 })
 function partition(list){
   const bounds=new Box3(),centres=new Box3()
   for(const {a,b,c,centre} of list){
     bounds.expandByPoint(a).expandByPoint(b).expandByPoint(c)
     centres.expandByPoint(centre)
   }
   if(list.length<=12)return {bounds,list}
   const {x,y,z}=centres.getSize(new Vector3())
   const axis=x>y&&x>z?'x':y>z?'y':'z'
   const cut=centres.getCenter(new Vector3())[axis],left=[],right=[]
   for(const t of list)(t.centre[axis]<cut?left:right).push(t)
   if(!left.length||!right.length)return {bounds,list}
   return {bounds,a:partition(left),b:partition(right)}
 }
 const root=partition(tris),ray=new Ray(),box=new Box3(),point=new Vector3(),near=new Vector3(),delta=new Vector3()
 for(const t of tris)t.centre=null
 return function range(p,d,limit=120,pad=0,out){
   ray.set(p,d)
   const x=p.x+d.x*limit,y=p.y+d.y*limit,z=p.z+d.z*limit
   const x0=min(x,p.x)-pad,x1=max(x,p.x)+pad,y0=min(y,p.y)-pad,y1=max(y,p.y)+pad
   const z0=min(z,p.z)-pad,z1=max(z,p.z)+pad
   function visit(node){
     const {min:a,max:b}=node.bounds
     if(x1<a.x||x0>b.x||y1<a.y||y0>b.y||z1<a.z||z0>b.z)return
     box.copy(node.bounds).expandByScalar(pad)
     if(!box.containsPoint(p)&&(!ray.intersectBox(box,point)||point.distanceToSquared(p)>limit*limit))return
     if(!node.list){visit(node.a);visit(node.b);return}
     for(const t of node.list){
       if(!pad){
         if(!ray.intersectTriangle(t.a,t.b,t.c,false,point))continue
         const hit=point.distanceTo(p)
         if(hit>=limit)continue
         limit=hit
         if(out&&t.getNormal(out).dot(d)>0)out.negate()
         continue
       }
       // Sweep a sphere by advancing to the separating plane of the
       // closest feature. This also catches grazing an edge or a corner.
       let hit=0
       for(let n=0;n<8&&hit<limit;n++){
         ray.at(hit,point)
         t.closestPointToPoint(point,near)
         delta.subVectors(point,near)
         const speed=-delta.dot(d)
         if(speed<=1e-9)break
         const distance=delta.length()
         if(distance<=pad+.00001){
           limit=hit
           out?.copy(delta).normalize()
           break
         }
         hit+=distance*(distance-pad)/speed
       }
     }
   }
   visit(root)
   return limit
 }
}

export function collarCollision(arch,getY=()=>0){
 const range=solidRange(arch)
 const rampNormal=new Vector3(-grade*k,1,-grade*k).normalize()

 // The return passage is underneath the upper deck in plan. Only choose
 // the upper deck for actors approaching from the top of the shaft.
 function floor(x,z,y=getY()){
   const r=oct(x,z)
   if(y>=-1&&r>=hi-.001&&r<=wall)return 0
   if(y<mid-.89)return voidY
   if(r>=inside&&r<=outside)return mid
   // Same flare as the landing in front of the flush door.
   if(z<=-outside&&z>=-hi-.09&&abs(x)<=width+max(0,-z-hi+1.28)*1.12/1.37)return mid
   const s=(x+z)*k-outside,u=(z-x)*k-bay
   if(s>=0&&s<=run&&abs(u)<=half+.03)return incline(s)
   if(s>=run&&s<=back&&u>=-end&&u<=half)return mid+rise
   return voidY
 }
 function normal(x,z,out){
   const s=(x+z)*k-outside
   if(s>0&&s<run&&abs((z-x)*k-bay)<half+.03&&floor(x,z)<0)return out.copy(rampNormal)
   return out.set(0,1,0)
 }
 function ceiling(x,z,y=getY()){
   return y<roof&&(x+z)*k>=hi-.24?roof-.06:9.8
 }

 // Closed casings along the outside of parts of the ring. Edges with
 // only a bronze line on the floor deliberately remain open to the pit.
 const rails=[]
 function rail(i,l,r,lo,hi,top){
   const [nx,nz]=faces[i]
   rails.push({nx,nz,l,r,lo,hi,top})
 }
 for(const i of [7,1,2])rail(i,-width,width,0,.47,()=>mid+.8)
 rail(hallFacet,-width,bay-half,0,.47,()=>mid+.8)
 rail(hallFacet,bay+half,width,0,.47,()=>mid+.8)
 for(const side of [-1,1]){
   rail(0,side<0?-width-.24:width,side<0?-width:width+.24,0,mouth-1.29,
     s=>mid+.8-.62*max(0,s-2.92)/(mouth-1.29-2.92))
   rail(hallFacet,bay+half*side-(side<0?.21:0),bay+half*side+(side>0?.21:0),0,mouth,
     s=>incline(s)+.88+clamp((s-mouth+1.42)/1.21,0,1)**3*3.6)
 }
 // Project a horizontal capsule out of one oriented rectangular wall.
 // Only the short ends need rounded contacts.
 function push(p,r,nx,nz,l,h,a,b){
   const u=-nz*p.x+nx*p.z,v=nx*p.x+nz*p.z
   let x=u-clamp(u,l,h),z=v-clamp(v,a,b)
   const m=x*x+z*z
   if(m>=r*r)return
   if(m>1e-12){
     const scale=r/Math.sqrt(m)-1
     x*=scale;z*=scale
   }else{
     const d=min(u-l,h-u,v-a,b-v)
     if(d===u-l)x=-d-r
     else if(d===h-u)x=d+r
     else z=d===v-a?-d-r:d+r
   }
   p.x+=nx*z-nz*x;p.z+=nz*z+nx*x
 }
 function collide(p,r=.365,y=p.y){
   const head=p.y+1.92
   // Upper and lower octagons share normals, but their diameters differ.
   // Keep the shaft solid except for the opening through facet three.
   const upper=y>=-.001
   const s=(p.x+p.z)*k-outside,u=(p.z-p.x)*k-bay
   // A jump already inside meets ceiling(), even on the upstroke.
   // A fall against the steel beside the opening stays in the shaft.
   const open=y>=mid-.04&&y<roof&&(s>=mouth-.24||head<=roof-.06)
   const withinPassage=s>=mouth-.24&&s<=back+.1&&u<=half+.1&&u>=(s>=run? -end:-half)-.1
   if(open&&withinPassage){
     // Chamber walls stop at the aperture. Continue with the interior
     // faces of the passage instead, including the corner at the bend.
     const v=min(s,back-.18-r),w=clamp(u,-end+.46+r,half-.11-r)
     p.x=(outside+v-bay-w)*k;p.z=(outside+v+bay+w)*k
     push(p,r,k,k,bay-end-1,bay-half,outside+mouth-.18,outside+run+.15)
   }else for(let i=0;i<8;i++){
     const [nx,nz]=faces[i]
     let limit
     if(upper){
       limit=wall-.31
       if(i===2&&abs(p.z+4.15)<2.06+r)limit=wall-.68
       if(i===0&&abs(p.x+1.93)<5.48+r)limit=wall-.396
     }else{
       if(i===hallFacet&&open&&abs(u)<half&&s<mouth-.24)continue
       limit=hi-.065
       if(i===hallFacet&&!open&&abs(u)<half+r)limit=hi-.24
       if(i===7&&head>-4.5&&y< -3.18&&abs((p.x-p.z)*k)<3.3)limit=hi-.35
     }
     const depth=p.x*nx+p.z*nz+r-limit
     if(depth>0){p.x-=depth*nx;p.z-=depth*nz}
   }
   if(!upper&&head>mid-.86){
     for(const {nx,nz,l,r:h,lo,hi:to,top} of rails){
       const d=p.x*nx+p.z*nz-outside
       if(d<lo-r||d>to+r||y>=top(clamp(d,lo,to))-.001)continue
       push(p,r,nx,nz,l,h,outside+lo,outside+to)
     }
   }
   if(abs(p.x)>3.4||abs(p.z)>2.7||head<pointY)return
   // The cutting head narrows below the shoulder. Resolve the widest
   // section overlapping Rose, then the cylindrical sleeves above it.
   if(y<=-2.99){
     const t=clamp((head-pointY-.08)/(-3.14-pointY-.08),0,1)
     const w=.245+2.655*t,d=.236+1.484*t+(head< -9?.06:.28),bevel=.081+.324*t
     const a=w-abs(p.x),b=d-abs(p.z),c=(a+b-bevel)*k
     const pushOut=min(a,b,c)+r
     if(pushOut>0){
       if(a<=b&&a<=c)p.x+=Math.sign(p.x||1)*pushOut
       else if(b<=c)p.z+=Math.sign(p.z||1)*pushOut
       else{p.x+=Math.sign(p.x||1)*k*pushOut;p.z+=Math.sign(p.z||1)*k*pushOut}
     }
   }
   if(head>=-2.99){
     const radius=r+(head>3.62?2.05:head>1.23?1.82:head>-.99?1.58:y< -2.52?1.72:1.325)
     const dist=hypot(p.x,p.z)
     if(dist<radius){p.x=dist?p.x*radius/dist:radius;p.z=dist?p.z*radius/dist:0}
   }
 }

 // The game's E pull-up is axis-based. Look for a real ledge beneath
 // the approach and check that the destination is still on that deck.
 function ledge(p,dir,reach){
   const top=p.y< -2?mid:0
   if(p.y>top-.09||p.y<top-1.52)return null
   const axis=abs(dir.x)>abs(dir.z)?'x':'z',across=axis==='x'?'z':'x',sign=Math.sign(dir[axis])
   if(!sign)return null
   function deck(gap){
     const x=p.x+(axis==='x'?gap*sign:0),z=p.z+(axis==='z'?gap*sign:0)
     return top===0?oct(x,z)>=hi:oct(x,z)>=inside&&oct(x,z)<=outside
   }
   if(deck(0)||!deck(reach))return null
   let lo=0,gap=reach
   for(let i=0;i<12;i++){
     const test=(lo+gap)*.5
     if(deck(test))gap=test
     else lo=test
   }
   if(gap<.01||!deck(gap+.62))return null
   return {axis,across,sign,face:p[axis]+gap*sign,gap,cross:p[across],b:{h:top}}
 }
 return {floor,normal,collide,ledge,range,ceiling}
}

