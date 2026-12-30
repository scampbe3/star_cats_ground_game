import * as T from 'three'
import {toolkit} from '../crosscut/kit.js'
import {slidingGate} from './gates.js'
import {instruments} from './instruments.js'
import {boothX,glassZ,deck,recess,halfRoom as w,rear,ceilingH as H,
  pitFront as front,pitBack as back,pitEdge as edge,stairX,stairRun,stairAxis,corner,boothGate} from './layout.js'

// All dimensions here are local to the control room. Looking through the
// glass towards the press, the entry is on the left, by the centre tread.
export function controlBooth(arch,scene,mat,gates,lamp,vine){
 const booth=new T.Group()
 booth.name='Drill control booth'
 booth.position.set(boothX,deck,glassZ)
 booth.rotation.y=Math.PI
 arch.add(booth)
 function axis(x,y,z,yaw=0){
   const node=new T.Group()
   node.position.set(x,y,z)
   node.rotation.y=yaw
   booth.add(node)
   return node
 }
 const kit=toolkit(booth,mat)
 const {poly}=kit
 const panel=(kit,l,r,b,t,f,d,m,bev=0)=>kit.poly([[l,b],[r,b],[r,t],[l,t]],f,d,m,bev)
 function slab(pts,y,h,m){
   const top=poly(pts.map(([x,z])=>[x,-z]),y-h,y,m,0)
   top.rotation.x=-Math.PI/2
 }
 const rect=(l,r,a,b)=>[[l,a],[r,a],[r,b],[l,b]]
 // Continuous subfloor under the stairs. The return along the rear wall
 // is wide enough to pass behind the occupied stations.
 slab(rect(-w,w,0,rear),-recess,.34,'floor')
 slab(rect(-w,w,0,front),0,recess,'floor')
 const base=stairX-corner,landing=stairX+stairRun
 const inset=1.67
 slab([[-w,edge(landing)],[-landing,edge(landing)],[-base,back],[base,back],
       [landing,edge(landing)],[w,edge(landing)],[w,rear],[-w,rear]],0,recess,'floor')
 slab(rect(-base,base,back,back+.071),.006,.048,'bronze')
 slab(rect(-base,base,back-inset,back-inset+.046),.004-recess,.04,'bronze')
 for(const s of [-1,1]){
   const side=pts=>pts.map(([x,z])=>[s*x,z])
   slab(side(rect(landing,w,front,edge(landing))),0,recess,'floor')
   slab(side([[base,back],[landing,edge(landing)],[landing+.07,edge(landing)+.04],[base,back+.071]]),.006,.048,'bronze')
   const end=stairX-.17,tip=edge(end)-inset
   slab(side([[base,back-inset],[end-.046,tip+.023],[end,tip+.046],[base,back-inset+.046]]),.004-recess,.04,'bronze')
   slab(side([[end-.046,front],[end,front],[end,tip+.046],[end-.046,tip+.023]]),.004-recess,.04,'bronze')
   for(let i=0;i<3;i++){
     const l=stairX+i*stairRun/3,r=l+stairRun/3,h=(i+1)*recess/3
     slab(side([[l,front],[r,front],[r,edge(r)],[l,edge(l)]]),h-recess,h,'deck')
     slab(side(rect(l,l+.031,front,edge(l+.031))),h-recess+.004,.026,'copper')
     const q=axis(s*l,h-recess-.088,stairAxis,-s*Math.PI/2)
     lamp(q,0,0,.002,.36,false)
   }
   kit.flare((stairX-.2)*s,.014-recess,stairAxis,2.4,1.65,0xff8d37,.15,true)
   kit.flare((landing+.23)*s,.014,stairAxis,2.4,1.65,0xff8d37,.15,true)
 }
 // The observation wall is the back of the real chamber wall. Close its
 // short west end where the room overhangs the chamfer of the octagon.
 panel(kit,6.50,w+.18,-recess,H,-.29,-.002,'wall')
 gates.push(slidingGate(arch,scene,mat,boothGate,stairAxis-rear-.24,stairAxis,H+.08,'Booth door'))
 panel(kit,w,w+.24,0,H,-.01,rear+.02,'wall')
 panel(kit,-w-.16,w+.23,0,H,rear,rear+.25,'wall')
 slab(rect(-w-.2,w+.21,-.05,rear+.2),H+.29,.29,'roof')
 function trim(face,span,side,lights){
   const k=toolkit(face,mat)
   panel(k,-span,span,H-.34,H,-.012,.23,'metal',.014)
   panel(k,-span,span,H-.36,H-.311,.21,.244,'bronze')
   panel(k,-span,span,H-.72,H-.355,0,.104,'side')
   for(const [a,b] of side){
     panel(k,a,b,0,.45,-.01,.096,'side',.012)
     panel(k,a,b,.44,.47,.055,.106,'edge')
   }
   for(const x of lights)lamp(face,x,.244,.11,.68)
   return k
 }
 const frontFace=axis(0,0,0),bank=axis(0,0,rear,Math.PI)
 trim(frontFace,w,[[-w,w]],[-6.14,6.14])
 trim(bank,w,[[-w,w]],[-5.56,5.56])
 const l=axis(-w+.22,0,rear/2,Math.PI/2),r=axis(w,0,rear/2,-Math.PI/2)
 const left=trim(l,rear/2,[[-rear/2,-1.1],[2.9,rear/2]],[-4.65,4.53])
 const right=trim(r,rear/2,[[-rear/2,rear/2]],[-1.59,1.59].map(d=>stairAxis-rear/2+d))
 // Tapered supports frame the equipment bank and glass without coming
 // down onto the traffic lane at shoulder height.
 for(const wall of [frontFace,bank]){
   const k=toolkit(wall,mat)
   for(const sign of [-1,1]){
     const cut=(points,a,b,m)=>k.poly(points.map(([x,y])=>[x*sign,y]),a,b,m,.009)
     cut([[7.02,0],[7.36,0],[7.8,H-.34],[5.37,H-.34]],.04,.22,'seal')
     cut([[7.02,0],[7.24,0],[6.18,H-.34],[5.38,H-.34]],.22,.31,'blade')
     cut([[7.24,0],[7.37,0],[7.85,H-.34],[7.36,H-.34]],.22,.32,'metal')
     cut([[6.48,H-.41],[7.18,H-.41],[7.02,3.32]],.21,.242,'wine')
   }
 }
 // Three latched service covers and an inset return-air register.
 panel(right,1.27,4.88,0,1.22,.04,.18,'seal',.027)
 for(const c of [1.89,3.07,4.25]){
   panel(right,c-.553,c+.553,.076,1.144,.178,.228,'wine',.018)
   panel(right,c-.18,c+.18,.78,.978,.226,.263,'copper',.006)
   panel(right,c-.142,c+.142,.817,.932,.26,.273,'black')
   panel(right,c-.127,c+.127,.861,.908,.27,.316,'bronze',.007)
 }
 panel(left,-4.56,-2.4,2.23,3.02,.012,.083,'edge',.02)
 panel(left,-4.48,-2.48,2.3,2.95,.081,.098,'black')
 for(let i=0;i<4;i++)panel(left,-4.49,-2.47,2.34+i*.15,2.39+i*.15,.09,.165,'metal',.006)
 vine(frontFace,[[6.32,5.47],[5.18,5.05],[4.82,4.75],[3.42,4.42],[3.06,3.92]],.22,.35)
 vine(frontFace,[[5.29,5.08],[5.52,4.39],[5.38,3.84],[5.56,3.23]],.22,.32)
 vine(bank,[[-6.24,5.52],[-5.51,5.21],[-5.12,4.43],[-5.21,3.68],[-4.85,3.01]],.24,.36)
 vine(bank,[[-5.63,5.29],[-4.42,5.08],[-3.52,4.66]],.21,.34)
 roofSlots(booth,kit)
 return instruments(booth,mat,scene)
}

