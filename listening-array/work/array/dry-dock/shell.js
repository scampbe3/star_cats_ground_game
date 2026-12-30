import {outline,spawnWall,armoredWalls,ribFeet,gateBays,gateHalf,gateHeight,roofHeight} from './plan.js'
import {overheadWells} from './roof.js'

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
 // The two near wells would clip the old low-pitched soffit. Return the
 // upper folds more steeply, leaving room for the chamfered lift rims.
 const channel=[[6.18,18.04,'seal'],[6.63,18.55,'plate']]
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
   [4.85,16.84,'iron'],[5.03,16.84,'seal'],[5.03,17.18,'plate'],
   [5.43,17.18,'hull'],[6.13,18,'iron'],...channel,
   [6.7,18.61,'hull'],[7.52,19.55,'bronze'],[7.66,19.55,'dark'],
   [7.66,19.71,'plate'],[7.86,roofHeight,'seal'],[7.96,roofHeight]
 ]
 const strips={}
 function quad(m,a,b,c,d){
   const positions=strips[m]??=[]
   positions.push(...a,...b,...c,...c,...d,...a)
 }
 for(let i=0;i<rim.length;i++){
   const a=rim[i],b=rim[(i+1)%rim.length],gate=gateBays[i]
   for(let j=1;j<section.length;j++){
     const [d,h,metal]=section[j-1],[e,y]=section[j]
     const A=a(d,h),B=b(d,h),C=b(e,y),D=a(e,y)
     if(!gate||h>=gateHeight*gate[3]){
       quad(metal,A,B,C,D)
       continue
     }
     // Terminate every fold on the jamb and return the raised sill
     // into the opening. The header above it is part of the wall.
     const [gx,gz,angle,scale]=gate
     const c=Math.cos(angle),s=Math.sin(angle),half=gateHalf*scale
     const at=(u,t,v)=>[gx+c*u+s*t,v,gz-s*u+c*t]
     quad(metal,A,at(-half,d,h),at(-half,e,y),D)
     quad(metal,at(half,d,h),B,C,at(half,e,y))
     if(y>gateHeight*scale){
       const top=gateHeight*scale
       quad(metal,at(-half,d,top),at(half,d,top),at(half,e,y),at(-half,e,y))
     }else for(const u of [-half,half]){
       quad('hull',at(u,d,h),at(u,0,h),at(u,0,y),at(u,e,y))
     }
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
 overheadWells(k,cap)
 for(const [x,z] of ribFeet)buttress(k,x,z)
 coveLights(k,rim,channel)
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
 const gate=gateBays[index]
 const center=gate?((gate[0]-x)*Math.cos(yaw)-(gate[1]-z)*Math.sin(yaw))/w:.747
 const notch=[]
 if(gate){
   const span=gateHalf*gate[3]/w,top=gateHeight*gate[3]
   notch.push([center+span,3.44],[center+span,top],[center-span,top],[center-span,3.44])
 }
 // Broad interlocking courses with a single falling joint on each face.
 const turn=.42,bend=turn+1.45/w
 panel([[.004,3.44],[.004,7.25],[turn,7.25],[bend,6.34],[.996,6.34],[.996,3.44],...notch],.168,.02,'mantle')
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
 const run=4.85-1.88,rise=16.84-12.16
 const plate=face(k,x,y,z,yaw,Math.atan2(run,rise))
 const project=([u,,v])=>(u-x)*Math.cos(yaw)-(v-z)*Math.sin(yaw)
 const span=Math.hypot(run,rise)
 const piece=(pts,f,back,metal)=>plate(pts.map(([t,h])=>{
   const r=1.88+run*h,u=project(a(r)),v=project(b(r))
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


// All four knees die into the lower slope, clear of the light channel.
function buttress(k,x,z){
 const plate=face(k,x,0,z,-Math.PI/2)
 const reach=4.05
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
 const tip=Math.hypot(reach-2.18,16.86-12.17)
 const cap=face(k,x,12.17,z+2.18,0,Math.atan2(reach-2.18,16.86-12.17))
 cap([[-1.24,0],[0,-1.43],[1.24,0],[1.24,tip],[-1.24,tip]],.083,-.39,'hull')
 cap([[-.91,.22],[0,-.87],[.91,.22],[.91,tip-.03],[-.91,tip-.03]],.129,.055,'seal')
 cap([[-.66,.45],[0,-.36],[.66,.45],[.66,tip-.06],[-.66,tip-.06]],.15,.105,'mantle')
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
