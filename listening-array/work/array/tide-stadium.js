import * as T from 'three'
import {incline} from './incline.js'
import {arenaStation} from './arena-station.js'

// Polar survey in metres. Zero is the causeway, looking south into the bowl.
// Two broad cross aisles separate three rakes of seating. Use the same survey
// for footing and geometry so the player can walk the entire grandstand.
const {cos,sin,min,max,PI,hypot,abs}=Math
const tau=2*PI, arc=tau/128, center=224
const tread=.90,rise=.729,seatOffset=.838,seatHeight=.956
const banks=[[61,7,2.6],[69.28,7,2.6+7*rise],[77.56,6,2.6+14*rise]]
const terrace=17.18,halfAisle=.026
const breach=i=>(i+2)%64>=32&&(i+2)%64<36
// The four sectors centred on each end of the axis form the two gates.
const gateSector=i=>(i+2)%64<4
const ivory=0xf5e7ce,sand=0xd3c2aa,ash=0x918d80,shade=0x66594e,ink=0x19232c
const iron=0x35414b,teal=0x276174,red=0xbf3826,rust=0x9e4a30,gold=0xdc9637,light=0xffda8b
// Ease the raking skirt into a straight reveal behind the track. The
// boarding edge is at Z 122.98 and the outer viaduct guard at 123.53.
// Round the two ends back into the normal drum without a projecting tooth.
const skirtTop=17.56
function railSetback(a,y){
 if(y<=8.94||y>=skirtTop)return 0
 const delta=104*cos(a)-(center-124.38)
 if(delta<=-1.5)return 0
 const depth=delta<1.5?(delta+1.5)**2/6:delta
 return depth*min(1,(y-8.94)/1.54,(skirtTop-y)/(skirtTop-12.55))
}
const radial=(a,r,y)=>[sin(a)*r,y,center-cos(a)*r]
const pt=(a,r,y)=>{
 const p=radial(a,r,y)
 if(r>=98)p[2]+=railSetback(a,y)
 return p
}
const step={step:true}

export function stadiumHeight(x,z){
 // The north stairwell passes under the outside seating bank. Its roof
 // carries the original seating grade as a second, raised walk surface.
 if(x>6.55&&x<12.54&&z>133&&z<146.87)return -14
 return bankHeight(x,z)
}
function bankHeight(x,z){
 const r=hypot(x,z-center)
 // Underlap the solid walkway for a full terrain-normal sample at the toe.
 if(r<59.3||r>(abs(z-center)<11?93:88)||(abs(z-center)>59&&abs(x)<5.63))return -14
 if(r<61)return 2.6
 if(r>=82.96)return terrace
 const [start,n,y]=r<banks[1][0]?banks[0]:r<banks[2][0]?banks[1]:banks[2]
 const f=min(n,(r-start)/tread)
 // Flatten each seat lane a little, keeping an unbroken grade for the
 // shared cliff, projectile and camera tests (maximum tangent 1.04).
 return y+(f+.045*sin(tau*f))*rise
}

// Sweep the player's horizontal travel against annular seat backs. Keep the
// tangential component so a sideways stride follows the bend without snagging
// on hundreds of box corners. Airborne boots can clear individual rows.
export function constrainSeats(pos,oldX,oldZ,height){
 if(pos.z<140||pos.z>308||height<1.8||height>18)return
 if(pos.x>6.55&&pos.x<12.54&&pos.z<146.87&&height<bankHeight(pos.x,pos.z)-1)return
 const dx=pos.x,dz=pos.z-center,r=hypot(dx,dz)
 if(r<60.9||r>83.42)return
 const theta=Math.atan2(dx,-dz),aisle=Math.round(theta/(8*arc))
 if(abs(theta)<2*arc||PI-abs(theta)<2*arc)return // covered passages under the press boxes
 // Narrow the end of each seat into the stair opening. This gives a
 // glancing stride a lead-in instead of snapping the player onto a riser.
 const margin=aisle?min(.34,.34+r*(abs(theta-aisle*8*arc)-halfAisle)):.34
 if(margin<=0)return
 const prev=hypot(oldX,oldZ-center)
 for(const [base,n,h] of banks){
   const first=base+seatOffset
   if(max(prev,r)<first-margin||min(prev,r)>first+(n-1)*tread+margin)continue
   const i=max(0,min(n-1,Math.round((prev-first)/tread)))
   if(height>=h+rise*(i+.5)+seatHeight)continue
   const back=first+i*tread
   const safe=prev<back?min(r,back-margin):max(r,back+margin)
   if(safe===r)continue
   pos.x=dx*safe/r
   pos.z=center+dz*safe/r
   return
 }
}

