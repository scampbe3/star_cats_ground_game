import {cableLookout} from './cable-lookout.js'
import {foreground} from './foreground.js'
import {onPlains} from './plains-bend.js'
import {site,flight,railRun} from './badlands-sites.js'
import {plainY,cableLane} from './wastes-land.js'
import {ground} from './heights.js'
import {incline} from './incline.js'
import {random} from './highland-stone.js'

const ink=0x1d242b,iron=0x41464d,steel=0x706c68,stone=0x857561,cast=0xb09c82
const rust=0x753c29,red=0xb7472c,bone=0xe1cca7,yellow=0xe4a443,glow=0xffd584
const step={step:true},sides=[-1,1]

// Fragments of the striped screen have fallen out to both sides of
// the footing. Use the broken top edges for the foot and fan contacts.
function masonry({X,Y,Z,k,profile,rod,solid,bounds},fragments){
 const bed=(x,z)=>ground(X+x,Z+z)-Y
 for(const [x,z,w,d,h,lean,paint] of fragments){
   const l=x-w/2,r=x+w/2,n=z-d/2,s=z+d/2,y=bed(x,z)
   const base=Math.min(y,bed(l,n),bed(l,s),bed(r,n),bed(r,s))-.24
   const top=[[l,y+h*.49-lean],[l+w*.19,y+h-lean],[r-w*.12,y+h+lean],[r,y+h*.58+lean]]
   profile([[l,base],...top,[r,base]],n,s,(paint||lean<0)?cast:stone,'wall')
   if(solid)for(let i=0;i<3;i++){
     const [u,a]=top[i],[v,b]=top[i+1]
     solid(...bounds(u,v,base,Math.max(a,b),n,s),incline('x',X+u,X+v,Y+a,Y+b,{bank:true,loose:h+Math.abs(lean)<=1.1}))
   }
   if(!paint||!k)continue
   const corners=[[.05,.27],[.95,.32],[.95,.53],[.11,.49]]
   profile(corners.map(([t,v])=>[l+w*t,y+h*v+lean*(2*t-1)]),n-.017,s+.017,paint,'wall')
   for(const f of [-.23,.04,.28]){
     const p=[x,y+h-.1,z+d*f],q=[x+lean,y+h+.22+f*.4,z+d*f]
     rod(p,q,.041,rust)
     rod(q,[q[0]+lean*1.9,q[1]+.24-f*.58,q[2]+.16],.041,rust)
   }
 }
}
function spalls({X,Y,Z,k,face},seed,piles){
 if(!k)return
 // Small, loose spalls thin out towards the tyre tracks. Bury every
 // vertex of the foot in the uneven ground under that particular chip.
 const bed=(x,z)=>ground(X+x,Z+z)-Y,rnd=random(seed)
 for(const [x,z,w,d,count] of piles){
   for(let i=0;i<count;i++){
     const a=rnd(0,6.28),t=Math.sqrt(rnd()),u=x+w*t*Math.sin(a),v=z+d*t*Math.cos(a)
     if(Math.abs(u)<4.46||u>0&&v>-.58&&v<4.7&&u<10.62)continue
     const y=bed(u,v),b=rnd(0,6.28),size=rnd(.09,.65-.42*t),h=size*rnd(.42,.97)
     const color=k.mul([stone,cast,steel,cast,rust,stone,bone][i%7],rnd(.72,1.12))
     const base=[],rim=[]
     for(let j=0;j<5;j++){
       const angle=b+j*Math.PI*.4,p=size*Math.cos(angle),q=size*.76*Math.sin(angle)
       base.push([u+p,Math.min(y-.12,bed(u+p,v+q)-.08),v+q])
       rim.push([u+p*.53+size*.13,y+h+p*.18+q*.14,v+q*.46])
     }
     for(let j=0;j<5;j++){
       const a=(j+1)%5
       face([base[j],rim[j],rim[a],base[a]],color,'wall')
     }
     face(rim.reverse(),k.mul(color,1.27),'wall')
   }
 }
}

function rubble(a){
 masonry(a,[
   [-11.8,-2.04,2.37,1.13,1.26,-.22,red],[-9.62,-2.47,1.94,1.28,1.01,.31],
   [-11.14,-3.54,1.46,1.06,.77,.19],[-8.2,-3.27,1.36,.77,.54,-.21,red],
   [-9.74,-4.29,1.19,.71,.45,.12],[-7.14,-4.97,.94,.79,.35,-.12],
   [-9.06,.26,2.4,1.21,1.12,-.31,red],[-7.54,1.39,1.43,1.04,.63,.22],
   [-11.17,1.43,1.82,1.31,.84,.24],[-9.43,2.38,1.23,.85,.46,-.14],
   [10.86,-1.53,1.86,1.36,1.04,.24,red],[9.29,-2.19,1.14,.97,.59,.24],
   [12.3,-3.06,2.13,1.1,1.09,-.38],[11.01,-3.32,1.31,.9,.61,.07],
   [8.37,-3.03,1.42,.82,.45,-.08],[9.96,5.3,2.15,.87,.73,.19,red],
   [8.81,6.27,1.07,.75,.48,-.18]
 ])
 // One broken length of the missing boom still has its warning bands.
 const end=i=>[-11.44+i*.63,2.39-i*.3,-2.57-i*.35]
 for(let i=0;i<8;i++){
   const p=end(i),q=end(i+1)
   a.rod(p,q,.178,i%2?red:bone)
   a.solid?.(...a.bounds(p[0],q[0],q[1]-.13,p[1]+.13,q[2]-.09,p[2]+.09))
 }
 spalls(a,1239,[[-9.4,-3.12,5.5,4.3,67],[-8.73,1.52,4.7,3.53,47],
    [9.86,-2.59,4.85,3.86,54],[9.69,5.8,4.72,2.93,34]])
}

