import * as T from 'three'
import {patch} from './botany.js'

const {sin,cos,PI,abs,hypot}=Math
const chalk=0xffefcf,concrete=0xc7bda8,red=0xcd4f31,teal=0x296266,
 jade=0x518f85,bronze=0xb77a39,gold=0xf4bb62,patina=0x687e66,
 iron=0x37464a,ink=0x122528,amber=0xffc76b
const axis=4.45,radius=1.055
const rim=a=>[radius*cos(a),axis+radius*sin(a)]

// The local front faces +X. Turning a post rotates the dial and hoop,
// but the telltales on all three hills stream in the same direction.
export function windVanes(solid,k,scene,sites){
 const ivy=k&&patch(),tails=[]
 if(k)k.group('plainVanes')
 for(const [site,[x,y,z,angle=0,s=1]] of sites.entries()){
   const u=cos(angle),v=sin(angle)
   const point=(a,h,d=0)=>[x+s*(a*v+d*u),y+h*s,z+s*(d*v-a*u)]
   if(solid){
     const box=(w,b,h,d,flags)=>{
       const a=s*(w*abs(v)+d*abs(u)),c=s*(w*abs(u)+d*abs(v))
       solid(x-a,x+a,y+s*b,y+s*h,z-c,z+c,flags)
     }
     // Match the clipped corners of the plinth as it turns on the hill.
     const toe=s*(.74*Math.max(abs(u),abs(v))+.43*Math.min(abs(u),abs(v)))
     solid(x-toe,x+toe,y-1.2*s,y+.22*s,z-toe,z+toe,{step:true})
     box(.399,.22,2.12,.34)
     box(.27,2.12,3.46,.21)
     // The camera can see through the hoop. Only its rim and axle
     // interrupt the view, including from the backs of the hills.
     for(let i=0;i<20;i++){
       const [X,Y,Z]=point(...rim((i+.5)*PI/10)),r=.165*s
       solid(X-r,X+r,Y-r,Y+r,Z-r,Z+r)
     }
     box(.14,3.46,axis+.15,.172)
     box(.048,5.49,5.98,.048)
     continue
   }
   const face=(p,col,m='iron')=>k.face(p.map(q=>point(...q)),col,m)
   const rod=(a,b,r,c,n=6)=>k.beam(point(...a),point(...b),s*r,c,'iron',n,true)
   // Counterclockwise profiles, extruded towards the viewer.
   function panel(shape,d,D,c,m){
     const lo=shape.map(([a,h])=>[a,h,d]),hi=shape.map(([a,h])=>[a,h,D])
     face(hi,c,m)
     for(let i=0;i<lo.length;i++){
       const j=(i+1)%lo.length
       face([lo[i],lo[j],hi[j],hi[i]],c,m)
     }
     face(lo.reverse(),c,m)
   }
   function plate(l,r,b,t,d,D,c,m){
     panel([[l,b],[r,b],[r,t],[l,t]],d,D,c,m)
   }
   // The same clipped casting runs through the foot, painted band and
   // shoulder, with a pair of narrow reveals for the enamel end caps.
   let prev
   for(const [h,w,d,e,c,m] of [
     [-1.2,.765,.765,.29],[.164,.765,.765,.29,concrete,'wall'],
     [.22,.71,.71,.28,chalk,'wall'],[.22,.472,.39,.124,concrete,'wall'],
     [.34,.445,.365,.117,teal],[.4,.409,.323,.092,bronze],
     [.61,.4,.306,.079,concrete,'wall'],[2.1,.385,.306,.079,chalk,'wall'],
     [2.32,.325,.267,.082,chalk,'wall'],[2.59,.286,.241,.074,red,'wall'],
     [3.075,.217,.19,.062,chalk,'wall'],[3.075,.242,.216,.062,teal],
     [3.23,.242,.216,.062,teal],[3.26,.221,.19,.06,jade],
     [3.26,.131,.13,.046,iron],[3.441,.131,.13,.046,bronze]
   ]){
     const ring=[[-w+e,-d],[w-e,-d],[w,-d+e],[w,d-e],[w-e,d],[-w+e,d],[-w,d-e],[-w,-d+e]].map(([a,b])=>[a,h,b])
     if(prev)for(let j=0;j<8;j++){
       const n=(j+1)%8
       face([prev[j],ring[j],ring[n],prev[n]],c,m)
     }
     prev=ring
   }
   face(prev.reverse(),gold)
   // The green box is proud of the casting. A porcelain meter and the
   // last few live lights sit above the horizontal louvres.
   plate(-.32,.32,.715,2.02,.296,.33,iron)
   plate(-.303,.303,.74,2,.325,.367,teal)
   plate(-.347,.347,1.975,2.038,.302,.487,jade)
   plate(-.225,.225,.867,1.233,.362,.383,ink)
   for(let i=0;i<5;i++){
     const h=.893+i*.07
     plate(-.211,.211,h,h+.032,.38,.426,i===1?patina:jade)
   }
   for(let i=0;i<4;i++){
     const a=i*.104-.199
     plate(a,a+.081,1.3,1.366,.368,.387,i<3-site%2?amber:iron,'lit')
   }
   const dial=(r,b,t,c,n=18)=>rod([0,1.675,b],[0,1.675,t],r,c,n)
   dial(.243,.366,.435,ink)
   dial(.221,.431,.454,bronze)
   dial(.19,.451,.462,chalk)
   for(let j=-5;j<=5;j++){
     const a=j*.409,len=j%2?.12:.143
     rod([len*sin(a),1.675+len*cos(a),.464],[.168*sin(a),1.675+.168*cos(a),.464],.009,j>3?red:ink,4)
   }
   const reading=.87-site*.52
   rod([0,1.675,.471],[.139*sin(reading),1.675+.139*cos(reading),.471],.011,red)
   dial(.035,.463,.493,ink,8)
   for(const a of [-.266,.266])for(const h of [.793,1.919])
     rod([a,h,.365],[a,h,.387],.02,gold)
   // Two inset channels and copper feeds run up the rear casting.
   for(const side of [-1,1]){
     const a=side*.145
     rod([a,.37,-.317],[a,2.1,-.317],.042,teal)
     rod([a,2.09,-.317],[a*.49,2.62,-.222],.034,bronze)
   }
   for(const h of [.59,1.64,2.01])plate(-.27,.27,h,h+.069,-.368,-.292,iron)
   // An annulus with shared faces at each bend. Rounded brass lips and
   // a dark inner edge keep it legible both against sky and against grass.
   const loop=(i,r,d)=>[r*cos(i*PI/18),axis+r*sin(i*PI/18),d]
   for(let i=0;i<36;i++){
     const brass=i%9===0?teal:i===7||i===20||i===31?patina:bronze
     const band=[[1,.048],[1,-.048],[1.083,-.048],[1.116,-.021],[1.116,.021],[1.083,.048]]
     for(let j=0;j<band.length;j++){
       const a=band[j],b=band[(j+1)%band.length]
       face([loop(i,...a),loop(i+1,...a),loop(i+1,...b),loop(i,...b)],j===0?teal:j===4?gold:brass)
     }
   }
   rod([0,3.317,0],[0,axis,0],.058,teal)
   // A long red needle and short gold counterweight on the same spindle.
   const needle=(p,c)=>panel(p.map(([w,h])=>[w*.84+.543*h,axis+h*.84-.543*w]),-.039,.039,c)
   needle([[-.093,0],[.093,0],[0,.963]],red)
   needle([[-.075,-.48],[.075,-.48],[.095,.005],[-.095,.005]],gold)
   rod([0,axis,-.133],[0,axis,.133],.181,teal,14)
   rod([0,axis,-.155],[0,axis,.155],.108,gold,12)
   rod([0,axis,-.17],[0,axis,.17],.061,iron,8)
   rod([0,5.472],[0,5.997],.037,teal)
   rod([0,5.972],[0,6.059],.067,gold)
   for(const [j,h] of [5.876,5.657].entries()){
     rod([0,h-.093],[0,h+.093],.051,bronze)
     tails.push({x,y:y+h*s,z,scale:s,j,phase:site*2.44+.39*j})
   }
   for(const side of [-1,1]){
     const a=side*.44
     ivy.tuft(...point(a,.098,.335),.69*s,.5*s,angle+side*.67,8,.92)
     ivy.tuft(...point(a,.152,-.35),.56*s,.33*s,angle-side*.54,8,.78)
     ivy.card(point(a-.27,.14,.691),point(a+.24,.14,.68),point(a+.21,.45,.34),point(a-.24,.41,.34),8,.017,.95)
   }
   // Turn the hanging ivy sprays upward to creep around the hatch.
   ivy.card(point(-.5,.91,.408),point(-.13,.97,.446),point(-.68,.17,.44),point(-.14,.19,.45),12,.014,.93)
   ivy.card(point(-.41,1.21,.027),point(-.41,1.21,.38),point(-.45,.17,-.21),point(-.45,.2,.54),13,.012,.84)
   ivy.card(point(.13,.57,-.37),point(.55,.63,-.371),point(.013,.16,-.44),point(.59,.16,-.42),12,.014,.87)
 }
 if(!k||!sites.length)return
 const growth=ivy.finish(scene,'Plains · ivy at the dials')
 growth.castShadow=false
 const strips=telltales(scene,tails)
 return (t,cam)=>{
   const {x,z}=cam.position
   growth.visible=sites.some(([a,,b])=>hypot(x-a,z-b)<91)
   strips(t,sites.some(([a,,b])=>hypot(x-a,z-b)<395))
 }
}

