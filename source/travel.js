import * as T from 'three'
import { gravity, jumpRise, boostSpeed, exhaustDrop } from './jets.js'
import { sampleClimb } from './climb.js'
import { cost, spend } from './stamina.js'
import { nearby } from './world.js'
import { ground } from './ground.js'
import { canalBank } from './canal-bank.js'
const { clamp, smoothstep } = T.MathUtils
const { min, max, abs } = Math
const launch = Math.sqrt(2 * gravity * jumpRise)
const radius = 0.365
const grade = 1.17
const normal = new T.Vector3()
// Use the supporting triangle, not a smoothed normal across the edge
// of the next cliff. Averaging can block the last step over a crest.
function cliff(x, z) {
  let i = Math.floor(x),
    j = Math.floor(z),
    s = 1
  if (x - i + z - j > 1) {
    i++
    j++
    s = -1
  }
  const h = ground(i, j)
  normal.set(s * (h - ground(i + s, j)), 1, s * (h - ground(i, j + s)))
  return normal.x ** 2 + normal.z ** 2 > grade ** 2
}

// Keep the tangential part of a stride when running into rock. A jump
// can approach the face up to the real ballistic height of the boots.
// Only a planted stride on walkable ground gets a step allowance.
function alongFace(p, x, z, y, collide, falling) {
  const inward =
    ((p.x - x) * normal.x + (p.z - z) * normal.z) / (normal.x ** 2 + normal.z ** 2 || 1)
  if (inward < 0) {
    p.x -= inward * normal.x
    p.z -= inward * normal.z
    collide(p, radius, y, falling, false, x, z)
    if (ground(p.x, p.z) <= y + 0.000001) return
  }
  p.x = x
  p.z = z
}

// A steep triangle has no foothold. Resolve the vertical penetration
// downhill along the plane, preserving gravity until the boots reach
// a tread or a bank. A rock or tree at the toe still blocks the slide.
function slip(p, g, floor, prevY, collide) {
  g.grounded = false
  g.coyote = 0
  if (p.y >= floor) return
  const x = p.x,
    z = p.z
  const push = ((floor - p.y) * normal.y) / (normal.x ** 2 + normal.z ** 2)
  p.x += normal.x * push
  p.z += normal.z * push
  collide(p, radius, prevY, true, false, x, z)
  const h = ground(p.x, p.z)
  // A valley seam can sit between two triangles. Let a boot cross the
  // bottom by a few millimetres onto stable ground rather than balancing
  // on the infinitely thin line between them.
  if (h > floor && (h > floor + 0.024 || cliff(p.x, p.z))) {
    p.x = x
    p.z = z
    p.y = floor
  } else p.y = max(p.y, h)
  g.speedY = max(g.speedY, -13)
}
// The trunk tapers into the canopy. Deflect falling boots gradually to
// the side instead of landing on the flat end of the collision box.
function brushTree(p, y) {
  for (const b of nearby(p)) {
    if (!b.tree || y > b.h + 1.15 || y < b.h - 0.38 || !within(p, b, 0.47)) continue
    const x = p.x - b.x,
      z = p.z - b.z,
      r = Math.hypot(x, z)
    const size = clamp((b.h + 1.15 - y) / 1.53, 0, 1) * (0.47 + b.w * 0.5)
    if (r >= size) continue
    if (r < 0.0001) p.x = b.x + size
    else {
      p.x = b.x + (x * size) / r
      p.z = b.z + (z * size) / r
    }
  }
}
const narrow = (b) =>
  !b.fixedGrip && !b.step && !b.noClimb && b.h - b.base < 1.22 && min(b.w, b.d) < 1.42
const within = (p, b, r = 0) => abs(p.x - b.x) <= b.w / 2 + r && abs(p.z - b.z) <= b.d / 2 + r

