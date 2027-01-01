import {socket,ramAxis,ramHeight,roofHeight} from './plan.js'
import {keel} from './keel.js'
import {stern} from './stern.js'
import {exposedWing} from './ribs.js'
import {construction} from './construction.js'
import {burnish} from './finishes.js'

// Smoked blue-black flight armor with polished leading edges.
// Project along the keel so both wings share the grain after static batching.
function hullFinish({armor,field,origin}){
 const paint={...armor}
 const colors={
   plate:0x1a202b,mantle:0x141b25,hull:0x0e121b,iron:0x232a35,
   joint:0x080a10,seal:0x040509,edge:0xbec3ce,trim:0xd69a60,
   // Both panel slots use the blast-door enamel. Keep the grain in ship space.
   bronze:0x8b5336,wine:armor.red.color,red:armor.red.color
 }
 for(const [id,tint] of Object.entries(colors)){
   const m=paint[id]=armor[id].clone()
   m.color.set(tint)
   const body=['plate','mantle','hull','iron'].includes(id)
   const plated=body||id==='wine'
   const smoked=body||id==='seal'||id==='joint'
   const enamel=id==='wine'||id==='red'
   m.userData.honed=plated
   m.specular.set(enamel?armor.red.specular:smoked?0x11121a:0x3b3846)
   m.shininess=24
   m.customProgramCacheKey=()=>plated?'dock-hull':'dock-fittings'
   m.onBeforeCompile=s=>{
     s.uniforms.brush={value:field}
     s.uniforms.deckY={value:origin.y}
     // Keep the cool armor reflections off the painted faces.
     s.uniforms.luster={value:enamel ? .08 : smoked ? .27 : 1}
     s.vertexShader='uniform float deckY; varying float altitude; varying vec3 vHull;\n'+s.vertexShader.replace(
       '#include <begin_vertex>','#include <begin_vertex>\nvHull=position;altitude=(modelMatrix*vec4(position,1.)).y-deckY;')
     s.fragmentShader='uniform sampler2D brush; uniform float luster; varying float altitude; varying vec3 vHull;\n'+s.fragmentShader
       .replace('#include <color_fragment>',`
         #include <color_fragment>
         const float plating=${plated?'1.':'0.'};
         vec3 p=vec3(vHull.xy,abs(vHull.z));
         vec3 face=abs(normalize(cross(dFdx(p),dFdy(p))));
         vec2 plane=face.x>.78?p.zy:(face.y>.7?p.xz:p.xy);
         vec3 coat=texture2D(brush,plane*vec2(.109,.157)).rgb;
         vec3 grain=texture2D(brush,plane*vec2(.31,.56)).rgb;
         float scratches=texture2D(brush,plane*vec2(.21,2.4)).r;
         float wear=.37*grain.g+.27*coat.g+.36*scratches;
         float scuff=smoothstep(.591,.692,wear);
         float grime=1.-smoothstep(.29,.45,wear);
         diffuseColor.rgb*=.89+.82*(coat.r-.5)+.65*(grain.g-.5)+.53*(scratches-.5);
         diffuseColor.rgb*=1.-.33*grime;
         diffuseColor.rgb+=vec3(.044,.028,.019)*scuff*plating*luster;
         // Raked expansion joints on the larger castings. Filter the
         // hairline in screen space to keep it stable across the room.
         float seam=p.x-.57*p.y+.93*clamp(p.y-8.3,0.,.57)+.7*p.z;
         float px=max(.006,fwidth(seam));
         float line=mod(seam+2.82,5.64)-2.82;
         float recess=1.-smoothstep(.012,.023+px,abs(line));
         float lip=1.-smoothstep(.008,.013+px,abs(line-.053));
         float fade=min(1.,.031/px)*smoothstep(1.2,2.,p.z)*(1.-face.x)*plating;
         diffuseColor.rgb*=1.+fade*(.31*lip-.56*recess);
       `)
       .replace('#include <opaque_fragment>',`
         float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
         float top=smoothstep(6.8,12.3,p.y);
         // Broad sweeps of cooler light across the upper armor. The
         // foil and the belly pick up a warmer bounce from the pit lamps.
         float rake=p.x-.62*p.y+.27*p.z;
         float sheen=smoothstep(.03,.94,cos(rake*.47+.38*coat.r));
         outgoingLight*=.63+.26*top;
         outgoingLight+=diffuseColor.rgb*plating*(vec3(.91,.59,.35)*(1.-top)*.32+
            vec3(.76,.92,1.25)*sheen*(.59+.55*top)*luster);
         outgoingLight+=vec3(.038,.066,.119)*rim*(.36+.64*top)*luster;
         #include <opaque_fragment>
       `)
       .replace('#include <fog_fragment>',`
         #include <fog_fragment>
         gl_FragColor.rgb*=1.-smoothstep(2.,13.,max(-altitude,altitude-${roofHeight}));
       `)
     if(plated)burnish(s,true)
   }
 }
 return paint
}

