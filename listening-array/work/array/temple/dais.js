import * as T from 'three'
import {dryBed} from './soil.js'

// The two original innermost circles define the foot and crown of the
// splayed return. A single unbroken slope lets Rose leave in any direction.
export function dais({core,kit,scale,slab,pit}){
 const inner=6.51*scale,outer=7.12*scale,y=-.55
 const steps=192,tau=Math.PI*2
 slab(core,pit-.5,y-.24,'side',0).userData.sunMask=true
 // The apron and the soil meet under the inner seal. Keep a true opening
 // through the tiled layer rather than putting a second face on its top.
 const deck=new T.Shape(core.map(([x,z])=>new T.Vector2(x,-z)))
 deck.holes.push(new T.Path(Array.from({length:steps},(_,i)=>{
   const a=i*tau/steps
   return new T.Vector2(outer*Math.cos(a),outer*Math.sin(a))
 })))
 const plate=kit.mesh(new T.ExtrudeGeometry(deck,{depth:.24-y,bevelEnabled:false}),'floor')
 plate.rotation.x=-Math.PI/2;plate.position.y=y-.24
 const height=r=>y*T.MathUtils.clamp((outer-r)/(outer-inner),0,1)
 function band(r,w,m,lift=0,a=0,angle=tau){
   const g=new T.RingGeometry(r,r+w,Math.max(1,Math.round(steps*angle/tau)),1,a,angle)
   const p=g.attributes.position
   for(let j=0;j<p.count;j++)p.setZ(j,height(Math.hypot(p.getX(j),p.getY(j)))+lift)
   g.computeVertexNormals()
   const q=kit.mesh(g,m);q.rotation.x=-Math.PI/2
   q.userData.trim=lift>0
 }
 const bed=inner-.208
 dryBed(kit,bed,y,steps)
 band(bed,inner-bed,'floor')
 band(inner,outer-inner,'blade')
 band(inner-.23,.044,'seal',.005)
 band(inner-.118,.026,'copper',.006)
 band(inner,.102,'deep',.004)
 band(inner+.101,.028,'copper',.008)
 band(outer-.19,.19,'seal',.004)
 band(outer-.063,.04,'bronze',.008)
 band(outer+.09,.035,'seal',.006)
 band(7.94*scale,.03,'seal',.006)
 band(7.99*scale,.018,'bronze',.006)
 // Split the skirt into plates. Repeat the three lintel lights sparingly.
 for(let i=0;i<32;i++){
   const a=tau*i/32
   band(inner+.13,outer-inner-.32,'seal',.004,a,.0026)
   if(i%4===0)for(const j of [-1,0,1])band(outer-.166,.036,'ember',.011,a+.092+j*.017,.012)
 }
 return {inner,outer,y}
}
