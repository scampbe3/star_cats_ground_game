import {ShapeUtils,Vector2} from 'three'
import {spanHeight} from './bluff-plan.js'
// Distances on the broken causeway increase northwards, towards the island.
const bone=0xe9d9b7,flint=0x968475,ink=0x202f38,steel=0x47545b,red=0xb33626,
      copper=0xa25436
const {sin,cos,PI,min,max}=Math

// Cross sections face the start of the sweep. The same construction
// carries the arched ribs and the swept-back fins.
function loft(k,rows,colors,top=flint,mat='shell'){
 k.face(rows[0],top,mat)
 for(let j=1;j<rows.length;j++){
   const a=rows[j-1],b=rows[j]
   for(let i=0;i<a.length;i++){
     const h=(i+1)%a.length
     k.face([a[i],b[i],b[h],a[h]],colors(i,j))
   }
 }
 k.face([...rows.at(-1)].reverse(),steel,'wall')
}

// The arch is hollow underneath. Follow its changing centre, width and
// depth in short strips so that rays and the camera can pass below it.
// A boot spanning two strips samples one continuous, chamfered crown.
function ribContacts(rows,solid){
 function incline(x,z){
   const north=max(rows[0][1],min(-z,rows.at(-1)[1]))
   let j=1
   while(rows[j][1]<north)j++
   const a=rows[j-1],b=rows[j],t=(north-a[1])/(b[1]-a[1])
   const sample=i=>a[i]+(b[i]-a[i])*t
   const edge=(Math.abs(x-sample(0))/sample(3)-.57)/.43
   return sample(2)-.21*sample(4)*max(0,min(1,edge))
 }
 for(let j=1;j<rows.length;j++){
   const [x,z,y,w,d]=rows[j-1],[X,Z,Y,W,D]=rows[j]
   const n=Math.ceil(max((Z-z)/.45,Math.abs(X-x)/.22,Math.abs(Y-y)/.42,Math.abs((Y-D)-(y-d))/.64))
   const flags={incline,step:Math.abs(Y-y)<1.22*(Z-z)}
   for(let i=0;i<n;i++){
     const t=(i+.5)/n,u=x+(X-x)*t,r=w+(W-w)*t
     const a=z+(Z-z)*i/n,b=z+(Z-z)*(i+1)/n
     const h=y+(Y-y)*t,depth=d+(D-d)*t
     const low=h-depth-Math.abs((Y-D)-(y-d))*.5/n,high=h+Math.abs(Y-y)*.5/n
     solid(u-.75*r,u+.75*r,low,high,-b,-a,flags)
     for(const s of [-1,1]){
       const v=u+s*.875*r
       solid(v-.125*r,v+.125*r,low+.09*depth,high-.11*depth,-b,-a,flags)
     }
   }
 }
}