export function ship(k,bay,section){
const {T,scene,box,cyl,mat,glow,add,basic}=k
const V=T.Vector3
const armor=hullFinish(k),finished=bay.stage==='ready'
const {plate:A,mantle:B,hull:C,joint:D,iron:F,trim:E,seal:black,edge,wine,red,white:gold,light:hot}=armor
const X=u=>(u-830)/39.3,Y=v=>4.18+(510-v)*.022
const Vp=(u,v,d)=>new V(X(u),Y(v),d)
function panels(poly,m,uvscale=5){
 const pts=poly.map(p=>new T.Vector2(p.x,p.y)),tri=T.ShapeUtils.triangulateShape(pts,[])
 const g=new T.BufferGeometry().setFromPoints(poly)
 g.setIndex(tri.flat())
 g.setAttribute('uv',new T.Float32BufferAttribute(poly.flatMap(({x,y,z})=>[(x+z*.47)/uvscale,(y+z*.4)/uvscale]),2))
 g.computeVertexNormals()
 return add(g,m)
}
function strip(a,b,c,d,m){
 const v=[a,b,c,d],g=new T.BufferGeometry().setFromPoints(v)
 g.setIndex([0,1,2,0,2,3])
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,a.distanceTo(b)/5,0,a.distanceTo(b)/5,b.distanceTo(c)/5,0,b.distanceTo(c)/5],2))
 g.computeVertexNormals();return add(g,m)
}
// Vertices can override outer and inner depth to sweep the wing to a tip.
function plate(points,z,m,back,bevel=.058,side=C,trim=null){
 const p=points.map(([x,y,d])=>Vp(x,y,d??z))
 const mask=back!=null
 if(!mask){panels(p,m);return}
 const q=p.map((t,i)=>new V(t.x,t.y,points[i][3]??back))
 const inner=p.map((v,i)=>{
   const a=p[(i+p.length-1)%p.length].clone().sub(v),b=p[(i+1)%p.length].clone().sub(v)
   a.z=b.z=0
   return v.clone().addScaledVector(a.normalize().add(b.normalize()).normalize(),bevel*1.4).add(new V(0,0,bevel))
 })
 panels(inner,m);panels(q,side)
 for(let i=0;i<p.length;i++){
  let j=(i+1)%p.length
  strip(q[i],q[j],p[j],p[i],side)
  const up=p[j].x>p[i].x
  strip(inner[i],inner[j],p[j],p[i],trim||(up?edge:E))
 }
}
function lamp(x,y,z,n=3,s=1,base=.045){
 const p=Vp(x,y,z)
 box(p.x,p.y,z+(.045-base)/2,.26*n*s+.18*s,.255*s,.045+base,black)
 for(let i=0;i<n;i++){
 const xx=p.x+(i-(n-1)/2)*.26*s
 const o=box(xx,p.y,z+.06,.179*s,.131*s,.045,gold);o.rotation.z=-.1
 box(xx,p.y-.057*s,z+.068,.186*s,.035*s,.045,hot)
 }
 glow(p.x,p.y,z+.09,0xff770e,1.38*s,.47)
}
const hull={...k,armor}
const base=new V(socket[0],ramHeight,socket[1]),axis=new V(ramAxis[0],0,ramAxis[1])
if(bay.stage!=='frame'){
 stern(hull,strip,base,axis)
 section('stern')
}
if(bay.low){
 construction(hull,bay.stage,section)
 return
}
const core=[[332,321],[378,257],[625,210],[915,172],[1282,173],[1470,241],[1430,284],[1255,381],[1146,431],[1030,441],[423,441],[314,454],[310,401]]
plate(core,1.98,C,-1.98,.1,D)
plate([[316,298],[407,233],[769,195],[933,158],[1120,165],[968,242],[783,264],[570,278]],1.89,A,-1.94,.085)
// The wing's lower edge and the heat shields underneath share the same
// slope. The long shallow run turns up just ahead of the forward saddles.
const wingEdge=[[418,495],[811,473],[1160,454],[1242,434]]
const shields=keel(hull,strip)
section('core')
// Dorsal plating, low reverse-raked fin
if(finished){
for(let i=0;i<5;i++){
 const u=481+88*i,v=228-i*12
 plate([[u,v],[u+91,v-11],[u+47,v+31],[u-43,v+41]],2.27+i*.05,i===1?wine:i%2?A:B,1.56,.045,C)
}
plate([[748,241],[795,195],[880,174],[975,166],[936,220],[868,237]],2.47,A,1.68,.045)
plate([[768,112],[929,110],[1233,161],[1140,191],[923,188]],.66,A,-.66,.06,C)
plate([[815,119],[924,118],[1142,158],[980,171]],.75,wine,.718,.009,D)
plate([[769,112],[918,143],[991,183],[912,183]],.735,C,-.74,.033)
plate([[882,226],[929,181],[1138,163],[1016,230]],2.44,D,1.11,.05)
lamp(909,211,2.56,3,.72)
}
section('crown')
// The roof and the bridge brow end at the same bulkhead. Wrap one
// continuous shell around the stem, tapering in height and width together.
plate([[859,247],[1070,165],[1438,148],[1516,236],[1149,290],[1034,317]],2.32,C,-2.32,.05,A)
const prow=[[1438,148,0],[1438,148,2.32],[1444,155,2.53],[1470,185,2.53],[1473,188,2.53],
 [1483,200,2.53],[1487,204,2.68],[1509,229,2.68],[1512,232,2.62],[1516,236,2.29],[1516,236,0]]
