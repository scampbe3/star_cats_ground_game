import * as T from 'three'

export const gravity = 17.8,
  jumpRise = 1.27,
  boostSpeed = 6.45
export const doubleRise = jumpRise + boostSpeed ** 2 / (2 * gravity),
  exhaustDrop = 2 * doubleRise

// Descent is measured from the actual peak. Flying out over a drop
// or another deck cannot rekindle the boots or cut the fade short.
export function exhaust(thrust, drop) {
  return (0.66 + 0.34 * thrust) * (1 - T.MathUtils.smoothstep(drop, 0, exhaustDrop))
}

// Anchor each nozzle to its animated sole. In world space the jet can
// pivot from vertical lift to braking exhaust opposite the dash vector.
export function createJets(scene, actor) {
  if (!actor.cat) throw new Error('Only the player has powered boots')
  const flame = new T.ConeGeometry(1, 1, 14, 1, true)
  flame.rotateZ(Math.PI)
  flame.translate(0, -0.5, 0)
  const rim = new T.RingGeometry(0.73, 1, 20)
  rim.rotateX(-Math.PI / 2)
  const wisp = new T.OctahedronGeometry(1)
  const down = new T.Vector3(0, -1, 0),
    axis = down.clone()
  const pair = ['L', 'R'].map((side, i) => {
    const root = new T.Group(),
      foot = actor.skin.skeleton.getBoneByName('foot' + side)
    root.name = 'Crimson boot ' + side
    scene.add(root)
    root.visible = false
    const light = new T.PointLight(0x5ce8ff, 0, 2.1)
    root.add(light)
    function shape(geometry, color, opacity) {
      const m = new T.Mesh(
        geometry,
        new T.MeshBasicMaterial({
          color,
          transparent: true,
          opacity,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
          depthWrite: false,
          fog: false,
        }),
      )
      m.renderOrder = 3
      root.add(m)
      return m
    }
    const core = shape(flame, 0xf8ffff, 1),
      plume = shape(flame, 0x24caff, 0.59),
      outer = shape(flame, 0x345aff, 0.26)
    const rings = [0, 1, 2].map(() => shape(rim, 0x8afaff, 0.8))
    const sparks = Array.from({ length: 12 }, (_, j) =>
      shape(wisp, j % 2 ? 0x55ddff : 0xfff5c9, 0.84),
    )
    return (power, t, flare) => {
      root.visible = power > 0 && actor.root.visible
      if (!root.visible) return
      root.position.set(0, -0.164, 0.059)
      foot.localToWorld(root.position)
      root.quaternion.setFromUnitVectors(down, axis)
      const q = Math.sqrt(power),
        len = (0.93 + 0.087 * Math.sin(t * 104 + i * 3.4) + 0.47 * flare) * q
      const glow = Math.min(1, 1.58 * q)
      core.material.opacity = glow
      plume.material.opacity = 0.59 * glow
      outer.material.opacity = 0.26 * glow
      core.scale.set(0.062 * q, len * 0.68, 0.062 * q)
      plume.scale.set(0.099 * q, len, 0.099 * q)
      outer.scale.set(0.138 * q, len * 1.18, 0.138 * q)
      light.intensity = 1.62 * power
      light.position.y = -0.15 * q
      rings.forEach((mesh, j) => {
        const f = (t * 9 + j / 3) % 1
        mesh.position.y = -len * 0.68 * f
        mesh.scale.setScalar((0.083 + 0.047 * f) * q)
        mesh.material.opacity = power * (1 - f)
      })
      sparks.forEach((mesh, j) => {
        const f = (t * 4.8 + j * 0.177 + i * 0.183) % 1,
          a = j * 2.399 + i
        mesh.position.set(
          Math.cos(a) * (0.026 + f * 0.184),
          -len * f * 1.37,
          Math.sin(a) * (0.026 + f * 0.184),
        )
        mesh.scale.set(0.012, 0.062, 0.012).multiplyScalar((1 - f) * q)
        mesh.material.opacity = power
      })
    }
  })
  return (power, t, direction, flare = 0) => {
    axis.copy(down)
    if (flare > 0) {
      // Keep a little downwash. When a previous jump is still emitting,
      // swivel the same cones smoothly back down as the burst dies out.
      const angle = 1.36 * (power ? T.MathUtils.smoothstep(flare, 0, 0.62) : 1)
      axis.copy(direction).multiplyScalar(-Math.sin(angle)).setY(-Math.cos(angle))
      power += flare * (1 - 0.8 * power)
    }
    for (const update of pair) update(power, t, flare)
  }
}
