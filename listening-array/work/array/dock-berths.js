import {foreground} from './foreground.js'
import {incline} from './incline.js'

const deck=-12.8,wet=-14.18,concrete=0xb2aeb0,ash=0x8c8586,quay=0x767376
const steel=0x515465,black=0x222431,oxide=0x83442d,orange=0xca6028,gold=0xe29537
const {cos,sin,PI,min,max}=Math
const step={step:true,dockSurface:true}
const ramp=incline('x',-231,-222,wet,deck,step)
const stairs=incline('x',-231,-227.8,wet,deck,step)
const gantryX=-211.5,posts=[-228.94,-199.06]
const fingers=[[-199.4,0],[-210.7,0],[-222,1]]
const gates=[[-236,-228],[-216,-212],[-200,-192]]
const gratingHalf=1.08,gratingEnd=-179.8

// The two narrow sea lanes stay open underneath the hook. Only the
// rear apron joins these three fingers. Nothing spans the water at foot level.
export function dockBerths(solid,k,ivy){
 for(const [north,south] of gates){
   const failed=north===-200
   const limit=failed?-222:-227.8
   solid?.(limit,-200,-15.65,deck,north,south,step)
   solid?.(-231,limit,-15.65,deck,north,south,failed?ramp:stairs)
   if(!k)continue
   const {slab}=k
   slab(limit,-200,-13.68,deck,north,south,concrete,'floor')
   slab(limit,-200,-13.81,-13.68,north+.025,south-.025,quay,'wall')
   slab(limit,-200,-15.65,-13.81,north+.045,south-.045,0x52605a,'wall')
   // Chipped nosing stones and a darker tide band on the vertical face.
   for(const z of [north,south]){
     const d=z===north?1:-1
     for(let x=-200;x>limit+.01;x-=2){
       const y=deck-.24-.07*cos(x*12+z)
       slab(max(limit,x-1.993),x-.006,y,deck+.013,z-(d>0?.037:.19),z+(d>0?.19:.037),
         k.mul(0xc0b6a5,.87+.116*cos(57*x+z)),'wall')
     }
   }
   if(!failed){
     for(let i=0;i<6;i++){
       const a=-231+3.2*i/6,b=-231+3.2*(i+1)/6,y=stairs.incline((a+b)/2)
       slab(a,b,-15.59,y,north,south,i?concrete:quay,'floor')
       slab(a-.02,a+.095,y-.088,y+.01,north+.16,south-.16,i%3?0xbfb6ab:0x988875,'shell')
       for(const z of [north+.1,south-.1])slab(a,b,y-.036,y+.08,z-.109,z+.109,ash,'wall')
     }
   }
 }
 const {slab,beam,line}=k||{}
 // Metal side landings share one profile. The last one's outer support
 // has torn away. Its full length still slopes to the water on a buckled frame.
 for(const [x,failed] of fingers){
   const z=-192,Z=gratingEnd,w=gratingHalf
   const slope=incline('z',z,Z,deck,failed?-13.94:deck,step)
   solid?.(x-w,x+w,failed?-14.32:deck-.32,deck,z,Z,failed?slope:step)
   if(!k)continue
   const p=(u,v,h=0)=>[x+u,slope.incline(x,v)+h,v]
   for(const d of [-1,1]){
     const u=d*(w-.06)
     beam(p(u,z,-.13),p(u,Z,-.13),.164,oxide)
     beam(p(u,z,.002),p(u,Z,.002),.044,gold)
     for(let j=1;j<12;j++)beam(p(u+d*.1,z+j,-.13),p(u+d*.145,z+j,-.13),.05,steel,'iron',6,true)
     for(const a of failed?[-188.3]:[-185.4,-180.44]){
       const leg=p(d*.87,a,-.17)
       beam([leg[0],-15.72,leg[2]],leg,.157,steel,'iron',8)
       beam([leg[0],-14.2,leg[2]],[leg[0],-13.8,leg[2]],.183,oxide,'iron',8)
       beam([leg[0],-14.35,leg[2]],p(d*.87,a-2.04,-.16),.126,oxide)
     }
     if(failed)line([p(u,-185.7,-.17),p(u,-185.19,-.53),p(u*.68,-183.76,-.64)],.115,oxide)
   }
   for(let i=0;i<=6;i++){
     const a=z+(Z-z)*i/6
     beam(p(-w,a,-.14),p(w,a,-.14),.153,oxide)
   }
   // The gaps between the bars are real openings over the tide.
   for(let i=0;i<12;i++){
     const u=-.94+i*.17
     beam(p(u,z,-.075),p(u,Z,-.075),.051,i%3?black:steel)
   }
   for(let i=0;i<70;i++){
     const a=z+(i+.5)*(Z-z)/70
     if(failed&&(i===63||i===55||i===56||i===35))continue
     beam(p(-w+.09,a,-.024),p(w-.09,a,-.024),.04,i%4?steel:0x79736a)
   }
   if(!failed)bollard(k,x+.6,-180.34)
 }
 foreground(()=>buildHoist(solid,k))
 if(!k)return
 for(const [x,z] of [[-200,-235.58],[-217.41,-235.63],[-227.34,-215.64],[-221.42,-192.53],[-198.48,-192.51]])bollard(k,x,z)
 for(const z of [-235.56,-228.44]){
   bollard(k,-227.33,z)
   const d=z<-232?1:-1
   line([[-227.39,deck+.18,z],[-227.94,deck+.09,z],[-228.4,deck-.04,z-.12*d],
     [-228.68,deck-.47,z-.59*d],[-228.6,deck-.87,z-.54*d],[-228.13,deck-.28,z-.41*d]],.037,oxide)
 }
 // Drain covers on the two largest working pads, recessed under a low lip.
 for(const [x,z,w,d] of [[-211.42,-234.07,2.99,.823],[-197.14,-223.8,.67,1.83]]){
   slab(x-w,x+w,deck-.01,deck+.026,z-d,z+d,oxide,'iron')
   slab(x-w+.075,x+w-.075,deck+.026,deck+.035,z-d+.075,z+d-.075,black,'iron')
   for(let i=-w+.12;i<w-.1;i+=.136)slab(x+i,x+i+.037,deck+.035,deck+.05,z-d+.09,z+d-.09,steel,'iron')
   for(let j=-d+.15;j<d-.1;j+=.54)slab(x-w+.08,x+w-.08,deck+.035,deck+.061,z+j,z+j+.044,steel,'iron')
 }
 splitSteps(k)
 tideline(k,ivy)
}