function barrier({block,box,rod,solid,bounds},x,z,dx,dy,count){
 block(x-.55,x+.55,-.66,.42,z-.16,z+1.37,stone)
 block(x-.4,x+.4,.42,1.68,z+.16,z+1.06,iron,'iron')
 box(x-.41,x+.41,.83,1.13,z+.15,z+1.07,red)
 rod([x,1.35,z+.23],[x,1.35,z-.19],.39,ink,10)
 rod([x,1.35,z-.18],[x,1.35,z-.3],.21,rust,8)
 rod([x,1.35,z-.29],[x,1.35,z-.37],.103,steel,6)
 const p=t=>[x+dx*t,1.35+dy*t,z]
 for(let i=0;i<count;i++){
   const l=p(i*.44),r=p((i+1)*.44)
   rod(l,r,.19,i%2?bone:red)
   solid?.(...bounds(Math.min(l[0],r[0])-.13,Math.max(l[0],r[0])+.13,
     Math.min(l[1],r[1])-.13,Math.max(l[1],r[1])+.13,z-.14,z+.14))
 }
}

// The first toll station has lost its far wall and one of its lifting
// arms. The other arm is jammed high, with the piston still extended.
function toll(a){
 const {block,box,rod,wire,profile,sheet,trunk,drum}=a
 barrier(a,-5.12,-1.8,.95,-.31,3)
 barrier(a,5.12,-1.8,-.26,.966,10)
 rod([5.67,.7,-1.83],[4.82,2.78,-1.83],.108,rust,7)
 rod([4.82,2.78,-1.83],[4.43,3.74,-1.83],.065,steel,7)
 wire([-3.9,.97,-1.8],[-5,1.44,-1.8],.71,.031)
 // One end of the screen fell against a cracked revetment.
 block(-14,-5.41,-.92,1.14,-1.22,-.52,stone)
 block(-11.44,-10.92,1.14,3.34,-1.24,-.54,cast)
 block(-7.86,-7.36,1.14,1.91,-1.24,-.54,cast)
 for(const [i,x] of [-10.71,-9.89,-9.07,-8.25].entries()){
   const y=3.21-i*.47
   block(x-.39,x+.39,1.13,y,-.97,-.78,i===2?rust:steel,'iron')
   for(let m=-1;m<=1;m++)box(x+m*.24-.04,x+m*.24+.04,1.14,y,-1.05,-.95,iron)
 }
 rod([-11.38,3.27,-1.11],[-6.43,1.02,-1.11],.106,ink)
 for(const x of [-11.27,-11.1,-7.75,-7.58])rod([x,1.82,-.91],[x+.34,x<-9?3.98:2.4,-1],.035,rust)
 drum(-6.51,ground(a.X-6.51,a.Z-2.07)-a.Y-.08,-2.07,rust)
 rubble(a)
 // An open-sided weigh booth with a ripped awning, a dead radio and a
 // desk visible through the slot. The shallow step faces the wheel ruts.
 block(5.6,10.56,-.61,.46,-.54,4.52,cast,'floor',step)
 block(5.04,5.61,-.3,.21,1.21,3.95,stone,'floor',step)
 block(10.08,10.48,.46,3.73,-.45,4.46,stone)
 block(5.83,10.1,.46,3.73,4.12,4.47,iron,'shell')
 block(5.83,10.1,.46,1.61,-.44,-.11,cast)
 block(5.83,10.1,2.67,3.73,-.44,-.11,iron,'shell')
 block(5.83,6.12,.46,2.69,-.42,1.08,iron,'iron')
 block(5.83,6.12,.46,3.73,3.62,4.2,iron,'iron')
 block(5.83,6.12,2.87,3.73,-.35,3.65,rust,'iron')
 block(5.55,10.79,3.73,3.99,-.78,4.74,stone,'floor')
 box(5.81,10.53,1.02,1.33,-.46,-.43,red,'wall')
 block(6.07,9.75,1.48,1.62,-.14,.54,rust,'iron')
 box(8.13,9.05,1.62,2.08,.09,.46,ink)
 for(const x of [6.1,7.47,9.67])rod([x,1.6,-.29],[x,2.69,-.29],.085,ink)
 for(let i=0;i<8;i++)box(6.3+i*.44,6.48+i*.44,2.97,3.58,-.48,-.43,steel)
 for(const x of [6.52,10.04])rod([x,3.76,-.61],[x,3.07,-2.22],.067,iron)
 for(let i=0;i<8;i++){
   const x=6.5+.45*i,h=i===2?.64:i===3?.37:1
   sheet([[x,3.72,-.62],[x+.45,3.72,-.62],[x+.45,3.11,-2.18],
     [x,3.72-.64*h,-.62-1.57*h]],i===4?rust:red,'wall')
 }
 trunk(9.2,.46,3.42,1.55,steel)
 // The drive motor in the roof scanner has seized on its bearing.
 block(8.01,9.28,3.99,4.56,.59,1.73,ink,'iron')
 profile([[8.04,4.01],[9.26,4.01],[9.37,4.59],[8.14,4.59]],.53,.59,steel)
 rod([8.64,4.5,1],[8.64,4.97,1],.29,rust,9)
 rod([8.64,5.04,.91],[8.64,5.04,1.29],.56,iron,10)
 rod([8.64,5.04,.85],[8.64,5.04,.92],.42,ink,10)
 rod([8.64,5.04,.8],[8.64,5.04,.86],.23,rust,9)
 for(const j of sides)rod([8.64+j*.36,4.89,1],[8.64+j*.87,5.81+j*.32,1],.077,iron)
 wire([8.55,4.72,1.21],[9.32,4.28,1.15],.37,.06)
 // The gutted controller still hangs on the back of the hut.
 block(6.47,7.98,1.05,2.75,4.46,4.81,rust,'iron')
 box(6.58,7.88,1.14,2.66,4.79,4.84,ink)
 for(let i=0;i<5;i++){
   const x=6.7+.244*i
   rod([x,2.64,4.86],[x+.04,1.27+i*.22,4.89],.089,i%2?red:steel,6)
 }
 wire([7.93,1.86,4.74],[9.49,2.56,4.51],.88,.043)
 box(9.32,9.86,2.17,2.78,4.43,4.69,iron)
 box(8.24,9,1.7,2.01,.45,.49,steel)
 for(let i=0;i<4;i++)box(8.3+i*.15,8.39+i*.15,1.76,1.84,.48,.51,rust)
}

