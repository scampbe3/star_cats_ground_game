import {foreground} from './foreground.js'
import {weathered} from './surfaces.js'
import {mineRock,mineRoofTiles} from './mine-plan.js'
import {liftShaft} from './mine-lift.js'
import {galleryDebris} from './mine-floor.js'
import {offsetX,offsetZ} from './plains-bend.js'
import {incline} from './incline.js'
import {stripCollider} from './badlands.js'

const {min,max,sin,cos,PI}=Math
const X=offsetX-65,Z=offsetZ+1500,Y=9
const pt=([x,y,z])=>[x+X,y+Y,z+Z]
const coal=0x182226,oil=0x283237,iron=0x485256,steel=0x858e88,rust=0x91462a
const gold=0xe49b2b,ivory=0xe5d6bb,cast=0xbaa98f,red=0xb9412b,teal=0x2a625d
const rock=0x9e927d,grit=0xae936e,light=0xffce6e,blue=0x5cf6f6
const step={step:true},railing={cameraPass:true},sides=[-1,1]

// The toe is buried. Clip the footprint halfway up each exposed side
// and use the same triangle fan as the visible cap for boot contact.
function oreContact(solid,toe,rim,loose){
 const outline=toe.map((p,i)=>p.map((v,j)=>v+.6*(rim[i][j]-v)))
 const base=min(...toe.map(p=>p[1])),high=max(...rim.map(p=>p[1]))
 const [x,y,z]=rim[5]
 const fan=[]
 // Store the barycentric coefficients once. Fabric triangulates the
 // reversed rim from vertex five, so the four spans share this pivot.
 for(let i=4;i>0;i--){
   const [u,h,v]=rim[i],[U,H,V]=rim[i-1]
   const d=(u-x)*(V-z)-(v-z)*(U-x)
   fan.push([(V-z)/d,(x-U)/d,(z-v)/d,(u-x)/d,h-y,H-y])
 }
 const ends=[rim[4],rim[0]].map(([u,h,v])=>{
   const length=Math.hypot(u-x,v-z)
   return [(u-x)/length,(v-z)/length,length,(h-y)/length]
 })
 function surface(X,Z){
   const dx=X-x,dz=Z-z
   for(let i=0;i<fan.length;i++){
     const f=fan[i],a=dx*f[0]+dz*f[1],b=dx*f[2]+dz*f[3]
     if(a>=0&&b>=0)return y+(a*f[4]+b*f[5])/max(1,a+b)
   }
   // Outside the fan, extend the nearer of its two end edges. Returning
   // the pivot height here would leave a ledge across the adjoining strip.
   const [l,r]=ends,a=dx*l[0]+dz*l[1],b=dx*r[0]+dz*r[1]
   const edge=a>b?l:r
   return y+edge[3]*min(edge[2],max(0,a,b))
 }
 stripCollider(solid,outline,base,high,.14,{step:true,loose,incline:surface})
}

function kit(solid,k){
 const bounds=(l,r,b,h,n,s)=>[l+X,r+X,b+Y,h+Y,n+Z,s+Z]
 const box=(l,r,b,h,n,s,c,mat='iron')=>k?.slab(...bounds(l,r,b,h,n,s),c,mat)
 const block=(l,r,b,h,n,s,c,mat='wall',flags)=>{
   solid?.(...bounds(l,r,b,h,n,s),flags)
   box(l,r,b,h,n,s,c,mat)
 }
 const pipe=(p,q,d,c=iron,n=6,m='iron')=>k?.beam(pt(p),pt(q),d,c,m,n,true)
 const line=(points,d,c,n=5,m='iron')=>k?.line(points.map(pt),d,c,m,n)
 const panel=(points,l,r,c,m='shell')=>k?.profile(points.map(([x,y])=>[x+X,y+Y]),l+Z,r+Z,c,m)
 const slab=(x,z,y,w,h,d,c,mat='iron')=>box(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,c,mat)
 function lamp(x,y,z,active=true){
   pipe([x,y,z],[x,y,z+.23],.32,coal,8)
   pipe([x,y,z-.08],[x,y,z+.08],.24,active?light:rust,8,active?'lamp':'iron')
   for(const sign of sides)pipe([x+.23,y+.23*sign,z-.102],[x-.23,y-.23*sign,z-.102],.024,iron,4)
 }
 // A local frame for box assemblies and their contact outlines.
 function frame(x,z,angle){
   const c=cos(angle),s=sin(angle)
   const at=(u,y,v)=>pt([x+c*u-s*v,y,z+s*u+c*v])
   const rim=(u,v,y,w,d)=>[at(u-w,y,v-d),at(u+w,y,v-d),at(u+w,y,v+d),at(u-w,y,v+d)]
   function part(u,v,y,w,h,d,tint){
     if(!k)return
     const lo=rim(u,v,y,w/2,d/2),hi=rim(u,v,y+h,w/2,d/2)
     for(let i=0;i<4;i++){
       const j=(i+1)%4
       k.face([lo[i],hi[i],hi[j],lo[j]],tint,'iron')
     }
     k.face(lo,tint,'iron')
     k.face(hi.reverse(),tint,'iron')
   }
   return {rim,part}
 }
 function rubble(x,y,z,w,h,seed=0){
   const d=.65*w
   const ring=(s,t)=>Array.from({length:6},(_,j)=>{
     const a=j*PI/3+.34*seed+.14*sin(12.7*j+seed)
     return pt([x+w*s*cos(a),y+h*(t+.15*sin(j+seed)),z+d*s*sin(a)])
   })
   const toe=ring(1,-.26),rim=ring(.65,.9)
   if(solid)oreContact(solid,toe,rim,h<=1.1)
   if(!k)return
   const col=k.mul(rock,1+.33*cos(27*seed))
   for(let j=0;j<6;j++){
     const i=(j+1)%6
     k.face([toe[j],rim[j],rim[i],toe[i]],col,'wall')
   }
   k.face(rim.reverse(),k.mul(col,1.19),'wall')
 }
 return {solid,k,bounds,box,block,pipe,line,panel,slab,lamp,rubble,frame,pt}
}

