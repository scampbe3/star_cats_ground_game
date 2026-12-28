import * as T from 'three'
import {gatePassage} from './quay-link.js'
import {collapse} from './quay-collapse.js'
import {quayGrowth} from './quay-growth.js'
import {quayDebris} from './quay-debris.js'
import {incline,handrail} from './incline.js'
import {ruinFacade} from './quay-facade.js'
import {quayFrames} from './quay-frames.js'
import {poolY,bedY,walkY} from './quay-plan.js'

const {sin,cos,PI,ceil,min,max,abs,hypot}=Math
const cement=0xb2aeb0,ash=0x87828c,steel=0x515465,iron=0x373848,black=0x1b2130
const red=0xb74426,rust=0x90351c,ivory=0xe3cead,orange=0xff9c32
const step={step:true}
// Both flights start on the wet side of the hatch, clear of its frame.
const soffit=2.51,foot=-153.56,run=3.52,landing=foot+run,turn=-135.5
function noise(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}

export function ruinedQuay(solid,kit,ivy,scene){
 kit?.group('lanternRuin')
 const {slab,beam}=kit||{}
 function block(x,X,y,Y,z,Z,c=ash,m='wall',flags){
   solid?.(x,X,y,Y,z,Z,flags)
   slab?.(x,X,y,Y,z,Z,c,m)
 }
 function rail(x,z,X,Z,y,Y=y){
   handrail(solid,[x,y+1.1,z],[X,Y+1.1,Z],.077,1.1)
   if(!kit)return
   const n=ceil(hypot(X-x,Z-z)/2.05)
   for(let j=0;j<=n;j++){
     const t=j/n,a=x+(X-x)*t,b=z+(Z-z)*t,h=y+(Y-y)*t
     beam([a,h-.03,b],[a,h+1.12,b],.083,rust)
     slab(a-.113,a+.113,h-.07,h+.125,b-.113,b+.113,steel,'iron')
   }
   for(const h of [.47,1.1])beam([x,y+h,z],[X,Y+h,Z],h>1?.082:.054,h>1?orange:rust)
 }
 // An open hole through the whole deck. The vertical returns keep the
 // shallow water in the sump well above the much lower sea outside it.
 collapse(solid,kit,ivy)
 block(-184,-183,bedY-.3,2.7,-280,-260,steel)
 block(-183,-155,bedY-.3,2.7,-280,-279,steel)
 block(-183,-155,bedY-.3,2.7,-261,-260,steel)
 block(-155,-154,bedY-.3,2.7,-279,-270,ash)
 block(-155,-154,bedY-.3,2.7,-263,-261,ash)
 block(-183,-155,bedY-.68,bedY,-279,-261,0x4f6a6c,'floor',step)
 quayFrames(solid,kit)
 ruinFacade(solid,kit)
 // Stair and balcony at the west entrance of the gate passage.
 const top=9.2
 block(-139.8,-132.12,top-.65,top,-279.7,-263,ash,'floor',step)
 for(const x of [-138.94,-133.11])for(const z of [-278.9,-264.13]){
   block(x-.46,x+.46,4,top-.65,z-.46,z+.46,cement)
   slab?.(x-.51,x+.51,4.74,5.33,z-.51,z+.51,red,'iron')
   slab?.(x-.59,x+.59,8.02,8.59,z-.59,z+.59,steel,'iron')
 }
 rail(-139.71,-279.58,-132.3,-279.58,top)
 rail(-139.71,-263.13,-132.3,-263.13,top)
 rail(-139.71,-279.57,-139.71,-275.92,top)
 rail(-139.71,-272.19,-139.71,-263.12,top)
 gatePassage(solid,kit)
 const flight=incline('x',-152.8,-139.8,4,top)
 for(let i=0;i<26;i++){
   const x=-152.8+.5*i,h=4.2+i*.2
   block(x,x+.5,h-.42,h,-276,-272.1,0xb5a79a,'floor',flight)
   slab?.(x-.01,x+.059,h-.112,h+.009,-276,-272.1,i%4?steel:orange,'iron')
 }
 for(const z of [-275.91,-272.2])rail(-152.8,z,-139.8,z,4,top)
 // Flooded service hall. Walk through the hatch in the water, climb
 // onto the gallery and descend the return flight beside the grate.
 block(-155,-132,bedY-.68,bedY,-270,-263,0x3b545b,'floor',step)
 block(-155,-132,bedY-.4,2.7,-271,-270,steel)
 block(-155,-132,bedY-.4,2.7,-263,-262,steel)
 block(-155,-132,soffit,2.7,-270,-263,iron)
 block(-155.2,-154.48,bedY,soffit,-264.95,-263,ivory,'iron')
 block(-132.65,-132,bedY,soffit,-270,-263,black)
 block(landing,-132.66,walkY-.32,walkY,-269.91,-267.51,ash,'iron',step)
 block(turn,-132.65,walkY-.32,walkY,-267.51,-263,ash,'iron',step)
 rail(foot,-267.57,landing,-267.57,bedY,walkY)
 rail(landing,-267.57,turn,-267.57,walkY)
 for(const [x,z,Z] of [[foot,-269.91,-267.51],[turn-run,-267.44,-264.32]]){
   const flight=incline('x',x,x+run,bedY,walkY)
   for(let i=0;i<8;i++){
     const l=x+run*i/8,r=x+run*(i+1)/8,t=flight.incline(r)
     block(l,r,t-.28,t,z,Z,i%3?steel:ash,'iron',flight)
     slab?.(l-.01,l+.068,t-.087,t+.007,z+.012,Z-.012,i===2||i===7?0xc5843f:0x96877b,'iron')
   }
   for(const a of [z+.11,Z-.11]){
     beam?.([x,bedY-.18,a],[x+run,walkY-.19,a],.145,iron,'iron',4,true)
   }
 }
 for(const x of [landing+.13,-146.05,-141.82,-137.57,turn+.11]){
   block(x-.1,x+.1,bedY,walkY-.32,-267.91,-267.71,iron,'iron')
   slab?.(x-.17,x+.17,bedY,bedY+.31,-267.98,-267.64,rust,'iron')
 }
 // Distribution pipes, brackets and bollards have the same footprint
 // in both passes. Avoid an invisible shelf across the open water.
 for(const x of [-182.25,-170.81,-157.02]){
   block(x-.54,x+.54,bedY,2.79,-279,-276.39,ash)
 }
 solid?.(-183,-155,-2.56,1.54,-279,-277.02)
 quayDebris(solid,kit)
 rubble(solid,kit)
 if(!kit)return
 quayGrowth(kit,ivy)
 pipeRoom(kit)
 return sumpWater(scene)
}

