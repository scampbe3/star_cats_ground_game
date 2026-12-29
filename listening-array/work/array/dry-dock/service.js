import {stations} from './plan.js'

// Build each type once, in its skid's local frame. The room batches the
// copies with the corresponding hull and wall materials after placement.
export function serviceEquipment(k){
 const {scene,T,armor:m,box,cyl,beam,glow}=k
 const models=new Map()
 // Draw the soft contact shadows on the reflective deck in one pass.
 const shadows=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-Math.PI/2),
   new T.MeshBasicMaterial({color:0x04040a,map:k.flare,opacity:.86,transparent:true,depthWrite:false}),stations.length)
 const plane=new T.Matrix4()
 for(const [i,s] of stations.entries()){
   let model=models.get(s.kind)
   if(!model){
     const start=scene.children.length
     model=new T.Group()
     const {poly}=k.toolkit(model,m)
     const tools={m,box,cyl,beam,glow,poly}
     if(s.kind==='cells')coolant(tools)
     else if(s.kind==='fins')panels(tools)
     else if(s.kind==='drive')engine(tools)
     else if(s.kind==='winch')winch(tools)
     else cases(tools,s.kind==='stack'?2:1)
     // Flush copper parking marks at the corners of the heavier equipment.
     if(s.w>=3){
       for(const a of sides)for(const b of sides){
         const x=a*(s.w/2+.29),z=b*(s.d/2+.32)
         box(x-a*.32,.02,z,.71,.018,.07,m.trim)
         box(x,.02,z-b*.337,.07,.018,.602,m.trim)
       }
     }
     model.add(...scene.children.slice(start))
     models.set(s.kind,model)
   }
   const group=model.clone()
   group.name='Dry dock · '+s.kind
   group.position.set(s.x,0,s.z)
   group.rotation.y=s.yaw
   scene.add(group)
   group.updateMatrix()
   plane.makeScale(s.w*2.54,1,s.d*2.64).setPosition(0,.026,0)
   shadows.setMatrixAt(i,plane.premultiply(group.matrix))
 }
 shadows.renderOrder=-1
 scene.add(shadows)
}

const sides=[-1,1]

// Removable coolant bottles. Their feed lines terminate at the common
// header, leaving the individual shutoffs and sight gauges exposed.
function coolant({m,box,cyl,poly,glow}){
 poly([[-2.6,0],[2.6,0],[2.6,.22],[2.27,.51],[-2.27,.51],[-2.6,.22]],1.11,-1.11,'joint',.016)
 box(0,.31,1.073,4.67,.078,.1,m.bronze)
 box(0,1.94,-.86,4.94,3.41,.41,m.hull)
 for(const s of sides){
   const x=2.37*s
   box(x,2.03,-.22,.28,3.18,1.52,m.plate)
   box(x,2.14,.55,.18,2.5,.065,m.bronze)
   poly([[x-.17,.26],[x+.17,.26],[x+.17,1.15],[x-.17,1.15]],.98,.2,'iron',.025)
 }
 cyl([-2.54,3.69,-.2],[2.54,3.69,-.2],.266,m.pipe,10)
 for(const [i,x] of [-1.43,0,1.43].entries()){
   const post=(a,b,r,mat)=>cyl([x,a,.095],[x,b,.095],r,mat,12)
   post(.47,3.16,.602,i===1?m.iron:m.red)
   for(const y of [.58,2.79]){
     post(y,y+.23,.672,m.joint)
     post(y+.045,y+.103,.686,m.trim)
   }
   post(3.14,3.27,.482,m.mantle)
   post(3.26,3.67,.21,m.bronze)
   cyl([x-.24,3.69,-.2],[x+.24,3.69,-.2],.32,m.iron,10)
   box(x,1.92,.702,.262,1.58,.118,m.dark)
   box(x,1.91,.773,.11,1.36,.036,m.bronze)
   box(x,1.82-.145*i,.796,.062,1.12-.29*i,.028,m.light)
   for(let j=0;j<4;j++)box(x,1.46+.273*j,.813,.146,.044,.021,m.joint)
   cyl([x,1,.647],[x,1,.891],.172,m.joint,8)
   cyl([x,1,.888],[x,1,.936],.109,m.trim,6)
 }
 box(0,.838,.995,4.93,.13,.158,m.plate)
 glow(0,1.81,.871,0xff8029,1.32,.26)
}

