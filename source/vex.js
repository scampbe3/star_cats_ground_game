import { Line3, Vector3, MathUtils } from 'three'
import { travel, floorAt } from './travel.js'
import { highGround, vaultVelocity } from './vex-vault.js'
import { guardWeight, dashGuardWeight } from './vex-motion.js'
import { bladeCatch } from './vex-weapons.js'
import { huntTracker, chaseSpeed, airVolleyTime, interceptTime } from './vex-hunt.js'
import {
  chargeReader,
  pistolTarget,
  volleyTime,
  volleyBeats,
  rapidTime,
  rapidStart,
  rapidInterval,
  rapidCount,
} from './vex-ranged.js'
import { gravity } from './jets.js'
import { inParryWindow } from './stamina.js'
import { pulseSpeed } from './laser.js'

const V = (...xyz) => new Vector3(...xyz)
const up = (p, h) => p.clone().add(V(0, h, 0))
const { min, max, abs, hypot, sin, cos, atan2, PI } = Math
const { clamp, damp, smoothstep } = MathUtils
const yaw = (v) => atan2(v.x, v.z)
const turn = (a, b) => atan2(sin(b - a), cos(b - a))
const towards = (a, b) => b.clone().sub(a).setY(0).normalize()
const right = (v) => V(v.z, 0, -v.x)
export const duration = {
  idle: 1,
  guard: 1.06,
  stagger: 0.46,
  parried: 0.6,
  dodge: 0.36,
  roll: 0.68,
  leap: 0.84,
  dash: 0.89,
  plunge: 1.35,
  airVolley: airVolleyTime,
  shoot: volleyTime,
  rapid: rapidTime,
}
export const cuts = [0.59, 0.47, 0.47, 0.72]
const damage = [10, 11, 13, 19]
// Only committed moves get an improvised defense. Leave a broken guard,
// parry stun and the recovery after a missed attack open to punishment.
const reactionMoves = new Set([
  'combo',
  'dash',
  'plunge',
  'leap',
  'vault',
  'roll',
  'dodge',
  'airVolley',
  'shoot',
  'rapid',
])
const bodyBlockChance = 0.25

