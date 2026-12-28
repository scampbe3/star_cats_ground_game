import {foreground} from './foreground.js'
import * as T from 'three'
import {sections,redBridge,nearBankSeat} from './river-plan.js'
import {bluffHeight as ground} from './bluff-plan.js'
import {patch} from './botany.js'
import {cloudPine} from './cloud-pine.js'
import {rocks,riverWear,tracks,riverLips} from './river-stone.js'
import {stoneContact} from './shore.js'
import {spall} from './spall.js'
import {handrail} from './incline.js'

const {sin,cos,PI,min,max,abs,hypot}=Math
const stone=0xe5d6b1,ash=0xab9e84,coral=0xbe452c,ink=0x223338,teal=0x396365,
  bronze=0xb68543,ochre=0xb95931,slate=0x716c57,shadow=0x454c49
const step={step:true},guard={cameraPass:true}

// Two skewed haunches cast in the sides of a thin span leave a head-high
// slot for wading beneath. The stairs pick up the original paved walks.
function bridge(solid,k,ivy,x,z,accent){
 const block=(a,b,h,H,c,d,col=stone,flags=step,mat='shell')=>{
   solid?.(x+a,x+b,h,H,z+c,z+d,flags)
   k?.slab(x+a,x+b,h,H,z+c,z+d,col,mat)
 }
 block(-5.4,5.4,1.69,2,-2.8,2.8,stone,step,'floor')
 for(const s of [-1,1]){
   for(let i=0;i<10;i++){
     const X=s*(9.58-i*.44),y=(i+1)*.2
     block(X-.22,X+.22,-.51,y,-2.8,2.8,i%4?stone:ash)
     if(!k)continue
     for(const side of [-1,1]){
       const v=z+side*2.16
       if((i+s+side)%6)k.slab(x+X-.209,x+X+.209,y,y+.012,v-.073,v+.073,accent,'wall')
     }
   }
   block(s*4.65-.81,s*4.65+.81,-1.7,1.7,-3.05,3.05,ash)
   block(s*3.39-.47,s*3.39+.47,.8,1.69,-2.85,2.85,ash)
   const side=z+2.68*s
   block(-5.4,5.4,2,2.22,s*2.68-.14,s*2.68+.14,ash,guard)
   solid?.(x-5.4,x+5.4,2.2,3.18,side-.11,side+.11,{...guard,step:true})
   for(const dir of [-1,1]){
     handrail(solid,[x+dir*9.38,1.31,side],[x+dir*5.16,3.18,side],.11,1.26)
   }
   if(!k)continue
   const {beam,line,profile,slab}=k
   const arch=(p,col,w)=>profile(p.map(([u,y])=>[x+u,y]),side-.13*w,side+.13*w,col)
   arch([[-5.41,1.96],[-5.41,.07],[-3.53,.07],[-2.45,1.13],[-1.27,1.54],
    [1.27,1.54],[2.45,1.13],[3.53,.07],[5.41,.07],[5.41,1.96]],stone,2.3)
   arch([[-4.89,1.81],[-4.89,1.63],[-3.23,1.63],[-2.83,1.84],[2.86,1.84],
     [3.23,1.63],[4.89,1.63],[4.89,1.81],[3.31,1.81],[2.92,2.02],[-2.92,2.02],[-3.31,1.81]],accent,2.42)
   for(const dir of [-1,1]){
     const v=x+dir*5.16
     const foot=[x+dir*9.38,1.23,side],top=[v,3.1,side]
     for(let i=0;i<=3;i++){
       const a=i/3,q=foot.map((t,j)=>t+(top[j]-t)*a)
       beam([q[0],q[1]-1.14,q[2]],q,.092,teal)
     }
     beam(foot,top,.094,accent,'iron',6)
     beam([foot[0],.67,side],[v,2.54,side],.046,teal,'iron',6)
     // Each clamp has one continuous cast face. Split it at the paint
     // boundaries so the outside of the stripe never shares a depth plane.
     const cut=y=>4.46+.33*(y-.63)/2.45
     const post=(bottom,top,col,cap=false)=>{
       const p=[[cut(bottom),bottom],[5.37,bottom],[5.37,top],[cut(cap?3.08:top),cap?3.08:top]]
       arch(p.map(([a,y])=>[a*dir,y]),col,2.74)
     }
     post(.65,2.19,stone)
     post(2.19,2.4,accent)
     post(2.4,3.29,stone,true)
     const r=x+dir*4.34
     slab(r-.3,r+.3,.18,.77,side-.39,side+.39,shadow)
     if(dir*s<0)ivy.push([v,3.16,side+.36*s,.9,1.62,'x',0,s])
   }
   // Dull brass handrail and open, salt-eaten fins. One panel is missing.
   line([[x-5.23,3.1,side],[x+5.23,3.1,side]],.088,bronze,'iron',6)
   for(let i=-5;i<=5;i++){
     const u=x+i*.86
     beam([u,2.18,side],[u+.21,3.1,side],.078,teal)
     if((i===2&&s===1)||i===5)continue
     const v=side+s*.04
     profile([[u+.13,2.29],[u+.75,2.29],[u+.86,2.68],[u+.23,2.68]],v-.06,v+.06,
        i%4===0?accent:stone,'wall')
   }
   for(let j=0;j<4;j++){
     const v=x-5.3+j*2.71
     slab(v,v+2.59,2.002,2.017,side-.56*s-.08,side-.56*s+.08,accent,'wall')
   }
 }
}

