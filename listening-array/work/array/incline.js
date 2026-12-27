// All segments on a flight sample the same line. Clamp only at the two
// ends so a foot spanning adjoining collision boxes never meets a lip.
export function incline(axis,start,end,low,high,flags){
 const sample=t=>low+(high-low)*Math.min(1,Math.max(0,(t-start)/(end-start)))
 return {...flags,step:true,incline:axis==='x'?x=>sample(x):(_,z)=>sample(z)}
}

// A ramp's box spans its highest point, even at the foot of the ramp.
// Clip the padded camera ray to that box, then test the same surface
// as the boots. Keep the underside solid for views from below.
const axes=['x','y','z']
export function inclineRange(item,box,p,dir,limit){
 const {min,max,ceil}=Math
 let enter=0,exit=limit
 for(const axis of axes){
   const d=dir[axis],l=box.min[axis]-p[axis],r=box.max[axis]-p[axis]
   if(!d){
     if(l>0||r<0)return limit
     continue
   }
   enter=max(enter,(d>0?l:r)/d)
   exit=min(exit,(d>0?r:l)/d)
   if(enter>exit)return limit
 }
 const pad=box.max.y-item.h
 // Extend the edge height across the padding without extrapolating
 // a steep slope past its footprint.
 function gap(t){
   const x=max(box.min.x+pad,min(box.max.x-pad,p.x+dir.x*t))
   const z=max(box.min.z+pad,min(box.max.z-pad,p.z+dir.z*t))
   return p.y+dir.y*t-pad-item.incline(x,z)
 }
 let a=enter,h=gap(a)
 if(h<=0)return a
 // Rock caps can crest between two clear ends. Sample short intervals
 // and interpolate the first crossing, exact on a planar section.
 const steps=max(1,ceil((exit-enter)/.14))
 for(let i=1;i<=steps;i++){
   const b=enter+(exit-enter)*i/steps,k=gap(b)
   if(k<=0)return a+(b-a)*h/(h-k)
   a=b;h=k
 }
 return limit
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
