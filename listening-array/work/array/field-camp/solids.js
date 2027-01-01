import {campSolids} from './camp-solids.js'
import {plates} from './plates.js'
import {plainY} from '../wastes-land.js'
import {line,base,atBay,steps,trenchY,campX,campZ,span,rimY} from './plan.js'

export function forwardSolids(solid){
 const local=(l,r,b,h,n,s,flags)=>{
   // Rotate only footprints. Inclines below evaluate in world space.
   solid(campX+n,campX+s,plainY+b,plainY+h,campZ-r,campZ-l,flags)
 }
 campSolids(local)
 // Cover the whole steep strip, including the shift at either end
 // of a bend. Keep short slices where the lip changes direction or height.
 for(let z=-span;z<span;z++){
   const y=Math.min(base(z),base(z+1))
   if(y>-.07)continue
   for(const side of [-1,1]){
     if(side>0&&atBay(z+.5))continue
     const a=line(z),b=line(z+1),c=rimY(z,side),d=rimY(z+1,side)
     const count=Math.max(2,Math.ceil(Math.abs(b-a)/.16),Math.ceil(Math.abs(d-c)/.09))
     const nearBay=side>0&&atBay(z+.5,1)
     const incline=X=>plainY+c+(d-c)*Math.min(1,Math.max(0,X-campX-z))
     for(let i=0;i<count;i++){
       const u=i/count,v=(i+1)/count
       const inside=a+(b-a)*(u+v)/2+side*1.811
       let outside=side*2.14+(side<0?Math.min:Math.max)(a+(b-a)*u,a+(b-a)*v)
       if(nearBay)outside=Math.max(outside,nearBay.front)
       const high=c+(d-c)*(d>c?v:u)
       local(Math.min(inside,outside),Math.max(inside,outside),y-.12,high,z+u,z+v,{
         noClimb:false,bridge:true,continuousTop:true,incline,step:y>-1.22,bank:true
       })
     }
   }
 }
 for(const {z,l,r,h} of steps)local(l,r,trenchY,h,z-1.06,z+1.06,{step:true})
 for(const {x,z,parts,cheeks} of plates)for(const [b,t,l,r,d] of [...parts,...cheeks])
   local(x-d/2,x+d/2,b,t,z+l,z+r,{cameraPass:true})
}
