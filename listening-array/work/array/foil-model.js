import * as T from 'three'
import {batch,patina} from './hover-model.js'

// The same saddle frame as Rose's field bike. Metres, Y up, +Z forward.
// Both floats and the central keel stay in the water at speed.
const sides=[-1,1],{PI,cos,sin}=Math
const tar=0x181d24,rubber=0x30282a,iron=0x434347,steel=0x817973,bright=0xc1b299
const marine=0x346361,teal=0x427b75,bone=0xffebc6,cream=0xe1c49c
const oxide=0x9d4020,orange=0xf77325,peel=0xffa34a,brass=0xd9a468
const leather=0x894932,welt=0x492c26
export const exhaustPort=new T.Vector3(.218,.793,-1.223)

// The colour breaks are cut into the skins. No second surface over the
// paint, even at the narrow diagonal stripe crossing the deck.
function float(frame,lights,s){
 const {face,join}=frame
 const x=s*.79
 let seed=733+s
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 // station, half breadth, deck, chine and keel
 const sections=[
   [.54,.13,.64,.49,.435],[.72,.211,.718,.477,.377],
   [.9,.235,.758,.481,.357],[1.26,.244,.755,.476,.358],
   [1.72,.222,.72,.467,.368],[1.93,.202,.69,.466,.38],
   [2.35,.135,.611,.458,.408],[2.365,.139,.615,.458,.409],
   [2.446,.12,.593,.457,.414],[2.545,.086,.502,.455,.422]
 ]
 for(const side of sides){
   const rings=sections.map(([z,w,top,low,k],i)=>{
     const at=(u,y,dz=0)=>[x+side*u*w,y,z+dz]
     const sweep=i===3?.21:i===4?.16:0
     const peak=top-(i===3?.014:i===4?.023:0)
     return [at(0,peak,sweep),at(.55,peak-.018,sweep),at(.97,top-(top-low)*.395),
       at(1,low),at(.82,k+.016),at(.24,k),at(0,k)]
   })
   rings.slice(1).forEach((b,i)=>{
     const a=rings[i],cap=i>=6
     const colors=cap?[peel,orange,0xe35c22,iron,tar,tar]:
       [i===3?teal:bone,i===3?0x396e69:cream,i===5?tar:marine,0x243339,tar,tar]
     if(i===6)colors.fill(rubber)
     join(a,b,n=>colors[n],false)
     // A bright worn edge, with flaked enamel exposing the primer.
     if(i>0&&i!==6){
       const lip=([u,y,z])=>[u+.002*side,y+.004,z]
       face([a[2],b[2],lip(b[2]),lip(a[2])],cap?peel:cream)
       if(i<5){
         const chip=(t,h)=>a[2].map((q,j)=>q+t*(b[2][j]-q)+[.003*side,-h,0][j])
         for(let k=0;k<9;k++){
           const t=rand()*.89,w=.012+rand()*.085,h=.004+rand()**3*.031
           face([chip(t,0),chip(t+w,0),chip(t+w*.7,h),chip(t+w*.38,h*.62)],k%3?cream:steel)
         }
       }
     }
   })
   for(const [index,c] of [[0,iron],[9,orange]]){
     const ring=rings[index]
     face(ring.slice(0,4).concat([[x,ring[3][1],ring[3][2]]]),c)
     face(ring.slice(3).concat([[x,ring[3][1],ring[3][2]]]),tar)
   }
   bowLights(frame,lights,side,rings[5],rings[6])
 }
}

// Project the three raked running lights onto each tapered cheek.
function bowLights(frame,lights,s,a,b){
 function lens(u,v,out){
   const along=(p,q)=>T.MathUtils.lerp(p,q,u)
   return a[3].map((_,i)=>T.MathUtils.lerp(along(a[3][i],b[3][i]),along(a[2][i],b[2][i]),v)+(i===0?s*out:0))
 }
 const bar=(u,d,lo,hi,h)=>[lens(u,lo,h),lens(u+d,lo,h),lens(u+d-.08,hi,h),lens(u-.08,hi,h)]
 const border=bar(.13,.85,.055,.94,.007)
 frame.face(border,iron)
 frame.face(bar(.155,.795,.095,.89,.009),rubber)
 for(let j=0;j<3;j++){
   const u=.204+j*.248
   lights.face(bar(u,.196,.19,.787,.012),0xffae35)
   lights.face(bar(u+.016,.164,.265,.73,.013),0xffedac)
 }
}

// A continuous wire coil wound around the ram, between two end stops.
function damper({pipe},a,b){
 const high=new T.Vector3(...a),low=new T.Vector3(...b),axis=low.clone().sub(high).normalize()
 const u=axis.clone().cross(new T.Vector3(0,0,1)).normalize(),v=axis.clone().cross(u)
 const p=t=>high.clone().lerp(low,t)
 const core=(start,end,r,c)=>pipe([p(start).toArray(),p(end).toArray()],r,c,10)
 core(0,1,.034,bright);core(.12,.67,.054,rubber)
 for(const i of [0,.78]){
   core(i,i+.21,.066,steel);core(i+.077,i+.136,.074,iron)
 }
 const coil=[]
 for(let i=0;i<=60;i++){
   const a=i*PI/6
   coil.push(p(.162+.591*i/60).addScaledVector(u,.069*cos(a)).addScaledVector(v,.069*sin(a)).toArray())
 }
 pipe(coil,.0165,orange,6)
}

