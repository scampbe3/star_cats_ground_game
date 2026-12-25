import { Vector3 } from 'three'
import { createCombat } from './gallows/combat.js'
import { commanderEffects } from './pack-arms/signals.js'
import { floorAt } from './travel.js'
import { waterAt } from './ground.js'

const sample = new Vector3()
function surface(x, z, y) {
  // Keep the pulse on this floor when a bridge crosses overhead, and
  // above the water surface where a unit is wading along the shoreline.
  return Math.max(floorAt(sample.set(x, y + 0.38, z)).h, waterAt(x, z))
}

// The squad clock keeps buffs and the emitted ring alive independently
// of the caster. The original combat controller owns membership and HP.
export function commandSupport({ foes, g, scene, squad, arena, cue }) {
  const officers = foes.filter((e) => e.loadout?.secondary?.kind === 'commander')
  if (!officers.length) return
  let last = g.time,
    disposed = false
  for (const e of foes) e.healUntil = 0
  for (const e of officers) {
    const spec = e.loadout.secondary
    e.grenades = 0
    e.role = 'support'
    e.preferred = Math.min(14, e.loadout.profile.engage * 0.7)
    e.signalling = e.supportRun = false
    e.signalAt = e.pulseAt = -Infinity
    e.pulseReady = e.assessAt = g.time
    e.combatFx = commanderEffects(scene, e, surface)
    e.combatFx(0)
    e.command = createCombat(e, {
      onHeal(targets) {
        e.pulseAt = g.time
        e.pulseReady = g.time + spec.cooldown
        for (const ally of targets) ally.healUntil = g.time + spec.duration
        e.combatFx.cast(e.root.position)
        cue(e, 'command', 0.88)
      },
    })
  }
  const scan = squad.scan
  squad.scan = () => {
    const dt = Math.max(0, g.time - last)
    last = g.time
    for (const e of officers) {
      e.command.update(dt)
      e.combatFx.update(g.time - e.pulseAt)
    }
    for (const e of foes) if (e.life <= 0 || e.healUntil <= g.time) e.healUntil = 0
    scan()
  }

  // A short move on a clear lane can catch several wounded allies.
  // Score the actual stopping point so the far end of a cluster counts.
  function rally(e, allies, radius) {
    const p = e.root.position
    let best = 0,
      destination
    for (const ally of allies) {
      const q = ally.root.position,
        d = p.distanceTo(q)
      if (d <= radius || d > radius + 6 || ally.life >= ally.max) continue
      const end = arena.onFloor(p.clone().lerp(q, 1 - (radius - 2) / d))
      if (!end || !arena.line(p, end)) continue
      let score = 0
      for (const a of allies)
        if (end.distanceTo(a.root.position) <= radius)
          score += a.life < a.max ? 2 + (1 - a.life / a.max) : 0.35
      score -= 0.08 * d
      if (score > best) {
        best = score
        destination = end
      }
    }
    if (!destination) return
    squad.send(e, 'reinforce', destination, 1.85)
    e.supportRun = true
  }
  function plan(e) {
    const spec = e.loadout.secondary,
      t = g.time
    if (e.signalling) {
      const time = t - e.signalAt
      if (time + 1e-8 >= spec.times[0] && e.pulseAt < e.signalAt) e.command.heal(foes)
      e.signalling = time < spec.animationDuration
      return
    }
    if (e.supportRun && (e.task !== 'reinforce' || t >= e.until || e.stalled > 0.35 || !e.route.length))
      e.supportRun = false
    if (
      e.command.healCooldown > 0 ||
      !e.grounded ||
      e.climb ||
      e.roll ||
      e.ascent ||
      e.crossing ||
      (e.task === 'escape' && t < e.until) ||
      (e.intent?.fireAt != null && !e.round)
    )
      return
    const allies = foes.filter((a) => a !== e && a.life > 0 && a.healUntil <= t)
    const near = allies.filter((a) => e.root.position.distanceTo(a.root.position) <= spec.radius)
    const hurt = near.some((a) => a.life < a.max)
    if (!hurt) {
      if (!e.supportRun && t >= e.assessAt) {
        e.assessAt = t + 0.65
        rally(e, allies, spec.radius)
      }
      return
    }
    // Signal immediately for a group or a badly wounded teammate. Let
    // stragglers close the last step before helping a single light casualty.
    if (near.length === 1 && near[0].life > near[0].max * 0.6 && t < e.assessAt) return
    e.supportRun = false
    e.signalling = true
    e.signalAt = t
    e.coverUntil = 0
    squad.hold(e, spec.animationDuration)
  }
  function dispose() {
    if (disposed) return
    disposed = true
    squad.scan = scan
    for (const e of officers) {
      e.command.reset()
      e.combatFx.dispose()
      e.command = e.combatFx = null
      e.signalling = e.supportRun = false
    }
    for (const e of foes) e.healUntil = 0
  }
  return { plan, dispose }
}
