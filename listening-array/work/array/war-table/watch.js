// The wall is at the +Z end of the room. Measure relief inward from it,
// with the centre of the instrument directly over the axis of the map.
export const watchZ=36.8
export const halfWidth=18.2,landingRib=18.46
export const pipeX=17.935,pipeY=15.48
const stopZ=landingRib+.75
const cy=9.6,deck=2.66,doorX=14
const {cos,sin,PI}=Math
const sides=[-1,1]
const upper=[[8.1,8.22],[10.99,11.06],[18.23,11.06],[18.23,8.22]]
const upperFrame=[[7.55,7.98],[10.9,11.27],[18.21,11.27],[18.21,7.98]]
const lower=[[8.18,4.91],[10.94,7.51],[18.23,7.51],[18.23,5.83],[12.12,5.83],[11.17,4.91]]
const lowerFrame=[[7.72,4.7],[10.84,7.66],[18.2,7.66],[18.2,5.68],[12,5.68],[11.05,4.7]]
const saddle=[[8.04,5.01],[10.97,7.89],[18.2,7.89],[18.2,5.36],[12,5.36],[10.75,4.12],[8.91,4.12]]
const spar=[[5.36,3.14],[10.65,8.3],[18.2,8.3],[18.2,7.2],[10.87,7.2],[6.44,2.92]]
const sleeve=[[7.18,6.39],[8.39,9.21],[7.3,13],[18.21,13],[18.21,5.97]]
const recess=[[8.06,9.2],[9.15,12.74],[18.21,12.74],[18.21,9.2]]
const lip=[[10.63,10.84],[11.51,11.75],[18.22,11.75],[18.22,10.84]]
const lintelFrame=[[6.18,16.25],[9.74,12.74],[18.2,12.74],[18.2,16.25]]
const lintel=[[6.52,16.19],[9.84,13],[18.22,13],[18.22,16.19]]
const point=(r,a)=>[r*cos(a),cy+r*sin(a)]
const oct=(r)=>Array.from({length:8},(_,i)=>point(r,PI*(2*i+1)/8))

// The two vertices at the outer end of each plate define its section
// around the corner, for both the bevelled metal and the camera sweep.
const wraps=[
  [sleeve,.24,.56,'seal'],[recess,.56,.73,'wine'],[lip,.73,.89,'red'],
  [saddle,.24,.66,'deep'],[spar,.26,.79,'metal'],
  [upperFrame,.51,1.35,'deep',.056],[upper,1.32,1.5,'red',.046],
  [lowerFrame,.55,1.17,'seal',.054],[lower,1.14,1.34,'red',.043]
].map(([outline,inner,depth,material,bevel])=>{
  const [top,bottom]=outline.filter(([x])=>x>=halfWidth).map(([,y])=>y)
  return {outline,inner,depth,material,bevel,top,bottom}
})

