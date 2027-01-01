import {clearCamp} from './field-camp/plan.js'
import {foreground} from './foreground.js'
import {onPlains} from './plains-bend.js'
import {arid,wash,extension} from './badlands-plan.js'
import {ground} from './heights.js'
import {driftAt} from './badlands-dust.js'
import {random} from './highland-stone.js'
import {inland} from './plains-plan.js'
import {apronStart,clearance,craterS,craterT,craterFloor,crossings,plainStart,westFork,homesteadS,homesteadT,sinkhole} from './wastes-land.js'

const {sin,cos,abs,min,max,PI,hypot}=Math
const gorge=crossings[1]

// The wash doubles back sharply. Check the nearest stretch on either
// side of the station so the walking margin survives the turns.
function banks(s,t,radius){
 if(clearCamp(s,t,radius))return false
 if(s>=1100)return clearance(s,t)>radius+1&&inland(-s,t)>12+radius
 const margin=4.26+radius
 for(let a=-margin;a<=margin;a+=.5){
   if(hypot(a,t-wash(s+a))<margin)return false
 }
 return true
}

// Connect two closed outlines without open seams.
function join(k,a,b,c,mat){
 for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   k.face([a[i],b[i],b[j],a[j]],c,mat)
 }
}
// Rasterise a convex outline into the same boxes used by the player,
// hover fans, sight rays and camera. Narrow strips at ankle height
// keep the corners walkable and the long facets solid.
export function stripCollider(solid,rim,base,top,spacing,flags){
 const north=min(...rim.map(p=>p[2])),south=max(...rim.map(p=>p[2]))
 const count=Math.ceil((south-north)/spacing),step=(south-north)/count
 for(let j=0;j<count;j++){
   const z=north+j*step
   let left=Infinity,right=-Infinity
   for(let i=0;i<rim.length;i++){
     const [x,,a]=rim[i],[X,,b]=rim[(i+1)%rim.length]
     if(max(a,b)<z||min(a,b)>z+step)continue
     const at=t=>x+(X-x)*min(1,max(0,(t-a)/(b-a)))
     const l=a===b?x:at(z),r=a===b?X:at(z+step)
     left=min(left,l,r);right=max(right,l,r)
   }
   solid(left,right,base,top,z,z+step,flags)
 }
}

// Sloping blocks of bedrock shed from the benches above the wash.
// Offset the crown inside a clipped oval. The wider faces are planar
// so the footing can follow their actual slope all the way to the lip.
function boulder(solid,k,r,x,y,z,w,h){
 const angle=r(0,2*PI),c=cos(angle),s=sin(angle)
 const n=Math.floor(r(6,10)),depth=w*r(.61,.93)
 const dx=r(-.21,.21),dz=r(-.25,.25)
 const outline=Array.from({length:n},(_,i)=>{
   const a=(i+r(-.25,.25))*2*PI/n,u=(cos(a)-dx)*w,v=(sin(a)-dz)*depth
   return [u*c-v*s,u*s+v*c]
 })
 const foot=r(.33,.55),bevel=r(.72,.89),cap=r(.26,.54)
 const shoulder=r(.74,.87),tilt=r(-.23,.23)*h/w,across=r(-.15,.15)*h/w
 const plane=(u,v)=>y+u*tilt+v*across
 const ring=(scale,f)=>outline.map(([u,v])=>[x+u*scale,plane(u*scale,v*scale)+h*f,z+v*scale])
 const toe=ring(1,foot),waist=ring(bevel,shoulder),rim=ring(cap,1)
 const bottom=min(y,...toe.map(([X,,Z])=>ground(X,Z)))-w*.75
 if(k){
   const stone=k.mul(0xa99a86,r(.83,1.12))
   const root=toe.map(([X,,Z])=>[X,bottom,Z])
   join(k,root,toe,k.mul(stone,.77),'wall')
   join(k,toe,waist,stone,'wall')
   join(k,waist,rim,k.mul(stone,1.11),'wall')
   k.face(root,0x746e61,'wall')
   k.face(rim.reverse(),k.mul(stone,1.24),'wall')
 }
 if(!solid)return
 // The maximum projection onto the edge normals is 1 at the toe,
 // bevel on the shoulder and cap on the top. Interpolate the two
 // slopes exactly. Narrower upper strips keep sight rays close too.
 const normals=outline.map(([a,b],i)=>{
   const [u,v]=outline[(i+1)%n],d=a*v-b*u
   return [(v-b)/d,(a-u)/d]
 })
 function surface(X,Z){
   const u=X-x,v=Z-z
   let t=0
   for(const [a,b] of normals)t=max(t,u*a+v*b)
   const f=t>=bevel?foot+(shoulder-foot)*(1-min(1,t))/(1-bevel)
     :shoulder+(1-shoulder)*(bevel-max(cap,t))/(bevel-cap)
   return plane(u,v)+h*f
 }
 const high=points=>max(...points.map(p=>p[1]))
 const limit=max(high(waist),high(toe))
 const loose=h<=1.1
 const base={step:true,bank:true,loose,incline:(X,Z)=>min(limit,surface(X,Z))}
 stripCollider(solid,toe,bottom,limit,.156,base)
 stripCollider(solid,waist,bottom,max(limit,high(rim)),.19,{step:true,bank:true,loose,incline:surface})
}

