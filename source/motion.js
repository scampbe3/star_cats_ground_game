import * as T from 'three'
import { bladePose } from './blade.js'
import { dropArm, throwArm, tumble } from './actions.js'
import { rocketPose, aimRocket } from './wrist.js'
import { vexAction, vexMotion } from './vex-motion.js'
const V = (...a) => new T.Vector3(...a),
  Q = () => new T.Quaternion(),
  euler = (x, y, z) => Q().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
const { sin, cos, PI, min, max, sqrt } = Math,
  TAU = 2 * PI
// Base metres per second before the existing strafe and backpedal costs.
// Side is the lateral component of the normalized input vector.
export const walkPace = (side = 0) => 4.8505 - 0.20025 * side * side
export const sprintPace = 7.25
// Each key holds phase, value, and tangent in units per cycle.
const mix = (a, b, w) => a + (b - a) * w
function curve(u, knots) {
  let i = 1
  while (i < knots.length - 1 && u > knots[i][0]) i++
  const [a, x, v] = knots[i - 1],
    [b, y, w] = knots[i],
    dt = b - a,
    t = (u - a) / dt
  return x + (y - x) * t * t * (3 - 2 * t) + dt * t * (1 - t) * (v * (1 - t) - w * t)
}
// One weight transfer. The mass is still descending as the heel touches down.
const centerLine = [
  [0, 0.016, -0.422],
  [0.107, -0.035, 0],
  [0.21, -0.012, 0.41],
  [0.313, 0.029, 0.278],
  [0.39, 0.04, 0],
  [0.5, 0.016, -0.422],
]
// Toe-off through recovery, knee drive and swing-through. Tangents match
// the roll at departure and the velocity of the deck at touchdown.
function runningFoot(u, c, path, cat, s, race) {
  const h = cat ? 0.178 : 0.149,
    tip = cat ? 0.264 : 0.187,
    heel = cat ? -0.087 : -0.092
  const stride = path * c,
    z0 = (cat ? 0.106 + 0.022 * race : 0.012) + stride * 0.237
  const touch = cat ? -0.079 : -0.06,
    release = cat ? 0.53 + 0.093 * race : 0.465
  const toeRate = cat ? 4.95 : 4.28
  const twist = s * 0.019
  let tilt, y, z, x
  if (u < c) {
    const t = u / c
    tilt = curve(t, [
      [0, touch, 0],
      [0.19, 0, 0],
      [0.265, 0, 0],
      [0.58, cat ? 0.167 : 0.113, 0.62],
      [0.793, cat ? 0.309 : 0.251, 0.8],
      [1, release, toeRate * c],
    ])
    const p = tilt > 0 ? tip : heel
    const shift = h * sin(tilt) + p * (1 - cos(tilt))
    y = h * cos(tilt) + p * sin(tilt)
    z = z0 - path * u + shift * cos(twist)
    x = (cat ? 0.077 : 0.091) * s + shift * sin(twist)
  } else {
    const t = (u - c) / (1 - c),
      swing = 1 - c
    const offY = h * cos(release) + tip * sin(release),
      offZ = h * sin(release) + tip * (1 - cos(release))
    const endY = h * cos(touch) + heel * sin(touch),
      endZ = h * sin(touch) + heel * (1 - cos(touch))
    const mid = cat ? 0.096 + 0.014 * race : 0.011,
      stretch = cat ? 1 + 0.069 * race : 0.94
    tilt = curve(t, [
      [0, release, toeRate * swing],
      [0.19, cat ? 1.073 + 0.132 * race : 0.99, 1.12],
      [0.34, cat ? 1.231 + 0.146 * race : 1.06, 0],
      [0.5, cat ? 1.018 + 0.063 * race : 0.857, -2.59],
      [0.698, 0.303, -2.86],
      [0.854, -0.048, -1.15],
      [0.929, -0.1, 0],
      [1, touch, 0],
    ])
    z = curve(t, [
      [0, z0 - stride + offZ * cos(twist), (-path + offY * toeRate * cos(twist)) * swing],
      [0.162, mid - 0.563 * stretch, 0],
      [0.3, mid - 0.479 * stretch, 1.24 * stretch],
      [0.51, mid - 0.104 * stretch, 2.11 * stretch],
      [0.717, mid + 0.218 * stretch, 1.05 * stretch],
      [0.863, mid + 0.303 * stretch, 0],
      [1, z0 + endZ * cos(twist), -path * swing],
    ])
    y = curve(t, [
      [0, offY, (tip * cos(release) - h * sin(release)) * toeRate * swing],
      [0.14, h + 0.225 + 0.034 * race, 0.99],
      [0.315, h + 0.36 + 0.048 * race, 0.36],
      [0.373, h + 0.371 + 0.055 * race, 0],
      [0.565, h + 0.292 + 0.044 * race, -0.71],
      [0.763, h + 0.117 + 0.018 * race, -0.81],
      [0.915, h + 0.029, -0.42],
      [1, endY, 0],
    ])
    x =
      s * (cat ? 0.077 : 0.091) +
      sin(twist) *
        curve(t, [
          [0, offZ, offY * toeRate * swing],
          [0.22, 0.227, 0],
          [1, endZ, 0],
        ]) +
      s * 0.023 * sin(PI * t) ** 2
  }
  return { x, y, z, tilt, yaw: twist - 0.027 * s * sin(PI * max(0, (u - c) / (1 - c))) ** 2 }
}
const driveWeight = (cat, speed, side, forward) =>
  soft(0.72, 0.991, forward) *
  (1 - soft(0.21, 0.74, Math.abs(side))) *
  soft(cat ? 2.25 : 1.62, cat ? 4.04 : 2.52, speed)

