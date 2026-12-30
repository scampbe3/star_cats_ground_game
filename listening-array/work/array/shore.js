const {min,max,sin,cos,PI,ceil}=Math

// Each wedge of the crown slopes from the centre to a different pair
// of points on its rim. Use those same planes for footsteps and landings.
export function stoneContact(solid,rim,centre,base=-17,fitRim=false){
 if(!solid)return
 const [x,y,z]=centre
 const fan=rim.map(([u,v,w],i)=>{
   const [a,b,c]=rim[(i+1)%rim.length]
   const det=(u-x)*(c-z)-(w-z)*(a-x)
   return [(c-z)/det,(x-a)/det,(z-w)/det,(u-x)/det,v-y,b-y]
 })
 const incline=(X,Z)=>{
   const dx=X-x,dz=Z-z
   for(const [a,b,c,d,p,q] of fan){
     const u=a*dx+b*dz,v=c*dx+d*dz
     if(u>=-1e-6&&v>=-1e-6)return y+(u*p+v*q)/max(1,u+v)
   }
   return y
 }
 const zs=rim.map(p=>p[2]),start=min(...zs),end=max(...zs),top=max(y,...rim.map(p=>p[1]))
 const n=ceil((end-start)/(fitRim?.16:.32)),pitch=(end-start)/n
 for(let i=0;i<n;i++){
   const t=start+pitch*i,row=t+.5*pitch,hits=[]
   let a=rim.at(-1)
   for(const b of rim){
     // A midpoint slice misses triangular tips and leaves holes at the
     // join between two pointed rims. Cover each clipped edge end to end.
     const hit=z=>a[0]+(z-a[2])*(b[0]-a[0])/(b[2]-a[2])
     if(fitRim){
       if(a[2]>=t&&a[2]<=t+pitch)hits.push(a[0])
       if((a[2]>t)!==(b[2]>t))hits.push(hit(t))
       if((a[2]>t+pitch)!==(b[2]>t+pitch))hits.push(hit(t+pitch))
     }else if((a[2]>row)!==(b[2]>row))hits.push(hit(row))
     a=b
   }
   if(hits.length>1)solid(min(...hits),max(...hits),base,top,t,t+pitch,{step:true,incline})
 }
}
export function coastSeed(seed){
 return (a=0,b=1)=>a+(b-a)*(seed=Math.imul(seed,16807)>>>0)/4294967296
}

// The renderer and collision plan sample the channel independently.
// Its own stream keeps the walkable caps stable when other cliffs change.
export function channelStacks(ground,solid,stone={tri(){}},trace=()=>{}){
 const rand=coastSeed(905400885)
 const stack=stoneStacker(stone,trace,rand,solid,{contact:x=>x>118&&x<175})
 // Interlock tide-cut, stepped faces with both banks of the channel.
 // Stop short of the two landings and the submerged cove floor.
 for(let x=88;x<227;x+=3.45){
   if(x>138&&x<153)continue
   for(const side of [1,-1]){
     if(side<0&&x>166||side>0&&x>=153&&x<=165)continue
     let z=-348
     while(ground(x,z)<-12.8&&z>-415&&z< -275)z-=side
     if(z<=-415||z>=-275)continue
     const r=rand(2.7,5.9)
     const h=ground(x,z-side*6)
     if(h<-10)continue
     stack(x,z-side*1.96,r,r*.86,-17,16+h-rand(1.5,5.2),.52,10,x*.5)
     if(rand()<.63)stack(x,z+side*rand(1.3,3.7),r*.63,r*.74,-17,rand(4,9),.39,9,x)
   }
 }
 // Turn the causeway beds around the east face of the headland. The
 // channel scan runs along x, so it misses this north-south wall.
 // Leave the inlet open below the projecting kitchen balcony.
 const beds=[
   [162.7,-319.2,4.7,3.7,1.22],[166.5,-319.7,3.7,4.1,.54],
   [167.3,-315.8,3.8,4.2,1.86],[166.7,-311.1,3.4,4.1,2.33],
   [164.3,-308.9,3.25,2.4,.27],[161.6,-304.6,2.3,4.5,-2.05],
   [164.3,-298.3,3.7,3.2,.64],[167.2,-295.3,3.9,4.1,1.94],
   [166.6,-290.7,3.8,4.8,2.45],[167.7,-285.3,4.1,4.4,1.63],
   [166.9,-280.4,3.9,5.2,2.24],[166.3,-274.5,4.2,5.6,1.3],
   [170.3,-318.2,2.5,3.1,-7.85],[169.9,-313.6,2.7,3.2,-9.7],
   [170.2,-292.3,2.7,3.6,-6.57],[170.9,-281.8,2.8,3.4,-8.56]
 ]
 const roll=coastSeed(8669)
 for(const [i,[x,z,w,d,top]] of beds.entries()){
   stack(x,z,w,d,-17,top+17,-.36,9+i%3,i*1.73,stone.tri,roll)
 }
}