// A contorted old juniper, split at the crown. Smaller roots follow
// the actual bank instead of ending in midair on the downhill side.
function snag(k,r,x,y,z,h){
 const a=r(0,2*PI),c=cos(a),s=sin(a)
 const point=(u,v,t)=>[x+h*(u*c-t*s),y+v*h,z+h*(u*s+t*c)]
 const bark=k.mul(0x6b3c28,r(.86,1.3))
 function limb(points,n=4){
   let ring
   for(const [u,v,t,w] of points){
     const [X,Y,Z]=point(u,v,t)
     const rim=Array.from({length:n},(_,j)=>{
       const angle=2*PI*j/n+a
       return [X+w*h*cos(angle),Y,Z+w*h*sin(angle)]
     })
     if(ring)join(k,ring,rim,v>.79?0xae7954:bark,'shell')
     ring=rim
   }
   k.face(ring.reverse(),0xe9c591,'shell')
 }
 limb([[0,-.15,0,.14],[0,.07,0,.086],[.07,.27,0,.062],[-.03,.47,.03,.05],
       [.01,.61,0,.049],[.23,.77,.03,.036],[.31,1,.1,.015]],6)
 limb([[-.02,.45,.03,.042],[-.28,.56,.06,.039],[-.41,.73,.04,.02],[-.39,.85,.01,.007]])
 limb([[-.27,.55,.06,.028],[-.3,.64,.19,.017],[-.43,.71,.25,.005]])
 limb([[.22,.76,.03,.03],[.16,.88,-.14,.018],[.02,.93,-.18,.006]])
 limb([[.05,.28,0,.041],[.14,.34,-.2,.031],[.12,.49,-.31,.02],[.29,.58,-.36,.009]])
 for(let i=0;i<5;i++){
   const b=a+2*PI*i/5,d=r(.19,.27),u=d*cos(b),t=d*sin(b)
   const [X,,Z]=point(u,0,t)
   limb([[0,.14,0,.052],[u*.53,.046,t*.53,.044],[u,(ground(X,Z)-y)/h-.04,t,.018]])
 }
}