// A pair of impact scars give the high gallery views across the strait.
// The rim remains continuous at the handrail even where the roof is lost.
function gallery(k,rnd){
 const {band,rim,spur,line,group,beam,face,mul}=k
 group('bowlGallery')
 for(let i=0;i<128;i++){
   const a=i*arc,b=a+arc
   if(!gateSector(i)){
     band(a,b,82.96,terrace,83.22,terrace,sand,'floor')
     band(a,b,83.22,terrace,83.39,terrace,iron,'iron')
     band(a,b,83.39,terrace,86,terrace,sand,'floor')
   }
   if(breach(i)){
     band(a,b,90.92,terrace,90.92,17.57,ash)
     band(a,b,90.92,17.57,91.24,17.57,ivory)
     for(const h of [17.71,18.31])beam(pt(a,91,h),pt(b,91,h),.088,iron)
     for(const f of [a,a+arc*.5])beam(pt(f,91,17.55),pt(f,91,18.33),.099,rust)
     band(a,b,90.16,17.194,90.38,17.194,gold,'iron')
     continue
   }
   // Tilted glass suites framed in a low ribbon of chipped concrete.
   band(a,b,86,terrace,85.95,18.25,ash)
   band(a,b,85.95,18.25,86.28,18.28,sand)
   band(a,b,86.28,18.28,86.28,21.31,ink,'wall')
   band(a,b,86.28,21.31,85.51,21.32,shade)
   band(a,b,85.51,21.32,86,22,ivory)
   const shutter=i%8===3||i%8===4
   if(shutter){
     band(a,b,86,18.25,86,21.3,i%2?ash:sand,'wall')
     band(a,b,85.96,19.22,85.96,19.68,red,'shell')
     if(i%8===3)spur(a+arc,.39,[[85.62,17.18],[85.85,21.57],[86.34,21.57],[86.4,17.18]],iron,'wall')
   }else{
     for(let j=0;j<2;j++){
       const f=a+arc*(.014+j*.5),g=f+arc*.468
       const glass=mul(0x375362,.52+.52*rnd())
       if(rnd()>.18)band(f,g,86.14,18.28,85.92,21.29,glass,'iron')
       else {
         face([pt(f,86.14,18.28),pt(g,86.14,18.28),pt(g,86,20.85),pt(f+.009,86.1,19.16),pt(f,86,20.27)],glass,'iron',[[0,1,3],[1,2,3],[0,3,4]])
         beam(pt(f+.009,86.1,19.16),pt(g,86,20.85),.031,ash)
       }
       beam(pt(f,86.06,18.19),pt(f,85.89,21.34),.091,iron)
     }
   }
   // Long cantilevers cover the last bank, stopping just before the
   // breaches. Slit lamps stay lit only along scattered surviving ribs.
   const overhang=i%32>=5&&i%32<27
   if(!overhang)continue
   band(a,b,85.98,22,77.54,22.81,iron,'wall')
   band(a,b,77.54,22.81,77,23.39,i%8<3?red:sand)
   band(a,b,77,23.39,86,22.08,ash)
   band(a,b,77.56,22.47,77.54,22.81,ink,'wall')
   if(i%8!==3&&i%7!==0)band(a+.002,b-.002,77.51,22.54,77.49,22.67,light,'lamp')
   if(i%2||i%32===26){
     const f=i%32===26?b:a
     spur(f,.44,[[85.7,20.5],[85.7,22.1],[77.06,23.39],[77.61,22.39],[82,21.79]],sand)
     beam(pt(f,86,20.47),pt(f,82.61,21.68),.11,rust)
   }
 }
 for(const i of [30,34,94,98]){
   const d=i%64===30?1:-1,a=i*arc
   spur(a,.39,[[86,terrace],[91,terrace],[102.94,14.55],[99,22],[86,22]],ash,'wall')
   for(let j=0;j<15;j++){
     const r=86.1+rnd()*12,h=18+rnd()*3.9
     const f=a+d*(.006+rnd()*.019)
     line([pt(a,r,h),pt(f,r+.13,h+.08),pt(f+d*.005,r-.24,h-.39)],.047,rust)
   }
   for(let j=0;j<3;j++){
     const p=pt(a,86+j*.27,21.5)
     line([p,pt(a+d*.023,86.7,20.66),pt(a+d*.039,87,18.91+j*.55),pt(a+d*.042,87,18.32+j*.63)],.075,ink)
   }
 }
}

function boundary(solid){
 // Inscribe the outer stop with short chords. Leave both wedges
 // open for the passages underneath the press boxes.
 function stop([x,,z],[X,,Z]){
   solid(min(x,X)-.07,max(x,X)+.07,0,30,min(z,Z)-.07,max(z,Z)+.07,{noClimb:true})
 }
 for(let i=0;i<512;i++){
   if(gateSector(Math.floor(i/4)))continue
   if(i>=8&&i<12){
     const [x,,z]=pt(i*arc/4,86,0),[X,,Z]=pt((i+1)*arc/4,86,0)
     solid(x-.07,X+.07,16.6,30,z-.07,Z+.07)
     continue
   }
   const r=breach(Math.floor(i/4))?91:86
   stop(pt(i*arc/4,r,0),pt((i+1)*arc/4,r,0))
 }
 for(const i of [30,34,94,98])stop(pt(i*arc,86,0),pt(i*arc,91,0))
 for(const edge of [solid,southSolid(solid)])for(let z=138;z<163;z+=2){
   const w=max(6.4,(center-z)*Math.tan(arc*2)+.15)
   edge(-w,-5.18,0,25,z,min(z+2,163.48))
   edge(5.18,edge===solid&&z<147?min(w,7.18):w,0,25,z,min(z+2,163.48))
 }
 // Preserve the foot and camera samples above the two-level stair void.
 for(let z=136;z<147;z++)
   solid(6.55,12.54,z<140?16.6:z<142?14.68:z<143?13.68:12.57,terrace,z,z+1,
     {step:true,incline:(x,z)=>bankHeight(x,min(146.99,max(z,137)))})
}

function pressBox(k,stationEnd=false){
 const {group,spur,slab,beam,line}=k
 group('bowlGate')
 slab(-6.39,6.39,10.04,21.89,137.95,147,sand)
 for(const d of [-1,1]){
   const a=d*2*arc
   const end=stationEnd&&d>0?77:86
   spur(a,1.14,[[61,2.34],[end,2.34],[end,22.04],[min(79,end-1),22.04],[75,18.9],[61,18.9]],sand)
   spur(a,.31,[[61.05,14.97],[75,14.97],[81,18.62],[81,19.25],[75,15.85],[61.05,15.85]],red,'shell',.76,d*.63)
   for(let j=0;j<5;j++){
     const r=63+j*2.62
     spur(a,.34,[[r,5],[r+.61,5],[r+1.84,14.89],[r+1.22,14.89]],iron,'wall',.8,d*.59)
   }
   line([[d*5.67,16.25,163.45],[d*5.87,18.73,162.76],[d*6.73,19.02,150],[d*8.08,21.9,140.26]],.11,iron)
 }
 slab(-6.6,6.6,17.24,18.94,149.43,163.02,ash)
 for(let j=-6;j<=6;j++)beam([j*.84,16.24,162.72],[j*.84,17.3,162.72],.22,iron)
}

