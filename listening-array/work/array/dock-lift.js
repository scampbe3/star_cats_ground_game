// The loading platform sits in the cut-out at the west corner of Lantern
// Court. Its back is concrete, but the face overlooking the channel is open.
const foot=-12.8,travel=16.8,deck=foot+.03,seconds=5
// Both stacked landings meet the south side of the car. Its west edge
// marks the end of the opening in each landing rail.
export const liftNorth=-232,liftSouth=-227.8,liftWest=-194
const x=liftWest+2,z=(liftNorth+liftSouth)/2
const oil=0x242933,steel=0x535865,tread=0x868285,rust=0x995023,
      ochre=0xd99039,silver=0xbdc4c8

export function dockLift(solid,kit){
 const l=liftWest,r=x+2,n=liftNorth,s=liftSouth
 solid?.(r,r+.3,foot,2.7,n,s)
 solid?.(l,r,deck+travel-.36,deck+travel,n,s,{dockPlatform:true,step:true})
 solid?.(x-.39,x+.39,foot,deck+travel-.36,z-.39,z+.39,{dockPiston:true})
 if(!kit)return
 const {group,slab,beam}=kit
 const box=(a,b,y,h,u,v,c)=>slab(a,b,y,h,u,v,c,'iron')
 const tube=(y,h,w,c)=>beam([x,y,z],[x,h,z],w,c,'iron',16,true)
 group('lanternDocks')
 slab(r,r+.3,foot,2.7,n,s,0x888891,'wall')
 // Guide rails set into the backing, stopping short of the upper sill.
 for(const u of [n+.34,s-.34]){
   box(r-.065,r,foot,3.94,u-.16,u+.16,oil)
   box(r-.12,r-.06,foot,3.94,u-.045,u+.045,steel)
   for(let j=0;j<8;j++){
     const y=foot+.6+2.1*j
     for(const v of [u-.117,u+.117])beam([r-.065,y,v],[r-.09,y,v],.041,rust,'iron',6,true)
   }
 }
 // The descending ram disappears into the apron. Each sleeve is drawn at
 // full extension and scaled from the floor, without scaling its end cap.
 const top=deck+travel
 group('lanternDockRam')
 tube(foot,top-.33,.24,silver)
 tube(foot,foot+travel*.46,.39,steel)
 for(const h of [.02,.09,.415,.45]){
   const y=foot+travel*h
   tube(y,y+.14,.437,h<.1?oil:rust)
 }
 group('lanternDockCar')
 tube(top-.44,top-.275,.49,oil)
 tube(top-.412,top-.338,.5,ochre)
 // Frame, open steel grating and bolted perimeter. Leave both ends free
 // of handrails so the entire width is usable from either landing.
 for(const d of [-1,1]){
   const a=x+d*1.91,v=z+d*2.01
   box(a-.09,a+.09,top-.28,top,n,s,steel)
   box(a-.094,a+.094,top-.148,top-.058,n-.008,s+.008,rust)
   box(l+.18,r-.18,top-.28,top,v-.09,v+.09,steel)
   box(l+.18,r-.18,top-.145,top-.055,v-.095,v+.095,rust)
   for(let j=-3;j<=3;j++){
     const u=z+.59*j
     box(a-.067,a+.067,top,top+.006,u-.152,u+.152,ochre)
     beam([a,top,u+.24],[a,top+.018,u+.24],.047,oil,'iron',6,true)
   }
   box(x+d*.84-.061,x+d*.84+.061,top-.34,top-.108,n+.15,s-.15,oil)
 }
 for(let j=-21;j<=21;j++){
   const u=x+j*.085
   box(u-.027,u+.027,top-.087,top-.002,n+.18,s-.18,j%6?tread:steel)
 }
 for(let j=-9;j<=9;j++){
   const v=z+j*.204
   box(l+.17,r-.17,top-.125,top-.024,v-.02,v+.02,steel)
 }
 group('lanternDocks')
}

