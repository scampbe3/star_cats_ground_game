import * as T from 'three'
const {min,max,sin,cos,PI,random}=Math,{smoothstep,damp}=T.MathUtils
const origin=new T.Vector3(),back=new T.Vector3(),axis=new T.Vector3(),boom=new T.Vector3()

// Keep the line of sight fixed as the boom retracts. Probe a little
// beyond the normal offset to start leaning in before a tight corner.
export function follow(cam,player,g,range,dashTime){
 const zoom=g.aim,dt=min(.067,max(0,g.time-(g.viewTime??g.time)))
 const roll=sin(g.dash/dashTime*PI)
 const angle=g.pitch+g.kick*.012+(random()-.5)*g.shake
 origin.copy(player.root.position)
 origin.y+=1.51+(g.stepView||0)+.09*zoom-.15*roll-.52*g.crouch
 axis.set(cos(g.yaw),0,-sin(g.yaw))
 back.set(sin(g.yaw)*cos(angle),-sin(angle),cos(g.yaw)*cos(angle))
 back.multiplyScalar(3.93-2.31*zoom)
 back.y+=.266-.111*zoom
 const length=back.length(),offset=.825-.27*zoom
 function reach(side,pad=0){
   boom.copy(back).addScaledVector(axis,side)
   const span=boom.length()
   boom.divideScalar(span)
   const hit=range(origin,boom,span+pad,true)
   return (hit>=span+pad?span+pad:hit-.016)*length/span
 }
 const ahead=reach(offset+.22,.35),centre=reach(0,.35)
 const shoulder=smoothstep(min(centre,ahead),.4,1.5)
 const init=g.viewTime===undefined
 g.viewSide=init?shoulder:damp(g.viewSide,shoulder,shoulder<g.viewSide?18:7.5,dt)
 // The last ray also leaves 'boom' pointing down the actual camera arm.
 // Pulling in is constrained by the wall. Relaxing back out is damped.
 const side=offset*g.viewSide
 const room=max(.045,reach(side,.36))
 const target=min(length,room-(.03+.225*smoothstep(room,.14,1.85)))
 const desired=max(.045,target)
 if(init)g.viewLength=desired
 else {
   // A zoom changes the free boom immediately. Keep only the compression
   // caused by geometry so a clear view never lags the change in FOV.
   const prev=g.viewLength*length/g.freeLength
   g.viewLength=min(room,damp(prev,desired,desired<prev?21:7.4,dt))
 }
 g.freeLength=length
 const dist=g.viewLength*Math.hypot(length,side)/length
 cam.position.copy(origin).addScaledVector(boom,dist)
 cam.rotation.set(angle,g.yaw+(random()-.5)*g.shake,0,'YXZ')
 cam.fov=54-13*zoom+4*g.sprint+6*roll
 cam.near=.055+.09*smoothstep(dist,.23,1.18)
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 // Start fading well before the near plane reaches the mane. If the
 // view passes through the rig only the faintest silhouette remains.
 const alpha=.008+.992*smoothstep(dist,.34,1.86-.24*zoom)**2.35
 g.heroOpacity=init?alpha:min(alpha+.035,damp(g.heroOpacity,alpha,alpha<g.heroOpacity?32:12,dt))
 if(g.heroOpacity>.997)g.heroOpacity=1
 g.viewTime=g.time
 player.root.visible=player.shadow.visible=!g.hideHero
}

// Apply to the live loadout too, including both halves of a weapon swap.
// Restore before the next pose or equipment tick touches these materials.
const restore=new Map()
export function renderView(renderer,scene,cam,player,opacity=1){
 if(opacity>=1||!player.root.visible)return renderer.render(scene,cam)
 player.root.traverseVisible(o=>{
   if(!o.isMesh&&!o.isSprite)return
   const m=o.material
   if(!m||restore.has(m))return
   const gain=m.uniforms?.intensity
   restore.set(m,[m.transparent,m.opacity,gain?.value])
   if(!m.transparent){m.transparent=true;m.needsUpdate=true}
   if(gain)gain.value*=opacity
   m.opacity*=opacity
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
