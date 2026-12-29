import {MathUtils} from 'three'
import {setGate} from './crosscut/index.js'
import {interior} from './space.js'

const {smoothstep,lerp}=MathUtils
const {abs,hypot,PI,atan2,sin,cos,min,max}=Math
const scanTime=2.44,releaseTime=2.56

// A single E interaction owns the threshold, including the short walk
// through the open leaves. Only simulation ticks can advance this sequence.
export function threshold(audio,onSwap){
 const cover=document.getElementById('passage')
 let trip=null
 function reset(){
   trip=null
   cover.style.opacity='0'
   setGate(0,0)
 }
 function prompt(p,g){
   if(trip||!g.grounded||g.dash||g.roll||g.climb||g.ladder||g.slash||g.riding||g.reload)return ''
   if(interior){
     const {x,z}=interior.plan.gatePos
     return abs(p.x-x)<2.31&&p.z>=z-3.7&&abs(p.y-1.34)<.15?'E   Return to mountain grotto':''
   }
   return abs(p.x-199.5)<=1.76&&p.z>=-675.48&&p.z<=-670.64&&abs(p.y-84.075)<.19?'E   Scan and enter temple':''
 }
 function start(g,p,lost=false){
   if(trip)return
   const to=lost?'recover':interior?'summit':'hub'
   const approach= MathUtils.clamp(hypot(199.5-p.x,-672.01-p.z)/3.1,.44,1.25)
   trip={to,age:0,approach,origin:p.clone(),yaw:g.yaw,pitch:g.pitch,phase:'out'}
   if(!lost)audio.play('click')
 }
 function signal(kind){
   if(!audio.ctx||audio.muted||audio.paused)return
   const t=audio.ctx.currentTime,b=audio.fx
   if(kind==='inspect'){
     audio.note(b,t,'sine',1110,410,1.31,.046,.095,.96)
     audio.hiss(b,t,4430,1760,1.28,.043,1.7,.14)
   }else if(kind==='unlock'){
     audio.note(b,t,'sine',654,654,.15,.058)
     audio.note(b,t+.11,'sine',980,980,.24,.048)
     audio.hiss(b,t,1530,160,.24,.21,1.1)
     audio.note(b,t,'triangle',126,51,.36,.13)
   }else if(kind==='open'){
     audio.hiss(b,t,170,530,2.17,.145,1.3,.25)
     audio.note(b,t,'triangle',55,83,2.12,.086,.19,1.38)
   }else{
     audio.note(b,t,'triangle',99,37,.36,.17)
     audio.hiss(b,t,820,156,.21,.18)
   }
 }
 function advance(dt,g,p){
   const move=trip
   if(move.phase==='black'){
     // A fully opaque frame has already painted. Leave it opaque through
     // construction, GPU upload and the first render of the destination.
     onSwap(move.to)
     setGate(0,0)
     move.age=0;move.phase='in'
     return
   }
   const prev=move.age,t=move.age+=dt
   if(move.phase==='in'){
     const alpha=1-smoothstep(t,.07,.55)
     cover.style.opacity=alpha
     if(alpha===0)trip=null
     return
   }
   let fade=0
   if(move.to==='hub'){
     const a=move.approach,aligned=smoothstep(t,0,a)
     const inspect=a*.67,unlock=inspect+scanTime,opened=unlock+releaseTime
     const scan=MathUtils.clamp((t-inspect)/scanTime,0,1)
     const open=MathUtils.clamp((t-unlock)/releaseTime,0,1)
     setGate(scan,open)
     for(const [stamp,id] of [[inspect+.51,'inspect'],[unlock,'unlock'],[unlock+.43,'open'],[opened-.07,'stop']])
       if(prev<stamp&&t>=stamp)signal(id)
     const walk=max(0,t-opened+.18),stride=walk<.24?walk*walk/.48:walk-.12
     const turn=smoothstep(t,0,min(.61,a+.06))
     g.yaw=move.yaw+atan2(sin(PI-move.yaw),cos(PI-move.yaw))*turn
     g.pitch=lerp(move.pitch,.124,turn)-.074*smoothstep(walk,0,.84)
     p.set(lerp(move.origin.x,199.5,aligned),84.075,lerp(move.origin.z,-672.01,aligned)+stride*2.92)
     fade=smoothstep(walk,.63,1.09)
   }else fade=smoothstep(t,0,move.to==='recover'?.3:.4)
   cover.style.opacity=fade
   if(fade===1)move.phase='black'
 }
 return {prompt,start,advance,reset,get busy(){return !!trip},get phase(){return trip?.phase},get entering(){return trip?.to==='hub'&&trip.phase==='out'}}
}
