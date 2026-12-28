import {softOccluder} from '../shoulder.js'
import * as T from 'three'
import {snag,stump} from './collision.js'
import {random} from '../highland-stone.js'
import {highlandGround as ground,crown} from '../highland-plan.js'
import {batch,limb,bark} from '../grotto-trees.js'
const {abs,sin,cos,hypot,min,max}=Math,fade=T.MathUtils.smoothstep
const floor=(x,z)=>ground(202-x,z-681)-crown+.51
const V=(...a)=>new T.Vector3(...a)
const trees=[snag,stump]
// Broken bark curls back from an uneven rim. The pale inner fracture
// drops to a recessed, dark heart instead of a horizontal sawn cap.
function brokenTrunk(wood,p){
 const split=[.9,.74,.86,.78,1.17,.99,1.46,1.13,1.29,.82,.65,.69,.6,.92,.76,.88,.84,1.08]
 const n=split.length
 const center=wood.vertex(p.clone().add(V(-.12,.49,.06)),new T.Color(0x442a22))
 let last
 for(let i=0;i<=n;i++){
   const a=2*Math.PI*(i%n)/n,h=split[i%n],u=2*i/n
   const flute=.09*sin(5*a)+.07*cos(7*a)
   const tone=.84+.27*cos(a+.68)+flute
   function point(y,r,color,twist,light=1){
     const b=a+twist,d=r*(1+flute)
     const v=V(d*cos(b)-.15*min(1,y*1.5),y,d*sin(b)+.08*y).add(p)
     return wood.vertex(v,new T.Color(color).multiplyScalar(light*tone),u,y*.36)
   }
   const row=[
     point(-.25,1.02,0x503226,-.57),point(.14,.73,0x72412e,-.31),
     point(.47,.55,0x845239,-.13),point(h,.46,0x95644a,.01),
     point(h-.04,.393,0xe0ab70,.01),point(.63+.2*(h-.85),.29,0xba7746,.025,i%5?.97:.52),
     point(.53,.156,0x71412c,.04)
   ]
   if(last){
     for(let j=1;j<row.length;j++)wood.join(last[j-1],row[j-1],row[j],last[j])
     wood.index.push(last.at(-1),row.at(-1),center)
   }
   last=row
 }
}

