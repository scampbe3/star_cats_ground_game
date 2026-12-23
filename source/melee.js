import * as T from 'three'
import { strikes } from './blade.js'
import { cost, spend } from './stamina.js'
import { hitZones } from './arsenal.js'
const V = (...args) => new T.Vector3(...args)
const { smoothstep } = T.MathUtils

// One edge per cut. Early double and triple taps belong to the current
// string. Never commit Rose to another string just because LMB is held.
export function pressBlade(g, keys) {
  if (g.climb || g.dash || g.toss || g.slash?.kind === 'plunge') return
  const limit = g.slash ? (g.slash.kind === 'light' ? 2 : g.slash.kind === 'medium' ? 1 : 0) : 3
  if (g.taps.length >= limit) return
  const f = Number(!!keys.KeyW) - Number(!!keys.KeyS)
  // Back Sweep only opens a string. Once a cut is buffered or underway,
  // S controls movement. Honor a late follow-up at the time of the click.
  let kind = 'cut'
  if (!g.grounded) kind = 'plunge'
  else if (f > 0 && (keys.ShiftLeft || keys.ShiftRight) && !g.sprintBlocked && !g.crouched) kind = 'lunge'
  else if (!g.slash && !g.taps.length) {
    if (g.chain && g.time <= g.chain.until) kind = g.chain.next
    else if (f < 0) kind = 'sweep'
  }
  g.taps.push(kind)
}

// Movement takes control of the body immediately. Keep only a short pose
// blend for the sword arm, never a live hitbox or a pending combo.
export function interruptBlade(g) {
  const s = g.slash
  if (s) g.bladeExit = { kind: s.kind, u: s.u, walking: s.walking, steer: s.steer, start: g.time }
  g.slash = g.chain = null
  g.taps.length = 0
}

// Keep the pivot independent of camera yaw. Steer the travel tangent
// throughout the cut, including direction changes after the third tap.
export function breakerVelocity(s, dt, dir, right, forward, side, velocity) {
  const weight = smoothstep(s.u, 0, 0.16) * (1 - smoothstep(s.u, 0.58, s.spec.end))
  s.steer = T.MathUtils.damp(s.steer ?? 0, side * 0.74, 18, dt)
  s.thrust = T.MathUtils.damp(s.thrust ?? 1, 1 + forward * (forward > 0 ? 0.2 : 0.68), 18, dt)
  s.dir.copy(dir).multiplyScalar(Math.cos(s.steer)).addScaledVector(right, Math.sin(s.steer))
  return velocity
    .clone()
    .multiplyScalar(1 - weight)
    .addScaledVector(s.dir, s.speed * s.thrust)
}

export function bladeMotion(g) {
  const exit = g.bladeExit
  if (!exit) return g.slash
  if (g.slash || g.roll || g.climb || !g.primary || g.block || g.time - exit.start >= 0.105) {
    g.bladeExit = null
    return g.slash
  }
  exit.fade = smoothstep(g.time - exit.start, 0, 0.105)
  return exit
}

