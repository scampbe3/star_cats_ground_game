import * as T from 'three'
import {toolkit} from '../crosscut/kit.js'
import {weatherTexture} from '../coast-air.js'

// Positions at the top stop. All four moving assemblies share the shaft axis.
export const pointY=-15.25
export const shoulderY=-3.14
// Flat upper face of the forging, including the four clipped corners.
export const crown={y:shoulderY+.15,x:2.71,z:1.54,cut:.33}
const period=6.2, impact=2.5

// The outer sleeve starts first, but all stages reach full travel at impact.
// Pressure holds the tool in the cut briefly before the inner stage draws back.
function extension(t,i){
 if(t<impact){
   const start=1.1+i*.085
   const u=Math.max(0,(t-start)/(impact-start))
   return u*u*(1.68-.68*u)
 }
 const elapsed=t-impact
 const lift=.6+(3-i)*.14
 const u=T.MathUtils.smoothstep(elapsed,lift,lift+2.44)
 const recoil=.022*Math.exp(-elapsed*9)*Math.sin(elapsed*19)
 return (1-u)*(1-recoil)
}

function strikeSound(audio){
 if(!audio?.ctx||audio.paused||audio.muted)return
 const t=audio.ctx.currentTime,b=audio.fx
 audio.note(b,t,'triangle',132,42,.49,.17)
 audio.note(b,t+.014,'sine',83,34,.93,.18)
 audio.hiss(b,t,1440,165,.44,.16)
 audio.hiss(b,t+.085,425,115,.79,.095)
}

