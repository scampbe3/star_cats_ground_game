import * as T from 'three'
import {crown,highlandGround as ground,ledges} from './highland-plan.js'
import {random,strata} from './highland-stone.js'
import {grottoStone} from './grotto-rock.js'
import {grottoTrees} from './grotto-trees.js'
import {patch} from './botany.js'
const {sin,cos,PI,min,max,abs,hypot,sqrt}=Math
const C=crown
// In plan this is a broken horseshoe opening north, into the sun. Its
// lips roll back towards the open roof and a spring in the shaded end.
const piers=Array.from({length:27},(_,j)=>{
 const a=(j-13)*.6*PI/13,r=1+.041*sin(11*a)+.018*sin(6*a)
 return [200+r*24.5*sin(a),-691+r*25.6*cos(a)]
})
const buttresses=[
 [174,-699,5.4,7.3,102],[172,-690,6.4,8.6,107],[171,-678,9.2,11,109],
 [225,-698,4.4,5.1,102],[228,-688,6.5,8.6,109],[227,-676,7,9.1,108],
 [221,-665,12,8.1,111],[208,-659,14,9.4,117],[191,-658,12,9.4,113],[180,-663,9,9,111]
]
const boulders=[
 [200,-712,3.7,2,86.23],[191,-717,3.05,2,85.52],[216,-708,2.8,1.85,85.42],
 [224,-714,3.4,2.8,86.2],[178,-708,2.4,1.8,85.65],[177,-716,3.5,2.1,86.04],
 [182,-688,3.4,3.4,86.85],[213,-677,3.41,3.09,86.93],[214,-682,2.03,2.16,85.48],
 [187,-676,3.17,2.45,86.22],[192,-674,2.67,2.06,85.14],
 [197,-671,2.74,2.9,86.17],[207,-670,3.07,3.56,86.19],
 [203,-681,3.05,2.84,84.93],[203.3,-688.5,1.36,1.12,84.84],[204,-685.14,1.4,1.1,84.72]
]
// A few long, leaning spurs break up the back of the climbing wall.
const knuckle=[
 [232,-690,6.93,5.82,91.26],[239,-691.51,3.32,5.16,87.02],
 [246,-690.8,6.7,4.86,90.8],[250,-691.78,4.15,5.88,84.47],
 [256.63,-690,5.27,6.33,87.39],[263.3,-691.2,6.71,4.53,82.56]
]
const glade=[
 [181,-712,10.4],[218,-716,8.5],[206,-714,6.7],[187,-699,6.8],
 [184.3,-680.5,8.46],[217,-690,10.88],[214.1,-693.3,6.21],[191.1,-669.3,9.2],
 [203,-681,21.1],[216,-708,8.4]
]
const edgeH=(x,z)=>abs(x-203)<.2&&z===-681?84.93:x===216&&z===-708?85.42:ground(x,z)
export function gardenPlan(solid){
 // Only use the central portion of the rounded footprint at a corner.
 for(const [x,z,w,d,h] of [...buttresses,...boulders,...knuckle]){
   if(x===225&&z===-698){
     // At the last jump the walk wraps around the bevel. Fit the exposed
     // face at shoulder height, leaving the two cut corners clear.
     const edge=[[221.5,-697.54],[221.93,-699.76],[223.09,-701.47],[225.14,-702.18],
       [227.31,-701.93],[229.02,-699.86]]
     for(let i=1;i<edge.length;i++){
       const [a,b]=edge[i-1],[u,v]=edge[i],n=Math.ceil(abs(v-b)/.24)
       for(let k=0;k<n;k++){
         const near=b+(v-b)*(k+.5)/n
         solid(a+(u-a)*k/n,a+(u-a)*(k+1)/n,C-3,h,near,z+d*.91)
       }
     }
     continue
   }
   const r=h<95?.84:.91
   solid(x-w*r,x+w*r,min(C-3,h-5),h,z-d*r,z+d*r)
 }
 for(const [x,z] of piers)solid(x-1.97,x+1.97,C-4,C+19,z-2,z+2)
 for(const [x,z,h] of glade){
   const y=edgeH(x,z),r=h*(x===203?.067:.043)
   solid(x-r,x+r,y-.82,y+h*.59,z-r,z+r,{tree:true})
 }
 for(const {rows,height} of ledges){
   const flags={step:true,incline:height}
   for(let i=1;i<rows.length;i++){
     const [z,l,r]=rows[i-1],[Z,L,R]=rows[i]
     const n=Math.ceil(max(Z-z,abs(l-L),abs(r-R))/.34)
     for(let j=0;j<n;j++){
       const t=(j+.5)/n,end=z+(Z-z)*(j+1)/n
       solid(l+(L-l)*t,r+(R-r)*t,74,height(0,end),z+(Z-z)*j/n,end,flags)
     }
   }
 }
 for(const z of [-709,-693])solid(228,230.1,74,84.42,z-4.6,z+4.6,{step:true})
}
export function tendril(leaves,x,y,z,w,drop,rnd,a=0,shade=1){
 const n=Math.ceil(w/.4),u=cos(a),v=sin(a)
 for(let i=0;i<n;i++){
   const side=(i+.5-n*.5)*.4,len=drop*(i===1?1:rnd(.27,.93))
   const k=Math.ceil(len/1.27),sway=rnd(.11,.63),d=rnd(-.3,.3)
   const P=(t,r)=>[x+u*(side+r+d*t)-v*sway*sin(t*PI),
     y-len*t,z+v*(side+r+d*t)+u*sway*sin(t*PI)]
   for(let j=0;j<k;j++){
     const p=(j-.06)/k,q=(j+1.06)/k,r=(1-.43*p)*rnd(.42,.57)
     leaves.card(P(q,-r),P(q,r),P(p,r),P(p,-r),j===0?12:rnd()<.6?13:14,.024,shade*rnd(.75,1.06))
   }
 }
}
// The pool is shallow enough for Rose to reach the tree on foot.
// One geometry holds the water disk, long refracted sun shafts through
// the eye in the roof and a few bright ripples under the roots.
function spring(scene,field){
 const pos=[],uv=[],ix=[],kind=[]
 function vert(x,y,z,u,v,t){pos.push(x,y,z);uv.push(u,v);kind.push(t)}
 const p=(a,r,h=0)=>[202+10.83*cos(a)*r,C+.033+h,-681+9.48*sin(a)*r,cos(a)*r,sin(a)*r,0]
 vert(...p(0,0))
 for(let i=0;i<=52;i++){
   vert(...p(i*PI/26,1.04))
   if(i)ix.push(0,i,i+1)
 }
 function card(t,q){
   const n=pos.length/3
   for(const [i,v] of q.entries())vert(...v,i%3?1:0,i>1?1:0,t)
   ix.push(n,n+1,n+2,n,n+2,n+3)
 }
 for(let j=0;j<9;j++){
   const x=194.17+j*1.86,z=-680.33+2.97*cos(j*3.92),r=1.19+.74*cos(j)**2
   card(1,[[x-r*1.5-4,C,z-11],[x+r*1.1-4,C,z-11],[x+r*.74,C+24.3,z],[x-r*.74,C+24.3,z]])
 }
 // The spray of airborne pollen uses the spring shader and bends slowly
 // across the spot of light. Place both orientations in the same draw.
 const dust=random(831323)
 for(let i=0;i<286;i++){
   const x=dust(190,213),z=dust(-698,-673),y=C+dust(.3,16),r=dust(.023,.091)
   const u=r*cos(i),v=r*sin(i)
   card(2,[[x-u,y-r,z-v],[x+u,y-r,z+v],[x+u,y+r,z+v],[x-u,y+r,z-v]])
 }
 const geom=new T.BufferGeometry()
 for(const [key,a,k] of [['position',pos,3],['uv',uv,2],['mode',kind,1]])geom.setAttribute(key,new T.Float32BufferAttribute(a,k))
 geom.setIndex(ix)
 const clock={value:0}
 const mat=new T.ShaderMaterial({
   uniforms:{clock,field:{value:field}},transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`
   varying vec2 a;
   varying vec3 wp;
   varying float k;
   uniform float clock;
   attribute float mode;
   void main(){
     a=uv;wp=position;k=mode;
     if(k>1.5)wp+=vec3(.43*sin(clock*.56+position.z),.52*sin(clock*.68+position.x),.47*cos(clock*.48+position.y));
     gl_Position=projectionMatrix*modelViewMatrix*vec4(wp,1.);
   }`,
   fragmentShader:`
   varying vec2 a;
   varying vec3 wp;
   varying float k;
   uniform float clock;
   uniform sampler2D field;
   void main(){
     if(k<.5){
       vec2 v=wp.xz*.18;
       vec3 w=texture2D(field,v+vec2(clock*.024,0.)).rgb;
       float f=texture2D(field,v*vec2(.35,.77)+w.xy*.08-clock*.013).r;
       float d=length(a);
       float spark=smoothstep(.604,.642,.47*w.g+.53*f);
       float ring=sin(length(a-vec2(.03,.28))*86.-clock*2.+4.*w.r);
       float eddy=sin(64.*length(a+vec2(.42,.07))-clock*1.8+2.7*f);
       vec3 c=mix(vec3(.047,.325,.29),vec3(.11,.78,.68),f);
       c*=vec3(.69,.8,.87)+vec3(.24,.27,.22)*smoothstep(.4,.72,f);
       c+=vec3(.71,.95,.8)*(spark*.76+.25*smoothstep(.51,.64,w.r)*smoothstep(.59,.99,ring)
        +.17*smoothstep(.42,.59,f)*smoothstep(.83,.999,eddy));
       gl_FragColor=vec4(c,.64*(1.-smoothstep(.89,1.04,d)));
     }else if(k<1.5){
       float g=texture2D(field,a*.04+vec2(0.,clock*.007)).r;
       float edge=1.-smoothstep(.0,.5,abs(a.x-.5));
       gl_FragColor=vec4(1.,.96,.65,.31*g*edge*smoothstep(.0,.17,a.y)*(1.-smoothstep(.68,1.,a.y)));
     }else{
       float a0=(1.-smoothstep(.21,.48,length(a-.5)))*(.77+.23*cos(clock+wp.x*2.));
       gl_FragColor=vec4(1.,.91,.51,a0);
     }
   }`
 })
 mat.forceSinglePass=true
 const mesh=new T.Mesh(geom,mat);mesh.name='Highland · sunlit spring';mesh.renderOrder=1;scene.add(mesh)
 return {mesh,clock}
}
// Fragrant pink bells like wild ginger and stars of mountain oxalis.
// Their short flower scapes and petal fans share the opaque cave draw.
export function blossoms(geo,x,y,z,rnd,scale=1){
 const tint=[0xf47983,0xfc6479,0xffde78,0xfcf6ca,0xf8fff0][Math.floor(rnd(0,5))]
 for(let i=0;i<7;i++){
   const a=i*2.4,r=.32*scale
   const X=x+r*cos(a),Z=z+r*sin(a),Y=y+scale*rnd(.48,1.04),u=.079*scale
   geo.tri([X-u*.16,y-.13,Z],[X+u*.16,y-.13,Z],[X,Y,Z],0x86ad47)
   geo.tri([X,y-.13,Z-u*.16],[X,y-.13,Z+u*.16],[X,Y,Z],0x6d8b31)
   for(const d of [-1,1]){
     const leaf=(v,w,t)=>[X+u*(d*v*cos(a)-w*sin(a)),y+(Y-y)*t,Z+u*(d*v*sin(a)+w*cos(a))]
     geo.quad(leaf(0,0,-.12),leaf(1.34,.81,.32),leaf(3.27,0,.48+.16*d),leaf(1.41,-.84,.24),
       d>0?0x9ebd3d:0x5e9c36,.38,1.08)
   }
   const flower=(t,v,h)=>[X+cos(t)*u*v,Y+h*u+.56*sin(t+a)*u*v,Z+u*v*sin(t)]
   for(let j=0;j<5;j++){
     const t=2*PI*j/5
     geo.quad(flower(t,0,0),flower(t-.58,1.11,.41),flower(t,1.41,.37),flower(t+.65,1.08,.41),tint,.87,1.22)
   }
   geo.tri(flower(0,.5,.33),flower(2,.5,.33),flower(4,.5,.33),0xffab3a,1.4)
 }
}
// Fissures cut into one continuous mass of limestone. Bedding tilts up
// inland, grass clings to the shelf edges and the worn noses stay bare.
function scarp(geo,leaves){
 const rnd=random(58399),{tri,quad}=geo,scree=strata(geo,random(1994)),seeds=random(481)
 const ivy=random(8297)
 for(const [j,{rows,height}] of ledges.entries()){
   const top=rows.map(([z,l,r])=>{
     const w=r-l,m=(l+r)/2,h=height(m,z)
     return [[l,h,z],[l+w*rnd(.12,.28),h+rnd(-.02,.027),z],
       [m+w*rnd(-.11,.12),h+rnd(-.01,.032),z],[r-w*rnd(.13,.31),h+rnd(-.016,.026),z],[r,h,z]]
   })
   const turf=([x,y,z])=>{
     const lush=.43*cos(2.18*x+z*.59)+.49*sin(.94*x+z*.74)+.34*cos(z*1.44)-.19*max(0,z+699)
     return lush<-.72?0x678338:lush<-.16?0x90a34b:lush<.18?0xada46e:0xc7ac89
   }
   for(let k=1;k<top.length;k++){
     for(let i=0;i<4;i++){
       quad(top[k-1][i],top[k-1][i+1],top[k][i+1],top[k][i],turf,rnd(.79,1.13),rnd(.87,1.15),true)
     }
     for(let i=0;i<24;i++){
       const a=i%2===0?0:4,t=rnd(),u=rnd(.025,.21),q=top[k-1][a],p=top[k][a]
       const z=q[2]+(p[2]-q[2])*t
       const x=q[0]+(p[0]-q[0])*t+(a===0?u:-u)*(rows[k][2]-rows[k][1])
       if(i%6===2){
         const h=height(x,z),w=rnd(.091,z> -697?.52:.27)
         scree(x,z,w,.86*w,h-.43*w,h+.38*w)
       }
       if(k===1||z< -695.5&&sin(.94*x+z*.74)>.14)continue
       leaves.tuft(x,height(x,z)-.052,z,rnd(.35,.79),rnd(.19,z> -697?.71:.39),rnd(0,PI),i%3?6:8,1.08)
     }
   }
   const rim=top.map(r=>r[0]).concat(top.map(r=>r[4]).reverse())
   const base=75.33
   // The gaps between beds pinch almost closed at each end of a fault.
   // Each pair gives depth as a fraction of the face, and outward slip.
   const bands=[[.035,-.1],[.22,.07],[.28,-.14],[.47,-.055],[.52,.04],[.77,.015],[.84,-.16],[1,-.22]]
   const corners=rim.map(([x,y,z],i)=>{
     const a=.9*i+1.83*j
     const sign=i<top.length?-1:1
     return [sign,.33*cos(a),sin(.91*x+.29*z),rnd(.58,1.14),rnd(-.04,.08)]
   })
   let prev=rim
   for(const [k,[t,s]] of bands.entries()){
     const next=rim.map(([x,y,z],i)=>{
       const [sign,l,f,w,b]=corners[i]
       const apron=t*t*(z< -705?.13:.35)
       const split=sin(x*.55+z*.36+j)
       const u=t+sin(PI*t)*(.132*split+.075*f+.03*l)-(k===2||k===6?.039*max(0,f):0)
       const depth=u*(y-base)
       const slip=(s+b)*w+.077*sin(i*.51+k)+apron+.24*split*t
       return [x+sign*slip+.18*t*l,y-depth,z+min(1,(-692-z)*.11)*(-slip+l*t)]
     })
     for(let i=0;i<rim.length;i++){
       if(i===top.length-1)continue
       const n=(i+1)%rim.length,A=prev[i],B=prev[n],D=next[i],E=next[n]
       const light=.84+.13*sin(i*1.2+j)+.07*cos(.44*A[0])+(i>=top.length?.1:0)
       const dark=k===2||k===6
       const seam=sin(i*.84+j*2.72+k*.36)
       const stone=dark&&seam>.39?0x465253:k===0?turf:
         k===4&&seam<-.51?0x70634d:i%4===0?0x8f826e:i%4===2?0xc4ad87:0xb4a184
       tri(A,B,E,stone,light,light*.96,light*rnd(.72,.97),true)
       tri(A,E,D,stone,light,light*.91,light*rnd(.55,.93),true)
       // Root short drapes in the upper seam and the occasional lower
       // split. Follow the local face so they hang outside the limestone.
       const bay=rim.length-2-i
       if((k===0&&bay===3+j%2||k===2&&j%2&&bay===1)&&A[1]>77.1){
         const t=ivy(.28,.7),a=Math.atan2(B[2]-A[2],B[0]-A[0])
         const x=A[0]+(B[0]-A[0])*t-.16*sin(a),z=A[2]+(B[2]-A[2])*t+.16*cos(a)
         const y=A[1]+(B[1]-A[1])*t
         tendril(leaves,x,y,z,ivy(.55,.94),min(y-76.25,ivy(.82,1.57)),ivy,a,1.05)
         leaves.tuft(x+.16*sin(a),y-.04,z-.16*cos(a),.59,ivy(.22,.39),a,6,.91)
       }
       if(!dark&&k>0&&rnd()<.79){
         const p=(u,v)=>[A[0]+(B[0]-A[0])*u+(E[0]-A[0])*v+corners[i][0]*.006,
           A[1]+(B[1]-A[1])*u+(E[1]-A[1])*v,A[2]+(B[2]-A[2])*u+(E[2]-A[2])*v-.005]
         const u=seeds(.04,.28),v=seeds(.03,.21)
         if(seeds()<.71)tri(p(u,v),p(seeds(.42,.73),seeds(.02,.25)),p(u+.066,v+.041),0x6d6356,.57,.89,.83)
         if((k===1||k===5)&&seeds()<.48){
           tri(p(u,v),p(u+.024,v),p(u-.015,.59),0x60574d,.66,.71,.78)
           tri(p(u-.015,.59),p(u+.001,.49),p(u+.071,.47),0x4b463f)
         }
       }
     }
     prev=next
   }
   for(const side of [0,4]){
     const [x,y,z]=top[1+(j+side)%3][side]
     if(y>79)tendril(leaves,x+(side?.05:-.05),y,z,.96,min(y-76.4,rnd(1.1,3.14)),rnd,side?-PI*.5:PI*.5)
   }
   if(j===2||j>3){
     const [x,y,z]=top[0][1]
     tendril(leaves,x+.31,y,z-.09,.91,seeds(2,3.4),seeds,PI)
   }
 }
}
export function garden(scene,geology,ferns){
 // Keep the surrounding scree and meadow independent of the grotto.
 const rnd=random(4070578131),geo=geology.bank(),rock=strata(geo,rnd),leaves=patch()
 const cave=grottoStone(geology,leaves,piers,buttresses,boulders,tendril,ferns)
 scarp(geo,leaves)
 for(const z of [-709,-693])rock(225.3,z,5.22,5.5,73.87,84.42,1)
 for(let j=0;j<10;j++)rock(171+j*6,-722+sin(j*1.7)*2.83,6.4,5.1,-18,rnd(69,81.63),1)
 for(let j=0;j<16;j++){
   const x=rnd(174,228),z=rnd(-715,-696)
   const y=ground(x,z)
   if(y>84&&abs(x-202)>4)rock(x,z,1.02,.84,y-.73,y+rnd(.21,.63),j%3===1)
 }
 const animateTrees=grottoTrees(scene,glade,edgeH,leaves,tendril)
 for(const [x,z,w,d,h] of knuckle){
   rock(x,z,w,d,74,h,1,false,1.29*sin(x*.86))
   rock(x-1.3,z+2.64,w*1.27,d*1.13,74,h+5.4+4.1*sin(x),0,false,-1.1)
   tendril(leaves,x,h,z-d*.77,rnd(1.4,3.9),rnd(3.41,6.88),rnd,0)
   ferns(x,h,z-d*.47,rnd(1.11,1.83),true)
 }
 for(let j=0;j<8;j++){
   const x=233+j*4.13,z=-699.8+2.5*sin(j*.75+5)
   for(let i=0;i<324;i++){
     const X=x+rnd(-3,2.67),Z=z+rnd(-10.84,8.5),y=ground(X,Z)
     const central=abs(Z+701)<5.85
     if(y<75.8||y>79.1||central&&rnd()<.7||Z> -696)continue
     const size=central?.58:1.23
     leaves.tuft(X,y,Z,rnd(.84,1.48)*size,rnd(.63,1.04)*size,rnd(0,PI),i%3?6:8,1.13,ground)
     if(i%19===0&&!central)ferns(X,y,Z,rnd(.8,1.96),false)
     if(i%43===0)blossoms(geo,X,y,Z,rnd,size)
   }
 }
 // Lush low rosettes cling to the lit lip of the grotto and frame the
 // reflected tree, but the footpath into the shaded pool remains open.
 for(let i=0;i<140;i++){
   const a=PI*2*i/140,d=rnd(1.03,1.61)
   const x=202+10.81*d*cos(a),z=-681+9.45*d*sin(a),y=ground(x,z)
   if(z< -684&&x>196&&x<205||y<84.3)continue
   if(i%3)blossoms(geo,x,y,z,rnd,rnd(.61,1.22))
   if(i%11===0&&z> -685)ferns(x,y,z,rnd(.69,1.44),true)
 }
 for(const [x,z] of [[199.4,-699],[204.6,-700.8],[195,-695],[184,-698],[213.4,-704],[181,-711],
    [192,-707],[222,-699.8],[215,-689.4],[186,-686],[207,-692],[224,-709],[198.4,-711]]){
   for(let j=0;j<5;j++){
     const X=x+rnd(-2,2),Z=z+rnd(-1.3,1.3)
     blossoms(geo,X,ground(X,Z),Z,rnd,rnd(.73,1.17))
   }
 }
 // The sheltered floor is open down the middle and full of broad-leaf
 // clumps in the cool pockets along each side and near the spring.
 for(let i=0;i<6300;i++){
   const x=rnd(171,228.59),z=rnd(-722,-665),y=ground(x,z)
   if(y<84.31||z> -697&&hypot((x-200)/23.3,(z+691)/24.1)>1.16)continue
   const rad=hypot((x-202)/10.81,(z+681)/9.45)
   const main=abs(x-202+1.38*sin(z*.44))<3.4&&z< -687
   if(main||abs(z+704-sin(.22*x)*2)<2.48||rad<1.04||rad>1.18&&rad<1.58&&rnd()<.86)continue
   const outer=z< -699
   const bed=.49+.32*sin(.47*x-.18*z)+.27*cos(.55*z+.21*x)+.21*sin(x+.41*z)
   if(bed<rnd(-.27,.51))continue
   const m=rnd(.54,.96)*(.73+.4*min(1,bed))
   leaves.tuft(x,y,z,m*1.44,m*rnd(.44,.96),rnd(0,PI),rnd()<.53?8:6,outer?1.18:.73,ground)
   if(i%139===0&&bed>.53)ferns(x,y,z,rnd(.82,1.54),!outer)
   if(i%81===0&&outer)leaves.poppies(x,y,z,rnd(.67,.9),rnd,ground)
 }
 for(const [x,z] of [[190,-684],[212,-677],[195,-674],[180,-698],[220,-695],[185,-678],[211,-712]]){
   ferns(x,ground(x,z),z,rnd(1.63,2.07),z> -698)
 }
 const p=leaves.finish(scene,'Highland · grotto and hanging gardens')
 p.castShadow=false
 const shell=geo.finish('green vault')
 const {mesh,clock}=spring(scene,geology.field)
 return (t,x,z)=>{
   const d=hypot(x-202,z+691)
   animateTrees(t,d)
   p.visible=d<128;mesh.visible=d<109;cave.visible=shell.visible=z< -610&&d<230;clock.value=t
 }
}
