import {boothWindows} from './tap-windows.js'
import {tapLadder} from './tap-plan.js'
import {spall} from './spall.js'
import {tapLitter} from './tap-litter.js'

const steel=0x333a40,lip=0x66727a,deep=0x1b252c,paint=0xebaa34,oxide=0x9f512e
const stone=0xb4aa9b,ivory=0xd9d3be,blue=0x285566
const {sin,cos,PI}=Math

// The lower room is tucked between the wheel gallery and the through
// passage. The wider upper shell cantilevers over that passage as before.
export function pumpHouse(solid,k,block,scene){
 k?.group('tapBay')
 block(-32.35,-24,-14,7.68,-207,-189,stone)
 block(-32.35,-32,7.68,11.15,-207,-189,stone)
 block(-44,-32,11.15,24.65,-207,-189,stone)
 block(-32,-24,23.56,24.65,-207,-189,stone)
 block(-32,-24,7.68,23.56,-189.43,-189,stone)
 // Leave a single clear opening in the return wall under the louvers.
 block(-32,-27.03,9,18.18,-207,-206.55,stone)
 block(-24.61,-24,9,12.28,-207,-206.55,stone)
 block(-27.03,-24,12.28,18.18,-207,-206.55,stone)
 block(-32,-29.44,18.18,23.56,-207,-206.55,stone)
 block(-26.93,-24,18.18,23.56,-207,-206.55,stone)
 block(-29.44,-26.93,22.87,23.56,-207,-206.55,stone)
 block(-24,-21.89,9,9.15,-207,-189,stone)

 // Recessed water main. Mesh covers bridge the slots alongside the pipe.
 const deck=(l,r,n,s,h=9)=>block(l,r,7.68,h,n,s,0x828384,'floor',{step:true})
 deck(-32,-24,-207,-202.5)
 deck(-32,-24,-194.5,-189.43)
 deck(-32,-31.65,-202.5,-194.5)
 deck(-29.62,-24,-202.5,-194.5)
 solid?.(-31.65,-29.62,7.68,8.73,-202.5,-194.5,{step:true})
 tapLitter(solid,k)
 // Flush open hatch. The ladder is on the room side of the wall, and
 // the last step lands on the solid continuation of the floor.
 const {x,z,base,top}=tapLadder
 const floor=(l,r,n,s)=>block(l,r,18.18,top,n,s,0x484647,'iron')
 k?.group('tapCabin')
 floor(-29.69,-18.61,-214.04,-207)
 floor(-29.69,-26.7,-207,z-.18)
 floor(-29.69,x-.79,z-.18,-204.86)
 floor(x+.79,-26.7,z-.18,-204.86)
 floor(x-.79,x+.79,z+1.18,-204.86)
 block(-29.69,-29.44,top,22.87,-214.04,-204.86,stone)
 block(-26.93,-26.7,top,22.87,-206.55,-204.86,stone)
 block(-29.44,-26.93,top,22.87,-205.09,-204.86,stone)
 block(-24,-18.37,top,22.87,-207.22,-207,stone)
 block(-29.69,-26.7,22.87,23.16,-206.55,-204.86,stone)
 block(-30.03,-18.43,22.87,23.82,-214.28,-206.85,ivory)
 block(-29.44,-18.61,top,19.54,-214.04,-213.77,ivory)
 block(-18.92,-18.61,top,19.54,-213.77,-207.22,ivory)
 boothWindows(solid,k,scene)
 solid?.(x-.5,x+.5,base,top,z-.08,z+.05,{cameraPass:true})
 // The service rail keeps the drive and handwheel out of the aisle.
 solid?.(-28.85,-28.73,9,10.09,-201.49,-195.51,{cameraPass:true})
 for(const side of [-1,1]){
   const v=-198.5+side*2.94
   solid?.(-28.79,-23.98,9,10.09,v-.055,v+.055,{cameraPass:true})
 }
 if(!k)return
 cabin(k)
 k.group('tapBay')
 serviceWall(k)
 pipeGallery(k)
 returnWall(k)
}

