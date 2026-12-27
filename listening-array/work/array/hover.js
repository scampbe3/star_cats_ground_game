import * as T from 'three'
import {makeBike} from './hover-model.js'
import {bikeBay,makeCover} from './hover-service.js'
import {ridePose,releasePose,rideWeapon,advanceRideWeapon,cancelRideWeapon} from './ride-pose.js'
import {saddleTransfer} from './saddle-transfer.js'
import {bikeAudio} from './hover-audio.js'
import {drive,landing,hitBoost,recharge,cruise} from './hover-drive.js'
import {parkBike} from './layout.js'

const {sin,cos,abs,PI,min,max,hypot,atan2}=Math
const {damp,clamp,smoothstep,lerp}=T.MathUtils
const bay=bikeBay()
export const garageEntry=[bay.x-2.22,bay.z-.89,-1.61,-.22,bay.y]

export function fieldBike(scene,player,audio,map,obstacles,walls,range,hint){
 const bike=makeBike(),body=bike.root,cover=makeCover(),sound=bikeAudio(audio)
 const dial=document.getElementById('drive'),speed=document.getElementById('speed')
 const meter=document.getElementById('reserve'),status=document.getElementById('ignition')
 const shade=new T.Mesh(new T.PlaneGeometry(2.12,4.7),new T.MeshBasicMaterial({
   map,transparent:true,opacity:.74,color:0x100c15,depthWrite:false}))
 shade.renderOrder=3
 // A hot spot just below each impeller. The rear one spits twice when
 // the tired starter kicks in, visible even from the chase camera.
 const plumes=[1.07,-1.26].map(z=>{
   const sprite=new T.Sprite(new T.SpriteMaterial({map,color:0xff9e44,depthWrite:false,blending:T.AdditiveBlending}))
   sprite.position.set(0,.24,z)
   body.add(sprite)
   return sprite
 })
 scene.add(body,cover,shade)
 body.traverse(o=>o.castShadow=false)
 cover.position.set(bay.x,bay.y,bay.z)
 cover.rotation.y=bay.yaw
 const b={},eye=new T.Vector3(),dir=new T.Vector3()
 function bounds(){
   // Four overlapping sections keep the parked silhouette narrow across
   // diagonals. They also support jumping onto the saddle or rear rack.
   const s=sin(b.yaw),c=cos(b.yaw),u=b.covered?1.24:.86,v=b.covered?.87:.78
   const sections=[1.5,1.06,1.39,1.2].map((top,i)=>{
     const a=(i-1.5)*v,y=body.position.y-a*sin(b.pitch)
     return {x:b.x+a*s,z:b.z+a*c,w:abs(s)*v+abs(c)*u,d:abs(c)*v+abs(s)*u,
       base:y+.1,h:y+(b.covered?1.53:top)}
   })
   parkBike(sections,obstacles,walls)
 }
 function draw(t){
   body.position.set(b.x,b.height+b.lift*(.275+.022*sin(t*4.3)+.012*sin(t*9.1)),b.z)
   body.rotation.set(b.pitch,b.yaw,b.roll,'YXZ')
   shade.position.set(b.x,b.y+.038,b.z)
   shade.visible=!b.fall
   shade.rotation.set(-atan2(b.front-b.rear,2.12),b.yaw,atan2(b.left-b.right,.94),'YXZ')
   shade.rotateX(-PI/2)
   shade.material.opacity=.83-.25*b.lift
   for(const plume of plumes){
     const rear=plume.position.z<0
     plume.visible=b.lift>0
     plume.material.opacity=b.lift*(.24+.064*sin(t*35)+b.flare*(rear?.74:.44))
     plume.scale.set(1+b.flare*.3,.48+(rear?.8:.42)*b.flare,1)
     if(rear)plume.position.z=-1.26-b.flare*.34
   }
   bike.update(t,b.gear,b.lift,b.flare,b.speed)
 }
 function reset(parked){
   sound.stop()
   releasePose(player)
   player.root.rotation.set(0,0,0,'YXZ')
   dial.hidden=true
   cover.visible=true
   Object.assign(b,bay,{front:bay.y,rear:bay.y,left:bay.y,right:bay.y,startX:bay.x,startZ:bay.z,
     covered:true,stand:true,speed:0,steer:0,cool:0,flare:0,gear:0,lift:0,roll:0,pitch:0,height:bay.y,
     launch:false,stop:false,park:null,contact:null,transfer:null,warning:0,
     fall:null,safe:null,previousSafe:null,returned:false,hold:false,impact:0,splash:0})
   if(parked){
     cover.visible=false
     const {x,y,z}=parked
     Object.assign(b,parked,{startX:x,startZ:z,front:y,rear:y,left:y,right:y,height:y,covered:false,stand:false,gear:1})
   }
   draw(0);bounds()
 }
 function prompt(g){
   if(g.riding||!g.grounded||g.ladder||g.roll||g.dash||g.climb||g.slash)return ''
   const p=player.root.position
   if(abs(p.y-b.y)>.88||hypot(p.x-b.x,p.z-b.z)>2.78)return ''
   eye.copy(p);eye.y+=1.17
   dir.set(b.x,b.y+1.24,b.z).sub(eye)
   // Don't reach through garage walls. Exclude the bike's own silhouette.
   const span=dir.length()
   if(range(eye,dir.normalize(),span,true,true)<span-.01)return ''
   return b.covered?'E   Remove tarp':'E   Ride hoverbike'
 }
 function use(g){
   if(b.covered){
     cover.visible=b.covered=false
     bounds();sound.cue('canvas')
     return
   }
   parkBike([],obstacles,walls)
   b.launch=b.stand
   b.contact=null
   b.stand=false
   b.start=g.time
   b.warning=0
   b.gear=b.launch?0:1
   b.transfer=saddleTransfer(player,body,g)
   Object.assign(g,{riding:true,saddle:0,rideBlade:null,lookUntil:0,
     jumpQueue:0,stepView:0,stepHold:0,coyote:0,speedY:0,air:0,aim:0,kick:0,raised:0,hold:0,
     sprint:0,sprinting:false,crouched:false,crouch:0,jetTime:0,jetTrail:false,move:0,impact:0,
     sighted:null,canClimb:false,bladeExit:null,drive:0,bank:0,pivot:0,turn:0,gaitSpeed:0})
   g.velocity.set(0,0,0)
   player.gun.parent.position.y=.952
   hint.hidden=true
   hint.textContent=''
 }
 function control(code,g){
   if(b.transfer||b.stop||b.splash)return
   if(code==='KeyE'){
     b.stop=true
     cancelRideWeapon(g)
   }
   if(code==='KeyF'||code==='Mouse0'||code==='Mouse2')rideWeapon(g,code)
   if((code==='ShiftLeft'||code==='ShiftRight')&&hitBoost(b))sound.cue('kick')
 }
 function leave(g){
   const [x,y,z]=b.park.exit
   b.park=null;b.stop=false;b.steer=0
   sound.stop()
   bounds()
   releasePose(player)
   player.root.position.set(x,y,z)
   player.root.rotation.set(0,g.yaw+PI,0,'YXZ')
   Object.assign(g,{riding:false,saddle:0,rideBlade:null,draw:g.primary,floor:y,oldYaw:g.yaw,grounded:true,
     jetAvailable:g.boots,stepHold:0,stepOnto:null,jetTrail:false,lastContact:g.time,rest:0,staminaLow:0})
   dial.hidden=true
   hint.textContent='';hint.hidden=true
 }
 function display(g){
   dial.hidden=!!g.hideHero
   const km=Math.round(3.6*abs(b.speed))
   if(speed.textContent!==String(km))speed.textContent=km
   meter.style.transform='scaleX('+(1-b.cool/recharge)+')'
   const text=b.launch?'Ignition':b.cool>recharge-.57?'Burst':b.cool>0?'Boost  '+Math.ceil(b.cool)+'s':'Shift  Boost'
   if(status.textContent!==text)status.textContent=text
   const msg=b.stop?'Parking…':b.transfer?'Mounting…':b.hold?'Back on land   ·   Release throttle to ride':b.warning>g.time?'Find level ground with room to step off':
     b.launch?'Lifting off stand':g.rideBlade?.drawn?
     (g.time<g.rideBlade.hintUntil?'Left click ×2   Foreswing → Backswing     ·     Right click   Backswing     ·     F   Sheath':''):
     g.time-b.start<8?'W / S   Throttle / reverse     ·     A / D   Steer     ·     Space   Brake     ·     F   Draw     ·     E   Park':''
   hint.hidden=!msg||!!g.hideHero
   if(hint.textContent!==msg)hint.textContent=msg
 }
 function ride(g,keys,dt){
   const old=b.speed,previous=b.contact
   g.orbit=0
   if(b.transfer){
     const done=b.transfer.advance(dt)
     b.cool=max(0,b.cool-dt)
     ridePose(player,g.time,0,0,0,null,b.transfer.pose)
     if(!b.park&&g.time>=g.lookUntil){
       const delta=b.yaw+PI-g.yaw
       g.orbit=atan2(sin(delta),cos(delta))
       // From the garage entrance, orbit on the continuous wall side of
       // the bay. The opposite arc would pass through the narrow posts.
       if(b.launch&&g.orbit< -PI+.14)g.orbit+=2*PI
       g.yaw+=clamp(g.orbit*3,-2.5,2.5)*dt*g.saddle
       g.pitch=damp(g.pitch,-.15,4,dt)
     }
     if(done){
       b.transfer=null
       if(b.park){leave(g);return}
       sound.cue('rise')
     }
     display(g)
     return
   }
   advanceRideWeapon(g,dt,audio,b.yaw)
   if(!b.park){
     b.lift=min(1,b.lift+dt*2.05)
     b.gear=max(0,b.gear-dt*3.35)
     const wasFalling=b.fall
     drive(b,keys,dt)
     if(b.returned){
       g.yaw=b.yaw+PI;g.pitch=-.23;g.viewTime=undefined
     }else if(b.splash)cancelRideWeapon(g)
     else if(wasFalling&&!b.fall&&b.impact)sound.cue('bump')
     if(b.contact&&b.contact!==previous&&!b.contact.bank)sound.cue('bump')
     if(b.stop&&!b.launch&&!b.speed&&!b.fall?.vy){
       b.park=landing(b,bay)
       if(b.park)sound.cue('land')
       else {b.stop=false;b.warning=g.time+2.3}
     }
   }
   // Do not pitch onto a sheer drop while the belly and the other
   // impeller are still level. A continuous slope uses the full angle.
   const reach=.52+1.5*max(0,b.front-b.y,b.rear-b.y)
   const grade=-atan2(max(b.front,b.y-reach)-max(b.rear,b.y-reach),2.12)
   const pace=abs(b.speed)/cruise
   const steep=smoothstep(abs(grade),.42,1)
   const contact=b.contact
   const rock=contact?contact.dir*contact.strength*.09*sin(18*contact.time)*Math.exp(-6*contact.time):0
   const pitch=grade*(.84+.12*steep)+clamp((old-b.speed)*.005/max(.001,dt),-.029,.055)-b.flare*.034+rock
   const roll=atan2(b.left-b.right,.94)*.55+.28*b.steer*min(1,pace)
   b.pitch=damp(b.pitch,pitch,9+6*steep,dt);b.roll=damp(b.roll,roll,7.8,dt)
   // Float the belly across concave breaks in grade between the fans.
   const support=b.y+clamp((b.front+b.rear)/2-b.y,0,.36)-.13*b.impact
   b.impact=max(0,b.impact-3.8*dt)
   b.height=clamp(damp(b.height,support,17,dt),support-.115,support+.17)
   if(b.park){
     b.gear=min(1,b.gear+dt*2.85)
     b.lift=max(0,b.lift-dt*1.92)
     const settle=1-smoothstep(b.lift,0,1)
     b.pitch=lerp(b.pitch,b.park.pitch,settle)
     b.roll=lerp(b.roll,b.park.roll,settle)
     b.height=lerp(b.height,b.park.height,settle)
   }
   draw(g.time)
   const pulling=b.speed>0?keys.KeyW:keys.KeyS
   const load=pulling&&!b.stop&&!b.contact?smoothstep(-grade*Math.sign(b.speed),.34,.94):0
   sound.run(pace,g.time,b.flare,load)
   if(b.park&&!b.lift&&b.gear===1)b.transfer=saddleTransfer(player,body,g,b.park.exit)
   player.root.position.copy(body.position)
   player.root.quaternion.copy(body.quaternion)
   ridePose(player,g.time,b.speed,b.steer,b.flare,g)
   g.floor=b.y
   g.stamina=min(100,g.stamina+dt*11)
   g.bikePace=pace;g.flare=b.flare
   // Let the mouse orbit the parked or idling bike. Ease back behind
   // Rose once she gets moving, retaining some lead into a long turn.
   if(g.time>=g.lookUntil&&(b.fall||g.time-b.start<2.45||abs(b.speed)>.15||abs(b.steer)>.04)){
     const delta=b.yaw+PI-g.yaw-b.steer*.13
     g.orbit=atan2(sin(delta),cos(delta))
     g.yaw+=clamp(g.orbit*(1-Math.exp(-7*dt)),-2.5*dt,2.5*dt)
     // Carry the chase camera above the uphill fan as the nose tips over
     // a crest. Otherwise the bank catches the boom and hides the rider.
     const downhill=smoothstep(grade,.25,1)
     const tilt=lerp(grade,max(grade,atan2(b.rear-b.y,1.06)),downhill)
     const dive=b.fall?.vy<0?.72*smoothstep(-b.fall.vy,0,12):0
     g.pitch=damp(g.pitch,-.15-max(dive,tilt*(.58+.36*downhill)),3.8+4*downhill,dt)
   }
   display(g)
 }
 function idle(dt){b.cool=max(0,b.cool-dt)}
 // The five probes, landing feet and recovery points use world heights.
 // Move them together before the next drive or saddle-transfer step.
 function carry(dy,onDeck){
   function raise(q){
     q.y+=dy;q.front+=dy;q.rear+=dy;q.left+=dy;q.right+=dy
   }
   if(b.safe&&onDeck(b.safe))raise(b.safe)
   if(b.previousSafe&&onDeck(b.previousSafe))raise(b.previousSafe)
   if(b.fall||!onDeck(b))return false
   raise(b)
   b.height+=dy
   body.position.y+=dy
   shade.position.y+=dy
   if(b.park){
     b.park.height+=dy
     b.park.exit[1]+=dy
   }
   return true
 }
 return {reset,prompt,use,ride,control,idle,carry,state:b,body,cover}
}
