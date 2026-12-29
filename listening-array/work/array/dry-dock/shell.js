import {outline,spawnWall,armoredWalls,piers,ribFeet,rearGate,sideGate,shipX,roofHeight,domeRadius,glassLift} from './plan.js'

const domeSteps=144

// Face the plates into the hangar. Positive local Z is the relief, rotating
// down towards the deck on the sloping soffits and overhead panels.
function face(k,x,y,z,yaw,pitch=0){
 const group=new k.T.Group()
 group.position.set(x,y,z)
 group.rotation.set(pitch,yaw,0,'YXZ')
 k.scene.add(group)
 const {poly}=k.toolkit(group,k.armor)
 return (points,front,back,material,bevel=0)=>poly(points,front,back,material,bevel)
}

// The inspector's side of the plan extends past the playable bulkhead.
// Trim the two returns at the back of that wall before folding the roof.
function perimeter(T){
 // Leave the lower toe of the cladding behind the bulkhead and its lamps.
 const stop=spawnWall+1.25
 const ring=outline.map(([x,z],i)=>{
   if(z<=stop)return new T.Vector2(x,z)
   const prev=outline[i-1]
   const [a,b]=prev[1]<=stop?prev:outline[i+1]
   return new T.Vector2(x+(a-x)*(stop-z)/(b-z),stop)
 })
 const normals=ring.map((p,i)=>{
   const d=ring[(i+1)%ring.length].clone().sub(p).normalize()
   return new T.Vector2(-d.y,d.x)
 })
 // Intersect adjoining offset edges. Both faces share every vertex, even
 // along the concave corners where the room turns into the entrance.
 return ring.map((p,i)=>{
   const n=normals[i],prev=normals[(i+ring.length-1)%ring.length]
   const miter=n.clone().add(prev).divideScalar(1+n.dot(prev))
   return (inset,y)=>[p.x+miter.x*inset,y,p.y+miter.y*inset]
 })
}

export function shell(k){
 const {T,scene,armor:m}=k
 const start=scene.children.length
 const rim=perimeter(T)
 const channel=[[9.06,18.04,'seal'],[9.81,18.55,'plate']]
 // [inset, elevation, finish to the next fold]. The two steps at the
 // spring line leave a deep shadow between the walls and ceiling armor.
 const section=[
   // A continuous recessed plinth. The miters keep the sill and foot
   // lamps level as the walkway turns past the doors and service piers.
   [.86,-.54,'joint'],[.86,.42,'iron'],[.8,.49,'mantle'],[.8,1.04,'hull'],
   [.66,1.18,'joint'],[.66,1.29,'hull'],[.61,2.93,'joint'],[.61,3.04,'iron'],
   [.81,3.1,'plate'],[.81,3.22,'hull'],[.38,3.28,'joint'],
   [.06,3.55,'hull'],[.06,10.48,'dark'],[.73,10.48,'iron'],[1.26,10.75,'trim'],
   [1.26,10.81,'plate'],[1.26,11.34,'joint'],[.91,11.34,'seal'],
   [.91,11.92,'mantle'],[1.59,11.92,'iron'],[1.88,12.16,'joint'],
   [6.83,16.84,'iron'],[7.13,16.84,'seal'],[7.13,17.18,'plate'],
   [7.79,17.18,'hull'],[9,18,'iron'],...channel,
   [9.9,18.61,'hull'],[11.3,19.55,'bronze'],[11.53,19.55,'dark'],
   [11.53,19.71,'plate'],[11.86,roofHeight,'seal'],[12.02,roofHeight]
 ]
 const strips={}
 for(let i=0;i<rim.length;i++){
   const a=rim[i],b=rim[(i+1)%rim.length]
   for(let j=1;j<section.length;j++){
     const [d,h,metal]=section[j-1],[e,y]=section[j]
     const A=a(d,h),B=b(d,h),C=b(e,y),D=a(e,y)
     const positions=strips[metal]??=[]
     positions.push(...A,...B,...C,...C,...D,...A)
   }
   const [x,,z]=a(0,0),[u,,v]=b(0,0)
   const w=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
   if(z<=spawnWall||v<=spawnWall)wall(k,i,x,z,w,yaw)
   shoulder(k,a,b,yaw)
 }
 for(const [material,vertices] of Object.entries(strips)){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   // The worn-metal shader projects in world space. Supply UVs so that
   // these strips join the same material batches as the smaller plates.
   g.setAttribute('uv',new T.BufferAttribute(new Float32Array(vertices.length/3*2),2))
   g.computeVertexNormals()
   k.add(g,m[material])
 }
 const [inset,top]=section[section.length-1]
 const cap=new T.Shape(rim.map(point=>{
   const [x,,z]=point(inset,top)
   return new T.Vector2(x,z)
 }))
 // Cut out the flat lid. A narrow overlap behind the outer lip seals
 // the seam, with the same angular samples as the dome collar.
 const opening=new T.Path()
 opening.absarc(shipX,0,domeRadius-.04,0,2*Math.PI,false)
 cap.holes.push(opening)
 k.add(new T.ShapeGeometry(cap,domeSteps/2).rotateX(Math.PI/2),surround(k.matte),0,top,0)
 for(const [i,spec] of piers.entries())pier(k,spec,i===0?1:-1)
 for(const [x,z] of ribFeet)buttress(k,x,z)
 coveLights(k,rim,channel)
 dome(k,top)
 // The dock bakes a directional key from above the room. The shell must
 // receive its shadows without blacking out the ship and the repair deck.
 for(const obj of scene.children.slice(start))obj.traverse(o=>{
   if(o.isMesh)o.castShadow=false
 })
}

