import {deckY} from './levels.js'
import {stencil} from './signs.js'

const chalk=0xebe1ca,bone=0xfff0d8,vermilion=0xbf3927,tile=0x467477,
      steel=0x95a7a3,night=0x192931,slate=0x334850,brass=0xd49a4a,
      glow=0xffd480,signal=0xec9246
const {sin,cos,PI}=Math
// The back edge is the inside face of the existing clock wall. Flare
// the east return to clear the entire brass chapter ring and its cradle.
const clockWall=-78.52,returnZ=-71.48
// The smaller ticket window faces the first lift across the west aisle.
const hatchN=-70.35,hatchS=-66.85,sill=1.17,shutterY=2.24
const eastN=-76.905,eastS=-73.405
// Hang one shade over each third of the clear opening. Use the lens
// centres in world space for both the fittings and their light pools.
const openingL=-8.91,openingR=-.41
const jambL=-9.41,jambR=.22
export const counterLamps=Array.from({length:3},(_,i)=>({
 x:openingL+(i+.5)*(openingR-openingL)/3,y:deckY+2.64-.018,z:-64.67,broken:i===0
}))

// The counter turns tightly at the lift end and more broadly by the
// staff door. Follow the same quarter ellipses for concrete and collision.
function castCorners(block,face){
 for(const [x,z,outer,inner] of [[jambL,-64.89,-9.8,-9.48],[jambR,-64.98,1.27,.93]]){
   const sample=(t,y,inside=false)=>[x+((inside?inner:outer)-x)*cos(t),y,z+((inside?-64.84:-64.04)-z)*sin(t)]
   for(let i=0;i<12;i++){
     const a=i*PI/24,b=(i+1)*PI/24
     if(block){
       const [edge]=sample((a+b)/2,0)
       block(Math.min(x,edge),Math.max(x,edge),0,4.12,sample(a,0)[2],sample(b,0)[2])
       continue
     }
     for(const [low,high,color] of [[0,.03,chalk],[.03,.24,slate],[.24,.64,chalk],[.64,.92,vermilion],[.92,4.12,chalk]]){
       for(const inside of [false,true]){
         const q=[sample(a,low,inside),sample(a,high,inside),sample(b,high,inside),sample(b,low,inside)]
         if((outer<x)!==inside)q.reverse()
         face(q,color,color===chalk?'shell':'iron')
       }
     }
   }
 }
}

