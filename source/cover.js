import { markProp, tag, linkBatch } from './placements.js'
import * as T from 'three'

// One sheet shared by every cargo shell. The artwork is in panel space so that
// the latch recesses, service ports and scuffs stay aligned with their hardware.
function freightSheet() {
  const canvas = document.createElement('canvas')
  const W = (canvas.width = 2048),
    H = (canvas.height = 1536)
  const c = canvas.getContext('2d'),
    tex = {}
  let seed = 38417
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const ink = '#273442',
    weak = 'rgba(22,35,45,.56)'
  function rect(x, y, w, h, col = ink) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function poly(x, y, points, col = ink) {
    c.fillStyle = col
    c.beginPath()
    for (const p of points) c.lineTo(x + p[0], y + p[1])
    c.closePath()
    c.fill()
  }
  function type(x, y, s, t, col = ink) {
    c.fillStyle = col
    c.font = '900 ' + s + 'px Arial, sans-serif'
    c.fillText(t, x, y)
  }
  function bolt(x, y, r = 6) {
    c.fillStyle = 'white'
    c.beginPath()
    c.arc(x, y + 1, r + 1, 0, 7)
    c.fill()
    c.fillStyle = weak
    c.beginPath()
    c.arc(x, y, r + 1, 0, 7)
    c.fill()
    c.fillStyle = '#1a242d'
    c.beginPath()
    c.arc(x, y, r * 0.72, 0, 7)
    c.fill()
    rect(x - r * 0.42, y - r * 0.18, r * 0.84, r * 0.36, '#a7aab0')
  }
  function plate(x, y, w, h, r, col) {
    poly(
      x,
      y,
      [
        [r, 0],
        [w - r, 0],
        [w, r],
        [w, h - r],
        [w - r, h],
        [r, h],
        [0, h - r],
        [0, r],
      ],
      col,
    )
  }
  // Small recessed data port shared by the lid, end doors and lock box.
  function port(x, y) {
    plate(x, y + 3, 106, 46, 8, '#fff')
    plate(x, y, 106, 46, 8, ink)
    plate(x + 6, y + 5, 94, 34, 5, '#75828b')
    rect(x + 13, y + 10, 80, 23, '#0c1926')
    for (let i = 0; i < 6; i++) rect(x + 20 + 12 * i, y + 18, 6, 12, '#d69a57')
    rect(x + 62, y + 9, 14, 6, ink)
  }
  // A sunken cargo latch sits between the two central shell ribs.
  function freightLatch(x, y) {
    const steel = '#758696',
      shadow = '#101c29',
      edge = '#c3ccd0'
    c.save()
    c.translate(x, y)
    plate(-154, -125, 308, 266, 33, '#ffffff')
    plate(-154, -132, 308, 266, 33, ink)
    plate(-146, -124, 292, 250, 29, steel)
    plate(-140, -120, 280, 238, 26, edge)
    plate(-140, -115, 280, 233, 26, '#96a3aa')
    plate(-109, -97, 218, 187, 20, shadow)
    plate(-101, -82, 202, 172, 17, '#445666')
    plate(-93, -72, 186, 143, 13, shadow)
    for (const s of [-1, 1]) {
      for (const h of [-81, 0, 81]) bolt(123 * s, h, 8)
      rect(s * 75 - 11, -56, 22, 111, steel)
      rect(s * 75 - 8, -56, 6, 111, edge)
      plate(s * 75 - 20, -30, 40, 74, 6, ink)
      plate(s * 75 - 17, -32, 34, 61, 5, steel)
      rect(s * 75 - 15, -32, 30, 8, edge)
      bolt(s * 75, 0, 9)
    }
    // Folded release lever, dark finger clearance and two safety catches.
    rect(-58, -22, 116, 54, '#070e17')
    plate(-60, -23, 120, 45, 6, '#833b22')
    plate(-60, -25, 120, 37, 6, '#ee752e')
    rect(-51, -24, 102, 6, '#ffb453')
    for (let i = -3; i <= 3; i++) rect(i * 13, -9, 5, 21, '#ba4e23')
    rect(-48, 53, 96, 10, ink)
    for (const s of [-1, 1]) rect(34 * s - 11, 53, 22, 6, steel)
    rect(-63, 99, 126, 7, ink)
    rect(-34, -112, 68, 6, edge)
    c.restore()
  }
  function slots(x, y, w, n) {
    for (let i = 0; i < n; i++) {
      rect(x, y + i * 17 + 2, w, 10, 'white')
      rect(x, y + i * 17, w, 10)
      rect(x + 1, y + i * 17, w - 2, 5, '#101b24')
    }
  }
  function shade(x, y, w, h, r) {
    c.save()
    c.shadowColor = 'rgba(6,15,22,.66)'
    c.shadowBlur = r
    c.shadowOffsetY = 0.4 * r
    rect(x, y, w, h, '#adafb1')
    c.restore()
  }
  function stripes(x, y, n, s = 1) {
    for (let i = 0; i < n; i++)
      poly(x + i * 28 * s, y, [
        [0, 0],
        [17 * s, 0],
        [0, 28 * s],
        [-17 * s, 28 * s],
      ])
  }
  function panel(name, x, y, w, h, draw, aged = true) {
    tex[name] = [(x + 0.5) / W, 1 - (y + h - 0.5) / H, (w - 1) / W, (h - 1) / H]
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    if (aged) {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#c7c8c9')
      g.addColorStop(0.08, '#f3f3f3')
      g.addColorStop(0.3, '#fcfcfc')
      g.addColorStop(0.85, '#eeeeef')
      g.addColorStop(1, '#b2b3b8')
      rect(0, 0, w, h, g)
      for (let i = 0; i < w / 3; i++) rect(rand() * w, 0, 2 + rand() * 12, rand() * h, 'rgba(22,30,37,.012)')
    }
    draw()
    for (let i = 0; i < (w * h) / 500; i++) {
      const a = rand() * w,
        b = rand() * h
      const len = i % 14 === 0 ? 5 + rand() * 36 : 1 + rand() * 4
      c.globalAlpha = rand() * 0.23
      const dy = rand() * len * 0.42
      poly(
        a,
        b,
        [
          [0, 0],
          [len, -dy],
          [1, 1 + rand() * 1.7],
        ],
        i % 3 ? ink : 'white',
      )
      if (i % 4 === 0) {
        c.globalAlpha = 0.27
        rect(a, i % 8 ? rand() * 6 : h - rand() * 7, len, 1 + rand() * 4, '#777979')
      }
    }
    c.restore()
  }
  rect(0, 0, W, H, '#fff')
  panel('freight', 8, 8, 1024, 600, () => {
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) shade(512 + s * (0.65 + i * 0.361) * 315 - 27, 105, 54, 396, 14)
    for (const x of [30, 994]) for (const y of [38, 300, 562]) bolt(x, y)
    freightLatch(512, 300)
    port(374, 493)
    slots(530, 496, 116, 3)
    for (let x of [65, 823]) {
      stripes(x + 25, 30, 5)
      for (const y of [97, 497]) bolt(x + 133, y)
    }
    type(357, 125, 16, 'CLASS  B      //      04  ·  1837', weak)
    poly(608, 126, [
      [0, 0],
      [16, -19],
      [32, 0],
      [23, 0],
      [16, -9],
      [9, 0],
    ])
  })
  panel('lock', 1048, 8, 488, 428, () => {
    shade(126, -18, 236, 95, 13)
    for (const x of [25, 463]) for (const y of [35, 388]) bolt(x, y, 7)
    rect(0, 132, 488, 4, weak)
    rect(0, 136, 488, 2, 'white')
    port(40, 175)
    for (let x of [298, 359])
      poly(x, 175, [
        [0, 0],
        [42, 0],
        [104, 94],
        [62, 94],
      ])
    rect(0, 332, 488, 3, weak)
    type(40, 246, 17, 'P A Y L O A D')
    type(40, 279, 27, '48 KG')
    slots(96, 361, 296, 2)
  })
  panel('vent', 1548, 8, 488, 428, () => {
    shade(74, 144, 340, 173, 17)
    for (const x of [25, 463]) for (const y of [35, 388]) bolt(x, y, 7)
    stripes(61, 45, 5)
    stripes(335, 45, 4)
    rect(0, 99, 488, 3, weak)
    rect(0, 102, 488, 2, '#fff')
    slots(81, 348, 140, 3)
    slots(267, 348, 140, 3)
  })
  panel('stop', 8, 624, 1024, 392, () => {
    shade(151, 122, 390, 67, 16)
    for (const x of [36, 988]) for (const y of [54, 338]) bolt(x, y, 8)
    rect(0, 288, 1024, 5, weak)
    rect(0, 293, 1024, 4, 'white')
    stripes(110, 317, 6, 1.5)
    slots(750, 315, 156, 3)
    for (const x of [753, 846])
      poly(x, 75, [
        [0, 0],
        [67, 0],
        [-32, 158],
        [-99, 158],
      ])
  })
  panel('door', 1048, 448, 314, 992, () => {
    for (const x of [27, 287]) for (const y of [48, 928]) bolt(x, y, 7)
    for (const y of [188, 450, 706]) {
      rect(0, y, 314, 6, weak)
      rect(0, y + 6, 314, 4, '#fff')
    }
    port(18, 103)
    slots(56, 759, 206, 5)
    stripes(83, 886, 5, 1.4)
    for (let x of [65, 207])
      poly(x, 246, [
        [0, 43],
        [21, 10],
        [42, 43],
        [29, 43],
        [29, 91],
        [13, 91],
        [13, 43],
      ])
  })
  panel('lid', 1376, 448, 656, 636, () => {
    for (const x of [45, 611]) for (const y of [42, 594]) bolt(x, y, 9)
    for (const y of [79, 536]) {
      rect(0, y, 656, 12, weak)
      rect(0, y + 12, 656, 4, 'white')
    }
    for (const x of [128, 415]) {
      slots(x, 131, 114, 4)
      slots(x, 437, 114, 4)
    }
    port(275, 291)
  })
  panel(
    'stripe',
    8,
    1032,
    500,
    96,
    () => {
      for (let x = -50; x < 600; x += 100)
        poly(x, 0, [
          [0, 0],
          [51, 0],
          [-3, 96],
          [-54, 96],
        ])
    },
    false,
  )
  panel('plain', 8, 1144, 512, 340, () => {}, false)
  panel('long', 532, 1144, 480, 108, () => {}, false)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return { map, tex }
}

