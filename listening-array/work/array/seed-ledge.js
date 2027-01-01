import {seedStair,seedPorch} from './plains-plan.js'
import {random} from './highland-stone.js'
import {survey} from './plains-bend.js'
import {rockGrain} from './coast-air.js'
import {limestone} from './coast-rock.js'
import {MeshLambertMaterial} from 'three'

const {sin,cos,min,max,ceil}=Math
export const soilTop=i=>10.85-.94*i
// Fan out the left end of the landing to catch the diagonal top step.
export const porchEdge=x=>min(1.34+1.474*(x+3.7),
  1.53-.042*(x+.1)**2+.12*sin(1.36*x-.05)+1.02*max(0,min(1,(-x-1.64)/1.19)))
export const arc=(x,i)=>3.18+1.38*i-.058*(x-.25+.31*i)**2+.16*sin(1.17*x+i*.87)+.07*cos(x*2.12+i)
export const sack=[2.48,arc(2.48,2)-.69]
const step={step:true}
const top=12,n=21
const treadHeight=i=>top-i*.25
const width=t=>1.055+.084*cos(7.5*t)+.1*t
const lift=([x,z],y)=>[x,y,z]
const between=([x,z],[X,Z],t)=>[x+t*(X-x),z+t*(Z-z)]

// Keep the courses in the plains' survey coordinates, but wrap the
// fine grain around vertical cuts as well as across the tops of steps.
export const seedStoneGrain=`
 vec3 seedStone(sampler2D rockMap,vec3 bed,vec3 site,vec3 N){
   vec3 w=pow(abs(N),vec3(4.));
   w/=w.x+w.y+w.z;
   vec3 color=limestoneBed(rockMap,bed,N,site.zy*.154)*w.x
             +limestoneBed(rockMap,bed,N,site.xz*.154)*w.y
             +limestoneBed(rockMap,bed,N,site.xy*.154)*w.z;
   vec3 grain=texture2D(rockMap,(site.xy+site.z*vec2(.76,-.57))*.52).rgb;
   return color*(1.04+.24*(grain.b-.5)+.26*(grain.g-.5));
 }
`
export function seedStoneLight(mesh,rockMap){
 const {position,uv}=mesh.geometry.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,...survey(position.getX(i),position.getZ(i)))
 const material=mesh.material=new MeshLambertMaterial({map:rockMap,vertexColors:true})
 material.customProgramCacheKey=()=>'seed-limestone'
 material.onBeforeCompile=shader=>{
   const v='varying vec3 vBed; varying vec3 vSite;\n'
   shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n vBed=vec3(uv.x,position.y,uv.y); vSite=position;')
   shader.fragmentShader=v+rockGrain+limestone+seedStoneGrain+shader.fragmentShader.replace('#include <map_fragment>',`
     vec3 N=normalize(cross(dFdx(vSite),dFdy(vSite)));
     diffuseColor.rgb*=seedStone(map,vBed,vSite,N);`)
 }
}

