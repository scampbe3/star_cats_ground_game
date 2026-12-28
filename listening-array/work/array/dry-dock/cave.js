import {weatherTexture,rockGrain} from '../coast-air.js'
import {outline} from './plan.js'

// The dry dock is cut through the same stone as the mountain grotto.
export function cave(k){
 const {T,scene,box,glow}=k
 let seed=35909
 const rand=(lo=0,hi=1)=>lo+(hi-lo)*(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 const {sin,cos,max,min}=Math
 const {hull:steel,dark:char,iron:rim,red,joint:shadow,wine:ribInset,light:blaze,white:core,trim}=k.armor
 const white=new T.MeshBasicMaterial({color:0xe4faff,toneMapped:false})
 const stone=new T.MeshStandardMaterial({map:weatherTexture(rand),roughness:.98,metalness:0,flatShading:true,side:T.DoubleSide,vertexColors:true})
 stone.onBeforeCompile=s=>{
  s.fragmentShader=rockGrain+'\n'+s.fragmentShader.replace('#include <map_fragment>',`
    float g=rockGrain(map,vMapUv);
    float ridges=texture2D(map, vMapUv*vec2(.61,.32)).r;
    diffuseColor.rgb*=.45+.55*g+.51*(ridges-.48);
  `)
 }
 const P=[],C=[],U=[]
 function rockFace(a,b,c){
  for(const [x,y,z,u,v,col] of [a,b,c]){
   P.push(x,y,z);U.push(.107*u+.015*v,.091*v-.01*u);C.push(col.r,col.g,col.b)
  }
 }
 // Uneven cross-sections of the excavated vault. Each rim narrows into the crown.
 const arc=[]
 for(let i=0;i<outline.length;i++){
   let a=outline[i],b=outline[(i+1)%outline.length]
   const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/.79)
   for(let j=0;j<n;j++){
    let t=(j+rand(-.12,.12))/n
    arc.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),rand(-.38,.32),rand(.53,1.36)])
   }
 }
 let prev
 for(const [y,kx,kz] of [[-2,.97,.97],[.16,.968,.96],[.88,.987,.98],[3.6,1,1],[6.2,1.012,1.01],[8.1,1.014,1.015],[11.6,1.01,1.002],[13.2,.981,.957],[15.95,.898,.81],[17.35,.83,.695],[18.9,.704,.544],[20.23,.52,.397],[20.82,.23,.24],[21.3,0,0]]){
  const ring=arc.map(([x,z,rib,hue],i)=>{
    const f= Math.sin(i*1.31+y*.25)*.27+rand(-.19,.19)+rib
    const u=x-3.5,v=z-8.45,len=Math.hypot(u,v)
    const X=3.5+u*kx+(u*f-v*.24*sin(i*.41+y*.38))/len*kx
    const Z=8.45+v*kz+(v*f+u*.26*cos(i*.38+y*.29))/len*kz
    const Y=y+(.52*sin(i*.36+y*.32)+rand(-.23,.23))*kx
    const col=new T.Color(0x393745).multiplyScalar((.95+.52*rib)*hue*rand(.77,1.18)*(y<1?.53:y>16?.52:1))
    return [X,Y,Z,i*.77,y,col]
  })
  if(prev)for(let j=0;j<arc.length;j++){
    const h=(j+1)%arc.length,a=prev[j],b=prev[h],c=ring[h],d=ring[j]
    if(rand()>.48){rockFace(a,b,c);rockFace(a,c,d)}
    else {rockFace(a,b,d);rockFace(b,c,d)}
  }
  prev=ring
 }
 // Solid shoulders where the piston and the flanking gate are bored into bedrock.
 function spur(nodes){
  let last
  const N=13,sides=Array.from({length:N},()=>rand(.78,1.15))
  for(const [x,y,z,rx,rz] of nodes){
    const ring=sides.map((p,j)=>{
      const a=j*2*Math.PI/N+.075*sin(y*.38+j*2.5),r=rand(.87,1.14)*p
      return [x+rx*cos(a)*r,y+rand(-.38,.38),z+rz*sin(a)*r,j*.81,y,new T.Color(0x5b5052).multiplyScalar(rand(.55,1.19))]
    })
    if(last)for(let j=0;j<N;j++){
      let a=last[j],b=last[(j+1)%N],c=ring[(j+1)%N],d=ring[j]
      rockFace(a,b,c);rockFace(c,d,a)
    }
    last=ring
  }
 }
 spur([[-21.2,-2,6,3.4,4],[-21.2,.6,6,3,4],[-20.5,4.7,6,2.5,3.6],[-18.8,9,5.7,2.1,3.2],[-17.9,13,5.8,2.6,3.6],[-15.7,16,5.6,3.1,4.1],[-10,20.7,4.5,4,4.7],[-7,22.5,5.5,.1,.1]])
 spur([[28.3,-1.1,3,2.9,3.2],[28.3,1,3,2.8,3],[28.9,4.7,3,2.55,2.9],[29,9.5,4,1.6,2.7],[28.7,12.7,4,1.7,3],[26.2,15.6,4,2.2,3],[21.1,19.75,4,3,4.4],[16,21.6,5.4,.1,.1]])
 spur([[-20.5,-1.8,2.7,2.45,2.5],[-20.5,1,3.7,2,2.3],[-19.26,4,4.6,2.7,2.15],[-18.3,8,4.9,2.45,1.97],[-17.41,11.3,4.8,2.88,2.21],[-15.37,14.5,4.4,3.1,3.5],[-12.35,16.8,3.8,3.3,4],[-7.9,19.3,4.55,4.2,4.7],[-5,23,5,.15,.15]])
 for(let i=0;i<9;i++){
   const x=26.18+i*.4
   spur([[x,-1,2,1,1],[x,1.3,2,.7,1],[x+.55,4.8,1.4,.67,.88],[x+1.85,7.7,1.33,.69,1.14],[x+2.31,13.15,1.8,.74,1.6],[x+1.1,15.2,2,.74,1.93],[x-2,18,2,.76,1.2],[x-6,20.55,4.5,.17,.18]])
 }
 const geo=new T.BufferGeometry()
 for(const [name,data,d] of [['position',P,3],['uv',U],['color',C,3]])geo.setAttribute(name,new T.Float32BufferAttribute(data,d||2))
 geo.computeVertexNormals()
 const shell=new T.Mesh(geo,stone);shell.receiveShadow=true;shell.name='Crosscut • bedrock';scene.add(shell)
 // Faceted arch voussoirs. Section axes follow each bend so the inner lip runs continuously along a rib.
 function ribbon(poly,w,d,m,dx=0,dy=0,depth=0){
   const p=[],uv=[]
   const axis=new T.Vector3(1,0,0)
   const rings=poly.map((v,i)=>{
    let c=new T.Vector3(...v),t=new T.Vector3(...poly[min(i+1,poly.length-1)]).sub(new T.Vector3(...poly[max(0,i-1)])).normalize()
    const n=axis.clone().cross(t).normalize(),b=t.clone().cross(n).normalize()
    return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,h])=>c.clone().addScaledVector(n,depth+h*d/2).addScaledVector(b,dx+s*w/2).add(new T.Vector3(0,dy,0)).toArray())
   })
   for(let i=1;i<rings.length;i++){
    const len=new T.Vector3(...poly[i]).distanceTo(new T.Vector3(...poly[i-1]))
    for(let j=0;j<4;j++){
      const h=(j+1)%4,a=rings[i-1][j],b=rings[i-1][h],c=rings[i][h],e=rings[i][j]
      p.push(...a,...b,...c,...c,...e,...a)
      uv.push(0,0,.6,0,.6,len/5,.6,len/5,0,len/5,0,0)
    }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.computeVertexNormals();k.add(g,m).castShadow=false
 }
 const ribs=[
 [[-18,-.5,-2.8],[-18.5,5,-2.68],[-17.6,9.2,-2.32],[-15.1,13.5,-1.6],[-11.9,16.7,1.5],[-7.21,18.3,6.5],[-6,18.8,12.3]],
 [[-3.94,-1,-9.3],[-3.9,6.8,-9.32],[-3.2,10.8,-8.55],[-1.5,15.5,-5.25],[1.85,17.9,1.15],[2.6,18.97,8.5],[3.7,19.48,14.4]],
 [[6.8,-1,-9.46],[6.77,7,-9.45],[7.14,10.8,-8.68],[8.7,15.3,-5.11],[10.62,18.05,.85],[10.97,18.8,9.6],[10.65,19.31,13.7]],
 [[17.15,-1,-4.06],[17.04,4.15,-4.16],[17.2,10.33,-3.59],[18.02,13.54,-2.42],[19.2,15.49,-.88],[20.68,17.7,2.1],[21.2,18.55,7.5],[17,19.24,13]]
 ]
 for(const spine of ribs){
   ribbon(spine,2.53,1.51,char)
   ribbon(spine,1.89,.29,steel,0,0,.78)
   ribbon(spine.slice(2),.80,.155,ribInset,0,0,.985)
   for(const side of [-1,1]){
    ribbon(spine,.29,1.76,shadow,side*1.22,0,.14)
    ribbon(spine,.15,.107,rim,side*1.05,0,1.02)
    ribbon(spine,.043,.075,trim,side*.49,0,1.038)
   }
 }
 for(const [x,y,z] of k.fixtures){
  const arch=[[x-3.25,18.8,-6.8],[x-1.98,y+2.15,-2.1],[x,y+1.45,z],[x+1.4,y+2.3,z+3.5],[x+2.8,21.2,11.5]]
  ribbon(arch,5.18,1.61,char)
  ribbon(arch,4.01,.26,steel,0,0,.82)
  for(let s of [-1,1])ribbon(arch,.32,.48,rim,s*2.14,0,.74)
  box(x,y+1.2,z,4.15,1.7,2.69,char)
  box(x,y+.34,z,3.86,.55,2.2,rim)
  box(x,y+.13,z,3.67,.21,2.03,shadow)
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
    box(x+(i-2)*.655,y,z+(j-.5)*.84,.566,.068,.70,white)
  }
  glow(x,y-.15,z,0x81caff,5.85,.38)
 }
 // Recessed blast doors. The armored plates stand proud of the center seam.
 function door(x,z,rot,s){
  const gate=new T.Group()
  gate.position.set(x,0,z);gate.rotation.y=rot;gate.scale.setScalar(s);scene.add(gate)
  function slab(poly,depth,front,m,b=.022){
    const shape=new T.Shape(poly.map(([u,v])=>new T.Vector2(u,v)))
    const piece=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:b>0,bevelSegments:1,bevelSize:b,bevelThickness:b})
    const mesh=new T.Mesh(piece,m);mesh.position.z=front-depth;mesh.receiveShadow=true;gate.add(mesh)
  }
  function block(u,y,w,h,front,m,depth=.03){
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,depth),m)
   mesh.position.set(u,y,front-depth/2);gate.add(mesh)
  }
  function casing(w,h,c,depth,front,m,b=.045){
   slab([[-w,-.08],[-w,h-c],[-w+c*.72,h],[w-c*.72,h],[w,h-c],[w,-.08]],depth,front,m,b)
  }
  casing(3.33,4.46,2,4,-.1,char,.08)
  casing(3.18,4.29,1.96,.39,.06,rim)
  casing(3.09,4.21,1.91,.2,.14,steel)
  casing(2.75,3.88,1.74,.16,.22,shadow)
  casing(2.5,3.58,1.7,.18,.26,rim)
  casing(2.4,3.48,1.64,.16,.32,char)
  casing(2.16,3.25,1.56,.09,.36,shadow)
  for(const sign of [-1,1]){
   const side=points=>points.map(([u,v])=>[u*sign,v])
   slab(side([[.055,.02],[2.04,.02],[2.04,1.73],[1.015,3.13],[.055,3.13]]),.07,.4,k.armor.gateWine)
   for(const plate of [
    [[.11,.04],[1.98,.04],[1.98,1.13],[.11,.21]],
    [[.11,.32],[1.98,1.25],[1.98,1.64],[1.71,2.04],[.11,1.16]],
    [[.11,1.28],[1.64,2.13],[1.27,2.68],[.11,2.11]],
    [[.11,2.23],[1.2,2.78],[1.0,3.04],[.11,3.04]]
   ])slab(side(plate),.046,.462,red)
   for(let j=0;j<2;j++)block(sign*2.94,.35+j*1.17,.41,.15,.27,char,.32)
   block(sign*2.83,.42,.07,.24,.3,blaze)
  }
  block(0,1.53,.102,3.12,.443,blaze)
  block(0,1.54,.038,3.1,.47,core)
  slab([[0,1.05],[-.132,1.27],[-.132,1.85],[0,2.03],[.132,1.85],[.132,1.27]],.023,.49,blaze,0)
  block(0,3.83,1.28,.39,.38,shadow,.27)
  for(const u of [-.35,0,.35])block(u,3.83,.245,.129,.398,core)
  function at(u,y,w){return [x+s*(u*cos(rot)+w*sin(rot)),y*s,z+s*(w*cos(rot)-u*sin(rot))]}
  glow(...at(0,3.835,.43),0xff771c,2.25*s,.5)
  for(const h of [.11,1.53,2.46])glow(...at(0,h,.63),0xff761c,s*(h===2.46?1.8:2.65),h===2.46?.36:.78)
  const fire=new T.PointLight(0xff6419,9*s*s,4.4*s,2)
  fire.position.set(...at(0,.86,1.23));scene.add(fire)
 }
 // Inset buttresses around the side aisles. Keep the stone visible above them.
 for(const i of [3,4,5,6,10,11,12,13,15,16,17,18]){
   const [ax,az]=outline[i],[bx,bz]=outline[i+1]
   const wall=new T.Group(),len=Math.hypot(bx-ax,bz-az)
   const nx=(az-bz)/len,nz=(bx-ax)/len
   wall.position.set(ax,0,az);wall.rotation.y=-Math.atan2(bz-az,bx-ax);scene.add(wall)
   const {poly}=k.toolkit(wall,k.armor)
   const start=i===15?len-6:0,end=i===13?6:len
   const w=end-start
   const panel=(pts,front,back,m,bevel=.025)=>poly(pts.map(([u,y])=>[start+w*u,y]),front,back,m,bevel)
   panel([[-.05,-.13],[-.05,3.48],[.79,3.24],[1.06,2.48],[1.06,-.13]],.64,-.66,'hull')
   panel([[-.01,1.03],[-.01,3.1],[.92,2.82],[1.01,2.07],[1.01,1.29]],.79,.62,'joint')
   panel([[.03,1.31],[.23,2.92],[.89,2.71],[.98,2.05],[.81,1.58]],.84,.76,'wine')
   panel([[.068,1.44],[.26,2.9],[.49,2.82],[.3,2.55]],.88,.829,'red')
   panel([[-.02,3.24],[-.02,3.45],[.84,3.16],[1.01,2.67],[.82,2.95]],.93,.59,'plate')
   panel([[-.01,3.23],[-.01,3.26],[.8,2.966],[.78,2.93]],.94,.9,'trim',.006)
   panel([[0,-.08],[0,.64],[.61,.86],[.76,1.19],[1.01,1.24],[1.01,-.08]],.87,.61,'mantle')
   for(let j=0;j<3;j++){
     const x=end-.32-j*.233
     poly([[x-.16,.67],[x,.67],[x+.04,.77],[x-.12,.77]],.909,.886,'light',0)
   }
   const t=end-.57
   glow(ax+t*nz+nx,.71,az-t*nx+nz,0xff932d,1.94,.45)
 }
 // A blind armored wall behind the starting apron, clear of the preview camera.
 if(k.playable){
   const bulkhead=new T.Group()
   bulkhead.position.set(0,0,28.17);bulkhead.rotation.y=Math.PI;scene.add(bulkhead)
   const {poly}=k.toolkit(bulkhead,k.armor)
   poly([[-13,-.5],[-13,18],[13,18],[13,-.5]],0,-1.52,'dark')
   for(const side of [-1,1]){
     const face=(pts,z,material)=>poly(pts.map(([x,y])=>[x*side,y]),z,z-.14,material,.021)
     for(let i=0;i<3;i++){
       const x=i*4.2
       face([[x+.09,0],[x+.09,6],[x+4.18,11],[x+4.18,0]],.08,'mantle')
       face([[x+.38,2.1],[x+.38,5.9],[x+3.94,10.22],[x+3.94,7.81]],.19,'joint')
       face([[x+.52,2.74],[x+.52,5.81],[x+3.8,9.82],[x+3.8,7.99]],.26,'wine')
       face([[x+.5,5.83],[x+.5,5.91],[x+3.84,9.99],[x+3.84,9.91]],.29,'trim')
       for(let n=0;n<3;n++){
         const l=x+2.6+n*.37
         face([[l,1],[l+.27,1],[l+.34,1.12],[l+.06,1.12]],.23,'light')
       }
       glow(side*(x+3.12),1,27.76,0xff8126,2,.52)
     }
   }
   k.point(0,3.4,24.5,0xffb074,23,12)
 }
 door(-.34,-5.93,0,.87)
 door(22.23,.08,-.41,1.24)
}
