// Captain's keep. +Z faces the court. The rear flight and the projecting
// glazed cabin share the same continuous upper deck, 4.4 m above the entry.
const top=4.4, roof=7.98, front=-14.94, rail=-4.48
// Keep the flight's rise and going. Move the rear hull with the flight so
// the foot has 3.90 m to turn in and the upper landing stays 3.07 m deep.
const foot=front-3.9, head=foot-6.9, back=head-3.07, aft=back-.34
const signs=[-1,1]
const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]]
const clip=(x,z,w,d,c)=>[
 [x-w+c,z-d],[x+w-c,z-d],[x+w,z-d+c],[x+w,z+d-c],
 [x+w-c,z+d],[x-w+c,z+d],[x-w,z+d-c],[x-w,z-d+c]
]

export function captain(ctx){
 const {T,box,mesh,solid,point,flare}=ctx
 function drum(x,y,z,rt,rb,h,m,n=12){
   const o=mesh(new T.CylinderGeometry(rt,rb,h,n),m)
   o.position.set(x,y,z)
   return o
 }
 function block(x,y,z,w,h,d,m,kind='wall'){
   box(x,y,z,w,h,d,m)
   solid(x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2,kind)
 }
 function lamp(x,y,z,w){
   box(x,y,z,w+.29,.123,.47,'seal')
   box(x,y-.062,z,w+.12,.046,.3,'copper')
   box(x,y-.09,z,w,.023,.18,'light')
   box(x,y-.105,z,w-.14,.013,.072,'white')
   const halo=flare(x,y-.13,z,w*1.75,1.3,0xff7920,.38,true)
   halo.renderOrder=4
 }
 const parts={...ctx,block,drum,lamp}
 shell(parts)
 glasshouse(parts)
 briefing(parts)
 command(parts)
 quarters(parts)
 point(.6,3.28,-22,24,8.8,0xffbd85)
 point(-5.75,4.92,-22.78,14,7.95)
 point(0,6.91,-15.82,22,7.82,0xffab54)
 point(4.55,6.89,-19.32,17,8.4,0xffc794)
}