// Rockfall sheared the outer end of the booth off its posts. The roof
// still rests on the old kiosk, tilted down toward the surviving arm.
function archToll(a){
 const {block,box,rod,wire,profile,trunk,drum,solid,bounds}=a
 barrier(a,-4.41,-3.02,.19,.98,9)
 rod([-4.82,.78,-3.08],[-4.09,3.07,-3.08],.079,steel,7)
 block(-7.18,-4.05,-.52,.38,-1.58,2.22,cast,'floor',step)
 block(-7.18,-6.9,.38,3.8,-1.52,2.11,iron,'shell')
 for(const z of [-1.37,1.85]){
   block(-6.92,-4.19,.38,1.41,z-.12,z+.12,cast)
   box(-6.94,-4.17,.68,1.03,z-.15,z+.15,red,'wall')
   block(-4.45,-4.17,1.41,2.81,z-.13,z+.13,iron,'iron')
   rod([-6.83,2,z],[-5.39,3.13,z],.096,rust)
 }
 block(-6.89,-4.23,1.4,1.53,-1.65,-.9,iron,'iron')
 box(-6.61,-5.91,1.53,1.88,-1.51,-1.04,rust)
 for(const x of [-6.53,-6.34,-6.15])box(x,x+.08,1.57,1.81,-1.54,-1.5,ink)
 wire([-6.16,1.59,-1.03],[-6.85,.65,-.59],.42,.035)
 trunk(-5.15,.38,1.17,1.27,steel)
 const l=-7.33,r=-3.74,cap=x=>3.1-.35*(x+4.2)
 const plate=(n,s,drop,c)=>profile([[l,cap(l)],[r,cap(r)],[r,cap(r)-drop],[l,cap(l)-drop]],n,s,c)
 plate(-1.92,2.37,.41,iron)
 plate(-1.99,-1.92,.25,red)
 for(const z of [-1.64,-.43,.74,2.03])rod([l,cap(l),z],[r,cap(r),z],.084,rust)
 solid?.(...bounds(l,r,cap(r)-.41,cap(l),-1.92,2.37),incline('x',a.X+l,a.X+r,a.Y+cap(l),a.Y+cap(r)))
 // The near head of the traffic signal is out. A torn wire trails
 // from the other housing down to the crushed switch box.
 wire([-4.32,2.8,-1.91],[-6.61,3.52,-1.91],.63,.053)
 block(4.75,7.38,-.42,1.12,-1.47,-.62,stone)
 block(6.4,7.2,1.12,2.25,-1.43,-.67,cast)
 block(5.23,5.53,1.12,4.22,-1.29,-.96,rust,'iron')
 block(4.94,5.82,3.08,4.79,-1.53,-.81,iron,'iron')
 for(const h of [3.51,4.33]){
   rod([5.38,h,-1.48],[5.38,h,-1.76],.37,ink,10)
   rod([5.38,h,-1.75],[5.38,h,-1.81],.28,h>4?0xc95724:steel,10)
   box(4.95,5.81,h+.31,h+.4,-1.98,-1.5,rust)
 }
 block(4.46,5.31,-.24,.88,-2.1,-1.46,iron,'iron')
 wire([5.75,3.17,-1.5],[5.16,.71,-2.1],1.34,.05)
 for(const x of [6.49,6.75,7.05])rod([x,2.24,-1.03],[x-.32,2.82+.29*Math.cos(x*19),-1.25],.05,rust)
 drum(4.63,-.2,2.33,rust)
 masonry(a,[[6.69,-2.13,1.53,1.04,1.02,.33,red],[5.7,-2.91,1.14,.83,.61,.17],
   [4.87,-3.54,.9,.54,.41,.14],[5.71,.37,1.87,1.1,.87,-.22,red],
   [6.57,1.91,1.26,.92,.53,.14],[-5.94,-3.44,1.21,1.28,.82,-.11,red],
   [-5.37,-4.63,1.3,.9,.43,-.13],[-5.91,3.12,1.36,1,.69,.04]])
 spalls(a,1211,[[-5.67,-4.06,1.71,2.06,23],[5.66,-2.78,2.36,2.45,29],[-5.94,3.5,1.49,1.2,14]])
}