// The mine spans two levels. Clip to the tile footprint and underside,
// then intersect its two sloping triangles. The high corner of a tile
// can be several metres above the actual rock next to Rose.
function roofRange(p,d,len,pad){
 const l=this.x-this.w/2,n=this.z-this.d/2
 const u=(p.x-l)/this.w,v=(p.z-n)/this.d,du=d.x/this.w,dv=d.z/this.d
 let a=0,b=len
 if(du){a=max(a,((du>0?0:1)-u)/du);b=min(b,((du>0?1:0)-u)/du)}
 else if(u<0||u>1)return len
 if(dv){a=max(a,((dv>0?0:1)-v)/dv);b=min(b,((dv>0?1:0)-v)/dv)}
 else if(v<0||v>1)return len
 const bottom=this.base-pad-p.y
 if(d.y>0)a=max(a,bottom/d.y)
 else if(d.y<0)b=min(b,bottom/d.y)
 else if(bottom>0)return len
 if(b<a)return len
 const gap=t=>p.y+t*d.y-pad-this.incline(p.x+t*d.x,p.z+t*d.z)
 let height=gap(a)
 if(height<=0)return a
 // The surface height is linear until the shared u=v diagonal.
 const cross=du===dv?b:(v-u)/(du-dv)
 if(cross>a&&cross<b){
   const mid=gap(cross)
   if(mid<=0)return a+(cross-a)*height/(height-mid)
   a=cross; height=mid
 }
 const end=gap(b)
 return end>0?len:a+(b-a)*height/(height-end)
}

// Restore the rock removed by the tunnels, with a walkable top. The
// underside is a continuous lining. The upper collision sample and
// the two visible triangles use the same diagonal on every section.
function roof({solid,k,box,panel}){
 k?.group('plainMineRock')
 // The exposed top is part of the surrounding terrain in plains-land.
 if(solid)mineRoofTiles((l,r,a,b,A,B,C,D)=>{
   solid(X+l,X+r,Y+7.6,max(A,B,C,D),Z+a,Z+b,{bank:true,step:true,continuousTop:true,rayRange:roofRange,incline:(x,z)=>{
     const f=max(0,min(1,(x-X-l)/(r-l))),g=max(0,min(1,(z-Z-a)/(b-a)))
     return A+(g>f?g*(C-A)+f*(D-C):f*(B-A)+g*(D-B))
   }})
 })
 for(let i=-23;i<13;i+=2){
   const a=mineRock(i,0)-Y,b=mineRock(i+2,0)-Y
   panel([[i,7.55],[i+2,7.55],[i+2,b],[i,a]],-.018,.018,rock,'wall')
 }
 // The exposed leading edge wraps back over the mine portals.
 for(const i of [-23,13]){
   const p=[i+X,mineRock(i,0),Z],q=[i+X,mineRock(i,3),Z+3]
   const edge=[p,q,[i+X,Y,Z+3],[i+X,Y,Z]]
   if(k)k.face(i===13?edge:edge.reverse(),rock,'wall')
 }
 k?.group('plainMine')
 box(-22,12,7.6,7.93,0,62,0x4a4943,'wall')
 box(-3,3,7.6,7.93,62,82,0x49483e,'wall')
}

