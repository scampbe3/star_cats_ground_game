import {Vector3,MathUtils} from 'three'

const {abs,min,max,hypot,sqrt}=Math,{clamp}=MathUtils
const pit=-29
const edge=([x,z],[u,v])=>{
 const length=hypot(u-x,v-z)
 return {x,z,dx:(u-x)/length,dz:(v-z)/length,length}
}
function polygon(pts,height){
 const sides=pts.map((p,i)=>edge(p,pts[(i+1)%pts.length]))
 const base=height(0,0),gx=height(1,0)-base,gz=height(0,1)-base
 const normal=new Vector3(-gx,1,-gz).normalize()
 function contains(x,z){
   let inside=false
   for(let i=0,j=pts.length-1;i<pts.length;j=i++){
     const [a,b]=pts[i],[c,d]=pts[j]
     if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
   }
   return inside
 }
 return {sides,contains,height,normal}
}

// All decks are cut from the same polygons as the art. In particular the
// two runs share just one flat return. No box spans the V between them.
export function hubCollision({perim,core,front,ramp,doorways}){
 const decks=[],faces=[],roofs=[]
 function deck(pts,height){
   const floor=polygon(pts,height)
   decks.push(floor)
   for(const side of floor.sides)faces.push({...side,top:height,bottom:pit})
 }
 function wall(a,b,low=pit,high=16,offset=0){
   const side=edge(a,b)
   side.x-=side.dz*offset;side.z+=side.dx*offset
   faces.push({...side,bottom:low,top:()=>high})
 }
 deck(core,()=>0)
 deck(front,()=>1.34)
 for(const {pts,height} of ramp)deck(pts,height)
 for(let i=0;i<perim.length;i++){
   const a=perim[i],b=perim[(i+1)%perim.length],side=edge(a,b)
   const door=doorways.find(o=>o.a===a)
   if(!door){
     wall(a,b,pit,16,i===6?.34:i>=3?.28:0)
     continue
   }
   const {t,w,h,y}=door
   const pos=(u,d=0)=>[a[0]+side.dx*(t+u)+side.dz*d,a[1]+side.dz*(t+u)-side.dx*d]
   const k=w/2-(h>3?.78:.70)
   wall(a,pos(-k),pit,16,.31);wall(pos(k),b,pit,16,.31)
   wall(pos(-k),pos(k),y+h,16,.31)
   const l=pos(-k,-.33),r=pos(k,-.33),s=pos(k,5.68),q=pos(-k,5.68)
   wall(l,q);wall(q,s);wall(s,r)
   deck([l,r,s,q],()=>y)
   roofs.push(polygon([l,r,s,q],()=>y+h))
 }
 function support(x,z){
   let surface=null,best=pit
   for(const candidate of decks){
     if(candidate.contains(x,z)&&candidate.height(x,z)>best){
       surface=candidate;best=surface.height(x,z)
     }
   }
   return surface
 }
 const floor=(x,z)=>support(x,z)?.height(x,z)??pit
 function normal(x,z,out){
   const deck=support(x,z)
   return deck?out.copy(deck.normal):out.set(0,1,0)
 }
 const ceiling=(x,z)=>roofs.find(cap=>cap.contains(x,z))?.height()??14.8
 // E can grab the 1.34 m entry balcony from the main floor. Intersect
 // the actual oblique edge at the player's x, then use the game's pull-up.
 function ledge(p,dir,maxDistance){
   if(dir.z<.53||p.y<-.18||p.y>=1.25)return null
   for(let i=1;i<=3;i++){
     const [x,z]=front[i-1],[u,v]=front[i]
     if(p.x<x||p.x>u)continue
     const face=z+(p.x-x)*(v-z)/(u-x),gap=face-p.z
     if(gap>.01&&gap<=maxDistance&&!floor(p.x,p.z))
       return {axis:'z',across:'x',sign:1,face,gap,cross:p.x,b:{h:1.34}}
   }
   return null
 }
 function collide(p,r,y,falling,planted,oldX,oldZ){
   for(const f of faces){
     if(p.y+1.93<f.bottom)continue
     const u=clamp((p.x-f.x)*f.dx+(p.z-f.z)*f.dz,0,f.length)
     const x=f.x+u*f.dx,z=f.z+u*f.dz
     const dx=p.x-x,dz=p.z-z
     if(abs(dx)>=r||abs(dz)>=r)continue
     const h=f.top(x,z)
     if(h<=y+(planted?.35:.005))continue
     const d=hypot(dx,dz)
     if(d>=r)continue
     if(d<.000001){p.x=oldX;p.z=oldZ;continue}
     p.x+=dx*(r/d-1);p.z+=dz*(r/d-1)
   }
   const radius=r+(y>1?.68:.86),d=hypot(p.x,p.z)
   if(d<radius){p.x=d?p.x*radius/d:radius;p.z=d?p.z*radius/d:0}
 }
 // Intersect a finite ray with the deck planes and vertical faces.
 // Padded rays serve the shoulder camera and grenade sweeps.
 function range(p,d,limit,pad=0,out){
   let best=limit
   for(const f of faces){
     const nx=-f.dz,nz=f.dx,rate=d.x*nx+d.z*nz
     if(abs(rate)<1e-8)continue
     const dir=rate>0?-1:1
     const dist=((f.x-p.x)*nx+(f.z-p.z)*nz+pad*dir)/rate
     if(dist<0||dist>=best)continue
     const x=p.x+d.x*dist,z=p.z+d.z*dist,u=(x-f.x)*f.dx+(z-f.z)*f.dz
     if(u< -pad||u>f.length+pad)continue
     const y=p.y+d.y*dist
     if(y<f.bottom-pad||y>f.top(x,z)+pad)continue
     best=dist;out?.set(nx*dir,0,nz*dir)
   }
   for(const deck of decks){
     const n=deck.normal,rate=d.dot(n)
     if(rate>=-1e-8)continue
     const distance=((deck.height(p.x,p.z)-p.y)*n.y+pad)/rate
     if(distance>=0&&distance<best&&deck.contains(p.x+d.x*distance,p.z+d.z*distance)){
       best=distance;out?.copy(n)
     }
   }
   if(d.y>0){
     let cap=(14.78-pad-p.y)/d.y
     for(const roof of roofs){
       const t=(roof.height()-pad-p.y)/d.y
       if(t>=0&&t<cap&&roof.contains(p.x+t*d.x,p.z+t*d.z))cap=t
     }
     if(cap>=0&&cap<best){best=cap;out?.set(0,-1,0)}
   }
   const a=d.x*d.x+d.z*d.z,b=p.x*d.x+p.z*d.z
   const disc=b*b-a*(p.x*p.x+p.z*p.z-(.74+pad)**2)
   if(a>1e-9&&b<0&&disc>0){
     const t=(-b-sqrt(disc))/a
     if(t>=0&&t<best&&p.y+t*d.y>=0&&p.y+t*d.y<=7.52){
       best=t;out?.set(p.x+d.x*t,0,p.z+d.z*t).normalize()
     }
   }
   return best
 }
 return {floor,normal,range,collide,ledge,ceiling}
}