export function dockLiftControl(runs,shapes,boxes,walls,audio){
 const car=shapes.find(b=>b.dockPlatform),ram=shapes.find(b=>b.dockPiston)
 const plate=runs.find(([,key])=>key==='lanternDockCar')[0]
 const piston=runs.find(([,key])=>key==='lanternDockRam')[0]
 let upper=true,moving=false,elapsed=0,blocked=false
 const above=(p,pad)=>Math.abs(p.x-x)<=2+pad&&Math.abs(p.z-z)<=2.1+pad
 function height(t){
   const u=Math.max(0,Math.min(1,t/seconds)),f=u*u*(3-2*u)
   return deck+travel*(upper?1-f:f)
 }
 // The spatial bins never move. Update the original boxes in-place for
 // footsteps, camera and weapon rays. Predict contact for moving equipment.
 car.topAt=dt=>moving&&!blocked&&dt?height(elapsed+dt):car.h
 function pose(y){
   car.h=y
   car.base=y-.36
   ram.h=Math.max(foot,car.base)
   for(const b of [car,ram]){
     const box=boxes[b.id]
     box.min.y=b.base
     box.max.y=b.h
     walls[b.id].copy(box).expandByScalar(.17)
   }
   plate.position.y=y-(deck+travel)
   plate.updateMatrix()
   piston.scale.y=Math.max(.0001,(y-.33-foot)/(deck+travel-.33-foot))
   piston.position.y=foot*(1-piston.scale.y)
   piston.visible=car.base>foot
   piston.updateMatrix()
 }
 function action(p,g){
   if(g.riding||!g.grounded||g.climb||g.ladder||!above(p,2.6))return ''
   if(above(p,-.2)&&Math.abs(p.y-car.h)<.08)return 'ride'
   const atTop=Math.abs(p.y-4)<.12
   if(!atTop&&Math.abs(p.y-foot)>.12)return ''
   if(atTop===upper)return 'board'
   return !atTop&&above(p,.42)?'under':'call'
 }
 function prompt(p,g){
   const a=action(p,g)
   if(!a)return ''
   if(blocked||a==='under'&&!moving)return 'Step clear of the dock lift'
   if(moving)return 'Dock lift   ·   '+(upper?'Descending':'Ascending')
   if(a==='call')return 'E   Call dock lift'
   if(a==='board')return 'Step onto the dock lift'
   return upper?'E   Ride down to the docks':'E   Ride up to Lantern Court'
 }
 function sound(p,arrive){
   if(!audio.ctx||audio.paused||audio.muted||!above(p,10))return
   const t=audio.ctx.currentTime
   audio.hiss(audio.fx,t,arrive?1050:620,158,.44,.08)
   audio.note(audio.fx,t,'triangle',arrive?126:50,arrive?42:97,.46,.105)
 }
 function use(p,g){
   const a=action(p,g)
   if(!moving&&(a==='call'||a==='ride')){
     moving=true
     elapsed=0
     sound(p,false)
   }
   return !!a
 }
 function advance(dt,p,g){
   if(!moving)return
   const next=height(elapsed+dt)
   // Never lower the car onto a player who has walked under it.
   blocked=upper&&above(p,.4)&&p.y<car.base&&p.y+2.1>next-.36
   if(blocked)return
   if(above(p,.045)&&!g.riding){
     if(g.grounded&&Math.abs(p.y-car.h)<.02){
       p.y=g.floor=next
     }else if(p.y>=car.h&&p.y<next)p.y=next
   }
   elapsed+=dt
   pose(next)
   if(elapsed>=seconds){
     moving=false
     upper=!upper
     sound(p,true)
   }
 }
 function reset(){
   upper=true
   moving=blocked=false
   elapsed=0
   pose(deck+travel)
 }
 return {advance,reset,prompt,use,get height(){return car.h},get moving(){return moving}}
}