// The shallow, sloped wings and broken rings project past the face of
// the instrument. Preserve the recess for camera and projectile traces.
export function watchSolids(block){
 const solid=(points,d)=>{
   const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
   // Convex outlines only. Use an interior reference for mirrored panels.
   const cx=xs.reduce((a,b)=>a+b)/xs.length,cy=ys.reduce((a,b)=>a+b)/ys.length
   const cuts=[]
   for(let i=0;i<points.length;i++){
     const [x,y]=points[i],[u,v]=points[(i+1)%points.length]
     if(Math.abs(x-u)<1e-6||Math.abs(y-v)<1e-6)continue
     const a=v-y,b=x-u,h=a*x+b*y
     const s=a*cx+b*cy>h?-1:1
     cuts.push([s*a,s*b,0,s*h])
   }
   block(Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys),watchZ-d,watchZ,cuts)
 }
 const z=watchZ
 block(-18.2,18.2,deck,15.56,z-.24,z)
 solid(oct(9.54),.26)
 solid(oct(9.29),.38)
 solid(oct(8.89),.44)
 solid(Array.from({length:32},(_,i)=>point(6.28,i*PI/16)),.76)
 block(-2.4,2.4,cy-.28,cy+.28,z-.97,z)
 for(let i=0;i<32;i++){
   const a=i*PI/16,b=(i+1)*PI/16
   solid([point(6.08,a),point(6.08,b),point(8.06,b),point(8.06,a)],1.14)
 }
 for(const s of sides){
   const panel=(p,d)=>solid(p.map(([x,y])=>[s*x,y]),d)
   for(const {depth,top,bottom} of wraps)
     block(s*(halfWidth-depth),s*halfWidth,bottom,top,stopZ,z)
   block(s*17.86,s*halfWidth,15.06,15.62,stopZ,z)
   block(s*8.35,s*halfWidth,15.06,15.62,z-1.42,z)
   // Split each concave notch at its inner corner, above the hatches.
   const notched=(p,d)=>{
     panel([p[0],p[1],...p.slice(4)],d)
     panel(p.slice(1,5),d)
   }
   notched(saddle,.66)
   notched(spar,.79)
   panel(upperFrame,1.35)
   panel(upper,1.52)
   notched(lowerFrame,1.17)
   notched(lower,1.34)
   panel([sleeve[0],sleeve[1],sleeve[4]],.56)
   panel(sleeve.slice(1),.56)
   panel(recess,.73)
   panel(lip,.89)
   panel(lintelFrame,.89)
   panel(lintel,1.07)
   block(s*(doorX-2.3),s*(doorX+2.3),deck,5.43,z-.55,z)
   block(s*(doorX-1.55),s*(doorX+1.55),deck,4.71,z-.85,z)
   block(s*(doorX-1.55),s*(doorX+1.55),4.71,5.64,z-1,z)
   for(const k of sides){
     const jamb=[[1.55,deck],[1.25,4.8],[1.73,5.35],[2.19,deck]]
     panel(jamb.map(([x,y])=>[doorX+k*x,y]),.99)
   }
 }
}

