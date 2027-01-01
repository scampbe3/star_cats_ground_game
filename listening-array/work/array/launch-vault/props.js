import {toolkit} from '../crosscut/kit.js'
import {serviceParts} from '../dry-dock/service.js'
import {burnish} from '../dry-dock/finishes.js'
import {dock,field,weatherGLSL,edges} from './finishes.js'

const sides=[-1,1]

// Two built-in parts cabinets under the vents in the bay before the doors.
// Local +Z is toward the aisle. Both have slide-out drawers and a common
// clipped frame, but the two inventories are different.
function cabinet({m,box,poly,plan,glow},drive){
 const body=(w,y,k,z,d,mat)=>poly([[-w,0],[w,0],[w,y-k],[w-k,y],[-w+k,y],[-w,y-k]],z,d,mat,.025)
 body(5.31,5.06,.72,-.35,.15,'joint')
 body(5.23,4.99,.69,.14,.31,'bronze')
 body(5.16,4.92,.63,.3,.43,'mantle')
 body(4.93,4.59,.56,.41,.48,'seal')
 const base=(e,y,h,mat)=>{
   const w=5.29-e,z=2.66-e
   plan([[-w,0],[w,0],[w,z-.44],[w-.44,z],[-w+.44,z],[-w,z-.44]],y,y+h,mat)
 }
 base(0,0,.14,'joint')
 base(.02,.14,.065,'bronze')
 base(.09,.205,.125,'mantle')
 if(drive){
   const foot=(e,y,h,mat)=>{
     const l=-4.91+e,r=-.72-e,d=4.63-e
     plan([[l,2.41],[r,2.41],[r,d-.32],[r-.32,d],[l+.32,d],[l,d-.32]],y,y+h,mat)
   }
   foot(0,0,.139,'joint')
   foot(.02,.139,.065,'bronze')
   foot(.09,.204,.125,'mantle')
 }
 for(const s of sides){
   const trim=(pts,f,b,mat)=>poly(pts.map(([x,y])=>[s*x,y]),f,b,mat,.015)
   trim([[4.91,.19],[5.29,.19],[5.29,4.31],[4.91,3.94]],.14,.95,'hull')
   trim([[4.99,.45],[5.2,.45],[5.2,4.02],[4.99,3.82]],.95,.99,'wine')
   box(s*5.1,3.46,1,.074,.4,.032,m.light)
   for(let i=0;i<3;i++)box(s*(1.26+i*.43),4.743,.474,.295,.045,.12,m.bronze)
 }
 poly([[-1.1,4.83],[-.74,4.42],[.74,4.42],[1.1,4.83],[.83,5.09],[-.83,5.09]],.34,.58,'bronze')
 poly([[-.98,4.813],[-.692,4.5],[.692,4.5],[.98,4.813],[.78,5.02],[-.78,5.02]],.57,.637,'joint')
 for(let j=-1;j<=1;j++)box(j*.23,4.762,.651,.133,.286,.055,m.light)
 glow(0,4.76,.7,0xff761c,2.1,.67)
 box(-.707,2.39,.596,.105,4.14,.236,m.mantle)
 // The drive needs a deeper bed than the cable reel opposite.
 for(const [x,w,d] of [[-2.79,4.02,drive?4.52:2.48],[2.04,5.4,2.6]]){
   box(x,.55,(d+.26)/2,w,.49,d-.26,m.hull)
   box(x,.78,(d+.26)/2,w+.065,.063,d-.25,m.iron)
   for(const s of sides){
     const a=x+s*w*.249
     box(a,.535,d,w*.48,.363,.04,m.joint)
     box(a,.535,d+.028,w*.45,.31,.037,m.wine)
     box(a,.58,d+.058,w*.219,.057,.1,m.bronze)
   }
 }
}

// Coiled umbilical, hub and the three radial retainers on the starboard panel.
function reel({T,m,box,cyl,parts}){
 const axle=(a,b,r,mat)=>cyl([0,0,a],[0,0,b],r,mat,24)
 axle(0,.34,1.64,m.mantle)
 axle(.34,.42,1.54,m.bronze)
 axle(.42,.49,1.48,m.joint)
 axle(.49,1.17,.54,m.pipe)
 for(let i=0;i<4;i++){
   const coil=new T.Mesh(new T.TorusGeometry(.642+i*.225,.11,6,28),m.seal)
   coil.position.z=.93
   parts.add(coil)
 }
 for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3
   const bar=(r,z,w,h,d,mat)=>box(-Math.sin(a)*r,Math.cos(a)*r,z,w,h,d,mat).rotateZ(a)
   bar(.91,1.11,.247,1.277,.14,m.iron)
   bar(1.465,.826,.417,.285,.89,m.hull)
   bar(1.465,1.284,.291,.119,.043,m.trim)
   bar(.866,1.19,.097,.57,.04,m.bronze)
 }
 axle(1.13,1.252,.462,m.bronze)
 axle(1.25,1.317,.352,m.hull)
 axle(1.31,1.345,.235,m.seal)
}

// A low, fork-liftable pair of pressure bottles in one clipped shoe.
function bottles({m,cyl,plan,box}){
 const base=[[-1.32,-.64],[1.32,-.64],[1.55,-.41],[1.55,.41],[1.32,.64],[-1.32,.64],[-1.55,.41],[-1.55,-.41]]
 plan(base,0,.245,'hull')
 plan(base,.239,.29,'bronze')
 for(const s of sides){
   const x=s*.692
   const ring=(y,h,r,mat)=>cyl([x,y,0],[x,y+h,0],r,mat)
   ring(.28,1.83,.528,m.wine)
   for(const y of [.284,1.839]){
     ring(y,.22,.596,m.iron)
     ring(y+.059,.079,.606,m.bronze)
   }
   ring(2.08,.139,.47,m.joint)
   ring(2.21,.155,.328,m.trim)
   ring(2.36,.088,.249,m.hull)
   box(x,1.165,.514,.205,1.28,.145,m.joint)
   box(x,1.18,.596,.064,.98,.039,m.light)
   box(x,.12,.64,.481,.11,.05,m.void)
 }
 cyl([-.695,2.28,0],[.695,2.28,0],.09,m.pipe,8)
}