// A canned hydraulic press and its heavy service cable repeat along
// the live gallery. Across the cut, several support bays have failed.
function tunnels(a){
 const {solid,k,bounds,box,block,slab,pipe,panel,lamp,rubble,line}=a
 const wall=(l,r,n,s,c=0x706758)=>block(l,r,-.23,7.65,n,s,c)
 // Right bore for processing, left bore abandoned. A common service
 // cut passes through the dividing rock below the shared power trunk.
 wall(-23,-22,0,63)
 wall(12,13,0,63)
 wall(-10,4,0,29)
 wall(-10,4,38,54)
 wall(-10,-3,54,62)
 wall(-22,-3,62,63)
 wall(3,12,62,63)
 wall(-4,-3,62,82)
 wall(3,4,62,82)
 wall(-22,-10,61,62)
 block(-21.83,-10.17,-.22,.06,-3,61,0x938a79,'floor',step)
 galleryDebris(a)
 block(-10,4,-.21,.06,29,38,0x73685e,'floor',step)
 block(-3,3,4.7,7.64,62,82,0x494537)
 for(const [x,w,live] of [[-16,6,true],[8,4,false]]){
   for(let i=0;i<8;i++){
     const z=i*8,ok=live||i===0||i===4
     if(!ok&&i%2===0)continue
     const d=i?.37:1.03,top=i?7.25:8.62
     if(i===0){
       // One continuous door frame. Mitre both shoulders so the
       // diagonals and header never compete for the same pixels.
       // A plain iron finish keeps small enamel chips from flashing as
       // the camera changes distance. Seat the lamp against the header.
       k?.group('plainMineTrim')
       const l=x-w+.36,r=x+w-.36
       panel([[l-.16,0],[l-.16,4.96],[l+1.68,6.59],[r-1.68,6.59],
         [r+.16,4.96],[r+.16,0],[r-.16,0],[r-.16,4.82],
         [r-1.8,6.27],[l+1.8,6.27],[l+.16,4.82],[l+.16,0]],-.82,-.5,oil,'iron')
       slab(x,-.1,6.03,1.91,.51,.84,coal)
       k?.group('plainMine')
     }
     for(const sign of sides){
       const u=x+w*sign
       const profile=[[w-.24,-.2],[w+d,-.2],[w+d,top-1.81],[w-1.38,top],
         [0,top],[0,top-1.16],[w-1.91,top-1.16],[w-.24,top-2.7]].map(([v,y])=>[x+sign*v,y])
       panel(profile,z-d,z+d,i?iron:ivory,i?'iron':'wall')
       if(i===0){
         box(u-.95,u+.95,3.61,4.25,-1.07,-.91,red,'wall')
         box(u-.83,u+.83,-.18,1.32,-1.23,-.94,cast,'wall')
         lamp(u,5,-1.28,live)
         panel([[x,7.7],[x+(w-2)*sign,7.7],[x+(w-1.33)*sign,8.2],[x,8.2]],-1.07,-.92,red,'wall')
       }
       const p=u-sign*.33
       foreground(()=>{
         if(i!==4)block(p-.18,p+.18,-.15,4.85,z-.29,z+.29,ok?teal:rust,'iron')
         if(ok){
           box(p-.19,p+.19,1.4,1.66,z-.32,z+.32,gold)
           pipe([p,1.85,z-.34],[p,3.45,z-.34],.078,live?blue:rust,5,live?'lamp':'iron')
         }
       })
     }
     if(i)slab(x,z,6.03,1.91,.51,.81,coal)
     slab(x,z,5.98,1.57,.098,.55,ok?light:rust,ok?'lamp':'iron')
     if(!ok)line([[x-1,6.38,z],[x-1.2,4.92,z+.22],[x-1.07,4.55,z+.36],[x-.49,4.36,z+.55]],.06,coal)
   }
   if(!k)continue
   for(let j=0;j<2;j++){
     const y=5.04-.52*j,t=x+w-.87
     if(live){
       pipe([t,y,.25],[t,y,61],.21,j?rust:steel,8)
       for(let z=3;z<61;z+=5)pipe([t,y,z],[t,y,z+.2],.26,coal,8)
     }else{
       for(const z of [0,18,39]){
         line([[t,y,z],[t,y-.89*j,z+6],[t,y-.11,z+9],[t-.5*j,y-2.23,z+12]],.081,j?coal:rust)
       }
     }
   }
 }
 // The central rock rib catches the sun, broken across the old
 // retaining wall. Machinery service hatch is permanently buckled.
 block(-9.1,3.13,-.4,6.9,-.53,.12,cast,'wall')
 box(-9.16,3.2,3.65,4.24,-.62,-.44,red,'wall')
 for(let i=0;i<7;i++){
   const x=-9.15+1.74*i,d=.21+.11*cos(i*7)
   panel([[x,6.1],[x+1.84,6.3],[x+1.84,7.68+.33*sin(i)],[x+.28,8.09+.44*cos(i)]],-.37-d,1.2,rock,'wall')
   slab(x,-.59,0,.05,6.43,.09,iron)
 }
 box(-6,-1,.2,4,-.77,-.6,coal)
 for(let i=0;i<11;i++)slab(-3.5,-.81,.23+i*.33,4.54,.18,.14,teal)
 for(const x of [-6.41,-.62])lamp(x,3.92,-.82)
 // Three access points into the abandoned side. Follow the old amber
 // thread around the back of the cave-in to reach the service shaft.
 for(let i=0;i<19;i++){
   const z=i*3+1
   slab(-18,z,.063,.18,.014,2.28,gold)
   slab(-11.7,z,.063,.12,.013,2.97,ivory)
   slab(-20.9,z,.063,1.43,.014,2.96,iron)
   for(let j=0;j<4;j++)slab(-20.9,z-.99+.62*j,.078,1.17,.014,.15,coal)
   if(i%3===1){
     foreground(()=>{
       block(-22,-20.83,.06,2.14,z-1,z+1,teal,'shell')
       slab(-20.78,z,1.38,.13,.45,1.42,oil)
       for(let g=0;g<4;g++)slab(-20.69,z-.43+.27*g,1.54,.08,.096,.14,g===2?blue:light,'lit')
     })
   }
 }
 for(const x of [-9,-3,3]){
   pipe([x,6.2,29],[x,6.2,38],.36,iron,4)
   slab(x,33.5,5.87,.44,.21,2.56,light,'lamp')
   slab(x,29.28,.07,.18,.024,1.62,gold)
 }
 for(const n of [0,1,2])pipe([-11,5.2+n*.32,30],[4,5.2+n*.32,30],.142,n===1?red:steel)
 for(const s of [2,17,25,42,50,60]){
   const x=s===42?7:s%2?4.85:11.22
   for(let i=0;i<8;i++){
     const w=.23+.73*(1+cos(i*4.2))*.5
     rubble(x+1.23*sin(i),0,s+1.8*cos(i),w,w*.81,i)
   }
   if(s===42){
     // Broken bulkhead. The lamps in the other gallery shine
     // through the opening on the east side.
     // Keep the solid foot continuous, but expose the rust only below
     // the concrete and at the chipped tip beneath the diagonal brace.
     solid?.(...bounds(4,8.27,-.1,2.6,41,43))
     box(4,8.27,-.1,1,41,43,rust,'wall')
     box(7.8,8.27,2.3,2.6,41,43,rust,'wall')
     panel([[4,1],[8.27,1],[8.27,2.3],[6,4.34],[4,4.76]],40.91,43.1,rock,'wall')
     pipe([4,6,41],[8.21,2.32,41],.22,iron)
   }
 }
 // False end: a jammed shutter, collapsed fans and a small passage
 // behind the rearmost motor where the inspection line goes dark.
 // Corroded headers and pieces of flaked tunnel lining. The
 // collapsed mouth retains a thin arc of live emergency light.
 for(const z of [5,22,46,52]){
   for(const sign of sides){
     const x=8+3.86*sign
     panel([[x,4.21],[x-sign*.37,5.16],[x-sign*1.72,6.18],
       [x-sign*2.3,7.58],[x+sign*.18,7.61],[x+sign*.18,4.27]],
       z-1.2,z+1.3,0x806f5d,'wall')
     for(let j=0;j<3;j++){
       const d=1.2+.72*j
       rubble(x-sign*(.54+.47*cos(j+z)),0,z+d,.43,.29,j+z)
     }
     for(let j=0;j<2;j++){
       const h=2+j*.37
       pipe([x,h,z],[x,h+.4*cos(z),z+1.9],.125,iron)
     }
   }
 }
 for(const z of [4,12,20,28,40,48]){
   lamp(11.31,3.5,z,z===12||z===40)
   pipe([11.31,3.5,z+.18],[12,3.75,z+.18],.089,steel)
 }
 block(4,6.7,-.25,5.67,54,56,teal,'shell')
 for(let i=0;i<13;i++)slab(6.71,55,.71+i*.31,.17,.14,1.5,coal)
 for(let i=0;i<12;i++)slab(8,61.93,i*.45,7.8,.36,.26,rust)
 pipe([8.3,3.28,61.51],[8.3,3.28,62],2.33,coal,12)
 for(let i=0;i<8;i++){
   const t=i*PI/4
   pipe([8.3,3.28,61.41],[8.3+2.14*cos(t),3.28+2.14*sin(t),61.41],.34,steel,4)
 }
 pipe([8.3,3.28,61.08],[8.3,3.28,61.63],.66,red,9)
 for(const n of [0,1]){
   line([[9,.05,50],[9.3,.05,56],[6,.05,58],[-1.9,.05,58],[-2.6,.05,61],[-2.6,.05,82]].map(([x,y,z])=>[x+n*.18,y,z+n*.18]),.066,n?gold:coal)
 }
 for(const z of [62,68,74,80]){
   block(-3,3,4.31,4.7,z,z+.41,iron,'iron')
   for(const x of [-2.8,2.8]){
     box(x-.15,x+.15,0,4.36,z,z+.41,teal)
     if(z!==74)slab(x,z-.022,.67,.12,.22,.12,light,'lamp')
   }
 }
 for(let i=0;i<5;i++)rubble(1.91+.35*sin(i),0,66+i*2.4,.24+i*.12,.25+i*.08,i)
 // Surface at the end of the powered bore. The cutter's spinning
 // teeth are recessed in a heavy steel cowl.
 block(-19.3,-12.7,.07,6.83,58.94,61,iron,'iron')
 pipe([-16,3.46,58.78],[-16,3.46,59.05],3.2,teal,14)
 pipe([-16,3.46,58.67],[-16,3.46,58.82],2.86,coal,14)
 // The salvaged cutter keeps turning inside a battered pressure seal.
 solid?.(...bounds(-18.48,-13.52,.95,5.97,58.07,58.94))
 solid?.(...bounds(-16.94,-15.06,2.51,4.41,57.73,58.07))
 const rim=(i,d,z)=>[-16+d*cos(i*PI/16),3.46+d*sin(i*PI/16),z]
 for(let i=0;i<32;i++){
   pipe(rim(i,2.89,58.58),rim(i+1,2.89,58.58),.165,i%9?steel:rust,6)
   pipe(rim(i,2.89,58.55),rim(i,2.89,58.36),.094,coal,6)
   if(i%8<5)pipe(rim(i,2.66,58.58),rim(i+.86,2.66,58.58),.046,light,5,'lit')
 }
 for(const sign of sides){
   const x=-16+3*sign
   slab(x,58.77,.1,.5,6.64,.49,teal)
   for(const h of [.34,5.58]){
     slab(x,58.56,h,.55,.94,.31,gold)
     for(let j=0;j<3;j++)slab(x,58.39,h+j*.28,.54,.133,.098,coal)
   }
   line([[x,1.66,58.4],[x+.41*sign,1.66,58.4],[x+1.02*sign,2.29,58.8],
     [x+1.02*sign,4.49,58.8],[x+.58*sign,5.04,58.4],[x,5.04,58.4]],.121,rust,8)
   lamp(x,3.48,58.26)
 }
}