// Recessed copper wear and the vertical reflection of the high window on the moving sleeves.
function pressMetal(color, weather, smooth=false, hot=0) {
 const m=new T.MeshPhongMaterial({color,specular:smooth?0x755341:0x574745,shininess:smooth?64:38,flatShading:!smooth,side:T.DoubleSide})
 m.customProgramCacheKey=()=>smooth?'pressTurned':'pressCast'
 m.onBeforeCompile=s=>{
  s.uniforms.pressMap={value:weather}
  s.uniforms.heat={value:hot}
  s.uniforms.tipY={value:pointY}
  // Rest-space coordinates keep the patina and hot point on the moving metal.
  s.vertexShader='varying vec3 pressPos;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npressPos=position;')
  s.fragmentShader=(smooth?'#define PRESSTURNED\n':'')+'varying vec3 pressPos; uniform sampler2D pressMap; uniform float heat; uniform float tipY;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=vec2(pressPos.x+.63*pressPos.z,pressPos.y-.24*pressPos.z);
   vec3 w=texture2D(pressMap,p*vec2(.39,.12)).rgb;
   vec3 e=texture2D(pressMap,p*vec2(.91,.68)).rgb;
   float freckle=smoothstep(.545,.632,w.r*.75+w.g*.15+e.g*.1);
   diffuseColor.rgb*=.68+.49*w.r+.25*(w.g-.32)+.3*(e.g-.55);
   diffuseColor.rgb+=vec3(.015,.008,.004)*freckle;
  `).replace('#include <opaque_fragment>',`
   vec3 pressView=normalize(vViewPosition);
   float f=pow(1.-abs(dot(normal,pressView)),3.);
   outgoingLight+=vec3(.112,.061,.029)*f+.115*diffuseColor.rgb;
   #ifdef PRESSTURNED
    vec3 line=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));
    float a=dot(normal, normalize(cross(line,pressView)))+.033*(w.r-.5);
    float rim=exp(-abs(a+.91)*29.)+.54*exp(-abs(a-.86)*34.);
    float gleam=exp(-abs(a-.12)*10.)+.47*exp(-abs(a+.47)*18.);
    float shaft=1.-abs(dot(line,normal));
    outgoingLight+=shaft*(.83+.64*(w.r-.46)+.38*(e.g-.5))*(
      vec3(.57,.225,.096)*(gleam+rim)+vec3(.035,.027,.04)*exp(-abs(a+.52)*4.));
   #endif
   float h=exp(-max(pressPos.y-tipY-.02,0.)*2.25);
   outgoingLight+=vec3(1.,.49,.105)*h*heat;
   #include <opaque_fragment>
  `)
 }
 return m
}
export function hammer(parent,mat,bedY){
 const root=new T.Group()
 root.name='Seam Hammer'
 parent.add(root)
 let kit=toolkit(root,mat)
 let seed=195301
 const weather=weatherTexture(()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const steel=pressMetal(0x564750,weather,true)
 const sleeve=pressMetal(0x443840,weather,true)
 const bevel=pressMetal(0x9c684c,weather,false,1.25)
 const chisel=pressMetal(0x48414b,weather,false,1.32)
 const cheek=pressMetal(0x443640,weather,false,.84)
 const red=pressMetal(0x641622,weather,false,.91)
 const top=pressMetal(0x79605e,weather)
 const dark=pressMetal(0x211b26,weather)
 function lathe(y1,y2,r1,r2,m){
  return kit.mesh(new T.CylinderGeometry(r1,r2,y1-y2,80).translate(0,(y1+y2)/2,0),m)
 }
 // Section coordinates, clockwise as viewed from above, keeping chamfers aligned.
 function ring(y,w,d,b){
  return [[-w+b,d],[w-b,d],[w,d-b],[w,-d+b],[w-b,-d],[-w+b,-d],[-w,-d+b],[-w,d-b]].map(([x,z])=>[x,y,z])
 }
 function band(a,b,front,cut=front,side=front,cap=false) {
  const v=[],g=new T.BufferGeometry()
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    v.push(...a[i],...b[i],...a[j],...b[i],...b[j],...a[j])
    g.addGroup(i*6,6,i%2?1:i%4===2?2:0)
  }
  if(cap){
    for(let i=1;i<7;i++) v.push(...a[0],...a[i],...a[i+1],...b[0],...b[i+1],...b[i])
    g.addGroup(48,36,3)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.computeVertexNormals()
  return kit.mesh(g,[front,cut,side,top].map(m=>typeof m==='string'?mat[m]:m))
 }
 // Splayed ceiling socket, canted covers and service telltales.
 const lip=ring(6.8,3.19,2.67,.56), foot=ring(6.94,3.34,2.82,.61),head=ring(9.95,4.65,4.13,.61)
 band(head,foot,mat.wall,mat.metal,mat.wall,true)
 band(foot,lip,bevel,top,top,true)
 lathe(6.85,6.58,2.6,2.44,mat.seal)
 lathe(6.59,6.52,2.44,2.36,bevel)
 lathe(6.52,6.39,2.36,2.36,sleeve)
 for(let n=0;n<4;n++){
  const cover=new T.Group()
  root.add(cover)
  cover.rotation.y=n*Math.PI/2
  const p=new T.Group()
  cover.add(p)
  p.position.set(0,6.92,n%2===0?2.81:3.33)
  p.rotation.x=Math.atan(1.31/3.01)
  const t=toolkit(p,mat)
  const bank=(w,y0,y1,flare,z,m)=>t.poly([[-w,y0],[w,y0],[w+flare,y1],[-w-flare,y1]],z-.055,z,m,.017)
  bank(2.03,.38,3.28,.87,.065,mat.seal)
  bank(1.94,.49,3.25,.75,.18,mat.blade)
  bank(1.43,.83,2.79,.64,.215,mat.deep)
  bank(1.31,.97,2.67,.58,.24,n%2?mat.metal:mat.wine)
  bank(.58,.57,1.14,.12,.31,mat.seal)
  for(let j=-1;j<=1;j++) {
    const light=t.mesh(new T.BoxGeometry(.202,.25,.045),'light')
    light.position.set(j*.324,.85,.337)
  }
  t.flare(0,.86,.37,1.92,.82,0xff670a,.34)
 }
 // The hidden length of each rigid sleeve stays inside its parent, with
 // enough overlap to keep the seals engaged even at the bottom of the stroke.
 const stages=[[6.46,3.62,2.05],[3.62,1.23,1.82],[1.23,-.99,1.58],[-.99,shoulderY+.3,1.325]]
 const travel=(pointY-bedY+.35)/stages.length
 const pistons=stages.map(([a,b,r],i)=>{
  const body=new T.Group()
  body.name='Plunger '+(i+1)
  kit=toolkit(body,mat)
  lathe(a+travel+.28,b+.084,r,r,i%2?sleeve:steel)
  lathe(b+.085,b+.041,r,r-.035,bevel)
  lathe(b+.04,b,r-.035,r-.085,sleeve)
  if(i<3)lathe(b,b-.067,r-.105,r-.161,mat.seal)
  return {body,base:b,radius:r}
 })
 const tool=pistons[pistons.length-1].body
 lathe(shoulderY+.62,shoulderY+.5,1.36,1.61,bevel)
 lathe(shoulderY+.5,shoulderY+.23,1.61,1.61,steel)
 lathe(shoulderY+.23,shoulderY+.12,1.61,1.72,dark)
 // Tapered octagonal forged head. Gold catches on silhouette break lines.
 const a=ring(crown.y,crown.x,crown.z,crown.cut),b=ring(shoulderY,2.90,1.72,.405)
 const c=ring(pointY+.08,.245,.236,.081),d=ring(pointY,.19,.19,.06)
 const taper=shoulderY-pointY-.08
 const length=Math.hypot(taper,1.72-.236)
 band(a,b,top,bevel,top,true)
 band(b,c,chisel,top,cheek)
 band(c,d,mat.light,mat.white,mat.white,true)
 for(const i of [0,1,4,5])kit.beam(b[i],c[i],.053,.053,mat.bronze)
 for(const i of [0,4]){
  const turn=new T.Group(),panel=new T.Group()
  tool.add(turn);turn.add(panel)
  turn.rotation.y=i?Math.PI:0
  panel.position.set(0,shoulderY,1.72)
  panel.rotation.x=Math.atan((1.72-.236)/taper)
  const t=toolkit(panel,mat)
  t.poly([[-1.62,-length*.27],[1.62,-length*.27],[.037,-length+.045],[-.037,-length+.045]],-.017,.027,dark,.009)
  t.poly([[-1.565,-length*.27],[1.565,-length*.27],[0,-length+.095]],.027,.056,red,.008)
  const shield=[[-2.45,.004],[2.45,.004],[1.66,-length*.315],[0,-length*.475],[-1.66,-length*.315]]
  t.poly(shield,-.03,.099,dark,.017)
  t.poly(shield.map(([x,y])=>[x*.977,y*.981]),.09,.161,chisel,.024)
  const strip=[[-.77,.37],[.77,.37],[.29,-length*.416],[0,-length*.459],[-.29,-length*.416]]
  t.poly(strip,.115,.185,dark,.011)
  t.poly(strip.map(([x,y])=>[x*.928,y*.993]),.176,.241,chisel,.02)
  t.poly([[-.77,.37],[.77,.37],[.83,.55],[-.83,.55]],-.39,.215,top,.021)
  for(let j=0;j<6;j++){
    const y=-.3-j*length*.052,w=.361-j*.019
    const lens=(h,half,z0,z1,m)=>t.poly([[-half,y+h],[half,y+h],[half-.02,y-h],[-half+.02,y-h]],z0,z1,m,.008)
    lens(.157,w+.065,.23,.27,bevel)
    lens(.142,w+.043,.257,.301,dark)
    lens(.066,w-.044,.299,.311,mat.light)
    lens(.025,w-.071,.311,.319,mat.white)
    t.flare(0,y,.33,1.37,.77,0xff6a04,.58)
  }
  t.flare(0,-length,.082,2.05,1.71,0xff8925,.69)
 }
 let lastHit=-1
 function advance(time,audio,updateOre){
  const t=time%period
  let drop=0
  for(let i=0;i<pistons.length;i++){
    drop+=travel*extension(t,i)
    pistons[i].body.position.y=-drop
  }
  const hit=Math.floor((time-impact)/period)
  if(hit>lastHit)strikeSound(audio)
  lastHit=hit
  updateOre(time,pointY-drop,hit<0?-1:time-impact-hit*period)
 }
 return {pistons,tool,advance}
}
