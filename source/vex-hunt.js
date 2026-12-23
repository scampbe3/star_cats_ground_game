import { MathUtils, Vector3 } from 'three'
import { sprintPace } from './motion.js'

export const chaseSpeed = 1.15 * sprintPace
export const airVolleyTime = 1.12,
  interceptTime = 1.04

// Measure Rose's actual stride away from Vex, independent of the camera,
// animation or what either character is doing with their weapon.
export function huntTracker(p, rose, arena) {
  const last = rose.clone(),
    stride = new Vector3(),
    course = new Vector3()
  let retreat = 0,
    pause = 0,
    close = 0,
    active = false
  function track(dt, d, to, reachable) {
    stride.subVectors(rose, last).setY(0).divideScalar(dt)
    last.copy(rose)
    if (stride.lengthSq() > 18 ** 2) {
      // Repositioning at spawn is not a running start.
      course.setScalar(0)
      retreat = pause = close = 0
      return (active = false)
    }
    course.lerp(stride, 1 - Math.exp(-9 * dt)).clampLength(0, sprintPace)
    const away = stride.dot(to)
    // A fly-by during a leap or dash isn't a return to melee range.
    close = d < 3.8 && reachable ? close + dt : 0
    if (close >= 0.28 || (!active && close > 0)) {
      active = false
      retreat = pause = 0
    } else if (d > 4 && away > Math.max(1.55, 0.38 * stride.length())) {
      // A brief turn to fire shouldn't erase the previous run.
      pause = 0
      retreat += dt
      if (retreat >= 1.5 - 1e-8) active = true
    } else {
      pause += dt
      if (pause > 0.45) retreat = Math.max(0, retreat - dt * 2)
      if (pause > 1.55 || (away < -2.5 && pause > 0.55)) {
        active = false
        retreat = 0
      }
    }
    return active
  }

  // Commit to a point on a traversable lane. Shorten an overshoot beside
  // a wall or drop, and give up the attack if the approach itself is blocked.
  function lane(dir, length, minLength) {
    for (let n = length; n >= minLength; n -= 0.75) {
      const q = arena.onFloor(p.clone().addScaledVector(dir, n))
      if (q && Math.abs(q.y - p.y) < 1.25 && arena.line(p, q)) return n
    }
    return 0
  }
  function intercept(mode, side) {
    const rush = mode === 'dash',
      dive = mode === 'plunge'
    const dir = rose
      .clone()
      .sub(p)
      .setY(0)
      .addScaledVector(course, rush ? 0.65 : dive ? 0.86 : 0.48)
    if (rush) {
      // Cut past one shoulder instead of running straight into her capsule.
      const sideStep = new Vector3(dir.z, 0, -dir.x).normalize()
      dir.addScaledVector(sideStep, side * 0.59)
    }
    const reach = rush
      ? MathUtils.clamp(dir.length() + 1.1, 12, 15)
      : dive
        ? Math.min(dir.length(), 17)
        : Math.min(dir.length() - 1.75, 12.2)
    dir.normalize()
    const length = lane(dir, reach, rush ? 12 : dive ? Math.max(0.75, reach - 1.4) : 8)
    if (length) return { dir, length }
    // The pistols can cover an angled leap around a tree or cottage.
    // Keep melee attacks on their telegraphed line and validate every lane.
    if (mode === 'airVolley') {
      const lateral = new Vector3(dir.z, 0, -dir.x)
      for (const bias of [0.34, -0.34, 0.62, -0.62]) {
        const flank = dir
          .clone()
          .addScaledVector(lateral, side * bias)
          .normalize()
        const distance = lane(flank, reach, 8)
        if (distance) return { dir: flank, length: distance }
      }
    }
    return null
  }
  return { track, intercept, course }
}