function shell({slab,box,solid,ramp,block,beam,shadow,flare,lamp,local}){
 const mid=(back+front)/2,length=front-back
 block(0,-.19,(aft+front)/2,16,.38,front-aft,'floor','deck')
 block(0,4.05,aft+.17,16,8.1,.34,'wall')
 for(const s of signs){
   block(7.78*s,3.96,(aft+front)/2,.44,8.08,front-aft,'wall')
   for(const y of [0,top]){
     // Stop both belts at the stairwell, clear of the diagonal trim.
     const bands=s<0?[[back,head],[foot,front]]:[[back,front]]
     for(const [a,b] of bands){
       box(7.54*s,y+.19,(a+b)/2,.112,.38,b-a,'seal')
       box(7.49*s,y+.36,(a+b)/2,.04,.045,b-a,'copper')
       box(7.47*s,y+3.52,(a+b)/2,.2,.32,b-a,'metal')
       box(7.36*s,y+3.36,(a+b)/2,.06,.052,b-a,'copper')
     }
     for(const z of [-17,-20.3,-23.6,-26.9]){
       box(s*7.53,y+1.83,z,.064,3,.06,'seal')
       box(s*7.48,y+3.13,z,.156,.44,.126,'metal')
     }
   }
   // Inner faces of the entrance bulkhead, visible on the way back down.
   const face=local(s*5.24,0,front,Math.PI)
   face.box(0,.18,.024,4.49,.36,.068,'seal')
   face.box(0,.36,.065,4.49,.03,.039,'copper')
   const stripe=[[-2.17,1.22],[1.43,1.22],[2.13,1.82],[2.13,2.24],[1.35,1.59],[-2.17,1.59]]
   face.poly(stripe.map(([x,y])=>[-s*x,y]),.002,.02,'wine',0)
   face.box(0,1.6,.021,.87,.94,.044,'metal')
   face.box(0,1.6,.052,.762,.818,.039,'graphite')
   for(let j=-1;j<=1;j++)face.box(j*.154,1.6,.08,.074,.291,.03,'light')
   face.flare(0,1.6,.1,1.53,1.36,0xff7618,.42)
 }
 for(const y of [0,top]){
   box(0,y+.195,back+.04,15.15,.39,.129,'seal')
   box(0,y+.389,back+.06,15.15,.036,.17,'copper')
   box(0,y+3.41,back+.16,15.15,.33,.36,'metal')
   for(let i=-3;i<=3;i++)box(i*2.14,y+1.92,back+.01,.043,3.1,.073,'seal')
   // Recessed panel joints stop at the stair cutout on the upper deck.
   for(let i=-4;i<=4;i++){
     const x=i*1.5
     if(y===top&&x<rail){
       for(const [a,b] of [[back,head],[foot,front]])box(x,y+.002,(a+b)/2,.013,.004,b-a,'seal')
     }else box(x,y+.002,mid,.013,.004,length,'seal')
   }
   for(let i=1;i<9;i++){
     const z=back+i*length/9,x=y===top&&z>head&&z<foot?rail:-7.56
     box((7.56+x)/2,y+.002,z,7.56-x,.004,.013,'seal')
   }
 }
 // Louver in the landing end panel above the last step.
 box(-5.35,top+1.96,back+.055,1.86,1.01,.119,'metal')
 box(-5.35,top+1.96,back+.121,1.75,.913,.027,'graphite')
 for(let i=-2;i<=2;i++)box(-5.35,top+1.96+i*.161,back+.14,1.6,.051,.082,'blade').rotation.x=-.49
 box(-5.35,top+1.31,back+.061,.87,.051,.046,'ember')
 // The stair opening touches the port hull. The remainder of this floor
 // is divided into strips at the exact first and last riser.
 function deck(x0,x1,z0,z1){
   slab(rect(x0,x1,z0,z1),4.09,top,'floor',0)
   solid(x0,x1,4.09,top,z0,z1,'deck')
 }
 deck(-8,8,aft,head)
 deck(rail,8,head,foot)
 deck(-8,8,foot,front)
 for(const z of [-17.25,-20.60,-23.95,-27.3]){
   const l=z<head||z>foot?-7.54:rail
   box((l+7.54)/2,4.02,z,7.54-l,.152,.38,'seal')
   box((l+7.54)/2,3.94,z,7.54-l,.04,.21,'side')
   lamp(.43,3.9,z,3.46)
 }
 for(const z of [-16.12,-19.65,-23.18,-26.71]){
   box(0,roof-.068,z,15.19,.136,.36,'seal')
   box(0,roof-.142,z,15.19,.024,.13,'metal')
   lamp(0,roof-.15,z,3.52)
 }
 lamp(-6,3.9,-17.25,1.67)
 lamp(-6,roof-.15,-26.71,1.67)
 lamp(5.8,roof-.15,-19.65,1.74)

 // A single canted stripe follows the handrail up the port bulkhead.
 const port=local(-7.45,0,foot,Math.PI/2)
 port.poly([[0,1.46],[6.9,top+1.46],[6.9,top+1.79],[0,1.79]],0,.027,'wine',.003)
 port.beam([0,1.79,.027],[6.9,top+1.79,.027],.033,.029,'copper')
 const n=22,run=(foot-head)/n,rise=top/n
 for(let i=0;i<n;i++){
   const z=foot-i*run,h=(i+1)*rise
   box(-6,h*.5,z-run*.5,3.1,h,run,'side')
   box(-6,h-.027,z-run*.5,3.084,.055,run,'metal')
   box(-6,h-.022,z-.012,3.08,.042,.031,'copper')
   if(i%4===1){
     box(-6,h-.116,z+.007,1.05,.09,.021,'seal')
     box(-6,h-.116,z+.022,.85,.04,.012,'light')
     flare(-6,h-.114,z+.034,1.62,.37,0xff7c19,.35)
   }
 }
 ramp(-7.55,rail,head,foot,top,0)
 // Solid stringer on the room side, waist-high along the upper landing.
 box(rail+.088,2.59,(head+foot)/2,.19,5.18,foot-head,'metal')
 solid(rail-.008,rail+.184,0,5.18,head,foot)
 box(rail+.085,5.18,(head+foot)/2,.239,.06,foot-head,'bronze')
 box(rail+.19,4.81,(head+foot)/2,.031,.52,foot-head-.22,'wine')
 block(-6,4.76,foot+.082,3.17,.72,.164,'metal')
 box(-6,5.14,foot+.082,3.2,.054,.21,'bronze')
 for(let i=0;i<3;i++){
   const z=foot-1.15-i*2.3
   box(rail+.191,1.99,z,.04,3.35,2.18,'seal')
   box(rail+.219,1.99,z,.035,3.26,2.07,'side')
   box(rail+.247,1.98,z,.038,.064,1.72,'copper')
   box(rail+.246,2.95,z,.038,.49,1.43,'graphite')
   for(let j=-1;j<=1;j++)box(rail+.28,2.95+j*.117,z,.052,.043,1.31,'metal')
 }
 // Keep the handrail clear of the horizontal bands around both decks.
 beam([-7.238,1.06,foot],[-7.238,5.46,head],.099,.09,'bronze')
 for(let i=0;i<4;i++){
   const t=i/3
   box(-7.406,1.03+t*top,foot+t*(head-foot),.352,.2,.126,'metal')
 }
 // Recessed marker on the exposed return, drawing the eye to the ascent.
 box(rail+.09,1.94,foot+.021,.203,.91,.043,'seal')
 for(let i=0;i<3;i++)box(rail+.09,1.72+.166*i,foot+.048,.089,.092,.021,'light')
 flare(rail+.09,1.89,foot+.09,.7,1.58,0xff8c21,.37)
 flare(-6.05,.019,foot+.54,3.22,1.36,0xff8233,.19,true)
 shadow(-6,.001,foot+.45,4.1,1.92,0,.64)
}

