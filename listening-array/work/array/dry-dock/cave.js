import {shell} from './shell.js'
import {rearGate,sideGate,expansion,wallX,spawnWall} from './plan.js'

export function hangar(k){
 const {T,scene,glow}=k
 const {sin,cos}=Math
 const {hull:steel,dark:char,iron:rim,red,joint:shadow,light:blaze,white:core}=k.armor
 shell(k)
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
  casing(3.33,4.46,2,4*expansion,-.1,char,.08)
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
 // The inspection apron terminates in a blind bulkhead.
 {
   const bulkhead=new T.Group()
   bulkhead.position.set(0,0,spawnWall+.37);bulkhead.rotation.y=Math.PI;bulkhead.scale.x=expansion;scene.add(bulkhead)
   const {poly}=k.toolkit(bulkhead,k.armor)
   poly([[-13,-.5],[-13,18],[13,18],[13,-.5]],0,-1.52,'dark')
   for(const side of [-1,1]){
     const face=(pts,z,material)=>poly(pts.map(([x,y])=>[x*side,y]),z,z-.14,material,.021)
     for(let i=0;i<3;i++){
       const x=i*4.2
       face([[x+.09,0],[x+.09,6],[x+4.18,11],[x+4.18,0]],.08,'mantle')
       face([[x+.38,2.1],[x+.38,5.9],[x+3.94,10.22],[x+3.94,7.81]],.19,'joint')
       face([[x+.52,2.74],[x+.52,5.81],[x+3.8,9.82],[x+3.8,7.99]],.26,i===0?'wine':'hull')
       face([[x+.5,5.83],[x+.5,5.91],[x+3.84,9.99],[x+3.84,9.91]],.29,i===0?'trim':'iron')
       for(let n=0;n<3;n++){
         const l=x+2.6+n*.37
         face([[l,1],[l+.27,1],[l+.34,1.12],[l+.06,1.12]],.23,'light')
       }
       glow(side*wallX(x+3.12),1,spawnWall-.04,0xff8126,2,.52)
     }
   }
   k.point(0,3.4,spawnWall-3.3,0xffb074,23,12)
 }
 door(...rearGate)
 door(...sideGate)
}
