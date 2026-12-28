import {foreground} from './foreground.js'
import {incline} from './incline.js'
import {cage} from './dock-cage.js'
import {canopy} from './dock-canopy.js'
import {dockDebris} from './dock-debris.js'

const {cos,sin,min,max}=Math
const y=-12.8,step={step:true},cement=0xb2aeb0,chip=0x817c7b,ash=0x979296
const dock={...step,dockSurface:true}
const rust=0x703626,orange=0xbd572c,yellow=0xd88d39,iron=0x4c4d55,coal=0x292930
const bed=-14.78
const wet=0x4c574e,edge=0xd6b285

// The loading basin is open to the ocean. Keep the intact inner path
// parallel to the central channel, with the failure on the exposed side.
export function dockCradle(solid,k,ivy){
 const {slab,beam,face,line,mul}=k||{}
 function box(l,r,b,h,n,s,c,m='iron',flags){
   solid?.(l,r,b,h,n,s,flags)
   slab?.(l,r,b,h,n,s,c,m)
 }
 function pavement(l,r,n,s){
   box(l,r,-15,y,n,s,cement,'floor',dock)
   slab?.(l-.01,r+.01,-15.02,y-.43,n-.01,s+.01,chip,'wall')
   slab?.(l-.018,r+.018,-15.04,-13.76,n-.018,s+.018,wet,'shell')
 }
 pavement(-231,-198,-289,-286)
 pavement(-218,-198,-300,-289)
 pavement(-228,-198,-264,-256)
 const stairs=incline('x',-228,-231.6,y,-14.24,dock)
 for(let i=1;i<=8;i++){
   const x=-228-.45*i,h=y-.18*i
   box(x,x+.45,-15,h,-264,-256,i<6?cement:ash,'floor',stairs)
   slab?.(x-.018,x+.055,h-.062,h+.006,-263.96,-256.04,i<6?ash:wet,'wall')
 }

 let seed=7211
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

 // Ragged outline of the slab. Short collision cuts follow the broken
 // rim without blocking the surviving three metres beside the rail.
 const shore=[[-231,-289.73],[-230,-290.5],[-229.8,-290.13],[-228.9,-292.18],
   [-227.6,-292.34],[-227,-293.24],[-226.6,-292.15],[-226,-293.05],
   [-225.7,-294.48],[-224.4,-295.63],[-223.25,-295.89],[-222.75,-296.43],
   [-222.15,-296.08],[-221.4,-298.01],[-220.48,-298.02],[-220.12,-299.34],
   [-218.86,-299.14],[-218,-300]]
 const stages=shore.map(([x,z])=>[[x,y,z],[x,y-.19-rand()*.19,z+.08+rand()*.22],
   [x,y-.36-rand()*.15,z+.41+rand()*.3],[x,-14.68,z+1.15+rand()*.45]])
 for(let i=0;i<shore.length-1;i++){
   const [x,z]=shore[i],[X,Z]=shore[i+1]
   solid?.(x,X,-14.68,y,min(-289.01,(z+Z)/2),-289,dock)
   if(!k)continue
   const a=stages[i],b=stages[i+1]
   face([[x,y,-289],[X,y,-289],b[0],a[0]],cement,'floor')
   for(let j=0;j<3;j++){
     const tint=mul(j===0?ash:chip,.64+rand()*.39)
     face([a[j],b[j],a[j+1]],tint,'wall')
     face([a[j+1],b[j],b[j+1]],mul(tint,.83),'wall')
   }
   if(i%3!==0){
     const u=.36+rand(),h=y-.21-rand()*.1
     line([[x,h,z+.55],[x-.19,h,z-.15],[x-.35,h-.17,z-.46],[x-.38+rand()*.52,h-u,z-.59]],.051,rust)
   }
 }
 if(k){
   face([stages[0][0],stages[0][2],[-231,y-.5,-289],[-231,y,-289]],chip,'wall')
   for(const z of [-286,-264,-256]){
     const d=z===-264?1:-1
     for(let x=-198;x>(z===-286?-231:-228);x-=2){
       const h=y-.24-.07*cos(x*12+z)
       slab(max(z===-286?-231:-228,x-1.993),x-.006,h,y+.013,
         z-(d>0?.037:.19),z+(d>0?.19:.037),mul(0xc0b6a5,.87+.116*cos(57*x+z)),'wall')
     }
   }
   for(const [x,z,w] of [[-228.1,-291.86,2.15],[-224.5,-295.44,2.44],[-221,-297.83,2.01]]){
     // Torn paving is still pinned beneath the bank. Carry the high
     // ends back behind the scalloped face so no pieces float offshore.
     const p=(u,v,h)=>[x+u*w+.29*v,y-.26-v*1.21+h,z+1.94-v*3.45+.26*u]
     const plate=[p(-.46,0,.05),p(.51,0,0),p(.37,1,-.08),p(-.5,1,0)]
     face(plate,ash,'floor')
     const bottom=plate.map(([a,h,b])=>[a,h-.32,b])
     for(let i=0;i<4;i++){
       const j=(i+1)%4
       face([plate[i],bottom[i],bottom[j],plate[j]],chip,'wall')
     }
     face(bottom.reverse(),wet,'wall')
   }
 }

 // Recessed sea-stained cradle. Four opposing saddles ride the rails.
 for(const d of [-1,1]){
   const z=-275+d*10.1
   for(const x of [-229.4,-199.4]){
     box(x-.77,x+.77,-15,y+.66,z-.76,z+.76,ash,'wall')
     slab?.(x-.82,x+.82,y+.23,y+.53,z-.81,z+.81,iron)
     slab?.(x-.81,x+.81,-14.47,y-.62,z-.8,z+.8,wet)
     slab?.(x-.69,x+.69,y+.65,y+.71,z-.68,z+.68,edge,'iron')
     const p=z-.784*d
     slab?.(x-.39,x+.39,-13.99,y+.39,p-.04,p+.04,rust,'iron')
     for(const a of [-.25,.25])beam?.([x+a,-13.97,p],[x+a,y+.52,p],.078,iron)
   }
   // Seat the rusted collars directly against the quay. Only the pipe
   // and its bearings occupy the space above the flooded floor.
   const wall=-275+d*11,track=wall-.55*d,inside=track-.47*d
   solid?.(-228.62,-200.16,y-.78,y+.16,min(wall,inside),max(wall,inside),step)
   if(k){
     beam([-229,y-.31,track],[-199,y-.31,track],.49,iron,'iron',12)
     for(let i=0;i<13;i++){
       const a=-227.96+2.28*i
       beam([a-.12,y-.31,track],[a+.13,y-.31,track],.59,i%3?rust:coal,'iron',10)
       beam([a-.053,y-.31,track],[a+.04,y-.31,track],.614,edge,'iron',10)
     }
   }
   for(let row=0;row<4;row++){
     const x=-204.18-row*6.82
     // From the inland steps the third arm on the left has folded over.
     const broken=d===-1&&row===1,bent=d===1&&row===2
     const local=(u,h,v)=>[x+u,y+h,track-v*d]
     // Keep the hinge at rail height. The last 1.2 m of each intact
     // shoe lies flat on the bed, with the upper face just under water.
     const thickness=.55,seat=bed-y+thickness
     const arc=[[.34,.83],[.86,.78],[1.25,.17],[1.99,-.56],[3.09,seat+.24],[4.42,seat],[5.62,seat]]
     if(broken)arc.splice(3,4,[1.68,-.23])
     if(bent)arc.length=4
     const end=arc.length-1
     for(let j=0;j<end;j++){
       const [v,h]=arc[j],[V,H]=arc[j+1]
       const a=local(-.43,h-thickness,v),b=local(.43,H-thickness,V)
       solid?.(a[0],b[0],min(a[1],b[1]),y+max(h,H),min(a[2],b[2]),max(a[2],b[2]),
         h===H?step:incline('z',a[2],b[2],y+h,y+H))
       if(!k)continue
       const p=(u,t,s)=>local(u,h+t*(H-h)+s,v+t*(V-v))
       const panel=(pts,c)=>face(d<0?pts:pts.reverse(),c,'iron')
       panel([p(-.43,0,0),p(-.43,1,0),p(.43,1,0),p(.43,0,0)],j===0||j===end-1?iron:orange)
       panel([p(-.43,0,-thickness),p(.43,0,-thickness),p(.43,1,-thickness),p(-.43,1,-thickness)],rust)
       for(const u of [-.43,.43]){
         const side=(t,s)=>p(u,t,s)
         const pts=[side(0,0),side(1,0),side(1,-thickness),side(0,-thickness)]
         panel(u>0?pts:pts.reverse(),j===end-1?iron:mul(orange,.7+rand()*.35))
         beam(side(0,-.046),side(1,-.046),.065,j%3?0xc78c55:rust)
       }
       if(j===0)panel([p(-.43,0,0),p(.43,0,0),p(.43,0,-thickness),p(-.43,0,-thickness)],iron)
       if(j===end-1&&!bent)panel([p(-.43,1,0),p(-.43,1,-thickness),p(.43,1,-thickness),p(.43,1,0)],broken?rust:coal)
       if(rand()<.52)panel([p(-.38,.12,.012),p(-.37,.84,.012),p(rand()*.57,.54,.012)],rust)
     }
     if(bent)foldedArm(solid,k,local,arc[end],thickness)
     const u=local(0,-.3,.27)
     solid?.(x-.74,x+.74,y-1.15,y+.55,u[2]-.81,u[2]+.81,step)
     if(!k)continue
     beam([x-.74,u[1],u[2]],[x+.74,u[1],u[2]],.85,rust,'iron',10)
     beam(local(-.63,.52,.79),local(.63,.52,.79),.17,coal,'iron',6,true)
     for(const a of [-.27,.27])beam(local(a,.69,.61),local(a,.94,.61),.094,edge,'iron',6,true)
     if(broken)for(let j=0;j<4;j++){
       const t=-.31+j*.19
       line([local(t,-.37,1.39),local(t,-.49,1.86),local(t+.13,-1.02-rand()*.49,2+rand()*.3)],.06,rust)
     }
   }
 }
 // One continuous walking plane. The steel is let into the paving
 // and has no separate collision, even where two strips cross.
 box(-230,-198,-15.46,bed,-286,-264,0x869798,'floor',step)
 const run=4.16,foot=-198-run
 for(let i=0;i<8;i++){
   const x=foot+i*run/8
   box(x,x+run/8,bed,bed+(y-bed)*(i+1)/8,-277.46,-272.54,i%2?ash:cement,'floor',step)
 }
 if(k){
   for(const d of [-1,1]){
     const z=-275+d*1.43
     slab(-230,foot,bed-.12,bed+.009,z-.17,z+.17,0x517575,'iron')
   }
   for(const x of [-229.6,-224.64,-217.82,-211,-204.18]){
     slab(x-.16,x+.16,bed-.12,bed+.015,-285,-265,0x496566,'iron')
   }
   dockDebris(k,ivy)
 }

 substation(solid,k,box)
 if(!k)return
 // Louver strips are inset in the existing concrete and share its hull.
 function grate(x,z,l,w){
   const a=x-l/2,b=x+l/2,n=z-w/2,s=z+w/2
   const tile=(x,X,z,Z,h,c)=>face([[x,h,Z],[X,h,Z],[X,h,z],[x,h,z]],c,'iron')
   tile(a,b,n,s,y+.012,yellow)
   tile(a+.11,b-.11,n+.11,s-.11,y+.025,coal)
   for(let u=a+.2;u<b-.17;u+=.158)tile(u,u+.051,n+.12,s-.12,y+.042,iron)
   for(const v of [z-.41,z+.41])tile(a+.12,b-.12,v,v+.043,y+.053,0x73716c)
   tile(x-.06,x+.06,n+.07,s-.07,y+.065,iron)
 }
 grate(-212,-293.13,8.5,3.09)
 grate(-204,-259.83,8.49,2.7)
 grate(-216,-259.83,7.82,2.71)
 slab(-221.21,-219.93,y,y+.054,-261.23,-258.41,orange,'iron')
 for(const z of [-261,-259.8,-258.62])for(const u of [-221,-220.11])
   beam([u,y+.034,z],[u,y+.089,z],.081,coal,'iron',6,true)

 // A few short mooring bitts. The end of the water stairs stays clear.
 for(const [x,z] of [[-227.32,-256.79],[-199.19,-285.1],[-199.19,-264.9]]){
   const h=x<-220?y:y+.71
   slab(x-.24,x+.24,h,h+.08,z-.22,z+.22,rust,'iron')
   beam([x,h+.08,z],[x,h+.31,z],.13,coal,'iron',8)
   slab(x-.2,x+.2,h+.27,h+.38,z-.14,z+.14,iron,'iron')
   slab(x-.13,x+.13,h+.38,h+.395,z-.11,z+.11,orange,'iron')
   if(x<-220)line([[x,h+.2,z],[x,h+.08,-256.23],[x,h+.055,-255.94],
     [x-.14,h-.43,-255.89],[x-.34,h-.86,-255.91],[x-.92,h-.45,-255.92],
     [x-.96,h-.27,-256.01]],.048,rust)
 }
 // Salt grass pushing up from the joints.
 for(const [x,z,w] of [[-200.72,-286.48,.94],[-203.72,-299.89,.8],[-215,-299.37,.94],[-218.55,-294.95,.82],
   [-224.26,-292.08,.69],[-207.94,-257.38,.85],[-223.32,-263.36,.59],[-211.64,-308.49,.91]]){
   for(let j=0;j<5;j++){
     const u=x+rand()*1.32-.66,v=z+rand()*.8-.4
     for(let i=0;i<8;i++){
       const a=i*2.4+j,l=(.47+rand()*.64)*w
       const p=(d,t,b)=>[u+l*(d*cos(a)-b*sin(a)),y+t*l,v+l*(d*sin(a)+b*cos(a))]
       const c=[0x879538,0x919740,0xcbbc63,0x587735][i%4]
       const ring=[p(0,-.016,0),p(.11,.43,-.085),p(.2+rand()*.45,.58+rand()*.34,0),p(.11,.43,.085)]
       face(ring,c,'shell',[[0,1,3],[1,2,3],[3,1,0],[3,2,1]])
     }
   }
 }
 ivy?.push([-217.23,y-.04,-300.05,2.3,1.27,'x',0,-1,{seed:38127,shade:.79}],
   [-212.78,y-.03,-286.01,1.74,1.06,'x',0,1,{seed:14138,shade:.63}])
 // Paving seams split toward a sheared corner. Keep the spots ragged.
 for(const [x,z,t] of [[-222.6,-296,1],[-227.9,-291.69,.76],[-221.38,-258.82,.64],[-201.2,-290.27,1]]){
   const q=[[x,y+.032,z]]
   for(let i=0;i<7;i++){
     const a=q[i],d=rand()*.71-.15
     q.push([a[0]+t*d,y+.032,a[2]+t*rand()*.83])
     if(i===2||i===4)line([a,[a[0]+.32,y+.03,a[2]-.14],[a[0]+.64,y+.03,a[2]-.55]],.021,coal)
     const u=a[0]+.24+rand()*.48,v=a[2]+rand()*.3,r=rand()*.24+.052
     const b=[u-.83*r,y-.01,v-.84*r],c=[u+r,y-.01,v-.46*r],f=[u,y-.01,v+r]
     face([b,[u+.31*r,y+r*.59,v],c],chip)
     face([c,[u+.31*r,y+r*.59,v],f],ash)
     face([f,[u+.31*r,y+r*.59,v],b],cement)
   }
   line(q,.047,0x393036)
 }
}

