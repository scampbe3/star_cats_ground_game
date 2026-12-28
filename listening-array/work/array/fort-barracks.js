import {incline} from './incline.js'

// The old night shift dormitory is down to its ground floor. The thick
// end walls still carry the split roof. A continuous high vent throws
// daylight on the card table, while two doglegs shelter the sleepers.
const cast=0xad9e86,stone=0x897968,iron=0x364147,red=0xaf392b,teal=0x376560,
  steel=0x71807d,ink=0x20282b,rust=0x854633,sail=0xb68655

export function barracks(a){
 const {k,block,box,solid,bounds,rod,sheet,wire,profile}=a
 const l=-38.2,r=-24.27,n=15.72,f=27.72,y=.145
 block(l,r,-.66,y,n,f,stone,'floor',{step:true})
 block(l,r,y,3.99,f-.54,f,stone)
 block(l,l+.62,y,4.06,n,f-.54,stone)
 // An open doorway facing the dish as well as the main porch.
 block(r-.6,r,y,3.84,n,17.32,cast)
 block(r-.6,r,y,3.84,20.19,f-.54,cast)
 block(r-.6,r,3.09,3.84,17.32,20.19,cast)
 block(l+.62,-34.43,y,1.19,n,n+.52,cast)
 block(l+.62,-34.43,2.82,3.77,n,n+.52,cast)
 block(-35.07,-34.43,1.19,2.82,n,n+.52,stone)
 block(-27.46,r-.6,y,3.77,n,n+.52,stone)
 block(-34.43,-27.46,3.17,3.78,n,n+.52,stone)
 for(const x of [-34.4,-27.51]){
   block(x-.17,x+.17,y,3.44,n-.18,n+.39,iron,'iron')
   box(x-.22,x+.22,.13,.62,n-.23,n+.44,rust)
   box(x-.23,x+.23,2.48,2.8,n-.24,n+.45,red)
 }
 // Reused long-span roof. The higher section faces the prevailing
 // dust, sheltering a narrow north light behind its projecting lip.
 function roof(z,Z,h,H,c,thickness){
   const p=(x,v,d=0)=>[x,h+v*(H-h)+d,z+v*(Z-z)]
   const u=l-.21,v=r+.31
   solid?.(...bounds(u,v,Math.min(h,H)-thickness,Math.max(h,H),z,Z),
     incline('z',a.Z+z,a.Z+Z,a.Y+h,a.Y+H))
   if(!k)return
   for(let i=0;i<12;i++){
     const x=u+(v-u)*i/12,X=x+(v-u)/12
     sheet([p(x,0),p(x,1),p(X,1),p(X,0)],i===9&&h>H?rust:c,'shell')
     rod(p(x,0),p(x,1),.047,iron)
   }
   for(const t of [0,1])sheet([p(u,t),p(v,t),p(v,t,-thickness),p(u,t,-thickness)],t===0?iron:rust)
   for(const x of [u,v])sheet([p(x,0),p(x,1),p(x,1,-thickness),p(x,0,-thickness)],iron)
   for(const x of [l+.3,-34.43,-30.95,-27.46,r-.36]){
     rod(p(x,0,-.102),p(x,1,-.102),.155,iron)
   }
 }
 roof(14.47,20.28,3.8,4.92,steel,.21)
 roof(19.94,28.04,6.16,4.12,teal,.23)
 for(const x of [l+.29,-34.43,-30.95,-27.46,r-.27]){
   rod([x,3.51,20.25],[x,5.94,20.25],.111,iron)
   rod([x,3.62,20.25],[x,5.13,23.62],.091,rust)
   rod([x,3.62,20.25],[x,4.03,17.14],.091,rust)
 }
 block(l,r,3.42,3.7,20.11,20.39,iron,'iron')
 for(const x of [l+.31,r-.31]){
   block(x-.31,x+.31,3.8,4.48,19.81,20.68,stone)
   rod([x,3.65,17.18],[x,5.72,20.3],.114,iron)
   rod([x,5.72,20.3],[x,3.93,25.45],.116,iron)
 }
 if(!k)return
 for(const h of [4.97,5.31,5.66])rod([l,h,20.24],[r,h,20.24],.061,iron)
 box(l-.07,r+.07,3.21,3.41,n-.074,n+.545,red,'wall')
 for(const [z,Z] of [[n,17.32],[20.19,f]])box(r-.63,r+.04,2.58,3.01,z,Z,red,'wall')
 box(l-.06,l+.66,2.58,3.01,n,f,red,'wall')
 // High shutters made of scrap sail battens.
 for(let j=0;j<4;j++){
   const h=1.22+.391*j
   sheet([[l+.6,h,n-.16],[-35.05,h,n-.16],[-35.05,h+.19,n+.23],[l+.6,h+.19,n+.23]],j===2?rust:teal)
 }
 for(const x of [-37.3,-35.3])rod([x,1.06,n-.036],[x,2.97,n-.036],.048,iron)
 // Broken sunshade. Ties on the door lintel and a heavy rolled hem,
 // with a narrow curtain left unrolled at one end of the verandah.
 for(const x of [-34.41,-27.5])rod([x,2.83,15.46],[x,3.68,14.51],.074,iron)
 rod([-34.41,3.64,14.62],[-27.5,3.64,14.62],.111,rust,9)
 const cloth=(i,t)=>[-34.34+.258*i,3.64-t*(1.77+.157*Math.sin(i*4)+.067*i),14.6+.068*Math.cos(3*i)+t*.27]
 for(let j=0;j<7;j++){
   const c=j===3||j===4?red:sail
   sheet([cloth(j,0),cloth(j+1,0),cloth(j+1,1),cloth(j,1)],c,'wall')
 }
 for(const [x,X] of [[-32.52,-30.79],[-30.61,-27.61]]){
   rod([x,3.61,14.62],[X,3.61,14.62],.19,sail,8)
   for(const m of [x+.29,X-.29])rod([m,3.61,14.62],[m+.08,3.61,14.62],.2,ink,8)
 }
 // Recessed intake at the end bay and an armoured feed to the radio hut.
 box(-27.14,-25.36,.77,2.55,n-.12,n,iron)
 for(let j=0;j<7;j++)box(-26.96,-25.51,.93+j*.219,1.035+j*.219,n-.21,n-.11,steel)
 box(-26.61,-25.94,2.93,3.48,15.49,n,iron)
 wire([-26.29,3.18,15.54],[-26.5,3.59,10.39],.64,.056)
 for(const x of [-34.37,-27.51]){
   const s=x< -30?1:-1
   profile([[x,2.63],[x,3.2],[x+s*.66,3.2]],15.71,16.02,iron)
 }
}