// Dispatch used to face the head of the stair. The public counter still
// slides shut, but the wide staff entrance faces the platform bridge.
export function booth(solid,k,ivy){
 const block=(l,r,y,Y,n,s,flags)=>solid(l,r,deckY+y,deckY+Y,n,s,flags)
 if(solid){
   block(-9.8,-9.48,0,4.12,clockWall,hatchN)
   block(-9.8,-9.48,0,4.12,hatchS,-64.89)
   block(-10.4,-9.41,0,sill,hatchN-.17,hatchS+.17,{cameraPass:true})
   block(-9.8,-9.48,sill,shutterY,hatchN,hatchS,{safety:true})
   block(-9.8,-9.48,shutterY,4.12,hatchN,hatchS)
   block(-9.8,-9.48,4.12,4.75,clockWall,returnZ)
   block(.93,3.24,0,4.75,returnZ-.32,returnZ)
   block(2.9,3.24,0,4.75,clockWall,eastN)
   block(2.9,3.24,0,4.75,eastS,returnZ-.32)
   block(2.85,3.84,0,sill,eastN-.17,eastS+.17,{cameraPass:true})
   block(2.9,3.24,sill,shutterY,eastN,eastS,{safety:true})
   block(2.9,3.24,shutterY,4.75,eastN,eastS)
   block(jambL,jambR,0,1.15,-65.16,-63.87,{cameraPass:true})
   block(-3.57,-1.56,0,.88,-65.59,-65.16,{cameraPass:true})
   block(jambL,-8.91,1.15,4.12,-64.84,-64.04)
   block(-.47,jambR,1.15,4.12,-64.84,-64.04)
   block(-8.95,-.45,1.15,3.18,-64.4,-64.1,{cameraPass:'open'})
   block(-8.95,-.45,3.18,4.12,-64.4,-64.1)
   castCorners(block)
   block(.93,1.27,0,4.12,-66.2,-64.98)
   block(.93,1.27,0,4.12,returnZ,-69.4)
   block(.93,1.27,3.33,4.12,-69.4,-66.2)
   block(-9.93,1.55,4.1,4.74,-71.96,-63.7)
   // Leave a clear aisle through the middle to both sleeping rolls.
   for(const z of [-69.56,-66.62])block(-9.28,-6.28,0,.63,z-.65,z+.65,{cameraPass:true})
   block(-9.34,-7.97,0,.91,-68.66,-67.54,{cameraPass:true})
   block(-9.36,-6.22,0,2.55,-71.45,-70.62)
   block(-9.47,-8.15,0,1.46,-77.49,-72.16,{cameraPass:true})
   block(-9.46,-9.09,1.46,3.53,-77.49,-72.16)
   block(-.49,.93,0,2.63,-71.48,-70.62)
   return
 }
 // All vertical coordinates are local to the same deck as the train.
 const point=([x,y,z])=>[x,deckY+y,z]
 const box=(l,r,y,Y,n,s,c,m='iron')=>k.slab(l,r,deckY+y,deckY+Y,n,s,c,m)
 const cut=(xy,n,s,c,m='iron')=>k.profile(xy.map(([x,y])=>[x,y+deckY]),n,s,c,m)
 const face=(pts,c,m='iron')=>k.face(pts.map(point),c,m)
 const beam=(a,b,r,c,sides=6,m='iron')=>k.beam(point(a),point(b),r,c,m,sides,true)
 const line=(a,r,c,m='iron')=>k.line(a.map(point),r,c,m,6)
 const can=(x,y,z,h,r,c,m)=>beam([x,y,z],[x,y+h,z],r,c,12,m)
 const disc=(x,y,z,r,d,c,m)=>beam([x,y,z],[x,y,z+d],r,c,16,m)
 const tools={box,face,beam,line,can,disc}

 // A shallow rolled fascia follows the curved concrete corners.
 // Each contour is clockwise from above in the XZ plane.
 function cornice(y,Y,lip,c,material){
   const l=-9.7-lip,r=1.22+lip,z=-64.07+lip,n=-71.68-lip*.6
   const pts=[[l+.45,n],[r-.45,n],[r,n+.45],[r,z-1.49],[r-.11,z-.94],[r-.44,z-.44],[r-.94,z-.11],[r-1.49,z],[l+1.03,z],[l+.51,z-.14],[l+.14,z-.51],[l,z-1.03],[l,n+.45]]
   const row=h=>pts.map(([x,z])=>[x,h,z])
   const a=row(y),b=row(Y)
   face(a,c,material);face(b.slice().reverse(),c,material)
   for(let i=0,j=a.length-1;i<a.length;j=i++)
     face([a[j],b[j],b[i],a[i]],c,material)
 }
 cornice(4.1,4.24,.26,night)
 cornice(4.24,4.48,.42,chalk,'shell')
 cornice(4.48,4.68,.44,vermilion)
 cornice(4.68,4.75,.39,bone)
 box(-9.8,-9.48,0,4.12,clockWall,hatchN,chalk,'shell')
 box(-9.8,-9.48,0,4.12,hatchS,-64.89,chalk,'shell')
 box(-9.8,-9.48,0,1.05,hatchN,hatchS,chalk,'shell')
 box(-9.8,-9.48,3.41,4.12,hatchN,hatchS,chalk,'shell')
 box(-9.82,-9.46,.64,.92,clockWall,-64.89,vermilion)
 box(-9.82,-9.46,.03,.24,clockWall,-64.89,slate)
 counterFrame(tools,-9.8,-1,hatchN,hatchS)
 liftCounter(tools)
 for(const [a,b] of [[returnZ,-69.4],[-66.2,-64.98]]){
   box(.93,1.27,0,4.12,a,b,chalk,'shell')
   box(.91,1.29,.64,.92,a,b,vermilion)
   box(.91,1.29,.03,.24,a,b,slate)
 }
 box(.93,1.27,3.33,4.12,-69.42,-66.18,chalk,'shell')
 for(const z of [-69.41,-66.19]){
   const d=z<-67?1:-1
   box(.87,1.36,0,3.36,z-.082,z+.082,night)
   box(1.35,1.385,.22,2.82,z-.054,z+.054,brass)
   beam([1.12,2.84,z],[1.12,3.4,z+d*.56],.228,slate,4)
 }
 box(.91,1.4,3.29,3.48,-69.42,-66.18,night)
 box(1.39,1.415,3.34,3.43,-68.88,-66.72,glow,'lit')
 // The emergency door release and its flush escutcheon.
 box(1.265,1.32,1.12,1.83,-70.23,-69.82,night)
 box(1.32,1.34,1.57,1.69,-70.17,-69.88,steel)
 beam([1.33,1.33,-70.03],[1.41,1.33,-70.03],.113,vermilion,8)

 castCorners(null,face)
 box(jambL,jambR,.03,.24,-65.13,-64.035,slate)
 box(jambL,jambR,0,1.06,-65.1,-64.04,chalk,'shell')
 box(jambL,jambR,.64,.92,-64.08,-64.034,vermilion)
 box(jambL,jambR,1.04,1.11,-65.22,-63.87,night)
 box(jambL,jambR,1.11,1.17,-65.24,-63.84,steel)
 box(jambL,jambR,1.12,1.155,-63.841,-63.823,brass)
 for(const x of [-8.56,-5.41,-2.24]){
   box(x,x+1.38,.29,.55,-64.08,-64.02,night)
   for(let j=0;j<3;j++)box(x+.05,x+1.33,.315+.075*j,.34+.075*j,-64.022,-63.99,steel)
 }
 // Cast arches over the old counters echo the larger hall ribs.
 for(const [x,d,jamb] of [[-9.45,1,jambL],[.12,-1,jambR]]){
   const arch=a=>a.map(([dx,h])=>[x+d*dx,h])
   const edge=(jamb-x)*d
   cut(arch([[edge,1.17],[.47,1.17],[.47,2.5],[.51,2.8],[.66,3.1],[.96,3.36],[1.55,3.55],[1.55,4.15],[edge,4.15]]),-64.84,-64.04,chalk,'shell')
   cut(arch([[.08,1.42],[.23,1.42],[.23,2.56],[.36,3.09],[.73,3.53],[1.32,3.81],[1.08,3.83],[.51,3.59],[.17,3.11],[.08,2.49]]),-64.047,-64.014,vermilion)
 }
 box(-9.02,-.29,3.52,4.15,-64.76,-64.14,chalk,'shell')
 box(openingL,openingR,3.18,3.56,-64.45,-64.24,night)
 for(let i=0;i<4;i++){
   const y=3.07+i*.134
   cut([[-8.98,y-.13],[-.39,y],[-.39,y+.119],[-8.98,y-.011]],-64.34,-64.13,i%2?0x9b382e:vermilion)
 }
 line([[-8.91,2.89,-64.12],[-5,2.95,-64.12],[-.43,3.02,-64.12]],.046,slate)
 // A few faded line markers survive on the blank split-flap display.
 box(-7.99,-1.34,3.56,4.13,-64.2,-64.05,night)
 for(let i=0;i<23;i++){
   const x=-7.94+i*.285
   for(const h of [3.59,3.84])box(x,x+.262,h,h+.228,-64.06,-64.034,(i*7)%11<3?0x465259:0x29363c)
   if(i===1||i===6||i===12||i===17)disc(x+.13,3.83,-64.03,.084,.02,i===1?vermilion:brass)
 }
 for(const x of [-8.14,-1.19]){
   box(x-.064,x+.064,1.17,3.12,-64.77,-64.69,slate)
   box(x-.037,x+.037,1.2,3.02,-64.69,-64.66,brass)
 }
 for(const z of [-70.08,-66.22])box(-9.44,.89,4.04,4.12,z-.09,z+.09,steel)
 stencil(k,-9.8,deckY+1.28,-74.2,.64,-1,false)
 clockRoom(tools,ivy)
 counterFrame(tools,3.24,1,eastN,eastS)
 ruinedCounter(tools)
 dispatch(tools)
 camp(tools)
 kitchen(tools)
 supplies(tools)
 ivy.push([-.29,deckY+4.76,-63.59,1.4,1.66,'x',0,1,{seed:476}])
 ivy.push([-10.17,deckY+4.76,-65.91,1.16,1.83,'z',0,-1,{seed:4576}])
}

