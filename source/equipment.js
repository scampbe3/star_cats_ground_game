import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { parts } from './model.js'
import { ground, groundRange, slope, waterAt, south, westLimit } from './ground.js'
import { collisionShapes, X, Z, nearby } from './world.js'
import { gravity } from './jets.js'
import { floorAt } from './travel.js'
const V = (...a) => new T.Vector3(...a)
const { sin, cos, min, max, abs, atan2, PI, hypot } = Math
const { clamp, smoothstep, damp } = T.MathUtils
const dark = 0x172537,
  blue = 0x405770,
  cream = 0xdee2dc,
  orange = 0xe45125,
  cyan = 0x58f6ff,
  gold = 0xffae38
const bevel = new RoundedBoxGeometry(1, 1, 1, 1, 0.13)
const radius = 0.083,
  release = 0.5,
  throwTime = 0.82,
  life = 60,
  waterDelay = 0.06
const warning = 0xff304d,
  blastRadius = 4.3,
  rocketSpeed = 18
const firesRocket = (e) => !!e.brute || e.loadout?.secondary.kind === 'rocket'
export const secondaryCooldowns = [3, 10] // grenade, turret deployment (seconds)
export const grenadeOffset = V(0.076, 0.009, 0.063)
export function grenadeVelocity(yaw = 0, pitch = 0) {
  const a = 0.3 + pitch
  return V(-sin(yaw) * cos(a), sin(a), -cos(yaw) * cos(a)).multiplyScalar(15.75)
}

// Armor caps leave a narrow luminous equator exposed. Lit details are
// batched separately so the fuse can flash without recoloring the shell.
export function grenadeMesh(hostile = false) {
  const root = new T.Group(),
    { put, tube, block, finish } = parts()
  root.name = 'Pulse grenade'
  put(new T.SphereGeometry(0.077, 24, 14), 0, 0, 0, 1, 1, 1, dark)
  const cap = new T.SphereGeometry(radius, 24, 8, 0, 2 * PI, 0.42, 1.01)
  const stripe = new T.SphereGeometry(radius + 0.001, 24, 2, 0, 2 * PI, 0.95, 0.089)
  for (const s of [-1, 1]) {
    const tilt = s < 0 ? PI : 0
    put(cap, 0, 0, 0, 1, 1, 1, hostile ? warning : orange, hostile ? 1 : 0, tilt)
    put(stripe, 0, 0, 0, 1, 1, 1, cream, 0, tilt)
    tube(0, 0.077 * s, 0, 0.036, 0.009, 0.036, dark)
    tube(0, 0.082 * s, 0, 0.021, 0.003, 0.021, hostile ? warning : gold, 1)
  }
  tube(0, 0, 0, 0.079, 0.011, 0.079, hostile ? 0xffb4c2 : 0xffee9b, 1)
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3
    block(0.079 * sin(a), 0, 0.079 * cos(a), 0.014, 0.048, 0.007, dark, 0, 0, a)
  }
  finish(root)
  return root
}

// Local +Z follows the launch tube. The small forward cap is the
// collision point so neither the fins nor exhaust can lead a hit.
function wristRocket() {
  const root = new T.Group(),
    { put, tube, block, finish } = parts()
  root.name = 'Wrist rocket'
  tube(0, 0, -0.112, 0.061, 0.176, 0.061, dark, 0, PI / 2)
  put(new T.ConeGeometry(0.061, 0.086, 12), 0, 0, 0.019, 1, 1, 1, orange, 0, PI / 2)
  tube(0, 0, -0.048, 0.063, 0.023, 0.063, warning, 1, PI / 2)
  tube(0, 0, -0.106, 0.062, 0.071, 0.062, cream, 0, PI / 2)
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    block(-0.076 * sin(a), 0.076 * cos(a), -0.181, 0.011, 0.063, 0.085, orange, 0, -0.41, 0, a)
  }
  tube(0, 0, -0.214, 0.048, 0.039, 0.048, blue, 0, PI / 2)
  put(new T.ConeGeometry(0.047, 0.29, 10), 0, 0, -0.375, 1, 1, 1, 0xff7c28, 1, -PI / 2)
  put(new T.ConeGeometry(0.051, 0.148, 10), 0, 0, -0.304, 1, 1, 1, 0xfff9bc, 1, -PI / 2)
  finish(root, false)
  return root
}

// The folded unit travels from Rose's palm to the ground. The base
// locks on contact, then the pedestal rises and the gun levels out.
export const dropTime = 0.6,
  dropRelease = 0.2,
  dropDistance = 0.6096 // two feet