// Three nested swept control surfaces, held edge-up on padded forks.
function panels({m,box,beam,poly}){
 box(0,.17,0,5.72,.34,2.26,m.joint)
 for(const s of sides){
   box(0,.338,s*1.04,5.74,.105,.23,m.iron)
   for(const x of [-1.97,.18,1.54]){
     box(x,.68,s*1.01,.27,1.33,.37,m.mantle)
     box(x,1.21,s*1.017,.29,.103,.386,m.trim)
     beam([x-.6,.28,s*1.03],[x,.94,s*1.03],.13,.15,m.iron)
   }
   box(-.21,.6,s*1.033,3.6,.14,.174,m.iron)
   box(.18,.852,s*1.197,.176,.359,.059,m.seal)
   for(let j=0;j<3;j++)box(.18,.759+j*.092,s*1.228,.115,.053,.014,m.light)
 }
 for(const x of [-1.97,.18])for(const z of [-.342,.342])box(x,.809,z,.232,1.011,.164,m.iron)
 for(let i=0;i<3;i++){
   const z=-.67+i*.665
   const plate=(points,f,b,color)=>poly(points.map(([x,y])=>[x+.19*i,.32+(y-.32)*(1-i*.195)]),z+f,z+b,color,.013)
   plate([[-2.65,.32],[.49,.32],[2.43,4.55],[.73,4.03],[-2.36,1.72]],.18,-.18,'plate')
   for(const s of sides){
     plate([[-2.42,.64],[.39,.64],[2.06,4.15],[.82,3.79],[-2.16,1.59]],s*.212,s*.175,'joint')
     plate([[-1.96,1.43],[.98,3.66],[1.91,3.95],[.98,2.65],[-.78,1.43]],s*.238,s*.208,i===1?'iron':'red')
     plate([[-.96,.8],[.29,.8],[1.53,3.35],[.81,2.39]],s*.235,s*.208,'mantle')
     plate([[-2.2,1.73],[.78,3.98],[1.35,4.146],[.79,3.88]],s*.209,s*.172,'trim')
   }
 }
 for(const x of [-2.51,2.54]){
   box(x,.16,1.147,.33,.092,.055,m.dark)
   box(x,.16,1.18,.215,.05,.03,m.light)
 }
}

// A spare stern drive, with its open coupling facing the aisle.
function engine({m,box,cyl,poly,glow}){
 const axis=(a,b,r,mat,n=16)=>cyl([0,1.55,a],[0,1.55,b],r,mat,n)
 for(const s of sides){
   box(s*1.17,.134,0,.64,.268,4.15,m.joint)
   box(s*1.17,.155,2.078,.52,.081,.034,m.trim)
   box(s*1.17,.155,2.102,.32,.047,.02,m.light)
 }
 axis(-1.98,1.25,1.066,m.wine)
 axis(-2,-1.64,1.14,m.hull)
 axis(-2.06,-1.99,.89,m.iron)
 for(const z of [-1.19,.73]){
   poly([[-1.46,.18],[-1.32,1.25],[-1.05,1.51],[-.36,.56],[.36,.56],[1.05,1.51],[1.32,1.25],[1.46,.18]],z+.21,z-.21,'plate',.023)
   axis(z-.18,z+.18,1.163,m.joint)
   axis(z-.051,z+.051,1.19,m.bronze)
 }
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   box(-1.064*Math.sin(a),1.55+1.064*Math.cos(a),-.23,.205,.108,1.57,m.iron).rotation.z=a
 }
 axis(1.12,1.64,1.25,m.mantle)
 axis(1.61,1.8,1.16,m.bronze)
 axis(1.79,1.83,1.051,m.void)
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   box(-.895*Math.sin(a),1.55+.895*Math.cos(a),1.924,.417,.279,.2,i%3===0?m.iron:m.hull).rotation.z=a
   if(i%3===0)box(-.893*Math.sin(a),1.55+.893*Math.cos(a),2.033,.19,.055,.04,m.light).rotation.z=a
 }
 axis(1.81,1.873,.686,m.pipe)
 axis(1.865,1.935,.532,m.iron)
 axis(1.931,2.03,.445,m.bronze,10)
 axis(2.021,2.052,.335,m.seal,10)
 axis(2.043,2.067,.149,m.trim,8)
 axis(2.063,2.081,.103,m.dark,8)
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   box(-.612*Math.sin(a),1.55+.612*Math.cos(a),1.888,.188,.091,.046,m.bronze).rotation.z=a+.27
 }
 glow(0,2.44,2.09,0xff7822,1.23,.31)
}