function arches(k,solid){
 // Each remnant follows its own line of thrust. Broad haunches at
 // sea level thin to a fluted soffit just below the surviving crowns.
 function rib(rows){
   if(solid)ribContacts(rows,solid)
   if(!k)return
   const section=[[-.75,0],[.75,0],[1,.19],[1,.33],[.83,.39],[.83,.62],[1,.67],[1,.79],
     [.57,1],[-.57,1],[-1,.79],[-1,.67],[-.83,.62],[-.83,.39],[-1,.33],[-1,.19]]
   const colors=[steel,bone,bone,flint,ink,steel,bone,flint,steel,flint,bone,steel,ink,flint,bone,bone]
   loft(k,rows.map(([x,z,y,w,d])=>section.map(([u,v])=>[x+u*w,y-(1-v)*d,-z])),i=>colors[i])
 }
 // The west arch has slipped towards the sea, below the east arch.
 rib([[144,317.2,-15,2.32,6],[143,320,-6,2.04,7],[142.7,323,-3.37,1.76,4.3],
   [142,327,-1.78,1.63,2.53],[141.5,330,-1.77,1.44,1.9],[139.9,333,-2.86,1.23,1.8],
   [138.7,336,-3,1.17,2.41],[138.1,339,-5.3,1.35,4.45],[137.4,341,-9.4,1.7,5.8],[137,343,-15,2,7]])
 rib([[146.7,318,-15.6,2.22,6],[147,321,-6,2.1,7],[147.8,324,-2.19,1.74,4.4],
   [148.6,328,.21,1.49,2.62],[149.5,331,.48,1.24,2],[150.4,334,1.19,1.03,1.74],
   [151.2,337,1.58,1.05,1.77],[151.5,339,1.34,1.19,2.76],[152.4,342,-.57,1.39,4.5],
   [153.2,345,-5.24,1.69,7.42],[154,347,-15,2.12,8]])
 rib([[141.6,333,-15.1,1.61,6],[142.1,335,-7.06,1.42,5],[143.65,339,-1.47,1.25,3.47],
   [145,343,-.91,1.23,2.13],[146,346,-.34,1.82,2.34],[146,349,-1.97,1.62,3.73],
   [146.8,351,-5.7,1.5,6.35],[147,352,-15.53,2,6]])
 rib([[151,347,-15,1.73,6],[150.6,349,-6.1,1.49,6.04],[150,352,-2.97,1.02,3.82],
   [149.59,355,-2,.92,2.17],[148,358,-2.27,.95,1.64],[146,360,-1.9,1.3,1.73],
   [144.4,363,-1.57,1.51,2.45],[144,366,-2.23,1.54,3.47],[144.7,369,-5.2,1.94,6.05],
   [145,372,-15.34,2.3,6]])
 // The surviving end bearings still cantilever beyond the two cliffs.
 for(const [z,s] of [[314,1],[376,-1]])for(const side of [-1,1]){
   const x=145+side*1.72
   const q=[[x,z,-.83,1.46,8.1],[x,z+3*s,-.83,1.32,4.5],[x,z+5.7*s,-.83,1.04,1.84]]
   rib(s>0?q:q.reverse())
 }
}

