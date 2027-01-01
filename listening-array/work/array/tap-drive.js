import {Raycaster} from 'three'

// Last Tap. The wheel is one casting visible from both the quay and the motor room.
// Local rotor coordinates are distance along the spindle (X), radius, and azimuth.
const {sin,cos,PI,min,max,abs,atan2}=Math,tau=2*PI
const cy=16.02,cz=-198.5
const plinth=12.4
const at=(a,r,x)=>[x,cy+r*cos(a),cz+r*sin(a)]
const iron=0x312d30,steel=0x56616a,rust=0x903922,red=0xc3472b,bronze=0xd18a53
const teal=0x2e656e,blue=0x183a49,lip=0x6696a3

// Keep the player and third-person camera clear of the swept volume.
// Weapon rays can pass through gaps, including the tear in the upper vane.
const probe=new Raycaster(),hits=[]
let rotor=[]
function rotorRange(p,dir,len,pad){
 if(pad)return null
 probe.set(p,dir)
 probe.far=len
 hits.length=0
 probe.intersectObjects(rotor,false,hits)
 return hits[0]?.distance??len
}

export function runRotor(runs){
 rotor=runs.filter(([,key])=>key==='tapRotor').map(([mesh])=>mesh)
 for(const m of rotor){
   m.castShadow=false // Static sun maps would retain a frozen set of vanes.
   m.userData.moving=true
 }
 return t=>{
   const a=(t%24)*tau/24,c=cos(a),s=sin(a)
   // The static batcher stores vertices in world space. Rotate about
   // the spindle, compensating for its offset from the world origin.
   for(const m of rotor){
     m.rotation.x=a
     m.position.set(0,cy*(1-c)+cz*s,cz*(1-c)-cy*s)
     m.updateMatrix()
     m.updateMatrixWorld()
   }
 }
}

function driveSolids(solid){
 const half=(r,z)=>Math.sqrt(max(0,r*r-z*z))
 const strip=(l,r,a,b,u,v)=>{
   if(v-u>.005)solid(l,r,cy+u,cy+v,cz+a,cz+b,{noClimb:true})
 }
 solid(-23.8,-21.8,9.15,23.07,-205.85,-191.11,{noClimb:true,rayRange:rotorRange})
 for(let i=-16;i<16;i++){
   const a=6.85*i/16,b=6.85*(i+1)/16
   const inner=half(6.32,max(abs(a),abs(b)))
   strip(-24,-21.86,a,b,inner,7.05)
   strip(-24,-21.86,a,b,-6.87,-inner)
   const h=half(2.02,min(abs(a),abs(b)))
   strip(-24.17,-21.18,a,b,-h,h)
 }
 solid(-28.38,-24.53,9,plinth+.17,cz-2.24,cz+2.24,{noClimb:true})
 solid(-28.24,-23.7,plinth+.17,17.35,cz-1.33,cz+1.33,{noClimb:true})
}

