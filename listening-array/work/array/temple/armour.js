import * as T from 'three'
import {well} from './skylight.js'

// Coordinates along each wall are relative to the opening. Heights here
// are absolute so the ribs meet the same overhead band at all three doors.
export function wallRelief({poly,flare,index,y,left,right}){
 const panel=(pts,front,m,back=0)=>poly(pts.map(([x,h])=>[x,h-y]),back,front,m,.009)
 // Long, slightly falling joints between the great courses of armour.
 function course(x0,x1,h,fall){
   const L=x1-x0
   const seam=(w,dy,depth,m)=>panel([[x0,h+dy],[x0+.14,h+dy+w],[x0+.66*L,h+dy+w],
     [x0+.66*L+1.46,h+dy+w-fall],[x1,h+dy+w-fall],[x1-.17,h+dy-fall],
     [x0+.66*L+1.46,h+dy-fall],[x0+.66*L,h+dy]],depth,m)
   seam(.124,0,.034,'seal')
   seam(.049,-.065,.041,'edge')
 }
 // A fluted recess between two splayed plates. The lower tips are
 // flush at foot level. The wide shoulders terminate inside the cornice.
 function rib(x,s,bottom,width,lit){
   const cast=(pts,z,m,back=0)=>panel(pts.map(([u,v])=>[x+s*width*u,v]),z,m,back)
   const knee=bottom+(12.3-bottom)*.68
   cast([[-1.3,14.88],[4.7,14.88],[3.37,12.1],[1.48,10.13],[.26,bottom+.38],[-.81,bottom]],.139,'seal')
   cast([[-1.16,14.77],[.47,14.77],[.16,11.75],[-.57,bottom+.16],[-.7,bottom+.15]],.249,'metal',.105)
   cast([[-.13,bottom+.88],[.58,10.77],[1.22,12.02],[1.83,12.02],[.76,9.71]],.201,'wine',.138)
   cast([[.43,14.63],[4.41,14.63],[3.16,12.31],[1.35,10.12],[.28,knee],[.67,11.4]],.348,'blade',.12)
   cast([[.45,14.64],[3.03,14.64],[2.34,12.46],[.69,11.02]],.45,'metal',.339)
   cast([[.92,14.28],[2.75,14.28],[2.31,12.72],[.84,11.54]],.51,'side',.432)
   cast([[-.53,bottom+.77],[-.03,9.66],[.077,9.92]],.267,'copper',.237)
   cast([[1.52,10.12],[3.28,12.14],[3.44,12.09]],.357,'edge',.257)
   if(!lit)return
   cast([[.95,13.64],[2.42,13.64],[2.26,13.28],[.91,13.28]],.542,'deep',.49)
   for(let i=0;i<3;i++){
     const u=1.068+i*.39
     cast([[u,13.41],[u+.26,13.41],[u+.314,13.509],[u+.057,13.509]],.559,'ember',.53)
   }
   flare(x+s*width*1.6,13.44-y,.59,2.72,1.26,0xff7821,.2)
 }
 // Use recessed joints on the returns too. A face-height overlay here
 // would cut through the fluted ribs and the wine-coloured inlays.
 course(left+.16,right-.16,11.27,.86)
 if(index!==2)course(left+.26,right-.24,index===5?8.12:6.97,.36)
 if(index===0){
   rib(-27.4,1,-6.8,1.37,true)
   rib(-15.6,-1,-2.7,.98,false)
   rib(12.9,1,-4,1.03,true)
 }else if(index===1){
   rib(-11.8,1,-7.1,1.24,false)
   rib(3.72,-1,-4.3,1.12,true)
   rib(10.67,1,-4.1,.88,false)
 }else if(index===2){
   rib(-14.25,1,-.18,1.18,true)
   rib(-5.86,-1,5.03,.78,false)
   rib(13.26,1,2.67,1.04,false)
 }else if(index===7){
   rib(-10.38,1,-6.21,1.33,false)
   rib(8.35,1,-9.63,1.16,true)
 }else if(index!==6){
   rib(right*.61,-1,index===3?-6.25:2.19,1.12,index!==4)
   if(index===4){
     // A narrow echo of the summit lock on the adjoining return.
     panel([[-.73,9.94],[1.88,9.94],[1.32,4.38],[.47,3.29]],.12,'seal')
     panel([[-.48,9.73],[1.64,9.73],[1.18,4.54],[.54,3.73]],.156,'wine',.095)
     panel([[-.65,9.96],[.65,9.96],[.48,4.09]],.2,'blade',.127)
     panel([[1.17,8.74],[1.34,9.53],[1.07,5.11]],.195,'copper',.146)
     return
   }
   // Lift the rear vent clear of the centered gate's lintel.
   const x=index===5?-1.125:right*.06,h=index===5?6.08:4.74
   panel([[x-1.13,h+.91],[x+3.38,h+.91],[x+3,h-.22],[x-.67,h-.22]],.08,'seal')
   for(let i=0;i<5;i++){
     const l=x-.79+i*.76
     panel([[l,h+.73],[l+.37,h+.73],[l+.11,h],[l-.078,h]],.14,'metal',.075)
   }
   panel([[x+2.63,h+.71],[x+2.94,h+.71],[x+2.71,h+.15]],.14,'copper',.09)
 }
}

