import { tag, linkBatch } from './placements.js'
import * as T from 'three'

const V = (...a) => new T.Vector3(...a)
const C = (c) => new T.Color(c)
const { sin, cos, PI, abs } = Math
const tau = 2 * PI
function generator(seed) {
  return (a = 0, b = 1) => a + ((b - a) * (seed = (seed * 16807) % 2147483647)) / 2147483647
}

// Each tile is a small spray of leaves. Cluster silhouettes, ground plants
// and hanging vines share one cutout atlas and one shader.
function leafAtlas() {
  const rand = generator(17803)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const ctx = canvas.getContext('2d')
  const charcoal = (v) => 'rgb(' + v + ',' + v + ',' + v + ')'
  function stroke(x, y, X, Y, w, col) {
    ctx.strokeStyle = col
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(X, Y)
    ctx.stroke()
  }
  function leaf(x, y, a, len, width, col, maple = false) {
    const dx = cos(a),
      dy = sin(a)
    const at = (l, w) => ctx.lineTo(x + l * dx * len - w * dy * width, y + l * dy * len + w * dx * width)
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.moveTo(x, y)
    if (maple) {
      at(0.27, -0.94)
      at(0.29, -0.39)
      at(0.76, -0.72)
      at(0.59, -0.23)
      at(1, 0)
      at(0.54, 0.21)
      at(0.73, 0.66)
      at(0.29, 0.38)
      at(0.21, 0.9)
    } else {
      at(0.29, -0.84)
      at(0.53, -0.78)
      at(1, 0)
      at(0.49, 0.98)
      at(0.23, 0.86)
    }
    ctx.closePath()
    ctx.fill()
  }
  for (let i = 0; i < 16; i++) {
    ctx.save()
    ctx.translate((i % 4) * 256, (i >> 2) * 256)
    ctx.beginPath()
    ctx.rect(4, 4, 248, 248)
    ctx.clip()
    if (i < 8) {
      const maple = i % 2 === 0,
        sparse = i >= 6
      const roll = rand(-0.35, 0.35)
      const tips = []
      for (let j = 0; j < (sparse ? 9 : 22); j++) {
        const a = j * 2.4,
          r = rand(0.29, 1) ** 0.54
        const x = 128 + 95 * cos(a) * r,
          y = 127 + sin(a) * r * 85 + (x - 128) * roll * 0.54
        const X = 126 + (x - 128) * 0.53 + rand(-22, 22),
          Y = y * 0.45 + 99
        stroke(128, 204, X, Y, rand(2, 3.5), '#635541')
        stroke(X, Y, x, y, 1.6, '#7e7249')
        tips.push([x, y, X, Y])
      }
      tips.sort((a, b) => b[1] - a[1])
      for (const [x, y, X, Y] of tips) {
        for (let j = 0; j < (sparse ? 8 : 13); j++) {
          const f = rand(0.02, 1.02)
          const px = X + (x - X) * f,
            py = Y + (y - Y) * f
          const a = Math.atan2(y - Y, x - X) + (j % 2 ? 1 : -1) * rand(0.28, 1.82)
          const size = rand(13, 27)
          const lum = Math.min(255, rand(90, 191) + 44 * f + 69 * (1 - py / 230))
          leaf(px, py, a, size, size * (maple ? 0.68 : 0.33), charcoal(lum), maple)
        }
      }
    } else if (i < 10) {
      // Fern fronds have a central rib with progressively smaller pinnae.
      const bend = (i === 8 ? -1 : 1) * rand(30, 58)
      for (let j = 0; j < 20; j++) {
        const u = j / 20,
          x = 128 + bend * u * u,
          y = 245 - 211 * u
        stroke(x, y, 128 + bend * (u + 0.05) ** 2, y - 11, 4 - u * 3, '#dedba4')
        const rad = 83 * (1 - u) ** 0.72
        if (j > 1)
          for (const side of [-1, 1]) {
            const size = rad * rand(0.86, 1.24)
            leaf(
              x,
              y,
              -PI / 2 + side * (1.07 - u * 0.86) + bend * 0.005 * u,
              size,
              size * 0.125 + 2,
              charcoal(rand(179, 256)),
            )
          }
      }
      leaf(128 + bend * 0.95, 39, -PI / 2 + bend * 0.007, 32, 3.6, '#fffada')
    } else if (i < 12) {
      for (let j = 0; j < 55; j++) {
        const x = rand(65, 191),
          z = (x - 128) / 66,
          y = rand(15, 133) + abs(z) * 41
        const bend = rand(-22, 20) + z * 39 + (i === 10 ? 1 : -1) * 12
        ctx.fillStyle = charcoal(rand(143, 255))
        ctx.beginPath()
        ctx.moveTo(x, 249)
        ctx.quadraticCurveTo(x + bend * 0.14, 153, x + bend, y)
        ctx.quadraticCurveTo(x + bend * 0.27, 149, x + rand(3, 8), 249)
        ctx.closePath()
        ctx.fill()
      }
    } else if (i < 14) {
      const wide = i === 13
      for (let k = 0; k < 6; k++) {
        const length = k ? rand(37, 176) : 244,
          start = 128 + rand(-85, 85) * (k ? 1 : 0.19),
          phase = rand(0, 7)
        let x = 128 + (start - 128) * 0.29,
          y = 14 + rand(0, 24)
        for (let j = 0; j < length - 16; j += rand(8, 14)) {
          const X = start + sin(j * 0.04 + phase) * 14
          stroke(x, y, X, j + 6, 2, '#726d51')
          x = X
          y = j + 6
          const size = rand(15, 28) * (1.22 - (j / length) * 0.47)
          for (const s of [-1, 1])
            leaf(
              x,
              y,
              PI / 2 + s * rand(0.21, 1.48),
              size,
              size * (wide ? 0.57 : 0.52),
              charcoal(rand(126, 255)),
              wide,
            )
        }
      }
    } else if (i === 14) {
      for (let j = 0; j < 8; j++) {
        const x = rand(37, 218),
          y = rand(24, 143)
        stroke(128 + rand(-27, 27), 249, x, y, 2.3, '#96ac53')
        for (const s of [-1, 1]) leaf((128 + x) / 2, (249 + y) / 2, -PI / 2 + s * 0.74, 42, 7, '#b2bd5c')
        for (let k = 0; k < 6; k++) leaf(x, y, (k * tau) / 6, rand(10, 17), 6, j % 3 ? '#ffbd55' : '#ffebaa')
        ctx.fillStyle = '#fb6132'
        ctx.beginPath()
        ctx.arc(x, y, 5.4, 0, tau)
        ctx.fill()
      }
    } else {
      for (let j = 0; j < 10; j++) {
        const x = 128 + rand(-18, 18),
          a = -PI / 2 + rand(-0.62, 0.62)
        leaf(x, 245, a, rand(96, 228), rand(8, 17), charcoal(rand(163, 255)))
      }
    }
    ctx.restore()
  }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 2
  return tex
}

function barkTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d'),
    rand = generator(298)
  ctx.fillStyle = '#dfddd2'
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 2600; i++) {
    const x = rand(0, 256),
      y = rand(-64, 256),
      h = rand(3, 72)
    ctx.lineWidth = rand(0.35, 2)
    ctx.strokeStyle = rand() < 0.5 ? 'rgba(255,251,230,.44)' : 'rgba(48,42,56,.25)'
    ctx.beginPath()
    for (let j = 0; j <= h; j += 2)
      ctx.lineTo(x + sin((y + j) * 0.03 + x * 0.21) * 1.47 + rand(-0.61, 0.61), y + j)
    ctx.stroke()
  }
  const tex = new T.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

export function grove(scene) {
  const rand = generator(42293)
  const detail = generator(876252),
    season = generator(82904)
  const wood = { positions: [], colors: [], index: [], normals: [], uv: [] }
  const green = { positions: [], colors: [], index: [], uv: [], bend: [] }
  const clock = { value: 0 }
  const focus = { value: new T.Vector4(0, 0, 0, 0) }
  const up = V(0, 1, 0)
  const radial = (a, r, y = 0) => V(cos(a) * r, y, sin(a) * r)
  const offsets = (p, x, y, z) => p.clone().add(V(x, y, z))
  function card(tile, center, right, top, col, shade = 1, wind = 0, tip = wind) {
    const n = green.positions.length / 3
    tag(green, n, 4)
    const U = (tile % 4) / 4,
      Y = 1 - (tile >> 2) / 4
    for (let i = 0; i < 4; i++) {
      const x = i & 1,
        y = i >> 1
      const p = center
        .clone()
        .addScaledVector(right, x - 0.5)
        .addScaledVector(top, y - 0.5)
      green.positions.push(p.x, p.y, p.z)
      const k = y ? 1 : shade
      green.colors.push(col.r * k, col.g * k, col.b * k)
      green.uv.push(U + x * 0.25, Y + (y - 1) * 0.25)
      green.bend.push(y ? tip : wind)
    }
    green.index.push(n, n + 1, n + 3, n, n + 3, n + 2)
  }
  function branch(knots, widths, sides, col) {
    // Follow the curved centreline through every branch junction so the
    // smaller stems stay joined when we add intermediate rings.
    const points = [],
      radii = []
    const div = sides >= 7 ? 3 : sides > 3 ? 2 : 1
    const curve = new T.CatmullRomCurve3(knots)
    for (let i = 0; i < (knots.length - 1) * div; i++) {
      const j = Math.floor(i / div)
      points.push(curve.getPoint(i / ((knots.length - 1) * div)))
      radii.push(T.MathUtils.lerp(widths[j], widths[j + 1], i / div - j))
    }
    points.push(knots.at(-1))
    radii.push(widths.at(-1))
    const start = wood.positions.length / 3
    const phase = rand(0, tau),
      striations = Array.from({ length: sides }, () => rand(0.73, 1.14))
    let across = V(0, 0, 1),
      distance = detail(0, 1)
    for (let j = 0; j < points.length; j++) {
      const axis = points[Math.min(j + 1, points.length - 1)]
        .clone()
        .sub(points[Math.max(j - 1, 0)])
        .normalize()
      if (abs(axis.dot(across)) > 0.985) across = abs(axis.x) < 0.97 ? V(1, 0, 0) : V(0, 1, 0)
      const tangent = V().crossVectors(axis, across).normalize()
      across = V().crossVectors(tangent, axis)
      if (j) distance += points[j].distanceTo(points[j - 1]) / (widths[0] * 5)
      const row = start + j * (sides + 1),
        roll = j % div === 0 ? rand : detail
      for (let i = 0; i <= sides; i++) {
        const a = phase + (tau * i) / sides
        const normal = across.clone().multiplyScalar(cos(a)).addScaledVector(tangent, sin(a))
        const p =
          i === sides
            ? V().fromArray(wood.positions, row * 3)
            : points[j].clone().addScaledVector(normal, radii[j] * roll(0.967, 1.033))
        tag(wood, wood.positions.length / 3)
        wood.positions.push(p.x, p.y, p.z)
        wood.normals.push(normal.x, normal.y, normal.z)
        wood.uv.push(i / sides, distance)
        if (i === sides) wood.colors.push(...wood.colors.slice(row * 3, row * 3 + 3))
        else {
          const v = striations[i] * roll(0.85, 1.15) * (j === 0 ? 0.64 : 1)
          wood.colors.push(col.r * v, col.g * v, col.b * v)
          const t = row + i
          if (j) wood.index.push(t - sides - 1, t - sides, t, t, t - sides, t + 1)
        }
      }
    }
  }
  function tree(x, y, z, height, red = false, angle = 0) {
    const H = height,
      p = V(x, y, z)
    const along = radial(angle, H),
      side = radial(angle + PI / 2, H)
    const at = (l, h, r) =>
      p
        .clone()
        .addScaledVector(along, l)
        .addScaledVector(up, h * H)
        .addScaledVector(side, r)
    const lean = rand(0.065, 0.208),
      arch = rand(0.03, 0.095),
      tilt = rand(-0.105, 0.105)
    const bark = C(red ? 0x815947 : 0x65574a).multiplyScalar(rand(0.78, 1.12))
    const trunk = [
      at(0, -0.033, 0),
      at(0, 0.038, 0),
      at(-arch * 0.4, 0.18, tilt * 0.4),
      at(-arch, 0.303, tilt * 0.24),
      at(0.024, 0.435, -tilt * 0.31),
      at(0.055, 0.558, -tilt * 0.44),
      at(lean * 0.56, 0.67, -tilt * 0.1),
      at(lean * 0.48, 0.79, tilt * 0.15),
      at(lean, 0.89, tilt * 0.47),
    ]
    branch(
      trunk,
      [0.062, 0.044, 0.034, 0.03, 0.027, 0.019, 0.014, 0.01, 0.003].map((v) => v * H),
      8,
      bark,
    )
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5 + rand(-0.43, 0.43)
      branch(
        [
          trunk[1],
          p.clone().add(radial(a, 0.06 * H, 0.007 * H)),
          p.clone().add(radial(a, 0.12 * H, -0.017 * H)),
        ],
        [0.032 * H, 0.014 * H, 0.003 * H],
        5,
        bark,
      )
    }
    const dark = C(red ? 0x8d2327 : 0x205443),
      mid = C(red ? 0xf64229 : 0x548758),
      light = C(red ? 0xff9769 : 0xb9cd6b)
    const hue = season()
    if (red) {
      mid.lerp(C(0xe82f42), hue)
      light.lerp(C(0xffbd62), 1 - hue)
    } else {
      dark.lerp(C(0x123f43), hue)
      mid.lerp(C(0x30796f), hue)
      light.lerp(C(0x80c49f), hue)
    }
    const breadth = rand(0.86, 1.09)
    function spray(q, size, angle) {
      const h = (q.y - y) / H
      const tint = rand(-0.32, 0.25) + h * 0.59
      // Pads grow sideways. Different card inclinations leave air between
      // clusters and produce overlapping sprays from below and above.
      for (let j = 0; j < 9; j++) {
        const a = angle + j * 2.4,
          k = (j % 3) * 0.5
        const center = q.clone().add(radial(a, size * rand(0.04, 0.28), size * (k - 0.5) * 0.35))
        const w = size * rand(0.76, 1.21)
        const slope = rand(-0.2, 0.26)
        const right = radial(a, w, slope * w)
        const pitch = rand(0.37, 1.26)
        const top = radial(a + PI / 2, w * cos(pitch) * 0.81, w * sin(pitch) * 0.77)
        const amount = k * 0.65 + tint + rand(-0.16, 0.16)
        const color =
          amount < 0.5
            ? dark.clone().lerp(mid, Math.max(0, amount * 2))
            : mid.clone().lerp(light, Math.min(1, (amount - 0.5) * 1.38))
        const tile = (red ? 0 : 1) + 2 * (j === 8 ? 3 : Math.floor(rand(0, 3)))
        card(tile, center, right, top, color, 0.59, 0.011 * size, 0.026 * size)
      }
    }
    function limb(root, end, a, r, j) {
      const knee = root
        .clone()
        .lerp(end, 0.43)
        .add(radial(a - 1.2, r * rand(-0.24, 0.23), rand(-0.062, 0.021) * H))
      const elbow = root
        .clone()
        .lerp(end, 0.82)
        .add(radial(a + 0.5, r * 0.08, -rand(0.03, 0.071) * H))
      branch(
        [root, knee, elbow, end],
        [0.019, 0.014, 0.008, 0.0028].map((v) => v * H),
        5,
        bark,
      )
      spray(end, H * rand(0.175, 0.235), a)
      for (const sign of [-1, 1]) {
        const twigRoot = sign === 1 ? knee : elbow
        const b = a + sign * rand(0.78, 1.82)
        const tip = elbow.clone().add(radial(b, H * rand(0.092, 0.174), H * rand(-0.021, 0.108)))
        const joint = twigRoot
          .clone()
          .lerp(tip, 0.59)
          .add(radial(b + 0.41, 0.015 * H, -rand(0.01, 0.05) * H))
        branch([twigRoot, joint, tip], [0.009 * H, 0.006 * H, 0.0019 * H], 4, bark)
        spray(tip, H * rand(0.126, 0.18), b)
        if ((j + sign) % 3) {
          const fork = joint.clone().add(radial(b + sign * 1.56, 0.097 * H, 0.059 * H))
          branch([joint, fork], [0.004 * H, 0.001 * H], 3, bark)
          spray(fork, H * 0.094, b + sign * 1.45)
        }
      }
    }
    const phase = rand(0, tau)
    for (let j = 0; j < 9; j++) {
      const u = j / 8,
        a = phase + j * 2.4 + rand(-0.26, 0.26)
      const root = trunk[3 + Math.floor(u * 4.7)]
      const span = H * (0.346 - 0.2 * u * u) * rand(0.74, 1.07) * breadth
      const end = at(lean * (0.4 + u * 0.6), 0.475 + u * 0.415 + rand(-0.043, 0.059), tilt * u * 0.55).add(
        radial(a, span),
      )
      limb(root, end, a, span, j)
    }
    spray(trunk[8], H * 0.22, phase)
  }
  function tuft(x, y, z, size = 1) {
    const p = V(x, y - 0.021 * size, z),
      phase = rand(0, tau)
    const col = C(0x4d904e).lerp(C(0xc1cc67), rand(0, 0.68))
    const mode = rand()
    const leaves = mode < 0.43 ? 8 : 5
    for (let i = 0; i < leaves; i++) {
      const a = phase + (i * tau) / leaves + rand(-0.31, 0.31),
        fern = mode < 0.43 && i < 6
      const spot = p.clone().add(radial(a, rand(0.005, fern ? 0.076 : 0.158) * size))
      const w = rand(0.24, 0.5) * size
      const top = radial(
        a,
        fern ? rand(0.22, 0.43) * size : rand(0.025, 0.18) * size,
        rand(0.24, 0.47) * size,
      )
      const tile = fern ? 8 + (i % 2) : mode > 0.8 ? 15 : 10 + (i % 2)
      card(
        tile,
        spot.addScaledVector(top, 0.5),
        radial(a + PI / 2, w),
        top,
        col.clone().multiplyScalar(rand(0.64, 1.24)),
        0.2,
        0,
        0.054 * size,
      )
    }
    if (rand() < 0.39)
      for (let i = 0; i < 2; i++) {
        const a = phase + i * PI * 0.5,
          top = radial(a, 0.065 * size, rand(0.38, 0.56) * size)
        card(
          14,
          p.clone().addScaledVector(top, 0.49),
          radial(a + PI / 2, 0.325 * size),
          top,
          C(0xfff8de),
          0.54,
          0,
          0.048 * size,
        )
      }
  }
  function vine(x, y, z, length) {
    const phase = rand(0, tau),
      col = C(0x37734c).lerp(C(0xabc052), rand(0.08, 0.71))
    if (length <= 0) return
    const count = Math.max(1, Math.ceil(length / 1.14))
    for (let i = 0; i < 4; i++) {
      const a = phase + i * 2.4,
        size = detail(0.32, 0.49)
      const center = offsets(V(x, y, z), detail(-0.085, 0.085), detail(-0.088, 0.03), detail(-0.08, 0.08))
      card(
        7,
        center,
        radial(a, size * 1.12),
        radial(a + PI / 2, size * 0.53, size * 0.57),
        col.clone().multiplyScalar(detail(0.8, 1.28)),
        0.46,
        0.008,
        0.016,
      )
    }
    for (let j = 0; j < count; j++) {
      const h = length / (count + 0.44),
        y0 = y - j * h
      for (let i = 0; i < 3; i++) {
        const a = phase + (i * PI) / 3 + j * 0.41
        const base = V(x + sin(phase + j) * 0.034, y0 + 0.033, z)
        const top = V(rand(-0.066, 0.066), h * 1.52 * (i === 0 ? 1 : detail(0.66, 1.03)), rand(-0.063, 0.063))
        const k = (j + 1) / count
        card(
          12 + ((i + j) % 2),
          base.addScaledVector(top, -0.5),
          radial(a, rand(0.42, 0.73) * (1 - 0.31 * k), detail(-0.16, 0.16)),
          top,
          col.clone().multiplyScalar(rand(0.68, 1.1)),
          0.73,
          0.032 * k,
          (0.015 * j) / count,
        )
      }
    }
  }
  // The distant treeline shares the near canopy atlas and draw call.
  const ridge = generator(76213)
  function copse(x, y, z, h, emit = true) {
    const trunk = C(0x483b35),
      base = V(x, y - h * 0.23, z),
      lean = ridge(-0.1, 0.1)
    const color = C(0x31655a).lerp(C(0x8baf52), ridge(0.02, 0.85))
    if (emit)
      for (let i = 0; i < 3; i++) {
        const a = (i * tau) / 3,
          b = a + tau / 3
        const p = base.clone().add(radial(a, h * 0.04)),
          q = base.clone().add(radial(b, h * 0.04))
        const top = offsets(base, lean * h, h * 1.11, 0)
        const n = wood.positions.length / 3
        for (const pt of [p, top, q]) {
          tag(wood, wood.positions.length / 3)
          wood.positions.push(pt.x, pt.y, pt.z)
          wood.uv.push(0, 0.5)
          wood.normals.push(cos(a + PI / 3), 0, sin(a + PI / 3))
          wood.colors.push(trunk.r, trunk.g, trunk.b)
        }
        wood.index.push(n, n + 1, n + 2)
      }
    for (let j = 0; j < 5; j++) {
      const q = j / 4,
        a = j * 2.4 + x + z
      const center = offsets(base, lean * h * q, (0.54 + q * 0.57) * h, 0).add(radial(a, (1 - q) * 0.16 * h))
      const w = h * (0.82 - q * 0.39) * ridge(0.93, 1.22)
      for (let i = 0; i < 3; i++) {
        const angle = a + (i * PI) / 3,
          tilt = ridge(-0.17, 0.17)
        if (emit)
          card(
            1 + 2 * ((i + j) % 3),
            center,
            radial(angle, w, tilt * w),
            radial(angle + PI / 2, 0.18 * w, w * 0.74),
            color.clone().multiplyScalar(0.46 + 0.77 * q),
            0.51,
            0.007,
            0.024,
          )
      }
    }
  }
  // Spruce whorls. A dense seam at the centre keeps the trunk hidden
  // through the canopy while the hanging tips catch the breeze.
  function fir(x, y, z, h, russet) {
    const tint = C(russet ? 0x994226 : 0x173c38).lerp(C(russet ? 0xf0a53d : 0x41827a), ridge(0.23, 0.91))
    const u = ridge(-0.023, 0.023) * h,
      t = ridge(-0.022, 0.022) * h,
      foot = V(x, y - 0.32, z)
    const q = (k) => offsets(foot, k * u, h * k, t * k)
    const bark = C(0x503932)
    branch([q(0), q(0.36), q(0.92)], [0.031 * h, 0.019 * h, 0.007 * h], 3, bark)
    const shape = ridge(0.148, 0.237)
    for (let j = 0; j < 9; j++) {
      const k = 0.25 + 0.083 * j,
        w = h * shape * (1 - (0.72 * j) / 8)
      const base = q(k)
      for (let i = 0; i < 5; i++) {
        const a = (tau * (i + j * 0.47)) / 5
        const c = base.clone().add(radial(a, w * 0.52, 0))
        const shade = tint.clone().multiplyScalar((0.47 + 0.91 * k) * ridge(0.86, 1.18))
        card(
          1 + 2 * ((j + i) % 3),
          c,
          radial(a + PI * 0.5, w * 1.64),
          radial(a + PI, 1.48 * w, 0.76 * w + 0.048 * h),
          shade,
          0.47,
          0.021,
          0.032,
        )
      }
      if (j % 2 === 1)
        card(
          5,
          base,
          radial(j, 1.53 * w),
          radial(j + PI / 2, 0.19 * w, 1.67 * w + 0.08 * h),
          tint,
          0.6,
          0.006,
          0.027,
        )
    }
    for (let i = 0; i < 3; i++)
      card(
        5,
        q(0.966),
        radial(i, 0.122 * h),
        V(0, 0.154 * h, 0),
        tint.clone().multiplyScalar(1.37),
        0.78,
        0.013,
        0.04,
      )
  }
  function finish() {
    function batch(data, material, name) {
      if (!data.index.length) return
      const geo = new T.BufferGeometry()
      const add = (name, array, n) => geo.setAttribute(name, new T.Float32BufferAttribute(array, n))
      add('position', data.positions, 3)
      add('color', data.colors, 3)
      geo.setIndex(data.index)
      linkBatch(data, geo)
      add('uv', data.uv, 2)
      if (data === green) {
        add('bend', data.bend, 1)
        geo.computeVertexNormals()
      } else add('normal', data.normals, 3)
      const mesh = new T.Mesh(geo, material)
      mesh.name = name
      // Render the alpha-tested pass behind previously drawn opaque stone.
      if (data === green) mesh.renderOrder = 2
      scene.add(mesh)
    }
    batch(wood, new T.MeshLambertMaterial({ vertexColors: true, map: barkTexture() }), 'Crooked branches')
    const mat = new T.MeshBasicMaterial({
      vertexColors: true,
      map: leafAtlas(),
      alphaTest: 0.28,
      alphaToCoverage: true,
      side: T.DoubleSide,
    })
    mat.onBeforeCompile = (shader, renderer) => {
      shader.uniforms.breeze = clock
      shader.uniforms.heroFocus = focus
      const gl = renderer.getContext()
      const samples = gl.getParameter(gl.SAMPLES)
      const varying = 'varying vec4 foliageView;\n'
      shader.vertexShader =
        varying +
        'attribute float bend; uniform float breeze;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
       #include <begin_vertex>
       foliageView.w=abs(dot(mat3(modelMatrix)*normal,normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)));
       float phase=dot(position,vec3(.72,.44,.31));
       transformed.x+=bend*(sin(phase+1.43*breeze)+.41*sin(phase*3.32+3.45*breeze));
       transformed.y+=bend*.42*sin(phase*1.72+2.22*breeze);
       transformed.z+=bend*.28*cos(phase+1.78*breeze);
       foliageView.xyz=(modelMatrix*vec4(transformed,1.)).xyz-cameraPosition;
     `,
        )
      // Cards are batched across many trees. Fade only individual leaf
      // fragments in front of Rose, with a soft edge around the silhouette.
      // Coverage is shared across layers, so a dense fir stays see-through.
      shader.fragmentShader =
        varying +
        'uniform vec4 heroFocus;\n' +
        shader.fragmentShader.replace(
          '#include <alphatest_fragment>',
          `
       diffuseColor.a*=smoothstep(.04,.29,foliageView.w);
       #include <alphatest_fragment>
       if(heroFocus.w>0.0 && vMapUv.y>.5 && dot(foliageView.xyz,foliageView.xyz)<32.0){
         vec3 squash=vec3(1.0,.64,1.0);
         vec3 sight=(heroFocus.xyz-cameraPosition)*squash;
         vec3 p=foliageView.xyz*squash;
         float along=dot(p,sight)/max(.001,dot(sight,sight));
         float radius=.30+max(0.0,along)*1.49;
         float offset=length(p-along*sight)/radius;
         float fade=(1.0-smoothstep(.56,1.0,offset))*(1.0-smoothstep(1.0,1.085,along));
         if(fade>0.0){
           float coverage=1.0-.985*fade;
           // One stable mask for overlapping leaves. Dither between MSAA
           // levels so even the faint centre survives sample rounding.
           float noise=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
           ${
             samples > 1
               ? `
             const float samples=${samples}.0;
             diffuseColor.a*=floor(coverage*samples+noise)/samples;
           `
               : 'if(noise>coverage)discard;'
           }
         }
       }
     `,
        )
    }
    batch(green, mat, 'Foliage')
    return (t, point, height) => {
      clock.value = t
      if (point && height) focus.value.set(point.x, point.y + height, point.z, 1)
      else focus.value.w = 0
    }
  }
  function reserveDraws(shapeCount, detailCount, seasonCount = 0, ridgeCount = 0) {
    for (let i = 0; i < shapeCount; i++) rand()
    for (let i = 0; i < detailCount; i++) detail()
    for (let i = 0; i < seasonCount; i++) season()
    for (let i = 0; i < ridgeCount; i++) ridge()
  }
  return { tree, tuft, vine, finish, copse, fir, reserveDraws }
}
