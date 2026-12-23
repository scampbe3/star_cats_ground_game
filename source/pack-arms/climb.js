import * as T from 'three'
const v = (...a) => new T.Vector3(...a)
const rot = (x, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
const { sin, PI } = Math
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
// Shape-preserving Hermite interpolation. Stop at extrema and keep the
// velocity continuous through the weight transfer over the lip.
function track(t, ...keys) {
  const slope = (i) => (keys[i + 3] - keys[i + 1]) / (keys[i + 2] - keys[i])
  function tangent(i) {
    if (i === 0 || i >= keys.length - 2) return 0
    const a = slope(i - 2),
      b = slope(i)
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  let i = 0
  while (i < keys.length - 4 && t > keys[i + 2]) i += 2
  const h = keys[i + 2] - keys[i],
    f = (t - keys[i]) / h
  return (
    keys[i + 1] +
    (keys[i + 3] - keys[i + 1]) * f * f * (3 - 2 * f) +
    h * f * (1 - f) * ((1 - f) * tangent(i) - f * tangent(i + 2))
  )
}
// Local +Z points into the ledge. All anchors below are relative to the
// top front edge, so the same animation fits every face and approach height.
export function sampleClimb(u, rise = 1.45, reach = 0.43) {
  const y = track(
    u,
    0,
    -rise,
    0.085,
    -1.405,
    0.185,
    -1.45,
    0.315,
    -1.244,
    0.47,
    -0.773,
    0.605,
    -0.347,
    0.735,
    -0.116,
    0.9,
    0,
    1,
    0,
  )
  const z = track(
    u,
    0,
    -reach,
    0.118,
    -0.404,
    0.26,
    -0.435,
    0.435,
    -0.383,
    0.58,
    -0.227,
    0.71,
    0.069,
    0.88,
    0.424,
    1,
    0.62,
  )
  return { u, y, z, apply: poseClimb }
}
function poseClimb({ B, P, D, R, ik, put, gun, cat, scale }) {
  const { u, y, z } = this
  const blend = (this.entry ?? 1) * smooth(0, 0.124, u) * (1 - smooth(0.832, 1, u))
  if (blend <= 0) return
  const q0 = Object.fromEntries(Object.entries(B).map(([n, b]) => [n, b.quaternion.clone()]))
  const hips = B.hips.position,
    original = hips.clone()
  const k = (...keys) => track(u, ...keys)
  const press = smooth(0.235, 0.57, u) * (1 - smooth(0.67, 0.923, u))
  const lean = k(
    0,
    0.19,
    0.16,
    0.09,
    0.355,
    0.41,
    0.55,
    1.09,
    0.655,
    1.185,
    0.806,
    0.85,
    0.931,
    0.21,
    1,
    0.12,
  )
  const tuck = k(
    0,
    0.09,
    0.19,
    0.03,
    0.394,
    0.112,
    0.531,
    0.29,
    0.643,
    0.397,
    0.735,
    0.352,
    0.878,
    0.161,
    1,
    0.085,
  )
  const shift = k(0, 0, 0.345, -0.038, 0.586, 0.024, 0.731, 0.1, 0.9, 0.025, 1, 0)
  const hipsAngle = 0.034 + 0.217 * press
  // Aegis carries the shoulders farther back. Shift into the grip before
  // pushing up so its left palm stays on the lip through the transfer.
  const draw = cat ? 0 : k(0, 0, 0.12, 0.021, 0.25, 0.021, 0.4, 0.047, 0.465, 0.047, 0.55, 0, 1, 0)
  const sink = cat ? 0 : k(0, 0, 0.345, 0, 0.423, 0.019, 0.491, 0.02, 0.541, 0.047, 0.616, 0, 1, 0)
  hips.copy(R.hips).add(v(shift, -tuck - sink - Math.min(0.135, this.fold || 0), -0.041 + draw))
  put('hips', rot(hipsAngle, -0.17 * press, 0.07 * sin(PI * 2 * u)))
  put('spine', rot(lean - hipsAngle, -0.061 + 0.14 * press, -0.07 * press))
  put('chest', rot(0.029 * press, 0.084 * press, 0.044 * press))
  put('neck', rot(-0.43 * lean - 0.05, 0.033))
  put('head', rot(-0.37 * lean - 0.114 + 0.244 * press, 0.058, -0.045 * press))
  if (cat) {
    put('mane', rot(-0.27 * lean - 0.082, 0.084 * sin(6 * u), 0.13 * press))
    put('locks', rot(-0.178 - 0.29 * lean, 0.14 * sin(7 * u), 0.084))
    for (let j = 0; j < 5; j++) {
      const a = u * 8 - j * 0.74
      put(
        'tail' + j,
        rot(
          (j < 2 ? 0.185 : -0.102) + 0.161 * sin(a),
          j === 0 ? 0.564 + 0.164 * sin(a) : 0.145 * sin(a - 0.74),
          0.157 * sin(a - 2),
        ),
      )
    }
  }
  // The lead boot clears the rim toe-first, takes the weight, then the
  // trailing leg swings up and settles. Root translation is shared with physics.
  // The edge moves in metres, while bone lengths and sole thicknesses
  // are model-local. Aegis has both longer limbs and a larger game scale.
  const local = (x, h, d) => v(x, (h - y) / scale - 0.952, (d - z) / scale)
  for (const s of [-1, 1]) {
    const left = s === 1,
      j = left ? 'L' : 'R'
    const h = left
      ? k(
          0,
          y + 0.25,
          0.177,
          -1.08,
          0.304,
          -0.72,
          0.472,
          -0.31,
          0.585,
          0.236,
          0.638,
          0.266,
          0.718,
          0.178,
          0.872,
          0.178,
          1,
          0.178,
        )
      : k(
          0,
          y + 0.213,
          0.19,
          -1.233,
          0.327,
          -1.185,
          0.537,
          -0.677,
          0.712,
          -0.31,
          0.792,
          0.215,
          0.814,
          0.308,
          0.855,
          0.324,
          0.95,
          0.178,
          1,
          0.178,
        )
    const d = left
      ? k(
          0,
          z + 0.061,
          0.22,
          -0.33,
          0.422,
          -0.351,
          0.52,
          -0.319,
          0.585,
          -0.159,
          0.664,
          0.178,
          0.731,
          0.422,
          0.86,
          0.422,
          1,
          0.79,
        )
      : k(
          0,
          z - 0.095,
          0.29,
          -0.437,
          0.51,
          -0.57,
          0.697,
          -0.391,
          0.764,
          -0.269,
          0.84,
          0.044,
          0.963,
          0.475,
          1,
          0.54,
        )
    const tilt = left
      ? k(0, 0, 0.19, 0.588, 0.467, 0.946, 0.61, 0.115, 0.69, 0, 1, 0)
      : k(0, 0, 0.23, 0.694, 0.54, 1.31, 0.735, 1.36, 0.822, 0.474, 0.937, 0, 1, 0)
    const lift = left
      ? smooth(0.26, 0.5, u) * (1 - smooth(0.626, 0.79, u))
      : smooth(0.51, 0.74, u) * (1 - smooth(0.766, 0.932, u))
    const x = s * (0.143 + 0.117 * lift)
    const boot = h + (cat ? 0 : 0.149 * scale - 0.178 + 0.009 * smooth(0.8, 0.865, u))
    ik(
      'thigh' + j,
      'shin' + j,
      'foot' + j,
      local(x, boot, d),
      v(s * (0.62 + 2.52 * lift), 0.19 + lift, 1),
      rot(tilt, s * (0.14 + 0.19 * lift)),
      false,
      s,
    )
  }
  // Rotate the carbine onto the right flank while freeing both hands.
  const sling = (this.entry ?? 1) * smooth(0, 0.147, u) * (1 - smooth(0.74, 0.982, u))
  gun.position.lerp(hips.clone().add(v(-0.31, 0.081, -0.089)), sling)
  gun.quaternion.slerp(rot(-1.922, -0.119, -0.192), sling)
  for (const s of [-1, 1]) {
    const j = s === 1 ? 'L' : 'R'
    const release = smooth(s > 0 ? (this.entry ? 0.514 : 0.461) : 0.532, s > 0 ? 0.655 : 0.706, u)
    const place = smooth(0.018, s > 0 ? 0.118 : 0.167, u)
    const grip = local(s * 0.234, 0.063 + (cat ? 0.046 : 0.115) * (1 - smooth(0.061, 0.12, u)), 0.018)
    const palm = rot(0.084, (-s * PI) / 2, 0)
    const free = hips.clone().add(v(s * 0.31, 0.127, 0.313))
    const target = grip.lerp(free, release)
    const ready = s === 1 && gun.userData.unit === 2 ? 0 : smooth(0.718, 0.939, u)
    const onGun = (s === 1 ? v(0.078, -0.035, 0.109) : v(-0.052, -0.022, -0.069))
      .applyQuaternion(gun.quaternion)
      .add(gun.position)
    const fist = gun.quaternion
      .clone()
      .multiply(rot(0, 0, s > 0 ? -1.92 : 1.18))
      .multiply(rot(0, (-s * PI) / 2))
    if (s > 0) fist.premultiply(rot(-0.1, -0.39, 0))
    target.lerp(onGun, ready)
    palm.slerp(fist, ready)
    const elbow = v(s * (0.89 - 0.275 * press), -0.87 + 0.968 * press, -0.63)
    ik('arm' + j, 'forearm' + j, 'hand' + j, target, elbow, palm, true, s)
    const close = 0.14 + 0.7 * (1 - place + ready)
    put('grip' + j, rot(0, 0, -s * 0.96 * close))
    put('tip' + j, rot(0, 0, -s * 1.16 * close))
  }
  hips.lerp(original, 1 - blend)
  for (const n in B) {
    const free = gun.userData.unit === 2 && /^(arm|forearm|hand|grip|tip)L$/.test(n)
    B[n].quaternion.slerp(q0[n], 1 - blend * (free ? 1 - smooth(0.655, 0.9, u) : 1))
  }
}