const skin=[A,edge,B,E,D,F,A,E,C,D]
for(const side of [-1,1]){
 const root=prow.map(([u,y,z])=>Vp(u,y,z*side))
 const point=prow.map(([,y,z])=>Vp(1646,186+(y-186)*.022,z*side*.022))
 skin.forEach((m,i)=>strip(root[i],root[i+1],point[i+1],point[i],m))
 // Close both ends against the centerline. Recess the rear seam inside
 // the bridge so the overlapping armor has no exposed inner edges.
 for(let i=1;i<point.length-2;i++){
   const a=point[i],b=point[i+1]
   strip(a,b,b.clone().setZ(0),a.clone().setZ(0),F)
   const p=root[i],q=root[i+1]
   strip(p,q,q.clone().set(q.x-.24,q.y,0),p.clone().set(p.x-.24,p.y,0),C)
 }
}
plate([[913,380],[1058,259],[1513,231],[1380,306],[1240,391],[1034,443]],2.21,D,-2.21,.079)
const bridgeStart=scene.children.length
plate([[966,233],[1055,164],[1438,148],[1473,188],[1107,214]],2.53,B,1.36,.056)
plate([[998,217],[1067,171],[1434,155],[1362,174],[1109,205]],2.6,wine,2.58,.012,D)
plate([[987,306],[1080,214],[1469,182],[1516,236],[1149,290],[1034,317]],2.46,D,2.18,.045,black)
plate([[999,279],[1130,218],[1486,201],[1513,232],[1087,262]],2.67,A,2.39,.041)
plate([[995,314],[1061,257],[1514,236],[1246,312],[1061,335]],2.65,black,1.91,.026,D)
if(!finished){
 // Exposed pressure frames and a dark unglazed bridge.
 plate([[999,318],[1066,263],[1508,237],[1243,308],[1065,326]],2.72,black)
 for(let i=0;i<8;i++){
   const u=1071+i*46,v=263-i*2.77
   const bottom=i<4?322-i*4:307-(i-4)*11
   plate([[u,v],[u+8,v],[u+35,bottom],[u+25,bottom]],2.79,F,2.70,.013)
 }
 lamp(1173,296,2.76,3,.6)
}else{
const amberGlass=new T.MeshStandardMaterial({color:0xb46021,emissive:0xfa760e,emissiveIntensity:.63,side:T.DoubleSide})
plate([[999,318],[1066,263],[1508,237],[1243,308],[1065,326]],2.72,amberGlass)
plate([[1023,314],[1118,272],[1460,245],[1407,265],[1183,310]],2.729,basic(0xbe500c))
plate([[1078,265],[1508,237],[1478,244],[1086,272]],2.754,gold)
plate([[1044,312],[1260,287],[1465,247],[1195,337],[1053,330]],2.748,mat(0x713212))
for(let x=1099;x<1410;x+=36){
 const y=300-(x-1130)*.156
 box(X(x),Y(y),2.765,.44,.28,.046,mat(0x683119))
 box(X(x),Y(y-7),2.772,.38,.043,.055,hot)
}
for(const u of [1163,1220,1301]){
 const y=295-(u-1163)*.16
 cyl([X(u),Y(y)-.17,2.779],[X(u+1),Y(y)+.14,2.779],.108,D)
 add(new T.SphereGeometry(.083,8,6),D,X(u+1),Y(y)+.202,2.782)
}
plate([[1065,262],[1075,262],[1116,325],[1102,325]],2.84,D)
}
plate([[1021,323],[1215,307],[1515,238],[1439,276],[1246,354],[1130,376]],2.83,C,1.93,.058)
// The far inspection aisle also has a sightline to the bridge and cooling fins.
function opposite(start){
 const mirror=new T.Group()
 mirror.scale.z=-1
 for(const part of scene.children.slice(start))mirror.add(part.clone())
 scene.add(mirror)
}
plate([[1216,367],[1450,277],[1369,342],[1315,379],[1187,425],[1129,425]],2.31,B,2.02,.052,D)
if(!finished){
 opposite(bridgeStart)
 section('bridge')
 for(const side of [-1,1]){
   exposedWing(hull,side)
   section(side===1?'right':'left')
 }
 return
}
// The bridge lamps and shoulder plates stay on the fuselage as the blades roll.
lamp(1386,198,2.655,3,1.01)
for(let x of [1124,1244,1351])glow(X(x),Y(268),2.89,0xff6b04,2.9,.3)
plate([[253,454],[428,281],[691,230],[851,221],[967,200],[1127,212],[1030,259],[968,336],[792,410],[478,463]],2.78,B,1.71,.065,D)
for(const [a,b,c,d] of [[322,338,507,276],[470,289,642,251],[648,255,795,219],[800,234,978,201]]){
 plate([[a,b],[a+43,b-44],[c+40,d-36],[c,d]],2.91,a===648?wine:A,2.7,.042,C)
}
opposite(bridgeStart)
section('bridge')
// Main side wing with a recessed bank of sloping cooling vanes.
const wingStart=scene.children.length
shields(wingEdge.map(([u,v])=>[X(u),Y(v)]))
plate([[242,461,3.39,3.26],[432,369],[622,295],[945,326],[1242,327.8],[1447,329,4.26,4.18],...wingEdge.slice().reverse()],3.79,D,2.06,.061,C)
plate([[416,471],[550,385],[1265,344],[1112,417],[848,435]],3.97,black,3.78,.032,D)
for(let i=0;i<15;i++){
 const x=477+i*43,y=469-i*3.52
 plate([[x,y],[x+61-i*1.2,389-i*2.9],[x+75-i*1.2,388-i*2.9],[x+13,y-1]],4.065,i%4?C:red,3.95,.023)
}
plate([[421,485],[573,454],[1108,409],[1446,330,4.26,4.19],[1240,435],[1158,455],[462,494]],4.26,C,3.71,.05,D)
plate([[411,484],[722,439],[1098,408],[1446,330,4.32,4.25],[1203,425],[1122,445],[713,468]],4.48,B,4.17,.023,C)
plate([[612,468],[729,447],[1098,415],[1343,355],[1171,421],[1104,436],[730,457]],4.521,wine,4.489,.012,D)
const outline=[[242,464,3.24],[332,357,3.01],[587,266,2.99],[747,301,3.43],[999,323,3.59],[1447,329,4.26,4.18],[546,391,5.05],[398,454,4.8],[357,429,4.59]]
plate(outline,0,A,2.81,.054,C)
plate([[242,464,3.39],[328,353,3.19],[584,263,3.16],[537,314,3.59],[397,420,4.78]],0,F,3.03,.026,B)
plate([[397,420,4.75],[545,312,3.67],[1445,330,4.41,4.28],[546,394,5.14]],0,B,3.09,.043,C)
plate([[541,308,3.81],[581,267,3.18],[727,298,3.51],[1446,329,4.44,4.32]],0,F,3.09,.032,B)
for(const [u,v,z,n,s] of [[546,435,4.25,3,.74],[965,447,4.56,3,.94],[1250,388,4.62,3,.95],[476,483,4.39,3,.83]])lamp(u,v,z,n,s,.38)
opposite(wingStart)
section('right',scene.children.length-1)
section('left')
}
