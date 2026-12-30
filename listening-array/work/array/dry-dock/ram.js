import {carriage,pressRail} from './press-rail.js'

const mouth=30.4,pivot=mouth+8.52*.65
// Local +Z points into the bay. Both beds share a single detailed pressure
// head, including the asymmetric witness marks on its spinning lock ring.
function housing(k){
 const {T,armor:m}=k
 const press=new T.Group()
 press.name='Crosscut · engine service press'
 const rotor=new T.Group()
 rotor.name='Crosscut · locking rotor'
 const {poly}=k.toolkit(press,m)
 const {joint,iron,hull,mantle,plate,seal,bronze,trim,edge,light}=m
 let part=press
 const cyl=(a,b,r,metal,n=16)=>part.add(k.cyl(a,b,r,metal,n))
 const drum=(a,b,r,metal,n=24)=>cyl([0,0,a],[0,0,b],r,metal,n)
 const glow=(x,y,z,size)=>part.add(k.glow(x,y,z,0xff8423,size,.5))
 function casing(w,h,cut,back,front,metal){
   poly([[-w,-h+cut],[-w,h-cut],[-w+cut,h],[w-cut,h],
     [w,h-cut],[w,-h+cut],[w-cut,-h],[-w+cut,-h]],front,back,metal,.05)
 }

 // A stepped enclosure under the trolley carries both rod guides.
 casing(3.81,3.35,1.26,-2.98,-2.44,'joint')
 casing(3.89,3.43,1.28,-2.76,-2.53,'hull')
 casing(3.9,3.44,1.28,-2.63,-2.57,'bronze')
 casing(3.66,3.22,1.2,-2.57,-2.28,'iron')
 casing(3.53,3.09,1.16,-2.34,-1.44,'hull')
 casing(3.33,2.86,1.03,-1.55,-1.22,'wine')
 casing(3.02,2.66,1.03,-1.33,-.92,'seal')
 drum(-1,.48,2.43,joint)
 drum(.36,.55,2.48,bronze)
 drum(.54,4.81,1.96,hull)
 for(const d of [.72,1.08,1.44,3.34,3.7,4.06])drum(d,d+.184,2.07,iron)
 drum(1.82,3.16,2.03,seal)
 drum(1.99,3,2.06,m.wine)
 // Thick front yoke and a concentric set of retaining rings, with a
 // narrow luminous gap recessed behind the split locking shoes.
 casing(2.21,2.15,1.16,4.36,5.37,'joint')
 casing(2.12,2.06,1.12,5.31,5.55,'iron')
 casing(2.01,1.98,1.09,5.46,5.73,'hull')
 drum(5.66,6.28,1.94,seal)
 drum(5.81,6.04,1.972,bronze)
 drum(6.01,6.16,1.98,iron)
 drum(6.22,6.41,1.83,light)
 part=rotor
 drum(6.38,6.67,1.89,mantle)
 drum(6.61,7.69,1.64,joint)
 drum(7.16,7.5,1.68,bronze)
 drum(7.56,7.87,1.73,plate)
 drum(7.83,8.06,1.64,seal)
 drum(8,8.21,1.65,trim)
 drum(8.15,8.48,1.61,iron)
 drum(8.46,8.52,1.52,seal)
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a)
   const lock=k.box(1.73*c,1.73*s,6.43,.5,.65,.99,i%3?mantle:bronze)
   lock.rotation.z=a
   rotor.add(lock)
   const at=d=>[1.72*c,1.72*s,d]
   cyl(at(6.9),at(7.02),.133,seal,8)
   cyl(at(7),at(7.065),.084,i%3?iron:light,6)
   if(i<2){
     const marker=k.box(c*1.84,s*1.84,7.18,.28,.27,.89,i?light:m.white)
     marker.rotation.z=a
     rotor.add(marker)
     if(!i)glow(...at(7.65),1.78)
   }
 }
 part=press

 // Side elevation in the press frame. Sweep the red cheek guards over
 // the return rods and leave the polished lengths exposed in the slots.
 const flank=new T.Group()
 flank.rotation.y=-Math.PI/2
 press.add(flank)
 const {poly:sidePanel}=k.toolkit(flank,m)
 for(const sign of [-1,1]){
   const side=(points,x,depth,material,bevel=.034)=>
     sidePanel(points,-sign*x,-sign*(x-depth),material,bevel)
   const guide=(a,b,r,metal)=>cyl([sign*2.62,0,a],[sign*2.62,0,b],r,metal)
   guide(-1.12,4.23,.39,edge)
   guide(-1.22,1.38,.596,hull)
   guide(1.22,1.54,.612,bronze)
   guide(1.51,1.69,.488,iron)
   guide(3.58,4.14,.551,joint)
   guide(3.63,3.78,.572,trim)
   side([[-2.74,-2.17],[-2.74,2.27],[-.54,2.27],[.55,1.27],[.55,-1.19],[-.76,-2.17]],3.43,1.52,'mantle')
   side([[-2.46,-1.9],[-2.46,2.07],[-.67,2.07],[.27,1.12],[.27,-1.04],[-.87,-1.9]],3.49,.1,'joint')
   for(let j=0;j<6;j++){
     const y=j*.426-1.22
     side([[-2.22,y],[-2.22,y+.24],[-.31,y+.47],[-.53,y+.21]],3.56,.11,'iron',.016)
   }
   for(const vertical of [-1,1]){
     const fin=(pts,x,d,metal)=>side(pts.map(([z,y])=>[z,y*vertical]),x,d,metal)
     fin([[-1.35,.71],[-1.35,2.77],[.85,2.77],[3.51,2.03],[5.12,.58],[2.77,.58]],3.17,1.96,'joint')
     fin([[-1.18,1],[-1.18,2.62],[.83,2.62],[3.43,1.91],[4.59,.81],[2.66,.81]],3.24,.12,'plate')
     fin([[-.97,1.15],[-.97,2.47],[.68,2.47],[3.31,1.78],[4.14,.95],[2.5,.95]],3.31,.12,'wine')
     fin([[-.81,1.32],[-.81,1.65],[1.26,2.19],[3.17,1.68],[3.39,1.42]],3.365,.085,'red')
     fin([[-.93,2.53],[.68,2.53],[3.21,1.86],[.6,2.45]],3.37,.17,'trim')
   }
   // A transverse pin ties each moving guide to the front pressure head.
   side([[3.9,-1.21],[3.9,1.26],[4.65,1.61],[6.07,.64],[6.07,-.73],[4.67,-1.63]],2.96,1.49,'hull')
   const pin=(a,b,r,metal)=>cyl([sign*a,0,4.84],[sign*b,0,4.84],r,metal,12)
   pin(2.89,3.11,.92,seal)
   pin(3.08,3.21,.78,bronze)
   pin(3.18,3.28,.63,plate)
   pin(3.26,3.31,.48,joint)
   pin(3.29,3.37,.27,iron)
   side([[.35,1.44],[.59,1.95],[2.28,1.95],[2.05,1.44]],3.424,.16,'seal')
   for(let j=0;j<3;j++){
     const z=.69+j*.455
     side([[z,1.57],[z+.11,1.83],[z+.39,1.83],[z+.28,1.57]],3.451,.064,'light',0)
   }
   glow(3.48*sign,1.7,1.32,2.05)

   // Feed hoses loop under the guide, clear of the service aisle.
   for(let j=0;j<2;j++){
     const x=sign*(2.49-j*.5)
     const hose=new T.CatmullRomCurve3([
       [x,-2.35,-1.66],[x,-2.97,-.24],[x,-3.13+j*.16,1.39],
       [x*.91,-2.9+j*.21,3.48],[x*.72,-1.46,4.82]
     ].map(p=>new T.Vector3(...p)))
     press.add(new T.Mesh(new T.TubeGeometry(hose,20,.167,8,false),seal))
     for(const t of [.16,.74,.94]){
       const point=u=>hose.getPoint(t+u).toArray()
       cyl(point(-.019),point(.019),.216,j===0?bronze:iron,10)
     }
   }
 }
 k.batch(press)
 k.batch(rotor)
 press.add(rotor)
 press.scale.set(.53,.53,.65)
 return press
}

