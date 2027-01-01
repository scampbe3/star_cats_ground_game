import * as T from 'three'
import {solidRange} from '../lower-collar/collision.js'
import {dock,edges,field,weatherGLSL} from './finishes.js'
import {burnish} from '../dry-dock/finishes.js'
import {loadingPlan,createLine} from './loading.js'

// The travelling shoes ride the lower flange. Nothing wraps over the
// top flange, leaving a continuous seating surface for the vault hangers.
export function makeHoists({lanes,ship,box,slab,batch,glow,mount,materials,clamp,pitX,frames}){
 const {jet,shadow,edge,steel,copper,bronze,glint,red,wine,inset,rubber,amber,hot,ember}=materials
 const root=new T.Group()
 root.name='Launch hoists'
 const gunmetal=new T.MeshPhongMaterial({color:dock.iron})
 const nickel=new T.MeshPhongMaterial({color:0xae8b71})
 const shaftSteel=new T.MeshPhongMaterial({color:dock.edge})
 const sides=[-1,1],tube=new T.CylinderGeometry(1,1,1,24)
 function ring(g,x,y,r,h,m){
  const p=new T.Mesh(tube,m)
  p.position.set(x,y,0)
  p.scale.set(r,h,r)
  g.add(p)
 }
 function finish(g){
  batch(g)
  for(const o of g.children){
   if(!o.material.isMeshPhongMaterial)continue
   edges(T,o.geometry)
   o.material.specular.setHex(0x342831)
   o.material.shininess=18
   o.material.customProgramCacheKey=()=>'crosscut-hoist'
   o.material.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 toolPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n toolPos=position;')
    s.uniforms.field={value:field}
    s.fragmentShader=weatherGLSL+'varying vec3 toolPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 a=toolPos;
     vec3 n=abs(normalize(cross(dFdx(a),dFdy(a))));
     vec3 grain=weather(n.y>.7?a.xz:n.z>.67?a.xy:a.zy);
     float reflection=sin(4.2*a.y-1.4*a.x+.9*a.z);
     diffuseColor.rgb *= .92+patina(grain)+.094*reflection;
     // Warm reflected work light along the rack teeth and running faces.
     float strip=exp(-3.8*abs(a.y-39.08));
     diffuseColor.rgb += vec3(.046,.017,.003)*strip*exp(-1.4*abs(a.z));
    `)
    burnish(s)
    // At this distance a piston facet is often a pixel wide. Keep the
    // stronger edge wear on the cast housing and off the polished rods.
    s.fragmentShader=s.fragmentShader.replace('outgoingLight+=lipColor*','outgoingLight+=mix(.012,.19,smoothstep(36.55,36.7,a.y))*lipColor*')
   }
  }
  return g
 }

 const rail=new T.Group(), center=123.5
 box(rail,center,41.37,0,154.7,.46,3.32,steel)
 box(rail,center,41.13,0,154.7,.11,3.36,copper)
 box(rail,center,40.38,0,154.7,1.43,2.17,shadow)
 box(rail,center,39.45,0,154.7,.48,3.14,jet)
 for(const s of sides){
  box(rail,center,40.38,s*1.092,154.8,.87,.061,inset)
  box(rail,center,39.83,s*1.22,154.7,.31,.43,steel)
  box(rail,center,39.58,s*1.582,155,.087,.04,bronze)
  box(rail,center,39.14,s*1.145,155,.28,.75,steel)
  box(rail,center,39.063,s*1.531,155,.096,.041,bronze)
  box(rail,center,39.081,s*.789,155,.159,.089,copper)
 }
 // The two runners have a recessed central rack. Lamps sit behind the teeth.
 const span=155/12
 for(let i=0;i<12;i++){
  const x=46+(i+.5)*span
  for(const s of sides){
   box(rail,x,40.394,s*1.151,span-.79,.66,.089,wine)
   box(rail,x,40.09,s*1.201,span-.97,.047,.028,copper)
   box(rail,x,39.015,s*1.18,span-.25,.03,.17,gunmetal)
  }
  for(let j=-4;j<=4;j++){
   const dx=x+j*span/9
   box(rail,dx,39.12,0,.54,.20,1.45,gunmetal)
   box(rail,dx-.251,39.081,0,.064,.14,1.36,bronze)
   if(j===0||j===1){
    box(rail,dx-.64,39.183,0,.566,.086,1.159,ember)
    box(rail,dx-.64,39.133,0,.44,.029,.94,amber)
   }
  }
  if(i>0)for(const s of sides){
   box(rail,x-span/2,40.459,s*1.357,.45,1.323,.576,edge)
   box(rail,x-span/2,40.459,s*1.663,.177,1.278,.061,copper)
  }
 }
 for(const x of [46.66,200.34]){
  slab(rail,x,40.30,0,1.19,2.60,3.79,.30,edge)
  slab(rail,x,39.18,0,1.21,.19,3.87,.34,bronze)
  const faceX=x<center?46:201,sign=x<center?1:-1
  // Set the terminal panel inside the beam end.
  box(rail,faceX+sign*.083,40.36,0,.096,1.91,2.76,copper)
  box(rail,faceX+sign*.057,40.36,0,.078,1.72,2.56,shadow)
  for(const z of [-.455,0,.455])box(rail,faceX+sign*.034,40.36,z,.068,.794,.211,amber)
 }
 finish(rail)

 const car=new T.Group()
 // Two wheel housings and a continuous, chamfered trolley saddle.
 for(const s of sides){
  for(const x of [-3.5,3.5]){
   slab(car,x,39.12,s*1.86,1.86,1.48,.574,.129,jet)
   box(car,x,39.638,s*1.873,1.46,.22,.616,gunmetal)
   box(car,x,39.172,s*2.161,1.38,.567,.084,wine)
  }
 }
 const layers=[
  [38.79,9.33,.292,4.13,.45,jet],
  [38.605,9.51,.094,4.31,.52,bronze],
  [38.49,9.47,.16,4.29,.51,gunmetal],
  [37.81,9.39,1.24,4.2,.48,steel],
  [37.17,9.51,.148,4.31,.52,copper],
  [37.081,9.49,.057,4.29,.51,glint],
  [36.94,9.24,.253,4.03,.47,edge],
  [36.70,8.88,.264,3.65,.45,jet]
 ]
 for(const [y,w,h,d,cut,m] of layers)slab(car,0,y,0,w,h,d,cut,m)
 for(const s of sides){
  // End medallions face the direction of motion.
  box(car,s*4.716,37.838,0,.09,1.177,3.06,inset)
  box(car,s*4.764,37.838,0,.044,1.027,2.90,wine)
  box(car,s*4.808,37.838,0,.068,1.085,2.06,bronze)
  box(car,s*4.859,37.838,0,.043,.961,1.897,shadow)
  for(const z of [-.475,0,.475]){
   box(car,s*4.904,37.838,z,.068,.728,.292,ember)
   box(car,s*4.944,37.838,z,.024,.677,.218,amber)
   box(car,s*4.962,37.838,z,.021,.587,.136,hot)
  }
  // The long side panel is also visible when looking down from the gallery.
  box(car,0,37.822,s*2.12,8.17,1.133,.069,inset)
  box(car,0,37.833,s*2.162,7.886,.928,.059,red)
  box(car,0,37.423,s*2.203,7.68,.082,.061,copper)
  box(car,0,37.82,s*2.21,2.03,1.08,.23,edge)
  box(car,0,37.82,s*2.342,1.78,.925,.044,rubber)
  for(const x of [-.426,0,.426]){
   box(car,x,37.82,s*2.382,.207,.535,.037,amber)
   box(car,x,37.82,s*2.41,.126,.47,.023,hot)
  }
  for(const x of [-3.65,-1.45,1.45,3.65]){
   box(car,x,37.833,s*2.22,.143,1.06,.106,jet).rotation.z=Math.sign(x)*.36
   box(car,x-.045,37.833,s*2.28,.062,1.06,.052,bronze).rotation.z=Math.sign(x)*.36
  }
  box(car,0,36.544,s*1.3,5.68,.13,.285,copper)
  box(car,0,36.439,s*1.3,5.48,.141,.338,edge)
 }
 finish(car)
 for(const s of sides){
  glow(car,s*5.05,37.84,0,4.2,2.37,.60)
  glow(car,0,37.82,s*2.51,3.72,2.11,.41)
 }

 // One set of moulds for all eight telescopic columns. The feet contact
 // different parts of the hull, so the aft and forward stops differ.
 const pickupX=[-3.65,3.65]
 const head=new T.Group(),lower=new T.Group(),foot=new T.Group(),joint=new T.Group()
 const band=(node,y,r,h,m)=>ring(node,0,y,r,h,m)
 band(head,.74,.899,.28,shadow);band(head,.55,.819,.19,bronze)
 band(head,.38,.75,.19,steel)
 band(lower,.47,.697,.134,jet);band(lower,.27,.71,.31,wine)
 band(lower,.155,.739,.11,gunmetal);band(lower,.063,.72,.088,bronze)
 band(lower,0,.647,.07,rubber)
 band(joint,.34,.541,.11,jet);band(joint,.225,.561,.14,steel)
 band(joint,.12,.575,.113,glint);band(joint,.04,.517,.08,shadow)
 band(foot,.515,.471,.1,copper);band(foot,.311,.526,.34,jet)
 band(foot,.159,.588,.122,bronze);band(foot,.06,.547,.12,rubber)
 for(const s of sides){
   box(foot,0,.337,s*.504,.559,.292,.148,edge)
   box(foot,0,.337,s*.59,.342,.097,.036,amber)
 }
 for(const part of [head,lower,joint,foot])finish(part)
 function piston(carrier,x){
   mount(carrier,head,x,35.72,0,'Cylinder')
   const upper=mount(carrier,lower,x,0,0,'Upper collar')
   const middle=mount(carrier,joint,x,0,0,'Lower collar')
   const pad=mount(carrier,foot,x,0,0,'Hull lock')
   const tubes=[gunmetal,shaftSteel,nickel].map((mat,i)=>{
     const o=new T.Mesh(tube,mat)
     o.position.x=x
     o.scale.x=o.scale.z=[.644,.48,.356][i]
     carrier.add(o)
     return o
   })
   function extend(i,lo,hi){
     tubes[i].position.y=(hi+lo)*.5
     tubes[i].scale.y=hi-lo
   }
   return height=>{
     const y=height+(x<0?1.77:2.12)
     const free=35.38-y-1.1
     const a=35.38-.42*free,b=a-.5-.32*free
     pad.position.y=y
     upper.position.y=a
     middle.position.y=b
     extend(0,a+.3,36.05)
     extend(1,b+.21,a)
     extend(2,y+.45,b+.03)
   }
 }

 // Aft supports telescope first. Side runners slide out to meet them,
 // then both halves of the new floor close above the released airframe.
 const upright=new T.Group(),runner=new T.Group(),leaf=new T.Group()
 box(upright,9.68,2.1,0,.54,4.2,.34,jet)
 box(upright,9.68,2.1,.162,.3,4.2,.042,wine)
 slab(upright,9.68,4.2,0,.72,.29,.47,.064,copper)
 box(runner,5.85,.03,0,11.41,.26,.245,steel)
 box(runner,5.85,.055,.127,11.41,.075,.04,bronze)
 box(runner,5.85,-.096,.122,11.39,.032,.043,steel)
 for(const x of [1.15,9.86]){
   box(runner,x,0,.156,1.21,.28,.095,shadow)
   box(runner,x,.02,.21,.74,.059,.018,amber)
 }
 box(leaf,5.84,0,-1.31,12.44,.282,2.62,jet)
 box(leaf,5.84,.154,-1.34,12.36,.052,2.56,steel)
 box(leaf,5.84,.19,-1.4,12.16,.038,2.44,edge)
 box(leaf,0,0,-1.17,.88,.5,2.9,shadow)
 box(leaf,-.435,.01,-1.38,.092,.412,2.48,copper)
 box(leaf,-.49,-.004,-1.38,.044,.322,2.48,steel)
 box(leaf,-.536,0,-1.04,.016,.173,1.22,wine)
 box(leaf,-.579,0,-2.2,.1,.51,.84,bronze)
 box(leaf,-.636,0,-2.2,.041,.472,.785,inset)
 for(const part of [upright,runner,leaf])batch(part)
 const shutter=new T.Group()
 box(shutter,0,0,0,17.84,.16,4.68,shadow)
 box(shutter,0,.08,-2.23,17.52,.08,.14,bronze)
 for(let i=-2;i<=2;i++)slab(shutter,3.47*i,.081,0,3.38,.049,4.12,.32,edge)
 batch(shutter)
 const jobs=loadingPlan(frames,pitX)
 const machines=lanes.map((z,i)=>{
   const label=' '+(i+1)
   mount(root,rail,0,0,z,'Track'+label)
   const carrier=mount(root,car,0,0,z,'Trolley'+label)
   const slides=pickupX.map(x=>piston(carrier,x))
   const load=mount(root,ship,0,0,z,'Inbound ship'+label)
   const socket=mount(root,clamp,0,0,z,'Receiving saddle'+label)
   const roof=new T.Group()
   roof.name='Closing platform'+label
   root.add(roof)
   const groups=[new T.Group(),new T.Group(),new T.Group()]
   roof.add(...groups)
   const doors=sides.map(s=>{
     const door=mount(root,shutter,pitX,-8.2,z,'Shaft shutter')
     door.userData.side=s
     if(s<0)door.rotation.y=Math.PI
     mount(groups[0],upright,0,0,s*2.45,'Rear post').scale.z=s
     mount(groups[1],runner,0,4.2,s*2.516,'Runner').scale.z=s
     mount(groups[2],leaf,0,4.2,s*2.62,'Deck half').scale.z=s
     return door
   })
   function extendRoof(height,length,width){
     groups[0].scale.y=height
     groups[1].visible=length>0
     groups[1].scale.x=length
     groups[2].visible=width>0
     for(const plate of groups[2].children)plate.scale.z=Math.sign(plate.position.z)*width
   }
   const machine={carrier,load,slides,roof,socket,doors,extendRoof}
   machine.advance=createLine(jobs[i],pitX,machine)
   return machine
 })
 function advance(time,player){
   for(const m of machines)m.advance(time,player)
 }
 advance(0)

 // Use shared triangle trees for moving shapes. The parked geometry joins
 // the rack's collision set at the exact moment the carrier lets go.
 const shape=solidRange(ship),railProbe=solidRange(rail),carProbe=solidRange(car)
 const origin=new T.Vector3(),probe=new T.Ray(),contact=new T.Vector3(),bounds=new T.Box3()
 function limit(p,d,len,pad=0,out){
   const end=p.y+d.y*len,high=Math.max(end,p.y)+pad,low=Math.min(end,p.y)-pad
   probe.set(p,d)
   function test(x,y,z,w,h,l){
     bounds.min.set(x-w-pad,y-h-pad,z-l-pad)
     bounds.max.set(x+w+pad,y+h+pad,z+l+pad)
     if(!probe.intersectBox(bounds,contact))return
     const hit=p.distanceTo(contact)
     if(hit>=len)return
     len=hit
     if(out){
       out.set(0,0,0)
       for(const a of ['x','y','z']){
         if(Math.abs(contact[a]-bounds.min[a])<.0001){out[a]=-1;break}
         if(Math.abs(contact[a]-bounds.max[a])<.0001){out[a]=1;break}
       }
     }
   }
   for(const {carrier,load,doors,roof,grip} of machines){
     const {x,z}=carrier.position
     if(load.visible&&high>=load.position.y)len=shape(origin.copy(p).sub(load.position),d,len,pad,out)
     if(low<=-8.07)for(const door of doors)test(pitX,-8.2,door.position.z,8.92,.12,2.34)
     if(roof.visible&&high>roof.position.y){
       const [posts,runners,plates]=roof.children
       const r=roof.position,m=2.1*posts.scale.y,l=5.705*runners.scale.x
       for(const s of sides){
         test(r.x+9.68,r.y+m,z+s*2.45,.27,m,.17)
         if(runners.visible)test(r.x+l,r.y+4.2,z+s*2.52,l,.15,.142)
         if(plates.visible){
           const w=1.31*Math.abs(plates.children[0].scale.z)
           test(r.x+5.84,r.y+4.2,z+s*(2.62-w),6.22,.21,w)
         }
       }
     }
     if(high>=grip+1.77)for(const offset of pickupX){
       const y=grip+(offset<0?1.77:2.12)
       test(x+offset,(36.6+y)*.5,z,.55,(36.6-y)*.5,.55)
     }
     if(high>=36.3){
       len=carProbe(origin.copy(p).sub(carrier.position),d,len,pad,out)
       origin.copy(p);origin.z-=z
       len=railProbe(origin,d,len,pad,out)
     }
   }
   return len
 }
 function fell(p){
   return p.y< -6.5||(p.y<-.7&&Math.abs(p.x-pitX)<6.6&&machines.some(({load})=>
     load.visible&&Math.abs(p.z-load.position.z)<3&&Math.abs(load.position.y-p.y)<5))
 }
 return {root,advance,limit,fell}
}
