import * as T from 'three'

// Leave the oblique dais rim running west. Intersect that heading with the
// normal through the lower threshold so the second run faces the door.
export function descent({slab,line,arch,mat,toolkit,ivy,pit,rim,wall,door}){
 const half=2.15,surfaces=[]
 const [t,bottom]=door,mid=bottom/2
 const axis=([a,b])=>new T.Vector2(...b).sub(new T.Vector2(...a)).normalize()
 const along=(a,u,d)=>a.clone().addScaledVector(u,d)
 const edge=axis(rim),origin=along(new T.Vector2(...rim[0]),edge,5.35)
 const tangent=axis(wall),out=new T.Vector2(tangent.y,-tangent.x)
 const sill=along(new T.Vector2(...wall[0]),tangent,t)
 const bend=along(sill,out,(origin.y-sill.y)/out.y)
 const west=new T.Vector2(-1,0)
 const mouth=[-half-.64,half].map(d=>along(origin,edge,d/edge.y).toArray())
 function plate(pts,y,...edges){
   surfaces.push({pts,height:()=>y})
   slab(pts,pit,y-.235,'side',0)
   slab(pts,y-.235,y,'floor',.006)
   for(const rim of edges)line(rim,y+.003,.064)
 }
 function run(a,b,top,low){
   const length=a.distanceTo(b),u=b.clone().sub(a).normalize()
   const cross=new T.Vector2(-u.y,u.x)
   const side=(p,d)=>along(p,cross,d).toArray()
   const start=[side(a,half),side(a,-half)],end=[side(b,half),side(b,-half)]
   const y=x=>top+(low-top)*x/length
   surfaces.push({pts:[...start,end[1],end[0]],height:(x,z)=>y((x-a.x)*u.x+(z-a.y)*u.y)})
   const g=new T.Group();arch.add(g)
   g.position.set(a.x,0,a.y);g.rotation.y=-Math.atan2(u.y,u.x)
   const {poly}=toolkit(g,mat)
   function strip(x0,x1,z,w,drop,depth,m){
     const h0=y(x0)-drop,h1=y(x1)-drop
     const p=poly([[x0,h0],[x1,h1],[x1,h1-depth],[x0,h0-depth]],z-w/2,z+w/2,m,.002)
     if(drop<0)p.userData.trim=true
   }
   poly([[0,pit],[length,pit],[length,low-.22],[0,top-.22]],-half,half,'side',0)
   strip(0,length,0,2*half,0,.235,'floor')
   for(const s of [-1,1]){
     strip(0,length,s*(half-.026),.058,.24,.13,'seal')
     strip(0,length,s*(half-.035),.07,-.006,.011,'bronze')
     strip(0,length,s*(half-.215),.11,-.007,.012,'seal')
     strip(0,length,s*(half-.31),.019,-.006,.011,'copper')
     for(const x of [.33,length-1.03])strip(x,x+.7,s*(half-.215),.053,-.012,.01,'light')
   }
   for(let i=1;i<4;i++)strip(i*length/4,i*length/4+.023,0,2*half-.64,-.005,.009,'seal')
   return {start,end}
 }
 const first=run(along(origin,west,2.58),along(bend,west,-1.54),0,mid)
 const last=run(along(bend,out,1.54),along(sill,out,-2.36),mid,bottom)
 const [a,b]=first.start,[c,d]=first.end,[e,f]=last.start,[g,h]=last.end
 plate([...mouth,b,a],0,[mouth[0],a],[mouth[1],b])
 // Intersect the two inside edges. Chamfer the outside of the turn.
 const inside=along(bend,west,-half*out.y/(1+west.dot(out)))
 inside.y+=half
 const corner=inside.toArray()
 plate([c,d,corner,f,e],mid,[d,corner,f],[c,e])
 const l=along(sill,tangent,4.32).toArray(),r=along(sill,tangent,-4.32).toArray()
 plate([g,h,r,l],bottom,[g,l],[h,r])
 // Ivy fans onto the wide part of the apron and spills over its outer lip.
 const U=[-tangent.x,0,-tangent.y],V=[-out.x,0,-out.y]
 ivy.patch([l[0],bottom+.028,l[1]],U,V,[[0,0],[.62,.68],[1.44,1.41],[1.82,1.34],[1.48,.82],[2.03,.27],[1.25,.47],[1.06,0]],.35,1081)
 const dx=g[0]-l[0],dz=g[1]-l[1],len=Math.hypot(dx,dz)
 ivy.patch([l[0]+.025*dz,bottom,l[1]-.025*dx],[-dx/len,0,-dz/len],[0,1,0],
   [[0,0],[-.53,-1.17],[-.94,-.77],[-1.41,-2.51],[-1.69,-1.85],[-1.66,-1.13],[-2.11,-.44],[-2.14,0]],.35,1082)
 return {surfaces,mouth}
}
