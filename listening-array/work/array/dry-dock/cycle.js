import {berths,saddleY,shipScale,socket,ramHeight} from './plan.js'

// A single clock drives the visible equipment and the collision poses. The
// hulls are numbered in production order. Bay indices follow the floor plan.
export const period=52
const [one,two,four,three]=berths
const lift=three.seat,finish=four.seat
const dx=shipScale*socket[0],dz=shipScale*socket[1],hub=(ramHeight-saddleY)*shipScale
const mix=(a,b,t)=>a+(b-a)*t
const pi=Math.PI
export function cycle(time){
 const t=(time%period+period)%period
 function move(a,b){
   const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
   return u*u*(3-2*u)
 }
 const pulse=(a,b,c,d)=>move(a,b)-move(c,d)
 const level=(y,...keys)=>{
   for(const [a,b,h] of keys)y=mix(y,h,move(a,b))
   return y
 }
 // The two sets of jaws share the load for a moment before the lower
 // pair lets go. The first bed returns into darkness before reloading.
 const launch=level(finish,[4.8,8,12.3],[8.8,12.1,34])
 const hand=level(34,[5.6,8.45,12.3],[8.8,12.1,34])
 const first=level(one.seat,[29.5,32.3,lift])
 const second=level(two.seat,[20,22.6,lift])
 const turn=pi*move(22.8,25.8),restore=pi*(1-move(35.8,38.9))
 const third=level(lift,[9.6,12.2,finish])
 const transfer34=move(16.2,20.6),transfer23=move(28.5,32.7),transfer12=move(34.4,38.8)
 const bays=[
   {seat:level(first,[34,35.1,lift-.88],[36,41.4,-19],[42.2,46.9,one.seat]),yaw:0,
    work:1-pulse(27.6,29.35,47.1,50),build:pulse(12,27,38.9,40)},
   {seat:level(second,[28.2,29.1,lift-.88],[31,34,-.5],[37.7,39.2,lift],[40,43,two.seat]),
    yaw:turn*(1-move(30.8,34.5)),work:1-pulse(18,19.9,43.1,46),build:pulse(5,17.7,30,32)},
   {seat:level(finish,[4.8,8,12.3],[8.8,14,finish-1],[19.6,21,finish]),yaw:0,grip:hand,
    work:1-pulse(2,4.4,23.2,26),build:1-pulse(14,16,26.5,45)},
   {seat:level(third,[15.9,17,finish-1],[17,20,lift-.95],[31.7,33.1,lift]),
    yaw:pi*pulse(21,25,35.8,38.9),work:1-pulse(7.4,9.5,39,42),build:pulse(1.5,7.4,21,22)}
 ]
 // An incoming hull keeps its own transform all the way to its new seat.
 // At the wrap only the identities change. The geometry and poses coincide.
 const hulls=[
   {x:mix(one.x,two.x,transfer12),z:one.z,seat:level(first,[40,43,two.seat]),yaw:0,stage:'frame',build:move(12,27),engines:0},
   {x:two.x,z:mix(two.z,three.z,transfer23),seat:second,yaw:t<28?turn:restore,stage:'armor',build:move(5,17.7),engines:+(t>=33.35)},
   {x:mix(three.x,four.x,transfer34),z:three.z,seat:third,yaw:0,stage:'systems',build:move(26.5,45),engines:1},
   {x:four.x,z:four.z,seat:launch,yaw:0,stage:'ready',build:1,engines:t>=2.5?2:1},
   {x:one.x,z:one.z,seat:t<42?-19:bays[0].seat,yaw:0,stage:'frame',build:0,engines:0}
 ]
 // Only one left carriage exists. It hands off the unfinished ship at 4,
 // runs down the wall to feed 2, then returns with the last turbine.
 const near=pulse(23.3,28,43,47.35)
 const left={
   x:level(four.x+dx,[2.8,4.75,-28.5],[11.9,15.6,three.x+dx],[16.2,20.6,four.x+dx],
       [21.4,23.2,-28.5],[32.1,33.8,one.x+dx],[34.4,38.8,two.x+dx],[39.3,42.9,-28.5],[47.5,50.35,four.x+dx]),
   y:mix(finish,lift,near)+hub,z:mix(four.z,one.z,near)+dz,
   spin:pi*(6*move(.1,2.5)+2*pulse(15.45,16.1,20.9,21.45)+2*pulse(33.7,34.35,39,39.5)+2*move(50.25,51.8)),
   grip:1-pulse(2.45,2.86,15.45,16)+pulse(33.7,34.25,39,39.5)-pulse(20.95,21.42,50.3,51),
   load:t<2.5||t>=46,feed:t<2.5?1:move(46,47.45)
 }
 const right={
   x:level(28.5,[25.9,28.1,two.x-dx],[33.65,35.7,28.5]),y:lift+hub,
   z:mix(two.z,three.z,transfer23+move(40,47)*-1)+dz,
   spin:-pi*(2*move(27.65,28.42)+6*move(32.7,33.35)),
   grip:pulse(27.9,28.46,33.35,33.7),load:t<33.35||t>=45,feed:t<33.35?1:move(45,46.85)
 }
 return {t,bays,hulls,presses:[left,right]}
}
