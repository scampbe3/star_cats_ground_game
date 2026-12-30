import {foreground} from './foreground.js'
import {Vector3,Mesh,MeshBasicMaterial,CanvasTexture,Float32BufferAttribute,BufferGeometry,DoubleSide,SRGBColorSpace,Color} from 'three'

let foliage
// One mipmapped spray atlas for the whole district. Each branch has
// individually folded palmate leaves, red petioles and an amber midrib.
function spray(){
 if(foliage)return foliage
 let seed=444
 const rnd=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const el=document.createElement('canvas')
 el.width=el.height=512
 const c=el.getContext('2d')
 function leaf(x,y,a,s){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
   c.beginPath();c.moveTo(0,0)
   const col=rnd()>.55?'#ff5844':'#df3434'
   const g=c.createLinearGradient(-26,0,26,2)
   g.addColorStop(0,'#b8283d');g.addColorStop(.45,'#d62d32');g.addColorStop(.51,col);g.addColorStop(1,'#ff9966')
   for(let i=-3;i<=3;i++){
     const angle=i*.635
     c.save();c.rotate(angle)
     const h=65-Math.abs(i)*10
     c.bezierCurveTo(-7,-.15*h,-14,-.35*h,0,-h)
     c.bezierCurveTo(4,-.78*h,13,-.38*h,0,0)
     c.restore()
   }
   c.fillStyle=g;c.fill()
   c.beginPath();c.moveTo(0,4);c.lineTo(0,-42)
   c.strokeStyle='#ff9060';c.lineWidth=1.4;c.stroke()
   c.restore()
 }
 for(let i=-3;i<=3;i++){
   const tx=256+i*67,ty=60+Math.abs(i)*42
   c.strokeStyle='#902034';c.lineWidth=4
   c.beginPath();c.moveTo(256,510);c.quadraticCurveTo(tx*.6+103,327,tx,ty);c.stroke()
   for(let j=0;j<=7;j++){
     const k=j/7
     const x=256*(1-k)+tx*k,y=493+(ty-493)*k
     const a=i*.3+(j%2?-.81:.71)*rnd(.52,1)
     leaf(x,y,a,rnd(.63,1.12)*(j===7?.76:1))
   }
 }
 const map=new CanvasTexture(el);map.colorSpace=SRGBColorSpace
 map.anisotropy=2
 foliage=new MeshBasicMaterial({map,alphaTest:.36,side:DoubleSide,vertexColors:true})
 return foliage
}


