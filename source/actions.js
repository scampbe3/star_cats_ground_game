import * as T from 'three'
const V = (...x) => new T.Vector3(...x)
const q = (x, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
const { sin, cos, PI } = Math,
  smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
// Smooth timing knots. Preserve extrema without overshooting joint limits.
function track(t, ...k) {
  let i = 0
  while (i < k.length - 4 && t > k[i + 2]) i += 2
  function tangent(j) {
    if (!j || j >= k.length - 2) return 0
    const a = (k[j + 1] - k[j - 1]) / (k[j] - k[j - 2]),
      b = (k[j + 3] - k[j + 1]) / (k[j + 2] - k[j])
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  const h = k[i + 2] - k[i],
    x = (t - k[i]) / h
  return (
    k[i + 1] +
    (k[i + 3] - k[i + 1]) * x * x * (3 - 2 * x) +
    h * x * (1 - x) * ((1 - x) * tangent(i) - x * tangent(i + 2))
  )
}
// Pull the support hand down beside the hip, roll the palm up, then
// let the fingers uncurl as the wrist sweeps out from underneath the base.
export function dropArm({ put, ik, P, D, B }, u, weight) {
  const k = (...keys) => track(u, ...keys)
  const shoulder = P.armL
  const target = V(
    k(0, 0.07, 0.19, 0.17, 0.33, 0.15, 0.46, 0.225, 0.64, 0.17, 1, 0.08),
    k(0, -0.2, 0.2, -0.337, 0.3, -0.386, 0.42, -0.302, 0.58, -0.215, 0.76, -0.23, 1, -0.11),
    k(0, 0.12, 0.17, -0.128, 0.24, -0.073, 0.34, 0.14, 0.48, 0.23, 0.69, 0.18, 1, 0.27),
  )
  target.clampLength(0.18, 0.432).add(shoulder)
  const wrist = q(
    k(0, 0.24, 0.2, 0.22, 0.34, 0.04, 0.52, -0.35, 0.74, 0.1, 1, 0.12),
    k(0, 0, 0.23, -0.14, 0.34, -0.25, 0.49, 0.19, 0.72, -0.3, 1, -0.3),
    -0.08,
  ).multiply(q(0, PI / 2, PI))
  const dest = P.handL.clone().lerp(target, weight)
  const pole = V(0.69, -1, -0.36).lerp(V(0.91, -0.42, -1.32), weight)
  ik('armL', 'forearmL', 'handL', dest, pole, D.handL.clone().slerp(wrist, weight), true, 1)
  const curl = k(0, 0.65, 0.19, 0.45, 0.28, 0.4, 0.36, 0.025, 0.57, 0.08, 0.75, 0.46, 1, 0.7)
  for (const [bone, angle] of [
    ['gripL', -0.99],
    ['tipL', -1.16],
  ]) {
    put(bone, B[bone].quaternion.clone().slerp(q(0, 0, angle * curl), weight))
  }
}
// The throwing shoulder leads, then the forearm unfolds and the wrist
// overtakes the elbow. Release is at 0.50 seconds of the 0.82s action.
export function throwArm({ put, D }, u, pitch) {
  const k = (...keys) => track(u, ...keys)
  const w = smooth(0, 0.21, u) * (1 - smooth(0.78, 1, u))
  const lead = smooth(0.42, 0.58, u) * (1 - smooth(0.665, 0.835, u))
  const arm = k(
    0,
    -0.22,
    0.195,
    0.054,
    0.34,
    1.14,
    0.443,
    2.11,
    0.522,
    3.51,
    0.61,
    4.56,
    0.727,
    5.49,
    0.851,
    5.71,
    1,
    5.74,
  )
  const fore = k(
    0,
    -1.43,
    0.16,
    -1.32,
    0.31,
    -0.085,
    0.395,
    1.52,
    0.518,
    2.43,
    0.61,
    4.03,
    0.714,
    5.38,
    0.805,
    5.48,
    1,
    4.98,
  )
  const bank = k(
    0,
    -1.21,
    0.215,
    -0.49,
    0.38,
    -0.57,
    0.5,
    -0.98,
    0.61,
    -1.375,
    0.744,
    -1.87,
    1,
    -1.33,
  )
  const twist = k(0, -0.46, 0.212, -0.26, 0.4, -0.12, 0.588, 0.061, 0.737, -0.33, 1, -0.23)
  const elbow = q(arm - 0.54 * pitch * lead, twist, bank)
  const lower = q(fore - 0.64 * pitch * lead, twist * 0.92, -1.36 - 0.255 * lead)
  const wrist = q(fore + 0.069 - 0.59 * pitch * lead, twist, -1.34 - 0.31 * lead)
  const putArm = (n, r) => put(n, D[n].clone().slerp(r, w), true)
  putArm('armL', elbow)
  putArm('forearmL', lower)
  putArm('handL', wrist)
  const close = 0.74 - 0.68 * smooth(0.575, 0.641, u) * (1 - smooth(0.802, 0.986, u))
  put('gripL', q(0, 0, -0.99 * close))
  put('tipL', q(0, 0, -1.16 * close))
}
// Fold the limbs in a frame attached to the pelvis, then turn the entire
// body through one revolution. The weapon travels in the same frame.
export function tumble({ B, P, D, put, ik, gun, cat }, u) {
  const k = (...keys) => track(u, ...keys)
  const weight = smooth(0, 0.174, u) * (1 - smooth(0.812, 1, u))
  const saved = weight < 1 ? Object.values(B).map((b) => b.quaternion.clone()) : null
  const p0 = B.hips.position.clone()
  const tilt = k(
    0,
    0,
    0.115,
    0.135,
    0.217,
    0.545,
    0.335,
    1.34,
    0.465,
    2.73,
    0.573,
    3.95,
    0.7,
    5.24,
    0.835,
    6.073,
    1,
    2 * PI,
  )
  const shoulder = k(0, 0, 0.175, 0.12, 0.34, 0.451, 0.5, 0.375, 0.65, -0.207, 0.85, -0.1, 1, 0)
  const turn = q(tilt).multiply(q(0, 0.13 * sin(PI * 2 * u), -shoulder))
  const tuck = k(0, 0.1, 0.17, 0.42, 0.3, 0.93, 0.462, 1, 0.62, 0.97, 0.79, 0.54, 1, 0.2)
  const hips = B.hips.position.set(0, 0, 0)
  put('hips')
  put('spine', q(0.15 + 0.56 * tuck, 0.17 * tuck, -0.21 * tuck))
  put('chest', q(0.12 + 0.47 * tuck, -0.14 * tuck, -0.24 * tuck))
  put('neck', q(0.54 * tuck, -0.23 * tuck, 0.2 * tuck))
  put('head', q(0.585 * tuck, -0.19 * tuck, 0.11 * tuck))
  if (cat) {
    put('mane', q(-0.49 * tuck, 0.14 * tuck, 0.12 * tuck))
    put('locks', q(-0.51 * tuck, 0.24 * tuck, 0.12 * tuck))
    put('tail0', q(0.096 + 0.29 * tuck, -0.81 * tuck, 0.09 * tuck))
    put('tail1', q(0.28, -0.415 * tuck, 0.35 * tuck))
    put('tail2', q(-0.22, 0.055, 0.68 * tuck))
    put('tail3', q(-0.23, 0.14, 0.512 * tuck))
    put('tail4', q(-0.18, 0.05, 0.215 * tuck))
  }
  for (const s of [1, -1]) {
    const j = s === 1 ? 'L' : 'R'
    const lead = s === 1
    const y = lead
      ? k(
          0,
          -0.772,
          0.166,
          -0.482,
          0.305,
          -0.296,
          0.472,
          -0.121,
          0.636,
          -0.192,
          0.787,
          -0.365,
          1,
          -0.792,
        )
      : k(
          0,
          -0.773,
          0.176,
          -0.386,
          0.28,
          -0.394,
          0.484,
          -0.236,
          0.615,
          -0.208,
          0.79,
          -0.296,
          1,
          -0.763,
        )
    const z = lead
      ? k(0, 0.112, 0.15, 0.025, 0.32, -0.221, 0.49, -0.043, 0.636, 0.107, 0.784, 0.35, 1, 0.041)
      : k(
          0,
          -0.105,
          0.175,
          -0.414,
          0.347,
          -0.268,
          0.482,
          -0.107,
          0.581,
          0.041,
          0.722,
          0.061,
          0.847,
          -0.072,
          1,
          -0.089,
        )
    const ankle = lead
      ? k(0, 0, 0.195, 0.17, 0.4, 0.394, 0.578, 0.369, 0.78, 0.167, 1, 0)
      : k(0, 0.05, 0.22, 0.902, 0.414, 0.479, 0.66, 0.487, 0.798, 0.78, 1, 0)
    // Aegis has a longer shin, so let the push-off and recovery boots
    // reach farther from the pelvis than the cat's folded legs.
    const reach = cat ? 0 : 0.102 - 0.074 * tuck
    ik(
      'thigh' + j,
      'shin' + j,
      'foot' + j,
      V(s * (0.165 + 0.055 * tuck), y - reach, z),
      V(s * 0.24, 0.25 * tuck, 1),
      q(ankle, s * 0.136),
      false,
      s,
    )
  }
  // Keep the muzzle across the chest while the other hand braces.
  const draw = cat ? 0 : tuck
  const grip = V(
    -0.279 + 0.037 * draw,
    0.126 + 0.105 * (1 - tuck) - 0.081 * draw,
    0.318 - 0.027 * draw,
  )
  const stock = q(-0.034, 1.434, -0.173)
  const right = V(-0.052, -0.022, -0.069).applyQuaternion(stock).add(grip)
  ik(
    'armR',
    'forearmR',
    'handR',
    right,
    V(-0.87, -0.79, -0.17),
    stock
      .clone()
      .multiply(q(0, 0, 1.18))
      .multiply(q(0, PI / 2)),
    true,
    -1,
  )
  grip.add(P.handR).sub(right)
  const plant = smooth(0.108, 0.303, u) * (1 - smooth(0.315, 0.476, u))
  const brace = V(0.306, 0.044 + 0.119 * tuck, 0.38 + 0.241 * plant)
  ik('armL', 'forearmL', 'handL', brace, V(1, -0.45, 0.36), q(0.42, -1.321, -1.136), true, 1)
  for (const j of ['L', 'R']) {
    const close = j === 'L' ? -0.21 : 1
    put('grip' + j, q(0, 0, close * 0.99))
    put('tip' + j, q(0, 0, close * 1.16))
  }
  // Center height follows the skinned support envelope. Roll from foot
  // through the bracing hand and shoulder to the opposite boot.
  const height = cat
    ? k(
        0,
        0.985,
        0.053,
        0.936,
        0.1,
        0.887,
        0.143,
        0.808,
        0.18,
        0.73,
        0.21,
        0.673,
        0.259,
        0.593,
        0.292,
        0.587,
        0.327,
        0.602,
        0.382,
        0.631,
        0.424,
        0.648,
        0.46,
        0.6,
        0.5,
        0.517,
        0.535,
        0.417,
        0.569,
        0.294,
        0.601,
        0.226,
        0.639,
        0.213,
        0.673,
        0.244,
        0.694,
        0.293,
        0.72,
        0.348,
        0.743,
        0.404,
        0.774,
        0.533,
        0.813,
        0.649,
        0.851,
        0.743,
        0.881,
        0.834,
        0.91,
        0.891,
        0.96,
        0.979,
        1,
        0.985,
      )
    : k(
        0,
        1.05,
        0.093,
        0.938,
        0.149,
        0.797,
        0.18,
        0.728,
        0.206,
        0.666,
        0.25,
        0.584,
        0.271,
        0.594,
        0.3,
        0.627,
        0.327,
        0.648,
        0.346,
        0.636,
        0.376,
        0.59,
        0.4,
        0.582,
        0.43,
        0.532,
        0.448,
        0.502,
        0.467,
        0.486,
        0.485,
        0.449,
        0.51,
        0.37,
        0.539,
        0.251,
        0.566,
        0.172,
        0.592,
        0.153,
        0.638,
        0.133,
        0.651,
        0.15,
        0.675,
        0.224,
        0.708,
        0.314,
        0.733,
        0.374,
        0.758,
        0.468,
        0.791,
        0.584,
        0.82,
        0.661,
        0.845,
        0.746,
        0.89,
        0.875,
        1,
        1.05,
      )
  hips.set(0.106 * sin(2 * PI * u), height - 0.952, 0.079)
  B.hips.quaternion.copy(turn)
  const armed = turn.clone().multiply(stock)
  const pos = grip.applyQuaternion(turn).add(hips)
  if (saved) {
    Object.values(B).forEach((b, i) => b.quaternion.slerp(saved[i], 1 - weight))
    hips.lerp(p0, 1 - weight)
  }
  gun.position.lerp(pos, weight)
  gun.quaternion.slerp(armed, weight)
  if (saved) {
    // During the tuck and recovery the elbow follows an arc. Derive the
    // grip from that arc instead of sliding the hand along the grip.
    for (const n of ['hips', 'spine', 'chest', 'armR', 'forearmR', 'handR']) put(n, B[n].quaternion)
    gun.position.copy(P.handR).sub(V(-0.052, -0.022, -0.069).applyQuaternion(gun.quaternion))
    // The incoming step may already have one foot planted. Respect both
    // heel and toe heights during the short contact blend.
    let lift = 0
    for (const j of ['L', 'R']) {
      for (const n of ['thigh' + j, 'shin' + j, 'foot' + j]) put(n, B[n].quaternion)
      for (const z of cat ? [-0.087, 0.264] : [-0.092, 0.187]) {
        const y =
          P['foot' + j].y + 0.952 + V(0, cat ? -0.178 : -0.149, z).applyQuaternion(D['foot' + j]).y
        lift = Math.max(lift, -y)
      }
    }
    hips.y += lift
    gun.position.y += lift
  }
}
