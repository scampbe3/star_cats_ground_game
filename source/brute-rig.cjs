// Fit Brute's armor, canine hocks and articulated tail to the Sentinel IK rig.
// Run from work with brute.glb (untouched original) and bot-rig.glb available.
const fs = require('fs'),
  sharp = require('sharp')
const { p, n, uv, idx, data } = require('./read.cjs')('brute')
const b = fs.readFileSync('bot-rig.glb'),
  size = b.readUInt32LE(12),
  ref = JSON.parse(b.subarray(20, 20 + size))
const bones = ref.skins[0].joints,
  names = Object.fromEntries(bones.map((i) => [ref.nodes[i].name, i]))
const clamp = (x) => Math.min(1, Math.max(0, x)),
  sm = (a, b, x) => {
    x = clamp((x - a) / (b - a))
    return x * x * (3 - 2 * x)
  }
const blend = (a, b, t) => a + (b - a) * t
function piece(x, ...keys) {
  let i = 2
  while (i + 2 < keys.length && keys[i] < x) i += 2
  return blend(keys[i - 1], keys[i + 1], (x - keys[i - 2]) / (keys[i] - keys[i - 2]))
}
function tail(x, y, z) {
  return Math.abs(x) < 0.061 && z < -0.125 && y < 0.012
}
function fit(x, y, z) {
  const s = x < 0 ? -1 : 1,
    a = Math.abs(x)
  if (tail(x, y, z)) {
    const down = sm(0.01, -0.61, y)
    return [x, y + 0.17 + 0.105 * down, z - 0.16 * down]
  }
  const Y = piece(
    y,
    -0.89837259,
    -0.952,
    -0.727,
    -0.79,
    -0.603,
    -0.638,
    -0.35,
    -0.259,
    -0.016,
    0.169,
    0.2,
    0.4,
    0.408,
    0.603,
    0.556,
    0.741,
    0.883,
    1.048,
  )
  if (y < 0.065) {
    // Center each ankle on the foot IK joint, keep the digitigrade bend,
    // and offset the claws to match toe pivot used in runningFoot().
    const cx = piece(
      y,
      -0.896,
      0.257,
      -0.724,
      0.252,
      -0.609,
      0.241,
      -0.35,
      0.217,
      -0.14,
      0.178,
      0.03,
      0.154,
    )
    const target = piece(
      y,
      -0.896,
      0.159,
      -0.724,
      0.159,
      -0.609,
      0.154,
      -0.35,
      0.131,
      -0.14,
      0.127,
      0.03,
      0.115,
    )
    const radius = piece(
      y,
      -0.896,
      0.717,
      -0.753,
      0.74,
      -0.45,
      0.85,
      -0.33,
      0.86,
      -0.145,
      0.876,
      0.035,
      0.89,
    )
    const leg = sm(0.065, -0.068, y) * sm(0.002, 0.092, a)
    const paw = sm(-0.53, -0.802, y)
    return [
      s * blend(a * 0.935, target + (a - cx) * radius, leg),
      Y,
      z - 0.022 - leg * (0.002 + 0.073 * paw),
    ]
  }
  const arm = sm(0.195, 0.31, a) * sm(0.225, 0.317, y)
  const fore = sm(0.32, 0.48, a),
    palm = sm(0.693, 0.827, a)
  const armX = piece(
    a,
    0,
    0,
    0.218,
    0.203,
    0.318,
    0.281,
    0.47,
    0.448,
    0.727,
    0.684,
    0.81,
    0.768,
    0.865,
    0.816,
    0.952,
    0.896,
  )
  return [
    s * blend(a * blend(0.935, 1, sm(0.49, 0.57, y)), armX, arm),
    blend(Y, y + 0.193 + 0.006 * fore + 0.008 * palm, arm),
    z - 0.022 - arm * (0.008 + 0.003 * fore - 0.013 * palm),
  ]
}
function weights(x, y, z) {
  const a = Math.abs(x),
    side = x > 0 ? 'L' : 'R',
    w = new Float32Array(bones.length)
  function mix(A, B, t) {
    w[names[A]] = 1 - t
    w[names[B]] = t
    return w
  }
  if (tail(x, y, z)) return mix('hips', 'spine', 0)
  if (y < 0.082) {
    if (y < -0.51) return mix('shin' + side, 'foot' + side, sm(-0.655, -0.77, y))
    if (y < -0.137) return mix('thigh' + side, 'shin' + side, sm(-0.284, -0.389, y))
    return mix('hips', 'thigh' + side, sm(0.045, -0.111, y) * sm(0.024, 0.117, a))
  }
  if (a > 0.187 && y > 0.223 && y < 0.587) {
    if (a > 0.86) return mix('grip' + side, 'tip' + side, sm(0.856, 0.892, a))
    if (a > 0.759)
      return mix('hand' + side, 'grip' + side, sm(0.787, 0.826, a) * sm(0.092, 0.039, z))
    if (a > 0.625) return mix('forearm' + side, 'hand' + side, sm(0.716, 0.757, a))
    if (a > 0.36) return mix('arm' + side, 'forearm' + side, sm(0.442, 0.492, a))
    // Transfer the shoulder pad as one piece, with a narrow flexible seam.
    return mix(
      'chest',
      'arm' + side,
      sm(0.199, 0.306, a + 0.026 * sm(0.41, 0.54, y)) * sm(0.244, 0.33, y),
    )
  }
  if (y < 0.145) return mix('hips', 'spine', sm(0.068, 0.143, y))
  if (y < 0.348) return mix('spine', 'chest', sm(0.154, 0.267, y))
  const yAdj = y + 0.063 * sm(0.139, 0.197, z) - 0.031 * sm(0.106, 0.183, a)
  if (yAdj < 0.5) return mix('chest', 'neck', sm(0.414, 0.495, yAdj))
  return mix('neck', 'head', sm(0.499, 0.572, yAdj))
}
// Average only across welded vertices, so UV seams animate together.
function skin() {
  const map = new Map(),
    indices = [],
    v = [],
    neigh = []
  for (let i = 0; i < p.length; i += 3) {
    const key = p
      .slice(i, i + 3)
      .map((a) => Math.round(a * 1e5))
      .join()
    if (!map.has(key)) {
      map.set(key, v.length)
      v.push(weights(p[i], p[i + 1], p[i + 2]))
      neigh.push(new Set())
    }
    indices.push(map.get(key))
  }
  for (let i = 0; i < idx.length; i += 3)
    for (let j = 0; j < 3; j++) {
      let a = indices[idx[i + j]],
        b = indices[idx[i + ((j + 1) % 3)]]
      neigh[a].add(b)
      neigh[b].add(a)
    }
  let src = v
  for (let pass = 0; pass < 2; pass++)
    src = src.map((w, i) => {
      if (!neigh[i].size) return w
      const ww = new Float32Array(w.length)
      for (const j of neigh[i]) for (let k = 0; k < w.length; k++) ww[k] += src[j][k]
      for (let k = 0; k < w.length; k++) ww[k] = 0.46 * w[k] + (0.54 * ww[k]) / neigh[i].size
      return ww
    })
  const joints = new Uint8Array(indices.length * 4),
    wt = new Float32Array(joints.length)
  indices.forEach((j, i) => {
    const w = src[j],
      sorted = Array.from(w.keys())
        .sort((a, b) => w[b] - w[a])
        .slice(0, 4)
    const sum = sorted.reduce((a, b) => a + w[b], 0)
    sorted.forEach((id, k) => {
      joints[4 * i + k] = w[id] ? id : 0
      wt[4 * i + k] = w[id] / sum
    })
  })
  return { joints, wt }
}
// Localized emitters, painted in UV space using the original eye's red pigment
// as a guide. The edge falls off into the eye socket, not the ivory brow plate.
async function eyes() {
  const W = 2048,
    raw = { width: W, height: W, channels: 3 },
    out = Buffer.alloc(W * W * 3)
  const base = await sharp(data(5)).removeAlpha().raw().toBuffer()
  for (let i = 0; i < idx.length; i += 3) {
    const ids = [idx[i], idx[i + 1], idx[i + 2]]
    if (
      !ids.some(
        (j) =>
          Math.abs(Math.abs(p[3 * j]) - 0.05) < 0.049 &&
          Math.abs(p[3 * j + 1] - 0.692) < 0.029 &&
          p[3 * j + 2] > 0.057,
      )
    )
      continue
    const X = ids.map((j) => uv[2 * j] * W),
      Y = ids.map((j) => uv[2 * j + 1] * W)
    const ax = X[1] - X[0],
      bx = X[2] - X[0],
      ay = Y[1] - Y[0],
      by = Y[2] - Y[0],
      d = ax * by - ay * bx
    if (Math.abs(d) < 1e-6) continue
    for (let row = Math.floor(Math.min(...Y)); row < Math.max(...Y); row++)
      for (let col = Math.floor(Math.min(...X)); col < Math.max(...X); col++) {
        const rx = col + 0.5 - X[0],
          ry = row + 0.5 - Y[0],
          u = (rx * by - ry * bx) / d,
          v = (ry * ax - rx * ay) / d
        if (Math.min(u, v, 1 - u - v) < -0.025) continue
        const point = (k) =>
          p[3 * ids[0] + k] * (1 - u - v) + p[3 * ids[1] + k] * u + p[3 * ids[2] + k] * v
        const x = Math.abs(point(0)) - 0.05,
          y = point(1) - 0.692 - 0.163 * x,
          z = point(2)
        if (z < 0.081 || z > 0.139) continue
        const j = (row * W + col) * 3,
          r = base[j],
          g = base[j + 1]
        const pigment = sm(14, 47, r - g) * sm(0.14, 0.47, 1 - g / Math.max(1, r))
        const core = sm(1.5, 0.57, Math.hypot(x / 0.0175, y / 0.0056))
        const halo = sm(1, 0.31, Math.hypot(x / 0.033, y / 0.014))
        const intensity = clamp(0.92 * core + 0.58 * pigment * halo + 0.29 * halo)
        out[j] = Math.max(out[j], Math.round(255 * intensity))
        out[j + 1] = Math.round(43 * core * core)
        out[j + 2] = Math.round(27 * core * core)
      }
  }
  return sharp(out, { raw }).png({ compressionLevel: 9, palette: true, colours: 64 }).toBuffer()
}
async function rig() {
  const { joints, wt } = skin(),
    glow = await eyes()
  const bounds = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i],
      y = p[i + 1],
      z = p[i + 2],
      point = fit(x, y, z)
    // Inverse transpose of the fitting transform for the original normals.
    const e = 0.00001,
      dx = fit(x + e, y, z),
      dy = fit(x, y + e, z)
    const nz = n[i + 2],
      nx = (n[i] * e - (dx[2] - point[2]) * nz) / (dx[0] - point[0])
    const ny =
        (n[i + 1] * e - (dy[0] - point[0]) * nx - (dy[2] - point[2]) * nz) / (dy[1] - point[1]),
      inv = 1 / Math.hypot(nx, ny, nz)
    n.set([nx * inv, ny * inv, nz * inv], i)
    p.set(point, i)
    for (let j = 0; j < 3; j++) {
      bounds.min[j] = Math.min(bounds.min[j], p[i + j])
      bounds.max[j] = Math.max(bounds.max[j], p[i + j])
    }
  }
  const g = {
    asset: { version: '2.0', generator: 'Star Cats | Brute rig' },
    scene: 0,
    scenes: ref.scenes,
    nodes: ref.nodes,
    meshes: [],
    skins: ref.skins,
    buffers: [],
    bufferViews: [],
    accessors: [],
    images: [],
    textures: [],
    materials: [],
  }
  g.nodes.find((n) => n.mesh === 0).name = 'Brute'
  const chunks = []
  let len = 0
  function raw(d) {
    const pad = (4 - (d.byteLength % 4)) % 4
    chunks.push(d, Buffer.alloc(pad))
    g.bufferViews.push({ buffer: 0, byteLength: d.byteLength, byteOffset: len })
    len += d.byteLength + pad
    return g.bufferViews.length - 1
  }
  function acc(a, type, c = 5126, meta = {}) {
    const buf = Buffer.from(a.buffer, a.byteOffset, a.byteLength)
    return (
      g.accessors.push({
        bufferView: raw(buf),
        componentType: c,
        type,
        count: a.length / { VEC3: 3, VEC2: 2, VEC4: 4, MAT4: 16, SCALAR: 1 }[type],
        ...meta,
      }) - 1
    )
  }
  const v = ref.bufferViews[ref.accessors[g.skins[0].inverseBindMatrices].bufferView]
  g.skins[0].inverseBindMatrices = acc(
    new Float32Array(b.buffer, b.byteOffset + size + 28 + (v.byteOffset || 0), v.byteLength / 4),
    'MAT4',
  )
  g.meshes.push({
    primitives: [
      {
        attributes: {
          POSITION: acc(p, 'VEC3', 5126, bounds),
          NORMAL: acc(n, 'VEC3'),
          TEXCOORD_0: acc(uv, 'VEC2'),
          JOINTS_0: acc(joints, 'VEC4', 5121),
          WEIGHTS_0: acc(wt, 'VEC4'),
        },
        indices: acc(idx, 'SCALAR', 5123),
        material: 0,
      },
    ],
  })
  const metal = await sharp(data(6))
    .resize(1024)
    .jpeg({ quality: 82, chromaSubsampling: '4:4:4' })
    .toBuffer()
  for (const image of [data(5), metal, glow]) {
    g.images.push({ bufferView: raw(image), mimeType: image === glow ? 'image/png' : 'image/jpeg' })
    g.textures.push({ source: g.images.length - 1 })
  }
  g.materials.push({
    pbrMetallicRoughness: {
      baseColorTexture: { index: 0 },
      metallicRoughnessTexture: { index: 1 },
      metallicFactor: 0.64,
    },
    emissiveTexture: { index: 2 },
    emissiveFactor: [1, 1, 1],
    doubleSided: true,
  })
  g.buffers.push({ byteLength: len })
  let json = JSON.stringify(g)
  json = Buffer.from(json + ' '.repeat((4 - (json.length % 4)) % 4))
  const bytes = Buffer.concat([
    Buffer.from(
      new Uint32Array([0x46546c67, 2, 28 + json.length + len, json.length, 0x4e4f534a]).buffer,
    ),
    json,
    Buffer.from(new Uint32Array([len, 0x004e4942]).buffer),
    ...chunks,
  ])
  fs.writeFileSync('brute-rig.glb', bytes)
  console.log('Brute', bones.length, bytes.length, bounds)
}
rig().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