// Spreading, wind-trained maple with serpentine bark, fluted roots and
// layered ruffled pads. Uses the caller's current static visibility group.
export function maple(kit,x,y,z,h,seed=75){
 return foreground(()=>grow(kit,x,y,z,h,seed))
}
function grow(kit,x,y,z,h,seed){
 const {cos,sin,PI}=Math,tau=PI*2
 const rnd=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const v=(...p)=>new Vector3(...p)
 const map=p=>[x+h*p.x,y+h*p.y,z+h*p.z]
 const face=(q,c,m='wall')=>kit.face(q.map(map),c,m)
 const bark=[0x422831,0xba7547,0x6e4b32,0x4d2b27,0x875939,0x785637,0xb78764,0x4c3330,0x744125,0x946d45,0x493126,0x99573d]
 const soil=p=>kit.rootGround?Math.min(0,kit.rootGround(x+p.x*h,z+p.z*h)-y)/h:0
 function wood(path,radii,n,trunk=false){
   let before,axis=v(0,0,1)
   for(let i=0;i<path.length;i++){
     const dir=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize()
     if(Math.abs(dir.dot(axis))>.97)axis=v(0,1,0)
     const u=dir.clone().cross(axis).normalize()
     axis=u.clone().cross(dir)
     const ring=[]
     for(let j=0;j<n;j++){
       const a=j*tau/n+i*.41,r=radii[i]*rnd(.75,1.13)*.88
       const point=path[i].clone().addScaledVector(axis,r*cos(a)).addScaledVector(u,r*sin(a))
       // Keep the open bottom of the trunk buried on the downhill side.
       if(trunk&&i===0)point.y+=soil(point)
       ring.push(point)
     }
     if(before)for(let j=0;j<n;j++){
       const k=(j+1)%n
       face([before[j],before[k],ring[k],ring[j]],bark[j])
     }
     before=ring
   }
 }
 const path=[[0,-.038,0],[0,.038,.014],[.045,.144,.032],[.013,.228,.076],[.015,.295,.148],[-.016,.389,.181],[-.042,.47,.164],[.002,.515,.241],[.032,.536,.316],[.042,.65,.34],[.069,.674,.394],[.072,.802,.388],[.084,.905,.444]].map(p=>v(...p))
 wood(path,[.15,.103,.072,.064,.058,.048,.046,.041,.032,.03,.024,.021,.006],12,true)
 for(let j=0;j<11;j++){
   const a=tau*j/11
   const p=(r,rise,b=0)=>{
     const tip=v(cos(a+b)*r,rise,sin(a+b)*r)
     tip.y+=soil(tip)*Math.min(1,r/.14)
     return tip
   }
   // The trunk leans away from the planting point. Bury each root's
   // open first ring in the actual trunk section above the flare.
   wood([path[2],p(.082,.059,.16),p(.142,.029,-.07),p(rnd(.18,.29),-.004,.22),p(rnd(.28,.355),-.026,.32)],[.038,.038,.024,.014,.003],5)
 }
 // Overlap drooping sprays below each branch so that both sides of
 // the crown have a ragged leaf silhouette when seen from the stairs.
 const positions=[],uv=[],index=[],colors=[]
 function pad(p,r,level){
   const phase=rnd(0,tau),lift=rnd(-.12,.13)
   r*=.92
   const pt=(a,d,b)=>p.clone().add(v(cos(a)*d,b+lift*cos(a)*d,.84*sin(a)*d).multiplyScalar(r))
   for(let j=0;j<11;j++){
     const a=phase+tau*(j+.5)/11
     for(let k=0;k<3;k++){
       const breadth=rnd(.31,.52),dx=k?rnd(.56,.94):rnd(.81,1.21)
       const point=(f,dy,w)=>map(pt(a,f,dy).add(v(sin(a)*w*r,0,-cos(a)*w*r)))
       const rise=k===2?rnd(-.39,-.16):k?rnd(.24,.49):rnd(-.23,.068),tip=rnd(-.135,.12),l=k===2?-.12:k?.025:.14
       const base=k===2?-.028:.12
       const q=[point(l,base,-breadth*.51),point(l,base,breadth*.51),point(dx,rise+tip,breadth),point(dx,rise-tip,-breadth)]
       const shade=(level===1?.82:1)*(k===1?rnd(.89,1.44):rnd(.54,.94))
       const tint=new Color(rnd()>.43?0xffb6c1:0xffebbf).multiplyScalar(shade)
       if(!kit.scene){
         kit.face(q,0xcb3435,'lit');kit.face(q.reverse(),0x981728,'lit')
         continue
       }
       const start=positions.length/3
       for(let j=0;j<4;j++){
         const factor=j<2?.51:1.24
         positions.push(...q[j]);colors.push(tint.r*factor,tint.g*factor,tint.b*factor)
       }
       uv.push(0,0,1,0,1,1,0,1)
       index.push(start,start+1,start+2,start,start+2,start+3)
     }
   }
 }
 for(const [joint,X,Y,Z] of [[5,.12,.48,.87],[6,-.36,.56,.59],[7,.32,.63,.66],[8,-.08,.737,.77],[10,.18,.825,.61],[11,-.063,.939,.39],[5,-.13,.457,-.42],[6,.1,.61,-.41],[6,-.27,.69,-.14],[7,.2,.73,-.07],[8,-.2,.808,.176],[6,.41,.49,.18]]){
   const p=path[joint],t=v(X,Y,Z),f=p.clone().lerp(t,.49).add(v(.024,.038,-.023)),k=p.clone().lerp(f,.39).add(v(-.03,-.047,.047))
   const end=f.clone().lerp(t,.72).add(v(.013,-.016,-.028))
   wood([p,k,f,end,t],[.024,.021,.013,.009,.004],6)
   const side=v(p.z-t.z,0,t.x-p.x).normalize()
   for(const d of [-1,1]){
     const bud=f.clone().lerp(t,rnd(.3,.85)).addScaledVector(side,d*rnd(.121,.2))
     bud.y=t.y+rnd(-.03,.052)
     const fork=f.clone().lerp(bud,.46).add(v(.006,-.022,.017))
     wood([f,fork,bud],[.013,.007,.002],4)
     pad(bud,rnd(.125,.184),rnd()>.5?1:2)
   }
   pad(t,rnd(.155,.23),Y>.58?2:1)
   pad(end.clone().add(v(-.055,.056,.044)),rnd(.103,.154),2)
 }
 if(positions.length){
   const geo=new BufferGeometry()
   geo.setAttribute('position',new Float32BufferAttribute(positions,3))
   geo.setAttribute('color',new Float32BufferAttribute(colors,3))
   geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
   geo.setIndex(index)
   const mesh=new Mesh(geo,spray())
   mesh.name='Maple · crimson leaves'
   mesh.castShadow=true
   mesh.userData.mapleX=x
   kit.scene.add(mesh)
 }
}