// Matching ticket windows on opposite sides of the booth.
function counterFrame({box,beam,line},wall,side,n,s){
 const x=u=>wall+side*u
 const trim=(a,b,...args)=>side>0?box(x(a),x(b),...args):box(x(b),x(a),...args)
 trim(-.33,.07,3.32,3.54,n-.15,s+.15,night)
 for(const [z,d] of [[n,1],[s,-1]]){
   trim(-.36,.06,sill,3.42,z-.07,z+.07,slate)
   trim(.05,.085,sill,3.21,z-.028,z+.028,brass)
   const edge=(u,h)=>[x(.04),h,z+d*u]
   // Red shoulders turn up into the fascia like the stair-side arches.
   line([edge(-.16,1.34),edge(-.16,2.8),edge(-.09,3.13),edge(.09,3.41),
     edge(.39,3.62),edge(.74,3.71),edge(1.75,3.71)],.078,0xb34a37)
 }
}

function liftCounter({box,face,beam,line,can}){
 const n=hatchN,s=hatchS
 // The deep shelf projects into the public aisle. Its inner edge stops
 // short of the folding cots and the crate between their headboards.
 box(-10.36,-9.42,1.04,1.11,n-.15,s+.15,night)
 box(-10.4,-9.41,1.11,sill,n-.17,s+.17,steel)
 box(-10.414,-10.39,1.12,1.155,n-.15,s+.15,brass)
 for(const z of [n+.22,s-.22])beam([-9.79,.54,z],[-10.28,1.06,z],.072,slate,4)
 // The shutter jammed out of square. Fold the edges inwards on both
 // faces, leaving the lower half open all the way into the sleeping nook.
 const left=n+.035,right=s-.035
 for(let i=0;i<7;i++){
   const h=shutterY+i*.172
   const a=[-9.77,h,left],b=[-9.77,h+.119,right]
   const c=[-9.737,h+.291,right],d=[-9.737,h+.172,left]
   const color=[0xb75542,0xba614d,0xb45849][i%3]
   face([a,b,c,d],color)
   face([d,c,b,a],color)
   const fold=[a,[-9.737,h,left],[-9.737,h+.119,right],b]
   face(fold,slate)
   face(fold.reverse(),slate)
 }
 // The bottom rail has come loose at one end.
 line([[-9.773,2.23,left],[-9.773,2.31,-67.72],[-9.87,2.27,-67.38],
   [-9.94,2.13,right-.08]],.06,slate)
 line([[-9.78,2.28,-68.88],[-9.86,2.16,-68.88],[-9.86,2.17,-68.38],
   [-9.78,2.3,-68.38]],.024,brass)

 // A brass call bell and a few unclaimed tram tickets.
 const bell=(y,h,r,c)=>can(-10.06,y,-69.9,h,r,c)
 bell(sill,.044,.174,night)
 bell(1.214,.061,.143,brass)
 bell(1.275,.039,.11,brass)
 bell(1.314,.048,.027,slate)
 bell(1.362,.027,.061,steel)
 for(let j=0;j<3;j++){
   const x=-10.18+.038*j,z=-67.69+.122*j,h=sill+.013*j
   box(x,x+.204,h,h+.013,z,z+.34,j===1?0xd5b783:bone)
   box(x,x+.204,h+.013,h+.018,z+.044,z+.082,j===1?tile:vermilion)
 }
}