export function advanceBlade(g, dt, dir, busy, audio, moving = false) {
  if (busy || !g.primary) {
    g.taps.length = 0
    g.slash = g.chain = null
    return
  }
  if (g.chain && g.time > g.chain.until) g.chain = null
  if (!g.slash && g.taps.length && !g.jumpQueue) {
    let kind = g.taps.shift()
    if (kind === 'cut' || (kind === 'plunge' && g.grounded)) kind = g.chain?.next || 'light'
    // Spend when the swing begins so cancelled taps cost nothing.
    if (kind === 'lunge' && !spend(g, cost.lunge)) {
      g.taps.length = 0
      return
    }
    const spec = strikes[kind]
    if (!spec.next) g.taps.length = 0
    g.chain = null
    // A sweep always follows the stride, even if S was released between ticks.
    const walking = kind === 'sweep' || (moving && !!spec.next)
    g.slash = { kind, spec, u: 0, hits: new Set(), dir: dir.clone(), time: 0, walking, walkAt: 0 }
    g.lastContact = g.time
    g.shots++
    g.rest = 0
    g.leap = g.airCarry = false
    if (!walking) g.crouched = false
    g.catchTime = g.jetTime = g.jumpQueue = 0
    g.jetTrail = false
    if (kind === 'lunge') {
      g.safe = Math.max(g.safe, 0.29)
      g.hurtVolley = null
    }
  }
  const s = g.slash
  if (!s) return
  const { spec, kind } = s
  // Once the feet are driving a cut, keep them in charge through
  // deceleration too. Switching back halfway would add a sudden shove.
  if ((spec.next || s.u >= spec.end) && moving && !s.walking) {
    s.walking = true
    s.walkAt = s.time
  }
  s.prev = s.u
  s.time += dt
  if (kind === 'plunge' && !g.grounded) {
    s.time = Math.min(s.time, 0.58 * spec.seconds)
    if (s.time > 0.105) g.speedY = Math.min(g.speedY, -13)
  }
  s.u = Math.min(1, s.time / spec.seconds)
  if (s.u >= spec.start - 0.055 && !s.sounded) {
    s.sounded = true
    audio.play(
      kind === 'heavy' || kind === 'plunge' ? 'cleave' : 'slice',
      kind === 'medium' ? 0.18 : -0.16,
      kind === 'light' ? 0.78 : 1,
    )
  }
  const portion = (t) => smoothstep(t, Math.max(0.02, spec.start - 0.09), spec.end)
  s.speed = ((portion(s.u) - portion(s.prev)) * spec.travel) / dt
  if (s.u === 1) {
    if (spec.next) g.chain = { until: g.time + spec.window, next: spec.next }
    g.slash = null
  }
}

// A tapered strip follows the actual hand and blade in world space.
// It shares the sampled pose with the hit sweep, even on uneven ground.
export function ribbon(scene, warm = false) {
  const geo = new T.BufferGeometry(),
    n = 24,
    positions = new T.BufferAttribute(new Float32Array(n * 6), 3)
  const colors = new T.BufferAttribute(new Float32Array(n * 8), 4),
    indices = []
  for (let i = 0; i < 2 * n - 2; i += 2) indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
  geo.setAttribute('position', positions)
  geo.setAttribute('color', colors)
  geo.setIndex(indices)
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
  )
  mesh.frustumCulled = false
  mesh.visible = false
  mesh.material.forceSinglePass = true
  scene.add(mesh)
  const samples = []
  return (time, base, tip, weight) => {
    if (!time) samples.length = 0
    while (samples.length && time - samples[0].time > 0.105) samples.shift()
    if (base) samples.push({ base, tip, time, weight })
    if (samples.length > n) samples.shift()
    mesh.visible = samples.length >= 2
    if (!mesh.visible) return
    let i = 0
    for (const p of samples) {
      const f = Math.pow(1 - (time - p.time) / 0.105, 1.3) * p.weight
      positions.setXYZ(i, p.base.x, p.base.y, p.base.z)
      colors.setXYZW(i++, warm ? 0.91 : 0, warm ? 0.04 : 0.41, warm ? 0.01 : 0.83, 0.06 * f)
      positions.setXYZ(i, p.tip.x, p.tip.y, p.tip.z)
      colors.setXYZW(i++, warm ? 1 : 0.24, warm ? 0.12 : 0.88, warm ? 0.045 : 1, 0.73 * f)
    }
    geo.setDrawRange(0, (samples.length - 1) * 6)
    positions.needsUpdate = colors.needsUpdate = true
  }
}