// Recessed cable reel with a fairlead, control cabinet and an overhead
// work lamp on a cantilever. This sits in front of exposed rock.
function winch({m,box,cyl,beam,glow,poly}){
 poly([[-2.317,0],[2.317,0],[2.317,.223],[2.016,.468],[-2.142,.468],[-2.317,.299]],1.058,-1.058,'hull',.012)
 const shaft=(a,b,y,z,r,mat,n=12)=>cyl([a,y,z],[b,y,z],r,mat,n)
 shaft(-.98,1.958,1.204,-.083,.678,m.pipe)
 for(let i=0;i<15;i++){
   const x=-.711+i*.171
   shaft(x,x+.141,1.204,-.083,.726,m.joint,16)
 }
 for(const x of [-.861,1.952]){
   shaft(x-.105,x+.105,1.204,-.083,.887,m.red)
   shaft(x-.038,x+.038,1.204,-.083,.928,m.trim)
 }
 for(const x of [-1.118,2.172]){
   box(x,.921,-.085,.22,1.315,.549,m.plate)
   for(const s of sides)beam([x,.359,s*.8],[x,1.194,-.088],.176,.151,m.iron)
   shaft(x-.14,x+.14,1.204,-.083,.278,m.dark)
   shaft(x-.168,x+.168,1.204,-.083,.17,m.bronze,8)
   box(x,.69,.827,.173,.576,.217,m.mantle)
 }
 shaft(-1.22,2.292,.796,.835,.113,m.slate)
 shaft(-1.22,2.292,.606,.835,.073,m.bronze)
 box(-1.742,1.182,-.032,.945,1.472,1.395,m.plate)
 box(-1.742,1.485,.666,.803,.652,.14,m.seal)
 box(-1.742,1.5,.744,.68,.439,.039,m.wine)
 for(let j=0;j<6;j++){
   const h=.041+.038*(j%4)
   box(-1.995+.102*j,1.345+h/2,.768,.054,h,.025,m.light)
 }
 box(-1.742,1.628,.772,.535,.024,.026,m.light)
 box(-1.742,1.069,.8,.858,.137,.469,m.joint)
 for(let j=0;j<4;j++)box(-2.015+.135*j,1.148,.922,.082,.027,.09,j===0?m.light:m.bronze)
 box(-1.963,2.354,-.743,.227,1.95,.238,m.iron)
 box(-1.963,2.012,-.743,.291,.098,.286,m.bronze)
 beam([-1.962,2.55,-.749],[-1.962,3.306,.043],.135,.169,m.bronze)
 box(-1.963,3.332,-.227,.26,.205,1.302,m.mantle)
 box(-1.445,3.353,.424,1.591,.24,.456,m.hull)
 for(let j=-1;j<=1;j++)box(-1.445+.446*j,3.244,.444,.39,.09,.381,m.white)
 glow(-1.444,3.16,.54,0xffad64,2.18,.56)
 glow(-1.742,1.518,.841,0xff6e16,1.19,.37)
}

// Lift slots under the pallet, with locking bands continuous over the lid.
function cases({m,box,poly},count){
 for(const x of [-.887,0,.887])box(x,.08,0,.347,.16,1.49,m.joint)
 box(0,.158,0,2.24,.099,1.54,m.iron)
 if(count===2)box(0,1.126,0,1.87,.087,1.266,m.seal)
 for(let i=0;i<count;i++){
   const y=.205+i*.96
   poly([[-1.04,y],[1.04,y],[1.04,y+.66],[.855,y+.877],[-.855,y+.877],[-1.04,y+.66]],.68,-.68,i||count===1?'wine':'mantle',.024)
   for(const s of sides){
     box(s*.722,y+.446,0,.15,.93,1.44,m.hull)
     box(s*.722,y+.642,.729,.176,.18,.033,m.trim)
     box(s*.722,y+.902,0,.153,.042,1.31,m.iron)
     box(0,y+.392,s*.685,1.206,.553,.049,m.joint)
     for(let j=-1;j<=1;j++)box(j*.285,y+.39,s*.719,.206,.39,.038,m.iron).rotation.z=-.44
     box(s*1.057,y+.462,0,.055,.182,.59,m.dark)
     box(s*1.08,y+.509,0,.046,.068,.485,m.iron)
   }
   box(0,y+.777,.69,.517,.119,.055,m.seal)
   for(let j=-1;j<=1;j++)box(.113*j,y+.78,.722,.077,.043,.025,j?m.trim:m.light)
 }
}