function frameRails(frame){
 const {pipe,plate,box}=frame
 const bar=(path,r,c,n=8)=>pipe(path,r,c,n)
 // Narrow central keel, with daylight between the motor, rails and arms.
 plate(-.165,.33,[[-1.2,.61],[-1.09,.409],[-.74,.36],[.365,.37],[.59,.56],
   [.43,.685],[.29,.76],[-.4,.73],[-.67,.618]],tar)
 plate(-.146,.292,[[-.98,.943],[.26,.935],[.58,1.022],[.62,.87],[.24,.776],
   [-.48,.766],[-.95,.82]],rubber)
 for(const s of sides){
   const p=(x,y,z)=>[s*x,y,z]
   const tube=(path,r=.034,c=steel)=>bar(path.map(q=>p(...q)),r,c)
   tube([[.085,1.015,.63],[.37,1.017,.597],[.668,.985,.568],[.813,.916,.566],
      [.893,.67,.567],[.85,.522,.654]],.051)
   tube([[.158,.47,.436],[.385,.494,.45],[.66,.492,.567],[.883,.537,.636]],.042,iron)
   tube([[.38,.506,.47],[.652,.98,.572]],.032)
   tube([[.226,1.015,.62],[.542,.505,.514]],.033,iron)
   tube([[.155,.498,.219],[.351,.492,.28],[.717,.496,.654]],.032)
   tube([[.132,.89,.345],[.333,.997,.609]],.04,steel)
   damper(frame,p(.651,.969,.599),p(.771,.653,.953))
   tube([[.646,.953,.585],[.646,1.003,.616]],.086,iron)
   tube([[.646,.993,.614],[.646,1.025,.637]],.052,bright)
   tube([[.646,1.021,.634],[.646,1.036,.642]],.032,rubber)
   // Loop under the boot, triangulate the rear cage around the fuel tank.
   tube([[.283,.509,.38],[.373,.538,.281],[.385,.538,-.114],[.37,.589,-.236],
     [.358,.611,-1.172],[.351,.686,-1.267],[.335,.857,-1.191],[.302,.937,-1.063],
     [.233,.957,-.586],[.183,.909,-.374],[.166,.604,-.178]],.036)
   tube([[.254,.59,-.202],[.166,.91,.188],[.136,.971,.597]],.035,iron)
   tube([[.346,.616,-1.164],[.169,.441,-.975],[.162,.606,-.628]],.03,iron)
   tube([[.239,.945,-.572],[.349,.608,-.383]],.022)
   box(.326*s,.553,.115,.16,.04,.487,iron)
   for(let i=0;i<9;i++)box(.332*s,.578,-.085+.052*i,.151,.015,.029,rubber)
 }
 for(const [y,z] of [[.616,-1.176],[.662,-1.237],[.932,-1.065],[1.012,.632]])
   bar([[-.338,y,z],[.338,y,z]],.035,steel)
 bar([[-.18,.954,-.856],[-.18,1.101,-.926],[-.145,1.144,-.94],[.145,1.144,-.94],
    [.18,1.101,-.926],[.18,.954,-.856]],.022,steel)
 // Tuck the pump intake into the keel, leaving the nozzle free to turn.
 plate(-.115,.23,[[-1.038,.45],[-.56,.405],[-.766,.264],[-1.002,.264]],0x243339)
}

function saddle(frame){
 const {join,face,pipe}=frame,edges=[[],[]]
 let prev
 for(const [z,w,y] of [[-.994,.129,1.01],[-.897,.17,1.078],[-.59,.188,1.081],
   [-.335,.185,1.06],[-.116,.166,1.024],[.065,.15,1.01],[.219,.129,1.035],
   [.39,.123,1.094],[.486,.112,1.074]]){
   const row=[[-w,.92,z],[-w,y-.045,z],[-.81*w,y-.011,z],[0,y,z],
     [.81*w,y-.011,z],[w,y-.045,z],[w,.92,z]]
   if(prev)join(prev,row,i=>[welt,0x633925,leather,leather,0x633925,welt,tar][i])
   if(!prev||z===.486)face(row,welt)
   edges[0].push(row[1]);edges[1].push(row[5]);prev=row
 }
 for(const seam of edges)pipe(seam,.007,0xbe7950,5)
 for(const z of [-.757,-.572,-.391]){
   const y=z>-.5?1.065:1.081
   pipe([[-.185,.95,z],[-.185,y-.043,z],[-.148,y-.009,z],[0,y,z],
      [.148,y-.009,z],[.185,y-.043,z],[.185,.95,z]],.006,welt,5)
 }
}

