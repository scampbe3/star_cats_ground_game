import { Vector3, MathUtils } from 'three'
import { gravity, jumpRise, doubleRise, exhaust } from './jets.js'
import { cost } from './stamina.js'
import { pulseSpeed } from './laser.js'
import { travel, pullUp, floorAt } from './travel.js'
import { formSquad } from './orders.js'
import { makeArena, distance, toward } from './routes.js'
import { patrol } from './drone.js'
import { createTactics } from './pack-arms/behavior.js'
import { kickAt, commanderPose } from './pack-arms/loadouts.js'
import { commandSupport } from './commander.js'
import { bootJets, rifleSight } from './pack-arms/signals.js'
const V = (...args) => new Vector3(...args),
  up = (p, h) => p.clone().add(V(0, h, 0))
const { atan2, sin, cos, min, max, abs, PI, random } = Math
const { damp, clamp, smoothstep } = MathUtils
const yaw = (v) => atan2(v.x, v.z)
const turn = (a, b) => atan2(sin(b - a), cos(b - a))
const jumpTime = 2 * Math.sqrt((2 * jumpRise) / gravity)
export const arena = makeArena()

export function createSentinels({
  foes,
  g,
  player,
  eq,
  cam,
  scene,
  clearLine,
  collide,
  bolt,
  locomotion,
  updateShadow,
  audio,
}) {
  const pp = player.root.position
  const squad = formSquad(g, foes, player, eq, arena, clearLine)
  const flight = patrol({ foes, g, pp, eq, cam, clearLine, bolt, updateShadow, squad, arena })
  for (const e of foes) {
    // lookAt can encode a rearward direction with half-turns on X and Z.
    // Start from the actual forward vector and retain pure Y rotation.
    const facing = yaw(V(0, 0, 1).applyQuaternion(e.root.quaternion))
    e.root.rotation.set(0, facing, 0)
    Object.assign(e, {
      crouch: 0,
      sprint: 0,
      sprinting: false,
      crouched: false,
      grounded: true,
      air: 0,
      velocity: e.walk,
      climb: null,
      leap: false,
      rail: null,
      catchTime: 0,
      coyote: 0,
      speedY: 0,
      jumpQueue: 0,
      stepHold: 0,
      stepOnto: null,
      aim: 0,
      roll: 0,
      toss: 0,
      rollWeight: 0,
      jetAvailable: false,
      jetTime: 0,
      jetTrail: false,
      jetApex: 0,
      boots: !!e.loadout?.profile.burst,
      vault: false,
      vaultAt: 0,
      perchJump: 0,
      airCarry: false,
      impact: 0,
      solution: null,
      raised: 0.38,
      yaw: facing,
      heading: facing,
      deathHeight: 0,
      threat: null,
      ascentTime: 0,
      waitingLip: false,
      crossing: false,
      magazine: e.pistol ? 12 : 0,
      reload: 0,
    })
    if (e.drone) e.grounded = false
    if (e.loadout) {
      e.tactics = createTactics(e.loadout)
      e.intent = null
      const { primary } = e.loadout
      // Start Vandal's first burst inside his short engagement window.
      // A long spawn delay used to send him away before he could fire.
      e.shotReady = g.time + min(e.cd, e.boots ? 1.09 : primary.sustained ? 2.85 : 1.9) - primary.times[0]
      e.round = 0
      e.lowBlocked = e.boreBlocked = 0
      e.pin = null
      if (e.boots) e.combatFx ??= bootJets(e)
      if (primary.kind === 'sniper') e.combatFx ??= rifleSight(e)
      e.combatFx?.(0)
    }
  }
  function cue(e, sound, level = 0.42) {
    const p = e.root.position
    audio.play(sound, clamp(p.clone().project(cam).x, -1, 1), level * min(1, 8 / max(1, distance(pp, p))))
  }
  const support = commandSupport({ foes, g, scene, squad, arena, cue })
  function evade(e, dir, reason) {
    e.evadeDir = dir.clone()
    e.dodgeReason = reason
    e.evadeAt = g.time + 1.3
    e.coverUntil = 0
    e.dodgeAt = g.time + 3.6 + random() * 4.7
    e.roll = 0.68
    e.rollAt = g.time + 10 + random() * 7
    e.rollStart = e.heading
    e.walk.set(0, 0, 0)
    e.cd = max(e.cd, 1.19)
    cue(e, 'roll')
  }
  function escape(e) {
    const p = e.root.position,
      threat = eq.danger(p, 4.95)
    if (!threat) {
      e.threat = null
      return false
    }
    if (e.threat !== threat.grenade) {
      e.threat = threat.grenade
      const distracted = e.charge || e.pressureUntil > g.time || e.task === 'sneak'
      // A distracted sentry may notice the fuse only as it burns down.
      // Sample once per projectile so a late reaction stays late.
      e.notice = random() < (distracted ? 0.36 : 0.16) ? 0.15 + random() * 0.33 : 0.81 + random() * 0.55
      e.reaction = g.time + 0.17 + random() * 0.28
    }
    // Wait until the incoming trajectory is legible. If cover already
    // shields the torso, stay put instead of rolling into the explosion.
    if (
      g.time < e.reaction ||
      threat.time > e.notice ||
      e.task === 'escape' ||
      !clearLine(threat.point, up(p, 0.82))
    )
      return false
    const away = toward(threat.point, p)
    if (away.lengthSq() < 0.1) away.set(e.lane, 0, 0)
    let best = -Infinity,
      end
    for (const a of [0, 0.45, -0.45, 0.89, -0.89, 1.4, -1.4]) {
      const dir = V(away.x * cos(a) - away.z * sin(a), 0, away.z * cos(a) + away.x * sin(a))
      const q = arena.onFloor(p.clone().addScaledVector(dir, 4.45))
      if (!q || !arena.line(arena.project(p), q)) continue
      const rating =
        distance(q, threat.point) -
        0.35 * abs(a) -
        foes.filter((o) => o !== e && o.life > 0 && distance(o.root.position, q) < 1.7).length * 2
      if (rating > best) {
        best = rating
        end = q
      }
    }
    if (!end) end = arena.project(p.clone().addScaledVector(away, 4.75))
    const dir = toward(p, end)
    squad.send(e, 'escape', end, threat.time + 0.48)
    if (e.evadeAt <= g.time && distance(p, end) > 3.7 && arena.line(arena.project(p), end)) {
      const roll = threat.time > 0.48 && random() < 0.73
      if (roll) evade(e, dir, 'grenade')
    }
    return true
  }
  function tacticalDodge(e) {
    if (e.intent?.fireAt != null || e.task === 'driveBy') return
    if (
      g.time < e.dodgeAt ||
      !e.canSee ||
      e.task === 'climb' ||
      e.task === 'escape' ||
      e.task === 'hold' ||
      e.cd < 0.62
    )
      return
    const p = e.root.position
    const pressured = e.pressureUntil > g.time
    e.dodgeAt = g.time + 2.25 + random() * 2
    const roll = random() < (pressured ? 0.265 : 0.075) && g.time > e.rollAt
    if (!roll) return
    const forward = toward(p, squad.contact),
      side = V(forward.z, 0, -forward.x)
    if (distance(p, pp) < 4.6) return
    for (const sign of [e.lane, -e.lane]) {
      const dir = side
        .clone()
        .multiplyScalar(sign)
        .addScaledVector(forward, pressured ? -0.48 : 0.16)
        .normalize()
      const q = arena.onFloor(p.clone().addScaledVector(dir, 4.1))
      if (!q || !arena.line(arena.project(p), q)) continue
      if (foes.some((a) => a !== e && a.life > 0 && distance(a.root.position, q) < 1.23)) continue
      evade(e, dir, 'crossfire')
      e.until = g.time + 0.77
      return
    }
  }
  // Pick the lowest arc that clears the lip and leaves room for the
  // whole body. Use a hand climb under low ceilings and on taller props.
  function jumpCount(e, p) {
    if (!e.boots || e.boarding) return 0
    const top = e.ascent.top,
      h = top.y - p.y
    if (h > doubleRise - 0.08) return 0
    const single = h <= jumpRise - 0.07,
      height = (single ? jumpRise : doubleRise) + 2
    const peak = up(p, height),
      end = up(top, height - h)
    if (
      !clearLine(up(p, 1.46), peak, true) ||
      !clearLine(peak, end, true) ||
      !clearLine(end, up(top, 1.46), true)
    )
      return 0
    return single ? 1 : 2
  }
  // An ascent is a transaction with a particular face and landing. No
  // changes to the combat target can generate a jump in free space.
  function approach(e) {
    const p = e.root.position
    if (!e.ascent && e.edge && e.grounded) {
      const { entry, b } = e.edge
      if (distance(p, entry) < 0.21 && abs(p.y - entry.y) < 0.32) {
        e.ascent = e.edge
        e.ascentTime = 0
        e.perchJump = jumpCount(e, p)
        if (e.perchJump === 2) {
          e.stamina = cost.jet
          e.jetAvailable = true
        }
        // For a narrow uphill lip, finish walking up to its base first.
        // Taller ledges are caught by the hands on the way up.
        e.risingEntry = e.waitingLip = b.h - b.base < 1.22 && min(b.w, b.d) < 1.42 && b.h - p.y > 1.26
        if (!e.waitingLip) e.jumpQueue = 0.12
        e.sprinting = false
        e.crouch = 0
        e.sprint = 0
      }
    }
    if (!e.ascent) return
    const { normal, top } = e.ascent
    if (e.perchJump === 2 && e.jetAvailable && e.leap && e.speedY <= 0.55) e.jumpQueue = 0.12
    if (e.waitingLip && e.grounded && top.y - p.y <= 1.267) {
      e.waitingLip = false
      e.jumpQueue = 0.12
    }
    const delta = top.clone().sub(p).setY(0)
    const fast = e.risingEntry || e.perchJump
    const along = delta.dot(normal)
    const cross = delta.addScaledVector(normal, -along)
    e.walk
      .copy(normal)
      .multiplyScalar(clamp(along * (fast ? 15 : 6), 0, fast ? 5.6 : 2.38))
      .addScaledVector(cross, 5.6)
  }
  function arrive(e) {
    const reached = abs(e.root.position.y - e.ascent.top.y) < 0.07
    e.edge = e.ascent = null
    e.route = []
    e.walk.set(0, 0, 0)
    e.waitingLip = false
    e.perchJump = 0
    if (reached) squad.hold(e, 3.3 + random() * 2.9)
    else e.until = 0
  }
  function walk(e, dt, aimYaw) {
    const p = e.root.position
    if (e.signalling) {
      e.walk.setScalar(0)
      e.crouched = e.sprinting = false
      return aimYaw
    }
    if (e.toss) {
      e.walk.setScalar(0)
      e.crouched = e.sprinting = false
      return e.solution?.yaw ?? aimYaw
    }
    // Commit to the takeoff velocity until the boots touch down.
    // Normal steering and crowd separation resume on the far deck.
    if (e.crossing) return yaw(e.walk)
    let q = e.route
    if (e.grounded && q.length && e.checkRoute <= g.time) {
      // A blast dodge, body pressure or a long drop can leave a corridor
      // on the wrong side of a corner or even on a different floor.
      e.checkRoute = g.time + 0.22
      if (q.length > 1 && arena.line(p, q[1])) q.shift()
      else if (!arena.line(p, q[0]) && distance(p, q[0]) > 0.68 && arena.free(p)) {
        q = e.route = arena.path(p, e.goal)
      }
    }
    if (q.length && !q[0].landing && distance(p, q[0]) < (q.length > 1 ? 0.19 : e.edge ? 0.105 : 0.27)) {
      if (abs(q[0].y - p.y) < 0.48 || !e.grounded) q.shift()
      else if (!e.stepHold) q = e.route = arena.path(p, e.goal)
    }
    const dest = q[0]
    const d = dest ? distance(p, dest) : 0
    if (dest?.landing && e.grounded && d < 0.32 && abs(p.y - dest.y) < 0.12) {
      e.crossing = true
      e.jumpQueue = 0.12
      e.crouched = e.sprinting = false
      e.walk.copy(dest.landing).sub(p).setY(0).divideScalar(jumpTime)
      q.shift()
      return yaw(e.walk)
    }
    const goal = dest ? toward(p, dest) : V()
    const close = distance(p, pp) < 4.25 && abs(p.y - pp.y) < 2.35
    const emergency = e.task === 'escape' || e.task === 'withdraw'
    const passing = e.task === 'driveBy'
    const hidden = e.task === 'sneak' && !close
    if (!dest && !e.post && !e.edge) {
      e.post = g.time
      e.until = min(e.until, g.time + 1.18 + random() * 1.2)
      if (e.task === 'withdraw' || hidden) e.coverUntil = g.time + 0.85 + random() * 0.53
    }
    // Get low behind the lip, stand back up for a clear shot.
    const post = e.intent?.order === 'hold' && e.task === 'hold'
    const duck = e.coverUntil > g.time || (hidden && (d < 4.6 || !e.canSee))
    e.crouched = post
      ? e.intent.crouch
      : duck &&
        (!emergency || (e.post > 0 && e.task === 'withdraw')) &&
        !e.edge &&
        !e.toss &&
        !e.roll &&
        e.grounded &&
        e.cd > 0.56
    const bearing = d > 0.08 ? turn(aimYaw, yaw(goal)) : 0
    const push =
      d > 2.25 &&
      (emergency ||
        e.task === 'reinforce' ||
        e.task === 'flank' ||
        !e.canSee ||
        e.task === 'press' ||
        e.task === 'climb') &&
      (emergency || g.time < e.advance || !e.canSee)
    const run = passing
      ? g.time < e.passSprint && d > 0.7
      : e.intent
        ? e.intent.sprint && d > 0.7
        : push && (emergency || !e.canSee || distance(p, pp) > 26 || e.cd > 0.67)
    e.sprinting = e.grounded && !e.crouched && !e.toss && run
    const diagonal = e.sprinting && abs(bearing) > 0.5 && abs(bearing) < 1.13
    const factor = (e.loadout?.profile.baseSpeed ?? 2.6) / 2.6
    const suppress = e.task === 'suppress'
    const speed = suppress
      ? 0.86
      : e.crouched
        ? 1.5 * factor
        : e.sprinting
          ? (e.loadout?.profile.sprintSpeed ?? 5.8) * (diagonal ? 5.1 / 5.8 : 1)
          : (2.38 + 0.125 * (g.tier ?? g.wave) + sin(e.seed + g.time * 1.9) * 0.16) * factor
    const pace = e.cd < 0.46 && !passing && !suppress && !emergency && e.canSee && !e.edge ? 0.24 : 1
    goal.multiplyScalar(min(speed * pace, d * 5.5))
    if (!e.edge && !e.toss && !e.roll && !(dest?.landing && d < 1.35)) {
      for (const a of foes) {
        if (a === e || a.life <= 0) continue
        const ap = a.root.position,
          l = p.distanceTo(ap)
        if (l < 1.8) goal.addScaledVector(toward(ap, p), (1.8 - l) * 2.75)
      }
      const r = p.distanceTo(pp)
      if (r < 2.38) goal.addScaledVector(toward(pp, p), (2.38 - r) * 2.4)
    }
    e.walk.lerp(goal, 1 - Math.exp(-dt * (q.length > 1 || e.edge ? 14 : 8.2)))
    // Track the player through the last bolt, then turn into the exit.
    if (passing) {
      if (dest && (e.round >= e.loadout.primary.times.length || e.intent.fireAt === null)) aimYaw = yaw(goal)
    } else if (((e.sprinting && !diagonal) || (hidden && !e.canSee && dest)) && goal.lengthSq() > 0.02)
      aimYaw = yaw(goal)
    if (e.edge && distance(p, e.edge.entry) < 1.7) aimYaw = yaw(e.edge.normal)
    return aimYaw
  }
  // After the last round of a passing burst, bound clear of the firing
  // line. Follow an already navigable lane and check room for both jumps.
  // The shared travel solver handles ceilings, gravity and the actual boost.
  function vault(e) {
    const p = e.root.position,
      dest = e.route[0]
    if (
      !e.grounded ||
      e.task !== 'driveBy' ||
      g.time < e.vaultAt ||
      e.round < e.loadout.primary.times.length ||
      !dest ||
      dest.landing ||
      e.edge ||
      e.roll ||
      e.toss ||
      e.crossing ||
      distance(p, dest) < 3.15
    )
      return
    const dir = toward(p, dest)
    const landing = arena.onFloor(p.clone().addScaledVector(dir, min(7.55, distance(p, dest))))
    if (!landing || abs(landing.y - p.y) > 1.7 || !arena.line(p, landing)) return
    const roof = up(p, 4.45),
      end = up(landing, 4.45)
    if (
      !clearLine(up(p, 1.45), roof, true) ||
      !clearLine(roof, end, true) ||
      !clearLine(end, up(landing, 1.45), true)
    )
      return
    e.walk.copy(dir).multiplyScalar(distance(p, landing) / 1.24)
    e.sprinting = e.crouched = false
    e.vault = true
    e.vaultAt = g.time + 4.25
    e.stamina = cost.jet
    e.jetAvailable = true
    e.jumpQueue = 0.12
  }
  function move(e, dt, target) {
    const p = e.root.position,
      start = p.clone(),
      to = toward(p, target)
    const ready = e.grounded && !e.roll && !e.toss && !e.climb && !e.ascent && !e.signalling
    if (ready) {
      const alarm = escape(e)
      if (alarm) e.supportRun = false
      if (!e.supportRun) {
        squad.planIfNeeded(e)
        if (!alarm && !e.roll && !squad.grenade(e)) tacticalDodge(e)
      }
    }
    let aimYaw = to.lengthSq() ? yaw(to) : e.heading
    let roll = 0,
      delta = e.walk
    if (e.climb || e.ascent) {
      aimYaw = yaw(e.ascent.normal)
    } else if (e.roll > 0) {
      const prev = e.roll
      e.roll = max(0, prev - dt)
      roll = 1 - e.roll / 0.68
      const travelAt = (t) => 3.8 * (t - (0.66 * sin(t * PI * 2)) / (PI * 2))
      const rate = (travelAt(roll) - travelAt(1 - prev / 0.68)) / dt
      delta = e.evadeDir.clone().multiplyScalar(rate)
      e.rollWeight = smoothstep(roll, 0, 0.21) * (1 - smoothstep(roll, 0.79, 1))
      const base = e.rollStart + turn(e.rollStart, aimYaw) * smoothstep(roll, 0.72, 1)
      aimYaw = base + turn(base, yaw(e.evadeDir)) * e.rollWeight
      e.sprinting = e.crouched = false
    } else if (e.vault) {
      if (e.jetAvailable && e.speedY <= 0.55) e.jumpQueue = 0.12
      if (e.jetAvailable || e.speedY > 0) aimYaw = yaw(e.walk)
      const dest = e.route[0]
      if (dest && distance(p, dest) < 1.5) e.walk.clampLength(0, distance(p, dest) * 4)
    } else {
      aimYaw = walk(e, dt, aimYaw)
      if (e.boots) vault(e)
    }
    if (!roll) e.rollWeight = 0
    e.crouch = damp(e.crouch, e.crouched ? 1 : 0, 14, dt)
    e.sprint = damp(e.sprint, e.sprinting ? 1 : 0, 13, dt)
    if (!e.climb && !roll && !e.toss && !e.crossing) approach(e)
    if (e.ascent) {
      aimYaw = yaw(e.ascent.normal)
      e.ascentTime += dt
    }
    const tracking = e.toss || ((!e.sprinting || e.task === 'driveBy') && !e.roll && !e.ascent && e.cd < 0.94)
    const rate = e.toss ? 32 : e.ascent ? 23 : tracking ? 19 : 12
    e.heading += turn(e.heading, aimYaw) * (roll ? 1 : 1 - Math.exp(-dt * rate))
    if (e.toss && abs(turn(e.heading, aimYaw)) < 0.006) e.heading = aimYaw
    e.root.rotation.set(0, e.heading, 0)
    e.yaw = e.heading
    let climb = null
    e.impact = max(0, e.impact - dt)
    e.jetTime = max(0, e.jetTime - dt)
    if (!e.climb) {
      // Sentinels still use their planned jump before reaching for a ledge.
      const reaching = !!e.ascent && !e.perchJump && (e.leap || e.jumpQueue > 0)
      const event = travel(e, p, e.ascent?.normal || to, delta, dt, collide, e.ascent ? 1 : -1, reaching)
      if (event.boosted) cue(e, 'jet', 0.71)
      if (e.vault && e.grounded) {
        e.vault = false
        e.checkRoute = g.time
      }
      if (e.crossing && e.grounded) e.crossing = false
      if (event.landed) cue(e, 'step', 0.54)
      if (e.ascent && (event.landed || e.ascentTime > 2.25)) arrive(e)
      if (!e.ascent && event.landed && e.route.length && !e.leap) e.checkRoute = g.time
    }
    if (e.climb) {
      climb = pullUp(e, p, dt)
      if (!e.climb) arrive(e)
    }
    if (!e.vault && e.perchJump !== 2) e.jetAvailable = false
    if (!climb) {
      const vel = p.clone().sub(start).setY(0),
        speed = vel.length() / dt
      e.stalled = e.grounded && !e.roll && !e.toss && e.route.length && speed < 0.34 ? e.stalled + dt : 0
      vel.normalize()
      const floor = floorAt(p)?.h ?? arena.deckHeight(p)
      e.air = damp(e.air, e.grounded ? 0 : clamp((p.y - floor) * 1.11, 0, 1) ** 0.8, e.grounded ? 29 : 17, dt)
      locomotion(
        e,
        dt,
        min(speed, e.loadout?.profile.sprintSpeed ?? 5.8),
        vel.x * sin(e.heading) + vel.z * cos(e.heading),
        vel.x * cos(e.heading) - vel.z * sin(e.heading),
        e.heading,
        false,
        e.air,
      )
    }
    return { climb, roll }
  }
  // Solve the sightline from the actual shoulder and muzzle, preserving
  // the hand constraints of the two-bone IK. The weapon is offset sideways
  // and bobs with each stride. Compensate elevation and toe-in together.
  function sight(e, aim, dist, pose) {
    const scale = e.root.scale.y
    let correction = 0
    for (let i = 0; i < 2; i++) {
      const f = V(0, 0, 1).applyQuaternion(e.gun.quaternion)
      const origin = e.muzzle.position.clone().applyQuaternion(e.gun.quaternion).add(e.gun.position)
      origin.y += e.gun.parent.position.y
      origin.multiplyScalar(scale)
      const bore = yaw(f)
      const across = origin.x * cos(bore) - origin.z * sin(bore)
      const along = origin.z * cos(bore) + origin.x * sin(bore)
      const desired = yaw(aim) - Math.asin(clamp(across / dist, -0.8, 0.8)) - bore
      correction = turn(e.heading, desired)
      const range = Math.sqrt(max(0.01, dist * dist - across * across)) - along
      const pitch = atan2(aim.y - origin.y, max(0.22, range))
      const delta = pitch - Math.asin(clamp(f.y, -1, 1))
      if (i || abs(delta) < 0.012) break
      pose.pitch = clamp(pose.pitch + delta, -1.04, 1.04)
      e.pose(pose)
    }
    const lock =
      e.charge || e.task === 'driveBy' || (e.loadout?.primary.sustained && e.toss)
        ? 1
        : smoothstep(e.raised, 0.6, 0.99)
    e.root.rotation.set(0, e.heading + clamp(correction, -0.33, 0.33) * lock, 0)
  }
  // Position orders and release times come from the same planner as the
  // drills. The host provides real clearance at both stance heights.
  function tactics(e, target, visible, height) {
    const p = e.root.position,
      t = g.time
    const range = distance(p, target)
    const stationary = e.recover > t && e.post && e.task === 'withdraw'
    const busy =
      !e.grounded ||
      e.roll ||
      e.toss ||
      e.climb ||
      e.ascent ||
      e.crossing ||
      e.signalling ||
      e.supportRun ||
      ((e.task === 'escape' || e.task === 'climb') && e.until > t)
    const lowVisible = visible && t >= e.lowBlocked && clearLine(up(p, 0.85 * height), target)
    const readyAt = e.command && e.intent?.fireAt != null ? e.shootFrom : max(e.shootFrom, e.shotReady)
    const ready =
      !busy && t >= readyAt && abs(turn(e.heading, yaw(target.clone().sub(p)))) < (e.command ? 0.125 : 0.19)
    const next = e.tactics(t, {
      distance: range,
      visible: visible && t >= e.boreBlocked,
      lowVisible,
      canFire: ready,
      canMove: !stationary && !busy,
      ascending: e.boots && !!e.ascent,
    })
    if (next.fireAt !== e.intent?.fireAt) e.round = 0
    e.intent = next
  }
  // Do not bank skipped rounds behind a wall. Every bolt needs its own
  // line of fire, including during a long chaingun stream.
  function due(e) {
    const { times } = e.loadout.primary
    return (
      e.intent.fireAt !== null && e.round < times.length && times[e.round] <= g.time - e.intent.fireAt + 1e-7
    )
  }
  function volley(e, torso, target, canFire) {
    while (due(e)) {
      e.round++
      if (!canFire) continue
      const muzzle = e.muzzle.getWorldPosition(V())
      if (clearLine(torso, muzzle) && clearLine(muzzle, target)) {
        bolt(e, target)
        e.shotAt = g.time
        if (e.command) e.shotReady = g.time + e.loadout.primary.cooldown - 1e-8
      } else if (e.crouched) e.lowBlocked = g.time + 2
      else e.boreBlocked = g.time + 1.25
    }
  }
  function update(e, dt) {
    if (e.drone) return flight(e, dt)
    if (e.reload > 0) {
      e.reload = max(0, e.reload - dt)
      if (!e.reload) e.magazine = 12
    }
    const p = e.root.position
    const kit = e.loadout,
      height = kit ? e.root.scale.y / 1.06 : 1
    const chest = up(p, (1.36 - 0.51 * e.crouch) * height)
    const target = up(pp, 1.23 - 0.52 * g.crouch - 0.5 * g.rollWeight)
    const turret = eq.turret
    const device = turret && up(turret.root.position, 0.43)
    const canSee = e.canSee && clearLine(chest, target)
    if (!device || device.distanceTo(chest) > 23 || !clearLine(chest, device)) e.attackTurret = false
    else if (e.cd > 0.43)
      e.attackTurret =
        !canSee || device.distanceTo(chest) < chest.distanceTo(target) + 0.3 || e.role === 'support'
    if (e.attackTurret) target.copy(device)
    else if (!canSee) target.copy(up(squad.contact, 1.2))
    else {
      const speed =
        kit?.primary.kind === 'sniper' || e.command ? kit.primary.speed : pulseSpeed(g.tier ?? g.wave)
      const lead = min(0.22, (chest.distanceTo(target) / speed) * 0.41)
      const future = target.clone().addScaledVector(g.velocity, lead)
      if (clearLine(chest, future)) target.copy(future)
    }
    // Keep the chaingun trained on a recently exposed opening. Once Rose
    // ducks out of view no current player position enters this solution.
    // Range checks and a fresh muzzle trace still gate every round.
    let sighted = canSee || e.attackTurret
    if (kit?.primary.sustained) {
      const firing = e.intent?.fireAt != null
      if (sighted) {
        if (!firing || !e.pin || g.time >= e.retarget) {
          e.pin = target.clone()
          e.retarget = g.time + 0.26
        }
        e.pinUntil = g.time + 2.25
      }
      if (firing && e.pin && g.time < e.pinUntil && clearLine(chest, e.pin)) {
        target.copy(e.pin)
        sighted = true
      }
    }
    if (e.command) support.plan(e)
    if (kit) tactics(e, target, sighted, height)
    const { roll, climb } = move(e, dt, target)
    const gunRocket = kit?.primary.sustained && e.toss
    if (gunRocket) target.copy(e.solution.impact)
    const aim = target.clone().sub(p),
      dist = distance(target, p)
    const angle = abs(turn(e.heading, yaw(aim)))
    const torso = up(p, (1.39 - 0.52 * e.crouch) * height)
    const pitch = clamp(atan2(aim.y - (1.53 - 0.51 * e.crouch) * height, dist), -0.91, 0.91)
    const open =
      sighted &&
      clearLine(torso, target) &&
      angle < 0.125 &&
      dist <= (kit?.profile.engage ?? (e.pistol ? 20 : 26)) &&
      dist > 1.16
    const canFire =
      open &&
      !climb &&
      !e.toss &&
      !e.roll &&
      !roll &&
      !e.signalling &&
      !e.supportRun &&
      e.grounded &&
      (!e.sprinting || e.task === 'driveBy') &&
      !e.ascent &&
      g.time >= e.shootFrom
    // A moving SMG gets a fresh bore solution at every release. Between
    // shots leave the normal kick and stride free to move the barrel.
    const passingShot = e.task === 'driveBy' && due(e)
    const delay = kit?.primary.times[0] ?? 0.43
    if (kit) {
      const started = e.intent.fireAt
      const elapsed = started === null ? 0 : g.time - started
      e.cd = started === null ? max(0.6, e.cd - dt) : max(0, delay - elapsed)
      e.charge = started !== null && elapsed < delay && canFire
      e.kick = started !== null ? kickAt(kit.primary, elapsed) : e.kick * Math.exp(-dt * 22)
      if (e.toss) e.shotReady = g.time + 0.48
    } else {
      e.cd = max(canFire ? 0 : 0.465, e.cd - dt)
      e.charge = e.cd < 0.43
      e.kick *= Math.exp(-dt * 22)
    }
    e.light.visible = e.charge
    e.raised = damp(e.raised, gunRocket || (canFire && (e.cd < 0.98 || e.kick > 0.065)) ? 1 : 0.34, 14, dt)
    e.flash = max(0, e.flash - dt)
    e.skin.material.emissive.setHex(e.flash > 0.05 ? 0xff7245 : 0x101419)
    const progress = 1 - e.impact / 0.295,
      land = max(0, sin(PI * progress)) ** 1.5 * (1.48 - progress)
    const pose = {
      t: g.time + e.seed,
      pitch: e.toss ? (e.solution?.pitch ?? pitch) : climb ? 0.41 : pitch,
      move: e.move,
      speed: e.gaitSpeed,
      drive: e.drive,
      bank: e.bank,
      turn: e.turn,
      pivot: e.pivot,
      side: e.side,
      forward: e.forward,
      phase: e.phase,
      kick: e.kick,
      aim: e.charge || gunRocket || passingShot ? 1 : e.raised,
      hurt: e.flash * 4,
      crouch: e.crouch,
      sprint: e.sprint,
      air: e.air,
      jet: e.jetTime / 0.32,
      land,
      toss: e.brute || gunRocket ? 0 : e.toss,
      roll,
      climb,
      pistol: e.pistol ? 1 : 0,
      reload: e.reload ? 1 - e.reload / 0.96 : 0,
    }
    if (e.brute && e.toss) {
      pose.rocket = e.toss
      pose.rocketTarget = e.solution.impact
    }
    if (e.signalling) Object.assign(pose, commanderPose(g.time - e.signalAt))
    e.pose(pose)
    if (gunRocket || (canFire && (passingShot || ((e.charge || e.raised > 0.65) && e.kick < 0.065))))
      sight(e, aim, dist, pose)
    updateShadow(e)
    const head = e.skin.skeleton.getBoneByName('head').getWorldPosition(V())
    e.clear = clearLine(head, cam.position)
    if (e.charge) {
      e.muzzle.getWorldPosition(e.light.position)
      const energy = 1 - e.cd / delay
      const glare = kit?.primary.kind === 'sniper' ? 1.65 : 1
      e.light.scale.set((0.31 + 0.81 * energy) * glare, (0.135 + 0.112 * energy) * glare, 1)
    }
    if (e.boots) e.combatFx(e.jetTrail ? exhaust(e.jetTime / 0.32, e.jetApex - p.y) : 0, g.time)
    if (kit?.primary.kind === 'sniper') {
      const linedUp = e.charge && clearLine(torso, e.light.position) && clearLine(e.light.position, target)
      e.combatFx(linedUp ? 1 - e.cd / delay : 0, target)
    }
    if (e.command) {
      // An interrupted warning never carries through a wall. A fresh
      // sightline must pay the full charge time before another release.
      if (
        e.intent.fireAt !== null &&
        !e.round &&
        !due(e) &&
        (!canFire || !clearLine(torso, e.light.position) || !clearLine(e.light.position, target))
      ) {
        e.charge = e.light.visible = false
        e.boreBlocked = g.time + 0.24
      }
      e.combatFx(e.charge ? 1 - e.cd / delay : 0)
    }
    if (kit) return volley(e, torso, target, canFire)
    if (e.cd <= 0) {
      const muzzle = e.light.position
      if (clearLine(torso, muzzle) && clearLine(muzzle, target)) {
        bolt(e, target)
        e.kick = 1
        e.shotAt = g.time
        // Sidearm skirmishers close in and tap off lighter, faster shots.
        // Every round requires a fresh track and its own muzzle warning.
        if (e.pistol) {
          e.cd = 1.13 + random() * 0.46
          if (!--e.magazine) {
            e.reload = 0.96
            e.cd = 1.96
            e.coverUntil = g.time + 1.05
            cue(e, 'reload')
          }
        } else {
          // A second drone adds pressure late on. Preserve the longer
          // rifle cadence so the pistol flanker still feels distinct.
          const tier = g.tier ?? g.wave
          e.cd = 2.58 + random() * 0.96 - min(tier, 3) * 0.31 - max(0, tier - 3) * 0.12
        }
        if (e.post && random() < 0.62) e.coverUntil = g.time + 0.64 + random() * 0.83
      } else {
        e.cd = 0.54
        e.until = 0
      }
    }
  }
  return { squad, update, arena, dispose: support?.dispose }
}