function ruinedCounter({box,beam,line,face}){
 const n=eastN,s=eastS,split=s-1.45
 // The outer ledge has torn along the weld. One bracket has folded
 // against the wall and the brass nosing hangs from the dropped end.
 box(2.86,3.3,1.04,1.11,n-.15,s+.15,night)
 box(2.85,3.3,1.11,sill,n-.17,s+.17,steel)
 box(3.3,3.8,1.04,1.11,n-.15,split,night)
 box(3.3,3.84,1.11,sill,n-.17,split,steel)
 box(3.83,3.854,1.12,1.155,n-.15,split,brass)
 beam([3.23,.54,n+.22],[3.72,1.06,n+.22],.072,slate,4)
 line([[3.23,.54,s-.22],[3.51,.51,s-.31],[3.59,.34,s-.08]],.059,slate)
 const fold=(x,y,z)=>[x,y-(z-split)*.41,z]
 const a=fold(3.32,sill,split),b=fold(3.84,sill,split+.04)
 const c=fold(3.84,sill,s+.07),d=fold(3.32,sill,s+.15)
 const below=([x,y,z])=>[x,y-.093,z]
 face([a,d,c,b],steel)
 face([a,b,c,d].map(below),night)
 face([b,c,below(c),below(b)],slate)
 face([c,d,below(d),below(c)],slate)
 line([below(b),below(c),[3.76,.23,s+.16],[3.55,.08,s+.33]],.029,brass)
 // Torn roller shutter. A few intact folds still hold the bent
 // curtain on its axle. Both skins are visible from the clock room.
 const sheet=(q,c)=>{face(q,c);face(q.reverse(),c)}
 for(let i=0;i<7;i++){
   const h=shutterY+i*.172,drop=(6-i)*.112
   const color=[0x923d33,0xad5040,0xa24438][i%3]
   const right=[3.16,h,n+.04],left=[3.16,h-drop,s-.05]
   const torn=[3.16+drop*.61,h-.55*drop,i<4?s-.55-.13*i:split]
   const lip=([x,y,z])=>[x-.033,y+.172,z]
   const seam=([x,y,z])=>[x-.033,y,z]
   const slat=(p,q)=>{
     sheet([p,q,lip(q),lip(p)],color)
     sheet([p,seam(p),seam(q),q],slate)
   }
   if(i>=4)slat(right,torn)
   else if(i>0)slat(right,[3.16-.052*i,h-.06,n+.64+.19*i])
   slat(torn,left)
 }
 line([[3.16,2.4,n+.04],[3.14,2.33,n+.79],[3.29,2.16,n+1.12]],.055,slate)
 line([[3.16,1.56,s-.05],[3.57,1.83,s-.61],[3.65,1.64,s-.88]],.057,slate)
 line([[3.17,2.83,split],[3.34,2.39,split+.09],[3.27,2.12,split+.14],[3.22,2.07,split+.25]],.017,night)
 // A seized ticket punch and the last stubs left in the rain.
 const z=n+.55
 box(3.28,3.69,sill,1.235,z-.23,z+.23,night)
 box(3.31,3.66,1.23,1.295,z-.18,z+.18,brass)
 box(3.31,3.53,1.28,1.52,z-.17,z-.034,tile)
 beam([3.38,1.47,z-.12],[3.72,1.47,z-.12],.065,brass,8)
 beam([3.6,1.47,z-.12],[3.56,1.64,z+.33],.052,slate)
 beam([3.56,1.64,z+.33],[3.55,1.69,z+.47],.079,vermilion,8)
 for(const [x,y,v] of [[3.35,sill,n+1.19],[3.57,sill,n+1.32],[3.89,.005,s-.79],[4.21,.005,s-1.14]]){
   const p=(u,w)=>[x+u+.28*w,y+.012,v+w-.28*u]
   face([p(0,0),p(0,.33),p(.172,.33),p(.172,0)],0xdec8a0)
   beam(p(0,.245),p(.172,.245),.023,vermilion,4)
 }
 for(let i=0;i<3;i++){
   const x=3.61+i*.178
   beam([x,.061,n+.48+.27*i],[x+.23,.063,split+.17*i],.078,i?0x883b2c:slate,4)
 }
}