// The overlap is still over 40 cm at full reach. Each sliding stage has
// its own narrow bronze seal and an iron shoulder at its leading edge.
function sleeves(T){
 const chrome=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,
   specular:0xa49476,shininess:34,side:T.DoubleSide})
 return Array.from({length:7},(_,i)=>{
   const r=.727-i*.043
   const profile=[[r,-5.65,0x9a816a],[r,-.135,0xb09879],
     [r+.034,-.12,0x30272d],[r+.034,-.071,0x29262f],
     [r+.036,-.064,0xd49657],[r+.036,-.03,0xd49657],
     [r+.017,0,0x755951],[r-.052,0,0x211b23]]
   const geometry=new T.LatheGeometry(profile.map(([u,d])=>new T.Vector2(u,d)),20)
   geometry.rotateX(Math.PI/2)
   const colors=[]
   for(let n=0;n<=20;n++)for(const [,d,tone] of profile){
     const stripe=(n===4||n===5)&&d<=-.135
     colors.push(...new T.Color(stripe?0x734133:tone).toArray())
   }
   geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   const tube=new T.Mesh(geometry,chrome)
   tube.castShadow=tube.receiveShadow=true
   return tube
 })
}

// The three jaws close on the rim. The pin within them fits either the
// bare engine mount or the splined center of the turbine being delivered.
function chuck(k){
 const {T,armor:m}=k
 const socket=new T.Group(),jaw=new T.Group()
 const ring=(a,b,r,metal)=>socket.add(k.cyl([0,0,a],[0,0,b],r,metal,20))
 ring(-1.04,-.63,.56,m.joint)
 ring(-1.05,-.95,.615,m.trim)
 ring(-.94,-.84,.636,m.iron)
 ring(-.82,-.76,.59,m.light)
 ring(-.75,-.51,.43,m.seal)
 ring(-.56,-.12,.346,m.edge)
 ring(-.16,.04,.264,m.bronze)
 k.batch(socket)
 const {poly}=k.toolkit(jaw,m)
 const profile=(p,d,metal)=>poly(p,d,-d,metal,.012)
 // Make the grip in the axial plane. Rotate each copy around the tool.
 profile([[-.89,-.115],[-.8,.13],[-.56,.155],[-.18,.09],[-.12,-.065],[-.35,-.1]],.116,'plate')
 profile([[-.786,.013],[-.68,.12],[-.36,.078],[-.51,-.035]],.13,'wine')
 profile([[-.79,.069],[-.76,.101],[-.6,.101],[-.64,.069]],.146,'light')
 k.batch(jaw)
 jaw.rotation.y=-Math.PI/2
 const claws=[]
 for(let i=0;i<3;i++){
   const pivot=new T.Group(),claw=jaw.clone()
   pivot.rotation.z=i*Math.PI*2/3
   pivot.add(claw)
   socket.add(pivot)
   claws.push(claw)
 }
 return {socket,claws}
}

