import {centre,gates} from './gate-plan.js'

// The slider is the collider. Traversal, camera and weapon rays use the
// same offset as the brass split in the seal, even halfway through a stroke.
export function gateMotion(meshes,shapes,boxes,padded,audio){
 const motors=gates.map(g=>({...g,leaves:[],t:0,hold:0,opening:false}))
 for(const b of shapes)if(b.motor!==undefined){
   const motor=motors[b.motor],name=motor.id+(b.sign<0?'L':'R')
   const mesh=meshes.find(([m,group])=>group===name)[0]
   mesh.castShadow=false
   motor.leaves.push({b,mesh})
 }
 function pose(g){
   const f=g.t*g.t*(3-2*g.t)
   for(const {b,mesh} of g.leaves){
     const offset=f*b.sign*b.travel
     b.x=b.closed+offset
     mesh.position.x=offset;mesh.updateMatrix()
     for(const [a,pad] of [[boxes[b.id],0],[padded[b.id],.17]]){
       a.min.x=b.x-b.w*.5-pad;a.max.x=b.x+b.w*.5+pad
     }
   }
 }
 function sound(opening,done,outer){
   if(!audio.ctx||audio.muted||audio.paused)return
   const t=audio.ctx.currentTime,b=audio.fx
   if(done){
     audio.note(b,t,'sine',outer?106:122,42,.19,.156)
     audio.hiss(b,t,860,180,.14,.123)
   }else{
     audio.hiss(b,t,opening?440:1090,opening?1190:310,.51,.102,1.32,.07)
     audio.note(b,t,'triangle',opening?53:121,opening?114:45,.52,.096,.076)
   }
 }
 function advance(dt,p){
   const dx=Math.abs(p.x-centre)
   for(const g of motors){
     const dz=Math.abs(p.z-g.z),prev=g.t
     const near=dx<g.w+1.28&&dz<5.35&&p.y<g.h+1.4
     const occupied=dx<g.w+.88&&dz<1.12
     // Leave time for the trailing camera and reverse immediately on return.
     if(near||occupied)g.hold=.68
     else g.hold=Math.max(0,g.hold-dt)
     const opening=g.hold>0
     if(!opening&&!g.t)continue
     if(opening===g.opening&&g.t===1)continue
     if(opening!==g.opening){
       g.opening=opening
       sound(opening,false,g.id==='court')
     }
     g.t=opening?Math.min(1,g.t+dt/.58):Math.max(0,g.t-dt/.82)
     if(prev!==g.t){
       pose(g)
       if(g.t===0||g.t===1)sound(opening,true,g.id==='court')
     }
   }
 }
 function reset(){
   for(const g of motors){g.hold=g.t=0;g.opening=false;pose(g)}
 }
 return {advance,reset,motors}
}
