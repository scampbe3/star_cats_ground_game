import * as T from 'three'
import {gravity,jumpRise,boostSpeed,exhaustDrop} from './jets.js'
import {sampleClimb} from './climb.js'
import {cost,spend} from './stamina.js'
import {nearby} from './world.js'
import {ground} from './ground.js'
import {canalBank} from './canal-bank.js'
const {clamp,smoothstep}=T.MathUtils
const {min,max,abs}=Math
const launch=Math.sqrt(2*gravity*jumpRise)
const radius=.365
const grade=1.17
const normal=new T.Vector3()
// Use the supporting triangle, not a smoothed normal across the edge
// of the next cliff. Averaging can block the last step over a crest.
function cliff(x,z){
 // A cut shoreline can have several slopes inside one grid triangle.
 if(ground.surfaceNormal?.(x,z,normal))return normal.x**2+normal.z**2>grade**2
 let i=Math.floor(x),j=Math.floor(z),s=1
 // Some shorelines cut a cell from (i,j) to (i+1,j+1). Use only
 // vertices of the remaining land triangle to test the slope.
 if(ground.flippedCell?.(i,j)){
   const h=ground(i,j+1)
   normal.set(h-ground(i+1,j+1),1,ground(i,j)-h)
   return normal.x**2+normal.z**2>grade**2
 }
 if(x-i+z-j>1){i++;j++;s=-1}
 const h=ground(i,j)
 normal.set(s*(h-ground(i+s,j)),1,s*(h-ground(i,j+s)))
 return normal.x**2+normal.z**2>grade**2
}

// Keep the tangential part of a stride when running into rock. A jump
// can approach the face up to the real ballistic height of the boots.
// Only a planted stride on walkable ground gets a step allowance.
function alongFace(p,x,z,y,collide,falling,aboveSurface){
 const inward=((p.x-x)*normal.x+(p.z-z)*normal.z)/(normal.x**2+normal.z**2||1)
 if(inward<0){
   p.x-=inward*normal.x;p.z-=inward*normal.z
   collide(p,radius,y,falling,false,x,z,aboveSurface)
   if(ground(p.x,p.z)<=y+.000001)return
 }
 p.x=x;p.z=z
}

// Joined walkable tiles share an edge. Only the tile directly under
// the boots can supply the height, even when several touch the capsule.
function joinedTop(p,approach=false){
 let shoulder=false
 for(const b of nearby(p)){
   if(!b.continuousTop)continue
   if(within(p,b))return b.incline(p.x,p.z)
   // The capsule can overlap the roof while its centre is still on
   // the adjoining hillside. Only join edges flush with the terrain,
   // leaving the vertical faces over the mine entrances solid.
   if(!approach||shoulder||p.y<b.base||!within(p,b,.47))continue
   const x=clamp(p.x,b.x-b.w/2,b.x+b.w/2),z=clamp(p.z,b.z-b.d/2,b.z+b.d/2)
   shoulder=abs(ground(x,z)-b.incline(x,z))<.001
 }
 return shoulder?ground(p.x,p.z):-Infinity
}

// A steep triangle has no foothold. Resolve the vertical penetration
// downhill along the plane, preserving gravity until the boots reach
// a tread or a bank. A rock or tree at the toe still blocks the slide.
function slip(p,g,floor,prevY,collide,aboveSurface){
 g.grounded=false
 g.coyote=0
 if(p.y>=floor)return
 const x=p.x,z=p.z
 const push=(floor-p.y)*normal.y/(normal.x**2+normal.z**2)
 p.x+=normal.x*push;p.z+=normal.z*push
 collide(p,radius,prevY,true,false,x,z,aboveSurface)
 // A slide can cross from open hillside back onto a gallery roof.
 // The terrain under that roof describes the tunnel, far below.
 const roof=joinedTop(p)
 const h=max(ground(p.x,p.z),roof<=prevY+.36?roof:-Infinity)
 // A valley seam can sit between two triangles. Let a boot cross the
 // bottom by a few millimetres onto stable ground rather than balancing
 // on the infinitely thin line between them.
 if(h>floor&&(h>floor+.024||cliff(p.x,p.z))){p.x=x;p.z=z;p.y=floor}
 else p.y=max(p.y,h)
 g.speedY=max(g.speedY,-13)
}
// The trunk tapers into the canopy. Deflect falling boots gradually to
// the side instead of landing on the flat end of the collision box.
function brushTree(p,y){
 for(const b of nearby(p)){
   if(!b.tree||y>b.h+1.15||y<b.h-.38||!within(p,b,.47))continue
   const x=p.x-b.x,z=p.z-b.z,r=Math.hypot(x,z)
   const size=clamp((b.h+1.15-y)/1.53,0,1)*(.47+b.w*.5)
   if(r>=size)continue
   if(r<.0001)p.x=b.x+size
   else {p.x=b.x+x*size/r;p.z=b.z+z*size/r}
 }
}
const narrow=b=>!b.fixedGrip&&!b.step&&!b.noClimb&&b.h-b.base<1.22&&min(b.w,b.d)<1.42
const within=(p,b,r=0)=>abs(p.x-b.x)<=b.w/2+r&&abs(p.z-b.z)<=b.d/2+r
// Adjacent sections of a sloped walk or handrail share a height function.
// The original box height still bounds the full section for ray tests.
const surfaceY=(b,x,z)=>b.incline?b.incline(x,z):b.h

