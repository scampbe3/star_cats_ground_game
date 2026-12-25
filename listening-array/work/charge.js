import * as T from 'three'

// Reuse one set of sparks. They spiral into the muzzle in the gun's
// frame, so the charge stays attached as the shoulders turn and sway.
export function chargingEffect(scene,actor,texture){
 const field=new T.Group()
 field.name='Shotgun charge'
 scene.add(field)
 field.visible=false
 const glow=(color)=>{
   const sprite=new T.Sprite(new T.SpriteMaterial({
     map:texture,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false
   }))
   sprite.renderOrder=4
   field.add(sprite)
   return sprite
 }
 const core=glow(0xeaffff),halo=glow(0x1bdfff)
 halo.position.z=.056
 core.position.z=.091
 const flecks=Array.from({length:10},(_,i)=>glow(i%3?0x53e7ff:0xf0ffff))
 return (power,t)=>{
   field.visible=power>0&&actor.root.visible&&!actor.primary
   if(!field.visible)return
   actor.muzzle.getWorldPosition(field.position)
   actor.muzzle.getWorldQuaternion(field.quaternion)
   const pulse=power*(.93+.07*Math.sin(25*t))
   core.scale.setScalar(.08+.24*pulse)
   halo.scale.setScalar(.22+.6*pulse)
   halo.material.opacity=Math.sqrt(power)*.84
   core.material.opacity=Math.min(1,3*power)
   flecks.forEach((spark,i)=>{
     const f=(i*.38197+t*1.91)%1
     const radius=(1-f)*(.10+.14*power)
     const a=i*2.4+t*5+f*2.6
     spark.position.set(Math.cos(a)*radius,Math.sin(a)*radius,.036+.27*(1-f))
     spark.scale.setScalar(.034+.057*power)
     spark.material.opacity=Math.sin(Math.PI*f)*Math.sqrt(power)
   })
 }
}