// Each bend shares one octagonal cut with the next span. Offset the
// cut by the half-angle tangent so the diagonal retains its full bore.
function collectorPipe(k,x,y,z){
 const run=1,rise=.97,span=hypot(run,rise),r=.34
 const ring=(u,v,dx,dy,radius=r)=>Array.from({length:8},(_,j)=>{
   const a=(j+.5)*PI/4,d=radius*cos(a)
   return [u+d*dx,v+d*dy,z-radius*sin(a)]
 })
 const wall=(u,radius)=>ring(u,y,0,1,radius)
 // Keep the collar on the straight, even on the shorter return.
 const band=min(213.64,x-run-.18)
 const rings=[
   ring(x,.61,1,0),
   ring(x,y-rise,1,run/(span+rise)),
   ring(x-run,y,rise/(span+run),1),
   wall(band),wall(band,.41),wall(band-.2,.41),wall(band-.2),wall(212)
 ]
 k.face(rings[0].slice().reverse(),teal,'iron')
 for(let i=1;i<rings.length;i++){
   const a=rings[i-1],b=rings[i]
   for(let j=0;j<a.length;j++){
     const n=(j+1)%a.length
     k.face([a[j],a[n],b[n],b[j]],i>=4&&i<=6?ochre:teal,'iron')
   }
 }
 k.face(rings.at(-1),teal,'iron')
}

// The shaft sheared just outside the bolted bearing on the mill wall.
function collector(solid,k,ivy){
 const z=-451.8,y=3.31
 const torn=[.29,.44,.36,.24,.32,.51,.48,.26,.21,.38,.28,.33,.25,.41,.57,.32]
 solid?.(210.03-Math.max(...torn),210.03,y-.38,y+.38,z-.38,z+.38)
 solid?.(210.03,210.32,y-1.17,y+1.17,z-1.17,z+1.17)
 solid?.(210.32,213,-.3,5.8,z-2.17,z+2.17)
 solid?.(213,217,-.3,1.06,z-2.17,z+2.17)
 if(!k)return
 const {beam,slab}=k
 k.group('island')
 slab(210.32,213,-.64,5.68,z-2.17,z+2.17,ash)
 slab(210.04,213.3,5.49,5.8,z-2.48,z+2.48,stone)
 slab(213,217,-.64,1.06,z-2.17,z+2.17,ash)
 slab(210.3,213.03,4.16,4.48,z-2.189,z+2.19,coral)
 for(const s of [-1,1]){
   slab(210.81,212.64,1.24,3.83,z+s*2.19-.03,z+s*2.19+.03,ink)
   for(let i=0;i<7;i++)slab(210.84,212.59,1.4+i*.32,1.52+i*.32,z+s*2.2-.06,z+s*2.2+.06,teal)
   collectorPipe(k,215+s*.56,2.57+s*.31,z+s*1.33)
 }
 ivy.push([211.84,5.8,z+2.53,2.91,2.91,'x',0,1],[210.04,5.8,z-.8,1.62,2.28,'z',0,-1])
 const at=(x,r=0,a=0)=>[x,y+cos(a)*r,z+sin(a)*r]
 beam(at(210.03),at(210.58),1.17,ink,'iron',12,true)
 for(let i=0;i<8;i++){
   const a=PI*i/4
   beam(at(209.94,.93,a),at(210.11,.93,a),.09,bronze,'iron',6,true)
 }
 // A recessed bore and a jagged, oxidised edge catch the light at the break.
 beam(at(209.98),at(210.08),.55,teal,'iron',16,true)
 beam(at(209.97),at(210.01),.305,0x0c1a20,'iron',16,true)
 const point=(i,r,lip=false)=>at(lip?210.03-torn[i]:209.98,r,i*2*PI/torn.length)
 for(let i=0;i<torn.length;i++){
   const j=(i+1)%torn.length
   const a=point(i,.38,true),b=point(j,.38,true),c=point(j,.29,true),d=point(i,.29,true)
   k.face([point(i,.38),a,b,point(j,.38)],teal,'iron')
   k.face([point(i,.29),point(j,.29),c,d],ink,'iron')
   k.face([a,d,c,b],i%3===0?0xcd9b62:i%3===1?0x945033:0xb27648,'iron')
 }
}

