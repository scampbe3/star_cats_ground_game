import {incline} from './incline.js'
import {random} from './highland-stone.js'

// A four-bay version of the lower terrace bunkhouse. Tuck the bunks
// against the stockade and keep the two middle bays open to the yard.
const cast=0xb3a287,stone=0x897968,iron=0x364044,steel=0x7e8a86,
  ink=0x1c2729,rust=0x975333,red=0xb83c27,teal=0x366961,ivory=0xe4d1a7
const floor=.119,post={cameraPass:true}

function canopy({block,box,face,rod,wire,solid,bounds,k}){
 // A shear runs from the missing centre post back to the old wall.
 // Cut the slab and the walkable area to the same broken outline.
 const edge=[[17.45,5.24],[17.83,5.57],[18.02,5.47],[18.38,6.17],
   [18.61,6.07],[18.78,6.19],[19.16,7.54],[19.39,7.81],[19.61,7.69],
   [19.69,8.21],[20.09,8.58],[20.23,8.39],[20.76,9.42],[21.1,9.96],[21.76,10.19]]
 const front=-.52
 for(let i=1;i<edge.length;i++){
   const [l,z]=edge[i-1],[r,v]=edge[i]
   const n=Math.ceil(Math.abs(z-v)/.22)||1
   if(solid)for(let j=0;j<n;j++){
     solid(...bounds(l+(r-l)*j/n,l+(r-l)*(j+1)/n,3.62,3.94,front,z+(v-z)*(j+.5)/n))
   }
   if(!k)continue
   const a=[l,3.94,front],b=[l,3.94,z],c=[r,3.94,v],d=[r,3.94,front]
   const down=([x,h,u])=>[x,h-.32,u]
   face([a,b,c,d],cast,'floor')
   face([d,c,b,a].map(down),cast,'floor')
   face([d,down(d),down(a),a],cast,'wall')
   if(i===1)face([a,down(a),down(b),b],cast,'wall')
   if(i===edge.length-1)face([c,down(c),down(d),d],stone,'wall')
   const p=[(l+r)/2,3.74+.04*Math.cos(i*6.7),(z+v)/2-.09]
   for(const [u,w,tint] of [[b,down(b),stone],[down(b),down(c),0x675446],
     [down(c),c,stone],[c,b,i%3?cast:stone]])face([u,w,p],tint,'wall')
 }
 block(17.87,18.06,3.36,3.62,-.16,5.49,iron,'iron')
 if(!k)return
 box(17.41,17.48,3.64,3.8,front,5.24,red,'wall')
 box(17.45,21.72,3.64,3.8,front-.028,front+.028,red,'wall')
 // The red fascia and lower girder tore away at different heights.
 rod([17.96,3.49,5.44],[17.83,3.39,6.11],.114,iron)
 rod([17.83,3.39,6.11],[17.84,2.96,6.7],.096,iron)
 rod([17.45,3.72,5.21],[17.25,3.64,5.68],.093,red)
 rod([17.25,3.64,5.68],[17.3,3.08,6.04],.085,red)
 wire([18.08,3.51,3.83],[17.84,3.06,6.58],.67,.033)
 for(const i of [1,3,5,6,9,11,12]){
   const [x,z]=edge[i],v=[x-.08,3.72,z+.23]
   rod([x,3.72,z-.18],v,.032,rust,6)
   rod(v,[x-.18,3.65+.42*Math.sin(i*3.7),z+.39+.034*i],.031,rust,6)
 }
}

