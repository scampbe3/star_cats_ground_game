// Bake mesh-specific bone weights, preserving UV splits by welding only the adjacency graph.
const fs = require('fs'),
  sharp = require('sharp')
const clamp = (x) => Math.min(1, Math.max(0, x)),
  sm = (a, b, x) => {
    x = clamp((x - a) / (b - a))
    return x * x * (3 - 2 * x)
  }
async function rig(f) {
  const { p, n, uv, idx, data } = require('./read.cjs')(f),
    cat = f === 'cat'
  const bones = [],
    names = {},
    add = (name, parent, x, y, z) => {
      names[name] = bones.length
      bones.push({ name, parent, x, y, z })
    }
  add('hips', null, 0, cat ? 0.115 : 0.17, cat ? 0.095 : 0.01)
  add('spine', 'hips', 0, 0.235, cat ? 0.1 : 0.0)
  add('chest', 'spine', 0, 0.421, cat ? 0.104 : -0.01)
  add('neck', 'chest', 0, cat ? 0.59 : 0.65, cat ? 0.097 : -0.017)
  add('head', 'neck', 0, cat ? 0.66 : 0.72, cat ? 0.099 : -0.027)
  for (let s of [-1, 1]) {
    let side = s === 1 ? 'L' : 'R'
    add('thigh' + side, 'hips', s * (cat ? 0.095 : 0.098), cat ? 0.077 : 0.169, cat ? 0.105 : 0.01)
    add(
      'shin' + side,
      'thigh' + side,
      s * (cat ? 0.134 : 0.116),
      cat ? -0.312 : -0.259,
      cat ? 0.119 : 0.003,
    )
    add(
      'foot' + side,
      'shin' + side,
      s * (cat ? 0.18 : 0.159),
      cat ? -0.774 : -0.803,
      cat ? 0.055 : -0.029,
    )
    add('arm' + side, 'chest', s * (cat ? 0.194 : 0.198), cat ? 0.551 : 0.603, cat ? 0.068 : -0.051)
    add(
      'forearm' + side,
      'arm' + side,
      s * (cat ? 0.437 : 0.448),
      cat ? 0.55 : 0.59,
      cat ? 0.068 : -0.064,
    )
    add(
      'hand' + side,
      'forearm' + side,
      s * (cat ? 0.635 : 0.684),
      cat ? 0.547 : 0.578,
      cat ? 0.068 : -0.052,
    )
    add(
      'grip' + side,
      'hand' + side,
      s * (cat ? 0.716 : 0.768),
      cat ? 0.542 : 0.585,
      cat ? 0.064 : -0.048,
    )
    add(
      'tip' + side,
      'grip' + side,
      s * (cat ? 0.765 : 0.816),
      cat ? 0.542 : 0.585,
      cat ? 0.064 : -0.048,
    )
  }
  if (cat) {
    add('mane', 'head', 0, 0.615, -0.058)
    add('locks', 'mane', 0, 0.453, -0.102)
    add('tail0', 'hips', 0, 0.15, -0.027)
    add('tail1', 'tail0', 0.131, 0.12, -0.186)
    add('tail2', 'tail1', 0.273, 0.057, -0.24)
    add('tail3', 'tail2', 0.32, -0.106, -0.25)
    add('tail4', 'tail3', 0.39, -0.237, -0.25)
  }
  function weights(X, y, z) {
    const x = Math.abs(X),
      s = X > 0 ? 'L' : 'R',
      w = new Float32Array(bones.length)
    function mix(a, b, t) {
      w[names[a]] = 1 - t
      w[names[b]] = t
      return w
    }
    if (
      cat &&
      y < 0.199 &&
      z < -0.025 &&
      z < -0.025 + Math.min(0, Math.max(-0.1, y - 0.142)) * 0.6 &&
      X > -0.06
    ) {
      let u = X * 0.53 - z * 0.64 + (0.148 - y) * 0.66
      if (u < 0.13) return mix('hips', 'tail0', sm(0.025, 0.115, u))
      if (u < 0.29) return mix('tail0', 'tail1', sm(0.125, 0.29, u))
      if (u < 0.435) return mix('tail1', 'tail2', sm(0.294, 0.426, u))
      if (u < 0.56) return mix('tail2', 'tail3', sm(0.435, 0.55, u))
      return mix('tail3', 'tail4', sm(0.57, 0.669, u))
    }
    if (cat && y > 0.19 && y < 0.7 && z < -0.018 - 0.046 * sm(0.435, 0.26, y)) {
      if (y < 0.54) {
        let t = sm(0.54, 0.319, y),
          l = sm(0.204, 0.343, y + 0.36 * (-z - 0.06) + 0.48 * Math.max(0, x - 0.084))
        w[names.mane] = (1 - t) * l
        w[names.locks] = t * l
        w[names.spine] = (1 - l) * sm(0.18, 0.33, y)
        w[names.hips] = 1 - l - w[names.spine]
        return w
      }
      return mix('head', 'mane', sm(0.67, 0.535, y))
    }
    if (
      x > (cat ? 0.135 : 0.129) &&
      y > (cat ? 0.47 : 0.495) &&
      y < (cat ? 0.625 : 0.68) &&
      (cat ? z > -0.004 : true)
    ) {
      if (x < 0.33)
        return mix(
          'chest',
          'arm' + s,
          sm(cat ? 0.136 : 0.139, cat ? 0.251 : 0.224, x + Math.max(0, 0.553 - y) * 0.19),
        )
      if (x < 0.54)
        return mix('arm' + s, 'forearm' + s, sm(cat ? 0.384 : 0.419, cat ? 0.495 : 0.474, x))
      if (x > (cat ? 0.678 : 0.72)) {
        const thumb =
          sm(cat ? 0.11 : -0.016, cat ? 0.142 : 0.004, z) *
          sm(cat ? 0.743 : 0.82, cat ? 0.699 : 0.751, x)
        let bend = sm(cat ? 0.692 : 0.746, cat ? 0.731 : 0.789, x) * (1 - thumb),
          curl = sm(cat ? 0.746 : 0.796, cat ? 0.784 : 0.835, x)
        w[names['hand' + s]] = 1 - bend
        w[names['grip' + s]] = bend * (1 - curl)
        w[names['tip' + s]] = bend * curl
        return w
      }
      return mix('forearm' + s, 'hand' + s, sm(cat ? 0.601 : 0.663, cat ? 0.676 : 0.703, x))
    }
    if (y < (cat ? 0.156 : 0.267)) {
      if (y < -0.55)
        return mix('shin' + s, 'foot' + s, sm(cat ? -0.715 : -0.771, cat ? -0.825 : -0.827, y))
      if (y < -0.12)
        return mix('thigh' + s, 'shin' + s, sm(cat ? -0.237 : -0.216, cat ? -0.393 : -0.292, y))
      return mix(
        'hips',
        'thigh' + s,
        sm(cat ? 0.149 : 0.22, cat ? -0.033 : 0.098, y) * sm(0.001, cat ? 0.049 : 0.024, x),
      )
    }
    if (y < 0.33) return mix('hips', 'spine', sm(cat ? 0.179 : 0.271, 0.33, y))
    if (y < 0.53) return mix('spine', 'chest', sm(0.33, 0.489, y))
    if (y < (cat ? 0.622 : 0.69))
      return mix('chest', 'neck', sm(cat ? 0.565 : 0.609, cat ? 0.622 : 0.676, y))
    return mix('neck', 'head', sm(cat ? 0.623 : 0.692, cat ? 0.67 : 0.728, y))
  }
  const map = new Map(),
    indices = [],
    v = [],
    neigh = []
  for (let i = 0; i < p.length; i += 3) {
    let key = p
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
  for (let pass = 0; pass < (cat ? 8 : 2); pass++)
    src = src.map((w, i) => {
      let ww = new Float32Array(w.length)
      for (let j of neigh[i]) for (let k = 0; k < w.length; k++) ww[k] += src[j][k]
      for (let k = 0; k < w.length; k++)
        ww[k] = 0.32 * w[k] + (0.68 * ww[k]) / Math.max(1, neigh[i].size)
      return ww
    })
  const joints = new Uint8Array(indices.length * 4),
    wt = new Float32Array(joints.length)
  indices.forEach((j, i) => {
    const w = src[j],
      sorted = Array.from(w.keys())
        .sort((a, b) => w[b] - w[a])
        .slice(0, 4)
    let sum = sorted.reduce((a, b) => a + w[b], 0) || 1
    sorted.forEach((id, k) => {
      joints[4 * i + k] = w[id] ? id : 0
      wt[4 * i + k] = w[id] / sum
    })
  })
  let buf = [],
    len = 0
  let g = {
    asset: { version: '2.0', generator: 'Star Cats | Sentinel rig' },
    scene: 0,
    scenes: [{ nodes: [0, bones.length] }],
    nodes: [],
    meshes: [],
    skins: [],
    buffers: [],
    bufferViews: [],
    accessors: [],
    images: [],
    textures: [],
    materials: [],
  }
  function raw(d) {
    const pad = (4 - (d.byteLength % 4)) % 4
    buf.push(d, Buffer.alloc(pad))
    g.bufferViews.push({ buffer: 0, byteLength: d.byteLength, byteOffset: len })
    len += d.byteLength + pad
    return g.bufferViews.length - 1
  }
  function acc(a, type, c = 5126, meta = {}) {
    const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength)
    return (
      g.accessors.push({
        bufferView: raw(b),
        componentType: c,
        type,
        count: a.length / { VEC3: 3, VEC2: 2, VEC4: 4, MAT4: 16, SCALAR: 1 }[type],
        ...meta,
      }) - 1
    )
  }
  const inv = []
  for (let { name, parent, x, y, z } of bones) {
    let par = bones[names[parent]] || { x: 0, y: 0, z: 0 },
      children = bones.flatMap((b, i) => (b.parent === name ? [i] : []))
    g.nodes.push({
      name,
      translation: [x - par.x, y - par.y, z - par.z],
      ...(children.length ? { children } : {}),
    })
    inv.push(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1)
  }
  g.nodes.push({ mesh: 0, skin: 0, name: cat ? 'Crimson' : 'Aegis' })
  g.skins.push({
    inverseBindMatrices: acc(new Float32Array(inv), 'MAT4'),
    skeleton: 0,
    joints: bones.map((b, i) => i),
  })
  const bounds = { min: [-0.87, -0.952, -0.33], max: [0.87, 0.952, 0.33] }
  for (let j = 0; j < 3; j++) {
    let vs = p.filter((x, i) => i % 3 === j)
    bounds.min[j] = Math.min(...vs)
    bounds.max[j] = Math.max(...vs)
  }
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
        indices: acc(idx, 'SCALAR', cat ? 5125 : 5123),
        material: 0,
      },
    ],
  })
  for (let i = 0; i < 2; i++) {
    let b = await sharp(data(4 + i))
      .resize(i ? 1024 : 2048)
      .jpeg({ quality: i ? 83 : 94, chromaSubsampling: '4:4:4' })
      .toBuffer()
    g.images.push({ bufferView: raw(b), mimeType: 'image/jpeg' })
    g.textures.push({ source: i })
  }
  g.materials.push({
    pbrMetallicRoughness: {
      baseColorTexture: { index: 0 },
      metallicRoughnessTexture: { index: 1 },
      metallicFactor: 0.67,
    },
    doubleSided: true,
  })
  g.buffers.push({ byteLength: len })
  let json = JSON.stringify(g)
  json = Buffer.from(json + ' '.repeat((4 - (json.length % 4)) % 4))
  let bytes = Buffer.concat([
    Buffer.from(
      new Uint32Array([0x46546c67, 2, 28 + json.length + len, json.length, 0x4e4f534a]).buffer,
    ),
    json,
    Buffer.from(new Uint32Array([len, 0x004e4942]).buffer),
    ...buf,
  ])
  fs.writeFileSync(f + '-rig.glb', bytes)
  console.log(f, bones.length, bytes.length)
}
rig('cat')
rig('bot')