// The missing lift leaves a climb through its wreckage. Keep the foot
// positions from the mine plan, including the last step onto the fort lip.
// The headworks form a long, partly stripped facade along the side of
// the yard. Glass separators and their heat exchangers survive in situ.
function refinery(a){
 const {k,box,block,slab,pipe,panel,lamp,line}=a
 const deck=2.36
 block(-38.91,-32,-.57,10.86,-42,-6,cast,'wall')
 block(-32,-29,-.28,9.64,-42,-6,teal,'shell')
 block(-31,-26,.04,deck,-42,-6,cast,'wall')
 block(-32,-25,8.42,10.4,-42,-6,ivory,'wall')
 block(-29,-25,1.88,8.43,-42,-39,ivory,'wall')
 block(-29,-25,1.88,8.43,-8,-6,ivory,'wall')
 for(let j=0;j<5;j++){
   const z=-38+j*6.4
   block(-29.2,-26.66,1.8,8.62,z-.8,z+.22,j===3?rust:iron,'shell')
   if(!k)continue
   // The empty bath has lost its roof skin. Only the main hoop
   // survives over two heat exchangers and the torn inlet hose.
   const l=z-3.2,r=z+3.2,a=z-1.16,b=z+.42,skin=j===2?teal:cast
   if(j===1){
     for(const u of [l+.24,r-.27]){
       line([[-37.5,10,u],[-35.58,13.64,u],[-30,13.64,u],[-25.4,10,u]],.21,0x594636)
     }
     line([[-30,13.51,l+.15],[-27.2,11.43,l+.92],[-25.1,10.58,l+1.42],
       [-24.43,9.45,l+1.64],[-24.77,7.18,l+1.73]],.135,coal)
     pipe([-24.74,7.44,l+1.71],[-24.78,7.07,l+1.74],.2,rust)
   }
   // Stop the roof skins at the raised hoop. A matching rebate in
   // each section gives the red fascia its own end faces and soffit.
   const sections=j===1?[]:[[l,a,skin,0],[b,r,skin,0]]
   sections.push([a,b,ivory,.22])
   for(const [start,end,c,f] of sections){
     const top=[-25.2+f,10.7],foot=[-25.2+f,9.22]
     panel([[-39-f,10],[-39-f,11.4],[-35.8,14.47+f],[-29,14.47+f],top,foot,
        [-24.9+f,9.22],[-24.9+f,8.68],[-26.25,8.68],[-26.25,9.77],[-29.8,13],[-35.29,13],[-38,10]],start,end,c,'wall')
     panel([[-24.79+f,9.22],[-24.79+f,10.39],[-25.08+f,10.7],top,foot],start,end,red,'wall')
   }
   for(const x of [-33,-30.9])box(x-.6,x+.6,10.32,14.61,z-2,z+1.87,oil)
   for(let i=0;i<7;i++){
     if(j===1&&i<4)continue
     box(-35,-30,14.6,14.72,z-1.68+i*.51,z-1.57+i*.51,steel)
   }
   line([[-25.3,8.55,z],[-25.9,7.25,z],[-26.62,6.9,z],[-26.62,2,z]],.33,coal,6)
   pipe([-26.54,2,z],[-26.54,6.9,z],.21,rust,7)
   pipe([-26.28,4.4,z],[-26.28,5.67,z],.172,light,7,'lit')
   const X=-26.53,Z=z+2.63
   const can=(a,b,w,c,m='iron')=>pipe([X,a,Z],[X,b,Z],w,c,10,m)
   // One ruptured and drained copper shell, three active ore baths.
   if(j>3)continue
   can(2,8.88,.62,iron)
   can(2.46,3.15,.87,teal)
   can(3.15,3.68,1.17,cast,'wall')
   // Ore settles toward the base. The meniscus and reflections are
   // facets of the vessel itself, entirely inside the steel cage.
   if(j===1)can(3.67,6.23,1.26,oil)
   else{
     const fill=5.52+.31*cos(3.8*j)
     const ring=(i,h)=>pt([X+1.26*cos(i*PI/8),h,Z+1.26*sin(i*PI/8)])
     for(let i=0;i<16;i++){
       const side=.87+.15*sin(2.7*i)+.12*cos(i)
       const band=(a,b,c)=>k.face([ring(i,a),ring(i,b),ring(i+1,b),ring(i+1,a)],k.mul(c,side),'lit')
       band(3.67,4.12,0xb85f25)
       band(4.12,fill,0xdb852c)
       band(fill,fill+.055,0xffbf58)
       band(fill+.055,6.23,0x77452a)
     }
   }
   for(const y of [3.55,6.08])can(y,y+.26,1.37,iron)
   for(const y of [3.79,5.98])can(y,y+.079,1.29,gold)
   can(6.33,6.85,1.18,ivory,'wall')
   can(6.85,7.22,.94,steel)
   can(7.22,8.42,.69,coal)
   for(let i=0;i<8;i++){
     const a=i*PI/4,x=X+1.28*cos(a),u=Z+1.28*sin(a)
     pipe([x,3.62,u],[x,6.32,u],.052,iron)
   }
   for(const s of sides){
     const u=Z+s*1.18
     line([[X,7.52,Z],[X,7.48,u],[X,6.63,u],[X,6.62,Z]],.115,rust)
     line([[X,3.05,Z],[X,3.03,u],[X,2.21,u],[-29,2.13,u]],.12,steel)
   }
 }
 for(const z of [-40,-7]){
   panel([[-25.1,.12],[-22.6,.12],[-25.31,4.68],[-25.31,8.45],[-24.56,9.2],[-24.56,9.8],[-27.3,9.8],[-27.3,0]],z-.8,z+.8,ivory,'wall')
   block(-26,-24.65,0,8.4,z-.81,z+.81,cast,'wall')
   block(-24.64,-23.54,0,2.29,z-.82,z+.82,cast,'wall')
   slab(-24.54,z,1.15,.35,.43,1.68,red)
 }
 for(const X of [-33,-35]){
   const h=16.87+(X+35)*.75
   pipe([X,11,-37],[X,h,-37],.56,coal,8)
   for(const y of [14.62,h-.45])pipe([X,y,-37],[X,y+.31,-37],.7,steel,8)
   pipe([X,h-.12,-37],[X,h+.19,-37],.606,red,8)
 }
 for(const x of [-33,-26]){
   box(x-.46,x+.46,1,10,-42.36,-41.9,iron)
   lamp(x,6,-42.6)
   for(let i=0;i<5;i++)box(x-.49,x+.49,1.3+i*.83,1.52+i*.83,-42.54,-42.31,gold)
 }
 box(-32.45,-26.54,2.1,8.42,-42.11,-42,coal)
 for(let i=0;i<11;i++)box(-32.44,-26.61,2.31+i*.5,2.52+i*.5,-42.36,-42.09,teal)
 // The gallery cantilevers above two service cabinets. The far
 // flight turns out into the yard, keeping the gantry passage open.
 block(-26,-23.65,deck-.28,deck,-39,-21,cast,'floor',step)
 block(-23.65,-21.44,deck-.28,deck,-39,-36.8,cast,'floor',step)
 const near=incline('z',Z-43.2,Z-39,Y,Y+deck)
 const far=incline('x',X-19.45,X-23.65,Y,Y+deck)
 for(let i=0;i<10;i++){
   const d=.42*(10-i),h=deck*(i+1)/10,c=i%3===0?gold:teal
   const z=-39-d,x=-23.65+d
   block(-23.65,-21.44,-.1,h,z,z+.42,ivory,'floor',near)
   slab(-22.545,z+.073,h,2.19,.02,.14,c)
   block(x-.42,x,-.1,h,-23.45,-21,ivory,'floor',far)
   slab(x-.073,-22.225,h,.14,.02,2.43,c)
 }
 const rail=deck+1.01
 for(let i=0;i<=5;i++){
   const z=-36.77+i*2.52
   pipe([-23.77,deck,z],[-23.77,rail,z],.067,iron)
   slab(-23.77,z,deck,.27,.24,.23,teal)
   if(i===5)continue
   const h=i===3?rail-.66:rail
   for(const d of [0,-.33])pipe([-23.77,rail+d,z],[-23.77,h+d,z+2.52],.06,d?iron:gold)
   if(i!==3)block(-23.83,-23.71,rail-.07,rail+.03,z,z+2.52,gold,'iron',railing)
 }
 for(const z of [-36.2,-25.35]){
   block(-25.94,-25.25,-.04,.94,z-.73,z+.73,teal,'shell')
   slab(-25.59,z,.94,.78,.08,1.48,iron)
   slab(-25.23,z,.39,.08,.34,1.21,coal)
   slab(-25.16,z,.46,.11,.06,.74,blue,'lit')
 }
 // Copper bypass piping, worn and strapped to the old shell.
 for(const z of [-39.88,-7.04]){
   line([[-24.47,1.12,z],[-24.47,5.31,z],[-24.22,5.88,z],
      [-24.22,8.62,z],[-25.87,11.31,z],[-29.03,14.79,z]],.153,rust,8)
   for(const y of [3.18,4.67,6.73,8.02]){
     const x=y>5?-24.22:-24.47
     pipe([x,y,z],[x,y+.22,z],.207,iron)
   }
 }
 // Carry the last run over the stockade. Put the shutoffs on the
 // inside, with a service aisle between the housing and the wall.
 const wall=72,station=wall+3,axis=37.96
 manifold(a,wall,station,axis)
 if(k)for(const j of [0,1]){
   const trunk=[[-31+2.23*j,12,-15],[-31+2.23*j,16,-7],[-27.5+2.23*j,18.29,-1],[-20+2.23*j,20.5,8],
     [-13+2.23*j,24.5,25],[-8+2.23*j,32,44],[-6.12+2.23*j,axis,63],[-6.38+2.76*j,axis,station-1.4]]
   for(let i=1;i<trunk.length;i++){
     const p=trunk[i-1],q=trunk[i],at=f=>q.map((v,n)=>p[n]+(v-p[n])*f)
     pipe(at(-.026),at(1.03),.99,j?0xe9a62b:0xd9921c,10)
     pipe(at(-.029),at(.032),1.16,teal,10)
     pipe(at(.49),at(.53),1.055,iron,10)
     pipe(at(.39),at(.47),1.014,j?rust:0x9f5f28,10)
     if((i+j)%3===1){
       pipe(at(.61),at(.73),1.025,0x836a4a,10)
       for(const v of [.62,.7])pipe(at(v),at(v+.014),1.06,oil,10)
     }
     if(i<6){
       const [x,y,z]=q
       box(x-.55,x+.55,z<1?-.12:8,y-.71,z-.62,z+.62,iron)
       slab(x,z,y-1.52,2.3,.66,1.65,teal)
       if(z<1)slab(x,z,1.36,1.18,.47,1.31,gold)
     }
   }
 }
}

