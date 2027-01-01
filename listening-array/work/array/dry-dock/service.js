import {stations} from './plan.js'

const sides=[-1,1]
export const serviceParts={coolant,panels,engine,winch,cassettes,magazine}

// Assemble each fixture in its own frame, with the working face towards
// local +Z. The room batches the copies with the wall and hull finishes.
export function serviceEquipment(k){
 const {scene,T,armor:m,box,cyl,glow}=k
 const models=new Map()
 const shadows=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-Math.PI/2),
   new T.MeshBasicMaterial({color:0x04040a,map:k.flare,opacity:.86,transparent:true,depthWrite:false}),stations.length)
 const plane=new T.Matrix4()
 const builders={cells:coolant,fins:panels,drive:engine,winch,case:cassettes,stack:magazine}
 for(const [i,s] of stations.entries()){
   let model=models.get(s.kind)
   if(!model){
     const start=scene.children.length
     model=new T.Group()
     const {poly}=k.toolkit(model,m)
     // End elevations and deck plans make the raked shells read from
     // the walkways as well as from directly in front of the fixtures.
     const flank=(points,a,b,mat,r=.012)=>poly(points.map(([z,y])=>[-z,y]),a,b,mat,r).rotateY(Math.PI/2)
     const plan=(points,a,b,mat,r=.012)=>poly(points.map(([x,z])=>[x,-z]),a,b,mat,r).rotateX(-Math.PI/2)
     builders[s.kind]({m,box,cyl,glow,poly,flank,plan})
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

// Low, clipped mounting rail with a narrower socket at the top.
function plinth({plan},x,z,h){
 const c=Math.min(.36,x*.28,z*.36)
 const cut=(x,z)=>[[-x+c,-z],[x-c,-z],[x,-z+c],[x,z-c],[x-c,z],[-x+c,z],[-x,z-c],[-x,-z+c]]
 plan(cut(x,z),0,h*.58,'joint')
 plan(cut(x-.025,z-.025),h*.58,h*.69,'bronze',0)
 plan(cut(x-.09,z-.066),h*.69,h,'hull')
}

// Three removable cooling cores suspended between a common feed and
// return. Forked shields leave the metering slit and the couplings exposed.
function coolant(k){
 const {m,box,cyl,poly,flank,glow}=k
 plinth(k,2.58,1.1,.39)
 poly([[-2.26,.31],[-2.5,3.24],[-1.71,3.91],[1.71,3.91],[2.5,3.24],[2.26,.31]],-.62,-1.06,'hull')
 poly([[-2.21,.55],[-2.09,3.3],[2.09,3.3],[2.21,.55]],-.59,-.66,'void',0)
 for(const s of sides){
   const shell=[[-1.04,.26],[.76,.26],[1.02,1.03],[.48,1.59],[.11,3.11],[-.62,3.87],[-1.04,3.6]]
   flank(shell,2.48*s,2.1*s,'mantle')
   flank([[-.85,.49],[.61,.49],[.82,1.02],[.26,1.49],[-.56,3.29]],s*2.52,s*2.46,'joint')
   flank([[-.74,.62],[.54,.62],[.69,.99],[.11,1.42],[-.61,2.94]],s*2.54,s*2.51,'wine')
 }
 cyl([-2.12,3.54,-.29],[2.12,3.54,-.29],.204,m.bronze,10)
 for(const [i,x] of [-1.38,0,1.38].entries()){
   const post=(y,h,r,mat)=>cyl([x,y,.03],[x,h,.03],r,mat,8)
   post(.33,3.63,.317,m.pipe)
   post(.5,3.18,.53,m.dark)
   for(const y of [.46,3.04]){
     post(y,y+.18,.592,m.iron)
     post(y+.055,y+.112,.606,m.trim)
   }
   const core=(pts,a,b,finish)=>poly(pts.map(([u,v])=>[x+u,v]),a,b,finish,.012)
   core([[-.44,3.18],[.44,3.18],[.12,.65],[0,.52],[-.12,.65]],.634,.41,'seal')
   core([[-.07,2.78],[.07,2.78],[.043,1.1],[0,.93],[-.043,1.1]],.649,.63,'light',0)
   for(const s of sides){
     const blade=(pts,a,b,finish)=>core(pts.map(([u,v])=>[s*u,v]),a,b,finish)
     blade([[.08,.52],[.56,1.03],[.65,3.09],[.32,3.48],[.13,2.78]],.84,.14,'mantle')
     blade([[.147,.79],[.51,1.23],[.58,2.99],[.338,3.28],[.21,2.72]],.874,.829,i===1?'plate':'wine')
     blade([[.07,.5],[.54,1.01],[.55,1.24],[.07,.78]],.91,.78,'bronze')
   }
   core([[-.68,3.38],[0,3.02],[.68,3.38],[.43,3.91],[-.43,3.91]],.98,-.62,'hull')
   core([[-.47,3.46],[0,3.19],[.47,3.46],[.37,3.63],[-.37,3.63]],1,.97,'joint')
   box(x,3.465,1.006,.35,.057,.022,m.light)
   glow(x,1.96,.85,0xff7914,1.25,.28)
 }
}

// Spare armor vanes nest into a split cradle. The slot, leading edge and
// slashed red inlay follow the sweep of the mounted wing.
function panels(k){
 const {m,box,poly}=k
 plinth(k,2.88,1.19,.4)
 for(let i=0;i<3;i++){
   const z=-.67+i*.665
   const plate=(points,f,b,color)=>poly(points.map(([x,y])=>[x+.19*i,.32+(y-.32)*(1-i*.195)]),z+f,z+b,color,.01)
   plate([[-2.65,.32],[.49,.32],[2.43,4.55],[.73,4.03],[-2.36,1.72]],.18,-.18,'hull')
   for(const s of sides){
     plate([[-2.42,.64],[.39,.64],[2.06,4.15],[.82,3.79],[-2.16,1.59]],s*.212,s*.175,'seal')
     plate([[-1.96,1.43],[.98,3.66],[1.91,3.95],[.98,2.65],[-.78,1.43]],s*.238,s*.208,i===1?'iron':'wine')
     plate([[-.96,.8],[.29,.8],[1.53,3.35],[.81,2.39]],s*.235,s*.208,'mantle')
     plate([[-2.2,1.73],[.78,3.98],[1.35,4.146],[.79,3.88]],s*.209,s*.172,'trim')
   }
 }
 for(const s of sides){
   const jaw=(p,m,d=0)=>poly(p,s*(1.122+d),s*(.935+d),m,.012)
   jaw([[-2.62,.24],[1.76,.24],[2.27,.74],[.2,.74],[-.73,1.29],[-2.72,1.29]],'mantle')
   jaw([[-2.39,.41],[1.34,.41],[1.63,.59],[.14,.59],[-.94,1.09],[-2.51,1.09]],'joint',.032)
   jaw([[-1.68,.55],[-.45,.55],[-1.24,.97],[-2.32,.97]],'wine',.056)
   for(let i=0;i<3;i++)box(-2.32+i*.197,.568,s*1.171,.118,.063,.032,m.light)
 }
}

// A spare stern coupling housed between two pointed sections of the same
// split shell that encloses the ship's exhaust ports.
function engine(k){
 const {m,box,cyl,poly,flank,plan,glow}=k
 const axis=(a,b,r,mat,n=12)=>cyl([0,1.48,a],[0,1.48,b],r,mat,n)
 plinth(k,1.48,2.06,.26)
 axis(-1.84,1.29,1.06,m.joint)
 axis(-1.94,-1.52,1.14,m.hull)
 for(const z of [-1.24,-.29,.7]){
   axis(z-.18,z+.18,1.163,m.pipe)
   axis(z-.051,z+.051,1.19,m.bronze)
 }
 for(const s of sides){
   const panel=(pts,f,b,finish)=>flank(pts,f*s,b*s,finish)
   panel([[-1.71,.21],[1.28,.21],[2.04,.63],[.44,1.51],[-1.33,1.78],[-1.92,1.2]],1.41,.77,'hull')
   panel([[-1.47,.44],[1.43,.44],[1.77,.61],[.37,1.36],[-1.26,1.6],[-1.68,1.18]],1.45,1.39,'seal')
   panel([[-1.36,.59],[-.58,.59],[1.01,.84],[.27,1.23],[-1.57,1.44]],1.47,1.44,'wine')
   panel([[-1.86,1.44],[-1.66,2.12],[-.65,2.51],[1.92,2.23],[.42,1.74],[-.72,1.9]],1.22,.55,'mantle')
   panel([[-1.51,2.06],[-.65,2.37],[1.48,2.19],[.45,2.07]],1.246,1.217,'bronze')
   const pts=[[-1.67,.2],[-.82,.16],[-.96,.93],[-1.5,.78]]
   poly(pts.map(([x,y])=>[s*x*.87,y]),1.82,1.04,'mantle')
 }
 plan([[-.72,-1.84],[.72,-1.84],[.88,.43],[0,1.91],[-.88,.43]],2.78,2.36,'hull')
 plan([[-.54,-1.51],[.54,-1.51],[.6,.43],[0,1.41],[-.6,.43]],2.8,2.76,'joint')
 for(let i=0;i<5;i++)box(0,2.799,-1.29+i*.31,.9,.019,.124,m.iron)
 axis(1.12,1.64,1.18,m.mantle)
 axis(1.61,1.7,1.12,m.bronze)
 axis(1.69,1.72,1.047,m.void)
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   const radial=(r,z,w,h,d,mat,skew=0)=>box(-r*Math.sin(a),1.48+r*Math.cos(a),z,w,h,d,mat).rotateZ(a+skew)
   radial(.97,1.807,.437,.19,.23,i%3===0?m.plate:m.hull)
   if(i%3===0)radial(.97,1.929,.187,.042,.034,m.light)
   radial(.62,1.786,.18,.443,.169,m.iron,.52)
 }
 axis(1.71,1.874,.44,m.dark,8)
 axis(1.86,1.916,.352,m.bronze,8)
 axis(1.91,1.937,.26,m.seal,8)
 axis(1.929,1.947,.139,m.light,6)
 glow(0,1.48,1.975,0xff7822,1.22,.53)
}

// Tensioner with an armored overhead return, a row of winding drums
// behind the fairlead and a control vane cut like the ship's dorsal fin.
function winch(k){
 const {m,box,cyl,poly,glow}=k
 plinth(k,2.31,1.061,.34)
 const shaft=(a,b,y,z,r,mat,n=12)=>cyl([a,y,z],[b,y,z],r,mat,n)
 shaft(-1.39,1.86,1.089,-.083,.632,m.pipe)
 for(let i=0;i<16;i++){
   const x=-1.24+i*.19
   shaft(x,x+.156,1.089,-.083,.679,i%5?m.joint:m.iron)
 }
 for(const x of [-1.32,1.82]){
   shaft(x-.093,x+.093,1.089,-.083,.747,m.wine)
   shaft(x-.033,x+.033,1.089,-.083,.768,m.trim)
 }
 poly([[-2.27,.28],[-1.26,.28],[-1.51,1.69],[-1.97,3.46],[-2.27,2.47]],.89,-.98,'hull')
 poly([[-2.16,1.77],[-1.64,1.55],[-1.98,3.17],[-2.15,2.46]],.95,.87,'wine')
 poly([[-2.11,1.92],[-2.01,2.59],[-2.025,2.14]],.97,.94,'light',0)
 poly([[1.31,.23],[2.28,.25],[2.28,1.25],[1.81,1.96],[1.52,1.23]],.96,-.94,'mantle')
 poly([[1.66,.46],[2.14,.46],[2.14,1.14],[1.85,1.58]],.99,.95,'wine')
 poly([[-1.97,2.02],[-1.43,1.3],[1.41,1.72],[2.26,2.02],[-.61,2.01],[-1.34,2.27]],.96,-.79,'hull')
 poly([[-1.7,1.92],[-1.36,1.49],[.95,1.79],[-.69,1.93]],1,.95,'seal')
 for(let i=0;i<3;i++)box(-1.29+i*.216,1.737,1.014,.136,.055,.025,m.light)
 poly([[-1.44,.25],[1.66,.25],[1.91,.71],[.03,.64],[-1.58,.88]],1.03,.58,'plate')
 shaft(-1.39,1.609,.788,.791,.094,m.bronze)
 poly([[-2.18,.74],[-1.5,.56],[-1.42,1.32],[-2.18,1.68]],1.015,.77,'seal')
 for(let j=0;j<5;j++){
   const h=.45-.064*j
   box(-2.055+.118*j,.926+h/2,1.028,.058,h,.019,j<3?m.light:m.bronze)
 }
 glow(-1.82,1.142,1.056,0xff7016,1.36,.32)
}

// Short single stations carry three slotted power cassettes. The long
// taper and the recessed strip are visible even from above the deck.
function cassettes(k){
 const {m,box,flank,plan,poly}=k
 plinth(k,1.108,.76,.226)
 for(let i=-1;i<=1;i++){
   const x=i*.661,hi=i===0?1.09:.936
   flank([[-.618,.196],[.43,.196],[.708,.537],[.008,hi],[-.426,hi],[-.618,.76]],x-.289,x+.289,'joint')
   plan([[x-.23,-.54],[x+.23,-.54],[x+.25,-.13],[x,.349],[x-.25,-.13]],hi+.014,hi-.282,'mantle')
   for(const sign of sides){
     const u=x+sign*.256
     flank([[-.59,.216],[.42,.216],[.71,.594],[.184,hi-.06],[-.071,hi],[-.27,.659]],u-.047,u+.047,'hull')
   }
   poly([[x-.217,.46],[x+.217,.46],[x+.183,.713],[x,.838],[x-.183,.713]],.665,.195,i?'wine':'plate')
   poly([[x-.192,.535],[x+.192,.535],[x,.729]],.68,.655,'seal',0)
   box(x,.593,.69,.148,.045,.028,m.light)
 }
}

// Tall stations hold a paired vertical magazine. Two splayed armored
// leaves lock onto the illuminated spine, as on the pressure doors.
function magazine(k){
 const {m,box,poly,flank,glow}=k
 plinth(k,1.108,.759,.272)
 poly([[-.79,.22],[.79,.22],[.95,1.38],[.57,2.015],[-.57,2.015],[-.95,1.38]],.38,-.54,'joint')
 poly([[-.16,.264],[.16,.264],[.054,1.72],[0,1.849],[-.054,1.72]],.443,.374,'bronze')
 box(0,1.118,.446,.063,1.27,.049,m.light)
 for(const s of sides){
   const plate=(pts,f,b,mat)=>poly(pts.map(([x,y])=>[s*x,y]),f,b,mat,.009)
   plate([[.07,1.34],[.16,2.065],[.78,1.98],[1.092,1.43],[.77,.26],[.36,.22]],.532,-.62,'hull')
   plate([[.084,1.29],[.24,1.876],[1.09,1.47],[.865,.72],[.28,.343]],.599,.516,'mantle')
   plate([[.164,1.205],[.25,1.714],[.946,1.426],[.771,.833],[.307,.506]],.63,.594,'wine')
   plate([[.142,1.049],[.88,1.346],[.918,1.428],[.14,1.172]],.656,.61,'seal')
   plate([[.041,.374],[.854,.714],[.73,.271],[.11,.221]],.72,.31,'iron')
   flank([[-.59,.241],[.51,.241],[.3,1.372],[-.457,1.372]],1.047*s,.58*s,'hull')
   flank([[-.47,.449],[.37,.322],[.18,1.329],[-.38,1.329]],1.061*s,1.031*s,'joint')
   for(let i=0;i<3;i++)box(1.07*s,1.29-.141*i,-.101,.032,.053,.362,m.bronze)
 }
 glow(0,1.25,.553,0xff6f15,.913,.29)
}
