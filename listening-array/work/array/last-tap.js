import * as T from 'three'
import {incline} from './incline.js'
const {PI,sin,cos,min,max,abs}=Math,tau=2*PI
const bone=0xefe2c9,base=0xb0a691,dark=0x283039,ink=0x111f26,red=0xc6462d,rust=0xa34526,blue=0x436984,teal=0x81a498,brass=0xdd9737
const zc=-198.5,spacing=5.28,drainX=-19.17,cut=1.7,bedY=3.7
function housing(solid,k,ivy){
 const block=(l,r,b,t,n,s,c=bone,m='shell',extra)=>{
   solid?.(l,r,b,t,n,s,extra)
   k?.slab(l,r,b,t,n,s,c,m)
 }
 k?.group('tapHouse')
 // The landing and shutter wall share the booth face. The upper storey
 // still spans the full width of the quay, right up to its outside edge.
 const wall=-32.35,quay=-44,soffit=11.15
 block(wall,-24,-14,soffit,-207,-189,base)
 block(quay,-24,soffit,24.65,-207,-189,base)
 for(let i=0;i<4;i++){
   const z=-206.4+i*4.43
   block(wall-.12,wall,4.22,10.26,z,z+3.77,dark,'wall')
   if(!k)continue
   for(let j=0;j<13;j++)k.slab(wall-.19,wall-.1,4.49+j*.36,4.61+j*.36,z+.1,z+3.68,j===3?red:base,'iron')
   k.slab(wall-.18,wall-.07,9.57,9.68,z+.95,z+2.84,0xffb64f,'lamp')
 }
 for(const z of [-205.7,-198.5,-191.3]){
   // Seat each pier in the seawall below the uninterrupted handrail.
   // The head laps the outside of the upper block, leaving its flat top exposed.
   k?.profile([[quay-1.08,4.22],[quay+.14,4.22],[quay+.14,2.1],[quay-1.08,3.51]],z-.62,z+.62,base)
   solid?.(quay-1.08,quay,3.51,4.22,z-.62,z+.62)
   block(quay-.98,quay,4.22,soffit+1.08,z-.54,z+.54)
   k?.slab(quay-1,quay+.02,5.14,5.64,z-.56,z+.56,blue)
   k?.beam([quay-.49,7.7,z],[-39.81,soffit,z],.42,base,'shell')
   k?.slab(quay,wall,10.75,soffit,z-.42,z+.42,dark)
   k?.slab(-40,-36,10.715,10.75,z-.145,z+.145,0xffc874,'lamp')
 }
 for(const z of [-201.85,-195.5])solid?.(-22,-11.58,4,4.36,z,z+.35,{step:true})
 block(-24,-22,3.9,9.15,-207,-189,bone)
 block(-24,-21.89,9.15,25.2,-207,-205.85)
 block(-24,-21.89,9.15,25.2,-191.11,-189)
 block(-24,-21.89,23.07,25.2,-205.85,-191.11)
 block(-22,-19.25,9,9.42,-207,-189,base,'floor',{step:true})
 solid?.(-19.4,-19.26,9.42,10.63,-206.62,-189.14)
 if(solid)wheelSolids(solid)
 for(const z of [zc+spacing,zc-spacing])solid?.(-21.99,-17.85,4.15,8.65,z-1.28,z+1.28)
 solid?.(-21.85,-17.64,5.42,8.75,-199.94,-197.06)
 solid?.(-11.27,-10.29,4,5.22,-196.65,-195.7,{noClimb:false})
 solid?.(-10.19,-8,4,4.83,-196.49,-195.78,{noClimb:false})
 // A broad external stair leads to the pump's observation deck.
 const stairRail=incline('x',-10.8,-20,5.22,10.22)
 for(let j=0;j<20;j++){
   const x=-10.8-j*.46,h=4.25+j*.25
   // Keep only the exposed tread and riser between the parapets. The
   // original full-width boxes shared both flanks with the stair skirts.
   solid?.(x-.46,x,3.92,h,-211.49,-207.29,{step:true})
   if(k){
     k.face([[x-.46,h,-207.29],[x,h,-207.29],[x,h,-211.49],[x-.46,h,-211.49]],j%2?bone:0xdfd2bd,'floor')
     k.face([[x,h-.25,-207.29],[x,h-.25,-211.49],[x,h,-211.49],[x,h,-207.29]],base,'wall')
   }
   for(const z of [-211.74,-207.29]){
     block(x-.46,x,3.22,h+.24,z,z+.25,base)
     solid?.(x-.46,x,h+.24,h+1.22,z,z+.25,stairRail)
     if(j%4===0||j===19)k?.beam([x-.23,h+.14,z+.12],[x-.23,h+1.1,z+.12],.065,brass)
   }
 }
 block(wall,-20,3.7,9,-211.74,-207,base,'floor',{step:true})
 block(wall,-20,9,9.38,-211.74,-211.52)
 solid?.(wall,-20,9.38,10.25,-211.74,-211.52,{step:true})
 // Two broad treads turn off the landing, leaving an uninterrupted gallery.
 block(-23.45,-20,9,9.21,-208.25,-207.63,base,'floor',{step:true})
 block(-23.45,-20,9,9.42,-207.63,-207,bone,'floor',{step:true})
 // Control booth projects above the landing without narrowing the street.
 block(wall,-29,9,18.2,-211.52,-207,base)
 solid?.(-29.69,-18.61,18.18,23.82,-214.04,-206.99)
 if(!k)return
 const {slab,beam,face,profile,line}=k
 for(const z of [-211.62,-207.16]){
   for(const h of [.51,1.066])beam([-10.8,4.1+h,z],[-20,9.1+h,z],.072,brass)
 }
 const guard=(x,z,x2,z2,y)=>{
   const count=Math.ceil(Math.hypot(x2-x,z2-z)/2.1)
   for(let i=0;i<=count;i++){
     const a=x+(x2-x)*i/count,b=z+(z2-z)*i/count
     beam([a,y,b],[a,y+1.22,b],.063,dark)
   }
   for(const h of [.58,1.2])beam([x,y+h,z],[x2,y+h,z2],.072,brass)
 }
 guard(wall+.05,-211.62,-20,-211.62,9)
 // Weathered bands and cable runs wrap onto the apron from the outlets.
 for(const x of [wall+.2,-27.86,-27.33,-24.3]){
   const end=x<-30?7.78:10.76
   const path=[[x,19.7,-189],[x,18.77,-188.53],[x,end,-188.53]]
   if(x<-30){
     // Sweep a continuous elbow back into the centre of the dashed band.
     let prev
     for(let j=0;j<=5;j++){
       const angle=min(4,j)*PI/8
       const ring=Array.from({length:7},(_,i)=>{
         const a=(i+.5)*tau/7,r=.25+.145*sin(a)
         return [x+.145*cos(a),end-r*sin(angle),j===5?-189.04:-188.78+r*cos(angle)]
       })
       if(prev)for(let i=0;i<7;i++){
         const n=(i+1)%7
         face([prev[i],prev[n],ring[n],ring[i]],dark,'iron')
       }
       prev=ring
     }
     beam([x,7.53,-188.88],[x,7.53,-189.02],.19,dark,'iron',8)
   }else path.push([x,end-.13,-189])
   line(path,.145,x===-27.33?rust:dark,'iron',7)
   for(let h=end+.26;h<18;h+=2.15)beam([x,h,-188.53],[x,h+.23,-188.53],.183,base,'wall',8)
 }
 for(const x of [wall+.85,-28.67,-23.92]){
   slab(x,x+1.25,7.28,7.78,-189,-188.95,red,'wall')
   ivy.push([x,11.27,-188.67,1.56,3.36,'x',0,1])
 }
 slab(wall,-22,4.79,5.59,-189,-188.92,blue)
 guard(-19.33,-206.59,-19.33,-189.14,9.42)
 for(const h of [.58,1.2])beam([-19.33,9.42+h,-206.59],[-20,8.97+h,-207.16],.072,brass)
 beam([-20,9,-207.16],[-20,10.16,-207.16],.065,dark)
 for(let j=0;j<7;j++){
   let z=-206.66+j*2.78
   beam([-19.48,9,z],[-22,7.79,z],.146,dark)
 }
 // The broad blue tide mark, salt runoff and an offset stack of utility shafts.
 for(const h of [4.79,23.65])slab(-22.04,-21.94,h,h+.8,-206.99,-189.04,blue)
 for(let i=0;i<7;i++){
   const l=-43.46+i*2.8,h=26.8+2.42*sin(i*6.81+1)
   slab(l,l+2.44,22.6,h,-204.21,-190.47,i%2?base:bone)
   slab(l+.23,l+2.21,h-.44,h-.28,-204.32,-190.35,ink)
   if(!(i%2)){
     beam([l+.7,h,-193],[l+.7,h+3.7,-193],.074,dark)
     beam([l+.32,h+2,-193],[l+1.43,h+2,-193],.056,brass)
   }
   for(const z of [-207.056,-188.85]){
     slab(l,l+2.5,11.32,17.3,z,z+.09,slateColor(i),'wall')
     for(let j=0;j<9;j++)slab(l+.12,l+2.35,11.71+.58*j,11.93+.58*j,z-.04,z+.15,0x554e44)
   }
 }
 function slateColor(i){return i%3?0x202c36:0x394850}
 for(const z of [-206.67,-190.61]){
   for(let j=0;j<2;j++){
     const a=z+j*.34
     line([[-21.59,12.1,a],[-21.59,23.37+j*.45,a],[-22.42,25.73+j*.45,a],[-27,25.73+j*.45,a]],.158,j?rust:dark,'iron',8)
     for(let i=0;i<6;i++)beam([-21.59,13+i*1.9,a],[-21.59,13.14+i*1.9,a],.203,dark,'iron',8)
   }
 }
 slab(-29.5,-19.3,18.2,23.76,-213.8,-207.2,bone)
 // Sloped, cracked wraparound glass, a battered stripe and the antenna deck.
 slab(-29.72,-18.68,19.53,22.87,-214.03,-207.04,0x193446,'wall')
 slab(-30.03,-18.43,22.87,23.82,-214.28,-206.85,bone)
 for(let i=0;i<8;i++){
   const x=-29.58+i*1.36
   beam([x,19.48,-214.1],[x,22.88,-214.23],.097,base)
   if(i%3===0)line([[x,22.8,-214.11],[x+.42,21.61,-214.11],[x+.99,22,-214.11],[x+1.35,20.72,-214.11]],.022,0xb0d2da)
 }
 for(let i=0;i<6;i++){
   const z=-213.98+i*1.37
   beam([-18.68,19.45,z],[-18.31,22.93,z],.099,base)
   if(i===5)break
   face([[-18.67,19.54,z],[-18.34,22.87,z],[-18.34,22.87,z+1.35],[-18.67,19.54,z+1.35]],i%2?0x355164:0x253847,'iron')
   if(i%2===0)line([[-18.33,22.8,z],[-18.5,21.23,z+.67],[-18.44,21.8,z+1.19],[-18.55,20.73,z+1.34]],.024,0xb3bfbb)
 }
 for(let i=0;i<2;i++){
   const x=-32.29+i*1.34
   profile([[x,14.86],[x+.7,14.86],[x+2.94,18.23],[x+2.24,18.23]],-211.6,-211.51,red)
 }
 guard(-29.6,-213.94,-18.85,-213.94,23.82)
 guard(-18.85,-213.94,-18.85,-207.15,23.82)
 slab(-29.69,-18.61,18.45,19.54,-214.04,-206.99,bone)
 slab(-29.69,-18.61,18.18,18.45,-214.04,-206.99,dark)
 for(const z of [-209,-211.18])beam([-29.05,15.01,z],[-21.16,18.38,z],.344,dark)
 for(let j=0;j<3;j++){
   const x=-28.4+j*.51,z=-210.8+j*.31
   beam([x,23.81,z],[x,30.13-j*1.4,z],.064,dark)
   for(let i=0;i<3;i++)beam([x-.46,26.5+i*.79,z],[x+.46,26.5+i*.79,z],.036,rust)
 }
 const hub=[-21.49,25.81,-210.9]
 beam([-21.49,23.8,-210.9],hub,.21,slateColor(1))
 const dish=i=>[hub[0]+sin(i*tau/18)*.91+.28,hub[1]+.31-sin(i*tau/18)*1.12,hub[2]+1.5*cos(i*tau/18)]
 for(let i=0;i<18;i++){
   face([hub,dish(i),dish(i+1)],base,'iron')
   face([hub,dish(i+1),dish(i)],dark,'iron')
   if(i%3===0)beam(dish(i),[-20.27,26.77,-210.9],.028,dark)
 }
 for(let i=0;i<4;i++){
   const z=-211.03+i*.93
   const a=[-20.13,18.18,z],b=[-29,15.94+i*.37,z]
   line([a,[-20.43,17,z],[-22.89,14.99,z],b],.107,ink,'iron',7)
 }
 for(const [x,z,width,drop] of [[-21.89,-190.06,1.41,4.8],[-21.88,-206.27,1.62,3.3],[-19.22,-197.05,1.1,2.02],[-19.22,-203.88,1.58,1.28]]){
   ivy.push([x,x<-21?25.19:9.45,z,width,drop,'z'])
 }
 ivy.push([-26.07,23.87,-214.32,1.79,2.13,'x',0])
}