function wall(k,index,x,z,w,yaw){
 const plate=face(k,x,0,z,yaw)
 const flip=index>=9
 const panel=(pts,f,b,mat,bevel)=>plate(pts.map(([u,v])=>[w*(flip?1-u:u),v]),f,b,mat,bevel)
 // Broad interlocking courses with a single falling joint on each face.
 const turn=.42,bend=turn+1.45/w
 panel([[.004,3.44],[.004,7.25],[turn,7.25],[bend,6.34],[.996,6.34],[.996,3.44]],.168,.02,'mantle')
 panel([[.004,7.36],[turn,7.36],[bend,6.45],[.996,6.45],[.996,10.57],[.004,10.57]],.143,.03,'hull')
 panel([[.005,7.19],[turn,7.19],[bend,6.28],[.98,6.28],[.96,6.34],[bend,6.34],[turn,7.25],[.005,7.25]],.189,.152,'iron')
 if(armoredWalls.includes(index)){
   const u=index===13?w-3.1:w-1.43
   plate([[u-.57,.59],[u+.57,.59],[u+.66,.86],[u-.48,.86]],.827,.77,'seal')
   for(let j=-1;j<=1;j++){
     const l=u+j*.285
     plate([[l-.127,.67],[l+.06,.67],[l+.127,.78],[l-.06,.78]],.847,.809,'light')
   }
   k.glow(x+u*Math.cos(yaw)+.9*Math.sin(yaw),.73,z-u*Math.sin(yaw)+.9*Math.cos(yaw),0xff932d,1.94,.45)
 }
 // Paired ribs frame the gates. The outer bays follow the same rake
 // around each side of the room.
 const gate=index===4?rearGate:index===7?sideGate:null
 const center=gate?((gate[0]-x)*Math.cos(yaw)-(gate[1]-z)*Math.sin(yaw))/w:.747
 function rib(at,s){
   const width=Math.min(1,w/12)
   const cast=(pts,f,b,mat)=>panel(pts.map(([a,h])=>[at+s*a*width/w,h]),f,b,mat)
   cast([[-.67,10.56],[4.53,10.56],[3.2,8.62],[1.26,7.48],[-.17,2.89],[-.68,3.73]],.248,.08,'seal')
   cast([[-.61,10.53],[.22,10.53],[-.03,7.31],[-.43,3.32],[-.61,3.87]],.5,.23,'plate')
   cast([[.29,10.52],[4.19,10.52],[3.04,8.84],[1.08,7.62],[.15,4.43],[.5,7.73]],.65,.2,'mantle')
   cast([[.34,10.54],[3.16,10.54],[2.47,9.33],[.69,8.17]],.76,.56,'plate')
   cast([[.56,10.36],[2.93,10.36],[2.32,9.5],[.78,8.44]],.8,.75,'hull')
   cast([[-.49,3.83],[-.36,8.42],[-.23,8.78]],.53,.473,'trim')
   cast([[1.1,7.6],[3.05,8.83],[3.2,9.1]],.672,.63,'bronze')
 }
 if(gate){
   rib(center-4.95/w,1)
   rib(center+4.95/w,-1)
 }else if(index!==5)rib(.17,1) // Leave the narrow return beside the rear gate clear.
 if(!gate&&w>10){
   const slot=(pts,f,b,mat)=>panel(pts.map(([a,h])=>[center+a/w,h]),f,b,mat)
   slot([[-2.56,9.15],[2.25,9.15],[1.54,8.14],[-2.17,8.14]],.206,.136,'seal')
   for(let i=0;i<6;i++){
     const u=-1.81+i*.58
     slot([[u,8.23],[u+.26,8.23],[u+.58,9.04],[u+.35,9.04]],.38,.195,'mantle')
   }
   slot([[-2.24,8.01],[1.38,8.01],[1.55,8.093],[-2.16,8.093]],.284,.13,'iron')
 }
 if(w>9){
   const u=center
   const strip=(a,b,h,y,f,mat)=>panel([[u+a/w,h],[u+b/w,h],[u+(b+.14)/w,y],[u+(a+.14)/w,y]],f,1.232,mat)
   strip(-1.02,.86,10.894,11.26,1.29,'seal')
   for(let i=-1;i<=1;i++)strip(i*.407-.205,i*.407+.059,10.961,11.18,1.315,'light')
   const l=w*(flip?1-u:u)
   k.glow(x+l*Math.cos(yaw)+1.4*Math.sin(yaw),11.05,z-l*Math.sin(yaw)+1.4*Math.cos(yaw),0xff8128,2.47,.34)
 }
}