// Two unpowered transformer banks sit outboard of the through path.
// Their thin steel shelter is independently carried on four piles.
function substation(solid,k,box){
 box(-213,-200,y-.57,y,-309,-300,cement,'floor',dock)
 canopy(solid,k,y)
 foreground(()=>{
   cage(solid,k,y)
   transformers(k,box)
 })
}

function transformers(k,box){
 const shell=0x4e8581
 for(const x of [-209.46,-203.52]){
   box(x-2.09,x+2.09,y,y+2.9,-306.62,-302.55,shell)
   if(!k)continue
   const {slab,beam,line}=k
   for(const h of [.2,2.82])slab(x-2.16,x+2.16,y+h,y+h+.12,-306.7,-302.47,iron,'iron')
   for(let j=0;j<11;j++){
     const u=x-1.85+j*.37,v=-306.39+j*.36
     for(const d of [-1,1]){
       const a=x+d*2.16,b=-304.58+d*2.11
       slab(a-.12,a+.12,y+.37,y+2.73,v-.059,v+.059,0x6a9c93,'iron')
       slab(u-.063,u+.063,y+.36,y+2.7,b-.13,b+.14,0x6a9c93,'iron')
     }
   }
   for(const d of [-1,1]){
     const u=x+.83*d,v=-304.65+d*.83
     beam([u,y+2.91,v],[u,y+4.43,v],.157,rust,'iron',8)
     for(let j=0;j<5;j++){
       const h=y+3.06+j*.24
       beam([u,h,v],[u,h+.13,v],.311,0xe2c797,'iron',8,true)
     }
     beam([u,y+4.25,v],[u,y+4.46,v],.197,coal,'iron',8)
     line([[u,y+4.4,v],[u+.4,y+4.61,v],[u+1.19,y+4.25,v],[u+1.26,y+3.7,v],[u+1.26,y+2.93,v]],.063,coal)
   }
 }
}

