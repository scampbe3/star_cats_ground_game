import {foreground} from './foreground.js'
import * as T from 'three'
import {crosscut} from './crosscut/index.js'
import {crosscutPlan} from './crosscut/collision.js'
import {dryness,dryCrown,fanScale,weatherTrail} from './highland-foliage.js'
import {fabric} from './fabric.js'
import {patch} from './botany.js'
import {cloudPine} from './cloud-pine.js'
import {station,highlandGround as ground,driveDistance,vergeClearance} from './highland-plan.js'
import {ridgeHouse} from './ridge-house.js'
import {geology,strata,random} from './highland-stone.js'
import {garden,gardenPlan,tendril,blossoms} from './highland-garden.js'
const {sin,cos,PI,max,min,abs,hypot}=Math
// Planting varies in bands. Tall trees shelter the first and last
// traverses, with a low wildflower meadow on the sea-facing shoulder.
const trees=[
 [9,-4.4,8,1],[16,-4.9,11,1],[25,5,7],[31,6.1,6,1],[38,-5,8,1],
 [43,-4.3,13,1],[50,4.4,9,1],[62,-4.3,6],[78,6.05,10],[91,-4.1,8,1],
 [103,-4.7,9,1],[117,4.9,6],[122,6,8,1],[128,-3.5,10,1],[137,5,8],
 [143,-5,10,1],[149,-4.4,12],[157,-3.2,6,1],[168,5.25,11],
 [180,-5,10,1],[187,5.1,8,1],[196,4,6],[215,-4.8,8],[222,5.2,11],
 [230,-3.7,10,1],[235,-5.83,9,1],[240,3.92,7,1],[247,6.1,8,1],
 [255,-4.8,13,1],[263,-5,9],[270,5,7],[284,6.12,8],[301,-4.1,6,1],
 [320,5.8,8],[332,-4.2,9,1],[341,-5,6,1],[345,5.6,7,1],
 [352,-4,9,1],[369,-3.89,11,1],[377,5.72,7,1],[387,-5,8],[398,6.21,6]
]
const stones=[[17,-5,2],[35,5,1.6],[57,-4,2],[72,4.8,1.7],[73,7.4,2.2],[80,-4.81,2.3],
 [110,4.4,2.1],[140,6.6,2.7],[150,5,2.31],[167,-5,2.5],[184,6,2.3],[219,-4.8,1.9],
 [226,4.6,2.15],[258,4.3,1.8],[264,5,2.4],[283,-5.81,2.81],[274,7,1.35],
 [309,-5.5,2.1],[327,4.68,1.51],[369,5.4,2.1],[388,-4.5,1.52],[395,5.6,2.1]]
