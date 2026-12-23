const unit = 5
export const cost = { block: unit, lunge: 3 * unit, roll: 5 * unit, dash: 6 * unit, jet: 2 * unit }
const rate = 15
const parryWindow = 0.15

// Both melee and projectile parries are timed from the initial guard input.
export function inParryWindow(g) {
  return g.parryUntil > 0 && g.time <= g.parryUntil + 1e-8
}

export function spend(g, amount) {
  if (g.stamina + 1e-8 < amount) {
    g.staminaLow = 0.3
    return false
  }
  g.stamina = Math.max(0, g.stamina - amount)
  g.staminaLow = 0
  return true
}

// A running stride spends exactly what a walking stride restores.
// Holding against a wall pauses the meter without spending stamina.
export function groundStamina(g, dt, moved) {
  if (!g.sprinting) {
    g.stamina = Math.min(100, g.stamina + dt * rate)
  } else if (moved) {
    g.stamina -= dt * rate
    if (g.stamina <= 1e-8) {
      g.stamina = 0
      g.sprinting = false
      // Releasing Shift rearms sprint, as it does after firing.
      g.sprintBlocked = true
    }
  }
}

// A held guard drains at sprint pace even while stationary.
// A depleted guard never rearms itself when stamina recovers.
export function toggleGuard(g) {
  if (g.block) {
    g.block = false
    return
  }
  if (g.stamina + 1e-8 < cost.block) {
    g.staminaLow = 0.3
    return
  }
  g.block = true
  // Only the leading edge of a fresh guard awards a perfect block.
  // Recoil from an ordinary block never refreshes this interval.
  g.parryUntil = g.time + parryWindow
  g.perfectFlash = g.blockFlash = g.staminaLow = 0
}
export function drainGuard(g, dt) {
  if (!g.block) return
  g.stamina -= rate * dt
  if (g.stamina <= 1e-8) {
    g.stamina = 0
    g.block = false
  }
}
export function catchHit(g, incoming) {
  if (g.primary !== 1 || !g.block || !g.grounded || g.sprinting || g.roll) return false
  // Incoming points toward Rose. Match it against the reverse of her
  // facing on the ground plane, so pitch and shot height don't narrow
  // the 60 degrees of cover on either side of center.
  const { x, z } = incoming,
    length = Math.hypot(x, z)
  if (!length || x * Math.sin(g.yaw) + z * Math.cos(g.yaw) < length * (0.5 - 1e-8)) return false
  if (!spend(g, cost.block)) {
    g.block = false
    return false
  }
  if (g.stamina <= 1e-8) {
    g.stamina = 0
    g.block = false
  }
  g.blockFlash = 0.22
  return true
}