function bollard({slab,beam},x,z){
 const y=deck
 slab(x-.23,x+.23,y-.01,y+.074,z-.2,z+.2,oxide,'iron')
 beam([x,y+.074,z],[x,y+.3,z],.126,black,'iron',8)
 beam([x,y+.27,z],[x,y+.363,z],.19,0x654538,'iron',8,true)
 beam([x,y+.356,z],[x,y+.383,z],.158,0xa06842,'iron',8,true)
}

function buildHoist(solid,k){
 const x=gantryX,h=-1.9,a=posts[0],b=posts[1],z=(a+b)/2
 const {slab,beam,line}=k||{}
 for(const v of posts){
   solid?.(x-.89,x+.89,deck,h,v-.89,v+.89)
   if(!k)continue
   slab(x-.91,x+.91,deck,deck+.2,v-.91,v+.91,steel,'iron')
   slab(x-.805,x+.805,deck+.2,h-.29,v-.805,v+.805,0xcfc7bb,'wall')
   slab(x-.816,x+.816,deck+.21,deck+.78,v-.816,v+.816,0x676151,'wall')
   slab(x-.82,x+.82,deck+4.02,deck+5.46,v-.82,v+.82,orange,'iron')
   slab(x-.9,x+.9,h-.41,h,v-.9,v+.9,0xc5bca7)
   const inner=v===a?v+.82:v-.82
   slab(x-.65,x+.65,h-1.96,h-.32,inner-.12,inner+.12,oxide,'iron')
   for(const d of [-1,1])for(const hh of [h-.59,h-1.69])
     beam([x+d*.51,hh,inner-.18],[x+d*.51,hh,inner+.18],.103,black,'iron',6,true)
 }
 solid?.(x-.48,x+.48,h-1.71,h-.43,a+.89,b-.89)
 // Fit the jaw segment by segment so the opening remains clear. Both
 // passes use the same forged profile, including the shank and free tip.
 const L=h-2.03,hook=L-4.2
 const pts=[[x,hook-.27,z]]
 for(let i=0;i<=10;i++){
   const t=1.17-4.93*i/10
   pts.push([x,hook-1+.623*sin(t),z+.59*cos(t)])
 }
 if(solid){
   solid(x-.89,x+.89,h-1.95,h-.16,z-1.17,z+1.17)
   solid(x-.25,x+.25,hook+.29,L+.08,z-.25,z+.25)
   solid(x-.21,x+.21,hook-.34,hook+.29,z-.21,z+.21)
   for(let i=1;i<pts.length;i++){
     const [,y,u]=pts[i-1],[,Y,v]=pts[i],r=.188
     solid(x-r,x+r,min(y,Y)-r,max(y,Y)+r,min(u,v)-r,max(u,v)+r)
   }
 }
 if(!k)return
 slab(x-.178,x+.178,h-1.6,h-.48,a+.87,b-.87,0x71382c,'iron')
 for(const m of [h-1.7,h-.58])slab(x-.47,x+.47,m,m+.156,a+.89,b-.89,0x975234,'iron')
 for(let j=0;j<22;j++){
   const v=a+1.4+j*1.26
   slab(x-.21,x+.21,h-1.55,h-.5,v-.05,v+.05,oxide,'iron')
   for(const d of [-1,1]){
     beam([x+d*.43,h-.522,v],[x+d*.547,h-.522,v],.079,0xc6854a,'iron',6,true)
   }
 }
 // Four-wheel trolley with plain, weathered cheek plates.
 slab(x-.87,x+.87,h-1.95,h-1.59,z-1.21,z+1.21,steel,'iron')
 for(const d of [-1,1]){
   const X=x+d*.75
   slab(X-.14,X+.14,h-1.81,h-.16,z-1.15,z+1.15,black,'iron')
   slab(X-.164,X+.164,h-1.68,h-.31,z-.99,z+.99,0x844331,'iron')
   for(const v of [z-.63,z+.63]){
     beam([X,h-.11,v],[x+d*.29,h-.11,v],.324,steel,'iron',10,true)
     beam([X,h-.11,v],[X+d*.24,h-.11,v],.13,orange,'iron',6,true)
   }
 }
 // Alternating steel links reach a forged hook clear of Rose's head.
 for(let i=0;i<10;i++){
   const ring=[]
   for(let j=0;j<=10;j++){
     const u=2*PI*j/10,w=.244*cos(u)
     ring.push([x+(i%2?w:0),L-.418*i+.347*sin(u),z+(i%2?0:w)])
   }
   line(ring,.099,i%2?0x713c28:0x875133,'iron',5)
 }
 beam([x,hook+.29,z],[x,hook-.34,z],.21,oxide,'iron',8,true)
 line(pts,.188,0x9f5934,'iron',8)
}