// The rear of the booth opens up to the full height of the vault. The
// roof break and clock movement in ends.js remain visible from the desk.
function clockRoom({box,line,face},ivy){
 const jamb=returnZ-.32
 box(.93,3.24,0,4.12,jamb,returnZ,chalk,'shell')
 const side=(y,h,n,s,c,m='shell')=>box(2.9,3.24,y,h,n,s,c,m)
 side(0,4.12,clockWall,eastN,chalk)
 side(0,4.12,eastS,jamb,chalk)
 side(0,1.05,eastN,eastS,chalk)
 side(3.41,4.12,eastN,eastS,chalk)
 for(const [y,h,c] of [[.03,.24,slate],[.64,.92,vermilion]]){
   box(.92,3.26,y,h,jamb-.02,returnZ+.02,c)
   box(2.88,3.26,y,h,clockWall,jamb,c)
 }
 for(const [y,h,d,c,m] of [[4.1,4.24,.13,night],[4.24,4.48,.21,chalk,'shell'],[4.48,4.68,.24,vermilion],[4.68,4.75,.19,bone]]){
   box(-9.8-d,-9.46,y,h,clockWall,-71.48,c,m)
   box(2.9,3.24+d,y,h,clockWall,jamb,c,m)
   box(.93,3.24+d,y,h,jamb,returnZ+d,c,m)
 }
 // The exposed clock housing sheds loose concrete. Weeds have taken
 // root in the rain channel along the sill, clear of the central aisle.
 const fissure=[[-6.71,.029,-78.18],[-6.22,.029,-77.83],[-6.34,.029,-77.12],[-5.73,.029,-76.84],[-5.78,.029,-76.58],[-4.92,.029,-75.8]]
 line(fissure,.023,0x675449)
 line([fissure[2],[-6.92,.029,-76.84],[-7.38,.029,-76.94]],.017,0x5c554c)
 for(let i=0;i<26;i++){
   const x=i<13?-6.82+.67*sin(i*2.27):2.25+.49*cos(i*3.45)
   const z=i<13?-77.46+.99*cos(i*1.88):-75.29+2.42*sin(i*1.62)
   const s=.047+.156*((i*7)%13)/12
   const q=[[x-s,.009,z],[x,.012,z+s],[x+s*.71,.015,z-s*.85]],p=[x-s*.36,s*.71,z+.008]
   for(let j=0;j<3;j++)face([q[j],q[(j+1)%3],p],i%3?0xb7a891:0x759490,'shell')
   if(i%3===0)for(let j=0;j<10;j++){
     const a=j*2.4,r=.14+.12*sin(j*2+i),u=x+.11*cos(a),v=z+.11*sin(a)
     const t=[[u,.012,v],[u+.051*sin(a),.03,v-.051*cos(a)],[u+r*cos(a),.17+r*.95,v+r*sin(a)]]
     const c=j%2?0x879c3b:0x5c7235
     face(t,c);face(t.reverse(),c)
   }
 }
 ivy.push([2.83,deckY+3.87,-73.11,1.28,1.95,'z',0,-1,{seed:875}])
 ivy.push([-5.94,16.46,-77.96,1.09,2.69,'x',0,1,{seed:4247}])
 ivy.push([3.49,deckY+4.76,-76.54,1.83,2.66,'z',0,1,{seed:639}])
}