function weather(T,unit){
 for(const part of unit.children){
   const mat=part.material
   if(!mat.isMeshPhongMaterial)continue
   edges(T,part.geometry)
   mat.customProgramCacheKey=()=>'vault-service'
   mat.onBeforeCompile=s=>{
     s.uniforms.field={value:field}
     s.vertexShader='varying vec3 servicePos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nservicePos=position;')
     s.fragmentShader=weatherGLSL+'varying vec3 servicePos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 p=servicePos;
       vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))));
       vec3 grain=weather(n.y>.7?p.xz:n.z>.67?p.xy:p.zy);
       diffuseColor.rgb*=(.98+patina(grain))*(.67+.33*smoothstep(0.,.75,p.y));
     `)
     burnish(s)
     s.fragmentShader=s.fragmentShader.replace('outgoingLight+=lipColor*','outgoingLight+=.31*lipColor*')
   }
 }
}

export function buildServiceProps({T,box,batch,glow,wash,materials,root}){
 const m={light:materials.amber}
 for(const [key,color] of Object.entries(dock))m[key]??=new T.MeshPhongMaterial({color})
 const cylinders={},blocks=[]
 const up=new T.Vector3(0,1,0)
 // Use the dry dock's part builders directly. Bake the local transforms for
 // each station into one metal mesh and one light mesh before collision.
 function station(x,z,name){
   const sign=Math.sign(z),unit=new T.Group()
   unit.name=name
   root.add(unit)
   function place(build,u,v,d,scale=1){
     const parts=new T.Group(),offset=new T.Vector3(x-sign*u,v,z-sign*d)
     const {poly}=toolkit(parts,m)
     const context={
       T,m,parts,poly,box:(...args)=>box(parts,...args),
       flank:(pts,a,b,mat,r=.012)=>poly(pts.map(([z,y])=>[-z,y]),a,b,mat,r).rotateY(Math.PI/2),
       plan:(pts,a,b,mat,r=.012)=>poly(pts.map(([x,z])=>[x,-z]),a,b,mat,r).rotateX(-Math.PI/2),
       cyl(a,b,r,mat,n=12){
         const start=new T.Vector3(...a),end=new T.Vector3(...b)
         const tube=new T.Mesh(cylinders[n]??=new T.CylinderGeometry(1,1,1,n),mat)
         tube.position.addVectors(start,end).multiplyScalar(.5)
         tube.scale.set(r,start.distanceTo(end),r)
         tube.quaternion.setFromUnitVectors(up,end.sub(start).normalize())
         parts.add(tube)
         return tube
       },
       glow(x,y,z,color,size,strength){
         glow(root,offset.x-sign*x*scale,v+y*scale,offset.z-sign*z*scale,size*scale,size*scale,strength)
       }
     }
     build(context,sign<0)
     parts.rotation.y=sign>0?Math.PI:0
     parts.position.copy(offset)
     parts.scale.setScalar(scale)
     const bounds=new T.Box3().setFromObject(parts,true)
     const {min,max}=bounds
     if(build===cabinet){
       // The spare engine's drawer sticks out beyond the wide base.
       blocks.push([min.x,max.x,0,max.y,Math.min(z,z-sign*2.68),Math.max(z,z-sign*2.68)])
       if(sign<0)blocks.push([x-4.91,x-.72,0,.82,z+2.66,max.z])
     }else blocks.push([min.x,max.x,0,max.y,min.z,max.z])
     for(const obj of [...parts.children]){
       obj.applyMatrix4(parts.matrix)
       unit.add(obj)
     }
     wash(root,offset.x,.019,(min.z+max.z)*.5,(max.x-min.x)*1.84,(max.z-min.z)*2.26,.88)
   }
   return {place,finish:()=>weather(T,batch(unit))}
 }
 for(const s of sides){
   const panel=station(62.4,s*59.54,s<0?'Spare engine and wing plates':'Coolant and cable rack')
   panel.place(cabinet,0,0,0)
   if(s<0){
     panel.place(serviceParts.engine,-2.79,.809,2.51,.93)
     panel.place(serviceParts.panels,2.04,.809,1.51,.803)
   }else{
     panel.place(reel,-2.79,2.553,.466)
     panel.place(serviceParts.coolant,2.16,.809,1.516,.85)
   }
   panel.finish()

   // The first pair of pads sit alongside the outer racks, beyond the
   // pit crossing. The second pair nest in front of the fifth rib.
   const front=station(85.14,40.6*s,s<0?'Tensioner and cassettes':'Pressure bottles and cassettes')
   front.place(s<0?serviceParts.winch:bottles,0,0,0,s<0?.82:1)
   front.place(serviceParts.cassettes,-s*3.09,0,0,.88)
   front.finish()
   const aft=station(136.4,43.03*s,'Replacement drive and power magazine')
   aft.place(serviceParts.engine,-1.2,0,0,.88)
   aft.place(serviceParts.magazine,1.35,0,.24,.9)
   aft.finish()
 }
 return {solids(add){for(const b of blocks)add(...b)}}
}