// Rotate a complete entrance a half turn around the track. This keeps
// triangle winding and the handedness of the angled braces intact.
const opposite=([x,y,z])=>[-x,y,2*center-z]
function southSolid(solid){
 return (l,r,b,t,n,s,flags)=>{
   const slope=flags?.incline
   if(slope)flags={...flags,incline:(x,z)=>slope(-x,2*center-z)}
   solid(-r,-l,b,t,2*center-s,2*center-n,flags)
 }
}
function southTools(k){
 return {...k,
   slab:(l,r,b,t,n,s,...args)=>k.slab(-r,-l,b,t,2*center-s,2*center-n,...args),
   spur:(a,...args)=>k.spur(a+PI,...args),
   face:(p,...args)=>k.face(p.map(opposite),...args),
   beam:(p,q,...args)=>k.beam(opposite(p),opposite(q),...args),
   line:(p,...args)=>k.line(p.map(opposite),...args)
 }
}
export function stadium(solid,k,ivy,scene){
 const t=k&&tools(k),south=t&&southTools(t)
 approach(solid,t,ivy,true)
 approach(solid&&southSolid(solid),south,{push:([x,y,z,w,h,axis,slope,side])=>
   ivy.push([-x,y,2*center-z,w,h,axis,-slope,-side])})
 arenaStation(solid,t,{pt,radial,arc,patina})
 if(solid){boundary(solid);return}
 let seed=837
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 shell(t,rnd)
 crown(t,rnd)
 pressBox(t,true)
 pressBox(south)
 gallery(t,rnd)
 const drapes=rimIvy(scene)
 const seats=stands(t,scene,rnd)
 return (time,cam)=>{
   const {x,y,z}=cam.position
   seats.visible=hypot(x,z-center)<155||y>22
   drapes.visible=z>-74
 }
}

// A strip of six different cast seat backs. Each run is one quadrilateral
// per curved bay. The stencil leaves visible gaps and missing corners,
// while the underlying concrete risers stay solid all the way around.
function seatRuns(scene){
 const count=6,tile=128
 const canvas=document.createElement('canvas')
 canvas.width=tile*count;canvas.height=tile*2
 const c=canvas.getContext('2d')
 let seed=851
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function poly(color,...p){
   c.fillStyle=color;c.beginPath()
   for(const [x,y] of p)c.lineTo(x,y)
   c.closePath();c.fill()
 }
 for(let j=0;j<count;j++){
   c.save();c.translate(j*tile,0)
   const h=j===3?27:j===1?15:5
   c.fillStyle='#3e3c37'
   for(const x of [23,94])c.fillRect(x,72,11,56)
   poly('#464038',[6,26],[16,10],[111,10],[123,27],[114,103],[14,103])
   poly(j%2?'#dbd0bc':'#e3d5c2',[7,16],[15,6],[99,h],[113,h+5],[121,24+h],[111,91],[18,91])
   poly('#988778',[7,22],[21,31],[30,79],[18,91])
   poly('#8b7b70',[120,h+16],[106,h+29],[98,82],[111,91])
   poly('#b29c85',[24,39],[100,39],[94,71],[69,78],[30,72])
   poly('#f6e8d2',[17,6],[99,h],[112,h+6],[21,14])
   poly('#493e33',[14,99],[115,99],[110,117],[18,117])
   poly('#f4e6d0',[19,85],[109,85],[121,97],[117,103],[11,103],[8,97])
   poly('#bbaa94',[33,86],[97,86],[108,96],[26,96])
   c.clearRect(41,15+h,47,7)
   for(let i=0;i<60;i++){
     c.fillStyle=rnd()<.5?'#ffeed777':'#604b3e88'
     c.fillRect(26+rnd()*78,11+rnd()*94,1+rnd()*3,1+rnd()*5)
   }
   c.restore()
 }
 // The lower half of this sheet is a strip of wind-bent sea grass.
 // Render it in the same draw as the seats it has displaced.
 c.save();c.translate(0,tile)
 const colors=['#586035','#829134','#b1bd42','#bca23d','#e0b44c','#f5db87']
 for(let i=0;i<630;i++){
   const x=rnd()*canvas.width,h=(34+rnd()*75)*(.81+sin(x*.03)*.16)
   const t=x+(rnd()-.74)*h,y=tile-h,w=.9+rnd()*3.8
   const a=(x+t)*.5+(rnd()-.5)*18,b=y+h*.39
   const color=colors[Math.floor(rnd()*colors.length)]
   poly(color,[x-w,tile],[a-w*.93,b],[t,y],[a+w*.33,b],[x+w,tile])
   if(rnd()<.23){
     const u=t+(t-x)*.36
     poly('#f2da94',[t-1,y],[u-1,y-h*.21],[t+4,y-1],[a,b])
   }
   if(rnd()<.033){
     const f=x+7,h=39+23*rnd()
     poly('#434c2c',[x-2,tile],[f-2,h],[f,h],[x,tile])
     poly('#eb6934',[f-6,h-5],[f,h-3],[f+6,h-8],[f+5,h+2],[f,h+4])
   }
 }
 c.restore()
 const map=new T.CanvasTexture(canvas)
 map.wrapS=T.RepeatWrapping;map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 const p=[],uv=[],ink=[],indices=[]
 function run(a,b,r,h,c,start,grass=0){
   const i=p.length/3,repeats=grass?r*(b-a)/grass:Math.max(1,Math.round(r*(b-a)/.63))
   const R=grass?r-.22:r+.10,H=h+(grass||seatHeight)
   const points=[pt(a,r,h),pt(b,r,h),pt(b,R,H),pt(a,R,H)]
   for(const q of points){p.push(...q);ink.push(c.r,c.g,c.b)}
   const end=start+repeats/count
   const v=grass?.001:.501
   uv.push(start,v,end,v,end,v+.498,start,v+.498)
   indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 function finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setAttribute('color',new T.Float32BufferAttribute(ink,3))
   geo.setIndex(indices);geo.computeVertexNormals()
   const seat=new T.Mesh(geo,new T.MeshLambertMaterial({map,alphaTest:.47,side:T.DoubleSide,vertexColors:true}))
   seat.name='Tide Lens · folded seats'
   seat.receiveShadow=true
   seat.matrixAutoUpdate=false
   scene.add(seat)
   return seat
 }
 return {run,finish}
}