// A broken mosaic on the same continuous plane used for the boot contacts.
// Light fracture planes contrast with the dark sand packed beneath the slabs.
function splitSteps({face,mul,profile,line}){
 let seed=752313
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 profile([[-231,-15.55],[-222,-15.55],[-222,deck-.17],[-231,wet-.17]],-199.72,-192.28,0x645653,'wall')
 const rows=[]
 for(let i=0;i<=6;i++){
   const row=[]
   for(let j=0;j<=5;j++)row.push([
     -222-i*1.5+(i===0||i===6?0:(rnd()-.5)*1.34),
     -200+j*1.6+(rnd()-.5)*(j===0||j===5?.93:1.08)
   ])
   rows.push(row)
 }
 function shard(ring,y,h,c){
   let x=0,z=0
   for(const [u,v] of ring){x+=u/ring.length;z+=v/ring.length}
   const mid=[x,ramp.incline(x)+y+h,z],bottom=[],top=[]
   const sx=(rnd()-.5)*.147,sz=(rnd()-.5)*.151
   for(const [a,b] of ring){
     const t=ramp.incline(a)+y
     bottom.push([a,t-.27,b])
     const m=.8+.18*rnd()
     top.push([x+(a-x)*m,t+h+sx*(a-x)+sz*(b-z),z+(b-z)*m])
   }
   for(let i=0;i<ring.length;i++){
     const j=(i+1)%ring.length
     face([mid,top[i],top[j]],c,'floor')
     face([top[i],bottom[i],bottom[j],top[j]],mul(c,.47+rnd()*.28),'wall')
   }
 }
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){
   const a=rows[i][j],b=rows[i+1][j],c=rows[i+1][j+1],d=rows[i][j+1]
   const height=()=>-.08+.17*rnd()
   const tone=()=>mul(concrete,.65+rnd()*.48)
   if(rnd()<.53){
     shard([a,b,c],0,height(),tone())
     shard([a,c,d],0,height(),tone())
   }else shard([a,b,c,d],0,height(),tone())
 }
 for(let i=0;i<112;i++){
   const x=-222.4-rnd()*8.48,z=(i%2?-192.14:-199.86)+(rnd()-.5)*1.33
   const r=.11+rnd()*.45,a=rnd()*PI
   const ring=Array.from({length:5},(_,j)=>[x+r*cos(a-j*1.257),z+r*.72*sin(a-j*1.257)])
   shard(ring,-.087,.07+r*.55,mul(ash,.74+rnd()*.61))
 }
 for(let i=0;i<3;i++){
   const x=-223.5-i*.42,h=ramp.incline(x)
   line([[x,h-.1,-199.6],[x,h-.26,-200.56],[x-.2,h-.64,-200.86]],.036,oxide)
 }
}

