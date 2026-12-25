import * as T from 'three'
const v=(...a)=>new T.Vector3(...a)
const rot=(x,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const {sin,PI}=Math
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
// Shape-preserving Hermite interpolation. Stop at extrema and keep the
// velocity continuous through the weight transfer over the lip.
function track(t,...keys){
 const slope=i=>(keys[i+3]-keys[i+1])/(keys[i+2]-keys[i])
 function tangent(i){
  if(i===0||i>=keys.length-2)return 0
  const a=slope(i-2),b=slope(i)
  return a*b<=0?0:2*a*b/(a+b)
 }
 let i=0
 while(i<keys.length-4&&t>keys[i+2])i+=2
 const h=keys[i+2]-keys[i],f=(t-keys[i])/h
 return keys[i+1]+(keys[i+3]-keys[i+1])*f*f*(3-2*f)+h*f*(1-f)*((1-f)*tangent(i)-f*tangent(i+2))
}
// Local +Z points into the ledge. All anchors below are relative to the
// top front edge, so the same animation fits every face and approach height.
export function sampleClimb(u,rise=1.45,reach=.43){
 const y=track(u,0,-rise,.085,-1.405,.185,-1.45,.315,-1.244,.47,-.773,.605,-.347,.735,-.116,.9,0,1,0)
 const z=track(u,0,-reach,.118,-.404,.26,-.435,.435,-.383,.58,-.227,.71,.069,.88,.424,1,.62)
 return {u,y,z,apply:poseClimb}
}
function poseClimb({B,P,D,R,ik,put,gun,cat,scale}){
 const {u,y,z}=this
 const blend=(this.entry??1)*smooth(0,.124,u)*(1-smooth(.832,1,u))
 if(blend<=0)return
 const q0=Object.fromEntries(Object.entries(B).map(([n,b])=>[n,b.quaternion.clone()]))
 const hips=B.hips.position,original=hips.clone()
 const k=(...keys)=>track(u,...keys)
 const press=smooth(.235,.57,u)*(1-smooth(.67,.923,u))
 const lean=k(0,.19,.16,.09,.355,.41,.55,1.09,.655,1.185,.806,.85,.931,.21,1,.12)
 const tuck=k(0,.09,.19,.03,.394,.112,.531,.29,.643,.397,.735,.352,.878,.161,1,.085)
 const shift=k(0,0,.345,-.038,.586,.024,.731,.1,.9,.025,1,0)
 const hipsAngle=.034+.217*press
 // Aegis carries the shoulders farther back. Shift into the grip before
 // pushing up so its left palm stays on the lip through the transfer.
 const draw=cat?0:k(0,0,.12,.021,.25,.021,.4,.047,.465,.047,.55,0,1,0)
 const sink=cat?0:k(0,0,.345,0,.423,.019,.491,.02,.541,.047,.616,0,1,0)
 hips.copy(R.hips).add(v(shift,-tuck-sink-Math.min(.135,this.fold||0),-.041+draw))
 put('hips',rot(hipsAngle,-.17*press,.07*sin(PI*2*u)))
 put('spine',rot(lean-hipsAngle,-.061+.14*press,-.07*press))
 put('chest',rot(.029*press,.084*press,.044*press))
 put('neck',rot(-.43*lean-.05,.033))
 put('head',rot(-.37*lean-.114+.244*press,.058,-.045*press))
 if(cat){
   put('mane',rot(-.27*lean-.082,.084*sin(6*u),.13*press))
   put('locks',rot(-.178-.29*lean,.14*sin(7*u),.084))
   for(let j=0;j<5;j++){
     const a=u*8-j*.74
     put('tail'+j,rot((j<2?.185:-.102)+.161*sin(a),j===0?.564+.164*sin(a):.145*sin(a-.74),.157*sin(a-2)))
   }
 }
 // The lead boot clears the rim toe-first, takes the weight, then the
 // trailing leg swings up and settles. Root translation is shared with physics.
 // The edge moves in metres, while bone lengths and sole thicknesses
 // are model-local. Aegis has both longer limbs and a larger game scale.
 const local=(x,h,d)=>v(x,(h-y)/scale-.952,(d-z)/scale)
 for(const s of [-1,1]){
   const left=s===1,j=left?'L':'R'
   const h=left?k(0,y+.25,.177,-1.08,.304,-.72,.472,-.31,.585,.236,.638,.266,.718,.178,.872,.178,1,.178)
     :k(0,y+.213,.19,-1.233,.327,-1.185,.537,-.677,.712,-.31,.792,.215,.814,.308,.855,.324,.95,.178,1,.178)
   const d=left?k(0,z+.061,.22,-.33,.422,-.351,.52,-.319,.585,-.159,.664,.178,.731,.422,.86,.422,1,.79)
     :k(0,z-.095,.29,-.437,.51,-.57,.697,-.391,.764,-.269,.84,.044,.963,.475,1,.54)
   const tilt=left?k(0,0,.19,.588,.467,.946,.61,.115,.69,0,1,0)
     :k(0,0,.23,.694,.54,1.31,.735,1.36,.822,.474,.937,0,1,0)
   const lift=left?smooth(.26,.5,u)*(1-smooth(.626,.79,u)):smooth(.51,.74,u)*(1-smooth(.766,.932,u))
   const x=s*(.143+.117*lift)
   const boot=h+(cat?0:.149*scale-.178+.009*smooth(.80,.865,u))
   ik('thigh'+j,'shin'+j,'foot'+j,local(x,boot,d),v(s*(.62+2.52*lift),.19+lift,1),rot(tilt,s*(.14+.19*lift)),false,s)
 }
 // Rotate the carbine onto the right flank while freeing both hands.
 const sling=(this.entry??1)*smooth(0,.147,u)*(1-smooth(.74,.982,u))
 gun.position.lerp(hips.clone().add(v(-.31,.081,-.089)),sling)
 gun.quaternion.slerp(rot(-1.922,-.119,-.192),sling)
 for(const s of [-1,1]){
   const j=s===1?'L':'R'
   const release=smooth(s>0?(this.entry?.514:.461):.532,s>0?.655:.706,u)
   const place=smooth(.018,s>0?.118:.167,u)
   const grip=local(s*.234,.063+(cat?.046:.115)*(1-smooth(.061,.12,u)),.018)
   const palm=rot(.084,-s*PI/2,0)
   const free=hips.clone().add(v(s*.31,.127,.313))
   const target=grip.lerp(free,release)
   const ready=s===1&&gun.userData.unit===2?0:smooth(.718,.939,u)
   const onGun=(s===1?v(.078,-.035,.109):v(-.052,-.022,-.069)).applyQuaternion(gun.quaternion).add(gun.position)
   const fist=gun.quaternion.clone().multiply(rot(0,0,s>0?-1.92:1.18)).multiply(rot(0,-s*PI/2))
   if(s>0)fist.premultiply(rot(-.1,-.39,0))
   target.lerp(onGun,ready)
   palm.slerp(fist,ready)
   const elbow=v(s*(.89-.275*press),-.87+.968*press,-.63)
   ik('arm'+j,'forearm'+j,'hand'+j,target,elbow,palm,true,s)
   const close=.14+.7*(1-place+ready)
   put('grip'+j,rot(0,0,-s*.96*close))
   put('tip'+j,rot(0,0,-s*1.16*close))
 }
 hips.lerp(original,1-blend)
 for(const n in B){
   const free=gun.userData.unit===2&&/^(arm|forearm|hand|grip|tip)L$/.test(n)
   B[n].quaternion.slerp(q0[n],1-blend*(free?1-smooth(.655,.9,u):1))
 }
}
