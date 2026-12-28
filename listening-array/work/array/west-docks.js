import {foreground} from './foreground.js'
import {dockRubble} from './dock-rubble.js'
import {brokenCargo} from './dock-cargo.js'
import {incline,handrail} from './incline.js'
import {dockCradle} from './dock-cradle.js'
import {dockBerths} from './dock-berths.js'
import {dockLift,liftSouth,liftWest} from './dock-lift.js'
import {channelRails} from './dock-rails.js'
import {dockWear} from './dock-wear.js'
import {serviceBays} from './dock-service.js'

const step={step:true},steel=0x464958,ash=0x898893,cement=0xb2aeb0
const paint=0xef9d3a,oxide=0x934128,dark=0x262735
const {ceil,hypot,min,max}=Math
// West is -X. Both decks sit 1.2 m above the tide; Z increases to the
// viewer's right in the view from outside the gate.
const deck=-12.8
export function westDocks(solid,k,ivy){
 k?.group('lanternDocks')
 const {beam,slab}=k||{}
 function block(x,X,y,Y,z,Z,c=ash,m='wall',flags){
   solid?.(x,X,y,Y,z,Z,flags)
   slab?.(x,X,y,Y,z,Z,c,m)
 }
 function rail(x,z,X,Z,y,Y=y){
   handrail(solid,[x,y+1.09,z],[X,Y+1.09,Z],.072,1.09)
   if(!k)return
   const n=ceil(hypot(X-x,Z-z)/2)
   for(let j=0;j<=n;j++){
     const u=j/n,a=x+u*(X-x),b=z+u*(Z-z),t=y+u*(Y-y)
     beam([a,t-.12,b],[a,t+1.105,b],.067,oxide,'iron',5)
     slab(a-.107,a+.107,t-.08,t+.12,b-.107,b+.107,steel,'iron')
   }
   for(const h of [.43,1.09])beam([x,y+h,z],[X,Y+h,Z],h>1?.082:.052,h>1?paint:oxide)
 }
 function landing(x,X,z,Z,h){
   block(x,X,h-.4,h,z,Z,cement,'floor',step)
   slab?.(x+.025,X-.025,h-.56,h-.37,z+.025,Z-.025,steel,'iron')
   if(!k)return
   for(const a of [z+.28,Z-.28]){
     beam([x+.17,h-.58,a],[X-.1,h-.58,a],.125,dark,'iron',4,true)
     if(X===-190)beam([x+.35,h-.6,a],[X-.05,h-2.18,a],.14,oxide,'iron',4,true)
   }
 }
 // Each flight uses one analytical grade and shallow, individually
 // bounded treads. This leaves the space below upper flights walkable.
 function descend(x,X,z,Z,y,Y){
   const n=Math.round((y-Y)/.2),flight=incline('z',z,Z,y,Y)
   for(let i=0;i<n;i++){
     const a=z+(Z-z)*i/n,b=z+(Z-z)*(i+1)/n,t=y-.2*i
     block(x,X,t-.41,t,min(a,b),max(a,b),cement,'floor',flight)
     slab?.(x+.05,X-.05,t-.094,t+.009,b-.043,b+.043,i%5===0?paint:steel,'iron')
   }
   for(const a of [x+.11,X-.11]){
     rail(a,z,a,Z,y,Y)
     beam?.([a,y-.26,z],[a,Y-.26,Z],.18,steel,'iron',4,true)
   }
 }
 for(const n of [-300,-236]){
   // The Lantern crosswalk extends one more two-metre tile over both slips.
   const edge=n===-236?-200:-198
   block(edge,-190,-15.4,deck,n,n+44,cement,'floor',{...step,dockSurface:true})
   for(const z of [n,n+44])slab?.(edge,-190,-15,-13.68,z-.02,z+.02,0x56605b)
 }
 // Broken quay: long straight stair facing the lift bed.
 landing(-193.6,-190,-261.9,-258.3,4)
 rail(-193.49,-258.4,-190,-258.4,4)
 rail(-193.49,-261.9,-193.49,-258.4,4)
 descend(-193.6,-190.1,-261.9,-275.76,4,-4.4)
 landing(-193.6,-190,-279.36,-275.76,-4.4)
 rail(-193.49,-279.36,-193.49,-275.76,-4.4)
 descend(-193.6,-190.1,-279.36,-293.22,-4.4,deck)
 // Lantern: folded path above the apron. Both changes of direction
 // have full width landings, with room to turn behind the handrails.
 // Identical north turns. The car goes straight past the -7.2 turn.
 for(const y of [4,-7.2]){
   landing(-196.6,-190,liftSouth,-224.6,y)
   rail(-196.49,liftSouth+.11,liftWest-.11,liftSouth+.11,y)
   rail(-196.49,liftSouth+.11,-196.49,-224.6,y)
 }
 rail(-196.49,-224.71,-193.3,-224.71,4)
 descend(-193.3,-190.1,-224.6,-213.4,4,-.8)
 landing(-196.6,-190,-213.4,-210.2,-.8)
 rail(-196.49,-210.31,-190,-210.31,-.8)
 rail(-196.49,-213.4,-196.49,-210.31,-.8)
 descend(-196.6,-193.4,-213.4,-224.6,-.8,-7.2)
 descend(-193.3,-190.1,-224.6,-214.8,-7.2,deck)
 // Both turning platforms are carried by the wall brackets.
 dockRubble(solid,k)
 foreground(()=>brokenCargo(solid,k))
 serviceBays(solid,k,ivy)
 dockCradle(solid,k,ivy)
 dockBerths(solid,k,ivy)
 channelRails(solid,k)
 if(k)dockWear(k,ivy)
 dockLift(solid,k)
}
