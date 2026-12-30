import * as T from 'three'
import {buildInterior} from './interior.js'
import {motion} from './motion.js'
import {dockFog} from './finishes.js'
import {dockX,dockY,dockZ} from './plan.js'

// Only the test start activates this isolated set. Rose, the camera and
// equipment stay in the main scene and keep their normal update cycles.
export function dryDock(scene,renderer,obstacles,walls){
 const exterior=scene.children.slice()
 const room=new T.Group()
 room.name='Crosscut · Dry Dock'
 room.position.set(dockX,dockY,dockZ)
 let active=false,kit,saved,machines,state,time=0,shadowTime=-1
 const shadows=renderer.shadowMap
 function setActive(on){
   if(on===active){
     if(on)seek(0)
     return
   }
   active=on
   if(on){
     if(!kit){
       kit=buildInterior(room,renderer,true)
       machines=motion(kit,obstacles,walls)
     }
     saved={fog:scene.fog,background:scene.background,visible:exterior.filter(o=>o.visible),
       shadows:{enabled:shadows.enabled,type:shadows.type,autoUpdate:shadows.autoUpdate}}
     for(const o of saved.visible)o.visible=false
     scene.background=new T.Color(0x0a111f)
     scene.fog=dockFog()
     Object.assign(shadows,{enabled:true,type:T.PCFSoftShadowMap,autoUpdate:false,needsUpdate:true})
     scene.add(room)
     seek(0)
   }else{
     machines.clear()
     room.removeFromParent()
     scene.fog=saved.fog;scene.background=saved.background
     Object.assign(shadows,saved.shadows,{needsUpdate:saved.shadows.enabled})
     for(const o of saved.visible)o.visible=true
     saved=null
   }
 }
 function seek(t,p,g){
   if(!active)return
   time=t
   const next=kit.update(t)
   machines.update(next,state,p,g)
   state=next
   if(!p||Math.abs(t-shadowTime)>=1/18){
     shadows.needsUpdate=true
     shadowTime=t
   }
 }
 return {setActive,seek,get state(){return state},advance(dt,p,g){seek(time+dt,p,g)}}
}