// Slice the vanes across their height to leave the gap between each
// sweeping tip and the decks open. Rows contain world-space centres.
function vaneContacts(solid,rows){
 for(let j=1;j<rows.length;j++){
   const [x,y,z,w,d]=rows[j-1],[X,Y,Z,W,D]=rows[j]
   const n=Math.ceil(max(Math.abs(X-x)/.23,Math.abs(Z-z)/.26,(Y-y)/1.1))
   for(let i=0;i<n;i++){
     const t=(i+.5)/n,u=x+(X-x)*t,r=w+(W-w)*t,v=z+(Z-z)*t,l=d+(D-d)*t
     const a=y+(Y-y)*i/n,b=y+(Y-y)*(i+1)/n
     solid(u-.88*r,u+.88*r,a,b,v-l,v+l)
   }
 }
}
function fins(k,ivy,solid){
 const {beam,line}=k||{}
 // Tapered signal vanes twist away from the crossing. One is sheared
 // off above its anchor. The other two retain their narrow red tips.
 function fin(x,z,side,dir,h,root){
   const rows=h>5?[
      [-16,-2,-2,2.2,3.7],[-6,-1.46,-.9,1.7,3.2],[-2,-.7,0,1.41,2.82],
      [.5,0,.86,1.23,2.59],[h*.58,1.6,3.87,.98,2.09],[h*.75,2.67,5.58,.78,1.8],
      [h*.84,3.57,6.87,.61,1.43],[h,5.8,10.86,.14,.28]
     ]:[[-16,-2,-2,2.18,3.71],[-6,-1.46,-.9,1.75,3.26],[-2,-.7,0,1.5,2.87],
        [.5,0,.86,1.28,2.59],[h,1.16,2.8,1.15,2.33]]
   const q=[[-.72,-1],[.72,-1],[1,-.67],[1,-.26],[.78,-.17],[.78,.4],
       [1,.45],[1,.71],[.66,1],[-.66,1],[-1,.71],[-1,.45],[-.78,.4],[-.78,-.17],[-1,-.26],[-1,-.67]]
   const at=([y,u,d,w,l],a,b)=>[x+side*u+a*w,y,-z-dir*d+b*l]
   const foot=at(rows[1],-side,.12),heel=at(rows[0],-side,-.3)
   if(solid){
     vaneContacts(solid,rows.map(v=>[...at(v,0,0),v[3],v[4]]))
     for(const [base,r] of [[foot,.65],[heel,.34]]){
       const [u,y,v]=base,[U,Y,V]=root
       const n=Math.ceil(Math.hypot(U-u,Y-y,V-v)/.32)
       const step=Y-y<1.22*Math.hypot(U-u,V-v)
       for(let i=0;i<n;i++){
         const t=(i+.5)/n,a=u+(U-u)*t,b=y+(Y-y)*t,c=v+(V-v)*t
         solid(a-r,a+r,b-r,b+r,c-r,c+r,{step})
       }
     }
   }
   if(!k)return
   const shell=rows.map(v=>q.map(([a,b])=>at(v,a,b)))
   const colors=[bone,flint,bone,steel,ink,steel,bone,flint,bone,bone,bone,steel,ink,steel,bone,bone]
   if(h<5)shell.at(-1).forEach((p,i)=>p[1]+=.39*cos(i*71)+.44*q[i][0])
   loft(k,shell,(i,j)=>j===6||j===3&&i%8<3?red:colors[i])
   for(const s of [-1,1]){
     const trace=rows.slice(0,-1).map(v=>at(v,.83*s,.12))
     line(trace,.084,copper)
   }
   const top=rows.at(h>5?-3:-1)
   beam(foot,root,.91,bone,'shell')
   beam(heel,root,.47,steel)
   // Steel stays outside the surviving route. Two are intact. The
   // others curl down to frayed ends well clear of the jump edges.
   for(let j=0;j<3;j++){
     const [u,y,v]=at(top,side*(.25*j-.35),-dir*.19)
     const broken=h<5||j!==0,end=broken?y-7-j*2:-6.1
     const wire=[]
     for(let i=0;i<=9;i++){
       const t=i/9
       wire.push([u-side*(broken?1.54:3.31)*t,y+(end-y)*t-(broken?1.1:.17)*sin(PI*t),
         v+dir*(broken?3.61+sin(t*2*PI)*.28:6.1)*t])
     }
     line(wire,j?.048:.094,j===2?copper:ink)
     if(broken){
       const [a,b,c]=wire.at(-1)
       for(const d of [-1,1])beam([a,b,c],[a+d*.19,b-.65,c+d*.28],.022,copper)
     }
   }
   if(h<5){
     const [a,b,c]=at(top,.2,.55)
     ivy.push([a,b-.1,c+1.03,1.53,3.82,'x',0,1])
     for(let i=0;i<7;i++){
       const p=at(top,.7*sin(2*i),.73*cos(i)),[x,y,z]=p
       line([[x,y-.72,z],[x+.09,y+.69+.41*cos(i),z],[x-.31,y+1.03+sin(i)*.54,z+.39]],.063,i%2?ink:copper)
     }
   }
 }
 fin(136,325,-1,1,3.56,[142,-2.72,-328])
 fin(155,327,1,1,8.19,[149,-1.23,-330])
 fin(137,363,-1,-1,6.87,[144,-2.58,-364])
 // The fourth fin broke at the waterline, leaving one face of the
 // web exposed and the old crown embedded in the channel at an angle.
 const spine=[[154.2,361,-16,2.05,3.3],[155,360,-10.4,1.88,3.18],[155.25,359,-7.6,1.42,2.74]]
 const split=[[155.9,359,-8.2,1.24,2.42],[157.4,355,-9.11,1.14,2],
    [157.9,353,-9.89,.94,1.68],[158.2,350,-11.38,.72,1.22],[158,345,-15.8,.21,.44]]
 if(solid){
   vaneContacts(solid,spine.map(([x,z,y,w,d])=>[x,y,-z,w,d]))
   ribContacts([...split].reverse().map(([x,z,y,w,d])=>[x+.38,z,y+d,w,2*d]),solid)
 }
 if(!k)return
 const ring=[[-.57,-1],[.54,-1],[1,-.51],[1,.72],[.64,1],[-.56,1],[-1,.58],[-1,-.59]]
 loft(k,spine.map(([x,z,y,w,d],j)=>ring.map(([a,b],i)=>[x+w*a,y+(j===2?.93*sin(51*i):0),-z+b*d])),
   i=>i===6?ink:flint)
 for(let j=0;j<7;j++){
   const x=155+1.08*cos(j),z=-359+2*sin(j)
   line([[x,-9,z],[x,-6.22+.74*cos(j*13),z],[x+.56,-6.45,z-.84]],.072,j%3?ink:copper)
 }
 loft(k,split.map(([x,z,y,w,d])=>ring.map(([a,b])=>[x-w*a+.71*b,y+b*d,-z])),
   (i,j)=>j===3?red:i===6?ink:bone)
 for(let i=0;i<3;i++)line([[155,-8,-359],[154-i*.24,-11,-355],[155,-13,-351],[157.6,-11,-350]],.08,i?ink:copper)
}

