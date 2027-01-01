// The disconnected strip lights share the station's weathered metal batch.
// u spans the lens, v runs from -1 to 1 along it, d is depth off the wall.
export function fixture(k,[x,y,z],mount,length,damage='clouded'){
 const half=length*.5
 const point=(u,v,d)=>{
   const t=half*v
   switch(mount){
     case 'east':return [x+d,y+t,z-u]
     case 'west':return [x-d,y+t,z+u]
     case 'north':return [x-u,y+t,z-d]
     case 'south':return [x+u,y+t,z+d]
     case 'stair':return [x+d,y+u,z+t]
     case 'ceiling':return [x+t,y-d,z-u]
   }
 }
 const box=(u,U,v,V,d,D,c)=>{
   const a=point(u,v,d),b=point(U,V,D)
   k.slab(Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1]),
     Math.min(a[2],b[2]),Math.max(a[2],b[2]),c,'iron')
 }
 const strip=(pts,c,r)=>k.line(pts.map(p=>point(...p)),r,c,'iron',4)
 const panel=(pts,c)=>k.face(pts.map(([u,v])=>point(u,v,.137)),c,'iron')
 const age=Math.sin(4.7*x+3.81*z+y)
 const rim=age<0?0x53615e:0x616961,glass=age<-.35?0x939f99:age<.47?0xa8a798:0x879592
 const well=0x282d2d,rust=0x956143
 box(-.175,.175,-1,1,-.018,.09,rim)
 box(-.13,.13,-.91,.91,.089,.103,well)
 for(const side of [-1,1]){
   const a=side*.149
   box(a-.026,a+.026,damage==='stripped'&&side>0?.32:-.93,.93,.08,.16,rim)
   box(-.18,.18,.93*side-.07,.93*side+.07,.07,.167,0x404b4b)
   box(-.082,.082,.93*side-.028,.93*side+.028,.165,.179,age>0?0x938264:rust)
 }
 if(damage==='stripped'){
   // One edge has peeled away, exposing the ballast and loose leads.
   box(-.085,.085,.32,.87,.101,.136,0x636259)
   strip([[.15,.36,.12],[.169,-.08,.18],[.24,-.31,.29]],rim,.035)
   strip([[-.048,.33,.133],[-.08,.03,.16],[.024,-.31,.21],[-.066,-.57,.19]],rust,.019)
   strip([[.051,.33,.132],[.097,.12,.133],[.031,-.09,.18],[.035,-.2,.21]],0x131b1b,.022)
   return
 }
 if(damage==='shattered'){
   // Two jagged remnants of the cover, with a dark opening between.
   const a=.31+.18*age,b=-.53+.19*age
   for(const [v,s] of [[a,1],[b,-1]]){
     const edge=[[s*-.124,v],[s*-.036,v+s*.13],[s*.014,v-s*.07],[s*.124,v+s*.22]]
     for(let i=0;i<3;i++){
       const [l,r]=[edge[i],edge[i+1]]
       panel([l,r,[r[0],.89*s],[l[0],.89*s]],i===1?0x808985:glass)
     }
     strip(edge.map(([u,t])=>[u,t,.141]),0xb9c0b0,.009)
   }
   box(-.068,-.043,-.85,.83,.104,.121,rust)
   box(.043,.064,-.85,.83,.104,.119,0x505b58)
   return
 }
 box(-.123,.123,-.89,.89,.102,.138,glass)
 box(-.12,-.086,-.89,.89,.138,.141,0x77817d)
 if(damage==='cracked'){
   const v=age*.44
   strip([[-.122,v+.32,.145],[.033,v+.09,.145],[-.035,v,.145],[.123,v-.19,.145]],well,.015)
   strip([[-.035,v,.145],[-.017,v-.16,.145],[-.102,v-.29,.145]],0x4e514b,.011)
 }
}
