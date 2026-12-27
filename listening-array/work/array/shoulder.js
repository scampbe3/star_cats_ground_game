import * as T from 'three'
const {min,max,sin,cos,PI,random}=Math,{smoothstep,damp}=T.MathUtils
const origin=new T.Vector3(),back=new T.Vector3(),axis=new T.Vector3(),boom=new T.Vector3()
const up=new T.Vector3(0,1,0)

// Give a close corner up to 30 degrees of the turn to settle. A far
// obstruction's apparent size is smaller, so narrow its influence to
// keep the view open when looking along a wall or across a high rail.
// Refine steep changes so a narrow edge doesn't hop between samples.
const allowance=(d,a)=>d+a*(7.5+3.5*max(0,d-1))
function cornerLimit(reach,side,room){
 const step=.10
 let limit=room
 for(let sign=-1;sign<=1;sign+=2){
   let prev=room
   for(let a=0;allowance(0,a)<limit;a+=step){
     const d=reach(side,.36,sign*(a+step))
     if(allowance(d,a)<limit&&prev-d>.12){
       let l=a,r=a+step,lo=prev,hi=d
       for(let j=0;j<6;j++){
         const m=(l+r)*.5,q=reach(side,.36,sign*m)
         if(q<(lo+hi)*.5){r=m;hi=q}else{l=m;lo=q}
         limit=min(limit,allowance(q,m))
       }
     }
     limit=min(limit,allowance(d,a+step))
     prev=d
   }
 }
 return max(.045,limit)
}

// Keep the line of sight fixed as the boom retracts. Probe a little
// beyond the normal offset to start leaning in before a tight corner.
export function follow(cam,player,g,range,dashTime){
 const zoom=g.aim,dt=min(.067,max(0,g.time-(g.viewTime??g.time)))
 const roll=sin(g.dash/dashTime*PI)
 const angle=g.pitch+g.kick*.012+(random()-.5)*g.shake
 const seat=g.riding?g.saddle:0
 origin.copy(player.root.position)
 origin.y+=1.51+.12*seat+(g.stepView||0)+.09*zoom-.15*roll-.52*g.crouch
 axis.set(cos(g.yaw),0,-sin(g.yaw))
 back.set(sin(g.yaw)*cos(angle),-sin(angle),cos(g.yaw)*cos(angle))
 back.multiplyScalar(3.93-2.31*zoom+seat*(1.1+min(1,g.bikePace||0)*.62))
 back.y+=.266-.111*zoom+.324*seat
 const length=back.length(),offset=.825-.27*zoom-.435*seat
 function reach(side,pad=0,turn=0){
   boom.copy(back).addScaledVector(axis,side)
   if(turn)boom.applyAxisAngle(up,turn)
   const span=boom.length()
   boom.divideScalar(span)
   const hit=range(origin,boom,span+pad,true)
   return (hit>=span+pad?span+pad:hit-.016)*length/span
 }
 const ahead=reach(offset+.22,.35),centre=reach(0,.35)
 // A shortened boom also shortens its sideways component. Preserve room
 // beside the right shoulder until the camera is almost in Rose's hair.
 // Use the centre probe to estimate compression. The final ray still
 // constrains the whole offset against corners and narrow doorways.
 const depth=max(.045,centre-.25)
 const extra=max(0,min(1,.65/offset)*length/depth-1)
 let shoulder=smoothstep(min(centre,ahead),.4,1.5-.15*zoom)*
   (1+extra*smoothstep(depth,.35,.85)*(1-seat))
 const init=g.viewTime===undefined
 // A blocked centre line doesn't imply a blocked right shoulder.
 // Avoid steering a clear camera into the very corner it is passing.
 if(!g.riding&&shoulder!==1&&reach(offset,.36)>=length+.25)shoulder=1
 if(init)g.viewSide=shoulder
 else if(g.riding)g.viewSide=damp(g.viewSide,shoulder,shoulder<g.viewSide?18:7.5,dt)
 else g.viewSide+=T.MathUtils.clamp(damp(g.viewSide,shoulder,8,dt)-g.viewSide,-2.4*dt,2.4*dt)
 const side=offset*g.viewSide
 // Ease in before the automatic orbit swings behind an arcade post.
 // Keep the final, unrotated probe for the actual camera direction.
 let clearance=length
 const orbit=g.riding&&Math.abs(g.orbit)>.075
 if(orbit){
   for(let a=.075;a<=min(1.2,Math.abs(g.orbit));a+=.075){
     const turn=Math.sign(g.orbit)*a
     clearance=min(clearance,reach(side,.2,turn)+5*max(0,a-.21)**2-.16)
   }
 }
 const room=max(.045,reach(side,.36))
 const limit=g.riding?room:cornerLimit(reach,side,room)
 const margin=.03+.225*smoothstep(limit,.14,1.85)
 const desired=max(.045,min(clearance,limit-margin))
 if(init)g.viewLength=desired
 else {
   // A zoom changes the free boom immediately. Keep only the compression
   // caused by geometry so a clear view never lags the change in FOV.
   const prev=g.viewLength*length/g.freeLength
   let rate=desired<prev?12:6
   if(g.riding)rate=orbit?(desired<prev?10:4.6):(desired<prev?21:7.4)
   // Stay inside the arc while easing in. Otherwise lag here can still
   // force a jump when the actual eye reaches the corner.
   const stop=g.riding?room:max(.045,min(limit,room-min(margin,.05)))
   g.viewLength=min(stop,damp(prev,desired,rate,dt))
 }
 g.freeLength=length
 const dist=g.viewLength*Math.hypot(length,side)/length
 // The side probes never steer the aim or the camera arm.
 boom.copy(back).addScaledVector(axis,side)
 cam.position.copy(origin).addScaledVector(boom,g.viewLength/length)
 cam.rotation.set(angle,g.yaw+(random()-.5)*g.shake,0,'YXZ')
 cam.fov=54-13*zoom+4*g.sprint+6*roll+seat*(2+4*(g.bikePace||0)+(g.flare||0))
 cam.near=.055+.09*smoothstep(dist,.23,1.18)
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 // Keep Rose solid longer on foot. Leave enough time to clear the
 // reticle when a real wall pushes the lens into the mane.
 // Extra lateral reach must not delay the normal close-up fade.
 const fadeDistance=g.viewLength*Math.hypot(length,min(side,offset))/length
 const fadeStart=g.riding?1.86-.24*zoom-.68*seat:1.53-.10*zoom
 const alpha=.008+.992*smoothstep(fadeDistance,.34,fadeStart)**2.35
 const speed=alpha<g.heroOpacity?(g.riding?32:16):12
 g.heroOpacity=init?alpha:min(alpha+(g.riding?.035:.25*smoothstep(fadeDistance,.44,1.1)),damp(g.heroOpacity,alpha,speed,dt))
 if(g.heroOpacity>.997)g.heroOpacity=1
 g.viewTime=g.time
 player.root.visible=player.shadow.visible=!g.hideHero
}

