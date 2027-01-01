import {foreground} from './foreground.js'
import * as T from 'three'
import {patch} from './botany.js'

const {sin,cos,PI,sqrt,hypot}=Math
const X=-450,Y=7.45,Z=9.55,level=.66,lip=.83,outer=2.6,inner=2.04
const cream=0xffebc8,paint=0xc05a42,teal=0x327471,brass=0xe4a747,
      bronze=0x9e642e,gold=0xffd278,iron=0x343b36
const P=(x,h,z)=>[X+x,Y+h,Z+z]
const polar=(r,h,a)=>P(r*cos(a),h,r*sin(a))
// The tap sits on the near right shoulder. Distance along its spout
// is measured towards the centre, so the cast elbow and jet line up.
const tap=(u,h,v=0)=>P(.8*(2.32-u)+.6*v,h,-.6*(2.32-u)+.8*v)
const crates=[[2.91,.61,.32,.79],[-2.27,-2.04,.29,.68]]

export function commonPump(solid,k,ivy,scene){
 if(solid){
   // The basin has a shallow floor. Both boots can step back onto the
   // coping from inside, and its rounded corners stay clear of the lane.
   const box=(x,w,h,z,d,b=-.08)=>solid(X+x-w,X+x+w,Y+b,Y+h,Z+z-d,Z+z+d,{step:true})
   for(let i=-12;i<=12;i++){
     const z=i*.208,r=sqrt(outer*outer-z*z),u=sqrt(Math.max(0,inner*inner-z*z))
     if(u)box(0,u,.5,z,.104)
     for(const s of [-1,1])box(s*(r+u)/2,(r-u)/2,lip,z,.104)
   }
   foreground(()=>{
     box(1.85,.13,1.59,-1.39,.13,lip)
     box(1.51,.25,1.59,-1.13,.21,1.29)
   })
   for(const [x,z,h,w] of crates)box(x,.21,h,z,w/2)
   return
 }
 k.group('plainPump')
 let seed=7217
 const rnd=(a=0,b=1)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647
 const rod=(a,b,r,c,n=10)=>k.beam(a,b,r,c,'iron',n,true)
 const plate=(x,y,z,w,h,d,c)=>k.slab(X+x-w/2,X+x+w/2,Y+y,Y+y+h,Z+z-d/2,Z+z+d/2,c,'iron')
 const green=patch(true)
 // Continuous cast sections with a sloping foot, rolled lip and a
 // mineral tide mark inside. A few chips cut into the painted band.
 const profile=[
   [2.61,-.09],[2.61,.08,0x937f65],[2.57,.15,0xc3ad8e],[2.57,.49,0xe9d0af],
   [2.57,.64,paint],[2.57,.715,cream],[outer,.74,0xd4b895],[outer,.788,cream],
   [2.554,lip,cream],[2.09,lip,cream],[inner,.785,0xf3dcb3],
   [inner,.696,0xc1ae90],[inner,.48,0x799487]
 ]
 for(let i=0;i<48;i++){
   const a=i*PI/24,b=(i+1)*PI/24,tint=rnd(.94,1.02)
   for(let j=1;j<profile.length;j++){
     const [r,y]=profile[j-1],[s,h,c]=profile[j]
     k.face([polar(r,y,a),polar(s,h,a),polar(s,h,b),polar(r,y,b)],
       k.mul(c,tint*(i%4===0?.965:1)),'wall')
   }
   if(i%4===0){
     const e=a+.006
     k.face([polar(2.55,lip+.002,a),polar(2.1,lip+.002,a),polar(2.1,lip+.002,e),polar(2.55,lip+.002,e)],0x8b7760)
   }
   for(let j=0;j<3;j++){
     const q=rnd(a,b-.027),h=rnd(.5,.633),w=rnd(.003,.026)
     k.face([polar(2.575,h,q),polar(2.575,h+rnd(.008,.037),q+w*.22),
       polar(2.575,h+rnd(.004,.019),q+w)],j?0xe5cba8:0x874739)
   }
   if(rnd()<.62)green.tuft(...polar(2.65,-.018,a),rnd(.31,.81),rnd(.11,.33),a+1.58,i%3?6:4,1.04)
 }
 // Brass gooseneck with a single continuous cross section through
 // both bends. Patina at the foot, union nuts and a red valve handle.
 foreground(()=>{
   let prev
   function ring(u,h,a){
     const q=[]
     for(let j=0;j<12;j++){
       const b=j*PI/6,r=.088*cos(b)
       q.push(tap(u+r*cos(a),h-r*sin(a),.088*sin(b)))
     }
     if(prev)for(let j=0;j<12;j++){
       const n=(j+1)%12
       k.face([prev[j],prev[n],q[n],q[j]],j===1||j===10?gold:brass,'iron')
     }
     prev=q
   }
   ring(0,lip,0)
   for(let j=0;j<=5;j++){
     const a=j*PI/10
     ring(.16*(1-cos(a)),1.36+.16*sin(a),a)
   }
   for(let j=5;j<=9;j++){
     const a=j*PI/10
     ring(.58-.16*cos(a),1.36+.16*sin(a),a)
   }
   rod(tap(0,.82),tap(0,.9),.208,bronze,12)
   rod(tap(0,.89),tap(0,1.18),.121,teal)
   for(const [h,r,c] of [[.91,.16,gold],[1.16,.152,brass],[1.31,.105,bronze]])
     rod(tap(0,h),tap(0,h+.046),r,c)
   for(const u of [.18,.49]){
     rod(tap(u,1.52),tap(u+.057,1.52),.111,bronze)
     rod(tap(u+.011,1.52),tap(u+.047,1.52),.113,gold)
   }
   rod(tap(.71,1.45),tap(.75,1.33),.102,brass)
   rod(tap(.75,1.33),tap(.753,1.32),.076,iron)
   rod(tap(0,1.09),tap(0,1.09,.215),.038,bronze)
   for(let j=0;j<12;j++){
     const spoke=a=>tap(.128*cos(a),1.09+.128*sin(a),.21)
     const p=spoke(j*PI/6)
     rod(p,spoke((j+1)*PI/6),.021,paint,6)
     if(j%4===0)rod(tap(0,1.09,.21),p,.015,paint,5)
   }
 })
 // Reused enamel battery trays with folded returns and inset handles.
 for(const [x,z,h,w] of crates){
   plate(x,0,z,.42,h,w,teal)
   plate(x,h,z,.395,.006,w-.052,0x4a3629)
   for(const b of [.028,h-.04])plate(x,b,z,.46,.032,w+.048,0x56857b)
   for(const side of [-1,1]){
     for(let i=-3;i<=3;i++)plate(x+side*.21,.044,z+i*w*.144,.026,h-.077,.023,i%3?0x558880:bronze)
     plate(x,h-.145,z+side*w*.5,.18,.06,.025,iron)
   }
   for(let i=0;i<8;i++)green.tuft(...P(x+rnd(-.09,.09),h-.022,z+rnd(-.31,.31)*w),.37,rnd(.18,.33),i*2.41,8,1.15)
   if(x>0)green.poppies(...P(x,h,z),.47,rnd)
   else for(let i=0;i<11;i++){
     const a=i*2.4,u=x+.134*sin(a),v=z+.025*(i-5),b=h+rnd(.23,.45)
     const bud=(q,r,t)=>P(u+r*cos(q),b+t-.58*r*cos(q+a),v+r*sin(q))
     rod(P(u,h,v),P(u,b,v),.006,0x84943c,4)
     for(let j=0;j<5;j++){
       const q=j*PI*.4+a
       const petal=[bud(q,0,0),bud(q+.54,.06,.02),bud(q,.081,.025),bud(q-.54,.06,.02)]
       k.face(petal,0xfffbe2,'iron')
       k.face(petal.reverse(),0xc4bd96,'iron')
     }
     rod(P(u,b,v),P(u,b+.018,v),.022,0xffba37,6)
   }
 }
 ivy.push([X+2.58,Y+lip,Z-.22,.48,.76,'z',0,1,{seed:812}])
 // A scuffed water can with a swinging handle, and two discarded tins.
 rod(P(2.78,0,-.93),P(2.78,.37,-.93),.144,0xe8cf98)
 for(const y of [.02,.28,.36])rod(P(2.78,y,-.93),P(2.78,y+.027,-.93),.15,y===.28?teal:bronze)
 for(const s of [-1,1])rod(P(2.78,.35,-.93+s*.12),P(2.78,.495,-.93+s*.06),.016,iron,6)
 rod(P(2.78,.495,-.99),P(2.78,.495,-.87),.023,bronze)
 for(const [x,z,a,c] of [[2.41,1.66,.49,paint],[-2.04,-2.48,2.2,teal]]){
   const tin=u=>P(x+u*cos(a),.057,z+u*sin(a))
   rod(tin(-.09),tin(.09),.057,0xc2b9a1)
   rod(tin(-.06),tin(.045),.059,c)
   rod(tin(.09),tin(.096),.044,iron)
 }
 const growth=green.finish(scene,'Long Common · garden at the pump')
 const water=flow(scene)
 return (t,cam)=>{
   const d=hypot(cam.position.x-X,cam.position.z-Z)
   growth.visible=d<93
   water.visible=d<131
   if(water.visible)water.material.uniforms.time.value=t
 }
}

