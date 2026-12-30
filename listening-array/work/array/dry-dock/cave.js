import {shell} from './shell.js'
import {gateBays,gateHalf,gateHeight,gateSetback,outline,spawnWall} from './plan.js'

export function hangar(k){
 const {T,scene,glow}=k
 const {sin,cos}=Math
 const {hull:steel,dark:char,iron:rim,red,joint:shadow,light:blaze,white:core}=k.armor
 shell(k)
 // Recessed blast doors. The armored plates stand proud of the center seam.
 function door(x,z,rot,s){
  const gate=new T.Group()
  gate.position.set(x,0,z);gate.rotation.y=rot;gate.scale.setScalar(s);scene.add(gate)
  const {poly}=k.toolkit(gate,k.armor)
  const leaf=-gateSetback
  function block(u,y,w,h,front,m,depth=.03){
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,depth),m)
   mesh.position.set(u,y,front-depth/2);gate.add(mesh)
  }
  // Open rings step back through the actual wall cut to the pressure seal.
  // Keep the outside edge inside the face of the mantle.
  const profile=(w,h,c)=>[[-w,-.06],[-w,h-c],[-w+c*.72,h],[w-c*.72,h],[w,h-c],[w,-.06]]
  let outer=[[-gateHalf,-.06],[-gateHalf,gateHeight],[gateHalf,gateHeight],[gateHalf,-.06]]
  function casing(w,h,c,front,back,m){
   const inner=profile(w,h,c)
   poly([...outer,...inner.slice().reverse()],front,back,m,.018)
   outer=inner
  }
  casing(3.14,4.29,1.96,.105,-.23,'hull')
  casing(3.05,4.20,1.91,.063,-.19,rim)
  casing(2.68,3.81,1.74,.031,-.42,'mantle')
  casing(2.57,3.70,1.69,-.16,-.68,'bronze')
  casing(2.33,3.46,1.63,-.31,-.89,steel)
  casing(2.23,3.36,1.59,-.73,leaf-.13,rim)
  casing(2.07,3.19,1.51,-.82,leaf-.19,char)
  poly(profile(2.3,3.42,1.62),leaf-.12,leaf-.31,shadow)
  block(0,.019,4.44,.039,.03,rim,gateSetback+.06)
  for(const sign of [-1,1]){
   const side=points=>points.map(([u,v])=>[u*sign,v])
   poly(side([[.055,.02],[2.04,.02],[2.04,1.73],[1.015,3.13],[.055,3.13]]),leaf-.052,leaf-.16,'gateWine')
   for(const plate of [
    [[.11,.04],[1.98,.04],[1.98,1.13],[.11,.21]],
    [[.11,.32],[1.98,1.25],[1.98,1.64],[1.71,2.04],[.11,1.16]],
    [[.11,1.28],[1.64,2.13],[1.27,2.68],[.11,2.11]],
    [[.11,2.23],[1.2,2.78],[1.0,3.04],[.11,3.04]]
   ])poly(side(plate),leaf,leaf-.066,red,.014)
   block(sign*2.85,.55,.15,.61,.052,char,.06)
   block(sign*2.85,.55,.068,.41,.063,blaze)
  }
  block(0,1.53,.102,3.12,leaf-.014,blaze)
  block(0,1.54,.038,3.1,leaf+.01,core)
  poly([[0,1.05],[-.132,1.27],[-.132,1.85],[0,2.03],[.132,1.85],[.132,1.27]],leaf+.027,leaf,blaze,0)
  block(0,4,1.28,.31,.055,shadow,.12)
  for(const u of [-.35,0,.35])block(u,4,.245,.129,.075,core)
  function at(u,y,w){return [x+s*(u*cos(rot)+w*sin(rot)),y*s,z+s*(w*cos(rot)-u*sin(rot))]}
  glow(...at(0,4,.11),0xff771c,2.25*s,.5)
  for(const h of [.11,1.53,2.46])glow(...at(0,h,leaf+.14),0xff761c,s*(h===2.46?1.8:2.65),h===2.46?.36:.78)
  const fire=new T.PointLight(0xff6419,9*s*s,4.4*s,2)
  fire.position.set(...at(0,.86,leaf+.87));scene.add(fire)
 }
 loadingBay(k)
 for(const gate of Object.values(gateBays))door(...gate)
}