// Spill from the two outer panes on either side of the desk. Project it
// onto the existing floor, leaving the desk, stairwell and joints clear.
function windowLight({T,mesh,mat},nose,half){
 const spill=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{warm:{value:mat.white.color},halfSpan:{value:half}},
   vertexShader:`
     varying vec2 floorPos;
     void main(){
       floorPos=position.xy;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec2 floorPos;
     uniform vec3 warm;
     uniform float halfSpan;
     void main(){
       float d=floorPos.y+2.6;
       float x=abs(floorPos.x-.23*d);
       float edge=.035+.04*d;
       float clipSide=min(halfSpan-.105-x, x-(2.105-.157*d));
       float clipEnd=min(d-.675,4.58-d);
       float fade=smoothstep(-edge,edge,min(clipSide,clipEnd));
       fade*=smoothstep(1.94,2.34,abs(floorPos.x));
       gl_FragColor=vec4(warm,fade*(.136-.018*d));
       #include <colorspace_fragment>
     }`
 })
 const pool=mesh(new T.PlaneGeometry(12,5.2),spill)
 pool.position.set(0,top+.001,nose-2.6)
 pool.rotation.x=-Math.PI/2
 pool.castShadow=pool.receiveShadow=false
 pool.renderOrder=2
}

function glasshouse(ctx){
 const {T,box,mesh,slab,poly,solid,beam,flare}=ctx
 const nose=-13.2,apex=4.75,elbow=6.84
 const frontEdge=[[-elbow,front],[-apex,nose],[apex,nose],[elbow,front]]
 const bay=[[-7.96,front],...frontEdge,[7.96,front]]
 slab(frontEdge,top-.41,top,'floor',0)
 slab(frontEdge,top-.45,top-.35,'seal',.014)
 solid(-apex,apex,top-.4,top,front,nose,'deck')
 solid(-apex,apex,top,roof,nose-.108,nose+.086)
 const pane=new T.MeshBasicMaterial({color:0xff932f,transparent:true,opacity:.052,
  side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false})
 // Continuous glass around the corners gives a clear view of both wings.
 // Only the nose stands over the central door. The ends return to solid armour.
 for(let i=0;i<bay.length-1;i++){
   const [x,z]=bay[i],[u,v]=bay[i+1]
   const len=Math.hypot(x-u,z-v),yaw=-Math.atan2(v-z,u-x)
   const cx=(x+u)/2,cz=(z+v)/2
   const bar=(y,h,d,m,off=0)=>{
     const obj=box(cx+Math.sin(yaw)*off,y,cz+Math.cos(yaw)*off,len+.025,h,d,m)
     obj.rotation.y=yaw
   }
   bar(4.338,.78,.22,'metal')
   bar(4.724,.05,.235,'bronze')
   bar(4.541,.19,.052,'graphite',-.122)
   bar(7.38,.31,.24,'seal')
   bar(7.244,.031,.267,'copper')
   bar(7.38,.171,.044,'wine',-.137)
   if(i===0||i===bay.length-2){
     bar(5.99,2.6,.268,'wall')
     solid(Math.min(x,u),Math.max(x,u),4.36,roof,front-.14,front+.14)
     continue
   }
   if(i!==2)for(let j=0;j<6;j++){
     const ax=x+(u-x)*j/6,az=z+(v-z)*j/6
     const bx=x+(u-x)*(j+1)/6,bz=z+(v-z)*(j+1)/6
     solid(Math.min(ax,bx),Math.max(ax,bx),4.35,roof,Math.min(az,bz)-.088,Math.max(az,bz)+.1)
     solid(Math.min(ax,bx),Math.max(ax,bx),4.09,top,front,Math.max(az,bz),'deck')
   }
   const glass=mesh(new T.PlaneGeometry(len,2.55),pane)
   glass.position.set(cx,5.985,cz)
   glass.rotation.y=yaw
   glass.castShadow=glass.receiveShadow=false
   glass.userData.glazing=true
   // The amber reflection on the outside of the glass dies away toward
   // the lintel. Keep the captain's view through the panes clear.
   const sheen=flare(cx+Math.sin(yaw)*.02,5.33,cz+Math.cos(yaw)*.02,len,1.42,0xff791a,.69)
   sheen.rotation.y=yaw
   sheen.material.side=T.FrontSide
 }
 // Two raked frames leave the circular entrance on the centreline
 // unobstructed. Their pitch echoes the pressure hatch directly below.
 for(const s of signs){
   const frame=(foot,head,w,a,b,m)=>poly([[foot-w,4.71],[foot+w,4.71],[head+w,7.31],[head-w,7.31]]
      .map(([x,y])=>[s*x,y]),nose+a,nose+b,m,.006)
   frame(2,1.31,.088,-.143,.099,'seal')
   frame(2,1.31,.061,-.173,-.14,'blade')
   frame(2,1.31,.036,.098,.12,'metal')
   for(const [x,z] of [[apex,nose],[elbow,front]]){
     box(s*x,5.99,z,.181,2.6,.222,'seal').rotation.y=.346*s
     box(s*(x-.044),5.99,z-.117,.108,2.53,.055,'blade').rotation.y=.346*s
     box(s*(x+.044),5.99,z+.1,.061,2.56,.036,'metal').rotation.y=.346*s
   }
   const brace=(p,m,z)=>poly(p.map(([x,y])=>[s*x,y]),front-.194,front+z,m,.009)
   brace([[6.84,4.4],[7.56,4.4],[7.56,7.94],[6.14,7.94],[6.14,7.46],[6.84,6.76]],'metal',-.121)
   brace([[6.96,4.53],[7.41,4.53],[7.41,7.79],[6.31,7.79],[6.31,7.53],[6.96,6.88]],'graphite',-.231)
   for(let i=-1;i<=1;i++)box(s*7.18+i*.102,6.43,front-.248,.054,.154,.034,'light')
   flare(s*7.18,6.43,front-.28,1.02,.68,0xff831e,.26)
 }
 windowLight(ctx,nose,apex)
 // Projection of the armoured fascia and its inset sloping crown.
 const hull=[[-8,aft],[-8,front],...frontEdge,[8,front],[8,aft]]
 slab(hull,roof,roof+.32,'roof',.024)
 box(0,7.742,front,15.98,.524,.21,'roof')
 box(0,7.738,front-.119,12.35,.325,.062,'wine')
 box(0,7.569,front-.134,12.35,.027,.047,'copper')
 solid(-8,8,roof,roof+.4,aft,nose)
 const skirt=[[-7.1,-15.06],[-4.94,-12.91],[4.94,-12.91],[7.1,-15.06]]
 slab(skirt,7.4,7.56,'deep',.022)
 const cap=slab(skirt,7.56,8.35,'metal',0)
 const vertices=cap.geometry.attributes.position
 for(let i=0;i<vertices.count;i++){
   const f=(vertices.getZ(i)-7.56)/.79
   vertices.setXY(i,vertices.getX(i)*(1-.124*f),vertices.getY(i)-.48*f)
 }
 cap.geometry.computeVertexNormals()
 slab(skirt.map(([x,z])=>[.88*x,z-.43]),8.32,8.39,'edge',.015)
 for(const s of signs){
   const x=s*5.1
   box(s*7.21,7.51,-15.02,1.54,.082,.32,'copper')
   poly([[-1.98,8.27],[1.98,8.27],[1.28,9.65],[-1.33,9.65]],-22,-16.5,'side',.05).position.x=x
   box(x,9.21,-16.45,2.47,.35,.14,'deep')
   box(x,9.21,-16.37,1.18,.081,.054,'light')
   flare(x,9.21,-16.32,2.6,.59,0xff802a,.38)
   for(const k of [-1,0,1])box(x+k*.71,9.722,-19.25,.63,.092,4.8,'seal')
   beam([s*4.54,3.08,-14.58],[s*4.54,4.18,-13.33],.58,.48,'metal')
 }
}

