import * as T from 'three'

export const bladeTip = [0, 1.292, -0.092]

// A thin, camera-facing bloom follows the bend of the blade. Fade out
// beyond its endpoints and leave terrain and characters in the depth test.
function corona() {
  const path = [
    [0.14, 0, 0],
    [0.218, 0, 0.7],
    [0.28, 0, 1],
    [0.66, -0.008, 1],
    [0.995, -0.024, 0.94],
    [1.176, -0.048, 0.89],
    [1.248, -0.071, 0.71],
    [1.292, -0.092, 0.42],
    [1.365, -0.132, 0],
  ]
  const positions = [],
    uv = [],
    indices = []
  path.forEach(([y, z, w], j) => {
    for (const side of [-1, 1]) {
      positions.push(0, y, z)
      uv.push(side, w)
    }
    const i = 2 * j
    if (i) indices.push(i - 2, i - 1, i, i - 1, i + 1, i)
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  const mat = new T.ShaderMaterial({
    uniforms: { intensity: { value: 1 } },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
     varying vec2 glow;
     void main(){
       vec4 eye=modelViewMatrix*vec4(position,1.);
       vec3 axis=mat3(modelViewMatrix)*vec3(0.,1.,-.06);
       vec3 lateral=cross(eye.xyz,axis);
       eye.xyz+=lateral/max(length(lateral),.001)*uv.x*.154*length(axis);
       glow=uv;
       gl_Position=projectionMatrix*eye;
     }`,
    fragmentShader: `
     uniform float intensity;
     varying vec2 glow;
     void main(){
       float d=abs(glow.x);
       float bloom=pow(max(0.,1.-d),2.8);
       gl_FragColor=vec4(.035,.72,1.,.99*intensity*bloom*glow.y);
     }`,
  })
  mat.forceSinglePass = true
  const mesh = new T.Mesh(geo, mat)
  mesh.name = 'Blade corona'
  return mesh
}

export function makeBlade(parts, sheathed = false) {
  const root = new T.Group(),
    { put, block, tube, finish } = parts()
  const black = 0x101726,
    gunmetal = 0x384456,
    copper = 0xdc4719,
    gold = 0xffba54,
    plasma = 0x28dfff
  tube(0, -0.054, 0, 0.031, 0.413, 0.031, black)
  for (let i = 0; i < 12; i++) {
    const y = -0.218 + i * 0.03
    tube(0, y, 0, 0.033, 0.019, 0.033, gunmetal, 0, 0.265 * (i % 2 ? 1 : -1))
    if (i % 3 === 0) tube(0, y + 0.015, 0, 0.032, 0.005, 0.032, copper)
  }
  for (const y of [-0.254, 0.137]) {
    tube(0, y, 0, 0.037, 0.026, 0.037, copper)
    tube(0, y + 0.01, 0, 0.038, 0.006, 0.038, gold)
  }
  tube(0, -0.27, 0, 0.026, 0.008, 0.026, black)
  tube(0, -0.276, 0, 0.016, 0.005, 0.016, plasma, 1)
  tube(0, 0.184, 0, 0.036, 0.079, 0.043, black)
  tube(0, 0.215, 0, 0.034, 0.024, 0.039, plasma, 1)
  for (let s of [-1, 1]) {
    block(0.032 * s, 0.193, 0, 0.012, 0.082, 0.048, copper)
    block(0.039 * s, 0.191, 0, 0.004, 0.042, 0.013, plasma, 1)
  }
  function edge(width, col, lit, coords) {
    const shape = new T.Shape(coords.map(([y, z]) => new T.Vector2(-z, y)))
    const mesh = new T.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false })
    mesh.translate(0, 0, -width / 2)
    put(mesh, 0, 0, 0, 1, 1, 1, col, lit, 0, Math.PI / 2)
    mesh.dispose()
  }
  if (sheathed) {
    // A dark scabbard keeps the same swept profile and emitter as the
    // drawn blade. A narrow inlay marks it in the over-shoulder camera.
    edge(0.054, black, 0, [
      [0.226, -0.042],
      [0.66, -0.05],
      [0.995, -0.067],
      [1.176, -0.09],
      [1.307, -0.112],
      [1.317, -0.066],
      [1.208, -0.012],
      [0.995, 0.005],
      [0.66, 0.029],
      [0.226, 0.042],
    ])
    edge(0.056, gunmetal, 0, [
      [0.246, -0.042],
      [0.66, -0.05],
      [0.995, -0.067],
      [1.176, -0.09],
      [1.303, -0.108],
      [1.303, -0.092],
      [1.176, -0.075],
      [0.995, -0.05],
      [0.66, -0.033],
      [0.246, -0.025],
    ])
    edge(0.057, plasma, 1, [
      [0.25, -0.005],
      [0.66, -0.016],
      [0.995, -0.035],
      [1.176, -0.055],
      [1.264, -0.07],
      [1.176, -0.048],
      [0.995, -0.027],
      [0.66, -0.006],
      [0.25, 0.005],
    ])
    for (const [y, z, angle] of [
      [0.254, 0, 0],
      [0.346, -0.003, -0.025],
      [1.174, -0.052, -0.128],
    ]) {
      block(0, y, z, 0.066, 0.029, 0.09, copper, 0, angle)
      block(0, y + 0.012, z, 0.068, 0.006, 0.091, gold, 0, angle)
    }
    edge(0.06, copper, 0, [
      [1.261, -0.107],
      [1.307, -0.114],
      [1.32, -0.065],
      [1.271, -0.04],
    ])
  } else {
    edge(0.021, 0x00bfff, 1, [
      [0.222, -0.034],
      [0.66, -0.042],
      [0.995, -0.058],
      [1.176, -0.078],
      bladeTip.slice(1),
      [1.201, -0.021],
      [0.995, 0.005],
      [0.66, 0.025],
      [0.222, 0.035],
    ])
    edge(0.023, 0xf6ffff, 1, [
      [0.225, -0.02],
      [0.66, -0.028],
      [0.995, -0.044],
      [1.176, -0.063],
      [1.273, -0.084],
      [1.197, -0.034],
      [0.995, -0.008],
      [0.66, 0.012],
      [0.225, 0.021],
    ])
  }
  finish(root)
  if (!sheathed) root.children[1].add(corona())
  return root
}

export const blockTime = 0.46
export const strikes = {
  light: {
    title: 'Light cut',
    seconds: 0.36,
    damage: 40,
    start: 0.17,
    end: 0.57,
    travel: 0.56,
    next: 'medium',
    window: 0.14,
  },
  medium: {
    title: 'Rising cut',
    seconds: 0.47,
    damage: 65,
    start: 0.2,
    end: 0.63,
    travel: 0.82,
    next: 'heavy',
    window: 0.15,
  },
  heavy: { title: 'Breaker', seconds: 0.72, damage: 150, start: 0.22, end: 0.73, hitEnd: 0.8, travel: 2.35 },
  lunge: { title: 'Dash cut', seconds: 0.54, damage: 78, start: 0.14, end: 0.71, travel: 4.75 },
  sweep: { title: 'Back sweep', seconds: 0.57, damage: 60, start: 0.16, end: 0.7, travel: 0 },
  plunge: { title: 'Downstrike', seconds: 0.59, damage: 94, start: 0.2, end: 0.71, travel: 0.54 },
}
// Time, grip relative to sternum, yaw and elevation of the cutting edge,
// shoulder turn, forward lean, knee bend and wrist rotation.
const guard = [0, -0.38, -0.245, 0.21, -1.01, -0.405, -0.26, 0.09, 0.087, 0.08],
  rest = [1, ...guard.slice(1)]
const tracks = {
  // Catch across the chest, let the knees absorb the impact, then lift
  // the edge clear of the face before returning to the low guard.
  block: [
    guard,
    [0.12, -0.245, 0.018, 0.35, 0.52, 0.64, 0.24, 0.12, 0.119, -0.69],
    [0.28, -0.191, 0.032, 0.37, 0.64, 0.64, 0.31, 0.14, 0.15, -0.68],
    [0.47, -0.183, 0.018, 0.367, 0.68, 0.59, 0.34, 0.15, 0.154, -0.71],
    [0.61, -0.203, 0.072, 0.429, 0.52, 0.86, 0.26, 0.124, 0.119, -0.57],
    [0.79, -0.375, -0.094, 0.375, -0.69, 0.49, -0.06, 0.082, 0.084, -0.05],
    rest,
  ],
  light: [
    guard,
    [0.15, -0.48, -0.04, 0.14, -1.88, 0.66, -0.36, -0.06, 0, 1.1],
    [0.34, -0.205, -0.025, 0.56, -0.22, 0.29, 0.29, 0.115, 0.055, 0.33],
    [0.56, 0.26, -0.23, 0.38, 1.32, -0.29, 0.92, 0.19, 0.101, -0.96],
    [0.71, 0.29, -0.28, 0.3, 1.53, -0.31, 0.83, 0.14, 0.081, -1.08],
    [0.88, -0.12, -0.24, 0.42, 0.14, 0.46, 0.25, 0.09, 0.05, -0.19],
    rest,
  ],
  medium: [
    guard,
    [0.16, 0.19, -0.26, 0.32, 1.48, -0.41, 0.77, 0.13, 0.108, -1.41],
    [0.33, 0.12, -0.26, 0.49, 0.92, -0.22, 0.75, 0.225, 0.152, -0.94],
    [0.48, -0.14, -0.04, 0.603, -0.17, 0.29, 0.43, 0.035, 0.066, 0.62],
    [0.65, -0.42, 0.15, 0.37, -1.8, 0.84, -0.34, -0.18, 0.001, 1.64],
    [0.78, -0.49, 0.09, 0.26, -1.91, 0.94, -0.45, -0.11, 0.003, 1.55],
    rest,
  ],
  // Load the edge above the right shoulder. Keep it high around the
  // pivot, then drive the hand diagonally past the lead knee on landing.
  heavy: [
    guard,
    [0.13, -0.39, 0.136, 0.28, -0.75, 0.71, -0.56, 0.16, 0.18, 0.19],
    [0.24, -0.455, 0.334, 0.19, -1.27, 1.1, -0.44, -0.038, 0.072, 0.23],
    [0.41, -0.55, 0.248, 0.17, -1.48, 0.42, -0.23, -0.056, -0.014, 0.38],
    [0.53, -0.46, 0.216, 0.39, -1.08, 0.33, 0.06, 0.014, 0.02, 0.31],
    [0.63, -0.15, -0.045, 0.62, -0.21, -0.07, 0.53, 0.25, 0.12, 0.04],
    [0.735, 0.266, -0.266, 0.38, 0.97, -0.5, 1.04, 0.38, 0.224, -0.43],
    [strikes.heavy.hitEnd, 0.26, -0.245, 0.342, 1.12, -0.38, 0.98, 0.331, 0.194, -0.42],
    [0.915, -0.108, -0.19, 0.418, 0.02, 0.185, 0.105, 0.134, 0.092, -0.14],
    rest,
  ],
  lunge: [
    guard,
    [0.13, -0.46, -0.257, -0.062, -2.44, 0.062, -0.56, 0.39, 0.23, 1.31],
    [0.29, -0.592, -0.123, 0.214, -1.44, 0.122, -0.16, 0.42, 0.213, 0.95],
    [0.435, -0.189, 0.008, 0.651, -0.034, 0.07, 0.59, 0.42, 0.158, 0.02],
    [0.64, 0.263, 0.126, 0.34, 1.49, 0.361, 1.02, 0.31, 0.152, -1.07],
    [0.76, 0.228, 0.147, 0.26, 1.46, 0.648, 0.79, 0.193, 0.095, -1.1],
    rest,
  ],
  // Let yaw drive the rear arc. Rolling the wrist through the same
  // angle would double the turn and pull the edge back through Rose.
  sweep: [
    guard,
    [0.14, -0.45, -0.22, 0.32, -0.18, 0.28, 0.22, 0.165, 0.146, 0.08],
    [0.31, -0.57, -0.205, 0.047, -1.53, 0.105, -0.59, 0.215, 0.176, 0.065],
    [0.5, -0.227, -0.103, -0.472, -3.02, 0.071, -0.98, 0.227, 0.169, 0.16],
    [0.68, 0.299, -0.17, -0.348, -4.31, 0.223, -1.19, 0.18, 0.105, 0.13],
    [0.78, -0.218, -0.214, -0.328, -3.12, 0.446, -0.95, 0.163, 0.087, 0.07],
    [0.91, -0.56, -0.236, 0.01, -1.92, 0.74, -0.36, 0.101, 0.04, 0.025],
    rest,
  ],
  plunge: [
    guard,
    [0.14, -0.248, 0.403, 0.103, -0.76, 2.02, -0.36, -0.223, 0.016, 0.93],
    [0.23, -0.169, 0.421, 0.249, -0.334, 1.783, -0.19, -0.15, 0.059, 0.55],
    [0.4, -0.084, 0.04, 0.59, 0.02, 0.112, 0.4, 0.34, 0.124, 0],
    [0.56, -0.104, -0.342, 0.444, 0.052, -0.995, 0.62, 0.55, 0.18, 0.01],
    [0.73, -0.092, -0.313, 0.44, 0.13, -0.882, 0.55, 0.51, 0.235, 0.12],
    [0.86, -0.11, -0.25, 0.44, 0.11, 0.005, 0.21, 0.174, 0.112, 0.23],
    rest,
  ],
}
function sample(track, t) {
  let i = 0
  while (i < track.length - 2 && track[i + 1][0] < t) i++
  const a = track[i],
    b = track[i + 1],
    l = track[i - 1] || a,
    r = track[i + 2] || b
  const u = (t - a[0]) / (b[0] - a[0])
  return a.map(
    (x, j) =>
      x + (b[j] - x) * u * u * (3 - 2 * u) + 0.5 * u * (1 - u) * ((1 - u) * (b[j] - l[j]) - u * (r[j] - x)),
  )
}
export function bladePose(slash, sprint, dash, air, swing, relax, block = 0, blockHit = 0, move = 0) {
  const { kind, u = 0 } = block ? { kind: 'block', u: block } : slash || {}
  let [, x, y, z, a, b, turn, push, drop, roll] = kind ? sample(tracks[kind], u) : guard
  const smooth = T.MathUtils.smoothstep
  const recover = kind === 'heavy' ? strikes.heavy.hitEnd : 0.77
  let strength = block
    ? smooth(u, 0, 0.12) * (1 - smooth(u, 0.57, 1))
    : kind
      ? smooth(u, 0, 0.19) * (1 - smooth(u, recover, 1))
      : 0
  if (block && blockHit) {
    const recoil = strength * blockHit
    z -= 0.069 * recoil
    push -= 0.076 * recoil
    drop += 0.028 * recoil
    b += 0.17 * recoil
  }
  // Let the hilt follow the same smooth weight as the edge. The dash
  // signal is a half sine, so ease over both halves instead of snapping
  // to the sprint grip in the first few airborne frames.
  const lerp = T.MathUtils.lerp
  const race = lerp(sprint, 1, smooth(dash, 0, 1))
  const walk = lerp(smooth(move, 0, 1), 0.64, air)
  const trail = lerp(walk, 1, race)
  const idle = relax * (1 - trail) * (1 - strength)
  const mix = (from, step, run) => lerp(from, lerp(step, run, race), trail * (1 - strength))
  a = mix(a - 0.045 * idle, -1.95 + 0.075 * swing, -2.27 + 0.055 * swing)
  b = mix(b - 0.047 * idle, -0.246 + 0.06 * swing, -0.13 + 0.045 * swing)
  roll = mix(roll, 0.195, 0.245)
  turn = mix(turn, -0.075, -0.025)
  drop = mix(drop, 0.013, 0.012)
  push = mix(push, 0.032, 0.005)
  if (kind === 'plunge') b = Math.max(b, -0.43 - 0.83 * air)
  if (slash?.fade) {
    // Blend straight to the live carry pose. Blending through the standing
    // guard first can send the blade back across Rose during a moving sweep.
    const w = slash.fade,
      carry = bladePose(null, sprint, dash, air, swing, relax, 0, 0, move)
    strength *= 1 - w
    a = lerp(a, carry.a, w)
    b = lerp(b, carry.b, w)
    turn = lerp(turn, carry.turn, w)
    push = lerp(push, carry.push, w)
    drop = lerp(drop, carry.drop, w)
    roll = lerp(roll, carry.roll, w)
  }
  return { x, y, z, a, b, turn, push, drop, roll, strength, kind, race, trail, idle }
}
