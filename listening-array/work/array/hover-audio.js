// Reuse the game's effects bus so pausing and muting work like the jets.
// The two battered impellers idle slightly out of tune with one another.
export function bikeAudio(audio){
 let motor
 function stop(){
   if(!motor)return
   const t=audio.ctx.currentTime
   motor.bus.gain.setTargetAtTime(0,t,.06)
   for(const o of motor.fans)o.stop(t+.38)
   motor=null
 }
 function run(speed,t,flare,load){
   const c=audio.ctx
   if(!c)return
   if(!motor){
     const bus=audio.bus(audio.fx,0)
     const fans=[0,1].map(i=>{
       const o=c.createOscillator()
       o.type=i?'sine':'triangle'
       o.connect(audio.bus(bus,i?.47:1,i?.27:-.27))
       o.start()
       return o
     })
     motor={bus,fans}
   }
   // The impellers work harder and waver while hauling uphill, even
   // when the bike itself is crawling.
   const labor=load*(29+4*Math.sin(t*19))
   const now=c.currentTime,rpm=47+speed*54+flare*27+1.9*Math.sin(t*7.6)+labor
   motor.bus.gain.setTargetAtTime(.043+speed*.031+flare*.051+load*.025,now,.052)
   motor.fans[0].frequency.setTargetAtTime(rpm,now,.06)
   motor.fans[1].frequency.setTargetAtTime(2.04*rpm+2,now,.055)
 }
 function cue(name){
   if(!audio.ctx||audio.muted||audio.paused)return
   const t=audio.ctx.currentTime,b=audio.fx
   if(name==='canvas'){
     audio.hiss(b,t,3700,480,.46,.16,.72,.026)
     audio.hiss(b,t+.16,1400,210,.28,.12)
   }else if(name==='bump'){
     audio.note(b,t,'triangle',96,43,.18,.095,.006)
     audio.hiss(b,t,730,115,.16,.057)
   }else if(name==='kick'){
     for(const at of [0,.245]){
       audio.note(b,t+at,'triangle',149,48,.23,.16,.012)
       audio.hiss(b,t+at,2200,270,.25,.135,.7,.02)
     }
   }else{
     const up=name==='rise'
     audio.note(b,t,'triangle',up?52:185,up?172:43,.47,.107,.036)
     audio.hiss(b,t,up?360:1700,up?1560:270,.38,.094)
     audio.note(b,t+.35,'triangle',240,82,.096,.124)
   }
 }
 return {run,stop,cue}
}