// The duel uses the same travel, collision, projectile and damage paths as
// the regular squad. One clock drives the animation and each action's hit.
export function createVex({
  foes,
  g,
  player,
  eq,
  cam,
  clearLine,
  collide,
  bolt,
  locomotion,
  updateShadow,
  audio,
  burst,
  arena,
  damagePlayer,
}) {
  const e = foes[0],
    p = e.root.position,
    pp = player.root.position
  const s = (e.vexState = {
    mode: 'idle',
    duration: duration.idle,
    u: 0,
    step: 0,
    side: 1,
    target: V(),
    misses: 0,
    pistolHits: 0,
    hunting: false,
    huntAttack: false,
  })
  const drive = V(),
    velocity = V(),
    trail = [null, null]
  const pursuit = highGround(p, pp, arena, collide)
  const hunt = huntTracker(p, pp, arena)
  const readCharge = chargeReader()
  const streamAim = V()
  let nextRapid = 0,
    nextVolley = 0,
    rapidNext = false,
    round = 0,
    obscured = 0
  let volleyAt = 0,
    closeAt = 0,
    openingUntil = 0,
    huntDive = false,
    defenses = 0,
    guardOnLanding = false
  let vault = null
  const now = () => g.time
  // Hold the cave silhouette briefly. An incoming attack can still provoke a response.
  const revealUntil = g.raid ? now() + 0.7 : 0
  let ready = now() + 0.82,
    defendAt = now() + 0.28,
    staggerAt = 0,
    hitAt = -10,
    rapidHits = 0
  let nextPath = 0,
    route = [],
    rangedUntil = 0
  let noticed = null,
    retryAt = 0
  let nextDive = false,
    escapeIndex = 0,
    actions = 0,
    afterAttack = false
  let guardLoad = 0,
    coverUntil = 0,
    travelDistance = 0,
    landed = false,
    struck = false,
    connected = false,
    jumped = false
  Object.assign(e, {
    heading: yaw(towards(p, pp)),
    velocity,
    grounded: true,
    speedY: 0,
    jumpQueue: 0,
    coyote: 0,
    stepHold: 0,
    catchTime: 0,
    rail: null,
    leap: false,
    climb: null,
    stepOnto: null,
    jetAvailable: false,
    sprint: 0,
    crouch: 0,
    air: 0,
    roll: 0,
    rollWeight: 0,
    impact: 0,
    toss: 0,
    charge: false,
    guarding: false,
    attackTurret: false,
    pistol: false,
    flash: 0,
    cd: 0,
    kick: 0,
  })
  e.setPrimary(0)
  if (e.offLight) e.offLight.visible = false
  const cue = (key, level = 1) =>
    audio.play(key, clamp(p.clone().project(cam).x, -1, 1), level * min(1, 10 / max(1, p.distanceTo(pp))))
  const chest = () => up(pp, 1.08 - 0.48 * g.crouch - 0.49 * g.rollWeight)
  function wield(pistols) {
    if (e.pistol === pistols) return
    e.pistol = pistols
    e.setPrimary(+pistols)
    cue('swap', 0.8)
    s.pistolHits = 0
  }
  function begin(mode, step = 0) {
    s.parryFrom = mode === 'parried' ? { mode: s.mode, step: s.step, u: s.u } : null
    s.guardBreak = mode === 'stagger' && e.guarding
    s.dashBreak = s.guardBreak && s.mode === 'dash'
    s.lowerPistols = mode === 'idle' && s.mode === 'shoot'
    s.mode = mode
    s.step = step
    s.u = 0
    e.attackTurret = false
    s.bracing = false
    s.huntAttack = (s.hunting && (mode === 'dash' || mode === 'plunge')) || mode === 'airVolley'
    s.duration = mode === 'combo' ? cuts[step] : duration[mode]
    if (s.huntAttack && mode === 'dash') {
      guardLoad = 0
      s.duration = interceptTime
      s.startSprint = e.sprint
      s.startMove = e.move
    }
    if (s.hunting && mode === 'guard') s.duration = 0.76
    s.target.copy(chest())
    e.guarding = e.charge = e.light.visible = false
    e.roll = e.rollWeight = 0
    trail.fill(null)
    landed = struck = connected = jumped = false
    if (mode === 'shoot' || mode === 'airVolley' || mode === 'rapid') wield(true)
    else if (
      s.hunting ||
      mode === 'guard' ||
      mode === 'combo' ||
      mode === 'dash' ||
      mode === 'plunge' ||
      mode === 'vault' ||
      mode === 'parried'
    )
      wield(false)
    if (mode === 'shoot') {
      round = 0
      s.volley = {}
    }
    if (mode === 'rapid') {
      cue('rapid', 1.05)
      nextRapid = now() + rapidTime + 3.04
      streamAim.copy(s.target)
      round = 0
      obscured = 0
      rapidNext = false
    }
    if (mode === 'vault') {
      s.duration = vault.duration
      nextPath = rangedUntil = 0
      afterAttack = false
      s.misses = 0
    }
    if (mode === 'guard') {
      guardLoad = 0
      cue('guard', 0.8)
    }
    if (mode === 'roll') cue('roll', 0.68)
    if (mode === 'dodge') cue('dash', 0.56)
    if (mode === 'dash' || mode === 'plunge') {
      if (s.huntAttack) cue('intercept', 1.15)
      else drive.copy(towards(p, pp))
    }
  }
  function recover(delay) {
    begin('idle')
    ready = now() + delay
  }
  // Interrupts cost Vex her attack. A stagger has a cooldown so an
  // automatic turret cannot pin her in a permanent flinch.
  function stagger() {
    if (s.huntAttack) {
      closeAt = now() + 1.25
      openingUntil = now() + duration.stagger
    }
    begin('stagger')
    staggerAt = now() + 1.75
    rapidHits = 0
    defendAt = now() + 0.72
  }
  function parried() {
    // End the string on the contact frame. Keep the opening intact even
    // if a turret volley would normally trigger a shorter flinch.
    begin('parried')
    s.misses = rapidHits = 0
    afterAttack = false
    openingUntil = defendAt = now() + duration.parried
    staggerAt = max(staggerAt, openingUntil)
    g.parryUntil = 0
    const impact = player.gun.localToWorld(V(0, 0.58, 0))
    burst(impact, 0xffca65, 14, 1.06)
    cue('parry')
  }
  function hit(actor, source) {
    // A guard raised in response to a shell needs to outlast the pump.
    if (source === 'primary') {
      coverUntil = now() + 1.12
      s.blockedUntil = 0
    }
    rapidHits = now() - hitAt < 0.8 ? rapidHits + 1 : 1
    hitAt = now()
    if (e.pistol && ++s.pistolHits >= 3) {
      rangedUntil = 0
      s.misses = rapidHits = 0
      if (s.mode === 'airVolley' && !e.grounded) {
        guardOnLanding = true
        return
      }
      begin('guard')
      defendAt = now() + 1.7
    } else if (rapidHits >= 3 && now() >= staggerAt && e.grounded) stagger()
  }
  function helmetHand() {
    if (s.headGuard) return s.headGuard.hand
    if (s.bodyGuard) return 1 - s.bodyGuard.hand
    return s.mode === 'combo' && s.step === 1 ? 0 : 1
  }
  function guard(actor, amount, point, source, blast, helmet, incoming) {
    if (actor !== e || blast) return false
    // Intercept with the free hand without restarting the current action.
    // Body pellets still test the normal directional guard.
    if (helmet) {
      const hand = helmetHand()
      const toward = player.muzzle.getWorldPosition(V()).sub(helmet).normalize()
      s.headGuard = { hand, toward, at: now(), weight: 1 }
      trail[hand] = null
      burst(helmet.clone().addScaledVector(toward, 0.095), 0xffbd8a, 9, 0.77)
      cue('deflect')
      if (!amount) {
        s.blockedUntil = now() + 0.38
        return true
      }
    }
    if (e.roll > 0.1 && e.roll < 0.59) return true
    const origin = source === 'turret' && eq.turret ? eq.turret.root.position : pp
    if (towards(p, origin).dot(V(sin(e.heading), 0, cos(e.heading))) < 0.36) return false
    if (!e.guarding) {
      // The shotgun pools body pellets before this call, so a shell gets
      // just one roll even when the other sword is protecting the helmet.
      // Once locked on, she can catch the turret's predictable follow-up
      // pulses with one blade while her opposite pistol keeps firing.
      const tracking = source === 'turret' && e.attackTurret && s.volley.sentry === eq.turret
      if (
        !reactionMoves.has(s.mode) ||
        !(source === 'primary' || source === 'turret' || source === 'reflect') ||
        amount <= 0 ||
        (!tracking && Math.random() >= bodyBlockChance)
      )
        return false
      const hand = 1 - helmetHand()
      const toward = incoming
        ? incoming.clone().negate()
        : source === 'turret'
          ? up(origin, 0.505).sub(point)
          : player.muzzle.getWorldPosition(V()).sub(point)
      toward.normalize()
      const chest = e.skin.skeleton.getBoneByName('chest')
      s.bodyGuard = { hand, toward, offset: chest.worldToLocal(point.clone()), at: now(), weight: 1 }
      trail[hand] = null
      s.blockedUntil = now() + 0.38
      burst(point.clone().addScaledVector(toward, 0.1), 0xffbd8a, 9, 0.77)
      if (!helmet) cue('deflect')
      return true
    }
    if (source === 'primary') {
      s.blockedUntil = now() + 0.38
      coverUntil = 0
    }
    const contact = up(p, 1.25).addScaledVector(towards(p, origin), 0.59)
    if (!helmet) {
      burst(contact, 0xffbd8a, 9, 0.77)
      cue('deflect')
    }
    guardLoad += max(42, amount)
    if (guardLoad >= 220) stagger()
    return true
  }

  // Apply the same body separation to every travel substep, including a
  // long lunge. Recheck the terrain colliders after sliding off Rose.
  function collideBoss(q, r, h, falling, grounded, x, z) {
    collide(q, r, h, falling, grounded, x, z)
    function separate(other, space, height) {
      if (q.y > other.y + height || other.y > q.y + 1.72) return
      const dx = q.x - other.x,
        dz = q.z - other.z,
        d = hypot(dx, dz)
      if (d >= space) return
      q.x = other.x + (d ? dx / d : -sin(e.heading)) * space
      q.z = other.z + (d ? dz / d : -cos(e.heading)) * space
      collide(q, r, h, falling, grounded, x, z)
    }
    separate(pp, 0.77, 1.73)
    if (eq.turret) separate(eq.turret.root.position, 0.64, 0.79)
  }
  function pathToPlayer() {
    if (now() >= nextPath) {
      let goal = pursuit.approach || pp
      // Find a firing angle during the initial ranged exchange.
      if (!pursuit.approach && pp.y - p.y > 2.1) {
        const eye = chest(),
          angle = yaw(towards(pp, p))
        let best = Infinity
        for (const r of [14, 19, 24])
          for (let i = 0; i < 12; i++) {
            const a = angle + (i * PI) / 6
            const spot = arena.onFloor(V(pp.x + r * sin(a), p.y, pp.z + r * cos(a)))
            if (!spot || spot.distanceTo(p) >= best || !clearLine(up(spot, 1), eye)) continue
            goal = spot
            best = spot.distanceTo(p)
          }
      }
      route = arena.path(p, goal)
      nextPath = now() + 0.34
    }
    while (route.length > 1 && route[0].distanceTo(p) < 0.5) route.shift()
    return towards(p, route[0] || pp)
  }
  function avoid(to, danger, slip = false) {
    const kind = slip ? 'dodge' : ['dodge', 'roll', 'leap'][escapeIndex++ % 3]
    const length = slip
      ? 4.5
      : s.hunting
        ? kind === 'dodge'
          ? 3.85
          : kind === 'roll'
            ? 6.25
            : 7.65
        : kind === 'dodge'
          ? 3.5
          : kind === 'roll'
            ? 4.05
            : 4.6
    const away = danger ? towards(danger.point, p) : to.clone().negate()
    for (const sign of [-s.side, s.side]) {
      const dir = right(to).multiplyScalar(sign)
      if (slip) dir.addScaledVector(to, 0.95)
      else if (s.hunting) {
        dir.addScaledVector(to, kind === 'dodge' ? 1.12 : 1.65)
        if (danger) dir.addScaledVector(away, 0.7)
      } else dir.addScaledVector(away, danger ? 1.7 : 0.58)
      dir.normalize()
      const dest = p.clone().addScaledVector(dir, length)
      if (s.hunting && danger && dest.distanceTo(danger.point) < 4) continue
      const landing = arena.onFloor(dest)
      if (!landing || abs(landing.y - p.y) > 0.95 || !arena.line(p, landing)) continue
      drive.copy(dir)
      s.side = sign
      travelDistance = length
      begin(kind)
      defendAt = now() + 1.32
      return true
    }
    return false
  }
  function counterTurret() {
    const t = eq.turret
    if (e.attackTurret) {
      if (t === s.volley.sentry && !player.death) return true
      // Do not redirect unspent shots at Rose or at a replacement unit.
      recover(0.14)
    }
    if (t !== noticed) {
      noticed = null
      retryAt = 0
    }
    if (!t?.planted || player.death || now() < retryAt) return false
    const target = up(t.root.position, 0.46),
      distance = target.distanceTo(p)
    if (distance > 32) return false
    // A burst gives away the location even behind her, including a
    // first shot that was blocked or missed during a roll.
    if (t.lastShot >= 0) noticed = t
    if (!noticed) {
      const dir = towards(p, target)
      if (dir.x * sin(e.heading) + dir.z * cos(e.heading) <= 0) return false
    }
    if (!clearLine(up(p, 1.37), target)) return false
    noticed = t
    if (
      !e.grounded ||
      now() < openingUntil ||
      ['roll', 'dodge', 'vault', 'leap', 'airVolley', 'plunge', 'parried', 'stagger'].includes(s.mode)
    )
      return false
    begin('shoot')
    e.attackTurret = true
    s.volley.sentry = t
    afterAttack = false
    // Let bolts arrive before retrying a partial burst (e.g. Rose
    // intercepted one, or a headshot occupied the firing hand).
    retryAt = now() + volleyTime + distance / pulseSpeed(3) + 0.1
    return true
  }
  function readShotgun(dt, d, to, sight) {
    const visible = sight && d < 35 && to.x * sin(e.heading) + to.z * cos(e.heading) > 0.18
    const facing = to.x * sin(g.yaw) + to.z * cos(g.yaw)
    // If the blades are already up, keep them there through release
    // even when the last step takes Vex inside the ranged threshold.
    s.bracing = visible && g.windup > 0 && s.mode === 'guard' && (s.u < 0.63 || e.guarding)
    // Preserve a missed lunge's punish window. No cancelling a committed
    // attack, stagger or flight just because the shotgun starts glowing.
    const free =
      e.grounded &&
      !player.death &&
      now() >= openingUntil &&
      !pursuit.approach &&
      (s.mode === 'idle' || s.mode === 'shoot' || s.mode === 'rapid' || s.mode === 'guard')
    const reply = readCharge(dt, g.charge, visible, facing, free, d)
    if (!reply) return false
    if (s.bracing) {
      rapidNext = true
      return true
    }
    if (reply === 'watch') return true
    rapidNext = true
    afterAttack = false
    if (reply === 'slip' && avoid(to, null, true)) return true
    begin('guard')
    s.bracing = true
    defendAt = now() + 1.25
    return true
  }
  function chase(d, to, sight) {
    if (now() < ready || !sight || Math.abs(pp.y - p.y) > 1.85) return
    const hazard = eq.danger(p, 4)
    // A turn with a loaded weapon is a threat. The pump and reload are
    // chances to close the gap, even with Rose looking straight at Vex.
    const facing =
      !g.primary && g.ammo && !g.reload && g.fireCd < 0.18 && to.x * sin(g.yaw) + to.z * cos(g.yaw) > 0.83
    if (now() >= defendAt && (hazard || facing)) {
      if ((hazard || defenses++ % 3 === 1) && avoid(to, hazard)) return
      begin('guard')
      defendAt = now() + 1.65
      return
    }
    if (d > 30 || d < 3.8) return
    function commit(mode) {
      const plan = hunt.intercept(mode, s.side)
      if (!plan) return false
      drive.copy(plan.dir)
      travelDistance = plan.length
      begin(mode)
      return true
    }
    // Use the guns to cross long gaps, then go straight back to blades.
    if (d > 13 && now() >= volleyAt && commit('airVolley')) {
      volleyAt = now() + 4.6
      return
    }
    if (now() >= closeAt && d <= 14.5) {
      if ((huntDive || d > 12) && commit('plunge')) {
        huntDive = false
        return
      }
      if (d <= 12 && commit('dash')) {
        huntDive = true
        return
      }
      if (!huntDive && d <= 12 && commit('plunge')) return
    }
    // A blocked landing lane or a recovering intercept needn't leave
    // Vex running at an armed opponent without returning fire.
    if (d > 15 && rapidNext && now() >= nextRapid) {
      begin('rapid')
      return
    }
    if (d > 6 && now() >= nextVolley) {
      nextVolley = now() + 1.5
      begin('shoot')
    }
  }
  function choose(d, to, sight) {
    if (!e.grounded || player.death) return
    if (now() >= ready) {
      vault = pursuit.plan(g.grounded, eq.turret)
      if (vault) {
        begin('vault')
        return
      }
      if (pursuit.approach) return
    }
    if (s.hunting) {
      chase(d, to, sight)
      return
    }
    if (!sight) return
    const hazard = eq.danger(p, 4)
    const threatened = (g.charge > 0.18 && d < 5) || (g.slash && d < 3.2) || now() - hitAt < 0.75
    if (now() < ready && !(now() >= defendAt && (threatened || hazard))) return
    if (now() >= defendAt && (threatened || hazard || afterAttack)) {
      afterAttack = false
      const evade = hazard || e.pistol || actions % 2 === 1
      if (evade && avoid(to, hazard)) return
      begin('guard')
      defendAt = now() + 1.85
      return
    }
    const reach = abs(pp.y - p.y)
    if (d > 30) return
    const ranged = d > 11.3 || reach > 2.1 || s.misses >= 3 || now() < rangedUntil
    if (ranged && now() < nextVolley) return
    actions++
    if (ranged) {
      if (s.misses >= 3) {
        s.misses = 0
        rangedUntil = now() + 2.42
      }
      if (d > 10 && rapidNext && now() >= nextRapid) begin('rapid')
      else {
        begin('shoot')
        rapidNext = true
      }
    } else if (d < 2.85 && reach < 1.24) {
      begin('combo')
    } else {
      // The ground navigation mesh has no links across isolated roofs.
      // Close the last few metres over the ridge with a diving strike.
      if (d > 2.9 && !arena.line(p, pp) && !nextDive) {
        begin(pursuit.onPlatform() ? 'plunge' : 'shoot')
        return
      }
      begin(nextDive || reach > 1.24 ? 'plunge' : 'dash')
      nextDive = !nextDive
    }
  }
  function finish() {
    const { mode, step } = s
    if (mode === 'airVolley') {
      wield(false)
      if (guardOnLanding) {
        guardOnLanding = false
        begin('guard')
        defendAt = now() + 1.7
      } else recover(0.08)
      return
    }
    if (s.huntAttack) {
      // A missed intercept gives Rose time to punish the committed move.
      closeAt = now() + 1.25
      if (!connected) openingUntil = now() + 0.4
      recover(connected ? 0.25 : 0.64)
      return
    }
    if (mode === 'combo' || mode === 'dash' || mode === 'plunge') {
      s.misses = connected ? 0 : s.misses + 1
      if (mode === 'combo' && step < 3 && s.misses < 3 && p.distanceTo(pp) < 4.6) {
        begin('combo', step + 1)
        return
      }
      afterAttack = true
      recover(mode === 'combo' ? 0.54 : 0.37)
    } else if (mode === 'rapid') {
      if (!s.hunting) afterAttack = true
      recover(s.hunting ? 0.08 : 0.34)
    } else if (mode === 'shoot') {
      if (e.attackTurret) {
        recover(0.14)
        return
      }
      if (s.hunting) {
        recover(0.06)
        return
      }
      // When Rose is retreating, advance instead of dodging backwards.
      // Keep the old spacing to the next pistol attack during pursuit
      // or a climb so the longer stream can't preempt the jump.
      const retreat = hunt.course.dot(towards(p, pp)) > 1.55
      if (retreat || pp.y - p.y > 2.1) nextVolley = now() + 1.96
      afterAttack = !retreat
      recover(0.144)
    } else if (mode === 'guard' && s.hunting) {
      // Counter after parrying. A fresh charge can still force a reaction.
      defendAt = max(defendAt, now() + 0.8)
      recover(0.04)
    } else recover(mode === 'guard' ? 0.22 : mode === 'stagger' ? 0.14 : 0.11)
  }
  function jump(speed) {
    if (!e.grounded || jumped) return
    jumped = true
    e.grounded = false
    e.leap = true
    e.speedY = speed
    e.catchTime = e.stepHold = 0
    cue('step', 0.68)
  }
  // Sample the moving blade segment against the player's vertical capsule.
  // Inside the elbow, the committed cut can still connect at close range.
  function bladeTouches(hand, base, top) {
    if (bladeCatch(s, hand)) return false
    const tip = (hand ? e.offMuzzle : e.muzzle).getWorldPosition(V())
    const grip = (hand ? e.offhand : e.gun).getWorldPosition(V())
    const old = trail[hand] || { grip, tip }
    trail[hand] = { grip, tip }
    const count = max(1, Math.ceil(tip.distanceTo(old.tip) / 0.23)),
      line = new Line3(),
      point = V()
    const samples = [base, top, base.clone().lerp(top, 0.5)]
    for (let i = 0; i <= count; i++) {
      line.start.lerpVectors(old.grip, grip, i / count)
      line.end.lerpVectors(old.tip, tip, i / count)
      for (const q of samples) {
        if (line.closestPointToPoint(q, true, point).distanceToSquared(q) < 0.49 ** 2) return true
      }
    }
    return false
  }
  function strike(to, d) {
    const { mode, step, u } = s
    if (struck || player.death) return
    const plunge = mode === 'plunge',
      dash = mode === 'dash'
    if (plunge ? !landed || u > 0.77 : dash ? u < 0.4 || u > 0.79 : mode !== 'combo' || u < 0.3 || u > 0.76)
      return
    // The close-range approximation must not hit with a defending sword.
    if (bladeCatch(s, step % 2) && (!(dash || plunge || step === 3) || bladeCatch(s, 1 - (step % 2)))) return
    const origin = up(p, 1.05),
      target = chest(),
      facing = to.dot(V(sin(e.heading), 0, cos(e.heading)))
    const base = up(pp, 0.4),
      top = up(pp, 1.5 - 0.47 * g.crouch - 0.56 * g.rollWeight)
    const contact = plunge
      ? d < 2.15 && abs(pp.y - p.y) < 1.22
      : bladeTouches(step % 2, base, top) ||
        ((dash || step === 3) && bladeTouches(1 - (step % 2), base, top)) ||
        (d < 1.47 && facing > 0.48 && abs(pp.y - p.y) < 1.15 && u >= 0.5 && u < 0.68)
    if (contact && clearLine(origin, target)) {
      struck = true
      const before = g.hp
      const blocked = damagePlayer(plunge ? 24 : dash ? 18 : damage[step], to)
      if (blocked && mode === 'combo' && inParryWindow(g)) {
        parried()
        return
      }
      connected = before > g.hp
      if (connected) burst(target, 0xff9352, 7, 0.62)
    } else if (
      eq.turret &&
      eq.turret.root.position.distanceTo(p) < 1.76 &&
      u >= 0.5 &&
      clearLine(origin, up(eq.turret.root.position, 0.4))
    ) {
      struck = connected = true
      eq.hitTurret(35)
    }
  }
  function update(actor, dt) {
    if (actor !== e) return
    const start = p.clone(),
      to = towards(p, pp),
      d = hypot(pp.x - p.x, pp.z - p.z)
    const sight = clearLine(up(p, 1.37), chest())
    pursuit.track(dt, g.grounded)
    const hunting = hunt.track(dt, d, to, e.grounded && !s.huntAttack && sight && Math.abs(pp.y - p.y) < 1.7)
    if (s.hunting !== hunting) {
      s.hunting = hunting
      nextPath = 0
      afterAttack = false
      if (hunting) {
        rangedUntil = 0
        s.misses = 0
        if (s.mode === 'idle') wield(false)
      }
    }
    // Return to navigation if Rose has broken sight, or to blades when
    // she closes the gap. Passing a narrow post only skips those shots.
    if (s.mode === 'rapid') {
      obscured = sight ? 0 : obscured + dt
      if (
        obscured > 0.34 ||
        player.death ||
        (d < 3.6 && abs(p.y - pp.y) < 1.7) ||
        (s.hunting && round >= 4 && d <= 13)
      )
        recover(0.16)
    }
    if (!counterTurret() && !readShotgun(dt, d, to, sight) && s.mode === 'idle') choose(d, to, sight)
    const { mode, step, side } = s,
      prev = s.u
    // A late windup can catch the swords as they start opening. Ease
    // them back together without dropping protection for a frame.
    const hold =
      s.bracing ||
      (!s.hunting &&
        mode === 'guard' &&
        sight &&
        !g.primary &&
        now() < coverUntil &&
        (prev < 0.63 || e.guarding))
    const counter = s.hunting && mode === 'guard' && !hold && (g.fireCd > 0.18 || g.reload) && prev < 0.82
    const advance = counter ? min(0.86, prev + dt * 5) : prev + dt / s.duration
    const u = (s.u = hold && prev >= 0.63 ? max(0.63, prev - dt / s.duration) : min(hold ? 0.63 : 1, advance))
    const nextBolt =
      mode === 'shoot' && round < volleyBeats.length ? volleyBeats[round] - u * volleyTime : Infinity
    const volleyFire = nextBolt <= 1e-8
    const cross = (t) => prev < t && u >= t
    const speed = (a, b, length) => (length * (smoothstep(u, a, b) - smoothstep(prev, a, b))) / dt
    const aim = to.clone(),
      sideways = right(to)
    velocity.setScalar(0)
    e.guarding =
      mode === 'guard' ? guardWeight(u) >= 0.7 : mode === 'dash' && s.huntAttack && dashGuardWeight(u) >= 0.7
    e.roll = mode === 'roll' ? u : 0
    e.rollWeight = smoothstep(e.roll, 0, 0.22) * (1 - smoothstep(e.roll, 0.76, 1))
    e.charge = false
    s.target.copy(chest())
    if (mode === 'idle' || mode === 'guard') {
      if (s.bracing && !s.hunting && arena.line(p, pp) && abs(pp.y - p.y) < 1.6) {
        velocity.copy(to).multiplyScalar(clamp((d - 2.5) * 3, 0, 4.65))
      } else if (s.hunting && !pursuit.approach && Math.abs(pp.y - p.y) <= 2.1) {
        const line = sight && arena.line(p, pp)
        const goal = pp.clone().addScaledVector(hunt.course, min(0.45, d * 0.04))
        const lane = line && arena.line(p, goal) ? towards(p, goal) : line ? to : pathToPlayer()
        velocity
          .copy(lane)
          .multiplyScalar(min(mode === 'guard' ? chaseSpeed * 0.88 : chaseSpeed, max(0, d - 2.1) * 5))
        if (!line && mode === 'idle') aim.copy(velocity).normalize()
      } else if (pursuit.approach || !sight || d > 24) {
        velocity.copy(pathToPlayer()).multiplyScalar(5.85)
        if (mode !== 'guard' || !sight) aim.copy(velocity).normalize()
      } else {
        const distance =
          pp.y - p.y > 2.1 ? 15 : e.pistol && now() < rangedUntil ? 7.8 : mode === 'guard' ? 2.12 : 2.7
        velocity.copy(to).multiplyScalar(clamp((d - distance) * 2, -2.1, mode === 'guard' ? 3.55 : 5.9))
        velocity.addScaledVector(sideways, side * (mode === 'guard' ? 1.35 : 2.23))
      }
      if (mode === 'idle' && (now() < openingUntil || (now() < revealUntil && e.life === e.max)))
        velocity.setScalar(0)
    } else if (mode === 'vault') {
      jump(vault.speed)
      vaultVelocity(vault, prev, u, dt, velocity)
    } else if (mode === 'dodge' || mode === 'roll' || mode === 'leap') {
      if (mode === 'leap') jump(7.42)
      velocity.copy(drive).multiplyScalar(speed(0, 1, travelDistance))
      if (mode === 'roll' && u < 0.8) aim.copy(drive)
    } else if (mode === 'combo') {
      const sign = step % 2 ? -1 : 1
      const swing = sin(PI * u)
      velocity.copy(to).multiplyScalar(clamp((d - 1.19) * 5, -1.6, 4.9) * swing)
      velocity.addScaledVector(sideways, side * sign * swing * (step === 3 ? 2.4 : 5.45))
      if (cross(0.34)) cue(step === 3 ? 'cleave' : 'slice')
    } else if (mode === 'dash') {
      if (!s.huntAttack && prev < 0.28) {
        drive.copy(to)
        travelDistance = clamp(d - 0.6, 2.2, 10.75)
      }
      aim.copy(drive)
      velocity.copy(drive).multiplyScalar(speed(0.32, 0.72, travelDistance))
      if (cross(0.31)) cue('dash')
      if (cross(0.46)) cue('cleave')
    } else if (mode === 'plunge') {
      if (!jumped && !s.huntAttack) {
        drive.copy(to)
        travelDistance = clamp(d - 0.86, 0, 9.9)
      }
      if (cross(0.12)) {
        if (s.huntAttack) {
          const plan = hunt.intercept('plunge', s.side)
          if (plan) {
            drive.copy(plan.dir)
            travelDistance = plan.length
          }
        }
        jump(9.75)
      }
      if (cross(0.52)) {
        e.speedY = min(e.speedY, -7.52)
        cue('cleave')
      }
      aim.copy(drive)
      if (!landed) velocity.copy(drive).multiplyScalar(speed(0.13, 0.73, travelDistance))
    } else if (mode === 'airVolley') {
      if (cross(0.06)) jump((gravity * airVolleyTime * 0.88) / 2)
      velocity.copy(drive).multiplyScalar(speed(0.06, 0.94, travelDistance))
      s.target.addScaledVector(hunt.course, min(0.46, d * 0.024))
      aim.copy(towards(p, s.target))
      e.charge = (u > 0.18 && u < 0.31) || (u > 0.59 && u < 0.72)
    } else if (mode === 'rapid') {
      // A steady lead catches straight retreats, while a change of
      // direction can still shake the pistols off target.
      if (sight) streamAim.lerp(pistolTarget(s.target, hunt.course, d, dt), 1 - Math.exp(-12 * dt))
      s.target.copy(streamAim)
      aim.copy(towards(p, s.target))
      const range = pp.y - p.y > 2.1 ? 14 : s.hunting ? 6.6 : 8.5
      const forward = clamp((d - range) * 0.95, -2.1, s.hunting ? 6.3 : 4.1)
      velocity
        .copy(to)
        .multiplyScalar(forward)
        .addScaledVector(sideways, side * 1.9 * cos(PI * u))
      e.charge = u * rapidTime > 0.09 && u * rapidTime < rapidStart
    } else if (mode === 'shoot') {
      if (e.attackTurret) s.target.copy(up(s.volley.sentry.root.position, 0.46))
      else if (d > 8) pistolTarget(s.target, hunt.course, d, dt)
      else s.target.addScaledVector(g.velocity, min(0.16, d * 0.009))
      aim.copy(towards(p, s.target))
      if (!e.attackTurret) {
        const range = pp.y - p.y > 2.1 ? 15 : s.hunting ? 3 : 9
        velocity
          .copy(to)
          .multiplyScalar(clamp((d - range) * 0.85, -3.6, s.hunting ? chaseSpeed * 0.88 : 3.75))
          .addScaledVector(sideways, side * 2.52)
      }
      e.charge = !volleyFire && nextBolt < (round === 0 ? 0.079 : 0.04)
    }
    if (player.death) velocity.setScalar(0)
    if (e.grounded && velocity.lengthSq() > 0) {
      const edge = p.clone().addScaledVector(velocity.clone().normalize(), 0.57)
      if (floorAt(edge).h < p.y - 1) velocity.setScalar(0)
    }
    const delta = turn(e.heading, yaw(aim))
    e.heading += delta * (1 - Math.exp(-dt * (e.roll ? 26 : 15)))
    e.root.rotation.set(0, e.heading, 0)
    const event = travel(e, p, aim, velocity, dt, collideBoss, 1, false)
    if (mode === 'plunge' && jumped && !landed) {
      if (e.grounded) {
        landed = true
        s.u = 0.73
        cue('hit')
        burst(up(p, 0.14), 0xff8951, 16, 1.28)
      } else s.u = min(0.72, u)
    }
    if (event.landed) e.impact = 0.28
    e.impact = max(0, e.impact - dt)
    e.air = damp(e.air, e.grounded ? 0 : 1, 18, dt)
    const v = p.clone().sub(start).setY(0),
      pace = min(s.hunting ? chaseSpeed : 6.4, v.length() / dt)
    v.normalize()
    e.sprint = damp(e.sprint, mode === 'idle' && pace > 4 ? 1 : 0, 12, dt)
    locomotion(
      e,
      dt,
      pace,
      v.x * sin(e.heading) + v.z * cos(e.heading),
      v.x * cos(e.heading) - v.z * sin(e.heading),
      e.heading,
      false,
      e.air,
    )
    e.flash = max(0, e.flash - dt)
    e.skin.material.emissive.setHex(e.flash > 0.05 ? 0xff7245 : 0x101419)
    const aimRange = e.attackTurret ? hypot(s.target.x - p.x, s.target.z - p.z) : d
    const pitch = clamp(atan2(s.target.y - p.y - 1.47, max(0.8, aimRange)), -0.94, 0.94)
    for (const key of ['headGuard', 'bodyGuard']) {
      const reaction = s[key]
      if (!reaction) continue
      const age = now() - reaction.at
      reaction.weight = 1 - smoothstep(age, 0.1, 0.245)
      if (age >= 0.245) s[key] = null
    }
    e.pose({
      t: g.time,
      pitch,
      move: e.move,
      speed: e.gaitSpeed,
      drive: e.drive,
      bank: e.bank,
      turn: e.turn,
      pivot: e.pivot,
      side: e.side,
      forward: e.forward,
      phase: e.phase,
      sprint: e.sprint,
      air: e.air,
      land: sin((PI * e.impact) / 0.28),
      roll: e.roll,
      hurt: e.flash * 4,
      vex: s,
    })
    updateShadow(e)
    e.clear = clearLine(e.skin.skeleton.getBoneByName('head').getWorldPosition(V()), cam.position)
    e.light.visible = e.charge && !bladeCatch(s, 0)
    // Allocate the second cue only for a dual shot. Creating scene objects
    // at boot would also perturb the seeded spawns of unrelated encounters.
    const paired = e.charge && (mode === 'rapid' || mode === 'airVolley')
    if (paired && !e.offLight) {
      e.offLight = e.light.clone()
      e.offLight.position.setScalar(0)
      e.offMuzzle.add(e.offLight)
    }
    if (e.offLight) e.offLight.visible = paired && !bladeCatch(s, 1)
    if (mode === 'rapid') {
      e.muzzle.getWorldPosition(e.light.position)
      const glow = 0.2 + 0.39 * min(1, (u * rapidTime) / rapidStart)
      e.light.scale.setScalar(glow)
      if (paired) e.offLight.scale.setScalar(glow)
      // The next deadline is absolute within the clip. Resetting a timer
      // after firing would slow the stream down at lower frame rates.
      while (round < rapidCount && u * rapidTime + 1e-8 >= rapidStart + round * rapidInterval) {
        const off = round++ % 2 === 1
        const from = (off ? e.offMuzzle : e.muzzle).getWorldPosition(V())
        if (!bladeCatch(s, +off) && sight && clearLine(up(p, 1.29), from)) bolt(e, s.target, off)
      }
    } else if (mode === 'airVolley') {
      e.muzzle.getWorldPosition(e.light.position)
      e.light.scale.setScalar(0.37)
      if (paired) e.offLight.scale.setScalar(0.37)
      if (!e.grounded && (cross(0.31) || cross(0.72))) {
        for (const off of [false, true]) {
          const from = (off ? e.offMuzzle : e.muzzle).getWorldPosition(V())
          // Commit both barrels, even if one round will strike cover.
          // Skip a muzzle that has actually clipped through a wall.
          if (!bladeCatch(s, +off) && clearLine(up(p, 1.29), from)) bolt(e, s.target, off)
        }
      }
    } else if (mode === 'shoot') {
      const off = round % 2 === 1
      e.light.visible = e.charge && !bladeCatch(s, +off)
      const from = (off ? e.offMuzzle : e.muzzle).getWorldPosition(e.light.position)
      if (e.charge) e.light.scale.setScalar(0.53 - 3 * nextBolt)
      // The shortest gap is 96 ms, longer than the 51 ms simulation cap.
      if (volleyFire) {
        round++
        if (!bladeCatch(s, +off) && clearLine(up(p, 1.29), from) && clearLine(from, s.target))
          bolt(e, s.target, off, s.volley)
      }
    } else strike(towards(p, pp), hypot(pp.x - p.x, pp.z - p.z))
    if (s.u >= 1 && mode !== 'idle') finish()
  }
  return { squad: { scan() {}, hit }, update, guard }
}