function tideline({face,mul,line},ivy){
 let seed=52871
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 // Z-shaped split seams and exposed rods at the crane's inner toe.
 for(const [x,z,dir] of [[-216.2,-228,-1],[-217.1,-212,-1],[-223.4,-216,1],[-220.1,-192,-1]]){
   const a=x-.62
   const chain=[[x,deck+.042,z],[a,deck+.031,z+dir*.36],[a-.1,deck+.027,z+dir*.84],
     [a-.28,deck+.026,z+dir*.98],[a-.14,deck+.026,z+dir*1.52],[a-.84,deck+.026,z+dir*1.84]]
   line(chain,.029,black)
   for(let i=0;i<8;i++){
     const p=x-.54+rnd()*1.37,q=z+dir*(.08+rnd()*.83),r=.034+rnd()*.145
     const tip=[p,deck+r,q]
     const ring=[[p-r,deck,q+r],[p+r,deck,q+r*.4],[p+.8*r,deck,q-r],[p-r,deck,q]]
     for(let j=0;j<4;j++)face([tip,ring[j],ring[(j+1)%4]],mul(ash,.73+rnd()*.33),'wall')
   }
 }
 for(let i=0;i<2;i++){
   const x=-216.1-i*.31
   line([[x,deck-.18,-228.08],[x,deck-.14,-227.55],[x-.3,deck-.32-i*.27,-227.28]],.04,oxide)
 }
 // Root clusters favour the joints beside the water and the pillar feet.
 const plants=[[-212.24,-229.74,.72],[-212.35,-198.41,.78],[-216.36,-235.73,.49],
   [-224.16,-228.56,.62],[-227.32,-232.96,.35],[-227.16,-212.47,.47],[-219.82,-215.71,.42],
   [-203.36,-199.66,.35],[-204.41,-192.21,.62],[-220.58,-192.63,.43],[-221.77,-199.18,.58],
   [-224.21,-193.42,.48],[-226.14,-199.57,.39],[-199.13,-214.43,.48]]
 const double=[[0,1,2],[2,1,0]]
 for(const [x,z,h] of plants){
   const y=x< -222&&z>-200?ramp.incline(x):deck
   for(let i=0;i<35;i++){
     const a=rnd()*6.28,r=h*1.09*rnd(),l=(h-r*.36)*(.46+.88*rnd()),w=l*(.054+.09*rnd())
     const u=x+r*cos(a),v=z+.55*r*sin(a),t=i*2.4
     const at=(m,k,d)=>[u+cos(t)*m-sin(t)*d,y+k,v+sin(t)*m+cos(t)*d]
     const base=at(0,-.074,0),tip=at(l*(.29+rnd()*.8),l*(.73+rnd()*.4),0)
     const left=at(l*.21,l*.53,w),right=at(l*.21,l*.53,-w)
     const c=[0x717c35,0xacb145,0x729034,0xb19e4d,0x7d942f][i%5]
     face([base,left,right],mul(c,.7),'shell',double)
     face([left,tip,right],c,'shell',double)
   }
 }
 if(ivy)for(const [x,z,d] of [[-216.43,-236,-1],[-219.88,-216,-1],[-204.32,-192,1]])
   ivy.push([x,deck,z,.98,.86,'x',0,d,{seed:48951+Math.round(x*67),shade:.76}])
}
