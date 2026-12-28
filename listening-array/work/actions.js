import * as T from 'three'
import {katanaWrist} from './weapon-exchange.js'
const V=(...x)=>new T.Vector3(...x)
const q=(x,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const {sin,cos,PI}=Math, smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
// Smooth timing knots. Preserve extrema without overshooting joint limits.
function track(t,...k){
 let i=0
 while(i<k.length-4 && t>k[i+2])i+=2
 function tangent(j){
   if(!j||j>=k.length-2)return 0
   const a=(k[j+1]-k[j-1])/(k[j]-k[j-2]),b=(k[j+3]-k[j+1])/(k[j+2]-k[j])
   return a*b<=0?0:2*a*b/(a+b)
 }
 const h=k[i+2]-k[i],x=(t-k[i])/h
 return k[i+1]+(k[i+3]-k[i+1])*x*x*(3-2*x)+h*x*(1-x)*((1-x)*tangent(i)-x*tangent(i+2))
}
// Pull the support hand down beside the hip, roll the palm up, then
// let the fingers uncurl as the wrist sweeps out from underneath the base.
export function dropArm({put,ik,P,D,B},u,weight){
 const k=(...keys)=>track(u,...keys)
 const shoulder=P.armL
 const target=V(
   k(0,.07,.19,.17,.33,.15,.46,.225,.64,.17,1,.08),
   k(0,-.20,.20,-.337,.30,-.386,.42,-.302,.58,-.215,.76,-.23,1,-.11),
   k(0,.12,.17,-.128,.24,-.073,.34,.14,.48,.23,.69,.18,1,.27))
 target.clampLength(.18,.432).add(shoulder)
 const wrist=q(k(0,.24,.20,.22,.34,.04,.52,-.35,.74,.1,1,.12),
   k(0,0,.23,-.14,.34,-.25,.49,.19,.72,-.3,1,-.3),-.08)
   .multiply(q(0,PI/2,PI))
 const dest=P.handL.clone().lerp(target,weight)
 const pole=V(.69,-1,-.36).lerp(V(.91,-.42,-1.32),weight)
 ik('armL','forearmL','handL',dest,pole,D.handL.clone().slerp(wrist,weight),true,1)
 const curl=k(0,.65,.19,.45,.28,.4,.36,.025,.57,.08,.75,.46,1,.7)
 for(const [bone,angle] of [['gripL',-.99],['tipL',-1.16]]){
   put(bone,B[bone].quaternion.clone().slerp(q(0,0,angle*curl),weight))
 }
}
// The throwing shoulder leads, then the forearm unfolds and the wrist
// overtakes the elbow. Release is at 0.50 seconds of the 0.82s action.
export function throwArm({put,D},u,pitch){
 const k=(...keys)=>track(u,...keys)
 const w=smooth(0,.21,u)*(1-smooth(.78,1,u))
 const lead=smooth(.42,.58,u)*(1-smooth(.665,.835,u))
 const arm=k(0,-.22,.195,.054,.34,1.14,.443,2.11,.522,3.51,.61,4.56,.727,5.49,.851,5.71,1,5.74)
 const fore=k(0,-1.43,.16,-1.32,.31,-.085,.395,1.52,.518,2.43,.61,4.03,.714,5.38,.805,5.48,1,4.98)
 const bank=k(0,-1.21,.215,-.49,.38,-.57,.5,-.98,.61,-1.375,.744,-1.87,1,-1.33)
 const twist=k(0,-.46,.212,-.26,.4,-.12,.588,.061,.737,-.33,1,-.23)
 const elbow=q(arm-.54*pitch*lead,twist,bank)
 const lower=q(fore-.64*pitch*lead,twist*.92,-1.36-.255*lead)
 const wrist=q(fore+.069-.59*pitch*lead,twist,-1.34-.31*lead)
 const putArm=(n,r)=>put(n,D[n].clone().slerp(r,w),true)
 putArm('armL',elbow);putArm('forearmL',lower);putArm('handL',wrist)
 const close=.74-.68*smooth(.575,.641,u)*(1-smooth(.802,.986,u))
 put('gripL',q(0,0,-.99*close))
 put('tipL',q(0,0,-1.16*close))
}
// Fold the limbs in a frame attached to the pelvis, then turn the entire
// body through one revolution. The weapon travels in the same frame.
export function tumble({B,P,D,put,ik,gun,cat,handR,sword},u){
 const k=(...keys)=>track(u,...keys)
 const weight=smooth(0,.174,u)*(1-smooth(.812,1,u))
 const saved=weight<1?Object.values(B).map(b=>b.quaternion.clone()):null
 const p0=B.hips.position.clone()
 const tilt=k(0,0,.115,.135,.217,.545,.335,1.34,.465,2.73,.573,3.95,.7,5.24,.835,6.073,1,2*PI)
 const shoulder=k(0,0,.175,.12,.34,.451,.5,.375,.65,-.207,.85,-.1,1,0)
 const turn=q(tilt).multiply(q(0,.13*sin(PI*2*u),-shoulder))
 const tuck=k(0,.1,.17,.42,.3,.93,.462,1,.62,.97,.79,.54,1,.2)
 const hips=B.hips.position.set(0,0,0)
 put('hips')
 put('spine',q(.15+.56*tuck,.17*tuck,-.21*tuck))
 put('chest',q(.12+.47*tuck,-.14*tuck,-.24*tuck))
 put('neck',q(.54*tuck,-.23*tuck,.2*tuck))
 put('head',q(.585*tuck,-.19*tuck,.11*tuck))
 if(cat){
   put('mane',q(-.49*tuck,.14*tuck,.12*tuck))
   put('locks',q(-.51*tuck,.24*tuck,.12*tuck))
   // Fold beside the hip, clear of the stowed blade as the hips turn.
   put('tail0',q(.096+.29*tuck,-.81*tuck,.09*tuck-.86))
   put('tail1',q(.28,-.415*tuck,.35*tuck))
   put('tail2',q(-.22,.055,.68*tuck))
   put('tail3',q(-.23,.14,.512*tuck))
   put('tail4',q(-.18,.05,.215*tuck))
 }
 for(const s of [1,-1]){
   const j=s===1?'L':'R'
   const lead=s===1
   const y=lead?k(0,-.772,.166,-.482,.305,-.296,.472,-.121,.636,-.192,.787,-.365,1,-.792)
     :k(0,-.773,.176,-.386,.28,-.394,.484,-.236,.615,-.208,.79,-.296,1,-.763)
   const z=lead?k(0,.112,.15,.025,.32,-.221,.49,-.043,.636,.107,.784,.35,1,.041)
     :k(0,-.105,.175,-.414,.347,-.268,.482,-.107,.581,.041,.722,.061,.847,-.072,1,-.089)
   const ankle=lead?k(0,0,.195,.17,.4,.394,.578,.369,.78,.167,1,0)
     :k(0,.05,.22,.902,.414,.479,.66,.487,.798,.78,1,0)
   // Aegis has a longer shin, so let the push-off and recovery boots
   // reach farther from the pelvis than the cat's folded legs.
   const reach=cat?0:.102-.074*tuck
   ik('thigh'+j,'shin'+j,'foot'+j,V(s*(.165+.055*tuck),y-reach,z),V(s*.24,.25*tuck,1),q(ankle,s*.136),false,s)
 }
 let grip,carry
 if(sword){
   // Pass the point under the bracing hand, then carry the blade out
   // over the knees before the boots swing through.
   const enter=1-smooth(.11,.22,u),across=smooth(.265,.47,u)
   const rise=smooth(.405,.54,u),exit=smooth(.74,.9,u)
   grip=V(-.105-.045*across,.027+.055*rise+.046*enter+.06*exit,
     .389+.187*across+.066*enter-.06*exit)
   carry=q(1.79-.15*rise-.094*enter,1.59-.19*across-.27*exit).multiply(q(0,-1.17))
 }else{
   const draw=cat?0:tuck
   grip=V(-.279+.037*draw,.126+.105*(1-tuck)-.081*draw,.318-.027*draw)
   carry=q(-.034,1.434,-.173)
 }
 const right=(sword?katanaWrist(carry,carry):V(-.052,-.022,-.069).applyQuaternion(carry)).add(grip)
 const elbow=sword?V(-1,-1.5,-.2):V(-.87,-.79,-.17)
 ik('armR','forearmR','handR',right,elbow,carry.clone().multiply(handR),true,-1)
 grip.add(P.handR).sub(right)
 const plant=smooth(.108,.303,u)*(1-smooth(.315,.476,u))
 const brace=V(.306,.044+.119*tuck,.38+.241*plant)
 if(sword)brace.y+=.16*(1-smooth(.16,.27,u))
 ik('armL','forearmL','handL',brace,V(1,-.45,.36),q(.42,-1.321,-1.136),true,1)
 for(const j of ['L','R']){
   const close=j==='L'?-.21:1
   put('grip'+j,q(0,0,close*.99))
   put('tip'+j,q(0,0,close*1.16))
 }
 // Center height follows the skinned support envelope. Roll from foot
 // through the bracing hand and shoulder to the opposite boot.
 const height=cat?k(0,.985,.053,.936,.1,.887,.143,.808,.18,.73,.21,.673,.259,.593,
   .292,.587,.327,.602,.382,.631,.424,.648,.46,.6,.5,.517,.535,.417,
   .569,.294,.601,.226,.639,.213,.673,.244,.694,.293,.72,.348,.743,.404,.774,.533,
   .813,.649,.851,.743,.881,.834,.91,.891,.96,.979,1,.985):
   k(0,1.05,.093,.938,.149,.797,.18,.728,.206,.666,.25,.584,.271,.594,
     .30,.627,.327,.648,.346,.636,.376,.59,.4,.582,.43,.532,.448,.502,.467,.486,
     .485,.449,.51,.37,.539,.251,.566,.172,.592,.153,.638,.133,.651,.15,.675,.224,
     .708,.314,.733,.374,.758,.468,.791,.584,.82,.661,.845,.746,.89,.875,1,1.05)
 hips.set(.106*sin(2*PI*u),height-.952,.079)
 B.hips.quaternion.copy(turn)
 const armed=turn.clone().multiply(carry)
 const pos=grip.applyQuaternion(turn).add(hips)
 if(saved){
   Object.values(B).forEach((b,i)=>b.quaternion.slerp(saved[i],1-weight))
   hips.lerp(p0,1-weight)
 }
 gun.position.lerp(pos,weight)
 if(sword&&saved){
   // Both the trailing sprint carry and low guard come around the
   // outside of the hip. Guide the point forward through the blend.
   const guide=q(1.67,-.36).multiply(q(0,-.7))
   gun.quaternion.slerp(guide,weight).slerp(guide.slerp(armed,weight),weight)
 }else gun.quaternion.slerp(armed,weight)
 if(saved){
   // During the tuck and recovery the elbow follows an arc. Derive the
   // grip from that arc instead of sliding the hand along the grip.
   for(const n of ['hips','spine','chest','armR','forearmR','handR'])put(n,B[n].quaternion)
   const offset=sword?katanaWrist(D.handR.clone().multiply(handR.clone().invert()),gun.quaternion)
     :V(-.052,-.022,-.069).applyQuaternion(gun.quaternion)
   gun.position.copy(P.handR).sub(offset)
   // The incoming step may already have one foot planted. Respect both
   // heel and toe heights during the short contact blend.
   let lift=0
   for(const j of ['L','R']){
     for(const n of ['thigh'+j,'shin'+j,'foot'+j])put(n,B[n].quaternion)
     for(const z of cat?[-.087,.264]:[-.092,.187]){
       const y=P['foot'+j].y+.952+V(0,cat?-.178:-.149,z).applyQuaternion(D['foot'+j]).y
       lift=Math.max(lift,-y)
     }
   }
   hips.y+=lift
   gun.position.y+=lift
 }
}
