import * as T from 'three'
import {buildKit} from './kit.js'
import {dress} from './dressing.js'
import {earth} from './earth.js'
import {excavate} from './dugouts.js'
import {effects} from './effects.js'
import {campSites} from './camp-solids.js'
import {plainY} from '../wastes-land.js'
import {campX,campZ,span} from './plan.js'
import {signals} from './signals.js'
import {bunks} from './bunks.js'
import {tent} from './tent.js'
import {water} from './water.js'
import {serviceBays} from './stores.js'

export function forwardCamp(scene){
 const group=new T.Group()
 group.name='Dusty Plain - Forward Camp'
 group.rotation.y=Math.PI/2
 group.position.set(campX,plainY,campZ)
 scene.add(group)
 const {stain,glow,animate}=effects(group)
 const k=buildKit(group,glow)
 earth(k)
 excavate(k)
 const B=k.at(...campSites.bunks),C=k.at(...campSites.signals),W=k.at(...campSites.water)
 tent(B,'bunk');bunks(B)
 tent(C,'command');signals(C)
 water(W)
 serviceBays(k)
 dress(k,B,C,W,stain)
 const detail=k.finish()
 animate(0)
 return (t,cam)=>{
   const p=cam.position
   const distance=Math.hypot(p.z-campZ,p.y-plainY,Math.max(0,Math.abs(p.x-campX)-span))
   group.visible=distance<715
   if(group.visible){
     detail(distance<117)
     animate(t)
   }
 }
}