function aloe(k,r,x,y,z,w){
 const start=r(0,6),leaf=r()<.3?0x98a34c:0x579683
 for(let i=0;i<12;i++){
   const angle=start+i*2.4,u=cos(angle),v=sin(angle),open=1-i/15
   const h=w*(1.05-.77*open)*r(.87,1.23)
   const root=[x,y-.052,z],tip=[x+w*u*open,y+h,z+w*v*open]
   const side=d=>[x+w*(u*.39*open-v*d),y+h*.31,z+w*(v*.39*open+u*d)]
   const mid=[x+w*u*.42*open,y+h*.26-.034*w,z+w*v*.42*open]
   const color=k.mul(i<2?0xca863b:leaf,r(.57,1.39))
   const l=side(.108),b=side(-.108)
   k.face([root,l,tip,mid],color,'iron',[[0,1,3],[1,2,3]])
   k.face([root,mid,tip,b],k.mul(color,1.55),'iron',[[0,1,3],[1,2,3]])
   k.face([root,b,tip,l],k.mul(color,.61),'iron')
 }
 if(w<.49||r()>.56)return
 const top=y+1.96*w
 k.beam([x,y,z],[x,top,z],w*.032,0x85783e,'iron',4)
 for(let j=0;j<6;j++){
   const b=start+j*2.4,t=top-j*.093*w,d=(j+1)*.033*w
   k.beam([x,t-.09*w,z],[x+d*cos(b),t+.14*w,z+d*sin(b)],.069*w,j<2?0xffb42a:0xe54616,'iron',5,true)
 }
}

function shard(k,r,x,y,z,w){
 const a=r(0,6),h=w*r(.29,.58)
 const dark=r()<.68
 const rock=k.mul(dark?0x978976:0xc4b399,r(.71,1.18))
 // Broken chips have a short, slanted upper facet and a broad buried
 // edge. Vary their aspect and skew without changing plant placement.
 const base=[],rim=[],depth=.75+.16*sin(a),cap=.49+.17*cos(3*a)
 for(let i=0;i<5;i++){
   const b=a+i*PI*.4+.18*sin(a+2.4*i),u=cos(b)*w,v=sin(b)*w*depth
   base.push([x+u,min(y-.34*w,ground(x+u,z+v)-.06),z+v])
   rim.push([x+u*cap+.14*w*cos(a),y+h+v*.2+u*.13,z+v*cap+.11*w*sin(a)])
 }
 join(k,base,rim,rock,'wall')
 k.face(base,rock,'wall')
 k.face(rim.reverse(),k.mul(rock,1.28),'wall')
}

// Last pale tufts along the dry channel. Inflate each seed head at
// its shoulder, tapering to a point turned downwind.
function straw(k,r,x,y,z,w){
 for(let i=0;i<10;i++){
   const a=r(0,6.28),u=cos(a),v=sin(a),d=r(.28,.9)*w,h=w-d*.57
   const base=[x,y-.05,z],tip=[x+u*d+.18*w,y+h,z+v*d]
   const side=t=>[x+u*d*.46-v*t*w,y+.65*h,z+v*d*.46+u*t*w]
   const color=k.mul(i%3===0?0xffd683:0xb79a4c,r(.66,1.36))
   k.face([base,side(.09),tip,side(-.09)],color,'iron',[[0,1,2],[0,2,3],[2,1,0],[3,2,0]])
 }
}

// The last poppies grow singly, almost hidden in the dry grass.
function bloom(k,x,y,z,angle){
 const tip=[x+.066,y+.53,z-.083]
 k.line([[x,y-.04,z],[x+.034,y+.37,z+.018],tip],.014,0x757535,'iron',4)
 for(let i=0;i<5;i++){
   const a=angle+i*.4*PI,h=.086+.027*cos(a*2)
   const point=(u,v,w)=>[tip[0]+u*cos(a)-v*sin(a),tip[1]+w,tip[2]+u*sin(a)+v*cos(a)]
   const petal=[tip,point(.125,-.077,h),point(.163,0,h+.015),point(.125,.077,h)]
   k.face(petal,i%2?0xee7c22:0xd9521c,'iron')
   k.face(petal.reverse(),0xffa231,'iron')
 }
 k.beam(tip,[tip[0],tip[1]+.069,tip[2]],.042,0xffc249,'iron',6,true)
}