function cabin({slab,beam,line,face}){
 const {x,z,top}=tapLadder
 const panel=(...args)=>slab(...args,'prop')
 const metal=0x475159
 hatchFracture(face)
 panel(-29.44,-26.93,top,top+.135,-205.18,-205.09,steel)
 for(let i=0;i<3;i++){
   const u=-29.26+i*.126
   line([[u,top,-205.21],[u,21.45-i*.143,-205.21],[u+.19,21.65-i*.143,-205.21],
     [-26.93,21.65-i*.143,-205.21]],.044,i===2?oxide:deep,'prop',7)
 }
 for(const y of [18.92,19.98,20.87])panel(-29.39,-28.9,y,y+.064,-205.27,-205.09,lip)
 for(const u of [-28.66,-27.26])panel(u,u+.059,21.24,21.75,-205.27,-205.09,lip)
 panel(-29.43,-29.38,top,top+.125,-213.77,-205.14,steel)
 panel(-29.4,-18.83,top,top+.125,-213.8,-213.71,steel)
 for(const a of [-.79,.79])panel(x+a-.05,x+a+.05,top,top+.025,z-.23,z+1.23,metal)
 for(const t of [z-.18,z+1.18])panel(x-.74,x+.74,top,top+.025,t-.05,t+.05,metal)
 for(const a of [-.79,.79])for(const b of [-.18,.5,1.18])
   beam([x+a,top+.023,z+b],[x+a,top+.037,z+b],.028,lip,'prop',6,true)
 // A recessed panel over the console and a smaller one above the shaft.
 for(const [u,v,w,d] of [[-22.8,-211.56,1.51,.5],[x,z+.46,.56,.38]]){
   panel(u-w,u+w,22.74,22.87,v-d,v+d,deep)
   panel(u-w+.055,u+w-.055,22.732,22.74,v-d+.055,v+d-.055,oxide)
   slab(u-w+.093,u+w-.093,22.723,22.735,v-d+.087,v+d-.087,0xffdb8b,'lamp')
 }
 for(let j=0;j<4;j++){
   const u=-28.37+j*2.74
   panel(u-.031,u+.031,22.833,22.87,-213.9,-207,steel)
 }
 panel(-29.5,-18.65,19.54,19.61,-214.14,-213.68,metal)
 panel(-19.02,-18.52,19.54,19.61,-213.68,-207,metal)
}