// The two shore ends are still square where they meet paving. Elsewhere
// each corner has lost a different-sized bite of the wearing course.
function corners(i){
 const size=j=>.21+.45*sin(31*i+j*7)**2
 return [i===0?[0,0]:[size(1),size(2)],i===7?[0,0]:[size(3),size(4)]]
}
function deck(k,ivy,span,i){
 const [x,a,b,,width]=span,{face,line}=k,w=width*.5,z=(a+b)*.5
 let seed=531+197*i
 const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
 const surface=(u,v,h=0)=>[x+u,spanHeight(span,x+u,-v)+h,-v]
 const edge=[],ends=corners(i)
 // Work in (across,north) coordinates. The broken ends have a coarse
 // sawcut with occasional flaked lips. Long edges are better preserved.
 for(const d of [1,-1]){
   const [left,right]=ends[d===1?0:1],v=d===1?a:b
   const l=d===1?left:right,r=d===1?right:left
   const p=(u,t)=>edge.push([u*d,v+t*d])
   p(-w+l,0)
   if(l){
     const count=Math.ceil((width-l-r)/.27)
     for(let j=1;j<count;j++){
       p(-w+l+(width-l-r)*(j+.6*rand()-.3)/count,.31*rand()-.13)
     }
   }
   p(w-r,0)
   if(r){p(w-r*.38,.35*r);p(w-.32*r,.74*r);p(w,r)}
   const other=d===1?ends[1][1]:ends[0][0]
   const length=b-a-r-other
   for(let j=1;j<=4;j++)p(w-.062*sin(31*i+j*2+d)**4,r+length*j/5)
   if(other){
     const t=b-a
     p(w,t-other);p(w-.27*other,t-other*.73);p(w-.59*other,t-other*.64)
   }
 }
 // Triangulate the actual outline instead of fanning across its notches.
 const triangles=ShapeUtils.triangulateShape(edge.map(([u,v])=>new Vector2(u,v)),[])
 const top=edge.map(([u,v])=>surface(u,v))
 face(top,0xdecdb2,'floor',triangles)
 // Match the strata across both branches. Break up the fascia and expose
 // the darker core where salt has lifted the original concrete.
 let row=top
 for(const [level,inset,drop,damage,color] of [
   [1,.018,.063,.15,0xd3c3a9],[2,.07,.23,.22,0xa69275],
   [3,.085,.49,.2,0x716861],[4,.19,.71,.32,0x8e8172],[5,.38,1.07,.21,0x72675b]]){
   const next=edge.map(([u,v],j)=>{
     const bite=damage*rand()
     const f=inset+.37*bite
     return surface(u*(1-f/w),v-(v-z)*2*f/(b-a),-drop-bite)
   })
   for(let j=0;j<edge.length;j++){
     const h=(j+1)%edge.length
     const tone=k.mul(color,1+.16*sin(i*5+j*7+level))
     face([row[j],next[j],next[h]],tone)
     face([row[j],next[h],row[h]],k.mul(tone,.89+rand()*.24))
   }
   row=next
 }
 face(row,flint,'wall',triangles.map(([a,b,c])=>[c,b,a]))
 // Flecks of the same brick-red verge survive along the former outside
 // edges. All paint and fractures conform to the tilted walking plane.
 for(const s of [-1,1]){
   if(i>0&&i!==4&&i!==7&&s!==(i===1||i===2||i===6?-1:1))continue
   const X=s*(w-.22)
   for(let v=a+.78;v<b-1.18;v+=1.4){
     const span=min(b-.76-v,.68+.56*sin(v*5+x)**2)
     if(sin(v*23+i)>.81)continue
     const p=(u,d)=>surface(X+u,v+d,.009)
     face([p(-.066,0),p(.066,.094),p(.047,span*.49),p(-.066,span*.65)],0x9e6246,'floor')
     face([p(-.057,span*.69),p(.052,span*.55),p(.04,span),p(-.061,span-.054)],0xb07955,'floor')
   }
 }
 for(const d of [1,-1]){
   if(i===0&&d===1||i===7&&d===-1)continue
   const v=d===1?a:b
   for(let j=0;j<5;j++){
     const u=(w-.54)*(j/2-1)+.105*sin(i+j*3)
     const at=(du,t,h)=>surface(u+du,v+d*t,-h)
     const h=.29+.19*sin(j*7+i)**2,f=.16+.36*cos(i*14+j*57)**2
     line([at(0,.37,h),at(0,-f,h+.09),at(.16*sin(i+2*j),-f-.11,h+.34-.17*cos(i+j))],
        .034,j%3?copper:ink)
   }
   // Hairline faults widen into the missing aggregate at the cut.
   if(rand()<.18)continue
   const start=.36*w*sin(12*i+d*1.4)
   const crack=(u,t,drift,r,len,branch)=>{
     const p=(x,z)=>surface(x,v+d*z,branch?.007:.009)
     for(let j=0;j<6;j++){
       const U=u+drift+len*.28*(rand()-.5),T=t+len*(.11+.09*rand())
       if(U<.18-w||U>w-.18)break
       const R=r*.73
       const q=[p(u-r,t),p(u+r,t),p(U+R,T),p(U-R,T)]
       face(d>0?q:q.reverse(),0x635448,'floor')
       if(j===1&&branch)crack(U,T,-drift*1.5,r*.65,len*.52,false)
       u=U;t=T;r=R
     }
   }
   crack(start,.18,.16*(rand()-.5),.036,.78+rand()*.78,true)
   // Break a little gravel loose beside the split. A few low facets
   // catch the sun without becoming obstacles on the takeoff line.
   for(let j=0;j<6;j++){
     const u=start+.71*(rand()-.5),t=v+d*(.31+.63*rand()),r=.023+.082*rand()**2
     const pts=[[-1,-.62],[.58,-.82],[1,.32],[-.17,.81]].map(([a,b])=>surface(u+a*r,t+b*r))
     const tip=surface(u,t,r*.54)
     for(let m=0;m<4;m++)face([pts[m],pts[(m+1)%4],tip],m%2?0xbaa47e:flint)
   }
 }
 if([0,2,4,6,7,9].includes(i)){
   const side=i===2||i===6||i===0?-1:1
   ivy.push([...surface(side*(w-.06),z,-.02),min(b-a-1.3,2.31),2.04+1.33*sin(4*i)**2,'z',0,side])
 }
}

