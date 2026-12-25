import {spall} from './spall.js'

// The stone cut shares this opening with bluffSolids. Keep both aisles
// dry all the way to the motor housings at the back of the recess.
export function pumpCut(solid,k,ivy){
 const sand=0xcab28d,bone=0xeedcb7,shadow=0x695b4a,ink=0x263036,
   rust=0x99442c,red=0xc54e28,tin=0x788283,y=-13.4
 k?.group('pumphut')
 function block(a,b,c,d,e,f,color,m='shell',opts){
   solid?.(a,b,c,d,e,f,opts)
   k?.slab(a,b,c,d,e,f,color,m)
 }
 block(50.12,65.85,-15,y,-283.84,-275.08,sand,'floor',{step:true})
 block(49.66,66.34,-14.5,-8.31,-275.94,-274.81,shadow)
 block(49.81,66.27,-9.71,-8.34,-280.37,-275.15,sand)
 block(49.86,50.97,y,-9.41,-280.51,-275.78,shadow)
 block(65.04,66.21,y,-9.41,-280.47,-275.74,shadow)
 // Follow the splayed bases and the actual back face of each pier.
 // The centre pier is a metre shallower than the clear aisle behind it.
 for(const [a,b,A,B,z,Z] of [[49.82,52.35,49.8,51.67,-281.2,-279.42],
     [56.26,57.8,56.74,57.44,-281.23,-279.92],[63.65,66.06,64.42,66.06,-281.19,-279.3]]){
   solid?.(a,b,y,-12.85,z,Z)
   solid?.((a+A)*.5,(b+B)*.5,-12.85,-11.68,z,Z)
   solid?.(A,B,-11.68,-9.6,z,Z)
 }
 // The buckled shutter hangs from the lintel. Use the same slat ends
 // for its torn outline, head clearance and shot collision.
 const shutter=Array.from({length:9},(_,i)=>[51.71+.41*i,-11.02-.16*Math.sin(i*1.17)-.12*i])
 solid?.(51.7,56.68,-10.27,-9.71,-280.56,-280.2)
 for(const [x,bottom] of shutter){
   solid?.(x-.18,x+.3,-10.82,-10.21,-280.83,-280.34)
   solid?.(x-.01,x+.424,bottom,-10.82,-281.01,-280.52)
 }
 solid?.(52.65,53,-11.89,-11.4,-280.96,-280.84)
 solid?.(53,54.44,-12.14,-11.84,-280.94,-280.71)
 solid?.(54.4,54.91,-12,-11.53,-280.8,-280.62)
 block(51,55.9,y,-12.19,-277.45,-275.83,0x464c48,'wall')
 block(61.82,65.08,y,-12.28,-277.26,-275.85,0x625c50,'wall')
 if(!k)return
 const {beam,profile,slab,line}=k
 // Three splayed concrete teeth. The outer edge of one bay has sheared
 // away, exposing the cage and a crushed rolling shutter.
 profile([[49.82,y],[52.35,y],[51.67,-11.27],[51.67,-10.62],[52.99,-9.6],[53.27,-8.63],[49.77,-8.38]],-281.2,-279.42,bone)
 profile([[56.26,y],[57.8,y],[57.44,-10.84],[58.3,-9.81],[58.72,-8.88],[55.06,-8.84],[55.17,-9.94],[56.74,-11.03]],-281.23,-279.92,0xd7c09a)
 profile([[63.65,y],[66.06,y],[66.06,-8.64],[63.84,-8.67],[63.59,-9.34],[63.76,-9.56],[63.56,-9.87],[64.42,-10.48]],-281.19,-279.3,bone)
 profile([[50,-8.52],[50,-9.28],[51.74,-10.05],[56.58,-10.05],[57.53,-9.78],[59.93,-9.78],
   [60.63,-9.51],[60.51,-9.28],[60.98,-9.34],[61.34,-8.98],[62.22,-9.26],[62.61,-9.05],
   [63.02,-9.56],[64.43,-9.74],[66,-9.53],[66,-8.46]],-281.26,-280.24,bone)
 for(const [a,b] of [[50.42,60.34],[63.15,65.22]]){
   slab(a,b,-9.28,-9.05,-281.29,-281.24,red,'wall')
   slab(a+.06,b-.13,-9.41,-9.36,-281.29,-281.24,rust,'iron')
 }
 for(const [u,h] of [[50.8,-12.3],[57,-12.87],[64.77,-12.54]]){
   for(let i=-1;i<=1;i++)slab(u+i*.157-.047,u+i*.157+.047,h,h+1.22,-281.26,-281.17,ink,'iron')
 }
 for(let i=0;i<5;i++){
   const z=-281.16+i*.182
   line([[59.8,-9.62,z],[61.06,-9.56-i*.04,z],[61.7,-9.71-i*.097,z-.04],[62.98,-9.48,z]],.036,rust)
 }
 for(let i=0;i<8;i++){
   const x=60.56+i*.336
   beam([x,-9.33,-281.05],[x+.19,-9.98-.46*Math.sin(i)**2,-281.34],.025,ink)
 }
 // Deep black reveals behind a buckled grille. Torn teeth and half a
 // rusted shutter still cling to the runners.
 slab(51.7,56.68,-10.27,-9.71,-280.56,-280.2,ink)
 for(const [i,[x,bottom]] of shutter.entries()){
   const top=[x,-10.21,-280.51],end=[x+.23,bottom,-280.83]
   beam(top,end,.22,i%3?0x625949:0x725541,'wall',4,true)
   beam([x,-10.34,-280.69],[x+.19,bottom,-281.01],.036,ink)
 }
 line([[51.8,-10.25,-281.02],[53,-11.89,-280.89],[54.4,-12.14,-280.75],[56.55,-10.17,-280.4]],.044,ink)
 line([[57.37,-9.59,-280.69],[58.29,-10.43,-280.8],[59.48,-10.78,-280.93],[60.66,-10.13,-280.87]],.039,0x141c20)
 for(let i=0;i<6;i++){
   const x=51.28+i*2.33
   slab(x,x+.24,y,-9.55,-276.09,-275.91,0x776958)
   slab(x+.24,x+2.25,-11.35,-11.07,-275.973,-275.93,rust)
   slab(x,x+.17,-9.91,-9.59,-280.37,-275.87,0x373634)
 }
 for(const x of [52,53.46,54.92,62.73,64.19]){
   const z=x>60?-277.28:-277.47
   for(const [r,d,c] of [[.54,.09,ink],[.462,.16,rust],[.315,.2,tin],[.213,.24,ink]])
     beam([x,-12.79,z+.05],[x,-12.79,z-d],r,c,'iron',12,true)
   line([[x,-12.35,z+.61],[x,-10.88,z+.61],[x,-10.6,z+.95],[x,-10.6,-275.79]],.2,rust,'iron',8)
   for(const h of [-11.98,-11.09])beam([x,h,z+.61],[x,h+.13,z+.61],.25,tin,'iron',8,true)
 }
 // A decommissioned breaker cabinet with no live indicators.
 slab(58.22,60.75,-12.51,-10.51,-276.18,-275.93,0x585952)
 slab(58.32,60.61,-12.41,-10.62,-276.2,-276.17,ink)
 for(let j=0;j<5;j++){
   const x=58.58+j*.43
   slab(x-.1,x+.12,-11.47,-10.88,-276.28,-276.19,j%2?rust:tin,'iron')
   line([[x,-11.51,-276.26],[x-.21,-11.85,-276.24],[x+.05,-12.6,-276.08],[x-.1,-13.45,-276.72]],.035,ink)
 }
 for(const [x,z,r] of [[63.84,-281.8,.82],[51.39,-281.98,.61],[56.86,-281.67,.38],[61.3,-276.98,.58]]){
   spall(k,x,y,z,1.09,.86,26,r,.27)
   spall(k,x,y,z-.57,1.5,.56,12,.29,.73)
 }
 spall(k,59.83,y,-282.56,3.26,1.08,29,.17,.73)
 spall(k,54.1,y,-278.2,2.67,1.17,34,.31,.45)
 for(const [x,z] of [[63.09,-281.82],[52.16,-281.54],[61.68,-278.76]]){
   beam([x,y+.32,z],[x+.63,y+.32,z-.64],.35,0x575d57,'iron',9,true)
   for(const t of [.08,.51,.87])beam([x+.63*t,y+.32,z-.64*t],[x+.63*t+.05,y+.32,z-.64*t-.05],.366,rust,'iron',9)
 }
 for(let j=0;j<6;j++)beam([51+j*.05,y+.07,-283.04],[51.67+j*.47,y+.07,-281.91+j*.14],.08,j%2?rust:ink)
 for(const x of [50.15,51.21,55.88,57.34,64.31,65.25])ivy.push([x,-8.56,-281.37,1.62,1.64+1.23*Math.sin(x)**2,'x',0,-1])
}