// Turn the old route console against the west wall so the movement can
// be serviced directly from the staff entrance. Local +z points east.
function dispatch(tools){
 const point=([x,y,z])=>[z+61.97,y,-78.04-x]
 const box=(l,r,y,h,n,s,...m)=>tools.box(n+61.97,s+61.97,y,h,-78.04-r,-78.04-l,...m)
 const line=(pts,...m)=>tools.line(pts.map(point),...m)
 const face=(pts,...m)=>tools.face(pts.map(point),...m)
 const beam=(a,b,...m)=>tools.beam(point(a),point(b),...m)
 const disc=(x,y,z,r,d,c,m)=>beam([x,y,z],[x,y,z+d],r,c,16,m)
 const can=(x,y,z,h,r,c,m)=>beam([x,y,z],[x,y+h,z],r,c,12,m)
 box(-5.88,-.55,0,.94,-71.43,-70.29,slate)
 box(-5.91,-.52,.94,1.03,-71.43,-70.12,steel)
 box(-5.85,-.57,.88,.93,-70.29,-70.19,brass)
 for(let j=0;j<4;j++){
   const x=-5.81+1.32*j
   box(x,x+1.22,.08,.84,-70.32,-70.25,tile)
   box(x+.46,x+.78,.64,.72,-70.26,-70.19,night)
   for(let i=0;i<3;i++)box(x+.22,x+1.02,.19+.091*i,.233+.091*i,-70.251,-70.23,slate)
 }
 box(-5.82,-.57,1.03,3.41,-71.42,-71.15,steel)
 box(-5.69,-.7,1.62,3.29,-71.17,-71.1,night)
 box(-5.61,-.78,1.7,3.21,-71.13,-71.06,0x2c4852)
 const route=[[-5.3,2.72],[-4.43,2.72],[-3.83,2.12],[-2.42,2.12],[-1.64,2.9],[-1.05,2.9]]
 line(route.map(([x,y])=>[x,y,-71.04]),.045,0xf48653)
 line([[-4.9,1.9,-71.05],[-4.05,2.75,-71.05],[-2.78,2.75,-71.05],[-2.46,2.43,-71.05],[-1.12,2.43,-71.05]],.037,0x79c5b7)
 for(const [x,y] of [...route,[-3.17,2.75],[-4.9,1.9],[-1.12,2.43]]){
   disc(x,y,-71.028,.103,.032,bone)
   disc(x,y,-71,.061,.024,x===-3.83?signal:slate,x===-3.83?'lit':'iron')
   box(x-.12,x+.14,y-.194,y-.155,-71.035,-71.016,steel)
 }
 line([[-1.64,3.2,-70.992],[-1.38,2.96,-70.992],[-1.42,2.81,-70.992],[-1.17,2.48,-70.992]],.015,night)
 // Articulated levers on the sloping control keyboard.
 for(let i=0;i<3;i++){
   const x=-5.64+1.65*i
   face([[x,1.03,-70.24],[x+1.56,1.03,-70.24],[x+1.56,1.44,-71.13],[x,1.44,-71.13]],0x425858)
   box(x,x+1.51,1.45,1.55,-71.18,-71.11,night)
   for(let j=0;j<6;j++){
     const u=x+.16+.235*j
     const c=j===1?vermilion:j===3?0xe2ac4c:steel
     box(u-.076,u+.076,1.253,1.346,-70.91,-70.77,c)
     box(u-.056,u+.062,1.45,1.532,-71.12,-71.091,i===1&&j<2?signal:slate,i===1&&j<2?'lit':'iron')
   }
   for(const j of [0,1]){
     const u=x+.36+j*.67,v=i===j?-.13:.12
     beam([u,1.12,-70.49],[u,1.36,-70.46+v],.038,steel)
     beam([u-.112,1.36,-70.46+v],[u+.112,1.36,-70.46+v],.071,j?brass:vermilion)
   }
 }
 box(-4.36,-2.31,3.31,3.53,-71.2,-70.85,slate)
 box(-4.24,-2.43,3.26,3.325,-71.134,-70.848,glow,'lit')
 // Cushioned headphones, coiled lead, tiny portable player.
 box(-6.01,-5.75,2.09,2.36,-71.45,-71.39,slate)
 box(-5.78,-5.1,1.18,1.25,-70.73,-69.99,slate)
 for(const x of [-5.73,-5.19])box(x,x+.06,1.03,1.19,-70.61,-70.11,night)
 const arc=[]
 for(let i=0;i<=12;i++)arc.push([-5.88+.28*cos(i*PI/12),1.96+.36*sin(i*PI/12),-70.91])
 line(arc,.042,night)
 disc(-5.88,2.226,-71.44,.065,.6,brass)
 for(const x of [-6.16,-5.6]){
   beam([x-.08,1.9,-70.93],[x+.08,1.9,-70.93],.168,0x522342,10)
   disc(x,1.9,-70.8,.078,.063,0xd792bd)
 }
 line([[-6.16,1.82,-70.84],[-6.18,1.01,-70.45],[-5.89,.77,-70.03],[-5.56,.81,-69.91],[-5.54,1.29,-70.12]],.016,night)
 box(-5.63,-5.26,1.25,1.331,-70.35,-70.09,0x974750)
 box(-5.59,-5.42,1.331,1.34,-70.3,-70.14,0x59cfc7,'lit')
 can(-5.34,1.331,-70.214,.017,.056,bone)
}