function stands(k,scene,rnd){
 const {band,beam,group,rim,mul,face}=k
 const seats=seatRuns(scene)
 group('bowlStands')
 let wind=7269
 const brush=()=>((wind=Math.imul(wind,1664525)+1013904223>>>0)/4294967296)
 const white=new T.Color(0xfffaef)
 // Three short steps per seating tier. Paint the edge of each tread in
 // the floor mesh itself to stay stable even across the full diameter.
 const depth=tread/3,up=rise/3
 for(let i=0;i<128;i++){
   if(gateSector(i))continue
   const a=i*arc,b=a+arc
   const lhs=i%8===0,rhs=i%8===7
   const A=a+(lhs?halfAisle:0),B=b-(rhs?halfAisle:0)
   let index=0
   const damaged=breach(i)||i===27||i===19||i===93||i===96||i===97
   const accent=Math.floor(i/8)%2===0?0x5a96a5:0xd85739
   for(const [base,n,y] of banks){
     for(let j=0;j<n;j++){
       const r=base+j*tread,h=y+j*rise,H=h+rise*.5
       const paint=mul(j===0?ash:0x786e60,.91+rnd()*.17)
       band(A,B,r,j?h-.5*rise:h,r,H,paint,'wall')
       band(A,B,r,H,r+tread,H,mul(sand,.74+.19*rnd()),'floor')
       if(j===n-1)band(A,B,r+tread,H,r+tread,H+.5*rise,paint,'wall')
       // Align the radial edges even where the next bay is split into
       // three treads. These short grey returns close each exposed cheek.
       if(lhs||rhs){
         const a0=lhs?a:B,b0=lhs?A:b,c=lhs?A:B
         const edge=lhs?b0-.0042:a0+.0042
         for(let m=0;m<3;m++){
           const f=r+depth*m,u=h+up*(m+.5)
           band(a0,b0,f,m||j?u-up:h,f,u,ash,'wall')
           band(a0,edge,f,u,f+depth,u,lhs?ivory:gold,lhs?'floor':'iron')
           band(edge,b0,f,u,f+depth,u,lhs?gold:ivory,lhs?'iron':'floor')
           if(j===n-1&&m===2)band(a0,b0,f+depth,u,f+depth,u+up*.5,ash,'wall')
           if(m!==1){
             const p=[pt(c,f,u),pt(c,f+depth,u),pt(c,f+depth,H),pt(c,f,H)]
             face(lhs?p.reverse():p,shade,'wall')
           }
         }
       }
       const lane=Math.floor((i+1.7*Math.sin(index*.26))/3)
       const pattern=(lane+Math.floor((index+2)/5))%4
       const color=pattern===1?0xd9b785:pattern===2?0xc7c6b6:accent
       const c=mul(color,.62+.34*rnd())
       const gone=damaged&&index>11&&rnd()>.22||rnd()<.038
       if(gone&&(damaged||brush()<.63)){
         const size=damaged?.46+brush()*1.21:.21+brush()*.52
         seats.run(A,B,r+.44,H-.04,white,brush(),size)
         seats.run(A,B,r+.18,H-.04,white,brush(),size*.66)
       }
       // A damaged run retains its continuous seat mounting channel.
       // The surviving frame shows where even stripped rows obstruct.
       const seatR=r+seatOffset-.05
       if(!gone){
         if(rnd()<.11){
           const u=A+(B-A)*.6
           seats.run(A,u,seatR,H,c,0)
           beam(pt(u,seatR+.04,H+.79),pt(B,seatR+.04,H+.79),.065,shade)
         }else seats.run(A,B,seatR,H,c,Math.floor(rnd()*6)/6)
       }else{
         beam(pt(A,seatR+.04,H+.79),pt(B,seatR+.04,H+.79),.068,iron)
         if(damaged&&rnd()<.48){
           const j=A+rnd()*(B-A)*.51
           beam(pt(j,seatR,H),pt(j+.003,seatR+.04,H+.82),.043,iron)
           beam(pt(j+.003,seatR+.04,H+.42),pt(B,seatR-.06,H+.14),.054,shade)
         }
       }
       index++
     }
   }
   for(let j=1;j<banks.length;j++){
     const [R,,h]=banks[j],r=banks[j-1][0]+banks[j-1][1]*tread
     // Preserve the same chord split as the steps on both sides. A
     // single wider chord would leave cracks along the next riser.
     function walk(u,v){
       band(u,v,r,h,r+.13,h,sand,'floor')
       band(u,v,r+.13,h,r+.26,h,r>70?red:iron,'iron')
       band(u,v,r+.26,h,R,h,sand,'floor')
     }
     walk(A,B)
     if(lhs)walk(a,A)
     if(rhs)walk(B,b)
   }
   if(damaged||i%11===2||i%11===3){
     seats.run(A,B,61.04,2.56,white,brush(),.31+brush()*.71)
     seats.run(A,B,60.87,2.56,white,brush(),.2+brush()*.44)
     seats.run(A,B,83.09,17.15,white,brush(),.23+brush()*.65)
   }
   if(i%32>=5&&i%32<27&&(i%5<2||i%7===0))seats.run(a,b,77.33,23.27,white,brush(),.66+brush()*.95)
 }
 return seats.finish()
}


// Sweep a profile in angle order. Outward turns run clockwise around
// the cross-section, inward turns run counterclockwise.
function tools(k){
 function band(a,b,r,y,R,Y,c,m='shell',out=false){
   const q=[pt(a,r,y),pt(b,r,y),pt(b,R,Y),pt(a,R,Y)]
   k.face(out?q.reverse():q,c,m)
 }
 function rim(a,b,r,y,R,Y,c,m){band(a,b,r,y,R,Y,c,m,true)}
 // Prism drawn in a local radial plane, given a [radius,height] outline.
 function spur(a,width,points,color,material='shell',side=.82,offset=0){
   const poly=points.map(([r,y])=>new T.Vector2(r,y))
   if(T.ShapeUtils.isClockWise(poly))poly.reverse()
   const ix=T.ShapeUtils.triangulateShape(poly,[])
   const half=d=>poly.map(({x:r,y})=>[r*sin(a)+d*cos(a),y,
     center-r*cos(a)+d*sin(a)+(a!==0&&r>=98?railSetback(a,y):0)])
   const l=half(offset-width*.5),h=half(offset+width*.5)
   k.face(h,color,material,ix)
   k.face(l,color,material,ix.map(([i,j,k])=>[k,j,i]))
   for(let j=0;j<l.length;j++){
     const n=(j+1)%l.length
     k.face([l[j],l[n],h[n],h[j]],k.mul(color,poly[n].x<poly[j].x?1:side),material)
   }
 }
 return {...k,band,rim,spur}
}