export function serviceRam(k){
 const {T}=k
 const body=housing(k),tubes=sleeves(T)
 function build(sign){
   pressRail(k,sign)
   const saddle=new T.Group()
   saddle.name=sign<0?'Crosscut · port carriage':'Crosscut · starboard carriage'
   const lower=carriage(k,saddle)
   k.batch(saddle)
   saddle.userData.moving=true
   saddle.rotation.y=-sign*Math.PI/2
   saddle.position.x=sign*pivot
   k.scene.add(saddle)
   const bed=new T.Group(),press=body.clone()
   const rotor=press.getObjectByName('Crosscut · locking rotor')
   const {socket,claws}=chuck(k)
   const shaft=new T.Group(),legs=tubes.map(t=>t.clone())
   shaft.add(...legs,socket)
   bed.add(press,shaft)
   saddle.add(bed)
   return ({x,y,z,spin,grip})=>{
     saddle.position.z=z
     lower(y)
     bed.position.y=y
     const travel=mouth-sign*x-1.01
     for(let i=0;i<legs.length;i++)legs[i].position.z=pivot-mouth+travel*(i+1)/legs.length
     socket.position.z=pivot-sign*x
     shaft.rotation.z=rotor.rotation.z=spin
     for(const claw of claws)claw.position.y=.72-grip*.118
   }
 }
 const left=build(-1),right=build(1)
 return ({presses})=>{
   left(presses[0]);right(presses[1])
 }
}
