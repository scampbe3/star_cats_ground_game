import {spall} from '../spall.js'
import {stairFooting} from './footing.js'
import {cream,conduit,hangingCable} from './structure.js'

const shell=0xd8cbb6,steel=0x364651,rust=0x873d29,ink=0x1e2e3a

// From the underside of the loft between the first two blue beams,
// through the broken right pane to the return wall inside the landing.
function windowCables({slab,beam,face}){
 slab(28.06,28.68,19.11,19.2,-215.78,-215.42,steel,'iron')
 slab(32.16,32.5,22.85,23.63,-208.64,-208.55,steel,'iron')
 for(let j=0;j<3;j++){
   const x=28.21+j*.16,y=23.46-j*.218,r=.043+j*.009
   beam([x,19.025,-215.6],[x,19.12,-215.6],r+.018,rust,'iron',8,true)
   beam([32.33,y,-208.7],[32.33,y,-208.62],r+.027,rust,'iron',8,true)
   hangingCable(face,[x,19.06,-215.6],[32.33,y,-208.57],2.38+j*.37,r)
 }
}

export function eastWalk({solid,k,ivy,volume,deck,facade,stack,rail,flight}){
 // Entrance at the head of the public flight. An open well separates
 // the stairs from the window wall. Its lower landing leads to the bunk.
 deck(35,44,14,-230,-214.65,13.51)
 // Keep the entire elevation in the same weathered concrete batch.
 // The landing ends behind the facade so its paving never shows outside.
 stairFooting(solid,k)
 deck(32.04,44,14,-214.65,-208.55,13.51)
 volume(43.56,44,14,25.36,-230,-208.55)
 volume(35,43.56,14,19.2,-230,-229.56,steel,'wall')
 facade('z',35).door(-229.56,-214.65,14,19.2,-222,2.94)
 volume(31.6,35,14,19.2,-215.09,-214.65,steel,'wall')
 facade('z',31.6).windows(-214.65,-208.55,13.51,25.36,19.94,23.62,4,2,.56)
 const bunk=facade('x',-208.11)
 bunk.door(31.6,43.56,14,19.2,37.91,2.86,false)
 bunk.fill(31.6,43.56,19.2,25.36,steel,'wall')
 stack(43.22,-209,14,25.36)
 stack(32.41,-214.38,14,25.36)
 // Stair slot in the upper loft floor. Preserve headroom along the
 // full incline, including the two turns around the landing guard.
 flight('z',-221,-211.3,40.56,43.56,14,19.6,true)
 deck(32.04,43.56,19.6,-211.3,-208.55,19.2)
 deck(32.04,35.6,19.6,-214.65,-211.3,19.2)
 rail(35.46,-214.65,35.46,-211.16,19.6)
 rail(35.46,-211.16,40.74,-211.16,19.6)
 facade('z',38.27).windows(-222,-214.65,19.2,25.36,20.34,23.73,5,4)
 volume(38.71,43.56,19.2,25.36,-222,-221.62)
 const roost=facade('x',-214.65)
 roost.door(26.7,38.27,19.6,25.36,33.83,2.8,false)
 volume(31.6,44,25.36,25.8,-214.65,-208.55,cream)
 volume(32,35,25.8,31,-214.65,-208.55,cream)
 deck(26.7,38.27,19.6,-227.7,-214.65,19.2)
 deck(38.27,44,19.6,-227.7,-222,19.2)
 deck(35,44,19.6,-230,-227.7,19.2)
 volume(35,43.56,19.6,25.36,-230,-229.56,ink,'wall')
 volume(35,35.44,19.6,25.36,-229.56,-227.7)
 facade('x',-227.26).door(26.7,43.56,19.6,25.36,39.45,2.43,true,0x355762,shell)
 for(let j=0;j<7;j++){
   const x=38.235+j*.162,z=-227.198+j*.288
   solid?.(x-.06,x+.222,19.61,22.76,z-.06,z+.348)
 }
 volume(40.86,43.56,19.6,25.36,-229.56,-227.7,ink,'wall')
 volume(35.44,38.05,19.6,25.36,-229.56,-227.7)
 stack(42.6,-227.02,19.6,25.36)
 stack(42.18,-227.02,19.6,25.36,.11)
 facade('z',26.7).windows(-227.26,-215.09,19.6,25.36,20.79,23.62,7,6,.34)
 // A real opening between the surviving roof panels.
 volume(26.7,44,25.36,25.8,-227.7,-225)
 volume(35,44,25.36,25.8,-230,-227.7)
 volume(26.7,44,25.36,25.8,-217.5,-214.65)
 volume(26.7,28.28,25.36,25.8,-225,-217.5)
 volume(34.92,44,25.36,25.8,-225,-217.5)
 // Three walls of the projecting sleeping bay face the court. Walk in
 // either across the new gallery spur or through the stairwell below.
 deck(28.5,44,14,-208.55,-192.3,13.51)
 volume(35,44,13.51,24,-192.3,-189,steel,'wall')
 volume(43.56,44,14,21.2,-208.55,-192.3)
 volume(28.5,31.6,14,21.2,-208.55,-208.11)
 volume(28.5,44,21.2,21.65,-208.11,-192.3)
 volume(35,44,21.65,24,-208.11,-192.3,steel,'wall')
 volume(28.5,43.56,14,21.2,-192.74,-192.3)
 const west=facade('z',28.5)
 west.door(-202.33,-197.65,14,17.61,-200,2.79,true,0x6f4534)
 west.windows(-208.11,-202.33,14,17.61,15.13,16.85,3,0)
 west.windows(-197.65,-192.74,14,17.61,15.13,16.85,3,5)
 west.windows(-208.11,-192.74,17.61,21.2,17.79,20.51,9,1)
 stack(35.87,-228.92,14,19.2)
 stack(35.87,-228.53,14,19.2,.12)
 // The bench and risers fit between the two existing pipe runs, well
 // clear of the turn at the foot of the stairs.
 stack(37.46,-229.28,14,19.2)
 stack(37.82,-229.28,14,19.2,.125)
 solid?.(37.17,40.37,14,15.528,-229.56,-228,{cameraPass:true})
 solid?.(42.68,43.56,14,14.99,-215.5,-213.3,{cameraPass:true})
 stack(34.72,-217.69,13.5,19.2)
 stack(34.72,-217.22,13.5,19.2)
 stack(31.33,-209.25,13.51,25.36)
 if(!k)return
 const {face,slab,beam,line}=k
 // The downpipe ends in a shoe secured to the concrete below the window.
 slab(31.13,31.6,13.24,13.59,-209.45,-209.05,steel,'iron')
 beam([31.33,13.58,-209.25],[31.33,13.69,-209.25],.176,0x82756a,'iron',9,true)
 slab(37.17,40.37,14.79,14.96,-229.01,-228,0x887762,'wall')
 for(const x of [37.37,39.92])slab(x,x+.18,14,14.79,-228.94,-228.06,0x58605e,'iron')
 for(const y of [14.96,15.244])for(let j=0;j<4;j++){
   const x=37.31+j*.74
   slab(x,x+.69,y,y+.284,-228.91,-228.09,j%2?0x566369:0x7d7163,'wall')
   slab(x+.21,x+.48,y+.098,y+.166,-228.1,-228.06,0x342e29,'iron')
 }
 // A broken grille tipped against the wall with one end buckled out.
 const grate=(t,h)=>[42.96+t*.044+h*.53,14.049+h*.91,-215.44+t*2.07]
 for(const t of [0,1])beam(grate(t,0),grate(t,1),.059,steel,'iron',5,true)
 for(const h of [0,1])beam(grate(0,h),grate(1,h),.055,steel,'iron',5,true)
 for(let i=1;i<=5;i++){
   const h=i/6,a=grate(0,h),b=grate(.31,h),c=grate(1,h)
   b[0]-=i<4?.38-i*.07:.025
   b[1]-=i<4?.099:0
   line([a,b,c],.056,i===2?rust:0x69746f,'iron',4)
 }
 spall(k,42.32,14,-216.21,1.01,2.64,39,.345,.19)
 spall(k,41.89,14,-213.47,1.08,1.11,16,.179,.58)
 windowCables(k)
 // A screened service opening on the stair head and the old pipework
 // across the double-height return, visible from the public landing.
 slab(36.26,39.58,20.21,23.72,-208.64,-208.54,shell)
 slab(36.41,39.43,20.36,23.57,-208.72,-208.64,0x142233,'wall')
 for(let i=0;i<9;i++){
   const h=20.46+i*.34
   slab(36.51,39.33,h,h+.184,-208.83,-208.71,0x415265,'iron')
 }
 line([[35.42,14,-209.04],[35.42,23.62,-209.04],[35.64,24,-209.04],[43.57,24,-209.04]],.123,rust,'wall',8)
 for(const h of [14.56,17.2,20.03,23.18])beam([35.42,h,-209.04],[35.42,h+.155,-209.04],.163,0x82756a,'iron',8)
 // Return the pipe through the concrete before the first stair tread.
 conduit(k,[[41.11,19.2,-229.26],[41.11,16.8,-229.26],[41.73,16.26,-229.26],
   [42.97,16.26,-229.26],[43.18,16.26,-229.05],[43.18,16.26,-221.46],
   [43.4,16.26,-221.24],[43.6,16.26,-221.24]],.14,rust)
 beam([43.46,16.26,-221.24],[43.58,16.26,-221.24],.218,0x82756a,'iron',10,true)
 slab(37.97,40.92,22.87,23.07,-228.6,-228.07,ink,'iron')
 slab(37.97,40.92,20.52,20.66,-229.56,-228.99,steel,'iron')
 for(const x of [38.64,39.16,39.42,40.31])stack(x,-229.36,19.6,25.36,x===39.16?.085:.114)
 for(const x of [27.32,29.71,32.11,34.51])slab(x,x+.14,19.06,19.2,-227.7,-214.65,steel,'iron')
 for(const z of [-207.99,-203.1,-197.06,-192.96])slab(28.52,35.21,13.38,13.51,z,z+.14,steel,'iron')
 // Hanging power cable and the stubs of a lost return flight.
 for(const x of [32.19,32.44]){
   line([[x,19.9,-214.61],[x,17.74,-213.37],[x,17.01,-212.33],[x,16.83,-211.1],[x,17.42,-209.88],[x,19.61,-208.55]],.044,0x151a1e)
 }
 for(let i=0;i<4;i++){
   const z=-214.55+i*.81,X=35.6+.19+(i*19%7)*.123
   const p=[35.6,19.59,z],q=[35.6,19.59,z+.79],v=[X,19.53,z+.29],w=[X-.18,19.22,z+.46]
   face([q,p,v],shell);face([v,p,w],0x8f8574);face([w,q,v],0xb3a894)
   line([[35.55,19.4,z],[X+.15,19.33,z+.11],[X+.44,19.05,z+.16]],.032,rust)
 }
 for(const x of [36.23,39.56,42.66])slab(x,x+.12,25.22,25.36,-227.23,-208.56,steel,'iron')
 for(const z of [-228.74,-225.41,-217.38]){
   slab(35.44,38.27,19.09,19.2,z,z+.128,steel,'iron')
 }
 // Crumbling roof: a ragged lip, rusted ties and two bent cross bars.
 for(const side of [-1,1])for(let i=0;i<8;i++){
   const x=28.28+i*.83,z=side<0?-217.5:-225
   const reach=.3+((i*13+side+3)%8)*.154
   const a=[x,25.36,z],b=[x+.83,25.36,z],c=[x+.39,25.36,z+side*reach],d=[x+.44,25.76,z+side*reach*.76]
   for(const tri of [[a,b,c],[a,c,d],[c,b,d],[b,a,d]]){
     face(tri,0xb1a28d);face([...tri].reverse(),0xb1a28d)
   }
   line([[x+.12,25.56,z],[x+.15,25.56,z+side*(reach+.58)],[x+.22,25.28,z+side*(reach+.86)]],.027,rust,'iron',6)
 }
 for(const z of [-224.16,-218.39])line([[28.1,25.52,z],[31.55,25.18,z-.23],[35,25.54,z]],.041,rust)
 ivy.push([26.68,25.68,-216.38,2.04,3.37,'z',0,-1],
   [31.58,25.48,-211.3,1.72,2.07,'z',0,-1],
   [32.07,23.81,-210.72,1.53,3.34,'z',0,1],
   [34.12,25.41,-227.18,2.41,3.07,'x',0,1],
   [30.22,25.4,-225.03,1.2,1.64,'x',0,1],
   [30.87,25.41,-214.61,1.61,3.65,'x',0,1],
   [36.29,25.41,-227.18,1.49,1.81,'x',0,1],
   [38.75,23.71,-216.88,1.57,2.34,'z',0,1],
   [32.08,23.71,-213.97,1.16,2.91,'z',0,1],
   [43.13,25.31,-208.6,1.92,2.3,'x',0,-1],
   [28.45,21.64,-194.77,2.2,2.74,'z',0,-1],
   [28.45,17.57,-206.1,1.76,2.7,'z',0,-1],
   [28.97,20.68,-204.04,1.74,2.37,'z',0,1],
   [34.91,19.17,-224.63,1.84,2.28,'z',0,-1],
   [34.97,25.49,-219.43,1.5,2.8,'z',0,-1])
}