// One small mesh for all telltales. A slow shared gust turns the
// streamers, while a shorter travelling wave runs out to each torn tip.
function telltales(scene,tails){
 const n=25,index=[],color=[]
 const position=new T.BufferAttribute(new Float32Array(tails.length*(n+1)*9),3)
 const geo=new T.BufferGeometry()
 for(const {j} of tails)for(let i=0;i<=n;i++){
   const dye=new T.Color(i===3||i===4?0xffd89a:j?0xde582e:0xf0763f)
   for(let h=0;h<3;h++){
     const a=color.length/3
     color.push(...dye.clone().multiplyScalar([.64,.96,1.18][h]).toArray())
     if(i&&h&&i!==3&&i!==5)index.push(a-4,a-1,a,a,a-3,a-4)
   }
 }
 geo.setAttribute('position',position)
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setIndex(index)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.name='Plains · telltales'
 mesh.matrixAutoUpdate=mesh.frustumCulled=false
 scene.add(mesh)
 return (t,visible)=>{
   mesh.visible=visible
   if(!visible)return
   let i=0
   for(const {x,y,z,j,scale,phase} of tails){
     const reach=j?2.36:3.48
     for(let k=0;k<=n;k++){
       // Double the edges of the cream cloth band for a crisp seam.
       const u=(k-(k>=3?1:0)-(k>=5?1:0))/(n-2),r=u*scale,p=phase+t*5.2-u*reach*3.31
       const dx=r*(.34*sin(1.28*t)+.14*cos(p*.68)+.08*sin(p*1.74))
       const dy=r*(-.26-.29*j+.17*sin(p)+.074*cos(1.42*p)+.21*sin(t*1.49))
       for(let h=-1;h<=1;h++){
         const fold=h*scale*(1-.34*u),cut=k===n&&h===0?.116:0
         position.setXYZ(i++,x+dx+fold*.049*u*sin(p),y+dy+fold*.079,z+r*reach-cut*scale)
       }
     }
   }
   position.needsUpdate=true
 }
}