export function watchWall({T,kit,shadow,scene}){
 const {poly,mesh,beam,flare}=kit
 const start=kit.root.children.length
 const z=watchZ
 const plate=(p,d0,d1,m,r=.025)=>poly(p,z-d1,z-d0,m,r)
 function piping(p,d,w,m){
   for(let i=1;i<p.length;i++)
     beam([...p[i-1],z-d],[...p[i],z-d],w,w,m)
 }
 function lamp(x,y,d,w,h){
   const box=mesh(new T.BoxGeometry(w,h,.047),'light')
   box.position.set(x,y,z-d)
   flare(x,y,z-d-.032,w*3.7,h*11,0xff6917,.35)
 }
 function pipe(s){
   // Carry the gallery conduit around a quarter bend and into the
   // inclined inner end of the headpiece, above the red plates.
   const r=.34,endZ=z-1.36,seat=8.56
   const chase=mesh(new T.BoxGeometry(halfWidth-seat,.56,.25),'seal')
   chase.position.set(s*(halfWidth+seat)/2,pipeY-.14,z-1.195)
   const tube=(x0,z0,x1,z1,radius,m)=>{
     const part=mesh(new T.CylinderGeometry(radius,radius,Math.hypot(x1-x0,z1-z0),12),m)
     part.position.set(s*(x0+x1)/2,pipeY,(z0+z1)/2)
     if(x0===x1)part.rotation.x=PI/2
     else part.rotation.z=PI/2
   }
   tube(pipeX,landingRib,pipeX,endZ-r,.052,'bronze')
   const bend=mesh(new T.TorusGeometry(r,.052,12,12,PI/2),'bronze')
   bend.rotation.x=PI/2
   bend.scale.x=s
   bend.position.set(s*(pipeX-r),pipeY,endZ-r)
   tube(pipeX-r,endZ,seat,endZ,.052,'bronze')
   tube(pipeX,endZ-r-.14,pipeX,endZ-r+.02,.087,'copper')
   tube(pipeX-r+.02,endZ,pipeX-r-.14,endZ,.087,'copper')
   tube(seat-.1,endZ,seat+.2,endZ,.13,'metal')
   tube(seat+.17,endZ,seat+.25,endZ,.097,'copper')
 }
 // Section of the machined collar. Each radius has its own reveal
 // depth, so the rims break silhouette when viewed along the landing.
 function sweep(rows,a=0,b=PI*2){
   const count=Math.ceil((b-a)*16)
   for(let i=1;i<rows.length;i++){
     const [ri,di]=rows[i-1],[ro,d,m]=rows[i]
     const positions=[],indices=[]
     for(let j=0;j<=count;j++){
       const angle=a+(b-a)*j/count,k=j*2
       positions.push(...point(ri,angle),z-di,...point(ro,angle),z-d)
       if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
     g.setIndex(indices);g.computeVertexNormals()
     mesh(g,m)
   }
 }
 // Sink the circular aperture into a broad, dark octagonal casting.
 plate(oct(9.54),.04,.26,'seal',.055)
 plate(oct(9.29),.26,.38,'blade')
 plate(oct(8.89),.38,.44,'deep')
 sweep([[5.94,.43],[6.03,.69,'black'],[6.09,.77,'copper'],[6.16,.78,'edge'],
   [6.22,.84,'deep'],[6.43,.84,'black'],[6.47,.92,'metal'],[6.91,.94,'seal'],
   [7.15,.71,'deep'],[7.32,.68,'black'],[7.67,.99,'metal'],[7.86,1.02,'blade'],
   [7.94,1.04,'copper'],[8.02,1.01,'seal'],[8.08,.423,'deep']])
 for(let i=0;i<4;i++){
   const a=i*PI/2
   sweep([[6.91,.89],[6.91,1.1,'deep'],[7,1.16,'metal'],[7.45,1.16,'blade'],[7.56,1.1,'edge'],[7.56,.84,'seal']],a+.085,a+PI/2-.085)
   const start=a+(i%2?.45:.24),end=a+PI/2-(i%2?.24:.45)
   sweep([[6.49,.88],[6.49,1,'deep'],[6.59,1.08,'bronze'],[6.71,1.08,'copper'],[6.76,1.02,'metal'],[6.76,.89,'seal']],start,end)
 }
 // Broad shutter blades converge on a horizontal slit. The subtle
 // change in pitch across each segment catches the light on one side.
 for(const sign of sides){
   const count=8
   for(let j=0;j<count;j++){
     const a=j*PI/count,b=(j+1)*PI/count,mid=(a+b)/2
     const shape=Array.from({length:7},(_,i)=>point(6.1,sign*(a+(b-a)*i/6)))
     for(const t of [b,a])shape.push([2.28*cos(t),cy+sign*.15*sin(t)])
     // Pitch the whole leaf as a plane, keeping a solid edge on the
     // overlap instead of opening hairline cracks between radial seams.
     const blade=plate(shape,.52,.719,['wall','blade','side','wall'][(j+sign+1)%4],0)
     const g=blade.geometry,p=g.attributes.position
     for(let i=0;i<p.count;i++){
       const offset=(p.getY(i)-cy)*sign*cos(mid)-p.getX(i)*sin(mid)
       p.setZ(i,p.getZ(i)-offset*.04)
     }
     g.computeVertexNormals()
   }
 }
 const visor=(a,b,c)=>[[-a,cy],[-b,cy+c],[b,cy+c],[a,cy],[b,cy-c],[-b,cy-c]]
 plate(visor(2.64,2.2,.33),.55,.855,'metal')
 plate(visor(2.51,2.11,.258),.855,.92,'deep',.016)
 plate(visor(2.26,1.94,.112),.92,.963,'black',.008)
 piping([[-2.45,cy+.038],[-2.09,cy+.244],[2.09,cy+.244],[2.45,cy+.038]],.93,.037,'copper')
 lamp(0,cy,.974,.49,.121)

 // Layer the red armour like sliding shutters. The lower plates step
 // up just above each service hatch, leaving both thresholds clear.
 for(const s of sides){
   const mirror=p=>p.map(([x,y])=>[s*x,y])
   const wing=(p,a,b,m,r)=>plate(mirror(p),a,b,m,r)
   const trim=(p,d,w=.04,m='copper')=>{
     const edge=s*(halfWidth-d)
     const path=p.map(([x,y])=>{
       if(x<halfWidth)return [s*x,y]
       beam([edge,y,stopZ],[edge,y,z-d],w,w,m)
       return [edge,y]
     })
     piping(path,d,w,m)
   }
   wing([[6.61,2.63],[9.14,7.9],[7.03,15.56],[18.22,15.56],[18.22,2.63]],.015,.24,'side')
   // Mitre both ends of each corner along the same 45 degree plane.
   // Bake the turn into the vertices so the unbatched shot meshes and
   // merged scenery share exactly the same world coordinates.
   for(const {outline,inner,depth,material,bevel,top,bottom} of wraps){
     const face=wing(outline,inner,depth,material,bevel).geometry
     const side=poly([[-stopZ,bottom],[-stopZ,top],[-z,top],[-z,bottom]],
       s*(halfWidth-inner),s*(halfWidth-depth),material,bevel).geometry
     side.rotateY(PI/2)
     const a=face.attributes.position,b=side.attributes.position
     for(let i=0;i<a.count;i++)
       if(s*a.getX(i)>halfWidth-.1)a.setX(i,s*(halfWidth-z+a.getZ(i)))
     for(let i=0;i<b.count;i++)
       if(b.getZ(i)>z-.1)b.setZ(i,z-halfWidth+s*b.getX(i))
     face.computeVertexNormals();side.computeVertexNormals()
   }
   const liner=mesh(new T.BoxGeometry(.26,13-5.36,z-stopZ),'side')
   liner.position.set(s*(halfWidth-.12),(13+5.36)/2,(z+stopZ)/2)
   trim([[11.07,11.02],[11.65,11.6],[18.2,11.6]],.91,.031)
   wing(lintelFrame,.24,.89,'deep')
   wing(lintel,.89,1.04,'metal')
   wing([[7.89,15.76],[10.31,13.51],[18.2,13.51],[18.2,15.76]],1.04,1.095,'side')
   pipe(s)
   trim([[6.31,3.56],[10.8,7.87],[18.2,7.87]],.799,.038)
   trim([upper[3],upper[0],upper[1],upper[2]],1.515,.062)
   trim([[8.29,8.35],[11.05,10.94],[18.2,10.94]],1.524,.035,'wine')
   trim([...lower.slice(3),...lower.slice(0,3)],1.355,.056)
   trim([[8.49,5.02],[10.97,7.38],[18.2,7.38]],1.36,.037,'wine')

   const x=doorX*s
   const hatch=(pts,a,b,m,r=.014)=>plate(pts.map(([u,v])=>[x+u,1.14*v+deck]),a,b,m,r)
   hatch([[-2.37,-.04],[-1.77,2.69],[1.77,2.69],[2.37,-.04]],.19,.55,'seal')
   hatch([[-2.06,-.04],[-1.55,2.33],[1.55,2.33],[2.06,-.04]],.55,.67,'deep')
   for(const k of sides){
     const leaf=(pts,a,b,m,r)=>hatch(pts.map(([u,v])=>[k*u,v]),a,b,m,r)
     leaf([[1.55,-.03],[1.25,1.88],[1.49,2.36],[1.73,2.36],[2.19,-.03]],.45,.98,'metal',.042)
     leaf([[.029,0],[.029,1.78],[1.02,1.78],[1.24,1.59],[1.47,.48],[1.26,0]],.64,.81,'blade')
     leaf([[.14,.09],[.14,1.62],[.94,1.62],[1.12,1.46],[1.32,.47],[1.17,.09]],.81,.84,'side')
     leaf([[.044,0],[.044,1.79],[1.02,1.79],[1.16,1.66],[.103,1.66],[.103,0]],.803,.872,'copper',.004)
     leaf([[.17,.58],[.17,1.04],[.26,1.1],[.26,.62]],.84,.89,'seal')
     leaf([[.178,.66],[.178,.95],[.214,.983],[.214,.66]],.89,.92,'bronze',.002)
   }
   hatch([[-1.61,1.8],[-1.3,2.61],[1.3,2.61],[1.61,1.8]],.59,.99,'blade')
   hatch([[-.86,1.984],[-.725,2.41],[.725,2.41],[.86,1.984]],.96,1.044,'black')
   lamp(x,deck+2.5,1.068,.93,.12)
   shadow(x,deck,z-.97,5.88,2.89,0,.87)
 }
 shadow(0,deck,z-1.03,23,3.7,0,.9)
 // Local grazing light picks up the bevels on the shutter side.
 const wash=new T.PointLight(0xffb277,55,14,1.62)
 wash.position.set(-8,9.65,z-5.9)
 const bounce=new T.PointLight(0xffbd8c,26,16,1.68)
 bounce.position.set(6.9,5.62,z-6.93)
 scene.add(wash,bounce)

 // Retain just the solid parts for precise shot contacts before the
 // static batching pass merges them with the rest of the hall.
 return kit.root.children.slice(start).filter(o=>o.isMesh&&!o.material.transparent)
}