const touchdown = 0.5
export function sentry() {
  const fold = new T.Group(),
    fork = new T.Group(),
    gun = new T.Group()
  fold.name = 'Folding sentry'
  fold.add(fork)
  fork.add(gun)
  {
    const { put, tube, finish } = parts()
    tube(0, 0.105, 0, 0.242, 0.108, 0.242, dark)
    tube(0, 0.172, 0, 0.196, 0.046, 0.196, blue)
    tube(0, 0.201, 0, 0.16, 0.015, 0.16, cyan, 1)
    tube(0, 0.238, 0, 0.143, 0.06, 0.143, dark)
    for (let sx of [-1, 1])
      for (let sz of [-1, 1]) {
        const a = atan2(sx, sz)
        put(bevel, 0.22 * sx, 0.097, 0.22 * sz, 0.128, 0.103, 0.286, blue, 0, 0.38, a)
        put(bevel, 0.265 * sx, 0.047, 0.265 * sz, 0.165, 0.087, 0.207, dark, 0, 0, a)
        put(bevel, 0.245 * sx, 0.108, 0.245 * sz, 0.114, 0.044, 0.144, cream, 0, 0, a)
        put(bevel, 0.28 * sx, 0.121, 0.28 * sz, 0.118, 0.022, 0.048, orange, 0, 0, a)
        tube(0.157 * sx, 0.183, 0.157 * sz, 0.043, 0.023, 0.043, dark)
      }
    finish(fold)
  }
  {
    const { put, tube, finish } = parts()
    put(bevel, 0, -0.221, 0, 0.52, 0.107, 0.224, blue)
    for (const s of [-1, 1]) {
      put(bevel, s * 0.248, -0.113, 0, 0.079, 0.226, 0.154, cream)
      tube(0.252 * s, 0, 0, 0.102, 0.108, 0.102, dark, 0, 0, 0, PI / 2)
      tube(0.31 * s, 0, 0, 0.081, 0.02, 0.081, orange, 0, 0, 0, PI / 2)
      tube(0.322 * s, 0, 0, 0.044, 0.012, 0.044, blue, 0, 0, 0, PI / 2)
      tube(0.329 * s, 0, 0, 0.029, 0.005, 0.029, cyan, 1, 0, 0, PI / 2)
    }
    finish(fork)
  }
  {
    const { put, tube, block, finish } = parts()
    const rail = (x, y, z, r, len, tint, lit = 0) => tube(x, y, z, r, len, r, tint, lit, PI / 2)
    put(bevel, 0, 0, -0.031, 0.427, 0.205, 0.384, dark)
    put(bevel, 0, 0.067, -0.045, 0.434, 0.137, 0.355, cream)
    put(bevel, 0, 0.135, -0.036, 0.102, 0.012, 0.295, orange)
    put(bevel, 0, 0.08, 0.137, 0.185, 0.142, 0.125, blue)
    rail(0, 0.08, 0.21, 0.064, 0.041, dark)
    rail(0, 0.08, 0.232, 0.042, 0.012, cyan, 1)
    rail(0, 0.08, 0.24, 0.022, 0.012, 0xffffff, 1)
    put(bevel, 0, 0.011, -0.224, 0.297, 0.109, 0.035, blue)
    block(0, 0.014, -0.245, 0.21, 0.023, 0.01, cyan, 1)
    for (const s of [-1, 1]) {
      const x = s * 0.136
      rail(x, -0.017, 0.155, 0.076, 0.114, blue)
      rail(x, -0.017, 0.276, 0.051, 0.173, dark)
      rail(x, -0.017, 0.237, 0.054, 0.018, cyan, 1)
      rail(x, -0.017, 0.35, 0.068, 0.113, blue)
      rail(x, -0.017, 0.39, 0.071, 0.026, orange)
      rail(x, -0.017, 0.408, 0.05, 0.016, dark)
      rail(x, -0.017, 0.419, 0.031, 0.007, cyan, 1)
      for (let i = 0; i < 4; i++) block(x, 0.137, -0.155 + 0.047 * i, 0.103, 0.009, 0.021, dark)
      block(s * 0.218, 0.051, -0.132, 0.008, 0.046, 0.083, orange)
    }
    finish(gun)
  }
  // The scene anchor belongs to a placed unit, not the model in inventory.
  return {
    fold,
    fork,
    gun,
    offset: V(),
    get root() {
      if (!fold.parent) {
        const anchor = new T.Group()
        anchor.name = 'Deck sentry'
        anchor.add(fold)
      }
      return fold.parent
    },
  }
}

// The lab samples the release pose explicitly when scrubbing. Gameplay
// keeps the same free-fall arc as Rose carries the unit forward.
export function placeSentry({ root, fold, fork, offset }, seconds, hand) {
  if (hand) {
    hand.updateWorldMatrix(true, false)
    offset.set(0.092, -0.047, 0).applyMatrix4(hand.matrixWorld).sub(root.position)
  }
  const flight = clamp((seconds - dropRelease) / (touchdown - dropRelease), 0, 1)
  fold.position.copy(offset).multiplyScalar(1 - flight)
  fold.position.y += 0.5 * gravity * (touchdown - dropRelease) ** 2 * flight * (1 - flight)
  const open = smoothstep(seconds, touchdown, dropTime)
  fold.scale.setScalar(0.235 * smoothstep(seconds, 0.058, 0.114) + 0.765 * open)
  fork.position.y = 0.3 + 0.205 * smoothstep(seconds, touchdown + 0.02, dropTime)
}

const padded = collisionShapes.map((b) =>
  new T.Box3(V(b.x - b.w / 2, b.base, b.z - b.d / 2), V(b.x + b.w / 2, b.h, b.z + b.d / 2)).expandByScalar(
    radius,
  ),
)
const axes = ['x', 'y', 'z']
const shellGeometry = new T.SphereGeometry(1, 20, 12)
const ringGeometry = new T.RingGeometry(0.959, 1, 64)

