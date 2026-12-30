// Wing before the cooling vanes and belly shields are fitted. Work outwards
// from the keel on either flank so the two spars follow the same rising chine.
export function exposedWing(k,side){
 const {scene,armor,toolkit,cyl,beam,glow}=k
 const {seal,joint,hull,mantle,plate,iron,edge,bronze,trim,wine,light,white}=armor
 const {poly}=toolkit(scene,armor)
 const p=(x,y,z)=>[x,y,side*z]
 const skin=(pts,back,front,m,r=.035)=>poly(pts,side*back,side*front,m,r)
 const pin=(x,y,a,b,r,m,n=8)=>cyl(p(x,y,a),p(x,y,b),r,m,n)
 function lamp(x,y,z){
   const recess=(u,v,w,h,d,m)=>k.box(...p(x+u,y+v,z+d),w,h,.056,m)
   recess(0,0,1.12,.27,.012,seal)
   for(const u of [-.29,0,.29]){
     recess(u,0,.205,.13,.043,light)
     recess(u,.025,.18,.05,.052,white)
   }
   glow(...p(x,y,z+.105),0xff770e,1.32,.49)
 }

 // The inner sill carries the feed lines. Two banks of slotted louvers
 // are still visible above the open frames from the inspection deck.
 skin([[-9.2,7.13],[-6.15,9.41],[3.66,9.83],[7.41,8.11],[3.2,7.44]],1.93,2.55,mantle)
 for(const x of [-5.9,-1.4]){
   const y=8.02+.046*(x+5.9)
   const vent=(pts,a,b,m)=>skin(pts.map(([u,v])=>[x+u,y+v+.046*u]),a,b,m,.016)
   vent([[0,0],[.69,1.03],[4.24,1.03],[3.56,0]],2.5,2.61,seal)
   for(let i=0;i<7;i++){
     const u=.24+i*.451
     vent([[u,.09],[u+.55,.94],[u+.82,.94],[u+.28,.09]],2.58,2.85,i===2?wine:iron)
   }
 }
 const sill=x=>5.04+.032*(x+9)
 const ridge=x=>6.82+.06*(x+9)
 function spar(a,b,y,lo,hi,back,face,m){
   skin([[a,y(a)+lo],[a+.45,y(a)+hi],[b,y(b)+hi],[b-.48,y(b)+lo]],back,face,m,.024)
 }
 spar(-10.2,9.14,sill,-.135,.245,3.69,4.31,hull)
 spar(-9.9,8.93,sill,-.055,.024,4.28,4.36,bronze)
 spar(-10.84,10.29,ridge,-.175,.27,3.84,4.61,plate)
 spar(-10.5,9.89,ridge,.145,.225,4.58,4.665,edge)

 // Nested cylinders run through the ribs, with exposed piston rods between
 // the split sleeves. Both lines turn back into the hull under the prow.
 for(const [h,z,r,m] of [[.79,3.23,.21,edge],[.36,2.74,.104,bronze]]){
   const at=x=>p(x,sill(x)+h,z)
   const pipe=(a,b,w,metal)=>cyl(at(a),at(b),w,metal,10)
   pipe(-9.12,8.63,r,m)
   cyl(at(8.6),p(10.43,6.55+h,2.14),r,m,10)
   for(const a of [-7.48,-1.48,4.52]){
     pipe(a,a+3.75,r*1.62,hull)
     for(const u of [a,a+3.42]){
       pipe(u,u+.34,r*1.8,iron)
       pipe(u+.05,u+.16,r*1.91,trim)
     }
   }
 }

 // Each raked web has a pair of swept struts back to the core. The open
 // triangles below the piston bank replace the fitted wing's heat shields.
 for(let i=0;i<6;i++){
   const x=-8.33+i*3,y=sill(x),u=x+1.34,t=ridge(u)
   const heel=p(x,y,4.07),head=p(u,t,4.24),root=p(x+1.12,5.96,2.07)
   beam(root,heel,.35,.31,iron)
   beam(p(u+.82,t+.99,2.11),head,.42,.35,mantle)
   beam(root,head,.23,.21,plate)
   if(i<5)beam(root,p(x+3,sill(x+3),4.07),.16,.16,bronze)
   skin([[x-.4,y-.09],[x-.32,y+.35],[u-.23,t],[u-.2,t+.21],
     [u+.56,t+.24],[u+.31,t-.26],[x+.41,y+.31],[x+.21,y-.09]],3.8,4.45,iron)
   beam(p(x,y+.13,4.458),p(u,t,4.458),.125,.085,i%3===1?wine:bronze)
   pin(x,y+.13,4.36,4.58,.219,joint)
   pin(x,y+.13,4.56,4.63,.132,trim,6)
   pin(u,t,4.56,4.72,.184,bronze)
   pin(u,t,4.71,4.76,.096,seal,6)
 }

 // Only the aft fairing and the narrow blade beneath the cockpit have
 // their outer shells. The gaps between them reveal the unskinned bays.
 skin([[-11.68,5.78],[-10.14,7.91],[-6.44,9.36],[-3.02,8.59],
   [-5.26,6.76],[-8.86,5.02]],3.04,4.07,hull)
 skin([[-11.53,5.91],[-9.57,7.95],[-6.36,9.16],[-3.34,8.55],
   [-5.83,6.96],[-8.15,6.43]],4.01,4.81,plate)
 skin([[-10.84,6.24],[-9.43,7.79],[-6.33,8.95],[-5.07,8.61],
   [-7.51,7.11]],4.77,4.88,joint)
 skin([[-10.33,6.56],[-9.26,7.65],[-6.39,8.77],[-5.48,8.58],
   [-7.68,7.28]],4.86,4.92,wine,.018)
 lamp(-6.16,7.43,4.81)
 skin([[6.74,5.54],[8.11,7.87],[13.89,8.06],[10.23,5.96],[8.28,5.49]],2.1,4.33,hull)
 skin([[6.85,5.55],[8.42,7.72],[13.76,8.01],[10.31,6.05],[8.38,5.58]],4.26,4.52,mantle)
 skin([[6.16,5.53],[8.28,6.3],[13.63,7.95],[10.21,6.19],[8.41,5.68]],4.44,4.67,plate)
 skin([[7.49,5.82],[9.1,6.47],[12.43,7.49],[10.09,6.32]],4.64,4.73,wine,.016)
 lamp(9.31,7.32,4.52)
}