// Faceted slabs with individual broken corners and exposed aggregate.
function chunk(k,x,y,z,w,h,d,a,c){
 const {face,mul}=k
 const shape=[[-.46,-.32],[-.12,-.5],[.41,-.42],[.5,.18],[.19,.46],[-.39,.42]]
 const ring=(r,H)=>shape.map(([u,v],j)=>{
   const U=w*u*r,V=d*v*r
   return [x+U*cos(a)-V*sin(a),y+h*H+.105*h*sin(a+j*8.74),z+V*cos(a)+U*sin(a)]
 })
 const bot=ring(.99,-.08),mid=ring(1,.72),top=ring(.83,1)
 for(let i=0;i<6;i++){
   const j=(i+1)%6
   face([bot[i],mid[i],mid[j],bot[j]],mul(c,.55),'wall')
   face([mid[i],top[i],top[j],mid[j]],mul(c,.83),'wall')
 }
 face(top.reverse(),c,'shell')
}
// Fallen paving covers the floor beneath the ramp, narrowing towards
// the central slab. Leave the far side and striped shutter in the water.
function rubbleShoal(solid,k,x,z){
 const r=noise(7359)
 const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
 function height(X,Z){
   const u=X-x,v=Z-z
   // Two uneven spills of paving with a shallow inlet between them.
   // Keep the curve in the shared surface so footing follows the waterline.
   const patch=(a,b,w,h)=>Math.exp(-(((u-a)/w)**2+((v-b)/h)**2))
   const curve=.4*patch(.9,-3.1,2.32,1.43)-.43*patch(2.74,-.72,1.93,1.12)
              +.227*patch(3.63,1.71,1.44,1.14)-.088*patch(1.2,2.74,1.05,.92)
   const d=hypot((u-.25*v)/4.74,(v+.21*sin(u*1.46))/(v>0?4.17:3.37))
   const middle=ease((1-d+curve+.039*sin(u*2.13+v)*sin(v*1.3))/.52)
   const lip=-3.84+2.82*Math.exp(-v*v/18)+.65*sin(1.07*v)+.24*cos(2.51*v)
   const bank=ease(.49+(lip-u+.15*sin(2*u+v))/2.68)
   const lift=.664+.047*sin(.89*u+.64*v)+.042*cos(1.31*v-.37*u)+.024*sin(2.17*u-v)
   return bedY+max(middle*(.804-.113*d+.028*sin(2*u-v)*sin(3*v+u)),bank*lift)
 }
 solid?.(-183,x+5.35,bedY-.12,bedY+.85,-279,-261,{step:true,incline:height})
 if(!k)return
 const {face,mul}=k
 // Dark crushed material fills the spaces between the split slabs.
 const pt=(u,v)=>[x+u,height(x+u,z+v)-.09-.048*r(),z+v]
 let prev
 for(let j=0;j<=38;j++){
   const row=[]
   for(let i=0;i<=42;i++){
     const p=pt(-15+i*.48+r()*.18,-9.46+j*.49+r()*.18)
     row.push(p)
     if(i&&j&&max(p[1],prev[i-1][1],prev[i][1],row[i-1][1])>bedY)
       face([prev[i-1],row[i-1],p,prev[i]],mul(0x776961,.74+r()*.36),'wall')
   }
   prev=row
 }
 const colors=[0x9d918b,0x807779,0xb7ab9b,0x968482,0x736b67,0xa5988f]
 function shard(u,v,w,d,a){
   const c=colors[Math.floor(r()*colors.length)],n=4+Math.floor(r()*3)
   const top=[],side=[],h=height(x+u,z+v),lift=.105*r()-.033
   for(let j=0;j<n;j++){
     const ang=(j+.32*r())*2*PI/n
     const l=w*(.39+r()*.22)*cos(ang),b=d*(.41+r()*.19)*sin(ang)
     const dx=l*cos(a)-b*sin(a),dz=l*sin(a)+b*cos(a)
     const X=x+u+dx,Z=z+v+dz,Y=height(X,Z)
     top.push([X,Y+lift+max(-.097,min(.097,(h-Y)*.56))+.053*(r()-.5),Z])
     side.push([X+.11*dx,Y-.19-r()*.09,Z+.11*dz])
   }
   for(let j=0;j<n;j++){
     const b=(j+1)%n
     face([side[j],top[j],top[b],side[b]],mul(c,.58+r()*.19),'wall')
   }
   face(top.reverse(),c,'shell')
 }
 // Broad, tilted plates break up into smaller chips at the waterline.
 for(const slab of [[-2.13,.29,2.14,1.44,-.3],[.84,-2.54,1.65,1.38,-.36],
    [2.61,1.42,2.19,1.1,.59],[-.67,-1.43,1.79,1.23,.53],[.91,1.45,1.71,.99,-.22]])shard(...slab)
 for(let i=0;i<255;i++){
   const a=r()*2*PI,t=Math.sqrt(r()),v=(sin(a)>0?3.79:3.1)*t*sin(a),u=4.37*t*cos(a)+v*.25
   if(hypot(u*.82,v)<.94)continue
   const w=.13+(.9-.33*t)*r()**2+(i<43?.58:0)
   shard(u,v,w,w*(.47+.53*r()),r()*PI)
 }
 // Long fractured plates against the wall, then smaller pieces spilling
 // down the ragged shoreline. Keep the boot surface continuous to the toe.
 for(const slab of [[-12.9,6.5,3.4,1.91,-.35],[-10.37,5.11,2.84,1.83,.21],
    [-7.18,6.45,3.33,1.47,-1.18],[-5.13,2.89,2.71,1.39,.24],
    [-8.07,1.27,3.62,2.16,-.46],[-12.3,-.71,2.72,1.91,.21],
    [-4.43,-1.86,2.54,1.56,-.77],[-6.42,-4.27,2.93,1.68,.25],
    [-9.31,-6.59,3.55,2.43,-.21],[-13,-7.61,2.81,1.93,.81]])shard(...slab)
 for(let j=0;j<18;j++)for(let i=0;i<13;i++){
   const u=-14.65+i+r(),v=-9.2+j+r()
   if(height(x+u,z+v)<poolY-.23)continue
   const w=.67+1.38*r()**1.5
   shard(u,v,w,w*(.5+.49*r()),r()*PI)
   for(let n=0;n<4;n++){
     const s=.13+.73*r()**1.6
     shard(u+r()*1.75-.875,v+r()*1.75-.875,s,s*(.47+.61*r()),r()*PI)
   }
 }
}
function rubble(solid,k){
 const r=noise(847),stone=[0x9b8c83,0x7f7d87,0xafa498,0x76717a]
 // Keep the approach to the tongue, along the front of the twin pipes,
 // clear of all high pieces. Low fragments are small walkable steps.
 for(const [x,z,w,h,d] of [[-181.83,-262.83,1.9,1.1,2],
     [-170.94,-272.99,1.83,1.24,1.6],[-168.3,-269.8,2.63,.85,2],
     [-164.78,-273.36,1.62,.89,1.6],[-160.51,-263,1.9,1.22,1.2],[-157,-274.73,2,1.1,1.67],
     [-166,-262.09,2.21,.95,1.44],[-173.72,-262.4,1.78,1.08,1.25]]){
   if(x===-168.3)rubbleShoal(solid,k,x,z)
   else solid?.(x-w*.38,x+w*.38,bedY,bedY+h,z-d*.38,z+d*.38,step)
   if(!k)continue
   chunk(k,x,bedY,z,w,h,d,r()*.5,0xb0a49e)
   for(let j=0;j<9;j++)chunk(k,x+(r()-.5)*3.1,bedY,z+(r()-.5)*2.27,.31+r()*.68,.12+r()*.46,.55+r()*.52,r()*6,stone[j%4])
 }
 // Detached flood shutter, with the same orange diagonal as the jamb.
 const door=(a,b)=>[-168.4+a+.4*b,-3.89+b*.19,-265.1+b-.4*a]
 for(let j=0;j<9;j++){
   const x=-2.02+j*.45
   solid?.(-169.99+x,-166.83+x,bedY,door(0,x+.38)[1],-265.1+x,-264.65+x,step)
 }
 if(!k)return
 const pane=(a,b,h=0)=>{const v=door(a,b);v[1]+=h;return v}
 k.face([pane(-1.45,-2),pane(-1.45,2),pane(1.45,2),pane(1.45,-2)],0xc4b7a0,'wall')
 k.face([pane(-1.26,-1.81,.015),pane(.21,1.8,.015),pane(1.25,1.8,.015),pane(-.18,-1.81,.015)],red,'iron')
 for(const a of [-1.46,1.46])k.beam(door(a,-2),door(a,2),.115,steel)
 for(const b of [-2,2])k.beam(door(-1.46,b),door(1.46,b),.115,steel)
}

