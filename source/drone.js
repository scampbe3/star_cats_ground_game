import * as T from 'three'
import { parts } from './model.js'
import { floorAt } from './travel.js'
import { ground } from './ground.js'
const V = (...a) => new T.Vector3(...a)
const { sin, cos, atan2, PI, max, min } = Math
const { clamp, damp } = T.MathUtils

// Aegis interceptor. The two articulated vanes carry ducted ion drives.
// The virtual foot origin lets squad, target lock and ordnance use the
// same coordinates as the ground units even when it banks and climbs.
export function makeDrone() {
  const root = new T.Group(),
    core = new T.Group()
  root.name = 'Aegis interceptor'
  core.position.y = 1.15
  root.add(core)
  const alloy = 0x777787,
    shell = 0xdedee4,
    ink = 0x1b1e31,
    rim = 0x343549,
    red = 0xff2447,
    hot = 0xffc6a1
  const { block: b, tube: c, put, finish } = parts()
  const hull = new T.DodecahedronGeometry(1, 0)
  put(hull, 0, 0.012, -0.05, 0.44, 0.39, 0.53, ink)
  put(hull, 0, 0.144, -0.107, 0.453, 0.324, 0.48, shell)
  b(0, 0.18, 0.265, 0.49, 0.22, 0.33, alloy, 0, -0.31)
  b(0, 0.245, 0.28, 0.45, 0.108, 0.36, shell, 0, -0.31)
  for (const [r, z, color, lit] of [
    [0.289, 0.306, ink, 0],
    [0.253, 0.37, alloy, 0],
    [0.227, 0.39, rim, 0],
    [0.185, 0.406, red, 1],
    [0.152, 0.415, ink, 0],
    [0.107, 0.423, red, 1],
    [0.057, 0.43, hot, 1],
  ])
    c(0, 0.007, z, r, 0.077, r, color, lit, PI / 2)
  for (const s of [-1, 1]) {
    b(s * 0.267, 0.04, 0.253, 0.103, 0.14, 0.31, shell, 0, 0.03, s * 0.38, s * 0.15)
    b(s * 0.189, 0.127, 0.443, 0.117, 0.028, 0.021, red, 1, 0, 0, s * 0.29)
    b(s * 0.266, -0.185, 0.083, 0.157, 0.21, 0.433, alloy, 0, -0.34, 0, s * 0.36)
    b(s * 0.363, 0.042, -0.08, 0.27, 0.136, 0.274, rim)
    for (let j = 0; j < 3; j++)
      b(s * 0.132, 0.407 - j * 0.024, -0.094 - 0.076 * j, 0.099, 0.033, 0.04, rim, 0, 0.24)
  }
  // Recessed pulse cannon under the eye.
  b(0, -0.28, 0.186, 0.26, 0.146, 0.56, rim)
  for (const [r, z, color, lit] of [
    [0.126, 0.256, ink, 0],
    [0.089, 0.415, alloy, 0],
    [0.078, 0.49, ink, 0],
    [0.05, 0.495, red, 1],
  ])
    c(0, -0.268, z, r, 0.135, r, color, lit, PI / 2)
  finish(core)
  const vanes = []
  for (const s of [-1, 1]) {
    const w = new T.Group(),
      { block: b, tube: c, put, finish } = parts()
    w.position.set(s * 0.436, 0, -0.097)
    put(hull, 0.134 * s, 0.01, -0.046, 0.225, 0.264, 0.456, alloy)
    b(s * 0.11, 0.04, -0.06, 0.21, 0.22, 0.65, rim)
    b(s * 0.154, 0.142, -0.091, 0.236, 0.151, 0.624, shell, 0, 0.03, -s * 0.115, s * 0.29)
    b(s * 0.205, 0.167, -0.24, 0.091, 0.189, 0.46, ink, 0, 0.07, -s * 0.112)
    b(s * 0.217, 0.242, -0.315, 0.051, 0.039, 0.381, red, 1, 0, -s * 0.112)
    b(s * 0.183, -0.084, 0.194, 0.226, 0.186, 0.27, shell, 0, -0.44)
    b(s * 0.199, 0.039, 0.303, 0.116, 0.044, 0.041, red, 1)
    // Swept twin tail blades, armor on the leading edges.
    b(s * 0.265, 0.207, -0.407, 0.093, 0.536, 0.164, shell, 0, -0.692, 0, -s * 0.36)
    b(s * 0.302, 0.341, -0.446, 0.098, 0.09, 0.144, rim, 0, -0.692, 0, -s * 0.36)
    b(s * 0.301, 0.38, -0.46, 0.1, 0.036, 0.131, red, 1, -0.692, 0, -s * 0.36)
    for (const [r, h, col, lit] of [
      [0.167, -0.153, ink, 0],
      [0.145, -0.206, alloy, 0],
      [0.123, -0.232, ink, 0],
      [0.093, -0.244, red, 1],
      [0.057, -0.253, hot, 1],
    ]) {
      c(0.158 * s, h, -0.093, r, 0.06, r, col, lit)
    }
    finish(w)
    core.add(w)
    vanes.push(w)
  }
  hull.dispose()
  const joints = {}
  function anchor(name, pos) {
    const joint = new T.Object3D()
    joint.name = name
    joint.position.copy(pos)
    core.add(joint)
    joints[name] = joint
    return joint
  }
  const muzzle = anchor('muzzle', V(0, -0.268, 0.574))
  anchor('head', V(0, 0.018, 0.398))
  anchor('chest', V())
  anchor('neck', V(0, 0.18, 0))
  anchor('hips', V(0, -0.25, 0))
  anchor('armL', V(0.59, 0, -0.11))
  anchor('armR', V(-0.59, 0, -0.11))
  joints.shinL = joints.shinR = joints.hips
  const skin = core.children[0]
  skin.skeleton = { getBoneByName: (n) => joints[n] || core }
  const pos = (o) => o.getWorldPosition(V())
  function hitZones() {
    return ['head', 'chest', 'armL', 'armR'].map(
      (key, i) => new T.Sphere(pos(joints[key]), [0.185, 0.43, 0.264, 0.264][i]),
    )
  }
  let crash
  function pose({ bank = 0, pitch = 0, t = 0, energy = 0, kick = 0 } = {}) {
    crash = null
    core.rotation.set(-pitch - 0.189 * kick, 0, bank, 'YXZ')
    core.position.set(0, 1.15, -0.083 * kick)
    vanes.forEach((w, i) => {
      w.rotation.z = (i ? 1 : -1) * (0.118 + 0.122 * sin(t * 3.5) + 0.42 * energy) - bank * 0.45
    })
  }
  function fall(away, blast, burst) {
    const v = away
      .clone()
      .setY(0.06)
      .normalize()
      .multiplyScalar(blast ? 3.1 : 1.84)
    v.y = blast ? 3.2 : 1.25
    crash = { v, t: 0 }
    burst(pos(core), 0xff6061, 6, 0.72)
  }
  function fallTick(dt, burst) {
    if (!crash) return false
    crash.t += dt
    crash.v.y -= 16 * dt
    const p = root.position
    p.addScaledVector(crash.v, dt)
    core.rotation.z += 8 * dt
    core.rotation.x -= 4 * dt
    const q = pos(core)
    const h = floorAt(q.clone().add(V(0, 0.56, 0))).h
    if (q.y > h + 0.33 && crash.t < 2) return false
    burst(q, 0xff7444, 17, 1.15)
    root.visible = this.shadow.visible = false
    crash = null
    return true
  }
  return { root, drone: true, skin, muzzle, pose, fall, fallTick, hitZones }
}
export function patrol({ foes, g, pp, eq, cam, clearLine, bolt, updateShadow, squad, arena }) {
  return (e, dt) => {
    const p = e.root.position,
      time = g.time,
      t = time + e.seed
    const target = e.canSee ? pp : squad.contact
    const d = target.clone().sub(p).setY(0),
      dist = d.length()
    d.normalize()
    const side = V(d.z, 0, -d.x),
      center = p.clone().add(V(0, 1.15, 0))
    const angle = atan2(d.x, d.z) - e.heading
    e.heading += clamp(atan2(sin(angle), cos(angle)), -5 * dt, 5 * dt)
    e.root.rotation.y = e.heading
    const orbit = e.canSee && dist < 15
    if (!orbit && time >= e.until) {
      e.route = arena.path(p, target)
      e.until = time + 0.85
    }
    while (e.route.length && e.route[0].clone().sub(p).setY(0).length() < 0.76) e.route.shift()
    const next = orbit ? target : e.route[0] || target
    const vel = orbit
      ? d
          .clone()
          .multiplyScalar(clamp((dist - e.preferred) * 1.45, -3.7, 4.3))
          .addScaledVector(side, 3.27 * sin(t * 1.34))
      : next.clone().sub(p).setY(0).clampLength(0, 1).multiplyScalar(5.32)
    for (const unit of foes) {
      if (unit === e || unit.life <= 0) continue
      const diff = p.clone().sub(unit.root.position)
      if (diff.lengthSq() < 3.4) vel.addScaledVector(diff.setY(0), 2)
    }
    e.walk.lerp(vel, 1 - Math.exp(-dt * 6.4))
    const move = e.walk.clone().multiplyScalar(dt)
    const high = ground(p.x + move.x, p.z + move.z)
    // Probe both shoulders, with a short look-ahead to clear low cover.
    const free = (v) =>
      [-0.51, 0, 0.51].every((offset) => {
        const a = center.clone().addScaledVector(side, offset)
        return clearLine(
          a,
          a.clone().addScaledVector(v.clone().normalize(), 0.66 + v.length()),
          true,
        )
      })
    // Follow the surface beneath the hull. The terrain alone can be
    // an entire ravine below a bridge, even when a target is at deck level.
    const surface = floorAt(
      p
        .clone()
        .add(move)
        .add(V(0, 0.44, 0)),
    ).h
    let height = max(surface, next.y) + 0.78 + 0.37 * sin(2.31 * t)
    if (!free(move)) {
      height = max(height, p.y + 1.4)
      move.set(0, 0, 0)
    }
    if (!e.canSee && e.route.length) height = max(height, next.y + 1)
    if (high <= p.y + 0.64) p.add(move)
    const dy = clamp(height - p.y, -3.25 * dt, 3.86 * dt)
    if (dy < 0 || clearLine(center, center.clone().add(V(0, 0.59 + dy, 0)), true)) p.y += dy
    p.y = max(p.y, floorAt(p.clone().add(V(0, 0.44, 0))).h + 0.07)
    e.flash = max(0, e.flash - dt)
    e.kick *= Math.exp(-dt * 19)
    e.skin.material.emissive.setHex(e.flash > 0.055 ? 0xff7841 : 0x101419)
    const aim = pp.clone().add(V(0, 1.17 - 0.53 * g.crouch - 0.6 * g.rollWeight, 0))
    const open = e.canSee && dist < 23 && Math.cos(angle) > 0.97
    e.cd = max(open ? 0 : 0.54, e.cd - dt)
    e.charge = e.cd < 0.47
    const energy = max(0, 1 - e.cd / 0.47)
    e.pose({
      bank: clamp(-e.walk.dot(side) * 0.093, -0.42, 0.42),
      pitch: clamp(atan2(aim.y - p.y - 1, dist), -0.64, 0.64),
      t,
      energy,
      kick: e.kick,
    })
    updateShadow(e)
    e.clear = clearLine(e.skin.skeleton.getBoneByName('head').getWorldPosition(V()), cam.position)
    e.light.visible = e.charge
    if (e.charge) {
      e.muzzle.getWorldPosition(e.light.position)
      e.light.scale.set(0.25 + energy, 0.125 + 0.16 * energy, 1)
      if (!e.cd) {
        if (clearLine(e.light.position, aim)) {
          bolt(e, aim)
          e.kick = 1
          e.shotAt = time
          e.cd = 2.26 + 0.86 * Math.random()
        } else e.cd = 0.55
      }
    }
  }
}