// Pool and stream share one draw. The jet narrows as the water accelerates.
// Its point of impact anchors the moving foam and expanding ring fronts.
function flow(scene){
 const p=[0,level,0],uv=[0,-1],ix=[]
 for(let i=0;i<=48;i++){
   const a=i*PI/24
   p.push(2.054*cos(a),level,2.054*sin(a));uv.push(0,-1)
   if(i)ix.push(0,i+1,i)
 }
 for(let i=0;i<=14;i++){
   const t=i/14,r=.064/sqrt(1+1.6*t),d=2.32-.753-.201*t
   for(let j=0;j<=10;j++){
     const a=j*PI/5,u=d+r*cos(a),v=r*sin(a),n=p.length/3
     p.push(.8*u+.6*v,1.334-.27*t-.429*t*t,.8*v-.6*u)
     uv.push(a,t)
     if(i&&j)ix.push(n-12,n-1,n,n,n-11,n-12)
   }
 }
 // Tiny flecks of spray use the same clock and geometry buffer. Their
 // flight times follow the height of each arc above the waterline.
 for(let i=0;i<18;i++){
   const a=i*2.4,r=.07+.023*(i%5),n=p.length/3
   for(const [x,y,z] of [[0,.021,0],[-.014,0,-.01],[.014,0,-.01],[0,-.016,.016]]){
     p.push(1.098+r*cos(a)+x,level+y,-.824+r*sin(a)+z)
     uv.push(a,2)
   }
   ix.push(n,n+1,n+2,n,n+2,n+3,n,n+3,n+1,n+1,n+2,n+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix)
 const mat=new T.ShaderMaterial({
   uniforms:{time:{value:0}},side:T.DoubleSide,
   vertexShader:`uniform float time;
     varying vec3 local;
     varying vec2 flow;
     void main(){
       local=position;flow=uv;
       if(uv.y>1.5){
         float flight=.23+.12*sin(uv.x*5.);
         float age=fract(time/flight+uv.x);
         local.y+=4.91*flight*flight*age*(1.-age);
         local.xz+=vec2(cos(uv.x),sin(uv.x))*.16*age;
       }
       gl_Position=projectionMatrix*modelViewMatrix*vec4(local,1.);
     }`,
   fragmentShader:`uniform float time;
     varying vec3 local;
     varying vec2 flow;
     void main(){
       vec3 col;
       if(flow.y<0.){
         vec2 p=local.xz;
         float wave=sin(p.x*18.+sin(7.*p.y-time)+time*2.)*cos(23.*p.y+time*1.6);
         float d=length(p-vec2(1.098,-.824))+.018*wave;
         float edge=smoothstep(1.76,2.05,length(p));
         float ripple=cos(d*24.-5.4*time);
         float foam=1.-smoothstep(.06,.22,d+.045*wave+.028*ripple);
         float glint=smoothstep(.86,1.,wave+.18*ripple);
         float arc=smoothstep(.79,.99,ripple)*max(0.,1.-.48*d);
         col=mix(vec3(.064,.36,.38),vec3(.018,.12,.14),edge);
         col+=vec3(.5,.64,.59)*(.07*wave+.8*foam+.34*glint+.58*arc);
       }else if(flow.y>1.5){
         col=vec3(.79,.97,1.);
       }else{
         float strand=cos(5.*flow.x+.83*sin(21.*flow.y-17.*time+flow.x));
         col=mix(vec3(.18,.58,.63),vec3(.82,.99,1.),smoothstep(.14,.89,strand));
       }
       gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
     }`
 })
 const mesh=new T.Mesh(g,mat)
 mesh.name='Long Common · running water'
 mesh.position.set(X,Y,Z)
 scene.add(mesh)
 return mesh
}