function snags(base){
 const wood=batch(),r=random(66420)
 // Breaks in the canopy face out to sea. Tapering forks have a shared
 // shoulder and catch the same bands of light as the parent limb.
 function fork(p,dir,length,radius,depth){
   const d=dir.clone().normalize(),side=V(d.z,.28,-d.x).normalize().multiplyScalar(r(-.38,.38))
   const midway=p.clone().addScaledVector(d,.47*length).addScaledVector(side,length*.45)
   midway.y+=length*r(-.11,.08)
   const end=p.clone().addScaledVector(d,length)
   const tip=end.clone().addScaledVector(d,length*.22).addScaledVector(side,-length*.34)
   tip.y+=.11*length
   limb(wood,[p,midway,end,tip],[radius,radius*.69,radius*.36,depth?radius*.27:.008],depth>1?9:6,6,depth?0x95644a:0xa47c5d)
   if(!depth)return
   const s=r()<.5?-1:1
   fork(tip,V(d.x+r(-.41,.41),d.y+r(-.31,.66),d.z+r(-.64,.54)),length*r(.48,.72),radius*.37,depth-1)
   fork(midway,V(d.x*.36+d.z*s+.44*s,d.y*.52+r(.04,.95),d.z*.36-d.x*s+.15),length*r(.49,.82),radius*.47,depth-1)
 }
 function roots(x,z,start,k){
   const soil=floor(x,z)
   for(let j=0;j<8;j++){
     const a=j*.785+r(-.21,.23)
     let h=r(1.7,3.46)*k
     // Pull back tips that would otherwise follow the cliff face down.
     while(h>1&&floor(x+h*cos(a+.29),z+h*sin(a+.29))<soil-.5)h*=.82
     const points=[0,.19,.46,.69,1].map((t,m)=>{
       if(!m)return start
       const u=x+h*t*cos(a+.29*t),v=z+h*t*sin(a+.29*t)
       return V(u,floor(u,v)+(.58*(1-t)**4-.09*t)*k,v)
     })
     limb(wood,points,[.42,.315,.155,.074,.015].map(w=>k*w),9,10,0x76432a,1.4)
   }
 }
 const [x,z]=snag,p=V(x,floor(x,z),z)
 const trunk=[[0,-.25,0],[-.26,.58,-.06],[.09,1.64,.19],[.56,2.58,-.12],[.32,3.58,-.41],[-.47,4.11,-.7],[-.61,5.3,-.51],[-.17,6.02,-.86]].map(v=>V(...v).add(p))
 const stem=limb(wood,trunk,[.89,.55,.4,.37,.29,.21,.165,.075],15,26,0x85543f,2.42)
 roots(x,z,stem.getPoint(.17),1)
 const limbs=[[.37,-1,.23,-.43,1.37],[.43,1,.49,-.31,1.72],[.52,-.31,.42,1,1.26],[.68,-1,.29,-.17,1.4],[.79,.8,.96,-.12,1.17],[.94,-.71,.84,-.65,.8],[1,.4,1,-.32,.77]]
 for(const [t,u,y,v,l] of limbs)fork(stem.getPoint(t),V(u,y,v),l,l*.127,2)
 const branches=[[.28,-.6,.79,.57,.8],[.62,.41,.85,-.63,1.17],[.84,-.9,.41,.05,.77]]
 for(const [t,u,y,v,l] of branches)fork(stem.getPoint(t),V(u,y,v),l,l*.095,2)
 const stub=stem.getPoint(.51),tip=stub.clone().add(V(-.67,.73,.57))
 limb(wood,[stub,tip],[.21,.129],8,3,0x6f4537)
 for(let j=0;j<4;j++)limb(wood,[tip,tip.clone().add(V(-r(.08,.28),r(.14,.49),r(-.09,.26)))],[.086,.005],5,2,0xd8a46c)

 const [sx,sz]=stump,basePoint=V(sx,floor(sx,sz),sz)
 brokenTrunk(wood,basePoint)
 roots(sx,sz,basePoint.clone().add(V(-.11,.28,.04)),.83)
 const mesh=wood.finish(base,'balcony snags',new T.MeshBasicMaterial({map:bark(),vertexColors:true,side:T.DoubleSide}))
 softOccluder(mesh.material)
 mesh.userData.stems=trees
}
const edge=(x,z)=>abs(x-1.5-.073*z-1.4*sin(z*.38))+.56*cos(.94*x+z*.68)+.4*sin(1.27*z-.33*x)
const swath=(x,z)=>.49+.26*sin(.61*x+.61*z)+.25*cos(x*.69-z*.33)+.18*cos(1.47*x-.63*z)
function abrasion(x,z){
  const bank=fade(edge(x,z),1.2,6.4)
  return (bank*.77+.23)*fade(-z,5,17)*min(1,max(.08,swath(x,z)+.14))
}
function groundCover(base){
 const r=random(82719),pos=[],col=[],ix=[]
 const brown=new T.Color(0x94623c),oat=new T.Color(0xe9bd6f),olive=new T.Color(0x999145)
 const c=new T.Color()
 function tuft(x,y,z,angle,fallen,full){
   const T0=angle+r(-.24,.24),d=sin(T0),f=-cos(T0)
   const size=r(.31,.67)*(.88+.29*full)
   const warm=r(.07,.94)
   for(let j=0;j<11;j++){
     const side=r(-.25,.25),along=r(-.21,.21),a=T0+side*1.75+r(-.72,.72)
     const X=x+side*f+along*d,Z=z-side*d+along*f,Y=floor(X,Z)
     if(abs(Y-y)>.19)continue
     const l=size*r(.51,1.37),w=r(.011,.029),h=l*(.14+fallen*.84),bend=l*(1.16-.69*fallen)
     const u=sin(a)*bend,v=-cos(a)*bend,b=pos.length/3
     const F=floor(X+u,Z+v)
     if(abs(F-Y)>.36)continue
     const m=max(Y+.78*h,floor(X+u*.4,Z+v*.4)+.04)
     const tip=max(F+.02,Y+h*r(.53,1.29))
     pos.push(X+w*f,Y-.03,Z-w*d,X-w*f,Y-.03,Z+w*d,
       X+.41*u+w*f*.71,m,Z+.41*v-w*d*.71,X+.41*u-w*f*.71,m,Z+.41*v+w*d*.71,
       X+u,tip,Z+v)
     ix.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)
     c.copy(brown).lerp(oat,warm*r(.33,1)).lerp(olive,full*r(.12,1.03)).multiplyScalar(r(.83,1.31))
     for(const m of [.31,.29,.84,.7,1.27])col.push(c.r*m,c.g*m,c.b*m)
   }
 }
 for(let i=0;i<6150;i++){
   const x=r(-23,23),z=r(-39,-6.2),y=floor(x,z),full=abrasion(x,z)
   if(y<.24||y>1.38||r()>.19+full||edge(x,z)<1.78&&r()<.87)continue
   const standing=r(.0,.27)+full**2*.65
   tuft(x,y,z,Math.atan2(x-1,-z)+.33*sin(.72*z+.39*x),standing,full)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(ix);g.computeVertexNormals()
 const grass=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 grass.receiveShadow=true;grass.name='Storm-flattened grass';base.add(grass)
 // Short scoured lines, loose chips and splinters in little drifts.
 const chips=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial(),1900),tmp=new T.Object3D()
 let n=0
 for(let i=0;i<157;i++){
   const x=r(-18.9,19.2),z=r(-37,6.5)
   if(z> -8&&abs(x)<2.6&&i%3)continue
   const heading=Math.atan2(-x,z)+r(-.81,.81)
   for(let j=0;j<12;j++){
     const u=x+r(-.63,.63)+r(-1.52,1.54)*sin(heading),v=z+r(-.71,.71)+r(-1.88,1.88)*cos(heading)
     const y=floor(u,v)
     if(y<-.54||y>1.53)continue
     const wood=i%3===0||j%5===0,s=wood?r(.009,.031):r(.012,.031)+.083*r()**5
     tmp.position.set(u,y+.009,v);tmp.rotation.set(r(-.054,.054),heading+r(-.83,.83),r(-.31,.31),'YXZ')
     tmp.scale.set(s*1.22,s*.79,wood?s*r(4.7,14.7):s*1.65);tmp.updateMatrix()
     chips.setMatrixAt(n,tmp.matrix);chips.setColorAt(n++,c.setHex(wood?(j%3?0xa16b38:0x513126):0xa18a72).multiplyScalar(r(.41,1.17)))
   }
 }
 chips.count=n;chips.receiveShadow=true;chips.castShadow=true;base.add(chips)
}
export function weather(base,geo){
 const c=new T.Color(),dirt=new T.Color(0x967251),dry=new T.Color(0xada05a),moss=new T.Color(0x778248)
 const {position:p,color:v}=geo.floor.geometry.attributes
 for(let i=0;i<p.count;i++){
   const x=202-p.getX(i),z=p.getZ(i)+681,y=p.getY(i)-crown+.51
   if(z< -42||z>16||abs(x)>28||y<-.84)continue
   const f=abrasion(x,z)
   const scratch=sin(x*4.72+.23*z+sin(.29*z))+cos(.53*x+z*.93)
   c.copy(dirt).lerp(dry,min(1,1.5*f)).lerp(moss,fade(f,.41,.95))
   c.multiplyScalar((.86+.07*scratch+.131*sin(.71*x+.49*z)+.11*cos(x*1.75-z*.37))*(.78+.22*fade(-z,0,13)))
   if(y<.46&&z>-11)c.lerp(new T.Color().fromBufferAttribute(v,i),1-fade(y,.09,.46))
   for(const [tx,tz] of trees){
     const d=hypot(x-tx,z-tz)
     c.multiplyScalar(.55+.45*fade(d,.22,2.86))
   }
   v.setXYZ(i,c.r,c.g,c.b)
 }
 groundCover(base)
 snags(base)
}
