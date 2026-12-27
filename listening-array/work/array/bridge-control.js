import {Vector3,Quaternion,MathUtils} from 'three'
import {captainSwitch,setSwitch} from './badlands-sites.js'
import {bridgeSites,liftBridge} from './badlands-bridges.js'
import {moveDecks} from './layout.js'

// The winch is latched for this outing. The two far-side starts are
// downstream of the puzzle and need a route back to the mine.
export function bridgeControl(scene,obstacles,walls,audio){
 const lift=liftBridge(scene),duration=6.4
 const lookout=new Vector3(captainSwitch.x,54.43,captainSwitch.z+.5)
 const span=bridgeSites[1]
 const target=new Vector3(span.x,span.y+8,span.z)
 // Frame the two long leaves from the original control booth.
 const field=MathUtils.radToDeg(2*Math.atan(32/lookout.distanceTo(target)))
 const original=new Quaternion()
 let watch=null
 let clock=0,lowering=false,elapsed=0,position=0
 function pose(p){
   position=p
   moveDecks(p,obstacles,walls)
   setSwitch(p)
 }
 function reset(open){
   watch=null
   elapsed=open?duration:0
   lowering=false
   pose(open?1:0)
   lift(position,clock)
 }
 function at(p,g){
   const {x,y,z}=captainSwitch
   return g.grounded&&!g.riding&&!g.ladder&&!g.climb&&Math.abs(p.y-y)<.55&&Math.hypot(p.x-x,p.z-z)<1.94
 }
 function sound(hit){
   if(!audio.ctx||audio.paused||audio.muted)return
   const t=audio.ctx.currentTime,b=audio.fx
   if(hit){
     audio.note(b,t,'triangle',138,37,.46,.22)
     audio.hiss(b,t,1250,150,.31,.14)
     audio.note(b,t+.28,'sine',495,495,.22,.05)
     audio.note(b,t+.48,'sine',660,660,.36,.047)
   }else{
     audio.note(b,t,'sine',123,52,.12,.16)
     audio.hiss(b,t,1700,344,.16,.11)
     for(const d of [.12,.45])audio.note(b,t+d,'triangle',332,320,.19,.056)
   }
 }
 function pull(p,g){
   if(lowering||position===1)return
   watch={start:clock,p:p.clone(),yaw:g.yaw,pitch:g.pitch,back:Infinity}
   lowering=true
   sound(false)
 }
 function advance(dt){
   clock+=dt
   if(lowering){
     const pulse=Math.floor(elapsed*4)
     elapsed=Math.min(duration,elapsed+dt)
     const u=Math.max(0,(elapsed-.54)/(duration-.54))
     pose(u*u*(3-2*u))
     if(elapsed>=duration){
       lowering=false
       sound(true)
     }else if(pulse!==Math.floor(elapsed*4)&&u>0&&audio.ctx&&!audio.paused&&!audio.muted){
       const t=audio.ctx.currentTime,b=audio.fx
       audio.note(b,t,'triangle',60+27*Math.sin(Math.PI*u),52,.37,.083)
       audio.hiss(b,t,420,260,.18,.044)
     }
   }
   lift(position,clock)
 }
 // Lean into the missing corner pane while the lever runs. Returning
 // control early never stops the winch or alters the normal camera boom.
 function overlook(cam,p,g){
   if(!watch)return 0
   const t=clock-watch.start
   if(t>=duration+.16||p.distanceToSquared(watch.p)>.0625||g.aim>.1||
       Math.hypot(g.pitch-watch.pitch,g.yaw-watch.yaw)>.055)watch.back=Math.min(t,watch.back)
   const blend=MathUtils.smoothstep(t,0,.96)*(1-MathUtils.smoothstep(t-watch.back,0,.56))
   if(t-watch.back>=.56){watch=null;return 0}
   original.copy(cam.quaternion)
   cam.position.lerp(lookout,blend)
   cam.lookAt(target)
   cam.quaternion.slerp(original,1-blend)
   cam.fov+=(field-cam.fov)*blend
   cam.updateProjectionMatrix()
   cam.updateMatrixWorld()
   return MathUtils.smoothstep(blend,.18,.57)
 }
 function prompt(){
   if(lowering)return 'Lowering drawbridge   ·   '+Math.floor(position*100)+'%'
   return position===1?'Drawbridge lowered   ·   Road clear':'E   Lower drawbridge'
 }
 return {at,pull,advance,reset,prompt,overlook,get position(){return position}}
}
