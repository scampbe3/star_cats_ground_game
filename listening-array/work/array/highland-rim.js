// Cross-section of the windward edge, in metres inland from the break.
// The small step is steep on its landward side. The grey rock starts
// below the turf and falls to the water inside the old sloping bank.
// Columns: clearance, height above turf, fraction of drop, chalk, grey.
const courses=[
 [1.18,0,0,0,0],[.89,.04,0,.57,0],[.72,.435,0,1,0],
 [.43,.49,0,1,0],[.22,.39,0,1,0],[.11,-.08,0,.94,0],
 [.075,-.29,0,.6,1],[-.68,0,1,0,1]
]
const {abs,min,max,sin,cos,floor}=Math

// Cut the same triangles used for walking at each change in pitch.
// Each new vertex belongs to one grid edge. Reuse it on both sides,
// including the diagonal, so there are no cracks on the tight turns.
export function cutRim({h,l,r,n,s,w},margin,deck,weight){
 const cells=new Map(),extra=[],crossings=new Map(),terms=[]
 const paint=new Float32Array(h.length*2)
 function place(i,x,z,d,base,grass,f,k){
   const a=courses[k],b=courses[k+1]||a
   const t=a===b?0:(a[0]-d)/(a[0]-b[0])
   const lerp=j=>a[j]+t*(b[j]-a[j])
   const relief=1+.12*sin(x*1.31+.38*z)+.077*cos(2.33*z-x*.77)
   const y=base+relief*lerp(1)
   const v={i,x,z,d,base,grass,f,y:grass+f*(y+(-18.6-y)*lerp(2)-grass)}
   if(i<h.length){
     h[i]=v.y
     paint[2*i]=f*lerp(3);paint[2*i+1]=f*lerp(4)
   }else extra.push([x,v.y,z,f*lerp(3),f*lerp(4)])
   return v
 }
 function node(i){
   if(terms[i])return terms[i]
   const d=margin[i],x=l+i%w,z=n+floor(i/w)
   if(d>=courses[0][0]||!weight[i])return terms[i]={i,x,z,d,base:deck[i],grass:h[i],f:weight[i],y:h[i]}
   let k=0
   while(k+1<courses.length&&d<=courses[k+1][0])k++
   return terms[i]=place(i,x,z,d,deck[i],h[i],weight[i],k)
 }
 function split(a,b,k){
   const d=courses[k][0]
   if(a.d===d)return a
   if(b.d===d)return b
   if(a.i>b.i)[a,b]=[b,a]
   const key=(a.i*(w+2)+b.i-a.i)*courses.length+k
   if(crossings.has(key))return crossings.get(key)
   const t=(d-a.d)/(b.d-a.d)
   const at=j=>a[j]+(b[j]-a[j])*t
   const q=place(h.length+extra.length,at('x'),at('z'),d,at('base'),at('grass'),at('f'),k)
   crossings.set(key,q)
   return q
 }
 function cut(cell,a,b,c){
   const hi=max(a.d,b.d,c.d),lo=min(a.d,b.d,c.d)
   const tri=[a,b,c],first=courses.findIndex(v=>v[0]<hi&&v[0]>lo)
   function emit(p,q,r){
     const u=q.x-p.x,v=q.z-p.z,s=r.x-p.x,t=r.z-p.z,det=u*t-s*v
     if(abs(det)<1e-10)return
     const dy=q.y-p.y,dh=r.y-p.y
     cell.push({p,q,r,u,v,s,t,det,gx:(dy*t-dh*v)/det,gz:(dh*u-dy*s)/det})
   }
   if(first<0){emit(a,b,c);return}
   // Clip to successive bands using the original endpoints, so both
   // adjacent triangles ask for exactly the same intersection.
   let upper=Infinity
   for(let k=first;;k++){
     const lower=courses[k]?.[0]??-Infinity,poly=[]
     for(let j=0;j<3;j++){
       const p=tri[j],q=tri[(j+1)%3]
       if(p.d>=lower&&p.d<=upper)poly.push(p)
       if(p.d>upper&&q.d<upper)poly.push(split(p,q,k-1))
       if(p.d>lower&&q.d<lower||p.d<lower&&q.d>lower)poly.push(split(p,q,k))
       if(p.d<upper&&q.d>upper)poly.push(split(p,q,k-1))
     }
     for(let j=2;j<poly.length;j++)emit(poly[0],poly[j-1],poly[j])
     if(lower<=lo)break
     upper=lower
   }
 }
 for(let i=0;i<h.length-w-1;i++){
   if(i%w===w-1)continue
   const a=i+1,b=i+w,c=b+1
   if(!(weight[i]||weight[a]||weight[b]||weight[c]))continue
   if(min(margin[i],margin[a],margin[b],margin[c])>=courses[0][0])continue
   const p=node(i),q=node(b),r=node(a),t=node(c)
   if(max(p.y,q.y,r.y,t.y)<-18.59)continue
   const cell=[]
   cut(cell,p,q,r);cut(cell,q,t,r)
   cells.set(i,cell)
 }
 function surface(i,x,z,normal){
   for(const t of cells.get(i)){
     const dx=x-t.p.x,dz=z-t.p.z
     const u=(dx*t.t-dz*t.s)/t.det,v=(dz*t.u-dx*t.v)/t.det
     if(u< -1e-7||v< -1e-7||u+v>1.0000001)continue
     if(normal)normal.set(-t.gx,1,-t.gz)
     return t.p.y+dx*t.gx+dz*t.gz
   }
 }
 // Follow the foot of the raised stone when running obliquely into it.
 // The top rises with the path, so sliding along a height contour would
 // intermittently leave a boot on the steep strip and cancel a jump.
 const slope={x:0,z:0}
 function clearance(x,z,out){
   const a=floor(x),b=floor(z),i=a-l+(b-n)*w
   if(!weight[i])return 10
   const flip=x-a+z-b>1,side=flip?-1:1,j=flip?i+w+1:i
   const dx=side*(margin[j+side]-margin[j]),dz=side*(margin[j+side*w]-margin[j])
   if(out){out.x=dx;out.z=dz}
   return margin[j]+dx*(x-a-Number(flip))+dz*(z-b-Number(flip))
 }
 function slide(p,x,z){
   if(p.x<l||p.x>=r||p.z<n||p.z>=s)return
   const i=floor(p.x)-l+(floor(p.z)-n)*w
   if(!cells.has(i)||weight[i]<.5)return
   const toe=courses[1][0],d=clearance(p.x,p.z,slope)
   if(d>=toe||clearance(x,z)<toe)return
   const prev=floor(x)-l+(floor(z)-n)*w
   if(!cells.has(prev)||abs(p.y-surface(prev,x,z))>.01)return
   const move=(toe+.001-d)/(slope.x**2+slope.z**2||1)
   p.x+=move*slope.x;p.z+=move*slope.z
   // The projected step can meet the next segment at a concave bend.
   if(clearance(p.x,p.z)<toe){p.x=x;p.z=z}
 }
 // The upper edge of the grey wall follows the cut line exactly. Keep
 // the direction of its triangles, so the sea is always on the same side.
 function shoreline(){
   const next=new Map(),ends=new Set(),level=courses.at(-2)[0]
   for(const cell of cells.values())for(const {p,q,r} of cell){
     const tri=[p,q,r]
     for(let j=0;j<3;j++){
       const a=tri[j],b=tri[(j+1)%3]
       if(a.d!==level||b.d!==level||tri[(j+2)%3].d<=level||min(a.f,b.f)<.5)continue
       next.set(a,b);ends.add(b)
     }
   }
   const lines=[]
   for(const a of next.keys())if(!ends.has(a)){
     const line=[]
     for(let p=a;p;p=next.get(p))line.push(p)
     if(line.length>2)lines.push(line)
   }
   return lines
 }
 return {paint,extra,cells,surface,slide,clearance,shoreline}
}