function manifold({k,solid,bounds,block,slab,pipe,panel},wall,z,axis){
 const front=z-1.29,back=z+1.29,top=axis+1.92
 block(-8.26,-1.74,32.42,top,front,back,teal,'shell')
 // The two saddles are the only supports. Keep the space beneath
 // the span open all the way to the wall.
 for(const x of [-6.12,-3.89])block(x-.55,x+.55,32.04,axis-.71,62.38,63.62,iron,'iron')
 block(-7.27,-2.74,axis-1.52,axis-.86,62.175,63.825,teal,'iron')
 block(-7.84,-2.22,36.03,axis-.98,wall-.45,wall+.45,iron,'iron')
 solid?.(...bounds(-7.38,-2.62,axis-1.04,axis+1.08,62.9,front))
 for(const d of sides){
   const x=-5+3.43*d
   solid?.(...bounds(x-.18,x+.18,34.37,36.17,z-.9,z+.9))
 }
 if(!k)return
 slab(-5,z,32.45,6.72,1.03,2.78,iron)
 slab(-5,z,33.42,6.69,.19,2.73,gold)
 slab(-5,z,top-.11,6.78,.21,2.84,oil)
 for(const sign of sides){
   const x=-5+1.38*sign
   const socket=(a,b,r,c)=>pipe([x,axis,a],[x,axis,b],r,c,16)
   socket(wall-.25,wall+.25,1.12,teal)
   socket(front-.14,front+.04,1.315,oil)
   socket(front-.31,front-.12,1.254,steel)
   socket(front-.49,front-.29,1.05,teal)
   for(let i=0;i<10;i++){
     const t=i*PI/5,u=x+1.148*cos(t),y=axis+1.148*sin(t)
     pipe([u,y,front-.39],[u,y,front-.29],.079,iron)
   }
   // Bleed valves and the rear inspection grilles.
   const cap=(a,b,r,c)=>pipe([x,top+a,z],[x,top+b,z],r,c,12)
   cap(.08,.25,.8,iron)
   cap(.24,.46,.62,rust)
   cap(.44,.54,.67,steel)
   cap(.53,.57,.42,oil)
   for(const face of [front,back]){
     slab(x,face,33.92,2.28,1.43,.16,coal)
     for(let i=0;i<5;i++)slab(x,face,34+i*.268,2.13,.125,.285,iron)
   }
   slab(x,back+.05,35.74,2.3,3.4,.14,oil)
   slab(x,back+.13,35.89,2,3.1,.1,teal)
   for(const v of [-.8,.8])slab(x+v,back+.2,36.14,.105,2.65,.12,steel)
   // Large shutoff wheels face the two approaches along the wall.
   const side=-5+3.26*sign
   const ring=(i,r,d)=>[side+d*sign,35.27+r*cos(i*PI/7),z+r*sin(i*PI/7)]
   slab(side,z,33.81,.18,2.83,2.13,iron)
   pipe(ring(0,0,.06),ring(0,0,.16),.95,oil,14)
   pipe(ring(0,0,.13),ring(0,0,.39),.24,steel,8)
   for(let i=0;i<14;i++){
     pipe(ring(i,.76,.32),ring(i+1,.76,.32),.089,red)
     if(i%2===0)pipe(ring(i,.76,.32),ring(i,0,.32),.052,rust)
   }
   slab(side,z,axis-.51,.16,1.36,2.12,oil)
   for(let i=0;i<3;i++)slab(side,z+(i-1)*.54,axis-.08,.19,.43,.3,i===1?light:rust,i===1?'lit':'iron')
 }
 for(let i=0;i<9;i++){
   const x=-8.11+i*.67
   panel([[x,33.02],[x+.31,33.02],[x+.59,33.35],[x+.28,33.35]],front-.15,front-.09,i%3?gold:rust)
 }
}

