// Heights here are in the local coordinates of the Crosscut visor.
// Transfer the longitudinal flutes onto the actual two shutter edges.
export function canopy({T,root,mesh,beam,mat},shutters,extension,rise) {
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const drop=d=>2.25+.025*d
 const emit=(parts,m,...points)=>{
   if(!parts.has(m))parts.set(m,[])
   const q=parts.get(m)
   for(let j=1;j<points.length-1;j++)q.push(...points[0],...points[j],...points[j+1])
 }
 const buffers=new Map()
 const face=(...args)=>emit(buffers,...args)
 function skin(parts,target){
   for(const [material,points] of parts){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(points,3))
     g.computeVertexNormals()
     const obj=new T.Mesh(g,mat[material]);obj.castShadow=true;obj.receiveShadow=false
     target.add(obj)
   }
 }
 // The center of the deck rolls into two bevels. Vary the alloy by
 // one tonal step on each return, keeping contrast in the narrow channels.
 function frame([d,w,top,ridge,base,dx],lower){
   const q=Math.max(0,d-1)/68
   dx+=.275*d-(lower?4.7*q:0)
   w*=1+.27*(1-q)
   const at=(t,y)=>[dx+t*w,y+2.4-3.3*q-drop(d),-d]
   const h=top-base
   const throat=!lower&&d===16.5
   const rib=(p)=>throat?p*.74:p
   const side=s=>[
     at(.59*s,top-.044*h),at(.855*s,ridge+.137*h),at(s,ridge),at(.989*s,ridge-.026*h),
     at(.87*s,ridge-.43*(ridge-base)),at(.66*s,base+.019*h),at(rib(.465)*s,base+.029*h),
     at(rib(.409)*s,base+.115*h),at(rib(.29)*s,base+.123*h),at(rib(.25)*s,base+.074*h)]
   return {sides:[side(-1),side(1)],crest:at(0,top),crown:[at(-.39,top-.014*h),at(.39,top-.014*h)],base:at(0,base+.05*h)}
 }
 const underside=['mantle','shoulder','trim','hull','hull','joint','shoulder','joint','mantle','hull']
 function shell(rows,lower=false){
   const sections=rows.map(row=>frame(row,lower))
   for(let k=1;k<sections.length;k++){
     const A=sections[k-1],B=sections[k]
     for(let j=0;j<2;j++){
       const a=A.sides[j],b=B.sides[j],s=j?1:-1
       face('shoulder',A.crest,B.crest,B.crown[j],A.crown[j])
       face('mantle',A.crown[j],B.crown[j],b[0],a[0])
       for(let i=0;i<9;i++){
         if(!lower&&k===2&&i>=3)continue
         face(underside[i],a[i],b[i],b[i+1],a[i+1])
       }
       if(lower||k!==2)face('hull',A.base,B.base,b[9],a[9])
       if(k===sections.length-1)continue
       // Project the panels onto both triangles of their parent facet.
       // Dividing at the diagonal avoids lifted seams when the face twists.
       function patch(h,coords,m,gap=.035){
         const point=([t,v])=>{
           const q=t>v?[a[h],b[h],b[h+1]]:[a[h],a[h+1],b[h+1]]
           const mu=Math.min(t,v),nu=Math.max(t,v)
           const p=q[0].map((n,i)=>n*(1-nu)+q[1][i]*(nu-mu)+q[2][i]*mu)
           p[0]+=s*gap;p[1]+=h<2?gap:-gap;return p
         }
         for(const sign of [1,-1]){
           const polygon=[]
           for(let i=0;i<coords.length;i++){
             const c=coords[i],next=coords[(i+1)%coords.length],val=c[0]-c[1],future=next[0]-next[1]
             if(val*sign>=0)polygon.push(c)
             if(val*future<0)polygon.push(mix(c,next,val/(val-future)))
           }
           if(polygon.length>2)face(m,...polygon.map(point))
         }
       }
       if((k===2||k===3)&&!lower){
         patch(0,[[.05,.54],[.7,.14],[.85,.78],[.19,.85]],'joint',.036)
         patch(0,[[.14,.55],[.677,.24],[.76,.68],[.22,.77]],k===2?'wine':'shoulder',.066)
       }
       if(!lower&&k>2||lower&&k>1){
         const lit=lower?k===2:k===3
         patch(4,[[.016,.17],[.96,.21],[.83,.82],[.19,.86]],'joint',.035)
         patch(4,[[.15,.275],[.86,.31],[.77,.68],[.23,.73]],lit?'hull':'wine',.065)
         patch(4,[[.32,.36],[.58,.37],[.565,.391],[.315,.384]],lit?'light':'trim',.091)
         patch(7,[[.078,.27],[.85,.27],[.892,.67],[.13,.67]],'dark',.048)
         patch(7,[[.136,.42],[.562,.42],[.59,.54],[.15,.54]],lit?'light':'trim',.065)
         for(const [i,m,w,d] of [[5,'mantle',.195,.118]]){
            const u=mix(a[i],a[i+1],.51),v=mix(b[i],b[i+1],.51)
            u[1]-=.055;v[1]-=.055
            beam(u,v,w,d,m)
         }
       }
     }
   }
   for(const q of [sections[0],sections.at(-1)])face('hull',q.crest,q.crown[0],...q.sides[0],q.base,...q.sides[1].slice().reverse(),q.crown[1])
   return sections
 }
 const main=shell([[-12,15.22,20.3,15.68,9.4,0],[0,19.8,24.9,17.6,9.12,.1],[16.5,18.7,23.3,18.92,11.94,-3.73],[29,12.7,22.21,19.73,13.14,.5],[46,8.52,21.83,20.7,16.59,.04],[69,.02,22.57,22.54,22.53,0]])
 // Start the smaller spear inside its carrier so no blunt end is visible.
 shell([[17,6.2,17.4,15.29,14.6,1.63],[25.5,8.34,17.42,15.14,13.64,1.31],[45,6.02,18.28,16.31,15.24,0],[65.75,.03,19.91,19.86,19.84,.42]],true)
 skin(buffers,root)
 const collar=new T.Group();collar.name='Crosscut shoulder';root.add(collar)
 const l=shutters[0],r=shutters[1].slice().reverse()
 // Interlock the high shutter with the lower right one via a single
 // slant. The toe of the seat is continuous across the full span.
 const rim=[...l,[6.3,8.54,-3.24],[6.98,8.36,-4.39],...r.slice(3)]
 const top=[...main[2].sides[0].slice(3),main[2].base,...main[2].sides[1].slice(3).reverse()]
 const tones=[...underside.slice(3),...underside.slice(3).reverse()]
 // Each vertical rib of the overhang fans out into a wider landing on the
 // shutters. Splitting both profiles at the same points preserves their
 // exact edges as the two controls change the angle of the shoulder.
 const land=[-25,-24.55,-22.4,-19.2,-17.55,-11.5,-10.25,1.8,12.1,13.3,18.7,20.2,22.75,24.55,25]
 function span(xs,x){
   const i=Math.max(1,xs.findIndex(v=>v>=x))
   return [i-1,(x-xs[i-1])/(xs[i]-xs[i-1])]
 }
 const ridges=rim.map(p=>p[0])
 const xs=[...new Set([...land,...ridges])].sort((a,b)=>a-b)
 const feet=xs.map(x=>{
    const [i,u]=span(ridges,x),[j,v]=span(land,x)
    const [,y,z]=mix(rim[i],rim[i+1],u)
    const head=mix(top[j],top[j+1],v)
    const sample=values=>values[j]*(1-v)+values[j+1]*v
    const mass=sample([.65,.7,1,.95,.19,.19,.77,.74,.77,.19,.19,.95,1,.7,.65])
    const sweep=sample([.86,.87,1,1,.62,.32,.55,.43,.55,.32,.62,1,1,.87,.86])
    return {x,y,z,head,mass,sweep}
 })
 {
   const parts=new Map()
   const F=(...args)=>emit(parts,...args)
   const sections=feet.map(({x,y,z,head,mass,sweep})=>{
     // Counter the parent's vertical motion only at the point of contact.
     const heel=[x,y-rise,z-extension]
     const wing= Math.sign(x)*T.MathUtils.smoothstep(Math.abs(x),15,25)
     const bend=(u,v,w,dy=0,dz=0,dx=0)=>[x+(head[0]-x)*u+dx*wing,heel[1]+(head[1]-heel[1])*v+dy,heel[2]+(head[2]-heel[2])*w-dz]
     return [
       bend(0,0,0,-.34,-.24),heel,
       bend(0,0,0,.09,-.04),
       bend(.012,.045,.025,.17,.21+.4*mass,.48),
       bend(.05,.12,.105,.13,.31+.91*mass,1.52),
       bend(.48,.47,.35,.12-.45*mass,1.41*sweep,.42),
       bend(.85,.83,.69,.15-.31*mass,.74*sweep,-.76),
       head
     ]
   })
   for(let i=1;i<sections.length;i++){
     const a=sections[i-1],b=sections[i],x=(xs[i-1]+xs[i])*.5
     const [j]=span(land,x),m=tones[j]
     const k=Math.min(j,13-j)
     const mat=['mantle','shoulder','plate','joint','dark','plate','shoulder'][k]
     const shade=['hull','joint','mantle','shoulder',mat,mat,k===4?'dark':m]
     for(let t=0;t<7;t++)F(shade[t],a[t],b[t],b[t+1],a[t+1])
     // Cut the detailing into the same triangle grid as the main skin.
     // Both triangles share a common diagonal even when the face twists.
     if(k!==4&&k!==1)continue
     const strip=(low,high,row,start,end,tone,depth)=>{
       const left=j<7
       const outline=[[low[0],start],[high[0],start],[high[1],end],[low[1],end]].map(([u,v])=>[left?u:1-u,v])
       for(const half of [1,-1]){
         const poly=[]
         for(let n=0;n<4;n++){
           const A=outline[n],B=outline[(n+1)%4],p=A[0]-A[1],q=B[0]-B[1]
           if(half*p>=0)poly.push(A)
           if(p*q<0)poly.push(mix(A,B,p/(p-q)))
         }
         if(poly.length<3)continue
         const mid=half===1?b[row]:a[row+1]
         F(tone,...poly.map(([u,v])=>{
           const p=a[row].map((n,i)=>n*(1-Math.max(u,v))+mid[i]*Math.abs(u-v)+b[row+1][i]*Math.min(u,v))
           p[1]-=depth;p[2]-=depth
           return p
         }))
       }
     }
     if(k===4&&Math.abs(x)>15.45){
        strip([.075,.075],[.21,.21],4,.0,1,'trim',.026)
        strip([.075,.075],[.21,.21],5,.0,1,'trim',.026)
        strip([.075,.075],[.21,.21],6,.0,.69,'trim',.026)
        strip([.34,.41],[1,1],4,.36,1,'wine',.033)
        strip([.41,.53],[1,1],5,0,.90,'wine',.033)
     }else if(k===4){
        strip([0,0],[.38,.37],4,.36,1,'wine',.033)
        strip([0,0],[.37,.15],5,0,.90,'wine',.033)
        strip([.72,.76],[.88,.88],4,.0,1,'shoulder',.021)
        strip([.76,.83],[.88,.88],5,.0,1,'shoulder',.021)
     }else{
        strip([.14,.13],[.65,.8],5,.29,1,'joint',.046)
        strip([.13,.26],[.8,.84],6,0,.83,'joint',.046)
        strip([.21,.2],[.61,.71],5,.49,1,'wine',.076)
        strip([.2,.32],[.71,.76],6,0,.71,'wine',.076)
     }
   }
   for(const [j,s] of [[0,sections[0]],[1,sections.at(-1)]]){
     const V=main[1].sides[j][3]
     F('hull',V,[s[0][0],s[0][1],.3],...s)
   }
   skin(parts,collar)
 }
 return main
}