// The inset chart and the desk repeat the same flight path.
function course({beam,drum},x,y,z,k){
 const nodes=[[-1.52,.43],[-.91,-.29],[.2,-.13],[1.15,.45],[1.65,.112]]
 nodes.forEach(([a,b],i)=>{
   const p=[x+k*a,y,z+k*b]
   drum(...p,.089*k,.089*k,.011,'light',8)
   drum(p[0],y+.009,p[2],.053*k,.053*k,.01,'seal',8)
   if(i){
     const [c,d]=nodes[i-1]
     beam([x+k*c,y,z+k*d],p,.014,.016*k,'light')
   }
 })
}
function briefing(ctx){
 const {box,block,poly,slab,solid,shadow,flare,drum,beam}=ctx
 const z=-22.05,x=.8
 // Bolt-down chart table, chamfered to keep both aisles open.
 for(const [w,d,a,b,m] of [
   [1.82,.84,0,.13,'graphite'],[1.52,.66,.132,.89,'console'],
   [2.33,1.14,.889,.983,'graphite'],[2.36,1.158,.982,1.022,'copper'],
   [2.33,1.137,1.023,1.071,'alloy'],[2.18,.985,1.072,1.093,'graphite']])
   slab(clip(x,z,w,d,.34),a,b,m,.009)
 solid(x-2.31,x+2.31,0,1.09,z-1.14,z+1.14,'deck')
 shadow(x,0,z,8.3,4.1,0,.99)
 shadow(x,0,z,5,3,0,.86)
 for(const s of signs){
   const plate=(w,base,h,off,m)=>poly([[x-w,base],[x+w,base],[x+w+.2,h],[x-w-.2,h]],
     z+s*(.65+off),z+s*(.67+off),m,.004)
   plate(1.02,.197,.81,0,'deep')
   plate(.973,.253,.762,.023,'wine')
   for(let i=-1;i<=1;i++)box(x+i*.14,.582,z+s*.712,.078,.154,.026,'light')
   const zz=z+s*1.827
   // Narrow metal stools with triangular supports leave the ends clear.
   for(const xx of [x-1.04,x+1.04]){
     drum(xx,.038,zz,.293,.316,.076,'graphite',8)
     drum(xx,.237,zz,.083,.137,.34,'alloy',8)
     drum(xx,.394,zz,.213,.086,.08,'copper')
     slab(clip(xx,zz,.46,.292,.075),.43,.56,'case',.018)
     box(xx,.514,zz+s*.305,.658,.021,.015,'copper')
     solid(xx-.46,xx+.46,0,.56,zz-.294,zz+.294,'deck')
     shadow(xx,.002,zz,1.92,1.57,0,.8)
   }
 }
 for(let i=-6;i<=6;i++)box(x+i*.296,1.096,z,.009,.006,1.625,'copper')
 for(let i=-3;i<=3;i++)box(x,1.096,z+i*.253,3.666,.006,.008,'copper')
 course(ctx,x,1.107,z,1.08)
 flare(x,1.124,z,4.3,1.8,0xff7512,.19,true)

 // Recessed navigation board with brass orbital tracks behind the table.
 const board=clip(x,2.03,3.23,1.31,.36)
 poly(board,back-.013,back+.141,'console',.019)
 poly(clip(x,2.03,3.06,1.17,.311),back+.136,back+.176,'graphite',.007)
 function orbit(cx,cy,r,m,start=0,end=48){
   const pos=a=>[cx+r*Math.cos(a*Math.PI/24),cy+r*Math.sin(a*Math.PI/24),back+.219]
   for(let i=start;i<end;i++)beam(pos(i),pos(i+1),.017,.015,m)
 }
 for(const r of [.29,.58,.95])orbit(x-.22,2.03,r,'copper')
 orbit(x-.22,2.03,.95,'light',2,14)
 orbit(x-.22,2.03,.59,'light',23,33)
 for(const [i,j] of [[-.16,.23],[-1.064,-.28],[.57,.54],[.23,-.13],[-.53,-.5]])
   drum(x+i,2.03+j,back+.24,.041,.041,.018,'light').rotation.x=Math.PI/2
 for(const s of signs)for(let i=0;i<9;i++){
   const w=(i%3===0?.88:.42)+.08*Math.cos(i*2)
   box(x+s*(2.4-w/2),2.76-i*.175,back+.219,w,.032,.022,i%3?'copper':'light')
 }
 block(x,.378,back+.392,5.36,.756,.76,'console','deck')
 box(x,.78,back+.45,5.48,.078,.9,'alloy')
 for(let i=-2;i<=2;i++){
   box(x+i*1.04,.396,back+.788,.991,.54,.042,'graphite')
   box(x+i*1.04,.396,back+.821,.947,.495,.041,'locker')
   box(x+i*1.04,.49,back+.868,.258,.055,.055,'bronze')
 }
 // Equipment lockers and hard bench in the right-hand service bay.
 block(7.12,1.427,z,.825,2.854,6.36,'console')
 for(let i=-2;i<=2;i++){
   const zz=z+i*1.26
   box(6.69,1.432,zz,.065,2.74,1.206,'graphite')
   box(6.64,1.43,zz,.079,2.621,1.107,'locker')
   for(let j=0;j<4;j++)box(6.592,2.35-j*.093,zz,.027,.055,.583,'deep')
   for(let j=-1;j<=1;j++)box(6.577,1.73,zz+j*.085,.044,.106,.041,'ember')
   box(6.589,1.335,zz+.336,.052,.341,.15,'graphite')
   box(6.523,1.352,zz+.336,.108,.21,.05,'bronze')
   box(6.596,.39,zz,.046,.12,.736,'console')
 }
 block(5.58,.49,z,.687,.144,3.94,'case','deck')
 for(const s of signs){
   box(5.58,.25,z+s*1.688,.537,.5,.154,'graphite')
   box(5.58,.058,z+s*1.688,.716,.116,.376,'alloy')
 }
 shadow(5.63,0,z,2.38,6.77,0,.95)
}