export function bladeCombat(scene, player, clearLine, damageEnemy, burst, audio) {
  const trail = ribbon(scene)
  return (g, foes, eq) => {
    const s = g?.slash
    if (!s) return trail(g?.time)
    const { kind, spec, u, prev } = s
    const start = player.gun.localToWorld(V(0, 0.23, 0)),
      end = player.muzzle.getWorldPosition(V())
    const a = s.base || start,
      b = s.tip || end
    s.base = start
    s.tip = end
    const impact = kind === 'plunge' && g.grounded && !s.landed && u >= 0.43
    if (impact) {
      s.landed = true
      g.shake = 0.021
      audio.play('hit')
      burst(
        player.root.position
          .clone()
          .addScaledVector(s.dir, 0.77)
          .add(V(0, 0.12, 0)),
        0x66efff,
        13,
        0.95,
      )
    }
    // The lunge finishes before the blade reaches the far left. Keep
    // sweeping the edge through that beat, but never back into guard.
    const heavy = kind === 'heavy'
    const hitEnd = spec.hitEnd ?? spec.end
    if (u < spec.start || (heavy ? prev >= hitEnd : prev > hitEnd)) return trail(g.time)
    const length = heavy ? end.distanceTo(start) : 0
    if (heavy && u > hitEnd) {
      const t = (hitEnd - prev) / (u - prev)
      start.lerp(a, 1 - t)
      end
        .lerp(b, 1 - t)
        .sub(start)
        .setLength(length)
        .add(start)
    }
    const weight = heavy || kind === 'plunge' ? 1 : 0.8
    trail(g.time, start, end, weight)
    const p = player.root.position,
      origin = p.clone().add(V(0, 1.13, 0))
    const line = new T.Line3(),
      near = V()
    const steps = Math.max(1, Math.ceil(b.distanceTo(end) / 0.21))
    function contact(zones, sentry = false) {
      const body = zones[1].center,
        offset = body.clone().sub(origin)
      // The intent cone covers the pocket inside the elbow and the low end
      // of the dash. The back sweep also reaches directly behind the player.
      const dy = offset.y,
        r = offset.setY(0).length(),
        facing = offset.normalize().dot(s.dir)
      // Rose can step right over a sentry during a lunge or combo. Keep
      // it in reach while the cut still overlaps the low gun housing.
      const front =
        (sentry && r < zones[1].radius) || (kind === 'sweep' ? facing < 0.18 : facing > (heavy ? 0.68 : 0.38))
      let point = null
      if (impact && r < 2.32 && Math.abs(dy) < 1.55) point = body
      // During the turn a close target can cross inside Rose's hilt.
      // Outside that pocket, wait for the edge to come around in front.
      if (!heavy || prev < spec.end) {
        if (heavy && r < 0.84 && Math.abs(dy) < 1.15) point = body
        if (
          !point &&
          front &&
          r < (kind === 'lunge' ? 1.7 : 1.48) &&
          Math.abs(dy) < 1.23 &&
          u >= (heavy ? 0.56 : spec.start + 0.1)
        )
          point = body
      }
      for (let j = 0; j <= steps && !point; j++) {
        line.start.lerpVectors(a, start, j / steps)
        line.end.lerpVectors(b, end, j / steps)
        // At low frame rates a straight chord shortens the spinning
        // blade enough to miss a target at the outside of the arc.
        if (heavy) line.end.sub(line.start).setLength(length).add(line.start)
        for (const { center, radius } of zones) {
          line.closestPointToPoint(center, true, near)
          if (near.distanceToSquared(center) < (radius + 0.29) ** 2) {
            point = center
            break
          }
        }
      }
      return point && clearLine(origin, point) ? point : null
    }
    for (const e of foes) {
      if (e.life <= 0 || s.hits.has(e) || e.root.position.distanceToSquared(p) > 16) continue
      const point = contact(hitZones(e))
      if (!point) continue
      if (!s.hits.size) {
        g.hits++
        g.shake = 0.004 + spec.damage * 0.00012
      }
      s.hits.add(e)
      damageEnemy(e, spec.damage, point, false, 'katana')
    }
    // Friendly damage can destroy the sentry, but never earns accuracy.
    const t = eq.turret
    if (
      t &&
      s.turret !== t &&
      t.root.position.distanceToSquared(p) <= 16 &&
      contact(eq.turretZones(), true)
    ) {
      s.turret = t
      eq.hitTurret(spec.damage)
    }
  }
}
