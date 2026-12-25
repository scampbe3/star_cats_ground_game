import {
  Group,
  Mesh,
  ConeGeometry,
  RingGeometry,
  BoxGeometry,
  Vector3,
  MeshBasicMaterial,
  DoubleSide,
  AdditiveBlending,
  PlaneGeometry,
  SphereGeometry,
  ShaderMaterial,
  MathUtils,
} from 'three'

function light(parent, shape, color, opacity) {
  const mesh = new Mesh(
    shape,
    new MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      side: DoubleSide,
      blending: AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  )
  mesh.renderOrder = 3
  parent.add(mesh)
  return mesh
}

// All effects live on a pooled actor so that hiding the actor on menu,
// respawn or wave change hides the emitters too. No new dynamic lights.
export function bootJets(e) {
  const cone = new ConeGeometry(1, 1, 12, 1, true)
  cone.rotateZ(Math.PI)
  cone.translate(0, -0.5, 0)
  const halo = new RingGeometry(0.69, 1, 16)
  halo.rotateX(-Math.PI / 2)
  const legs = ['L', 'R'].map((s) => {
    const foot = e.skin.skeleton.getBoneByName('foot' + s),
      jet = new Group()
    jet.name = 'Vandal sole boost ' + s
    jet.visible = false
    e.root.add(jet)
    const core = light(jet, cone, 0xffe9cb, 1)
    const plume = light(jet, cone, 0xff202c, 0.76)
    const rim = light(jet, cone, 0xff0639, 0.32)
    const rings = [light(jet, halo, 0xff7951, 0.7), light(jet, halo, 0xff3640, 0.6)]
    return (power, t) => {
      jet.visible = power > 0
      if (!jet.visible) return
      foot.localToWorld(jet.position.set(0, -0.137, 0.056))
      e.root.worldToLocal(jet.position)
      const amp = Math.sqrt(power),
        length = (1.24 + 0.105 * Math.sin(97 * t + (s === 'R' ? 2 : 0))) * amp
      core.scale.set(0.065 * amp, length * 0.61, 0.065 * amp)
      plume.scale.set(0.114 * amp, length, 0.114 * amp)
      rim.scale.set(0.158 * amp, length * 1.16, 0.158 * amp)
      for (let i = 0; i < rings.length; i++) {
        const pulse = (t * 8 + i * 0.5) % 1
        rings[i].scale.setScalar((0.094 + 0.083 * pulse) * amp)
        rings[i].position.y = -pulse * length * 0.8
        rings[i].material.opacity = (1 - pulse) * power
      }
    }
  })
  return (power, t) => {
    for (const leg of legs) leg(power, t)
  }
}

// A narrow sight line reads at long range, even when the marksman is
// crouched. The host only draws it on an unobstructed shot.
export function rifleSight(e) {
  const beam = light(e.root, new BoxGeometry(1, 1, 1), 0xff3041, 0)
  beam.name = 'Morrow sight'
  beam.visible = false
  const start = new Vector3(),
    end = new Vector3(),
    axis = new Vector3(0, 0, 1)
  return (power, target) => {
    beam.visible = power > 0
    if (!beam.visible) return
    e.muzzle.getWorldPosition(start)
    e.root.worldToLocal(start)
    e.root.worldToLocal(end.copy(target))
    beam.position.lerpVectors(start, end, 0.5)
    const width = 0.012 + 0.016 * power
    beam.scale.set(width, width, end.distanceTo(start))
    beam.quaternion.setFromUnitVectors(axis, end.sub(start).normalize())
    beam.material.opacity = 0.24 + 0.64 * power
  }
}

// Freeze one patch at the point of release. The projected radius changes in
// the shader, so on a slope the leading edge still meets the same terrain.
export function commanderEffects(scene, e, surface) {
  const { radius } = e.loadout.secondary
  const span = Math.ceil(radius) + 1,
    size = 2 * span,
    n = size * 2
  const patch = new PlaneGeometry(size, size, n, n).rotateX(-Math.PI / 2)
  const pos = patch.attributes.position,
    triangles = patch.index.array.slice()
  const uniforms = { reach: { value: 0 }, opacity: { value: 0 } }
  const pulse = new Mesh(
    patch,
    new ShaderMaterial({
      uniforms,
      side: DoubleSide,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      vertexShader: `varying vec2 p;
     void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 p; uniform float reach; uniform float opacity;
     void main(){
       float r=length(p)/max(.001,reach);
       float glow=pow(smoothstep(.50,.988,r),2.65);
       float edge=smoothstep(.956,.983,r);
       float alpha=(glow*.78+edge*.46)*(1.-smoothstep(.984,.999,r));
       vec3 rgb=mix(vec3(1.,.31,.037),vec3(1.,.89,.52),edge);
       gl_FragColor=vec4(rgb,alpha*opacity);
     }`,
    }),
  )
  pulse.name = 'Commander pulse'
  pulse.renderOrder = 3
  pulse.visible = false
  scene?.add(pulse)
  function cast(origin) {
    pulse.position.copy(origin)
    // Half-metre samples aligned to the game's metre lattice preserve its
    // triangle diagonals. Cut off abrupt ledges instead of painting walls.
    const x0 = Math.round(origin.x) - span,
      z0 = Math.round(origin.z) - span
    for (let i = 0; i < pos.count; i++) {
      const x = x0 + (i % (n + 1)) * 0.5,
        z = z0 + Math.floor(i / (n + 1)) * 0.5
      pos.setXYZ(i, x - origin.x, surface(x, z, origin.y) + 0.063 - origin.y, z - origin.z)
    }
    let count = 0
    for (let i = 0; i < triangles.length; i += 3) {
      const a = triangles[i],
        b = triangles[i + 1],
        c = triangles[i + 2]
      const u = pos.getY(a),
        v = pos.getY(b),
        w = pos.getY(c)
      if (Math.max(u, v, w) - Math.min(u, v, w) > 0.85) continue
      patch.index.array[count++] = a
      patch.index.array[count++] = b
      patch.index.array[count++] = c
    }
    patch.setDrawRange(0, count)
    patch.index.needsUpdate = pos.needsUpdate = true
    patch.computeBoundingSphere()
    update(0)
  }
  function update(age) {
    pulse.visible = age >= 0 && age < 1.35
    if (!pulse.visible) return
    const t = Math.min(1, age / 1.04)
    uniforms.reach.value = radius * (1 - (1 - t) ** 1.46)
    uniforms.opacity.value = MathUtils.smoothstep(t, 0, 0.085) * (1 - MathUtils.smoothstep(age, 0.92, 1.35))
  }
  // Keep the existing billboard's world position and use a small hot core
  // on the actual socket. Both extinguish when a charge is interrupted.
  const core = light(e.muzzle, new SphereGeometry(1, 12, 8), 0xffedb7, 1)
  core.name = 'Charge pistol core'
  core.position.z = 0.015
  const tint = e.light.material?.color?.clone()
  e.light.material?.color?.setHex(0xff6926)
  function charge(power) {
    core.visible = power > 0
    if (!core.visible) return
    const warm = power ** 1.6 * (0.94 + 0.06 * Math.sin(power * 55))
    core.scale.setScalar(0.009 + 0.026 * warm)
    e.light.scale.set(0.28 + 0.83 * warm, 0.14 + 0.45 * warm, 1)
  }
  function dispose() {
    if (tint) e.light.material.color.copy(tint)
    for (const mesh of [core, pulse]) {
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
  }
  return Object.assign(charge, { cast, pulse, update, dispose })
}