function serviceWall({slab,beam,line,face}){
 const {x,z,base,top}=tapLadder
 const panel=(l,r,b,t,c,d=-206.48)=>slab(l,r,b,t,-206.55,d,c,'prop')
 panel(-29.55,-27.34,9,18.18,0x204351)
 for(const i of [-1,1]){
   const u=x+i*.455
   slab(u-.052,u+.052,base,top-.07,z-.062,z+.062,paint,'prop')
   for(let j=0;j<6;j++){
     const h=base+.32+1.73*j
     slab(u-.08,u+.08,h-.063,h+.063,-206.48,z-.05,steel,'prop')
     beam([u,h,z+.061],[u,h,z+.084],.036,lip,'prop',6,true)
     const a=h+.27+.25*sin(11*j+i),w=.028+.018*cos(23*j-i)
     const chip=(d,b)=>[u+i*(.052-d),a+b,z+.063]
     face([chip(0,0),chip(w,.035),chip(w*.6,.06),chip(0,.065+2*w)],j%2?oxide:lip,'prop',
       [[0,1,2],[0,2,3],[2,1,0],[3,2,0]])
   }
 }
 for(let j=1;base+j*.37<top-.11;j++){
   const h=base+j*.37
   slab(x-.425,x+.425,h-.031,h+.032,z-.047,z+.047,0x9e8660,'prop')
   slab(x-.29,x+.31,h-.023,h+.035,z+.04,z+.052,0xadac9f,'prop')
   for(let i=-3;i<=3;i++){
     const u=x+i*.084
     beam([u-.022,h-.016,z+.055],[u+.012,h+.025,z+.055],.008,steel,'prop')
   }
 }
 // Three porcelain meters, fuse handles, and a bent conduit run. The
 // switches sit outside the swing of the door and the climbing volume.
 panel(-31.9,-29.78,9.76,11.63,deep,-206.39)
 for(let j=0;j<3;j++){
   const u=-31.51+j*.668,h=11.22
   for(const [r,d,c] of [[.254,.044,lip],[.227,.067,deep],[.199,.072,ivory]])
     beam([u,h,-206.4],[u,h,-206.39+d],r,c,'prop',18,true)
   for(let m=-3;m<=3;m++){
     const a=m*.59
     const point=r=>[u+r*sin(a),h+r*cos(a),-206.312]
     beam(point(.14),point(.182),.009,steel,'prop')
   }
   const a=j*.81-.65
   beam([u,h,-206.31],[u+.15*sin(a),h+.15*cos(a),-206.31],.014,oxide,'prop')
   beam([u,h,-206.315],[u,h,-206.295],.024,deep,'prop',8,true)
   panel(u-.22,u+.22,9.94,10.78,steel,-206.28)
   panel(u-.081,u+.081,10.12,10.62,deep,-206.267)
   panel(u-.122,u+.122,10.27+j*.081,10.39+j*.081,j===2?oxide:lip,-206.19)
   line([[u,9.79,-206.45],[u,9.37,-206.45],[u+.12,9.25,-206.45],[u+.12,9.02,-206.45]],.039,steel,'prop',7)
 }
 for(let i=0;i<4;i++){
   const u=-30.92+i*.163,y=13.56-i*.18,v=-29.43+i*.146
   line([[u,11.62,-206.432],[u,y,-206.432],[u+.09,y+.18,-206.432],[u+.27,y+.27,-206.432],
     [v-.21,y+.27,-206.432],[v-.06,y+.34,-206.432],[v,y+.49,-206.432],[v,18.18,-206.432]],.059,i===3?oxide:deep,'prop',7)
 }
 for(const h of [14.31,16.84,17.84])panel(-29.56,-28.91,h,h+.085,lip,-206.35)
 panel(-31.4,-30.31,12.2,12.49,steel,-206.23)
 slab(-31.32,-30.39,12.25,12.425,-206.23,-206.2,0xffca72,'lit')
 for(const h of [11.98,12.83])panel(-31.07,-30.26,h,h+.062,lip,-206.346)
 // Riveted beam along the outer edge of the low ceiling above the ladder.
 for(const u of [-29.53,-26.79])slab(u-.063,u+.063,17.94,18.18,-206.53,-204.78,steel,'prop')
 slab(-29.59,-26.72,17.91,18.18,-204.97,-204.76,steel,'prop')
}

// Single manual shutoff on the sloping drive foundation. The spindle
// points into the service aisle, stopping short of the safety rail.
function driveValve(beam,line,z){
 const y=11.17,x=-28.62
 const axis=(a,b,r,c,n=12)=>beam([a,y,z],[b,y,z],r,c,'prop',n,true)
 axis(-28.06,-28.24,.257,steel,10)
 axis(-28.235,-28.26,.183,oxide)
 axis(-28.252,-28.37,.119,0xac7339,8)
 axis(-28.37,-28.417,.137,0xc19253,8)
 axis(-28.417,x,.057,steel)
 axis(x+.056,x-.041,.096,paint,10)
 axis(x-.04,x-.088,.059,lip,6)
 const radial=(a,r,u)=>[u,y+cos(a)*r,z+sin(a)*r]
 const ring=[]
 for(let i=0;i<=24;i++){
   const a=i*PI/12+.23
   ring.push(radial(a,.356,x))
   if(i===24)break
   if(i%6===0)beam([x,y,z],ring[i],.03,paint,'prop',6)
   if(i%4===0)beam(radial(a,.209,-28.238),radial(a,.209,-28.274),.03,lip,'prop',6,true)
 }
 line(ring,.042,paint,'prop',8)
 for(const i of [3,13,18])beam(ring[i],ring[i+1],.043,i===3?lip:oxide,'prop',8)
}

