import * as T from 'three'
import {bladePose} from './blade.js'
import {drawPistol,exchange,katanaWrist,pistolReach} from './weapon-exchange.js'
import {dropArm,throwArm,tumble} from './actions.js'
import {rocketPose,aimRocket} from './wrist.js'
import {vexAction,vexMotion} from './vex-motion.js'
const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(), euler=(x,y,z)=>Q().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const {sin,cos,PI,min,max,sqrt}=Math,TAU=2*PI
// Base metres per second before the existing strafe and backpedal costs.
// Side is the lateral component of the normalized input vector.
export const walkPace=(side=0)=>4.8505-.20025*side*side
export const sprintPace=7.25
// Each key holds phase, value, and tangent in units per cycle.
const mix=(a,b,w)=>a+(b-a)*w
function curve(u,knots){
 let i=1
 while(i<knots.length-1&&u>knots[i][0])i++
 const [a,x,v]=knots[i-1],[b,y,w]=knots[i],dt=b-a,t=(u-a)/dt
 return x+(y-x)*t*t*(3-2*t)+dt*t*(1-t)*(v*(1-t)-w*t)
}
// One weight transfer. The mass is still descending as the heel touches down.
const centerLine=[[0,.016,-.422],[.107,-.035,0],[.21,-.012,.41],[.313,.029,.278],[.39,.04,0],[.5,.016,-.422]]
// Breaker's lead foot lands at .65. Let the hips sink past contact.
const breakerRise=[[0,0,0],[.115,-.105,0],[.24,.104,1.65],[.412,.273,0],
 [.64,.068,-1.94],[.747,-.084,0],[.91,0,0],[1,0,0]]
// Toe-off through recovery, knee drive and swing-through. Tangents match
// the roll at departure and the velocity of the deck at touchdown.
function runningFoot(u,c,path,cat,s,race){
 const h=cat?.178:.149,tip=cat?.264:.187,heel=cat?-.087:-.092
 const stride=path*c,z0=(cat?.106+.022*race:.012)+stride*.237
 const touch=cat?-.079:-.06,release=cat?.53+.093*race:.465
 const toeRate=cat?4.95:4.28
 const twist=s*.019
 let tilt,y,z,x
 if(u<c){
   const t=u/c
   tilt=curve(t,[[0,touch,0],[.19,0,0],[.265,0,0],[.58,cat?.167:.113,.62],[.793,cat?.309:.251,.8],[1,release,toeRate*c]])
   const p=tilt>0?tip:heel
   const shift=h*sin(tilt)+p*(1-cos(tilt))
   y=h*cos(tilt)+p*sin(tilt)
   z=z0-path*u+shift*cos(twist)
   x=(cat?.077:.091)*s+shift*sin(twist)
 }else{
   const t=(u-c)/(1-c),swing=1-c
   const offY=h*cos(release)+tip*sin(release),offZ=h*sin(release)+tip*(1-cos(release))
   const endY=h*cos(touch)+heel*sin(touch),endZ=h*sin(touch)+heel*(1-cos(touch))
   const mid=cat?.096+.014*race:.011,stretch=cat?1+.069*race:.94
   tilt=curve(t,[[0,release,toeRate*swing],[.19,cat?1.073+.132*race:.99,1.12],[.34,cat?1.231+.146*race:1.06,0],[.5,cat?1.018+.063*race:.857,-2.59],[.698,.303,-2.86],[.854,-.048,-1.15],[.929,-.1,0],[1,touch,0]])
   z=curve(t,[
    [0,z0-stride+offZ*cos(twist),(-path+offY*toeRate*cos(twist))*swing],
    [.162,mid-.563*stretch,0],[.30,mid-.479*stretch,1.24*stretch],
    [.51,mid-.104*stretch,2.11*stretch],[.717,mid+.218*stretch,1.05*stretch],
    [.863,mid+.303*stretch,0],[1,z0+endZ*cos(twist),-path*swing]
   ])
   y=curve(t,[
     [0,offY,(tip*cos(release)-h*sin(release))*toeRate*swing],
     [.14,h+.225+.034*race,.99],[.315,h+.36+.048*race,.36],[.373,h+.371+.055*race,0],
     [.565,h+.292+.044*race,-.71],[.763,h+.117+.018*race,-.81],[.915,h+.029,-.42],[1,endY,0]
   ])
   x=s*(cat?.077:.091)+sin(twist)*curve(t,[[0,offZ,offY*toeRate*swing],[.22,.227,0],[1,endZ,0]])+s*.023*sin(PI*t)**2
 }
 return {x,y,z,tilt,yaw:twist-.027*s*sin(PI*max(0,(u-c)/(1-c)))**2}
}
const driveWeight=(cat,speed,side,forward)=>soft(.72,.991,forward)*(1-soft(.21,.74,Math.abs(side)))*soft(cat?2.25:1.62,cat?4.04:2.52,speed)


