const iron=0x4c4d55,rust=0x703626,ochre=0xd88d39,frame=0x73767a
const left=-212.95,right=-200.05,back=-308.95,front=-300.05
// A further two feet of clearance to the roof. The jambs and the
// transformer insulators retain their original heights.
const top=4.99-.6096,cx=(left+right)/2
const a=cx-.9,b=cx+.9,lintel=2.75
const tornFront=-210.17,tornSide=-303.06

export function cage(solid,k,y){
 // Keep both the missing corner and the open doorway clear to enter.
 const fence=(l,r,z,Z,lo=0,hi=top)=>solid?.(l-.075,r+.075,y+lo,y+hi,z-.075,Z+.075)
 fence(left,right,back,back)
 fence(right,right,back,front)
 fence(left,left,back,tornSide+.59)
 fence(tornFront-.57,a,front,front)
 fence(b,right,front,front)
 fence(a,b,front,front,lintel-.08)
 if(!k)return
 const {beam,slab}=k
 // Clip diagonal strands at the four frame edges. A single thin beam
 // runs through all its intersections, just as on the original grille.
 function mesh(at,a,b,lo,hi){
   const w=b-a,h=hi-lo,pitch=.53,slope=1.2
   for(let i=Math.floor(-h/(slope*pitch));i*pitch<w;i++){
     const off=i*pitch,u=Math.max(0,off),v=Math.min(w,off+h/slope)
     if(v-u<.015)continue
     for(const d of [-1,1]){
       const wire=t=>at(a+t,d>0?lo+(t-off)*slope:hi-(t-off)*slope,d*.016)
       beam(wire(u),wire(v),.026,iron,'iron',4,false)
     }
   }
 }
 const post=(x,z)=>beam([x,y,z],[x,y+top,z],.102,rust,'iron',4,true)
 function panel(at,a,b,n){
   mesh(at,a,b,.12,top-.07)
   for(let j=1;j<n;j++){
     const u=a+(b-a)*j/n
     beam(at(u,0),at(u,top),.093,rust,'iron',4,true)
   }
   for(const h of [.12,top-.07])beam(at(a,h),at(b,h),.095,h>1?ochre:iron)
 }
 post(left,back)
 post(left,tornSide)
 post(right,back)
 post(right,front)
 post(tornFront,front)
 panel((z,h,d=0)=>[right+d,y+h,z],back,front,3)
 panel((z,h,d=0)=>[left+d,y+h,z],back,tornSide,2)
 panel((x,h,d=0)=>[x,y+h,back+d],left,right,4)
 const at=(x,h,d=0)=>[x,y+h,front+d]
 panel(at,tornFront,a,1)
 panel(at,b,right,2)
 // The last two bays have torn away together. Crushed diamond mesh
 // still fans out from each surviving post. Each wire starts on steel.
 function tear(side){
   const point=(u,h,out=0)=>{
     const ripple=Math.sin(h*2.27+u*1.72)*.18
     const t=u*(.83-.12*u),lift=h-u*u*(.035+.048*h)
     const bow=u*(ripple+.23)+out
     return side?[left+bow,y+lift,tornSide+t]:[tornFront-t,y+lift,front-bow]
   }
   const limit=h=>.66+.58*Math.abs(h-2)/2+.23*Math.cos(h*3.71+(side?0:1.26))
   for(let i=0;i<14;i++){
     const h=.12+i*.318
     for(const d of [-1,1]){
       const bound=(d===1?top-.07-h:h-.12)/1.2
       const run=Math.min(bound,limit(h)+Math.sin(i*18+d)*.22)
       if(run<.04)continue
       const n=Math.ceil(run/.27),wire=[]
       for(let j=0;j<=n;j++){
         const u=j*run/n
         wire.push(point(u,h+d*1.2*u,d*.013))
       }
       if(run<bound-.18){
         const [x,t,z]=wire[n]
         wire.push([x+(side?.15:-.085),t-.14-.07*Math.cos(i),z+.093*d])
       }
       k.line(wire,.027,i%4?iron:rust)
     }
   }
   for(const h of [.12,top-.07]){
     const high=h>2,run=high?(side?1.37:1.82):1.19
     const tip=point(run,h)
     if(high){tip[1]-=side?.22:.69;tip[2]-=.23}
     k.line([point(0,h),point(.57,h),point(.85,h),tip],.093,high?ochre:iron)
     beam(tip,[tip[0]+.042,tip[1]-.042,tip[2]+.024],.087,0x382b29,'iron',4,true)
   }
 }
 tear(false)
 tear(true)
 mesh(at,a,b,lintel,top-.07)
 beam(at(a,top-.07),at(b,top-.07),.095,ochre)
 // The hinge leaves and the strike are still bolted to the jambs.
 const bar=(l,r,h,H,d,D,c)=>slab(l,r,y+h,y+H,front+d,front+D,c,'iron')
 for(const x of [a,b]){
   bar(x-.08,x+.08,0,top,-.08,.08,iron)
   bar(x-.13,x+.13,0,.22,-.115,.115,rust)
 }
 bar(a+.08,b-.08,lintel-.08,lintel+.08,-.08,.08,iron)
 for(const h of [.48,2.21]){
   bar(a-.034,a+.113,h-.082,h+.082,.055,.195,rust)
   beam(at(a+.06,h-.137,.19),at(a+.06,h+.103,.19),.056,frame,'iron',7,true)
   beam(at(a+.06,h+.101,.19),at(a+.025,h+.146,.236),.038,ochre,'iron',6,true)
 }
 bar(b-.098,b+.056,1.02,1.35,.064,.16,rust)
 bar(b-.076,b+.037,1.095,1.27,.16,.169,0x252127)
 // The same gate lies face up on the paving. The latch, handle, two
 // torn hinge straps and a racked bottom rail make its orientation clear.
 const angle=.53,c=Math.cos(angle),s=Math.sin(angle)
 const door=(u,h,d=0)=>{
   const t=h-1.37
   return [-204.24+u*c+t*s,y+.069+d+.063*Math.max(0,t-.51)*(u+.8),-297.57+u*s-t*c]
 }
 const strap=(u,h,v,H,r,col,d=0)=>beam(door(u,h,d),door(v,H,d),r,col,'iron',4,true)
 for(const u of [-.785,.785])strap(u,.054,u,2.69,.084,frame)
 for(const h of [.11,2.635])strap(-.795,h,.795,h,.084,frame)
 mesh(door,-.785,.785,.11,2.635)
 for(const h of [.48,2.21]){
   strap(-.945,h,-.67,h,.084,rust,.038)
   strap(-.916,h-.127,-.916,h+.081,.046,iron,.064)
 }
 strap(.54,1.19,.886,1.19,.15,rust,.05)
 beam(door(.69,1.19,.13),door(.69,1.19,.25),.051,iron,'iron',6,true)
 strap(.69,1.19,.39,1.19,.047,ochre,.245)
}
