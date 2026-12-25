import {stoneStacker,coastSeed} from './shore.js'

const {sin,min,max}=Math

// The grass grid ends at z = -268, crosswise to the landing. Close the
// exposed return end to end on the very same vertices, even in the narrow
// gaps between buttresses. Set the face back slightly under the crest.
export function stairReturn(stone,grid){
 let prev
 for(let x=-30;x<=42;x++){
   const h=grid.sample(x,grid.s)
   const row=[[x,h,grid.s]]
   for(const [t,lip] of [[.076,.03],[.25,-.14],[.278,.05],[.53,.19],[.57,-.13],[.8,.07],[1,0]]){
     row.push([x,h-(h+18.6)*t,grid.s+lip+.089*sin(x*.89+5*t)])
   }
   if(prev)for(let i=1;i<row.length;i++){
     const col=row[i-1][1]<-13.5?0x55716c:i===3||i===6?0x555057:0x9b8270
     stone.face(prev[i-1],row[i-1],row[i],prev[i],col,1.02,.73+.12*sin(x*.83))
   }
   prev=row
 }
}

// Use the same rock grain and baked lighting as the fractured outcrops.
// Keep the exact collision triangles of the slope where they show between
// the individual stacks. Never project flagstones over a vertical surface.
export function exposedBed(stone,a,b,c){
 const [x,y,z]=a
 if(x>44||z< -308||z> -268||max(y,b[1],c[1])-min(y,b[1],c[1])<.98)return false
 const ux=b[0]-x,uy=b[1]-y,uz=b[2]-z,vx=c[0]-x,vy=c[1]-y,vz=c[2]-z
 const nx=uy*vz-uz*vy,nz=ux*vy-uy*vx
 const light=(.53*nx+nz)/Math.hypot(nx,nz)
 const col=max(y,b[1],c[1])< -13.5?0x55716c:light>.58?0xe3ad72:light>.21?0xb89a7a:0x9b8270
 const shade=h=>.87+.09*sin(h*1.13+x*.08)
 stone.tri(a,b,c,col,shade(y),shade(b[1]),shade(c[1]))
 return true
}

// The first two stones shoulder the staircase. Lower, offset beds wrap
// around the tip and step down towards Cracked Cove and the breaking surf.
// Entries are centre x/z, radii, crest height, sideways lean and rotation.
// A null height beds the crest into the changing grade above the cove.
const beds=[
 [-14.27,-268.58,3.3,2.29,4.13,-.13,.72],
 [-11.15,-267.91,2.94,2.24,2.39,.22,2.05],
 [-15.92,-267.55,1.89,1.58,.27,.18,1.04],
 [-24.06,-269.07,2.99,2.55,3.78,-.1,.63],
 [-25.12,-273.34,3.83,4.54,3.46,.47,3.76],
 [-24.13,-277.52,2.59,3.25,1.61,.32,.96],
 [-21.21,-279.6,4.11,3.78,.16,-.74,2.07],
 [-16,-280.56,4.87,3.15,.42,-.7,1.51],
 [-11.48,-278.99,3.93,3.41,1.81,.42,.25],
 [-6.68,-279.37,4.36,3.01,2.31,.12,1.27],
 [-3.17,-281.25,3.22,3.65,.53,.56,3.07],
 [1.08,-284.57,4.51,3.91,-.84,.63,2.76],
 [5.26,-287.45,3.34,3.55,-.18,.5,.46],
 [9.97,-289.38,4.87,3.67,-.9,-.85,4.64],
 [14.73,-289.79,4.43,3.48,null,-.46,2.25],
 [19.37,-288.11,3.91,3.58,null,.41,1.74],
 [23.63,-286.94,4.41,3.19,null,.5,.25],
 [28.68,-285.11,3.64,3.75,null,-.15,1.51],
 [32.85,-285.84,4.03,3.36,null,.4,2.51],
 [37.97,-287.02,3.29,2.78,null,-.12,.9],
 [-29.18,-271.81,3.03,3.83,-5.6,.82,3.2],
 [-27.68,-276.48,2.43,3.09,-3.42,.63,1.68],
 [-23.65,-282.62,3.93,3.12,-6.16,.68,3.88],
 [-18.33,-283.44,5.22,3.17,-7.3,-.4,2.15],
 [-11.37,-282.4,3.78,3.55,-5.7,.2,2.66],
 [-8.41,-283.81,2.59,3.17,-8.06,-.61,.79],
 [-2.68,-284.34,4.62,2.07,-5.74,-.36,3.79],
 [3.78,-290.3,3.44,3.1,-6.14,.63,.39],
 [11.38,-292.57,4.18,3.47,-7.18,-.12,.94],
 [21.63,-290.67,2.79,2.13,-8.89,-.7,1.77],
 [28.46,-288.15,3.13,2.28,-10.71,.57,.25]
]
export function landingRocks(solid,stone={tri(){}},trace=()=>{},grass,benchAt){
 const roll=coastSeed(71205)
 const stack=stoneStacker(stone,trace,roll,solid,{
   cover:(top,angle)=>.43+.18*sin(angle*3)+min(0,top)*.019
 })
 const slope=(X,Z)=>benchAt(X,Z)+.026+.083*sin(2.7*X+.7*Z)
 for(const [i,[x,z,w,d,level,lean,a]] of beds.entries()){
   const h=level??benchAt(x+lean,z)+.05
   const crown=level===null?slope:
     i===3?(X,Z)=>h+min(.045,.102*(X-x))+.041*sin(Z*2):
     i===4?(X,Z)=>h+.04*(X-x)+.088*sin(X*.83+Z)+max(0,Z+271.85)*.102:null
   const rim=stack(x,z,w,d,-17.6,h+17.6,lean,9+i%4,a,stone.tri,roll,false,true,crown)
   if(!grass||h< -6||i%5===1)continue
   // Root plants directly on the slanted cap, using the same triangles as
   // the foot contacts. The most exposed edges carry short trailing ivy.
   const rnd=coastSeed(958733+i*8191),centre=[x+lean,h+.17,z]
   for(let j=0;j<rim.length;j++){
     const A=rim[j],B=rim[(j+1)%rim.length]
     const along=(t,r=1)=>A.map((q,k)=>centre[k]+r*(q+t*(B[k]-q)-centre[k]))
     if(rnd()<.5)continue
     for(let n=0;n<4;n++){
       const [u,v,p]=along(rnd(),rnd(.15,.81))
       grass.tuft(u,v-.091,p,rnd(.55,1),rnd(.29,.58),rnd(-2,2),n===0?8:4,1)
     }
     const dx=B[0]-A[0],dz=B[2]-A[2],width=Math.hypot(dx,dz)
     if(width<1||rnd()<.55)continue
     for(let n=0;n<4;n++){
       const t=.22+n*.151,reach=n===1?rnd(1.45,2.7):rnd(.53,1.62)
       const point=(s,d)=>{
         const [u,v,p]=along(t+s/width)
         const out=.04+.19*max(0,d)
         return [u+dz*out/width,v-d,p-dx*out/width]
       }
       grass.card(point(-.45,.23),point(.45,.23),point(.45,-.26),point(-.45,-.26),8,.017,1)
       for(let v=0;v<reach;v+=.85){
         const d=min(reach,v+1.02)
         grass.card(point(-.24,d),point(.27,d),point(.35,v-.07),point(-.35,v-.07),v?14:12,.018,.95)
       }
     }
   }
 }
}
