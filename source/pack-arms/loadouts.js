import profiles from './profiles.json'
import { fieldDrill } from './behavior.js'
// One clock for animation, GLB event data and the standalone viewer. All
// distances are metres. The viewer uses the wave-three enemy bolt speed.
const volley = (count, delay, interval) =>
  Array.from({ length: count }, (_, i) => +(delay + i * interval).toFixed(6))
const pulse = { clip: 'Fire', kind: 'bolt', flash: 'flash', flashTime: 0.07, speed: 41, length: 2, range: 64 }
const grenade = {
  name: 'Grenade',
  clip: 'Throw',
  socket: 'GrenadeGrip',
  kind: 'grenade',
  times: [0.5],
  duration: 0.82,
  speed: 15.75,
  pitch: 0.3,
  gravity: 17.8,
  bounce: 0.425,
  maxBounces: 2,
  fuseAfterContact: 1,
  waterDelay: 0.06,
  blastRadius: 4.3,
  power: 55,
}
export const loadouts = [
  {
    name: 'Grudge',
    primary: {
      ...pulse,
      name: 'Chaingun',
      socket: 'Muzzle',
      times: volley(78, 0.45, 0.075),
      duration: 6.75,
      sustained: true,
    },
    secondary: {
      name: 'Minirocket',
      clip: 'Minirocket',
      socket: 'Muzzle',
      kind: 'rocket',
      flash: 'rocketFlash',
      flashTime: 0.25,
      times: [0.5],
      duration: 0.82,
      speed: 18,
      gravity: 0,
      homing: false,
      fuse: 'impact-or-aimed-distance',
      blastRadius: 4.3,
      power: 42,
      minRange: 5,
      maxRange: 22,
    },
  },
  {
    name: 'Morrow',
    primary: {
      ...pulse,
      name: 'Sniper rifle',
      socket: 'Muzzle',
      kind: 'sniper',
      speed: 82,
      length: 3.3,
      flash: 'sniperFlash',
      flashTime: 0.13,
      times: [0.75],
      duration: 1.9,
    },
    secondary: grenade,
  },
  {
    name: 'Vandal',
    primary: { ...pulse, name: 'Compact SMG', socket: 'Muzzle', times: volley(4, 0.15, 0.075), duration: 1 },
    secondary: grenade,
  },
  {
    name: 'Gallows',
    primary: {
      ...pulse,
      name: 'Charge pistol',
      kind: 'chargedBolt',
      socket: 'Muzzle',
      clip: 'Charge Shot',
      chargeTime: 0.8,
      cooldown: 1.4,
      damage: 16,
      speed: 50,
      times: [0.8],
      duration: 1.44,
    },
    secondary: {
      name: 'Commander pulse',
      kind: 'commander',
      clip: 'Commander Pulse',
      radius: 7,
      duration: 10,
      cooldown: 15,
      rate: 3.375,
      times: [0.46],
      animationDuration: 1.18,
    },
  },
].map((kit) => {
  const loadout = { ...kit, profile: profiles[kit.name] }
  return { ...loadout, drill: fieldDrill(loadout) }
})
function ramp(t, start, end) {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return u * u * (3 - 2 * u)
}
// Gallows draws his open hand to the breastplate before signaling outward.
export function commanderPose(t) {
  return {
    signal: ramp(t, 0, 0.32) * (1 - ramp(t, 0.71, 1.18)),
    order: ramp(t, 0.31, 0.51) * (1 - ramp(t, 0.72, 1.18)),
  }
}
export function kickAt(spec, t) {
  if (spec.kind === 'chargedBolt') {
    const since = t - spec.times[0]
    return ramp(since, 0, 0.042) * (1 - ramp(since, 0.042, 0.253))
  }
  const [strength, decay] = {
    rocket: [1.72, 15],
    sniper: [1.36, 18],
    bolt: spec.sustained ? [0.46, 34] : [0.81, 31],
  }[spec.kind]
  const rise = spec.kind === 'rocket' ? 0.05 : spec.kind === 'sniper' ? 0.043 : 0.016
  let kick = 0
  for (const at of spec.times) {
    const dt = t - at
    if (dt <= 0) break
    if (dt < 0.28)
      kick +=
        strength *
        Math.min(1, dt / rise) ** 1.35 *
        Math.exp(-Math.max(0, dt - rise) * decay) *
        (1 - Math.max(0, dt - 0.21) / 0.07)
  }
  return kick
}
// Report every release crossed by a simulation step, including multiple
// rounds in a slow frame. Call once per non-wrapping playback interval.
export function releases(spec, from, to, emit) {
  for (const [i, time] of spec.times.entries()) {
    if (time > to + 1e-7) break
    if (time > from + 1e-7) emit(time, i)
  }
}
