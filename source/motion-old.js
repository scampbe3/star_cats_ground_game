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
  } = {}) {
    // Loopable secondary motion for clips exported to GLB.
    const oscillate = (hz, offset = 0) =>
      loop === null ? sin(t * hz + offset) : sin(loop * TAU + offset) * (move > 0.5 ? 0.32 : 0.8)
    const a = phase * TAU,
      wave = sin(a),
      bounce = cos(2 * a),
      breath = oscillate(3.2) * 0.006,
      lean = side * move
    const load = sin(reload * PI),
      flip = sin(reload * PI * 2),
      drift = oscillate(1.8)
    const h = cat ? 0.085 : 0.067
    B.hips.position
      .copy(R.hips)
      .add(
        V(
          -0.025 * wave * move,
          0.0 -
            h +
            breath +
            (0.028 * bounce - 0.015) * move -
            0.24 * dash -
            0.11 * air -
            0.28 * down,
          -0.012,
        ),
      )
    put(
      'hips',
      euler(
        0.025,
        -0.085 + 0.14 * move * wave * forward,
        -0.035 * wave * move - 0.09 * lean - 0.18 * down,
      ),
    )
    put(
      'spine',
      euler(
        0.105 +
          0.18 * move * max(0, forward) +
          0.53 * dash -
          0.26 * pitch -
          0.19 * hurt +
          0.46 * down,
        -0.107 - 0.09 * move * wave * forward,
        -0.064 * lean + 0.05 * hurt,
      ),
    )
    put(
      'chest',
      euler(
        -0.19 * pitch - 0.033 * kick + 0.065 * load,
        -0.12 - 0.046 * move * wave * forward + 0.064 * load,
        0.03 * load + 0.09 * hurt,
      ),
    )
    put('neck', euler(-0.026 - 0.073 * move - 0.2 * dash - 0.16 * pitch, 0.157, 0.018 * lean))
    put(
      'head',
      euler(
        -0.38 * pitch - 0.056 - 0.15 * dash + 0.16 * load + 0.011 * drift,
        0.125 + 0.022 * drift,
        0.028 + 0.032 * lean,
      ),
    )
    if (cat) {
      put(
        'mane',
        euler(
          -0.094 - 0.07 * move - 0.035 * oscillate(4) + 0.54 * pitch,
          -0.04 * wave * move,
          0.046 * drift,
        ),
      )
      put(
        'locks',
        euler(
          -0.07 + 0.16 * pitch - 0.09 * move - 0.065 * oscillate(5),
          0.054 * drift,
          0.08 * lean,
        ),
      )
      put(
        'tail0',
        euler(
          0.02 + 0.098 * drift + 0.1 * move,
          0.48 + 0.31 * oscillate(2.15) + lean * 0.35,
          0.09 * wave * move,
        ),
      )
      put(
        'tail1',
        euler(
          0.11 + 0.14 * move + 0.08 * oscillate(2.35, -0.6),
          0.12 + 0.19 * oscillate(2.15, -0.8),
          -0.04 + 0.08 * oscillate(4),
        ),
      )
      put(
        'tail2',
        euler(
          -0.11 - 0.35 * move + 0.19 * oscillate(2.5, -1.3),
          0.11 * drift,
          0.13 * oscillate(3, -1),
        ),
      )
      put(
        'tail3',
        euler(
          -0.21 + 0.13 * oscillate(2.5, -2),
          0.12 * oscillate(3, PI / 2),
          0.15 * oscillate(3, -1.6),
        ),
      )
      put(
        'tail4',
        euler(
          -0.16 + 0.18 * oscillate(3, -2.4),
          0.13 * oscillate(3, -2.4),
          0.28 * oscillate(3, -2),
        ),
      )
    }
    for (let s of [-1, 1]) {
      const j = s === 1 ? 'L' : 'R'
      let u = (phase + (s === 1 ? 0 : 0.5)) % 1,
        contact = (cat ? 0.36 : 0.42) - 0.052 * Math.abs(side),
        v = Math.max(0, (u - contact) / (1 - contact))
      const stride = min(0.362, 0.176 + 0.052 * speed) * (1 + 0.148 * min(0, forward))
      const sweep =
        u < contact ? 1 - (2 * u) / contact : -cos(PI * v) - 1.6 * v * (1 - v) * (1 - 2 * v) ** 5
      let z = sweep * stride
      let lift = sin(PI * v) ** 1.55,
        heel = lift * (0.63 + 0.37 * cos(PI * v))
      let flat = 0.15 * (1 - move) + 0.131 * move + 0.088 * Math.abs(lean)
      const travel = min(0.208, speed * 0.07)
      let lateral = side * travel * sweep
      if (s * lateral < 0) lateral *= 0.77
      let x = s * (flat + 0.118 * dash) + lateral * move
      let back =
        (cat ? 0.058 : -0.03) +
        s * (0.133 * (1 - move) + 0.055 * Math.abs(lean)) +
        forward * z * move +
        s * (0.22 * dash + 0.15 * air)
      let ankle =
        (cat ? -0.774 : -0.803) +
        0.001 +
        move * ((0.265 - 0.094 * Math.abs(side)) * heel + 0.08 * lift) +
        0.19 * air * (s === 1 ? 1 : 0.24)
      let tilt = (forward * 0.96 * heel + 0.27 * lift) * move + 0.31 * air
      // Pitch the boot around the toe on lift-off and keep the sole above the deck.
      ankle += max(
        0,
        (cat ? 0.254 : 0.17) * sin(tilt) -
          (cat ? 0.178 : 0.149) * (1 - cos(tilt)) -
          0.284 * lift * move,
      )
      ik(
        'thigh' + j,
        'shin' + j,
        'foot' + j,
        V(x, ankle, back),
        V(s * 0.26, 0, 1),
        euler(tilt, s * 0.16 - 0.085 + 0.11 * lean, 0),
        false,
        s,
      )
    }
    const origin = P.chest.clone().add(V(-0.144, cat ? 0.074 : 0.105, -0.015))
    const rot = euler(
      -pitch - 0.092 * kick + 0.17 * move * (1 - aim) + 0.62 * dash - 0.64 * load + 0.16 * hurt,
      -0.035 - 0.22 * load + 0.08 * lean,
      -0.13 - 0.7 * load - 0.11 * lean + 0.022 * wave * move,
    )
    const grip = origin.add(
      V(
        -0.019,
        0.006 + 0.052 * aim - 0.032 * move - 0.066 * dash,
        (cat ? 0.255 : 0.28) - 0.052 * kick - 0.067 * load,
      ).applyQuaternion(rot),
    )
    // Keep the support wrist within its reachable sphere while strafing.
    put('armL')
    const extension = V(0.078, -0.035, 0.109).applyQuaternion(rot).add(grip).sub(P.armL)
    const extra = extension.length() - (R.forearmL.length() + R.handL.length() - 0.004)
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
        V(s * (0.64 + 0.3 * move), -1, -0.37),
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