// The crushed end of the third saddle. Each section changes both roll and
// width as the side plates buckle. Keep the buckled metal solid but leave
// the curled strips and ragged wire ends out of the player's path.
function foldedArm(solid,k,local,[start,height],thickness){
 const half=thickness/2
 // Only the low edge of the twisted plate touches the bed.
 const contact=bed-y+.37*sin(.68)+.194*cos(.68)
 const sections=[
   [start,0,height-half,0,.43,half],
   [2.59,.09,-1.19,.12,.43,.264],
   [3.03,.36,contact,.68,.37,.194],
   [3.35,.67,-1.28,1.18,.32,.183],
   [3.94,.95,-.77,1.58,.42,.234],
   [4.24,.82,-.92,1.91,.39,.203]
 ]
 let prev
 for(const [v,x,h,roll,w,r] of sections){
   const ring=[[-w,r],[w,r],[w,-r],[-w,-r]].map(([u,t])=>
     local(x+u*cos(roll)-t*sin(roll),h+u*sin(roll)+t*cos(roll),v))
   if(prev){
     const points=prev.concat(ring),axis=n=>points.map(p=>p[n])
     solid?.(min(...axis(0)),max(...axis(0)),min(...axis(1)),max(...axis(1)),min(...axis(2)),max(...axis(2)),step)
     if(k)for(let i=0;i<4;i++){
       const j=(i+1)%4,c=i===2?rust:v>4?iron:i===0?orange:0x994224
       k.face([prev[i],prev[j],ring[j],ring[i]],c,'iron',[[0,1,2],[0,2,3]])
       if(i<2)k.beam(prev[i],ring[i],.062,i?0xb46e3e:rust,'iron',5,true)
     }
   }
   prev=ring
 }
 if(!k)return
 k.face(prev,coal,'iron')
 const {beam,line}=k
 // Ripped flanges peel apart above a broken lower spar.
 for(const [start,finish,p,q] of [
   [0,1,[.64,-1.61,4.59],[.27,-.86,4.83]],
   [2,3,[1.34,-.67,4.59],[1.58,-1.49,4.49]]
 ]){
   const a=prev[start],b=prev[finish],c=local(...q),d=local(...p)
   k.face([a,b,c,d],rust,'iron',[[0,1,2],[0,2,3],[2,1,0],[3,2,0]])
   beam(a,d,.044,orange,'iron',4,true)
   beam(b,c,.037,iron,'iron',4,true)
 }
 for(const [u,h,l] of [[.81,-.83,.44],[.95,-.90,.61],[.68,-.69,.28]]){
   line([local(u,h,4.14),local(u,h-.04,4.47),local(u-.12,h-.4,4.74),local(u-.22,h-.4-l,4.91)],.049,coal,'iron',6)
 }
}