// The conveyor crosses the gap between the portal and the end wall.
// Sweep the same chamfered guard around the two opposing quarter turns.
function feedElbows({solid,bounds,box,slab,pipe,panel,k,line}){
 const skin=[[-1.22,2.57,iron],[1.22,2.57,iron],[1.22,3.31,iron],
   [1.4,3.31,ivory],[1.4,3.55,red],[1.4,3.8,ivory],[1.4,4.13,ivory],
   [.96,4.73,ivory],[-.96,4.73,ivory],[-1.4,4.13,ivory],
   [-1.4,3.8,red],[-1.4,3.55,ivory],[-1.4,3.31,iron],[-1.22,3.31,iron]]
 for(const [x,z,sign] of [[-21.82,-1.4,1],[-26.38,-5.2,-1]]){
   const at=(a,u,y)=>[x+sign*(1.9+u)*cos(a),y,z-sign*(1.9+u)*sin(a)]
   for(let j=0;j<9;j++){
     const a=j*PI/18,b=(j+1)*PI/18
     if(solid){
       const x0=at(a,1.22)[0],x1=at(b,-1.22)[0]
       const z0=at(a,-1.22)[2],z1=at(b,1.22)[2]
       solid(...bounds(min(x0,x1),max(x0,x1),2.57,4.73,min(z0,z1),max(z0,z1)))
     }
     if(!k)continue
     for(let i=0;i<skin.length;i++){
       const [u,y,c]=skin[i],[v,h]=skin[(i+1)%skin.length]
       const col=j===4?oil:c
       k.face([at(a,u,y),at(b,u,y),at(b,v,h),at(a,v,h)].map(pt),col,col===ivory?'wall':'iron')
     }
   }
 }
 // The stripped cross-span exposes the rollers to both approaches.
 solid?.(...bounds(-26.38,-21.82,2.57,4.5,-4.52,-2.08))
 solid?.(...bounds(-29.68,-26.88,2.57,4.73,-6,-5.2))
 if(!k)return
 box(-26.38,-21.82,2.57,4.13,-4.52,-2.08,iron)
 for(const [x,d] of [[-26.38,1],[-21.82,-1]]){
   const cap=[[-1.4,3.31],[1.4,3.31],[1.4,4.13],[.96,4.73],[-.96,4.73],[-1.4,4.13]]
   const edge=cap.map(([u,y])=>pt([x,y,-3.3+d*u]))
   const rim=cap.map(([u,y])=>pt([x+d*.16,y,-3.3+d*u]))
   k.face(rim.slice().reverse(),coal,'iron')
   for(let i=0;i<cap.length;i++){
     const j=(i+1)%cap.length
     k.face([edge[i],rim[i],rim[j],edge[j]],coal,'iron')
   }
 }
 for(let i=0;i<4;i++){
   const x=-25.66+1.04*i
   pipe([x,4.13,-4.57],[x,4.13,-2.03],.46,i%2?steel:iron,10)
   pipe([x,4.13,-4.73],[x,4.13,-1.87],.24,i===2?rust:coal,8)
 }
 line([[-21.88,3.62,-4.58],[-23.25,3.35,-4.68],[-23.74,3.42,-4.72]],.1,rust)
 slab(-24.1,-4.53,2.84,2.47,.13,.1,light,'lamp')
 // Stepped steel throat and a bolted flange on the end of the separator.
 panel(skin.map(([u,y])=>[-28.28+u,y]),-5.76,-5.2,teal)
 slab(-28.28,-5.94,2.37,3.97,2.94,.2,iron)
 slab(-28.28,-5.75,2.49,3.52,2.55,.19,gold)
 slab(-28.28,-5.55,2.53,3.16,2.36,.24,coal)
 for(const x of [-30.11,-26.45])for(const y of [2.71,3.82,4.93]){
   pipe([x,y,-5.87],[x,y,-5.72],.107,steel)
 }
}