function ford(solid,k){
 for(let i=0;i<8;i++){
   const x=196.69+i*1.53,z=-445+sin(i*.84)*.24,h=.113+cos(i*2.3)*.037
   solid?.(x-.78,x+.78,-.74,h,z-1.1,z+1.1,step)
   if(!k)continue
   const p=[[-.78,-.83],[-.58,-1.14],[.41,-1.13],[.78,-.93],[.78,.95],[.39,1.19],[-.53,1.1],[-.78,.8]]
   const crown=p.map(([a,b])=>[x+a,h,z+b]),foot=p.map(([a,b])=>[x+a*.88,-.92,z+b*.91])
   for(let j=0;j<8;j++)k.face([foot[j],crown[j],crown[(j+1)%8],foot[(j+1)%8]],j%3?shadow:slate,'wall')
   k.face(crown.reverse(),i%4?0xd3c6aa:stone,'floor')
 }
}
// The original two-metre panels survive in short pairs at the trailheads.
// Farther on, only a corner or a spall breaks the contiguous worn dirt.
function footway(k,rnd){
 for(const [j,path] of tracks.slice(0,2).entries()){
   const tiles=j?[1.04,3.04,6.19,9.76,16.84,21.61]:[1.02,3.11,6.89,10.14,16.21,26.29,41.22]
   const L=path.getLength()
   for(const [id,dist] of tiles.entries()){
     const t=dist/L,p=path.getPointAt(t),v=path.getTangentAt(t)
     const f=id<2?1:id<4?.75:.45
     const angle=rnd(-.36,.28)*(1-f*.95)
     const dx=v.x*cos(angle)-v.z*sin(angle),dz=v.x*sin(angle)+v.z*cos(angle)
     // Key the first course to the campus grid before it breaks up.
     const face=(u,b)=>id===0||j===1&&id===1?
       j?[202+b,-427-2*id-u]:[155+u,-440+b]:
       [p.x+dx*u-dz*b,p.z+dz*u+dx*b]
     const sides=id===0?[-1,1]:[id%2?1:-1]
     for(const s of sides){
       const a=-.97*f,b=.95*f,u=s<0?-1.93*f:.045,h=s<0?-.045:1.93*f
       const polygon=[[a,u+.17*f],[a,h-.48*f],[a+.38*f,h],[b-.11*f,h],
          [b,h-.17*f],[b,u+.74*f],[b-.59*f,u],[a+.28*f,u]]
       const map=(x,z,y=0)=>{
         const [X,Z]=face(x,z)
         return [X,ground(X,Z)+.048+.008*x+y,Z]
       }
       const pts=polygon.map(([x,z])=>map(x,z))
       const tone=k.mul(0xcbb691,rnd(.69,.89))
       // Separate the two sides of a through-crack. Chips and grass show
       // where the missing strip has been washed down into the river.
       const chip=(points,color)=>{
         k.face(points,color,'floor')
         for(let i=0;i<points.length;i++){
           const A=points[i],B=points[(i+1)%points.length]
           k.face([B,A,[A[0],A[1]-.11,A[2]],[B[0],B[1]-.11,B[2]]],0x827662,'wall')
         }
       }
       if(id===0&&s<0||id>=3){
         const F=map(-.25*f,u),G=map(.27*f,h),A=map(-.09*f,u),B=map(.41*f,h)
         chip([...pts.slice(0,3),G,F,pts[7]],tone)
         chip([A,B,...pts.slice(3,7)],k.mul(tone,.84))
       }else chip(pts,tone)
       if(id===1){
         const q=s<0?u+.5*f:h-.59*f
         k.face([map(a+.27,q,.009),map(a+.41,q+.104,.009),
           map(b-.38,q+.103,.009),map(b-.34,q,.009)],0xb16945,'wall')
       }
     }
   }
   for(let i=0;i<L*3;i++){
     const t=rnd(),p=path.getPointAt(t),v=path.getTangentAt(t)
     const d=(rnd()>.5?1:-1)*rnd(.75,1.87)*(1-.44*t)
     const x=p.x-d*v.z,z=p.z+d*v.x
     if(rnd()<.39*t||riverWear(x,z)>.97)continue
     spall(k,x,ground(x,z),z,.12,.085,2,rnd(.061,.146))
   }
 }
}