// An old sea arch left high and dry. The full path stays open below.
const portal=[[369,-601,5.62,5.41,62],[385,-602,4.05,4.83,59.75],[386,-605,3.7,4.2,55]]
function plan(solid){
 ridgeHouse(solid)
 for(const [s,d,h] of trees){
   const {x,z}=station(s,d),y=ground(x,z),r=h*.042
   solid(x-r,x+r,y-.61,y+h*.55,z-r,z+r,{tree:true})
 }
 for(const [s,d,w] of stones){
   const {x,z}=station(s,d),y=ground(x,z)
   solid(x-w*.77,x+w*.77,y-2*w,y+w*.86,z-w*.69,z+w*.69)
 }
 for(const [x,z,w,d,h] of portal)solid(x-w*.84,x+w*.84,31,h,z-d*.89,z+d*.89)
 solid(369,385,55.1,60.14,-605.3,-598.5)
 gardenPlan(solid)
 crosscutPlan(solid)
}
// A tapering trunk supports flat, windswept heads of leaf clusters.
function woodland(k,rnd){
 const {face}=k
 const V=p=>new T.Vector3(...p)
 const bark=[0x482826,0x834c31,0x956443,0x643623,0x915533,0x533125,0x7d4428]
 function wood(points,r){
   const count=5
   let axis=V([0,0,1]),prev
   for(let j=0;j<points.length;j++){
     const dir=V(points[min(points.length-1,j+1)]).sub(V(points[max(0,j-1)])).normalize()
     if(abs(dir.dot(axis))>.974)axis=V([1,0,0])
     const tangent=axis.clone().cross(dir).normalize()
     axis=dir.clone().cross(tangent)
     const t=j/(points.length-1),w=r*(1-.82*t)
     const ring=Array.from({length:count},(_,i)=>{
       const a=i*PI*2/count+.19*j
       return V(points[j]).addScaledVector(tangent,cos(a)*w*rnd(.82,1.14))
         .addScaledVector(axis,sin(a)*w*rnd(.78,1.15)).toArray()
     })
     if(prev)for(let i=0;i<count;i++){
       const n=(i+1)%count
       face([prev[i],prev[n],ring[n],ring[i]],bark[i%bark.length],'iron')
     }
     prev=ring
   }
 }
 function crown(x,y,z,r){
   const base=0x738f35
   const fan=fanScale(x,y,z)
   // Consume the same random sequence even on bare branches. Later
   // rocks and ground cover depend on it.
   const leafFace=(points,color)=>{if(fan>.1)face(points,dryCrown(color,x,z),'iron')}
   // Draw the leaf clusters in towards their twig as the crown thins.
   r*=fan
   for(let i=0;i<6;i++){
     const angle=i*2.4,reach=r*rnd(.14,.91)
     const a=x+reach*cos(angle),b=z+reach*sin(angle),h=y+r*rnd(-.31,.27)
     const w=r*rnd(.41,.68),top=[a+.17*w,h+.49*w,b],bottom=[a,h-.35*w,b]
     const leaf=(v,u,d)=>[a+u*w*cos(v),h+d*w,b+u*w*sin(v)]
     for(let j=0;j<8;j++){
       const t=j*PI/4,v=t+PI/4,P=leaf(t,1,.07*sin(3*t)),Q=leaf(v,1,.07*sin(3*v))
       leafFace([top,Q,P],k.mul(base,rnd(.69,1.53)))
       leafFace([bottom,P,Q],j%3?0x204539:0x364f29)
       leafFace([P,Q,leaf(t+.31,1.12,rnd(.16,.45))],j%3?0x638d2c:0xc5ca43)
       if(j%3===1)leafFace([leaf(t,.62,.22),leaf(v,.81,.11),leaf(t+.42,.94,.51)],j%2?0xd1d94e:0x9dc947)
     }
   }
 }
 return (x,y,z,h,kind,rootGround)=>{
   if(!kind){
     // Pine boughs are quads and their needle fans are triangles.
     const pineFace=(pts,c)=>face(pts,pts.length===3?dryCrown(c,x,z):c,'iron')
     cloudPine({face:pineFace,group(){},rootGround,fanScale},x,y,z,h,Math.round(x*131-z))
     return
   }
   const p=(a,b,c)=>[x+a*h,y+b*h,z+c*h]
   const stem=[p(.01,-.12,.01),p(-.014,.08,-.011),p(.029,.19,.013),p(-.045,.34,.052),
     p(-.053,.4,.051),p(.036,.533,.018),p(.057,.69,-.024),p(.108,.83,.024)]
   wood(stem,h*.094)
   for(let j=0;j<5;j++){
     const a=j*2.4,r=.174
     const q=(t,v,b=0)=>p(r*t*cos(a+b),v,r*t*sin(a+b))
     wood([p(.022,.17,.015),q(.28,.059),q(.58,.038,.31),q(.86,.01,.19),q(1,-.076)],h*.042)
   }
   for(let i=0;i<5;i++){
     const a=i*2.4,r=rnd(.24,.45),b=.38+i*.053+rnd(.0,.047)
     const q=(t,u,s=0)=>p(r*t*cos(a+s),u,r*t*sin(a+s))
     const tip=q(.93,b+.128)
     const curve=[stem[i<=1?3:i<=3?4:5],q(.43,b-.046,.26),q(.61,b+.012,.1),q(.74,b+.019,.11),tip]
     wood(curve,h*.029)
     crown(...tip,h*rnd(.15,.232))
   }
   crown(...(dryness(x,z)>.25?stem[7]:p(.1,.84,.02)),h*.259)
 }
}
// A separate green fern silhouette keeps the cool undergrowth distinct
// from the yellow grasses down on the bluff. All clumps share one atlas.
function maidenhair(){
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=512
 const g=canvas.getContext('2d')
 g.lineCap='round'
 g.beginPath();g.moveTo(128,511);g.lineTo(128,15)
 g.lineWidth=6;g.strokeStyle='#487333';g.stroke()
 for(let j=0;j<20;j++)for(const s of [-1,1]){
   const a=(j+1)/21,y=505-465*a+s*4,w=120*sin(a**.73*PI)**.69
   g.beginPath();g.moveTo(128,y);g.quadraticCurveTo(128+s*w*.53,y-38,128+s*w,y-35)
   g.quadraticCurveTo(128+s*w*.72,y-13,128,y+6)
   const gradient=g.createLinearGradient(128,y,128+s*w,y-18)
   gradient.addColorStop(0,'#36643c');gradient.addColorStop(.48,'#86c641');gradient.addColorStop(1,'#ccef68')
   g.fillStyle=gradient;g.fill();g.lineWidth=1.72;g.strokeStyle='#1c4934';g.stroke()
   g.beginPath();g.moveTo(128,y);g.lineTo(128+w*s*.77,y-29)
   g.strokeStyle='#dbec65';g.lineWidth=1.15;g.stroke()
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide,alphaTest:.42})
}
function fronds(scene,mat,rnd){
 const positions=[],uv=[],colors=[],index=[]
 function fern(x,y,z,h,shade){
   const dry=dryness(x,z)
   for(let j=0;j<13;j++){
     const a=j*2.4+rnd(-.08,.08),v=rnd(.54,1.09)*h
     const droop=dry*dry*(.87+.12*sin(3.7*j+x))
     const lift=v*rnd(.4,.91)*(1-droop),bend=v*rnd(.38,1.15)*(1-.17*droop)
     for(let i=0;i<=4;i++){
       const t=i*.25,n=positions.length/3,d=t*bend,w=.18*v
       const light=(shade?.65:1.05)*(.26+.79*t)
       for(const s of [-1,1]){
         positions.push(x+cos(a)*d+s*w*sin(a),y-.14+t*lift+.34*v*(1-.48*droop)*sin(PI*t)+s*w*.17,z+sin(a)*d-s*w*cos(a))
         uv.push((s+1)*.5,t);colors.push(light,light,light)
       }
       if(i)index.push(n-2,n-1,n,n,n-1,n+1)
     }
   }
 }
 function finish(){
   const geo=new T.BufferGeometry()
   for(const [name,arr,k] of [['position',positions,3],['uv',uv,2],['color',colors,3]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,k))
   geo.setIndex(index)
   const m=new T.Mesh(geo,mat);m.name='Highland · maidenhair beds';m.matrixAutoUpdate=false
   scene.add(m)
   return m
 }
 return {fern,finish}
}
function shadeArch(geo,leaves,tree,rnd){
 const rock=strata(geo,rnd)
 for(const [x,z,w,d,h] of portal)rock(x,z,w,d,31,h,1)
 const span=strata(geo,rnd,{overhang:true})
 span(377,-601.7,9.05,4.51,55.2,61.34,true)
 span(371,-602,5.12,4.81,52.53,60.74,true)
 span(385,-602,4.97,4.13,53.14,59.08,true)
 for(const [x,z,h] of [[372,-601,61.41],[382,-602,61.05]])tree(x,h,z,7.66,0)
 for(const side of [-1,1])for(let j=0;j<9;j++){
   const x=369+j*1.85,z=-601.7+side*3.46*sqrtEdge(x)
   tendril(leaves,x,60.81,z,rnd(1.15,2.7),rnd(4.8,9.5),rnd)
 }
 function sqrtEdge(x){return Math.sqrt(max(.1,1-((x-377)/9)**2))}
}
export function highland(solid,k,ivy,scene){
 if(solid)return plan(solid)
 const geo=geology(scene),material=maidenhair()
 const rnd=random(51352),bands=[],copse=fabric(scene,{})
 // Keep only a few groves in the frustum. Broad crowns, needles and
 // tapered branches all use a single vertex-coloured material per grove.
 const tree=woodland({...copse,face:(a,c)=>copse.face(a,c,'iron')},rnd)
 const rim=geo.bank(),rock=strata(rim,rnd)
 for(const [s,d,h,type] of trees){
   const {x,z}=station(s,d)
   copse.group(String(Math.floor(s/66)))
   // The pine overlooking the receiver straddles a steep ridge.
   foreground(()=>tree(x,ground(x,z),z,h,type,s===78?ground:null))
 }
 for(const [s,d,w] of stones){
   const {x,z}=station(s,d),y=ground(x,z)
   rock(x,z,w,w*.92,y-w*1.7,y+w*.86,true)
 }
 for(let n=0;n<10;n++){
   const leaves=patch(),{fern,finish}=fronds(scene,material,rnd)
   for(let i=0;i<9;i++){
     const a=n*40+2+4.44*i
     if(a<6||a>394)continue
     const {x,z,y,u,v}=station(a,-8.28)
     const rise=rnd(4.56,10.64)
     rock(x,z,3.17,3.02,y-3.36,y+rise,1)
     if(i%3===1)rock(x-.88*v,z+.88*u,2.6,2.41,y-2.1,y+3.3,1)
     if(i%2===0)tendril(leaves,x-v*2.5,y+rise,z+u*2.5,rnd(1.66,3.37),rnd(3.04,5.95),rnd,Math.atan2(v,u))
   }
   for(let i=0;i<2830;i++){
     const a=n*40+rnd(0,40),side=rnd()<.46?-1:1,d=side*(1.2+rnd()**1.19*(side>0?9.71:6.41))
     let {x,z,y:h}=station(a,d),y=ground(x,z)
     if(vergeClearance(x,z)<1.66||x<246&&z> -524||a<4||y<h-2||y>h+5.5)continue
     if(hypot(y-ground(x+.51,z),y-ground(x,z+.51))>.71)continue
     if(a>270&&a<330&&(driveDistance(x,z)<1.58||x>350&&x<364&&z< -687))continue
     // Move the meadow off the old paved landing, tapering the verge
     // toward the first pair of flagstones at the end of the lookout.
     if(x<244.7&&z> -531&&z< -523){
       z=-531.12-abs(d)*.38+max(0,x-241)*.53
       y=ground(x,z)
     }
     const fernWood=n===0||n===3||n===5||n===6||n===8||n===9
     const tall=abs(d)>2.4,leaf=rnd()<(fernWood?.79:.43)
     const size=rnd(.77,1.36)*(tall?1:.62)
     const tex=leaf?rnd()<.64?6:8:Math.floor(rnd(0,5.97))
     // On the last stretch the taller bank breaks into patches of
     // straw. Keep the tuft roots planted while their tips fall.
     const drier=dryness(x,z),flat=drier*drier
     const tile=leaf&&sin(i*17.2+x*.78)>1-1.56*flat?i%6:tex
     leaves.tuft(x,y,z,size*1.27,size*rnd(.48,1.08)*(1-.65*flat),rnd(-2,2),tile,rnd(.92,1.24),ground)
     if(i%113===1&&tall){
       if(fernWood)blossoms(rim,x,y,z,rnd,rnd(.84,1.42))
       else leaves.poppies(x,y,z,size,rnd,ground)
     }
     if(tall&&i%(fernWood?61:147)===0)fern(x,y,z,rnd(1.35,abs(d)>4?3.24:2.12),false)
   }
   if(n===5){
     copse.group('3')
     shadeArch(rim,leaves,tree,rnd)
   }
   const grass=leaves.finish(scene,'Highland · mountain meadow')
   grass.castShadow=false
   bands.push([station(n*40+20),grass,finish()])
 }
 const margin=rim.finish('scattered boulders')
 const house=ridgeHouse(null,k,scene)
 const under=fronds(scene,material,random(51352))
 const animate=garden(scene,geo,under.fern)
 const ferns=under.finish()
 weatherTrail(scene)
 const updateCrosscut=crosscut(scene,geo,k.onLampPower)
 const groves=copse.finish().map(([m,name])=>{
   m.castShadow=true
   m.name='Highland · grove '+name
   return [m,station(33+66*Number(name))]
 })
 return (t,cam,visitor)=>{
   const {x,z}=cam.position
   const dist=hypot(x-294,z+610)
   geo.far.visible=dist<540
   geo.floor.visible=dist<356
   geo.near.visible=margin.visible=dist<241
   for(const [p,grass,fans] of bands)grass.visible=fans.visible=hypot(x-p.x,z-p.z)<118
   for(const [mesh,p] of groves)mesh.visible=hypot(x-p.x,z-p.z)<154
   ferns.visible=hypot(x-202,z+692)<122
   house(t,cam)
   animate(t,x,z)
   updateCrosscut(t,cam,visitor)
 }
}