function processor(a){
 const {block,box,pipe,slab,panel,k,line,rubble,lamp}=a
 feedElbows(a)
 foreground(()=>{
   for(const z of [-.98,5,12,19,26,35,42,49]){
     block(-20.62,-19.32,.02,2.76,z-.44,z+.44,iron,'iron')
     slab(-19.97,z,2.17,1.66,.22,1.23,gold)
     for(const s of sides)pipe([-20,1,z],[-20+.75*s,2.6,z],.16,teal,4)
   }
 })
 block(-21.14,-18.7,2.57,4.13,-1.4,52.16,iron,'iron')
 block(-21.42,-18.5,.09,4.27,51,53.35,teal,'shell')
 for(let i=0;i<11;i++){
   const end=1.2+5*i,z=i?end-5:-1.4
   const profile=[[-21.32,3.31],[-18.52,3.31],[-18.52,4.13],[-18.96,4.73],[-20.88,4.73],[-21.32,4.13]]
   panel(profile,end-.16,end,coal)
   if(i===5){
     // A stripped section of conveyor guard exposes the compression
     // rollers. Part of the retaining band is still bolted to the end.
     for(let n=0;n<5;n++){
       const u=z+.47+n*.96
       pipe([-21.14,4.13,u],[-18.65,4.13,u],.43,n%2?steel:iron,9)
       pipe([-18.73,4.13,u],[-18.46,4.13,u],.23,n===2?rust:coal,8)
     }
     line([[-18.59,3.59,z],[-18.44,3.39,z+1.42],[-18.3,3.41,z+1.79]],.101,rust)
     continue
   }
   panel(profile,z,end-.16,i?ivory:teal,'wall')
   box(-18.545,-18.415,3.55,3.8,z,end-.19,red)
   slab(-18.64,(z+end-.26)/2,2.81,.18,.17,i?2.22:1.37,light,'lamp')
   slab(-18.55,z+.15,2.64,.31,1.47,.16,oil)
 }
 // Gantry. A counterweight on each upright and cables on the girder.
 for(const x of [-22.64,12.24]){
   block(x-1.34,x+1.34,-.24,1.7,-20.62,-15.4,cast,'wall')
   block(x-.75,x+.75,1.71,11.09,-18.87,-17.03,0xbf8024,'iron')
   for(const sign of sides){
     slab(x+.68*sign,-18,2.5,.16,6.81,2.02,iron)
     slab(x+.59*sign,-18,2.5,.17,2.26,2.09,red)
     pipe([x,1.46,-18+sign*2.16],[x,6.18,-18],.43,gold,4)
     slab(x,-18+sign*2,1.71,2.36,.28,.41,oil)
   }
   slab(x,-18,8.81,2.15,.7,2.63,coal)
   slab(x,-18,9.63,2.44,.98,2.54,gold)
   slab(x,-18,10.68,1.98,.18,1.98,teal)
   lamp(x,10.12,-19.38)
   for(let j=0;j<10;j++)slab(x-.6+1.2*(j%2),-19,2.81+j*.5,.31,.19,.24,oil)
 }
 block(-24,13.4,9.85,11.53,-18.83,-17.14,0xcf902b,'iron')
 box(-24.15,13.55,9.73,9.94,-19.01,-16.99,iron)
 box(-24.15,13.55,11.53,11.75,-19.01,-16.99,oil)
 for(let j=0;j<15;j++){
   const x=-23.71+2.6*j
   slab(x,-18,9.96,.34,1.54,2.02,j%3===2?rust:0xc68a2e)
   if(j!==5&&j!==6)pipe([x,11.64,-17.13],[x,12.59,-17.13],.076,iron,4)
   // Splice plates and rows of hot rivets keep the split girder in service.
   if(j===3||j===5||j===11){
     slab(x+1.26,-18,10.11,2.23,1.09,1.78,j===11?rust:0x665445)
     for(const u of [.37,2.16])for(const y of [10.28,11.03]){
       pipe([x+u,y,-18.91],[x+u,y,-17.04],.074,oil)
     }
   }
   if(j%3===0)slab(x,-18.99,10.18,.68,.91,.28,ivory)
   if(j===14||!k)continue
   const belly=.58+.35*cos(j)
   line(Array.from({length:7},(_,n)=>[x+n*2.6/6,9.86-belly*sin(n*PI/6),-18.74]),.063,oil)
 }
 // A crushed section of handrail sinks into the damaged girder.
 line([[-24,12.64,-17.13],[-13.3,12.64,-17.13],[-12.59,12.12,-17.41],[-10.54,11.79,-17.4]],.084,iron)
 line([[-8.6,11.78,-17.4],[-7.33,12.04,-17.36],[-5.51,12.64,-17.13],[13.44,12.64,-17.13]],.084,iron)
 // Torn conduit hanging from the old drive, tied off above head height.
 line([[-12.3,9.86,-18.82],[-12.03,8.38,-19.08],[-11.13,7.82,-19.16],[-10.45,7.71,-19.28],
       [-9.44,8.08,-19.28],[-8.41,9.75,-18.9]],.124,coal)
 line([[-12.11,9.84,-18.85],[-11.57,8.94,-19.04],[-11.19,8.83,-19.09],[-10.89,7.01,-19.12]],.061,rust)
 pipe([-10.89,7.14,-19.12],[-10.89,6.88,-19.12],.116,steel)
 block(.08,4.47,9.15,12.34,-19.6,-16.4,iron,'iron')
 slab(2.27,-18,9.59,4.47,2.06,3.46,gold)
 slab(2.27,-18,11.71,2.64,1.46,2.44,cast,'wall')
 slab(2.27,-19.18,12.01,2.72,.93,.33,oil)
 slab(1.72,-19.36,12.11,.97,.66,.11,light,'window')
 for(let i=0;i<3;i++)slab(2.83,-19.39,12.14+i*.235,1.03,.125,.14,i===1?rust:steel)
 for(const x of [.54,3.99])lamp(x,10.53,-19.82)
 pipe([2.23,7.95,-18],[2.23,9.31,-18],.94,coal,9)
 pipe([2.23,5.84,-18],[2.23,8.05,-18],.52,steel,9)
 // A single high chunk supports the grab. Smaller fragments spill
 // from the sorter at the foot of the growing pile.
 rubble(2.23,.03,-18,3.21,2.87,13)
 for(let j=0;j<44;j++){
   const h=.24+.73*(1-j/44),r=1.86+.082*j
   rubble(2.23+r*cos(j*2.38),0,-18+r*sin(j*2.38),1.36*h,1.71*h,19+j)
 }
 for(let j=0;j<36;j++){
   const d=j%2?13:42
   rubble(11.74+.41*sin(j*2.87)-.92*(j%3),0,-d+j*.28,.34+.59*cos(j)**2,.49*cos(j)**2+.26,j)
 }
 // Dented weather cabinets and the broken remains of a perimeter
 // arm. Leave a generous turning circle in front of both portals.
 foreground(()=>{
   for(const [x,z,angle=0] of [[-12.54,-31.95],[-9.16,-34,-PI/2],[-13.42,-37.1],[11,-36],[5.23,-3,PI/4]]){
     const {part,rim}=a.frame(x,z,angle)
     if(a.solid){
       const diagonal=angle===PI/4
       const edge=rim(0,0,0,diagonal?1.04:1.02,diagonal?.765:.71)
       stripCollider(a.solid,edge,Y-.2,Y+(diagonal?1.39:1.32),diagonal?.105:3)
     }
     part(0,0,-.2,2.04,1.52,1.42,teal)
     part(0,0,1.22,2.12,.17,1.53,iron)
     for(const s of sides)part(.67*s,0,.04,.11,1.38,1.62,cast)
     part(0,-.75,.64,.89,.44,.14,coal)
     part(0,-.85,.74,.59,.09,.09,gold)
   }
   for(const x of [-20.05,-13,1,9]){
     block(x-.26,x+.26,-.19,1.17,-43.3,-42.8,iron,'iron')
     slab(x,-43.05,.74,.55,.18,.56,red)
     slab(x,-43.05,1.12,.61,.12,.56,light,'lamp')
   }
 })
}

