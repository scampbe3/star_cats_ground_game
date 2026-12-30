import {ropeCamp,labStation} from './field-stations.js'
import {sunhouse} from './sunhouse.js'
import {river} from './river.js'
import {lookout} from './lookout.js'
import {summit} from './summit.js'
import {highland} from './highland.js'
import {sluice} from './sluice.js'
import {resonator} from './resonator.js'
import {botanical} from './botanical.js'
import {campus} from './campus.js'
import {crossing} from './crosswater.js'
import {archiveWater} from './archive-water.js'
import {vault} from './vault.js'
import {receiver} from './receiver.js'

export function research(solid,k,ivy,scene){
 ropeCamp(solid,k)
 crossing(solid,k,ivy)
 sunhouse(solid,k,ivy,scene)
 if(k)receiver(k)
 campus(solid,k,ivy,scene)
 labStation(solid,k)
 const updates=[lookout(solid,k,ivy,scene),river(solid,k,ivy,scene),summit(solid,k,ivy,scene),highland(solid,k,ivy,scene),
  vault(solid,k,ivy,scene),k?archiveWater(scene):null,botanical(solid,k,ivy,scene),sluice(solid,k,ivy,scene),resonator(solid,k,ivy,scene)]
 return (t,cam,visitor)=>{for(const f of updates)f?.(t,cam,visitor)}
}
export function researchVisible(tag,x,z){
 switch(tag){
 case 'receiver':return z< -120
 case 'pumphut':return Math.hypot(58-x,z+284)<86
 case 'sunhouse':return Math.hypot(153-x,z+303)<187
 case 'viaduct':return Math.hypot(145-x,z+345)<185
 case 'island':return z< -184
 case 'vaultNear':return Math.hypot(59-x,z+417)<80
 case 'labNear':return Math.hypot(117-x,z+393)<75
 case 'floraDetail':return Math.hypot(101-x,z+439)<85
 case 'bathDetail':return Math.hypot(200-x,z+392)<86
 case 'forkInside':return Math.hypot(148-x,z+480)<84
 case 'riverNear':return Math.hypot(180-x,z+426)<133
 case 'sluiceNear':return Math.hypot(202-x,z+505)<95
 case 'summitDetail':return Math.hypot(x-205,z+528)<105
 case 'islandHighland':return z< -255
 case 'summitRock':return z< -177
 case 'summit':return z< -257
 default:return z< -200
 }
}