// Localised catches of windblown seed along the two roads. These
// plants sit just outside the wheel tracks and have no collision.
function washGrass(k,clumps){
 const r=random(2128)
 for(const [s,d,road=wash] of [[1114,8],[1150,-8,westFork],[1179,-8.9],[1242,9.5],
   [1260,-8.4,westFork],[1288,-9.2],[1325,8.7],[1381,8,westFork],[1407,8],
   [1430,-8,westFork],[1480,-8.6],[1530,9],[1572,-8.8],[1646,8.6],[1673,-8.2],
   [1701,8.6],[1735,-9.1],[1773,9.2]]){
   const t=road(s)+d,n=r(2,5)
   for(let i=0;i<n;i++){
     const u=s+i*r(.31,.89),v=t+i*r(-.49,.49)
     if(!banks(u,v,.5)||clumps.some(([a,b,w])=>hypot(a-u,b-v)<w+.32))continue
     const [x,z]=onPlains(-u,v),y=ground(x,z)
     if(hypot(ground(x+.5,z)-ground(x-.5,z),ground(x,z+.5)-ground(x,z-.5))>.7)continue
     straw(k,r,x,y,z,i?r(.21,.46):.52)
     if(!i&&(s===1179||s===1735))bloom(k,x,y,z,r(0,6.28))
   }
 }
}

// Crabgrass spreads low across the open sand. Each blade folds over
// at the knee, with a few straw-coloured tips on the outer runners.
function plainGrass(k,clumps){
 const r=random(9467),sides=[[0,1,2],[0,2,3],[2,1,0],[3,2,0]]
 function patch(s,t){
   const size=r(.28,.57),count=r(2,6)
   for(let i=0;i<count;i++){
     const u=s+i*r(-.55,.55),v=t+i*r(-.31,.31),w=i?size*r(.43,.9):size
     if(!banks(u,v,w)||clumps.some(([a,b,d])=>hypot(u-a,v-b)<w+d))continue
     const [x,z]=onPlains(-u,v),y=ground(x,z)
     if(abs(ground(x+w,z)-ground(x-w,z))+abs(ground(x,z+w)-ground(x,z-w))>w*.52)continue
     const start=r(0,2*PI),green=r()<.62?0x818340:0x99934b
     for(let j=0;j<9;j++){
       const a=start+j*2.4,dx=cos(a),dz=sin(a),reach=r(.72,1.17)-j*.061,h=.28+j*.044
       const p=(d,f,b)=>[x+w*(dx*d-dz*b),y+w*f,z+w*(dz*d+dx*b)]
       const l=p(reach*.55,h,.06),e=p(reach*.55,h,-.06)
       const c=k.mul(green,r(.74,1.2))
       k.face([p(0,-.11,.024),p(0,-.11,-.024),e,l],c,'iron',sides)
       k.face([l,e,p(reach,h*r(.28,.95),.03)],j%3?k.mul(c,1.25):0xbea45d,'iron',[[0,1,2],[2,1,0]])
     }
   }
 }
 for(let i=0;i<55;i++)patch(r(plainStart+12,apronStart-7),r(-200,135))
 for(let i=0;i<22;i++){
   const s=r(plainStart+12,apronStart-7)
   patch(s,wash(s)+(i%2?-1:1)*r(8.6,14))
 }
 for(const [s,t] of [[-27,30],[-18,13],[-22,-17],[8,-19],[24,4]])patch(homesteadS+s,homesteadT+t)
}

// Knee-high saltbush. The stems lean with the prevailing wind, each
// carrying a fan of dusty silver leaves and a few dry flower spikes.
function saltbush(k,r,x,y,z,w){
 const start=r(0,2*PI),base=[x,y-.07,z],pale=r()<.44
 for(let i=0;i<7;i++){
   const a=start+i*2.4,u=cos(a),v=sin(a)
   const reach=.61-.073*i,h=r(.19,.33)+.036*i
   const p=(d,t,b=0)=>[x+w*(u*d-b*v+.28*t),y+w*t,z+w*(v*d+b*u)]
   const elbow=p(reach*.51,.19),fork=p(reach,h)
   k.beam(base,elbow,.034*w,0x715136,'iron',3)
   k.beam(elbow,fork,.022*w,0x967449,'iron',3)
   for(const j of [-1,0,1]){
     const side=j*.18,rise=r(.17,.3)+(j===0?.15:0)
     const color=k.mul(pale?0xa2ab7b:0x828d54,r(.74,1.26))
     const l=p(reach+.11,h+rise*.56,side*.62+.09),b=p(reach+.11,h+rise*.56,side*.62-.09)
     const tip=p(reach+.22,h+rise,side),ridge=p(reach+.07,h+rise*.7,side*.62)
     k.face([fork,l,tip,ridge],color,'iron',[[0,1,3],[1,2,3]])
     k.face([fork,ridge,tip,b],k.mul(color,1.27),'iron',[[0,1,3],[1,2,3]])
     k.face([fork,b,tip,l],k.mul(color,.65),'iron')
   }
   if(i%3===0)k.beam(fork,p(reach+.09,h+.52),w*.032,0xd7ad5e,'iron',3,true)
 }
}

