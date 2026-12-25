import * as T from 'three'
import {bladeCatch} from './vex-weapons.js'
import {volleyBeats,volleyTime,rapidStart,rapidInterval,rapidCount,rapidTime} from './vex-ranged.js'

const {PI,sin,cos,max,min,hypot}=Math, full=2*PI
const V=(...v)=>new T.Vector3(...v)
const q=(x,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const smooth=(a,b,u)=>T.MathUtils.smoothstep(u,a,b)
const mix=(a,b,w)=>a+(b-a)*w
const blend=(a,b,w)=>a.map((v,i)=>mix(v,b[i],w))
const windowAt=(t,start,peak,hold,end)=>smooth(start,peak,t)*(1-smooth(hold,end,t))
// Share the blade-crossing curve with the live guard check.
export const guardWeight=u=>windowAt(u,0,.124,.858,1)
const raiseCross=u=>smooth(0,.137,u)
const openCross=u=>smooth(.182,.32,u)
export const dashGuardWeight=u=>raiseCross(u)*(1-openCross(u))

// Body keys are turn, lean, compression, bank, weight shift, leading foot.
// Each wrist then specifies outward/up/forward from its shoulder followed
// by blade azimuth and elevation. Opposite hands use mirrored azimuths.
const frame=(turn,lean,dip,bank,x,lead,right,left)=>[turn,lean,dip,bank,x,lead,...right,...left]
const ready=frame(.51,.105,.112,-.072,-.046,-.76,
 [.116,-.235,.314,.67,-.36],[.155,-.31,.052,1.84,-.18])
const run=frame(.065,.071,.018,0,0,0,
 [.131,-.316,-.125,2.54,-.315],[.149,-.352,-.086,2.45,-.34])
const chase=frame(.01,.157,.043,0,0,0,
 [.183,-.357,-.126,2.67,-.401],[.178,-.359,-.129,2.64,-.392])
const brace=frame(.14,.18,.162,-.02,.016,-.61,
 [.048,-.221,.355,-.65,.92],[.06,-.205,.283,-.69,.86])
const cast=frame(-.64,.34,.24,.16,.092,1,
 [.226,-.19,-.125,2.07,.39],[.11,-.203,.327,.38,-.195])
const thrust=frame(.92,.39,.23,-.161,-.083,-1,
 [-.049,-.129,.439,-.1,-.119],[.278,-.212,-.176,2.16,.136])
const twin=frame(.05,.56,.317,.028,0,-.73,
 [-.072,-.326,.292,-.05,-.684],[-.038,-.307,.307,-.08,-.707])
const high=frame(-.22,.019,.08,-.08,0,.75,
 [.175,.219,.247,.83,1.22],[.134,.177,.311,.62,1.15])
const trail=frame(-.15,.316,.205,.12,.017,.9,
 [.197,-.213,-.205,2.36,.048],[.19,-.235,-.183,2.41,-.04])

// Non-overshooting cubic interpolation. At contact the blades cut
// straight through the target instead of stopping on the hit frame.
function sample(u,keys){
 let i=0
 while(i<keys.length-2&&u>keys[i+1][0])i++
 const [a,f]=keys[i],[b,g]=keys[i+1],h=b-a,w=(u-a)/h
 return f.map((v,j)=>{
   const slope=k=>(keys[k+1][1][j]-keys[k][1][j])/(keys[k+1][0]-keys[k][0])
   const tangent=k=>{
     if(k===0||k===keys.length-1)return 0
     const l=slope(k-1),r=slope(k)
     return l*r<=0?0:2*l*r/(l+r)
   }
   return v+(g[j]-v)*w*w*(3-2*w)+h*w*(1-w)*((1-w)*tangent(i)-w*tangent(i+1))
 })
}

// A descending right cut, rising left cut, spinning sweep, then both
// edges close from overhead. The last pose of each cut starts the next.
const cross=frame(.98,.189,.182,-.178,-.099,-1,
 [-.32,-.266,.193,-1.27,-.41],[.24,-.214,.142,1.41,-.55])
const fan=frame(-.8,.075,.118,.21,.049,1,
 [.344,-.143,.032,1.84,-.185],[-.235,.013,.326,-.78,.66])
const split=frame(.81,.198,.19,-.102,-.071,-1,
 [-.291,-.189,.242,-1.19,.21],[.318,.008,.013,1.59,.37])
const combo=[
 [[0,ready],[.27,frame(-.44,.039,.187,.156,.091,.54,
     [.253,.013,.119,1.49,.71],[.118,-.207,.273,.876,-.194])],
   [.54,frame(.61,.238,.149,-.11,-.066,-.82,
     [-.062,-.147,.434,-.116,-.247],[.246,-.264,-.087,1.975,-.417])],
   [.79,cross],[1,cross]],
 [[0,cross],[.24,frame(.73,.281,.252,-.204,-.085,-.82,
     [.165,-.261,.19,.366,-.269],[.236,-.283,.064,1.348,-.484])],
   [.54,frame(-.5,.162,.157,.118,.048,.755,
     [.214,-.281,-.178,2.11,.113],[-.068,-.238,.396,-.136,-.196])],
   [.78,fan],[1,fan]],
 [[0,fan],[.24,frame(-.415,.151,.105,.31,.052,.69,
     [.364,.011,.012,1.626,.117],[.281,-.13,.14,1.4,.067])],
   [.54,frame(.65,.223,.156,-.181,-.062,-.82,
     [-.082,-.21,.414,-.094,-.114],[.336,-.037,-.198,2.023,.184])],
   [.778,split],[1,split]],
 [[0,split],[.31,high],[.54,frame(-.23,.312,.148,.086,.055,1,
     [-.009,-.15,.407,-.147,-.199],[-.066,-.129,.433,-.071,-.262])],
   [.686,twin],[.82,frame(.07,.438,.249,.034,.018,.5,
     [.25,-.321,.16,1.039,-.51],[.242,-.317,.161,1.093,-.52])],[1,ready]]
]
const lunge=[[0,ready],[.206,cast],[.333,trail],[.497,thrust],[.607,thrust],
 [.786,frame(.32,.342,.266,-.018,.038,.76,
      [-.095,-.173,.379,-.394,-.176],[-.092,-.193,.39,-.195,-.133])],[1,ready]]
// Hold a crossed pair over a compressed stance, then open both arms
// before the extended dash. The cut itself uses the regular lunge.
const crossed=frame(.005,.266,.218,0,0,.83,
 [.027,-.178,.406,-1.025,.71],[.031,-.159,.301,-1.035,.72])
const plunge=[[0,ready],[.112,trail],[.294,frame(.32,.057,.126,-.12,0,-1,
    [.32,-.154,.059,1.51,.161],[.33,-.168,-.061,1.641,.24])],
 [.54,high],[.625,high],[.735,twin],[.804,twin],[1,ready]]

// Knock the attacking wrist high and wide, then let the knees absorb
// the recoil before Vex can gather both blades back into her guard.
const recoil=[1,-1].map(sign=>{
 const key=(turn,lean,dip,bank,x,hand,other)=>frame(turn*sign,lean,dip,bank*sign,x*sign,0,
   sign>0?hand:other,sign>0?other:hand)
 return [
   [.255,key(-.47,-.4,.135,.208,.06,[.318,.111,.191,1.37,.82],[.273,-.202,.155,1.49,-.29])],
   [.376,key(-.61,-.489,.178,.177,.083,[.364,.092,-.012,1.92,.72],[.293,-.231,.061,1.77,-.37])],
   [.663,key(-.286,.086,.244,.079,.039,[.297,-.19,-.071,2.09,-.124],[.228,-.281,.124,1.56,-.438])],
   [1,ready]]
})

export function vexAction(vex,roll){
 const rolling=roll>0&&roll<1,mode=vex?.mode||'idle'
 const u=rolling?roll:T.MathUtils.clamp(vex?.u||0,0,1)
 const parried=mode==='parried',source=parried?vex.parryFrom:vex
 const step=T.MathUtils.clamp(source?.step|0,0,3),side=vex?.side<0?-1:1
 let pose=ready,spin=0,flip=0,lean=0,fold=0,weight=0,foot=0
 const win=(...args)=>windowAt(u,...args)
 if(rolling){
   weight=win(0,.18,.836,1)
   fold=win(.067,.325,.618,.945)
   flip=full*smooth(.025,.966,u)
   pose=frame(.018,.773,.213,.071,0,.43,
     [.184,-.281,.153,PI/2,0],[.178,-.221,.217,PI/2,0])
 }else if(mode==='combo'||parried){
   // On a parry, start at the exact contact frame of the interrupted cut.
   const t=parried?source?.u??.47:u
   pose=sample(t,combo[step])
   weight=(step===0?smooth(0,.18,t):1)*(step===3?1-smooth(.844,1,t):1)
   foot=step===1||step===3&&t<.54?1:-1
   // Carry angular momentum through the change of leading foot.
   if(step===1||step===2){
     const arc=smooth(1.704,2.524,step+t)
     spin=full*arc
     fold=.37*sin(PI*arc)**2
   }
   if(parried){
     const lead=pose[5],land=smooth(0,.22,u)
     pose=sample(u,[[0,pose],...recoil[step%2]])
     // Let the blade point kick up before the elbow follows. Arc the
     // grip clear of the chest even when a cut is caught late.
     const hand=6+5*(step%2),arc=4*land*(1-land)
     pose[hand+1]-=.104*arc
     pose[hand+2]+=max(0,.306-pose[hand+2])*arc
     pose[hand+4]+=.47*arc
     // Settle into the interrupted stance without rewinding a full spin.
     pose[5]=mix(lead,ready[5],smooth(.52,1,u))
     spin=mix(spin,Math.round(spin/full)*full,land)
     fold*=1-land
     foot*=1-land
     weight=1-smooth(.73,1,u)
   }
 }else if(mode==='dash'){
   weight=win(0,.17,.823,1);pose=sample(u,lunge)
   if(vex.huntAttack&&u<.32){
     weight=raiseCross(u)
     pose=blend(crossed,pose,openCross(u))
   }
   foot=side
 }else if(mode==='airVolley'){
   // Bank into the first salvo and unwind into the second. Bringing
   // the knees and pistols in speeds up the roll around the flight axis.
   const turn=smooth(.205,.845,u),coil=sin(PI*turn)**2
   weight=win(0,.116,.866,1)
   fold=win(.063,.287,.703,.939)
   lean=side*full*turn
   spin=side*.27*coil
   flip=.328*coil
   const load=1-win(.056,.22,.798,.956)
   pose=[side*(.224-.44*turn),.117+.166*load+.25*coil,
     .032+.159*load+.057*coil,-side*.069,.022*side,side,...ready.slice(6)]
 }else if(mode==='plunge'){
   weight=win(0,.102,.855,1);pose=sample(u,plunge)
   fold=win(.127,.31,.451,.707)
   flip=full*smooth(.134,.587,u)
 }else if(mode==='guard'){
   weight=guardWeight(u);pose=brace
 }else if(mode==='dodge'||mode==='leap'||mode==='vault'){
   const leap=mode!=='dodge'
   weight=win(0,.189,.774,1)
   fold=leap?win(.048,.381,.52,.896):0
   lean=-side*.56*fold
   if(leap)spin=side*full*smooth(.069,.89,u)
   const lead=[.31,-.177,.171,1.422,.366],follow=[.242,-.245,-.131,2.176,.26]
   pose=frame(side*.384,.186,.185,-side*.173,.092*side,side,
     side===1?follow:lead,side===1?lead:follow)
 }else if(mode==='stagger'){
   weight=win(0,.18,.43,1)
   pose=frame(-.387,-.343,.197,-.19,.06,1,
     [.29,-.163,.016,1.56,-.36],[.162,-.123,.211,.683,.04])
   if(vex.guardBreak){
     // Start opening on impact so a broken guard reads as vulnerable.
     weight=1-smooth(.51,1,u)
     pose=blend(vex.dashBreak?crossed:brace,pose,smooth(0,.23,u))
   }
 }
 return {mode,u,step,side,rolling,pose,spin,flip,lean,fold,weight,foot}
}

// Solve the offset of each bore from the wrist.
function aimAt(v,s){
 const lateral=-s*.052,up=.113
 const h=max(.16,hypot(v.x,v.z)),z=Math.sqrt(h*h-lateral*lateral)
 return q(Math.asin(up/hypot(z,v.y))-Math.atan2(v.y,z),Math.atan2(v.x,v.z)-Math.asin(lateral/h))
}

// The right hand leads. The wrist starts pulling back immediately,
// but muzzle lift waits for the simulation step that emits the bolt.
function rapidHand(t,index){
 const period=2*rapidInterval,dt=t-rapidStart-index*rapidInterval
 const last=Math.floor((rapidCount-1-index)/2)
 const pair=T.MathUtils.clamp(Math.floor(dt/period),0,last)
 const age=dt-period*pair
 const lift=windowAt(age,.052,.091,.102,period-.006)
 const pull=windowAt(age,0,.056,.074,period-.015)
 return {lift,pull}
}

// Each hand settles between its own two shots, even at the fast cadence.
function volleyHand(t,index){
 const shot=t>=volleyBeats[index+2]?index+2:index
 const age=t-volleyBeats[shot]
 return {pull:windowAt(age,0,.038,.059,.135),lift:windowAt(age,.052,.079,.095,.164)}
}

// Draw wide, brace into the barrage and shift weight between the
// shoulders. Leave the legs under locomotion control throughout.
function rapidPose(u,side){
 const t=u*rapidTime,end=rapidStart+(rapidCount-1)*rapidInterval
 const hands=[rapidHand(t,0),rapidHand(t,1)]
 const raise=windowAt(t,.02,rapidStart-.06,end+.124,rapidTime)
 const flare=windowAt(t,.02,.187,.218,rapidStart-.046)+windowAt(t,end+.117,end+.209,end+.23,rapidTime)
 const shift=side*cos((t-rapidStart)*3.12)
 const twist=hands[1].pull-hands[0].pull
 return {hands,raise,flare,shift,twist}
}

export function vexMotion({model,B,P,R,D,put,ik,gun,offhand},action,{vex,a,move,sprint,pitch,aim,kick,air,down,drift,yawStep}){
 const {mode,u,side,rolling,pose,spin,flip,lean,fold,weight,foot:stepFoot}=action
 const pistol=gun.userData.primary===1
 const aerial=mode==='airVolley'
 const orbit=rolling||spin||flip||lean?q(flip,spin,lean):null
 // Follow the last shot through recovery, without extending the attack.
 // The standalone animation has no subsequent idle frame to blend into.
 const settling=mode==='idle'&&vex?.lowerPistols&&u<.125
 const firing=pistol&&(mode==='shoot'||settling)
 const rapid=pistol&&mode==='rapid'?rapidPose(u,side):null
 const clock=settling?volleyTime+u:u*volleyTime
 const volleyAim=firing&&(vex.volley?windowAt(clock,0,.103,volleyTime+.034,volleyTime+.125):
     windowAt(clock,0,.103,volleyBeats[3],volleyTime))
 const raise=rapid?rapid.raise:pistol?(aerial?windowAt(u,.064,.262,.804,.984):firing?volleyAim:aim):0
 const target=raise&&vex?.target?model.worldToLocal(vex.target.clone()):null
 // Lift from the actual running stance. Fading the gait to neutral
 // underneath the crossed-blade windup would snap the rear elbow.
 const windup=mode==='dash'&&vex.huntAttack&&u<.18
 const carry=windup?vex.startMove??move:move
 const race=windup?vex.startSprint??sprint:sprint
 const cycle=sin(a-1.27)*carry*(1-weight)
 const running=(vex?.hunting||windup)&&!pistol?blend(run,chase,race):run
 const rest=blend(ready,running,min(1,carry*(.76+.24*race)+air))
 const state=blend(rest,pose,weight)
 if(rapid){
   const {shift,twist}=rapid
   state[0]=mix(state[0],-.074+.246*shift+.052*twist,raise)
   state[2]+=(.117-.041*shift*shift)*raise
   state[3]=mix(state[3],-.133*shift+.018*twist,raise)
   state[4]=mix(state[4],.065*shift,raise)
 }
 const [turn,leanF,dip,bank,x,lead]=state
 const planted=mix((1-move)*(1-air),mode==='guard'?1-move:1,weight)*(1-down)
 const tuck=rolling?fold:0
 const braceLean=rapid ? (.183-.038*rapid.shift*rapid.shift)*raise-.078*rapid.flare : 0
 const yaw=turn+.311,angle=leanF*(1-.71*raise)+braceLean
 const yawBasis=q(0,yawStep)
 const oldFeet=[P.footR.clone(),P.footL.clone()]
 const oldAnkles=[D.footR.clone(),D.footL.clone()]
 const hips=B.hips.position
 hips.x+=x
 hips.y-=dip*(1-.58*raise)
 hips.z+=.067*angle
 // Solve both gun sights before rotating the rig. Convert the target
 // through the inverse of that same rotation around the pelvis.
 if(aerial&&target&&orbit)target.sub(hips).applyQuaternion(orbit.clone().invert()).add(hips)
 put('hips',B.hips.quaternion.multiply(q(.052*angle,.272*yaw,.182*bank)))
 put('spine',B.spine.quaternion.multiply(q(.654*angle+.192*tuck,.447*yaw,.484*bank)))
 put('chest',B.chest.quaternion.multiply(q(.294*angle+.322*tuck,.281*yaw,.334*bank)))
 put('neck',B.neck.quaternion.multiply(q(-.376*angle+.943*tuck,-.431*yaw,-.306*bank)))
 put('head',B.head.quaternion.multiply(q(-.447*angle+.967*tuck,-.424*yaw,-.348*bank)))
 for(const s of [-1,1]){
   const j=s===1?'L':'R',index=s===1?1:0
   const leading=s*lead
   const tilt=max(0,-leading)*.252
   const height=.149*cos(tilt)+.187*sin(tilt)-.951
   // Only unweight the stepping foot. Keep its partner planted through
   // the change of guard, then roll onto the ball of the trailing foot.
   const swing=max(0,s*stepFoot)*weight*max(0,1-lead*lead)
   const stance=V(s*(.222+.163*dip),height+.091*swing,.304*leading-.054)
   const foot=oldFeet[index].applyQuaternion(yawBasis).lerp(stance,planted)
   const ankle=oldAnkles[index].premultiply(yawBasis).slerp(q(tilt,s*(.272-.175*leading)),planted)
   if(fold){
     const leadFoot=rolling?s===1:s===side
     const reach=rolling?.148:leadFoot?.282:-.327
     const knee=V(s*.195,leadFoot?-.191:-.416,reach)
     if(aerial)knee.lerp(V(s*.161,-.164,leadFoot?.227:.019),windowAt(u,.323,.49,.564,.747))
     foot.lerp(knee,fold)
     ankle.slerp(q(leadFoot?.049:1.04,s*.146),fold)
   }
   ik('thigh'+j,'shin'+j,'foot'+j,foot,V(s*.383,.08*fold,1),ankle,false,s)
   put('arm'+j)
   const i=6+5*index
   let pos=V(s*state[i],state[i+1]+.031*s*cycle,state[i+2]+s*.102*cycle)
   const az=s*(state[i+3]+.044*cycle),el=state[i+4]+.028*(drift+cycle)*(1-weight)
   let rot=q(PI/2-el,az).multiply(q(0,-az))
   if(pistol){
     const hand=rapid?rapid.hands[index]:firing?volleyHand(clock,index):null
     const recoil=hand?hand.lift:aerial?windowAt(u,.353,.394,.399,.478)+windowAt(u,.763,.801,.807,.903):0
     const focus=aerial?raise*(1-.79*windowAt(u,.388,.5,.539,.682)):raise*(1-weight)
     pos=V(.098*s,-.316,.177+s*.098*cycle)
     if(rapid){
       const {pull}=hand
       const lead=s*rapid.shift
       const reach=.397+.024*lead-.069*pull-.197*rapid.flare
       const spread=.121-.057*lead+.152*rapid.flare+.023*pull
       const height=-.048+.057*lead+.047*recoil+.082*rapid.flare
       pos.lerp(V(s*spread,height+reach*sin(pitch),reach*cos(pitch)),focus)
       pos.clampLength(.146,R['forearm'+j].length()+R['hand'+j].length()-.004)
     }else if(aerial&&target){
       const reach=target.clone().sub(P['arm'+j]).setLength(.418-.054*recoil)
       reach.add(V(s*.051,-.047+.034*recoil,0))
       pos.lerp(V(s*.139,-.27,.14),raise).lerp(reach,focus)
       pos.clampLength(.146,R['forearm'+j].length()+R['hand'+j].length()-.004)
     }else pos.lerp(V(s*.032,-.049+.397*sin(pitch)+.038*recoil,.431*cos(pitch)-.055*(hand?.pull??recoil)),focus)
     rot=q(.612,-.084*s,s*.195)
     const sight=target?aimAt(target.clone().sub(P['arm'+j]).sub(pos),s):q(-pitch)
     const rise=rapid ? .215*recoil+.834*rapid.flare : .168*recoil+.082*kick
     rot.slerp(sight.multiply(q(-rise)),focus)
     if(rolling){
       pos.lerp(V(s*.218,-.232,.063),weight)
       rot.slerp(q(.075,s*1.44,s*.213),weight)
     }
   }
   // Work in the unrolled pose. The orbit below rotates the entire
   // skeleton, so undo that rotation on the shot direction first.
   const parry=bladeCatch(vex,index)
   let intercept
   if(parry){
     const inbound=parry.toward.clone().applyQuaternion(model.getWorldQuaternion(new T.Quaternion()).invert())
     if(orbit)inbound.applyQuaternion(orbit.clone().invert())
     let lift
     if(parry.offset){
       // Keep the impact anchored to the turning torso. Draw the hilt
       // out to the side and angle the edge down across the incoming ray.
       intercept=parry.offset.clone().applyQuaternion(D.chest).add(P.chest).addScaledVector(inbound,.10)
       lift=V(s*.235,.095,.04).addScaledVector(inbound,.32)
       // A low strike needs the wrist lower to keep it within blade reach.
       const reach=intercept.clone().sub(P['arm'+j]).sub(lift)
       if(reach.length()>1.01)lift.addScaledVector(reach,1-1.01/reach.length())
     }else{
       const top=V(0,1,0).applyQuaternion(D.head)
       lift=V(s*.155,-.04,.018).addScaledVector(inbound,.30)
       intercept=P.head.clone().addScaledVector(top,.091).addScaledVector(inbound,.32)
     }
     const edge=intercept.clone().sub(P['arm'+j]).sub(lift)
     const block=new T.Quaternion().setFromUnitVectors(V(0,1,0),edge.normalize())
     pos.lerp(lift,parry.weight)
     rot.slerp(block,parry.weight)
   }
   const palm=q(0,0,-s*1.18).multiply(q(0,-s*PI/2))
   // Lift the elbow as the arm trails the shoulder. A constant low
   // pole crosses the wrist path during the dash and inverts the joint.
   const pole=V(s*.72,-.88+1.22*(1-smooth(-.206,.126,pos.z)),-1.18)
   const dst=pos.clampLength(.146,R['forearm'+j].length()+R['hand'+j].length()-.004).add(P['arm'+j])
   ik('arm'+j,'forearm'+j,'hand'+j,dst,pole,rot.clone().multiply(palm),true,s)
   const grip=V(s*.052,-.022,-.069)
   if(!pistol||parry){
     // Roll the hilt in the forearm plane and let it sit diagonally
     // across the palm on thrusts. Keep the edge travel unchanged.
     const lower=P['hand'+j].clone().sub(P['forearm'+j]).normalize()
     const rel=lower.clone().applyQuaternion(rot.clone().invert())
     const wrap=pistol?parry.weight:1
     rot.multiply(q(0,wrap*Math.atan2(rel.x,max(.32,rel.z))))
     if(parry){
       // Account for the offset between the wrist joint and the blade.
       const aim=intercept.sub(P['hand'+j])
       const reach=Math.sqrt(max(0,aim.lengthSq()-grip.x**2-grip.z**2))
       const axis=V(-grip.x,reach,-grip.z).normalize().applyQuaternion(rot)
       const align=new T.Quaternion().setFromUnitVectors(axis,aim.normalize())
       rot.slerp(rot.clone().premultiply(align),parry.weight)
     }
     const wrist=rot.clone().multiply(q(-.57*rel.y*wrap)).multiply(palm)
     const axis=R['hand'+j].clone().normalize().applyQuaternion(wrist)
     const twist=new T.Quaternion().setFromUnitVectors(axis,lower).multiply(wrist)
     put('forearm'+j,twist,true)
     put('hand'+j,wrist,true)
   }
   put('grip'+j,q(0,0,-s*.99))
   put('tip'+j,q(0,0,-s*1.16))
   const weapon=s===1?offhand:gun
   weapon.position.copy(P['hand'+j]).sub(grip.applyQuaternion(rot))
   weapon.quaternion.copy(rot)
 }
 // Rotate the complete pose about the same pivot as the paired hilts.
 // Translation of leaps and lunges belongs to the movement controller.
 if(orbit){
   B.hips.quaternion.premultiply(orbit)
   for(const w of [gun,offhand]){
     w.position.sub(hips).applyQuaternion(orbit).add(hips)
     w.quaternion.premultiply(orbit)
   }
   if(rolling){
     // Measured on the skinned contact envelope, from the push-off
     // through the shoulder, back, then the heel on the way up.
     const sink=sample(u,rollContact)[0]
     hips.y-=sink
     gun.position.y-=sink
     offhand.position.y-=sink
   }
 }
}

const rollContact=[[0,0],[.07,-.004],[.1,.01],[.15,.11],[.2,.249],
 [.234,.334],[.275,.272],[.3,.217],[.344,.17],[.4,.232],[.45,.288],
 [.475,.35],[.525,.46],[.575,.534],[.625,.595],[.666,.633],[.691,.63],[.722,.499],
 [.75,.383],[.8,.187],[.85,.066],[.925,.007],[1,0]].map(([t,d])=>[t,[d]])