function camp({box,line,beam,can,face}){
 // Two bedrolls on low, folding canvas frames. Puffed cross-sections
 // and rolled foot ends keep the silhouettes distinct from benches.
 for(const [z,c,trim] of [[-69.56,0xa83e34,0xf19a4f],[-66.62,0x5b7c51,0xe5c573]]){
   for(const x of [-9.01,-6.59]){
     for(const s of [-1,1])
       beam([x,.035,z+s*.53],[x,.337,z-s*.54],.041,steel)
   }
   box(-9.28,-6.28,.29,.36,z-.65,z+.65,0x3a4041)
   box(-9.2,-8.56,.35,.56,z-.51,z+.51,0xf4ddb0)
   for(let i=0;i<6;i++){
     const x=-8.64+i*.378
  
     const section=(u,h)=>[[u,.35,z-.594],[u,h-.122,z-.61],[u,h,z-.39],[u,h+.039,z+.08],[u,h,z+.39],[u,h-.12,z+.604],[u,.35,z+.588]]
     const a=section(x,.552),b=section(x+.154,.622),d=section(x+.375,.551)
     for(let j=0;j<6;j++){
       for(const [lo,hi] of [[a,b],[b,d]])face([lo[j],lo[j+1],hi[j+1],hi[j]],i===0?trim:c)
     }
     if(i===0)face(a.reverse(),trim)
     if(i===5)face(d,c)
   }
   beam([-6.56,.642,z-.61],[-6.56,.642,z+.61],.151,trim,10)
   for(const d of [-.32,.32])beam([-6.56,.642,z+d-.04],[-6.56,.642,z+d+.04],.157,slate,10)
 }
 // A crate between the bedrolls doubles as a table for the lantern.
 box(-9.29,-8,.04,.81,-68.64,-67.57,tile)
 box(-9.34,-7.97,.81,.91,-68.66,-67.54,steel)
 can(-8.65,.91,-68.23,.17,.215,vermilion)
 can(-8.65,1.08,-68.23,.401,.17,glow,'lit')
 can(-8.65,1.48,-68.23,.092,.24,night)
 can(-8.65,1.572,-68.23,.105,.11,brass)
 line([[-8.65,1.06,-68.45],[-8.65,1.71,-68.46],[-8.65,1.88,-68.28],[-8.65,1.74,-68.01],[-8.65,1.06,-67.99]],.025,slate)
 for(const [x,col] of [[-9.29,0x64817d],[-8.32,0x527175],[-7.35,0x82918b]]){
   box(x,x+.93,.035,2.56,-71.425,-70.62,night)
   box(x+.046,x+.89,.11,2.49,-70.63,-70.59,col)
   for(let i=0;i<4;i++)box(x+.19,x+.72,1.96+i*.112,2+i*.112,-70.59,-70.573,slate)
   box(x+.647,x+.786,.88,1.36,-70.59,-70.52,night)
   box(x+.684,x+.744,.95,1.29,-70.53,-70.45,steel)
   box(x+.2,x+.551,1.68,1.835,-70.59,-70.56,bone)
 }
 // Cloth drawstring bags atop lockers and carabiner clasps.
 for(const [x,c] of [[-8.68,0xb48b45],[-7.43,0x775438]]){
   beam([x-.53,2.88,-71],[x+.52,2.88,-71],.344,c,9)
   for(const d of [-.29,.29])beam([x+d-.044,2.88,-71],[x+d+.044,2.88,-71],.355,slate,9)
   line([[x-.24,3.16,-71],[x-.17,3.34,-71],[x+.17,3.34,-71],[x+.24,3.16,-71]],.033,night)
 }
 // Hang the photographs across the inside of the shutter, clear of the opening.
 line([[-9.48,3.46,-70.5],[-9.13,3.13,-68.06],[-9.48,3.59,-65.42]],.021,brass)
 for(let j=0;j<6;j++){
   const z=-70.13+j*.798,t=Math.abs(z+68.06)/(j<3?2.44:2.64)
   const h=3.13+t*(j<3?.33:.46),x=-9.13-t*.35
   box(x-.025,x,h-.524,h+.014,z-.268,z+.264,bone)
   box(x,x+.01,h-.412,h-.036,z-.22,z+.214,j%2===0?0x3999a6:0xd6755a)
   face([[x+.012,h-.412,z+.214],[x+.012,h-.412,z-.22],[x+.012,h-.17,z-.072]],0x333e50)
   box(x-.02,x+.034,h-.082,h+.069,z-.035,z+.035,vermilion)
 }
 // Woven sleeping nook mat, flat enough to walk across.
 box(-6.35,-2.78,.003,.016,-69.18,-66.52,0x913932)
 for(const [x,w,c] of [[-6.22,.12,brass],[-5.98,.062,bone],[-3.154,.064,bone],[-2.97,.096,brass]])
   box(x,x+w,.016,.02,-69.17,-66.53,c)
 for(const z of [-69.05,-68.89,-66.9,-66.72])box(-6.07,-3.04,.02,.022,z,z+.059,0xd67c44)
}