// The shattered edge below the lookout. Thick slabs stop against
// the cliff. Smaller fragments carry on over the shoulder of the wash.
function fortRockfall(solid,k){
 const scatter=random(94717)
 const slabs=[
   [1557.2,-21.74,1.14,1.04],[1556.6,-23.22,.96,.71],[1554.83,-24.22,.78,.67],
   [1558.47,-27.47,1.68,1.59],[1558.28,-35.15,1.94,2.12],[1556.72,-31.56,1.28,.76],
   [1558.23,-32.84,1.42,.94],[1555.52,-29.14,1.16,1.03],[1553.76,-32.5,.95,.63],
   [1557.95,-39.88,1.22,1.02],[1558.61,-42.34,1.64,1.02],[1556.11,-42.22,1.18,.8],
   [1554.9,-39.56,.81,.62],[1551.19,-26.59,.76,.52],[1548.32,-27.16,1.34,1.09],
   [1546.53,-30.45,1.06,.73],[1545.24,-32.37,.57,.48],[1545.47,-36.41,.94,.63],
   [1543.38,-35.79,.53,.38],[1548.35,-39.51,.73,.55],[1552.7,-43.67,.57,.46],
   [1547.32,-25.87,.51,.47],[1545.47,-28.66,.42,.28],[1543.45,-32.37,.54,.36]
 ]
 for(const [s,t,w,h] of slabs){
   const [x,z]=onPlains(-s,t),y=ground(x,z)
   boulder(solid,k,random(scatter(1,1e9)),x,y-.07*h,z,w,h)
   if(!k)continue
   const chips=random(s*31415)
   for(let j=0;j<6+w*6;j++){
     const X=x+chips(-2,2)*w,Z=z+chips(-2.65,.69)*w
     const r=chips(.11,.49)*Math.min(1.6,w)
     const Y=ground(X,Z)
     if(Math.abs(Y-y)<1.22)shard(k,chips,X,Y,Z,r)
   }
 }
}

