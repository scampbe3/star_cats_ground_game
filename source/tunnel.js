import { registerProp, markProp } from './placements.js'
import { atelier, v, tau, ivy } from './masonry.js'
const { abs, min, max, cos, sin, hypot } = Math
const sat = (x) => min(1, max(0, x))
const ramp = (x) => sat(x) ** 2 * (3 - 2 * sat(x))
const axis = -33,
  deck = 22
// Move the whole ridge along the cave axis. Taper the extra ground
// into the original shoreline at either end of the cottage lawn.
export const setback = 8,
  mouth = -108 - setback
export const ridgeExtension = (z) => setback * ramp((z + 53) / 8) * ramp((-z - 23) / 2)
const west = (t) => mouth - 0.8 * t

// The crest curves seaward of the cliff cottage. The upper shelf
// narrows behind the cisterns to preserve the path along the wall.
function summit(x, z) {
  x += -104 - mouth // Evaluate the old ridge profile in its original coordinates.
  const u = z - axis
  const spine =
    sin(z * 0.56 + x * 0.14) + 0.63 * sin(x * 0.93 - z * 0.42) + 0.4 * cos(z * 1.46 + x * 0.28)
  const foot = -103 - 0.68 * cos(0.37 * z) - 0.64 * sin(0.87 * z) - 4 * ramp((-u - 6) / 4)
  const side = ramp((foot - x) / 9)
  const peak = (cx, cz, w, d) => ramp(1 - hypot((x - cx) / w, (z - cz) / d))
  const cap = 12 * peak(-112, -35, 7, 12) + 7 * peak(-111, -40, 5, 6) + 5 * peak(-110, -28, 6, 6)
  const folded = side * (14 + spine * 2.35) + cap
  const brow = ramp((-x - 104) / 1.13) * ramp((9 - abs(u)) / 4) * (10 + 0.9 * spine)
  return deck + max(brow, folded)
}
export function westMountain(x, z, land) {
  if (x >= mouth + 7 || z <= -54 || z >= -23) return land
  if (x <= mouth + 5 && abs(z - axis) <= 4) return deck
  const outer = ramp((z + 54) / 10) * ramp((-z - 23) / 2.1)
  const blend = outer * ramp((mouth + 6 - x) / 4)
  return land + (max(summit(x, z), land) - land) * blend
}
// Leave the ground lattice level under the overhang. Replace one row
// of hillside triangles with a shared rock rim and the cave floor.
export const skyline = (x, z, ground) =>
  x < mouth && abs(z - axis) <= 4 ? summit(x, z) : ground(x, z)
export const tunnelMouth = (i, j) => i === mouth - 1 && j >= axis - 4 && j < axis + 4

export const tunnelBoxes = []
function solid(t, u, w, d, base, top) {
  tunnelBoxes.push({
    x: west(t),
    z: axis - u,
    w: 0.8 * w,
    d,
    base: deck + base,
    h: deck + top,
    noClimb: true,
    tunnel: true,
  })
}
// Match the narrowing vault and stop the player at the rockfall.
solid(4.99, 0, 1, 8.2, -0.5, 14)
for (const s of [-1, 1]) {
  solid(2.18, 3.91 * s, 5.45, 1.14, -0.4, 7.3)
  solid(0.33, 4.48 * s, 2.16, 1.65, -0.42, 6.26)
  for (let i = 0; i < 7; i++) solid(2.18, (1.94 + 0.24 * i) * s, 5.45, 0.245, 4.61 - 0.24 * i, 7.1)
}
solid(0.1, 0, 1.83, 8, 5.02, 10.22)
solid(-0.37, 3.71, 2.43, 1.61, 2.25, 5.98)
solid(-0.57, 2.69, 2.17, 1.12, 3.55, 6.2)
solid(-1.31, -4.25, 2.38, 1.77, -0.28, 1.86)
solid(-1.44, 5.13, 2.15, 2.09, -0.3, 1.27)
for (let x = 1; x <= 5; x++) {
  solid(x + 0.1, 0, 1.07, 8.2, 4.98, summit(west(x), axis) - deck)
}