// The morning routine occupies the surviving ticket ledge. Food is kept
// back in the old bindery shelves, away from the open service window.
function kitchen({box,beam,can,line,face}){
 box(-.49,.92,0,2.66,-71.43,-71.23,slate)
 for(const x of [-.49,.84])box(x,x+.083,0,2.7,-71.39,-70.61,tile)
 for(const h of [0,.61,1.31,1.98,2.62])box(-.44,.88,h,h+.08,-71.39,-70.61,steel)
 for(let i=0;i<4;i++){
   const x=-.34+i*.29,h=1.6+(i%2)*.09
   can(x,1.39,-70.85,h-1.39,.122,i%2?0xcd4927:0xe7b764)
   can(x,h,-70.85,.035,.126,steel)
   can(x,1.44,-70.85,.077,.124,bone)
   box(x,x+.18,.69,1.15+.03*i,-71.15,-70.7,[vermilion,brass,night,0x748ba4][i])
   box(x+.014,x+.165,1.02,1.09,-70.702,-70.69,chalk)
 }
 for(let i=0;i<3;i++)can(.2,2.06+i*.101,-70.97,.086,.281,i===1?tile:bone)

 for(const {x,y:lens,z,broken} of counterLamps){
   const y=lens-deckY+.018
   can(x,y+.24,z,4.14-y-.24,.028,night)
   can(x,y+.2,z,.125,.09,brass)
   can(x,y+.125,z,.1,.193,slate)
   if(!broken){
     can(x,y,z,.137,.312,vermilion)
     can(x,y-.054,z,.072,.266,glow,'lit')
     continue
   }
   // The left diffuser is gone. The split lip faces the public aisle,
   // revealing the empty socket and two short lengths of severed flex.
   can(x,y+.099,z,.036,.303,night)
   can(x,y+.027,z,.074,.088,steel)
   can(x,y+.018,z,.012,.068,night)
   const ring=(i,h)=>[x+.312*cos(i*PI/6),y+h,z+.312*sin(i*PI/6)]
   for(let i=0;i<12;i++){
     if(i===2||i===3)continue
     const lip=j=>ring(j,j===2?.059:j===4?-.057:0)
     const q=[lip(i),ring(i,.137),ring(i+1,.137),lip(i+1)]
     face(q,0x913929);face(q.reverse(),0x563231)
     if(i===1||i===4)beam(lip(i),lip(i+1),.011,steel,4)
   }
   line([[x,y+.03,z],[x-.045,y-.073,z+.043],[x-.019,y-.175,z+.056]],.014,night)
   line([[x+.035,y+.03,z],[x+.069,y-.046,z+.031],[x+.118,y-.096,z+.020]],.012,brass)
 }
 const stove=(y,h,r,c,m)=>can(-4.02,y,-64.38,h,r,c,m)
 stove(1.17,.249,.219,vermilion);stove(1.419,.04,.193,night)
 stove(1.46,.06,.089,0x65d6ec,'lit');stove(1.52,.166,.172,steel)
 stove(1.685,.046,.12,night);stove(1.73,.2,.159,bone)
 stove(1.93,.039,.186,steel);stove(1.97,.061,.041,night)
 line([[-3.91,1.9,-64.38],[-3.72,1.9,-64.38],[-3.72,1.714,-64.38]],.038,night)
 beam([-4.14,1.824,-64.38],[-4.274,1.945,-64.38],.048,bone)
 for(const [x,c,s] of [[-4.84,0xffe5b8,-1],[-3.22,0x9dbbaa,1]]){
   can(x,1.17,-64.34,.239,.134,c)
   can(x,1.405,-64.34,.023,.14,night)
   can(x,1.429,-64.34,.011,.116,0x562e1b)
   line([[x+.11*s,1.372,-64.34],[x+.222*s,1.37,-64.34],[x+.215*s,1.213,-64.34],[x+.11*s,1.217,-64.34]],.025,c)
 }
 // A hinged signal box, now used for dried fruit and the day's bread.
 box(-6.68,-5.41,1.17,1.346,-64.92,-64.22,tile)
 box(-6.68,-5.41,1.348,1.7,-64.932,-64.876,tile)
 for(let i=0;i<5;i++)beam([-6.56+i*.087,1.388,-64.77],[-6.56+i*.087,1.388,-64.4],.127,0xd99451,8)
 for(const [x,z,c] of [[-5.92,-64.67,vermilion],[-5.66,-64.62,0xeab82a],[-5.83,-64.39,0xa0281d]]){
   can(x,1.34,z,.184,.115,c)
   beam([x,1.5,z],[x+.024,1.58,z],.02,slate)
 }
 // A pair of ferns raised in cut-down tram lamp housings.
 for(const [x,y,z,r] of [[-7.46,1.17,-64.44,.33],[-1.96,1.17,-64.6,.24]]){
   can(x,y,z,r*1.26,r,0x9b5336)
   can(x,y+.96*r,z,.2*r,r*1.06,brass)
   can(x,y+1.25*r,z,.03,r*.96,0x402929)
   for(let i=0;i<14;i++){
     const a=2.4*i,t=1+.45*sin(i*4),L=1.83+.59*cos(3*i)
     const pt=(l,v,w=0)=>[x+r*(l*cos(a)-w*sin(a)),y+r*(1.29+v),z+r*(l*sin(a)+w*cos(a))]
     const base=pt(0,0),tip=pt(L,t),crown=pt(.8*L,t+1)
     const c=i%2?0xb3c74c:0x739a2e
     for(const w of [-.38,.38]){
       const side=pt(.71*L,t+.76,w)
       for(const f of [[base,crown,side],[side,crown,tip]]){
         face(f,c);face(f.reverse(),c)
       }
     }
   }
 }
}


// The packs live on hooks below the counter. The neighboring ticket
// drawers still have a few of their original brass label pulls.
function supplies({box,line,beam,can}){
 for(const [x,c] of [[-3.17,0x818c4b],[-1.96,0xa14538]]){
   box(x-.4,x+.4,.13,.88,-65.48,-65.09,c)
   box(x-.34,x+.34,.18,.54,-65.59,-65.47,c)
   box(x-.39,x+.39,.69,.86,-65.55,-65.47,c)
   for(const d of [-.23,.23]){
     box(x+d-.033,x+d+.033,.2,.88,-65.613,-65.51,night)
     box(x+d-.06,x+d+.06,.52,.62,-65.644,-65.595,brass)
     beam([x+d,.25,-65.47],[x+d,.16,-65.29],.042,slate)
   }
   line([[x-.19,.84,-65.23],[x-.12,1,-65.15],[x+.12,1,-65.15],[x+.19,.84,-65.23]],.032,slate)
 }
 box(-8.6,-4.06,.03,1.045,-65.165,-65.1,slate)
 for(let i=0;i<5;i++){
   const x=-8.54+i*.89
   for(let j=0;j<2;j++){
     const y=.112+j*.458
     box(x,x+.832,y,y+.388,-65.19,-65.153,i===2&&j?steel:tile)
     box(x+.26,x+.57,y+.129,y+.273,-65.217,-65.181,brass)
     box(x+.289,x+.54,y+.148,y+.244,-65.23,-65.212,chalk)
   }
 }
 // The night shift's thermos and two pairs of boots.
 can(-8.29,.91,-67.87,.46,.103,tile)
 can(-8.29,1.37,-67.87,.105,.11,steel)
 for(const [z,c] of [[-68.46,0x703d2b],[-67.9,0xa96a39]]){
   for(const d of [-.122,.122]){
     const q=z+d
     box(-7.91,-7.55,.02,.168,q-.088,q+.088,c)
     box(-7.91,-7.74,.165,.343,q-.084,q+.084,c)
     box(-7.92,-7.54,.018,.07,q-.09,q+.09,night)
     box(-7.921,-7.72,.31,.371,q-.092,q+.092,brass)
   }
 }
}