function pipeRoom({slab,beam,face,line,mul}){
 const r=noise(146)
 // The high-water stains continue into the sluice. Irregular isolated
 // deposits above them break the straight stripe between buttresses.
 for(const [x,z,dx,dz,n] of [[-183,-279,0,1,18],[-183,-279,1,0,28],[-183,-261,1,0,28],
     [-155,-279,0,1,9],[-155,-263,0,1,2],[-155,-270,1,0,23],[-155,-263,1,0,23]]){
   const nx=dz*(x===-183?1:-1),nz=dx*(z===-261||z===-263?-1:1)
   const pt=(u,y,d)=>[x+dx*u+nx*d,y,z+dz*u+nz*d]
   const strip=(l,L,b,t,c,d)=>{
     const a=[pt(l,b,d),pt(L,b,d),pt(L,t,d),pt(l,t,d)]
     face(nx===1||nz===-1?a.reverse():a,c,'wall')
   }
   for(let i=0;i<n;i++){
     const y=-3.08+r()*.24
     strip(i,i+1,-4.44,y,0x434c50,.012)
     if(i%6!==1)strip(i,i+.26+r()*.65,y,y+.02+r()*.068,0x9ca296,.018)
     if(r()>.31)strip(i,i+.06+r()*.07,y,y+.2+r()*.67,0x777579,.019)
   }
 }
 for(const [y,c] of [[.55,0xd8bc98],[-1.59,0xbc4f36]]){
   const run=(x,X,s,color)=>beam([x,y,-277.91],[X,y,-277.91],s,color,'wall',16,true)
   run(-183,-155,.931,c)
   for(let x=-181.1;x<-155;x+=5.32){
     run(x-.26,x+.26,1,steel)
     for(const a of [x-.26,x+.26])run(a-.077,a+.077,1.087,0x827664)
     for(let j=0;j<7;j++){
       const t=j*PI/7
       const p=[y+cos(t)*1.01,-277.91+sin(t)*1.01]
       beam([x-.4,...p],[x+.4,...p],.061,iron,'iron',5,true)
     }
   }
 }
 const stripes=(a,b,fn,rev)=>{
   for(let x=a;x+.005<b;x+=.38){
     const p=[fn(x,-4),fn(min(x+.38,b),-4),fn(min(x+1.09,b+.71),-2.61),fn(x+.71,-2.61)]
     face(rev?p.reverse():p,Math.round((x-a)/.38)%2?iron:orange,'iron')
   }
 }
 for(const x of [-182.25,-170.81,-157.02]){
   slab(x-.59,x+.59,-4.3,-2.33,-276.46,-276.29,iron,'wall')
   stripes(-.57,.46,(a,y)=>[x+a*.64,y,-276.272],false)
   for(const y of [-2.46,1.84])slab(x-.64,x+.64,y,y+.21,-279,-276.18,steel,'iron')
 }
 for(const [a,b] of [[-278.95,-276.8],[-273.2,-270.74],[-262.95,-261.78]])stripes(a,b,(z,y)=>[-155.05,y,z],false)
 for(const [a,b] of [[-279,-270],[-263,-261]])for(const y of [-2.42,-.32,1.7])slab(-155.037,-154.96,y,y+.067,a,b,steel,'iron')
 // Chamfered salvage hatch. Fasteners follow the uprights and lintel,
 // leaving the flooded opening clear all the way down to the water.
 for(const [d,c,w] of [[0,iron,.33],[.26,ivory,.17],[.43,steel,.065]]){
   const x=-155.1-d
   line([[x,-4.35,-269.8],[x,1.47,-269.8],[x,2.21,-269.06],[x,2.21,-263.95],[x,1.47,-263.21],[x,-4.35,-263.21]],w,c,'iron',8)
 }
 slab(-155.23,-155.18,-4.17,2.15,-264.78,-263.32,0xb3a696,'wall')
 face([[-155.24,-3.9,-264.79],[-155.24,-3.9,-263.94],[-155.24,1.93,-263.36],[-155.24,1.93,-264.21]],red,'iron')
 slab(-155.35,-155.21,-2.14,-1.44,-264.68,-264.56,black,'iron')
 const rivet=(y,z)=>beam([-155.51,y,z],[-155.65,y,z],.071,0x776359,'iron',6,true)
 for(const z of [-269.8,-263.21])for(let y=-3.72;y<1.45;y+=.81)rivet(y,z)
 for(const z of [-268.75,-268.07,-264.94,-264.26])rivet(2.21,z)
 // A single piece of the amber lens remains in the bent hatch lamp.
 slab(-155.61,-155.22,2.22,2.62,-267.9,-265.12,black,'iron')
 slab(-155.63,-155.61,2.33,2.52,-267.72,-267.16,0xebae63,'lamp')
 slab(-155.63,-155.61,2.32,2.52,-267.13,-266.89,0x956547,'iron')
 line([[-155.65,2.32,-266.86],[-155.67,2.21,-266.18],[-155.65,2.29,-265.21]],.037,steel)
 for(let x=landing+.17;x<-132.9;x+=.39)slab(x,x+.064,walkY,walkY+.018,-269.89,-267.53,0x807971,'iron')
 for(let x=turn+.17;x<-132.9;x+=.39)slab(x,x+.064,walkY,walkY+.018,-267.51,-263.18,0x807971,'iron')
 for(let i=0;i<5;i++){
   const x=-152.58+i*4.25
   for(const z of [-269.88,-263.17]){
     slab(x-.18,x+.18,-4.34,soffit,z-.145,z+.145,0x272a37,'iron')
     slab(x-.21,x+.21,1.32,1.58,z-.179,z+.179,0x735342,'iron')
   }
   slab(x-.15,x+.15,2.16,soffit,-270,-263,black,'iron')
   // Stripped wall fittings. One housing hangs from its last conduit.
   const h=i===0?-1.43:-.53
   slab(x-.33,x+.33,h-.26,h+.26,-269.85,-269.66,0x443737,'iron')
   slab(x-.27,x+.27,h-.21,h+.21,-269.67,-269.615,black,'iron')
   if(i===1||i===4){
     for(const d of [-.13,.04])line([[x+d,h+.16,-269.6],[x+d+.12,h-.22,-269.5],
       [x+d+.05,h-.56,-269.63],[x+d-.08,h-.74,-269.59]],.034,d<0?rust:iron)
   }else{
     const loose=i===2
     const at=(u,v,d=0)=>[x+u,h+v-(loose?.98+.52*u:.03),-269.52+d]
     if(loose){
       line([[x,h,-269.69],[x+.08,h-.42,-269.47],at(-.18,.16)],.042,black)
       line([[x+.16,h+.08,-269.7],[x+.23,h-.61,-269.47],at(.23,.16)],.028,rust)
     }else slab(x-.27,x+.27,h-.18,h+.12,-269.64,-269.5,steel,'iron')
     beam(at(-.28,0),at(.28,0),.222,iron,'iron',4,true)
     face([at(-.25,-.121,.161),at(.25,-.121,.161),at(.25,.12,.161),at(-.25,.12,.161)],0x171c26,'iron')
     // Dead, cracked glass catches a little blue from the grating.
     if(i!==4)face([at(-.24,-.112,.17),at(-.15,-.112,.17),at(-.081,-.037,.17),at(-.19,.009,.17),at(-.24,.098,.17)],0x697c85,'iron')
     if(i!==0)face([at(-.037,.12,.17),at(.15,.018,.17),at(.249,-.035,.17),at(.249,.12,.17)],0x56616e,'iron')
     if(i===0)line([at(-.22,.117,.17),at(-.03,.07,.17),at(.074,.11,.17),at(.24,.086,.17)],.014,0x62666d)
   }
 }
 for(const [z,w,c] of [[-266.44,.38,red],[-265.47,.28,ivory],[-268.14,.094,steel]]){
   // Sweep the feeds up into the slab inside the door. The joint and
   // mounting flange are visible when returning from the east landing.
   const a=-153.99,rad=.56
   beam([a,1.76,z],[-132.5,1.76,z],w,c,'wall',10,true)
   beam([a-.08,1.76,z],[a+.13,1.76,z],w+.044,steel,'iron',10,true)
   let ring
   for(let j=0;j<=6;j++){
     const t=j*PI/12
     const next=Array.from({length:10},(_,i)=>{
       const angle=(i+.5)*PI/5,d=rad+w*cos(angle)
       return [a-d*sin(t),1.76+rad-d*cos(t),z+w*sin(angle)]
     })
     if(ring)for(let i=0;i<10;i++){
       const b=(i+1)%10
       face([ring[i],ring[b],next[b],next[i]],c,'wall')
     }
     ring=next
   }
   beam([a-rad,2.29,z],[a-rad,2.53,z],w+.058,steel,'iron',10,true)
   for(let x=-152.58;x<-133;x+=4.25){
     beam([x-.09,1.76,z],[x+.09,1.76,z],w+.063,steel,'iron',10,true)
     beam([x,1.76,z],[x,2.24,z],.061,iron)
   }
 }
 for(let x=-151;x<-135;x+=6){
   for(let j=0;j<3;j++)line([[x,.72,-263.02],[x+3,-.23-r()*.65,-263.44-j*.13],[x+6,.72,-263.02]],.056,black)
 }
 // Grated intake at the daylight end, short of the solid gate pier.
 slab(-132.76,-132.65,-4.15,1.7,-269.5,-263.49,0x608493,'lit')
 for(let z=-269.5;z<=-263.48;z+=.283)slab(-132.94,-132.78,-4.2,1.76,z,z+.124,iron,'iron')
 for(let y=-3.91;y<1.74;y+=.94)slab(-132.98,-132.77,y,y+.106,-269.61,-263.41,steel,'iron')
 for(const [z,Z] of [[-279,-276.89],[-262.1,-261]]){
   slab(-182.89,-182.4,-4,2.71,z,Z,0x555766,'wall')
 }
 for(let i=0;i<5;i++){
   const y=-.48+i*.3
   line([[-182.64,y,-278],[-182.15,y-1.32,-273.86],[-182.09,y-1.48,-269.36],[-182.74,y+.64,-261]],.098,black)
 }
}
// Both surfaces share a world-space ripple field, including the threshold.
// The sump is shallow enough to see the submerged slabs through the water.
function sumpWater(scene){
 const t={value:0}
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{t},side:T.DoubleSide,
   vertexShader:`varying vec3 wp;
   void main(){
     wp=(modelMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
   fragmentShader:`varying vec3 wp;uniform float t;
   void main(){
     vec2 p=wp.xz;
     float a=sin(p.x*3.1+sin(p.y*1.8+t*.81)+t*1.28+sin(.76*p.x-.41*p.y));
     float b=cos(p.y*4.4+sin(p.x*2.6-t*.9)+t*.87+.87*cos(p.y*1.3+p.x*.57));
     float c=sin(p.y*14.2+p.x*3.8+.83*t+2.7*a+1.21*b);
     float d=cos(p.x*10.4+p.y*6.6+1.4*b-.88*t+1.46*c);
     vec3 eye=normalize(cameraPosition-wp);
     vec3 v=reflect(-eye,normalize(vec3(.052*a+.031*d,1.,.047*b+.021*c)));
     float light=1.-smoothstep(-157.,-151.,p.x);
     float horizon=pow(1.-max(0.,eye.y),3.);
     float edge=min(min(p.x+183.,-132.-p.x),p.x< -155.?min(p.y+279.,-261.-p.y):min(p.y+270.,-263.-p.y));
     if(p.x< -155.&&(p.y< -270.||p.y> -263.))edge=min(edge,-155.-p.x);
     float caustic=smoothstep(.76,1.,.53*d+.47*c);
     float line=smoothstep(.81,.99,.55*c+.45*a);
     // Project the amber pipe bands, sky slit and blue grate onto the waves.
     vec2 wall=(vec2(-169.,-270.)+sign(v.xz)*vec2(14.,9.)-p)/(v.xz+vec2(.0001));
     float h=min(wall.x,wall.y);
     vec3 q=wp+h*v;
     float sky=smoothstep(2.2,4.4,q.y)*light;
     float pipe=step(wall.y,wall.x)*step(v.z,0.)*(1.-smoothstep(1.,2.15,abs(q.y+.62)));
     float glint=smoothstep(.78,.99,cos(.57*q.x+sin(q.z*.78)+d*.49));
     vec3 col=mix(vec3(.002,.018,.036),vec3(.001,.14,.176),(.59+.16*b+.13*d+.15*a)*light);
     col+=vec3(.022,.049,.081)*sky+vec3(.115,.039,.006)*pipe*(.57+.41*c);
     col*=.37+.63*smoothstep(0.,2.45,edge);
     col+=vec3(.12,.36,.43)*(.07*horizon+(.07+.32*glint)*line+.09*caustic);
     col+=vec3(.91,.44,.145)*glint*light*(.24*caustic+.13*line);
     col+=vec3(.04,.19,.26)*pow(max(0.,v.x),6.)*smoothstep(-161.,-134.,p.x)*(.4+.38*c);
     col+=vec3(.19,.28,.3)*(1.-smoothstep(.0,.13+.085*c,edge))*(.48+.34*d);
     gl_FragColor=vec4(col,.72+.09*horizon+.08*caustic);
     #include <colorspace_fragment>
   }`
 })
 const surfaces=[]
 for(const [x,z,w,d] of [[-169,-270,28,18],[-143.5,-266.5,23,7]]){
   const m=new T.Mesh(new T.PlaneGeometry(w,d),mat)
   m.rotation.x=-PI/2
   m.position.set(x,poolY,z)
   m.name='quay-sump'
   scene.add(m);surfaces.push(m)
 }
 return (time,cam)=>{
   t.value=time
   const {x,z}=cam.position
   for(const m of surfaces)m.visible=x<10&&z< -110&&z> -430
 }
}