// Find the highest surface below the boots, including while airborne.
export function floorAt(p) {
  let top = { h: ground(p.x, p.z), w: 2, d: 2, terrain: true }
  for (const b of nearby(p)) {
    if (b.tree || b.h > p.y + 0.005 || !within(p, b, 0.05)) continue

    if (!top || b.h > top.h) top = b
  }
  return top
}
export function ledgeAt(p, dir, maxDistance = 0.58, low = false) {
  let best = null
  for (const b of nearby(p)) {
    if (
      b.noClimb ||
      b.step ||
      b.base > p.y + 1.3 ||
      b.h > p.y + 3.98 ||
      narrow(b) !== low ||
      p.y > b.h - 0.09 ||
      !within(p, b, maxDistance)
    )
      continue
    for (const axis of ['x', 'z']) {
      const across = axis === 'x' ? 'z' : 'x',
        half = (axis === 'x' ? b.w : b.d) * 0.5
      const length = (axis === 'x' ? b.d : b.w) * 0.5
      const sign = Math.sign(b[axis] - p[axis]),
        gap = abs(p[axis] - b[axis]) - half
      if (gap < 0.01 || gap > maxDistance || dir[axis] * sign < 0.53) continue
      const offset = p[across] - b[across]
      if (abs(offset) > length + 0.04) continue
      const face = b[axis] - sign * half
      const score = gap + 0.33 * (1 - dir[axis] * sign)
      if (best && best.score <= score) continue
      const cross = b[across] + clamp(offset, 0.332 - length, length - 0.332)
      const landing = p.clone()
      landing[axis] = face + sign * 0.62
      landing[across] = cross
      if (
        nearby(landing).some(
          (o) => o !== b && o.h > b.h + 0.02 && o.base < b.h + 1.94 && within(landing, o, 0.31),
        )
      )
        continue
      best = { axis, across, sign, b, face, gap, cross, score }
    }
  }
  return best
}
// All manual approaches use the same reach. Ignore ordinary step heights
// on foot, but allow a falling player to catch a lip just above the boots.
export function inGrabRange(edge, y, grounded) {
  if (!edge || edge.gap > 0.68) return false
  const rise = edge.b.h - y
  return rise <= 1.52 + 1e-8 && (!grounded || rise > 0.36)
}
function grab(g, p, edge) {
  const rise = edge.b.h - p.y
  // If a jump reaches a short crate from above, join at the corresponding
  // point in the pull, avoiding a snap down to the hanging pose.
  let entry = 0
  if (rise < 1.395) {
    let lo = 0.185,
      hi = 0.8
    for (let i = 0; i < 15; i++) {
      const u = (lo + hi) / 2
      if (sampleClimb(u).y < -rise) lo = u
      else hi = u
    }
    // A walk-off can leave the boots only inches below the lip.
    // Start near the top of the pull instead of sinking into a full hang.
    const contact = (hi + lo) / 2
    entry = g.leap ? min(0.38, contact) : contact
  }
  const normal = new T.Vector3()
  normal[edge.axis] = edge.sign
  g.climb = {
    ...edge,
    entry,
    rise,
    start: p.clone(),
    time: 0,
    duration: 1.02 * (1 - 0.57 * entry),
    yaw: Math.atan2(-normal.x, -normal.z),
    startAir: g.air,
    startMove: g.move,
  }
  g.crouched = false
  g.sprinting = false
  g.sprintBlocked = true
  g.velocity.set(0, 0, 0)
  g.speedY = 0
  g.grounded = false
  g.jumpQueue = 0
  g.leap = false
  g.impact = 0
  g.catchTime = 0
  g.jetTrail = false
  g.jetTime = 0
  g.airCarry = false
  g.jetAvailable = false
}
export function pullUp(g, p, dt) {
  const c = g.climb
  c.time += dt
  const t = min(1, c.time / c.duration),
    u = c.entry + (1 - c.entry) * t
  const pose = sampleClimb(u, c.entry ? 1.45 : c.rise, c.gap)
  const align = smoothstep(t, 0, 0.22)
  if (c.entry) {
    // Position and hands ease in from the actual contact point.
    const base = pose.y
    pose.y = T.MathUtils.lerp(-c.rise, base, smoothstep(t, 0, 0.285))
    pose.fold = max(0, pose.y - base) * (1 - smoothstep(t, 0.25, 0.39))
    pose.z = T.MathUtils.lerp(-c.gap, pose.z, align)
    pose.entry = smoothstep(t, 0, 0.185)
  }
  p[c.axis] = c.face + pose.z * c.sign
  p[c.across] = T.MathUtils.lerp(c.start[c.across], c.cross, align)
  p.y = max(ground(p.x, p.z), c.b.h + pose.y)
  pose.y = p.y - c.b.h
  g.move = c.startMove * (1 - align)
  g.air = c.startAir * (1 - align)
  if (t === 1) {
    g.climb = null
    g.grounded = true
    g.jetAvailable = !!g.boots
    g.coyote = 0.092
    g.air = 0
    g.stepHold = 0.115
    g.impact = 0.08
    g.sprintBlocked = false
    g.gaitSpeed = g.drive = g.bank = g.turn = g.trailS = g.trailF = 0
    g.forward = 1
    g.side = 0
    g.oldYaw = g.yaw
  }
  return pose
}

