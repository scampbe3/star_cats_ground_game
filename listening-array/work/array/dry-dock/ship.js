export function ship(k){
const {T,scene,box,cyl,mat,glow,add,basic}=k
const V=T.Vector3
const {plate:A,mantle:B,hull:C,joint:D,iron:F,trim:E,seal:black,bronze:cu,edge,wine,red,white:gold,light:hot}=k.armor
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
// Closed faceted armor pieces. The outer vertices set the flare of each section.
function plate(points,z,m,back,bevel=.058,side=C,trim=null){
 const p=points.map(([x,y,d])=>Vp(x,y,d??z))
 const mask=back!=null
 if(!mask){panels(p,m);return}
 const q=p.map(t=>new V(t.x,t.y,back))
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
function lamp(x,y,z,n=3,s=1){
 const p=Vp(x,y,z)
 box(p.x,p.y,z,.26*n*s+.18*s,.255*s,.09,black)
 for(let i=0;i<n;i++){
 const xx=p.x+(i-(n-1)/2)*.26*s
 const o=box(xx,p.y,z+.06,.179*s,.131*s,.045,gold);o.rotation.z=-.1
 box(xx,p.y-.057*s,z+.068,.186*s,.035*s,.045,hot)
 }
 glow(p.x,p.y,z+.09,0xff770e,1.38*s,.47)
}
const core=[[255,321],[378,257],[625,210],[915,172],[1282,173],[1470,241],[1430,299],[1255,393],[1146,445],[1030,470],[952,505],[423,506],[279,468],[226,401]]
plate(core,1.98,C,-2,.1,D)
plate([[316,298],[407,233],[769,195],[933,158],[1120,165],[968,242],[783,264],[570,278]],1.89,A,-1.94,.085)
plate([[223,274],[302,229],[378,211],[453,229],[526,217],[497,260],[380,315],[282,362],[186,374]],1.24,C,-1.43,.087)
plate([[356,433],[1165,369],[1027,459],[918,512],[361,511],[326,484]],2.12,D,-2.1,.067,black)
for(let i=0;i<11;i++){
 const u=361+55*i
 plate([[u,461],[u+48,455],[u+63,489],[u+54,511],[u+14,511]],2.2,i%2?C:B,-2.2,.035,D)
 if(i%3===0)lamp(u+31,501,2.256,2,.73)
}
// Rectangular keel flanges along the exposed bottom
plate([[924,432],[1220,401],[1265,448],[1211,511],[952,511]],1.96,C,-1.96,.048,D)
plate([[987,455],[1250,432],[1207,493],[1051,508]],2.02,B,1.92,.04)
for(let x=-10;x<9.5;x+=1.55){
 box(x,4.21,0,1.41,.2,3.96,C)
 for(const s of [-1,1]){
 box(x,4.112,s*1.88,1.4,.043,.055,E)
 box(x,4.1,s*.82,.64,.09,.5,D)
 }
}
for(const [i,pos] of [[0,733],[1,816],[2,900],[3,985],[4,1072],[5,1159]]){
 const top=411-i*8,end=500-i*11
 plate([[pos,top],[pos+38,top-4],[pos+65,end-9],[pos+51,end+7],[pos+26,end+9]],2.33+i*.04,i===2||i===5?wine:i%2?A:B,-2.14,.065,C)
 if(i%2)lamp(pos+39,end-6,2.53+i*.04,2,.56)
}
// External stern plates cradle the recessed circular coupling.
plate([[47,255],[362,211],[453,233],[496,225],[438,268],[296,317],[225,288]],2.42,B,-2.3,.062,D)
plate([[47,255],[362,209],[447,230],[357,237],[279,270],[231,271]],2.6,A,2.2,.043,C)
plate([[52,465],[220,442],[304,369],[522,362],[432,487],[333,506],[245,516]],2.24,B,-2.22,.068,D)
plate([[54,465],[198,443],[312,380],[404,377],[330,438],[232,466]],2.53,A,2.1,.047,C)
plate([[243,295],[436,239],[498,224],[512,238],[464,287],[352,326],[288,330]],2.45,C,1.84)
plate([[274,302],[429,246],[463,243],[410,280],[292,317]],2.66,red,2.34,.034)
plate([[89,461],[210,450],[317,387],[352,386],[239,457]],2.586,wine,2.54,.017,D)
const base=Vp(279,355,2.23),axis=new V(-.75,.0,.662).normalize()
const axial=(s=0)=>base.clone().addScaledVector(axis,s)
const mount=(u,v,r,m,n=32)=>cyl(axial(u).toArray(),axial(v).toArray(),r,m,n)
for(const [u,v,r,m] of [[-1.16,.08,1.83,D],[-.18,.18,1.72,B],[.18,.25,1.61,black],[.25,.3,1.48,E],[.3,.32,1.39,cu],[.32,.34,1.32,hot],[.34,.38,1.24,D],[.38,.41,1.1,black],[.41,.47,.89,C],[.47,.59,.64,cu],[.59,.65,.51,D]])mount(u,v,r,m)
for(let i=0;i<16;i++){
 const t=(i+.5)*Math.PI/8,rad=new V(axis.z*Math.cos(t),Math.sin(t),-axis.x*Math.cos(t))
 let p=axial(.345).addScaledVector(rad,1.43)
 const a=p.clone().addScaledVector(axis,.075)
 cyl(p.toArray(),a.toArray(),.105,i%4===0?gold:cu,6)
 if(i%4===0)glow(...a.toArray(),0xff8020,.8,.54)
}
mount(-2.68,-.3,1.94,C)
mount(.58,6.3,.332,k.armor.slate);mount(.62,.83,.44,E);mount(4.26,6.5,.556,D)
for(const t of [4.36,4.55])mount(t,t+.105,.605,t===4.36?E:A)
const anchor=axial(5.88)
// A recessed piston, with angled cheek plates and bronze keepers on the wall flange.
const block=new T.Group()
block.position.copy(anchor);block.rotation.y=Math.PI/2+.11;scene.add(block)
const {poly}=k.toolkit(block,k.armor)
function housing(w,h,cut,face,back,metal){
 poly([[-w,-h+cut],[-w,h-cut],[-w+cut,h],[w-cut,h],[w,h-cut],[w,-h+cut],[w-cut,-h],[-w+cut,-h]],face,back,metal)
}
housing(1.57,2.44,.46,-.48,-5.6,'joint')
housing(1.61,2.27,.39,-.31,-1.64,'bronze')
housing(1.65,2.17,.42,-.18,-1.52,'plate')
housing(1.31,2.02,.47,-.05,-.27,'wine')
housing(1.13,1.37,.58,.09,-.14,'seal')
mount(4.83,5.98,1.07,D);mount(4.78,4.87,.99,E);mount(4.74,4.81,.92,F)
mount(4.71,4.75,.82,black);mount(4.67,4.72,.78,cu)
mount(4.84,4.93,1.094,E);mount(5.33,5.41,1.097,cu)
for(let i=0;i<12;i++){
 const a=i*Math.PI/6
 const radial=new V(axis.z*Math.cos(a),Math.sin(a),-axis.x*Math.cos(a))
 const boss=t=>axial(t).addScaledVector(radial,1.045).toArray()
 cyl(boss(4.95),boss(5.32),.054,i%3?F:hot,6)
}
for(const sign of [-1,1]){
 const tab=(points,f,b,metal)=>poly(points.map(([u,v])=>[u,v*sign]),f,b,metal,.02)
 tab([[-1.21,1.43],[-.89,2.09],[.97,2.09],[1.22,1.43]],.19,-.22,'hull')
 tab([[-.94,1.52],[-.77,1.99],[.78,1.99],[.99,1.52]],.235,.18,'red')
 for(const x of [-.5,0,.5])tab([[x-.19,1.66],[x-.11,1.82],[x+.2,1.82],[x+.11,1.66]],.268,.23,'light')
 glow(...axial(5.47).add(new V(0,sign*1.74,0)).toArray(),0xff8d22,2,.58)
}
for(const sign of [-1,1]){
 const flank=new T.Group()
 flank.rotation.y=sign*Math.PI/2;flank.scale.x=sign;block.add(flank)
 const {poly:side}=k.toolkit(flank,k.armor)
 side([[.25,-1.54],[.28,1.64],[2.96,1.64],[2.96,-1.42],[1.5,-1.68]],1.73,1.49,'dark')
 side([[.42,-.84],[.42,1.53],[2.8,1.53],[2.8,-1.23],[1.51,-1.52]],1.78,1.71,'red')
 side([[.52,1.37],[.52,-.45],[2.27,-1.16],[2.7,-1.12],[2.7,.68]],1.812,1.77,'wine')
 for(const i of [0,1,2]){
   const x=.69+.32*i
   side([[x,.79],[x+.23,.79],[x+.29,.96],[x+.06,.96]],1.83,1.8,'light',0)
 }
}
// Dorsal plating, low reverse-raked fin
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
// Layered upper bow, tinted recessed bridge with backlit consoles.
plate([[859,247],[1070,165],[1646,137],[1455,224],[985,305]],1.83,A,-1.84,.055,C)
plate([[966,233],[1055,164],[1646,137],[1490,183],[1107,214]],2.53,B,1.36,.056)
plate([[998,217],[1067,171],[1520,150],[1385,173],[1109,205]],2.6,wine,2.58,.012,D)
plate([[987,306],[1080,234],[1502,190],[1644,198],[1516,249],[1149,290],[1034,317]],2.46,D,1.37,.045,black)
plate([[999,279],[1130,218],[1567,193],[1646,198],[1490,230],[1087,262]],2.67,A,1.28,.041)
plate([[913,380],[1058,259],[1513,231],[1380,319],[1240,391],[1034,443]],2.31,D,-1.52,.079)
const bridgeStart=scene.children.length
plate([[995,314],[1061,257],[1514,236],[1246,312],[1061,335]],2.65,black,1.91,.026,D)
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
plate([[1021,323],[1215,307],[1523,238],[1439,276],[1246,354],[1130,376]],2.83,C,1.93,.058)
// The far inspection aisle also has a sightline to the bridge and cooling fins.
function opposite(start){
 const mirror=new T.Group()
 mirror.scale.z=-1
 for(const part of scene.children.slice(start))mirror.add(part.clone())
 scene.add(mirror)
}
opposite(bridgeStart)
plate([[1216,367],[1450,277],[1369,346],[1315,388],[1187,425],[1129,425]],2.12,B,-1.9,.052,D)
const wingStart=scene.children.length
lamp(1386,198,2.655,3,1.01)
for(let x of [1124,1244,1351])glow(X(x),Y(268),2.89,0xff6b04,2.9,.3)
// Main side wing with a recessed bank of sloping cooling vanes.
plate([[222,446],[428,281],[691,230],[851,221],[967,200],[1127,212],[1030,259],[968,336],[792,410],[478,463]],2.78,B,1.71,.065,D)
for(const [a,b,c,d] of [[322,338,507,276],[470,289,642,251],[648,255,795,219],[800,234,978,201]]){
 plate([[a,b],[a+43,b-44],[c+40,d-36],[c,d]],2.91,a===648?wine:A,2.7,.042,C)
}
plate([[242,461],[432,369],[622,295],[945,326],[1447,329],[1242,388],[811,448],[418,499]],3.79,D,1.9,.061,C)
plate([[416,471],[550,385],[1198,347],[848,418]],3.97,black,3.78,.032,D)
for(let i=0;i<15;i++){
 const x=477+i*37,y=469-i*5.54
 plate([[x,y],[x+61-i*2,389-i*2.4],[x+75-i*2,388-i*2.4],[x+13,y-2]],4.065,i%4?C:red,3.95,.023)
}
plate([[421,485],[573,449],[1446,330],[1238,390],[716,466],[462,497]],4.26,C,3.71,.05,D)
plate([[411,484],[722,436],[1446,330],[1306,362],[713,461]],4.48,B,4.17,.023,C)
plate([[612,460],[729,443],[1343,350],[1256,368],[730,453]],4.521,wine,4.489,.012,D)
const outline=[[242,464,3.24],[332,357,3.01],[587,266,2.99],[747,301,3.43],[999,323,3.59],[1447,329,4.26],[546,391,5.05],[398,454,4.8],[357,429,4.59]]
plate(outline,0,A,2.81,.054,C)
plate([[242,464,3.39],[328,353,3.19],[584,263,3.16],[537,314,3.59],[397,420,4.78]],0,F,3.03,.026,B)
plate([[397,420,4.75],[545,312,3.67],[1445,330,4.41],[546,394,5.14]],0,B,3.09,.043,C)
plate([[541,308,3.81],[581,267,3.18],[727,298,3.51],[1446,329,4.44]],0,F,3.09,.032,B)
for(const [u,v,z,n,s] of [[546,435,4.25,3,.74],[965,427,4.56,3,.94],[1250,355,4.62,3,.95],[476,487,4.39,3,.83]])lamp(u,v,z,n,s)
opposite(wingStart)
}