// Only free-standing supports are in this batch. Feather the portion
// between the lens and Rose, leaving their feet, shadows and distant
// neighbours intact. Use the actual eye for both shoulder and aim views.
const subject=new T.Vector4()
export function softOccluder(material){
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.transparent=true
 material.customProgramCacheKey=()=>key+'-foreground'
 material.onBeforeCompile=shader=>{
   compile(shader)
   shader.uniforms.subject={value:subject}
   const varying='varying vec3 vPost;\n'
   shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vPost=(modelMatrix*vec4(position,1.)).xyz;
   `)
   shader.fragmentShader=varying+'uniform vec4 subject;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 sight=cameraPosition-subject.xyz;
     vec3 delta=vPost-subject.xyz;
     float t=dot(delta.xz,sight.xz)/max(.001,dot(sight.xz,sight.xz));
     vec3 offAxis=delta-clamp(t,0.,1.)*sight;
     offAxis.y*=.46;
     float mask=1.-smoothstep(.46,.90,length(offAxis));
     diffuseColor.a*=1.-.97*subject.w*mask*smoothstep(.025,.36,t*length(sight.xz));
     #include <opaque_fragment>
   `)
 }
}

// Apply to the live loadout too, including both halves of a weapon swap.
// Restore before the next pose or equipment tick touches these materials.
const restore=new Map()
export function renderView(renderer,scene,cam,player,{heroOpacity=1}){
 const p=player.root.position
 subject.set(p.x,p.y+1.17,p.z,player.root.visible?1:0)
 if(heroOpacity>=1||!player.root.visible)return renderer.render(scene,cam)
 player.root.traverseVisible(o=>{
   if(!o.isMesh&&!o.isSprite)return
   const m=o.material
   if(!m||restore.has(m))return
   const gain=m.uniforms?.intensity
   restore.set(m,[m.transparent,m.opacity,gain?.value])
   if(!m.transparent){m.transparent=true;m.needsUpdate=true}
   if(gain)gain.value*=heroOpacity
   m.opacity*=heroOpacity
 })
 try{renderer.render(scene,cam)}
 finally{
   for(const [m,[trans,alpha,level]] of restore){
     if(!trans){m.transparent=false;m.needsUpdate=true}
     m.opacity=alpha
     if(level!==undefined)m.uniforms.intensity.value=level
   }
   restore.clear()
 }
}