// Integrate support across half a stride. The physics capsule stays on
// the solid tread, while pelvis and camera follow a continuous incline.
export function steps(g, p, heading, dt) {
  const list = nearby(p)
  let delta = 0,
    feet = null
  if (g.grounded && list.some((b) => b.step && !b.bank && within(p, b, 0.89))) {
    function height(x, z) {
      let top = ground(x, z)
      for (const b of list) {
        if (!(b.step || b.bridge) || b.h > p.y + 0.362 || b.h <= top) continue
        if (abs(x - b.x) <= b.w / 2 + 0.045 && abs(z - b.z) <= b.d / 2 + 0.045) top = b.h
      }
      return abs(top - p.y) < 0.365 ? top : p.y
    }
    const stair = list.find((b) => b.step && !b.bank && within(p, b, 0.38) && abs(p.y - b.h) < 0.36)
    if (stair) {
      const dz = stair.w > stair.d
      for (let i = -8; i <= 8; i++) {
        const t = i * 0.035
        delta += (height(p.x + (dz ? 0 : t), p.z + (dz ? t : 0)) - p.y) / 17
      }
      const c = Math.cos(heading),
        s = Math.sin(heading)
      feet = (x, z) =>
        clamp(height(p.x + x * c + z * s, p.z + z * c - x * s) - p.y - g.stepView, -0.14, 0.33)
    }
  }
  g.stepView = delta + T.MathUtils.damp((g.stepView || 0) - delta, 0, 26, dt)
  if (g.grounded && feet) g.stepView = delta
  return feet
}
export function travel(g, p, dir, velocity, dt, collide, forward, wantsClimb) {
  let landed = false,
    jumped = false,
    boosted = false
  g.jumpQueue = max(0, g.jumpQueue - dt)
  g.coyote = g.grounded ? 0.085 : max(0, g.coyote - dt)
  if (g.jumpQueue > 0 && g.coyote > 0 && !g.dash) {
    // A sprint takeoff carries the actual running direction across the gap.
    g.airCarry = g.sprinting && g.velocity.length() > 4.6
    if (g.airCarry) g.velocity.multiplyScalar(1.14)
    g.speedY = launch
    g.grounded = false
    g.coyote = 0
    g.catchTime = g.stepHold = 0
    g.jumpQueue = 0
    g.leap = true
    g.crouched = false
    g.impact = 0
    jumped = true
    // Space alone from the foot of a barrier includes a short step onto it.
    g.stepOnto = forward === 0 && velocity.length() < 0.6 ? ledgeAt(p, dir, 0.69, true) : null
  } else if (g.jumpQueue > 0 && !g.grounded && !g.roll && !g.dash) {
    // One fresh press per airborne interval. Holding Space cannot auto-fire
    // the jets, and a third press does not queue an extra landing jump.
    g.jumpQueue = 0
    if (g.boots && g.jetAvailable && spend(g, cost.jet)) {
      g.speedY = boostSpeed
      g.jetApex = p.y
      g.jetAvailable = false
      g.jetTrail = true
      g.jetTime = 0.32
      g.impact = 0
      g.leap = true
      g.stepOnto = null
      g.catchTime = 0
      boosted = true
    }
  }
  const n = Math.ceil(dt * 120),
    h = dt / n
  // Fixed maximum substep prevents fast motion tunnelling past shallow tops.
  for (let i = 0; i < n; i++) {
    const prevY = p.y
    let nextY = p.y + g.speedY * h - gravity * h * h * 0.5
    g.speedY -= gravity * h
    const pace = g.stepHold > 0 ? 0 : 1
    const oldX = p.x,
      oldZ = p.z
    p.addScaledVector(velocity, pace * h)
    if (g.leap && g.stepOnto) {
      const { b, axis, sign, face } = g.stepOnto
      if (forward < 0 || velocity.length() > 0.8) g.stepOnto = null
      else if (nextY >= b.h) {
        const dest = face + sign * 0.456
        p[axis] += clamp(dest - p[axis], -h * 4.65, h * 4.65)
      }
    }
    if (g.catchTime > 0 && g.rail) {
      const b = g.rail,
        axis = b.w < b.d ? 'x' : 'z'
      // A brief weight transfer on landing makes a narrow rail usable.
      p[axis] = T.MathUtils.damp(p[axis], b[axis], 32, h)
    }
    g.stepHold = max(0, g.stepHold - h)
    g.catchTime = max(0, g.catchTime - h)
    if (g.speedY < 0 && !g.grounded) brushTree(p, nextY)
    collide(p, radius, max(prevY, nextY), g.speedY < 0, g.grounded, oldX, oldZ)
    // Test the full gradient, even when cutting across the slope at an
    // angle. Using just the rise along the movement vector allows climbing
    // a vertical face by moving almost parallel to it.
    const testSlope = p.x < -45 || p.z < -45 || p.x > 47 || canalBank(p.x, p.z)
    const run = testSlope ? Math.hypot(p.x - oldX, p.z - oldZ) : 1
    const limit = max(prevY, nextY),
      ceiling = limit + min(0.11, run * grade + 0.00001)
    const terrain = ground(p.x, p.z)
    if (testSlope && terrain > limit) {
      // A stride can crest a gentle rise and finish just past the lip.
      // Test the direction on the new face so walking off that edge is
      // possible even if the last few millimetres gain height.
      const uphill = cliff(p.x, p.z) && normal.x * (p.x - oldX) + normal.z * (p.z - oldZ) <= 0
      if (uphill || terrain > ceiling || !g.grounded)
        alongFace(p, oldX, oldZ, limit, collide, g.speedY < 0)
    } else if (!testSlope && terrain > ceiling) {
      if (ground(p.x, oldZ) > ceiling) p.x = oldX
      if (ground(p.x, p.z) > ceiling) p.z = oldZ
    }
    // A jump under an arcade must hit its underside rather than its roof.
    if (g.speedY > 0)
      for (const b of nearby(p)) {
        if (b.base < prevY + 1.85 || nextY + 1.92 < b.base || !within(p, b, 0.3)) continue
        nextY = b.base - 1.92
        g.speedY = 0
      }
    p.y = nextY
    if (g.jetTrail) {
      g.jetApex = max(g.jetApex, p.y)
      if (g.jetApex - p.y >= exhaustDrop) g.jetTrail = false
    }
    // Test the actual contact substep, independent of jump history.
    // A planted player hasn't fallen by the gravity increment above.
    const fallingBack = !g.grounded && !g.leap && g.speedY < 0
    if (
      wantsClimb &&
      !g.dash &&
      !g.block &&
      !g.reload &&
      !g.toss &&
      (forward >= 0 || fallingBack)
    ) {
      const edge = ledgeAt(p, dir, 0.68)
      const y = g.grounded ? prevY : p.y
      if (inGrabRange(edge, y, g.grounded)) {
        p.y = y
        grab(g, p, edge)
        return { landed: false, jumped, grabbed: true }
      }
    }
    // Catch a running jump across the thin axis at the apex. Walk or
    // jump off normally after the landing, including off the far side.
    if (g.leap && !g.dash && g.speedY <= 0) {
      for (const b of nearby(p)) {
        if (!narrow(b) || p.y < b.h - 0.045 || p.y > b.h + 0.19 || !within(p, b, 0.087)) continue
        const axis = b.w < b.d ? 'x' : 'z'
        if (abs(velocity[axis]) < 0.5) continue
        if ((p[axis] - b[axis]) * velocity[axis] >= 0 || abs(p[axis] - b[axis]) < 0.12) {
          g.rail = b
          g.catchTime = 0.255
        }
      }
    }
    let floor = ground(p.x, p.z),
      top = null
    if (g.speedY <= 0)
      for (const b of nearby(p)) {
        const reach = (b.step || b.bridge) && g.grounded ? 0.36 : 0.004
        // A tree collider models a trunk, not a platform at canopy height.
        if (
          b.tree ||
          b.h < floor ||
          prevY < b.h - reach ||
          p.y > b.h + (g.grounded ? 0.36 : 0) ||
          !within(p, b, 0.045)
        )
          continue
        if (narrow(b)) {
          const axis = b.w < b.d ? 'x' : 'z'
          if (abs(p[axis] - b[axis]) > 0.33 && !g.grounded) {
            if (!g.leap && !within(p, b)) continue
            p[axis] = b[axis] + clamp(p[axis] - b[axis], -0.315, 0.315)
          }
        }
        top = b
        floor = b.h
      }
    // The last tread meets bare terrain. Keep the same single-step
    // allowance there as between treads, while preserving the cliff limit.
    let reachDown = 0
    if (g.grounded) {
      reachDown = top ? 0.365 : min(0.365, run * 1.21 + 0.001)
      if (
        testSlope &&
        !top &&
        p.y - floor > reachDown &&
        p.y - floor <= 0.365 &&
        nearby(p).some((b) => b.step && abs(prevY - b.h) < 0.005 && within(p, b, 0.17))
      )
        reachDown = 0.365
    }
    if (g.speedY <= 0 && p.y <= floor + reachDown) {
      if (testSlope && !top && cliff(p.x, p.z)) {
        slip(p, g, floor, prevY, collide)
        continue
      }
      if (!g.grounded) {
        landed = g.speedY < -2
        if (top && narrow(top) && g.leap) {
          g.rail = top
          g.catchTime = 0.21
          g.stepHold = 0.18
        }
      }
      p.y = floor
      g.speedY = 0
      g.grounded = true
      g.leap = false
      g.jetAvailable = !!g.boots
      g.airCarry = false
      g.jetTrail = false
      g.jetTime = 0
    } else g.grounded = false
  }
  if (landed) g.impact = 0.295
  return { landed, jumped, boosted, grabbed: false }
}