// The fissure has a pale sunward lip and exposed stone around the impact.
function hatchFracture(face){
 const spot=(u,v,d)=>[-26.93-u,18.45+v,-205.09-d]
 function split(points,width,depth){
   const pts=points.map(([u,v],j)=>{
     const [x,y]=points[Math.max(j-1,0)],[X,Y]=points[Math.min(j+1,points.length-1)]
     const w=width*(.18+.76*sin(PI*j/(points.length-1)))*(1+.32*sin(7.54*j))/Math.hypot(X-x,Y-y)
     return f=>spot(u+f*w*(Y-y),v-f*w*(X-x),depth)
   })
   for(let i=1;i<pts.length;i++){
     const a=pts[i-1],b=pts[i]
     face([a(-1),a(1),b(1),b(-1)],0x302628,'prop')
     face([a(1),a(1.52),b(1.52),b(1)],0xd8bc99,'prop')
   }
 }
 split([[.17,2.81],[.43,2.69],[.76,2.37],[.74,2.19],[.92,2.01],[.97,1.82],
   [1.28,1.54],[1.19,1.39],[1.34,1.21],[1.59,1.12],[1.57,.83],[1.68,.76],
   [1.69,.52],[1.97,.33],[2.05,.12]],.028,.006)
 split([[1.27,1.54],[1.54,1.67],[1.74,1.89],[1.86,1.84],[2.15,2.08],[2.4,2.11]],.016,.008)
 split([[1.34,1.21],[1.08,1.04],[.94,1.06],[.81,.84],[.57,.76],[.39,.44]],.013,.009)
 split([[1.57,.83],[1.3,.69],[1.29,.49],[1.12,.3]],.009,.01)
 split([[.74,2.19],[.47,2.1],[.44,1.95],[.18,1.74],[.01,1.73]],.009,.01)
 const pit=(i,k)=>{
   const a=i*PI/9,r=k*(.8+.25*sin(i*8.3)+.12*cos(i*4.53))
   return spot(1.25+.124*r*cos(a),1.46+.16*r*sin(a),.013)
 }
 for(let j=0;j<18;j++){
   face([pit(j,1),pit(j+1,1),pit(j+1,.74),pit(j,.74)],j<=9?0x503e30:0xd7bc95,'prop')
   face([pit(j,.74),pit(j+1,.74),spot(1.25,1.46,.014)],j%4?0x615148:0x917258,'prop')
 }
}

function pipeGallery({beam,slab,line}){
 const mid=-198.5
 const along=(x,h,z1,z2,r,c,n=14)=>beam([x,h,z1],[x,h,z2],r,c,'prop',n,true)
 const box=(...args)=>slab(...args,'prop')
 const u=-30.635
 along(u,8.21,-202.5,-194.5,.57,blue,18)
 for(const [l,r] of [[-31.65,u-.43],[u+.43,-29.62]]){
   for(const a of [l,(l+r)/2,r])box(a-.019,a+.019,8.6,8.73,-202.5,-194.5,steel)
   for(let j=0;j<64;j++){
     const v=-202.5+j*.125
     box(l,r,8.665,8.728,v,v+.043,j%8===0?oxide:lip)
   }
 }
 for(const v of [-202.48,-194.68])box(-31.65,-29.62,8.63,8.81,v,v+.16,steel)
 for(const s of [-1,1]){
   const z=mid+s*1.97
   along(u,8.21,z-.135,z+.135,.656,oxide,18)
   along(u,8.21,z-.085,z+.085,.675,0xc08b41,18)
   for(let i=0;i<10;i++){
     const a=i*PI/5
     along(u+.617*cos(a),8.21+.617*sin(a),z-.16,z+.16,.042,steel,6)
   }
 }
 driveValve(beam,line,mid)
 for(const v of [-31.65,-29.62])box(v-.041,v+.041,9,9.016,-202.51,-194.49,0xc2934f)
 for(const t of [-202.5,-194.5])box(-31.69,-29.58,9,9.016,t-.041,t+.041,0xc2934f)
 // The rail nearest the drive has been kinked around its repair plate.
 const rail=[[-24,-201.44],[-25.49,-201.44],[-27.12,-201.44],[-28.76,-201.44],[-28.76,-200.07],
   [-28.76,mid],[-28.76,-196.91],[-28.76,-195.56],[-27.12,-195.56],[-25.49,-195.56],[-24,-195.56]]
 const foot=(i,h)=>[rail[i][0]-(i===5?.2*h:0),9+h*(i===5?.81:1),rail[i][1]]
 for(let i=0;i<rail.length;i++){
   const [x,z]=rail[i]
   box(x-.119,x+.119,9,9.06,z-.119,z+.119,steel)
   beam(foot(i,.05),foot(i,1.09),.058,i===5?oxide:paint,'prop',6)
   if(i===5)box(x-.25,x-.098,9.65,9.95,z-.125,z+.125,lip)
   if(i===0)continue
   for(const h of [.54,1.09]){
     beam(foot(i-1,h),foot(i,h),.063,paint,'prop',6)
     const a=foot(i-1,h),b=foot(i,h),at=t=>a.map((n,j)=>n+(b[j]-n)*t)
     beam(at(.19+.045*i),at(.245+.045*i),.0645,i%2?steel:oxide,'prop',6)
   }
 }
 // Cast-iron service grilles set around the drive foundation.
 for(const z of [-201.6,-196.04])for(let j=0;j<5;j++){
   const x=-28.94+j*.967
   box(x,x+.95,9,9.018,z,z+.62,deep)
   for(let i=0;i<10;i++)box(x+.015+i*.096,x+.043+i*.096,9.018,9.032,z,z+.62,lip)
   for(const v of [z+.08,z+.3,z+.54])box(x,x+.95,9.018,9.03,v,v+.021,steel)
 }
 // A high return pipe disappears behind the casing of the hatch.
 for(let j=0;j<2;j++){
   const y=13.45+j*1.3
   along(-31.34,y,-206.55,-189.43,.435,j?blue:steel)
   for(const v of [-203.96,-198.5,-192.83]){
     along(-31.34,y,v-.12,v+.12,.509,j?oxide:lip)
     box(-32,-31.36,y-.14,y+.14,v-.105,v+.105,steel)
   }
 }
 for(const v of [-204.5,-198.5,-192.5]){
   box(-32,-24,23.11,23.56,v-.155,v+.155,steel)
   box(-32,-31.68,11.23,23.19,v-.15,v+.15,deep)
 }
}

