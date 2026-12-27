import {ShapeUtils,Vector2} from 'three'
import {bedY,rampX,rampToe,rampLip} from './quay-plan.js'

const {abs,sin,cos,PI,min,max,hypot,ceil}=Math
const step={step:true},floor=0xa19aa1,iron=0x36303a
function noise(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// Survey the actual break in plan. The underlying concrete tank keeps
// its rectangular walls. The deck overhangs it by very different amounts.
const breakLine=[
 [-180.65,-261],[-181.76,-262.44],[-181.34,-263.04],[-182.65,-264.87],
 [-182.83,-267.05],[-181.51,-267.58],[-181.29,-269.61],[-182.66,-270.84],
 [-182.84,-272.51],[-181.69,-273.47],[-181.5,-275.06],[-179.31,-276.86],
 [-177.94,-276.54],[-176.66,-278.68],[-174.22,-278.84],[-173.7,-278.14],
 [-172.92,-278.4],[-171.49,-276.6],[-170.26,-276.61],[-168.3,-278.39],
 [-166.51,-277.84],[-165.12,-278.73],[-163.64,-278.33],[-161.02,-276.51],
 [-159.44,-276.82],[-159.17,-275.43],[-156.7,-274.36],[-157.41,-273.1],
 [-155.16,-271.02],[-155.62,-269.91],[-155.13,-268.51],[-155.49,-267.05],
 [-156.76,-266.35],[-156.68,-264.96],[-158.39,-264.11],[-158.96,-262.82],
 [-160.41,-263.41],[-161.43,-262.13],[-164.07,-261.18],[-166.63,-261.38],
 [-167.27,-262.27],[-169.23,-262.36],[-170.44,-263.75],[-172.48,-263.09],
 [-173.63,-261.65],[-174.68,-261]
]
const gap=breakLine.length-1
function outline(){
 const r=noise(4341),points=[]
 for(let j=0;j<=gap;j++){
   const [x,z]=breakLine[j]
   points.push([x,z])
   if(j===gap)break
   const [X,Z]=breakLine[j+1],len=hypot(X-x,Z-z),n=ceil(len/.55)
   for(let i=1;i<n;i++){
     const f=(i-.24+.48*r())/n,offset=(r()-.48)*.41
     points.push([min(-155.05,max(-182.95,x+(X-x)*f+(z-Z)/len*offset)),
       min(-261.04,max(-278.95,z+(Z-z)*f+(X-x)/len*offset))])
   }
 }
 return points
}
const rim=outline()
function deckHull(solid){
 // Clip narrow bands to the same footprint as the visible lip, including
 // re-entrant notches. No hidden floor remains across the bite marks.
 const band=(x,X,n,s)=>{if(s>n+.001)solid(x,X,2.67,4,n,s,step)}
 band(-190,-183,-300,-256)
 band(-155,-132,-300,-256)
 const n=112
 for(let i=0;i<n;i++){
   const l=-183+i*.25,x=l+.125,cuts=[]
   for(let j=0;j<rim.length;j++){
     const [a,z]=rim[j],[b,Z]=rim[(j+1)%rim.length]
     if((a<=x)!==(b<=x))cuts.push(z+(x-a)*(Z-z)/(b-a))
   }
   cuts.sort((a,b)=>a-b)
   cuts.push(-256)
   for(let j=0;j<cuts.length;j+=2)band(l,l+.25,j?cuts[j-1]:-300,cuts[j])
 }
}
function stone(k,x,y,z,w,h,d,turn,color,tilt=0,fit){
 const {face,mul}=k
 const r=noise(713+(x*192711+z*3779+y*108371|0)),c=cos(turn),s=sin(turn)
 const n=5+Math.floor(3*r()),profile=[]
 for(let i=0;i<n;i++){
   const a=2*PI*(i+r()*.41)/n,R=.39+.17*r()
   const u=w*cos(a)*R,v=d*sin(a)*R
   profile.push([u*c-v*s,u*s+v*c])
 }
 const ring=(f,H)=>profile.map(([u,v])=>{
   const p=[x+f*u,y+h*(H+.18*(r()-.5))+tilt*v,z+f*v]
   return fit?fit(...p):p
 })
 const a=ring(.93,-.18),b=ring(1,.63),t=ring(.69+r()*.25,1)
 for(let i=0;i<n;i++){
   const j=(i+1)%n
   face([a[i],b[i],b[j],a[j]],mul(color,.57),'wall')
   face([b[i],t[i],t[j],b[j]],mul(color,.78+r()*.22))
 }
 face(t.reverse(),color)
}
function brokenDeck(k,ivy){
 const {face,line,mul}=k,r=noise(8123)
 const outer=[[-190,-300],[-132,-300],[-132,-256],[-190,-256]]
 const vec=([x,z])=>new Vector2(x,z)
 const tris=ShapeUtils.triangulateShape(outer.map(vec),[rim.map(vec)])
 const points=outer.concat(rim)
 face(points.map(([x,z])=>[x,4,z]),floor,'floor',tris.map(([a,b,c])=>[c,b,a]))
 face(points.map(([x,z])=>[x,2.67,z]),0x545059,'wall',tris)
 for(let j=0;j<4;j++){
   const [x,z]=outer[j],[X,Z]=outer[(j+1)%4]
   face([[x,4,z],[X,4,Z],[X,2.67,Z],[x,2.67,z]],floor,'wall')
 }
 // Fracture planes vary in depth and tone; tilted chipped edges have
 // exposed rusty rebar in groups rather than repeating all around.
 const layers=rim.map(([x,z],i)=>{
   const [a,b]=rim[(i+1)%rim.length],[c,d]=rim[(i+rim.length-1)%rim.length]
   const length=hypot(a-c,b-d)
   const pos=(h,offset)=>[x+(d-b)*offset/length,h,z+(a-c)*offset/length]
   return [pos(4,0),pos(3.88-r()*.26,.04+.19*r()),pos(3.5-r()*.49,.04+.31*r()),pos(2.67,0)]
 })
 for(let i=0;i<rim.length;i++){
   const A=layers[i],B=layers[(i+1)%rim.length]
   for(let j=0;j<3;j++){
     const c=mul([0xbcb1a8,0x8e7c71,0x6b6262][j],.72+.46*r())
     face([A[j],A[j+1],B[j]],c,'wall')
     face([B[j],A[j+1],B[j+1]],mul(c,.78+r()*.39),'wall')
   }
   if(i===rim.length-1)break
   const [x,z]=rim[i],[X,Z]=rim[i+1],l=hypot(X-x,Z-z)
   const dx=(X-x)/l,dz=(Z-z)/l
   const at=(a,b,y)=>[x+dx*a-dz*b,y,z+dz*a+dx*b]
   if(r()>.85){
     for(let j=0;j<2+r()*2;j++){
       const u=j*.172,v=.3+r()*.48,h=3.64-r()*.47
       line([at(u,-.06,h),at(u,v,h-.09),at(u+.04,v+.1,h-.31-r()*.28),
         at(u+r()*.4-.25,v+.22,h-.36-r()*.92)],.029+r()*.018,r()>.58?0x86351f:iron)
     }
   }
   if(r()>.81){
     const u=r()-.5
     line([at(0,.03,4.016),at(.1,-.26,4.016),at(u,-.55,4.016),at(u-.12,-.91,4.016)],.012,iron)
     for(let j=0;j<4+r()*6;j++){
       const [a,,b]=at(r()*.74-.4,-.16-r()*.64,4),m=.06+r()**3*.54
       stone(k,a,3.99,b,m,m*.41,m*.78,r()*5,r()>.5?0xa99c93:0x877a70)
     }
   }
 }
 // Place the roots on actual fractures, then follow the lip tangent.
 let seed=960
 for(const [id,w,h] of [[4,.81,1.85],[9,1.12,3.24],[10,.68,1.74],[14,.73,.95],[17,1.83,2.17],
   [18,1.14,1.72],[22,1.81,3.71],[23,1.63,1.72],[24,1.14,1.45],[28,.74,.8],
   [33,1.2,2.05],[36,1.55,3.13],[37,.78,1.05],[42,1.17,1.3]]){
   const [x,z]=breakLine[id],[X,Z]=breakLine[id+1],dx=X-x,dz=Z-z,a=abs(dx)>abs(dz),l=hypot(dx,dz)
   const u=(x+X)/2,v=(z+Z)/2
   ivy.push([u-.17*dz/l,4.01,v+.17*dx/l,w,h,a?'x':'z',0,a?Math.sign(dx):-Math.sign(dz),{seed:seed++,shade:.44+.2*r()}])
   for(let j=0;j<24;j++){
     const t=(r()-.5)*.87,bx=u+dx*t+.04*dz/l,bz=v+dz*t-.04*dx/l
     const ang=r()*PI*2,q=cos(ang),p=sin(ang),height=.16+r()*.49
     const leaf=[[bx-.061*p,4,bz+.061*q],[bx+.061*p,4,bz-.061*q],[bx+q*.31,4+height,bz+p*.31]]
     face(leaf,r()>.42?0x75823c:0xb2a44e,'iron',[[0,1,2],[2,1,0]])
   }
 }
}

// This strip of deck has dropped at one end. Its fractured top still
// sits against the west return, with the high half open underneath.
const run=rampLip-rampToe
const sat=t=>min(1,max(0,t))
const station=z=>sat((z-rampToe)/run)
const east=t=>rampX+3.24+1.09*(1-t)**4-.14*sin(PI*t*3)-.12*t**3
const bounds=t=>[-183,east(t)]
function surface(x,z){
 const t=station(z),q=x-rampX+.38*sin(2*PI*t)
 const flank=sat((abs(q)-1.66)/1.98)
 // Ease over the crest before the leading foot meets the flat quay.
 const rise=t-.058*sin(PI*2*t)
 return bedY+(4-bedY)*rise+sin(PI*t)*(.044*sin(1.54*z+.43*x)+.03*cos(x*2.3-z*.56)-flank*flank*.29)
}
function soffit(z){
 const t=station(z)
 return bedY+(4-bedY)*(t-.058*sin(PI*2*t))-.69-.24*sin(PI*t)
}
function slabHull(solid){
 // Use the low end of each slice for head clearance. The boots still
 // sample a single continuous slope across the full width of the ramp.
 const n=70
 for(let i=0;i<n;i++){
   const t=(i+.5)/n,z=rampToe+run*i/n,Z=rampToe+run*(i+1)/n
   const [l,r]=bounds(t)
   solid(l,r,soffit(z),surface(rampX,Z)+.15,z,Z,{step:true,incline:surface})
 }
}
// Keep loose pieces seated on the slab and out of the headroom below.
function fitStone(x,y,z){
 const cap=(v,k,r)=>v<=k?v:k+r*Math.tanh((v-k)/r)
 const u=cap(x,east(station(z))-.16,.29)
 return [u,max(soffit(z)+.135,cap(y,surface(u,z)-.08,.19)),z]
}
// Split stone paving with hand-set shear lines and an irregular edge.
// Points are given in cross-section fractions and metres along the fall.
function droppedSlab(k){
 const {face,mul,line}=k,r=noise(782),chips=noise(134)
 const colors=[0xa69685,0x998f88,0x786a61,0x7c7374,0xb3a598,0x87796b]
 const tint=()=>colors[Math.floor(r()*colors.length)]
 const point=(side,dz,lift=0,slab=false)=>{
   const z=max(rampToe,min(rampLip,rampToe+dz))
   const t=station(z),[l,h]=bounds(t)
   const inset=slab?(1-side)*(1.37+.67*sin(3*PI*t)+.48*t)-side*(.49+.22*cos(5*PI*t)):0
   const x=l+(h-l)*side+inset
   return [x,surface(x,z)+lift,z]
 }
 const tri=(a,b,c,color,m='wall')=>{
   if((b[2]-a[2])*(c[0]-a[0])>(b[0]-a[0])*(c[2]-a[2]))face([a,b,c],color,m)
   else face([c,b,a],color,m)
 }
 // Cast a separate rough underside. The narrow stepped fracture along
 // the exposed edge is deepest at the surviving upper lip.
 let prev,below,broken
 for(let j=0;j<=28;j++){
   const row=[],foot=[]
   for(let i=0;i<=10;i++){
     const p=point((i+(i&&i<10?(r()-.5)*.61:0))/10,
       run*j/28+(j&&j<28?(r()-.5)*.32:0),-.035)
     row.push(p)
     const [x,,z]=p
     const under=[x-(i===10?.04+chips()*.17:0),soffit(z)+chips()*.074,z]
     foot.push(under)
     if(j&&i){
       tri(prev[i-1],row[i-1],p,tint())
       tri(prev[i-1],p,prev[i],tint())
       face([below[i-1],under,foot[i-1]],0x615c5d,'wall')
       face([below[i-1],below[i],under],0x615c5d,'wall')
     }
   }
   const [x,y,z]=row[10]
   const cut=[row[10],[x-.12+.24*chips(),y-.11-.09*chips(),z],
              [x-.23+.26*chips(),foot[10][1]+.09+.12*chips(),z],foot[10]]
   if(prev){
     face([prev[0],below[0],foot[0],row[0]],0x605a58,'wall')
     for(let i=0;i<3;i++){
       const c=[0xae9b89,0x756765,0x695c5b][i]
       face([broken[i],cut[i],broken[i+1]],mul(c,.75+chips()*.32),'wall')
       face([cut[i],cut[i+1],broken[i+1]],mul(c,.76+chips()*.28),'wall')
     }
     // Short, bent reinforcing rods caught in the torn edge.
     if(j===9||j===17||j===18||j===24){
       const d=.26+.18*chips(),h=y-.28
       line([[x-.37,h,z],[x+d*.57,h-.03,z+.07],
         [x+d,h-.21,z+.13],[x+d-.12,h-.39-chips()*.12,z+.17]],.036,0x773b29)
     }
   }
   prev=row;below=foot;broken=cut
 }
 // Several different slabs slid past each other. Inset their boundaries
 // slightly to leave dark split joints between the exposed faces.
 const strips=[
   [[.16,0],[.72,0],[.96,.83],[.78,1.83],[.53,2.13],[.22,1.67]],
   [[.23,1.68],[.53,2.14],[.77,1.85],[.87,3.3],[.49,4.46],[.32,4.11],[.14,3.16]],
   [[.12,3.27],[.3,4.14],[.49,4.48],[.41,5.77],[.09,6.18]],
   [[.51,4.48],[.88,3.44],[.97,5.26],[.78,6.32],[.41,5.77]],
   [[.13,6.34],[.42,5.87],[.79,6.45],[.89,7.58],[.52,7.98],[.27,8.61],[.16,7.94]],
   [[.28,8.69],[.53,8.05],[.91,7.69],[.92,9.33],[.64,10.11],[.25,9.73]],
   [[.1,9.28],[.25,9.81],[.63,10.19],[.38,12.37],[.14,12.04],[.07,10.72]],
   [[.39,12.39],[.65,10.22],[.89,9.49],[.96,11.52],[.73,12.68]],
   [[.07,12.13],[.38,12.44],[.73,12.79],[.95,12.04],[.99,run],[0,run]]
 ]
 for(const pts of strips){
   const mean=i=>pts.reduce((s,p)=>s+p[i],0)/pts.length
   const h=.008+r()*.023,mid=point(mean(0),mean(1),h,true)
   const top=pts.map(([x,z])=>point(x,z,z===run?0:h+.018*(r()-.5),true))
   const color=mul(0xc2ad99,.77+r()*.25)
   for(let i=0;i<top.length;i++){
     const a=top[i],b=top[(i+1)%top.length]
     tri(mid,a,b,mul(color,.93+.12*r()),'shell')
     face([a,[a[0],a[1]-.35,a[2]],[b[0],b[1]-.35,b[2]],b],0x685956,'wall')
   }
 }
 for(const s of [-1,1]){
   for(let j=0;j<21;j++){
     const t=.055+j*.043,z=rampToe+run*t
     const x=bounds(t)[s===1?1:0],h=surface(x,z)
     // A handful of larger fragments at the submerged toe only.
     if(j>0&&j<4)stone(k,x-s*.54,bedY,z,1.42,min(1.12,h-bedY),1.31,PI*r(),tint(),.21,fitStone)
     for(let i=0;i<5;i++){
       const m=.44+1.13*r()**2,u=x-s*(1.56*r()+.18),v=z+(r()-.5)*1.07
       stone(k,u,surface(u,v)-m*.4,v,m,m*(.46+.25*r()),m*1.26,r()*PI,tint(),.44,fitStone)
     }
   }
 }
 for(let i=0;i<138;i++){
   const m=.08+.48*r()**2,[x,y,z]=point(r()<.49?r()*.28:.71+r()*.28,run*r())
   stone(k,x,y-.07,z,m,.46*m,.77*m,r()*PI,tint(),.38,fitStone)
 }
}
export function collapse(solid,kit,ivy){
 if(solid){deckHull(solid);slabHull(solid)}
 if(kit){brokenDeck(kit,ivy);droppedSlab(kit)}
}