// Fold a trapezoidal cassette into the cove. The lengths change between
// the two edges, so the armor follows the corner cuts all the way up.
function shoulder(k,a,b,yaw){
 const [x,y,z]=a(1.88,12.16)
 const rake=Math.atan2(4.95,4.68)
 const plate=face(k,x,y,z,yaw,rake)
 const project=([u,,v])=>(u-x)*Math.cos(yaw)-(v-z)*Math.sin(yaw)
 const span=Math.hypot(4.95,4.68)
 const piece=(pts,f,back,metal)=>plate(pts.map(([t,h])=>{
   const r=1.88+4.95*h,u=project(a(r)),v=project(b(r))
   return [u+(v-u)*t,h*span]
 }),f,back,metal)
 const n=Math.max(1,Math.round(project(b(1.88))/11))
 for(let i=0;i<n;i++){
   const lay=(pts,d,p,m)=>piece(pts.map(([t,h])=>[(i+t)/n,h]),d,p,m)
   lay([[.012,.01],[.985,.01],[.985,.52],[.59,.52],[.41,.79],[.012,.79]],.17,-.05,'hull')
   lay([[.012,.81],[.42,.81],[.61,.54],[.985,.54],[.985,.99],[.012,.99]],.21,-.03,'mantle')
   lay([[.012,.774],[.399,.774],[.583,.497],[.985,.497],[.985,.52],[.59,.52],[.41,.79],[.012,.79]],.18,.151,'iron')
 }
}