function engine({pipe,turn,box}){
 for(const s of sides){
   // Twin short canisters inside the tubular cage. The cooling lines
   // loop down into the keel, keeping the grip and the running boards clear.
   const p=(x,y,z)=>[s*x,y,z]
   const tank=(x,z,y)=>p(.235+x,.776+y,z)
   // Roll each exhaust lip back into a recessed, soot-dark bore. Pull
   // the outlets slightly inboard to clear the cage uprights.
   const end=(x,z,y)=>z<=-1.13?p(exhaustPort.x+x,exhaustPort.y+y,z):tank(x,z,y)
   turn(end,[[-1.13,.001,0x0c0e11],[-1.13,.054,tar],[exhaustPort.z,.061,bright],
     [exhaustPort.z,.076,steel],[-1.213,.083,iron],[-1.188,.083,steel],
     [-1.182,.075,iron],[-1.146,.075,steel],[-1.13,.095,steel],[-1.08,.138,iron],
     [-1.045,.145,orange],[-.53,.145,oxide],[-.5,.142,orange],[-.464,.112,iron],
     [-.455,.084,steel],[-.454,.001]],16)
   for(const z of [-.985,-.616]){
     turn(tank,[[z-.026,.144,steel],[z-.019,.152,welt],[z+.019,.152,steel],[z+.026,.144]],16)
     box(.388*s,.778,z,.018,.053,.068,brass)
     box(.399*s,.778,z,.01,.022,.035,iron)
   }
   pipe([p(.235,.78,-.46),p(.255,.778,-.391),p(.287,.75,-.35),
     p(.292,.706,-.329),p(.292,.612,-.329),p(.191,.544,-.33)],.048,steel,10)
   pipe([p(.291,.658,-.33),p(.291,.69,-.33)],.056,rubber)
 }
 box(0,.783,-1.117,.215,.254,.163,tar)
 for(let i=0;i<5;i++)box(0,.705+.038*i,-1.206,.173,.017,.025,steel)
}

function helm({pipe,box,turn},lights){
 pipe([[0,.929,.63],[0,1.196,.626]],.074,iron,12)
 pipe([[0,1.086,.626],[0,1.128,.626]],.087,brass,12)
 box(0,1.185,.626,.209,.09,.146,steel)
 box(0,1.192,.55,.161,.065,.019,tar)
 for(let i=0;i<6;i++)lights.box(.05-i*.02,1.193,.538,.014,.021,.009,i<4?0x83ebcc:0xffc34a)
 for(const s of sides){
   const p=(x,y,z)=>[s*x,y,z]
   // Centre of each grip matches the field bike's two-hand IK targets.
   pipe([p(.04,1.186,.631),p(.147,1.192,.644),p(.182,1.224,.652),
     p(.24,1.332,.65),p(.286,1.36,.64),p(.513,1.36,.64)],.029,brass,10)
   const grip=(x,t,y,z)=>p(t,1.36+y,.64+x)
   pipe([p(.312,1.36,.64),p(.538,1.36,.64)],.036,rubber,10)
   pipe([p(.3,1.36,.64),p(.353,1.36,.64)],.048,iron,10)
   for(let i=0;i<7;i++){
     const u=.362+i*.027
     turn(grip,[[u,.039,i===6?steel:tar],[u+.01,.039]],8)
   }
   pipe([p(.332,1.349,.664),p(.368,1.307,.72),p(.5,1.308,.736)],.012,bright)
   pipe([p(.329,1.349,.664),p(.23,1.298,.722),p(.14,1.106,.741),p(.083,1.013,.68)],.01,tar,6)
 }
}

export function makeFoilModel(){
 const root=new T.Group(),frame=batch(),lights=batch(),nozzle=batch(),jets=batch()
 root.name='Kestrel'
 const metal=new T.MeshLambertMaterial({vertexColors:true,map:patina(),side:T.DoubleSide})
 const glow=()=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 for(const s of sides)float(frame,lights,s)
 frameRails(frame);engine(frame);saddle(frame);helm(frame,lights)
 frame.mesh(root,'Kestrel frame and hulls',metal)
 lights.mesh(root,'Bow lights and instruments',glow())
 // The submerged steering nozzle pivots about its intake. Its jet is
 // deflected opposite the desired stern motion when cornering.
 const axis=(x,z,y)=>[x,y,z]
 nozzle.turn(axis,[[.166,.003,iron],[.106,.062,steel],[.04,.087,marine],[-.062,.09,
   orange],[-.098,.092,iron],[-.135,.092,steel],[-.135,.071,tar],[-.076,.063]],12)
 jets.turn(axis,[[-.079,.063,0x55efff],[-.079,.001]],12)
 const rudder=nozzle.mesh(root,'Steering jet',metal)
 rudder.position.set(0,.305,-1.074)
 const jet=jets.mesh(rudder,'Jet core',glow())
 function update(b){
   rudder.rotation.y=.4*b.steer
   jet.material.color.setScalar(.085+.037*Math.abs(b.speed)+b.flare)
 }
 return {root,update}
}
