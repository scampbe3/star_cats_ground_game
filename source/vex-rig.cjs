// Fit Vex's cropped jacket, armored gloves, feet and curled tail to the
// canine IK rig. Run from work with vex.glb and bot-rig.glb present.
const fs = require('fs'),
  sharp = require('sharp')
const { p, n, uv, idx, data } = require('./read.cjs')('vex')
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

// A separate bone gives the curl its own follow-through over the hip.
const tailIndex = ref.nodes.length
ref.nodes.push({ name: 'vexTail', translation: [-0.026, 0.078, -0.121] })
ref.nodes[names.hips].children.push(tailIndex)
names.vexTail = bones.length
bones.push(tailIndex)
function tail(x, y, z) {
  return (
    sm(-0.008, -0.046, x) * sm(0.026, 0.072, -z) * sm(0.194, 0.152, y - 0.25 * sm(-0.056, -0.11, z))
  )
}
function fit(x, y, z) {
  const s = x < 0 ? -1 : 1,
    a = Math.abs(x),
    curl = tail(x, y, z)
  const Y = piece(
    y,
    -0.94014728,
    -0.952,
    -0.754,
    -0.803,
    -0.534,
    -0.482,
    -0.354,
    -0.259,
    0.044,
    0.169,
    0.134,
    0.235,
    0.321,
    0.421,
    0.475,
    0.598,
    0.602,
    0.714,
    0.941,
    1.042,
  )
  const arm = sm(0.15, 0.231, a) * sm(0.352, 0.412, y)
  const X = piece(
    a,
    0,
    0,
    0.208,
    0.198,
    0.465,
    0.448,
    0.72,
    0.684,
    0.812,
    0.768,
    0.868,
    0.816,
    0.952,
    0.89,
  )
  const mid = piece(
    y,
    -0.95,
    0.141,
    -0.762,
    0.104,
    -0.358,
    0.119,
    0.05,
    0.105,
    0.33,
    0.128,
    0.47,
    0.132,
    0.68,
    0.113,
    0.95,
    0.117,
  )
  const leg = sm(0.113, -0.082, y)
  const flatX = blend(a * (1 - leg * 0.077) + leg * 0.011 * sm(0, 0.046, a), X, arm)
  // Keep the rear curl clear of the right elbow, but leave its root on the belt.
  return [
    blend(s * flatX, x * (1 - 0.133 * curl), curl),
    blend(
      blend(Y, y + 0.124 - 0.015 * sm(0.35, 0.71, a) + 0.012 * sm(0.76, 0.89, a), arm),
      y + 0.145,
      curl,
    ),
    z - blend(mid, 0.135, arm) - 0.077 * curl * sm(0.022, 0.157, -x),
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
  if (tail(x, y, z) > 0.05) return mix('hips', 'vexTail', sm(0.02, 0.094, -z) * sm(0.001, 0.05, -x))
  if (y < 0.15) {
    if (y < -0.56) return mix('shin' + side, 'foot' + side, sm(-0.696, -0.797, y))
    if (y < -0.159) return mix('thigh' + side, 'shin' + side, sm(-0.28, -0.42, y))
    const outer = sm(0.07, 0.192, a)
    return mix(
      'hips',
      'thigh' + side,
      sm(0.086 + 0.042 * outer, -0.084 + 0.112 * outer, y) * sm(0.001, 0.035, a),
    )
  }
  // Orange scarf hangs behind the torso. Its ribbons follow the chest
  // instead of stretching into the back of the armpits.
  if (z < -0.017 && y < 0.607 && a < 0.173) return mix('spine', 'chest', sm(0.11, 0.29, y))
  if (a > 0.144 && y > 0.372 && y < 0.597) {
    if (a > 0.842)
      return mix('grip' + side, 'tip' + side, sm(0.838, 0.878, a) * sm(0.191, 0.149, z))
    if (a > 0.746)
      return mix('hand' + side, 'grip' + side, sm(0.772, 0.824, a) * sm(0.185, 0.144, z))
    if (a > 0.601) return mix('forearm' + side, 'hand' + side, sm(0.704, 0.751, a))
    if (a > 0.324) return mix('arm' + side, 'forearm' + side, sm(0.391, 0.489, a))
    return mix(
      'chest',
      'arm' + side,
      sm(0.151, 0.235, a + 0.018 * sm(0.486, 0.548, y)) * sm(0.372, 0.429, y),
    )
  }
  if (y < 0.28) return mix('hips', 'spine', sm(0.142, 0.239, y))
  if (y < 0.469) return mix('spine', 'chest', sm(0.248, 0.363, y))
  const chin = 0.061 * sm(0.18, 0.248, z)
  if (y + chin < 0.585) return mix('chest', 'neck', sm(0.472, 0.554, y + chin))
  return mix('neck', 'head', sm(0.585, 0.637, y + chin))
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

// Preserve Vex's natural pupils and eyelids. Lift just the amber iris
// pigment inside each eye so her gaze survives dark areas of the map.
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
          Math.abs(p[3 * j + 1] - 0.722) < 0.029 &&
          p[3 * j + 2] > 0.148,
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
        const x = Math.abs(point(0)) - 0.055,
          y = point(1) - 0.722,
          z = point(2)
        if (z < 0.188 || z > 0.223) continue
        const j = (row * W + col) * 3,
          r = base[j],
          g = base[j + 1],
          b = base[j + 2]
        const pigment = sm(18, 64, r - g) * sm(1, 35, g - b) * sm(61, 21, b)
        const edge = sm(0.0195, 0.0125, Math.hypot(x, y)) * sm(0.006, 0.011, Math.hypot(x, y))
        const intensity = clamp(pigment * edge)
        out[j] = Math.round(164 * intensity)
        out[j + 1] = Math.round(68 * intensity)
        out[j + 2] = Math.round(16 * intensity)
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
    asset: { version: '2.0', generator: 'Star Cats | Vex rig' },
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
  g.nodes.find((n) => n.mesh === 0).name = 'Vex'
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
  const matrices = new Float32Array(16 * bones.length)
  matrices.set(
    new Float32Array(b.buffer, b.byteOffset + size + 28 + (v.byteOffset || 0), v.byteLength / 4),
  )
  matrices.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0.026, -0.248, 0.111, 1], 16 * names.vexTail)
  g.skins[0].inverseBindMatrices = acc(matrices, 'MAT4')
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
  for (const i of Object.values(g.meshes[0].primitives[0].attributes))
    g.bufferViews[g.accessors[i].bufferView].target = 34962
  g.bufferViews[g.accessors[g.meshes[0].primitives[0].indices].bufferView].target = 34963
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
      metallicFactor: 0.34,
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
  fs.writeFileSync('vex-rig.glb', bytes)
  console.log('Vex', bones.length, bytes.length, bounds)
}
rig().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
