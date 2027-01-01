import * as T from 'three'
import {release,rideCut,wield} from './ride-blade.js'
export {rideWeapon,advanceRideWeapon,cancelRideWeapon,rideControlsHint,rideBladeHint} from './ride-blade.js'

const {sin,cos,PI}=Math
const {smoothstep}=T.MathUtils
const target=new T.Vector3(),pole=new T.Vector3(),angles=new T.Euler(),rotation=new T.Quaternion()
const turn=(x,y=0,z=0)=>rotation.setFromEuler(angles.set(x,y,z,'YXZ'))
const tip=new T.Vector3(.186,-.023,-.035)

// Solve in the saddle frame. The bike already supplies pitch, bank and
// suspension travel via the player root. Only the sword arm leaves the bars.
function seated(rig){
 const {B,R,put,ik,gun}=rig
 const {t,speed,steer,boost,g,dock}=this
 const edge=rideCut(g),draw=g?.rideBlade?.u||0
 const twist=(edge?.[6]||0)*smoothstep(draw,.52,1)
 const across=edge?.[8]||0
 const ride=smoothstep(Math.abs(speed),0,12)
 // Ease out of the racing tuck to make room for the crossing forearm.
 const lean=steer*(.035+.074*ride)*(1-.5*across)
 const tuck=(.155*ride+.09*boost)*(1-.4*across)
 const breath=.013*sin(t*2.35)+.005*ride*sin(t*13.4)
 const origin=gun.parent.position.y
 // Shift forward over the left bar so the sword can clear the other
 // hand while it stays on the grip. Counter the lean at the neck.
 B.hips.position.set(-.09*lean+.045*across,1.105-origin,.013+.095*across)
 const follow=(edge?.[7]||0)*ride
 put('hips',turn(.43+.24*tuck-(.105+.06*boost)*follow,.11*follow,.18*lean-.22*across))
 put('spine',turn(.373+.53*tuck+breath-.065*draw,-.17*lean+.38*twist,.62*lean-.13*across))
 put('chest',turn(.084+.23*tuck,-.24*lean+.62*twist,.2*lean-.07*across))
 put('neck',turn(-.49-.42*tuck+.065*draw,-.52*lean-.41*twist,-.36*lean+.18*across))
 put('head',turn(-.365-.49*tuck-breath,-.92*lean+.024*sin(t*1.45)-.33*twist,-.26*lean+.14*across))
 put('mane',turn(.24+.23*ride+.034*sin(t*5.1),.45*lean,.03*sin(t*3.3)))
 put('locks',turn(.14+.21*ride+.055*sin(t*5.1-.8),.6*lean,.06*sin(t*3.3-.82)))

 // Curl away from the two barrels on the left. As Rose turns to cut
 // behind her, lower the tail beneath the blade while it still sways.
 const dip=smoothstep(-twist,.06,.38)
 function tail(i,side,lift){
   const phase=t*3.15-i*.64
   const wave=i*.25
   side+=.122*steer+wave*(.48*sin(phase)+.23*sin(t*1.72-i*.48)-.18*steer+.08*ride*sin(t*11-i))
   lift+=wave*(.51*sin(phase-1.17)+.34*sin(t*2.05-i*.85)+.24*boost)
   if(i)lift-=dip*Math.max(0,lift+(i===1?.45:.68))
   pole.copy(i===4?tip:R['tail'+(i+1)]).normalize()
   target.set(sin(side)*cos(lift),sin(lift),-cos(side)*cos(lift))
   put('tail'+i,rotation.setFromUnitVectors(pole,target),true)
 }
 tail(0,-.9-.075*sin(t*2.05),.08)
 tail(1,-1.19,-.12)
 tail(2,-1.04+.12*ride,-.39+.26*ride)
 tail(3,-.71+.12*ride,-.72+.55*ride)
 tail(4,-.2-.13*ride,-.85+.8*ride)

 for(const s of [-1,1]){
   const j=s===1?'L':'R'
   // Anchor the ball of the boot. Let the knees open around the fairing.
   target.set(s*.339,.769-origin,.128)
   pole.set(s*.66,.18,1)
   ik('thigh'+j,'shin'+j,'foot'+j,target,pole,turn(-.02,s*.115),false,s)
   // The wrists sit behind and just above the grip centres. Flex the
   // elbows as the shoulders drop into the airflow and look into the turn.
   target.set(s*.44,1.404-origin,.567)
   pole.set(s*.77,-.81,-.58)
   ik('arm'+j,'forearm'+j,'hand'+j,target,pole,turn(.09,-s*PI/2),true,s)
   put('grip'+j,turn(0,0,-s*1.18))
   put('tip'+j,turn(0,0,-s*1.37))
 }
 wield(rig,dock,draw,edge)
 this.transfer?.(rig)
}

// The scabbard remains on the chest throughout both riding poses.
const saddle={apply:seated}
const previous=new WeakMap()
export function ridePose(player,t,speed=0,steer=0,boost=0,g,transfer){
 if(!previous.has(player)){
   previous.set(player,{primary:player.primary,dock:player.back.getObjectByName('Back weapon')})
 }
 Object.assign(saddle,{t,speed,steer,boost,g,transfer,dock:previous.get(player).dock})
 player.setPrimary(g?.rideBlade?.u>=release?1:0)
 // Select the bent-knee hinge axis before replacing the whole pose.
 player.pose({t,climb:saddle,crouch:1,draw:0})
}

export function releasePose(player){
 if(!previous.has(player))return
 const {primary}=previous.get(player)
 player.setPrimary(primary)
 previous.delete(player)
 player.pose()
}