function returnWall(k){
 const {slab,beam,line}=k
 const trim=(l,r,b,t,d,c)=>slab(l,r,b,t,-189.43-d,-189.43,c,'prop')
 // Flanges at the penetrations, with oxide washing down below each.
 for(const h of [13.45,14.75]){
   const ring=(x,y,r,d,c,n)=>beam([x,y,-189.43],[x,y,-189.43-d],r,c,'prop',n,true)
   ring(-31.34,h,.624,.14,steel,16)
   ring(-31.34,h,.49,.21,oxide,16)
   for(let i=0;i<8;i++)ring(-31.34+.55*cos(i*PI/4),h+.55*sin(i*PI/4),.051,.188,lip,6)
   for(const a of [-.36,-.19,.28])trim(-31.34+a,-31.31+a,h-.92-.35*sin(18*a+h),h,.016,0x784332)
 }
 trim(-32,-24,11.72,11.99,.019,0x964328)
 trim(-32,-24,9,9.22,.055,steel)
 trim(-29.84,-25.01,13.28,16.41,.064,deep)
 for(let i=0;i<10;i++){
   const y=13.4+.299*i
   trim(-29.77,-25.08,y,y+.135,.249,i===2?0x764531:0x475159)
 }
 for(const x of [-29.86,-27.51,-25.13])trim(x,x+.14,13.24,16.45,.276,steel)
 for(const x of [-29.83,-29.67])line([[x,13.29,-189.56],[x,12.71,-189.56],[x+.32,12.39,-189.56],
   [x+.32,9.01,-189.56]],.045,steel,'prop',7)
 for(const y of [9.48,10.77,12.09])trim(-29.6,-29.23,y,y+.075,.184,lip)
 const seam=[[-26.3,9.02],[-26.14,9.59],[-26.2,9.83],[-25.74,10.64],[-25.86,11.08],[-25.63,11.52]]
 line(seam.map(([x,y])=>[x,y,-189.445]),.018,0x4e4238,'prop',4)
 line([[-25.74,10.64,-189.445],[-25.38,10.68,-189.445],[-25,10.99,-189.445]],.012,steel,'prop',4)
 spall(k,-26.14,9.006,-189.81,.69,.28,12,.115)
}
