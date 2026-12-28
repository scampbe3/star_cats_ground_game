import * as T from 'three'
import {random} from './highland-stone.js'
import {highlandGround} from './highland-plan.js'

const {sin,cos,min,max,PI}=Math
const turn=PI*2
const V=(x,y,z)=>new T.Vector3(x,y,z)
const pigment=(color,light=1)=>new T.Color(color).multiplyScalar(light)

// Fine vertical cracks curl around the limbs with their grain. The very
// light corner is reserved for untextured fruit and the leaf shadow cores.
export function bark(){
 const c=document.createElement('canvas'),r=random(91825)
 c.width=512;c.height=1024
 const g=c.getContext('2d')
 g.scale(2,2)
 g.fillStyle='#eee';g.fillRect(0,0,256,512)
 // Strips follow a shared ripple so the shadow lines flow around knots.
 // Repeat both axes as the grain winds around the trunk.
 const bands=['#ddd1c8','#d6c6bc','#fff2d3','#aec0d2','#74586a','#ecd4b3','#55313e']
 for(let i=0;i<140;i++){
   const x=r(0,256),y=r(0,512),len=r(39,222),width=i<47?r(7,30):r(1.8,5)
   const f=r(.2,.8),col=i<47?bands[i%6]:bands[i%7]
   const ink=r(.54,.86),stroke=r(.25,1.08)
   for(const dx of [-256,0,256])for(const dy of [-512,0]){
     if(y+dy+len<0||x+dx+width+19<0||x+dx>277)continue
     g.beginPath()
     for(let j=0;j<=20;j++){
       const t=j/20,v=y+dy+len*t
       const u=x+dx+10*sin(turn*v/256)+4*sin(turn*v/128+x*.04)+1.9*sin(turn*v/64+x*.23)
       g.lineTo(u,v)
     }
     for(let j=20;j>=0;j--){
       const t=j/20,v=y+dy+len*t
       const u=x+dx+10*sin(turn*v/256)+4*sin(turn*v/128+x*.04)+1.9*sin(turn*v/64+x*.23)
       g.lineTo(u+width*min(t/f,(1-t)/(1-f)),v)
     }
     g.globalAlpha=ink
     g.fillStyle=col;g.fill()
     g.strokeStyle='#431e28';g.lineWidth=stroke;g.stroke()
   }
 }
 g.globalAlpha=1
 for(let i=0;i<660;i++){
   const x=r(0,256),y=r(-170,512),h=r(12,175),w=i<47?r(4,22):r(.25,1.8)
   g.beginPath()
   g.moveTo(x,y)
   g.quadraticCurveTo(x+w+3,y+h*.27,x+.42*w,y+h*.57)
   g.quadraticCurveTo(x-2,y+h*.77,x+w*.65,y+h)
   g.quadraticCurveTo(x-3-w*.51,y+h*.7,x,y+h*.46)
   g.closePath()
   g.fillStyle=i%4===0?'rgba(255,244,208,.47)':'rgba(51,26,46,'+r(.04,.37)+')'
   g.fill()
 }
 g.fillStyle='#fff';g.fillRect(0,0,5,5)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}