// The surviving freight doors retract into the piers. Sloped braces
// and an armoured gallery support the watch room on the far side.
function checkpoint(a){
 const {block,box,rod,profile,trunk,drum,wire}=a
 for(const j of sides){
   const x=5.9*j,l=4.84*j
   block(x-.97,x+.97,-1,5.62,-1.51,2.06,cast)
   box(x-1,x+1,3.41,3.97,-1.57,2.09,red,'wall')
   block(l-1.09,l+1.09,-.47,5.36,-.94,-.48,iron,'iron')
   for(let i=0;i<6;i++){
     const u=l-.99+i*.34
     box(u,u+.12,.07,5.27,-1.02,-.45,i%2?steel:iron)
   }
   for(const y of [.27,2.04,4.81]){
     box(l-1.09,l+1.09,y,y+.22,-1.13,-.36,ink)
     box(l-1.07,l+1.07,y+.04,y+.18,-1.15,-1.12,yellow)
   }
   block(3.8*j-.1,3.8*j+.1,-.45,5.42,-1.2,-.34,rust,'iron')
   box(x-.64,x+.64,1.13,4.9,-1.72,-1.5,ink)
   for(const u of [x-.31,x+.31]){
     rod([u,1.09,-1.76],[u,3.11,-1.76],.203,red,8)
     rod([u,3.04,-1.76],[u,4.88,-1.76],.119,steel,8)
   }
   block(x-.87,x+.87,-.66,1.42,-2.26,-1.47,stone)
   box(x-.45,x+.45,4.29,4.84,-2,-1.69,ink)
   box(x-.32,x+.32,4.36,4.72,-2.03,-1.96,glow,'lamp')
   // Step the curtain up both banks, burying the last bay inside the
   // rock spur. Keep the first pair tucked under the gallery landing.
   for(const [i,h] of [3.15,4.18,5.11,6.47,7.62,9.12,10.73].entries()){
     const u=j*(8.04+2.34*i),n=i<2?.17:-.68,s=i<2?.81:1.12
     const band=i<2?2.3:h-1.68
     block(u-1.17,u+1.17,-1,h,n,s,i%2?stone:cast)
     box(u-1.16,u+1.16,band,band+.43,n-.04,s+.04,red,'wall')
     block(u-.19,u+.19,-.41,h+.21,n-.27,s+.17,iron,'iron')
     box(u-1.17,u+1.17,h-.19,h+.05,n-.063,s+.064,steel)
     if(i>=2){
       block(u-.46,u+.46,-.64,band-.29,n-.92,n-.17,stone)
       rod([u,band-.3,n-.71],[u,h-.35,n-.21],.187,rust)
       box(u-.22,u+.22,h-.95,h-.68,n-.31,n-.19,yellow)
     }
     if(i===6)continue // Terminate the wire where the coping enters rock.
     for(const d of [-.81,0,.81])rod([u+d,h-.14,n+.31],[u+d,h+.81,n-.33],.085,rust)
     rod([u-.96,h+.62,n-.2],[u+.96,h+.62,n-.2],.041,ink)
   }
   const u=j*6.94
   block(u-1.94,u+1.94,-.54,1.38,-5.07,-4.24,stone)
   box(u-1.83,u+1.83,.84,1.26,-5.11,-5.06,ink)
   for(let i=0;i<5;i++){
     const v=u-1.81+i*.7
     profile([[v,.84],[v+.34,.84],[v+.65,1.26],[v+.31,1.26]],-5.14,-5.1,yellow)
   }
 }
 block(-11.91,10.5,5.51,6.1,-2.18,2.25,stone,'floor',step)
 box(-11.93,10.52,5.69,5.95,-2.2,2.28,red,'wall')
 for(const z of [-1.79,1.82]){
   block(-5.5,5.5,5.19,5.52,z-.19,z+.19,ink,'iron')
   for(const x of [-2.77,2.77])box(x-.78,x+.78,5.13,5.2,z-.09,z+.09,glow,'lamp')
 }
 railRun(a,-6.16,10.32,6.1,-2.01)
 railRun(a,-6.16,6.23,6.1,2.11)
 block(10.3,10.49,6.1,7.18,-2.05,2.2,iron,'iron',{cameraPass:true})
 // Rear steps give access to a firing slit looking back down the wash.
 flight(a,8.27,12.25,.85,-1)
 block(-11.6,-6.14,6.1,7.23,-2.05,-1.65,cast)
 block(-11.6,-6.14,6.1,7.47,1.79,2.21,iron,'shell')
 block(-11.6,-6.14,8.37,9.62,1.79,2.21,iron,'shell')
 for(const [l,r] of [[-11.6,-9.62],[-7.35,-6.14]])
   block(l,r,7.47,8.37,1.79,2.21,iron,'shell')
 for(const y of [7.43,8.36])box(-9.7,-7.25,y,y+.09,1.73,2.29,rust)
 for(let i=0;i<4;i++)box(-9.4+.55*i,-9.31+.55*i,7.47,8.37,2.07,2.24,ink)
 box(-11.64,-6.11,6.23,6.64,2.2,2.24,red)
 block(-11.72,-11.31,6.1,9.62,-1.85,1.85,cast)
 block(-6.64,-6.14,6.1,9.62,-1.69,-1.22,iron,'iron')
 block(-6.64,-6.14,6.1,9.62,1.27,1.81,iron,'iron')
 block(-11.6,-6.14,8.44,9.63,-2.06,-1.65,ink,'iron')
 block(-11.99,-5.87,9.61,9.92,-2.89,2.34,cast,'floor')
 for(const x of [-11.33,-9.53,-7.8,-6.32]){
   block(x-.103,x+.103,7.23,8.46,-2.07,-1.65,iron,'iron')
   rod([x,8.47,-2.04],[x,9.65,-2.79],.089,red)
 }
 for(let i=0;i<12;i++)box(-11.53+i*.45,-11.21+i*.45,8.65,9.53,-2.16,-2.05,steel)
 box(-11.68,-6.09,6.26,6.69,-2.08,-2,red,'wall')
 trunk(-10.06,6.1,1.07,1.56,rust)
 // A salvaged switching panel hangs over the battery locker.
 block(-11.3,-10.92,6.12,8.6,-1.08,.94,iron,'iron')
 for(const z of [-.54,.35]){
   box(-10.94,-10.85,7.41,8.43,z-.38,z+.38,ink)
   box(-10.87,-10.83,7.86,8.31,z-.28,z+.28,z<0?steel:0x4fafb2,z<0?'iron':'lit')
   for(let j=0;j<3;j++)box(-10.86,-10.79,7.52,7.69,z-.26+.2*j,z-.16+.2*j,j===1?red:steel)
 }
 wire([-11,8.55,.5],[-11,9.66,1.19],.13,.046)
 box(-9.49,-8.14,9.44,9.63,-.25,.16,ink)
 box(-9.31,-8.3,9.4,9.45,-.19,.1,glow,'lamp')
 block(-11.42,-10.27,-.74,5.52,-1.87,1.55,stone)
 block(-10.26,-6.85,4.71,5.52,-1.89,-1.34,cast)
 for(let i=0;i<6;i++)box(-10.04,-7.1,1.1+i*.5,1.37+i*.5,-.07,.2,iron)
 drum(-9.08,-.1,-1.08,red,.47,1.25)
 trunk(-7.74,-.21,-1.25,1.23,steel)
 wire([-10.18,4.68,-1.54],[-6.99,4.68,-1.54],1.43,.058)
 block(9.07,10.19,-.28,5.54,-1.45,.8,stone)
 for(const x of [6.72,9.81])block(x-.126,x+.126,.11,3.83,5.87,6.12,iron,'iron')
 block(6.87,9.07,-.33,3.43,-1.05,.15,iron,'iron')
 for(let i=0;i<4;i++){
   const u=7.22+i*.49
   rod([u,1.17,-1.1],[u,3.32,-1.1],.18,i===2?rust:steel,8)
   rod([u,3.29,-1.1],[u,5.54,-1.1],.079,ink,8)
 }
 block(-10.63,-8.81,9.92,10.63,-.28,1.18,iron,'iron')
 rod([-9.7,10.42,.32],[-9.7,12.28,.32],.097,iron,7)
 rod([-9.7,12.25,.32],[-9.7,12.52,.32],.163,red,8,'lit')
}

