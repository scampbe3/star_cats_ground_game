import * as T from 'three'
import { bladeCatch } from './vex-weapons.js'
import { volleyBeats, volleyTime, rapidStart, rapidInterval, rapidCount, rapidTime } from './vex-ranged.js'

const { PI, sin, cos, max, min, hypot } = Math,
  full = 2 * PI
const V = (...v) => new T.Vector3(...v)
const q = (x, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
const smooth = (a, b, u) => T.MathUtils.smoothstep(u, a, b)
const mix = (a, b, w) => a + (b - a) * w
const blend = (a, b, w) => a.map((v, i) => mix(v, b[i], w))
const windowAt = (t, start, peak, hold, end) => smooth(start, peak, t) * (1 - smooth(hold, end, t))
// Share the blade-crossing curve with the live guard check.
export const guardWeight = (u) => windowAt(u, 0, 0.124, 0.858, 1)
const raiseCross = (u) => smooth(0, 0.137, u)
const openCross = (u) => smooth(0.182, 0.32, u)
export const dashGuardWeight = (u) => raiseCross(u) * (1 - openCross(u))

// Body keys are turn, lean, compression, bank, weight shift, leading foot.
// Each wrist then specifies outward/up/forward from its shoulder followed
// by blade azimuth and elevation. Opposite hands use mirrored azimuths.
const frame = (turn, lean, dip, bank, x, lead, right, left) => [
  turn,
  lean,
  dip,
  bank,
  x,
  lead,
  ...right,
  ...left,
]
const ready = frame(
  0.51,
  0.105,
  0.112,
  -0.072,
  -0.046,
  -0.76,
  [0.116, -0.235, 0.314, 0.67, -0.36],
  [0.155, -0.31, 0.052, 1.84, -0.18],
)
const run = frame(
  0.065,
  0.071,
  0.018,
  0,
  0,
  0,
  [0.131, -0.316, -0.125, 2.54, -0.315],
  [0.149, -0.352, -0.086, 2.45, -0.34],
)
const chase = frame(
  0.01,
  0.157,
  0.043,
  0,
  0,
  0,
  [0.183, -0.357, -0.126, 2.67, -0.401],
  [0.178, -0.359, -0.129, 2.64, -0.392],
)
const brace = frame(
  0.14,
  0.18,
  0.162,
  -0.02,
  0.016,
  -0.61,
  [0.048, -0.221, 0.355, -0.65, 0.92],
  [0.06, -0.205, 0.283, -0.69, 0.86],
)
const cast = frame(
  -0.64,
  0.34,
  0.24,
  0.16,
  0.092,
  1,
  [0.226, -0.19, -0.125, 2.07, 0.39],
  [0.11, -0.203, 0.327, 0.38, -0.195],
)
const thrust = frame(
  0.92,
  0.39,
  0.23,
  -0.161,
  -0.083,
  -1,
  [-0.049, -0.129, 0.439, -0.1, -0.119],
  [0.278, -0.212, -0.176, 2.16, 0.136],
)
const twin = frame(
  0.05,
  0.56,
  0.317,
  0.028,
  0,
  -0.73,
  [-0.072, -0.326, 0.292, -0.05, -0.684],
  [-0.038, -0.307, 0.307, -0.08, -0.707],
)
const high = frame(
  -0.22,
  0.019,
  0.08,
  -0.08,
  0,
  0.75,
  [0.175, 0.219, 0.247, 0.83, 1.22],
  [0.134, 0.177, 0.311, 0.62, 1.15],
)
const trail = frame(
  -0.15,
  0.316,
  0.205,
  0.12,
  0.017,
  0.9,
  [0.197, -0.213, -0.205, 2.36, 0.048],
  [0.19, -0.235, -0.183, 2.41, -0.04],
)

// Non-overshooting cubic interpolation. At contact the blades cut
// straight through the target instead of stopping on the hit frame.
function sample(u, keys) {
  let i = 0
  while (i < keys.length - 2 && u > keys[i + 1][0]) i++
  const [a, f] = keys[i],
    [b, g] = keys[i + 1],
    h = b - a,
    w = (u - a) / h
  return f.map((v, j) => {
    const slope = (k) => (keys[k + 1][1][j] - keys[k][1][j]) / (keys[k + 1][0] - keys[k][0])
    const tangent = (k) => {
      if (k === 0 || k === keys.length - 1) return 0
      const l = slope(k - 1),
        r = slope(k)
      return l * r <= 0 ? 0 : (2 * l * r) / (l + r)
    }
    return (
      v + (g[j] - v) * w * w * (3 - 2 * w) + h * w * (1 - w) * ((1 - w) * tangent(i) - w * tangent(i + 1))
    )
  })
}

// A descending right cut, rising left cut, spinning sweep, then both
// edges close from overhead. The last pose of each cut starts the next.
const cross = frame(
  0.98,
  0.189,
  0.182,
  -0.178,
  -0.099,
  -1,
  [-0.32, -0.266, 0.193, -1.27, -0.41],
  [0.24, -0.214, 0.142, 1.41, -0.55],
)
const fan = frame(
  -0.8,
  0.075,
  0.118,
  0.21,
  0.049,
  1,
  [0.344, -0.143, 0.032, 1.84, -0.185],
  [-0.235, 0.013, 0.326, -0.78, 0.66],
)
const split = frame(
  0.81,
  0.198,
  0.19,
  -0.102,
  -0.071,
  -1,
  [-0.291, -0.189, 0.242, -1.19, 0.21],
  [0.318, 0.008, 0.013, 1.59, 0.37],
)
const combo = [
  [
    [0, ready],
    [
      0.27,
      frame(
        -0.44,
        0.039,
        0.187,
        0.156,
        0.091,
        0.54,
        [0.253, 0.013, 0.119, 1.49, 0.71],
        [0.118, -0.207, 0.273, 0.876, -0.194],
      ),
    ],
    [
      0.54,
      frame(
        0.61,
        0.238,
        0.149,
        -0.11,
        -0.066,
        -0.82,
        [-0.062, -0.147, 0.434, -0.116, -0.247],
        [0.246, -0.264, -0.087, 1.975, -0.417],
      ),
    ],
    [0.79, cross],
    [1, cross],
  ],
  [
    [0, cross],
    [
      0.24,
      frame(
        0.73,
        0.281,
        0.252,
        -0.204,
        -0.085,
        -0.82,
        [0.165, -0.261, 0.19, 0.366, -0.269],
        [0.236, -0.283, 0.064, 1.348, -0.484],
      ),
    ],
    [
      0.54,
      frame(
        -0.5,
        0.162,
        0.157,
        0.118,
        0.048,
        0.755,
        [0.214, -0.281, -0.178, 2.11, 0.113],
        [-0.068, -0.238, 0.396, -0.136, -0.196],
      ),
    ],
    [0.78, fan],
    [1, fan],
  ],
  [
    [0, fan],
    [
      0.24,
      frame(
        -0.415,
        0.151,
        0.105,
        0.31,
        0.052,
        0.69,
        [0.364, 0.011, 0.012, 1.626, 0.117],
        [0.281, -0.13, 0.14, 1.4, 0.067],
      ),
    ],
    [
      0.54,
      frame(
        0.65,
        0.223,
        0.156,
        -0.181,
        -0.062,
        -0.82,
        [-0.082, -0.21, 0.414, -0.094, -0.114],
        [0.336, -0.037, -0.198, 2.023, 0.184],
      ),
    ],
    [0.778, split],
    [1, split],
  ],
  [
    [0, split],
    [0.31, high],
    [
      0.54,
      frame(
        -0.23,
        0.312,
        0.148,
        0.086,
        0.055,
        1,
        [-0.009, -0.15, 0.407, -0.147, -0.199],
        [-0.066, -0.129, 0.433, -0.071, -0.262],
      ),
    ],
    [0.686, twin],
    [
      0.82,
      frame(
        0.07,
        0.438,
        0.249,
        0.034,
        0.018,
        0.5,
        [0.25, -0.321, 0.16, 1.039, -0.51],
        [0.242, -0.317, 0.161, 1.093, -0.52],
      ),
    ],
    [1, ready],
  ],
]
const lunge = [
  [0, ready],
  [0.206, cast],
  [0.333, trail],
  [0.497, thrust],
  [0.607, thrust],
  [
    0.786,
    frame(
      0.32,
      0.342,
      0.266,
      -0.018,
      0.038,
      0.76,
      [-0.095, -0.173, 0.379, -0.394, -0.176],
      [-0.092, -0.193, 0.39, -0.195, -0.133],
    ),
  ],
  [1, ready],
]
// Hold a crossed pair over a compressed stance, then open both arms
// before the extended dash. The cut itself uses the regular lunge.
const crossed = frame(
  0.005,
  0.266,
  0.218,
  0,
  0,
  0.83,
  [0.027, -0.178, 0.406, -1.025, 0.71],
  [0.031, -0.159, 0.301, -1.035, 0.72],
)
const plunge = [
  [0, ready],
  [0.112, trail],
  [
    0.294,
    frame(
      0.32,
      0.057,
      0.126,
      -0.12,
      0,
      -1,
      [0.32, -0.154, 0.059, 1.51, 0.161],
      [0.33, -0.168, -0.061, 1.641, 0.24],
    ),
  ],
  [0.54, high],
  [0.625, high],
  [0.735, twin],
  [0.804, twin],
  [1, ready],
]

// Knock the attacking wrist high and wide, then let the knees absorb
// the recoil before Vex can gather both blades back into her guard.
const recoil = [1, -1].map((sign) => {
  const key = (turn, lean, dip, bank, x, hand, other) =>
    frame(turn * sign, lean, dip, bank * sign, x * sign, 0, sign > 0 ? hand : other, sign > 0 ? other : hand)
  return [
    [
      0.255,
      key(
        -0.47,
        -0.4,
        0.135,
        0.208,
        0.06,
        [0.318, 0.111, 0.191, 1.37, 0.82],
        [0.273, -0.202, 0.155, 1.49, -0.29],
      ),
    ],
    [
      0.376,
      key(
        -0.61,
        -0.489,
        0.178,
        0.177,
        0.083,
        [0.364, 0.092, -0.012, 1.92, 0.72],
        [0.293, -0.231, 0.061, 1.77, -0.37],
      ),
    ],
    [
      0.663,
      key(
        -0.286,
        0.086,
        0.244,
        0.079,
        0.039,
        [0.297, -0.19, -0.071, 2.09, -0.124],
        [0.228, -0.281, 0.124, 1.56, -0.438],
      ),
    ],
    [1, ready],
  ]
})

export function vexAction(vex, roll) {
  const rolling = roll > 0 && roll < 1,
    mode = vex?.mode || 'idle'
  const u = rolling ? roll : T.MathUtils.clamp(vex?.u || 0, 0, 1)
  const parried = mode === 'parried',
    source = parried ? vex.parryFrom : vex
  const step = T.MathUtils.clamp(source?.step | 0, 0, 3),
    side = vex?.side < 0 ? -1 : 1
  let pose = ready,
    spin = 0,
    flip = 0,
    lean = 0,
    fold = 0,
    weight = 0,
    foot = 0
  const win = (...args) => windowAt(u, ...args)
  if (rolling) {
    weight = win(0, 0.18, 0.836, 1)
    fold = win(0.067, 0.325, 0.618, 0.945)
    flip = full * smooth(0.025, 0.966, u)
    pose = frame(
      0.018,
      0.773,
      0.213,
      0.071,
      0,
      0.43,
      [0.184, -0.281, 0.153, PI / 2, 0],
      [0.178, -0.221, 0.217, PI / 2, 0],
    )
  } else if (mode === 'combo' || parried) {
    // On a parry, start at the exact contact frame of the interrupted cut.
    const t = parried ? (source?.u ?? 0.47) : u
    pose = sample(t, combo[step])
    weight = (step === 0 ? smooth(0, 0.18, t) : 1) * (step === 3 ? 1 - smooth(0.844, 1, t) : 1)
    foot = step === 1 || (step === 3 && t < 0.54) ? 1 : -1
    // Carry angular momentum through the change of leading foot.
    if (step === 1 || step === 2) {
      const arc = smooth(1.704, 2.524, step + t)
      spin = full * arc
      fold = 0.37 * sin(PI * arc) ** 2
    }
    if (parried) {
      const lead = pose[5],
        land = smooth(0, 0.22, u)
      pose = sample(u, [[0, pose], ...recoil[step % 2]])
      // Let the blade point kick up before the elbow follows. Arc the
      // grip clear of the chest even when a cut is caught late.
      const hand = 6 + 5 * (step % 2),
        arc = 4 * land * (1 - land)
      pose[hand + 1] -= 0.104 * arc
      pose[hand + 2] += max(0, 0.306 - pose[hand + 2]) * arc
      pose[hand + 4] += 0.47 * arc
      // Settle into the interrupted stance without rewinding a full spin.
      pose[5] = mix(lead, ready[5], smooth(0.52, 1, u))
      spin = mix(spin, Math.round(spin / full) * full, land)
      fold *= 1 - land
      foot *= 1 - land
      weight = 1 - smooth(0.73, 1, u)
    }
  } else if (mode === 'dash') {
    weight = win(0, 0.17, 0.823, 1)
    pose = sample(u, lunge)
    if (vex.huntAttack && u < 0.32) {
      weight = raiseCross(u)
      pose = blend(crossed, pose, openCross(u))
    }
    foot = side
  } else if (mode === 'airVolley') {
    // Bank into the first salvo and unwind into the second. Bringing
    // the knees and pistols in speeds up the roll around the flight axis.
    const turn = smooth(0.205, 0.845, u),
      coil = sin(PI * turn) ** 2
    weight = win(0, 0.116, 0.866, 1)
    fold = win(0.063, 0.287, 0.703, 0.939)
    lean = side * full * turn
    spin = side * 0.27 * coil
    flip = 0.328 * coil
    const load = 1 - win(0.056, 0.22, 0.798, 0.956)
    pose = [
      side * (0.224 - 0.44 * turn),
      0.117 + 0.166 * load + 0.25 * coil,
      0.032 + 0.159 * load + 0.057 * coil,
      -side * 0.069,
      0.022 * side,
      side,
      ...ready.slice(6),
    ]
  } else if (mode === 'plunge') {
    weight = win(0, 0.102, 0.855, 1)
    pose = sample(u, plunge)
    fold = win(0.127, 0.31, 0.451, 0.707)
    flip = full * smooth(0.134, 0.587, u)
  } else if (mode === 'guard') {
    weight = guardWeight(u)
    pose = brace
  } else if (mode === 'dodge' || mode === 'leap' || mode === 'vault') {
    const leap = mode !== 'dodge'
    weight = win(0, 0.189, 0.774, 1)
    fold = leap ? win(0.048, 0.381, 0.52, 0.896) : 0
    lean = -side * 0.56 * fold
    if (leap) spin = side * full * smooth(0.069, 0.89, u)
    const lead = [0.31, -0.177, 0.171, 1.422, 0.366],
      follow = [0.242, -0.245, -0.131, 2.176, 0.26]
    pose = frame(
      side * 0.384,
      0.186,
      0.185,
      -side * 0.173,
      0.092 * side,
      side,
      side === 1 ? follow : lead,
      side === 1 ? lead : follow,
    )
  } else if (mode === 'stagger') {
    weight = win(0, 0.18, 0.43, 1)
    pose = frame(
      -0.387,
      -0.343,
      0.197,
      -0.19,
      0.06,
      1,
      [0.29, -0.163, 0.016, 1.56, -0.36],
      [0.162, -0.123, 0.211, 0.683, 0.04],
    )
    if (vex.guardBreak) {
      // Start opening on impact so a broken guard reads as vulnerable.
      weight = 1 - smooth(0.51, 1, u)
      pose = blend(vex.dashBreak ? crossed : brace, pose, smooth(0, 0.23, u))
    }
  }
  return { mode, u, step, side, rolling, pose, spin, flip, lean, fold, weight, foot }
}

// Solve the offset of each bore from the wrist.
function aimAt(v, s) {
  const lateral = -s * 0.052,
    up = 0.113
  const h = max(0.16, hypot(v.x, v.z)),
    z = Math.sqrt(h * h - lateral * lateral)
  return q(Math.asin(up / hypot(z, v.y)) - Math.atan2(v.y, z), Math.atan2(v.x, v.z) - Math.asin(lateral / h))
}

// The right hand leads. The wrist starts pulling back immediately,
// but muzzle lift waits for the simulation step that emits the bolt.
function rapidHand(t, index) {
  const period = 2 * rapidInterval,
    dt = t - rapidStart - index * rapidInterval
  const last = Math.floor((rapidCount - 1 - index) / 2)
  const pair = T.MathUtils.clamp(Math.floor(dt / period), 0, last)
  const age = dt - period * pair
  const lift = windowAt(age, 0.052, 0.091, 0.102, period - 0.006)
  const pull = windowAt(age, 0, 0.056, 0.074, period - 0.015)
  return { lift, pull }
}

// Each hand settles between its own two shots, even at the fast cadence.
function volleyHand(t, index) {
  const shot = t >= volleyBeats[index + 2] ? index + 2 : index
  const age = t - volleyBeats[shot]
  return { pull: windowAt(age, 0, 0.038, 0.059, 0.135), lift: windowAt(age, 0.052, 0.079, 0.095, 0.164) }
}

// Draw wide, brace into the barrage and shift weight between the
// shoulders. Leave the legs under locomotion control throughout.
function rapidPose(u, side) {
  const t = u * rapidTime,
    end = rapidStart + (rapidCount - 1) * rapidInterval
  const hands = [rapidHand(t, 0), rapidHand(t, 1)]
  const raise = windowAt(t, 0.02, rapidStart - 0.06, end + 0.124, rapidTime)
  const flare =
    windowAt(t, 0.02, 0.187, 0.218, rapidStart - 0.046) +
    windowAt(t, end + 0.117, end + 0.209, end + 0.23, rapidTime)
  const shift = side * cos((t - rapidStart) * 3.12)
  const twist = hands[1].pull - hands[0].pull
  return { hands, raise, flare, shift, twist }
}

export function vexMotion(
  { model, B, P, R, D, put, ik, gun, offhand },
  action,
  { vex, a, move, sprint, pitch, aim, kick, air, down, drift, yawStep },
) {
  const { mode, u, side, rolling, pose, spin, flip, lean, fold, weight, foot: stepFoot } = action
  const pistol = gun.userData.primary === 1
  const aerial = mode === 'airVolley'
  const orbit = rolling || spin || flip || lean ? q(flip, spin, lean) : null
  // Follow the last shot through recovery, without extending the attack.
  // The standalone animation has no subsequent idle frame to blend into.
  const settling = mode === 'idle' && vex?.lowerPistols && u < 0.125
  const firing = pistol && (mode === 'shoot' || settling)
  const rapid = pistol && mode === 'rapid' ? rapidPose(u, side) : null
  const clock = settling ? volleyTime + u : u * volleyTime
  const volleyAim =
    firing &&
    (vex.volley
      ? windowAt(clock, 0, 0.103, volleyTime + 0.034, volleyTime + 0.125)
      : windowAt(clock, 0, 0.103, volleyBeats[3], volleyTime))
  const raise = rapid
    ? rapid.raise
    : pistol
      ? aerial
        ? windowAt(u, 0.064, 0.262, 0.804, 0.984)
        : firing
          ? volleyAim
          : aim
      : 0
  const target = raise && vex?.target ? model.worldToLocal(vex.target.clone()) : null
  // Lift from the actual running stance. Fading the gait to neutral
  // underneath the crossed-blade windup would snap the rear elbow.
  const windup = mode === 'dash' && vex.huntAttack && u < 0.18
  const carry = windup ? (vex.startMove ?? move) : move
  const race = windup ? (vex.startSprint ?? sprint) : sprint
  const cycle = sin(a - 1.27) * carry * (1 - weight)
  const running = (vex?.hunting || windup) && !pistol ? blend(run, chase, race) : run
  const rest = blend(ready, running, min(1, carry * (0.76 + 0.24 * race) + air))
  const state = blend(rest, pose, weight)
  if (rapid) {
    const { shift, twist } = rapid
    state[0] = mix(state[0], -0.074 + 0.246 * shift + 0.052 * twist, raise)
    state[2] += (0.117 - 0.041 * shift * shift) * raise
    state[3] = mix(state[3], -0.133 * shift + 0.018 * twist, raise)
    state[4] = mix(state[4], 0.065 * shift, raise)
  }
  const [turn, leanF, dip, bank, x, lead] = state
  const planted = mix((1 - move) * (1 - air), mode === 'guard' ? 1 - move : 1, weight) * (1 - down)
  const tuck = rolling ? fold : 0
  const braceLean = rapid ? (0.183 - 0.038 * rapid.shift * rapid.shift) * raise - 0.078 * rapid.flare : 0
  const yaw = turn + 0.311,
    angle = leanF * (1 - 0.71 * raise) + braceLean
  const yawBasis = q(0, yawStep)
  const oldFeet = [P.footR.clone(), P.footL.clone()]
  const oldAnkles = [D.footR.clone(), D.footL.clone()]
  const hips = B.hips.position
  hips.x += x
  hips.y -= dip * (1 - 0.58 * raise)
  hips.z += 0.067 * angle
  // Solve both gun sights before rotating the rig. Convert the target
  // through the inverse of that same rotation around the pelvis.
  if (aerial && target && orbit) target.sub(hips).applyQuaternion(orbit.clone().invert()).add(hips)
  put('hips', B.hips.quaternion.multiply(q(0.052 * angle, 0.272 * yaw, 0.182 * bank)))
  put('spine', B.spine.quaternion.multiply(q(0.654 * angle + 0.192 * tuck, 0.447 * yaw, 0.484 * bank)))
  put('chest', B.chest.quaternion.multiply(q(0.294 * angle + 0.322 * tuck, 0.281 * yaw, 0.334 * bank)))
  put('neck', B.neck.quaternion.multiply(q(-0.376 * angle + 0.943 * tuck, -0.431 * yaw, -0.306 * bank)))
  put('head', B.head.quaternion.multiply(q(-0.447 * angle + 0.967 * tuck, -0.424 * yaw, -0.348 * bank)))
  for (const s of [-1, 1]) {
    const j = s === 1 ? 'L' : 'R',
      index = s === 1 ? 1 : 0
    const leading = s * lead
    const tilt = max(0, -leading) * 0.252
    const height = 0.149 * cos(tilt) + 0.187 * sin(tilt) - 0.951
    // Only unweight the stepping foot. Keep its partner planted through
    // the change of guard, then roll onto the ball of the trailing foot.
    const swing = max(0, s * stepFoot) * weight * max(0, 1 - lead * lead)
    const stance = V(s * (0.222 + 0.163 * dip), height + 0.091 * swing, 0.304 * leading - 0.054)
    const foot = oldFeet[index].applyQuaternion(yawBasis).lerp(stance, planted)
    const ankle = oldAnkles[index]
      .premultiply(yawBasis)
      .slerp(q(tilt, s * (0.272 - 0.175 * leading)), planted)
    if (fold) {
      const leadFoot = rolling ? s === 1 : s === side
      const reach = rolling ? 0.148 : leadFoot ? 0.282 : -0.327
      const knee = V(s * 0.195, leadFoot ? -0.191 : -0.416, reach)
      if (aerial)
        knee.lerp(V(s * 0.161, -0.164, leadFoot ? 0.227 : 0.019), windowAt(u, 0.323, 0.49, 0.564, 0.747))
      foot.lerp(knee, fold)
      ankle.slerp(q(leadFoot ? 0.049 : 1.04, s * 0.146), fold)
    }
    ik('thigh' + j, 'shin' + j, 'foot' + j, foot, V(s * 0.383, 0.08 * fold, 1), ankle, false, s)
    put('arm' + j)
    const i = 6 + 5 * index
    let pos = V(s * state[i], state[i + 1] + 0.031 * s * cycle, state[i + 2] + s * 0.102 * cycle)
    const az = s * (state[i + 3] + 0.044 * cycle),
      el = state[i + 4] + 0.028 * (drift + cycle) * (1 - weight)
    let rot = q(PI / 2 - el, az).multiply(q(0, -az))
    if (pistol) {
      const hand = rapid ? rapid.hands[index] : firing ? volleyHand(clock, index) : null
      const recoil = hand
        ? hand.lift
        : aerial
          ? windowAt(u, 0.353, 0.394, 0.399, 0.478) + windowAt(u, 0.763, 0.801, 0.807, 0.903)
          : 0
      const focus = aerial ? raise * (1 - 0.79 * windowAt(u, 0.388, 0.5, 0.539, 0.682)) : raise * (1 - weight)
      pos = V(0.098 * s, -0.316, 0.177 + s * 0.098 * cycle)
      if (rapid) {
        const { pull } = hand
        const lead = s * rapid.shift
        const reach = 0.397 + 0.024 * lead - 0.069 * pull - 0.197 * rapid.flare
        const spread = 0.121 - 0.057 * lead + 0.152 * rapid.flare + 0.023 * pull
        const height = -0.048 + 0.057 * lead + 0.047 * recoil + 0.082 * rapid.flare
        pos.lerp(V(s * spread, height + reach * sin(pitch), reach * cos(pitch)), focus)
        pos.clampLength(0.146, R['forearm' + j].length() + R['hand' + j].length() - 0.004)
      } else if (aerial && target) {
        const reach = target
          .clone()
          .sub(P['arm' + j])
          .setLength(0.418 - 0.054 * recoil)
        reach.add(V(s * 0.051, -0.047 + 0.034 * recoil, 0))
        pos.lerp(V(s * 0.139, -0.27, 0.14), raise).lerp(reach, focus)
        pos.clampLength(0.146, R['forearm' + j].length() + R['hand' + j].length() - 0.004)
      } else
        pos.lerp(
          V(
            s * 0.032,
            -0.049 + 0.397 * sin(pitch) + 0.038 * recoil,
            0.431 * cos(pitch) - 0.055 * (hand?.pull ?? recoil),
          ),
          focus,
        )
      rot = q(0.612, -0.084 * s, s * 0.195)
      const sight = target
        ? aimAt(
            target
              .clone()
              .sub(P['arm' + j])
              .sub(pos),
            s,
          )
        : q(-pitch)
      const rise = rapid ? 0.215 * recoil + 0.834 * rapid.flare : 0.168 * recoil + 0.082 * kick
      rot.slerp(sight.multiply(q(-rise)), focus)
      if (rolling) {
        pos.lerp(V(s * 0.218, -0.232, 0.063), weight)
        rot.slerp(q(0.075, s * 1.44, s * 0.213), weight)
      }
    }
    // Work in the unrolled pose. The orbit below rotates the entire
    // skeleton, so undo that rotation on the shot direction first.
    const parry = bladeCatch(vex, index)
    let intercept
    if (parry) {
      const inbound = parry.toward
        .clone()
        .applyQuaternion(model.getWorldQuaternion(new T.Quaternion()).invert())
      if (orbit) inbound.applyQuaternion(orbit.clone().invert())
      let lift
      if (parry.offset) {
        // Keep the impact anchored to the turning torso. Draw the hilt
        // out to the side and angle the edge down across the incoming ray.
        intercept = parry.offset.clone().applyQuaternion(D.chest).add(P.chest).addScaledVector(inbound, 0.1)
        lift = V(s * 0.235, 0.095, 0.04).addScaledVector(inbound, 0.32)
        // A low strike needs the wrist lower to keep it within blade reach.
        const reach = intercept
          .clone()
          .sub(P['arm' + j])
          .sub(lift)
        if (reach.length() > 1.01) lift.addScaledVector(reach, 1 - 1.01 / reach.length())
      } else {
        const top = V(0, 1, 0).applyQuaternion(D.head)
        lift = V(s * 0.155, -0.04, 0.018).addScaledVector(inbound, 0.3)
        intercept = P.head.clone().addScaledVector(top, 0.091).addScaledVector(inbound, 0.32)
      }
      const edge = intercept
        .clone()
        .sub(P['arm' + j])
        .sub(lift)
      const block = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), edge.normalize())
      pos.lerp(lift, parry.weight)
      rot.slerp(block, parry.weight)
    }
    const palm = q(0, 0, -s * 1.18).multiply(q(0, (-s * PI) / 2))
    // Lift the elbow as the arm trails the shoulder. A constant low
    // pole crosses the wrist path during the dash and inverts the joint.
    const pole = V(s * 0.72, -0.88 + 1.22 * (1 - smooth(-0.206, 0.126, pos.z)), -1.18)
    const dst = pos
      .clampLength(0.146, R['forearm' + j].length() + R['hand' + j].length() - 0.004)
      .add(P['arm' + j])
    ik('arm' + j, 'forearm' + j, 'hand' + j, dst, pole, rot.clone().multiply(palm), true, s)
    const grip = V(s * 0.052, -0.022, -0.069)
    if (!pistol || parry) {
      // Roll the hilt in the forearm plane and let it sit diagonally
      // across the palm on thrusts. Keep the edge travel unchanged.
      const lower = P['hand' + j]
        .clone()
        .sub(P['forearm' + j])
        .normalize()
      const rel = lower.clone().applyQuaternion(rot.clone().invert())
      const wrap = pistol ? parry.weight : 1
      rot.multiply(q(0, wrap * Math.atan2(rel.x, max(0.32, rel.z))))
      if (parry) {
        // Account for the offset between the wrist joint and the blade.
        const aim = intercept.sub(P['hand' + j])
        const reach = Math.sqrt(max(0, aim.lengthSq() - grip.x ** 2 - grip.z ** 2))
        const axis = V(-grip.x, reach, -grip.z).normalize().applyQuaternion(rot)
        const align = new T.Quaternion().setFromUnitVectors(axis, aim.normalize())
        rot.slerp(rot.clone().premultiply(align), parry.weight)
      }
      const wrist = rot
        .clone()
        .multiply(q(-0.57 * rel.y * wrap))
        .multiply(palm)
      const axis = R['hand' + j].clone().normalize().applyQuaternion(wrist)
      const twist = new T.Quaternion().setFromUnitVectors(axis, lower).multiply(wrist)
      put('forearm' + j, twist, true)
      put('hand' + j, wrist, true)
    }
    put('grip' + j, q(0, 0, -s * 0.99))
    put('tip' + j, q(0, 0, -s * 1.16))
    const weapon = s === 1 ? offhand : gun
    weapon.position.copy(P['hand' + j]).sub(grip.applyQuaternion(rot))
    weapon.quaternion.copy(rot)
  }
  // Rotate the complete pose about the same pivot as the paired hilts.
  // Translation of leaps and lunges belongs to the movement controller.
  if (orbit) {
    B.hips.quaternion.premultiply(orbit)
    for (const w of [gun, offhand]) {
      w.position.sub(hips).applyQuaternion(orbit).add(hips)
      w.quaternion.premultiply(orbit)
    }
    if (rolling) {
      // Measured on the skinned contact envelope, from the push-off
      // through the shoulder, back, then the heel on the way up.
      const sink = sample(u, rollContact)[0]
      hips.y -= sink
      gun.position.y -= sink
      offhand.position.y -= sink
    }
  }
}

const rollContact = [
  [0, 0],
  [0.07, -0.004],
  [0.1, 0.01],
  [0.15, 0.11],
  [0.2, 0.249],
  [0.234, 0.334],
  [0.275, 0.272],
  [0.3, 0.217],
  [0.344, 0.17],
  [0.4, 0.232],
  [0.45, 0.288],
  [0.475, 0.35],
  [0.525, 0.46],
  [0.575, 0.534],
  [0.625, 0.595],
  [0.666, 0.633],
  [0.691, 0.63],
  [0.722, 0.499],
  [0.75, 0.383],
  [0.8, 0.187],
  [0.85, 0.066],
  [0.925, 0.007],
  [1, 0],
].map(([t, d]) => [t, [d]])