function frame(dir, top) {
  let x = dir.clone().normalize(),
    z = V().crossVectors(x, top).normalize(),
    y = V().crossVectors(z, x)
  return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z))
}
function swivel(dir, up, rest, rt) {
  return frame(dir, up).multiply(frame(rest, rt).invert())
}
// Solve each limb in model space. The pole fixes the plane of the knee/elbow.
export function motion(model, cat, gun, back = null, offhand = null) {
  const B = {},
    P = {},
    R = {},
    D = {},
    parents = {}
  let forwardRig = 0,
    hingeLift = 0
  model.traverse((b) => {
    if (b.isBone) {
      let n = b.name
      B[n] = b
      R[n] = b.position.clone()
      parents[n] = b.parent.isBone ? b.parent.name : null
      P[n] = V()
      D[n] = Q()
    }
  })
  const put = (n, q = Q(), absolute = false) => {
    const a = parents[n],
      b = B[n]
    if (a) {
      P[n].copy(b.position).applyQuaternion(D[a]).add(P[a])
      if (absolute) b.quaternion.copy(D[a]).invert().multiply(q)
      else b.quaternion.copy(q)
      D[n].copy(D[a]).multiply(b.quaternion)
    } else {
      b.quaternion.copy(q)
      P[n].copy(b.position)
      D[n].copy(q)
    }
  }
  function ik(a, b, c, target, pole, rot, arm, s) {
    put(a)
    let d = target.clone().sub(P[a]),
      l1 = R[b].length(),
      l2 = R[c].length(),
      L = min(d.length(), l1 + l2 - 0.0001)
    d.normalize()
    let u = (l1 * l1 + L * L - l2 * l2) / (2 * L),
      h = sqrt(max(0, l1 * l1 - u * u))
    let near = pole
      .addScaledVector(d, -d.dot(pole))
      .normalize()
      .multiplyScalar(h)
      .addScaledVector(d, u)
    let far = d.clone().multiplyScalar(L).sub(near)
    if (arm) {
      // Carry twist from the shoulder and the wrist. A fixed world-up
      // vector becomes singular when an upper arm hangs vertically.
      const arc = Q().setFromUnitVectors(R[b].clone().normalize(), near.normalize())
      const wristAxis = R[c].clone().normalize().applyQuaternion(rot)
      const twist = Q().setFromUnitVectors(wristAxis, far.normalize()).multiply(rot)
      put(a, arc, true)
      put(b, twist, true)
    } else {
      // Use the knee hinge as reference. The shin goes horizontal during recovery.
      const ref = V(forwardRig, 0, 1 - forwardRig).normalize()
      // Keep the reference clear of the thigh as it folds across a lateral step.
      const upperRef = hingeLift ? V(forwardRig, hingeLift, 1 - forwardRig) : ref
      put(a, swivel(near, upperRef, R[b], upperRef), true)
      put(b, swivel(far, ref, R[c], ref), true)
    }
    put(c, rot, true)
  }
  const handR = euler(0, PI / 2, 0),
    handL = euler(0, -PI / 2, 0)
  handR.premultiply(euler(0, 0, 1.18))
  handL.premultiply(euler(0, 0, -1.92))

  return function pose({
    t = 0,
    loop = null,
    phase = 0,
    move = 0,
    side = 0,
    forward = 1,
    diagonal = 1,
    speed = 4.4,
    pitch = 0,
    kick = 0,
    reload = 0,
    dash = 0,
    hurt = 0,
    down = 0,
    aim = 0,
    air = 0,
    land = 0,
    drive = 0,
    bank = 0,
    turn = 0,
    pivot: turnStep = 0,
    crouch = 0,
    sprint = 0,
    shooting = 0,
    climb = null,
    slash = null,
    block = 0,
    blockHit = 0,
    pistol = 0,
    toss = 0,
    rocket = 0,
    rocketTarget = null,
    drop = 0,
    roll = 0,
    jet = 0,
    feet = null,
    relax = 0,
    draw = gun.userData.primary,
    vex = null,
  } = {}) {
    // The reload clock keeps running. Blend only the arm and torso motion
    // out of the tuck and back into the current phase of the reload.
    let reloadWeight = 1
    if (roll > 0 && roll < 1) {
      // Settle the incoming stance before weighting the tuck. This keeps the
      // elbow interpolation away from an antipodal twist at high aim pitch.
      const open = 1 - soft(0, 0.111, roll) * (1 - soft(0.89, 1, roll))
      reloadWeight = open
      pitch *= open
      move *= open
      drive *= open
      aim *= open
      side *= open
      turn *= open
      forward = 1 + (forward - 1) * open
      relax *= open
      sprint *= open
      crouch *= open
      bank *= open
      kick *= open
    }
    const action = offhand ? vexAction(vex, roll) : null
    if (action?.weight && action.mode !== 'guard') {
      // The travelling attacks have their own footwork and shoulder turns.
      const gait = 1 - action.weight
      move *= gait
      drive *= gait
      sprint *= gait
      turn *= gait
      bank *= gait
      pitch *= 1 - 0.82 * action.weight
    }
    const blade =
      cat && draw > 0
        ? bladePose(slash, sprint, dash, air, sin(phase * TAU) * move, relax, block, blockHit, move)
        : null
    const breaker = blade && slash?.kind === 'heavy',
      beat = breaker ? slash.u : 0
    const plant = breaker
      ? soft(0, 0.16, beat) * (1 - soft(0.71, 0.96, beat)) * (1 - (slash.fade || 0))
      : 0
    const lift = sin(PI * soft(0.155, 0.68, beat)) * plant
    // Spin only the rig. Ground sampling, aim and the follow camera stay
    // in their original frame. A cancel takes the shortest turn to neutral.
    let orbit = TAU * soft(0.115, 0.69, beat) - (slash?.steer || 0) * plant
    if (breaker && slash.fade) orbit = Math.atan2(sin(orbit), cos(orbit)) * (1 - slash.fade)
    if (plant) {
      move *= 1 - plant
      drive *= 1 - plant
      bank *= 1 - plant
      turn *= 1 - plant
      sprint *= 1 - plant
      side *= 1 - plant
      pitch *= 1 - 0.8 * plant
    }
    const guard = blade ? draw * (1 - blade.race) * (1 - move) * (1 - air) : 0
    if (blade) {
      pitch *= 1 - 0.58 * draw
      pistol = 0
      blade.turn *= draw
      blade.push *= draw
      blade.drop *= draw
    }
    const osc = (hz, offset = 0) =>
      loop === null ? sin(t * hz + offset) : sin(loop * TAU + offset) * (move > 0.5 ? 0.24 : 0.85)
    const load = reloadWeight * sin(reload * PI),
      flip = sin(reload * PI * 2),
      drift = osc(1.8)
    const launch = rocket > 0 && rocket < 1 ? rocketPose(rocket) : null
    if (launch) sprint *= 1 - launch.weight
    const a = phase * TAU,
      contact = stance(cat, speed, side, forward, crouch, sprint, diagonal),
      freq = cadence(cat, speed, side, forward, crouch, sprint, diagonal)
    // Turn the stride into the direction of travel before solving the legs.
    // The upper body can still face the sight independently.
    const yawStep = strideYaw(cat, speed, side, forward, crouch, sprint, diagonal)
    if (yawStep) {
      const cx = cos(yawStep),
        sx = sin(yawStep)
      ;[side, forward] = [cx * side - sx * forward, cx * forward + sx * side]
    }
    const burst = soft(0, 0.43, jet) * (1 - soft(0.78, 1, jet))
    const wind = launch ? 0.45 * launch.draw : soft(0, 0.364, toss) * (1 - soft(0.38, 0.579, toss))
    const strike = launch
      ? 0.65 * launch.reach - 0.4 * launch.recoil
      : soft(0.438, 0.603, toss) * (1 - soft(0.69, 0.97, toss))
    const palm = soft(0, 0.205, drop) * (1 - soft(0.56, 0.96, drop))
    const setDown = soft(0, 0.31, drop) * (1 - soft(0.43, 0.98, drop)) * (1 - max(aim, shooting))
    const throwWeight = launch
      ? launch.weight
      : soft(0.01, 0.194, toss) * (1 - soft(0.735, 0.957, toss)) + 0.63 * setDown
    // A walking cut borrows its entire lower body from the normal gait.
    // Leave the split stance, pelvis and knee bend alone, then distribute
    // the blade's missing hip turn between the spine and chest.
    let stanceBlade = blade
    if (blade && slash?.walking) {
      stanceBlade = bladePose(null, sprint, dash, air, 0, 0, 0, 0, move)
      // If the first step comes mid-cut, ease out of the planted stance.
      if (slash.walkAt && slash.time - slash.walkAt < 0.08) {
        const w = soft(0, 0.08, slash.time - slash.walkAt)
        for (const k of ['turn', 'drop', 'strength'])
          stanceBlade[k] = mix(blade[k], stanceBlade[k], w)
      }
    }
    const braceWeight =
      guard *
      (1 - crouch) *
      (1 - max(wind, strike, setDown)) *
      (1 - soft(0, 0.14, roll) * (1 - soft(0.85, 1, roll)))
    const poise = braceWeight * (1 - (blade?.strength || 0))
    const legPoise = braceWeight * (1 - (stanceBlade?.strength || 0))
    const twist = (blade?.turn || 0) - 0.34 * poise
    const lowerTwist = (stanceBlade?.turn || 0) - 0.34 * legPoise
    const followThrough = 0.23 * (twist - lowerTwist)
    const fast = soft(0.8, cat ? 4.3 : 2.9, speed),
      stride = move * (1 - 0.93 * air) * (1 - 0.8 * dash)
    const lateral = Math.abs(side),
      lean = side * move,
      pace = stride * (0.45 + 0.55 * fast),
      run = pace * (1 - 0.46 * lateral)
    const loose = (1 - aim) * (1 - load),
      front = max(0, forward)
    const motor = driveWeight(cat, speed, side, forward)
    const bound = motor * move * (1 - air) * (1 - dash) * (1 - down)
    const low = crouch * (1 - air) * (1 - dash) * (1 - down)
    const race = sprint * bound * (1 - crouch)
    const sling = race * (1 - load) * (1 - 0.46 * soft(0.19, 0.77, -pitch))
    // The feet and pelvis retain the full run cycle while the shoulders
    // counter-rotate within the reach of both hands on the stock.
    const brace = cat ? bound * (1 - load) : 0
    forwardRig = mix(
      soft(0.6, 0.975, front) * soft(0.02, 0.68, move),
      1,
      soft(0, 0.57, max(low, air)),
    )
    hingeLift = 0.29 * 4 * forwardRig * (1 - forwardRig) * soft(0, 0.17, max(low, air))
    const step = phase % 0.5
    // The pelvis moves toward the loaded leg, dropping between contact and toe-off.
    // Chest rotation leads the follow-through of the elbow and stops below the neck.
    const shift = cos(a - PI * contact + 0.09 + 0.19 * bound) * stride
    const hipTwist =
      -cos(a + 0.35) *
      pace *
      (0.2 * forward + 0.065 * side) *
      (1 - 0.37 * bound + 0.21 * race - 0.39 * low)
    const chestTwist =
      cos(a + 0.04 + 0.32 * bound) *
      pace *
      (0.55 + 0.45 * loose) *
      (0.172 * forward + 0.082 * side - 0.046 * brace + 0.105 * race)
    const rise = -cos(2 * a - TAU * contact + 0.25)
    const dip = sin(a * 2 - 0.8) * pace
    const bob = mix(
      mix(
        (0.017 + 0.024 * fast - 0.011 * lateral) * rise * stride,
        curve((step + 0.021 * race) % 0.5, centerLine) * (cat ? 1 + 0.147 * race : 0.81),
        bound,
      ),
      0.009 * stride * rise,
      low,
    )
    const breath = osc(2.75) * 0.009 * (1 - 0.53 * move),
      sway = osc(1.61) * 0.011 * (1 - move)
    const bankAngle = 0.122 * lean + 0.116 * bank + 0.072 * turn
    const pelvisRoll = (0.07 - 0.028 * bound) * shift - 0.05 * lean - 0.02 * bank - 0.18 * down
    const compression =
      (stanceBlade?.drop || 0) +
      0.058 * legPoise +
      0.208 * dash +
      0.053 * air +
      0.133 * land +
      0.28 * down +
      0.078 * setDown +
      (launch ? 0.041 * launch.weight : 0)
    const base = (cat ? 0.084 : 0.069) + 0.015 * Math.abs(lean) - (cat ? 0.023 : 0.02) * bound
    B.hips.position
      .copy(R.hips)
      .add(
        V(
          (0.036 + 0.01 * lateral - 0.016 * bound + 0.012 * low) * shift +
            sway +
            0.025 * bank +
            0.044 * legPoise,
          -base +
            breath +
            bob -
            0.018 * stride -
            0.018 * Math.abs(drive) -
            compression * (1 - 0.75 * low) -
            0.474 * low -
            0.025 * race +
            0.083 * lift,
          -0.016 +
            0.015 * dip +
            0.016 * bound +
            0.018 * drive -
            0.032 * land -
            0.118 * low +
            0.011 * race +
            0.05 * legPoise,
        ),
      )
    put(
      'hips',
      euler(
        0.027 - 0.038 * dip,
        -0.09 + 0.082 * bound + hipTwist + 0.23 * lean - 0.32 * turn + 0.23 * lowerTwist,
        pelvisRoll,
      ),
    )
    const push =
      (blade?.push || 0) +
      0.063 * poise +
      0.14 * setDown +
      mix(
        0.205 * move * front +
          0.076 * bound +
          0.02 * brace +
          0.135 * drive +
          0.128 * land +
          0.38 * dash +
          0.158 * race,
        0.367 + 0.074 * stride + 0.045 * drive,
        low,
      )
    put(
      'spine',
      euler(
        0.105 +
          push +
          0.037 * dip -
          0.26 * pitch -
          0.19 * hurt -
          0.164 * wind +
          0.2 * strike -
          0.135 * burst +
          0.46 * down,
        -0.102 +
          0.027 * brace -
          0.56 * hipTwist +
          0.46 * chestTwist -
          0.112 * lean +
          0.146 * turn +
          0.259 * wind -
          0.243 * strike +
          0.46 * twist +
          0.55 * followThrough,
        -0.71 * pelvisRoll - 0.65 * bankAngle + 0.036 * pace * sin(a - 0.31) + 0.05 * hurt,
      ),
    )
    put(
      'chest',
      euler(
        -0.19 * pitch -
          0.05 * kick +
          0.065 * load +
          0.034 * pace * sin(2 * a - 1.55) +
          0.015 * drift * (1 - move),
        -0.12 +
          0.039 * brace -
          0.44 * hipTwist +
          0.54 * chestTwist -
          0.118 * lean +
          0.174 * turn +
          0.064 * load +
          0.146 * wind -
          0.181 * strike +
          0.31 * twist -
          0.158 * setDown +
          0.45 * followThrough,
        -0.43 * pelvisRoll -
          0.35 * bankAngle +
          0.034 * pace * sin(a - 0.71) +
          0.03 * load +
          0.09 * hurt,
      ),
    )
    put(
      'neck',
      euler(
        -0.026 - 0.38 * push - 0.16 * pitch - 0.033 * dip,
        0.157 -
          0.052 * bound -
          0.039 * brace -
          0.225 * wind +
          0.195 * strike -
          chestTwist * 0.44 -
          0.29 * twist,
        0.28 * bankAngle,
      ),
    )
    put(
      'head',
      euler(
        -0.38 * pitch -
          0.056 -
          0.22 * push -
          0.067 * bound -
          0.061 * race -
          0.085 * low +
          0.16 * load +
          0.015 * drift -
          0.032 * pace * sin(2 * a - 1.7) +
          0.15 * setDown,
        0.125 -
          0.03 * bound -
          0.025 * brace -
          0.142 * wind +
          0.157 * strike +
          0.104 * burst +
          0.031 * drift -
          chestTwist * 0.42 +
          0.032 * turn -
          0.33 * twist,
        0.028 + 0.22 * bankAngle - 0.038 * pace * sin(a - 0.83),
      ),
    )
    if (cat) {
      // Progressively later pitch and roll down the hair and tail chains.
      put(
        'mane',
        euler(
          -0.078 -
            0.125 * move -
            0.072 * race -
            0.165 * low -
            0.21 * burst -
            0.035 * osc(4) +
            0.54 * pitch +
            0.046 * pace * sin(2 * a - 1.98) -
            0.09 * drive,
          -0.062 * sin(a - 0.32) * pace - 0.083 * turn - 0.23 * lift,
          0.042 * drift + 0.067 * pace * cos(a - 1.44),
        ),
      )
      put(
        'locks',
        euler(
          -0.082 +
            0.16 * pitch -
            0.13 * move -
            0.072 * race -
            0.095 * low -
            0.061 * osc(5) +
            0.067 * pace * sin(2 * a - 2.66) -
            0.15 * drive +
            0.16 * land,
          0.054 * drift - 0.12 * turn,
          0.11 * lean + 0.105 * pace * cos(a - 2.24) + 0.09 * bank,
        ),
      )
      put(
        'tail0',
        euler(
          0.013 +
            0.075 * drift +
            0.14 * move +
            0.09 * pace * sin(2 * a - 1.16) +
            0.14 * air +
            0.223 * low +
            0.136 * race -
            0.293 * burst,
          0.51 +
            0.28 * osc(2.15) +
            lean * 0.32 -
            0.22 * turn -
            0.6 * hipTwist +
            0.137 * pace * sin(a - 0.33) -
            0.83 * lift,
          0.076 * pace * sin(a - 0.1),
        ),
      )
      put(
        'tail1',
        euler(
          0.12 +
            0.22 * move -
            0.21 * bound +
            0.168 * low -
            0.052 * race +
            0.08 * osc(2.35, -0.6) +
            0.116 * pace * sin(2 * a - 1.98) -
            0.15 * land,
          0.11 + 0.235 * bound + 0.19 * osc(2.15, -0.8) + 0.18 * pace * sin(a - 1.03) - 0.14 * turn,
          -0.04 + 0.08 * osc(4),
        ),
      )
      put(
        'tail2',
        euler(
          -0.13 -
            0.26 * move +
            0.39 * bound +
            0.17 * osc(2.5, -1.3) +
            0.135 * pace * sin(2 * a - 2.71),
          0.11 * drift + 0.144 * pace * sin(a - 1.76),
          0.13 * osc(3, -1) + 0.14 * pace * cos(a - 1.23),
        ),
      )
      put(
        'tail3',
        euler(
          -0.225 - 0.08 * bound + 0.13 * osc(2.5, -2) + 0.15 * pace * sin(2 * a - 3.46),
          0.12 * osc(3, PI / 2) + 0.14 * pace * sin(a - 2.53),
          0.15 * osc(3, -1.6) + 0.14 * pace * cos(a - 2.07),
        ),
      )
      put(
        'tail4',
        euler(
          -0.12 + 0.18 * osc(3, -2.4) + 0.16 * pace * sin(2 * a - 4.13),
          0.13 * osc(3, -2.4) + 0.06 * pace * sin(a - 3),
          0.28 * osc(3, -2) + 0.21 * pace * cos(a - 2.83),
        ),
      )
    }
    for (let s of [-1, 1]) {
      const j = s === 1 ? 'L' : 'R'
      const u = (phase + (s === 1 ? 0 : 0.5)) % 1,
        v = max(0, (u - contact) / (1 - contact))
      // Cover exactly the distance travelled in stance. A Hermite recovery passes
      // behind the hip first, then brings the knee through before the boot extends.
      const path = speed / (cat ? 1 : 1.06) / freq
      const length = path * contact,
        backward = max(0, -forward)
      const swing = soft(0, 1, v),
        start = (0.5 - 0.057 * front) * length
      const travel = start - path * u + path * swing
      const float = sin(PI * v) ** 2,
        pickup = float * (1 + 0.45 * cos(PI * v))
      const roll =
        soft(0.77 * contact, contact + 0.226 * (1 - contact), u) * (1 - soft(0.224, 0.736, v))
      const strike = 1 - soft(0, 0.3 * contact, u) + soft(0.69, 0.985, v)
      const toe =
        front * (0.35 + 0.685 * fast) * roll - backward * 0.25 * roll + 0.24 * lateral * roll
      let tilt =
        (toe - (0.095 + 0.063 * fast) * front * strike + 0.135 * backward * strike) * stride +
        0.42 * air
      const toeZ = tilt > 0 ? (cat ? 0.264 : 0.187) : cat ? -0.087 : -0.092,
        sole = cat ? 0.178 : 0.149
      const lift = (0.048 + (0.119 - 0.043 * lateral) * fast) * pickup
      const height = sole * cos(tilt) + toeZ * sin(tilt)
      const pivot =
        (sole * sin(tilt) + toeZ * (1 - cos(tilt))) *
        (1 - soft(0, 0.32, v) * (1 - soft(0.68, 0.95, v)))
      let yaw =
        s * (0.119 + 0.044 * (1 - move)) -
        0.077 +
        0.164 * lean -
        0.22 * turn +
        0.082 * float * stride * s
      const travelBlend = (1 - 0.93 * air) * (1 - 0.8 * dash) * min(1, move * 3.24)
      const lateralOffset =
        s *
        (0.074 * (block ? 0 : stanceBlade?.strength || 0) +
          0.15 -
          0.043 * stride +
          0.121 * Math.abs(lean) +
          0.026 * lean * lean +
          0.068 * dash)
      const lateralTravel = side * travel,
        limit = 0.5 * length * lateral
      const arc = limit + 0.034 * Math.tanh((Math.abs(lateralTravel) - limit) / 0.034)
      const offset =
        Math.abs(lateralTravel) > limit ? Math.sign(lateralTravel) * arc : lateralTravel
      let x = lateralOffset + offset * travelBlend + sin(yaw) * pivot + 0.037 * float * s * stride
      let z =
        (cat ? 0.064 : -0.03) +
        s * (0.133 * (1 - move) + 0.097 * Math.abs(lean)) +
        forward * travel * travelBlend +
        cos(yaw) * pivot -
        0.063 * front * pickup * stride +
        s * (0.206 * dash + 0.18 * air) -
        0.087 * air
      x += s * 0.11 * guard
      z += s * 0.172 * guard
      yaw += (s === 1 ? 0.045 : -0.38) * guard
      const twirl = turnStep * (1 - move) * (1 - air),
        swivel = -turn * 0.34 * (1 - move)
      const px = x,
        pz = z - (cat ? 0.064 : -0.03)
      x = px * cos(swivel) + pz * sin(swivel)
      z += pz * (cos(swivel) - 1) - px * sin(swivel)
      let y =
        -0.951 +
        height +
        0.085 * twirl * float +
        stride * lift +
        air * (s === 1 ? 0.234 : 0.086) +
        0.08 * dash * (s === 1 ? 1 : 0)
      if (bound > 0) {
        const key = runningFoot(u, contact, path, cat, s, race)
        x = mix(x, key.x, bound)
        y = mix(y, key.y - 0.951, bound)
        z = mix(z, key.z, bound)
        tilt = mix(tilt, key.tilt, bound)
        yaw = mix(yaw, key.yaw, bound)
      }
      if (low > 0) {
        // Keep a split stance while resting, and glide the foot across its
        // support interval. Lift the trailing heel before advancing the knee.
        const curveLift = sin(PI * v) ** 2
        const lowRoll =
          front *
          0.32 *
          stride *
          (soft(0.58 * contact, contact + 0.09 * (1 - contact), u) * (1 - soft(0.1, 0.62, v)))
        const angle = lowRoll + (s < 0 ? 0.34 : 0) * (1 - stride)
        const toe = cat ? 0.264 : 0.187
        const arc = sole * sin(angle) + toe * (1 - cos(angle))
        const footYaw = s * 0.182 - 0.051 + 0.09 * lean
        const glide = travel + 0.057 * front * length
        const slide = min(1, move * 3.24)
        const footX =
          s * (0.193 + 0.137 * lateral * stride) + side * glide * slide + arc * sin(footYaw)
        const footZ =
          -0.031 + s * 0.18 * (1 - stride) + forward * glide * slide + arc * cos(footYaw)
        const footY =
          sole * cos(angle) +
          toe * sin(angle) +
          0.058 * stride * curveLift +
          0.063 * twirl * curveLift
        x = mix(x, footX, low)
        y = mix(y, footY - 0.951, low)
        z = mix(z, footZ, low)
        tilt = mix(tilt, angle, low)
        yaw = mix(yaw, footYaw, low)
      }
      if (burst > 0) {
        // Point the soles down and let the lead knee stay slightly higher.
        x = mix(x, s * 0.181, burst)
        y = mix(y, s === 1 ? -0.622 : -0.774, burst)
        z = mix(z, s === 1 ? 0.06 : -0.107, burst)
        tilt = mix(tilt, s === 1 ? 0.048 : 0.137, burst)
        yaw = mix(yaw, s * 0.066, burst)
      }
      if (plant) {
        // Push off the right toe, fold the trailing knee, then reach
        // the left boot out to absorb the cut in a low split stance.
        const lead = s === 1,
          fold = sin(PI * soft(lead ? 0.14 : 0.22, lead ? 0.65 : 0.77, beat))
        const reach = soft(0.46, 0.71, beat)
        const angle = lead ? 0.39 * fold : 0.26 + 0.79 * fold
        x = mix(x, s * (0.188 - 0.078 * fold + 0.042 * reach), plant)
        z = mix(
          z,
          lead ? 0.24 + 0.16 * reach - 0.16 * fold : -0.16 - 0.18 * reach - 0.145 * fold,
          plant,
        )
        y = mix(
          y,
          -0.951 + 0.178 * cos(angle) + 0.264 * sin(angle) + (lead ? 0.18 : 0.28) * fold,
          plant,
        )
        tilt = mix(tilt, angle, plant)
        yaw = mix(yaw, lead ? 0.09 : -0.46 + 0.32 * fold, plant)
      }
      if (feet) {
        const dx = x - P.hips.x,
          dz = z - P.hips.z
        const heading = orbit + yawStep
        y +=
          feet(
            P.hips.x + dx * cos(heading) + dz * sin(heading),
            P.hips.z + dz * cos(heading) - dx * sin(heading),
          ) *
          (1 - soft(-0.91, -0.65, y))
      }
      ik(
        'thigh' + j,
        'shin' + j,
        'foot' + j,
        V(x, y, z),
        V(s * (0.205 - 0.152 * bound + 0.16 * Math.abs(lean) + 0.24 * low) + 0.21 * lean, 0, 1),
        euler(tilt, yaw, 0),
        false,
        s,
      )
    }
    if (offhand) {
      forwardRig = 1
      hingeLift = 0
      return vexMotion({ model, B, P, R, D, put, ik, gun, offhand }, action, {
        vex,
        a,
        move,
        sprint,
        pitch,
        aim,
        kick,
        air,
        down,
        drift,
        yawStep,
      })
    }
    // Forward movement uses the same two-handed sight line as firing.
    // The elbows take up the stride. Keep a little roll and vertical travel
    // without sweeping the barrel off target before the first shot.
    const ready = cat ? mix(soft(0.16, 0.87, front), 1, low) : max(low, sprint)
    const steady = ready * move * (1 - load) * (1 - dash)
    const looseCarry = loose * (1 - ready)
    const carry = looseCarry * move * (1 - 0.68 * dash) + sling,
      swing = sin(a - 1.36) * run
    const pump = sin(2 * a - 1.92) * pace
    const sight = aim + (1 - aim) * 0.74 * steady
    const origin = P.chest
      .clone()
      .add(
        V(
          -0.144 +
            0.058 * pistol -
            0.125 * throwWeight +
            0.025 * carry -
            0.038 * looseCarry * swing -
            0.011 * steady * swing -
            0.039 * sling * swing,
          (cat ? 0.074 : 0.105) -
            (0.34 + 0.3 * steady) * bob +
            0.018 * pump * looseCarry -
            0.025 * land -
            0.158 * throwWeight +
            0.024 * sling * pump,
          -0.015 + 0.036 * sling * swing + 0.027 * swing * looseCarry + 0.008 * swing * steady,
        ),
      )
    const tilted = euler(
      -pitch -
        0.092 * kick +
        0.29 * carry +
        0.47 * throwWeight +
        (0.072 + 0.072 * swing) * sling +
        0.54 * dash -
        0.64 * load +
        0.16 * hurt +
        0.066 * pump * looseCarry +
        0.088 * land +
        0.009 * pump * steady * loose,
      -0.035 -
        0.22 * load -
        0.165 * throwWeight +
        0.062 * lean +
        0.36 * carry +
        (-0.196 + 0.067 * swing) * sling -
        0.112 * swing * looseCarry -
        0.046 * turn +
        0.008 * swing * steady * loose,
      -0.13 +
        0.089 * steady -
        (0.182 + 0.06 * swing) * sling -
        0.7 * load -
        0.11 * lean +
        (0.074 * looseCarry + 0.021 * steady) * pace * sin(a - 0.77) +
        0.065 * bank,
    )
    // Let both hands follow the stock to a low, two-handed carry. The
    // head can follow the camera independently of the lowered barrel.
    const resting = cat
      ? relax *
        (1 - sprint) *
        (1 - load) *
        (1 - dash) *
        (1 - throwWeight) *
        (1 - max(aim, shooting))
      : 0
    if (resting) {
      tilted.slerp(
        euler(0.52 + 0.035 * pump + 0.011 * drift, 0.15 + 0.045 * swing, -0.31 - 0.028 * swing),
        resting,
      )
      origin.x += 0.022 * resting
      origin.y -= (0.098 - 0.014 * pump) * resting
    }
    // Let Rose carry the barrels across her body, toward the open side of
    // the chase camera. The hands follow the stock through the same IK solve.
    const looseStep = cat
      ? (1 - max(aim, shooting)) *
        (1 - load) *
        (1 - throwWeight) *
        (1 - low) *
        (1 - dash) *
        (1 - air)
      : 0
    const stroll = looseStep * resting * pace,
      runCarry = looseStep * race
    const carrySwing = stroll + 1.28 * runCarry
    if (carrySwing) {
      const sweep = sin(a - 0.94)
      tilted.premultiply(
        euler(
          0.052 * pump * carrySwing,
          -(0.72 + 0.13 * sweep) * stroll - (0.93 + 0.17 * sweep) * runCarry,
          -(0.086 * sweep + 0.032 * pump) * carrySwing,
        ),
      )
      origin.x += (0.112 + 0.027 * sweep) * stroll + (0.15 + 0.034 * sweep) * runCarry
      origin.y += (0.024 * pump + 0.015 * sweep) * carrySwing
      origin.z += 0.023 * carrySwing
    }
    const rot = tilted.clone()
    // On a sprint shot, rotate the bore onto target immediately. Keep
    // translating the stock along the carry arc as the torso straightens.
    const sightWeight = max(aim, shooting) * (launch ? 1 - launch.weight : 1)
    if (sling && sightWeight) rot.slerp(euler(-pitch - 0.092 * kick, -0.035, -0.05), sightWeight)
    const grip = origin.add(
      V(
        -0.019,
        0.006 + (0.052 * sight - 0.067 * carry) * (1 - resting) - 0.066 * dash,
        (cat ? 0.255 : 0.28) + 0.107 * pistol - 0.052 * kick - 0.067 * load - 0.032 * carry,
      ).applyQuaternion(tilted),
    )
    // Keep the support wrist within its reachable sphere while strafing.
    put('armL')
    const support = pistol ? V(0.064, -0.045, 0.024) : V(0.078, -0.035, 0.109)
    const extension = support.clone().applyQuaternion(rot).add(grip).sub(P.armL)
    const extra = extension.length() - (R.forearmL.length() + R.handL.length() - 0.006)
    if (extra > 0)
      grip.addScaledVector(extension.normalize(), -extra * (1 - load) * (1 - throwWeight))
    if (throwWeight || pistol) {
      put('armR')
      const d = V(-0.052, -0.022, -0.069).applyQuaternion(rot).add(grip).sub(P.armR)
      const excess = d.length() - R.forearmR.length() - R.handR.length() + 0.006
      if (excess > 0) grip.addScaledVector(d.normalize(), -excess)
    }
    gun.position.copy(grip)
    gun.quaternion.copy(rot)
    const flare = 0.64 + 0.23 * move + (0.29 + 0.13 * sin(a - 0.86)) * carrySwing
    const riflePole = (s) =>
      V(s * flare + 0.26 * swing, -1 + 0.13 * s * pace * cos(a - 0.36), -0.37 - 0.23 * s * swing)
    for (let s of [-1, 1]) {
      const j = s === 1 ? 'L' : 'R'
      const dst = s === -1 ? V(-0.052, -0.022, -0.069) : support
      if (s === 1) {
        dst.x += 0.115 * load
        dst.y -= load * (0.12 + 0.081 * flip)
        dst.z -= load * (0.17 + 0.096 * flip)
      }
      dst.applyQuaternion(rot).add(grip)
      let wrist = rot.clone().multiply(s === 1 ? handL : handR)
      if (s === 1) wrist.premultiply(euler(-0.1, -0.39, 0))
      const pole = riflePole(s)
      ik('arm' + j, 'forearm' + j, 'hand' + j, dst, pole, wrist, true, s)
      const close = s === 1 ? 0.78 - 0.56 * load : 1
      put('grip' + j, euler(0, 0, -s * 0.99 * close))
      put('tip' + j, euler(0, 0, -s * 1.16 * close))
    }
    if (blade) {
      const { x, y, z, a, b, turn, roll, strength, kind, race, trail, idle } = blade
      const rot = euler(PI / 2 - b, a, roll)
      if (block) {
        // Turn the edge out so the braced wrist stays in line with the
        // forearm. From sprint, lift the blade tip up and around the hip.
        rot.multiply(euler(0, -1.51 * strength, 0))
        if (block < 0.12) rot.slerp(euler(0.16, -0.78, 0.12), 4 * strength * (1 - strength) * race)
      }
      rot.multiply(euler(0, 1.19 * (1 - trail) * (1 - strength), 0))
      // Small breathing motion in the low guard. The point stays below the fist.
      if (poise) rot.premultiply(euler(0, 0.014 * drift * poise, 0.018 * drift * poise))
      const grip = P.chest.clone().add(V(x, y, z))
      const right = V(-0.052, -0.022, -0.069).applyQuaternion(rot)
      put('armR')
      // Shoulder-relative targets keep a bend in the elbow through chest
      // rotation. The elbow trails the wrist during the sprint.
      const carry = V(-0.164, -0.252 - 0.041 * idle, 0.226 - 0.025 * idle).lerp(
        V(-0.166, -0.351 + 0.021 * swing, 0.026 + 0.07 * swing).lerp(
          V(-0.126, -0.366 + 0.014 * swing, -0.079 + 0.052 * swing),
          race,
        ),
        trail,
      )
      const reach = carry
        .lerp(grip.add(right).sub(P.armR), strength)
        .clampLength(0.155, R.forearmR.length() + R.handR.length() - 0.006)
      const elbow = V(-1.15, -0.78, -0.395)
        .lerp(V(-0.57, -0.22, -1.18), trail)
        .lerp(block ? V(0.16, -0.91, -0.34) : V(-0.84, -0.9, -0.31 + turn * 0.23), strength)
      const wrist = rot
        .clone()
        .multiply(euler(0, 0.32 * trail * (1 - strength), 0))
        .multiply(handR)
      // Blend both live hand targets before bending the elbows. Use the
      // current step throughout, including a reversal halfway through a draw.
      if (draw < 1) {
        const w = 1 - draw,
          arc = 4 * draw * w
        reach.lerp(P.handR.clone().sub(P.armR), w)
        reach.x -= 0.061 * arc
        reach.y -= 0.048 * arc
        elbow.lerp(riflePole(-1), w)
        // Pass through a common wrist angle. A direct shortest arc can flip
        // as the aiming pitch and the trailing blade cross 180 degrees.
        const pivot = euler(0.85, -0.45, 0),
          palmAngle = pivot.clone().multiply(handR)
        const through = (from, via, to) => from.slerp(via, w).slerp(via.slerp(to, w), w)
        through(rot, pivot, gun.quaternion)
        right.set(-0.052, -0.022, -0.069).applyQuaternion(rot)
        through(wrist, palmAngle, D.handR)
      }
      ik('armR', 'forearmR', 'handR', P.armR.clone().add(reach), elbow, wrist, true, -1)
      gun.position.copy(P.handR).sub(right)
      gun.quaternion.copy(rot)
      const both = kind === 'plunge' ? strength : 0
      const cut = block ? 0 : strength
      const free = P.chest
        .clone()
        .add(
          V(
            0.352 - 0.039 * swing - 0.11 * turn,
            -0.205 + 0.077 * swing - 0.06 * low,
            0.276 - 0.24 * turn - 0.29 * cut,
          ),
        )
      if (plant)
        free.lerp(
          P.armL.clone().add(V(0.18 + 0.22 * lift, -0.26 + 0.23 * lift, -0.18 + 0.24 * lift)),
          plant,
        )
      const lead = guard * (1 - cut)
      free.lerp(
        P.armL.clone().add(V(0.063 - 0.125 * poise, -0.055 + 0.057 * poise - 0.052 * idle, 0.335)),
        lead,
      )
      free.lerp(V(0.051, -0.179, -0.068).applyQuaternion(rot).add(gun.position), both)
      const balance = euler(-0.14 + 0.31 * swing, -0.42 - 0.31 * turn, 0.47)
        .multiply(handL)
        .slerp(euler(-0.53, -0.42, 0.16).multiply(handL), lead)
        .slerp(rot.clone().multiply(handL), both)
      if (block) {
        // Brace the sword arm from below without reaching across the edge.
        const brace = soft(0, 0.21, block) * (1 - soft(0.5, 0.89, block))
        const target = P.handR
          .clone()
          .add(V(0.136, -0.059, -0.01))
          .sub(P.armL)
          .clampLength(0.14, 0.39)
        free.lerp(target.add(P.armL), brace)
        balance.slerp(euler(-0.25, -1.28, 0.58).multiply(handL), brace)
      }
      const pole = V(0.92, -0.87, -0.49)
      if (draw < 1) {
        free.lerp(P.handL, 1 - draw)
        balance.slerp(D.handL, 1 - draw)
        pole.lerp(riflePole(1), 1 - draw)
      }
      ik('armL', 'forearmL', 'handL', free, pole, balance, true, 1)
      put('gripL', euler(0, 0, mix(-0.99 * 0.78, -0.77 + 0.53 * lead, draw)))
      put('tipL', euler(0, 0, mix(-1.16 * 0.78, -0.9 + 0.59 * lead, draw)))
    }
    gun.visible = !blade || !(climb || (roll > 0 && roll < 1))
    if (palm) dropArm({ put, ik, P, D, B }, drop, palm)
    if (launch) aimRocket({ model, put, P, R, D, B }, launch, pitch, rocketTarget)
    else if (toss > 0) throwArm({ put, D }, toss, pitch)
    if (yawStep) {
      const turn = euler(0, yawStep, 0)
      // Let a lowered weapon follow Rose's shoulders. Keep a raised shotgun
      // pointed down the sight even when she is walking without zoom.
      const carry = cat ? max(sprint, relax, draw * (1 - block) * (1 - (blade?.strength || 0))) : 1
      const follow = yawStep * (1 - max(aim, shooting)) * 0.62 * carry
      const upper = euler(0, follow, 0)
      const rel = D.hips
        .clone()
        .invert()
        .multiply(euler(0, follow - yawStep, 0))
        .multiply(D.hips)
      B.spine.quaternion.premultiply(rel)
      B.hips.quaternion.premultiply(turn)
      const pivot = P.spine.clone()
      const offset = pivot.clone().sub(P.hips).applyQuaternion(turn).add(P.hips)
      gun.position.sub(pivot).applyQuaternion(upper).add(offset)
      gun.quaternion.premultiply(upper)
    }
    if (orbit) {
      const pivot = B.hips.position,
        q = euler(0, orbit, 0)
      B.hips.quaternion.premultiply(q)
      gun.position.sub(pivot).applyQuaternion(q).add(pivot)
      gun.quaternion.premultiply(q)
    }
    if (back) {
      back.position.set(0, 0, 0)
      back.quaternion.identity()
    }
    if (roll > 0 && roll < 1) {
      forwardRig = 1
      hingeLift = 0
      tumble({ B, P, D, put, ik, gun, cat }, roll)
      // Let the dock hinge flat as the back takes the weight of the roll.
      // The twin barrels need a little more room than the slim scabbard.
      if (back && roll > 0.394 && roll < 0.786) {
        const normal = V(0, 1, 0).applyQuaternion(B.chest.getWorldQuaternion(Q()).invert())
        const axis = V(0.68, 0.7332, 0).normalize(),
          flat = axis.clone().projectOnPlane(normal).normalize()
        const pivot = V(-0.052, -0.091, -0.3)
        const weight = soft(0.394, 0.49, roll) * (1 - soft(0.603, 0.786, roll))
        const contact = blade
          ? soft(0.426, 0.524, roll) * (1 - soft(0.588, 0.671, roll))
          : soft(0.468, 0.569, roll) * (1 - soft(0.593, 0.677, roll))
        back.quaternion.slerp(Q().setFromUnitVectors(axis, flat), weight)
        back.position.copy(pivot).sub(pivot.applyQuaternion(back.quaternion))
        back.position.z += 0.083 * contact
        const lift = (blade ? 0.163 : 0.138) * contact
        B.hips.position.y += lift
        gun.position.y += lift
      }
    }
    if (climb) climb.apply({ B, P, R, D, ik, put, gun, cat, scale: model.parent.parent.scale.y })
  }
}
const soft = (l, h, x) => {
  let t = Math.max(0, Math.min(1, (x - l) / (h - l)))
  return t * t * (3 - 2 * t)
}
function strideYaw(cat, speed, side, forward, crouch, sprint, diagonal) {
  // Use the same travel axis for foot placement, cadence and contact time.
  // Ease out as Rose stops or rotates into a true side or backward step.
  const walk = cat
    ? diagonal * (1 - crouch) * soft(0.18, 2.25, speed) * soft(0.045, 0.69, forward)
    : 0
  return mix(walk, soft(0.34, 0.65, forward), sprint) * Math.atan2(side, forward)
}
export function cadence(cat, speed, side = 0, forward = 1, crouch = 0, sprint = 0, diagonal = 1) {
  const ang = strideYaw(cat, speed, side, forward, crouch, sprint, diagonal)
  if (ang)
    [side, forward] = [cos(ang) * side - sin(ang) * forward, cos(ang) * forward + sin(ang) * side]
  const cross = min(
    2.36,
    (cat ? 1.02 : 0.938) + 0.188 * speed + 0.324 * Math.abs(side) + 0.128 * max(0, -forward),
  )
  const normal = mix(
    cross,
    cat ? 1.28 + 0.11 * speed : 1.04 + 0.162 * speed,
    driveWeight(cat, speed, side, forward),
  )
  return mix(
    normal + (cat ? 0.107 : 0.069) * sprint,
    0.93 + 0.343 * speed + 0.454 * Math.abs(side),
    crouch,
  )
}
export function stance(cat, speed, side = 0, forward = 1, crouch = 0, sprint = 0, diagonal = 1) {
  const freq = cadence(cat, speed, side, forward, crouch, sprint, diagonal)
  const ang = strideYaw(cat, speed, side, forward, crouch, sprint, diagonal)
  if (ang)
    [side, forward] = [cos(ang) * side - sin(ang) * forward, cos(ang) * forward + sin(ang) * side]
  const lateral = Math.abs(side)
  const duration = 0.487 - 0.174 * soft(0.94, 4.41, speed) - 0.078 * lateral
  const span =
    (cat ? 0.72 : 0.74) - 0.335 * lateral - 0.066 * lateral ** 3 - 0.067 * max(0, -forward)
  const normal = mix(
    min(duration, (span * freq * (cat ? 1 : 1.06)) / max(0.1, speed)),
    cat ? 0.309 : min(0.397, (0.711 * freq * 1.06) / max(0.1, speed)),
    driveWeight(cat, speed, side, forward),
  )
  if (!cat)
    return mix(
      normal - 0.048 * sprint,
      min(0.529, ((0.664 - 0.195 * lateral) * freq) / max(0.1, speed)),
      crouch,
    )
  // Limit stance by the distance the leg can cover at sprint speed.
  const run = min(normal - 0.067 * sprint, (0.796 * freq) / max(0.1, speed))
  return mix(run, min(0.529, ((0.626 - 0.184 * lateral) * freq) / max(0.1, speed)), crouch)
}
