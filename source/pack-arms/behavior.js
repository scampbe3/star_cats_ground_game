// One instance per robot. Positions, navigation, sight tests and damage
// belong to the host. Inputs are absolute simulation seconds and metres.
// The default speed is the reference gait in Relay's animation lab. Pass
// the squad's current normal pace to keep wave modifiers proportional.
export function createTactics({ profile: p, primary }, random = Math.random) {
  const between = ([lo, hi]) => lo + (hi - lo) * random()
  let postUntil = 0,
    relocateUntil = 0,
    low = false,
    shootAt = 0,
    fireAt = null
  let sprintUntil = 0,
    burstAt = null,
    retreatUntil = 0
  const deliberate = primary.kind === 'sniper' || primary.kind === 'chargedBolt'
  return function step(
    now,
    {
      distance,
      visible,
      lowVisible = visible,
      canMove = true,
      canFire = true,
      normalPace = 2.6,
      ascending = false,
    },
  ) {
    const inRange = visible && distance <= Math.min(primary.range, p.engage)
    // Inside his preferred range Morrow used to retreat indefinitely.
    // Take the shot, then use the bolt cycle to make space for the next.
    if (fireAt !== null && now >= fireAt + primary.duration) {
      fireAt = null
      if (deliberate) retreatUntil = shootAt - 0.25
    }
    const pushed = visible && distance < p.withdraw && canMove && (!deliberate || now < retreatUntil)
    // The new firing position only starts when the boots land. Preserve
    // the weapon cycle while moving onto it.
    if (ascending) relocateUntil = 0
    const hold = !ascending && inRange && !pushed && (!canMove || now >= relocateUntil)
    // Losing a sightline before the trigger breaks still requires the
    // entire warning again. Only a released round costs a full cycle.
    if (
      deliberate &&
      fireAt !== null &&
      now - fireAt < primary.times[0] &&
      (!hold || !canFire || (low && !lowVisible))
    )
      shootAt = now + 0.18

    if (!hold) {
      postUntil = 0
      low = false
      fireAt = null
    } else {
      if (!postUntil) {
        // Roll each time a firing position is occupied, never every frame.
        low = lowVisible && random() < p.crouchChance
        postUntil = now + between(p.hold)
        shootAt = Math.max(shootAt, now + 0.32)
      }
      if (low && !lowVisible) {
        low = false
        fireAt = null
        shootAt = Math.max(shootAt, now + 0.32)
      }
      if (!canFire) fireAt = null
      if (canMove && now >= postUntil && fireAt === null) {
        postUntil = 0
        low = false
        relocateUntil = now + between([0.9, 1.6])
      } else if (canFire && fireAt === null && now >= shootAt) {
        fireAt = now
        shootAt = now + between(p.shotInterval)
      }
    }
    const order = postUntil
      ? 'hold'
      : !canMove
        ? 'ready'
        : pushed
          ? 'withdraw'
          : now < relocateUntil
            ? 'relocate'
            : visible
              ? 'advance'
              : 'seek'
    const moving = canMove && !postUntil
    // Sprint only along an open route. An interrupted burst still costs
    // its cooldown. A long stationary hold never banks multiple bursts.
    if (!moving) sprintUntil = 0
    else if (p.burst) {
      if (burstAt === null) burstAt = now + between(p.burst.first)
      if (now >= burstAt) {
        sprintUntil = now + between(p.burst.duration)
        burstAt = sprintUntil + between(p.burst.gap)
      }
    }
    const sprint = moving && now < sprintUntil
    const speed = !moving ? 0 : sprint ? p.sprintSpeed : p.baseSpeed * (normalPace / 2.6)
    return { order, speed, sprint, crouch: low, aim: !!postUntil, fireAt }
  }
}

// Use the planner itself for a repeatable, seekable example. Each robot
// approaches a sightline, engages from its preferred distance and resets.
// Capture decisions and muzzle times only, independent of export frame rate.
export function fieldDrill(loadout) {
  const { profile, primary } = loadout
  const plan = createTactics(loadout, () => 0.5)
  const steps = [],
    times = []
  const ready = { order: 'ready', speed: 0, sprint: false, crouch: false, aim: false }
  const record = (at, state) => {
    const prior = steps.at(-1)
    if (!prior || Object.keys(ready).some((key) => state[key] !== prior[key])) steps.push({ at, ...state })
  }
  record(0, ready)
  const approach = profile.burst ? 4.4 : 2.2
  const count = primary.kind === 'sniper' ? 3 : 1
  let volleys = 0,
    end = Infinity
  for (let frame = 0; frame < 60 * 24; frame++) {
    const t = frame / 60
    if (t >= end) break
    const { fireAt, ...state } = plan(t, {
      visible: true,
      distance: profile.engage + Math.max(0, approach - t) * profile.baseSpeed,
    })
    record(t, state)
    if (fireAt === t) {
      times.push(...primary.times.map((dt) => +(dt + t).toFixed(6)))
      if (++volleys === count) end = t + primary.duration
    }
  }
  if (!Number.isFinite(end)) throw Error('No firing position in ' + loadout.name + ' drill')
  record(end, ready)
  const name = profile.burst ? 'Sprint burst' : primary.kind === 'sniper' ? 'Overwatch' : 'Slow advance'
  return { ...primary, name, clip: 'Field drill', duration: +(end + 0.6).toFixed(4), times, steps }
}

// Ease between commands with an exact integral for the distance covered.
// This keeps the moving floor and exported poses synced even on a seek.
export function drillAt({ steps }, t) {
  let prev = steps[0],
    meters = 0
  const out = { order: prev.order, speed: 0, move: 0, sprint: 0, crouch: 0, aim: 0 }
  for (let i = 1; i < steps.length && steps[i].at <= t; i++) {
    const next = steps[i],
      span = Math.min(0.28, steps[i + 1] ? steps[i + 1].at - next.at : Infinity)
    const dt = t - next.at,
      u = Math.min(1, dt / span),
      weight = u * u * (3 - 2 * u)
    const mix = (a, b) => (1 - weight) * a + weight * b
    meters += (next.speed - prev.speed) * (span * u ** 3 * (1 - 0.5 * u) + Math.max(0, dt - span))
    out.order = next.order
    out.move = mix(!!prev.speed, !!next.speed)
    for (const k of ['speed', 'sprint', 'crouch', 'aim']) out[k] = mix(prev[k], next[k])
    prev = next
  }
  return { ...out, meters }
}