function approach(solid,k,ivy,stationEnd=false){
 // Separate tread proxies keep the camera and jump arc clear of the arch.
 // Stop both station rails and their collision at the first pair of piers.
 const jambZ=131.7,pierPitch=4.32,stationLintel=7.76
 const wallEnd=stationEnd?jambZ:133,railEnd=stationEnd?jambZ:132.7
 const guard=incline('z',112,132,-4.19,3.81)
 for(let j=0;j<40;j++){
   const z=112+j*.5,h=-5.4+.2*(j+1)
   solid?.(-4.5,4.5,-16,h,z,z+.5,step)
   const end=min(z+.5,wallEnd)
   for(const x of [-5.18,4.5]){
     solid?.(x,x+.68,-16,guard.incline(x,end),z,end,guard)
   }
 }
 for(const x of [-5.56,5.18])solid?.(x,x+.38,-16,11,112,132,{safety:true})
 solid?.(-5,5,-15,2.6,132,163.27,step)
 solid?.(-6.41,-4.87,-13,18,132,163.03)
 if(stationEnd)solid?.(4.87,6.41,stationLintel,18,132,135.6)
 solid?.(4.87,6.41,-13,18,stationEnd?135.6:132,163.03)
 solid?.(-4.87,4.87,9.75,stationEnd?12:19,124,163.04)
 if(!k)return
 const {slab,spur,beam,face,line,group}=k
 group('lensEntry')
 slab(-4.51,4.51,-15,-5.45,112,132,sand,'wall')
 for(let j=0;j<40;j++){
   const z=112+j*.5,h=-5.4+.2*(j+1)
   slab(-4.5,4.5,-5.46,h,z,z+.5,j%3?sand:ivory,'floor')
   for(const x of [-3.57,3.36])slab(x,x+.21,h-.16,h+.01,z-.009,z+.48,j%8<2?red:ash,'wall')
   if(j%5===4)slab(-4.37,4.37,h-.074,h,z-.018,z,shade,'iron')
 }
 for(const d of [-1,1]){
   const passage=stationEnd&&d>0
   const r=center-wallEnd,top=3.96-(133-wallEnd)*8.42/21
   spur(0,.69,[[112,-16],[112,-4.46],[r,top],[r,-16]],ivory,'shell',.86,4.84*d)
   beam([d*4.84,-4.31,112],[d*4.84,3.97-(132.7-railEnd)*.4,railEnd],.16,ash)
   // Entrance cheeks splay into the water and tuck under the projecting belt.
   const x=d*7.34
   const cheek=passage?[[92,7.12],[92,-16]]:[[89,6.9],[86,-16]]
   spur(0,4.34,[[112.4,-16],[112.4,-6.5],[101.27,7.84],...cheek],sand,'shell',.72,x)
   spur(0,4.65,[[111.97,-6.07],[101.44,7.89],[100.89,7.84],[110.94,-6.36]],ivory,'shell',.7,x)
   spur(0,1.24,[[110.6,-4.23],[109.01,-2.12],[108.79,-2.22],[110.45,-4.38]],red,'shell',.92,x)
 }
 // Light in the outer stairwell falls through a horizontal split.
 slab(-6.3,6.3,10,11.42,123,163.08,ash,'wall')
 slab(-5.04,5.04,-15,2.6,132,162.56,0xc4b9a9,'floor')
 // A recessed metal threshold meets the curved lip of the concourse.
 slab(-5.04,5.04,-15,2.584,162.56,163.07,iron,'iron')
 for(const x of [-6.5,5.02]){
   const passage=stationEnd&&x>0
   if(passage){
     slab(x,x+1.48,-13,12.05,130.6,132,ash,'wall')
     slab(x,x+1.48,stationLintel,12.05,132,135.6,ash,'wall')
   }
   slab(x,x+1.48,-13,12.05,passage?135.6:130.6,162.94,ash,'wall')
   const s=x<0?-1:1
   slab(s*4.97-.063,s*4.97+.063,4.89,5.72,passage?135.6:131.7,163.01,teal)
   for(const y of [3.02,3.39,7.31])beam([s*4.82,y,passage?jambZ+pierPitch:131.72],[s*4.82,y,162.85],.091,y===7.31?rust:iron)
   for(let j=0;j<8;j++){
     const z=jambZ+j*pierPitch
     slab(s*4.97-.22,s*4.97+.22,2.6,10,z-.29,z+.29,sand)
     beam([s*4.79,7.85,z],[s*2.88,10.01,z],.37,ivory,'shell')
     slab(s*4.74-.035,s*4.74+.035,3.5,4.44,z-.073,z+.073,stationEnd?iron:light,stationEnd?'iron':'lamp')
     if(s>0)continue
     slab(-4.95,4.95,9.74,10,z-.31,z+.31,shade)
     const broken=stationEnd||j===2||j===5
     slab(-2.38,2.38,9.71,9.74,z-.12,z+.12,broken?iron:light,broken?'iron':'lamp')
     for(const a of [-3.53,3.32])slab(a,a+.21,2.6,2.62,z,z+2.59,j%3?rust:gold,'wall')
   }
 }
 for(const x of [-4.5,4.5])for(const y of [8.07,8.42,8.77]){
   line([[x,y,132.5],[x*.88,y-.39,138],[x,y,143.7]],.077,ink)
 }
 // The grand portal has press glazing over the opening.
 group('bowlGate')
 slab(-6.4,6.4,10,18.36,147,162.35,sand)
 slab(-6.38,6.38,9.64,10.75,162.35,163.64,ash)
 slab(-5.41,5.41,10.41,11.51,163.64,163.87,red)
 slab(-5.98,5.98,11.46,15.68,162.35,163.09,ink,'wall')
 for(let j=-5;j<5;j++){
   const x=j*1.164
   face([[x,11.67,163.14],[x+1.08,11.67,163.14],[x+1.08,15.53,164.12],[x,15.53,164.12]],j%3?0x345064:0x213744,'iron')
   beam([x,11.53,163.13],[x,15.55,164.1],.067,iron)
 }
 slab(-6.6,6.6,15.52,16.18,162.18,164.88,ivory)
 for(const d of [-1,1]){
   const x=5.7*d
   slab(x-.88,x+.88,2.6,16.16,162.45,163.5,sand)
   slab(x-.53,x+.53,3.67,9.69,163.5,163.59,iron,'wall')
   slab(x-.19,x+.19,5.22,8.37,163.59,163.63,light,'lamp')
 }
 ivy.push([4.14,16.18,164.9,2.17,3.68,'x',0,1])
}