// Four sprays of individual folded blades. A spray is rooted at its lower
// edge so only the tips catch the wind. Tints come from the crown below.
function sprays(){
 const c=document.createElement('canvas'),r=random(7294)
 c.width=c.height=768
 const g=c.getContext('2d')
 function blade(x,y,a,l,w){
   g.save()
   g.translate(x,y);g.rotate(a)
   g.beginPath()
   g.moveTo(0,0)
   g.bezierCurveTo(-w,-.28*l,-w*.82,-.63*l,w*.2,-l)
   g.bezierCurveTo(w*.66,-l*.69,w,-l*.3,0,0)
   g.fillStyle=r()<.45?'#e7f7de':'#fffbe3'
   g.fill()
   g.strokeStyle='#374e39';g.lineWidth=2.3;g.stroke()
   g.beginPath();g.moveTo(0,0)
   g.bezierCurveTo(-w,-.28*l,-w*.82,-.63*l,w*.2,-l)
   g.quadraticCurveTo(-w*.3,-l*.55,0,0)
   g.fillStyle='rgba(39,85,66,.39)';g.fill()
   g.beginPath();g.moveTo(0,0)
   g.quadraticCurveTo(-w*.2,-l*.46,w*.13,-l*.88)
   g.strokeStyle='#bfc489';g.lineWidth=2.1;g.stroke()
   g.restore()
 }
 for(let k=0;k<4;k++){
   g.save()
   g.translate(384*(k%2),k>=2?384:0)
   g.beginPath();g.rect(4,4,376,376);g.clip()
   for(const q of [-1,1,0]){
     const u=q*102+r(-18,18),v=q===0?258:r(120,193),bend=r(-22,22)
     const point=t=>[192+u*t+bend*sin(PI*t),372-t*v]
     g.beginPath();g.moveTo(192,372)
     g.quadraticCurveTo(192+.5*u+bend*2,372-.5*v,...point(1))
     g.lineWidth=7;g.strokeStyle='#836840';g.stroke()
     for(let j=0;j<5;j++){
       const t=1-j*.156
       const a=Math.atan2(u+PI*bend*cos(PI*t),v)
       if(!j)blade(...point(t),a,91,30)
       for(const sign of [-1,1]){
         const size=r(60,96)*(q?.88:1)
         blade(...point(t-r(.03,.13)),a+sign*r(.54,1.25),size,size*r(.24,.42))
       }
     }
   }
   g.restore()
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}

export function batch(){
 const points=[],tints=[],tex=[],index=[]
 function vertex(p,c,u=.008,v=.996){
   points.push(p.x,p.y,p.z);tints.push(c.r,c.g,c.b);tex.push(u,v)
   return points.length/3-1
 }
 function join(a,b,c,d){index.push(a,b,c,a,c,d)}
 function finish(scene,name,material){
   const g=new T.BufferGeometry()
   for(const [attr,data,n] of [['position',points,3],['color',tints,3],['uv',tex,2]]){
     g.setAttribute(attr,new T.Float32BufferAttribute(data,n))
   }
   g.setIndex(index)
   const mesh=new T.Mesh(g,material)
   mesh.name='Highland · '+name
   mesh.matrixAutoUpdate=false;mesh.castShadow=true
   scene.add(mesh)
   return mesh
 }
 return {vertex,join,index,finish}
}

// All bends share successive rings. Carry the cross-section along the
// branch so a crook or a nearly vertical root never flips the texture.
export function limb(wood,path,width,sides,steps,tone,twist=.48){
 const curve=new T.CatmullRomCurve3(path)
 const phase=path[0].x+path[0].y
 const seed=curve.getTangent(0)
 let axis=Math.abs(seed.x)<.8?V(1,0,0):V(0,0,1),last,length=0
 const grooved=sides>=9
 for(let j=0;j<=steps;j++){
   const t=j/steps,p=curve.getPoint(t),d=curve.getTangent(t)
   axis.addScaledVector(d,-axis.dot(d)).normalize()
   const y=d.clone().cross(axis)
   if(last)length+=p.distanceTo(last)
   last=p
   const w=t*(width.length-1),k=min(width.length-2,Math.floor(w))
   const radius=width[k]+(width[k+1]-width[k])*(w-k)
   for(let i=0;i<=sides;i++){
     const a=i*turn/sides+t*twist,normal=axis.clone().multiplyScalar(cos(a)).addScaledVector(y,sin(a))
     const flute=sin(5*a-2*t+phase)*.61+.39*sin(9*a+phase+t*.8)
     const sun=max(0,normal.y*.79+normal.x*.49-normal.z*.4)
     const light=(.52+1.23*sun+.32*normal.y)*(1+flute*(grooved?.57:.25))
     const pos=p.clone().addScaledVector(normal,radius*(1+flute*(grooved?.13:.055)))
     const id=wood.vertex(pos,pigment(tone,light),i/sides*(sides>=14?3:1),length/(sides>=14?5:3))
     if(j&&i)wood.join(id-sides-2,id-sides-1,id,id-1)
     // Aerial roots end in open air. Close the last cross-section even
     // on the finest filaments when looking directly up from the pool.
     if(j===steps&&i>1&&i<sides)wood.index.push(id-i,id-1,id)
   }
 }
 return curve
}

function fruit(wood,stem,size){
 const tip=wood.vertex(stem,pigment(0xfcbc42))
 const foot=wood.vertex(stem.clone().addScaledVector(V(0,-1,0),2.44*size),pigment(0x9a3830))
 for(let i=0;i<=6;i++){
   const a=i*turn/6
   const j=wood.vertex(stem.clone().addScaledVector(V(cos(a),-1.25,sin(a)),size),pigment(0xee7031,.76+.38*cos(a)))
   if(i)wood.index.push(tip,j,j-1,foot,j-1,j)
 }
}

function spray(cards,p,a,tilt,size,tint,r){
 const up=V(cos(a)*cos(tilt),sin(tilt),sin(a)*cos(tilt)).multiplyScalar(size)
 const side=V(sin(a),r(-.32,.32),-cos(a)).multiplyScalar(size*r(.46,.7))
 const u=r()<.5?0:.5,v=r()<.5?0:.5
 const tip=p.clone().add(up),base=tint.clone().multiplyScalar(.38)
 cards.join(cards.vertex(p.clone().sub(side),base,u,v),cards.vertex(p.clone().add(side),base,u+.5,v),
   cards.vertex(tip.clone().add(side),tint,u+.5,v+.5),cards.vertex(tip.clone().sub(side),tint,u,v+.5))
}

// Break up each canopy into offset lobes. A dark volume behind the finer
// waving twigs keeps the tree solid when viewed straight up or in profile.
function crown(wood,cards,p,radius,main,r){
 const n=main?6:4
 const phi=r(0,turn),warm=r()
 const deep=warm<.5?0x254729:0x324822,mid=warm<.5?0x579631:0x809d34
 const high=warm<.57?0xb7d53f:0xf3cf48
 for(let j=0;j<n;j++){
   const a=phi+turn*j/(n-1),offset=j?radius*r(.33,.62):0
   const c=p.clone().add(V(cos(a)*offset,radius*(j?r(-.19,.13):.22),sin(a)*offset))
   const w=radius*(j?r(.42,.65):.61)
   const top=wood.vertex(c.clone().add(V(0,w*.48,0)),pigment(mid))
   const bottom=wood.vertex(c.clone().add(V(0,-w*.29,0)),pigment(deep,.47))
   const count=main?9:7
   const ring=[]
   for(let i=0;i<count;i++){
     const b=a+turn*i/count,unit=V(cos(b),r(-.25,.21),sin(b))
     const id=wood.vertex(c.clone().addScaledVector(unit,w*r(.38,.59)),pigment(deep,r(.69,1.2)))
     ring.push(id)
     const color=pigment(mid).lerp(pigment(high),r(.02,.6)).multiplyScalar(r(.84,1.21))
     spray(cards,c.clone().addScaledVector(unit,.3*w),b,r(.05,1.13),w*r(.83,1.28),color,r)
     const shade=pigment(deep).lerp(pigment(mid),r(.08,.76))
     spray(cards,c.clone().addScaledVector(unit,.2*w),b+.3,r(-.84,-.31),w*r(.85,1.2),shade,r)
     // Lower leaves hang past the core, giving a distinct silhouette
     // from the stepping stones directly under each umbel.
     if(i%2===0)spray(cards,c.clone().addScaledVector(unit,-.18*w),b-.09,r(-1.51,-.78),
       w*r(.69,1.05),pigment(deep).lerp(pigment(mid),r(.15,.45)),r)
   }
   for(let i=0;i<count;i++){
     const m=ring[i],k=ring[(i+1)%count]
     wood.index.push(top,k,m,bottom,m,k)
   }
 }
}

function fig(wood,cards,base,leaves,tendril,r){
 const p=(x,y,z)=>base.clone().add(V(x,y,z))
 const grow=(knots,radii,sides=10,color=0x935437)=>
   limb(wood,knots,radii,sides,(knots.length-1)*3,color,1.21)
 const stem=grow([p(0,-1,0),p(0,1,0),p(.38,3.4,.2),p(-.93,6.5,.78),
   p(-1.11,8.3,.88),p(.72,10.6,.16),p(1.37,13.33,-.21),p(.95,15.6,.53),p(-1.7,18.86,.77)],
   [2.1,1.5,1.26,1.28,1.06,.94,.79,.46,.12],23,0x874129)
 // Fluted buttresses stretch over the spring stone and dive below water.
 for(let i=0;i<10;i++){
   const a=i*turn/10,radius=r(3.7,5.2)
   const point=(s,h,t)=>p(cos(a+t)*s,h,sin(a+t)*s)
   const end=point(radius,-1.87,.09)
   const path=grow([stem.getPoint(r(.24,.36)),point(1.1,r(1.42,2.4),.43),
       point(1.8,.62,.18),point(2.86,.07,-.08),point(radius-.65,-.54,.18),end],
     [.21,.63,.5,.32,.21,.05],10,i%3?0x9f5532:0x773723)
   if(i%2)grow([path.getPoint(.36),point(2.38,.28,.24),point(3,.02,.31),point(3.68,-.75,.26)],
     [.23,.19,.12,.035],6)
   // Small epiphytes anchor on the upper face of alternate root forks.
   if(i%3!==1){
     const bud=path.getPoint(.53).add(V(0,.28,0))
     for(let j=0;j<12;j++)spray(cards,bud,j*2.4,r(-.3,1.32),r(.41,.89),
       pigment(j%3?0x629832:0xc7c837,r(.67,1.27)),r)
   }
 }
 // A second trunk wraps around the first, then peels off to the west.
 const side=grow([p(-.7,-.85,-.24),p(-.83,1,-.74),p(.3,3.79,-.73),
   p(.68,6.09,.15),p(-.81,8.06,1.19),p(-3.4,10.13,1.43),p(-4.38,12.29,1.1),p(-4.65,14.27,1.96)],
   [1.14,.75,.65,.77,.82,.65,.45,.21],14,0xa4613a)
 const heads=[[stem.getPoint(1),3.47],[side.getPoint(1),2.28]]
 // Place the big limbs deliberately in the gaps between the shafts.
 const arms=[
   [stem,.39, -3,6.3,-.9, -6.1,7.46,-1.46, -8.41,9.63,-1.24,2.35],
   [side,.42, 2.9,6.1,-1, 5.86,6.25,-1.76, 8.43,7.76,-1.6,2.67],
   [stem,.48, .1,8.23,3.17, 3.33,9.55,4, 5.31,11.24,4.17,2.48],
   [stem,.58, -2,10.24,-1.04, -3.7,10.94,-3.56, -5.03,12.72,-4.47,2.33],
   [side,.76, -5.77,11.3,1.3, -7.91,12.17,1.92, -9.18,13.39,2.5,2.06],
   [stem,.66, 3.74,11.86,-.86, 5.12,12.97,-1.83, 6.92,14.26,-1.45,2.36],
   [stem,.74, .11,14.18,-1.81, -.16,15.66,-3.64, -1.06,16.5,-4.21,2.03],
   [stem,.81, 2.87,15.6,1.12, 3.78,16.39,1.18, 4.28,17.89,.38,2.08],
   [stem,.88, -2.26,16.17,1.81, -4.26,16.91,1.39, -5.16,17.6,.28,1.93]
 ]
 for(const [i,[trunk,t,a,b,c,d,e,f,x,y,z,w]] of arms.entries()){
   const end=p(x,y,z),dir=Math.sign(x)
   const arm=grow([trunk.getPoint(t),p(a,b,c),p(d,e,f),p(x-.43*dir,y-.86,z+.12),end],
     [.55,.45,.25,.14,.056],10)
   heads.push([end,w])
   const q=p(d-.78*dir,e+r(1.25,2.56),f+(i%2?-1:1)*r(1.69,2.71))
   const fork=grow([arm.getPoint(.36),arm.getPoint(.5),q.clone().add(V(.51*dir,-1,.47)),q],[.21,.18,.12,.04],7)
   heads.push([q,r(1.45,2.19)])
   for(let j=0;j<3;j++){
     const joint=j===0?fork:arm
     const here=joint.getPoint(j===1?.73:.62)
     const sign=j===0?-dir:dir
     const sprout=here.clone().add(V(r(.92,1.95)*sign,r(.38,1.17),j===1?.87:-1.08))
     grow([here,here.clone().lerp(sprout,.42).add(V(0,-.15,.13)),sprout],[.123,.086,.028],6)
     crown(wood,cards,sprout,r(.68,1.02),false,r)
   }
   const tip=arm.getPoint(.71)
   tendril(leaves,tip.x,tip.y,tip.z,r(.78,1.6),r(2,5.7),r,.51*i,1.13)
   for(let j=0;j<6;j++){
     const u=arm.getPoint(r(.33,.6))
     u.y-=.21
     fruit(wood,u,r(.115,.175))
     fruit(wood,u.clone().add(V(.16,.07,-.09)),.118)
   }
   // Cable-like aerial roots. Only the lowest two reach the spring.
   for(let j=0;j<(i<5?5:2);j++){
     const start=arm.getPoint(.33+j*.065),h=start.y-base.y
     const length=i<2&&j===2?h+1.1:h*r(.18,.72)
     const points=Array.from({length:8},(_,n)=>{
       const v=n/7
       return start.clone().add(V(v*.31*sin(v*6+j),-length*v,v*.2*cos(v*5+j)))
     })
     limb(wood,points,[.127,.056,.04,.012],5,10,0x975535)
   }
 }
 for(const [pos,w] of heads)crown(wood,cards,pos,w,true,r)
}

function sapling(wood,cards,base,h,r,leaves,tendril){
 const angle=r(0,turn),bend=r(.055,.139),tilt=r(.15,.69)
 const point=(s,y,a)=>base.clone().addScaledVector(V(s*cos(a),y,s*sin(a)),h)
 const trunk=limb(wood,[point(0,-.1,0),point(0,.08,0),point(.027,.31,angle),point(-bend*.31,.53,angle),
    point(bend,.75,angle+tilt),point(.94*bend,.91,angle+tilt*2)],
   [.097*h,.051*h,.043*h,.04*h,.026*h,.009*h],10,13,0x81442f,1.1)
 for(let i=0;i<5;i++){
   const a=angle+turn*i/5
   const q=point(.17,0,a),y=highlandGround(q.x,q.z)
   q.y=min(base.y,y)-.25
   limb(wood,[trunk.getPoint(.25),point(.047,.061,a+.52),point(.104,.019,a),q],
     [.033*h,.031*h,.016*h,.006*h],6,5,0x905136)
 }
 crown(wood,cards,trunk.getPoint(1),h*.178,false,r)
 for(let i=0;i<5;i++){
   const a=angle+i*2.4,reach=r(.27,.43),y=.48+.07*i+r(-.03,.039)
   const end=point(reach,y+.11,a+.31)
   const arm=limb(wood,[trunk.getPoint(.49+.072*i),point(.19,y,a),point(reach*.81,y+.02,a+.17),end],
     [.026*h,.021*h,.012*h,.005*h],6,7,0x945236)
   crown(wood,cards,end,h*r(.117,.18),false,r)
   const shoot=point(reach+.059,y+.064,a-.052)
   limb(wood,[arm.getPoint(.49),arm.getPoint(.69),shoot],[.112,.074,.027],5,4,0x935936)
   for(let j=0;j<9;j++)spray(cards,shoot,j*2.4,r(-.53,1.1),h*r(.062,.138),
     pigment(j%3?0x519036:0xb5bc37),r)
   if(i%2===1){
     const q=point(reach*.71,y+.17,a-.49)
     limb(wood,[arm.getPoint(.39),point(.21,y+.08,a-.31),q],[.119,.084,.035],5,4,0x935936)
     crown(wood,cards,q,h*.118,false,r)
   }
   if(i===2)tendril(leaves,end.x,end.y,end.z,1.13,h*.37,r,a,.91)
 }
}

export function grottoTrees(scene,glade,edgeH,leaves,tendril){
 const wood=batch(),cards=batch()
 for(const [x,z,h] of glade){
   const base=V(x,edgeH(x,z),z),r=random(Math.round(x*1217-z*303))
   if(x===203)fig(wood,cards,base,leaves,tendril,r)
   else sapling(wood,cards,base,h,r,leaves,tendril)
 }
 const clock={value:0}
 const trunks=wood.finish(scene,'spring fig and grove',new T.MeshBasicMaterial({
   map:bark(),side:T.DoubleSide,vertexColors:true
 }))
 const foliage=new T.MeshBasicMaterial({map:sprays(),side:T.DoubleSide,vertexColors:true,alphaTest:.42})
 foliage.customProgramCacheKey=()=>'spring-sprays'
 foliage.onBeforeCompile=shader=>{
   shader.uniforms.springTime=clock
   shader.vertexShader='uniform float springTime; attribute float leafTip;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float wave=sin(position.x*.7+position.z+springTime*1.51);
     transformed.x+=.051*wave*leafTip;
     transformed.y+=.04*cos(position.x*.62+position.y*1.08+springTime*1.12)*leafTip;
   `)
 }
 const leavesMesh=cards.finish(scene,'fig leaves',foliage)
 const tips=new Uint8Array(leavesMesh.geometry.attributes.position.count)
 for(let i=2;i<tips.length;i+=4)tips[i]=tips[i+1]=1
 leavesMesh.geometry.setAttribute('leafTip',new T.BufferAttribute(tips,1))
 leavesMesh.castShadow=false
 return (t,d)=>{
   clock.value=t
   trunks.visible=d<154
   leavesMesh.visible=d<154
 }
}

