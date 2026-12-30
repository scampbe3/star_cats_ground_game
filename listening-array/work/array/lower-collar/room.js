import * as T from 'three'
import {toolkit} from '../crosscut/kit.js'
import {makeIvy} from '../temple/ivy.js'
import {skylight} from '../temple/skylight.js'
import {passage, hallFacet, opening} from './passage.js'
import {windowKit,grate,door} from './fittings.js'
import {shaft} from './shaft.js'
import {palette} from './palette.js'
import {boothX,upperGate,path,mid,outside} from './layout.js'
import {farGallery} from './far-gallery.js'
import {slidingGate} from './gates.js'
import {controlBooth} from './booth.js'
import {gallery,sunlight} from './gallery.js'
const pi=Math.PI, tangent=Math.tan(pi/8)
const oct=r=>Array.from({length:8},(_,i)=>{let a=i*pi/4-pi/8;return [Math.sin(a)*r/Math.cos(pi/8),-Math.cos(a)*r/Math.cos(pi/8)]})
export {mid,outside}
export const hi=14.5,wall=20.4,inside=5.76
// The rim start faces the shaft along the bisector of wall panels 4 and 5.
// Cut across their shared corner to put the seal directly behind Rose.
export const rimBay={face:4.5,radius:20.56,offset:.825}
export function room(scene,well){
 const arch=new T.Group();scene.add(arch)
 const mat=palette(),kit=toolkit(arch,mat)
 function group(parent,x,y,z,a=0){
  const q=new T.Group();q.position.set(x,y,z);q.rotation.y=a;parent.add(q);return q
 }
 function facet(i,r,y){
  let a=i*pi/4;return group(arch,r*Math.sin(a),y,-r*Math.cos(a),-a)
 }
 const slab=(outline,y,h,m,b=.005)=>{
  const g=kit.poly(outline.map(([x,z])=>[x,-z]),y-h,y,m,b)
  g.rotation.x=-pi/2
  return g
 }
 function band(r,R,y,h,m,b=0,omit=[],name=''){
  const a=oct(r),f=oct(R)
  for(let i=0;i<8;i++){
   if(omit.includes(i))continue
   const j=(i+1)%8
   slab([a[i],a[j],f[j],f[i]],y,h,m,b).name=name
  }
 }
 function lamp(g,x,y,z=0,sz=1,ground=true){
  const q=group(g,x,y,z);q.scale.setScalar(sz)
  const {poly,flare}=toolkit(q,mat)
  poly([[-.68,-.18],[-.58,.18],[.63,.18],[.69,-.18]],-.012,.105,'metal',.025)
  poly([[-.59,-.13],[-.528,.125],[.55,.125],[.59,-.13]],.1,.127,'seal',.01)
  for(let i=-1;i<=1;i++){
   const c=i*.298
   poly([[c-.119,-.064],[c-.119,.063],[c+.119,.063],[c+.119,-.064]],.125,.143,'light',0)
   poly([[c-.105,.001],[c-.105,.054],[c+.106,.054],[c+.106,.001]],.142,.148,'white',0)
  }
  flare(0,0,.17,2.64,.96,0xff8716,.5)
  if(ground)flare(0,-y/sz+.02,.82,2.10,1.79,0xff932c,.39,true)
 }
 const aperture=opening(hi,mid,outside)
 band(hi,wall,0,.62,'floor',.008)
 band(hi-.025,hi+.09,.012,.07,'bronze',0,[],'Pit rim')
 band(hi+.09,hi+.16,.005,.04,'seal')
 band(hi+.185,hi+.201,.004,.03,'copper')
 band(hi-.05,hi+.025,-.18,.35,'metal')
 band(hi-.06,hi+.02,-.49,.044,'copper')
 band(wall-.24,wall,.15,.16,'seal',0,[2])
 band(wall-.25,wall,.155,.044,'metal',0,[2])
 const gates=[]
 const threshold={x:-1.4,y:mid,h:3.16,head:.95,foot:1.93}
 shaft(arch,aperture,threshold)
 const vent=group(facet(7,hi,-3.85),0,-4.0485,.009)
 vent.name='Shaft grate'
 vent.scale.x=.9
 grate(vent,mat)
 for(let i=0;i<8;i++){
   const w=tangent*wall
   const q=facet(i,wall,0),{poly,flare}=toolkit(q,mat)
   if(i===0){
     const observation=group(q,boothX,.42,0)
     observation.name='Observation window'
     windowKit(observation,mat,w,boothX)
   }else if(i===2){
     gates.push(slidingGate(arch,scene,mat,upperGate,path[2][1]-upperGate.z,w-upperGate.z,10,'Upper door'))
   }else poly([[-w,-.1],[w,-.1],[w,10],[-w,10]],-.64,0,'wall',0)
   for(const [l,r] of i===2?[[-w,upperGate.z-1.95],[upperGate.z+1.95,w]]:[[-w,w]]){
     poly([[l,.064],[l,.902],[r,.902],[r,.064]],.003,.049,'side')
     poly([[l,.748],[l,.80],[r,.80],[r,.748]],.05,.077,'edge')
     if(i===2)poly([[l,0],[l,.155],[r,.155],[r,0]],0,.25,'metal',0)
   }
   poly([[-w,6.46],[-w,6.55],[w,6.55],[w,6.46]],.023,.059,'seal')
   poly([[-w,9.95],[w,9.95],[w-.27,7.52],[-w+.27,7.52]],0,.57,'roof',.07)
   poly([[-w+.38,7.34],[w-.38,7.34],[w-.82,7.88],[-w+.82,7.88]],.13,.91,'metal',.026)
   poly([[-w+.57,7.42],[w-.57,7.42],[w-.7,7.46],[-w+.7,7.46]],.906,.922,'copper')
   const s=i%2?1:-1
   const blade=(coords,d,material,z=.1)=>poly(coords.map(([x,h])=>[x*s,h]),z,d,material,.015)
   blade([[-w+.12,0],[-w+.92,0],[-w+3.272,7.35],[-w+1.03,7.35]],.24,'seal',0)
   blade([[-w+.21,.06],[-w+.81,.06],[-w+3.10,7.39],[-w+1.82,7.39]],.34,'metal')
   blade([[-w+1.94,3.58],[-w+3.32,6.60],[-w+4.93,7.15],[-w+2.92,7.15]],.14,'wine',.042)
   blade([[-w+2.48,4.76],[-w+5.6,7.36],[-w+4.02,7.36]],.295,'blade')
   const lights=i===2?[-.98,2.19,5.52]:
     i===4?[-5.34,-1.2,2.94]:
     i===5?[-3.4,1.06,5.52]:[-5.34,-1.89,1.83,5.52]
   for(const a of lights)lamp(q,a,.52,.084)
 }
 // Return the wall panel, skirting and overhead rib across the corner.
 // The ends of each strip run into the two angled walls at the same depth.
 const bay=facet(rimBay.face,rimBay.radius,0)
 const trim=toolkit(bay,mat)
 function returnPanel(y,h,front,m,back=0){
   const w=(wall-(rimBay.radius-front)*Math.cos(pi/8))/Math.sin(pi/8)+.025
   trim.poly([[-w,y],[w,y],[w,h],[-w,h]],back,front,m,0)
 }
 returnPanel(-.08,9.95,0,'wall',-.46)
 returnPanel(0,.155,.25,'metal')
 returnPanel(.064,.902,.049,'side')
 returnPanel(.748,.8,.077,'edge',.049)
 returnPanel(6.46,6.55,.059,'seal')
 returnPanel(7.64,9.95,.57,'roof')
 returnPanel(7.34,7.88,.91,'metal')
 returnPanel(7.42,7.46,.922,'copper',.906)
 const arrival=group(bay,rimBay.offset,0,.087)
 arrival.name='Rim entrance'
 door(arrival,mat)
 // A complete mid-shaft walkway with bevelled inner and outer edges.
 band(inside,outside,mid,.25,'floor',.012)
 band(inside+.05,outside-.054,mid-.235,.56,'side')
 band(inside-.02,inside+.071,mid+.019,.083,'bronze',0,[],'Ring rim')
 // Both the door landing and the bridge interrupt the outer edge.
 band(outside-.089,outside+.008,mid+.02,.064,'bronze',0,[0,hallFacet])
 band(outside-.159,outside-.126,mid+.018,.04,'seal',0,[0,hallFacet])
 band(inside+.162,inside+.192,mid+.018,.04,'copper')
 band(inside+.01,inside+.21,mid-.28,.178,'metal')
 band(inside+.114,outside-.149,mid-.781,.087,'copper')
 for(const i of [7,1,2]){
  let q=facet(i,outside,mid)
  const {poly}=toolkit(q,mat),w=outside*tangent
  poly([[-w,-.73],[-w,.8],[w,.8],[w,-.73]],-.47,0,'metal')
  poly([[-w,.5],[-w,.688],[w,.688],[w,.5]],.005,.073,'edge')
  poly([[-w,.77],[-w,.8],[w,.8],[w,.77]],.011,.066,'bronze')
  lamp(q,0,.389,.074,.99,false)
 }
 // Pools of light from recessed low-level markers at the exposed edge.
 for(const i of [7,1,2,4,5,6]){
   let q=facet(i,outside,mid),t=toolkit(q,mat)
   const side=0
   t.flare(side,.025,1.16,3.38,2.32,0xff9635,.35,true)
   if(i>=4&&i<=6){
     t.poly([[-.69+side,-.16],[-.58+side,.16],[.59+side,.16],[.74+side,-.16]],-.08,.14,'metal',.023)
     for(let j=-1;j<=1;j++)t.poly([[side+j*.26-.094,.062],[side+j*.26+.094,.062],[side+j*.26+.094,.134],[side+j*.26-.094,.134]],.142,.155,'light',0)
   }
 }
 // A level extension of the ring meets the shaft. Its flared ends leave
 // room beside the hatch without projecting any structure above the deck.
 const w=outside*tangent, reach=hi-outside
 const deckShape=(margin,over)=>[
   [-w+margin,-outside],[w-margin,-outside],
   [w-margin,-hi+1.28],[w+1.12-margin,-hi-over],
   [-w-1.12+margin,-hi-over],[-w+margin,-hi+1.28]
 ]
 slab(deckShape(0,.09),mid,.25,'floor',.002)
 slab(deckShape(.048,.06),mid-.242,.554,'side',.004)
 slab(deckShape(.103,.055),mid-.782,.081,'copper')
 for(const side of [-1,1]){
   const line=(a,b)=>[[w-a,0],[w-a,reach-1.28],[w+1.06-a,reach],
     [w+1.06-b,reach],[w-b,reach-1.28],[w-b,0]].map(([x,s])=>[side*x,-outside-s])
   slab(line(.0,.092),mid+.02,.065,'bronze')
   slab(line(.125,.16),mid+.018,.04,'seal')
   const edge=group(arch,side*w,mid,-outside,-side*pi/2)
   const t=toolkit(edge,mat)
   const path=(lo,top)=>[[0,lo],[0,top],[2.92,top],[reach-1.29,.18],[reach-1.29,lo]]
   t.poly(path(-.72,.8).map(([x,h])=>[-side*x,h]),-.24,0,'metal',.016)
   t.poly([[0,.77],[2.92,.77],[reach-1.29,.15],[reach-1.29,.19],[2.92,.81],[0,.81]].map(([x,h])=>[-side*x,h]),-.02,.04,'bronze',.004)
   lamp(edge,-side*2.19,.39,.04,.93)
 }
 const back=facet(0,hi,mid)
 const ringDoor=group(back,threshold.x,0,-.40)
 ringDoor.name='Ring door'
 door(ringDoor,mat)
 // A shallow, continuous return closes the cut edge of the steel plate.
 const {poly}=toolkit(ringDoor,mat)
 for(const sign of [-1,1]){
   const frame=(p,near,far,m)=>poly(p.map(([x,y])=>[sign*x,y]),near,far,m,.007)
   frame([[2.055,0],[1.022,3.253],[0,3.253],[0,3.087],[.901,3.087],[1.845,0]],.10,.425,'seal')
   frame([[1.991,0],[.988,3.211],[0,3.211],[0,3.126],[.936,3.126],[1.901,0]],.423,.453,'metal')
   frame([[1.946,.012],[.952,3.158],[0,3.158],[0,3.133],[.937,3.133],[1.921,.012]],.45,.459,'copper')
 }
 lamp(back,2.8,.426,.016,.95)
 passage(facet(hallFacet,outside,mid),mat,{outside,lamp,aperture})
 const growth=makeIvy(arch)
 const leafmat=new T.MeshPhongMaterial({color:0x503224})
 let seed=2223
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 function vine(i,path,sz=.32,z=.54){
   const face=typeof i==='number'?(i===rimBay.face?bay:facet(i,wall,0)):i
   face.updateWorldMatrix(true,false)
   const normal=new T.Vector3(0,0,1).transformDirection(face.matrixWorld)
   const curve=new T.CatmullRomCurve3(path.map(([x,y])=>face.localToWorld(new T.Vector3(x,y,z))))
   const count=Math.ceil(curve.getLength()/sz*2.65)
   kit.mesh(new T.TubeGeometry(curve,count,.016,5,false),leafmat)
   for(let j=0;j<count;j++){
    let t=j/count,p=curve.getPointAt(t),tan=curve.getTangentAt(t),r=new T.Vector3().crossVectors(normal,tan)
    p.addScaledVector(r,(j%2?1:-1)*sz*(.18+.24*rand()))
    growth.leaf(p.toArray(),normal.toArray(),sz*(.82+rand()*.6)*(1-.45*Math.pow(t,6)),(rand()-.5)*1.8,j+10)
   }
 }
 vine(0,[[-8.1,7.39],[-7.42,7.2],[-6.82,6.1],[-6.9,5.26],[-6.38,4.08],[-7.08,2.73],[-6.86,1.85]],.43)
 vine(0,[[-7.53,7.12],[-6.08,6.82],[-5.21,5.91],[-4.92,5.09],[-3.75,4.24]],.33)
 vine(0,[[-6.77,5.64],[-5.71,4.97],[-5.54,4.38],[-5.88,3.67],[-5.31,2.54]],.38)
 vine(0,[[-6.76,4.38],[-7.8,4],[-7.97,2.99]],.27)
 vine(1,[[7.51,7.3],[6.59,5.24],[5.23,4.79],[4.2,4.8],[3.12,3.27],[3.12,2.05]],.37)
 vine(1,[[5.4,4.98],[4.92,4.15],[5.31,2.81],[4.86,2.14]],.31)
 vine(7,[[-2.96,6.96],[-2.21,5.14],[-2.56,3.26],[-1.4,1.96],[-1.3,.44]],.33)
 vine(7,[[-2.56,3.26],[-3.5,2.97],[-4.71,2.1],[-5.18,1.9]],.38)
 vine(7,[[-3.6,2.94],[-4.37,3.42],[-5.11,3.24],[-5.31,2.06],[-6.51,1.21]],.38)
 vine(7,[[-2.36,4.79],[-1.71,4.47],[-1.54,3.28],[-.46,2.33],[.85,2.19]],.33)
 vine(7,[[-2.32,5.21],[-2.74,4.72],[-3.94,4.93],[-4.2,4.58]],.38)
 vine(1,[[4.5,4.88],[4.04,5.37],[2.97,5.44],[1.98,4.56]],.33)
 vine(1,[[6.4,5.1],[7.34,3.1],[7,2.21],[6.18,.8]],.35)
 vine(0,[[-6.9,5.9],[-4.86,5.19],[-3.6,5.37],[-2.73,5.14]],.31)
 // A few strands caught in the draft at the rim entrance. Keep the
 // seam and all three mantle lamps clear when turning around at spawn.
 vine(rimBay.face,[[-3.12,7.38],[-2.73,6.05],[-3.05,5.21],[-2.18,4.41],[-2.49,3.18],[-1.86,2.4],[-2.17,1.23]],.38,.16)
 vine(rimBay.face,[[-2.73,5.04],[-2.01,4.79],[-1.18,4.86],[-.72,4.25],[.26,3.95],[.64,3.58]],.32,.15)
 vine(rimBay.face,[[-2.13,4.44],[-1.67,3.78],[-1.74,3.17],[-1.14,2.86]],.27,.15)
 growth.patch([-10.84,.03,12.04],[1,0,0],[0,0,-1],[[-1.13,-2.1],[-.87,-1.6],[-.15,-1.93],[.19,-1.05],[1.38,-1.38],[1.08,-.94],[2.24,-.70],[1.29,-.45],[.47,-.48],[-.44,.26],[-.62,.37],[-1.36,.15],[-1.82,.51]],.29,20)
 const updateBooth=controlBooth(arch,scene,mat,gates,lamp,vine)
 gallery(arch,mat,lamp,vine)
 const far=farGallery(arch,scene,mat,gates,lamp,vine,growth)
 const drift=sunlight(arch,mat,far.slots)
 function updateInstruments(time,stroke){
   updateBooth(time,stroke)
   far.update(time,stroke)
   drift(time)
 }
 growth.finish()
 skylight({kit,mat,perim:oct(21)},well)
 return {arch,mat,gates,updateInstruments}
}
