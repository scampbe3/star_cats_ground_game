import * as T from 'three'

// Both patrols share a single hull mesh and a second mesh for their lighting.
export function addShips(scene) {
  const carbon = 0x162033,
    gunmetal = 0x304055,
    steel = 0x556983
  const grey = 0x8096ad,
    salt = 0xc5d0cf,
    paint = 0xf36827,
    glass = 0x11334c
  const ice = 0x63e8ff,
    hot = 0xecffff,
    beacon = 0xff4e13
  const hull = { xyz: [], rgba: [] },
    glow = { xyz: [], rgba: [] }
  let origin = [0, 0, 0]
  let scale = 1
  const tint = new T.Color()
  function vertex(batch, p, color, opacity = 1) {
    batch.xyz.push(scale * p[0] + origin[0], scale * p[1] + origin[1], scale * p[2] + origin[2])
    tint.setHex(color)
    batch.rgba.push(tint.r, tint.g, tint.b, opacity)
  }
  function face(batch, c, a, b, d, e) {
    for (const p of e ? [a, b, d, a, d, e] : [a, b, d]) vertex(batch, p, c)
  }
  function loft(c, sections, batch = hull) {
    let last
    sections.forEach(([x, y, z, h, w, cut = 0.35], index) => {
      const a = h * (1 - cut),
        b = w * (1 - cut)
      const ring = [
        [h, -b],
        [h, b],
        [a, w],
        [-a, w],
        [-h, b],
        [-h, -b],
        [-a, -w],
        [a, -w],
      ].map(([dy, dz]) => [x, y + dy, z + dz])
      if (last) {
        for (let i = 0; i < 8; i++) {
          const j = (i + 1) % 8
          face(batch, c, last[i], last[j], ring[j], ring[i])
        }
      }
      if (!index || index === sections.length - 1) {
        const cap = index ? ring : [...ring].reverse()
        for (let i = 2; i < 8; i++) face(batch, c, cap[0], cap[i - 1], cap[i])
      }
      last = ring
    })
  }
  function box(c, x, y, z, l, h, w, batch = hull) {
    const corners = Array.from({ length: 8 }, (_, i) => [
      x + (i & 1 ? l : -l) / 2,
      y + (i & 2 ? h : -h) / 2,
      z + (i & 4 ? w : -w) / 2,
    ])
    for (const f of [
      [0, 4, 6, 2],
      [1, 3, 7, 5],
      [0, 1, 5, 4],
      [2, 6, 7, 3],
      [0, 2, 3, 1],
      [4, 5, 7, 6],
    ])
      face(batch, c, ...f.map((i) => corners[i]))
  }
  const lamp = (c, x, y, z, l, h, w) => box(c, x, y, z, l, h, w, glow)
  // The plate's outline is given counterclockwise as seen from +Z.
  function plate(c, z, thickness, points, cant = 0) {
    const rim = (delta) => points.map(([x, y]) => [x, y, z + delta + y * cant])
    const a = rim(thickness / 2),
      b = rim(-thickness / 2)
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      face(hull, c, a[i], b[i], b[j], a[j])
      if (i >= 2) {
        face(hull, c, a[0], a[i - 1], a[i])
        face(hull, c, b[0], b[i], b[i - 1])
      }
    }
  }
  function jet(x, y, z, r, len) {
    const nozzle = (dx, radius) => [x + dx * r, y, z, radius * r, radius * r, 0.585]
    loft(carbon, [nozzle(-2, 1.45), nozzle(-0.65, 1.22), nozzle(-0.08, 1.22)])
    loft(steel, [nozzle(-0.44, 1.27), nozzle(-0.18, 1.27)])
    loft(ice, [nozzle(-0.1, 1), nozzle(0.05, 0.98)], glow)
    loft(hot, [nozzle(0, 0.65), nozzle(0.33, 0.51)], glow)
    // Taper both the radius and luminance down the length of each exhaust.
    for (const [radius, distance, alpha, c] of [
      [1.15, 1, 0.65, 0x32baff],
      [0.6, 0.62, 0.95, ice],
      [0.25, 0.87, 1, hot],
    ]) {
      const p = (i) => [
        x,
        y + Math.cos((i * Math.PI) / 4) * r * radius,
        z + Math.sin((i * Math.PI) / 4) * r * radius,
      ]
      for (let i = 0; i < 8; i++) {
        vertex(glow, p(i), c, alpha)
        vertex(glow, p(i + 1), c, alpha)
        vertex(glow, [x + len * distance, y, z], c, 0)
      }
    }
  }

  // Split bow, keel and the two-tier command deck.
  loft(gunmetal, [
    [-11, 0.12, 0, 0.46, 0.67],
    [-7, 0.15, 0, 0.88, 1.52],
    [-2, 0, 0, 1.4, 2.1],
    [4, 0, 0, 1.34, 2.21],
    [9, 0.1, 0, 1.12, 1.81],
    [11, 0.26, 0, 0.71, 1.62],
  ])
  loft(carbon, [
    [-9, -0.3, 0, 0.37, 0.81],
    [-4, -1.18, 0, 0.84, 1.4],
    [4, -1.23, 0, 0.9, 1.74],
    [8, -0.65, 0, 0.49, 1.4],
  ])
  loft(steel, [
    [-7, -1.22, 0, 0.22, 0.93],
    [-4.6, -1.9, 0, 0.48, 1.17],
    [-1.5, -1.9, 0, 0.48, 1.17],
    [0.5, -1.63, 0, 0.38, 1.12],
  ])
  loft(grey, [
    [-10.9, 0.55, 0, 0.25, 0.71],
    [-7.3, 0.91, 0, 0.34, 1],
    [-2.3, 1.17, 0, 0.41, 1.38],
    [-0.93, 1.15, 0, 0.4, 1.29],
  ])
  loft(steel, [
    [-1.24, 1, 0, 0.48, 1.64],
    [0.45, 1.6, 0, 0.63, 1.69],
    [4.9, 1.55, 0, 0.56, 1.76],
    [8.7, 0.88, 0, 0.43, 1.53],
  ])
  loft(gunmetal, [
    [0.21, 2, 0, 0.26, 1.13],
    [1.55, 2.54, 0, 0.5, 1.14],
    [3.3, 2.34, 0, 0.4, 1.15],
    [4.6, 2, 0, 0.3, 1.24],
  ])
  loft(glass, [
    [-0.12, 2.62, 0, 0.13, 0.85],
    [0.66, 2.64, 0, 0.24, 1.39],
    [2.45, 2.64, 0, 0.24, 1.39],
    [3.6, 2.6, 0, 0.2, 0.93],
  ])
  loft(salt, [
    [-0.33, 2.89, 0, 0.1, 0.98],
    [0.49, 2.96, 0, 0.15, 1.51],
    [2.54, 2.96, 0, 0.15, 1.51],
    [3.54, 2.88, 0, 0.1, 1.03],
  ])
  lamp(ice, -0.14, 2.61, 0, 0.05, 0.09, 1.5)
  for (const [x, top] of [
    [1.62, 3.88],
    [2.37, 4.75],
    [2.84, 4.11],
    [5.68, 3.39],
  ]) {
    box(carbon, x, (top + 1.9) / 2, 0, 0.08, top - 1.9, 0.09)
    box(steel, x, (top + 1.75) / 2, 0, 0.18, top - 2.47, 0.28)
  }
  box(grey, 2.39, 3.65, 0, 0.34, 0.13, 1.24)
  lamp(beacon, 2.37, 4.76, 0, 0.13, 0.12, 0.13)
  box(carbon, -2.6, -2.48, 0, 3.5, 0.39, 1.55)
  lamp(ice, -2.6, -2.69, 0, 2.55, 0.06, 1)
  jet(12, 0.15, 0, 1.02, 8)
  for (const s of [-1, 1]) {
    const blade = (x, y, h, w, z) => [x, y, s * z, h, w]
    loft(carbon, [
      blade(-12.4, 0.08, 0.37, 0.53, 0.91),
      blade(-9.4, 0.1, 0.71, 0.82, 1.19),
      blade(-2, 0.1, 0.99, 0.78, 1.75),
      blade(0.2, 0.2, 0.85, 0.58, 1.75),
    ])
    loft(salt, [
      blade(-12.94, 0.42, 0.19, 0.43, 0.96),
      blade(-11.2, 0.62, 0.33, 0.59, 1.14),
      blade(-8.38, 0.7, 0.44, 0.83, 1.24),
    ])
    loft(paint, [blade(-8.32, 0.7, 0.44, 0.83, 1.24), blade(-7.5, 0.74, 0.46, 0.86, 1.28)])
    loft(grey, [
      blade(-7.44, 0.74, 0.46, 0.86, 1.28),
      blade(-3.2, 0.91, 0.52, 0.85, 1.66),
      blade(-2, 0.78, 0.42, 0.88, 1.74),
    ])
    loft(steel, [
      blade(-12.29, -0.24, 0.17, 0.52, 0.96),
      blade(-10.1, -0.54, 0.29, 0.77, 1.2),
      blade(-7.1, -0.56, 0.31, 0.82, 1.29),
      blade(-5.3, -0.34, 0.19, 0.85, 1.5),
    ])
    box(gunmetal, -12.67, 0.3, s * 1.13, 2.28, 0.1, 0.14)
    lamp(ice, -12.44, 0.12, s * 0.95, 0.08, 0.1, 0.75)
    lamp(ice, -9.43, 0.02, s * 2, 0.96, 0.08, 0.09)
    lamp(ice, 1.38, 2.66, s * 1.41, 1.43, 0.083, 0.025)
    for (let i = 0; i < 9; i++) {
      const x = -7.4 + i * 0.59
      box(gunmetal, x, 0.045, s * (2.17 + i * 0.038), 0.41, 0.39, 0.18)
      if (i !== 3 && i !== 7) lamp(hot, x, 0.08, s * (2.27 + i * 0.038), 0.24, 0.07, 0.04)
    }
    // Suspended cargo modules and attitude jets along the keel.
    for (let i = 0; i < 4; i++) {
      const x = -4.1 + 2 * i
      box(carbon, x, -1.38, s * 1.43, 1.91, 1.26, 0.89)
      plate(i === 0 ? paint : steel, s * 1.9, 0.22, [
        [x - 0.87, -1.57],
        [x - 0.48, -1.97],
        [x + 0.81, -1.97],
        [x + 0.81, -0.86],
        [x - 0.87, -0.86],
      ])
      box(grey, x, -1, s * 2.03, 1.4, 0.13, 0.1)
      lamp(ice, x, -2.04, s * 1.56, 1.26, 0.05, 0.29)
    }
    // Shoulder wings, engines, split swept fins and radiator vanes.
    loft(gunmetal, [
      blade(-2.92, 0.2, 0.17, 0.4, 2.14),
      blade(-0.35, 0.13, 0.42, 1.6, 2.93),
      blade(6, 0.12, 0.5, 1.45, 3),
      blade(9, 0.1, 0.28, 1.3, 3),
    ])
    loft(carbon, [
      blade(-1.6, 0.34, 0.49, 0.72, 3.4),
      blade(0.83, 0.27, 1.11, 1.17, 3.58),
      blade(7.29, 0.24, 1.31, 1.31, 3.64),
      blade(10.32, 0.27, 1.13, 1.26, 3.68),
    ])
    loft(grey, [
      blade(-1.99, 0.61, 0.33, 0.69, 3.4),
      blade(0.73, 0.97, 0.71, 1.17, 3.63),
      blade(2.95, 1, 0.73, 1.19, 3.65),
      blade(4, 0.91, 0.6, 1.18, 3.65),
    ])
    loft(paint, [blade(4.09, 0.92, 0.6, 1.18, 3.65), blade(4.94, 0.99, 0.67, 1.19, 3.66)])
    loft(steel, [
      blade(5.01, 1, 0.67, 1.19, 3.66),
      blade(7.62, 1.09, 0.73, 1.27, 3.7),
      blade(9.84, 0.65, 0.49, 1.18, 3.69),
    ])
    loft(steel, [
      blade(0.3, -0.47, 0.28, 1.09, 3.55),
      blade(2.69, -0.81, 0.49, 1.18, 3.6),
      blade(6.45, -0.85, 0.56, 1.33, 3.68),
      blade(9.14, -0.64, 0.44, 1.3, 3.68),
    ])
    lamp(ice, -1.65, 0.08, s * 3.42, 0.1, 0.11, 1.06)
    lamp(ice, 4.63, -1.42, s * 3.72, 2.81, 0.04, 0.53)
    for (let i = 0; i < 8; i++) {
      const x = 1.09 + i * 0.66
      plate(gunmetal, s * 4.88, 0.22, [
        [x, -0.35],
        [x + 0.26, -0.35],
        [x + 0.61, 0.31],
        [x + 0.32, 0.31],
      ])
    }
    plate(
      steel,
      s * 4.28,
      0.29,
      [
        [5.9, 1.1],
        [10.15, 1.1],
        [11.64, 3.73],
        [10.15, 3.73],
      ],
      s * 0.32,
    )
    plate(
      paint,
      s * 4.28,
      0.31,
      [
        [9.45, 3.33],
        [11.43, 3.33],
        [11.66, 3.75],
        [10.13, 3.75],
      ],
      s * 0.32,
    )
    lamp(beacon, 11.63, 3.73, s * 5.51, 0.16, 0.14, 0.24)
    plate(
      gunmetal,
      s * 4.18,
      0.33,
      [
        [9.63, -2.64],
        [10.85, -2.64],
        [9.01, -0.46],
        [5.34, -0.46],
      ],
      -s * 0.31,
    )
    box(steel, 8.68, 0.26, s * 4.93, 3.81, 0.38, 0.39)
    lamp(ice, 8.42, 0.25, s * 5.14, 1.63, 0.1, 0.03)
    jet(11.24, 0.23, s * 3.69, 0.92, 7.25)
  }

  // Two fast escorts, one high on the far side, the other below the bow.
  scale = 0.74
  for (origin of [
    [-17, 3.8, -3],
    [-17, -5.6, 4],
  ]) {
    loft(gunmetal, [
      [-3.73, -0.05, 0, 0.08, 0.18],
      [-1.06, 0.16, 0, 0.41, 0.59],
      [1, 0.2, 0, 0.56, 0.72],
      [2.4, 0.21, 0, 0.42, 0.52],
    ])
    loft(salt, [
      [-3.88, -0.01, 0, 0.09, 0.14],
      [-1.07, 0.36, 0, 0.23, 0.64],
      [0.81, 0.4, 0, 0.21, 0.67],
    ])
    loft(glass, [
      [-1.94, 0.4, 0, 0.1, 0.41],
      [-0.76, 0.6, 0, 0.28, 0.52],
      [0.38, 0.58, 0, 0.21, 0.56],
    ])
    for (const s of [-1, 1]) {
      loft(steel, [
        [-1.71, 0.04, s * 0.52, 0.06, 0.21],
        [0.13, 0.05, s * 1.22, 0.18, 1.09],
        [1.74, -0.04, s * 1.85, 0.12, 1.62],
        [2.34, -0.06, s * 2.2, 0.06, 1.35],
      ])
      loft(carbon, [
        [-0.35, 0.18, s * 0.95, 0.24, 0.32],
        [0.73, 0.22, s * 1.03, 0.4, 0.46],
        [2.23, 0.21, s * 1.07, 0.35, 0.41],
      ])
      plate(
        paint,
        s * 0.83,
        0.14,
        [
          [0.27, 0.44],
          [1.81, 0.41],
          [2.41, 1.63],
          [1.94, 1.63],
        ],
        s * 0.44,
      )
      lamp(beacon, 2.1, -0.04, s * 3.5, 0.32, 0.12, 0.14)
      jet(2.68, 0.22, s * 1.07, 0.31, 4.12)
    }
  }
  function geometry(batch) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(batch.xyz, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(batch.rgba, 4))
    if (batch === hull) geo.computeVertexNormals()
    return geo
  }
  const lead = new T.Group()
  lead.name = 'Relay patrol'
  lead.add(new T.Mesh(geometry(hull), new T.MeshLambertMaterial({ vertexColors: true })))
  lead.add(
    new T.Mesh(
      geometry(glow),
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        fog: true,
        toneMapped: false,
      }),
    ),
  )
  const distant = lead.clone()
  lead.scale.setScalar(0.64)
  distant.scale.setScalar(0.62)
  scene.add(lead, distant)
  function update(t) {
    lead.position.set(
      48 - 84 * Math.sin(0.016 * t),
      67 + 1.8 * Math.sin(0.11 * t),
      -248 + 7 * Math.sin(0.017 * t),
    )
    lead.rotation.set(
      0.012 * Math.sin(0.31 * t),
      0.17 + 0.06 * Math.sin(0.065 * t),
      0.023 + 0.012 * Math.sin(0.52 * t),
    )
    distant.position.set(-42 + 87 * Math.sin(0.018 * t), 37 + 1.9 * Math.sin(0.115 * t), 259)
    distant.rotation.set(-0.012, Math.PI - 0.2 + 0.08 * Math.sin(0.06 * t), -0.017)
  }
  update(0)
  return update
}