function windowBay({block,box,rod,sheet,k}){
 block(17.88,18.08,floor,1.02,.12,2.98,cast)
 block(17.88,18.08,2.31,3.36,.12,2.98,stone)
 box(17.854,17.89,.59,.8,.12,2.98,red,'wall')
 box(17.847,18.09,2.298,2.69,.12,2.98,red,'wall')
 box(17.79,18.15,1.02,1.106,.12,2.98,iron)
 k?.group('plainFortPosts')
 for(const z of [0,3.1]){
   block(17.84,18.1,floor,3.62,z-.123,z+.123,iron,'iron',post)
   for(const [y,h] of [[.14,.46],[3.21,3.48]]){
     box(17.79,18.14,y,h,z-.16,z+.16,rust)
     for(const v of [z-.086,z+.086])rod([17.8,y+.114,v],[17.76,y+.114,v],.033,ink,6)
   }
   box(17.78,18.15,floor,.167,z-.17,z+.17,0x583b2d)
   rod([17.96,2.76,z],[17.53,3.62,z],.076,iron)
 }
 k?.group('plainFort')
 if(!k)return
 rod([17.96,1.04,1.55],[17.85,1.52,1.31],.05,iron)
 rod([17.85,1.52,1.31],[17.96,2.34,1.55],.05,iron)
 // Remnants of a sun shutter, propped open on one hinge.
 rod([17.79,2.35,.23],[17.79,2.35,2.88],.059,iron)
 for(let i=0;i<6;i++){
   if(i===4)continue
   const z=.27+i*.43,x=16.98+.095*i,h=2.24-.027*i
   sheet([[17.8,2.34,z],[x,h,z],[x+.081,h-.076,z+.424],[17.8,2.34,z+.424]],
     i===2?rust:i<3?teal:steel,'shell')
 }
 rod([17.89,1.58,.26],[17.01,2.24,.26],.049,iron)
 // A louver on the intact end matches the one on the lower terrace.
 box(18.48,20.76,2.78,3.43,-.224,-.13,ink)
 for(let i=0;i<4;i++)box(18.55,20.7,2.86+i*.14,2.93+i*.14,-.27,-.22,iron)
}

// One cot is still made up. Above it the owners pinned a canvas
// divider to the beam and rolled its free end around a pipe.
function bunk({solid,bounds,box,rod,sheet,k}){
 solid?.(...bounds(18.46,21.02,floor,.98,.76,2.03))
 if(!k)return
 box(18.46,21.02,.61,.8,.76,2.03,iron)
 box(18.52,20.98,.8,.93,.79,2,ivory)
 box(18.49,20.35,.87,.98,.77,2.02,teal,'wall')
 box(20.48,20.92,.93,1.07,.92,1.87,cast)
 for(const z of [.82,1.96]){
   rod([18.48,.13,z],[18.48,1.09,z],.069,steel)
   rod([21,.13,z],[21,1.18,z],.069,steel)
 }
 rod([18.75,1.11,.9],[18.75,1.11,1.91],.165,rust,9)
 for(const z of [1.11,1.67])rod([18.75,1.11,z],[18.75,1.11,z+.059],.174,ink,9)
 rod([18.09,3.37,2.96],[21.21,3.37,2.96],.051,iron)
 const hem=i=>[18.97+i*.302,1.74+.12*i+.13*Math.cos(3*i),2.93+.094*Math.sin(2*i)]
 for(let i=0;i<7;i++){
   const a=hem(i),b=hem(i+1)
   sheet([[a[0],3.4,2.96],a,b,[b[0],3.4,2.96]],i===5?0xac7349:0x86603c,'wall')
   rod(a,b,.044,0x62442e)
 }
}

