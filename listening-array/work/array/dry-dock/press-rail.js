// The side walls break twice along the travel. Run a straight pair of ways
// through the brackets so the two ends share the same line of action.
export function pressRail(k,sign){
 const {T,armor:m}=k
 const frame=new T.Group()
 frame.rotation.y=-sign*Math.PI/2
 frame.position.x=sign*42
 k.scene.add(frame)
 const {poly}=k.toolkit(frame,m)
 const box=(...args)=>frame.add(k.box(...args))
 const z=sign*1.22
 const rail=(y,h,d,w,metal)=>box(z,y,d,34.16,h,w,metal)
 rail(9.52,3.06,-.9,1.82,m.joint)
 rail(9.52,1.09,.05,.21,m.seal)
 // Rack, guide stripes and end stops.
 for(let i=-27;i<=27;i++){
   const x=z+i*.6
   box(x,9.52,.22,.41,.67,.22,m.iron)
   if(i%5===0)box(x,9.52,.34,.28,.12,.04,m.light)
 }
 for(const n of [-1,1]){
   const y=9.52+n*1.13
   rail(y,.95,-.19,.88,m.hull)
   rail(y-.36*n,.16,.34,.19,m.bronze)
   rail(y,.44,.31,.31,m.plate)
   rail(y,.21,.51,.14,m.edge)
   rail(y+.39*n,.12,.25,.24,m.trim)
   const x=z+16.71*n
   box(x,9.52,.42,.76,3.4,.85,m.mantle)
   box(x,9.52,.87,.49,2.42,.08,m.seal)
   for(let j=0;j<3;j++)box(x,9.08+j*.44,.93,.26,.24,.05,m.light)
 }
 // The inner ends of the gussets continue into the angled wall panels.
 for(let i=-4;i<=4;i++){
   const x=z+i*4.02
   box(x,9.56,-5.58,1.22,2.51,8.29,m.hull)
   box(x,9.43,-2.08,1.47,2.91,.39,m.bronze)
   const shield=[[x-1.12,8.05],[x-1.12,10.95],[x-.65,11.51],[x+.65,11.51],
     [x+1.12,10.95],[x+1.12,8.05],[x+.52,7.52],[x-.52,7.52]]
   poly(shield,-1.56,-.62,'mantle')
   box(x,7.65,-1.14,.64,.11,.47,m.light)
 }
}

// The saddle runs along the ways at a fixed height. A pair of nested
// cylinders lowers the press while the transverse drive stays on its rack.
export function carriage(k,frame){
 const {armor:m}=k
 const box=(...args)=>frame.add(k.box(...args))
 const cyl=(...args)=>frame.add(k.cyl(...args))
 const {poly}=k.toolkit(frame,m)
 const corners=(a,b,y,h,c)=>[[-a,y+c],[-a,h-c],[-a+c,h],[a-c,h],
   [a,h-c],[b,y+c],[b-c,y],[-b+c,y]]
 poly(corners(2.55,2.43,7.94,11.14,.48),-5.49,-4.39,'joint')
 poly(corners(2.3,1.98,8.05,11.03,.44),-4.54,-4.2,'plate')
 poly(corners(2.07,1.81,8.24,10.87,.4),-4.3,-4.1,'wine')
 poly(corners(1.93,1.93,8.55,10.65,.48),-4.27,.55,'hull')
 poly(corners(2.06,2.06,8.39,10.78,.45),-.97,.31,'joint')
 poly(corners(1.81,1.81,8.61,10.62,.42),.07,.64,'mantle')
 poly([[-1.43,10.38],[-.84,9.27],[.84,9.27],[1.43,10.38]],.63,.72,'seal')
 for(let i=-1;i<=1;i++)box(i*.39,9.83,.748,.28,.28,.09,m.light)
 const rods=[]
 for(const s of [-1,1]){
   const x=s*1.22
   for(const d of [-1,1]){
     const y=9.52+d*1.13
     cyl([s*1.9,y,-5.28],[2.69*s,y,-5.28],.47,m.iron,12)
     cyl([s*2.55,y,-5.28],[2.73*s,y,-5.28],.34,m.bronze,12)
     cyl([s*2.68,y,-5.28],[2.76*s,y,-5.28],.186,m.seal,8)
   }
   box(s*1.91,9.47,-2.54,.2,1.1,2.84,m.plate)
   for(let i=0;i<3;i++)box(s*2.03,9.47,-3.33+i*.7,.081,.67,.19,m.joint)
   cyl([x,7.51,-.47],[x,8.85,-.47],.51,m.mantle)
   cyl([x,7.52,-.47],[x,7.8,-.47],.54,m.bronze)
   cyl([x,7.4,-.47],[x,7.57,-.47],.46,m.joint)
   const rod=k.cyl([x,0,-.47],[x,1,-.47],.348,m.edge,16)
   rod.userData.moving=true
   frame.add(rod);rods.push(rod)
 }
 return y=>{
   for(const rod of rods){
     // Past the gland the polished portion is hidden inside the sleeve.
     rod.position.y=(7.65+y+.92)*.5
     rod.scale.y=7.65-y-.92
   }
 }
}
