import * as T from 'three'
const V = (...a) => new T.Vector3(...a),
  Q = () => new T.Quaternion(),
  euler = (x, y, z) => Q().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
const { sin, cos, PI, min, max, sqrt } = Math,
  TAU = 2 * PI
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
export function motion(model, cat, gun) {
  const B = {},
    P = {},
    R = {},
    D = {},
    parents = {}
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
    const up = arm ? V(-s * 0.13, 1, 0.04) : V(0, 0, 1)
    const rest = arm ? V(0, 1, 0) : V(0, 0, 1)
    put(a, swivel(near, up, R[b], rest), true)
    put(b, swivel(far, arm ? V(-s * 0.25, 0.9, -0.05) : up, R[c], rest), true)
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
  } = {}) {
    const osc = (hz, offset = 0) =>
      loop === null ? sin(t * hz + offset) : sin(loop * TAU + offset) * (move > 0.5 ? 0.24 : 0.85)
    const load = sin(reload * PI),
      flip = sin(reload * PI * 2),
      drift = osc(1.8)
    const a = phase * TAU,
      contact = stance(cat, speed, side, forward),
      freq = cadence(cat, speed, side, forward)
    const fast = soft(0.8, cat ? 4.3 : 2.9, speed),
      stride = move * (1 - 0.93 * air) * (1 - 0.8 * dash)
    const lateral = Math.abs(side),
      lean = side * move,
      pace = stride * (0.45 + 0.55 * fast),
      run = pace * (1 - 0.46 * lateral)
    const loose = (1 - aim) * (1 - load),
      front = max(0, forward)
    // The pelvis moves toward the loaded leg, dropping between contact and toe-off.
    // Chest rotation leads the follow-through of the elbow and stops below the neck.
    const shift = cos(a - PI * contact + 0.09) * stride
    const hipTwist = -cos(a + 0.35) * pace * (0.2 * forward + 0.065 * side)
    const chestTwist =
      cos(a + 0.04) * pace * (0.55 + 0.45 * loose) * (0.172 * forward + 0.082 * side)
    const rise = -cos(2 * a - TAU * contact + 0.25)
    const dip = sin(a * 2 - 0.8) * pace
    const bob = (0.017 + 0.024 * fast - 0.011 * lateral) * rise * stride
    const breath = osc(2.75) * 0.009 * (1 - 0.53 * move),
      sway = osc(1.61) * 0.011 * (1 - move)
    const bankAngle = 0.122 * lean + 0.116 * bank + 0.072 * turn
    const pelvisRoll = 0.07 * shift - 0.05 * lean - 0.02 * bank - 0.18 * down
    const compression = 0.208 * dash + 0.053 * air + 0.133 * land + 0.28 * down
    const base = (cat ? 0.084 : 0.069) + 0.015 * Math.abs(lean)
    B.hips.position
      .copy(R.hips)
      .add(
        V(
          (0.036 + 0.01 * lateral) * shift + sway + 0.025 * bank,
          -base + breath + bob - 0.018 * stride - 0.018 * Math.abs(drive) - compression,
          -0.016 + 0.015 * dip + 0.018 * drive - 0.032 * land,
        ),
      )
    put(
      'hips',
      euler(0.027 - 0.038 * dip, -0.09 + hipTwist + 0.23 * lean - 0.32 * turn, pelvisRoll),
    )
    const push = 0.205 * move * front + 0.135 * drive + 0.128 * land + 0.38 * dash
    put(
      'spine',
      euler(
        0.105 + push + 0.037 * dip - 0.26 * pitch - 0.19 * hurt + 0.46 * down,
        -0.102 - 0.56 * hipTwist + 0.46 * chestTwist - 0.112 * lean + 0.146 * turn,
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
        -0.12 - 0.44 * hipTwist + 0.54 * chestTwist - 0.118 * lean + 0.174 * turn + 0.064 * load,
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
        0.157 - chestTwist * 0.44,
        0.28 * bankAngle,
      ),
    )
    put(
      'head',
      euler(
        -0.38 * pitch -
          0.056 -
          0.22 * push +
          0.16 * load +
          0.015 * drift -
          0.032 * pace * sin(2 * a - 1.7),
        0.125 + 0.031 * drift - chestTwist * 0.42 + 0.032 * turn,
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
            0.035 * osc(4) +
            0.54 * pitch +
            0.046 * pace * sin(2 * a - 1.98) -
            0.09 * drive,
          -0.062 * sin(a - 0.32) * pace - 0.083 * turn,
          0.042 * drift + 0.067 * pace * cos(a - 1.44),
        ),
      )
      put(
        'locks',
        euler(
          -0.082 +
            0.16 * pitch -
            0.13 * move -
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
          0.013 + 0.075 * drift + 0.14 * move + 0.09 * pace * sin(2 * a - 1.16) + 0.14 * air,
          0.51 +
            0.28 * osc(2.15) +
            lean * 0.32 -
            0.22 * turn -
            0.6 * hipTwist +
            0.137 * pace * sin(a - 0.33),
          0.076 * pace * sin(a - 0.1),
        ),
      )
      put(
        'tail1',
        euler(
          0.12 +
            0.22 * move +
            0.08 * osc(2.35, -0.6) +
            0.116 * pace * sin(2 * a - 1.98) -
            0.15 * land,
          0.11 + 0.19 * osc(2.15, -0.8) + 0.18 * pace * sin(a - 1.03) - 0.14 * turn,
          -0.04 + 0.08 * osc(4),
        ),
      )
      put(
        'tail2',
        euler(
          -0.13 - 0.26 * move + 0.17 * osc(2.5, -1.3) + 0.135 * pace * sin(2 * a - 2.71),
          0.11 * drift + 0.144 * pace * sin(a - 1.76),
          0.13 * osc(3, -1) + 0.14 * pace * cos(a - 1.23),
        ),
      )
      put(
        'tail3',
        euler(
          -0.225 + 0.13 * osc(2.5, -2) + 0.15 * pace * sin(2 * a - 3.46),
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
      const tilt =
        (toe - (0.095 + 0.063 * fast) * front * strike + 0.135 * backward * strike) * stride +
        0.42 * air
      const toeZ = tilt > 0 ? (cat ? 0.264 : 0.187) : cat ? -0.087 : -0.092,
        sole = cat ? 0.178 : 0.149
      const lift = (0.048 + (0.119 - 0.043 * lateral) * fast) * pickup
      const height = sole * cos(tilt) + toeZ * sin(tilt)
      const pivot =
        (sole * sin(tilt) + toeZ * (1 - cos(tilt))) *
        (1 - soft(0, 0.32, v) * (1 - soft(0.68, 0.95, v)))
      const yaw =
        s * (0.119 + 0.044 * (1 - move)) -
        0.077 +
        0.164 * lean -
        0.22 * turn +
        0.082 * float * stride * s
      const travelBlend = (1 - 0.93 * air) * (1 - 0.8 * dash) * min(1, move * 3.24)
      const lateralOffset =
        s * (0.15 - 0.043 * stride + 0.121 * Math.abs(lean) + 0.026 * lean * lean + 0.068 * dash)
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
      const twirl = turnStep * (1 - move) * (1 - air),
        swivel = -turn * 0.34 * (1 - move)
      const px = x,
        pz = z - (cat ? 0.064 : -0.03)
      x = px * cos(swivel) + pz * sin(swivel)
      z += pz * (cos(swivel) - 1) - px * sin(swivel)
      const y =
        -0.951 +
        height +
        0.085 * twirl * float +
        stride * lift +
        air * (s === 1 ? 0.234 : 0.086) +
        0.08 * dash * (s === 1 ? 1 : 0)
      ik(
        'thigh' + j,
        'shin' + j,
        'foot' + j,
        V(x, y, z),
        V(s * (0.205 + 0.16 * Math.abs(lean)) + 0.21 * lean, 0, 1),
        euler(tilt, yaw, 0),
        false,
        s,
      )
    }
    // Carry diagonally while running. The sight settles independently of the hips.
    const carry = loose * move * (1 - 0.68 * dash),
      swing = sin(a - 1.36) * run
    const pump = sin(2 * a - 1.92) * pace
    const origin = P.chest
      .clone()
      .add(
        V(
          -0.144 + 0.025 * carry - 0.038 * loose * swing,
          (cat ? 0.074 : 0.105) - 0.34 * bob + 0.018 * pump * loose - 0.025 * land,
          -0.015 + 0.027 * swing * loose,
        ),
      )
    const rot = euler(
      -pitch -
        0.092 * kick +
        0.29 * carry +
        0.54 * dash -
        0.64 * load +
        0.16 * hurt +
        0.066 * pump * loose +
        0.088 * land,
      -0.035 - 0.22 * load + 0.062 * lean + 0.36 * carry - 0.112 * swing * loose - 0.046 * turn,
      -0.13 - 0.7 * load - 0.11 * lean + 0.074 * pace * sin(a - 0.77) * loose + 0.065 * bank,
    )
    const grip = origin.add(
      V(
        -0.019,
        0.006 + 0.052 * aim - 0.067 * carry - 0.066 * dash,
        (cat ? 0.255 : 0.28) - 0.052 * kick - 0.067 * load - 0.032 * carry,
      ).applyQuaternion(rot),
    )
    // Keep the support wrist within its reachable sphere while strafing.
    put('armL')
    const extension = V(0.078, -0.035, 0.109).applyQuaternion(rot).add(grip).sub(P.armL)
    const extra = extension.length() - (R.forearmL.length() + R.handL.length() - 0.006)
    if (extra > 0) grip.addScaledVector(extension.normalize(), -extra * (1 - load))
    gun.position.copy(grip)
    gun.quaternion.copy(rot)
    for (let s of [-1, 1]) {
      const j = s === 1 ? 'L' : 'R'
      const dst = s === -1 ? V(-0.052, -0.022, -0.069) : V(0.078, -0.035, 0.109)
      if (s === 1) {
        dst.x += 0.115 * load
        dst.y -= load * (0.12 + 0.081 * flip)
        dst.z -= load * (0.17 + 0.096 * flip)
      }
      dst.applyQuaternion(rot).add(grip)
      let wrist = rot.clone().multiply(s === 1 ? handL : handR)
      if (s === 1) wrist.premultiply(euler(-0.1, -0.39, 0))
      ik(
        'arm' + j,
        'forearm' + j,
        'hand' + j,
        dst,
        V(
          s * (0.64 + 0.23 * move) + 0.26 * swing,
          -1 + 0.13 * s * pace * cos(a - 0.36),
          -0.37 - 0.23 * s * swing,
        ),
        wrist,
        true,
        s,
      )
      const close = s === 1 ? 0.78 - 0.56 * load : 1
      put('grip' + j, euler(0, 0, -s * 0.99 * close))
      put('tip' + j, euler(0, 0, -s * 1.16 * close))
    }
  }
}
const soft = (l, h, x) => {
  let t = Math.max(0, Math.min(1, (x - l) / (h - l)))
  return t * t * (3 - 2 * t)
}
export function cadence(cat, speed, side = 0, forward = 1) {
  return min(
    2.36,
    (cat ? 1.02 : 0.938) + 0.188 * speed + 0.324 * Math.abs(side) + 0.128 * max(0, -forward),
  )
}
export function stance(cat, speed, side = 0, forward = 1) {
  const lateral = Math.abs(side),
    freq = cadence(cat, speed, side, forward)
  const duration = 0.487 - 0.174 * soft(0.94, 4.41, speed) - 0.078 * lateral
  const span =
    (cat ? 0.72 : 0.74) - 0.335 * lateral - 0.066 * lateral ** 3 - 0.067 * max(0, -forward)
  return min(duration, (span * freq * (cat ? 1 : 1.06)) / max(0.1, speed))
}