// The upper post was the tensioning house of the cable crossing. Both
// sides still have their cable drums, but only one drum carries rope.
function spanPost(a){
 const {block,box,rod,profile,wire,solid,bounds}=a
 const blue=0x425354
 // Stair foot is on the descending mine road. The gallery and cabin
 // rest on top of the two gate piers, spanning the open traffic lane.
 const deck=5
 flight(a,-9,12,deck-5.25,-1,1.36)
 block(-10.55,10.98,4.53,deck,-2.22,2,stone,'floor',step)
 box(-10.57,11,4.62,4.89,-2.25,2.04,red,'wall')
 railRun(a,-10.43,5.29,deck,-2.1)
 railRun(a,-7.72,5.29,deck,1.91)
 for(const x of [-10.11,-7.89]){
   block(x-.17,x+.17,-.73,2.72,6.83,7.17,iron,'iron')
   rod([x,1.37,7],[x,3.53,4.46],.155,iron)
 }
 // The handrail vanishes into the steep rock on the west. The east
 // curtain runs uphill until it meets the second natural rock face.
 for(const [i,[l,r,h]] of [[-13.7,-10.55,8.27],[10.98,13.7,8.32],[13.7,16.5,9.5],
      [16.5,19.3,10.3],[19.3,22.1,11.25]].entries()){
   const x=(l+r)/2
   block(l,r,-.8,h,-.82,.94,cast)
   block(x-.29,x+.29,-.47,h+.26,-1.15,1.17,stone)
   box(l,r,h-1.38,h-.95,-.86,.98,red,'wall')
   box(l,r,h-.21,h+.05,-.89,1,iron)
   box(x-.19,x+.19,h-.86,h-.73,-1.18,-1.12,yellow)
   if(i===4)continue
   for(const d of [-.92,0,.92])rod([x+d,h-.17,-.28],[x+d,h+.89,-1.11],.081,rust)
   rod([x-1.19,h+.6,-.91],[x+1.18,h+.6,-.91],.048,ink)
 }
 for(const j of sides){
   const x=j*6.94,u=j*(cableLane/2+.66)
   block(x-1.62,x+1.62,-.86,4.53,-1.71,1.67,cast)
   const v=j*9.26
   block(v-.74,v+.74,-.5,4.53,-.72,.76,stone)
   box(x-1.64,x+1.64,2.98,3.57,-1.76,1.72,red,'wall')
   block(u-.66,u+.66,-.58,4.54,-.77,.49,blue,'shell')
   for(const d of sides){
     const z=d>0?.52:-.8
     for(const p of [-.51,-.16,.19,.54])box(u+p-.08,u+p+.08,-.24,4.53,z-.08,z+.08,iron)
     for(const y of [.54,1.89,3.52])box(u-.66,u+.66,y,y+.21,z-.12,z+.12,y>3?yellow:rust)
     const edge=j*(cableLane/2+.11)
     block(edge-.11,edge+.11,-.45,4.5,z-.18,z+.18,rust,'iron')
     // Triangular gussets help carry the overhang on both sides.
     const b=d*1.47
     profile([[j*5.33,2.28],[j*3.59,4.29],[j*5.33,4.29]],b-.16,b+.16,iron)
     rod([j*5.36,2.23,b],[j*3.6,4.35,b],.19,rust)
   }
   // Curved cable jackets lead back to the armoured doors.
   const c=j*6.88
   block(c-1.21,c+1.21,-.51,1.18,-2.67,-1.69,stone)
   solid?.(...bounds(c-1.16,c+1.16,1.18,3.53,-2.69,-1.68))
   for(const [z,t,r,tint] of [[-1.61,-1.9,1.18,iron],[-1.9,-2.29,.81,rust],
      [-2.29,-2.51,1.18,blue],[-2.51,-2.59,.97,ink],[-2.59,-2.73,.41,red],[-2.73,-2.84,.18,steel]])
     rod([c,2.36,z],[c,2.36,t],r,tint,14)
   if(j<0)for(let i=0;i<5;i++){
     const z=-1.91-i*.074
     rod([c,2.36,z],[c,2.36,z-.062],1.06,ink,14)
   }
   for(let i=0;i<6;i++){
     const b=i*Math.PI/3+j*.36
     const spoke=r=>[c+r*Math.cos(b),2.36+r*Math.sin(b),-2.61]
     rod(spoke(.39),spoke(.98),.093,steel)
   }
   wire([c-j*.79,2.48,-2.2],[j*4.89,1.13,-1.81],1.04,.082)
   rod([j*4.89,1.13,-1.94],[j*4.89,1.13,-.74],.138,rust,7)
   box(c-.98,c+.98,3.82,4.41,-1.94,-1.68,ink)
   for(const p of [-.61,0,.61])box(c+p-.24,c+p+.24,3.96,4.28,-1.98,-1.92,
     p===.61&&j>0?steel:glow,p===.61&&j>0?'iron':'lamp')
 }
 for(const z of [-1.48,1.47]){
   block(-5.33,5.33,4.14,4.54,z-.18,z+.18,ink,'iron')
   for(const x of [-2.34,2.34])box(x-.8,x+.8,4.08,4.15,z-.08,z+.08,glow,'lamp')
 }
 // The enclosed controls sit in the flared eastern abutment. The
 // observation slit overlooks both the span and the approaching road.
 block(10,10.98,-.6,4.53,-1.62,1.61,cast)
 block(10.57,10.98,deck,8.61,-2.14,1.92,stone)
 for(const [z,sign] of [[-1.94,-1],[1.74,1]]){
   block(5.17,10.57,deck,6.18,z-.17,z+.17,cast)
   block(5.17,10.57,7.47,8.61,z-.17,z+.17,blue,'shell')
   box(5.15,10.59,5.32,5.76,z-.2,z+.2,red,'wall')
   box(5.08,10.81,6.15,6.27,z-.38,z+.38,iron)
   for(const x of [5.32,7.13,9.26,10.44]){
     block(x-.11,x+.11,6.18,7.48,z-.15,z+.15,iron,'iron')
     rod([x,7.44,z],[x,8.65,z+sign*.73],.112,rust)
   }
 }
 for(const z of [-1.61,1.43])block(5.16,5.46,deck,8.61,z-.26,z+.26,iron,'iron')
 block(5.16,5.46,7.52,8.61,-1.41,1.22,blue,'shell')
 block(4.87,11.26,8.61,8.97,-2.86,2.64,cast,'floor')
 box(4.84,11.29,8.65,8.79,-2.89,2.66,rust)
 // A bank of paired tension gauges faces the crew at the bridge end.
 block(7.39,9.71,deck,6,-1.72,-.85,blue,'iron')
 box(7.32,9.79,6,6.1,-1.69,-.78,ink)
 for(const x of [8,9.1]){
   box(x-.45,x+.45,6.1,6.61,-1.57,-1.25,iron)
   box(x-.38,x+.38,6.18,6.55,-1.26,-1.22,ink)
   for(const u of [-.21,0,.21])box(x+u-.06,x+u+.06,6.21,6.34+(u+.21)*.39,-1.225,-1.2,glow,'lit')
   rod([x,6.09,-.98],[x+.05,6.24,-1],.065,red,7)
 }
 a.trunk(9.36,deck,1.07,1.26,rust)
 box(7.21,8.87,8.46,8.61,-.39,.16,ink)
 box(7.29,8.8,8.43,8.47,-.3,.07,glow,'lamp')
 // One dented shroud is missing, exposing the fan and drive shaft.
 block(7.84,10.09,8.97,10,-1.37,.69,iron,'iron')
 for(let i=0;i<5;i++)box(7.94,8.83,9.01+i*.2,9.14+i*.2,-1.45,-1.34,steel)
 rod([9.44,9.48,-1.32],[9.44,9.48,-1.54],.48,ink,12)
 for(let i=0;i<4;i++){
   const b=i*Math.PI*.5+.4
   rod([9.44,9.48,-1.56],[9.44+.41*Math.cos(b),9.48+.41*Math.sin(b),-1.56],.109,steel)
 }
 rod([9.44,9.48,-1.49],[9.44,9.48,-1.66],.136,rust,8)
 wire([7.86,9.37,-.91],[6.11,8.99,-.8],.11,.07)
 rod([6.11,8.96,-.8],[6.11,11.26,-.8],.103,ink,7)
 rod([6.11,11.24,-.8],[6.11,11.52,-.8],.18,0xe66937,7,'lit')
}

