// Each section gives z, centre x and half width in the island grid.
// Stronger bends get broader sections so the true channel stays wide.
const stations=[
 [-485,205,4.5],[-482,205,4.5],[-472,209.3,4.6],[-465,210.7,5.12],
 [-457,206.1,4.34],[-452,202.8,4.76],[-445,202,4.45],[-441,200.2,5.17],
 [-437,194,7.7],[-432,183,8.4],[-426,172.5,6.2],[-422,168.2,3.98],
 [-418,168,3.74],[-415,167.65,3.91],[-407,162.8,4.85],[-401,164.4,4.2],
 [-395,165,3.59],[-390,164.3,3.99],[-384,161,4.72],[-376,159,3.93],[-368,159,3.7]
]
const {abs,sin,cos,min,max,floor}=Math
const ramp=(v,a,b)=>{
 const t=min(1,max(0,(v-a)/(b-a)))
 return t*t*(3-2*t)
}
function sample(z,col){
 let i=1
 while(stations[i][0]<z)i++
 const [a,b,c,d]=[stations[max(0,i-2)],stations[i-1],stations[i],stations[min(stations.length-1,i+1)]]
 const span=c[0]-b[0],u=(z-b[0])/span
 return b[col]+(c[col]-b[col])*u*u*(3-2*u)+span*u*(1-u)*
   ((1-u)*(c[col]-a[col])/(c[0]-a[0])-u*(d[col]-b[col])/(d[0]-b[0]))
}
export const sections=Array.from({length:118},(_,i)=>{
 const z=i-485,x=i<3?205:sample(z,1),width=i<3?4.53:sample(z,2)
 const y=.54-.538*ramp(z,-483,-472)-.31*ramp(z,-473,-419)-.172*ramp(z,-425,-368)
 return {x,z,width,y}
})
export const redBridge={x:168,z:-418}
// The garden and wetland generators meet at the seat on the east bank.
export const bankSeat=[173,-400]
export const nearBankSeat=(x,z)=>abs(x-bankSeat[0])<3.18&&abs(z-bankSeat[1])<1.72
// Interpolate the same stations as the water mesh. No search or geometry
// allocation in the footstep and landing queries.
export function riverWater(x,z){
 if(x<149||x>218||z< -485||z> -368)return
 const i=min(116,floor(z)+485),u=z+485-i,a=sections[i],b=sections[i+1]
 if(abs(x-(a.x+(b.x-a.x)*u))<=a.width+(b.width-a.width)*u)
   return a.y+(b.y-a.y)*u
}
// The station floor is cut all the way through to the ocean at the lip.
// Make the banks a little higher upstream so the reservoir drains above
// the lawns without a floating rim. This feeds both mesh and foot contact.
export function riverBed(x,z,base){
 if(x<149||x>233||z< -485||z> -350)return base
 if(z> -368){
   const cut=(1-ramp(abs(x-159),4.25,8.2))*ramp(z,-368,-366)
   if(!cut)return base
   return base+(min(base,-17.5)-base)*cut
 }
 const s=sections[z+485],u=abs(x-s.x),shore=u-s.width
 let y=base
 if(z>=-474&&z<=-425&&x>175){
   const mound=(a,b,w,d,h)=>h*(1-ramp(((x-a)/w)**2+((z-b)/d)**2,0,1))
   y+=mound(184,-455,7.5,13,.91)+mound(224,-461,9,12,1.72)
     +mound(222,-437,10,11,1.94)+mound(212,-432,7,8,1.1)
 }
 if(shore>4.35)return y
 const wet=s.y+.18+.12*sin(.44*x+.84*z)*cos(.41*z)
 // Shallow through the lower reaches, with an even gentler ford upstream.
 const depth=(.69+.071*sin(.32*z+x*.7))*(1-.52*ramp(z,-449,-445)*ramp(z,-441,-445))
 const bed=s.y-depth+(wet-s.y+depth)*ramp(u/s.width,.47,1.04)
 const crown=max(.19,s.y+.34)+.05*sin(.5*x+.43*z)
 const bank=bed+(crown-bed)*ramp(shore,0,1.21)
 const reach=ramp(shore,1.21,4.35)
 return (bank+(y-bank)*reach)*ramp(z,-485,-483)+base*(1-ramp(z,-485,-483))
}