// Gravity streaks, spalled laitance and hairline fractures follow the
// actual inclined faces. A little concentrated damage at the high joints
// reads at approach distance, before the concrete's grain resolves.
function patina(k,surface,rnd,cracked){
 const {face,mul}=k
 const paint=(color,points)=>face(points.map(([u,v])=>surface(u,v)),color,'wall')
 const fleck=(x,y,w,h,c)=>paint(c,[[x-w,y],[x+w,y-h*.37],[x+w*.63,y+h],[x-w*.19,y+h*.7]])
 const wash=rnd()*.68+.08
 for(let i=0;i<7;i++){
   const u=i===0?.014:i===1?.986:wash+rnd()*.19
   const d=.065+rnd()**2*.64,w=.002+rnd()*.012
   const c=mul(i%3?0xa6724d:0x736252,.81+rnd()*.57)
   paint(c,[[u-w,.004],[u+w,.004],[u+w*.57,d*.31],[u+w*.2,d],[u-w*.63,d*.27]])
   fleck(u-w,d*.24,w*.81,.011,c)
 }
 for(let j=0;j<8;j++){
   const x=wash+rnd()*.19,y=.04+rnd()**1.7*.32
   fleck(x,y,.004+rnd()*.024,.002+rnd()*.014,j%3?0x958371:shade)
 }
 if(!cracked)return
 let x=.31+rnd()*.33,y=.99
 for(let j=0;j<11;j++){
   const u=max(.03,min(.95,x+rnd()*.158-.079)),v=y-.014-rnd()*.054
   const w=.008-j*.00061
   paint(0x463a31,[[x+w,y],[x-w,y],[u-w,v],[u+w,v]])
   if(j===2||j===6){
     const q=j===2?.165:-.12
     const points=[[x,y-.007],[x+q,y-.052],[x,y+.009]]
     paint(0x574537,q<0?points.reverse():points)
     fleck(x,y,.026,.012,shade)
   }
   x=u;y=v
 }
}