// Shade the three louver beams in their own local space, so looking
// through them from either stair gives the same sloping shaft of light.
function roofSlots(root,kit){
 const light=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
   vertexShader:`
     varying vec3 surface,eye;
     void main(){
       surface=position;
       eye=inverse(modelViewMatrix)[3].xyz;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec3 surface,eye;
     void main(){
       vec3 v=eye-surface;
       vec3 extent=(sign(v)*.5-surface)/(v+vec3(.000001));
       float d=min(1.,min(extent.x,min(extent.y,extent.z)));
       float power=0.;
       for(int i=0;i<8;i++){
         vec3 p=surface+v*d*((float(i)+.5)/8.);
         float x=p.x/(.22-.14*p.y);
         power+=exp(-x*x)*(1.-smoothstep(.26,.5,abs(p.z)))*smoothstep(-.5,.36,p.y);
       }
       gl_FragColor=vec4(1.,.48,.15,power*.024*min(1.3,length(v)*d));
     }`
 })
 const motes=[]
 for(let i=-1;i<=1;i++){
   const x=-4.26+i*.74
   kit.poly([[x-.255,H],[x+.255,H],[x+.255,H-.105],[x-.255,H-.105]],3.1,5.96,'seal',.009)
   kit.poly([[x-.161,H-.106],[x+.161,H-.106],[x+.161,H-.128],[x-.161,H-.128]],3.19,5.86,'white',0)
   const beam=new T.Mesh(new T.BoxGeometry(1,1,1),light)
   // The top of each volume is attached to its slot.
   beam.matrixAutoUpdate=false
   beam.matrix.set(1.19,-4.3,0,x+2.15, 0,6.21,0,2.565, 0,0,3,4.52, 0,0,0,1)
   root.add(beam)
   for(let j=0;j<95;j++){
     const h=j/96
     motes.push(x+4.3*h+.21*Math.sin(36*j+i),5.67-6.21*h,4.52+1.23*Math.cos(21.5*j+i))
   }
   kit.flare(x+4.3,-recess+.016,4.52,.72,5.05,0xffab6a,.21,true)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(motes,3))
 root.add(new T.Points(g,new T.PointsMaterial({color:0xffdb91,size:.012,transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending})))
}