// Basalt toes, moss and cattails along the outer banks. Smaller pieces
// are low enough to step over, with the larger spurs anchored in the hill.
const pines=[[184,-461,9,54],[199,-469,5.4,79],[221,-462,11,25],
 [225,-443,8,14],[215,-431,7,2],[186,-439,7,34],[194,-427,4.6,44]]
function outcrop(k,x,y,z,w,d,h,base){
 const n=w>1?9:6,top=y+h
 const ring=(r,H)=>Array.from({length:n},(_,i)=>{
   const a=PI*2*i/n+.57*x,R=r*(1+.104*sin(3*a+z+H))
   return [x+R*cos(a)*w,H,z+R*sin(a)*d]
 })
 const layers=[ring(1,base),ring(.994,y+.58*h),ring(.74,top)]
 for(let tier=1;tier<3;tier++){
   const u=layers[tier-1],v=layers[tier]
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     const col=tier===1?0x53584d:i%3?0x928265:0xb4a37e
     k.face([u[i],v[i],v[j],u[j]],k.mul(col,.64+.18*sin(x+3*i)),'iron')
   }
 }
 k.face(layers[2].reverse(),0x968974,'iron')
}
function stones(solid,k){
 for(const [x,z,w,d,h] of rocks){
   const y=ground(x,z)
   solid?.(x-.74*w,x+.74*w,y-1.6,y+h,z-d*.71,z+d*.71)
 }
 for(const [x,z,h,seed] of pines){
   const y=ground(x,z)
   solid?.(x-.34,x+.34,y-.56,y+.64*h,z-.34,z+.34,{tree:true})
   if(k)cloudPine({group(){},face:k.face},x,y,z,h,seed)
 }
}
// The slot at the river mouth cuts the original shelf right back to the
// viaduct. Extend both broken shoulders into the sea below the vines.
function seaCliff(solid,ivy){
 for(const {rim,centre} of riverLips){
   stoneContact(solid,rim,centre)
   const [x,h,z]=rim[1]
   ivy?.push([x-.31,h+.02,z+.05,1.43,4.6+sin(x),'x',0,1])
 }
}
// A weathered water-level gauge and the footings of a second mill bay.
function gauges(solid,k,ivy){
 for(const [x,z,h] of [[204.89,-470,2.64],[202,-458,1.8],[178,-426,1.45]]){
   solid?.(x-.31,x+.31,-.86,h,z-.28,z+.28)
   if(!k)continue
   const {slab}=k
   slab(x-.31,x+.31,-.88,h,z-.28,z+.28,stone)
   slab(x-.34,x+.34,h-.14,h,z-.31,z+.31,coral)
   slab(x-.21,x+.21,-.31,h-.3,z+.28,z+.31,teal)
   for(let i=0;i<(h-.14)/.11;i++){
     slab(x-.21,x+(i%5===0?.153:-.05),-.19+i*.11,-.15+i*.11,z+.3,z+.33,i%5?stone:0xf1ac38)
   }
 }
 for(const [x,z,H] of [[199,-463,3.76],[199,-460,1.21],[184,-454,6.1],[184,-458,6.1]]){
   const y=ground(x,z)
   solid?.(x-.61,x+.61,y-1,H,z-.71,z+.71)
   if(!k)continue
   const {slab,beam}=k
   slab(x-.61,x+.61,y-1,H,z-.71,z+.71,stone)
   slab(x-.63,x+.63,H-.47,H-.26,z-.73,z+.73,coral)
   if(x===184){
     beam([x,H-.9,z],[x+2.4,H+.83,z],.21,teal)
     slab(x-1.39,x+2.65,H+.68,H+.94,z-.44,z+.44,ash)
     ivy.push([x+2.68,H+.94,z,1.03,2.74,'z',0,1])
   }else{
     ivy.push([x+.62,H,z,1,1.64,'z',0,1])
     for(let i=0;i<3;i++){
       const u=x-.41+i*.4
       k.line([[u,H-.09,z],[u,H+.24,z],[u+.15*i,H+.17,z+.25]],.029,ochre)
     }
   }
 }
 if(k)for(let j=0;j<6;j++){
   const x=182.84+j*.68
   k.slab(x,x+.35,7.04,7.2,-460,-452.2-(j===3?1.6:0),teal)
   if(j%2===0)ivy.push([x,7.21,-452.14,.74,2.89,'x',0,1])
 }
}
function marsh(k,scene,rnd){
 const reeds=patch()
 for(const {rim,centre:[x,h,z]} of riverLips){
   for(const i of [0,4,5,7,11,12]){
     const [u,v,w]=rim[i]
     const t=.56+.24*sin(i+x),s=.27+.11*cos(z+3*i)
     reeds.tuft(x+t*(u-x),h+t*(v-h)-.035,z+t*(w-z),1.83*s,s,i*2.14,i%2?6:2,1.04)
   }
 }
 function plant(x,z,scale,wet=false){
   if(nearBankSeat(x,z))return
   // Keep reeds on the two wet margins. The exposed shelves have their
   // own shorter tufts set into cracks, above the buried riverbank.
   if(z> -376&&riverLips.some(({centre:[u,,v],rim})=>abs(u-x)<2.09&&z>rim[8][2]-.35&&z<v+3.4))return
   const y=ground(x,z),a=rnd(0,PI),id=wet?8:rnd()<.52?6:rnd()<.49?8:2
   if(y< -1.36||riverWear(x,z)>.28||z> -426&&
     (abs(z-redBridge.z)<3.2||x>197&&x<205))return
   const h=scale*rnd(.58,1.22)
   reeds.tuft(x,y,z,h*1.5,h,a,id,rnd(.81,1.23),ground)
   if(wet){
     reeds.tuft(x,y,z,h*1.45,h*.94,a+1.57,6,1.12,ground)
     if(rnd()<.2&&(z<=-376||y>-.57)){
       for(let j=0;j<3;j++){
         const v=x-.18+j*.21,u=y+h*(1.02+.29*sin(v*8))
         reeds.card([v-.011,y,z],[v+.011,y,z],[v+.13,u,z-.03],[v+.1,u,z-.03],15,.018,.87)
         k.beam([v+.1,u-.16,z-.03],[v+.13,u+.09,z-.04],.041,j?0x753623:0xa95629,'iron',5,true)
       }
     }
   }else if(rnd()<.035)reeds.poppies(x,y,z,scale,rnd,ground)
 }
 for(const section of sections){
   const {x,z,width}=section
   if(z< -481||z> -369||abs(z-redBridge.z)<3.2||abs(z+445)<1.7)continue
   for(const s of [-1,1]){
     const deep=sin(z*.39+s)+cos(z*1.16)>0
     const edge=x+s*width
     for(let i=0;i<(deep?10:4);i++){
       const off=rnd(-.69,deep?3.18:1.77),u=edge+s*off,v=z+rnd(-.46,.46)
       plant(u,v,rnd(.57,1.21),off<.2)
     }
     if(z<=-376&&abs(z+451)>4&&rnd()<.69){
       const u=edge+s*rnd(-.64,.11),h=rnd(.11,.32),w=h*rnd(1.32,2.37),y=ground(u,z)
       outcrop(k,u,y,z,w,w*.72,h,y-.47)
     }
   }
 }
 for(const [x,z,w,d] of [[183,-459,8,14],[182,-441,7,8],[194,-430,6,3.41],
   [222,-438,8,9],[224,-458,9,14],[199,-465,4.2,9],[216,-471,5,4],[208,-432,6,4]]){
   for(let i=0;i<w*d*4;i++){
     const a=rnd(0,PI*2),r=Math.sqrt(rnd()),u=x+w*r*cos(a),v=z+d*r*sin(a)
     if(u<176||v<-475||v>-425||u>230)continue
     const clump=.55+.27*sin(.71*u-.27*v)+.24*cos(.45*u+.58*v)
     if(rnd()>clump*min(1,(1-r)*3.4))continue
     plant(u,v,(1.12-r*.64)*rnd(.69,1.24))
   }
 }
 return reeds.finish(scene,'Spillway · water meadow')
}