// The skin is a folded annular section. Its entire underside rests on
// swept V-bents, leaving open seawater between the feet at high tide.
function shell(k,rnd){
 const {rim,band,spur,mul,beam,face,group}=k
 group('lensHull')
 let state=6233
 const wind=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<128;i++){
   const a=i*arc,b=a+arc
   const tone=mul(ivory,.83+.18*rnd())
   const entry=gateSector(i)
   if(!entry){
     rim(a,b,67,-8.3,79,-7.3,iron,'wall')
     rim(a,b,79,-7.3,94,4.87,ash)
     rim(a,b,94,4.87,103.2,8.94,sand)
     rim(a,b,103.2,8.94,103.52,10.48,tone)
   }else{
     rim(a,b,92,9.91,103.52,10.48,ash,'wall')
   }
   if(i%3===0&&!entry&&i!==3)spur(a,.71,[[79,-7.3],[94,4.87],[103.2,8.94],[103.2,8.5],[94,4.26],[79,-8.1]],shade,'wall')
   // Continuous recessed observation slit with opaque broken panes.
   const stationBay=i<4||i>=125
   const cut=stationBay?.56:0
   rim(a,b,103.52,10.48,102.45,10.48,iron)
   rim(a,b,102.45,10.48,102.52,12.58-cut,ink,'wall')
   for(let j=0;j<3;j++){
     const f=a+arc*(j+.054)/3,g=a+arc*(j+.955)/3
     const color=mul(0x284857,.55+rnd()*.65)
     if(rnd()<.54){
       rim(f,g,102.61,10.48,102.61,12.51-cut,color,'iron')
       const q=[pt(f,102.63,10.48),pt(f+arc*.046,102.63,10.48),pt(g,102.63,12.51-cut),pt(g-arc*.046,102.63,12.51-cut)]
       face(q.reverse(),0x385760,'iron')
     }else{
       const h=10.68+rnd()*(1-cut)
       face([pt(f,102.61,12.56-cut),pt(g,102.61,12.56-cut),pt(g,102.61,h+.45),pt((f+g)*.5,102.61,h),pt(f,102.61,h+.87)],color,'iron')
       beam(pt(f,102.64,h+.87),pt((f+g)*.5,102.64,h),.039,0x8b9991)
     }
   }
   if(stationBay||i===4)continue // includes the livery return
   rim(a,b,102.45,12.55,104,12.55,shade)
   if(breach(i)){
     rim(a,b,104,12.55,102.94,14.55,ash)
     rim(a,b,102.94,14.55,91,terrace,ash,'wall')
     rim(a,b,91,terrace,86,terrace,sand,'floor')
   }else{
     if(railSetback(a,12.55)||railSetback(b,12.55)){
       const r=104-5*(skirtTop-12.55)/9.45
       rim(a,b,104,12.55,r,skirtTop,tone)
       rim(a,b,r,skirtTop,99,22,tone)
     }else rim(a,b,104,12.55,99,22,tone)
     if(cos(a)>.28)patina(k,(u,v)=>pt(a+u*arc,99.10+5*v,22-9.45*v),wind,wind()<.32)
     rim(a,b,99,22,96.12,22,ivory,'floor')
     rim(a,b,96.12,22,86,22,0xccbeab,'floor')
     if(i%4===2)spur(a,.48,[[103.64,9.21],[104.29,12.55],[99.25,22.05],[98.64,22.05],[103.58,12.55],[102.2,10.43],[103,9.1]],mul(ash,.86))
   }
   if(i%2===0){
     // Recessed inspection plates lie flush with the battered slope.
     const hatch=(lo,hi,t,T,offset,c)=>{
       const p=(u,v)=>pt(a+arc*u,104-v*5+offset,12.55+9.45*v)
       face([p(lo,t),p(lo,T),p(hi,T),p(hi,t)],c,'wall')
     }
     hatch(.28,.57,.181,.32,.033,iron)
     hatch(.313,.54,.197,.303,.062,ash)
   }
 }
 // Diagonal livery follows each facet at constant stand-off, including
 // the wrap over the top edge. Keep S-curved chips in the painted ends.
 for(const groupStart of [-10,36,74,88]){
   for(let j=0;j<3;j++){
     const u=groupStart+j*.95
     const to=(t,v)=>{
       const a=(u+t*.743+v*.51)*arc
       return pt(a,104.065-v*5,12.564+v*9.43)
     }
     for(let n=0;n<13;n++){
       const t=n/13,s=(n+1)/13
       const lo=rnd()>.86?rnd()*.08:0,hi=rnd()>.79?1-rnd()*.07:1
       face([to(t,lo),to(t,hi),to(s,hi),to(s,lo)],mul(0xdc3f2b,.90+.12*rnd()),'shell')
     }
     rim((u+.51)*arc,(u+1.251)*arc,99,22.03,96.22,22.03,red)
   }
 }
 group('lensPiers')
 for(let j=0;j<8;j++){
   const a=(j+.5)*tau/8
   const bearing=[[62,-16],[71,-16],[79,-7.45],[95,5.17],[91,6.56],[73,-2.8],[65,-7.74]]
   spur(a,13.7,bearing,ash,'wall')
   const profile=[[85,-16],[95,-16],[96,-13.4],[88.33,-5.05],[88.71,-3.14],[96.03,5.88],[84.11,1.5],[77.67,-7.43]]
   spur(a,17.5,profile,sand)
   const left=[[93,-16],[102,-16],[94.17,4.94],[90.76,4.49],[84.04,-1.26],[91.7,-7.2]]
   for(const d of [-1,1]){
     spur(a,4.68,left,ivory,'shell',.66,d*9.5)
     spur(a,.36,[[96,-16],[99,-16],[92.75,3.5],[91.61,2.47]],ash,'wall',.9,d*11.89)
   }
   spur(a,6.6,[[96,-16],[97,-16],[89.4,-4.38],[97,5.64],[96.7,5.31],[86,-4.23]],iron,'wall')
 }
 // Paired fins frame both sea entrances, matching the stair cheeks.
 gateFins(k,wind,true)
 gateFins(southTools(k),wind)
 // Sea-facing shade pockets beneath the concrete drum.
 for(let i=0;i<64;i++){
   const a=i*2*arc
   if(!gateSector(2*i))rim(a,a+2*arc,63,-16,69,-7.6,0x33444a,'wall')
   if(i%4===0)beam(pt(a,67,-14.8),pt(a,70,-7.9),.53,iron,'wall')
 }
}

function gateFins(k,wind,stationEnd=false){
 const {spur,face,mul}=k
 for(const d of [-1,1]){
   const cut=stationEnd&&d>0
   spur(0,5.2,[[101.44,7.57],[100.07,10.54],[92,10.37],[cut?92:90,4.44]],sand,'wall',.68,d*7.5)
   spur(0,5.55,[[101.68,7.72],[101.68,8.32],[95,8.32],[95,7.72]],ash,'wall',.8,d*7.51)
   spur(0,4.38,[[111.6,-16],[115.8,-16],[112.8,-9.4],[108.9,-3.25],[99.99,7.6],[96.16,5.8],[99.7,-3.79],[105.86,-6.5]],ivory,'shell',.68,d*17.54)
   spur(0,cut?6.25:10.71,[[108.3,-16],[110.6,-11.5],[102.24,2.65],[95.6,6.32],[78,-9.8],[79,-16]],ash,'wall',.84,cut?15.125:d*12.98)
   spur(0,2.62,[[112,-16],[109.9,-7.82],[100.8,5.73],[101.55,6.27],[111.4,-7.13],[115,-16]],sand,'shell',.78,d*14.12)
   const weather=(x,w,r,h,R,H)=>{
     const panel=(u,v)=>[x*d+w*(u-.5),h+(H-h)*v,center-r-(R-r)*v-.037]
     patina(k,panel,wind,true)
     if(H>-11)return
     // The uneven dark watermark follows this fin into the surf.
     for(let j=0;j<10;j++){
       const l=j/10,t=l+.1,m=(l+t)*.5
       const v=(-12.21+wind()*.95-h)/(H-h)
       face([panel(l,v+.045),panel(m,v),panel(t,v+.025),panel(t,1),panel(l,1)],mul(0x586650,.79+.31*wind()),'wall')
     }
   }
   weather(7.34,4.65,101.44,7.89,111.97,-6.07)
   weather(17.54,4.38,99.99,7.6,108.9,-3.25)
   weather(17.54,4.38,108.9,-3.25,112.8,-9.4)
   weather(17.54,4.38,112.8,-9.4,115.8,-16)
   weather(14.12,2.62,101.55,6.27,111.4,-7.13)
   weather(14.12,2.62,111.4,-7.13,115,-16)
 }
}