const pillars = [
  [-0.9, -7.72, 2.87, 2.28, 4.35],
  [0.72, -6.72, 3.6, 3.53, 10.7],
  [0.38, -5.8, 2.58, 2.17, 7.51],
  [2.35, -7.41, 2.42, 3.04, 13.1],
  [0.56, 5.96, 3.16, 2.54, 9.2],
  [2.32, 7.55, 3.7, 3.53, 7.48],
  [5.19, 9.64, 2.8, 2.36, 3.6],
  [0.51, 7.26, 1.86, 1.79, 3.42],
]
for (const [x, u, w, d, h] of pillars) solid(x, u, 0.89 * w, 0.92 * d, -0.4, h - 0.09)
const firs = [[mouth + 1.76, -7.08, 6.26]]
for (const [x, u, h] of firs) {
  tunnelBoxes.push({
    x,
    z: axis - u,
    w: h * 0.05,
    d: h * 0.05,
    base: deck - 0.71,
    h: deck + 0.62 * h,
    tree: true,
    noClimb: true,
    tunnel: true,
  })
  registerProp('cave-fir', 'Cave fir', 'Trees', x, deck, axis - u, [tunnelBoxes.at(-1)])
}
export function tunnel(scene, plants, ground) {
  const raw = atelier(scene, 17835)
  const { face, block, color, random: r, flush, shell } = raw
  const p = (t, h, u) => v(west(t), deck + h, axis - u),
    front = v(1, 0, 0)

  // Jointed rock, varying the tilt of the beds above the cove.
  function crag(x, u, w, d, base, top, hue, n) {
    const angles = Array.from({ length: 8 }, (_, i) => (tau * (i + 0.27 + r() * 0.34)) / 8)
    const ring = (h, scale, lean) =>
      angles.map((a) =>
        p(
          x + scale * w * cos(a) * 0.5 + lean,
          h + 0.32 * sin(a + 0.05 * x) + r() * 0.19,
          u + scale * d * sin(a) * 0.5,
        ),
      )
    for (let j = 0; j < n; j++) {
      const lo = base + ((top - base) * j) / n,
        hi = base + ((top - base) * (j + 1)) / n
      const k = 1.04 + r() * 0.14
      shell(
        [
          ring(lo - 0.58, k * 0.96, 0.07),
          ring(lo + 0.07, k, 0),
          ring(hi - 0.25, k, 0.11),
          ring(hi, j === n - 1 ? 0.76 : k * 0.92, 0.17),
        ],
        color(hue, 0.78 + 0.38 * r()),
        0,
        0.31,
      )
    }
  }
  for (const [x, u, w, d, h] of pillars) crag(x, u, w, d, -1, h, 0x8c745d, Math.ceil(h / 3.1))
  for (let j = -3; j <= 3; j++) {
    const u = j * 1.58
    crag(1.09, u, 1.83 + r() * 0.78, 2.37, 6.54, 9.53 + 3.24 * r(), j % 3 ? 0x837260 : 0x957658, 2)
  }
  markProp('cave-fir')
  for (const [x, u, h] of firs) plants.fir(x, ground(x, axis - u) - 0.24, axis - u, h, false)
  markProp()
  for (let i = 0; i < 220; i++) {
    const s = i % 2 ? -1 : 1,
      along = 11 * r(),
      x = mouth + 12 - along,
      u = (2.32 + along * 0.15 + r() * 4.2) * s
    if (along < 4 && abs(u) > 4.6) continue
    const z = axis - u,
      y = ground(x, z)
    if (abs(ground(x + 0.22, z) - y) > 0.21) continue
    if (r() < 0.34) {
      plants.tuft(x, y - 0.04, z, 0.46 + r() * 1.52)
      continue
    }
    const size = 0.04 + 0.28 * r() ** 3
    block(
      x,
      y - 0.016,
      z,
      size * 1.6,
      size * 0.76,
      size,
      0x998269,
      r() * tau,
      0.23 * size,
      0.09 * size,
      0,
      0.1 * size,
    )
  }
  // The high, eroded teeth beyond the cliff edge taper away from
  // the playable ridge. Stagger the bedding planes across the face.
  function needle(x, z, base, height, radius, hue) {
    const count = 11
    const shape = Array.from({ length: count }, (_, i) => {
      const a = (tau * (i + 0.42 * r())) / count
      return [cos(a), sin(a), 0.75 + 0.42 * r()]
    })
    const tilt = (r() - 0.5) * radius * 0.48,
      shift = (r() - 0.5) * radius * 0.37
    // Keep the heels of these peaks beyond the closed end of the tunnel.
    const rim = (f, k) =>
      shape.map(([u, w, s]) =>
        v(
          min(mouth - 4.24, x + mouth + 104 + u * radius * s * k + f * shift),
          base + f * (height - base) + r() * 1.17 + u * 0.78,
          z + w * radius * s * k + f * tilt,
        ),
      )
    const rings = [rim(0, 1.5), rim(0.47, 1), rim(0.88, 0.41), rim(1, 0.093)]
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < count; i++) {
        const a = rings[j],
          b = rings[j + 1],
          t = (i + 1) % count
        const paint = color(j === 2 && height >= 60 ? 0xe3e5dd : hue, 0.77 + 0.39 * r())
        face([a[i], b[i], b[t]], paint, 0, [0.71, 1, 0.95])
        face([a[i], b[t], a[t]], paint, 0, [0.71, 0.95, 0.82])
      }
    face(rings[3].slice().reverse(), 0xbdb29d)
  }
  needle(-128, -47, -9, 49, 13, 0x887966)
  needle(-132, -32, -8, 67, 15, 0x766957)
  needle(-122, -27, 6, 58, 10, 0x83715f)
  needle(-119, -37, 16, 57.5, 8.2, 0x886f5c)
  needle(-123, -20, -5, 36, 8.6, 0x957459)
  for (const [x, u, w, d, h, y, tint] of [
    [5.85, -3.6, 4.59, 3.59, 17.8, 8.4, 0x805e49],
    [6.73, -0.6, 5.34, 3.66, 19.9, 8.8, 0x91785f],
    [8.22, 2.1, 5.84, 4.72, 22.8, 9, 0x775e4b],
    [5.87, 5.8, 4.18, 5.28, 17.48, 6.3, 0x80624c],
    [2.59, -2.4, 2.48, 3.5, 13.9, 6.6, 0x827054],
    [3.28, 4.12, 3.81, 2.96, 14.57, 6.64, 0x846b55],
  ]) {
    crag(x, u, w, d, y, h, tint, 3)
    if (u < 0 || u > 3) {
      plants.fir(west(x), deck + h - 0.46, axis - u, 3.82 + r() * 2.81, u < -3)
      for (let j = 0; j < 4; j++)
        plants.vine(west(x - w * 0.47), deck + h - 0.27, axis - u + r() - 0.5, 0.86 + r() * 3.52)
    }
  }
  // The outer contour ties into the actual cut in the terrain. Adjacent
  // facets share all corner positions, even on the underside of the lip.
  const edge = [
    [-3.45, -0.42],
    [-3.74, 1.21],
    [-3.55, 2.55],
    [-3.24, 3.03],
    [-3.13, 4.27],
    [-2.12, 4.84],
    [-1.61, 5.83],
    [-0.28, 5.47],
    [0.51, 5.01],
    [1.16, 5.14],
    [2.09, 4.47],
    [2.97, 3.25],
    [3.24, 2.98],
    [3.71, 1.71],
    [3.53, 0.75],
    [3.48, -0.42],
  ]
  const contour = (t, w, h, jitter) =>
    edge.map(([u, y], i) => {
      const sway = (r() - 0.5) * jitter
      return p(t + sway, y * h + (y > 0 ? (r() - 0.5) * 0.35 : 0), u * w + 0.22 * (r() - 0.5))
    })
  const seam = [p(0, -0.65, -4), p(0.28, 1.42, -4.77), p(0.64, 4.4, -4.97), p(0.94, 7, -4.71)]
  for (let u = -4; u <= 4; u++) seam.push(p(1.25, summit(mouth - 1, axis - u) - deck, u))
  seam.push(p(0.95, 6.9, 4.8), p(0.36, 3.12, 4.69), p(0, -0.65, 4))
  const lip = contour(-0.85, 1.25, 1.31, 1.15)
  const layers = [
    [seam, 0.74],
    [lip, 1],
    [contour(-0.31, 1, 1, 0.77), 0.69],
    [contour(0.57, 1.04, 1.04, 0.68), 0.46],
    [contour(1.62, 0.995, 1, 0.86), 0.2],
    [contour(3.03, 1.07, 1.05, 1.14), 0.053],
    [contour(4.63, 1, 1, 0.57), 0.01],
  ]
  const stone = [0x907764, 0x837467, 0x886e55, 0x796555, 0x987c61]
  for (let k = 1; k < layers.length; k++) {
    const [a, light] = layers[k - 1],
      [b, shade] = layers[k]
    for (let i = 0; i < edge.length - 1; i++) {
      const j = i + 1,
        [u, y] = edge[i],
        normal = k < 3 ? front : v(0.12, 1.8 - y, u)
      const tint = color(stone[(3 * i + k) % stone.length], 0.86 + 0.22 * r())
      face([a[i], a[j], b[j]], tint, 0, [light, light, shade], normal)
      face([a[i], b[j], b[i]], tint, 0, [light, shade, shade], normal)
    }
  }
  const inner = layers.at(-1)[0]
  for (let i = 0; i < inner.length; i++) {
    face([p(5.4, 2.4, 0), inner[i], inner[(i + 1) % inner.length]], 0x0b0e10, 0, null, front)
  }
  const foot = (t) => 0.022 + 0.76 * (1 - ramp(t / 4.34)) ** 2
  for (let i = 0; i < 12; i++) {
    const a = i * 0.46,
      b = a + 0.46,
      lo = i ? 0.012 : 0
    face(
      [p(a, lo, -4), p(a, lo, 4), p(b, 0.012, 4), p(b, 0.012, -4)],
      0x997e62,
      0,
      [foot(a), foot(a), foot(b), foot(b)],
      v(0, 1, 0),
    )
  }
  // Larger beds jut across one side of the roof. Loose stone and a
  // few trails of vegetation break up the silhouette near the ground.
  for (const [x, u, w, d, lo, hi] of [
    [0.34, -4.81, 2.61, 2.07, -1.1, 7.18],
    [0.82, 4.86, 2.42, 2.06, -0.96, 8.04],
    [-0.58, -3.84, 1.58, 1.46, 4.81, 7.6],
    [-0.24, 1.76, 2.28, 3.61, 5.93, 8.68],
    [-0.26, -0.56, 1.88, 2.22, 6.17, 9.32],
  ])
    crag(x, u, w, d, lo, hi, 0x83705b, 2)
  for (const [x, u, h, l] of [
    [-0.87, -4.11, 6.72, 1.75],
    [-1.09, 2.66, 6.56, 1.28],
    [-1.1, 2.38, 6.31, 0.92],
    [-0.73, -0.16, 6.81, 0.66],
  ]) {
    for (let j = 0; j < 5; j++)
      plants.vine(
        west(x - 0.33 * r()),
        deck + h,
        axis - u + 0.51 * (r() - 0.5),
        l * (0.38 + 0.75 * r()),
      )
  }
  function scree(x, u, size) {
    const z = axis - u,
      base = ground(west(x), z) - deck
    const ring = (y, k, shift) =>
      Array.from({ length: 6 }, (_, i) => {
        const a = (tau * i) / 6 + 0.2 * r()
        return p(
          x + size * (k * cos(a) + shift),
          base + (y + 0.21 * r()) * size,
          u + size * 0.85 * k * sin(a),
        )
      })
    shell(
      [ring(-0.36, 1, 0), ring(0.3, 0.91, 0.05), ring(0.64, 0.48, 0.22)],
      color(stone[Math.floor(5 * r())], (0.72 + 0.36 * r()) * foot(x)),
      0,
      0.39,
    )
  }
  for (let i = 0; i < 21; i++) scree(4.94 + r() * 0.28, (r() - 0.5) * 6.6, 0.48 + 0.61 * r())
  for (const s of [-1, 1]) {
    for (let i = 0; i < 46; i++) {
      const size = 0.045 + r() ** 3 * 0.44
      scree(-2.4 + 6.4 * r(), s * (2.68 + 0.87 * r() + size), size)
    }
    for (let i = 0; i < 9; i++) scree(-2.61 + 1.5 * r(), s * (3.98 + 1.18 * r()), 0.35 + 0.71 * r())
  }
  // Tilted slabs follow fractures in the brow, with a low shelf on
  // one side. The smaller shards below are outside the walking line.
  function slab(t, u, y, w, h, d, lean, tint) {
    const ring = (rise, scale, drift) =>
      Array.from({ length: 7 }, (_, i) => {
        const a = (tau * (i + 0.19 * r())) / 7
        return p(
          t + d * (scale * cos(a) + drift),
          y + h * (rise + 0.14 * r()) + 0.13 * sin(a),
          u + rise * lean + w * scale * sin(a),
        )
      })
    shell(
      [ring(-0.08, 0.64, 0.17), ring(0.13, 1, 0), ring(0.85, 0.92, 0.2), ring(1, 0.57, 0.3)],
      tint,
      0,
      0.38,
    )
  }
  slab(-0.22, 3.96, -0.45, 0.86, 3.73, 1.63, -0.87, 0x836a52)
  slab(-0.41, 2.87, 3.53, 0.99, 2.84, 1.54, -0.95, 0x907461)
  slab(-0.41, 1.32, 4.67, 0.96, 1.92, 1.57, 0.9, 0x84715c)
  slab(-0.65, -4.38, 1.26, 0.94, 4.82, 1.29, 0.38, 0x836e57)
  slab(-1.28, -4.15, -0.38, 0.98, 2.46, 1.34, -0.44, 0x91755b)
  slab(-1.51, 5.03, -0.53, 1.31, 1.75, 1.49, 0.39, 0x877661)
  const growth = { vine: plants.vine, tuft: (x, y, z, k) => plants.tuft(x, y, z, 0.45 * k) }
  for (const [t, u, h, w, len] of [
    [-1.9, 2.29, 5.18, 1.56, 2.03],
    [-1.71, 1.3, 5.71, 0.77, 0.99],
    [-1.95, -3.88, 4.73, 1.38, 1.82],
  ]) {
    slab(t + 1.04, u, h - 0.65, 0.82 * w, 0.65, 1.2, 0.08, 0x87745b)
    ivy(raw, growth, (du, dy, dz) => p(t - dz, h - dy, u + du), w, len, 2319 + Math.floor(h * 119))
  }
  flush('Western ridge', true)
}