// The long suspended armour is aligned with the well, not the doorway.
// All relief faces down, leaving the actual four openings unobstructed.
export function vault({arch,mat,toolkit}){
 const g=new T.Group();arch.add(g)
 g.position.set(well.x,well.y,well.z)
 g.rotation.set(Math.PI/2,-well.azimuth,0,'YXZ')
 const {poly}=toolkit(g,mat)
 const plate=(pts,depth,m,start=-.02)=>poly(pts,start,depth,m,.014)
 for(const s of [-1,1]){
   const wing=(pts,d,m,start)=>plate(pts.map(([u,v])=>[s*u,s*v]),d,m,start)
   const w=s>0?23:43
   wing([[4.89,-3.23],[w,-3.23],[w,3.13],[7.05,3.13],[4.89,1.38]],.105,'seal')
   wing([[5.13,-2.95],[w,-2.95],[w,-1.64],[11.04,-1.64],[9.8,-.41],[5.13,-.41]],.24,'metal',.07)
   wing([[5.17,-.23],[10,-.23],[11.37,-1.48],[w,-1.48],[w,2.81],[7.2,2.81],[5.17,1.29]],.33,'blade',.08)
   wing([[6.58,.1],[10.3,.1],[11.6,-1.17],[w,-1.17],[w,2.51],[8.63,2.51]],.407,'metal',.29)
   wing([[10.36,1.96],[11.97,.26],[w-1.4,.26],[w-1.4,.51],[12.13,.51]],.428,'seal',.375)
   wing([[11.04,1.63],[12.14,.565],[19.2,.565]],.442,'copper',.398)
   wing([[5.42,-2.66],[10,-2.66],[8.77,-1.28],[5.42,-1.28]],.274,'seal',.23)
   wing([[5.69,-2.43],[9.4,-2.43],[8.55,-1.56],[5.69,-1.56]],.3,'wine',.267)
   // Fork around the frame before running to the two end walls.
   const end=s>0?56:21
   wing([[-6.2,3.47],[4.1,3.47],[5.37,4.67],[5.37,6.01],[-3.65,6.01]],.095,'seal')
   wing([[-5.66,3.66],[3.95,3.66],[5.07,4.84],[5.07,5.64],[-3.69,5.64]],.214,'metal',.065)
   wing([[-4.27,4.04],[2.9,4.04],[3.66,4.85],[-3.55,4.85]],.241,'side',.2)
   wing([[6.1,3.84],[9.46,3.84],[9.46,end],[6.1,end],[6.1,18.14],[4.62,15.21],[4.62,6.5]],.086,'seal')
   wing([[6.38,4.16],[8.31,4.16],[8.31,end],[6.46,end],[6.46,18.1],[4.89,15.13],[4.89,6.62]],.23,'metal',.067)
   wing([[6.72,4.52],[7.75,4.52],[7.75,end],[6.96,end],[6.96,17.89],[5.46,14.86],[5.46,7.06]],.275,'edge',.199)
   wing([[6.94,5.71],[7.4,5.71],[7.4,17.9],[5.92,14.67],[5.92,7.57]],.301,'blade',.249)
   wing([[6.06,8.2],[6.29,7.65],[6.29,14.42],[6.06,14.04]],.327,'seal',.283)
   for(let i=0;i<3;i++){
     const v=8.71+i*.71
     wing([[6.12,v],[6.226,v-.16],[6.226,v+.33],[6.12,v+.49]],.339,'ember',.305)
   }
 }
 // Link the two halves of the vault with broad blind plates. Their quiet
 // central faces frame the lit opening when seen from the entry balcony.
 plate([[-40,15.4],[-21.2,15.4],[-14.4,7.4],[-4.24,7.4],[-1.14,10.67],[-1.14,13.05],[-11.68,13.05],[-18.7,21.1],[-40,21.1]],.081,'seal')
 plate([[-40,15.73],[-21.04,15.73],[-14.22,7.75],[-4.38,7.75],[-1.64,10.83],[-1.64,12.7],[-11.77,12.7],[-18.89,20.8],[-40,20.8]],.178,'blade',.064)
 plate([[-40,16.09],[-20.7,16.09],[-14.07,8.2],[-9.13,8.2],[-19.23,19.94],[-40,19.94]],.26,'metal',.153)
 plate([[-20.31,16.31],[-13.88,8.66],[-13.32,8.66]],.293,'copper',.235)
 plate([[-10.54,11.86],[-7.74,8.33],[-4.65,8.33],[-2.39,10.86],[-2.39,11.86]],.214,'metal',.165)
 plate([[-9.23,11.48],[-7.31,9.18],[-5.03,9.18],[-3.29,11.48]],.24,'seal',.192)
 for(let i=0;i<4;i++){
   const x=-8.53+i*1.25
   plate([[x,11.21],[x+.52,10.53],[x+1,10.53],[x+.47,11.21]],.287,'edge',.229)
 }
 plate([[-12.05,15.62],[-11.08,14.53],[1.43,14.53],[3.71,17.19],[3.71,50.17],[3.54,50.17],[3.54,17.25],[1.36,14.74],[-11,14.74]],.047,'seal')
 plate([[-27,26.96],[-17.21,26.96],[-7.23,16.73],[.66,16.73],[.66,17.87],[-6.5,17.87],[-16.63,28.15],[-27,28.15]],.123,'metal')
 plate([[-29,28.41],[-16.52,28.41],[-6.41,18.15],[.69,18.15],[.69,18.34],[-6.28,18.34],[-16.43,28.64],[-29,28.64]],.049,'seal')
 return g
}
