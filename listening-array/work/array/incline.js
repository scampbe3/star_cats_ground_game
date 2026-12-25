// All segments on a flight sample the same line. Clamp only at the two
// ends so a foot spanning adjoining collision boxes never meets a lip.
export function incline(axis,start,end,low,high,flags){
 const sample=t=>low+(high-low)*Math.min(1,Math.max(0,(t-start)/(end-start)))
 return {...flags,step:true,incline:axis==='x'?x=>sample(x):(_,z)=>sample(z)}
}

// Thin, free-standing handrails. Short sections keep the bounds of each
// sloping tube close to its geometry for rays and clearance underneath.
export function handrail(solid,[x,y,z],[X,Y,Z],radius=.1,depth=1.22){
 if(!solid)return
 const along=x!==X,n=Math.max(1,Math.ceil(Math.abs(Y-y)/.22))
 const flags=incline(along?'x':'z',along?x:z,along?X:Z,y,Y,{cameraPass:true})
 for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n
   const l=x+(X-x)*a,r=x+(X-x)*b,t=z+(Z-z)*a,u=z+(Z-z)*b
   const h=y+(Y-y)*a,H=y+(Y-y)*b
   const dx=along?0:radius,dz=along?radius:0
   solid(Math.min(l,r)-dx,Math.max(l,r)+dx,Math.min(h,H)-depth,Math.max(h,H),Math.min(t,u)-dz,Math.max(t,u)+dz,flags)
 }
}