export function dryGarden(solid,k){
 k?.group('plainDesert')
 fortRockfall(solid,k)
 // Keep placement independent of the render pass. The debris and
 // foliage use separate seeds from the collision geometry.
 const site=random(8730),r=random(23471),stone=random(176),grass=random(611),clumps=[]
 function place(s,t,w,h,tree,wood=r){
   if(!banks(s,t,w*1.7))return
   if(clumps.some(([a,b,d])=>hypot(s-a,t-b)<d+w))return
   const [x,z]=onPlains(-s,t),y=ground(x,z)
   const rise=tree?1.21:.57
   if(y<(s>apronStart?craterFloor-2:3)||[ground(x+w,z),ground(x-w,z),ground(x,z+w),ground(x,z-w)].some(v=>abs(v-y)>w*rise))return
   clumps.push([s,t,w])
   if(tree){
     const d=.056*h
     if(solid)solid(x-d,x+d,y-.3,y+h*.58,z-d,z+d,{tree:true})
     if(k)foreground(()=>snag(k,wood,x,y,z,h))
   }else{
     boulder(solid,k,random(stone(1,1e9)),x,y,z,w,h)
   }
 }
 // A few broad, low stones interrupt the sandy banks. Beyond the bend
 // some have split into pairs with a smaller slab lying beside them.
 for(const [s,d,w,h] of [[909,16,1.34,.94],[937,-14,1.81,1.12],[956,21,1.25,.66],
        [987,-19,2.26,1.75],[991,-22,1.34,.69],[984,-17,.84,.53],[1008,17,1.71,1.14],
        [1011,19,.83,.63],[1033,-16,1.58,1.21],[1062,22,2.24,1.18]]){
   place(s,wash(s)+d,w,h,false)
 }
 for(let i=0;i<31;i++){
   const s=site(827,958+extension),t=site(-86,59),w=site(.79,2.33),h=w*site(.48,.88)
   if(s>965)place(s,t,w,h,false)
 }
 for(let i=0;i<47;i++){
   const s=site(733,957+extension),h=site(2.25,5.1)
   place(s,i%3?site(-79,57):wash(s)+(i%2?-12:12),h*.56,h,true)
 }
 // The forks open into a bare crossing. Broken bedrock resumes at
 // the outer rim and along the benches, away from both ramp cuts.
 const scatter=random(6914)
 // Rubble fans around the two feet of the arch. The largest blocks
 // lie tight to the rock and give way to loose chips along the wash.
 for(const [s,t,w,h] of [[1206,-52,2.9,2.1],[1204,-51,1.8,1.3],
   [1208,-49.7,1.46,1.05],[1214,-50,2.18,1.7],[1217,-51,1.3,.96],
   [1205,-32.7,1.93,1.66],[1215,-31.6,1.56,1.09]]){
   const [x,z]=onPlains(-s,t),y=ground(x,z)
   boulder(solid,k,random(4210+s),x,y-.17,z,w,h)
   if(!k)continue
   const fall=random(542*s)
   for(let i=0;i<17;i++){
     const X=x+fall(-w,w)*1.48,Z=z+fall(-w,w)*1.75
     const Y=ground(X,Z)
     if(i===3||i===7)straw(k,fall,X,Y,Z,.52)
     else shard(k,fall,X,Y,Z,fall(.14,.59))
   }
 }
 for(let i=0;i<294;i++){
   const s=scatter(1102,1637),t=scatter(-151,122)
   if(i%7===0){
     const h=scatter(2.1,4.3)
     place(s,t,.53*h,h,true)
   }else{
     const w=scatter(.76,2.05)
     place(s,t,w,w*scatter(.5,.86),false)
   }
 }
 for(let i=0;i<32;i++){
   const w=scatter(.62,1.32)
   place(scatter(plainStart+12,apronStart-6),scatter(-215,141),w,w*scatter(.43,.67),false)
 }
 for(let i=0;i<118;i++){
   const a=scatter(0,2*PI),d=scatter(105,266),w=scatter(.89,2.55)
   place(craterS+d*cos(a),craterT+d*sin(a),w,w*scatter(.46,.81),false)
 }
 // A lone snag marks the last bend beyond the fort. Leave the open
 // crossing ahead bare. Scatter the new stretch with its own seed.
 place(1702,wash(1702)+11.3,2.27,4.3,true,random(1730))
 const shelf=random(8102)
 for(let i=0;i<72;i++){
   const w=shelf(.76,1.95)
   place(shelf(1638,gorge-33),shelf(-151,122),w,w*shelf(.5,.86),false)
 }
 // Just inside the left fork, on the outside of the first bend.
 place(1152,wash(1152)+11.5,2.62,5,true,random(1741))
 if(!k)return
 // Scree along the broken lip gives a low rider warning of the drop.
 // Leave the centre of the wash and the sheer sides free of loose rock.
 const grit=random(1337)
 for(const [u,v,w] of [[8,-3,.47],[7,2,.28],[4,6,.56],[-3,6.7,.42],
    [-8,2,.61],[-6,-5,.53],[1,-6.7,.36],[10,3,.21]]){
   for(let i=0;i<10;i++){
     const x=sinkhole.x+u+(i?grit(-1.5,1.5):0),z=sinkhole.z+v+(i?grit(-1.3,1.3):0)
     const y=ground(x,z),r=i?w*grit(.12,.53):w
     if(y>5.4&&min(ground(x+r,z),ground(x-r,z),ground(x,z+r),ground(x,z-r))>y-r)
       shard(k,grit,x,y,z,r)
   }
 }
 washGrass(k,clumps)
 plainGrass(k,clumps)
 // Small drifts of brush fill the sheltered banks. As with grass
 // and aloes, Rose and the bike can move freely through them.
 const brush=random(9271)
 function drift(s,t){
   const width=brush(.87,1.27)
   for(let i=0;i<4;i++){
     const a=brush(0,2*PI),d=i*brush(.87,1.53)
     const u=s+d*cos(a),v=t+d*sin(a),w=width*(i?brush(.43,.8):1)
     if(!banks(u,v,w)||clumps.some(([a,b,r])=>hypot(a-u,b-v)<r+w))continue
     const [x,z]=onPlains(-u,v),y=ground(x,z)
     if(y<3||hypot(ground(x+.5,z)-ground(x-.5,z),ground(x,z+.5)-ground(x,z-.5))>.58)continue
     saltbush(k,brush,x,y,z,w)
   }
 }
 for(const [s,d] of [[745,-19],[779,16],[809,-20],[817,6],[835,24],[845,-6],
        [868,15],[873,6],[889,-19],[896,-11],[901,12],[905,-11],[929,10],
        [953,-6],[962,-16],[982,-6],[996,12],[1022,-10]])drift(s,wash(s)+d)
 for(let i=0;i<23;i++)drift(brush(764,1015),brush(-74,54))
 for(let i=0;i<152;i++)drift(brush(1105,1635),brush(-136,113))
 for(let i=0;i<35;i++)drift(brush(1635,gorge-35),brush(-136,113))
 // A few blades catch in the same patches of silt as the material on
 // the rock. Sparse, unequal tufts keep the exposed faces dominant.
 const ledge=random(4522)
 for(const [start,end,count] of [[810,1637,5120],[1637,gorge-33,980]])for(let i=0;i<count;i++){
   const s=ledge(start,end),t=ledge(-129,98)
   if(driftAt(s,t)<1.29||!banks(s,t,1.8))continue
   const [x,z]=onPlains(-s,t),y=ground(x,z)
   if(y<10||hypot(ground(x+.5,z)-ground(x-.5,z),ground(x,z+.5)-ground(x,z-.5))>.64)continue
   const n=ledge(1,3)
   for(let j=0;j<n;j++){
     const X=x+j*ledge(.16,.43),Z=z+j*ledge(-.31,.31)
     straw(k,ledge,X,ground(X,Z),Z,ledge(.28,.56))
   }
 }
 // Small isolated colonies in the rain shadows. Leave generous bare
 // stretches in between, with more intense colour near the wash.
 for(let i=0;i<196;i++){
   const s=r(685,959+extension),t=i%2?r(-85,60):wash(s)+(i%4===1?-1:1)*r(5.3,14)
   if(arid(s,t)>r())clumps.push([s,t,0])
 }
 for(let i=0;i<586;i++)clumps.push([r(1104,1638),r(-140,113),0])
 for(let i=0;i<40;i++)clumps.push([r(plainStart+10,apronStart-8),r(-208,148),0])
 for(let i=0;i<124;i++)clumps.push([shelf(1638,gorge-32),shelf(-140,113),0])
 for(const [s,t,d] of clumps){
   const plants=r()<(s>=plainStart?.1:s>1100?.42:.73)
   for(let i=0;i<7;i++){
     const b=r(0,6.28),dist=d+r(.2,3.6),u=s+cos(b)*dist,v=t+sin(b)*dist
     const plant=plants&&i<3,w=plant?r(.29,.92):r(.09,.41)
     if(!banks(u,v,w*1.13))continue
     const [x,z]=onPlains(-u,v),y=ground(x,z)
     if(y<3||hypot(ground(x+.5,z)-ground(x-.5,z),ground(x,z+.5)-ground(x,z-.5))>(plant?.71:1.1))continue
     if(plant)aloe(k,r,x,y,z,w)
     else shard(k,r,x,y,z,w)
     if(!d&&i<3&&banks(u,v,1.61)&&grass()<.65){
       const X=x+grass(-.6,.6),Z=z+grass(-.6,.6)
       straw(k,grass,X,ground(X,Z),Z,grass(.27,.69))
     }
   }
 }
}
