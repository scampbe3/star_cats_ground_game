const {sin,cos,PI,max,min,hypot}=Math
const deck=-12.8
// Thin fans of crushed aggregate along the apron. Leave the drain,
// the lift footprint and the approach to the bottom step exposed.
// Centre, radii, skew in X, maximum rise, phase of the broken perimeter.
const fans=[
 [-195.64,-226.77,1.75,1.04,.46,.081,1.4],
 [-195.07,-225.45,1.12,1.69,.34,.063,.33],
 [-195.42,-219.83,1.91,2.34,-.41,.092,3.1],
 [-197.24,-218.46,1.43,1.09,.48,.058,2.46],
 [-195.46,-217.6,1.28,1.28,.24,.062,1.9],
 [-196.01,-211.53,1.57,1.25,-.57,.076,4.7],
 [-194.42,-210.98,1.14,1.48,.45,.052,.63]
]
function rim(a,p){
 return .91+.103*sin(a*3+p)+.071*cos(a*5-p)+.046*sin(a*8+2*p)
}
function crown(r){
 const t=min(1,max(0,(r-.19)/.81))
 return 1-t*t*(3-2*t)
}
// Rose follows the shallow bulk of the rubble. Individual splinters and
// exposed stone lips are small enough to remain detail on this surface.
function height(x,z){
 let h=0
 for(const [X,Z,w,d,skew,rise,p] of fans){
   const v=(z-Z)/d,u=(x-X-v*skew)/w
   if(u*u+v*v>1.3)continue
   h=max(h,rise*crown(hypot(u,v)/rim(Math.atan2(v,u),p)))
 }
 return deck+h
}

export function dockRubble(solid,k){
 solid?.(-199.4,-193,deck-.08,deck+.092,-228.26,-209,{step:true,incline:height})
 if(!k)return
 const {face,mul,line}=k
 let seed=48137
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const grey=[0xa29b91,0xb6ac9e,0xa8a3a0,0x87838a,0x908886,0x736e70,0xafa9a8]
 function chip(x,z,r,angle,slab=false){
   if(x-r< -199.82||x+r> -193.35||z+r> -208.36||z-r< -228.66)return
   if(Math.abs(x+197.14)<.68+r&&Math.abs(z+223.8)<1.84+r)return
   const n=slab?6:r>.14?5:4
   const c=cos(angle),s=sin(angle),width=r*(.37+.46*rnd())
   const h=height(x,z),lift=slab?.044:.014+min(.043,r*.17)*rnd()
   const top=[],base=[]
   for(let i=0;i<n;i++){
     const a=(i+rnd()*.33)*2*PI/n
     const u=cos(a)*(.73+.33*rnd()),v=sin(a)*(.82+.28*rnd())
     const dx=r*u*c-width*v*s,dz=r*u*s+width*v*c
     base.push([x+dx,deck-.018,z+dz])
     top.push([x+dx*.85,h+lift*(1+.42*u-.36*v),z+dz*.85])
   }
   const color=grey[Math.floor(rnd()*grey.length)]
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     face([base[i],top[i],top[j],base[j]],mul(color,.39+.32*rnd()),'wall')
   }
   face(top.slice().reverse(),color,slab?'floor':'wall')
   if(slab){
     const mid=[x,h+lift+.006,z]
     const a=top[1],b=top[4]
     line([a,mid,[x-.1*s,mid[1]+.007,z+.1*c],b],.012,0x514848)
   }
 }
 for(const [x,z,w,d,skew,rise,p] of fans){
   const at=(a,t)=>{
     const v=sin(a)*t
     return [x+w*cos(a)*t+v*skew,z+d*v]
   }
   // Fine stone dust exposed between plates, fading beneath the dock
   // before the loose chips at the edge.
   const ring=[]
   for(let j=0;j<23;j++){
     const a=j*2*PI/23
     ring.push([.26,.61,.94].map(r=>{
       const [u,v]=at(a,r*rim(a,p))
       return [u,deck+rise*crown(r)-.009-rnd()*.016,v]
     }))
   }
   for(let j=0;j<ring.length;j++){
     const a=ring[j],b=ring[(j+1)%ring.length]
     face([[x,deck+rise-.008,z],b[0],a[0]],0x6e6562,'wall')
     for(let i=0;i<2;i++)face([a[i],b[i],b[i+1],a[i+1]],mul(0x776e68,.77+.22*rnd()),'wall')
   }
   const count=Math.round(w*d*45)
   for(let i=0;i<count;i++){
     const a=i*2.4+p,t=Math.sqrt(rnd())*(i%4?1.02:1.55)
     const [u,v]=at(a,t*rim(a,p))
     const r=(.056+rnd()**2*.32)*(1.12-.43*t)
     chip(u,v,r,2*PI*rnd())
   }
 }
 for(const args of [[-196.07,-226.58,.66,.36],[-194.95,-225.28,.52,-.37],
      [-195.15,-220.21,.73,.14],[-196.13,-219.41,.64,-.52],[-197.44,-218.31,.51,.7],
      [-195.52,-217.36,.46,.38],[-196.36,-211.64,.57,-.4],[-194.47,-211.12,.53,.24]]){
   chip(...args,true)
 }
}
