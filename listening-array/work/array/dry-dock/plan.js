// Local +Z faces the inspection deck. The test chamber is isolated above
// the exterior, so every collider uses the same translation as the art.
export const dockX=414,dockY=210,dockZ=-750
export const pits=[
 [[-1.64,2.72],[-5.6,2.37],[-8.48,2.05],[-10.32,2.54],[-11.64,3.4],[-12.16,4.76],[-12.12,6.39],[-10.74,8.68],[-7.83,11.11],[-2.38,14.73]],
 [[1.64,2.72],[5.47,2.52],[10.3,2.23],[14.38,2.77],[16.26,3.73],[17.3,5.22],[17.27,6.57],[14.6,8.86],[9.08,12.17],[2.38,15.25]]
]
export const outline=[[-20.5,4.7],[-21.7,-1.4],[-18.7,-6.5],[-13.6,-8.8],[-5,-10.1],[4,-10.3],[13.9,-8.9],[20.2,-5.6],[26.1,-1.3],[28,4.3],[26.2,10.3],[20.7,15],[14.2,19.7],[11.2,22.8],[10.6,37.5],[-12,37.5],[-12,22.1],[-14.9,17.4],[-17.9,13.2],[-19.7,9.6]]
export const supports=[[-5.28,.32],[-3.87,-2.37],[3.35,1.19],[5.1,-1.36]]
export const welders=[
 [[-5.1,-3.3,7.1],[-9.45,2.33,4.4],[-8.43,3.48,1.36],[-7.85,4.2,.24],.39,-1],
 [[7.48,-3.3,10.8],[10.67,2.46,7.72],[15.22,5.19,4.7],[16.78,7.2,3.08],.47,1]
]
const {min,max,cos,sin,ceil,hypot}=Math

// Each outline has a single interval along Z at a given X.
function span(poly,x){
 let n=Infinity,s=-Infinity
 for(let j=0;j<poly.length;j++){
   const [a,u]=poly[j],[b,v]=poly[(j+1)%poly.length]
   if(a===b||x<min(a,b)||x>max(a,b))continue
   const z=u+(v-u)*(x-a)/(b-a)
   n=min(n,z);s=max(s,z)
 }
 return [n,s]
}
export function inPit(x,z){
 const [n,s]=span(pits[x<0?0:1],x)
 return z>n&&z<s
}
function slices(poly,pitch,emit){
 const cuts=poly.map(p=>p[0]).sort((a,b)=>a-b)
 for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i],count=ceil((b-a)/pitch)
   for(let j=0;j<count;j++){
     const l=a+(b-a)*j/count,r=a+(b-a)*(j+1)/count
     emit(l,r,...span(poly,(l+r)/2))
   }
 }
}