// Find the highest surface below the boots, including while airborne.
export function floorAt(p){
 let top={h:ground(p.x,p.z),w:2,d:2,terrain:true}
 for(const b of nearby(p)){
  if(b.tree||!within(p,b,.05))continue
  const h=surfaceY(b,p.x,p.z)
  if(h<=p.y+.005&&h>top.h)top=b.incline?{...b,h}:b
 }
 return top
}
export function ledgeAt(p,dir,maxDistance=.58,low=false){
 const lip=!low&&ground.ledge?.(p,dir,maxDistance)
 if(lip)return lip
 let best=null
 for(const b of nearby(p)){
   if(b.noClimb||b.step||b.base>p.y+1.3||b.h>p.y+3.98||narrow(b)!==low||p.y>b.h-.09||!within(p,b,maxDistance))continue
   for(const axis of ['x','z']){
     const across=axis==='x'?'z':'x',half=(axis==='x'?b.w:b.d)*.5
     const length=(axis==='x'?b.d:b.w)*.5
     const sign=Math.sign(b[axis]-p[axis]),gap=abs(p[axis]-b[axis])-half
     if(gap<.01||gap>maxDistance||dir[axis]*sign<.53)continue
     const offset=p[across]-b[across]
     if(abs(offset)>length+.04)continue
     const face=b[axis]-sign*half
     const score=gap+.33*(1-dir[axis]*sign)
     if(best&&best.score<=score)continue
     const cross=b[across]+clamp(offset,.332-length,length-.332)
     const landing=p.clone()
     landing[axis]=face+sign*.62;landing[across]=cross
     if(nearby(landing).some(o=>o!==b&&o.base<b.h+1.94&&within(landing,o,.31)&&surfaceY(o,landing.x,landing.z)>b.h+.02))continue
     best={axis,across,sign,b,face,gap,cross,score}
   }
 }
 return best
}
// All manual approaches use the same reach. Ignore ordinary step heights
// on foot, but allow a falling player to catch a lip just above the boots.
export function inGrabRange(edge,y,grounded){
 if(!edge||edge.gap>.68)return false
 const rise=edge.b.h-y
 return rise<=1.52+1e-8&&(!grounded||rise>.36)
}
function grab(g,p,edge){
 const rise=edge.b.h-p.y
 // If a jump reaches a short crate from above, join at the corresponding
 // point in the pull, avoiding a snap down to the hanging pose.
 let entry=0
 if(rise<1.395){
  let lo=.185,hi=.8
  for(let i=0;i<15;i++){
    const u=(lo+hi)/2
    if(sampleClimb(u).y<-rise)lo=u
    else hi=u
  }
  // A walk-off can leave the boots only inches below the lip.
  // Start near the top of the pull instead of sinking into a full hang.
  const contact=(hi+lo)/2
  entry=g.leap?min(.38,contact):contact
 }
 const normal=new T.Vector3()
 normal[edge.axis]=edge.sign
 g.climb={...edge,entry,rise,start:p.clone(),time:0,duration:1.02*(1-.57*entry),
   yaw:Math.atan2(-normal.x,-normal.z),startAir:g.air,startMove:g.move}
 g.crouched=false;g.sprinting=false;g.sprintBlocked=true
 g.velocity.set(0,0,0);g.speedY=0;g.grounded=false
 g.jumpQueue=0;g.leap=false;g.impact=0;g.catchTime=0;g.jetTrail=false;g.jetTime=0;g.airCarry=false;g.jetAvailable=false
}
export function pullUp(g,p,dt){
 const c=g.climb
 c.time+=dt
 const t=min(1,c.time/c.duration),u=c.entry+(1-c.entry)*t
 const pose=sampleClimb(u,c.entry?1.45:c.rise,c.gap)
 const align=smoothstep(t,0,.22)
 if(c.entry){
  // Position and hands ease in from the actual contact point.
  const base=pose.y
  pose.y=T.MathUtils.lerp(-c.rise,base,smoothstep(t,0,.285))
  pose.fold=max(0,pose.y-base)*(1-smoothstep(t,.25,.39))
  pose.z=T.MathUtils.lerp(-c.gap,pose.z,align)
  pose.entry=smoothstep(t,0,.185)
 }
 p[c.axis]=c.face+pose.z*c.sign
 p[c.across]=T.MathUtils.lerp(c.start[c.across],c.cross,align)
 p.y=max(ground(p.x,p.z),c.b.h+pose.y)
 pose.y=p.y-c.b.h
 g.move=c.startMove*(1-align)
 g.air=c.startAir*(1-align)
 if(t===1){
  g.climb=null;g.grounded=true;g.jetAvailable=!!g.boots;g.coyote=.092;g.air=0
  g.stepHold=.115;g.impact=.08;g.sprintBlocked=false
  g.gaitSpeed=g.drive=g.bank=g.turn=g.trailS=g.trailF=0
  g.forward=1;g.side=0;g.oldYaw=g.yaw
 }
 return pose
}