// Cut each tread as a single piece across the grain. The lower stair
// opens into the field, the upper end turns in across the threshold.
export function limestoneGarden({k,hit,face},solid){
 const rng=random(17407),shade=random(815)
 k?.group('plainSeedStone')
 const rock=(v,c)=>face(v,c,'wall')
 // Slice the same footprints as the visible ledges. A single rectangular
 // collider on a turning stair would catch the player two treads early.
 function support(poly,h,flags=step){
   if(!solid)return
   const xs=poly.map(a=>a[0]),lo=min(...xs),hi=max(...xs)
   const count=ceil((hi-lo)/(flags.incline?.12:.24)),w=(hi-lo)/count
   for(let j=0;j<count;j++){
     const x=lo+w*(j+.5)
     let l=Infinity,r=-Infinity
     for(let i=0;i<poly.length;i++){
       const [a,b]=poly[i],[c,d]=poly[(i+1)%poly.length]
       if((a<x)===(c<x))continue
       const z=b+(x-a)*(d-b)/(c-a)
       l=min(l,z);r=max(r,z)
     }
     if(l<r)hit(x-w/2,x+w/2,5.5,h,l,r,flags)
   }
 }

 // The rock face under each shelf is continuous. Chips along the lip,
 // a shallow undercut and a splayed foot expose the limestone courses.
 function shelf(left,right,back,front,h,soil=false){
   const count=ceil((right-left)/.54)
   const line=Array.from({length:count+1},(_,i)=>{
     const x=left+(right-left)*(i+(i&&i<count?rng(-.26,.26):0))/count
     const z=front(x)+rng(-.06,.06),rear=back(x)
     const lip=soil?.24+rng(-.045,.083):.1
     const split=h-.26+.063*sin(2*x+h)+rng(-.043,.043)
     return {x,z,rear,edge:z-lip,cut:[
       [x,h,z-rng(.045,.097)],[x,h-rng(.046,.11),z],[x,split,z+rng(-.045,.034)],
       [x,split-.04,z-.062],[x,h-.72+rng(-.085,.1),z+rng(-.025,.136)],
       [x,5.51,z+rng(.19,.53)]
     ]}
   })
   support([...line.map(a=>[a.x,a.z]),...line.map(a=>[a.x,a.rear]).reverse()],h)
   if(!k)return
   for(let i=0;i<count;i++){
     const a=line[i],b=line[i+1]
     const bed=soil?h-.067:h
     const inset=soil?.055:0
     const inner=q=>[q.x,h,q.edge],outer=q=>[q.x,bed,q.edge+inset]
     const rear=q=>[q.x,bed,q.rear]
     if(soil){
       face([rear(a),outer(a),outer(b),rear(b)],k.mul(0x725032,shade(.89,1.07)),'wall')
       rock([outer(b),outer(a),inner(a),inner(b)],0xbab2a2)
     }else rock([rear(a),inner(a),inner(b),rear(b)],0xfff8eb)
     rock([inner(a),a.cut[0],b.cut[0],inner(b)],0xfff4dc)
     for(let j=0;j<a.cut.length-1;j++){
       const c=k.mul([0xfffaf2,0xebe6da,0xb8b1a5,0xe4ded4,0xcfc8bf][j],shade(.94,1.04))
       rock([a.cut[j+1],b.cut[j+1],a.cut[j]],c)
       rock([a.cut[j],b.cut[j+1],b.cut[j]],c)
     }
   }
   for(const a of [line[0],line.at(-1)]){
     const end=[[a.x,h,a.rear],...a.cut,[a.x,5.51,a.rear]]
     rock(a===line[0]?end:end.reverse(),0xe4dfd4)
   }
 }
 shelf(-4.18,4.39,()=>-4.05,porchEdge,top)
 for(let i=0;i<3;i++){
   const back=x=>i?arc(x,i-1)-.14:porchEdge(x)-.19
   shelf([-3.86,-4.38,-4.04][i],[4.18,4.77,4.57][i],back,x=>arc(x,i),soilTop(i)+.067,true)
 }

 // Wide, irregular shelves taper back into the continuous ridge on
 // both flanks. The planted soil dies into bare stone at the ends.
 function spur(x,z,w,d,h,seed){
   const outline=[[-.94,-.31],[-1,.16],[-.71,.64],[-.18,1],[.59,.78],[1,.24],[.84,-.58],[.22,-1],[-.61,-.84]]
   const edge=outline.map(([u,v],i)=>[x+w*(u+.09*sin(i*4.7+seed)),z+d*(v+.11*cos(i*3.71+seed))])
   support(edge,h)
   if(!k)return
   const ring=(scale,y,jitter,offset)=>edge.map(([a,b],i)=>[
     x+(a-x)*scale,y+jitter*sin(i*2.65+seed),z+(b-z)*scale+offset])
   const fall=.24+.16*(1+cos(1.71*seed)),cap=.74+.15*sin(3.51*seed)
   const rings=[ring(1.15,5.55,0,.18),ring(1,h-fall-.35,.12,.02),ring(.97,h-fall-.24,.12,-.036),
     ring(.99,h-fall-.11,.096,0),ring(cap,h,.084,-.055)]
   for(let i=0;i<edge.length;i++){
     const j=(i+1)%edge.length
     const c=k.mul(0xe5e0d8,rng(.93,1.04))
     for(let t=0;t<rings.length-1;t++){
       const a=rings[t],b=rings[t+1],tone=t===1?0xb9b3aa:c
       rock([a[i],a[j],b[i]],tone)
       rock([b[i],a[j],b[j]],tone)
     }
     rock([rings[4][i],rings[4][j],[x,h+.051,z]],0xf4efe7)
   }
 }
 const shoulders=[
   [-.4,-5.86,4.28,1.95,15.36],[-4.37,-5.11,2.05,2.22,14.89],[4.43,-5.27,2.07,2.54,14.56],
   [-4.56,-2.82,1.89,2.76,13.63],[4.54,-2.74,1.92,2.46,13.83],
   [-5.48,-.82,1.36,1.51,12.78],[4.97,-.43,1.88,1.74,12.53],
   [5.77,1.07,2.14,1.91,11.44],[5.12,2.64,1.53,1.59,10.66],
   [5.91,3.45,2.15,1.84,9.81],[4.58,4.35,1.38,1.28,9.43],
   [4.72,5.26,1.69,1.33,8.56],[2.96,5.86,1.35,.81,8.13],
   [-3.56,2.32,.68,.81,11.21],[-4.05,3.42,.78,1,10.33],
   [-4.09,4.72,.94,1.02,9.66],[-3.86,5.66,1.14,1.1,8.76],
   [-2.84,6.1,1.38,1.08,8.17],[-3.29,7.32,.98,.92,7.66],
   [-1.11,6.14,1.58,.65,7.9],[.95,6.1,1.14,.75,7.76]
 ]
 shoulders.forEach((args,i)=>spur(...args,i))
 // Where the route cuts through the hillside leave an uneven bank
 // growing out of the outer edge. The last few steps run out into grass.
 for(const [i,reach,w,d,rise] of [[1.87,1.88,1.92,1.82,.51],[5.53,1.93,2.06,1.93,.28],
    [9.27,1.96,2.16,1.54,.25],[12.44,1.69,1.84,1.8,.23],[16.21,1.57,1.68,1.33,.16]]){
   const t=i/n
   const [x,z]=seedStair(t,-width(t)-reach)
   spur(x,z,w,d,treadHeight(i)+rise,i+20)
 }
 const cut=(i,s)=>seedStair(i/n,width(i/n)*s)
 for(let i=0;i<n;i++){
   // Set the top tread just proud of the overlapping landing.
   const h=treadHeight(i)+(i===0?.005:0)
   const a=cut(i,-1),b=cut(i+1,-1),c=cut(i+1,1),d=cut(i,1)
   // The walk slope runs between the actual nosings, including through
   // the narrow inside turn. Extrapolate it under the capsule's rim so
   // a high tread further around the bend never blocks the next step.
   const run=(x,z,l,r)=>(r[0]-l[0])*(z-l[1])-(r[1]-l[1])*(x-l[0])
   support([a,b,c,d],h,{step:true,incline:(X,Z)=>{
     const x=X-seedPorch.x,z=Z-seedPorch.z
     const from=run(x,z,a,d),to=run(x,z,b,c)
     return min(top,h+.125-.25*from/max(.35,from-to))
   }})
   if(!k)continue
   const A=lift(a,h),D=lift(d,h)
   const front=[],bevel=[]
   for(const t of [0,.11,.38,.73,.93,1]){
     const p=between(b,c,t),q=between(a,d,t)
     const offset=rng(.04,.107)
     front.push(lift(between(p,q,offset),h))
     bevel.push(lift(p,h-rng(.024,.06)))
   }
   for(let j=0;j<front.length-1;j++){
     const l=bevel[j],r=bevel[j+1]
     rock([front[j],l,r,front[j+1]],0xfff8eb)
     rock([lift([l[0],l[2]],h-.29),lift([r[0],r[2]],h-.29),r,l],0xe7ded1)
   }
   rock([A,...front,D],0xfff7e5)
   rock([lift(a,5.55),lift(b,5.55),bevel[0],front[0],A],0xded9d2)
   rock([lift(c,5.55),lift(d,5.55),D,front.at(-1),bevel.at(-1)],0xded9d2)
 }
 k?.group('plainSeedHouse')
}

