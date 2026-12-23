import { Vector3, MathUtils } from 'three'
import { ground } from './ground.js'
import { gravity } from './jets.js'
import { floorAt, travel } from './travel.js'

const { sin, cos, atan2, PI, abs, max, hypot, sqrt } = Math
const flat = (a, b) => hypot(a.x - b.x, a.z - b.z)
const elevated = (q) => q.y - ground(q.x, q.z) > 1.85 && !floorAt(q).terrain
const angles = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6].map((i) => (i * PI) / 6)
const offset = (p, a, r) => new Vector3(p.x + sin(a) * r, p.y, p.z + cos(a) * r)

// Drive only horizontal momentum. Gravity and contact with the landing
// surface are still resolved by travel(), including if Rose moves midair.
export function vaultVelocity(arc, prev, u, dt, out) {
  const run = (t) => MathUtils.smoothstep(t, arc.delay, 1)
  return out.copy(arc.shift).multiplyScalar((run(u) - run(prev)) / dt)
}

// Preview the jump with the same capsule, head clearance and solid ledges
// as the live jump. A firing line to Rose needn't clear the eaves.
function jumpArc(from, to, collide) {
  const rise = to.y - from.y,
    length = flat(from, to)
  if (rise > 6.4 || rise < -6.4 || length > 11.5 || length < 0.6) return
  const apex = max(0, rise) + 1.65
  const speed = sqrt(2 * gravity * apex),
    duration = speed / gravity + sqrt((2 * (apex - rise)) / gravity)
  const arc = { speed, duration, shift: to.clone().sub(from).setY(0), delay: rise > 0 ? 0.2 : 0 }
  const dummy = {
    leap: true,
    grounded: false,
    speedY: speed,
    jumpQueue: 0,
    coyote: 0,
    stepHold: 0,
    catchTime: 0,
  }
  const q = from.clone(),
    v = new Vector3(),
    dt = 1 / 30
  for (let i = 0; i * dt < duration + 0.08; i++) {
    vaultVelocity(arc, (i * dt) / duration, ((i + 1) * dt) / duration, dt, v)
    travel(dummy, q, v, v, dt, collide, 1, false)
    if (dummy.grounded) return q.distanceTo(to) < 0.24 ? arc : null
  }
}

export function highGround(p, playerPosition, arena, collide) {
  const pp = playerPosition.clone()
  let timeUp = 0,
    nextTry = 0,
    approach = null
  function track(dt, grounded) {
    // Start only on landing. Hopping or strafing between tiers still
    // counts, and the target stays on the roof while Rose is in the air.
    pp.copy(playerPosition)
    if (!grounded && timeUp) pp.y = floorAt(pp).h
    timeUp = (grounded || timeUp) && elevated(pp) ? timeUp + dt : 0
    nextTry = max(0, nextTry - dt)
  }
  function plan(grounded, turret) {
    if (!grounded && !timeUp) {
      approach = null
      return
    }
    const rise = pp.y - p.y,
      onTop = elevated(p)
    const climbing = rise > 0.65 && timeUp >= (onTop ? 0.55 : 3.2)
    const dropping = onTop && rise < -1.45
    if (!climbing && !dropping) {
      approach = null
      return
    }
    if (nextTry > 0) return
    approach = null
    const safe = (q) => flat(q, pp) > 0.83 && (!turret || turret.root.position.distanceTo(q) > 1)
    const angle = atan2(p.x - pp.x, p.z - pp.z)
    if (dropping) {
      // Aim for open ground beyond the eaves, including when Rose runs
      // through a doorway directly beneath Vex.
      for (const r of [4, 6.5, 9, 11])
        for (const a of angles) {
          const q = arena.onFloor(offset(p, angle + PI + a, r).setY(pp.y))
          if (!q || q.y > p.y - 1.4 || !safe(q)) continue
          const arc = jumpArc(p, q, collide)
          if (arc) return arc
        }
    } else {
      if (flat(p, pp) < 15) {
        for (const r of [1.75, 2.6, 1.2, 3.3, 0.87])
          for (const a of angles) {
            const q = offset(pp, angle + a, r)
            // Sample above both tiers, leaving space for both bodies.
            const b = floorAt(q.setY(pp.y + 1.1))
            const margin = r < 1 ? 0.2 : 0.4
            if (
              b.terrain ||
              abs(b.h - pp.y) > 0.24 ||
              abs(q.x - b.x) > b.w / 2 - margin ||
              abs(q.z - b.z) > b.d / 2 - margin
            )
              continue
            q.y = b.h
            if (!safe(q)) continue
            const arc = jumpArc(p, q, collide)
            if (arc) return arc
          }
      }
      // The normal navigation mesh doesn't include isolated roof tops.
      // Run to a reachable launch point instead of pathing under the roof.
      let best = Infinity
      for (const a of angles)
        for (const r of [8, 10, 6]) {
          const spot = arena.onFloor(offset(pp, angle + a, r).setY(p.y))
          if (!spot || flat(p, spot) < 1.5 || pp.y - spot.y > 6.4 || pp.y - spot.y < 0.65) continue
          const score = spot.distanceTo(p) + abs(r - 8) * 0.4
          if (score >= best || !jumpArc(spot, pp, collide)) continue
          best = score
          approach = spot
        }
    }
    nextTry = 0.32
  }
  return {
    track,
    plan,
    get approach() {
      return approach
    },
    onPlatform: () => timeUp > 0 && elevated(p),
  }
}
