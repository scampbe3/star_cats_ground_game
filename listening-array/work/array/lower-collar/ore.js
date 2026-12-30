import * as T from 'three'
import {glowMap} from '../crosscut/kit.js'
import {pointY} from './hammer.js'

export const bedY=-37

// A single continuous bed. Its local U axis runs along the mineral seam.
export function ore(parent,mat) {
  let seed=381306
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const group=new T.Group()
  group.name='Ore bed'
  parent.add(group)
  group.position.y=bedY
  group.rotation.y=.55
  const pos=[],col=[],V=(x,y,z)=>new T.Vector3(x,y,z)
  const sun=V(-.39,.66,-.8).normalize()
  const side=V(.67,.46,.37).normalize()
  const shape=v=>Math.sin(v*4.16)*.07+Math.sin(v*1.4)*.15+Math.sin(v*.48)*.11
  const layers=[-9,-7.3,-6.1,-5.8,-4.7,-4.23,-3.8,-3.55,-2.22,-1.93,-1.65,-1.18,-.93,-.8,-.59,-.37,-.25,0,.2,.33,.52,.73,.85,1.25,1.51,1.71,1.95,2.96,3.4,3.54,4.8,5.34,5.57,6.57,7.17,9]
  const rows=layers.map(v=>{
    const coarse=.2*Math.sin(4.03*v)+.2*Math.sin(1.53*v+.2)+.11*(rnd()-.5)
    return Array.from({length:43},(_,i)=>{
      const u=(i-21)*.435+.245*(rnd()-.5)
      const w=1+.24*Math.sin(u*2)+.2*Math.cos(u*.64)
      const z=v+(w-1)*v*Math.exp(-Math.abs(v)*.76)+shape(u)+.11*(rnd()-.5)
      const y=coarse+.13*Math.cos(.79*u+v*1.1)+.11*Math.sin(u*2.7+.54*v)+.29*(rnd()-.5)
      return V(u,y,z)
    })
  })
  function facet(a,b,c,j){
    const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    const m=a.clone().add(b).add(c).divideScalar(3)
    const r=Math.hypot(.82*m.x,m.z)
    const light=.18+.48*Math.max(n.dot(sun),0)+.24*Math.max(n.dot(side),0)
    const cut=j===12||j===20||j===6||j===28
    const silver=j>=15&&j<=18
    const patina=.68+rnd()*.46
    const tint=new T.Color(silver?(rnd()<.42?0xeacbbb:0xd9d4e0):cut?0x392732:rnd()<.43?0xa37b64:0x88685f)
    const brightness=(silver?1.38:.80)*(.26+light*light*1.34)*patina
    tint.multiplyScalar(brightness*(.14+.92*Math.exp(-r*r/25)))
    // Keep per-face color variation even with dense distant fog.
    const hit=Math.exp(-r*r/3.4)
    tint.r+=.188*hit
    tint.g+=.115*hit
    tint.b+=.044*hit
    for(const p of [a,b,c]) {
      pos.push(p.x,p.y,p.z)
      col.push(tint.r,tint.g,tint.b)
    }
  }
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<42;i++) {
    const a=rows[j][i],b=rows[j][i+1],c=rows[j+1][i+1],d=rows[j+1][i]
    if(rnd()<.53){facet(a,d,c,j);facet(a,c,b,j)}
    else {facet(a,d,b,j);facet(b,d,c,j)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  const rock=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
  // The ore has baked lighting. Briefly light the facets around the bite
  // even when the steel point hides the centre of the flash from above.
  const bounce={value:0}
  rock.onBeforeCompile=shader=>{
    shader.uniforms.bounce=bounce
    shader.vertexShader='uniform float bounce;\n'+shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      float dist2=dot(position.xz,position.xz);
      vColor.rgb+=vec3(1.,.42,.115)*bounce*(.93*exp(-dist2*.76)+.07*exp(-dist2*.11));
    `)
  }
  group.add(new T.Mesh(g,rock))

  // Keep the hot edge attached to the moving tool. The flash and grit
  // originate down on the seam, even once the head has pulled away.
  const glow=glowMap()
  function haze(x,y,z,s,opacity,color) {
    const sprite=new T.Sprite(new T.SpriteMaterial({
      map:glow,depthWrite:false,blending:T.AdditiveBlending,
      transparent:true,fog:false,opacity,color
    }))
    sprite.position.set(x,y,z)
    sprite.scale.set(s,s,1)
    sprite.renderOrder=4
    group.add(sprite)
    return sprite
  }
  const bloom=haze(0,.42,0,7.3,.21,0xff8946)
  const strike=haze(0,.64,0,3.1,0,0xffde9c)
  const plume=pointY-bedY
  const edge=haze(0,plume-.22,0,3.3,.4,0xff9e52)
  const clouds=Array.from({length:11},(_,i)=>{
    const angle=2*Math.PI*(i+rnd()*.75)/11
    const radius=1.65+rnd()*2.3
    const sprite=haze(0,0,0,1,0,i%3?0xd09061:0xffc480)
    sprite.visible=false
    return {sprite,x:Math.cos(angle)*radius,z:Math.sin(angle)*radius,
      lift:.8+rnd()*1.7,life:1.15+rnd()*.96}
  })

  // Loose motes linger between strokes, with space for the ram to pass.
  const p=[],t=[]
  for(let i=0;i<530;i++) {
    const y=.28+rnd()**1.6*(plume-.44)
    const r=.68+rnd()**1.25*(3.16+.34*Math.sin(y*.56))
    const a=rnd()*2*Math.PI
    p.push(Math.sin(a)*r+.21*Math.sin(y*.69),y,Math.cos(a)*r+.14*Math.cos(y*.41))
    const c=new T.Color(rnd()<.22?0xffdd96:0xff993c).multiplyScalar(.17+.81*rnd())
    t.push(c.r,c.g,c.b)
  }
  const dustGeo=new T.BufferGeometry()
  dustGeo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  dustGeo.setAttribute('color',new T.Float32BufferAttribute(t,3))
  const dust=new T.Points(dustGeo,new T.PointsMaterial({
    size:.092,map:glow,transparent:true,vertexColors:true,depthWrite:false,
    blending:T.AdditiveBlending,fog:false,opacity:.46
  }))
  dust.renderOrder=5
  // Slow convection in the lit column only. Drive it with simulation time
  // so pausing the game also freezes the suspended particles.
  const clock={value:0}
  dust.material.onBeforeCompile=shader=>{
    shader.uniforms.plumeTime=clock
    shader.vertexShader='uniform float plumeTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phase=position.y*2.3+position.x*5.1;
      float t=plumeTime*(.48+.17*cos(phase));
      transformed.xz+=.108*vec2(sin(phase+t),cos(phase*.53+t));
      transformed.y+=.18*sin(phase*.97+t);
    `)
  }
  group.add(dust)
  const light=new T.PointLight(0xff9851,24,11,1.65)
  light.position.set(0,1.95,0)
  group.add(light)

  // One short fan of embers per hit. Evaluate the arcs directly so
  // frame rate, pauses and restarts cannot leave particles behind.
  const count=79
  const velocities=Array.from({length:count},()=>{
    const a=rnd()*Math.PI*2,speed=3+rnd()*5.2
    return V(Math.sin(a)*speed,3.9+rnd()*5.4,Math.cos(a)*speed)
  })
  const xyz=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
  const sparks=new T.Points(new T.BufferGeometry().setAttribute('position',xyz),
    new T.PointsMaterial({size:.33,map:glow,transparent:true,depthWrite:false,
      color:new T.Color(0xffb855).multiplyScalar(3.8),blending:T.AdditiveBlending,fog:false}))
  sparks.geometry.boundingSphere=new T.Sphere(V(0,1,0),11)
  sparks.renderOrder=5
  sparks.visible=false
  group.add(sparks)
  return (time,tipY,sinceHit)=>{
    clock.value=time
    edge.position.y=tipY-bedY-.22
    const age=sinceHit<0?Infinity:sinceHit
    const flash=Math.exp(-age*12)
    const heat=Math.exp(-age*2.9)
    bounce.value=1.6*flash+.58*heat
    edge.material.opacity=.4*T.MathUtils.smoothstep(tipY-bedY,0,1)
    strike.material.opacity=flash+.45*heat
    bloom.material.opacity=.21+.46*heat+.3*flash
    light.intensity=24+155*flash+51*heat
    for(const {sprite,x,z,lift,life} of clouds) {
      const u=age/life
      sprite.visible=u<1
      if(!sprite.visible)continue
      const travel=1-Math.exp(-u*6)
      sprite.position.set(x*travel,.48+lift*u,z*travel)
      sprite.scale.set(2.8+u*5.1,2.1+u*5,1)
      sprite.material.opacity=(.24+.46*travel)*(1-u)**2
    }
    sparks.visible=age<1.1
    if(sparks.visible){
      sparks.material.opacity=1-age/1.1
      for(let i=0;i<count;i++){
        const v=velocities[i]
        xyz.setXYZ(i,v.x*age,.39+age*(v.y-8*age),v.z*age)
      }
      xyz.needsUpdate=true
    }
  }
}
