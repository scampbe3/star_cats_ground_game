import {Vector3} from 'three'

const deck=-12.8,wood=0xaa7750,oak=0x815639,pine=0xc59060,splinter=0xe3ad73
const strap=0x405961,oxide=0x864126,iron=0x34333a,ivory=0xdec8a1,teal=0x547f7c
const {cos,sin,PI}=Math

// Anchor the larger case beside the lift, just left of the drain.
// All cargo and contact bounds share this origin along the wall.
export function brokenCargo(solid,k){
 const cargoZ=-226.5
 solid?.(-192.34,-190.37,deck,deck+1.12,cargoZ-.97,cargoZ+1.03)
 solid?.(-193.18,-192.28,deck,deck+.48,cargoZ-.77,cargoZ+.63)
 solid?.(-192.9,-190.85,deck,deck+.66,cargoZ+1.74,cargoZ+3.72)
 if(!k)return
 const {face,beam,line,mul}=k
 const p=(x,h,z)=>[x,deck+h,cargoZ+z]
 const bolt=(pt,end,c=iron)=>beam(pt,end,.027,c,'iron',6,true)
 // Saw-cut ends have a single face. Broken ends expose long fibres of
 // pale wood. Each plank is a solid, including the underside of the lid.
 function board(A,B,w,t,c,flat=false,torn=false){
   const a=new Vector3(...A),d=new Vector3(...B).sub(a),length=d.length()
   d.normalize()
   const across=new Vector3(0,1,0)
   if(flat)across.cross(d).normalize()
   else across.addScaledVector(d,-d.y).normalize()
   const n=d.clone().cross(across)
   const point=(x,u,v)=>a.clone().addScaledVector(d,x).addScaledVector(across,w*u).addScaledVector(n,t*v).toArray()
   const cuts=torn?[.12,.48,.035,.31,0,.23]:[0,0]
   let prev
   for(let j=0;j<cuts.length;j++){
     const u=j/(cuts.length-1)-.5,l=length-cuts[j]*Math.min(length,w*2.15)
     const q=[point(0,u,.5),point(l,u,.5),point(l,u,-.5),point(0,u,-.5)]
     if(!j)face(q.slice().reverse(),mul(c,.66),'wall')
     if(prev){
       for(let i=0;i<4;i++){
         const r=(i+1)%4
         face([prev[i],prev[r],q[r],q[i]],i===1&&torn?splinter:i%2?mul(c,.68):c,'wall')
       }
     }
     prev=q
   }
   face(prev,mul(c,.81),'wall')
 }
 function crate(x,z,yaw,crushed){
   const c=cos(yaw),s=sin(yaw)
   // Local U runs across the front, V increases toward the wall.
   const at=(u,h,v)=>p(x+c*v-s*u,h,z+s*v+c*u)
   const timber=(a,b,w,t,col,flat=false,broken=false)=>board(at(...a),at(...b),w,t,col,flat,broken)
   // Dark joints under the open floorboards.
   face([at(-.88,.006,-.78),at(.88,.006,-.78),at(.88,.006,.77),at(-.88,.006,.77)],0x50494a,'floor')
   // Open skids and slatted floor, visible through the staved-in face.
   for(const u of [-.75,.75])timber([u,.067,-.85],[u,.067,.85],.135,.15,oak)
   for(let i=0;i<7;i++){
     const v=-.74+i*.247
     timber([-.98,.16,v],[.98,.16,v],.226,.073,i%2?wood:oak,true)
   }
   const levels=crushed?3:5
   for(let j=0;j<levels;j++){
     const h=.31+.221*j,col=[oak,wood,0x9d6c4a,pine,wood][j]
     timber([-.98,h,.79],[.98-(j===levels-1?.46:0),h,.79],.208,.07,col,false,j===levels-1)
     for(const d of [-1,1]){
       if(d===1&&j>levels-3)continue
       const torn=j>=levels-2
       timber([d*.94,h,.79],[d*(torn?1.04:.94),h-(torn?.09:0),torn?-.26:-.82],.208,.07,col,false,torn)
     }
   }
   const H=.2+levels*.221
   for(const u of [-.88,.88]){
     beam(at(u,.09,.71),at(u,H,.71),.086,strap,'iron',4,true)
     beam(at(u,.08,-.75),at(u,u>0?.39:H-.25,-.75),.077,strap,'iron',4,true)
   }
   timber([-.98,.307,-.8],[.98,.307,-.8],.214,.08,wood)
   timber([-.98,.527,-.8],[crushed?-.36:.09,.48,-.86],.2,.075,pine,false,true)
   if(!crushed){
     timber([-.99,.74,-.8],[-.25,.72,-.92],.205,.078,wood,false,true)
     timber([-.98,.952,-.81],[-.49,.96,-.93],.202,.078,oak,false,true)
     timber([.98,.52,-.8],[.41,.54,-.89],.2,.078,oak,false,true)
     // The broken lid is wedged into the case, with its binding peeling away.
     for(let j=0;j<3;j++)timber([-.97,H+.033,.61-j*.24],[.44-j*.25,.82-j*.19,.61-j*.24],.228,.067,j===0?wood:pine,true,true)
     line([at(-.79,H+.072,.75),at(-.79,H-.008,.13),at(-.72,H+.063,-.16),at(-.62,H-.08,-.32)],.046,iron)
     timber([-.91,.26,-.9],[-.38,.91,-.97],.13,.062,oak,false,true)
   }else{
     timber([-.97,.86,.62],[.92,.34,-.64],.26,.072,wood,true,true)
     timber([-.87,.91,.68],[.99,.4,-.37],.205,.081,pine,true,true)
   }
   for(const u of [-.85,.84]){
     beam(at(u,.204,-.865),at(u,u<0?H-.29:.41,-.865),.07,strap,'iron',4,true)
     bolt(at(u,.287,-.91),at(u,.287,-.947))
   }
   // Weathered shipping marks and a snapped steel corner band.
   for(let j=0;j<4;j++){
     const u=-.47+j*.087
     beam(at(u,.247,-.844),at(u,.36-(j%2)*.053,-.844),.025,ivory,'iron',4)
   }
   line([at(.89,.36,-.842),at(1.09,.39,-.89),at(1.22,.087,-1.08),at(1.42,.04,-1.03)],.042,oxide)
 }
 crate(-191.38,0,.075,false)
 crate(-191.91,2.73,-.17,true)
 // An entire side panel fell out and split on the concrete.
 for(let i=0;i<3;i++){
   const z=-.69+.224*i
   board(p(-192.22,.61-i*.093,z),p(-193.57-i*.16,.04,z+.34),.205,.074,i%2?oak:wood,true,i!==1)
 }
 board(p(-193.22,.284,-.55),p(-193.35,.205,.06),.146,.085,oak,true)
 board(p(-193.11,.06,1.37),p(-193.91,.058,2.66),.164,.08,pine,true,true)
 board(p(-192.85,.058,3.47),p(-193.32,.044,4.46),.112,.066,oak,true,true)
 board(p(-192.62,.047,4.19),p(-192.44,.043,4.99),.129,.06,wood,true,true)
 // Old tins match the stores at the garage. Two have rolled out.
 function tin(x,h,z,dx,dy,dz,r,color){
   const at=t=>p(x+dx*t,h+dy*t,z+dz*t)
   if(!dy){
     const w=r*.62/Math.hypot(dx,dz)
     const toe=(u,d)=>p(x+u*dx+d*dz*w,.006,z+u*dz-d*dx*w)
     face([toe(.015,-1),toe(.965,-1),toe(.965,1),toe(.015,1)],0x534847,'floor')
   }
   beam(at(0),at(1),r,color,'iron',10,true)
   for(const t of [.01,.95])beam(at(t),at(t+.049),r+.012,iron,'iron',10,true)
   beam(at(.67),at(.79),r+.004,ivory,'iron',10)
   beam(at(1),at(1.05),r*.37,oxide,'iron',7,true)
 }
 tin(-191.66,.19,.31,0,.69,0,.221,teal)
 tin(-191.83,.19,.64,0,.48,0,.14,oxide)
 tin(-192.34,.2,3.07,0,.37,0,.146,teal)
 tin(-192.96,.216,.85,-.27,0,.51,.216,oxide)
 tin(-193.48,.155,1.86,-.39,0,-.13,.153,teal)
 // Keep the scattered splinters clear of the descending lift.
 for(let i=0;i<17;i++){
   const x=-192.7+cos(i*4.7)*.72,z=-.25+sin(i*7.35)*.9
   const length=.079+.11*cos(i)**2
   board(p(x,.016,z),p(x-length,.022,z+.13*sin(i)),.024+.014*cos(i*.73),.025,i%4?oak:wood,true)
 }
 // A short coil of split cable beside the crushed case.
 for(let i=0;i<3;i++){
   const wire=[]
   for(let j=0;j<=14;j++){
     const t=j*PI/7,r=.37-.044*i
     wire.push(p(-191.49+r*sin(t)+i*.043,.043+i*.069,4.41+r*cos(t)))
   }
   line(wire,.042,iron,'iron',6)
 }
 line([p(-191.49,.05,4.78),p(-191.89,.055,4.87),p(-192.29,.05,4.63),p(-192.46,.047,4.67)],.042,iron)
}