export function addCover(scene, boxes) {
  const { map, tex } = freightSheet()
  const deep = 0x182635,
    rail = 0x344759,
    steel = 0x697f8d,
    ivory = 0xe1e0d5
  const signal = 0xff7a2e,
    alloy = 0x91a4aa,
    ice = 0x91f7ff
  const batch = () => ({ position: [], color: [], uv: [], index: [] })
  const body = batch(),
    lights = batch()
  let X, level, Z, yaw, W, D, H, paint, edge
  const signs = [-1, 1]
  let right, up, out
  const axes = [
      [1, 0, 0],
      [0, 0, -1],
      [-1, 0, 0],
      [0, 0, 1],
    ],
    Y = [0, 1, 0]
  function face(n, tilt = 0) {
    n = (yaw + n) & 3
    right = axes[n]
    up = Y
    out = axes[(n + 3) & 3]
    if (tilt) {
      const c = Math.cos(tilt),
        s = Math.sin(tilt)
      up = [-s * out[0], c, -s * out[2]]
      out = [c * out[0], s, c * out[2]]
    }
  }
  function top() {
    right = axes[yaw]
    up = axes[yaw + 1]
    out = Y
  }
  // Convex extrusions, with independent front bevels. Vertices are duplicated
  // at each hard edge for flat normals and shared within each planar face.
  function panel(x, y, w, h, z0, z1, col, corner = 0, bevel = 0, label = 'plain', outline = null) {
    const b = col === ice ? lights : body,
      [u, v, du, dv] = tex[label]
    const rgb = new T.Color(col)
    const rect = (m) => {
      const l = x - w / 2 + m,
        r = x + w / 2 - m,
        t = y + h / 2 - m,
        a = y - h / 2 + m,
        k = Math.max(0, corner - m * 0.5858)
      if (!corner)
        return [
          [l, a],
          [r, a],
          [r, t],
          [l, t],
        ]
      return [
        [l + k, a],
        [r - k, a],
        [r, a + k],
        [r, t - k],
        [r - k, t],
        [l + k, t],
        [l, t - k],
        [l, a + k],
      ]
    }
    const base = outline || rect(0),
      cap = bevel ? rect(bevel) : base,
      n = base.length
    const vertex = ([a, d], e, shade, uv1 = 0.64, uv2 = 0.025) => {
      tag(b, b.position.length / 3)
      b.position.push(
        X + right[0] * a + up[0] * d + out[0] * e,
        level + up[1] * d + out[1] * e,
        Z + right[2] * a + up[2] * d + out[2] * e,
      )
      b.uv.push(uv1, uv2)
      b.color.push(rgb.r * shade, rgb.g * shade, rgb.b * shade)
    }
    const cover = (p, z, isBack) => {
      const start = b.position.length / 3
      for (const pt of p) vertex(pt, z, 1, u + du * ((pt[0] - x) / w + 0.5), v + dv * ((pt[1] - y) / h + 0.5))
      for (let i = 1; i < n - 1; i++)
        b.index.push(start, start + i + Number(isBack), start + i + Number(!isBack))
    }
    const sides = (p, z, q, f, shade) => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          k = b.position.length / 3
        vertex(p[i], z, shade)
        vertex(p[j], z, shade)
        vertex(q[j], f, shade)
        vertex(q[i], f, shade)
        b.index.push(k, k + 1, k + 2, k, k + 2, k + 3)
      }
    }
    cover(cap, z1, false)
    if (z1 === z0) return
    if (outline || up !== Y) cover(base, z0, true)
    if (z1 - bevel > z0) sides(base, z0, base, z1 - bevel, 0.8)
    if (bevel) sides(base, z1 - bevel, cap, z1, 1.13)
  }

  function frame(large) {
    top()
    const a = large ? 0.24 : 0.175,
      k = large ? 0.244 : 0.19
    panel(0, 0, W - 0.125, D - 0.125, 0.025, H - 0.035, deep, 0.1, 0.018)
    for (const base of [0, H - a]) {
      panel(0, 0, W - 0.018, D - 0.018, base + 0.007, base + a - 0.007, rail, 0.105, 0.021)
    }
    panel(0, 0, W - 0.34, D - 0.34, H - 0.016, H - 0.006, deep, 0.12)
    panel(0, 0, W - 0.39, D - 0.39, H - 0.01, H, steel, 0.11, 0.008, 'lid')
    for (const sx of signs)
      for (const sz of signs) {
        const x = (sx * (W - k)) / 2,
          y = (sz * (D - k)) / 2
        panel(x, y, k - 0.033, k - 0.033, 0.02, H - 0.02, rail, 0.045, 0.01)
        for (const base of [0, H - a - 0.056]) {
          panel(x, y, k, k, base, base + a + 0.056, edge, 0.045, 0.011)
          panel(x, y, k - 0.005, k - 0.005, base + a * 0.48, base + a * 0.85, deep, 0.036)
        }
        panel(x, y, 0.08, 0.08, H + 0.002, H + 0.002, deep, 0.018)
      }
    for (const side of [0, 1, 2, 3]) {
      face(side)
      const w = side % 2 ? D : W,
        front = (side % 2 ? W : D) / 2
      for (const sx of signs) {
        panel(
          w * 0.21 * sx,
          a * 0.5,
          large ? 0.44 : 0.205,
          a * 0.49,
          front - 0.034,
          front - 0.004,
          deep,
          0.025,
          0.006,
        )
        panel(w * 0.21 * sx, a * 0.46, large ? 0.38 : 0.16, 0.009, front - 0.003, front - 0.003, steel)
      }
    }
  }
  function crate() {
    frame(false)
    for (const side of [0, 1, 2, 3]) {
      face(side)
      const f = D / 2
      panel(
        0,
        H / 2,
        W - 0.395,
        H - 0.38,
        f - 0.085,
        f - 0.029,
        paint,
        0.088,
        0.022,
        side % 2 ? 'vent' : 'lock',
      )
      if (side % 2) {
        panel(0, H * 0.47, 0.83, 0.436, f - 0.04, f - 0.023, deep, 0.044, 0.009)
        for (let i = -1; i <= 1; i++)
          panel(0, H * 0.47 + i * 0.116, 0.76, 0.077, f - 0.025, f - 0.001, edge, 0.021, 0.014, 'long')
      } else {
        panel(0, H - 0.275, 0.575, 0.247, f - 0.064, f - 0.018, rail, 0.042, 0.014)
        panel(0, H - 0.27, 0.472, 0.159, f - 0.018, f - 0.013, deep, 0.023)
        panel(0, H - 0.245, 0.412, 0.065, f - 0.015, f, edge, 0.012, 0.009, 'long')
        panel(0, H - 0.342, 0.229, 0.022, f - 0.013, f - 0.012, ice)
        for (const s of signs) {
          panel(0.406 * s, H - 0.21, 0.102, 0.24, f - 0.06, f - 0.001, signal, 0.018, 0.013)
          panel(0.406 * s, H - 0.257, 0.11, 0.095, f - 0.02, f, deep, 0.012)
          panel(0.406 * s, H - 0.26, 0.07, 0.043, f + 0.003, f + 0.003, steel)
        }
      }
    }
  }
  function container() {
    frame(true)
    top()
    for (let i = -4; i <= 4; i++)
      panel(i * 0.334, 0, 0.129, D - 0.59, H - 0.012, H + 0.012, rail, 0.034, 0.015)
    for (const side of [0, 2]) {
      face(side)
      const f = D / 2
      panel(0, H / 2, W - 0.52, H - 0.53, f - 0.077, f - 0.051, paint, 0.076, 0.016, 'freight')
      for (const s of signs) {
        for (let i = 0; i < 3; i++) {
          const x = s * (0.65 + i * 0.361)
          panel(x, H / 2, 0.222, H - 1.02, f - 0.054, f - 0.014, paint, 0.091, 0.032)
        }
        panel(s * 1.45, H - 0.116, 0.28, 0.038, f - 0.017, f - 0.008, ice)
        panel(s * 1.66, H * 0.5, 0.102, H - 0.63, f - 0.08, f - 0.006, steel, 0.03, 0.01)
        panel(s * 1.66, H * 0.43, 0.118, 0.54, f - 0.034, f - 0.001, signal, 0.021, 0.009)
      }
      panel(0, H - 0.119, 1.75, 0.126, f - 0.045, f - 0.003, edge, 0.028, 0.011, 'long')
      for (let s of signs)
        panel(s * 0.642, H - 0.119, 0.294, 0.055, f - 0.002, f - 0.002, signal, 0, 0, 'stripe')
      panel(0, 0.116, 0.85, 0.135, f - 0.064, f - 0.001, steel, 0.035, 0.017, 'long')
    }
    for (const side of [1, 3]) {
      face(side)
      const f = W / 2
      for (const s of signs) {
        const x = s * (D - 0.52) * 0.25
        panel(x, H / 2, (D - 0.55) / 2, H - 0.53, f - 0.078, f - 0.045, paint, 0.045, 0.013, 'door')
        panel(s * 0.297, H / 2, 0.046, H - 0.65, f - 0.054, f - 0.014, alloy, 0, 0.009)
        for (let y of [0.385, 1.025, H - 0.4])
          panel(s * 0.297, y, 0.129, 0.093, f - 0.047, f - 0.003, rail, 0.014, 0.009)
        for (let y of [0.556, 1.71]) {
          panel(s * 0.664, y, 0.194, 0.167, f - 0.066, f - 0.009, rail, 0.014, 0.009)
          panel(s * 0.68, y, 0.069, 0.195, f - 0.024, f, edge, 0, 0.006)
        }
      }
      panel(0, 1.025, 0.479, 0.184, f - 0.052, f - 0.004, rail, 0.031, 0.01)
      panel(0, 1.043, 0.361, 0.065, f - 0.007, f, signal, 0, 0.005, 'long')
      panel(0, 0.979, 0.153, 0.018, f - 0.003, f - 0.003, ice)
      panel(0, H - 0.113, 0.44, 0.072, f - 0.026, f - 0.004, edge, 0.015)
      panel(0, H - 0.113, 0.296, 0.027, f - 0.003, f - 0.003, ice)
    }
  }
  function barricade() {
    face(1)
    const f = D / 2,
      end = W / 2
    // Side profile of the blast shield. Fit its large front plates to the
    // inclined face, keeping the foot of the shield inside its collision box.
    const cross = (inset) => [
      [-f + 0.04 + inset, 0.01],
      [f - 0.04 - inset, 0.01],
      [f - inset, 0.093],
      [f - inset, 0.205],
      [f - 0.16 - inset, H - 0.098],
      [f - 0.257 - inset, H],
      [-f + 0.257 + inset, H],
      [-f + 0.16 + inset, H - 0.098],
      [-f + inset, 0.205],
      [-f + inset, 0.093],
    ]
    panel(0, H / 2, D, H, -end + 0.02, end - 0.02, deep, 0, 0, 'plain', cross(0.054))
    for (let s of signs) {
      const a = s * (end - 0.115)
      panel(0, H / 2, D, H, a - 0.115, a + 0.115, rail, 0, 0, 'plain', cross(0))
      panel(
        0,
        H / 2,
        D,
        H,
        a - 0.041,
        a + 0.041,
        signal,
        0,
        0,
        'plain',
        cross(-0.003).map(([x, y]) => [x, y + 0.003]),
      )
    }
    for (const side of [1, 3]) {
      face(side)
      panel(0, 0.53, 0.34, 0.693, end, end + 0.008, steel, 0.061, 0.006)
      for (let i = 0; i < 4; i++)
        panel(0, 0.3 + 0.069 * i, 0.206, 0.037, end + 0.009, end + 0.009, deep, 0.008)
      panel(0, 0.734, 0.135, 0.071, end + 0.011, end + 0.011, ice)
    }
    top()
    panel(0, 0, W - 0.493, D - 0.482, H - 0.075, H - 0.009, rail, 0.075, 0.018, 'long')
    for (const s of signs) {
      panel(1.27 * s, 0, 0.91, 0.238, H - 0.01, H, deep, 0.035)
      panel(1.27 * s, 0, 0.73, 0.055, H + 0.003, H + 0.003, ice)
    }
    const slope = Math.atan(0.16 / (H - 0.303))
    const mid = (0.205 + H - 0.098) * 0.5
    const y = mid * Math.cos(slope) - (f - 0.08) * Math.sin(slope)
    const z = mid * Math.sin(slope) + (f - 0.08) * Math.cos(slope)
    for (const side of [0, 2]) {
      face(side, slope)
      for (const s of signs) {
        const w = W / 2 - 0.378,
          x = (w / 2 + 0.127) * s
        panel(x, y, w, 0.747, z - 0.068, z - 0.009, paint, 0.08, 0.028, 'stop')
        panel(x - 0.235, y + 0.066, 0.738, 0.158, z - 0.01, z - 0.003, rail, 0.044)
        panel(x - 0.235, y + 0.066, 0.612, 0.044, z, z, ice)
      }
      panel(0, y, 0.196, 0.9, z - 0.07, z - 0.002, rail, 0.029, 0.015)
      panel(0, y + 0.19, 0.095, 0.247, z - 0.008, z, signal, 0, 0.005)
      panel(0, y - 0.205, 0.1, 0.058, z, z, steel)
      face(side)
      for (const s of signs) {
        panel(s * 1.54, 0.106, 0.542, 0.187, f - 0.065, f, rail, 0.032, 0.014)
        panel(s * 1.54, 0.106, 0.401, 0.083, f + 0.003, f + 0.003, signal, 0, 0, 'stripe')
      }
    }
  }
  for (const box of boxes) {
    markProp(box)
    X = box.x
    level = box.base || 0
    Z = box.z
    H = box.h - level
    yaw = Number(box.d > box.w)
    W = Math.max(box.w, box.d)
    D = Math.min(box.w, box.d)
    const id = box.id || 0
    paint = [ivory, 0x7e9cab, 0xd2d5ce, 0xb2c1c1, 0x899fa9][id % 5]
    edge = id % 3 === 0 ? signal : steel
    if (H > 2) container()
    else if (W > 2) barricade()
    else crate()
  }
  markProp()
  function flush(b, material, name) {
    if (!b.index.length) return
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(b.position, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2))
    g.setAttribute('color', new T.Float32BufferAttribute(b.color, 3))
    g.setIndex(b.index)
    g.computeVertexNormals()
    linkBatch(b, g)
    const mesh = new T.Mesh(g, material)
    mesh.name = name
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
  flush(
    body,
    new T.MeshStandardMaterial({ map, vertexColors: true, metalness: 0.18, roughness: 0.59 }),
    'Relay cargo',
  )
  flush(lights, new T.MeshBasicMaterial({ color: ice, toneMapped: false }), 'Cargo indicators')
}
