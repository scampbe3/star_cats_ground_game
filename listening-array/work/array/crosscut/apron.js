// Flush sill. Slender slide rails and stop pockets continue the two guide
// racks into the deck. The outside edges of the plate bury into the soil.
export function apron({T,root,mesh,poly,beam,ground,flare,drive}){
 for(const s of [-1,1]){
   const pt=(u,y,z)=>[2.5+s*u,y,z]
   function floor(shape,y,m,r=.005,b=-.015){
     const piece=poly(shape.map(([u,z])=>[2.5+s*u,z]),-y,-b,m,r)
     piece.rotation.x=Math.PI/2
   }
   const rect=(a,b,c,d,y,m,r=.005,low)=>floor([[a,c],[b,c],[b,d],[a,d]],y,m,r,low)
   floor([[0,5.44],[2.058,5.44],[2.878,6.145],[2.878,7.218],[4.79,7.218],[5.57,8.18],[5.57,10.92],[0,10.92]],.013,'seal',.018,-.141)
   const y=.065
   floor([[.007,5.485],[1.432,5.485],[1.432,6.365],[.966,6.771],[.007,6.771]],y,'mantle',.012)
   floor([[.007,6.796],[.985,6.796],[1.432,6.411],[1.432,8.164],[.007,8.164]],y,'hull',.01)
   rect(.007,1.432,8.183,9.763,y,'mantle',.01)
   rect(.007,1.432,9.784,10.72,y,'plate',.01)
   for(const z of [6.935,9.393]){
     rect(.843,1.172,z,z+.14,.073,'dark',.005,.064)
     rect(.884,1.133,z+.022,z+.12,.078,'iron',.006,.065)
     rect(.903,1.109,z+.048,z+.081,.081,'seal',.002,.071)
   }
   rect(1.449,1.832,5.511,10.755,.023,'void')
   for(const x of [1.463,1.762]){
      rect(x,x+.046,5.527,10.58,.074,'iron',.007)
      rect(x+.022,x+.038,5.543,10.58,.078,'rub',.001,.06)
   }
   const roll=(x,y,z,r,len,m)=>{
      const o=mesh(new T.CylinderGeometry(r,r,len,10),m)
      o.rotation.z=Math.PI/2;o.position.set(...pt(x,y,z))
   }
   for(let i=0;i<32;i++){
     const z=5.871+i*.129
     roll(1.635,.007,z,.048,.207,'plate')
     roll(1.697,.007,z,.051,.029,'bronze')
   }
   for(const z of [5.521,9.871]){
     rect(1.496,1.783,z,z+.266,.074,'shoulder',.011)
     rect(1.525,1.749,z+.083,z+.173,.079,'joint',.004,.072)
     rect(1.55,1.719,z+.102,z+.143,.082,'light',.001,.073)
   }
   floor([[1.836,5.508],[2.028,5.508],[2.822,6.17],[2.822,7.194],[1.836,7.194]],.071,'hull',.013)
   floor([[1.836,7.235],[3.756,7.235],[3.37,8.561],[1.836,8.561]],.071,'mantle',.008)
   floor([[3.796,7.235],[4.736,7.235],[5.409,8.13],[5.409,8.561],[3.41,8.561]],.07,'hull',.011)
   rect(1.836,5.49,8.59,10.856,.075,'plate',.014)
   rect(2.19,4.49,8.77,9.24,.079,'dark',.004,.071)
   for(let j=0;j<22;j++){
     const x=2.212+j*.101
     floor([[x,8.811],[x+.058,8.811],[x+.106,9.202],[x+.048,9.202]],.087,'iron',.002,.071)
   }
   for(let j=0;j<3;j++){
     rect(1.986+j*.081,2.021+j*.081,6.163,6.48,.078,'bronze',.002,.067)
   }
 }
 const reflection=flare(2.5,.103,9.445,1.487,3.282,0xff7f1d,.56,true)
 drive?.signal([reflection])
}

// Keep the lenses, covers and hinge pins together. The rear face of
// the housing seats against the wall at z = setback + 3.79.
export function sillLights({T,mesh,poly,beam},setback){
 const dx=5.35-.017-.012-2.691
 const dz=setback+3.79-9.093
 for(const s of [-1,1]){
   const pt=(u,y,z)=>[2.5+s*(u+dx),y,z+dz]
   const block=(points,d,end,m,r=.012)=>poly(points.map(([u,h])=>[2.5+s*(u+dx),h]),d+dz,end+dz,m,r)
   const roll=(x,y,z,r,len,m)=>{
      const o=mesh(new T.CylinderGeometry(r,r,len,10),m)
      o.rotation.z=Math.PI/2;o.position.set(...pt(x,y,z))
   }
   const run=(a,b,w,d,m)=>beam(pt(...a),pt(...b),w,d,m)
   const a=[[1.884,.069],[1.922,.183],[2.156,.315],[2.573,.315],[2.691,.194],[2.691,.062]]
   block(a,7.877,9.093,'dark')
   block([[1.914,.113],[2.174,.359],[2.51,.359],[2.677,.152]],8.018,8.909,'plate',.02)
   block([[2.076,.162],[2.205,.328],[2.453,.328],[2.563,.162]],7.941,8.192,'iron')
   block([[2.115,.123],[2.19,.224],[2.502,.224],[2.55,.123]],7.86,7.996,'void',.005)
   block([[2.184,.145],[2.208,.184],[2.468,.184],[2.481,.145]],7.855,7.863,'lamp',.001)
   roll(2.562,.209,8.216,.09,.141,'seal')
   roll(2.618,.209,8.216,.06,.064,'bronze')
   run([2.268,.364,8.043],[2.268,.364,8.875],.073,.015,'dark')
 }
}