// Swathes of salt grass punctuate the worn rim.
function crown(k,rnd){
 const {face,group}=k
 group('lensCrown')
 const palette=[0xccad47,0x9d963b,0xe3bf4b,0x73843a]
 const both=(points,c)=>face(points,c,'iron',[[0,1,2],[2,1,0]])
 for(let i=0;i<70;i++){
   const a=rnd()*tau,R=i%3?98.6:86.5
   if(abs(cos(a+.035))<.15)continue
   for(let j=0;j<40;j++){
     const t=a+rnd()*.079,r=R+rnd()*1.21-.61,h=.32+rnd()*.85
     const u=pt(t,r,21.96)
     both([u,pt(t+.0038,r,21.98),[u[0]-.92*h,22+h,u[2]+.38*h]],palette[j%4])
   }
 }
}

// Salt ivy hangs in lobed sprays. A single cutout atlas follows the actual
// slope of the fascia, curls across the lip and breaks free below the glass.
function rimIvy(scene){
 let state=713
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=768
 const c=canvas.getContext('2d')
 const palette=[
   ['#22361d','#476122','#617735','#9dae4a'],
   ['#39481d','#718625','#92ab31','#d7ca44'],
   ['#565121','#8b9824','#b6b32f','#ece06c'],
   ['#39441a','#49602a','#65852c','#b3c945']
 ]
 function blade(x,y,tilt,w,tone){
   const [edge,dark,light,vein]=palette[tone]
   c.save();c.translate(x,y);c.rotate(tilt);c.scale(w,w)
   function path(color,...points){
     c.beginPath()
     for(const [a,b] of points)c.lineTo(a,b)
     c.closePath();c.fillStyle=color;c.fill()
   }
   const base=[[0,.04],[-.24,-.03],[-.49,.08],[-.44,.25],[-.61,.52],[-.27,.45],[-.22,.65],[.04,1],[.26,.59],[.25,.44],[.59,.49],[.45,.23],[.48,.09],[.22,-.03]]
   path(edge,...base)
   c.scale(.92,.94)
   path(dark,...base)
   path(light,[0,.04],...base.slice(1,8))
   path(vein,[-.035,.02],[.02,.02],[.12,.16],[.44,.40],[.02,.21],[.03,.88],[-.06,.24],[-.42,.4],[-.04,.15])
   c.restore()
 }
 for(let j=0;j<4;j++){
   const stem=t=>128+256*j+sin(t*.016+j)*16+sin(t*.033)*7
   function line(x,y,X,Y,width,col){
     c.strokeStyle=col;c.lineWidth=width;c.beginPath()
     c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
   }
   for(let y=0;y<709;y+=7)line(stem(y),y,stem(y+7),y+7,6-y*.005,'#524020')
   for(let y=707,i=0;y>18;y-=20+20*rnd(),i++){
     const d=i%2?-1:1,x=stem(y),w=(44+24*rnd())*(1-y*.00052)
     const x2=x+d*(8+17*rnd()),y2=y+6+rnd()*14
     line(x,y,x2,y2,3,'#696127')
     blade(x2,y2,-d*(.29+rnd()*.87),w,i%5===0?j:Math.floor(rnd()*4))
     if(rnd()<.5)blade(x,y,.16*d,w*.86,i%3)
   }
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const points=[],uv=[],indices=[]
 function spray(a,size,length,kind){
   const outer=kind===0,r=outer?99:kind===1?77:86
   const y=kind===1?23.39:22,d=outer?1:-1
   const terminal=kind===3||outer&&a>-.22&&a<.19
   const count=Math.ceil(size*(terminal?6.35:3.8))
   for(let j=0;j<count;j++){
     const t=a+(j+.33*rnd()-.5*count)*size/(count*r)
     const drop=length*(j===1?1:.22+.68*rnd())
     const lift=.13+.24*rnd(),offset=.04+.17*rnd()
     const width=(.61+.55*rnd())*(terminal?1.32:1),u=.25*Math.floor(4*rnd())
     const pieces=Math.ceil(drop/3.7)
     for(let k=0;k<pieces;k++){
       const h=k*drop/pieces-lift,H=(k+1)*drop/pieces
       const n=Math.ceil((H-h)/.71)
       const start=points.length/3
       for(let i=0;i<=n;i++){
         const f=i/n,m=h+(H-h)*f
         const slope=outer?min(5,m*5/9.45):kind===1?0:min(.56,m*.78)
         const rim=m<0?r-d*.23:r+d*(slope+offset+.12*sin(m*1.34+j)**2)
         const w=width*(1-.36*f)/r*.5
         const a=t+sin(j+m*1.8)*.0016
         for(const s of [-1,1]){
           // Along the angled gate cheek the creepers follow a plane
           // rather than the annular fascia above the boarding platform.
           const q=kind===3?[a*r+s*w*r,8.29-m,122.29-.754*m-offset]:radial(a+s*w,rim+s*.081*sin(j),y-m)
           if(outer)q[2]+=railSetback(a+s*w,max(10.48,y-m))
           points.push(...q)
           uv.push(u+.125+s*.124,.999-.998*f)
         }
         if(i){
           const q=start+2*(i-1)
           indices.push(q,q+1,q+2,q+2,q+1,q+3)
         }
       }
     }
   }
 }
 for(const a of [-.83,-.56,-.28,.2,.48,.64,.96,1.79,2.47,4.39])spray(a,3.6+rnd()*2.3,7+rnd()*8,0)
 for(const [a,w,h] of [[-.177,3.9,12.4],[-.15,2.32,9.44],[-.128,2.3,4.7],[-.037,1.6,2.7],[.011,3.2,4.22],[.087,1.44,2.4],[.157,3.1,8.4]])
   spray(a,w,h,0)
 spray(-7.37/86,3.11,7.09,3)
 spray(-8.91/86,1.52,5.65,3)
 for(const i of [5,6,23,26,37,49,57,58,69,78,90,103,121])spray((i+.5)*arc,3.43,2.6+rnd()*1.48,1)
 for(const i of [3,7,19,28,29,35,41,62,68,83,91,93,99,106,124])spray((i+.5)*arc,2+rnd()*1.28,2+rnd()*2.83,2)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map,alphaTest:.43,side:T.DoubleSide}))
 mesh.name='Tide Lens · salt ivy'
 mesh.matrixAutoUpdate=false;mesh.receiveShadow=true
 scene.add(mesh)
 return mesh
}


