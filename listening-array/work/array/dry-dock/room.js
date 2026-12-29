import * as T from 'three'
import {buildInterior} from './interior.js'
import {dockFog} from './finishes.js'
import {dockX,dockY,dockZ} from './plan.js'

// Only the test start activates this isolated set. Rose, the camera and
// equipment stay in the main scene and keep their normal update cycles.
export function dryDock(scene,renderer){
 const exterior=scene.children.slice()
 const room=new T.Group()
 room.name='Crosscut · Dry Dock'
 room.position.set(dockX,dockY,dockZ)
 let active=false,kit,saved
 const shadows=renderer.shadowMap
 function setActive(on){
   if(on===active)return
   active=on
   if(on){
     if(!kit)kit=buildInterior(room,renderer,true)
     saved={fog:scene.fog,background:scene.background,visible:exterior.filter(o=>o.visible),
       shadows:{enabled:shadows.enabled,type:shadows.type,autoUpdate:shadows.autoUpdate}}
     for(const o of saved.visible)o.visible=false
     scene.background=new T.Color(0x0a111f)
     scene.fog=dockFog()
     Object.assign(shadows,{enabled:true,type:T.PCFSoftShadowMap,autoUpdate:false,needsUpdate:true})
     scene.add(room)
   }else{
     room.removeFromParent()
     scene.fog=saved.fog;scene.background=saved.background
     Object.assign(shadows,saved.shadows,{needsUpdate:saved.shadows.enabled})
     for(const o of saved.visible)o.visible=true
     saved=null
   }
 }
 return {setActive,update(t){if(active)kit.update(t)}}
}