function frame(dir,top){
 let x=dir.clone().normalize(),z=V().crossVectors(x,top).normalize(),y=V().crossVectors(z,x)
 return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
function swivel(dir,up,rest,rt){
 return frame(dir,up).multiply(frame(rest,rt).invert())
}
// Solve each limb in model space. The pole fixes the plane of the knee/elbow.
export function motion(model,cat,gun,back=null,offhand=null,holster=null){
 const B={},P={},R={},D={},parents={}
 let forwardRig=0,hingeLift=0
 model.traverse(b=>{if(b.isBone){let n=b.name;B[n]=b;R[n]=b.position.clone();parents[n]=b.parent.isBone?b.parent.name:null;P[n]=V();D[n]=Q()}})
 const put=(n,q=Q(),absolute=false)=>{
  const a=parents[n],b=B[n]
  if(a){
   P[n].copy(b.position).applyQuaternion(D[a]).add(P[a])
   if(absolute)b.quaternion.copy(D[a]).invert().multiply(q)
   else b.quaternion.copy(q)
   D[n].copy(D[a]).multiply(b.quaternion)
  }else{b.quaternion.copy(q);P[n].copy(b.position);D[n].copy(q)}
 }
 function ik(a,b,c,target,pole,rot,arm,s){
   put(a)
   let d=target.clone().sub(P[a]),l1=R[b].length(),l2=R[c].length(),L=min(d.length(),l1+l2-.0001)
   d.normalize()
   let u=(l1*l1+L*L-l2*l2)/(2*L),h=sqrt(max(0,l1*l1-u*u))
   let near=pole.addScaledVector(d,-d.dot(pole)).normalize().multiplyScalar(h).addScaledVector(d,u)
   let far=d.clone().multiplyScalar(L).sub(near)
   if(arm){
     // Carry twist from the shoulder and the wrist. A fixed world-up
     // vector becomes singular when an upper arm hangs vertically.
     const arc=Q().setFromUnitVectors(R[b].clone().normalize(),near.normalize())
     const wristAxis=R[c].clone().normalize().applyQuaternion(rot)
     const twist=Q().setFromUnitVectors(wristAxis,far.normalize()).multiply(rot)
     put(a,arc,true);put(b,twist,true)
   }else{
     // Use the knee hinge as reference. The shin goes horizontal during recovery.
     const ref=V(forwardRig,0,1-forwardRig).normalize()
     // Keep the reference clear of the thigh as it folds across a lateral step.
     const upperRef=hingeLift?V(forwardRig,hingeLift,1-forwardRig):ref
     put(a,swivel(near,upperRef,R[b],upperRef),true)
     put(b,swivel(far,ref,R[c],ref),true)
   }
   put(c,rot,true)
 }
 const handR=euler(0,PI/2,0),handL=euler(0,-PI/2,0)
 handR.premultiply(euler(0,0,1.18));handL.premultiply(euler(0,0,-1.92))

 return function pose({t=0,loop=null,phase=0,move=0,side=0,forward=1,diagonal=1,speed=4.4,pitch=0,kick=0,reload=0,dash=0,hurt=0,down=0,aim=0,air=0,land=0,drive=0,bank=0,turn=0,pivot:turnStep=0,crouch=0,sprint=0,shooting=0,climb=null,slash=null,block=0,blockHit=0,pistol=0,toss=0,rocket=0,rocketTarget=null,drop=0,roll=0,jet=0,feet=null,relax=0,draw=gun.userData.primary===1?1:0,sidearm=gun.userData.primary===2?1:0,handsFree=0,vex=null}={}){
 // The reload clock keeps running. Blend only the arm and torso motion
 // out of the tuck and back into the current phase of the reload.
 let reloadWeight=1
 if(roll>0&&roll<1){
   // Settle the incoming stance before weighting the tuck. This keeps the
   // elbow interpolation away from an antipodal twist at high aim pitch.
   const open=1-soft(0,.111,roll)*(1-soft(.89,1,roll))
   reloadWeight=open
   pitch*=open;move*=open;drive*=open;aim*=open;side*=open;turn*=open
   forward=1+(forward-1)*open
   relax*=open;sprint*=open;crouch*=open;bank*=open;kick*=open
 }
 const action=offhand?vexAction(vex,roll):null
 if(action?.weight&&action.mode!=='guard'){
   // The travelling attacks have their own footwork and shoulder turns.
   const gait=1-action.weight
   move*=gait;drive*=gait;sprint*=gait;turn*=gait;bank*=gait
   pitch*=1-.82*action.weight
 }
 let held=gun.userData.primary
 const shortGun=cat&&sidearm>=.5
 if(shortGun)pistol=1
 const freeHands=soft(0,1,handsFree)
 const reachDown=cat&&!climb?pistolReach(sidearm)*(1-freeHands):0
 if(freeHands===1)draw=0
 const swap=cat&&!climb&&draw>0&&draw<1?draw:0
 if(cat)gun.userData.edgeLength=1
 if(swap)draw=soft(0,1,swap)
 draw*=1-freeHands
 pitch*=1-.75*freeHands
 const blade=cat&&draw>0?bladePose(slash,sprint,dash,air,sin(phase*TAU)*move,relax,block,blockHit,move):null
 const breaker=blade&&slash?.kind==='heavy',beat=breaker?slash.u:0
 const plant=breaker?soft(0,.16,beat)*(1-soft(.71,.96,beat))*(1-(slash.fade||0)):0
 // Breaker loads the rear leg, drives the hips around first and lets
 // the shoulders overtake them as the lead boot catches the cut.
 const loadLeg=plant*(1-soft(.11,.255,beat))
 const driveKnee=plant*soft(.105,.375,beat)*(1-soft(.39,.65,beat))
 const throwCut=plant*soft(.39,.715,beat)
 const coil=plant*(.4*soft(.095,.29,beat)-.61*soft(.41,.68,beat))
 const tiltBody=plant*(-.27+.59*soft(.19,.43,beat))-.62*throwCut
 const sweepHair=plant*soft(.125,.355,beat)*(1-soft(.59,.86,beat))
 const elevation=plant?plant*curve(beat,breakerRise):0
 // Spin only the rig. Ground sampling, aim and the follow camera stay
 // in their original frame. A cancel takes the shortest turn to neutral.
 let orbit=TAU*soft(.115,.69,beat)-(slash?.steer||0)*plant
 if(breaker&&slash.fade)orbit=Math.atan2(sin(orbit),cos(orbit))*(1-slash.fade)
 if(plant){
   move*=1-plant;drive*=1-plant;bank*=1-plant;turn*=1-plant
   sprint*=1-plant;side*=1-plant;pitch*=1-.8*plant
   // Flatten the edge through the higher apex to keep it in striking range.
   blade.b-=.13*driveKnee
 }
 const guard=blade?draw*(1-blade.race)*(1-move)*(1-air):0
 if(blade){
   pitch*=1-.58*draw;pistol=0
   blade.turn*=draw;blade.push*=draw;blade.drop*=draw
 }
 const osc=(hz,offset=0)=>loop===null?sin(t*hz+offset):sin(loop*TAU+offset)*(move>.5?.24:.85)
 const load=reloadWeight*sin(reload*PI),flip=sin(reload*PI*2),drift=osc(1.8)
 const launch=rocket>0&&rocket<1?rocketPose(rocket):null
 if(launch)sprint*=1-launch.weight
 const a=phase*TAU,contact=stance(cat,speed,side,forward,crouch,sprint,diagonal),freq=cadence(cat,speed,side,forward,crouch,sprint,diagonal)
 // Sample the forward stride before turning diagonal steps into rig space.
 const forwardReload=cat&&!draw&&!shortGun&&reload>0?load*move*soft(.72,.99,forward)*(1-crouch)*(1-air)*(1-dash):0
 // Turn the stride into the direction of travel before solving the legs.
 // The upper body can still face the sight independently.
 const yawStep=strideYaw(cat,speed,side,forward,crouch,sprint,diagonal)
 if(yawStep){
    const cx=cos(yawStep),sx=sin(yawStep)
    ;[side,forward]=[cx*side-sx*forward,cx*forward+sx*side]
 }
 const burst=soft(0,.43,jet)*(1-soft(.78,1,jet))
 const wind=launch?.45*launch.draw:soft(0,.364,toss)*(1-soft(.38,.579,toss))
 const strike=launch?.65*launch.reach-.4*launch.recoil:soft(.438,.603,toss)*(1-soft(.69,.97,toss))
 const palm=soft(0,.205,drop)*(1-soft(.56,.96,drop))
 const setDown=soft(0,.31,drop)*(1-soft(.43,.98,drop))*(1-max(aim,shooting))
 const throwWeight=launch?launch.weight:soft(.01,.194,toss)*(1-soft(.735,.957,toss))+.63*setDown
 // A walking cut borrows its entire lower body from the normal gait.
 // Leave the split stance, pelvis and knee bend alone, then distribute
 // the blade's missing hip turn between the spine and chest.
 let stanceBlade=blade
 const planting=breaker&&slash.from?.walking&&beat<.16
 if(blade&&(slash?.walking||planting)){
   stanceBlade=bladePose(null,sprint,dash,air,0,0,0,0,move)
   // Ease between a moving cut and the planted stance in either direction.
   if(planting||slash.walkAt&&slash.time-slash.walkAt<.08){
     const w=planting?1-plant:soft(0,.08,slash.time-slash.walkAt)
     for(const k of ['turn','drop','strength'])stanceBlade[k]=mix(blade[k],stanceBlade[k],w)
   }
 }
 const braceWeight=guard*(1-crouch)*(1-max(wind,strike,setDown))*(1-soft(0,.14,roll)*(1-soft(.85,1,roll)))
 // A stationary guard only raises the arms. Fade into the walking
 // shoulder turn with the stride, independently of the hand targets.
 const torsoWeight=blade&&block?blade.trail:1
 const poise=braceWeight*(1-(blade?.strength||0)*torsoWeight)
 const legPoise=braceWeight*(1-(stanceBlade?.strength||0)*torsoWeight)
 const twist=(blade?.turn||0)-.34*poise
 const lowerTwist=(stanceBlade?.turn||0)-.34*legPoise
 const followThrough=.23*(twist-lowerTwist)
 const fast=soft(.8,cat?4.3:2.9,speed),stride=move*(1-.93*air)*(1-.8*dash)
 const lateral=Math.abs(side),lean=side*move,pace=stride*(.45+.55*fast),run=pace*(1-.46*lateral)
 const loose=(1-aim)*(1-load),front=max(0,forward)
 const motor=driveWeight(cat,speed,side,forward)
 const bound=motor*move*(1-air)*(1-dash)*(1-down)
 const low=crouch*(1-air)*(1-dash)*(1-down)
 const race=sprint*bound*(1-crouch)
 const sling=race*(1-load)*(1-.46*soft(.19,.77,-pitch))
 // The feet and pelvis retain the full run cycle while the shoulders
 // counter-rotate within the reach of both hands on the stock.
 const brace=cat?bound*(1-load):0
 forwardRig=mix(soft(.6,.975,front)*soft(.02,.68,move),1,soft(0,.57,max(low,air)))
 // Keep the knee hinge facing forward as the spin takes over from a run.
 if(plant)forwardRig=mix(forwardRig,1,plant)
 hingeLift=.29*4*forwardRig*(1-forwardRig)*soft(0,.17,max(low,air))
 const step=phase%0.5
 // The pelvis moves toward the loaded leg, dropping between contact and toe-off.
 // Chest rotation leads the follow-through of the elbow and stops below the neck.
 const shift=cos(a-PI*contact+.09+.19*bound)*stride
 const hipTwist=-cos(a+.35)*pace*(.2*forward+.065*side)*(1-.37*bound+.21*race-.39*low)
 const chestTwist=cos(a+.04+.32*bound)*pace*(.55+.45*loose)*(.172*forward+.082*side-.046*brace+.105*race)
 const rise=-cos(2*a-TAU*contact+.25)
 const dip=sin(a*2-.8)*pace
 const bob=mix(mix((.017+.024*fast-.011*lateral)*rise*stride,curve((step+.021*race)%.5,centerLine)*(cat?1+.147*race:.81),bound),.009*stride*rise,low)
 const breath=osc(2.75)*.009*(1-.53*move),sway=osc(1.61)*.011*(1-move)
 const bankAngle=.122*lean+.116*bank+.072*turn
 const pelvisRoll=(.07-.028*bound)*shift-.05*lean-.02*bank-.18*down
 const compression=(stanceBlade?.drop||0)+.058*legPoise+.208*dash+.053*air+.133*land+.28*down+.078*setDown+(launch?.041*launch.weight:0)
 const base=(cat?.084:.069)+.015*Math.abs(lean)-(cat?.023:.02)*bound
 B.hips.position.copy(R.hips).add(V((.036+.01*lateral-.016*bound+.012*low)*shift+sway+.025*bank+.044*legPoise-.102*loadLeg+.09*throwCut,
    -base+breath+bob-.018*stride-.018*Math.abs(drive)-compression*(1-.75*low)-.474*low-.025*race+elevation,
    -.016+.015*dip+.016*bound+.018*drive-.032*land-.118*low+.011*race+.05*legPoise-.104*loadLeg+.127*throwCut))
 put('hips',euler(.027-.038*dip,-.09+.082*bound+hipTwist+.23*lean-.32*turn+.23*lowerTwist+coil,pelvisRoll+.165*driveKnee))
 const push=(blade?.push||0)+.063*poise+.14*setDown+mix(.205*move*front+.076*bound+.02*brace+.135*drive+.128*land+.38*dash+.158*race,.367+.074*stride+.045*drive,low)
    +.24*loadLeg+.225*driveKnee+.175*throwCut
 put('spine',euler(.105+push+.037*dip-.26*pitch-.19*hurt-.164*wind+.20*strike-.135*burst+.46*down,
    -.102+.027*brace-.56*hipTwist+.46*chestTwist-.112*lean+.146*turn+.259*wind-.243*strike+.46*twist+.55*followThrough-.82*coil,
    -.71*pelvisRoll-.65*bankAngle+.036*pace*sin(a-.31)+.05*hurt+.6*tiltBody))
 put('chest',euler(-.19*pitch-.05*kick+.065*load+.034*pace*sin(2*a-1.55)+.015*drift*(1-move),
   -.12+.039*brace-.44*hipTwist+.54*chestTwist-.118*lean+.174*turn+.064*load+.146*wind-.181*strike+.31*twist-.158*setDown+.45*followThrough-.46*coil,
    -.43*pelvisRoll-.35*bankAngle+.034*pace*sin(a-.71)+.03*load+.09*hurt+.4*tiltBody))
 const spot=plant*soft(.14,.38,beat)*(1-soft(.495,.69,beat))
 // As the shoulders bank, keep the chin down and lead the turn to the left.
 const look=spot*soft(.23,.37,beat)*(1-soft(.435,.62,beat))
 put('neck',euler(-.026-.38*push-.16*pitch-.033*dip,.157-.052*bound-.039*brace-.225*wind+.195*strike-chestTwist*.44-.29*twist+.52*spot,.28*bankAngle-.44*tiltBody))
 put('head',euler(-.38*pitch-.056-.22*push-.067*bound-.061*race-.085*low+.16*load+.015*drift-.032*pace*sin(2*a-1.7)+.15*setDown+.235*look,
    .125-.03*bound-.025*brace-.142*wind+.157*strike+.104*burst+.031*drift-chestTwist*.42+.032*turn-.33*twist+.075*look,
    .028+.22*bankAngle-.038*pace*sin(a-.83)-.30*spot))
 // Look over the right shoulder as the back sweep passes behind Rose.
 // Split the turn across the neck and head, keeping the gaze level
 // as the chest rolls into the cut.
 if(blade?.kind==='sweep'){
   const glance=draw*soft(.07,.48,slash.u)*(1-soft(.58,.975,slash.u))*(1-(slash.fade||0))
   const backLook=euler(.13,-2.16,-.025)
   put('neck',D.neck.clone().slerp(D.chest.clone().slerp(backLook,.5),glance),true)
   put('head',D.head.clone().slerp(backLook,glance),true)
 }
 // Spot the landing, then follow the angled guard as the blade comes
 // down. Release the neck fully before the swing ends.
 if(breaker&&beat>.5){
   const weight=soft(.5,.67,beat)*(1-soft(.92,1,beat))*(1-(slash.fade||0))
   const ready=guard*soft(.70,.98,beat)
   const gaze=D.head.clone().slerp(euler(.11,-.23*ready,.09*ready),weight)
   put('neck',D.neck.clone().slerp(euler(.39,0,0),.6*weight),true)
   put('head',gaze,true)
 }
 // Side steps and backpedalling keep the torso upright. Release the
 // hair tuck only as the stride turns forward and Rose leans into it.
 const walking=soft(0,1,move)
 const crossStep=walking*(1-soft(.05,.9,front))
 const upright=cat?(1-walking+crossStep)*(1-low)*(1-air)*(1-dash)*(1-draw):0
 if(cat){
   const tuck=.34*upright
   // Progressively later pitch and roll down the hair and tail chains.
   put('mane',euler(-.078-tuck-.125*move-.072*race-.165*low-.21*burst-.035*osc(4)+.54*pitch+.046*pace*sin(2*a-1.98)-.09*drive,
     -.062*sin(a-.32)*pace-.083*turn-.45*sweepHair,.042*drift+.067*pace*cos(a-1.44)+.22*sweepHair))
   put('locks',euler(-.082+.16*pitch-.13*move-.072*race-.095*low-.061*osc(5)+.067*pace*sin(2*a-2.66)-.15*drive+.16*land,
     .054*drift-.12*turn-.32*sweepHair,.11*lean+.105*pace*cos(a-2.24)+.09*bank+.21*throwCut))
   put('tail0',euler(.013+.075*drift+.14*move+.09*pace*sin(2*a-1.16)+.14*air+.223*low+.136*race-.293*burst,
     .51+.32*move+.28*osc(2.15)+lean*.32-.22*turn-.6*hipTwist+.137*pace*sin(a-.33)-1.08*sweepHair,.076*pace*sin(a-.1)))
   put('tail1',euler( .12+.22*move-.21*bound+.168*low-.052*race+.08*osc(2.35,-.6)+.116*pace*sin(2*a-1.98)-.15*land,
     .11+.235*bound+.19*osc(2.15,-.8)+.18*pace*sin(a-1.03)-.14*turn-.48*plant*soft(.25,.53,beat),-.04+.08*osc(4)))
   put('tail2',euler(-.13-.26*move+.39*bound+.17*osc(2.5,-1.3)+.135*pace*sin(2*a-2.71),
     .11*drift+.144*pace*sin(a-1.76)-.33*throwCut,.13*osc(3,-1)+.14*pace*cos(a-1.23)))
   put('tail3',euler(-.225-.08*bound+.13*osc(2.5,-2)+.15*pace*sin(2*a-3.46),
     .12*osc(3,PI/2)+.14*pace*sin(a-2.53),.15*osc(3,-1.6)+.14*pace*cos(a-2.07)))
   put('tail4',euler(-.12+.18*osc(3,-2.4)+.16*pace*sin(2*a-4.13),
     .13*osc(3,-2.4)+.06*pace*sin(a-3),.28*osc(3,-2)+.21*pace*cos(a-2.83)))
 }
 for(let s of [-1,1]){
   const j=s===1?'L':'R'
   const u=(phase+(s===1?0:.5))%1, v=max(0,(u-contact)/(1-contact))
   // Cover exactly the distance travelled in stance. A Hermite recovery passes
   // behind the hip first, then brings the knee through before the boot extends.
   const path=speed/(cat?1:1.06)/freq
   const length=path*contact,backward=max(0,-forward)
   const swing=soft(0,1,v),start=(.5-.057*front)*length
   const travel=start-path*u+path*swing
   const float=sin(PI*v)**2,pickup=float*(1+.45*cos(PI*v))
   const roll=soft(.77*contact,contact+.226*(1-contact),u)*(1-soft(.224,.736,v))
   const strike=1-soft(0,.30*contact,u)+soft(.69,.985,v)
   const toe=front*(.35+.685*fast)*roll-backward*.25*roll+.24*lateral*roll
   let tilt=(toe-(.095+.063*fast)*front*strike+.135*backward*strike)*stride+.42*air
   const toeZ=tilt>0?(cat?.264:.187):(cat?-.087:-.092),sole=cat?.178:.149
   const lift=(.048+(.119-.043*lateral)*fast)*pickup
   const height=sole*cos(tilt)+toeZ*sin(tilt)
   const pivot=(sole*sin(tilt)+toeZ*(1-cos(tilt)))*(1-soft(0,.32,v)*(1-soft(.68,.95,v)))
   let yaw=s*(.119+.044*(1-move))-.077+.164*lean-.22*turn+.082*float*stride*s
   const travelBlend=(1-.93*air)*(1-.8*dash)*min(1,move*3.24)
   const lateralOffset=s*(.074*(block?0:stanceBlade?.strength||0)+.15-.043*stride+.121*Math.abs(lean)+.026*lean*lean+.068*dash)
   const lateralTravel=side*travel,limit=.5*length*lateral
   const arc=limit+.034*Math.tanh((Math.abs(lateralTravel)-limit)/.034)
   const offset=Math.abs(lateralTravel)>limit?Math.sign(lateralTravel)*arc:lateralTravel
   let x=lateralOffset+offset*travelBlend+sin(yaw)*pivot+.037*float*s*stride
   let z=(cat?.064:-.03)+s*(.133*(1-move)+.097*Math.abs(lean))+
      forward*travel*travelBlend+cos(yaw)*pivot-.063*front*pickup*stride+s*(.206*dash+.18*air)-.087*air
   x+=s*.11*guard
   z+=s*.172*guard
   yaw+=(s===1?.045:-.38)*guard
   const twirl=turnStep*(1-move)*(1-air),swivel=-turn*.34*(1-move)
   const px=x,pz=z-(cat?.064:-.03)
   x=px*cos(swivel)+pz*sin(swivel)
   z+=pz*(cos(swivel)-1)-px*sin(swivel)
   let y=-.951+height+.085*twirl*float+stride*lift+air*(s===1?.234:.086)+.08*dash*(s===1?1:0)
   if(bound>0){
    const key=runningFoot(u,contact,path,cat,s,race)
    x=mix(x,key.x,bound);y=mix(y,key.y-.951,bound);z=mix(z,key.z,bound)
    tilt=mix(tilt,key.tilt,bound);yaw=mix(yaw,key.yaw,bound)
   }
   if(low>0){
     // Keep a split stance while resting, and glide the foot across its
     // support interval. Lift the trailing heel before advancing the knee.
     const curveLift=sin(PI*v)**2
     const lowRoll=front*.32*stride*(soft(.58*contact,contact+.09*(1-contact),u)*(1-soft(.1,.62,v)))
     const angle=lowRoll+(s<0?.34:0)*(1-stride)
     const toe=cat?.264:.187
     const arc=sole*sin(angle)+toe*(1-cos(angle))
     const footYaw=s*.182-.051+.09*lean
     const glide=travel+.057*front*length
     const slide=min(1,move*3.24)
     const footX=s*(.193+.137*lateral*stride)+side*glide*slide+arc*sin(footYaw)
     const footZ=-.031+s*.18*(1-stride)+forward*glide*slide+arc*cos(footYaw)
     const footY=sole*cos(angle)+toe*sin(angle)+.058*stride*curveLift+.063*twirl*curveLift
     x=mix(x,footX,low);y=mix(y,footY-.951,low);z=mix(z,footZ,low)
     tilt=mix(tilt,angle,low);yaw=mix(yaw,footYaw,low)
   }
   if(burst>0){
     // Point the soles down and let the lead knee stay slightly higher.
     x=mix(x,s*.181,burst)
     y=mix(y,s===1?-.622:-.774,burst)
     z=mix(z,s===1?.06:-.107,burst)
     tilt=mix(tilt,s===1?.048:.137,burst)
     yaw=mix(yaw,s*.066,burst)
   }
   if(plant){
     // Drive the left knee up while the right toe is still pushing.
     // Open the stride before the .65 footfall, then bring the heel down.
     const lead=s===1,reach=soft(.42,.65,beat)
     const trail=soft(.181,.465,beat)*(1-soft(.49,.755,beat))
     const angle=lead?.61*driveKnee:.16+.58*soft(.125,.29,beat)+.48*trail-.44*reach
     const clearance=lead?.54*driveKnee:.42*trail+.15*soft(.741,.86,beat)
     x=mix(x,s*(lead?.227+.075*driveKnee+.064*reach:.212-.107*trail+.041*reach),plant)
     z=mix(z,lead?.31-.129*driveKnee+.216*reach-.102*soft(.65,.735,beat):
       -.216-.289*soft(.105,.312,beat)+.182*trail+.054*reach+.09*soft(.759,.866,beat),plant)
     y=mix(y,-.951+.178*cos(angle)+.264*sin(angle)+clearance,plant)
     tilt=mix(tilt,angle,plant)
     yaw=mix(yaw,lead?.16+.24*driveKnee:-.52+.56*trail,plant)
   }
   if(feet){
     const dx=x-P.hips.x,dz=z-P.hips.z
     const heading=orbit+yawStep
     y+=feet(P.hips.x+dx*cos(heading)+dz*sin(heading),P.hips.z+dz*cos(heading)-dx*sin(heading))*(1-soft(-.91,-.65,y))
   }
   ik('thigh'+j,'shin'+j,'foot'+j,V(x,y,z),V(s*(.205-.152*bound+.16*Math.abs(lean)+.24*low)+.21*lean,0,1),euler(tilt,yaw,0),false,s)
 }
 if(offhand){
   forwardRig=1;hingeLift=0
   return vexMotion({model,B,P,R,D,put,ik,gun,offhand},action,{vex,a,move,sprint,pitch,aim,kick,air,down,drift,yawStep})
 }
 // Reach from the shoulder without tilting the torso. The grip travels
 // a little farther from the hand when the leg swings through a stride.
 if(cat)B.armR.position.y=R.armR.y-(.02+.035*move)*reachDown
 // Forward movement uses the same two-handed sight line as firing.
 // The elbows take up the stride. Keep a little roll and vertical travel
 // without sweeping the barrel off target before the first shot.
 const ready=cat?mix(soft(.16,.87,front),1,low):max(low,sprint)
 const steady=ready*move*(1-load)*(1-dash)
 const looseCarry=loose*(1-ready)
 const carry=looseCarry*move*(1-.68*dash)+sling,swing=sin(a-1.36)*run
 const pump=sin(2*a-1.92)*pace
 const sight=aim+(1-aim)*.74*steady
 const origin=P.chest.clone().add(V(-.144+.058*pistol-.125*throwWeight+.025*carry-.038*looseCarry*swing-.011*steady*swing-.039*sling*swing,
   (cat?.074:.105)-(.34+.3*steady)*bob+.018*pump*looseCarry-.025*land-.158*throwWeight+.024*sling*pump,-.015+.036*sling*swing+.027*swing*looseCarry+.008*swing*steady))
 const tilted=euler(-pitch-.092*kick+.29*carry+.47*throwWeight+(.072+.072*swing)*sling+.54*dash-.64*load+.16*hurt+.066*pump*looseCarry+.088*land+.009*pump*steady*loose,
     -.035-.22*load-.165*throwWeight+.062*lean+.36*carry+(-.196+.067*swing)*sling-.112*swing*looseCarry-.046*turn+.008*swing*steady*loose,
     -.13+.089*steady-(.182+.060*swing)*sling-.7*load-.11*lean+(.074*looseCarry+.021*steady)*pace*sin(a-.77)+.065*bank)
 // Let both hands follow the stock to a low, two-handed carry. The
 // head can follow the camera independently of the lowered barrel.
 const resting=cat?relax*(1-sprint)*(1-load)*(1-dash)*(1-throwWeight)*(1-max(aim,shooting)):0
 if(resting){
   tilted.slerp(euler(.52+.035*pump+.011*drift,.15+.045*swing,-.31-.028*swing),resting)
   origin.x+=.022*resting
   origin.y-=(.098-.014*pump)*resting
 }
 // Let Rose carry the barrels across her body, toward the open side of
 // the chase camera. The hands follow the stock through the same IK solve.
 const looseStep=cat?(1-max(aim,shooting))*(1-load)*(1-throwWeight)*(1-low)*(1-dash)*(1-air):0
 const stroll=looseStep*resting*pace,runCarry=looseStep*race
 const carrySwing=stroll+1.28*runCarry
 if(carrySwing){
   const sweep=sin(a-.94)
   tilted.premultiply(euler(.052*pump*carrySwing,
     -(.72+.13*sweep)*stroll-(.93+.17*sweep)*runCarry,-(.086*sweep+.032*pump)*carrySwing))
   origin.x+=(.112+.027*sweep)*stroll+(.15+.034*sweep)*runCarry
   origin.y+=(.024*pump+.015*sweep)*carrySwing
   origin.z+=.023*carrySwing
 }
 const rot=tilted.clone()
 // On a sprint shot, rotate the bore onto target immediately. Keep
 // translating the stock along the carry arc as the torso straightens.
 const sightWeight=max(aim,shooting)*(launch?1-launch.weight:1)
 if(sling&&sightWeight)rot.slerp(euler(-pitch-.092*kick,-.035,-.05),sightWeight)
 const grip=origin.add(V(-.019,.006+(.052*sight-.067*carry)*(1-resting)-.066*dash,(cat?.255:.28)+.107*pistol-.052*kick-.067*load-.032*carry).applyQuaternion(tilted))
 if(shortGun){
   // Hold the compact frame a little farther out. Lift the sights at
   // the wrist on each tap and cant the empty well toward the left hand.
   const line=max(aim,shooting)*(1-load)*(1-throwWeight)
   rot.slerp(euler(-pitch-.092*kick,-.022,-.024),line)
   rot.multiply(euler(-.14*kick,0,.19*load))
   // Bring the sights up just outside the hilt in the shoulder view.
   // Ease the elbows back in as the pistol drops to the belt.
   const ready=(1-load)*(1-throwWeight)*(1-resting)*max(0,1-carrySwing)*(1-dash)
   grip.x-=.145*ready
   grip.y+=(.102+.045*line)*ready-.085*load
   grip.add(V(0,-.018*(1-line),.08+.022*load).applyQuaternion(rot))
 }
 // Leaning into the stride can fold the wrist back onto the right shoulder.
 // Give the elbow room below the stock before solving both hands.
 if(forwardReload){
   grip.z+=.074*forwardReload
   grip.x+=.034*forwardReload
   grip.y-=(.018+.035*aim+.06*max(0,pitch))*forwardReload
 }
 // Keep the support wrist within its reachable sphere while strafing.
 put('armL')
 const support=pistol?V(.064,-.045,.024):V(.078,-.035,.109)
 const extension=support.clone().applyQuaternion(rot).add(grip).sub(P.armL)
 const extra=extension.length()-(R.forearmL.length()+R.handL.length()-.006)
 if(extra>0)grip.addScaledVector(extension.normalize(),-extra*(1-load)*(1-throwWeight))
 if(throwWeight||pistol){
   put('armR')
   const d=V(-.052,-.022,-.069).applyQuaternion(rot).add(grip).sub(P.armR)
   const excess=d.length()-R.forearmR.length()-R.handR.length()+.006
   if(excess>0)grip.addScaledVector(d.normalize(),-excess)
 }
 gun.position.copy(grip);gun.quaternion.copy(rot)
 const flare=.64+.23*move+(.29+.13*sin(a-.86))*carrySwing
 const riflePole=s=>V(s*flare+.26*swing,-1+.13*s*pace*cos(a-.36),-.37-.23*s*swing)
 for(let s of [-1,1]){
   const j=s===1?'L':'R'
   const dst=s===-1?V(-.052,-.022,-.069):support
   if(s===1&&shortGun){
     // Reach down, press a fresh cell into the grip, then settle.
     const reach=load*(1-soft(.38,.65,reload))
     dst.x+=.102*reach
     dst.y-=.134*load+.19*reach
     dst.z-=.062*load+.11*reach
   }else if(s===1){dst.x+=.115*load;dst.y-=load*(.12+.081*flip);dst.z-=load*(.17+.096*flip)}
   dst.applyQuaternion(rot).add(grip)
   let wrist=rot.clone().multiply(s===1?handL:handR)
   if(s===1)wrist.premultiply(euler(-.1,-.39,0))
   const pole=riflePole(s)
   ik('arm'+j,'forearm'+j,'hand'+j,dst,pole,wrist,true,s)
   const close=s===1?.78-.56*load:1
   put('grip'+j,euler(0,0,-s*.99*close))
   put('tip'+j,euler(0,0,-s*1.16*close))
 }
 let rightPole,leftPole,seat
 if(blade&&(!swap||swap>=.5)){
   const {turn}=blade
   const {x,y,z,a,b,roll,strength,kind,race,trail,idle}=blade.arm||blade
   const freeGrip=1-strength
   const lowGuard=(1-trail)*freeGrip
   const rot=euler(PI/2-b-.16*low*lowGuard,a,roll)
   if(block){
     // Turn the edge out so the braced wrist stays in line with the
     // forearm. From sprint, lift the blade tip up and around the hip.
     rot.multiply(euler(0,-1.51*strength,0))
     if(block<.12)rot.slerp(euler(.16,-.78,.12),4*strength*(1-strength)*race)
   }
   rot.multiply(euler(0,-.41*lowGuard,0))
   // Small breathing motion in the low guard. The point stays below the fist.
   if(poise)rot.premultiply(euler(0,.014*drift*poise,.018*drift*poise))
   const grip=P.chest.clone().add(V(x,y,z))
   // Turn the knuckles over the wrap as the arm swings out behind the
   // hip. The blade keeps its own heading through both gaits.
   const groundMove=soft(0,1,move)*(1-air)*(1-dash)
   const sweep=(.65+.25*race)*trail+(.17+.1*race)*groundMove
   seat=euler((-.66-.12*low*trail-.26*groundMove)*freeGrip,
     (.07-.16*trail+(.03+.24*race)*groundMove)*freeGrip,(-.18-sweep)*freeGrip)
   const fist=rot.clone().multiply(seat)
   const right=katanaWrist(fist,rot,freeGrip)
   put('armR')
   // A stride swings the whole arm from the shoulder. Keep the wrist
   // just short of full extension so the elbow never locks or flips.
   const span=R.forearmR.length()+R.handR.length()
   const slack=mix(.0016,.00012,groundMove)
   // Clear the thigh pistol by swinging the low guard out from the
   // shoulder. Shortening the reach here kicks the elbow up at rest.
   const carry=V(-.226-.06*lowGuard-.023*low,-.32-.014*idle+.035*low,.019-.02*idle)
     .lerp(V(-.186-.085*low,-.36+.009*swing+.055*low,-.048+.04*swing)
       .lerp(V(-.166,-.36+.008*swing,-.095+.036*swing),race),trail)
   carry.x-=(.04-.03*low)*groundMove
   carry.z-=.05*groundMove
   const target=grip.add(right).sub(P.armR)
   const reach=carry.setLength(span-slack).lerp(target,strength)
     .clampLength(.155,span-mix(slack,.006,strength))
   // Follow a shoulder arc into and out of guard so the elbow doesn't
   // fold as the hand crosses the body.
   if(blade.arm||kind==='sweep'||kind==='medium'&&slash.u===1||breaker&&beat<.16){
     reach.setLength(mix(span-slack,min(target.length(),span-.006),strength))
   }
   const elbow=V(-1.1,-.11,.93)
     .lerp(block?V(.16,-.91,-.34):V(-.84,-.9,-.31+turn*.23),strength)
   // Take the elbow around the ribs on the way into and out of guard.
   const open=strength*freeGrip
   elbow.x-=2*open
   elbow.z-=2.6*open
   const wrist=fist.multiply(handR)
   if(swap)rightPole=elbow.clone()
   ik('armR','forearmR','handR',P.armR.clone().add(reach),elbow,wrist,true,-1)
   gun.position.copy(P.handR).sub(right)
   gun.quaternion.copy(rot)
   const both=kind==='plunge'?strength:0
   const cut=block?0:blade.strength
   const free=P.chest.clone().add(V(.352-.039*swing-.11*turn,-.205+.077*swing-.06*low,.276-.24*turn-.29*cut))
   // Keep the free arm alongside the turning ribs, in front of the
   // scabbard. Carry this pose into the spin until its arm swing takes over.
   const rising=kind==='medium'?cut*soft(.04,.52,slash.u):breaker&&beat<.16?cut:0
   if(rising)free.lerp(V(.204,-.308,.116).applyQuaternion(D.chest).add(P.armL),rising)
   if(plant){
     // Pull in to turn, then throw the free arm back for balance.
     const gather=soft(.145,.38,beat),open=soft(.41,.695,beat)
     const arc=V(.19,-.081,.356).lerp(V(-.13,-.036,.208),gather).lerp(V(.307,.038,-.296),open)
     arc.x+=.92*open*(1-open)
     free.lerp(arc.add(P.armL),plant)
   }
   const lead=guard*(1-cut)
   const balance=euler(-.14+.31*swing,-.42-.31*turn,.47).multiply(handL)
   if(lead){
     // Let the open hand hang just ahead of the belt, palm in. As Rose
     // settles, ease the forearm down a little farther with the wrist.
     const offset=V(.09+.005*idle,-.38-.01*idle,.16-.015*idle)
     const relaxed=euler(-.59+.08*idle,0,-1.57+.04*idle).multiply(euler(.22,0,0))
     if(crouch){
       // Retain the forward reach over the raised knee.
       offset.lerp(V(.063-.125*poise,-.055+.057*poise-.052*idle,.335),crouch)
       relaxed.slerp(euler(-.53,-.42,.16).multiply(handL),crouch)
     }
     free.lerp(offset.add(P.armL),lead)
     balance.slerp(relaxed,lead)
   }
   free.lerp(V(.051,-.179,-.068).applyQuaternion(rot).add(gun.position),both)
   balance.slerp(rot.clone().multiply(handL),both)
   // Swing the free arm from the shoulder. A chest-relative target
   // used to fold the wrist as the shoulder overtook the hand.
   const looseArm=groundMove*(1-blade.strength)
   if(looseArm){
     const length=R.forearmL.length()+R.handL.length()-.012-.008*swing
     const clearance=.1*low+.055*max(lateral,Math.abs(yawStep))
     const arc=V(.145+clearance,-.34+.04*swing,.116+.16*swing).setLength(length)
     free.lerp(arc.add(P.armL),looseArm)
     balance.slerp(euler(-.56-.5*swing,0,-1.36+2*clearance).multiply(euler(.3,0,0)),looseArm)
   }
   if(block){
     // Brace the sword arm from below without reaching across the edge.
     const brace=soft(0,.21,block)*(1-soft(.5,.89,block))
     const target=P.handR.clone().add(V(.136,-.059,-.01)).sub(P.armL).clampLength(.14,.39)
     free.lerp(target.add(P.armL),brace)
     // Arc forward as the hand lifts from the belt, clearing the sheath.
     free.z+=.36*lead*(1-crouch)*brace*(1-brace)
     balance.slerp(euler(-.25,-1.28,.58).multiply(handL),brace)
   }
   const pole=V(.92,-.87,-.49)
   if(rising)pole.lerp(V(1,-.38,-.3).applyQuaternion(D.chest),rising*(1-plant))
   if(plant){
     // Keep the elbow behind the sweeping hand as the wrist turns out.
     const out=soft(.435,.645,beat)*soft(0,.62,plant)
     pole.lerp(V(-.16,-.94,-1.18),out)
     balance.premultiply(euler(-.47*driveKnee,2.28*out,0))
   }
   if(swap)leftPole=pole.clone()
   ik('armL','forearmL','handL',free,pole,balance,true,1)
   if(plant)put('handL',balance.slerp(D.forearmL,plant*.86),true)
   put('gripL',euler(0,0,mix(-.99*.78,-.77+.53*lead,draw)))
   put('tipL',euler(0,0,mix(-1.16*.78,-.9+.59*lead,draw)))
 }
 if(cat&&!climb&&sidearm>0&&sidearm<1){
   held=drawPistol({P,D,ik,put,gun,back,holster,handR,handL},sidearm,riflePole(-1),riflePole(1))
 }else if(swap)held=exchange({P,D,ik,put,gun,back,handR,handL,seat},swap,rightPole||riflePole(-1),leftPole||riflePole(1))
 gun.visible=!climb||(!blade&&!shortGun)
 if(freeHands){
   held=-1
   gun.visible=false
   // Ease away from the rack in joint space. Swing opposite the leg
   // on each side, bending the elbow farther as the pace increases.
   for(const s of [-1,1]){
     const j=s===1?'L':'R'
     const arc=s*cos(a-.3)*run*(forward||0)
     // Leave the relaxed right hand just outside the thigh pockets.
     const clear=s<0?(1-move)*(1-air):0
     const sweep=.14+.05*clear+.23*run+.16*race+.018*drift+arc*(.52+.34*race)+s*.29*air
     const outward=.17+.14*clear+.075*low+.23*air+.1*lateral*move+.14*dash
     const upper=euler(sweep,0,-s*(PI/2-outward))
     const bend=.29+.46*clear+.49*run+.39*race+.2*low+.24*air-.13*arc
     const blend=(n,q)=>put(n,B[n].quaternion.clone().slerp(q,freeHands))
     blend('arm'+j,D.chest.clone().invert().multiply(upper))
     blend('forearm'+j,euler(0,-s*bend,0))
     blend('hand'+j,euler(-s*.18,0,-s*.035))
     blend('grip'+j,euler(0,0,-s*(.34+.1*clear+.37*run)))
     blend('tip'+j,euler(0,0,-s*(.43+.4*run)))
   }
 }
 if(palm)dropArm({put,ik,P,D,B},drop,palm)
 if(launch)aimRocket({model,put,P,R,D,B},launch,pitch,rocketTarget)
 else if(toss>0)throwArm({put,D},toss,pitch)
 if(yawStep){
   const turn=euler(0,yawStep,0)
   // Let a lowered weapon follow Rose's shoulders. Keep a raised shotgun
   // pointed down the sight even when she is walking without zoom.
   const carry=cat?max(sprint,relax,draw*(1-block)*(1-(blade?.strength||0))):1
   const follow=yawStep*mix((1-max(aim,shooting))*.62*carry,1,reachDown)
   const upper=euler(0,follow,0)
   const rel=D.hips.clone().invert().multiply(euler(0,follow-yawStep,0)).multiply(D.hips)
   B.spine.quaternion.premultiply(rel)
   B.hips.quaternion.premultiply(turn)
   const pivot=P.spine.clone()
   const offset=pivot.clone().sub(P.hips).applyQuaternion(turn).add(P.hips)
   gun.position.sub(pivot).applyQuaternion(upper).add(offset)
   gun.quaternion.premultiply(upper)
 }
 if(orbit){
   const pivot=B.hips.position,q=euler(0,orbit,0)
   B.hips.quaternion.premultiply(q)
   gun.position.sub(pivot).applyQuaternion(q).add(pivot)
   gun.quaternion.premultiply(q)
 }
 if(back){
   // Leave room for the moving curls and settle back onto the rack
   // before the hand reaches either grip.
   back.position.set(0,0,-(.02+.012*crossStep)*upright*(1-soft(0,.16,draw)))
   back.quaternion.identity()
 }
 if(roll>0&&roll<1){
   forwardRig=1;hingeLift=0;tumble({B,P,D,put,ik,gun,cat,handR,sword:cat&&held===1},roll)
   // Flatten the stowed weapon along its own diagonal on contact.
   if(back&&roll>.31&&roll<.786){
     const normal=V(0,1,0).applyQuaternion(B.chest.getWorldQuaternion(Q()).invert())
     const spare=back.getObjectByName('Back weapon')
     const axis=V(0,1,0).applyQuaternion(spare.quaternion)
     const flat=axis.clone().projectOnPlane(normal).normalize()
     const pivot=spare.position.clone().addScaledVector(axis,.43)
     // The right shoulder rolls under first. Tilt the hilt clear early
     // and keep the longer tip parallel to the ground through recovery.
     const weight=soft(.31,.438,roll)*(1-soft(.66,.786,roll))
     const contact=soft(.454,.565,roll)*(1-soft(.624,.71,roll))
     back.quaternion.slerp(Q().setFromUnitVectors(axis,flat),weight)
     back.position.copy(pivot).sub(pivot.applyQuaternion(back.quaternion))
     const lift=(held!==0?.209:.138)*contact
     B.hips.position.y+=lift
     gun.position.y+=lift
   }
 }
 if(climb)climb.apply({B,P,R,D,ik,put,gun,cat,scale:model.parent.parent.scale.y})
 return held
 }
}
const soft=(l,h,x)=>{let t=Math.max(0,Math.min(1,(x-l)/(h-l)));return t*t*(3-2*t)}
function strideYaw(cat,speed,side,forward,crouch,sprint,diagonal){
 // Use the same travel axis for foot placement, cadence and contact time.
 // Ease out as Rose stops or rotates into a true side or backward step.
 const walk=cat?diagonal*(1-crouch)*soft(.18,2.25,speed)*soft(.045,.69,forward):0
 return mix(walk,soft(.34,.65,forward),sprint)*Math.atan2(side,forward)
}
export function cadence(cat,speed,side=0,forward=1,crouch=0,sprint=0,diagonal=1){
 const ang=strideYaw(cat,speed,side,forward,crouch,sprint,diagonal)
 if(ang)[side,forward]=[cos(ang)*side-sin(ang)*forward,cos(ang)*forward+sin(ang)*side]
 const cross=min(2.36,(cat?1.02:.938)+.188*speed+.324*Math.abs(side)+.128*max(0,-forward))
 const normal=mix(cross,cat?1.28+.11*speed:1.04+.162*speed,driveWeight(cat,speed,side,forward))
 return mix(normal+(cat?.107:.069)*sprint,.93+.343*speed+.454*Math.abs(side),crouch)
}
export function stance(cat,speed,side=0,forward=1,crouch=0,sprint=0,diagonal=1){
 const freq=cadence(cat,speed,side,forward,crouch,sprint,diagonal)
 const ang=strideYaw(cat,speed,side,forward,crouch,sprint,diagonal)
 if(ang)[side,forward]=[cos(ang)*side-sin(ang)*forward,cos(ang)*forward+sin(ang)*side]
 const lateral=Math.abs(side)
 const duration=.487-.174*soft(.94,4.41,speed)-.078*lateral
 const span=(cat?.72:.74)-.335*lateral-.066*lateral**3-.067*max(0,-forward)
 const normal=mix(min(duration,span*freq*(cat?1:1.06)/max(.1,speed)),cat?.309:min(.397,.711*freq*1.06/max(.1,speed)),driveWeight(cat,speed,side,forward))
 if(!cat)return mix(normal-.048*sprint,min(.529,(.664-.195*lateral)*freq/max(.1,speed)),crouch)
 // Limit stance by the distance the leg can cover at sprint speed.
 const run=min(normal-.067*sprint,.796*freq/max(.1,speed))
 return mix(run,min(.529,(.626-.184*lateral)*freq/max(.1,speed)),crouch)
}