// End piers replace the solid masses that support the ram and the
// opposite cable station. Keep the deck faces on their collision limits.
function pier(k,[l,r,h,n,s],side){
 const {box,armor:m}=k
 const x=side>0?r:l,z=(n+s)/2,w=(s-n)/2
 const yaw=Math.PI/2*side
 box((l+r)/2,h/2-.32,z,r-l-.48,h+.7,s-n-.23,m.joint)
 const P=face(k,x,0,z,yaw)
 P([[-w,-.08],[w,-.08],[w,h-1.4],[w-.96,h],[-w+.96,h],[-w,h-1.4]],-.046,-.88,'hull',.033)
 P([[-w+.39,.45],[w-.39,.45],[w-.39,h-1.98],[w-1.6,h-.65],[-w+1.6,h-.65],[-w+.39,h-1.98]],.02,-.11,'dark')
 for(const sign of [-1,1]){
   const blade=(pts,f,b,mat)=>P(pts.map(([u,v])=>[sign*u,v]),f,b,mat)
   blade([[w-.06,0],[w-.06,h-1.43],[w-1.2,h],[w*.46,h],[w*.73,10],[w*.72,3.4]],.18,-.42,'plate')
   blade([[w-.28,1.72],[w-.28,11.32],[w*.612,13.52],[w*.804,9.8],[w*.8,4.54]],.24,.137,'joint')
   blade([[w-.48,3.37],[w-.48,10.73],[w*.823,9.68],[w*.844,5.35]],.258,.222,'wine')
   blade([[w-.38,4.58],[w-.38,11.39],[w-.31,11.47]],.28,.228,'trim')
   // Return the layered armor down the exposed ends beside the walkways.
   const Q=face(k,(l+r)/2,0,z+sign*(w-.095),sign===1?0:Math.PI),d=(r-l)/2-.35
   Q([[-d,0],[d,0],[d,12.34],[.53*d,13.19],[-d,13.19]],.084,-.22,'hull')
   Q([[-d,11.71],[d,8.83],[d,6.08],[.33*d,6.68],[-d,10.37]],.131,.05,'joint')
   Q([[-d,1.01],[d,1.01],[d,3.22],[-d,2.7]],.141,.04,'mantle')
 }
 P([[-w*.71,0],[w*.71,0],[w*.71,3.57],[w*.43,4.32],[-w*.43,4.32],[-w*.71,3.57]],.146,-.07,'mantle')
 P([[-w*.63,3.44],[0,2.05],[w*.63,3.44],[0,2.62]],.17,.12,'joint')
 P([[-w*.56,h],[w*.56,h],[w*.36,11.57],[0,10.27],[-w*.36,11.57]],.44,-.27,'plate')
 P([[-2.26,13.08],[2.26,13.08],[0,10.68]],.485,.4,'joint')
 if(side<0){
   // Exhaust louvers behind the winding drum.
   for(let i=0;i<7;i++){
     const y=5.4+i*.62
     P([[-2.46,y+.43],[2.46,y+.43],[1.97,y],[-1.97,y]],.26,-.05,'mantle')
     P([[-1.97,y],[1.97,y],[2.06,y+.073],[-2.06,y+.073]],.275,.23,i===6?'bronze':'iron')
   }
 }
 for(let j=-1;j<=1;j++){
   const u=j*.39
   P([[u-.12,3.53],[u+.12,3.53],[u+.17,3.71],[u-.07,3.71]],.18,.131,'light')
 }
 k.glow(x+.26*side,3.62,z,0xff7627,2.32,.4)
}

// All four knees die into the lower slope, clear of the light channel.
function buttress(k,x,z){
 const plate=face(k,x,0,z,-Math.PI/2)
 const reach=5.5
 const steel=[[-.71,-.18],[.81,-.18],[.81,8.82],[2.18,12.17],[reach,16.86],[reach,19.91],[2.3,16.18],[-.71,11.01]]
 plate(steel,1.28,-1.28,'joint',.036)
 for(const s of [-1,1]){
   const flange=(pts,d,b,mat)=>plate(pts,s*d,s*b,mat)
   flange([[-.66,0],[.71,0],[.71,8.95],[2.02,12.14],[reach,17.12],[reach,18.96],[.62,12.66],[-.66,9.04]],1.35,1.25,'plate')
   flange([[-.46,1.21],[.51,2.7],[.51,9.08],[1.35,11.56],[-.46,8.84]],1.382,1.34,'hull')
 }
 const front=face(k,x,0,z+.82,0)
 front([[-1.21,0],[1.21,0],[1.21,9.32],[0,10.29],[-1.21,9.32]],.058,-.18,'hull')
 front([[-.79,0],[.79,0],[.79,9.36],[0,9.94],[-.79,9.36]],.086,.04,'joint')
 front([[-.5,1.67],[.5,2.52],[.5,8.94],[-.5,9.49]],.11,.075,'wine')
 for(const s of [-1,1])k.box(x+s*.94,4.55,z+.907,.063,9.1,.087,k.armor.trim)
 const cap=face(k,x,12.17,z+2.18,0,Math.atan2(reach-2.18,16.86-12.17))
 cap([[-1.24,0],[0,-1.43],[1.24,0],[1.24,5.77],[-1.24,5.77]],.083,-.39,'hull')
 cap([[-.91,.22],[0,-.87],[.91,.22],[.91,5.74],[-.91,5.74]],.129,.055,'seal')
 cap([[-.66,.45],[0,-.36],[.66,.45],[.66,5.71],[-.66,5.71]],.15,.105,'mantle')
}