function parapets(solid,k,[x,a,b,,width],i){
 const dir=i===0?1:-1
 for(const s of [-1,1]){
   const u=x+s*(width*.5+.09),v=i===0?a:b
   const near=v+dir*.27,far=v+dir*(s===dir?2.57:3.59)
   solid?.(u-.085,u+.085,-.66,.97,-max(near,far),-min(near,far),{step:true,cameraPass:'open'})
   if(!k)continue
   for(const d of [near,far]){
     k.beam([u,-.66,-d],[u,.94,-d],.14,steel)
     k.beam([u-.64*s,-.58,-d],[u,-.58,-d],.21,ink)
   }
   for(const h of [.45,.9])k.line([[u,h,-near],[u,h,-far],[u+s*.43,h-.19,-far-dir*.52],
     [u+s*.54,h-.58,-far-dir*.74]],h>.5?.099:.059,h>.5?red:steel)
 }
}

export function viaduct(solid,k,ivy,spans){
 k?.group('viaduct')
 for(const [i,span] of spans.entries()){
   const [x,a,b,,w,dx,dz]=span
   if(solid){
     const incline=(u,v)=>spanHeight(span,u,v)
     const bounds=(A,B,[l,r])=>{
       const L=x-w*.5+l,R=x+w*.5-r
       const high=incline(dx>0?R:L,dz>0?-A:-B),low=incline(dx>0?L:R,dz>0?-B:-A)
       solid(L,R,low-1.13,high,-B,-A,{step:true,incline})
     }
     // Shorten only the two outer strips beside missing corners. All
     // three supports sample the same plane, including at their joins.
     const [start,end]=corners(i)
     bounds(a,a+.29,start.map(s=>max(0,s-.22)))
     bounds(a+.29,b-.29,[0,0])
     bounds(b-.29,b,end.map(s=>max(0,s-.22)))
   }
   if(i===0||i===7)parapets(solid,k,span,i)
   if(k)deck(k,ivy,span,i)
 }
 arches(k,solid)
 fins(k,ivy,solid)
}