// The side walls converge at slightly different rates. Measure the actual
// span here so both flanks have the same width from the door to the corner.
function loadingBay(k){
 const edges=[]
 for(const [i,[x,z]] of outline.entries()){
   const [u,v]=outline[(i+1)%outline.length]
   if((z>spawnWall)!==(v>spawnWall))edges.push(x+(u-x)*(spawnWall-z)/(v-z))
 }
 const center=(edges[0]+edges[1])*.5,span=Math.abs(edges[1]-edges[0])*.5
 const gate=new k.T.Group()
 gate.name='Crosscut · loading bay door'
 gate.position.set(center,0,spawnWall)
 gate.rotation.y=Math.PI
 k.scene.add(gate)
 const {poly}=k.toolkit(gate,k.armor)
 const face=(points,z,m,d=.13,b=.017)=>poly(points,z,z-d,m,b)
 const strip=(x,y,w,h,z,m)=>face([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z,m,.052,.004)
 // Keep light spill parallel to the door at grazing camera angles.
 const plane=new k.T.PlaneGeometry()
 function halo(u,y,z,color,width,opacity){
   const m=new k.T.MeshBasicMaterial({map:k.flare,color,transparent:true,opacity,
     blending:k.T.AdditiveBlending,depthWrite:false,fog:false})
   const pool=new k.T.Mesh(plane,m)
   pool.scale.set(width,width,1)
   pool.position.set(u,y,z)
   gate.add(pool)
 }
 const half=9.68
 face([[-span,-.5],[-span,11.14],[span,11.14],[span,-.5]],-.32,'dark',1.52)
 // Recut the old swept red and steel panels on the narrow returns.
 const step=(span-half-.78)/2
 for(const s of [-1,1]){
   for(let i=0;i<2;i++){
     const panel=(pts,z,m)=>face(pts.map(([u,v])=>[s*(half+step*(i+u)),v]),z,m)
     panel([[.01,-.05],[.01,10.44],[.99,10.44],[.99,-.05]],-.22,'hull')
     panel([[.01,0],[.01,6.23],[.99,10.44],[.99,0]],-.16,'mantle')
     panel([[.092,2.03],[.092,5.98],[.908,9.51],[.908,7.39]],-.055,'joint')
     panel([[.15,2.72],[.15,5.77],[.855,8.84],[.855,7.51]],.012,i?'hull':'wine')
     panel([[.15,5.81],[.15,5.91],[.855,8.98],[.855,8.87]],.044,i?'iron':'trim')
     const u=s*(half+step*(i+.54))
     strip(u,1.06,1.64,.38,-.112,'seal')
     for(let j=-1;j<=1;j++)strip(u+j*.41,1.06,.29,.135,-.056,'light')
     halo(u,1.06,.03,0xff8126,2,.54)
   }
 }
 // A double sliding pressure seal with stacked, clipped-corner armor.
 const profile=(w,h,c)=>[[-w,-.052],[-w,h-c],[-w+c,h],[w-c,h],[w,h-c],[w,-.052]]
 const rim=(outer,inner,z,m)=>face([...profile(...outer),...profile(...inner).reverse()],z,m,.19)
 face(profile(half,10.42,3.14),-.19,'seal')
 rim([half,10.42,3.14],[9.24,10.14,3.02],-.05,'plate')
 rim([9.24,10.14,3.02],[8.56,9.56,2.7],.16,'hull')
 rim([8.56,9.56,2.7],[8.43,9.44,2.64],.19,'bronze')
 rim([8.43,9.44,2.64],[7.85,8.78,2.47],.095,'mantle')
 rim([7.85,8.78,2.47],[7.67,8.61,2.38],.03,'iron')
 rim([7.67,8.61,2.38],[7.58,8.52,2.32],.046,'trim')
 for(const s of [-1,1]){
   const part=(points,z,m,d)=>face(points.map(([x,y])=>[s*x,y]),z,m,d)
   part([[.09,-.03],[7.58,-.03],[7.58,6.2],[5.26,8.52],[.09,8.52]],-.106,'gateWine')
   part([[.34,.11],[7.46,.11],[7.46,2.13],[5.04,2.13],[2.71,.87],[.34,.87]],-.027,'wine')
   part([[.34,1.02],[2.65,1.02],[5,2.29],[7.46,2.29],[7.46,4.27],[5.01,4.27],[.34,2.71]],-.015,'red')
   part([[.34,2.86],[5,4.42],[7.46,4.42],[7.46,6.13],[6.64,6.96],[4.97,6.96],[.34,5.42]],-.022,'red')
   part([[.34,5.57],[4.96,7.12],[6.48,7.12],[5.2,8.41],[.34,8.41]],-.026,'wine')
   part([[.105,.01],[.26,.01],[.26,8.5],[.105,8.5]],.016,'bronze')
   // A guard by each rail, boxed in from the side with a vertical amber key.
   part([[8.54,.22],[9.33,.22],[9.33,4.22],[9.02,4.54],[8.54,4.54]],.29,'plate',.21)
   part([[8.67,.83],[9.17,.52],[9.17,3.79],[8.67,4.13]],.35,'seal')
   strip(s*8.91,2.41,.13,1.92,.38,'light')
   halo(s*8.91,2.41,.42,0xff801b,2.65,.45)
   for(let j=0;j<4;j++){
     const x=6.55-.53*j
     part([[x,1.12],[x+.27,1.12],[x+.59,1.65],[x+.32,1.65]],.014,'bronze',.051)
   }
 }
 strip(0,4.24,.15,8.49,.014,'light')
 strip(0,4.24,.058,8.49,.037,'white')
 face([[-3.38,10.28],[3.38,10.28],[2.64,9.22],[-2.64,9.22]],.28,'plate',.24)
 face([[-2.7,10.08],[2.7,10.08],[2.29,9.45],[-2.29,9.45]],.33,'seal')
 for(let j=-1;j<=1;j++)strip(j*.97,9.76,.72,.255,.37,'light')
 halo(0,9.76,.42,0xff761c,4.92,.49)
 for(const h of [.18,2.77,5.72,8.21])halo(0,h,.12,0xff741e,4.42,.54)
 k.point(center,2.26,spawnWall-2.27,0xff7527,31,11)
}