// Halfway up the upper bevel, each lens sits in the same dark reveal.
// Distribute by edge length so the spacing follows the clipped corners.
function coveLights(k,rim,[[lower,y0],[upper,y1]]){
 const {T}=k
 const lens=new T.MeshBasicMaterial({color:0xe6a86a,toneMapped:false})
 lens.name='Cove marker'
 const halos=[]
 const slope=Math.atan2(upper-lower,y1-y0)
 const line=rim.map(p=>new T.Vector3(...p((lower+upper)/2,(y0+y1)/2)))
 for(let i=0;i<line.length;i++){
   const p=line[i],q=line[(i+1)%line.length],width=p.distanceTo(q)
   const yaw=-Math.atan2(q.z-p.z,q.x-p.x)
   const plate=face(k,p.x,p.y,p.z,yaw,slope)
   const count=Math.max(1,Math.round(width/3.95))
   for(let j=0;j<count;j++){
     const u=(j+.5)*width/count
     const bezel=(w,h,d,mat)=>plate([[u-w,-h],[u+w,-h],[u+w+.13,h],[u-w-.13,h]],d,d-.085,mat)
     bezel(.61,.322,.053,'iron')
     bezel(.54,.257,.114,'dark')
     const light=plate([[u-.38,-.112],[u+.38,-.112],[u+.45,.112],[u-.45,.112]],.137,.103,lens)
     // A shared, shallow pool of warm spill along the metal. No point
     // light or separate transparent draw for each lens.
     const pose=new T.Matrix4().makeRotationFromEuler(light.parent.rotation)
     const center=new T.Vector3(u,0,.19).applyMatrix4(pose).add(p)
     halos.push(pose.setPosition(center))
   }
 }
 if(k.flare){
   const spill=new T.MeshBasicMaterial({map:k.flare,color:0xff892c,transparent:true,
     opacity:.35,blending:T.AdditiveBlending,depthWrite:false})
   const pools=new T.InstancedMesh(new T.PlaneGeometry(3.75,2.28),spill,halos.length)
   halos.forEach((matrix,i)=>pools.setMatrixAt(i,matrix))
   k.scene.add(pools)
 }
}

// Cut the radial joints into the actual ceiling face. They terminate
// exactly at the collar and the irregular outer reveal, even over the
// entrance where the distance between the two is greatest.
function surround(matte){
 const metal=matte.hull.clone()
 metal.customProgramCacheKey=()=>'dry-dock-dome-surround'
 metal.onBeforeCompile=s=>{
   matte.hull.onBeforeCompile(s)
   s.uniforms.oculus={value:[shipX,domeRadius]}
   s.fragmentShader='uniform vec2 oculus;\n'+s.fragmentShader.replace('#include <alphamap_fragment>',`
     #include <alphamap_fragment>
     vec2 radial=p.xz-vec2(oculus.x,0.);
     float r=length(radial);
     float sector=atan(radial.y,radial.x)*24./(2.*PI);
     float side=fract(sector);
     float d=min(side,1.-side)*r*(2.*PI/24.);
     vec2 tangent=vec2(-radial.y,radial.x)/r;
     float px=max(.001,dot(abs(tangent),fwidth(radial)));
     vec2 width=vec2(.037,.081);
     vec2 cover=max(vec2(0.),min(vec2(d+.5*px),width)-max(vec2(d-.5*px),-width))/px;
     float shadow=mix(.42,1.,smoothstep(.0,.84,r-oculus.y));
     float panel=.91+.09*mod(floor(sector),2.);
     diffuseColor.rgb*=shadow*panel*(1.-.81*cover.x);
     diffuseColor.rgb+=shadow*vec3(.044,.025,.014)*(cover.y-cover.x);
   `)
 }
 return metal
}

function dome(k,top){
 const {T}=k
 // Keep the outer rim fixed. The inner gasket overlaps both faces
 // of the glass at the mouth of the downward dome.
 const seat=-glassLift(23.67)
 const profile=[
   [domeRadius,-.03,'iron'],[domeRadius,.18,'hull'],[24.17,.4,'plate'],
   [23.89,.4,'joint'],[23.74,seat+.09,'trim'],[23.67,seat+.08,'seal'],[23.67,seat-.06]
 ]
 for(let i=1;i<profile.length;i++){
   const [r,h,m]=profile[i-1],[s,d]=profile[i]
   const points=[new T.Vector2(s,-d),new T.Vector2(r,-h)]
   k.add(new T.LatheGeometry(points,domeSteps),k.matte[m]??k.armor[m],shipX,top,0)
 }
}