function collapse({solid,bounds,block,box,profile,rod,face,wire,k,X,Z,Y}){
 // The back corner stands. The end wall has a stepped diagonal tear
 // down to a low foot, exposing the cot frame beneath the fallen eave.
 const rim=[[17.9,.52],[18.51,.71],[18.67,.59],[19.26,1.28],[19.44,1.15],
   [19.96,1.51],[20.19,2.52],[20.42,2.36],[20.83,3.41],[21.17,3.62]]
 for(let i=1;i<rim.length;i++){
   const [l,h]=rim[i-1],[r,y]=rim[i]
   profile([[l,floor],[r,floor],[r,y],[l,h]],12.26,12.54,cast,'wall')
   solid?.(...bounds(l,r,floor,Math.max(y,h),12.26,12.54),incline('x',X+l,X+r,Y+h,Y+y))
   if(i%2)rod([l,h-.07,12.41],[l-.19,h+.28,12.33],.032,rust,6)
 }
 box(20.41,21.18,2.31,2.69,12.242,12.556,red,'wall')
 // The sill and a short piece of its window bar still show through.
 block(17.88,18.08,floor,1.02,10.72,12.27,cast)
 box(17.854,17.89,.59,.8,10.72,12.27,red,'wall')
 box(17.79,18.15,1.02,1.106,10.71,12.27,iron)
 rod([17.97,1.04,10.84],[17.92,1.36,10.75],.052,iron)
 rod([17.92,1.36,10.75],[17.8,1.52,10.26],.051,rust)
 for(const z of [9.3,12.4]){
   const h=z>10?1.63:.5
   block(17.84,18.1,floor,h,z-.123,z+.123,iron,'iron',post)
   box(17.79,18.14,floor,.46,z-.16,z+.16,rust)
   rod([17.91,h-.08,z],[17.72,h+.24,z-.18],.071,iron)
 }
 // The broken slab sits on one side of the old cot. Its long red
 // edge slopes down toward the entrance and is easy to step onto.
 const top=z=>.38+.398*(z-7.93)
 const slope=incline('z',Z+7.93,Z+11.77,Y+top(7.93),Y+top(11.77))
 const edge=[[17.59,7.93,10.51],[17.94,8.13,10.28],[18.33,7.98,10.86],
   [18.69,8.62,11.06],[19.42,8.93,11.77],[19.95,9.21,11.52],[20.26,9.17,11.13]]
 for(let i=1;i<edge.length;i++){
   const [l,z,u]=edge[i-1],[r,v,w]=edge[i]
   const p=(x,t)=>[x,top(t),t],down=([x,y,t])=>[x,y-.32,t]
   const a=p(l,z),b=p(l,u),c=p(r,w),d=p(r,v)
   solid?.(...bounds(l,r,floor,top(Math.max(u,w)),(z+v)/2,(u+w)/2),slope)
   face([a,b,c,d],cast,'floor')
   face([d,c,b,a].map(down),stone,'floor')
   for(const [e,f] of [[b,c],[d,a]])face([e,down(e),down(f),f],i%2?stone:0x716252,'wall')
   if(i===1){
     face([a,down(a),down(b),b],cast,'wall')
     const stripe=t=>[17.575,top(t)-.115,t]
     rod(stripe(z),stripe(u),.094,red)
     rod(stripe(u),[17.38,1.21,10.96],.079,red)
   }
   if(i===edge.length-1)face([c,down(c),down(d),d],stone,'wall')
 }
 if(!k)return
 // A snapped leg hangs from the exposed end of the steel frame.
 for(const x of [18.54,20.71]){
   rod([x,.84,10.54],[x,.89,11.94],.082,iron)
   rod([x,.15,11.94],[x,.89,11.94],.073,steel)
 }
 for(const z of [10.81,11.27,11.84])rod([18.5,.85,z],[20.81,.85,z],.082,iron)
 rod([18.55,.86,11.84],[18.24,.61,11.66],.072,steel)
 rod([18.24,.61,11.66],[18.41,.21,11.45],.062,rust)
 rod([18.02,.35,9.32],[19.66,.19,7.57],.096,iron)
 wire([20.85,3.7,9.01],[21.09,2.34,11.74],1.41,.041)
 const r=random(435)
 for(const [x,z,w,d,n] of [[17.82,10.73,1.18,1.83,34],[19.86,11.37,1.23,.92,19],
   [19.56,8.12,1.24,.66,16],[18.1,.19,.84,.73,9]]){
   for(let i=0;i<n;i++){
     const angle=i*2.4,f=Math.sqrt(i/n)
     const u=x+w*f*Math.cos(angle),v=z+d*f*Math.sin(angle)
     const b=r(.081,.44)*(1.12-.79*f),h=(u<17.9||v<0||v>12.4?0:floor)+b*r(.4,.79)
     rod([u,-.04,v],[u+.16*b,h,v-.23*b],b,i%3?stone:cast,5,'wall')
   }
 }
}