export function createEquipment({
  scene,
  player,
  range,
  clearLine,
  tracer,
  glow,
  effect,
  burst,
  audio,
  damageEnemy,
  damagePlayer,
  deflectGrenade,
  getFoes,
  getState,
}) {
  const hand = player.skin.skeleton.getBoneByName('handL')
  const template = grenadeMesh(),
    enemyTemplate = grenadeMesh(true),
    rocketTemplate = wristRocket(),
    machine = sentry(),
    waves = []
  const ray = new T.Ray(),
    hit = V()
  const foot = new T.Sphere(V(), 0.235),
    head = new T.Sphere(V(), 0.293),
    hulls = [foot, head]
  const grenades = [],
    windups = new Map()
  let turret = null,
    held = null,
    time = 0,
    throwing = false
  const nextToss = (dt) => (throwing ? min(1, (time + dt) / throwTime) : 0)
  function wave(origin, color, size, time, shell = false) {
    const mat = new T.MeshBasicMaterial({
      color,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: shell ? T.FrontSide : T.DoubleSide,
    })
    const mesh = new T.Mesh(shell ? shellGeometry : ringGeometry, mat)
    mesh.position.copy(origin)
    mesh.rotation.x = -PI / 2
    mesh.scale.setScalar(0.001)
    scene.add(mesh)
    waves.push({ mesh, size, time, left: time, shell })
  }
  function removeWave(w) {
    w.mesh.removeFromParent()
    w.mesh.material.dispose()
  }
  function flash(p, color, r, t) {
    effect(glow(p, color, r), t, null, true)
  }
  function handPose() {
    hand.updateWorldMatrix(true, false)
    held.root.position.copy(grenadeOffset).applyMatrix4(hand.matrixWorld)
    hand.getWorldQuaternion(held.root.quaternion)
  }
  function prepare(owner, hostile) {
    const rocket = hostile && firesRocket(owner)
    const root = (rocket ? rocketTemplate : hostile ? enemyTemplate : template).clone()
    scene.add(root)
    const halo = glow(root.position, hostile ? warning : gold, hostile ? 0.74 : 0.23)
    const g = {
      root,
      halo,
      owner,
      hostile,
      rocket,
      velocity: V(),
      fuse: null,
      bounces: 0,
      held: true,
      rest: false,
      trail: 0,
      impact: null,
      timeLeft: Infinity,
    }
    grenades.push(g)
    return g
  }
  function beginGrenade() {
    if (throwing) return false
    held = prepare(player, false)
    throwing = true
    time = 0
    handPose()
    held.halo.position.copy(held.root.position)
    return true
  }
  // A separate hand attachment for each sentinel allows overlapping windups
  // without borrowing the player's throw timer or tracking a moving target.
  function throwEnemy(e, solution) {
    if (!solution || e.life <= 0 || windups.has(e) || (e.brute && !e.rocketMuzzle)) return false
    const g = prepare(e, true)
    const grip = g.rocket
      ? (e.rocketMuzzle ?? e.muzzle)
      : (e.grenadeGrip ?? e.skin.skeleton.getBoneByName('handL'))
    grip.add(g.root)
    // Only the pulsing warning light is visible inside a loaded launcher.
    if (g.rocket) for (const mesh of g.root.children) mesh.visible = false
    else if (!e.grenadeGrip) g.root.position.copy(grenadeOffset)
    g.root.scale.setScalar(1 / (g.rocket ? grip.getWorldScale(V()).x : e.root.scale.x))
    g.root.add(g.halo)
    g.halo.position.setScalar(0)
    g.impact = solution.impact.clone()
    g.timeLeft = solution.time + release
    windups.set(e, { elapsed: 0, g, solution })
    e.solution = solution
    e.toss = 0.00001
    return true
  }
  function windup(dt) {
    for (const [e, action] of windups) {
      const { g, solution } = action
      action.elapsed += dt
      const t = action.elapsed
      if (e.life <= 0 || t >= throwTime - 1e-8) {
        if (e.life <= 0 && g.held) removeGrenade(g)
        e.toss = 0
        windups.delete(e)
        continue
      }
      e.toss = t / throwTime
      if (!g.held) continue
      g.timeLeft = solution.time + max(0, release - t)
      g.halo.scale.setScalar(0.68 + 0.27 * sin(37 * t) + t)
      if (t >= release - 1e-8) {
        // Resolve the fast wrist motion at the exact release instant even
        // when a long frame straddles the 0.5 s event.
        const pose = { t: getState().time, pitch: solution.pitch }
        // Grudge is already tracking the fixed impact point with the gun.
        // Keep that exact pose so the projectile leaves the sighted muzzle.
        if (e.brute) {
          pose.rocket = release / throwTime
          pose.rocketTarget = solution.impact
        } else if (!g.rocket) pose.toss = release / throwTime
        if (!g.rocket || e.brute) e.pose(pose)
        scene.attach(g.halo)
        scene.attach(g.root)
        if (g.rocket) launchRocket(g)
        else launch(g, solution.yaw + PI, solution.pitch, 0)
        g.remainder = max(0, t - release)
      }
    }
  }
  function removeGrenade(g) {
    g.root.removeFromParent()
    g.halo.removeFromParent()
    g.halo.material.dispose()
    grenades.splice(grenades.indexOf(g), 1)
  }
  function cancelThrow() {
    if (held) removeGrenade(held)
    held = null
    time = 0
    throwing = false
  }
  function impact(g, n, predict = false) {
    const p = g.root.position,
      v = g.velocity
    // A second ricochet changes course without restarting the fuse.
    if (g.bounces < 2) {
      if (g.fuse === null) g.fuse = 1
      g.bounces++
      v.reflect(n).multiplyScalar(0.425)
      if (!predict) {
        burst(p, g.hostile ? warning : gold, 5, 0.4)
        audio.play('bounce')
      }
    } else {
      v.set(0, min(0, v.y), 0)
      if (n.y > 0.5) {
        g.rest = true
        v.setScalar(0)
      }
    }
  }
  // Ray sweeps use the projectile radius and stop at the first face. The
  // same sweep keeps the throw from starting inside cover beside the hand.
  function sweep(p, move) {
    let d = move.length()
    if (d < 1e-10) return null
    const dir = move.clone().divideScalar(d)
    ray.set(p, dir)
    let normal = null
    for (const item of nearby(p)) {
      const box = padded[item.id]
      if (!ray.intersectBox(box, hit)) continue
      const t = hit.distanceTo(p)
      if (t > d) continue
      for (const axis of axes) {
        const sign = dir[axis] < 0 ? 1 : -1
        const plane = sign === 1 ? box.max[axis] : box.min[axis]
        if (abs(hit[axis] - plane) < 1e-5 && dir[axis] * sign < 0) {
          d = t
          normal = V()
          normal[axis] = sign
          break
        }
      }
    }
    const at = groundRange(p, dir, d, radius)
    if (at < d) {
      d = at
      normal = slope(p.x + dir.x * d, p.z + dir.z * d, V())
    }
    // Low perimeter rails deflect a low throw. A high arc may leave the deck.
    for (const axis of ['x', 'z']) {
      const sign = Math.sign(dir[axis]),
        bound = (axis === 'x' ? (sign < 0 ? westLimit(p.z) : X) : sign > 0 ? south : Z) + 0.48
      if (!sign) continue
      const t = (sign * bound - p[axis]) / dir[axis]
      if (t >= 0 && t <= d && p.y + dir.y * t < ground(p.x + dir.x * t, p.z + dir.z * t) + 0.92) {
        d = t
        normal = V()
        normal[axis] = -sign
      }
    }
    p.addScaledVector(dir, max(0, d - (normal ? 0.0002 : 0)))
    return normal
  }
  // The prediction and real projectile use the same sweep, gravity and
  // bounce limit. Only the live projectile produces sounds and particles.
  function advance(g, h, predict = false) {
    const p = g.root.position,
      v = g.velocity
    const move = v.clone().multiplyScalar(h)
    if (!g.rocket) {
      move.y -= 8.9 * h * h
      v.y -= 17.8 * h
    }
    // Sweep to the waterline first. A nearer wall or deck still wins.
    const level = waterAt(p.x + move.x, p.z + move.z) + radius
    const wet = move.y < 0 && p.y + move.y <= level
    if (wet) {
      // The river falls with the valley. Refine the intersection on the
      // actual water surface before checking for a nearer solid contact.
      let t = clamp((level - p.y) / move.y, 0, 1)
      if (level > 0) {
        let a = 0,
          b = 1
        for (let i = 0; i < 12; i++) {
          const u = (a + b) / 2
          if (p.y + move.y * u > waterAt(p.x + move.x * u, p.z + move.z * u) + radius) a = u
          else b = u
        }
        t = b
      }
      move.multiplyScalar(t)
    }
    const n = sweep(p, move)
    if (wet && !n && ground(p.x, p.z) < waterAt(p.x, p.z)) {
      // Let the splash read before the blast, even on a bounce or return.
      // A rocket's impact fuse still fires at the instant it hits water.
      g.water = true
      g.fuse = g.rocket ? 0 : waterDelay
      if (!g.rocket) {
        g.rest = true
        v.setScalar(0)
      }
      return true
    }
    if (p.x < -westLimit(p.z) - 0.69 || p.x > X + 0.69 || p.z > south + 0.69 || p.z < -Z - 0.69) return false
    if (n) {
      if (g.reflected || g.rocket) g.fuse = 0
      else impact(g, n, predict)
    }
    return true
  }
  function forecast(start, velocity, fuse = null, bounces = 0, reflected = false, rocket = false) {
    const p = start.clone()
    const g = { root: { position: p }, velocity: velocity.clone(), fuse, bounces, reflected, rocket }
    for (let t = 0; t < 3;) {
      const h = reflected ? min(1 / 120, g.fuse) : 1 / 120
      if (g.fuse !== null) {
        if (g.rest || (!reflected && g.fuse <= h + 1e-8)) return { impact: p, time: t + g.fuse }
        g.fuse -= h
      }
      if (!advance(g, h, true)) return null
      t += h
      if (g.water) return { impact: p, time: t + g.fuse }
      if (reflected && g.fuse <= 1e-8) return { impact: p, time: t }
    }
    return null
  }
  function predictFlight(g) {
    const sol = forecast(g.root.position, g.velocity, g.fuse, g.bounces, !!g.reflected, g.rocket)
    g.impact = sol?.impact ?? null
    g.timeLeft = sol?.time ?? Infinity
  }
  // Solve from the grenade release pose. The left-hand offset is measured
  // in actor space at 1.06 scale. Pitch changes both height and reach.
  function aimGrenade(e, target) {
    const p = e.root.position,
      dx = target.x - p.x,
      dz = target.z - p.z,
      d = hypot(dx, dz)
    if (d < 5 || d > 22 || e.life <= 0) return null
    const scale = e.loadout ? e.root.scale.y / 1.06 : 1
    const height = firesRocket(e) ? 0.94 - 0.5 * (getState().crouch || 0) : 0.78
    const center = target.clone().add(V(0, height, 0))
    const chest = p.clone().add(V(0, 1.37 * scale, 0))
    if (firesRocket(e)) {
      const pitch = atan2(center.y - p.y - 1.54 * scale, d)
      if (abs(pitch) > 0.86 || !clearLine(chest, center)) return null
      return {
        impact: center,
        yaw: atan2(dx, dz),
        pitch,
        time: (chest.distanceTo(center) - 0.78) / rocketSpeed,
      }
    }
    let best = null,
      score = 2.4
    for (const pitch of [
      -0.74, -0.61, -0.51, -0.42, -0.34, -0.27, -0.21, -0.15, -0.09, -0.03, 0.03, 0.1, 0.17, 0.27, 0.4, 0.52,
      0.63, 0.69,
    ]) {
      const side = (0.175 + 0.058 * pitch) * scale,
        height = (1.845 + 0.31 * pitch) * scale,
        reach = (0.673 - 0.3 * pitch) * scale
      const yaw = atan2(dx, dz) - Math.asin(side / d)
      const hand = p
        .clone()
        .add(V(side * cos(yaw) + reach * sin(yaw), height, reach * cos(yaw) - side * sin(yaw)))
      if (sweep(chest.clone(), hand.clone().sub(chest))) continue
      const sol = forecast(hand, grenadeVelocity(yaw + PI, pitch))
      if (!sol) continue
      const miss = target.distanceTo(sol.impact)
      if (miss >= score || p.distanceTo(sol.impact) < blastRadius + 0.28 || !clearLine(sol.impact, center))
        continue
      best = { ...sol, yaw, pitch }
      score = miss
      if (score < 0.65) break
    }
    return best
  }
  function danger(p, r = 5.3, hostileOnly = false) {
    let alert = null,
      rank = Infinity
    for (const g of grenades) {
      if (g.held || !g.impact || (hostileOnly && !g.hostile)) continue
      const d = p.distanceTo(g.impact)
      if (d > r) continue
      // Prefer imminent damage over a more distant approach, but do not
      // let a harmless, out-of-radius warning hide a lethal blast.
      const cost = g.timeLeft + 0.25 * d + (d > blastRadius ? 3 : 0)
      if (cost >= rank) continue
      rank = cost
      alert = { point: g.impact.clone(), time: g.timeLeft, hostile: g.hostile, grenade: g }
    }
    return alert
  }
  function launch(g, yaw, pitch, crouch) {
    g.velocity.copy(grenadeVelocity(yaw, pitch))
    g.held = false
    const scale = g.owner.loadout ? g.owner.root.scale.y / 1.06 : 1
    const origin = g.owner.root.position.clone().add(V(0, (1.37 - 0.47 * crouch) * scale, 0))
    const n = sweep(origin, g.root.position.clone().sub(origin))
    g.root.position.copy(origin)
    audio.play('toss')
    if (n && g.velocity.dot(n) < 0) impact(g, n)
    predictFlight(g)
  }
  // Commit to a single point at windup. Airburst at the aimed range or
  // hit the first obstacle. The rocket never follows a dodging player.
  function launchRocket(g) {
    const p = g.root.position
    const chest = g.owner.root.position
      .clone()
      .add(V(0, g.owner.loadout ? (1.37 * g.owner.root.scale.y) / 1.06 : 1.37, 0))
    g.held = false
    if (p.distanceToSquared(g.impact) < 0.01 || sweep(chest, p.clone().sub(chest))) {
      // The wrist clipped through nearby cover. Cancel at the near face.
      flash(chest, warning, 0.62, 0.1)
      removeGrenade(g)
      return
    }
    for (const mesh of g.root.children) mesh.visible = true
    g.root.lookAt(g.impact)
    g.velocity.subVectors(g.impact, p)
    g.timeLeft = g.fuse = g.velocity.length() / rocketSpeed
    g.velocity.normalize().multiplyScalar(rocketSpeed)
    flash(p, 0xffdc8c, 1.64, 0.135)
    if (g.owner.loadout) {
      flash(p, 0xff7318, 2.25, 0.23)
      wave(p, 0xffab4a, 0.37, 0.19, true)
    }
    audio.play('jet', 0, 0.64)
  }
  const blastTarget = (e) =>
    e.root.position.clone().add(V(0, 0.94 - 0.5 * (e.crouch || 0) - 0.47 * (e.rollWeight || 0), 0))
  // Only a perfect return follows its sender. Keep the intended endpoint
  // separate from the physical forecast, which may end at a nearer wall.
  function aimReturn(g, target) {
    const p = g.root.position,
      shot = g.reflected,
      last = shot.goal
    if (last?.equals(target)) return
    const d = p.distanceTo(target)
    // Adjust the existing time of flight by the change in range. Reusing
    // the initial minimum fuse here would prevent close returns ever landing.
    g.fuse = g.timeLeft = last ? max(1e-6, g.fuse + (d - p.distanceTo(last)) / 22) : clamp(d / 22, 0.16, 1.2)
    if (shot.perfect) shot.goal = target
    g.velocity.subVectors(target, p).divideScalar(g.fuse)
    if (g.rocket) g.root.lookAt(target)
    else g.velocity.y += 8.9 * g.fuse
    if (shot.perfect || !g.rocket) predictFlight(g)
    else g.impact = target.clone()
  }
  // Intercept a live projectile within blade reach. Both projectiles
  // still sweep against the world on the way back.
  function deflect(g) {
    const p = g.root.position,
      state = getState(),
      feet = player.root.position
    if (!state.block || g.rest || !deflectGrenade) return
    const center = feet.clone().add(V(0, clamp(p.y - feet.y, 0.42, 1.45 - 0.5 * state.crouch), 0))
    if (center.distanceToSquared(p) > 1 || !clearLine(center, p)) return
    // A bouncing grenade can pass through the entire reach of the blade.
    // A throw from behind must not get caught as it exits in front.
    const incoming = center.sub(p)
    if (incoming.x * g.velocity.x + incoming.z * g.velocity.z < 0) return
    const result = deflectGrenade(g.owner, p, incoming)
    if (!result) return
    const { target, aimed, perfect = false } = result
    const sender = g.owner
    g.reflected = { sender, aimed, perfect }
    g.hostile = false
    g.owner = player
    g.trail = 0
    aimReturn(g, perfect && sender.life > 0 ? blastTarget(sender) : target)
  }
  function detonate(g) {
    const source = g.reflected ? 'reflect' : g.hostile ? 'enemy grenade' : 'grenade'
    const power = g.rocket ? 42 : g.hostile || g.reflected ? 55 : 155
    explode(g.root.position, blastRadius, power, source, g.reflected, g.rocket && g.hostile ? g.owner : null)
    removeGrenade(g)
  }
  function flight(g, dt) {
    const p = g.root.position
    if (g.reflected?.perfect && !g.rest && g.reflected.sender.life > 0)
      aimReturn(g, blastTarget(g.reflected.sender))
    for (let left = dt; left > 1e-9;) {
      if (g.hostile) deflect(g)
      const timed = g.reflected || g.rocket
      const h = min(left, 1 / 120, timed ? g.fuse : Infinity)
      left -= h
      g.timeLeft = max(0, g.timeLeft - h)
      if (g.fuse !== null) {
        g.fuse -= h
        if ((!timed || g.rest) && g.fuse < 1e-8) {
          g.fuse = 0
          return detonate(g)
        }
      }
      if (g.rest) continue
      const before = g.bounces
      if (g.rocket && g.hostile && turret) {
        const dir = g.velocity.clone().normalize()
        const d = turretHit(p, dir, rocketSpeed * h)
        if (d < Infinity) {
          advance(g, d / rocketSpeed)
          return detonate(g)
        }
      }
      if (!advance(g, h)) {
        removeGrenade(g)
        return
      }
      if (g.water) {
        audio.play('splash', 0, 1.5)
        burst(p, 0x98f8ff, 14, 1.38)
        if (g.rocket) return detonate(g)
        g.impact = p.clone()
        g.timeLeft = g.fuse
        continue
      }
      if (timed && g.fuse < 1e-8) return detonate(g)
      if (g.rocket) {
        if (g.hostile) {
          const feet = player.root.position
          const y = clamp(p.y - feet.y, 0.37, 1.48 - 0.5 * getState().crouch)
          if (hypot(p.x - feet.x, p.z - feet.z, p.y - feet.y - y) < 0.39) return detonate(g)
        }
        continue
      }
      if (before !== g.bounces) predictFlight(g)
      if (g.rest) {
        g.impact = p.clone()
        g.timeLeft = g.fuse
      }
      g.root.rotateX(8 * h)
      g.root.rotateZ(5 * h)
    }
    g.trail -= dt
    if (g.rocket) {
      g.halo.position.copy(p).addScaledVector(g.velocity, -0.27 / g.velocity.length())
      g.halo.scale.setScalar(0.96 + 0.17 * sin(72 * g.timeLeft))
      if (g.trail <= 0) {
        flash(g.halo.position, 0xff832d, 0.38, 0.22)
        g.trail = 0.023
      }
      return
    }
    if (!g.rest && g.trail <= 0) {
      flash(
        p,
        g.reflected ? cyan : g.hostile ? warning : 0xff963d,
        g.hostile || g.reflected ? 0.28 : 0.14,
        0.157,
      )
      g.trail = 0.028
    }
    const pulse = g.fuse === null ? 0.36 : 0.53 + 0.42 * cos(32 * (1 - g.fuse) ** 2)
    g.halo.position.copy(p)
    g.halo.scale.setScalar(g.hostile ? 0.62 + 0.51 * pulse : 0.31 + 0.34 * pulse)
    g.halo.material.opacity = g.hostile ? 0.62 + 0.38 * pulse : 0.32 + 0.68 * pulse
    g.halo.material.color.setHex(g.reflected ? cyan : g.hostile ? warning : g.fuse === null ? gold : 0xff4523)
  }

  function explode(point, radius, power, source, reflected = null, immune = null) {
    const p = point.clone()
    const color = source === 'grenade' ? 0xff8136 : source === 'enemy grenade' ? warning : 0x66eaff
    audio.play('blast')
    flash(p, 0xffecb4, 5.4, 0.31)
    burst(p, color, 30, 1.7)
    burst(p, 0xffe5a1, 19, 1.04)
    wave(p, color, radius * 0.78, 0.31, true)
    wave(p, color, radius, 0.42)
    // A box between a target's torso and the detonation absorbs the blast.
    function amount(target) {
      const d = p.distanceTo(target)
      if (d >= radius || !clearLine(p, target)) return 0
      return Math.ceil(power * (1 - smoothstep(d, 0.45, radius)))
    }
    for (const e of getFoes()) {
      if (e.life <= 0 || e === immune) continue
      if (reflected && !reflected.aimed && e === reflected.sender) continue
      const target = blastTarget(e),
        hit = amount(target)
      if (hit) damageEnemy(e, hit, target, false, source, { origin: p, radius })
    }
    // A katana can redirect a projectile, but cannot stop its blast.
    const center = player.root.position.clone().add(V(0, 0.94 - 0.5 * (getState().crouch || 0), 0))
    const self = amount(center)
    if (self)
      damagePlayer(self, center.sub(p).normalize(), { origin: p, radius, ordnance: source !== 'turret' })
    if (turret && !reflected) {
      const dmg = amount(turret.root.position.clone().add(V(0, 0.4, 0)))
      if (dmg) hitTurret(dmg)
    }
  }
  function placement(p, a) {
    if (a.x < 0.43 - westLimit(a.z) || a.x > X - 0.43 || a.z > south - 0.43 || a.z < -Z + 0.43) return null
    const foot = ground(a.x, a.z)
    let supported = abs(a.y - foot) < 0.43,
      blocked = false
    if (supported) a.y = foot
    for (const b of nearby(a)) {
      const x = abs(a.x - b.x) - b.w * 0.5,
        z = abs(a.z - b.z) - b.d * 0.5
      if (abs(a.y - b.h) < 0.01 && x <= -0.375 && z <= -0.375) supported = true
      if (b.base < a.y + 0.81 && b.h > a.y + 0.01 && x < 0.47 && z < 0.47) blocked = true
    }
    if (!supported || blocked || !clearLine(p.clone().add(V(0, 0.36, 0)), a.clone().add(V(0, 0.36, 0))))
      return null
    if (!getFoes().some((e) => e.life > 0 && a.distanceTo(e.root.position) < 0.79)) return a
    return null
  }
  function spot(lead) {
    const g = getState()
    let p = player.root.position
    if (g.climb) return null
    if (!g.grounded) {
      // A jump after the click can carry the drop forward. Keep it on
      // the original terrace, never on a lower deck or in the ravine.
      if (!lead) return null
      const h = floorAt(p).h
      if (abs(h - turret.root.position.y) > 1.1) return null
      p = p.clone().setY(h)
    }
    const forward = V(-sin(g.yaw), 0, -cos(g.yaw))
    const a = p.clone().addScaledVector(forward, dropDistance)
    if (lead?.lengthSq() > 1e-8) {
      // Let lateral strides carry the device sideways. Backpedalling
      // should never shorten the two-foot gap in front of Rose.
      lead.addScaledVector(forward, -min(0, lead.dot(forward)))
      // On a continuous slope, compare the two-foot drop with the
      // player's anticipated footing. Deck and cliff checks stay strict.
      const floor = ground(p.x, p.z)
      if (abs(p.y - floor) < 0.01) {
        const rise = ground(p.x + lead.x, p.z + lead.z) - floor
        if (abs(rise) <= 0.7 * lead.length()) lead.y = rise
      }
      for (const scale of [1, 0.5]) {
        const q = placement(p, a.clone().addScaledVector(lead, scale))
        if (q) return q
      }
    }
    return placement(p, a)
  }
  function blockedDrop() {
    const g = getState()
    g.pop = 0.88
    g.poptext = 'NEED CLEAR GROUND'
    g.popcolor = '#ffcc78'
    audio.play('empty')
    return false
  }
  function deploy() {
    const p = spot()
    if (!p) return blockedDrop()
    if (turret) burst(turret.root.position.clone().add(V(0, 0.22, 0)), cyan, 8, 0.58)
    const { root, fork, gun } = machine
    root.position.copy(p)
    fork.rotation.set(0, getState().yaw + PI, 0)
    gun.rotation.set(-0.22, 0, 0)
    gun.position.set(0, 0, 0)
    placeSentry(machine, 0, hand)
    scene.add(root)
    turret = {
      root,
      hp: 100,
      max: 100,
      age: 0,
      ttl: life,
      target: null,
      cooldown: 0.6,
      lastShot: -Infinity,
      round: 0,
      kick: 0,
      flash: 0,
      dropping: true,
      previous: player.root.position.clone(),
    }
    return true
  }
  function nextDrop(dt) {
    if (!turret?.dropping) return 0
    const { age } = turret
    // On a long frame, pose the wrist at the release point for one tick.
    const t = age < dropRelease - 1e-8 ? min(dropRelease, age + dt) : age + dt
    return min(1, t / dropTime)
  }
  function advanceDrop(dt) {
    const t = turret,
      g = getState()
    const interrupted = throwing || g.roll || g.climb || g.slash || g.dash || player.death
    const elapsed = interrupted ? dropTime : t.age + dt
    if (!interrupted && t.age < touchdown - 1e-8) {
      // Use actual motion after collision. Follow through the underhand
      // release and lead only the final 100 ms of unfolding on the ground.
      const delta = player.root.position.clone().sub(t.previous).setY(0)
      t.previous.copy(player.root.position)
      const opening = min(dropTime - touchdown, max(0, dropTime - elapsed))
      const target = spot(delta.clone().multiplyScalar(dt > 0 ? opening / dt : 0))
      if (target) {
        if (t.age >= dropRelease - 1e-8) {
          // Rebase the remaining arc from the last visible position.
          // Steering changes the destination without snapping the capsule.
          const remaining = (touchdown - t.age) / (touchdown - dropRelease)
          delta.add(t.root.position).sub(target)
          machine.offset.addScaledVector(delta, 1 / remaining)
        }
        t.root.position.copy(target)
      } else if (elapsed >= touchdown - 1e-8) {
        // A wall or a ledge can enter the way after the initial click.
        t.root.removeFromParent()
        turret = null
        g.cooldowns[1] = 0
        return blockedDrop()
      }
    }
    placeSentry(machine, elapsed, !interrupted && t.age < dropRelease - 1e-8 ? hand : null)
    if (t.age < touchdown - 1e-8 && elapsed >= touchdown - 1e-8) {
      t.planted = true
      wave(t.root.position.clone().add(V(0, 0.025, 0)), cyan, 0.86, 0.4)
      audio.play('deploy')
    }
    if (elapsed >= dropTime - 1e-8) t.dropping = false
  }
  function destroy(shorted = false) {
    const p = turret.root.position.clone().add(V(0, 0.36, 0))
    turret.root.removeFromParent()
    turret = null
    // Vex burns out the electronics. The normal 120-damage blast
    // would kill a stationary Rose just for placing the device.
    if (shorted) {
      audio.play('hit')
      flash(p, cyan, 2.8, 0.18)
      burst(p, cyan, 20, 1.15)
      burst(p, gold, 10, 0.67)
      wave(p, cyan, 0.82, 0.21)
      return
    }
    explode(p, 3.6, 120, 'turret')
  }
  function hitTurret(damage, shorted = false) {
    if (!turret || damage <= 0) return
    turret.hp = max(0, turret.hp - damage)
    turret.flash = 0.115
    if (turret.hp <= 0) destroy(shorted)
    else burst(turret.root.position.clone().add(V(0, 0.54, 0)), gold, 6, 0.63)
  }
  // Pellets, bolts and blade sweeps all see the same base and gun housing.
  function turretZones() {
    const p = turret.root.position
    foot.center.set(p.x, p.y + 0.17, p.z)
    head.center.set(p.x, p.y + 0.46, p.z)
    return hulls
  }
  function turretHit(origin, dir, maxDistance = Infinity) {
    if (!turret) return Infinity
    ray.set(origin, dir)
    let nearest = Infinity
    for (const hull of turretZones()) {
      if (!ray.intersectSphere(hull, hit)) continue
      const distance = hit.distanceTo(origin)
      if (distance <= maxDistance) nearest = min(nearest, distance)
    }
    return nearest
  }
  function track(dt) {
    const t = turret,
      { fork, gun } = machine,
      base = t.root.position
    t.age += dt
    t.ttl = max(0, life - t.age)
    if (t.ttl < 1e-8) {
      destroy()
      return
    }
    t.cooldown = max(0, t.cooldown - dt)
    t.kick *= Math.exp(-dt * 28)
    t.flash = max(0, t.flash - dt)
    gun.position.z = -0.041 * t.kick
    const alarm = t.ttl < 5 || t.hp <= 25
    const lamp = gun.children[1].material
    lamp.color.setHex(t.flash > 0 ? 0xff7a40 : alarm && sin(15 * t.age) > 0 ? 0xff4422 : 0xffffff)
    const origin = base.clone().add(V(0, 0.505, 0))
    let best = 24,
      point = null,
      foe = null
    for (const e of getFoes()) {
      if (e.life <= 0) continue
      const p = e.loadout
        ? e.skin.skeleton.getBoneByName('chest').getWorldPosition(V())
        : e.root.position.clone().add(V(0, 1.225 - 0.5 * (e.crouch || 0) - 0.76 * (e.rollWeight || 0), 0))
      const d = p.distanceTo(origin)
      if (d > 24 || d < 0.001) continue
      const score = d * (e === t.target ? 0.82 : 1)
      if (score >= best || !clearLine(origin, p)) continue
      best = score
      point = p
      foe = e
    }
    t.target = foe
    if (!point) {
      fork.rotation.y += 0.64 * dt
      gun.rotation.x = damp(gun.rotation.x, -0.06, 6, dt)
      return
    }
    const rel = point.clone().sub(origin)
    const yaw = atan2(rel.x, rel.z) - fork.rotation.y
    const turn = atan2(sin(yaw), cos(yaw))
    fork.rotation.y += clamp(turn * (1 - Math.exp(-16 * dt)), -5.6 * dt, 5.6 * dt)
    const pitch = -atan2(rel.y, hypot(rel.x, rel.z))
    gun.rotation.x = damp(gun.rotation.x, pitch, 14, dt)
    if (t.cooldown > 1e-7 || abs(turn) > 0.085 || abs(pitch - gun.rotation.x) > 0.095) return
    const from = gun.localToWorld(V(t.round % 2 === 0 ? 0.136 : -0.136, -0.017, 0.427))
    const direction = point.clone().sub(from),
      d = direction.length()
    if (d < 0.001 || !clearLine(origin, from) || range(from, direction.normalize(), d) < d - 0.01) return
    tracer(from, point, 0x3cf0ff, 0.039)
    tracer(from, point, 0xe3ffff, 0.013)
    flash(from, cyan, 0.58, 0.146)
    burst(point, cyan, 4, 0.42)
    audio.play('turret')
    t.lastShot = getState().time
    t.kick = 1
    t.round = (t.round + 1) % 3
    t.cooldown = t.round === 0 ? 3 : 0.15
    damageEnemy(foe, 30, point, false, 'turret', null, null, direction)
  }
  function clear() {
    cancelThrow()
    for (const e of windups.keys()) e.toss = 0
    windups.clear()
    while (grenades.length) removeGrenade(grenades.at(-1))
    if (turret) turret.root.removeFromParent()
    turret = null
    for (const w of waves) removeWave(w)
    waves.length = 0
  }
  function update(dt) {
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i]
      w.left -= dt
      if (w.left <= 0) {
        removeWave(w)
        waves.splice(i, 1)
        continue
      }
      const u = w.left / w.time
      w.mesh.material.opacity = u * u * (w.shell ? 0.46 : 0.95)
      w.mesh.scale.setScalar(w.size * (1 - u * u * u))
    }
    windup(dt)
    if (throwing) {
      time += dt
      if (held) {
        handPose()
        held.halo.position.copy(held.root.position)
        if (time >= release - 1e-8) {
          const state = getState()
          launch(held, state.yaw, state.pitch, state.crouch || 0)
          held.remainder = max(0, time - release)
          held = null
        }
      }
      if (time >= throwTime - 1e-8) {
        throwing = false
        time = 0
      }
    }
    for (let i = grenades.length - 1; i >= 0; i--) {
      const g = grenades[i]
      if (!g.held) {
        flight(g, g.remainder ?? dt)
        g.remainder = null
      }
    }
    if (turret?.dropping) advanceDrop(dt)
    if (turret && getState().hp > 0) track(dt)
  }
  return {
    clear,
    update,
    beginGrenade,
    cancelThrow,
    deploy,
    turretZones,
    turretHit,
    hitTurret,
    nextToss,
    nextDrop,
    grenades,
    aimGrenade,
    throwEnemy,
    danger,
    get toss() {
      return nextToss(0)
    },
    get throwing() {
      return throwing
    },
    get turret() {
      return turret
    },
  }
}