export function tapDrive(solid,k){
 if(solid)driveSolids(solid)
 if(!k)return
 k.group('tapDrive')
 const {face,mul,slab,profile}=k
 let seed=172
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const panel=(pts,c)=>face(pts,c,'prop')
 const rod=(a,b,r,c,sides=6)=>k.beam(a,b,r,c,'prop',sides,true)
 // In each [radius, axial station, paint] run the paint applies to
 // the strip arriving at that station. Follow the section clockwise.
 function turned(n,rings){
   for(let i=0;i<n;i++){
     const a=i*tau/n,b=(i+1)*tau/n
     for(let j=1;j<rings.length;j++){
       const [r,x]=rings[j-1],[s,y,c]=rings[j]
       panel([at(a,r,x),at(b,r,x),at(b,s,y),at(a,s,y)],mul(c,.9+.1*sin(i*83)))
     }
   }
 }
 // Fill just the corners of the square housing. Nothing covers the
 // spaces between the blades.
 const edge=a=>min((cos(a)<0?-6.87:7.05)/cos(a),(sin(a)<0?-7.35:7.39)/sin(a))
 const azimuth=i=>{
   const a=i*tau/64
   // Include the exact corner angles to avoid slivers of sky at the rim.
   return i%16!==8?a:atan2(sin(a)<0?-7.35:7.39,cos(a)<0?-6.87:7.05)
 }
 for(let i=0;i<64;i++){
   const a=azimuth(i),b=azimuth(i+1)
   for(const x of [-21.97,-23.97]){
     const pts=[at(a,edge(a),x),at(b,edge(b),x),at(b,6.78,x),at(a,6.78,x)]
     panel(x<-23?pts.reverse():pts,0x38373a)
   }
 }
 turned(64,[[6.85,-24.05],[6.85,-21.96,0x542b22],[6.71,-21.86,0xee9466],
   [6.46,-21.86,rust],[6.32,-21.99,0x612a20],[6.32,-24.05,0x391e1c],
   [6.4,-24.11,0xa55436],[6.78,-24.11,0x672e24],[6.85,-24.05,0xbb7151]])
 for(let j=0;j<12;j++)for(let m=0;m<3;m++){
   const t=j*PI/6+.166*m
   rod(at(t,6.59,-21.94),at(t,6.59,-21.77),.062,iron)
 }
 k.group('tapRotor')
 turned(40,[[1.21,-24.04],[1.31,-24.15,0x522e29],[1.92,-24.15,0x9e3527],
   [2.02,-24.03,0xcf5837],[2.02,-21.64,0x772721],[1.86,-21.37,rust],
   [1.69,-21.26,0xc36136],[1.25,-21.26,red],[1.16,-21.36,bronze],[1.16,-22.9,0x371c1a]])
 rod([-22.94,cy,cz],[-22.88,cy,cz],1.18,0x070e15,32)
 for(let j=0;j<12;j++){
   const a=j*PI/6
   rod(at(a,1.5,-21.29),at(a,1.5,-21.09),.149,iron)
   rod(at(a,1.62,-24.12),at(a,1.62,-24.32),.155,steel)
   vane(a,j===2)
 }
 k.group('tapDrive')
 // Sweep a raked box section along each spoke. The break changes its
 // silhouette all the way through, including the edge seen from below.
 function vane(a,torn){
   function point(r,t,x){
     const u=t-.147*(r-1.95)
     return [x-.61*t,cy+cos(a)*r-sin(a)*u,cz+sin(a)*r+cos(a)*u]
   }
   const width=r=>.194+.057*r
   const stations=torn?[[1.91,0],[4.18,0],[4.3,.16],[4.49,.13],[4.61,.24],[4.65,.18],
     [4.87,.62],[4.96,.52],[5.24,.71],[5.25,.37],[5.36,.18],[5.51,.21],[5.72,0],[6.48,0]]:
     [[1.91,0],[6.48,0]]
   const shade=mul(red,.76+rnd()*.36)
   let prev
   for(const [r,chip] of stations){
     const u=-width(r),v=width(r)-chip
     const q=[point(r,u,-22.2),point(r,v,-22.2),point(r,v,-23.03),point(r,u,-23.03)]
     if(prev){
       const colors=[shade,chip?bronze:0x69241f,mul(shade,.94),0x943322]
       for(let j=0;j<4;j++)panel([prev[j],q[j],q[(j+1)%4],prev[(j+1)%4]],colors[j])
     }
     prev=q
   }
   for(const side of [-1,1]){
     const x=side>0?-22.192:-23.038
     // Thin, broken chips run with the scraped edges of the enamel.
     for(let i=0;i<19;i++){
       const r=2.06+3.81*rnd(),s=(torn||i%2)?-1:1
       const w=(width(r)-rnd()**3*.38-.062)*s,d=.06+rnd()**2*.49,h=.016+.088*rnd()
       const pts=[point(r,w,x),point(r+d*.59,w-h,x),point(r+d,w+.035*s,x),point(r+d*.33,w+h*.65,x)]
       panel(side>0?pts:pts.reverse(),i%4===0?0xefbb80:i%4===1?0x63312a:0xb27859)
     }
   }
 }

 // Stepped bearing journals, copper slip rings and a finned cast jacket.
 turned(24,[[1.05,-25.94],[1.19,-25.82,lip],[1.19,-25.69,teal],[1.19,-25.61,bronze],
   [1.12,-25.54,0x814929],[1.08,-25.54,iron],[1.08,-25.05,0x9a4c27],
   [1.16,-25.05,bronze],[1.16,-24.91,0xe3a153],[.98,-24.86,0x693a28],
   [.98,-24.55,steel],[1.18,-24.55,0x282832],[1.27,-24.47,iron],[1.27,-23.93,0x15171d]])
 turned(16,[[.78,-28.23],[.92,-28.23,teal],[1.06,-28.11,lip],[1.06,-27.98,teal],
   [1.13,-27.89,blue],[1.13,-25.77,blue]])
 panel(Array.from({length:16},(_,i)=>at(-i*tau/16,.78,-28.23)),0x295666)
 for(let j=0;j<8;j++){
   const a=j*PI/4
   rod(at(a,.85,-28.22),at(a,.85,-28.29),.051,iron)
   const r=.4+.34*rnd()
   panel([at(a,r,-28.235),at(a+.02,r-.14,-28.235),at(a+.12,r-.1,-28.235)],j%3?0x557e80:bronze)
 }
 for(let j=0;j<24;j++){
   const a=j*tau/24
   const edge=t=>[at(t,1.08,-27.99),at(t,1.31,-27.79),at(t,1.31,-26),at(t,1.08,-25.87)]
   const l=edge(a-.028),r=edge(a+.028)
   panel(l,blue)
   panel(r.slice().reverse(),teal)
   for(let i=0;i<3;i++)panel([l[i],r[i],r[i+1],l[i+1]],[lip,0x47818b,blue][i])
 }
 for(const x of [-27.46,-25.64]){
   // Two splayed supports bring the load down onto separate shoes.
   for(const s of [-1,1]){
     const z=cz+s*.81
     const y=plinth+.17
     slab(x-.5,x+.5,plinth-.02,y,z-.49,z+.49,iron,'prop')
     profile([[x-.4,y],[x+.4,y],[x+.21,15.38],[x-.21,15.38]],z-.23,z+.23,0x32404b,'prop')
     profile([[x-.39,y+.07],[x+.39,y+.07],[x+.23,14.8],[x-.23,14.8]],z-.25,z+.25,steel,'prop')
     for(const sign of [-1,1]){
       rod([x,y-.01,z+sign*.37],[x,y+.13,z+sign*.37],.09,rust)
       const t=z+sign*.25
       profile([[x-.27,y+.22],[x+.27,y+.22],[x+.14,14.61],[x-.14,14.61]],t-.014,t+.014,0x354451,'prop')
     }
   }
   slab(x-.35,x+.35,14.68,14.89,cz-1.12,cz+1.12,blue,'prop')
 }
 pedestal()

 function pedestal(){
   const section=(y,inset)=>{
     const x=-28.38+inset,X=-24.53-inset,z=cz-2.24+inset,Z=cz+2.24-inset,h=.15
     return [[x,z+h],[x+h,z],[X-h,z],[X,z+h],[X,Z-h],[X-h,Z],[x+h,Z],[x,Z-h]].map(([u,v])=>[u,y,v])
   }
   const foot=section(9,0),cap=section(plinth,.4)
   for(let j=0;j<8;j++){
     const i=(j+1)%8
     face([foot[j],cap[j],cap[i],foot[i]],j%2?0xb5b0ae:0xd3cabe,'shell')
   }
   panel(cap.reverse(),0xc4b49f)
   // Oil from the forward bearing and a fractured corner of the pour.
   // Keep the crack coordinates in profile space as the pedestal tapers.
   for(const side of [0,1,-1]){
     const on=(u,h,d)=>{
       const slope=(h-9)*.4/4.36-d
       const y=9+(h-9)*(plinth-9)/4.36
       return side?[-26.455-side*u,y,cz-side*(2.24-slope)]:[-28.38+slope,y,cz+u]
     }
     const mark=(pts,d,c)=>panel(pts.map(([u,h])=>on(u,h,d)).reverse(),c)
     for(let j=0;j<21;j++){
       const u=(side?-.83:.87)+rnd()*.61-.31,w=rnd()*.046+.013,h=13.16-rnd()**2*1.92
       mark([[u-w,13.36],[u+w,13.36],[u+.018,h],[u-.015,h+.05]],.006+.0005*j,j%3?0x74513a:0x493a32)
     }
     const crack=side===-1?
       [[.98,11.1],[.77,10.98],[.8,10.9],[.68,10.7],[.4,10.65],[.39,10.43],
         [-.16,10.1],[-.37,9.47],[-.74,9.32],[-.71,9]]:side?
       [[.59,13.36],[.49,12.63],[.57,12.56],[.33,12.17],[.41,11.99],[.08,11.53],[.26,10.84],[1.02,10.2]]:
       [[-.16,13.36],[-.23,12.83],[-.46,12.63],[-.24,12.23],[-.53,12.01],[-.44,11.72],
         [0,11.33],[.23,10.77],[.61,10.65],[.74,10.13],[.54,9.83],[.91,9]]
     let prev
     for(let j=0;j<crack.length;j++){
       const [u,h]=crack[j],w=.009+.024*rnd()+(j===4?(side===-1?.054:.164):0)
       if(prev)mark([prev[0],prev[1],[u+w,h],[u-w,h]],.018,0x3b302e)
       prev=[[u-w,h],[u+w,h]]
       for(let i=0;i<(j===4?10:2);i++){
         const d=w*(.12+.24*rnd()),a=u+w*(rnd()-.5)*1.4,b=h-.05+rnd()*.08
         mark([[a-d,b],[a,b+d],[a+d,b],[a,b-.93*d]],.024+i*.001,i%2?0x887565:0xc6a584)
       }
     }
     const [u,h]=crack[4]
     if(side===-1)continue
     mark([[u,h+.11],[u+.58,h+.32],[u+.44,h+.23],[u,h+.03]],.021,0x483933)
     mark([[u+.49,h+.278],[u+.95,h+.053],[u+.55,h+.258]],.021,0x483933)
   }
 }
}