function remains({k,solid,bounds,rod,box,face}){
 // The bedside shelf has lost one bracket. An enamel mug and the last
 // water flask sit against its stop, the broken end hangs toward the door.
 solid?.(...bounds(20.67,21.17,.74,1.19,3.52,5.03),post)
 if(!k)return
 box(20.67,21.18,1.09,1.18,3.52,5.03,0x815538,'wall')
 for(const z of [3.61,4.69]){
   box(20.65,21.17,1.034,1.09,z-.036,z+.036,iron)
   rod([21.16,.74,z],[20.73,1.06,z],.046,iron)
 }
 for(const x of [20.79,21.04])rod([x,1.13,4.97],[x,.82,x<21?5.34:5.52],.097,0x72513b)
 box(20.67,21.17,1.18,1.31,3.52,3.58,iron)
 const flask=(l,h,r,c)=>rod([20.96,l,3.86],[20.96,h,3.86],r,c,10)
 flask(1.18,1.67,.124,teal)
 flask(1.66,1.73,.088,steel)
 flask(1.72,1.79,.068,rust)
 flask(1.34,1.39,.128,ivory)
 rod([20.79,1.18,4.18],[20.79,1.35,4.18],.085,ivory,8)
 rod([20.79,1.34,4.18],[20.79,1.355,4.18],.075,ink,8)
 rod([20.07,.22,4.71],[20.44,.22,4.52],.101,steel,9)
 rod([20.06,.22,4.715],[20.14,.22,4.675],.104,rust,9)

 // The slab gouged the back wall on its way down.
 const r=random(461),centre=[21.149,1.74,9.93]
 const rim=Array.from({length:15},(_,i)=>{
   const t=i*Math.PI*2/15,w=r(.65,1.08),z=w*.63*Math.cos(t)
   return [21.15,1.74+.79*z+w*.49*Math.sin(t),9.93+z]
 })
 const inner=rim.map(([x,h,z])=>[21.139,1.74+.75*(h-1.74),9.93+.74*(z-9.93)])
 for(let i=0;i<rim.length;i++){
   const j=(i+1)%rim.length
   face([rim[i],rim[j],inner[j],inner[i]],i%4?0x6d5844:cast,'wall')
   face([inner[i],inner[j],centre],0x493b31,'wall')
 }
 for(const z of [9.74,10.01])rod([21.118,1.32,z],[21.118,2.04,z],.026,rust,6)
 for(let i=0;i<12;i++){
   const x=r(20.48,21.09),z=r(9,10.75),w=r(.044,.17)
   rod([x,.09,z],[x+.041,floor+w*.68,z],w,i%4?stone:cast,5,'wall')
 }
}

export function wreckedBungalow(a){
 const {block,box,rod,wire}=a
 block(17.9,21.76,-.32,floor,0,12.4,cast,'floor',{step:true})
 block(21.17,21.76,floor,3.62,0,12.4,stone)
 block(17.89,21.17,floor,3.62,-.14,.14,cast)
 box(17.85,21.18,2.31,2.69,-.17,.17,red,'wall')
 canopy(a)
 windowBay(a)
 bunk(a)
 collapse(a)
 remains(a)
 // The cut-off utility feed runs to a dead lamp over the empty bay.
 box(21.04,21.18,2.62,2.85,4.16,5.5,ink)
 box(21.011,21.04,2.66,2.77,4.23,5.41,ivory)
 wire([21.05,2.71,5.48],[21.12,3.46,8.62],.88,.026)
 rod([21.14,3.48,8.61],[21.14,3.48,12.39],.047,rust,6)
}