export function dryDockPlan(solid){
 const block=(l,r,b,h,n,s,flags)=>solid(dockX+l,dockX+r,dockY+b,dockY+h,dockZ+n,dockZ+s,flags)
 // Carve both inspection wells all the way down. Keep the broad deck
 // away from the rim in large slabs so spatial queries there stay cheap.
 const slab=(l,r,n,s)=>block(l,r,-8.1,0,n,s)
 slab(-23,29,-11,2)
 slab(-23,29,15.3,28)
 let left=-23
 for(const pit of pits){
   const xs=pit.map(p=>p[0])
   slab(left,min(...xs),2,15.3)
   slices(pit,.17,(l,r,n,s)=>{
     slab(l,r,2,n)
     slab(l,r,s,15.3)
   })
   left=max(...xs)
 }
 slab(left,29,2,15.3)
 block(-20,20,-8.05,-7.75,-5.5,17.5)

 // The stone narrows at the foot of the vault. Cap the entrance at the
 // blank wall, leaving the entire landing clear behind the initial view.
 const toe=outline.map(([x,z])=>[3.5+(x-3.5)*.954,8.45+(z-8.45)*.944])
 slices(toe,.52,(l,r,n,s)=>{
   block(l,r,0,20,-12,n)
   block(l,r,0,20,min(s,27.8),37)
 })
 block(-23,min(...toe.map(p=>p[0])),0,20,-12,37)
 block(max(...toe.map(p=>p[0])),29,0,20,-12,37)
 block(-23,29,19.8,22,-12,37)
 // Rock spurs, then the four buttresses behind the ship.
 block(-22,-17.3,0,14,1.3,8.9)
 block(25.2,29,0,15,.95,5.4)
 for(const [x,z] of [[-18,-2.8],[-3.94,-9.3],[6.8,-9.46],[17.15,-4.06]]){
   block(x-1.34,x+1.34,0,10,z-.79,z+1.02)
 }

 function angled(x,z,yaw,l,r,n,s,h){
   const c=cos(yaw),t=sin(yaw)
   const rim=[[l,n],[r,n],[r,s],[l,s]].map(([a,b])=>[x+a*c+b*t,z+b*c-a*t])
   slices(rim,.3,(a,b,u,v)=>block(a,b,0,h,u,v))
 }
 block(-3.24,2.56,0,3.88,-9.5,-5.56)
 angled(22.23,.08,-.41,-4.13,4.13,-5.08,.53,5.53)
 angled(-13.92,-4.7,.37,-3.1,3.1,-2.2,1.35,3.9)
 angled(11.18,16.45,-.19,0,4.1,-.84,.17,.91)
 angled(11.68,18.03,-.19,0,4,-.84,.17,1.83)
 angled(-12.52,15.74,.09,-4.5,0,-.84,.17,1.07)
 // Braced repair stand and telescoping support pairs.
 block(7.83,11.47,0,1.86,-1.29,.33,{noClimb:false})
 for(const [x,z] of supports){
   for(const [b,h,r] of [[0,.52,.73],[.52,1.05,.53],[1.05,3.79,.41],[3.79,4.39,.68]]){
     block(x-r,x+r,b,h,z-r,z+r)
   }
 }

 // Below the lip, rounds can strike a ram but a fall must continue to
 // recovery. The upper arm and its bearings are ordinary solid parts.
 const belowDeck={cameraPass:true,incline:()=>-Infinity}
 function rod([x,y,z],[a,b,c],r){
   const count=ceil(hypot(a-x,b-y,c-z)/min(.41,1.7*r))
   for(let i=0;i<count;i++){
     const t=(i+.5)/count,u=x+(a-x)*t,v=y+(b-y)*t,w=z+(c-z)*t
     block(u-r,u+r,v-r,v+r,w-r,w+r,v-r<=0?belowDeck:undefined)
   }
 }
 for(const [base,elbow,wrist,tip,r] of welders){
   const [x,y,z]=base
   block(x-1,x+1,-6,y+.21,z-1,z+1,belowDeck)
   rod(base,elbow,.78*r)
   rod(elbow,wrist,.7*r)
   rod(wrist,tip,.5*r)
   for(const [p,m] of [[elbow,1.15],[wrist,.79]]){
     const [u,v,w]=p,d=m*r
     block(u-d,u+d,v-d,v+d,w-d,w+d)
   }
 }

 // Follow the yaw of the mounted vessel. Separate the broad keel from
 // the rising bow and wing so jumping below the tips remains possible.
 const c=cos(-.125),s=sin(-.125)
 const hull=(l,r,b,h,n,d)=>{
   const count=ceil((r-l)/1.55)
   for(let i=0;i<count;i++){
     const a=l+(r-l)*i/count,e=l+(r-l)*(i+1)/count
     block(4.27+a*c+d*s,4.27+e*c+n*s,b,h,n*c-a*s,d*c-e*s)
   }
 }
 hull(-15,9.7,4.08,11,-2.1,2.5)
 hull(-19.8,-15,5,5.43,-2.22,2.53)
 hull(-19.8,-15,9.3,10.2,-2.3,2.58)
 hull(9.7,13,5.82,11.75,-1.94,2.72)
 hull(13,16.2,7.96,11.9,-1.85,2.72)
 hull(16.2,20.6,10.42,12.13,-1.84,2.52)
 for(const [l,r,b,h,n,d] of [[-14.7,-6,4.59,8.12,2.48,4.68],[-6,4,5.18,8.56,2.48,4.75],[4,10,6.23,8.23,2.71,4.43],[10,15.5,7.41,8.19,2.83,4.42]]){
   hull(l,r,b,h,n,d)
   hull(l,r,b,h,-d,-n)
 }
 hull(-1.3,9.3,11,12.67,-.66,.66)
 hull(-23.9,-18.24,5.17,10,4.59,7.38)
 hull(-15.39,-13,5.76,9.37,.82,3.47)
 for(let i=0;i<9;i++){
   const t=i*.51
   hull(-14.5-.75*t,-13.52-.75*t,7.13,8.05,1.82+.66*t,2.65+.66*t)
 }
}
