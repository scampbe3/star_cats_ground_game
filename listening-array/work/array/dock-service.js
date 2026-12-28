// Cast foundation bays along the western apron. Both recesses are open
// to the dock. All of the shutter damage is above standing height.
import {incline} from './incline.js'
import {liftNorth,liftSouth} from './dock-lift.js'
const deck=-12.8,cream=0xcac1b7,stone=0xa9a5a5,ash=0x878692,steel=0x515463,
      coal=0x272936,iron=0x3a404e,orange=0xaf542e,brass=0xd9903c
export function serviceBays(solid,k,ivy){
 const {slab,beam,line,profile,mul}=k||{}
 const wall=(x,X,y,Y,z,Z,c=stone,m='wall',flags)=>{
   solid?.(x,X,y,Y,z,Z,flags)
   slab?.(x,X,y,Y,z,Z,c,m)
 }
 // Ruined Quay. The cutout is a real bay inside the supporting wall.
 // Keep the cast piers on the wall plane. The stair starts at -190.1,
 // so even the widest pipe collars must stay inside the recess.
 const pipes=[-297,-291.5,-286],back=-188.98,pipeX=-189.47
 wall(back,-184.46,-15.6,2.7,-300,-274)
 wall(-190,back,-15.6,deck,-300,-274)
 wall(-190,back,-.06,2.7,-300,-274)
 let end=-300
 for(const z of pipes){
   wall(-190,back,deck,-.06,end,z-1.69)
   solid?.(pipeX-.454,back,deck,-.06,z-.454,z+.454)
   end=z+1.69
 }
 wall(-190,back,deck,-.06,end,-274)
 wall(-190,-184.46,-15.6,2.7,-262,-256)
 wall(-190,-184.46,-6.25,2.7,-274,-262)
 wall(-185.04,-184.46,deck,-6.25,-274,-262,steel)
 wall(-190,-184.46,-15.6,deck,-274,-262,ash,'floor',{step:true})
 wall(-189.91,-189.62,-8.95,-6.25,-274,-262,iron,'iron')
 // Lantern Court. The lift supplies its own backing and guide rails.
 const facade=[[-236,liftNorth],[liftSouth,-192]]
 for(const [n,t] of facade)wall(-190,-186.4,-15.6,2.7,n,t,0xbcb6b2)
 // Shallow service garage with the roof cast directly into the sea wall.
 wall(-196.23,-190,deck,-7,-208,-207.46,cream)
 wall(-195.78,-190,deck,-7,-193.48,-192.87,cream)
 solid?.(-196.5,-190,-7.05,2.15,-208.2,-192.66,incline('x',-196.5,-190,-6.41,2.15))
 wall(-191.48,-190,deck,-10.08,-196.03,-193.66,0x6a8181,'iron')
 wall(-191.34,-190,deck,-11.58,-206.53,-201.65,steel,'iron')
 if(!k)return
 const metal=(x,X,y,Y,z,Z,c)=>slab(x,X,y,Y,z,Z,c,'iron')
 const hang=(x,y,z,w,h,seed)=>ivy.push([x,y,z,w,h,'z',0,-1,{seed,creep:false,shade:.76}])
 for(const [n,t] of [[-300,-256],...facade]){
   slab(-190.13,-190,1.93,2.68,n,t,cream)
   metal(-190.08,-190,1.64,1.93,n,t,steel)
   for(let j=n+.6;j<t;j+=4.2){
     metal(-190.045,-190,1.34,1.62,j-.087,j+.087,iron)
   }
 }
 for(const z of pipes){
   slab(back-.04,back,deck,-.06,z-1.69,z+1.69,steel,'wall')
   for(const a of [z-1.96,z+1.96]){
     slab(-190.022,-190,deck,.03,a-.27,a+.27,cream,'wall')
   }
   // Each downpipe terminates under a louvred intake in its own reveal.
   for(let j=0;j<11;j++)metal(-189.94,back-.04,-.32-j*.209,-.135-j*.209,z-1.69,z+1.69,iron)
   metal(-189.95,back,-2.48,-2.36,z-1.69,z+1.69,coal)
   beam([pipeX,deck,z],[pipeX,-2.34,z],.34,0x968477,'iron',12,true)
   for(const y of [-12.36,-8.97,-5.69,-2.61]){
     beam([pipeX,y-.15,z],[pipeX,y+.15,z],.445,iron,'iron',12,true)
     beam([pipeX,y-.066,z],[pipeX,y+.066,z],.453,0x815640,'iron',12,true)
     metal(pipeX+.23,back,y-.22,y+.22,z-.61,z+.61,iron)
   }
 }
 // Bent slats and side guides. Leave a band of concrete between the
 // broken roller and the middle stair landing.
 for(const z of [-274,-262]){
   metal(-190.12,-189.54,deck,-6.24,z-.21,z+.21,steel)
   metal(-190.15,-190.1,-11.8,-11.26,z-.16,z+.16,orange)
 }
 slab(-190.24,-190,-6.26,-5.68,-274.36,-261.64,cream,'wall')
 metal(-190.14,-189.84,-6.66,-6.26,-274.06,-261.94,iron)
 for(let i=0;i<9;i++){
   metal(-189.97,-189.88,-6.92-i*.26,-6.678-i*.26,-273.85,-262.15,mul(0x747986,.86+(i%3)*.048))
 }
 const tears=[-.86,-.74,-.2,-.52,-.23,-.32,-.12,-.26,-.04,-.27,-.36,-.2,-.6,-.24,-.58,-.7,-.5,-.83,-.94]
 for(let i=1;i<tears.length;i++){
   const a=-273.85+(i-1)*.65,b=a+.65
   const A=[-190.02,-8.96,a],B=[-190.02,-8.96,b],C=[-190-.43*tears[i],-9.07+tears[i],b],D=[-190-.43*tears[i-1],-9.07+tears[i-1],a]
   k.face([A,D,C,B],ash,'iron')
   k.face([B,C,D,A],steel,'iron')
   beam(C,D,.042,i%3?steel:orange)
 }
 for(let i=0;i<4;i++){
   beam([-186.2,deck,-263.4-i*.31],[-185.12,-11.69,-263.6-i*.28],.143,ash,'iron',8,true)
 }
 line([[-185.8,deck+.09,-271.6],[-187.97,deck+.11,-270.97],[-188.3,deck+.1,-270.1]],.065,orange)
 for(let i=0;i<29;i++){
   const z=(i%3?-273.64:-265.28)+(i*1.41%2.62),x=-188.76+Math.cos(i*6.01)*1.33,r=.088+(i*.257% .41)
   profile([[x-r,deck-.06],[x-r*.67,deck+r*.53],[x+r*.34,deck+r*.72],[x+r,deck+.08],[x+r*.8,deck-.07]],z-r*.54,z+r*.62,i%2?ash:stone,'wall')
 }
 // Pitched bulkhead and a chipped front corner.
 profile([[-196.5,-7.05],[-196.5,-6.41],[-190,2.15],[-190,-7.05]],-208.2,-192.66,cream,'wall')
 for(let j=0;j<6;j++){
   const z=-207.8+2.77*j
   beam([-196.51,-6.402,z],[-190.03,2.14,z],.029,ash,'wall')
 }
 profile([[-196.24,-7.1],[-195.73,-7.07],[-195.73,-9.68],[-195.98,-9.21],[-196.04,-8.49],[-196.24,-8.39]],-193.48,-192.87,stone,'wall')
 for(const z of [-207.73,-193.21]){
   metal(-196.19,-190.15,-7.34,-7.04,z-.24,z+.24,steel)
   slab(-195.8,-190,-10.65,-10.31,z-.34,z+.34,orange,'wall')
 }
 // Worn lockers, a compact repair bench, a coiled hose and the standard
 // warm utility fitting. The floor stays open to the slips.
 metal(-191.4,-190,-11.59,-11.43,-206.68,-201.48,0xa76a46)
 for(let j=0;j<3;j++){
   const z=-206.42+j*1.59
   metal(-191.37,-191.34,deck+.1,-11.68,z,z+1.47,iron)
   metal(-191.44,-191.37,-11.91,-11.81,z+.42,z+1.05,brass)
 }
 for(const z of [-206.17,-205.78,-202.1]){
   beam([-190.85,-11.43,z],[-190.85,-10.97,z],.145,z<-204?0xaa5932:0x508680,'iron',8,true)
   beam([-190.85,-11.16,z],[-190.85,-11.09,z],.15,cream,'iron',8)
 }
 metal(-190.13,-190,-11.48,-9.17,-206.17,-201.97,iron)
 for(let j=0;j<7;j++){
   const z=-205.8+j*.55
   beam([-190.23,-9.62,z],[-190.23,-10.36-(j%3)*.24,z],.063,j%3?ash:orange)
   metal(-190.29,-190.14,-9.76,-9.56,z-.15,z+.15,ash)
 }
 for(let j=0;j<2;j++){
   const z=-195.46+j*1.16
   metal(-191.52,-191.48,-12.68,-10.17,z-.53,z+.53,0x769193)
   for(let i=0;i<3;i++)metal(-191.56,-191.52,-10.47-i*.13,-10.4-i*.13,z-.34,z+.34,iron)
   metal(-191.6,-191.52,-11.66,-11.3,z+.25,z+.34,coal)
 }
 metal(-190.53,-190,-8.95,-8.51,-205.54,-202.4,coal)
 slab(-190.57,-190.53,-8.85,-8.62,-205.31,-202.63,0xffd482,'lamp')
 for(let j=0;j<2;j++){
   const wire=[]
   for(let i=0;i<=20;i++)wire.push([-190.23-j*.115,-10.13+Math.cos(i*Math.PI/10)*.96,-199.22+Math.sin(i*Math.PI/10)*.69])
   line(wire,.071,coal)
 }
 metal(-190.48,-190,-9.29,-9.1,-199.38,-199.05,orange)
 // A few clumps of salt grass below broken downpipes and beside
 // the workshop. A handful have taken hold on the roof expansion joints.
 let state=89286
 const scatter=()=>((state=Math.imul(state,16807)>>>0)/4294967296)
 for(const [x,z,r,roof] of [
   [-191.24,-297.88,.86],[-190.93,-294.28,.55],[-191.1,-288.92,.89],
   [-190.66,-281.23,.64],[-190.81,-274.23,.8],[-190.34,-261.58,.88],
   [-194.4,-299.62,.72],[-197.75,-290.28,.96],[-197.66,-284.86,.51],
   [-190.37,-233.8,.58],[-190.38,-209.18,.64],[-196.5,-193.21,.7],
   [-196.1,-202.26,.55,1],[-193.37,-196.72,.45,1],[-191.1,-205.03,.53,1]
 ]){
   for(let j=0;j<38;j++){
     const angle=j*2.4,u=x+r*.58*(scatter()-.5),v=z+r*1.54*(scatter()-.5)
     const h=roof?-6.41+(u+196.5)*8.56/6.5:deck
     const l=r*(.44+scatter()*.8)
     const stem=(a,b,c)=>[u+l*(a*Math.cos(angle)-c*Math.sin(angle)),h+l*b,v+l*(a*Math.sin(angle)+c*Math.cos(angle))]
     k.face([stem(0,-.08,0),stem(.14,.47,-.083),stem(.25+scatter()*.5,.54+scatter()*.44,0),stem(.14,.47,.083)],
       [0x8a9b38,0xb9bf59,0x6b8528,0xb3ac43][j%4],'shell',[[0,1,3],[1,2,3],[3,1,0],[3,2,1]])
   }
 }
 hang(-190.19,2.65,-295.11,2.63,6.49,64389)
 hang(-190.19,2.65,-289.35,1.86,3.63,65397)
 hang(-190.29,-5.64,-273.7,2.69,2.84,64532)
 hang(-190.16,2.66,-280.53,2.22,4.87,66136)
 hang(-190.16,2.66,-233.57,1.91,2.67,74162)
 hang(-196.56,-6.4,-193.94,1.24,1.3,75679)
}