// The last checkpoint was built into the two spurs either side of the
// bend. The drive wheels sit outside the roadway, on armoured cheeks.
function bridgeGate(a){
 const {block,box,rod,wire,profile,solid,bounds}=a
 const teal=0x366362
 for(const j of sides){
   const x=j*9.69
   const cut=(p,n,s,c,m)=>profile(p.map(([u,h])=>[u*j,h]),n,s,c,m)
   block(x-2.29,x+2.29,-1.8,5.13,-3,3,cast)
   block(x-1.95,x+1.95,-1.8,1.64,-4.06,-3,stone)
   box(x-2.31,x+2.31,2.96,3.7,-3.06,3.04,red,'wall')
   box(x-1.81,x+1.81,.63,1.32,-4.09,-4,ink)
   for(let i=0;i<5;i++){
     const u=x-1.78+.69*i
     profile([[u,.66],[u+.34,.66],[u+.65,1.29],[u+.31,1.29]],-4.12,-4.08,yellow)
   }
   // The leaves have been wound all the way up into the head beam.
   const u=6.37*j
   block(u-1.09,u+1.09,-.94,5.16,-.82,.82,iron,'shell')
   for(const z of sides){
     for(let i=-2;i<=2;i++){
       const v=u+i*.43
       box(v-.07,v+.07,-.33,5.16,z*.85-.11,z*.85+.11,i===-j?rust:steel)
     }
     for(const h of [.54,2.27,4.29])
       box(u-1.09,u+1.09,h,h+.25,z-.082,z+.082,ink)
     cut([[7.42,2.7],[7.42,5.14],[4.88,5.14]],z*2.69-.24,z*2.69+.24,iron,'shell')
     rod([7.4*j,2.67,z*2.69],[4.84*j,5.17,z*2.69],.22,rust)
     box(5.29*j-.1,5.29*j+.1,-.4,5.14,.94*z-.19,.94*z+.19,red)
   }
   // Recessed rollers, bands and the still-taut lifting cables.
   cut([[7.84,1.61],[11.54,1.61],[12.31,5.98],[11.38,8.36],[8,8.36],[7.07,5.98]],-3.48,-2.96,teal,'wall')
   solid?.(...bounds(x-1.94,x+1.94,1.64,8.36,-3.81,-2.96))
   for(const side of sides){
     const v=x+side*1.57
     rod([v,1.6,-3.69],[v,5.87,-3.69],.167,ink,7)
     rod([v,1.59,-3.69],[v,3.57,-3.69],.296,rust,8)
     rod([v,3.43,-3.69],[v,3.74,-3.69],.32,steel,8)
     rod([v,6.38,-3.69],[v,7.9,-3.52],.16,iron)
   }
   for(const [n,s,r,c] of [[-3.82,-3.39,1.76,ink],[-4.06,-3.81,1.63,rust],
     [-4.11,-4.05,1.35,iron],[-4.3,-4.08,.68,red],[-4.43,-4.27,.34,steel]])
     rod([x,5.98,n],[x,5.98,s],r,c,16)
   for(let i=0;i<8;i++){
     const d=i*Math.PI/4+.13*j
     const at=r=>[x+r*Math.sin(d),5.98+r*Math.cos(d),-4.13]
     rod(at(.56),at(1.37),.112,steel)
   }
   box(x-1.12,x+1.12,7.77,8.26,-3.84,-3.4,ink)
   for(const v of [-.67,0,.67])box(x+v-.23,x+v+.23,7.86,8.14,-3.87,-3.81,glow,'lamp')
   // A short curtain of concrete extends into each slope. Pieces of
   // the wire lean out over the broken coping.
   const end=j>0?20:24
   for(let i=0;i<5;i++){
     const v=j*(end+1.35+2.7*i),h=4.62+.84*i+.38*Math.sin(i*5+j)
     block(v-1.35,v+1.35,-3.1,h,-.87,.8,i%2?cast:stone)
     box(v-1.36,v+1.36,3,3.64,-.907,.83,red,'wall')
     block(v-.21,v+.21,-2,h+.33,-1.27,1.1,iron,'shell')
     for(const dx of [-.93,0,.93])rod([v+dx,h,.14],[v+dx,h+1.19,-.74],.076,rust)
     rod([v-1.36,h+.78,-.47],[v+1.35,h+.78,-.47],.046,ink)
   }
 }
 // Leave a low roof between the winches. The bridge is visible over
 // this section from the captain's window high up the valley.
 block(-24,20,5.13,5.75,-3.16,3,stone,'floor',step)
 block(-8.08,8.08,5.75,6.89,-3.08,-2.62,cast)
 railRun(a,-15,-11.59,5.75,-2.95)
 railRun(a,-15,11.25,5.75,2.86)
 box(-8.03,8.03,5.75,6.33,-3.22,-3.06,red,'wall')
 for(const z of [-2.85,2.72]){
   block(-7.46,7.46,4.84,5.17,z-.23,z+.23,ink,'iron')
   for(const x of [-3.2,3.2])box(x-1.14,x+1.14,4.77,4.85,z-.18,z+.18,glow,'lamp')
 }
 block(-5.35,5.35,4.68,5.14,-.58,.58,rust,'iron')
 for(let i=-6;i<=6;i++){
   const x=i*.8
   profile([[x-.26,4.79],[x,4.17],[x+.26,4.79]],-.46,.46,steel)
   box(x-.18,x+.18,4.77,5.17,-2.67,2.51,iron)
 }
 for(const j of sides)for(let i=0;i<3;i++){
   const x=j*(3.58+1.7*i)
   block(x-.54,x+.54,6.87,7.39,-3.14,-2.54,iron,'shell')
 }
 // A steel shoe closes each shutter against the level bed of the wash.
 const sill=plainY-a.Y
 for(const [l,r] of [[-24,-11.98],[11.98,20]]){
   block(l,r,-2.6,5.13,-2.8,2.79,stone)
   box(l-.024,r+.024,2.95,3.69,-2.84,2.83,red,'wall')
   const x=(l+r)/2
   for(const z of sides){
     const f=z*2.87
     box(x-2.51,x+2.51,sill,4.62,f-.078,f+.078,ink)
     box(x-2.36,x+2.36,sill,sill+.13,f-.16,f+.16,ink)
     for(let i=0;i<8;i++){
       const y=sill+i*.503
       box(x-2.32,x+2.32,y,y+.413,f-.125,f+.125,i===5?rust:iron)
     }
     box(x-.94,x+.94,4.67,5.01,f-.29,f+.29,ink)
     box(x-.75,x+.75,4.64,4.69,f-.26,f+.26,glow,'lamp')
     for(const v of [l+.49,r-.49])block(v-.35,v+.35,-1.2,5.14,z*2.82-.43,z*2.82+.43,cast)
   }
 }
 // The exposed drive on the back of the west pier still has power.
 block(-10.94,-8.54,1.43,3.97,3.03,3.53,iron,'shell')
 box(-10.7,-8.78,1.56,3.8,3.5,3.58,ink)
 for(let i=0;i<5;i++){
   const x=-10.47+i*.36
   rod([x,1.73,3.59],[x,3.66,3.59],.13,i===2?red:steel,7)
   rod([x,3.83,3.29],[x,5.08,3.21],.081,rust,6)
 }
 wire([-10.37,1.45,3.39],[-11.77,3.24,3.11],1.16,.052)
 watchHouse(a)
}