// Keep longitudinal UVs continuous through every bend. The stream,
// breaking lip, detached strands, drift and impact rings share one draw.
function current(scene,rnd){
 const p=[],uv=[],kind=[],indices=[]
 function sheet(A,B,C,D,type,seed,a=0,b=1){
   const i=p.length/3
   for(const q of [A,B,C,D]){p.push(...q);kind.push(type,seed)}
   uv.push(0,a,1,a,1,b,0,b)
   indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 let run=0
 for(let j=1;j<sections.length;j++){
   const a=sections[j-1],b=sections[j]
   const end=run+hypot(b.x-a.x,1)
   const edge=(r,d)=>[r.x+d*r.width,r.y,r.z]
   sheet(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),0,0,run,end)
   run=end
 }
 for(let j=0;j<9;j++){
   const x=196.24+j*1.46,z=-444.58+.25*sin(j*.84)
   const h=sections[40].y+.018
   sheet([x-1,h,z-1],[x+1,h,z-1],[x+1,h-.004,z+2],[x-1,h-.004,z+2],2,rnd())
 }
 // A quiet tongue between the two rock lips fans into thin fast curtains.
 for(let layer=0;layer<3;layer++)for(let j=0;j<7;j++){
   const middle=159+(j-3)*1.01+rnd(-.12,.12)
   const depth=rnd(3.6,4.41)+layer*.49,spread=rnd(.02,.27)
   const skew=rnd(-.57,.57),seed=rnd()
   const pt=(u,t)=>[middle+u*(1.56+t*spread)+t*skew,
     -.48-13.78*t*t,-368+depth*t+.18*u*t]
   for(let i=0;i<13;i++){
     const a=i/13,b=(i+1)/13
     sheet(pt(-.5,a),pt(.5,a),pt(.5,b),pt(-.5,b),1,seed,a,b)
   }
 }
 for(let j=0;j<9;j++){
   const x=154.59+j*1.07,z=-363.4+rnd(-.75,.61),r=rnd(2.24,5.11)
   sheet([x-r,-13.86,z-r],[x+r,-13.86,z-r],[x+r,-13.86,z+r],[x-r,-13.86,z+r],2,rnd())
 }
 for(let j=0;j<23;j++){
   const x=rnd(155,163),z=rnd(-364.92,-361.1),a=j*2.4,w=rnd(1,2.74),h=rnd(1.4,5.92)
   const pt=(u,v)=>[x+w*u*cos(a)+v*.57,-14.21+v*h,z+w*u*sin(a)+v*.94]
   sheet(pt(-1,0),pt(1,0),pt(1,1),pt(-1,1),3,rnd())
 }
 const pixels=new Uint8Array(128*128*4)
 for(let j=0;j<pixels.length;j++)pixels[j]=rnd(0,256)
 const grain=new T.DataTexture(pixels,128,128)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
 grain.generateMipmaps=true;grain.needsUpdate=true
 const g=new T.BufferGeometry()
 for(const [id,data,stride] of [['position',p,3],['uv',uv,2],['flow',kind,2]])
   g.setAttribute(id,new T.Float32BufferAttribute(data,stride))
 g.setIndex(indices)
 const clock={value:0}
 const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{clock,grain:{value:grain}},
   vertexShader:`
     attribute vec2 flow;
     varying vec2 v,style;
     varying float z,dist;
     void main(){
       v=uv;style=flow;z=position.z;
       vec4 eye=modelViewMatrix*vec4(position,1.);
       dist=-eye.z;
       gl_Position=projectionMatrix*eye;
     }`,
   fragmentShader:`
     uniform sampler2D grain;
     uniform float clock;
     varying vec2 v,style;
     varying float z,dist;
     void main(){
       vec3 color;
       float a;
       if(style.x<.5){
         float edge=abs(2.*v.x-1.);
         vec2 st=vec2(v.x*.103,(v.y-clock*1.46)*.007);
         vec3 q=texture2D(grain,st).rgb;
         vec3 b=texture2D(grain,st*vec2(2.2,4.5)+q.xy*.017+clock*.009).rgb;
         vec3 c=texture2D(grain,st*vec2(1.21,8.2)+b.xy*.021+clock*.025).rgb;
         float band=.33*q.x+.41*b.z+.26*c.b;
         float sun=smoothstep(.698,.813,band);
         float rapid=smoothstep(-373.,-368.,z)+.52*(1.-smoothstep(-485.,-478.,z));
         float wake=smoothstep(.64,.87,edge+q.r*.24);
         float shade=smoothstep(2.,4.,abs(z-(${redBridge.z.toFixed(1)})));
         color=mix(vec3(.055,.43,.43),vec3(.13,.73,.63),smoothstep(.21,.88,band)+.17*wake);
         color=mix(color,vec3(.83,.98,.87),sun+.51*smoothstep(.35,.7,c.y)*rapid);
         color+=vec3(.42,.39,.35)*smoothstep(.4,.68,b.r)*wake;
         color*=.54+.46*shade;
         a=.79+.14*sun-.12*edge;
       }else if(style.x<1.5){
         vec2 r=vec2(v.x+style.y*11.,v.y-clock*(.59+.12*style.y));
         vec3 q=texture2D(grain,r*vec2(.074,.071)).rgb;
         vec3 b=texture2D(grain,r*vec2(.24,.142)+q.xy*.009).rgb;
         float u=v.x+.124*(q.y-.5)+.041*(b.z-.5);
         float f=.56*q.x+.44*b.g;
         color=mix(vec3(.36,.68,.67),vec3(1.),smoothstep(.11,.74,f));
         a=smoothstep(.02,.27,min(u,1.-u))*(.18+.64*smoothstep(.19,.68,f));
       }else{
         float spray=step(2.5,style.x);
         vec2 q=vec2(v.x*2.-1.,mix(2.*v.y-1.,v.y,spray));
         float d=length(q);
         float n=texture2D(grain,v*.141+style.y+clock*vec2(.022,-.07)).r;
         float wave=.5+.48*sin(22.*d+7.*n-6.*clock);
         a=(1.-smoothstep(.07,1.,d))*mix(wave,smoothstep(.14,.86,n),spray);
         color=vec3(.89,.99,1.);
       }
       float fog=1.-exp(-dist*dist*.000027);
       gl_FragColor=vec4(mix(color,vec3(1.,.923,.8),fog),a);
     }`
 })
 m.forceSinglePass=true
 const mesh=new T.Mesh(g,m)
 mesh.name='Spillway · mill stream and sea fall';mesh.renderOrder=1
 scene.add(mesh)
 return (t,d)=>{clock.value=t;mesh.visible=d<245}
}
export function river(solid,k,ivy,scene){
 k?.group('island')
 bridge(solid,k,ivy,redBridge.x,redBridge.z,coral)
 collector(solid,k,ivy)
 stones(solid,k)
 seaCliff(solid,ivy)
 ford(solid,k)
 foreground(()=>gauges(solid,k,ivy))
 if(!k)return
 let seed=3251
 const rnd=(a=0,b=1)=>a+(b-a)*(seed=Math.imul(seed,16807)>>>0)/4294967296
 k.group('riverNear')
 footway(k,rnd)
 const growth=marsh(k,scene,rnd),flow=current(scene,rnd)
 return (t,cam)=>{
   const d=hypot(cam.position.x-180,cam.position.z+426)
   growth.visible=d<145
   flow(t,d)
 }
}