// Integrate support across half a stride. The physics capsule stays on
// the solid tread, while pelvis and camera follow a continuous incline.
export function steps(g,p,heading,dt){
 const list=nearby(p)
 let delta=0,feet=null
 if(g.grounded&&list.some(b=>b.step&&!b.bank&&within(p,b,.89))){
   function height(x,z){
     let top=ground(x,z)
     for(const b of list){
       if(!(b.step||b.bridge)||abs(x-b.x)>b.w/2+.045||abs(z-b.z)>b.d/2+.045)continue
       const h=surfaceY(b,x,z)
       if(h<=p.y+.362&&h>top)top=h
     }
     return abs(top-p.y)<.365?top:p.y
   }
   const stair=list.find(b=>b.step&&!b.bank&&within(p,b,.38)&&abs(p.y-surfaceY(b,p.x,p.z))<.36)
   if(stair){
     const dz=stair.w>stair.d
     // The incline is already continuous. Only smooth the discrete steps.
     if(!stair.incline)for(let i=-8;i<=8;i++){
       const t=i*.035
       delta+=(height(p.x+(dz?0:t),p.z+(dz?t:0))-p.y)/17
     }
     const c=Math.cos(heading),s=Math.sin(heading)
     feet=(x,z)=>clamp(height(p.x+x*c+z*s,p.z+z*c-x*s)-p.y-g.stepView,-.14,.33)
   }
 }
 g.stepView=delta+T.MathUtils.damp((g.stepView||0)-delta,0,26,dt)
 if(g.grounded&&feet)g.stepView=delta
 return feet
}
export function travel(g,p,dir,velocity,dt,collide,forward,wantsClimb){
 let landed=false,jumped=false,boosted=false
 g.jumpQueue=max(0,g.jumpQueue-dt)
 g.coyote=g.grounded?.085:max(0,g.coyote-dt)
 if(g.jumpQueue>0&&g.coyote>0&&!g.dash){
  // A sprint takeoff carries the actual running direction across the gap.
  g.airCarry=g.sprinting&&g.velocity.length()>4.6
  if(g.airCarry)g.velocity.multiplyScalar(1.14)
  g.speedY=launch;g.grounded=false;g.coyote=0;g.catchTime=g.stepHold=0
  g.jumpQueue=0;g.leap=true;g.crouched=false;g.impact=0;jumped=true
  // Space alone from the foot of a barrier includes a short step onto it.
  g.stepOnto=forward===0&&velocity.length()<.6?ledgeAt(p,dir,.69,true):null
 }else if(g.jumpQueue>0&&!g.grounded&&!g.roll&&!g.dash){
  // One fresh press per airborne interval. Holding Space cannot auto-fire
  // the jets, and a third press does not queue an extra landing jump.
  g.jumpQueue=0
  if(g.boots&&g.jetAvailable&&spend(g,cost.jet)){
   g.speedY=boostSpeed;g.jetApex=p.y;g.jetAvailable=false;g.jetTrail=true;g.jetTime=.32;g.impact=0
   g.leap=true;g.stepOnto=null;g.catchTime=0;boosted=true
  }
 }
 const n=Math.ceil(dt*120),h=dt/n
 // Fixed maximum substep prevents fast motion tunnelling past shallow tops.
 for(let i=0;i<n;i++){
   const prevY=p.y
   let nextY=p.y+g.speedY*h-gravity*h*h*.5
   g.speedY-=gravity*h
   const pace=g.stepHold>0?0:1
   const oldX=p.x,oldZ=p.z
   // The cells of a joined rock roof have no internal side walls.
   // Only a step starting above the surface can cross those seams.
   const previousTop=joinedTop(p,true)
   const aboveSurface=previousTop!==-Infinity&&prevY>=previousTop-.004
   p.addScaledVector(velocity,pace*h)
   if(g.leap&&g.stepOnto){
    const {b,axis,sign,face}=g.stepOnto
    if(forward<0||velocity.length()>.8)g.stepOnto=null
    else if(nextY>=b.h){
      const dest=face+sign*.456
      p[axis]+=clamp(dest-p[axis],-h*4.65,h*4.65)
    }
   }
   if(g.catchTime>0&&g.rail){
    const b=g.rail,axis=b.w<b.d?'x':'z'
    // A brief weight transfer on landing makes a narrow rail usable.
    p[axis]=T.MathUtils.damp(p[axis],b[axis],32,h)
   }
   g.stepHold=max(0,g.stepHold-h);g.catchTime=max(0,g.catchTime-h)
   if(g.speedY<0&&!g.grounded)brushTree(p,nextY)
   // On a sprint jump an uphill flight can overtake the boots even
   // before the apex. Catch a crossing from above before a tread can
   // push the player sideways. Keep the underside and rails solid.
   if(!g.grounded)for(const b of nearby(p)){
     if(!b.step||!b.incline||b.bank||b.cameraPass||!within(p,b,.045))continue
     const y=b.incline(p.x,p.z)
     if(y<=max(prevY,nextY)||y>prevY+.11||prevY<b.incline(oldX,oldZ)-.004)continue
     nextY=y
     g.speedY=min(g.speedY,0)
   }
   if(g.grounded)ground.slideAtEdge?.(p,oldX,oldZ)
   collide(p,radius,max(prevY,nextY),g.speedY<0,g.grounded,oldX,oldZ,aboveSurface)
   // Test the full gradient, even when cutting across the slope at an
   // angle. Using just the rise along the movement vector allows climbing
   // a vertical face by moving almost parallel to it.
   const testSlope=p.x< -45||p.z< -45||p.x>47||canalBank(p.x,p.z)
   const run=testSlope?Math.hypot(p.x-oldX,p.z-oldZ):1
   const limit=max(prevY,nextY),ceiling=limit+min(.11,run*grade+.00001)
   const terrain=ground(p.x,p.z)
   if(testSlope&&terrain>limit){
     // A stride can crest a gentle rise and finish just past the lip.
     // Test the direction on the new face so walking off that edge is
     // possible even if the last few millimetres gain height.
     const uphill=cliff(p.x,p.z)&&normal.x*(p.x-oldX)+normal.z*(p.z-oldZ)<=0
     if(uphill||terrain>ceiling||!g.grounded)
       alongFace(p,oldX,oldZ,limit,collide,g.speedY<0,aboveSurface)
   }else if(!testSlope&&terrain>ceiling){
     if(ground(p.x,oldZ)>ceiling)p.x=oldX
     if(ground(p.x,p.z)>ceiling)p.z=oldZ
   }
   // A dash can meet the rock before the jump apex. Resolve against
   // the actual triangle at the end of the substep, after wall sliding.
   if(aboveSurface){
     const y=joinedTop(p)
     if(nextY<y){
       nextY=y
       g.speedY=min(0,g.speedY)
     }
   }
   // A jump under an arcade must hit its underside rather than its roof.
   if(g.speedY>0)for(const b of nearby(p)){
     if(b.base<prevY+1.85||nextY+1.92<b.base||!within(p,b,.3))continue
     nextY=b.base-1.92;g.speedY=0
   }
   if(g.speedY>0&&ground.ceiling){
     const maxY=ground.ceiling(p.x,p.z)-1.92
     if(nextY>maxY&&prevY<=maxY+.01){nextY=maxY;g.speedY=0}
   }
   p.y=nextY
   if(g.jetTrail){
     g.jetApex=max(g.jetApex,p.y)
     if(g.jetApex-p.y>=exhaustDrop)g.jetTrail=false
   }
   // Test the actual contact substep, independent of jump history.
   // A planted player hasn't fallen by the gravity increment above.
   const fallingBack=!g.grounded&&!g.leap&&g.speedY<0
   if(wantsClimb&&!g.dash&&!g.block&&!g.reload&&!g.toss&&(forward>=0||fallingBack)){
     const edge=ledgeAt(p,dir,.68)
     const y=g.grounded?prevY:p.y
     if(inGrabRange(edge,y,g.grounded)){
       p.y=y
       grab(g,p,edge)
       return {landed:false,jumped,grabbed:true}
     }
   }
   // Catch a running jump across the thin axis at the apex. Walk or
   // jump off normally after the landing, including off the far side.
   if(g.leap&&!g.dash&&g.speedY<=0){
    for(const b of nearby(p)){
     if(!narrow(b)||p.y<b.h-.045||p.y>b.h+.19||!within(p,b,.087))continue
     const axis=b.w<b.d?'x':'z'
     if(abs(velocity[axis])<.5)continue
     if((p[axis]-b[axis])*velocity[axis]>=0||abs(p[axis]-b[axis])<.12){
      g.rail=b;g.catchTime=.255
     }
    }
   }
   let floor=ground(p.x,p.z),top=null
   if(g.speedY<=0)for(const b of nearby(p)){
    const reach=(b.step||b.bridge)&&g.grounded?.36:.004
    // A tree collider models a trunk, not a platform at canopy height.
    if(b.tree||!within(p,b,b.continuousTop?0:.045))continue
    const y=surfaceY(b,p.x,p.z)
    if(y<floor||max(prevY,p.y)<y-reach||p.y>y+(g.grounded?.36:0))continue
    if(narrow(b)){
     const axis=b.w<b.d?'x':'z'
     if(abs(p[axis]-b[axis])>.33&&!g.grounded){
      if(!g.leap&&!within(p,b))continue
      p[axis]=b[axis]+clamp(p[axis]-b[axis],-.315,.315)
     }
    }
    top=b;floor=y
   }
   // The last tread meets bare terrain. Keep the same single-step
   // allowance there as between treads, while preserving the cliff limit.
   let reachDown=0
   if(g.grounded){
     reachDown=top?.365:min(.365,run*1.21+.001)
     if(testSlope&&!top&&p.y-floor>reachDown&&p.y-floor<=.365&&
       nearby(p).some(b=>b.step&&within(p,b,.17)&&abs(prevY-surfaceY(b,oldX,oldZ))<.005))reachDown=.365
   }
   if(g.speedY<=0&&p.y<=floor+reachDown){
     if(testSlope&&!top&&cliff(p.x,p.z)){
       slip(p,g,floor,prevY,collide,aboveSurface)
       continue
     }
     if(!g.grounded){
       landed=g.speedY< -2
       if(top&&narrow(top)&&g.leap){
         g.rail=top;g.catchTime=.21;g.stepHold=.18
       }
     }
     p.y=floor;g.speedY=0;g.grounded=true;g.leap=false;g.jetAvailable=!!g.boots;g.airCarry=false;g.jetTrail=false;g.jetTime=0
   }else g.grounded=false
 }
 if(landed)g.impact=.295
 return {landed,jumped,boosted,grabbed:false}
}
