// Project the same tram silhouette onto the wall or the gallery paving.
export function stencil(k,x,y,z,size,normal,arrow){
 const prev=k.group('clockPaint')
 const p=([u,v])=>[x+normal*.026,y+v*size,z-normal*u*size]
 const shape=stamp(k,p,0x376367,'shell')
 tram(shape)
 if(arrow)direction(shape)
 k.group(prev)
}

// The bridge runs east (+X). Stretch the design along the walking
// direction so the tram reads upright from the top of the stairs.
export function floorStencil(k,x,y,z,size,paving){
 const prev=k.group('clockPaint')
 const floor=([u,v])=>[x+v*size*1.36,y+.009,z+u*size]
 const ahead=([u,v])=>floor([1.925-v,4.55+(u-2.24)*.85])
 tram(stamp(k,floor,paving,'floor'))
 direction(stamp(k,ahead,paving,'floor'))
 k.group(prev)
}

function stamp(k,project,color,material){
 return (...points)=>{
   const q=points.map(project)
   k.face(q,color,material)
   k.face(q.reverse(),color,material)
 }
}

function tram(shape){
 const stripe=(l,r,b,t)=>shape([l,b],[r,b],[r,t],[l,t])
 stripe(-1.52,1.52,2.97,3.21)
 stripe(-1.52,-1.22,1.76,2.97)
 stripe(1.22,1.52,1.76,2.97)
 stripe(-.085,.085,1.76,2.97)
 stripe(-1.52,1.52,1.43,1.76)
 stripe(-.92,.92,.92,1.43)
 stripe(-1.52,-1.27,1.14,1.43)
 stripe(1.27,1.52,1.14,1.43)
 stripe(-1.27,-.92,.92,1.067)
 stripe(.92,1.27,.92,1.067)
 for(const s of [-1,1]){
   shape([s*1.52,3.21],[s*1.3,3.43],[s*.15,3.43],[s*.15,3.21])
   shape([s*1.52,1.14],[s*1.31,.92],[s*1.27,.92],[s*1.27,1.14])
   shape([s*.75,.79],[s*1.19,.79],[s*1.51,.34],[s*.96,.34])
 }
 stripe(-.14,.14,3.21,3.83)
 stripe(-1.08,1.08,3.71,3.88)
 stripe(-1.64,1.64,0,.19)
}

function direction(shape){
 shape([2.24,1.72],[5.84,1.72],[5.84,2.11],[2.24,2.11])
 shape([4.72,3],[5,3.28],[6.4,1.925],[5.82,1.925])
 shape([5.82,1.925],[6.4,1.925],[5,.57],[4.72,.85])
}
