// Bake mesh-specific bone weights, preserving UV splits by welding only the adjacency graph.
const fs = require('fs'),
  sharp = require('sharp')
const clamp = (x) => Math.min(1, Math.max(0, x)),
  sm = (a, b, x) => {
    x = clamp((x - a) / (b - a))
    return x * x * (3 - 2 * x)
  }
async function rig(f) {
  const { p, n, uv, idx, data } = require('./read.cjs')(f)
  const ref = fs.readFileSync('bot-rig.glb')
  const skel = JSON.parse(ref.subarray(20, 20 + ref.readUInt32LE(12)))
  const bones = skel.skins[0].joints.map((i) => {
    const { name, translation } = skel.nodes[i]
    const parent = skel.nodes.find((node) => node.children?.includes(i))?.name
    let [x, y, z] = translation
    for (let id = i; (id = skel.nodes.findIndex((node) => node.children?.includes(id))) >= 0;) {
      const t = skel.nodes[id].translation
      x += t[0]
      y += t[1]
      z += t[2]
    }
    return { name, parent, x, y, z }
  })
  const names = Object.fromEntries(bones.map(({ name }, i) => [name, i]))
  function weights(X, y, z) {
    const x = Math.abs(X),
      s = X > 0 ? 'L' : 'R',
      w = new Float32Array(bones.length)
    function mix(a, b, t) {
      w[names[a]] = 1 - t
      w[names[b]] = t
      return w
    }
    if (y < 0.16 && z < -0.083 - 0.068 * sm(0, -0.11, y) && y > -0.48)
      return mix('hips', 'spine', 0)
    if (y > 0.33 && y < 0.6 && x > 0.13) {
      if (x < 0.33) return mix('chest', 'arm' + s, sm(0.129, 0.197, x))
      if (x < 0.59) return mix('arm' + s, 'forearm' + s, sm(0.446, 0.51, x))
      if (x < 0.77) return mix('forearm' + s, 'hand' + s, sm(0.69, 0.754, x))
      const thumb = sm(0.066, 0.09, z) * sm(0.858, 0.789, x)
      let bend = sm(0.79, 0.822, x) * (1 - thumb),
        curl = sm(0.855, 0.9, x)
      w[names['hand' + s]] = 1 - bend
      w[names['grip' + s]] = bend * (1 - curl)
      w[names['tip' + s]] = bend * curl
      return w
    }
    if (y < 0.16) {
      if (y < -0.55) return mix('shin' + s, 'foot' + s, sm(-0.788, -0.86, y))
      if (y < -0.11) return mix('thigh' + s, 'shin' + s, sm(-0.222, -0.296, y))
      return mix('hips', 'thigh' + s, sm(0.14, 0.046, y) * sm(0.009, 0.066, x))
    }
    if (y < 0.26) return mix('hips', 'spine', sm(0.16, 0.26, y))
    if (y < 0.5) return mix('spine', 'chest', sm(0.27, 0.39, y))
    if (y < 0.61) return mix('chest', 'neck', sm(0.534, 0.6, y))
    return mix('neck', 'head', sm(0.612, 0.66, y))
  }
  // Restrict the lens mask by both position in the socket and the red
  // pigment on the UV island, keeping nearby paint and muzzle unlit.
  async function lenses() {
    const {
      data: src,
      info: { width: W, height: H },
    } = await sharp(data(5)).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    const pixels = Buffer.alloc(W * H * 3)
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i],
        b = idx[i + 1],
        c = idx[i + 2]
      if (p[3 * a + 1] < 0.65 || p[3 * a + 1] > 0.79 || p[3 * a + 2] < 0.045) continue
      const x0 = uv[a * 2] * W,
        y0 = uv[a * 2 + 1] * H,
        x1 = uv[b * 2] * W,
        y1 = uv[b * 2 + 1] * H,
        x2 = uv[c * 2] * W,
        y2 = uv[c * 2 + 1] * H
      const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
      if (!den) continue
      for (let v = Math.floor(Math.min(y0, y1, y2)); v <= Math.max(y0, y1, y2); v++)
        for (let u = Math.floor(Math.min(x0, x1, x2)); u <= Math.max(x0, x1, x2); u++) {
          const l = ((u + 0.5 - x0) * (y2 - y0) - (v + 0.5 - y0) * (x2 - x0)) / den,
            m = ((v + 0.5 - y0) * (x1 - x0) - (u + 0.5 - x0) * (y1 - y0)) / den
          if (l < -0.015 || m < -0.015 || l + m > 1.015) continue
          const world = (k) => p[3 * a + k] * (1 - l - m) + p[3 * b + k] * l + p[3 * c + k] * m
          const x = Math.abs(world(0)),
            y = world(1),
            z = world(2)
          if (x < 0.014 || x > 0.061 || y < 0.708 || y > 0.749 || z < 0.102) continue
          const j = (v * W + u) * 3
          const amount = sm(9, 34, src[j] - Math.max(src[j + 1], src[j + 2]))
          pixels[j] = Math.round(245 * amount)
          pixels[j + 1] = Math.round(35 * amount * amount)
          pixels[j + 2] = Math.round(17 * amount)
        }
    }
    console.log('Lens pixels', pixels.filter((x) => x > 100).length)
    return sharp(pixels, { raw: { width: W, height: H, channels: 3 } })
      .png()
      .toBuffer()
  }
  const eyeMap = await lenses()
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
  for (let pass = 0; pass < 2; pass++)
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
    asset: { version: '2.0', generator: 'Star Cats | Jackal rig' },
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
  g.nodes.push({ mesh: 0, skin: 0, name: 'Jackal' })
  g.skins.push({
    inverseBindMatrices: acc(new Float32Array(inv), 'MAT4'),
    skeleton: 0,
    joints: bones.map((b, i) => i),
  })
  // Match the game's aim, stride and hand IK landmarks to Jackal's bind pose.
  function curve(t, keys) {
    for (let i = 1; i < keys.length; i++) {
      const [x, y] = keys[i - 1],
        [X, Y] = keys[i]
      if (t <= X || i === keys.length - 1) return y + ((t - x) * (Y - y)) / (X - x)
    }
  }
  function fit(X, y, z) {
    const x = Math.abs(X)
    const arm = sm(0.29, 0.39, y) * sm(0.6, 0.55, y) * sm(0.112, 0.205, x)
    const X1 =
      Math.sign(X) *
      (arm *
        curve(x, [
          [0, 0],
          [0.176, 0.198],
          [0.479, 0.448],
          [0.718, 0.684],
          [0.948, 0.885],
        ]) +
        (1 - arm) * x)
    const Y1 =
      curve(y, [
        [-0.949, -0.952],
        [-0.837, -0.812],
        [-0.26, -0.26],
        [0.112, 0.169],
        [0.455, 0.59],
        [0.565, 0.675],
        [0.655, 0.725],
        [0.72, 0.799],
        [0.949, 1.001],
      ]) -
      0.01 * arm * sm(0.47, 0.72, x)
    const Z1 =
      z -
      curve(y, [
        [-0.95, 0.044],
        [-0.837, 0.044],
        [-0.26, 0.061],
        [0.112, 0.045],
        [0.455, 0.055],
        [0.72, 0.055],
        [0.949, 0.055],
      ]) -
      0.022 * arm
    return [X1, Y1, Z1]
  }
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i],
      y = p[i + 1],
      z = p[i + 2]
    const pos = fit(x, y, z),
      epsilon = 1e-5
    const dx = fit(x + epsilon, y, z).map((v, j) => (v - pos[j]) / epsilon)
    const dy = fit(x, y + epsilon, z).map((v, j) => (v - pos[j]) / epsilon)
    // Transform normals by the inverse transpose of the local shape change.
    const nz = n[i + 2],
      a = n[i] - nz * dx[2],
      b = n[i + 1] - nz * dy[2],
      det = dx[0] * dy[1] - dx[1] * dy[0]
    const nx = (a * dy[1] - b * dx[1]) / det,
      ny = (b * dx[0] - a * dy[0]) / det
    const len = Math.hypot(nx, ny, nz)
    n.set([nx / len, ny / len, nz / len], i)
    p.set(pos, i)
  }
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
        indices: acc(idx, 'SCALAR', 5123),
        material: 0,
      },
    ],
  })
  for (let i = 0; i < 2; i++) {
    let b = await sharp(data(5 + i))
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
  g.images.push({ bufferView: raw(eyeMap), mimeType: 'image/png' })
  g.textures.push({ source: 2 })
  Object.assign(g.materials[0], { emissiveTexture: { index: 2 }, emissiveFactor: [1, 1, 1] })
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
rig('jackal')
