import { Vector3 } from 'three'
import { distance, toward } from './routes.js'
import { waterAt } from './ground.js'
const { min, max, abs, sin, cos } = Math
const V = (...a) => new Vector3(...a),
  up = (p, h) => p.clone().add(V(0, h, 0))
const roles = ['assault', 'flanker', 'marksman', 'support', 'scout', 'assault', 'flanker']

// Sightings are shared at intervals. Occluded players leave a last-known
// position, not a live target. A noisy sprint or nearby gunshot gives a clue.
export function formSquad(g, foes, player, eq, arena, clear) {
  const { random } = Math
  const pp = player.root.position
  const contact = pp.clone(),
    velocity = V()
  let sweepAt = g.time + 7
  const squad = {
    contact,
    velocity,
    seen: g.time,
    nextScan: 0,
    grenadeAt: max(g.nextGrenade || 0, g.time + 3.4 + random() * 1.9),
    assistAt: 0,
  }
  foes.forEach((e, i) => {
    const kit = e.loadout,
      pos = e.root.position
    const role = kit
      ? kit.primary.sustained
        ? 'support'
        : kit.primary.kind === 'sniper'
          ? 'marksman'
          : 'flanker'
      : e.drone
        ? 'interceptor'
        : e.pistol
          ? 'flanker'
          : roles[i % roles.length]
    const lane = pos.x > pp.x ? 1 : -1
    const range = kit
      ? { support: 14, marksman: 28, flanker: 8 }[role]
      : { assault: 5.4, flanker: 9, marksman: 15.7, support: 12, scout: 7.2, interceptor: 9 }[role]
    if (kit?.profile.burst) e.passAt = g.time + 0.52
    Object.assign(e, {
      role,
      lane,
      preferred: range + random() * 2 - 1,
      task: 'deploy',
      goal: pos.clone(),
      route: [],
      until: g.time + 0.08 * i,
      post: 0,
      since: g.time,
      needsHelp: 0,
      lastIntel: g.time,
      canSee: false,
      stalled: 0,
      edge: null,
      ascent: null,
      assisting: null,
      dodgeAt: g.time + 1.8 + random() * 2,
      rollAt: g.time + 3 + random() * 8,
      evadeAt: 0,
      grenades: e.drone ? 0 : 1,
      grenadeCheck: g.time + 2.9 + random() * 2,
      rethink: 0,
      recover: 0,
      coverUntil: 0,
      shootFrom: 0,
      perchAt: 0,
      shotAt: -10,
      duckAt: 0,
      advance: 0,
      moveOrder: 0,
      dodgeReason: null,
      pressureUntil: 0,
    })
  })
  function scan() {
    if (g.time < squad.nextScan) return
    squad.nextScan = g.time + 0.12
    let sight = false,
      noise = false
    const target = up(pp, 1.24 - g.crouch * 0.52 - 0.53 * g.rollWeight)
    for (const e of foes)
      if (e.life > 0) {
        const p = e.root.position,
          d = distance(p, pp)
        const eye = (1.58 - 0.53 * e.crouch - 0.6 * e.rollWeight) * (e.loadout ? e.root.scale.y / 1.06 : 1)
        const visible = d < 52 && clear(up(p, e.drone ? 1.15 * e.root.scale.y : eye), target)
        e.canSee = visible
        if (visible) {
          e.lastIntel = g.time
          sight = true
        }
        if ((g.hold && d < 21) || (g.sprinting && d < 10) || d < 3.2 || (g.jetTime && d < 14)) noise = true
      }
    if (sight || noise) {
      contact.copy(pp)
      velocity.copy(g.velocity)
      if (!sight) {
        velocity.set(0, 0, 0)
        contact.x = Math.round(contact.x * 2) / 2
        contact.z = Math.round(contact.z * 2) / 2
      }
      squad.seen = g.time
      sweepAt = g.time + 6 + random() * 2
    } else if (g.time > sweepAt) {
      // Once a full sweep has failed, relay a coarse sector rather than
      // stalling at the last corner forever. No shooting through cover.
      const hull = arena.wreckRoute(pp)
      if (hull) {
        // Report a deck rather than snapping a hidden target to the
        // water beneath it, where no pursuit could gain elevation.
        const deck = hull.reduce((a, b) => (abs(a.top.y - pp.y) < abs(b.top.y - pp.y) ? a : b))
        contact.copy(deck.top)
      } else contact.copy(arena.project(V(roundToSector(pp.x), pp.y, roundToSector(pp.z))))
      velocity.setScalar(0)
      sweepAt = g.time + 5.5 + random() * 2
    }
  }
  function roundToSector(n) {
    return Math.round(n / 5) * 5
  }
  function send(e, task, point, seconds, edge = null) {
    const p = e.root.position
    e.task = task
    e.since = g.time
    e.until = g.time + seconds
    e.edge = edge
    e.stalled = 0
    e.post = 0
    e.moveOrder++
    e.goal = point.clone()
    e.boarding = null
    e.route = task === 'hold' ? [] : edge?.approach?.slice() || arena.path(p, point)
    e.checkRoute = g.time + 0.15
    e.targetAtOrder = contact.clone()
    e.assisting = null
    e.advance = g.time + 0.65 + random() * 1.42
    if (task === 'sneak') e.shootFrom = g.time + 1.2 + random() * 1.2
    else e.shootFrom = 0
    if (task === 'withdraw') e.recover = g.time + 3.4
    if (task === 'climb') e.perchAt = g.time + (e.boots ? 7 + random() * 2 : 9 + random() * 5)
  }
  function reserved(e, q) {
    let penalty = 0
    for (const a of foes) {
      if (a === e || a.life <= 0) continue
      penalty += max(0, 3.65 - distance(q, a.goal)) * 1.12 + max(0, 2.1 - distance(q, a.root.position)) * 1.45
    }
    return penalty
  }
  // Spread Vandal away from the pack's existing firing line. The largest
  // gain comes from crossing to the side of a teammate pinning Rose.
  function crossfire(e, q) {
    const approach = toward(contact, q)
    let value = 0
    for (const a of foes) {
      if (a === e || a.life <= 0 || a.drone || !a.canSee) continue
      const separation = 1 - approach.dot(toward(contact, a.root.position))
      const weight = a.task === 'suppress' ? 4.4 : 2.6
      value = max(value, weight * min(1.3, separation))
    }
    return value
  }
  // Vandal cuts across the sightline, then carries on past the target.
  // Pick a straight, connected lane once per burst. Never bend it around a
  // moving target or send him over a lip to complete a pass.
  function driveBy(e) {
    const p = e.root.position,
      d = distance(p, contact)
    const { burst, withdraw, engage, baseSpeed } = e.loadout.profile
    if (d < withdraw + 0.2 || d > engage || abs(contact.y - p.y) > 3.3 || e.attackTurret || !e.canSee)
      return false
    const out = toward(contact, p),
      side = V(out.z, 0, -out.x)
    const eye = up(contact, 1.23 - 0.52 * g.crouch - 0.5 * g.rollWeight)
    const center = contact.clone().setY(p.y).addScaledVector(velocity.clone().setY(0).clampLength(0, 3), 0.47)
    const dry = (q) => q && waterAt(q.x, q.z) <= q.y + 0.03
    let best = -Infinity,
      goal,
      lane
    for (const sign of [e.lane, -e.lane]) {
      // A long crossing takes priority. Shorter tangents are useful in
      // courtyards and on the bridge where the opposite side is blocked.
      for (const [across, ahead] of [
        [7.8, -2.4],
        [6.8, -1.6],
        [5.2, 1],
        [5.6, 0.73 * d],
        [4.2, d - 0.8],
      ]) {
        const q = arena.onFloor(
          center
            .clone()
            .addScaledVector(side, sign * across)
            .addScaledVector(out, ahead),
        )
        if (!dry(q) || !arena.line(p, q)) continue
        const dir = toward(p, q),
          length = distance(p, q)
        const lateral = dir.dot(side) * sign
        if (length < 3.9 || lateral < 0.37) continue
        const nearest = p.clone().addScaledVector(dir, min(length, max(0, dir.dot(contact.clone().sub(p)))))
        if (distance(nearest, contact) < withdraw - 0.22) continue
        const firing = arena.onFloor(p.clone().addScaledVector(dir, 2.2))
        if (
          !dry(firing) ||
          !dry(arena.onFloor(p.clone().lerp(q, 0.6))) ||
          distance(firing, contact) > engage ||
          !clear(up(firing, 1.06), eye)
        )
          continue
        const score =
          across -
          0.5 * ahead +
          2 * lateral -
          reserved(e, q) -
          reserved(e, firing) * 0.6 +
          crossfire(e, q) +
          (sign === e.lane ? 0.9 : 0)
        if (score > best) {
          best = score
          goal = q
          lane = sign
        }
      }
    }
    if (!goal) return false
    send(e, 'driveBy', goal, distance(p, goal) / baseSpeed + 0.25)
    e.coverUntil = 0
    const between = ([a, b]) => a + (b - a) * random()
    e.passSprint = g.time + between(burst.duration)
    e.passAt = e.passSprint + between(burst.gap)
    // Let him settle and return fire after a passing boost before
    // committing to another takeoff.
    e.perchAt = max(e.perchAt, e.passSprint + 2.2)
    e.lane = -lane
    return true
  }
  // Grudge braces when defending a short lane. On a long sightline,
  // advance a few steps only if he can keep the gun on the same opening.
  function suppress(e) {
    const p = e.root.position,
      d = distance(p, e.pin)
    let goal = p
    if (d > 15) {
      const q = arena.onFloor(p.clone().addScaledVector(toward(p, e.pin), min(4.2, d - 14)))
      if (
        q &&
        abs(q.y - p.y) < 1 &&
        arena.line(p, q) &&
        waterAt(q.x, q.z) <= q.y + 0.03 &&
        reserved(e, q) < 1.3 &&
        clear(up(q, 1.56), e.pin)
      )
        goal = q
    }
    send(e, 'suppress', goal, e.loadout.primary.duration)
    if (goal === p) e.route = []
    e.coverUntil = 0
  }
  function perch(e) {
    const p = e.root.position,
      want = e.role === 'marksman'
    const skirmish = e.loadout?.profile.burst,
      reach = want ? 11.5 : skirmish ? 8.5 : 6.3
    const start = arena.project(p)
    let candidate,
      high = -Infinity
    for (const edge of arena.local(p, reach, 'edges')) {
      const { entry, top, b } = edge
      const trip = distance(p, entry),
        range = distance(top, contact)
      if (
        trip > reach ||
        range < (skirmish ? 3.8 : 4.5) ||
        range > (e.loadout?.profile.engage ?? 23) ||
        !arena.line(start, entry)
      )
        continue
      if (
        foes.some(
          (a) =>
            a !== e &&
            a.life > 0 &&
            (a.edge?.b === b ||
              a.ascent?.b === b ||
              (abs(a.root.position.y - top.y) < 0.8 && distance(top, a.root.position) < 2.3)),
        )
      )
        continue
      if (!clear(up(top, skirmish ? 1.03 : 1.37), up(contact, 1.12))) continue
      const score =
        1.48 * (b.h - entry.y) -
        0.6 * trip -
        0.37 * abs(range - e.preferred) -
        reserved(e, entry) +
        (skirmish ? crossfire(e, top) - reserved(e, top) : 0) +
        random()
      if (score > high) {
        high = score
        candidate = edge
      }
    }
    if (!candidate) return false
    // Decide once for the whole lane, regardless of the number of props.
    // If Vandal stays low, commit to ground flanks for several bursts.
    if (skirmish && random() >= (e.canSee ? 0.35 : 0.5)) {
      e.perchAt = g.time + 5 + random() * 2
      return false
    }
    send(e, 'climb', candidate.entry, 2.3 + distance(p, candidate.entry) / 2.5, candidate)
    return true
  }
  function station(e, task, friend = null) {
    const p = e.root.position,
      dist = distance(p, contact),
      direction = toward(contact, p)
    if (!direction.lengthSq()) direction.z = 1
    const flank = task === 'flank' || task === 'sneak',
      retreat = task === 'withdraw'
    const desired = retreat ? min(18, dist + 5.6) : e.preferred
    const eye = up(contact, 1.16)
    const age = g.time - squad.seen
    let best = -Infinity,
      goal
    function score(q, cover = false) {
      if (!q) return
      const trip = distance(p, q),
        range = distance(q, contact)
      if (trip < (task === 'hold' ? 0.25 : 1.4) || trip > (flank ? 14 : retreat ? 9 : 11.7) || range < 2.8)
        return
      if (retreat && range < dist + 1.2 && trip < 4) return
      const cross = (q.x - contact.x) * direction.z - (q.z - contact.z) * direction.x
      const open = clear(up(q, 1.43), eye)
      const safe = cover && !clear(up(q, 0.79), eye)
      const direct = arena.line(p, q)
      let value =
        -0.58 * abs(range - desired) - 0.235 * trip + random() * 1.67 - reserved(e, q) - (direct ? 0 : 1.7)
      if (flank) {
        value += min(7, max(-3, cross * e.lane)) * 0.78
        if (e.loadout?.profile.burst) value += crossfire(e, q)
      }
      if (e.loadout?.primary.kind === 'sniper' && !friend) {
        // Give the rifle a clear lane from a low position when possible.
        // A corner that blocks the standing shot is only a last resort.
        value += !open ? -4 : clear(up(q, 0.82), eye) ? 5.8 : 2.6
      } else if (task === 'sneak') value += !open ? 2.7 : safe ? 1.76 : 0
      else if (retreat) value += !open ? 4 : safe ? 2.94 : 0
      else value += open ? (safe ? 4.15 : 2.3) : age > 1.34 ? -2 : -0.7
      if (cover) value += 0.37
      if (open && q.y > p.y) value += min(2, q.y - p.y) * (e.role === 'marksman' ? 1.1 : 0.36)
      if (!direct && abs(q.y - p.y) > max(1.1, 0.53 * trip)) value -= 6
      if (task === 'press' || task === 'search') value += min(6, dist - range) * 0.76
      if (task === 'shift') value += min(4, abs(cross)) * 0.82
      if (friend) {
        const gap = distance(q, friend.root.position)
        value -= 1.33 * abs(gap - 3.7)
        if (gap < 2) return
      }
      if (value > best) {
        best = value
        goal = q
      }
    }
    for (const { p: q } of arena.local(p, 14, 'sides')) score(q, true)
    for (const q of arena.local(p, 14, 'nodes')) score(q, true)
    // Open sand and terraced approaches offer fewer corners to hide behind.
    for (const a of [-1.32, -0.88, -0.51, -0.24, 0, 0.24, 0.51, 0.88, 1.32]) {
      for (const r of [desired, max(3, dist + (retreat ? 5 : -5)), dist]) {
        const angle = a + random() * 0.15 - 0.075
        score(
          arena.onFloor(
            V(
              contact.x + (direction.x * cos(angle) + direction.z * sin(angle)) * r,
              p.y,
              contact.z + (direction.z * cos(angle) - direction.x * sin(angle)) * r,
            ),
          ),
        )
      }
    }
    if (!goal) goal = arena.project(contact.clone().addScaledVector(direction, 3.9))
    const length = distance(p, goal)
    send(e, task, goal, min(6.6, 1.45 + random() * 1.1 + length / (task === 'sneak' ? 1.65 : 3.35)))
    if (friend) {
      e.assisting = friend
      squad.assistAt = g.time + 2.65
    }
  }
  function board(e, segments, index = 0) {
    const edge = segments[index]
    send(e, 'climb', edge.entry, 6 + distance(e.root.position, edge.entry) / 2.5, edge)
    e.boarding = { segments, index }
  }
  function hold(e, seconds) {
    // The climb controller reports a successful landing by requesting
    // a hold. Continue up only while the contact is still on that hull.
    if (e.boarding && e.task === 'climb') {
      const { segments, index } = e.boarding,
        next = segments[index + 1]
      if (
        next &&
        arena.wreckRoute(contact) === segments &&
        distance(contact, next.top) > 1.25 &&
        (e.root.position.y < contact.y - 0.38 || !e.canSee)
      ) {
        board(e, segments, index + 1)
        return
      }
    }
    send(e, 'hold', e.root.position, seconds)
    e.post = g.time
    e.route = []
    // Each sentry chooses its own rhythm for ducking between shots.
    if (e.cd > 0.97 && random() < 0.58) e.coverUntil = g.time + 0.47 + random() * 0.77
  }
  // A unit that reached the protected side of a crate can step out to
  // take a shot, then slip back to the same corner before moving on.
  function peek(e) {
    const p = e.root.position
    let choice,
      cost = Infinity
    for (const q of arena.local(p, 3.15, 'nodes')) {
      const d = distance(p, q)
      if (d < 0.72 || d > 3.15 || !arena.line(p, q) || !clear(up(q, 1.41), up(contact, 1.16))) continue
      const risk = d + reserved(e, q)
      if (risk < cost) {
        choice = q
        cost = risk
      }
    }
    if (!choice) return false
    e.refuge = p.clone()
    send(e, 'peek', choice, 2.32)
    return true
  }
  function plan(e) {
    const p = e.root.position,
      d = distance(p, contact),
      solo = foes.every((a) => a === e || a.life <= 0)
    const marksman = e.role === 'marksman',
      far = d > e.preferred + 3.2
    const harassed = e.pressureUntil > g.time
    const separated = abs(p.y - contact.y) > 2.25 && !e.canSee
    // Grudge can board a wreck when the hull blocks his fire, but has
    // little reason to follow Rose onto it while his gun has an angle.
    const heavy = e.loadout?.primary.sustained
    if (d < 28 && p.y < -2.8 && g.time >= e.perchAt && (!heavy || (!e.canSee && g.time - e.lastIntel > 2))) {
      const segments = arena.wreckRoute(contact)
      if (segments && !foes.some((a) => a !== e && a.life > 0 && a.boarding?.segments === segments)) {
        board(e, segments)
        return
      }
    }
    // Commit to the actual corridor when the contact is across the valley
    // or below a bridge. Chasing the closest x,z point can trap a sentry
    // directly above its target, with no route down to the ditch.
    if (separated || d > 22 || (!e.canSee && d > 11.5)) {
      const stale = g.time - squad.seen > 1.95
      const goal = contact.clone()
      const flank = e.role === 'flanker' && !separated
      if (!separated) {
        const dir = toward(p, contact)
        const side = flank ? 4.8 * e.lane : e.lane * (1.14 + random())
        goal.x += side * dir.z
        goal.z -= side * dir.x
        goal.addScaledVector(dir, -(stale ? 1.2 : 2.3))
      }
      send(
        e,
        stale ? 'search' : flank ? 'flank' : 'press',
        arena.project(goal),
        (d > 48 ? 5.8 : 3.4) + random() * 1.2,
      )
      return
    }
    if (p.y > arena.deckHeight(p) + 0.59) {
      if (e.task === 'climb' || (e.canSee && e.task !== 'hold' && !harassed)) {
        hold(e, 3.12 + random() * 2.43)
        return
      }
      station(e, harassed ? 'withdraw' : far ? 'press' : 'shift')
      return
    }
    if ((harassed || (d < 3.25 && e.canSee)) && e.recover < g.time) {
      station(e, 'withdraw')
      return
    }
    if (squad.assistAt <= g.time && !solo) {
      const friend = foes.find(
        (a) =>
          a !== e &&
          a.life > 0 &&
          a.needsHelp > g.time &&
          distance(a.root.position, p) > 4.1 &&
          distance(a.root.position, p) < 16 &&
          !foes.some((b) => b.life > 0 && b.assisting === a),
      )
      if (friend) {
        station(e, 'reinforce', friend)
        return
      }
    }
    if (e.task === 'peek' && e.refuge && e.shotAt > e.since) {
      send(e, 'duck', e.refuge, 1.52)
      e.coverUntil = g.time + 1.23
      return
    }
    if (e.post && !e.canSee && e.task !== 'duck' && e.task !== 'peek' && g.time - squad.seen < 3.2 && peek(e))
      return
    if (g.time - squad.seen > 1.95 && !e.canSee) {
      // Sweep the last sighting, then fan out to nearby sightlines.
      const sweep = V((random() - 0.5) * 9, 0, (random() - 0.5) * 9)
      if (d < 5 && g.time - squad.seen > 4) sweep.multiplyScalar(2.7)
      send(e, 'search', arena.project(contact.clone().add(sweep)), 2.85 + random() * 1.25)
      return
    }
    const chance = marksman ? 0.51 : heavy ? (e.canSee ? 0 : 0.02) : 0.145
    if (
      !e.boots &&
      g.time >= e.perchAt &&
      d > 6 &&
      ((marksman && e.task === 'deploy') || random() < chance) &&
      perch(e)
    )
      return
    if (e.task === 'deploy') {
      if (e.role === 'flanker') {
        station(e, 'flank')
        return
      }
      if (e.role === 'scout') {
        station(e, 'sneak')
        return
      }
      if (e.role === 'support' && e.canSee && !far) {
        hold(e, 2.7)
        return
      }
    }
    const arrived = e.post > 0 && e.task !== 'hold'
    if (arrived && e.canSee && abs(d - e.preferred) < 5 && random() < 0.69) {
      hold(e, 1.25 + random() * 1.6)
      return
    }
    if (far || (solo && !e.canSee)) {
      station(e, 'press')
      return
    }
    if (d < e.preferred - 4 && e.task !== 'withdraw') {
      station(e, 'withdraw')
      return
    }
    if (!e.canSee && e.task === 'sneak') {
      station(e, 'shift')
      return
    }
    const r = random()
    if (e.role === 'scout' && !solo && r < 0.46 && e.task !== 'sneak') {
      station(e, 'sneak')
      return
    }
    if (e.task !== 'flank' && (r < (e.role === 'flanker' ? 0.56 : 0.24) || !e.canSee)) {
      if (random() < 0.31) e.lane *= -1
      station(e, 'flank')
      return
    }
    if (e.canSee && e.task !== 'hold' && r > 0.62) {
      hold(e, 1.27 + random() * 1.64)
      return
    }
    station(e, 'shift')
  }
  function planIfNeeded(e) {
    if (e.roll || !e.grounded || e.ascent || e.toss) return
    // The role planner chooses when to settle or leave. Keep the squad's
    // pathfinding and its commitments to a ledge or an explosive dodge.
    if (e.intent && !(e.task === 'escape' && g.time < e.until) && !(e.task === 'climb' && g.time < e.until)) {
      const order = e.intent.order
      if (e.loadout.primary.sustained && e.intent.fireAt !== null && e.pin) {
        if (e.task !== 'suppress') suppress(e)
        return
      }
      if (e.loadout.profile.burst) {
        if (e.task === 'driveBy') {
          if (g.time < e.until && e.route.length && e.stalled < 0.24 && order !== 'withdraw') return
          e.until = 0
        }
        if (e.intent.fireAt === g.time && g.time >= e.passAt && driveBy(e)) return
        // Take a flanking perch on the approach or between bursts. Leave
        // the first clear shot and any committed crossing uninterrupted.
        if (
          g.time >= e.perchAt &&
          e.intent.fireAt === null &&
          order !== 'withdraw' &&
          (order !== 'hold' || e.shotAt >= 0) &&
          !e.attackTurret &&
          g.time - squad.seen < 2 &&
          distance(e.root.position, contact) < 21 &&
          arena.free(e.root.position)
        ) {
          e.perchAt = g.time + 2
          if (perch(e)) return
        }
        if (order === 'advance' && distance(e.root.position, contact) < 19) {
          if (e.task !== 'flank' || g.time >= e.until || e.stalled > 0.5) station(e, 'flank')
          return
        }
        if (order === 'relocate') {
          if (e.task !== 'flank' || g.time >= e.until) station(e, 'flank')
          return
        }
      }
      if (order === 'hold') {
        if (e.task !== 'hold') hold(e, e.loadout.profile.hold[1])
        return
      }
      if (order === 'withdraw' && e.task !== 'withdraw') {
        station(e, 'withdraw')
        return
      }
      if (order === 'relocate' && e.task !== 'shift') {
        station(e, 'shift')
        return
      }
      if (e.task === 'hold') e.until = 0
    }
    if (e.task === 'peek' && e.shotAt > e.since) e.until = min(e.until, e.shotAt + 0.14)
    const distant = distance(contact, e.root.position) > 48
    const shift =
      e.targetAtOrder &&
      (distance(contact, e.targetAtOrder) > (distant ? 11 : 5.2) ||
        abs(contact.y - e.targetAtOrder.y) > (distant ? 6 : 3))
    const lost = e.task === 'hold' && g.time - e.lastIntel > 1.65
    if (e.stalled > 0.5 && e.route.length) {
      const p = e.root.position
      // Recompute once after contact. If a teammate or corner blocks
      // the same line again, step sideways into a connected lane before
      // resuming pursuit instead of repeating the identical first edge.
      if (e.rethink > g.time && e.task !== 'escape') {
        const origin = arena.project(p),
          dir = toward(p, e.route[0])
        if (dir.lengthSq() < 0.01) dir.copy(toward(p, contact))
        const side = V(dir.z, 0, -dir.x)
        let choice,
          highest = -Infinity
        for (const sign of [e.lane, -e.lane, 0]) {
          const point = origin
            .clone()
            .addScaledVector(side, sign * 1.7)
            .addScaledVector(dir, sign ? -0.38 : -1.35)
          const q = arena.onFloor(point)
          if (!q || distance(q, p) < 0.95 || !arena.line(origin, q)) continue
          const value = distance(q, p) - reserved(e, q)
          if (value > highest) {
            highest = value
            choice = q
          }
        }
        if (choice) {
          send(e, 'shift', choice, 0.93)
          e.rethink = 0
          return
        }
        e.until = 0
      }
      e.stalled = 0
      e.route = arena.path(p, e.goal)
      e.rethink = g.time + 1.7
    }
    if (
      g.time >= e.until ||
      (lost && g.time - e.since > 0.82) ||
      (shift && g.time - e.since > 1.1 && e.task !== 'climb') ||
      (e.task === 'reinforce' && e.assisting?.life <= 0)
    )
      plan(e)
  }
  function grenade(e) {
    if (e.intent?.fireAt != null || (e.sprinting && e.loadout) || e.task === 'driveBy') return false
    if (
      !e.grenades ||
      e.reload > 0 ||
      (e.task === 'withdraw' && g.time < e.since + 0.65) ||
      e.cd < 0.48 ||
      g.time < squad.grenadeAt ||
      g.time < e.grenadeCheck ||
      e.task === 'escape' ||
      e.task === 'climb' ||
      g.time - e.shotAt < 0.42
    )
      return false
    e.grenadeCheck = g.time + 0.78 + random() * 0.79
    const d = distance(e.root.position, contact)
    if (d < 5 || d > 19.5 || g.time - squad.seen > 1.72 || g.time < e.shootFrom) return false
    const chance = (g.crouch > 0.5 || !e.canSee ? 0.54 : 0.35) * (e.role === 'support' ? 1.25 : 1)
    if (random() > chance) return false
    const aim = contact.clone().addScaledVector(velocity, min(0.62, 1.85 / max(0.1, velocity.length())))
    const sol = eq.aimGrenade(e, aim)
    if (!sol || foes.some((a) => a.life > 0 && distance(a.root.position, sol.impact) < 4.08)) return false
    const delta = sol.yaw - e.heading
    if (abs(Math.atan2(sin(delta), cos(delta))) > 0.19) return false
    if (!eq.throwEnemy(e, sol)) return false
    e.grenades--
    e.solution = sol
    e.cd = max(e.cd, 1.53)
    e.walk.set(0, 0, 0)
    e.coverUntil = 0
    e.until = g.time + 0.89
    g.nextGrenade = squad.grenadeAt = g.time + 6.25 + random() * 3.3
    return true
  }
  function hit(e) {
    e.pressureUntil = g.time + 1.28
    e.needsHelp = g.time + 3.8
    if (e.recover <= g.time && e.task !== 'escape') e.until = min(e.until, g.time + 0.12 + random() * 0.18)
    e.coverUntil = g.time + 0.49 + random() * 0.44
    if (squad.assistAt > g.time) return
    const partner = foes
      .filter(
        (a) =>
          a !== e &&
          a.life > 0 &&
          a.task !== 'escape' &&
          a.task !== 'climb' &&
          distance(a.root.position, e.root.position) > 4.1 &&
          distance(a.root.position, e.root.position) < 16,
      )
      .sort(
        (a, b) =>
          (a.role === 'support' ? 0 : 1) - (b.role === 'support' ? 0 : 1) ||
          distance(a.root.position, e.root.position) - distance(b.root.position, e.root.position),
      )[0]
    if (partner) partner.until = min(partner.until, g.time + 0.28 + random() * 0.32)
  }
  return Object.assign(squad, { scan, planIfNeeded, send, hit, grenade, hold, perch })
}
