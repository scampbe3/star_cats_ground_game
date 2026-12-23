import { pulseSpeed } from './laser.js'

// Vex can see the glow before Rose turns all the way back to shoot.
// A single visible windup earns one response, including on a cancelled shot.
export function chargeReader() {
  let seen = 0,
    handled = false,
    choice = 0,
    plan = null
  return function read(dt, power, visible, facing, free, d) {
    if (!power) {
      handled = false
      plan = null
    }
    // A charge noticed at range remains a threat as Vex closes in.
    seen = power && visible && (d >= 5 || seen > 0) ? seen + dt : 0
    if (!seen || handled || !free) return null
    if (seen < 0.14 || power < 0.16 || (facing < 0.42 && power < 0.57)) return 'watch'
    // Commit the choice when Vex reads the charge. A partial release
    // before the sidestep must not pin every later read to that same dodge.
    plan ??= choice++ % 3 === 1 ? 'slip' : 'brace'
    // The sidestep is a gamble. Wait for the brighter glow so the lateral
    // part of the movement coincides with the end of a full charge.
    if (plan === 'slip' && power < 0.76 && d > 4.15) return 'watch'
    handled = true
    return plan
  }
}

export function pistolTarget(center, course, d, dt) {
  // Pulses already travel one step on their spawn frame. Lead steady
  // movement, with no correction once a shot has left the pistol.
  const flight = Math.max(0, d / pulseSpeed(3) - dt)
  return center.addScaledVector(course, Math.min(0.64, flight * 0.95))
}

// The four original beats in 30% of the original time. Absolute
// release times keep frame rounding from accumulating between hands.
const draw = 0.189,
  follow = 0.096
export const volleyTime = draw + 3 * follow
export const volleyBeats = [draw * 0.66, ...[0, 1, 2].map((i) => draw + (i + 0.66) * follow)]

export const rapidStart = 0.48,
  rapidInterval = 0.09,
  rapidCount = 46
export const rapidTime = rapidStart + (rapidCount - 1) * rapidInterval + 0.36