export function stoneStacker(stone,trace,rand,solid,{contact,cover}={}){
 return function stack(x,z,rx,rz,b,h,lean,n,seed,tri=stone.tri,roll=rand,landing=false,weathered=false,crown){
   const q=[],top=b+h
   for(let i=0;i<n;i++){
     const a=2*PI*i/n+seed
     q.push([rx*cos(a)*(.86+roll()*.2),rz*sin(a)*(.91+roll()*.13),roll()*.035+.022*sin(a*3+seed)])
   }
   let prev
   const bands=h>9?[[0,1.12],[.12,1],[.33,.88],[.36,1.01],[.55,.96],[.6,.89],[.63,.98],[.76,.92],[.78,.85],[.92,.86],[.96,.82],[1,.78]]:[[0,1.08],[.44,1],[.89,.86],[1,.69]]
   for(const [j,[t,r]] of bands.entries()){
     const ring=q.map(([u,v,w])=>{
       const rr=r+.058*sin(j*.88+u*4)+roll()*.05
       if(crown&&t>.6){
         // Rake the upper strata together with their walking surface.
         // Keeping the old lower rings fixed retains the wave-cut toe.
         const X=x+u*rr+lean*t,Z=z+v*rr+.36*t*sin(seed)
         const band=h*(1-t)*(.98+.1*sin(seed+u))+min(.1,h*(1-t)*.18)*sin(v)
         return [X,top+(crown(X,Z)-top)*t**3-band,Z]
       }
       if(weathered&&t===1){
         const pitch=.091*u-.074*v+.18*sin(seed+v*1.7)
         return [x+u*rr+lean,top+pitch,z+v*rr+.36*sin(seed)]
       }
       if(landing&&t===1)return [x+u*.79,top,z+v*.79]
       return [x+u*rr+lean*t,b+h*(t+w*t*.68+.011*sin(.72*j+seed+u*.42)),z+v*rr+.36*t*sin(seed)]
     })
     if(b< -14&&j===0)trace(ring)
     if(b>0&&j===0)for(let i=0;i<n;i++)tri(ring[i],ring[(i+1)%n],[x,b-.36*h,z],0x49444a)
     if(prev)for(let i=0;i<n;i++){
       const k=(i+1)%n,a=prev[i],d=prev[k],B=ring[i],C=ring[k]
       const l=C[2]-B[2],m=B[0]-C[0],lit=max(0,(.53*l+m)/Math.hypot(l,m))
       const lip=r-bands[j-1][1]>.04
       const tint=lip?0x555057:B[1]< -13.6?0x55716c:lit>.56?0xf4cd8e:lit>.2?0xe3ad72:0x9b8270
       const dark=.57+roll()*.43
       tri(a,d,B,tint,dark,dark,1.08)
       tri(d,C,B,tint,dark,1,1.08)
       if(h>6&&j>1&&roll()<.53){
         const f=(a,u,v)=>[a[0]+u*(d[0]-a[0])+v*(B[0]-a[0])+l*.0018,
           a[1]+u*(d[1]-a[1])+v*(B[1]-a[1]),a[2]+u*(d[2]-a[2])+v*(B[2]-a[2])+m*.0018]
         tri(f(a,.01,.024),f(a,.84,.018),f(a,.11,.08),0x513f34,.85)
       }
     }
     prev=ring
   }
   if(solid&&(!contact||contact(x,z)))stoneContact(solid,prev,[x+lean,top+.17,z],b,!!crown)
   if(weathered){
     const centre=[x+lean,top+.17,z]
     const extent=cover?cover(top,seed):.5
     const moss=prev.map(([X,Y,Z],i)=>{
       const s=max(.05,extent+.16*sin(i*1.2+seed)+.12*cos(i*2.61))
       return [centre[0]+(X-centre[0])*s,centre[1]+(Y-centre[1])*s+.024,centre[2]+(Z-centre[2])*s]
     })
     for(let i=0;i<n;i++){
       const j=(i+1)%n,A=prev[i],B=prev[j],c=sin(i*1.23+seed)>.75?0xa69575:0xbba284
       tri(A,B,moss[i],c,.94,1.05,1.01)
       tri(moss[i],B,moss[j],c,1,1.05,.98)
       tri(moss[i],moss[j],centre,0x8a904d,.85,1.01,1)
     }
   }else for(let i=0;i<n;i++)tri(prev[i],prev[(i+1)%n],[x+lean,landing?top:top+.17,z],h>6?0xa6a23e:0xd9be93,.87,1.17,1)
   return prev
 }
}
