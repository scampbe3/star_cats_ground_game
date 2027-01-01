// The four cranes share a delivery cadence, with each one confined to its
// own line. Keep delivery times in simulation seconds and run the grippers,
// shaft shutters and receiving mechanisms on the same faster clock.
const order=[1,3,0,2],cadence=56,gripperRate=1.3
// Speed up each approach and return around its scheduled touchdown.
const motionTime=(job,t)=>job.at+(t-job.at)*gripperRate
const reserveAt=job=>job.at-4.7/gripperRate
const cruise=22.1,rest=30.8,below=-12
const travel=d=>6+Math.abs(d)*.245

// Blend into a constant-speed traverse with equal acceleration and braking.
function progress(t,from,to){
 const a=(t-from)/(to-from),r=.18
 if(a<=0)return 0
 if(a>=1)return 1
 if(a<r)return .5*a*a/(r*(1-r))
 if(a>1-r)return 1-.5*(1-a)*(1-a)/(r*(1-r))
 return (a-.5*r)/(1-r)
}
const lerp=(a,b,k)=>a+(b-a)*k

export function loadingPlan(frames,pitX){
 const queues=order.map(()=>[])
 // Visit each unfinished stack once per pass, always seating on its
 // lowest exposed shelf. Keep the original second-line transfer first.
 for(let pass=0;pass<3;pass++){
   for(const lane of order){
     const start=[0,1,1,0][lane]
     const row=frames.filter(f=>f.lane===lane)
     // A stride of three visits each of the eight bays once and spreads
     // the new arrivals along the length of the hall.
     for(let i=0;i<row.length;i++){
       const frame=row[(start+3*i)%row.length]
       const level=frame.initial+pass
       if(level<frame.ships.length)queues[lane].push({frame,level})
     }
   }
 }
 let serial=0
 for(let i=0;queues.some(q=>i<q.length);i++){
   for(const lane of order){
     const job=queues[lane][i]
     if(!job)continue
     const {frame,level}=job,slot=frame.ships[level]
     const target=frame.x+slot.position.x,low=slot.position.y
     const inbound=serial===0,at=26+cadence*serial++
     const descent=at-8-(cruise-low)*.42
     const depart=descent-1.5-travel(target-pitX)
     const pickup=depart-22
     const reach=pickup-22.4
     const origin=i===0?[96,75,124,82][lane]:pitX
     const home=at+20+travel(target-pitX)
     Object.assign(job,{slot,inbound,target,origin,low,at,descent,depart,pickup,reach,home})
   }
 }
 return queues
}

// An empty bottom berth is climbable. If Rose is on it, hold the load
// above head height and delay only that crane until the berth is clear.
function onPlatform(p,frame){
 return p&&p.y<5&&p.x>frame.x-.8&&p.x<frame.x+12.85&&Math.abs(p.z-frame.z)<3.18
}

export function createLine(jobs,pitX,machine){
 let delayed=0,last=0
 const {carrier,load,doors,socket,roof}=machine
 function advance(time,p){
   if(time<last||time===0)delayed=0
   let now=time-delayed
   let job=null
   for(const item of jobs){
     if(motionTime(item,now)<item.home){job=item;break}
   }
   if(job&&job.level===0){
     const wait=reserveAt(job)
     if(now>=wait&&last-delayed<=wait+1e-6&&onPlatform(p,job.frame)){
       delayed=time-wait
       now=wait
     }
   }
   last=time
   // Visibility changes at the instant the travelling hull reaches the
   // saddle. No settled hull, upper beam or brace is ever taken back.
   for(const item of jobs){
     const {frame,level,slot,at}=item
     const t=motionTime(item,now)
     const landed=t>=at,sealed=t>=at+11
     slot.userData.reserved=level===0&&now>reserveAt(item)&&!landed
     if(landed!==slot.visible){
       slot.visible=landed
       frame.count+=landed?1:-1
     }
     const cover=frame.decks[level+1]
     if(sealed!==cover.visible){
       cover.visible=sealed
       frame.capped+=sealed?1:-1
     }
   }

   let x=pitX,height=rest,grip=rest,open=0
   load.visible=socket.visible=roof.visible=false
   if(job){
     const {frame,at,inbound,target,origin,low,descent,depart,pickup,reach,home}=job
     const t=motionTime(job,now)
     const ramp=(a,b)=>progress(t,a,b)
     if(inbound){
       x=lerp(origin,target,ramp(1.4,descent-1.5))
       height=cruise
       grip=cruise
     }else{
       if(origin!==pitX)x=lerp(origin,pitX,ramp(Math.max(0,reach-travel(origin-pitX)-2),reach-.7))
       open=ramp(reach+11,reach+15)-ramp(pickup+6,pickup+10)
       height=lerp(below,cruise,ramp(pickup,depart-1))
       grip=t<pickup?lerp(rest,below,ramp(reach,pickup-2.4)):height
       if(t>=depart)x=lerp(pitX,target,ramp(depart,descent-1.5))
     }
     if(t>=descent){
       height=lerp(cruise,low,ramp(descent,at))
       grip=lerp(height,rest,ramp(at+1.5,at+17.5))
       x=lerp(target,pitX,ramp(at+20,home))
     }
     // The arrival enters view from behind sliding doors down in the shaft.
     load.visible=(inbound||t>=reach+10)&&t<at
     if(load.visible)load.position.set(x,height,frame.z)
     if(t>at-4&&t<at){
       socket.visible=true
       socket.position.set(frame.x,low-.433,frame.z)
       socket.scale.y=ramp(at-4,at-1.6)
     }
     if(t>at+2&&t<at+11){
       roof.position.set(frame.x,low-.433,frame.z)
       roof.visible=true
       machine.extendRoof(ramp(at+2,at+6),ramp(at+6,at+8),ramp(at+8,at+11))
     }
   }
   carrier.position.x=x
   machine.grip=grip
   for(const extend of machine.slides)extend(grip)
   for(const door of doors)door.position.z=carrier.position.z+door.userData.side*(2.34+4.68*open)
 }
 return advance
}
