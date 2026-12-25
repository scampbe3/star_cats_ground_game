// Distances in metres, time in seconds. Rose recovers 6.75 HP/s outside combat.
export const healing = Object.freeze({
  radius: 7,
  duration: 10,
  cooldown: 15,
  rate: 6.75 / 2,
})

// A longer warning than the regular sidearm buys a harder single hit.
export const pistol = Object.freeze({
  chargeTime: 0.8,
  cooldown: 1.4,
  damage: 16,
  speed: 50,
  length: 2,
})

const receiving = new WeakSet()
const countdown = (time, dt) => (time <= dt + 1e-9 ? 0 : time - dt)

// Actors use the game's {root.position, life, max} fields. The caller supplies
// friendly candidates and resolves the muzzle and aim when onRelease fires.
export function createCombat(commander, { onHeal, onRelease } = {}) {
  const targets = new Set()
  let healTime = 0,
    healCooldown = 0
  let chargeLeft = 0,
    shotCooldown = 0,
    kick = 0

  function endHeal(actor) {
    targets.delete(actor)
    receiving.delete(actor)
  }

  function heal(allies) {
    if (commander.life <= 0 || healCooldown > 0) return false
    const origin = commander.root.position
    for (const actor of allies) {
      if (actor === commander || actor.life <= 0 || receiving.has(actor)) continue
      const p = actor.root.position
      if (Math.hypot(p.x - origin.x, p.y - origin.y, p.z - origin.z) > healing.radius) continue
      targets.add(actor)
      receiving.add(actor)
    }
    healTime = healing.duration
    healCooldown = healing.cooldown
    onHeal?.([...targets])
    return true
  }

  function startCharge() {
    if (commander.life <= 0 || chargeLeft > 0 || shotCooldown > 0) return false
    chargeLeft = pistol.chargeTime
    return true
  }

  function update(dt) {
    if (!Number.isFinite(dt) || dt < 0) throw new RangeError('Expected a nonnegative time step in seconds')
    healCooldown = countdown(healCooldown, dt)
    if (healTime > 0) {
      // Only the activation pulse checks distance. Full-health allies keep
      // the effect too, so they can recover from a hit later in the window.
      const before = healTime
      healTime = countdown(before, dt)
      const amount = (before - healTime) * healing.rate
      for (const actor of targets) {
        if (actor.life > 0) actor.life = Math.min(actor.max, actor.life + amount)
        if (actor.life <= 0 || !healTime) endHeal(actor)
      }
    }

    if (commander.life <= 0) chargeLeft = 0
    shotCooldown = countdown(shotCooldown, dt)
    kick *= Math.exp(-22 * dt)
    if (!chargeLeft) return
    const before = chargeLeft
    chargeLeft = countdown(before, dt)
    if (chargeLeft) return

    // A release can fall between frames. Advance cooldown and recoil from
    // that instant and give the projectile the same head start.
    const age = Math.max(0, dt - before)
    shotCooldown = countdown(pistol.cooldown, age)
    kick = Math.exp(-22 * age)
    const { damage, speed, length } = pistol
    onRelease?.({ damage, speed, length, age })
  }

  function reset() {
    for (const actor of targets) endHeal(actor)
    healTime = healCooldown = chargeLeft = shotCooldown = kick = 0
  }

  return {
    heal,
    startCharge,
    update,
    reset,
    healing: (actor) => targets.has(actor),
    get healTime() {
      return healTime
    },
    get healCooldown() {
      return healCooldown
    },
    get charging() {
      return chargeLeft > 0
    },
    get charge() {
      return chargeLeft ? 1 - chargeLeft / pistol.chargeTime : 0
    },
    get shotCooldown() {
      return shotCooldown
    },
    get kick() {
      return kick
    },
  }
}
