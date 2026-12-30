import * as T from 'three'
import {soil,station,trailLength,crown,highlandGround as ground} from './highland-plan.js'
import {limestone,fernStone} from './coast-rock.js'
import {weatherTexture,rockGrain} from './coast-air.js'
const {sin,cos,max,min,abs,sqrt,hypot,PI,floor}=Math
export function random(seed){
 return (a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
// The approach and the bed inside Crosscut share this texture and scale.
let mountainField
export function highlandField(){
 return mountainField??=weatherTexture(random(441))
}
// Share the sea balcony's weathered chalk. Sample both noise scales
// in world units to keep the streaks consistent across adjoining beds.
export const chalkSample=`
  vec3 soil=texture2D(map,uv).rgb;
  vec2 sand=texture2D(map,uv*.29+.05*soil.r).rg;
  vec3 chalk=mix(vec3(.17,.18,.16),vec3(.48,.396,.263),soil.r);
  float grain=.36+.55*soil.r+.43*soil.b+.35*sand.r+.1*smoothstep(.57,.61,soil.g);
`
// Copper, ochre and green mica crop out through one shared broken
// limestone grain. Keep a second scale of small marks for close views.
function rockMaterial(map){
 const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true})
 m.customProgramCacheKey=()=>'mountain-grain'
 m.onBeforeCompile=o=>{
   o.vertexShader='attribute float outcrop; varying float bed;\n'+
     o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbed=outcrop;')
   o.fragmentShader='varying float bed;\n'+o.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
     #include <color_fragment>
     if(bed>0.){
       vec2 uv=vMapUv;
       ${chalkSample}
       // Retain the sculpted light on the facets and the dark recesses.
       float light=.09+dot(vColor.rgb,vec3(.66,1.07,.23));
       vec3 tint=mix(vec3(.62,.87,1.12),vec3(.96,.91,.8),smoothstep(.23,.64,light));
       diffuseColor.rgb=mix(diffuseColor.rgb,chalk*grain*light*tint*diffuse,bed);
     }else{
       vec3 g=texture2D(map,vMapUv).rgb;
       vec2 vein=texture2D(map,vMapUv*vec2(.41,.6)+.017*g.g).rg;
       float s=g.r*.44+g.g*.29+vein.x*.27;
       float cut=smoothstep(.57,.583,s)-smoothstep(.583,.599,s);
       float shade=mix(.55,1.24,g.r*.51+g.g*.32+g.b*.17)+.24*cut;
       diffuseColor.rgb*=shade+.06*smoothstep(.49,.65,vein.y);
     }
   `)
 }
 return m
}
function bank(scene,stone){
 const p=[],uv=[],rgb=[],outcrop=[],tints=new Map()
 function tri(a,b,c,color,f=1,g=f,h=f,exposed=false){
   const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]
   const dx=abs(v*z-w*y),dy=abs(w*x-u*z),dz=abs(u*y-v*x)
   const j=dx>max(dy,dz)?2:0,k=dy>max(dx,dz)?2:1
   for(const q of [a,b,c]){
     const tint=typeof color==='function'?color(q):color
     if(!tints.has(tint))tints.set(tint,new T.Color(tint))
     const {r:R,g:G,b:B}=tints.get(tint)
     p.push(...q)
     // Project each face on its broadest plane so the weathering
     // cannot stretch into long lines on a slanted vertical wall.
     if(!exposed)uv.push(q[j]*.125,q[k]*.18)
     else if(k===2)uv.push(q[0]*.132,q[2]*.132)
     else if(j===2)uv.push(-q[1]*.075,q[2]*.132+q[1]*.04)
     else uv.push(q[0]*.132-q[1]*.04,q[1]*.075)
     outcrop.push(exposed&&(typeof color!=='function'||R>=G)?1:0)
     const shade=q===a?f:q===b?g:h
     rgb.push(R*shade,G*shade,B*shade)
   }
 }
 const quad=(a,b,c,d,col,u=1,v=u,exposed=false)=>{tri(a,b,c,col,u,u,v,exposed);tri(c,d,a,col,v,v,u,exposed)}
 function finish(name){
   const geom=new T.BufferGeometry()
   for(const [key,a,n] of [['position',p,3],['uv',uv,2],['color',rgb,3]])
     geom.setAttribute(key,new T.Float32BufferAttribute(a,n))
   geom.setAttribute('outcrop',new T.Uint8BufferAttribute(outcrop,1))
   const m=new T.Mesh(geom,stone)
   m.name='Highland · '+name;m.matrixAutoUpdate=false;m.castShadow=true
   scene.add(m)
   return m
 }
 return {tri,quad,finish}
}
const grades=[[0,.98],[.09,1.03],[.16,.99],[.27,.91],[.284,1],[.4,.97],[.49,.91],[.51,.96],[.72,.9],[.74,.86],[.78,.92],[.953,.87],[1,.79]]
// Eroded horizontal beds. Each layer shares the faults in the previous
// one so deep fissures continue all the way through the outcrop.
export function strata({tri,quad},rnd,{overhang=false}={}){
 return (x,z,w,d,b,h,green=.0,landing=false,lean=0,coarse=false,taper=0)=>{
   const rise=h-b,small=rise<2.68,coastal=rise>24
   const climb=x>=221&&x<278&&z< -681&&h>=74
   const n=landing?12:small?6:coarse?9:coastal?11:10,start=rnd(0,6)
   const shape=landing?[[-1,-.69],[-.76,-1],[0,-1],[.75,-1],[1,-.7],[1,.28],[.96,.81],[.76,1],[-.19,1],[-.86,.98],[-1,.71],[-1,-.27]]:
      Array.from({length:n},(_,j)=>{const a=2*PI*j/n+start;return [cos(a)*rnd(.88,1.04),sin(a)*rnd(.9,1.04)]})
   const bands=landing?[[0,1.04],[.4,.86],[.52,.96],[.76,.91],[.82,1.03],[.958,1.02],[1,1]]:
      small?[[0,1],[.65,.93],[1,.72]]:coarse?[[0,1.03],[.13,1],[.52,.87],[.56,.99],[.92,.84],[1,.71]]:coastal?grades:[[0,1],[.35,.91],[.6,.86],[.68,1],[.93,.95],[1,.86]]
   let prev
   const c=rnd(.85,1.21)
   for(let j=0;j<bands.length;j++){
     const [t,r]=bands[j]
     const next=shape.map(([a,u],i)=>{
       const rim=landing&&t===1
       // Windward crags keep broad lower beds, then lose width at
       // successive faults. Tilt the surviving crowns towards the sea.
       const shoulder=taper*max(0,(t-.42)/.58)**1.38
       const k=rim?1:(r+(landing?.037:.06)*sin(i+j+start))*(1-shoulder)
       const tilt=shoulder*(a*.071-u*.09)
       return [x+w*k*a+t*lean,rim?h:b+rise*(t+.032*sin(i*.72+start)+.013*cos(i+j)+tilt),z+d*k*u]
     })
     // Suspended beds expose their lowest ring. Follow each fault
     // around a chipped edge into the shaded stone beneath the span.
     if(j===0&&overhang){
       const center=[x,b-.1,z]
       const bevel=next.map(([X,Y,Z],i)=>[
         x+.91*(X-x),Y-.24-.09*sin(i+start),z+.86*(Z-z)
       ])
       for(let i=0;i<n;i++){
         const q=(i+1)%n
         quad(next[i],next[q],bevel[q],bevel[i],0x8a8071,c*.84,c*.59)
         tri(bevel[i],bevel[q],center,0x5e6964,c*.94,c*.94,c*.58)
       }
     }
     if(prev)for(let i=0;i<n;i++){
       const q=(i+1)%n,A=prev[i],B=prev[q],C=next[q],D=next[i]
       const u=B[2]-A[2],v=A[0]-B[0],sun=(u*.48+v*.8)/(hypot(u,v)||1)
       const lip=r>bands[j-1][1]+.036
       const col=t===1&&green?(landing?0x88a74e:0x567742):
          lip?0x394646:A[1]< -12?0x355759:
          sun>.55?0xd8bd8e:sun>-.1?0xb29c7f:sun>-.56?0x8a8071:0x5e6964
       const light=c*(.83+sun*.15)
       quad(A,B,C,D,col,light*rnd(.47,.83),light*rnd(.91,1.13),climb&&!(t===1&&green))
       if(!coarse&&!small&&j>1&&rnd()<.4){
         const point=(a,v0)=>A.map((p,i)=>p+a*(B[i]-p)+v0*(D[i]-p)+(i===0?u:i===2?v:0)*.003)
         tri(point(.04,.05),point(.79,.015),point(.15,.1),0x354340,.77)
       }
     }
     prev=next
   }
   for(let i=0;i<n;i++)tri(prev[i],prev[(i+1)%n],[x+lean,landing?h:h+rise*.047,z],
     green?(landing?0xb3c45d:0x7f993b):0xcfb784,rnd(.66,1.05),.86,1.14,climb&&!green)
 }
}
function trailSurface(scene,field){
 const {l,r,n,s,w,h,offset,arc,rim}=soil,pos=[],colors=[],uv=[],indices=[]
 const edge=new Float32Array(rim.paint.length+rim.extra.length*2)
 edge.set(rim.paint)
 const tint=new T.Color()
 for(let z=n;z<=s;z++)for(let x=l;x<=r;x++){
   const i=pos.length/3,y=h[i],a=arc[i],d=offset[i]
   pos.push(x,y,z)
   const moss=.57*sin(.41*x-.13*z)+.5*cos(.21*x+.43*z)+.3*sin(.81*x+z)
   const cave=x<=230&&z< -645,shore=cave&&z< -700
   const algae=cave&&y<crown-.04
   tint.setHex(algae?0x3b6763:cave&&!shore?0x52754b:moss>.58?0x9eb556:moss<-.32?0x577243:0x839b47)
   const light=cave&&!shore?.76+.15*cos(.33*z):.94+.14*moss-.06*min(5,max(0,-d-4))
   colors.push(tint.r*light,tint.g*light,tint.b*light)
   uv.push(cave?6:min(10,max(-10,d)),a)
   if(x===l||z===n)continue
   const cell=rim.cells.get(i-w-1)
   if(cell)for(const {p,q,r} of cell)indices.push(p.i,q.i,r.i)
   else if(max(y,h[i-1],h[i-w],h[i-w-1])> -18)indices.push(i-w-1,i-1,i-w,i-1,i,i-w)
 }
 for(const [x,y,z,chalk,grey] of rim.extra){
   const i=soil.idx(Math.round(x),Math.round(z))
   edge[uv.length]=chalk;edge[uv.length+1]=grey
   pos.push(x,y,z)
   colors.push(colors[3*i],colors[3*i+1],colors[3*i+2])
   uv.push(uv[2*i],uv[2*i+1])
 }
 const g=new T.BufferGeometry()
 for(const [key,a,k] of [['position',pos,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(a,k))
 g.setAttribute('shore',new T.BufferAttribute(edge,2))
 g.setIndex(indices);g.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({map:field,vertexColors:true})
 mat.customProgramCacheKey=()=>'moss-path'
 mat.onBeforeCompile=o=>{
   o.vertexShader='attribute vec2 shore; varying vec2 bedrock; varying vec3 place;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplace=position;bedrock=shore;')
   o.fragmentShader=rockGrain+limestone+fernStone+'varying vec2 bedrock; varying vec3 place;\n'+o.fragmentShader.replace('#include <map_fragment>','')
    .replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 p=place;
     vec2 uv=p.xz*.132+p.y*vec2(-.048,.061);
     ${chalkSample}
     float worn=.98+.17*cos(.18*vMapUv.y)+.11*sin(.32*vMapUv.y);
     float rim=abs(vMapUv.x)+.62*(sand.r-.5)+.86*(soil.g-.5);
     float foot=(1.-smoothstep(worn-.29,worn+.55,rim))*smoothstep(10.,14.,vMapUv.y);
     float t=smoothstep(.06,.52,1.-abs(normalize(cross(dFdx(p),dFdy(p))).y));
     vec3 gravel=mix(vec3(.339,.235,.122),vec3(.84,.682,.391),sand.r);
     diffuseColor.rgb=mix(mix(diffuseColor.rgb,gravel,foot),chalk,t);
     diffuseColor.rgb*=grain;
     vec3 N=inverseTransformDirection(cross(dFdx(vViewPosition),dFdy(vViewPosition)),viewMatrix);
     if(bedrock.x>0.){
       // Wrap the grain from the crown over either exposed side.
       vec3 w=N*N;w*=w;w/=dot(w,vec3(1.));
       vec3 ledge=w.x*limestoneSample(map,p,N,p.zy*.148,false)
                 +w.y*limestoneSample(map,p,N,p.xz*.148,false)
                 +w.z*limestoneSample(map,p,N,p.xy*.148,false);
       float wear=smoothstep(.04,.88,bedrock.x+.42*(soil.r-.5));
       diffuseColor.rgb=mix(diffuseColor.rgb,ledge,wear);
     }
     // The last few centimetres under the chalk and the returns at
     // both ends are part of this mesh. Match the outboard faces.
     if(bedrock.y>0.){
       vec2 faceUV=vec2(abs(N.x)>abs(N.z)?p.z:p.x,p.y)*vec2(.121,.17);
       vec3 face=vec3(.294,.304,.289)*fernStone(map,p,faceUV);
       diffuseColor.rgb=mix(diffuseColor.rgb,face,smoothstep(.02,.84,bedrock.y));
     }
    `)
 }
 const m=new T.Mesh(g,mat);m.name='Highland · fern walk'
 m.matrixAutoUpdate=false;m.receiveShadow=m.castShadow=true;scene.add(m)
 return m
}
// A single massive cushion of rock behind the trail supports the highest
// pins. The seaward wall belongs to the walkable surface itself.
export function geology(scene){
 const rnd=random(27836),field=highlandField(),stone=rockMaterial(field)
 const far=bank(scene,stone),near=bank(scene,stone),bed=strata(far,rnd)
 const floor=trailSurface(scene,field)
 for(const [x,z,w,d,h,lean,taper] of [
   [249,-587,42,44,94,-11,.57],[253,-633,57,42,122,-4,.62],
   [304,-596,44,53,92,-15,.56],[306,-640,42,33,102,-11,.63],
   [277,-631,39,26,112,5,.53],[332,-595,22,42,71,-9,.4],
   [207,-638,51,27,109,-2,.49],[161,-637,28,31,83,13,.51]
 ])bed(x,z,w,d,-20,h,1,false,lean,false,taper)
 // A broken spine above the falls. Staggered secondary peaks give
 // the ridge a saddle and a descending shoulder behind the receiver.
 const crest=strata(far,random(197245))
 for(const [x,z,w,d,b,h,lean,taper] of [
   [207,-618,23,26,63,148,-7,.76],[187,-621,17,22,77,131,3,.69],
   [215,-589,19,20,68,123,-4,.47],[168,-632,18,22,52,108,8,.63],
   [275,-603,28,23,54,126,-9,.61],[286,-589,17,21,49,113,-6,.73],
   [311,-584,16,18,41,85,-4,.47],[328,-571,12,14,33,68,-5,.42]
 ])crest(x,z,w,d,b,h,1,false,lean,false,taper)
 // Consume the old seaward spurs' random sequence without drawing any
 // false footholds. This keeps the inland skyline and paving unchanged.
 const skip=strata({tri(){},quad(){}},rnd)
 for(let a=3;a<trailLength-2;a+=6.85){
   const t=station(a,-14.9),q=station(a,-27)
   const h=t.y+16+6*sin(a*.14)+rnd(0,11)
   // Keep the inner spur out of the earlier bend in the path.
   if(q.x>336)q.z=min(q.z,-564)
   if(a<407){
     // Descend in smaller spurs toward the eastern sea arch. Otherwise
     // the inland row rises past the saddle when seen from Rain Gate.
     const east=max(0,min(1,(q.x-295)/47))*max(0,min(1,(q.z+627)/62))
     const height=min(126,h+rnd(11,35))
     bed(q.x,q.z,13,13,-18,height-east*max(0,height-74),rnd()<.58,false,-4*east,true,.5*east)
   }
   bed(t.x,t.z,rnd(5.9,8.1),rnd(5.8,8.3),-18,h,1,false,rnd(-1,1))
   const u=station(a,15.67)
   if(a>17&&a<425)skip(u.x,u.z,rnd(4,6.8),rnd(4,7),-19,u.y-rnd(2,19),rnd()<.22,false,0,true)
 }
 for(const [x,z,w,d,h] of [[395,-502,21,23,19],[423,-529,11,14,6],[468,-567,32,21,32],
   [490,-578,18,23,9],[487,-704,44,27,35],[390,-777,19,27,27],[362,-749,8,5,6],
   [253,-818,31,18,31],[146,-804,22,13,26],[129,-792,9,14,11],[116,-739,6,6,4],[70,-701,19,24,25]]){
   bed(x,z,w,d,-19,h,1,false,-w*.17,true)
   for(let i=0;i<6;i++)bed(x+rnd(-w,w),z+rnd(-d,d),w*rnd(.17,.58),d*rnd(.2,.55),-19,h*rnd(.11,.9),i%3===0,false,0,true)
 }
 // Inset stone fragments stop at the foot of the natural climb. The
 // treads become progressively sparser as the old service walk fades.
 const chip=strata(near,rnd)
 for(let a=.75;a<392;a+=rnd(.43,.82)){
   const paving=a<33||a>110&&a<136||a>212&&a<235||a>304&&a<315
   if(!paving&&rnd()<.87)continue
   const l=rnd(-1.13,-.63),r=rnd(.66,1.14),mid=rnd(-.39,.48)
   const row=rnd()<.56?[[l,r]]:[[l,mid-.042],[mid+.04,r]]
   for(const [u,v] of row){
     const w=v-u,h=rnd(.28,.43)
     const point=(t,j,dy=0)=>{
       const {x,z}=station(a+j*h,u+w*t)
       return [x,ground(x,z)+.05+dy,z]
     }
     const rim=[[.04,.06],[.85,0],[1,.18],[.97,.86],[.83,1],[.12,1.08],[0,.8]].map(([m,n])=>point(m,n))
     const tint=rnd()<.69?0xc2ad80:0xb3a77e
     if(a<14.1)continue // The original campus paving reaches the last pier.
     for(let i=0;i<rim.length;i++){
       const A=rim[i],B=rim[(i+1)%rim.length]
       near.tri(A,B,point(.5,.55,.017),tint,.88,.97,1.09)
       const drop=q=>[q[0],q[1]-.11,q[2]]
       near.quad(drop(A),drop(B),B,A,0x706151,.46,.93)
     }
   }
 }
 for(let i=0;i<396;i++){
   const a=rnd(14,393),{x,z}=station(a,(i%2?1:-1)*rnd(1.44,8.4)),y=ground(x,z)
   const r=rnd(.12,.55)
   chip(x,z,r,r*.72,y-.88*r,y+.4*r,i%3===1)
 }
 return {field,bank:()=>bank(scene,stone),far:far.finish('mountain strata'),near:near.finish('lost paving'),floor}
}