function command(ctx){
 const {T,box,poly,slab,solid,mesh,drum,flare,shadow,beam}=ctx
 const z=-15.26,x=0
 // Deep end pedestals support a thin central writing surface.
 for(const s of signs){
   const foot=(u,h,w,d,m)=>poly([[s*(u-.51),top+.038],[s*(u+.59),top+.038],
      [s*(u+w),top+h],[s*(u-.42),top+h]],z-d,z+d,m,.012)
   foot(1.628,.921,.326,.557,'console')
   foot(1.628,.113,.558,.582,'graphite')
   const face=[[1.204,.18],[2.121,.18],[1.915,.836],[1.284,.836]]
   for(const k of signs){
     poly(face.map(([a,b])=>[a*s,top+b]),z+k*.55,z+k*.578,'copper',.004)
     poly(face.map(([a,b])=>[(1.647+(a-1.647)*.906)*s,top+.5+(b-.5)*.902]),z+k*.578,z+k*.588,'wine',.002)
     for(let i=-1;i<=1;i++)box(s*(1.514+i*.09),top+.699,z+k*.597,.052,.111,.025,'light')
   }
 }
 slab(clip(0,z,2.048,.635,.16),top+.875,top+.971,'graphite',.012)
 slab(clip(0,z,2.012,.602,.14),top+.973,top+.994,'bronze',.002)
 slab(clip(0,z,1.987,.585,.134),top+.994,top+1.015,'console',.004)
 solid(-2.103,2.103,top,top+1.02,z-.598,z+.598,'deck')
 shadow(0,top,z,8.2,3.11,0,.95)
 // A tilted guidance display. Its little flight path echoes the plot below.
 const display=new T.Group()
 ctx.arch.add(display)
 display.position.set(.345,top+1.311,z+.005)
 display.rotation.x=-.944
 const panel=(w,h,y,m)=>{
   const q=box(0,y,0,w,.047,h,m);display.add(q)
 }
 panel(1.164,.687,0,'seal')
 panel(1.099,.63,.017,'copper')
 panel(1.058,.579,.022,new T.MeshBasicMaterial({color:0x1d121b}))
 const scope={beam:(...args)=>display.add(beam(...args)),drum:(...args)=>display.add(drum(...args))}
 course(scope,0,.058,0,.292)
 box(.345,top+1.048,z-.114,.955,.075,.263,'seal')
 flare(.345,top+1.258,z-.215,1.51,.74,0xff8c22,.142)
 // Scale interceptor in a cradle opposite the cup.
 const sx=-1.378,sz=z-.099
 slab(clip(sx,sz,.367,.217,.081),top+1.024,top+1.086,'seal',.006)
 drum(sx,top+1.164,sz,.034,.058,.179,'bronze')
 for(const s of signs){
   slab([[sx-.38,sz+.025*s],[sx-.33,sz+s*.309],[sx+.235,sz+.06*s]],top+1.263,top+1.292,'wine',.004)
   beam([sx-.414,top+1.279,sz+s*.214],[sx+.027,top+1.273,sz+s*.104],.042,.04,'edge')
 }
 const hull=mesh(new T.ConeGeometry(.109,.894,6),'copper')
 hull.rotation.z=-Math.PI/2
 hull.position.set(sx,top+1.286,sz)
 box(sx-.093,top+1.351,sz,.174,.061,.081,'seal')
 drum(1.219,top+1.132,z,.099,.08,.233,'bronze')
 drum(1.219,top+1.249,z,.089,.089,.004,'deep')
 const handle=mesh(new T.TorusGeometry(.058,.013,5,9),'copper')
 handle.position.set(1.322,top+1.162,z)
 // Hard pivot seat and a single folded, clipped back plate.
 const chairZ=z-1.376
 drum(x,top+.039,chairZ,.399,.407,.078,'seal',8)
 drum(x,top+.089,chairZ,.283,.286,.04,'bronze',8)
 drum(x,top+.312,chairZ,.106,.138,.424,'alloy')
 drum(x,top+.498,chairZ,.243,.107,.107,'copper')
 slab(clip(x,chairZ,.418,.365,.109),top+.516,top+.623,'graphite',.018)
 for(const s of signs)beam([s*.176,top+.392,chairZ],[s*.309,top+.736,chairZ-.347],.08,.091,'copper')
 const rest=poly(clip(0,0,.403,.466,.109),-.074,.048,'alloy',.018)
 rest.rotation.x=-.152;rest.position.set(x,top+1.083,chairZ-.388)
 const plate=poly(clip(0,0,.351,.395,.089),-.018,.014,'case',.008)
 plate.position.set(0,0,-.092);rest.add(plate)
 for(const s of signs)for(const k of signs){
   const bolt=drum(s*.286,k*.29,-.12,.026,.026,.03,'bronze',6)
   bolt.rotation.x=Math.PI/2
   rest.add(bolt)
 }
 solid(-.403,.403,top,top+1.563,chairZ-.498,chairZ+.322)
 shadow(x,top,chairZ,1.94,1.94,0,.91)
}

