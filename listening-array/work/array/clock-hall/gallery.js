import {handrail,incline} from '../incline.js'
const pale=0xdfd3bd,red=0xbe3a23,teal=0x1c4952,black=0x1c242a,gold=0xfdb43d
export function gallery(solid,k,ivy){
 k?.group('clockHall')
 const build=(a,b,y,h,z,Z,c,m,flags)=>solid?solid(a,b,y,h,z,Z,flags):k.slab(a,b,y,h,z,Z,c,m)
 function rail(p,q){
   if(solid){handrail(solid,p,q,.085,1.17);return}
   const n=Math.ceil(Math.hypot(q[0]-p[0],q[2]-p[2])/1.65)
   const pt=(f,h)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f-h,p[2]+(q[2]-p[2])*f]
   for(let i=0;i<=n;i++)k.beam(pt(i/n,1.19),pt(i/n,0),.064,black)
   for(const h of [0,.45,.88])k.beam(pt(0,h),pt(1,h),h?.048:.088,h?black:gold,'iron',6)
 }
 for(let j=0;j<3;j++){
   const z=-16-j*14,y=1.4+4.2*j
   const s=z-10.5,Y=y+4.2
   const slope=incline('z',z,s,y,Y)
   for(let i=0;i<21;i++){
     const b=z-i*.5,h=y+.2*(i+1)
     build(-13,-7,1.401,h,b-.5,b,i%2?pale:0xd3c9bd,'floor',slope)
     if(k)k.slab(-12.94,-7.06,h-.064,h+.012,b-.069,b+.006,i%7===0?0xd79437:0xb5a182,'iron')
   }
   if(j!==2)build(-13,-7,1.41,Y,s-3.5,s,pale,'floor',{step:true})
   for(const x of [-12.92,-7.08]){
     const a=[x,y+1.08,z],b=[x,Y+1.08,s]
     rail(a,b)
     if(j!==2)rail(b,[x,Y+1.08,s-3.5])
   }
 }
 build(-15,10.8,13.36,14,-65,-54.5,pale,'floor',{step:true})
 rail([-7.08,15.08,-54.64],[10.55,15.08,-54.64])
 rail([-14.4,15.08,-54.64],[-12.92,15.08,-54.64])
 rail([-14.9,15.08,-64.9],[10.53,15.08,-64.9])
 for(const x of [-6.14,6.85]){
   build(x-.54,x+.54,1.4,13.38,-64.62,-63.58,pale)
   build(x-.54,x+.54,1.4,13.38,-55.76,-54.68,pale)
 }
 // The booth has a service door on the gallery and a pass-through
 // window on the stair side. Its back is clear of the guardrail.
 build(-13.7,-3.56,14,18.94,-64.67,-64.43,teal)
 build(-13.7,-13.45,14,18.94,-64.48,-60.56,teal)
 build(-13.7,-3.56,18.64,18.94,-64.6,-60.48,teal)
 build(-13.7,-3.56,14,15.07,-60.85,-60.54,teal)
 build(-13.7,-3.56,16.9,18.64,-60.85,-60.54,teal)
 for(const x of [-13.7,-4.11])build(x,x+.55,15.07,16.9,-60.85,-60.54,teal)
 for(const z of [-64.48,-61.48])build(-3.79,-3.56,14,18.64,z,z+.92,teal)
 build(-3.79,-3.56,16.82,18.64,-63.56,-61.48,teal)
 build(-13.4,-10.66,14,14.67,-64.4,-61.83,0x735333,'wall',{cameraPass:true})
 build(-13.42,-4.04,14,15.1,-61.39,-60.78,0x745137,'wall',{cameraPass:true})
 if(solid)solid(-13.31,-4.01,15.1,16.9,-61.34,-60.09,{cameraPass:'open'})
 if(!k)return
 const {slab,beam,line}=k
 for(const z of [-64.14,-55.21]){
   for(const x of [-6.14,6.85])slab(x-.57,x+.57,2.45,2.85,z-.56,z+.56,red)
   slab(-6.74,7.45,12.83,13.42,z-.6,z+.6,pale)
 }
 const frame=(a,b,y,h,d,c,m='iron')=>slab(a,b,y,h,-60.55-d,-60.52+d,c,m)
 // Sleeping mats, boots and a shelf of utensils inside the old kiosk.
 for(const [x,c] of [[-12.71,0x894329],[-11.42,0x69733d]]){
   slab(x-.535,x+.535,14.66,14.82,-64.33,-61.91,c,'wall')
   slab(x-.456,x+.456,14.82,14.97,-64.28,-63.85,0xe9cb99,'wall')
   for(const d of [-.22,.22]){
     slab(x+d-.09,x+d+.09,14,14.17,-61.814,-61.49,0x4e3422,'iron')
     slab(x+d-.09,x+d+.09,14.17,14.34,-61.81,-61.65,0x654331,'iron')
   }
 }
 slab(-9.52,-5.03,15.31,15.4,-64.42,-63.98,0xa86a38,'wall')
 for(let i=0;i<8;i++){
   const x=-9.21+i*.54,h=15.67+.08*(i%3)
   beam([x,15.4,-64.18],[x,h,-64.18],.161,[0x95432a,0xb38953,0x507469][i%3],'iron',10,true)
   beam([x,h,-64.18],[x,h+.04,-64.18],.166,0xc0bcab,'iron',10,true)
 }
 slab(-10.4,-9.36,18.55,18.655,-62.76,-62.28,0xffd58a,'lit')
 slab(-13.4,-4.1,15.06,15.12,-61.42,-60.73,0xbd8a53,'wall')
 for(const z of [-63.64,-61.4])slab(-3.87,-3.52,14,16.96,z-.064,z+.064,0x183038,'iron')
 slab(-3.83,-3.45,16.91,17.18,-63.72,-61.33,black,'iron')
 slab(-3.46,-3.42,16.95,17.14,-63.46,-61.6,0xffcc78,'lit')
 frame(-13.42,-3.8,14.97,15.11,.66,0xa0663a,'wall')
 for(let i=0;i<9;i++)frame(-13.27,-3.94,17+i*.174,17.15+i*.174,.097,i%2?red:0x9e291e)
 frame(-13.28,-3.91,16.92,17,.128,black)
 frame(-12.76,-4.35,15.98,16.07,.5,0x70482e)
 for(const x of [-12.54,-9.89,-7.63,-4.48])slab(x-.046,x+.046,15.1,16.9,-60.55,-60.4,black,'iron')
 for(const [x,c] of [[-11.21,0x6e6732],[-8.96,0x9d372c]]){
   beam([x-.86,16.416,-60.36],[x+.86,16.416,-60.36],.345,c,'wall',10,true)
   for(const i of [-.52,.52])beam([x+i-.05,16.416,-60.36],[x+i+.06,16.416,-60.36],.356,0x483324,'iron',10,true)
 }
 for(let i=0;i<5;i++){
   const x=-7.23+i*.46
   const h=16.42+i%2*.19
   beam([x,16.08,-60.27],[x,h,-60.27],.175,i%2?0x9f4c27:0xbea05f,'iron',10,true)
   beam([x,h,-60.27],[x,h+.038,-60.27],.182,0xd2c9b5,'iron',10,true)
   beam([x,16.16,-60.27],[x,16.29,-60.27],.179,i%2?0xe4cb85:teal,'iron',10,true)
 }
 const can=(x,y,z,h,r,c)=>beam([x,y,z],[x,y+h,z],r,c,'iron',12,true)
 for(const [x,c] of [[-11.8,0xb43321],[-7.83,0xffdbb1],[-4.93,0xffeccb]]){
   can(x,15.11,-60.18,.268,.157,c)
   can(x,15.365,-60.18,.028,.165,0x273b40)
   can(x,15.393,-60.18,.006,.142,0x542614)
   line([[x+.12,15.32,-60.18],[x+.24,15.32,-60.18],[x+.24,15.18,-60.18],[x+.12,15.18,-60.18]],.031,c,'iron',6)
 }
 // Folding stove, coffee pot, nested tins and a salvaged radio.
 const pot=(y,h,r,c)=>can(-8.91,y,-60.24,h,r,c)
 pot(15.11,.27,.254,0xbe3d1c);pot(15.38,.071,.17,0x3e3935)
 pot(15.45,.058,.14,0xffb53a);pot(15.508,.14,.211,0xb5b4a3)
 pot(15.648,.04,.135,black);pot(15.688,.203,.192,0xe2dcbd)
 pot(15.891,.033,.211,0xc8bf99);pot(15.924,.048,.044,black)
 line([[-8.78,15.86,-60.21],[-8.55,15.86,-60.21],[-8.55,15.66,-60.21]],.041,black,'iron',6)
 line([[-9.07,15.76,-60.22],[-9.21,15.89,-60.22]],.059,0xe2dcbd,'iron',6)
 for(const x of [-11.18,-10.64]){
   can(x,15.11,-60.34,.58,.19,0x6b713a);can(x,15.67,-60.34,.067,.198,0x403830)
   can(x,15.29,-60.34,.068,.193,0xead5ae)
 }
 slab(-6.87,-5.81,15.11,15.72,-60.55,-60.11,0xaf7023,'iron')
 slab(-6.8,-5.88,15.175,15.65,-60.115,-60.08,black,'iron')
 for(let j=0;j<5;j++)slab(-6.74,-6.38,15.22+j*.083,15.26+j*.083,-60.085,-60.055,0x73716a,'iron')
 for(const x of [-6.22,-6.01])beam([x,15.325,-60.08],[x,15.325,-60.01],.072,gold,'iron',8,true)
 slab(-6.29,-5.95,15.49,15.56,-60.076,-60.047,0xffb03b,'lit')
 line([[-6.19,15.705,-60.3],[-6.03,15.966,-60.3]],.016,0xd6c7a9)
 frame(-8.95,-7.81,16.84,16.92,.5,black)
 slab(-8.86,-7.91,16.73,16.79,-60.58,-60.12,0xffcc66,'lit')
 for(const x of [-8.78,-7.96])slab(x-.035,x+.035,16.82,17.21,-60.39,-60.3,black,'iron')
 ivy.push([-3.9,18.92,-60.3,1.45,2.59,'x',0,1,{seed:982}])
 // Remains of the wayfinding enamel.
 slab(.3,6.19,15.32,17.43,-64.78,-64.54,teal,'iron')
 for(const x of [.6,5.91])slab(x-.055,x+.055,14,17.32,-64.9,-64.79,black,'iron')
 const icon=(a,b,y,h)=>slab(a,b,y,h,-64.56,-64.5,0xffe8b3,'lit')
 icon(2.78,5.49,16.31,16.48)
 line([[4.8,16.98,-64.48],[5.5,16.4,-64.48],[4.8,15.8,-64.48]],.123,0xffe8b3,'lit')
 icon(.94,2.36,15.93,16.9)
 slab(1.07,2.23,16.21,16.79,-64.5,-64.45,teal,'iron')
 icon(.84,2.46,15.66,15.74)
}