// Climb the first flight to the wall walk, turn back up the other
// flight, then cross above the stairs into the high watch room.
function watchHouse(a){
 const {block,box,rod,trunk,wire,sheet,solid,bounds}=a
 const teal=0x366362,rail={cameraPass:true}
 flight(a,13.25,13,.5,-1)
 flight(a,17.56,3,5.75)
 block(11.25,15.25,10.63,11,3,13,steel,'floor',step)
 block(11.25,19.56,10.63,11,13,15.88,steel,'floor',step)
 railRun(a,11.32,19.46,11,15.8)
 for(const [x,n,s] of [[11.35,3,15.8],[15.14,3,13],[19.46,13,15.8]]){
   solid?.(...bounds(x-.065,x+.065,11,12.09,n,s),rail)
   for(const z of [n,s])rod([x,11,z],[x,12.09,z],.076,iron)
   for(const y of [11.58,12.09])rod([x,y,n],[x,y,s],.083,y>12?yellow:steel)
 }
 foreground(()=>{
   for(const x of [11.48,19.32]){
     block(x-.21,x+.21,-.8,10.63,15.22,15.64,iron,'shell')
     block(x-.39,x+.39,-.8,.96,15.03,15.83,stone)
     box(x-.23,x+.23,.98,1.56,15.19,15.67,red)
     rod([x,7.13,15.4],[x,10.66,13.19],.23,rust)
   }
 })
 for(const x of [11.34,15.14]){
   block(x-.16,x+.16,10.19,10.66,2.93,13.42,iron,'iron')
   for(let i=1;i<=(x<12?5:4);i++)rod([x,11,3+i*2],[x,12.1,3+i*2],.066,iron)
 }
 // The centre trestle supports both flights and the return walk.
 foreground(()=>{
   for(const x of [11.41,19.39]){
     const y=x<12?10.24:8.29
     block(x-.14,x+.14,-.6,y,7.86,8.14,iron,'iron')
     block(x-.29,x+.29,-.6,1.17,7.67,8.33,stone)
     for(const j of sides)
       rod([x,y-2.44,8],[x,y+(x<12?0:j*1.09),8+j*2.08],.126,rust)
   }
 })
 block(19.64,20,5.75,10.67,-3,3,stone)
 block(11.74,19.69,5.75,7.27,-2.97,-2.48,cast)
 block(11.74,19.69,8.63,10.65,-2.97,-2.48,teal,'shell')
 for(const x of [11.88,14.48,17.03,19.42]){
   block(x-.16,x+.16,7.27,8.63,-2.94,-2.48,iron,'iron')
   rod([x,8.68,-2.94],[x,10.63,-3.97],.145,rust)
 }
 for(const x of [11.73,19.69])block(x-.22,x+.22,5.75,10.66,2.28,2.92,iron,'shell')
 block(11.16,20.21,10.61,11,-4.12,3,cast,'floor',step)
 trunk(18.47,5.75,-1.62,1.77,rust)
 wire([12.02,10.53,-2.2],[17.72,10.53,-2.2],1.11,.061)
 // The lower post has an open side facing the walk. On the high
 // floor the entrance is at the back, in line with the catwalk.
 for(const [l,r,y] of [[-24,-15,5.75],[11.25,20,11]]){
   const x=(l+r)*.5,upper=l>0
   block(l,r,y,y+1.26,-3.08,-2.4,cast)
   block(l,r,y+2.44,y+3.67,-3.08,-2.4,iron,'shell')
   if(upper){
     block(l,l+.48,y,y+1.27,-2.4,2.84,stone)
     block(l,l+.48,y+2.31,y+3.67,-2.4,2.84,stone)
     for(const z of [-1.98,2.42])block(l,l+.48,y+1.27,y+2.31,z-.42,z+.42,stone)
     for(const z of [-.98,.27,1.52])block(l,l+.24,y+1.27,y+2.31,z-.07,z+.07,ink,'iron')
     box(l-.031,l+.47,y+.34,y+.91,-3.08,2.84,red,'wall')
     box(l-.22,l+.51,y+1.18,y+1.3,-1.68,2.22,iron)
   }else block(l,l+.48,y,y+3.67,-2.4,2.84,stone)
   if(upper)block(r-.43,r,y,y+3.67,-2.4,2.84,stone)
   else for(const z of [-2.19,2.18])block(r-.52,r,y,y+3.67,z-.54,z+.54,iron,'shell')
   block(upper?15.19:l,r,y,y+1.23,2.35,2.84,teal,'shell')
   block(upper?15.19:l,r,y+2.21,y+3.67,2.35,2.84,teal,'shell')
   block(r-1,r,y+1.23,y+2.21,2.35,2.84,teal,'shell')
   block(upper?15.19:l,upper?16:l+2,y+1.23,y+2.21,2.35,2.84,teal,'shell')
   const left=upper?16:l+2
   for(const h of [1.2,2.21])box(left-.21,r-.8,y+h,y+h+.1,2.31,3.01,rust)
   for(let i=1;i<=3;i++){
     const v=left+(r-1-left)*i/4
     block(v-.064,v+.064,y+1.22,y+2.23,2.48,2.81,ink,'iron')
   }
   block(l-.29,r+.29,y+3.67,y+4.07,-4.01,3.15,stone,'floor')
   box(l-.32,r+.32,y+3.64,y+3.85,-4.05,3.2,rust)
   box(l-.03,r+.03,y+.34,y+.91,-3.14,-3,red,'wall')
   box(l+.18,r-.18,y+1.19,y+1.33,-3.33,-2.28,iron)
   box(l+.32,r-.32,y+2.39,y+2.59,-3.45,-2.91,rust)
   for(let i=-2;i<=2;i++){
     const u=x+i*1.95
     block(u-.12,u+.12,y+1.25,y+2.45,-3.06,-2.54,ink,'iron')
     rod([u,y+2.38,-3.17],[u,y+3.66,-3.94],.091,red)
     if(i!==2)box(u+.15,u+1.8,y+2.73,y+3.46,-3.18,-3.06,i===-1?teal:steel)
   }
   // A telegraph and ranging desk under the open slit.
   foreground(()=>{
     const d=x+1.57
     block(d-1.29,d+1.29,y,y+.96,-2.44,-1.48,iron,'shell')
     box(d-1.38,d+1.38,y+.95,y+1.04,-2.39,-1.36,steel)
     for(const t of [-.83,0,.83]){
       box(d+t-.37,d+t+.37,y+1.04,y+1.51,-2.21,-1.87,ink)
       box(d+t-.29,d+t+.29,y+1.13,y+1.44,-1.88,-1.84,t?0x7ba397:glow,'lit')
       for(const v of [-.2,0,.2])box(d+t+v-.07,d+t+v+.07,y+1.04,y+1.13,-1.66,-1.56,v?ink:red)
     }
   })
   box(x-1.01,x+1.01,y+3.52,y+3.67,-.38,.38,ink)
   box(x-.85,x+.85,y+3.49,y+3.53,-.28,.28,glow,'lamp')
   trunk(r-1.66,y,1.54,1.72,teal)
   // Faded swallowtails hanging from the projecting lintels.
   const b=upper?r-1.28:l+1.28,n=upper?-4.26:-3.51
   rod([b-1.18,y+1.13,n],[b+1.18,y+1.13,n],.082,iron)
   for(const j of sides){
     const v=b+j*.96
     rod([v,y+1.13,n],[v,y+1.13,-3],.075,iron)
     sheet([[b,y+1.13,n-.02],[v,y+1.13,n],[v,y-2.41+j*.19,n-.39],[b,y-1.46,n-.21]],teal,'wall')
     sheet([[b,y-.59,n-.19],[v,y+.1,n-.19],[v,y-.36,n-.24],[b,y-1.04,n-.23]],bone,'wall')
   }
 }
 // Hooded searchlight on a swivelling yoke above the western post.
 const x=-19.6
 rod([x,9.82,0],[x,10.19,0],1.83,iron,14)
 rod([x,10.17,0],[x,10.53,0],1.51,red,14)
 for(const j of sides){
   rod([x+j*1.09,10.42,0],[x+j*1.45,12.33,0],.32,steel)
   rod([x+j*1.08,12.21,0],[x+j*1.82,12.21,0],.46,rust,10)
 }
 for(const [z,Z,r,c] of [[1.41,.81,.83,teal],[.85,-1.68,1.25,iron],[-1.66,-2,1.45,red],
   [-1.97,-2.48,1.39,ink],[-2.46,-2.53,1.08,glow]])
   rod([x,12.25,z],[x,12.25,Z],r,c,14,c===glow?'lamp':'iron')
 for(const u of [-.62,0,.62])rod([x+u,11.18,-2.52],[x+u,13.32,-2.52],.066,iron)
 wire([x,12.21,1.38],[x+2.92,9.84,1.77],1.26,.078)
 // Beacon and a wind-bent radio array over the stair tower.
 block(15.37,18.29,15.07,15.82,-.39,1.88,iron,'iron')
 rod([16.79,15.7,.6],[16.79,20.51,.6],.185,steel,7)
 for(let i=0;i<4;i++){
   const w=2.73-.47*i,y=17.56+i*.7
   rod([16.79-w,y,.6],[16.79+w,y+.28,.6],.087,i%2?rust:iron)
 }
 rod([16.79,20.47,.6],[16.79,20.96,.6],.237,0xff6243,8,'lit')
 for(const u of [11.72,19.61])wire([16.79,18.3,.6],[u,15.08,-3.46],.13,.041)
}

export function washPosts(solid,k){
 cableLookout(solid,k)
 k?.group('plainMine')
 for(const [s,t,y,build] of [[1239,33,5.55,toll],[1426,-4,8,checkpoint],[1774,17.3,plainY-.5,bridgeGate],
     [1211,-42,5.5,archToll],[1378,-64,22,spanPost]]){
   const [x,z]=onPlains(-s,t)
   build(site(solid,k,x,y,z))
 }
}