function quarters(ctx){
 const {box,solid,shadow,block,local,lamp,drum,beam,mesh,T,poly,slab,flare}=ctx
 // A narrow shipboard berth, a uniform on a brass hook and paired boots.
 // Local coordinates run along the starboard bulkhead, +Z into the cabin.
 const q=local(7.476,top,-18.44,-Math.PI/2)
 q.poly([[-1.75,.31],[1.75,.31],[1.75,2.19],[1.27,2.72],[-1.32,2.72],[-1.75,2.24]],-.06,.072,'seal')
 q.poly([[-1.66,1.66],[1.66,1.66],[1.66,2.13],[1.23,2.61],[-1.29,2.61],[-1.66,2.19]],.072,.106,'copper',.006)
 q.poly([[-1.618,1.7],[1.618,1.7],[1.618,2.12],[1.22,2.574],[-1.264,2.574],[-1.618,2.17]],.105,.116,'wine',.003)
 q.box(0,1.443,.112,1.81,.177,.105,'metal')
 q.box(0,1.437,.164,1.62,.086,.022,'light')
 q.flare(0,1.43,.197,2.82,.921,0xff7624,.5)
 for(const s of signs){
   q.beam([1.19*s,.147,.052],[1.19*s,.569,1.189],.102,.102,'alloy')
   q.box(1.19*s,.329,.102,.167,.631,.135,'console')
   q.box(1.19*s,.621,1.305,.078,.127,.036,'bronze')
 }
 q.box(0,.619,.66,2.992,.167,1.287,'console')
 q.box(0,.677,1.306,2.985,.025,.027,'copper')
 // A narrow recessed night light under the folding berth.
 q.box(0,.127,.118,2.27,.212,.156,'graphite')
 q.box(0,.149,.201,2.127,.046,.023,'light')
 q.flare(0,.15,.226,3.48,.61,0xff7820,.45)
 q.flare(0,.02,.553,3.78,1.91,0xff8828,.27,true)
 const bedding=(x,w,d,y,h,m)=>q.poly([[x-w/2,y],[x+w/2,y],[x+w/2-.023,y+h-.047],[x+w/2-.135,y+h],
    [x-w/2+.135,y+h],[x-w/2+.023,y+h-.047]],.669-d/2,.669+d/2,m,.022)
 bedding(0,2.867,1.139,.714,.126,'cloth')
 bedding(-.342,2.185,1.153,.735,.153,'console')
 bedding(1.041,.555,.908,.857,.119,'cloth')
 for(const x of [-1.08,-.986]){
   q.box(x,.897,.674,.057,.029,1.155,'cloth')
   q.box(x,.819,1.26,.057,.14,.024,'cloth')
 }
 q.box(.593,.895,.674,.113,.033,1.162,'pad')
 q.solid(-1.49,1.49,0,.873,0,1.307,'deck')
 q.shadow(0,0,.567,4.6,2.67,0,.88)
 const u=2.291
 q.box(u,2.311,.169,.087,.137,.343,'bronze')
 q.beam([u,2.36,.267],[u,2.16,.267],.025,.025,'bronze')
 function coat(p,a,b,m){q.poly(p.map(([x,y])=>[u+x,y]),a,b,m,.008)}
 coat([[-.211,1.978],[.211,1.978],[.146,2.208],[-.146,2.208]],.148,.351,'graphite')
 coat([[-.272,1.038],[.272,1.038],[.32,2.044],[.13,2.153],[-.13,2.153],[-.32,2.044]],.125,.349,'console')
 for(const s of signs){
   coat([[s*.225,1.828],[s*.271,2.067],[s*.377,1.99],[s*.436,1.623],[s*.417,1.151],[s*.295,1.151],[s*.285,1.566]],.132,.318,'console')
   coat([[s*.062,1.983],[s*.166,2.106],[s*.12,2.191],[s*.015,2.047]],.337,.37,'wine')
   q.box(u+s*.169,1.693,.354,.167,.041,.018,'graphite')
   for(let i=0;i<3;i++)q.box(u+s*.354,1.24+i*.045,.325,.122,.018,.018,'bronze')
   q.box(u+s*.146,.294,.247,.228,.583,.217,'graphite')
   q.box(u+s*.146,.121,.384,.221,.191,.453,'graphite')
   q.box(u+s*.146,.545,.247,.239,.038,.237,'copper')
   q.box(u+s*.146,.047,.388,.239,.071,.465,'deep')
   q.box(u+s*.146,.263,.362,.219,.05,.045,'seal')
 }
 q.box(u,1.55,.358,.016,.913,.019,'metal')
 q.box(u,1.142,.372,.62,.113,.04,'deep')
 q.box(u,1.142,.399,.118,.083,.023,'bronze')
 q.solid(u-.442,u+.433,0,2.4,0,.46)
 q.shadow(u,0,.212,1.43,1.33,0,.87)

 // Partition the wash station from the bunk with a chamfered return.
 poly([[4.8,top],[7.56,top],[7.56,roof],[4.26,roof],[4.26,top+2.91]],-20.98,-20.7,'wall')
 beam([4.81,top,-20.69],[4.26,top+2.91,-20.69],.092,.098,'metal')
 beam([4.81,top,-20.62],[4.26,top+2.91,-20.62],.032,.028,'copper')
 poly([[4.57,top+2.73],[7.56,top+2.73],[7.56,roof-.25],[4.57,roof-.25]],-20.702,-20.642,'graphite',.009)
 for(let i=-1;i<=1;i++)box(4.935+i*.128,roof-.556,-20.626,.078,.219,.031,'light')
 solid(4.33,7.56,top,roof,-20.98,-20.7)
 lamp(5.89,roof-.16,back+1.4,1.97)
 // A shallow wall cabinet keeps the wet area and floor clear.
 const service=local(7.47,top,-25.25,-Math.PI/2)
 service.box(0,1.74,.064,2.25,1.38,.18,'graphite')
 for(const s of signs){
   service.box(.55*s,1.74,.171,1.066,1.282,.06,'locker')
   service.box(.107*s,1.61,.22,.057,.311,.046,'bronze')
   for(let i=0;i<3;i++)service.box(.55*s,2.24-i*.07,.208,.48,.024,.02,'console')
 }
 service.solid(-1.125,1.125,1.05,2.43,0,.24)
 block(5.75,top+.405,back+.56,3.08,.81,.96,'console','deck')
 box(5.75,top+.834,back+.618,3.14,.091,1.092,'alloy')
 for(const s of signs){
   box(5.75+s*.744,top+.421,back+1.065,1.4,.697,.033,'graphite')
   box(5.75+s*.744,top+.421,back+1.095,1.33,.632,.03,'locker')
   box(5.75+s*.744,top+.583,back+1.135,.317,.049,.046,'bronze')
 }
 const basin=mesh(new T.CylinderGeometry(.36,.223,.19,16,1,true),'bronze')
 basin.position.set(5.75,top+.97,back+.69)
 drum(5.75,top+.977,back+.69,.288,.273,.02,'deep',16)
 beam([5.75,top+.86,back+.273],[5.75,top+1.344,back+.273],.063,.063,'bronze')
 beam([5.75,top+1.344,back+.273],[5.75,top+1.344,back+.573],.063,.063,'bronze')
 box(5.75,top+2.08,back+.132,1.64,1.72,.156,'graphite')
 box(5.75,top+2.08,back+.225,1.452,1.576,.038,'alloy')
 for(const s of signs)box(5.75+.771*s,top+2.084,back+.213,.041,1.59,.068,'light')
 flare(5.75,top+2.18,back+.298,3.284,2,0xffa455,.108)
 shadow(5.75,top,back+.906,4.99,2,0,.91)
 // Locking sea chest against the rear ribs. Brass straps follow the lid.
 const cx=2.14,cz=back+.77
 slab(clip(cx,cz,1.109,.457,.087),top+.023,top+.562,'case',.02)
 solid(cx-1.109,cx+1.109,top,top+.714,cz-.46,cz+.46,'deck')
 slab(clip(cx,cz,1.13,.473,.086),top+.56,top+.62,'graphite',.008)
 slab(clip(cx,cz,1.121,.463,.089),top+.618,top+.706,'console',.014)
 shadow(cx,top,cz,4.386,2.31,0,.97)
 for(const s of signs){
   const xx=cx+s*.869
   box(xx,top+.717,cz,.128,.025,.937,'copper')
   for(const k of signs){
     box(xx,top+.365,cz+k*.467,.128,.702,.035,'copper')
     box(xx,top+.541,cz+k*.487,.202,.172,.035,'bronze')
     box(xx,top+.51,cz+k*.51,.072,.133,.026,'seal')
   }
 }
 // Panels on the unbroken wall behind the command officer.
 for(let i=-1;i<=1;i++){
   const x=1.085*i
   box(x,top+1.828,back+.091,1.048,2.683,.132,'metal')
   box(x,top+1.828,back+.169,.976,2.507,.086,'console')
   box(x,top+1.853,back+.216,.192,.929,.047,'copper')
   box(x,top+1.854,back+.252,.073,.796,.038,'light')
 }
}