// Scan the annulus in strips so Rose can get to the backplate between
// vanes without ever walking through the casting or its spindle.
function wheelSolids(solid){
 const half=(r,z)=>Math.sqrt(max(0,r*r-z*z))
 const strip=(l,r,a,b,u,v)=>{
   if(v-u>.005)solid(l,r,16.02+u,16.02+v,zc+a,zc+b,{noClimb:true})
 }
 solid(-24,-23.69,9.15,23.07,-205.85,-191.11)
 for(let i=-16;i<16;i++){
   const a=6.85*i/16,b=6.85*(i+1)/16
   const outer=half(6.85,min(abs(a),abs(b))),inner=half(6.32,max(abs(a),abs(b)))
   strip(-23.5,-21.86,a,b,inner,outer)
   strip(-23.5,-21.86,a,b,-outer,-inner)
   const h=half(2.02,min(abs(a),abs(b)))
   strip(-23.61,-21.18,a,b,-h,h)
 }
 for(let i=0;i<12;i++){
   const a=i*PI/6,b=a-.106
   const p=t=>[1.95*cos(a)*(1-t)+6.46*cos(b)*t,1.95*sin(a)*(1-t)+6.46*sin(b)*t]
   for(let j=0;j<5;j++){
     const [y,z]=p(j/5),[Y,Z]=p((j+1)/5)
     strip(-23.38,-21.8,min(z,Z)-.3,max(z,Z)+.3,min(y,Y)-.3,max(y,Y)+.3)
   }
 }
}
function wheel(k){
 const {slab,beam,face,mul}=k
 slab(-24,-23.9,9.16,23.07,-205.85,-191.11,ink,'wall')
 for(let j=0;j<21;j++){
   const z=-205.5+j*.7
   slab(-23.9,-23.69,9.41,23.07,z,z+.14,j%4?dark:base)
 }
 // A casting with a broken spindle and twelve raked vanes.
 const p=(a,r,x)=>[x,16.02+r*cos(a),zc+r*sin(a)]
 const n=64
 const rims=[[6.85,-23.5],[6.85,-21.96,0x5f3124],[6.71,-21.86,0xf7904e],[6.46,-21.86,rust],[6.32,-21.99,dark],[6.32,-23.12,0x713428]]
 for(const bands of [rims,[[2.02,-23.61],[2.02,-21.64,0x784635],[1.81,-21.3,rust],[1.69,-21.28,0xe48b4a],[1.25,-21.25,0xb4552d],[1.12,-21.17,0xffbd7d],[1.07,-22.21,dark]]]){
   for(let i=0;i<n;i++){
     const a=i*tau/n,b=(i+1)*tau/n
     for(let j=1;j<bands.length;j++){
       const [r,x]=bands[j-1],[s,y,c]=bands[j]
       face([p(a,r,x),p(b,r,x),p(b,s,y),p(a,s,y)],mul(c,.84+.19*sin(83*i)),'shell')
     }
   }
 }
 for(let i=0;i<12;i++){
   const a=i*PI/6,u=p(a,1.95,-22.13),v=p(a-.106,6.46,-22.13)
   beam(u,v,.35,red,'shell')
   face([u,v,p(a+.206,6.41,-23.38),p(a+.246,1.97,-23.38)],i%3?0x664331:0x814f38,'wall')
   beam(p(a,1.5,-21.33),p(a,1.5,-21.11),.156,dark,'iron',6)
   for(let m=0;m<3;m++){
     const phi=a+.146*m
     beam(p(phi,6.59,-21.94),p(phi,6.59,-21.77),.062,dark,'iron',6)
   }
 }
}
// Cut only the visible concrete. Each grate shares its slab's continuous
// walking surface, including the one on the bottom of the cistern.
export function tapApron(solid,k,concrete){
 for(const [l,r,n,s,y,z] of [
   [-44,44,-258,zc-3,4,zc-spacing],[-44,-22,zc-3,zc+3,4],
   [-22,-11,zc-3,zc+3,bedY,zc],[-11,44,zc-3,zc+3,4],[-44,44,zc+3,-189,4,zc+spacing]
 ]){
   solid?.(l,r,-16,y,n,s,{step:true})
   if(!k)continue
   if(z==null){
     k.slab(l,r,-16,y,n,s,concrete,'floor')
     continue
   }
   const a=z-cut,b=z+cut
   for(const [x,X,u,v] of [[l,r,n,a],[l,r,b,s],[l,drainX-cut,a,b],[drainX+cut,r,a,b]]){
     k.slab(x,X,-16,y,u,v,concrete,'floor')
   }
   socket(k,z,y,concrete)
 }
}
function socket(k,z,y,concrete){
 const {face,beam,mul}=k,x=drainX,sealed=z===zc
 // Depth is measured down from the paving. Radius zero denotes the
 // square cutout where the surrounding concrete ends.
 const p=(a,r,d)=>{
   const t=r||cut/max(abs(cos(a)),abs(sin(a)))
   return [x+t*cos(a),y-d,z+t*sin(a)]
 }
 const disc=(d,c)=>face(Array.from({length:32},(_,i)=>p(-i*tau/32,1.13,d)),c,'iron')
 for(let i=0;i<32;i++){
   const a=i*tau/32,b=(i+1)*tau/32
   const ring=(R,D,r,d,c,m='iron')=>face([p(a,r,d),p(b,r,d),p(b,R,D),p(a,R,D)],c,m)
   ring(0,0,1.5,0,concrete,'floor')
   ring(1.5,0,1.43,.034,base,'wall')
   ring(1.43,.034,1.39,.034,ink)
   ring(1.39,.034,1.36,.012,0x714635)
   ring(1.36,.012,1.19,.012,mul(rust,.86+.14*cos(i*84)))
   ring(1.19,.012,1.16,0,0xc47d51)
   ring(1.16,0,1.13,.03,0x82492e)
   ring(1.13,.03,1.13,sealed?.13:.4,0x433834,'wall')
   if(!sealed)ring(1.13,.4,1.13,1.6,ink)
   if(!(i%2))beam(p(a,1.275,.014),p(a,1.275,0),.054,dark,'iron',6,true)
 }
 if(sealed){
   // A solid blanking plate behind the slats keeps the last water in.
   disc(.13,0x9b4026)
   for(const a of [PI/4,-PI/4]){
     const stripe=(u,v)=>[x+u*cos(a)-v*sin(a),y-.12,z+u*sin(a)+v*cos(a)]
     face([stripe(-1.1,.12),stripe(1.1,.12),stripe(1.1,-.12),stripe(-1.1,-.12)],0xffc265,'iron')
   }
 }else{
   disc(1.6,0x02070a)
   for(const a of [-.52,.52])beam([x+a,y-.135,z-1.01],[x+a,y-.135,z+1.01],.055,dark,'iron',6)
 }
 // Flat bar tops meet the floor. Trim both sides of each bar to the bore.
 const bar=(u,h)=>{
   const d=Math.sqrt(1.14**2-u*u)
   return [[x-d,y-h,z+u],[x+d,y-h,z+u]]
 }
 for(let j=-4;j<=4;j++){
   const u=j*.239,l=u-.052,r=u+.052
   const [a,b]=bar(l,0),[c,d]=bar(r,0),[e,f]=bar(l,.09),[g,h]=bar(r,.09)
   face([c,d,b,a],0x524641,'iron')
   face([a,b,f,e],dark,'iron');face([g,h,d,c],dark,'iron')
   face([a,e,g,c],dark,'iron');face([d,h,f,b],dark,'iron')
 }
}
function outlets(k){
 const {beam,face,mul}=k
 for(const j of [-1,0,1]){
   const z=zc+j*spacing
   // Pipe bends have a different silhouette and torn lower rim at each mouth.
   const end=j===-1?1.1:1.54
   const p=(a,r,t,lip=0)=>[-21.4+(2.23+r*cos(t))*sin(a)+lip*cos(a),5.17+(2.23+r*cos(t))*cos(a)-lip*sin(a),z+r*sin(t)]
   const edge=(i,r)=>{
     i%=32
     const lip=j===0?.11+.04*cos(i*76):(j<0?.68:.36)+(j<0?.41:.29)*sin(i*6.81)+.17*sin(i*73.69)
     return p(end,r,i*tau/32,lip)
   }
   const band=(a,b,c,m='wall')=>{
     for(let i=0;i<32;i++){
       const t=i*tau/32,u=(i+1)*tau/32
       const g=f=>f.length===2?edge(f[0],f[1]):p(...f)
       face([g(a(t,i)),g(a(u,i+1)),g(b(u,i+1)),g(b(t,i))],mul(c,.93+.09*cos(6*i+j)),m)
     }
   }
   const section=(a,r,d=0)=>t=>[a,r,t,d]
   const n=10
   band(section(0,1.52,-.67),section(0,1.52,.29),dark)
   band(section(0,1.52,.29),section(0,1.32,.31),base)
   band(section(0,1.32,.31),section(0,1.24,.29),rust)
   for(let i=0;i<n;i++){
     const a=i*end/n,b=(i+1)*end/n
     band(section(a,1.24),section(b,1.24),teal)
     if(i===6||i===1)band(section(a,1.264),section(a+.035,1.264),j?0x683928:dark)
   }
   for(let i=0;i<16;i++){
     const t=i*tau/16
     beam(p(0,1.43,t,.285),p(0,1.43,t,.43),.088,rust,'iron',6)
     if(i%2===0)beam(p(.76,1.253,t),p(1.06,1.253,t+.025),.033,0x925437)
   }
   band(section(end,1.24),(t,i)=>[i,1.24],j?0x576860:0xe4c790)
   band((t,i)=>[i,1.24],(t,i)=>[i,1.12],rust)
   band((t,i)=>[i,1.12],section(end-.51,1.12),0x35251e)
   const f=[]
   for(let i=0;i<32;i++)f.push(p(end-.5,1.124,i*tau/32))
   face(f,ink)
   if(j){
     for(let i=0;i<13;i++){
       const a=2.48*sin(i*7.6),radius=1.73+.26*abs(cos(18*i))
       const x=drainX+cos(a)*radius,d=z+sin(a)*radius,r=.13+.24*abs(sin(i))
       const top=[x+.12,4+r*.65,d]
       for(let a=0;a<6;a++){
         const s=t=>[x+r*cos(t*PI/3),3.94,d-r*sin(t*PI/3)]
         const t=u=>[x+.08+r*.75*cos(u*PI/3+.13),4+r*(.45+.13*sin(u*5+i)),d-r*.71*sin(u*PI/3+.13)]
         face([s(a),s(a+1),t(a+1),t(a)],i%3?0x9c8d77:base,'wall')
         face([t(a),t(a+1),top],i%3?base:bone,'shell')
       }
     }
   }
 }
}
export function lastTap(solid,k,ivy,scene){
 housing(solid,k,ivy)
 if(!k)return
 wheel(k)
 outlets(k)
 return cistern(k,scene)
}
function cistern(k,scene){
 const {slab,beam,line,face}=k
 // A working filter draws the last dribble from the unbroken center pipe.
 for(const side of [-1,1]){
   const z=zc+3*side
   slab(-22,-11.58,4,4.36,min(z,z+side*.35),max(z,z+side*.35),base)
   for(let i=0;i<10;i++){
     const x=-21.96+i
   const pts=[[x,4.01,z-side*.022],[x+.41,4.01,z-side*.022],[x+.79,4.36,z-side*.022],[x+.38,4.36,z-side*.022]]
     face(side>0?pts.reverse():pts,red)
     const edge=[[x+.38,4.38,z+.35*side],[x+.79,4.38,z+.35*side],[x+.79,4.38,z-side*.022],[x+.38,4.38,z-side*.022]]
     face(side>0?edge:edge.reverse(),red,'shell')
   }
 }
 const hose=new T.CatmullRomCurve3([[-19.2,3.83,-198.6],[-18.53,3.91,-196.12],[-16,3.925,-196.24],[-14.27,3.93,-196.69],[-12.24,3.94,-196.16],[-11.25,4.52,-196.18],[-10.83,5.03,-196.16]].map(a=>new T.Vector3(...a)))
 line(hose.getPoints(46).map(v=>v.toArray()),.094,0xcb3924,'iron',8)
 const x=-10.78,z=-196.15
 for(const s of [-1,1])for(const d of [-1,1]){
   beam([x+s*.29,4,z+d*.26],[x+s*.13,4.79,z+d*.15],.05,rust)
   beam([x+s*.13,4.54,z+d*.15],[x+s*.13,5,z+d*.15],.02,brass)
 }
 const cyl=(y,h,r,c,m='iron')=>beam([x,y,z],[x,y+h,z],r,c,m,14)
 cyl(4.39,.13,.234,dark);cyl(4.52,.45,.219,0x83b9af);cyl(4.97,.11,.244,dark)
 cyl(5.08,.07,.109,brass)
 for(let i=0;i<16;i++){
   const a=i*PI/8
   beam([x+.218*cos(a),4.53,z+.218*sin(a)],[x+.218*cos(a),4.95,z+.218*sin(a)],.013,bone)
 }
 line([[x,5.1,z],[x+.55,5.11,z],[x+.75,5.07,z],[x+.8,4.92,z]],.061,0x4e524e)
 for(let i=0;i<3;i++){
   const u=x+.83+i*.79,v=z+.03*sin(i),col=i===2?0xdab875:0xeee1c3
   slab(u-.31,u+.31,4.02,4.71,v-.21,v+.21,col,'iron')
   slab(u-.25,u+.25,4.71,4.77,v-.15,v+.15,col,'iron')
   beam([u-.15,4.76,v],[u-.15,4.82,v],.068,dark,'iron',8)
   line([[u-.01,4.76,v],[u+.03,4.88,v],[u+.21,4.88,v],[u+.24,4.76,v]],.051,col)
   for(const side of [-1,1])for(const d of [-1,1]){
     beam([u-.225,4.35+d*.244,v+side*.212],[u+.225,4.35-d*.244,v+side*.212],.021,0xb9a076)
   }
 }
 // Wet prints leading away from the three jugs.
 for(let i=0;i<17;i++){
   const x=-8.33+sin(i*.37)*.77+(i%2?.145:-.145),z=-196.8-.594*i
   for(const d of [-1,1]){
     const p=z+.068*d
     slab(x-.055,x+.055,4.002,4.009,p-.047,p+.047,i<9?0x5b5148:0x928578,'iron')
   }
 }
 // Broken highlights on a shallow reflecting pool. The projected outfall
 // and the ripples use a single surface, with no extra scene render.
 const clock={value:0}
 const water=new T.Mesh(new T.PlaneGeometry(11,6),new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{clock,drain:{value:new T.Vector3(drainX,bedY,zc)}},vertexShader:`
   varying vec3 P;
   void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
   fragmentShader:`
   varying vec3 P;
   uniform float clock;
   uniform vec3 drain;
   void main(){
     vec2 p=P.xz+vec2(18.84,198.5);
     float r=length(p);
     float w=sin(r*23.-clock*6.)*exp(-r*.65);
     float chop=sin(42.*p.x+clock*1.5+sin(4.*p.y+clock))*sin(13.*p.y+sin(p.x*27.5)+clock*.52);
     vec3 D=normalize(P-cameraPosition);
     float ref=p.y+min(.0,-3.16-p.x)*D.z/min(-.02,D.x)+chop*.165+w*.19;
     float h=-D.y*(3.16+p.x)/max(.06,-D.x)+.3*chop;
     vec3 col=mix(vec3(.031,.139,.145),vec3(.19,.43,.41),.53+.39*chop+.19*w);
     vec3 mirror=abs(ref)<1.24?vec3(.27,.48,.47):vec3(.66,.52,.35);
     if(h>5.)mirror=vec3(.55,.24,.095);
     if(h>19.||abs(ref)>10.)mirror=vec3(.83,.91,.82);
     float shade=.61+.39*smoothstep(0.,.6,min(3.-abs(p.y),min(7.84-p.x,p.x+3.16)));
     col=mix(col,mirror,.58*(1.-abs(D.y)))*shade;
     float glint=smoothstep(.71,.99,chop)+smoothstep(.38,.73,w);
     col+=vec3(.44,.42,.32)*glint;
     col+=vec3(.73,.81,.72)*(1.-smoothstep(.05,.33,r+chop*.18));
     // Project to the pool bed so the grate stays visible even when
     // looking across the water at a shallow angle from the apron.
     vec2 bed=P.xz+D.xz*((P.y-drain.y)/max(.035,-D.y));
     float clarity=1.-smoothstep(1.45,2.55,length(bed-drain.xz));
     gl_FragColor=vec4(col,1.-clarity*(.74-.55*min(glint,1.)));
   }`
 }))
 water.rotation.x=-PI/2;water.position.set(-16.5,3.88,zc);water.name='Last Tap · cistern'
 scene.add(water)
 const stream=new T.Mesh(new T.CylinderGeometry(.055,.082,1.18,8),new T.MeshBasicMaterial({color:0xc0f5f0,transparent:true,opacity:.73}))
 stream.position.set(-18.84,4.47,zc)
 scene.add(stream)
 for(let i=0;i<11;i++){
   const a=i*tau/11
   beam([-18.84+.051*cos(a),3.9,zc+.051*sin(a)],[-18.84+.176*cos(a),3.967+.054*sin(i),zc+.176*sin(a)],.013,0xd7f8ef,'lit')
 }
 return (t,cam)=>{
   clock.value=t
   stream.scale.x=1+.22*sin(t*13)
   stream.visible=water.visible=cam.position.z<-120&&cam.position.x>-90
 }
}