export function oreMine(solid,k){
 const a=kit(solid,k)
 roof(a)
 tunnels(a)
 liftShaft(a)
 refinery(a)
 processor(a)
}

// The cutter idles deep in the main tunnel, while the claw flexes
// over the pile. All moving parts stay inside their fixed housings
// or above the player's head. No moving collider is required.
export function mineMotion(T,scene){
 const mine=new T.Group()
 mine.position.set(X,Y,Z)
 mine.name='Ore yard machinery'
 scene.add(mine)
 const mats=new Map()
 function mesh(g,shape,x,y,z,c,lit=false){
   if(!mats.has(c)){
     const mat=lit?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c})
     mats.set(c,lit?mat:weathered(mat))
   }
   const m=new T.Mesh(shape,mats.get(c))
   m.position.set(x,y,z)
   g.add(m)
   return m
 }
 const cyl=(g,x,y,z,w,d,c)=>mesh(g,new T.CylinderGeometry(w,w,d,10),x,y,z,c)
 const box=(g,x,y,z,w,h,d,c,lit)=>mesh(g,new T.BoxGeometry(w,h,d),x,y,z,c,lit)
 const claw=new T.Group()
 mine.add(claw)
 cyl(claw,0,.22,0,.93,.82,gold)
 cyl(claw,0,.6,0,1.04,.29,coal)
 cyl(claw,0,-.23,0,1.13,.21,iron)
 const fingers=[]
 for(let i=0;i<3;i++){
   const base=new T.Group(),digit=new T.Group()
   base.rotation.y=PI*.67*i-.39
   claw.add(base)
   digit.position.x=.72
   base.add(digit)
   fingers.push(digit)
   for(const s of [-1,1])cyl(digit,0,0,s*.42,.39,.29,iron).rotation.x=PI/2
   box(digit,.64,-.62,0,.74,1.85,.78,ivory).rotation.z=.79
   box(digit,1.09,-1.58,0,.54,1.36,.61,steel).rotation.z=-.36
   cyl(digit,1.21,-1.19,0,.41,.85,oil).rotation.x=PI/2
   box(digit,.72,-2.29,0,.28,.98,.44,coal).rotation.z=-.68
 }
 const drill=new T.Group()
 mine.add(drill)
 drill.position.set(-16,3.46,58.67)
 cyl(drill,0,0,-.08,2.49,.31,iron).rotation.x=PI/2
 cyl(drill,0,0,-.28,1.32,.44,rust).rotation.x=PI/2
 cyl(drill,0,0,-.58,.86,.4,coal).rotation.x=PI/2
 cyl(drill,0,0,-.81,.58,.09,steel).rotation.x=PI/2
 cyl(drill,0,0,-.87,.38,.12,teal).rotation.x=PI/2
 const dies=new T.InstancedMesh(new T.CylinderGeometry(.082,.139,.17,6),mats.get(steel),40)
 const die=new T.Object3D()
 die.rotation.x=PI/2
 drill.add(dies)
 for(let i=0;i<10;i++){
   const a=i*PI/5
   box(drill,2.04*cos(a),2.04*sin(a),-.35,1.06,.49,.41,i%2?gold:cast).rotation.z=a+.38
   for(const [j,d] of [1.091,1.73,2.04,2.35].entries()){
     die.position.set(d*cos(a),d*sin(a),j?-.583:-.525)
     die.updateMatrix()
     dies.setMatrixAt(4*i+j,die.matrix)
   }
 }
 // A worn spot on the lower ring spits short, gravity-curved sparks.
 const sparks=new T.InstancedMesh(new T.BoxGeometry(.026,.15,.026),new T.MeshBasicMaterial({color:0xffba53}),21)
 sparks.boundingSphere=new T.Sphere(new T.Vector3(-17.5,1.5,57.5),2.3)
 mine.add(sparks)
 return function(t){
   drill.rotation.z=.32*t
   const u=t%2.85
   sparks.visible=u<.76
   if(sparks.visible){
     for(let i=0;i<sparks.count;i++){
       const age=u-.019*i,dx=1.5+1.36*sin(i*43),dy=1.24*cos(i*13)-15*age
       die.position.set(-17.9+age*dx,1.81+age*(dy+7.5*age),58.05-age*(1.73+cos(i*3)))
       die.rotation.set(0,0,Math.atan2(-dx,dy))
       die.scale.setScalar(age<0?0:max(0,1-age*2.48))
       die.updateMatrix()
       sparks.setMatrixAt(i,die.matrix)
     }
     sparks.instanceMatrix.needsUpdate=true
   }
   claw.position.set(2.23,6.27+.55*sin(.83*t),-18)
   claw.rotation.y=.27*cos(.83*t)
   for(const digit of fingers)digit.rotation.z=.083+.19*cos(.83*t)
 }
}
