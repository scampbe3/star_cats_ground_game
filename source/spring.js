// The upper spring and lower pool have level surfaces. The water between
// them descends with the channel, sampled on the same triangles as the bed.
export const seaLevel = -4.15
export const source = { west: -1, east: 17, north: -126, south: -117, y: 39.75 }
export const pool = { west: -76, east: -53, north: -23, south: 0, y: 2.65 }
export const plunge = { x: 8, z: -111, y: 7.6 }
const { max, min, sin, cos, abs, hypot, sqrt, floor, ceil } = Math
const cut = (t) => max(0, min(1, t))
const ramp = (t) => cut(t) ** 2 * (3 - 2 * cut(t))
const mix = (a, b, k) => a + (b - a) * k

// Stations follow the bottom of the ravine, then the lower slopes
// skirting the aqueduct. East, south, water level and half-width in m.
export const course = [
  [8, -117, 7.6, 7.1],
  [8, -111, 7.6, 9.1],
  [7.1, -105, 7.6, 7.4],
  [5.3, -99, 7.28, 4.6],
  [7, -93, 6.92, 3.95],
  [11.9, -85, 6.57, 3.45],
  [10.6, -79, 6.23, 3.94],
  [3.3, -72, 5.91, 3.18],
  [-0.1, -65, 5.62, 3.45],
  [-7.3, -60.5, 5.24, 4.1],
  [-15.8, -59.5, 4.88, 3.35],
  [-24, -52.8, 4.26, 3.52],
  [-31, -52.7, 3.98, 3.28],
  [-40.6, -55.1, 3.77, 3.7],
  [-48.5, -51.4, 3.45, 3.21],
  [-50.7, -44.8, 3.13, 3.07],
  [-54.4, -39.7, 2.93, 3.33],
  [-61, -36.1, 2.8, 3.07],
  [-63, -30.9, 2.71, 3.44],
  [-60.7, -24, 2.65, 3.09],
  [-62.5, -18.7, 2.65, 3.9],
  [-66, -14, 2.65, 4.3],
]
const segments = []
let prev,
  arc = 0
for (let j = 0; j < course.length - 1; j++) {
  const a = course[max(0, j - 1)],
    b = course[j],
    c = course[j + 1],
    d = course[min(course.length - 1, j + 2)]
  for (let k = j ? 1 : 0; k <= 6; k++) {
    const u = k / 6
    const next = b.map((n, i) =>
      i === 2
        ? mix(n, c[i], u)
        : n +
          0.5 *
            u *
            (c[i] -
              a[i] +
              u * (2 * a[i] - 5 * n + 4 * c[i] - d[i] + u * (3 * (n - c[i]) + d[i] - a[i]))),
    )
    if (prev) {
      const [x, z, y, w] = prev,
        dx = next[0] - x,
        dz = next[1] - z,
        len = hypot(dx, dz)
      segments.push({ x, z, y, w, dx, dz, dy: next[2] - y, dw: next[3] - w, len, arc })
      arc += len
    }
    prev = next
  }
}
// Bake only a small band along each reach. The two texture coordinates
// measure distance across and along the current, including around bends.
const field = new Map(),
  key = (x, z) => x + z * 256
for (const s of segments) {
  const r = ceil(s.w) + 10
  for (let z = max(source.south, floor(s.z) - r); z <= min(-9, ceil(s.z) + r); z++) {
    for (let x = floor(s.x) - r; x <= ceil(s.x) + r; x++) {
      const a = x - s.x,
        b = z - s.z,
        t = cut((a * s.dx + b * s.dz) / (s.len * s.len))
      const dx = a - t * s.dx,
        dz = b - t * s.dz,
        d2 = dx * dx + dz * dz
      const id = key(x, z),
        last = field.get(id)
      if (last && last.d2 <= d2) continue
      const w = s.w + s.dw * t
      const noise =
        0.32 * sin(0.51 * x + 0.35 * z) +
        0.23 * cos(0.7 * z - 0.19 * x) +
        0.14 * sin(1.31 * x - 0.98 * z)
      field.set(id, {
        d2,
        edge: sqrt(d2) - w + noise,
        surface: s.y + t * s.dy,
        across: (dx * s.dz - dz * s.dx) / s.len,
        along: s.arc + t * s.len,
      })
    }
  }
}
export const channel = (x, z) => field.get(key(x, z))
export function waterLevel(x, z) {
  if (z >= source.north && z <= source.south && x >= source.west && x <= source.east)
    return source.y
  if (z >= pool.north && z <= pool.south && x >= pool.west && x <= pool.east) return pool.y
  const s = channel(x, z)
  return s && s.edge < 2.52 ? s.surface : seaLevel
}
export function riverBed(x, z, y) {
  // The high gallery ends in a ledge overlooking the plunge pool.
  // The spill starts on its very last row, facing down the gorge.
  if (z <= source.south) {
    const lip = hypot(x - 8 + 0.47 * sin(0.28 * x + 0.82 * z), max(0, -z - 119) * 1.12)
    const shore = mix(
      source.y - 0.36 + 0.04 * sin(x * 0.53 + z),
      source.y + 0.91 + 0.34 * cos(x * 0.85),
      ramp((lip - 5.23) / 2.13),
    )
    const cap = max(y, 41.2 + 1.57 * cos(0.43 * x + 0.34 * z) + 1.48 * sin(z * 0.2 - x * 0.45))
    return mix(mix(shore, cap, ramp((lip - 7.3) / 4.22)), y, ramp((lip - 17) / 7))
  }
  // Backfill the old spillway into a continuous headland.
  if (x <= -76 && x >= -85 && z >= -18 && z <= -3) {
    return mix(
      y,
      22.22 + 0.16 * cos(x * 0.58 + 0.27 * z) + 0.11 * sin(z * 0.7),
      ramp((x + 85) / 2) * ramp((z + 18) / 2) * ramp((-3 - z) / 2),
    )
  }
  const s = channel(x, z)
  if (!s || s.edge >= 8 || y > 17) return y
  const { edge, surface } = s
  const bed = surface - 0.38 + 0.068 * cos(0.46 * x + 0.48 * z) + 0.043 * sin(0.97 * x - 0.29 * z)
  const bank = surface + 0.53 + 0.18 * cos(0.31 * z - 0.59 * x) + 0.092 * sin(0.98 * z + 0.42 * x)
  const graded = mix(bed, bank, ramp((edge + 1.37) / 3.1))
  const reach = mix(graded, y, ramp((edge - 2.1) / 5.9))
  // Let the stream merge into the original pool without a cross-bank.
  const merge = ramp((z + 21.6) / 4.2)
  return mix(reach, min(y, reach), merge)
}

export function springBank(x, z, y, wave) {
  if (x < -87 || x > -48 || z < -29 || z > 22) return y
  if (x <= -76) return y
  // A broad, shallow bowl, banked on three sides. The apron continues
  // through the notch on the south side and breaks into the surf below.
  const d = hypot((x + 66.91) * 0.82, z + 10.47) + 0.41 * wave + 0.29 * cos(x * 0.67 + z * 0.42)
  const throat = abs(x + 66 + 0.31 * sin(0.58 * z))
  const edge = min(d - 8.6, max(throat - 3.36, -z - 8))
  const h = pool.y - 0.39 + 0.054 * wave + 0.055 * sin(0.57 * x + 0.81 * z)
  const lip = max(pool.y + 0.43, 4.02 + 0.55 * wave)
  const rim = mix(h, lip, ramp((edge + 0.93) / 3.64))
  const shore = mix(rim, y, ramp((edge - 2.69) / 5.42))
  const distance =
    z - (0.14 + (0.81 + 0.39 * sin(x * 0.54) + 0.38 * cos(x * 0.25)) * ramp((throat - 3.42) / 2.74))
  const coast = mix(shore, -4.5, ramp(distance / 1.86))
  // Ease the outlet into a sloping, walkable beach. The arc opens
  // around the shallow spit as it approaches the west pier.
  const bend = (1.4 * sin(z * 0.46) + 0.57 * wave) * ramp(z / 6)
  const bank = mix(coast, y, ramp((x + 60 + bend) / 12))
  const spit = ramp((z - 5 - 0.88 * sin(x * 0.56) + 0.38 * wave) / 15.8)
  return mix(bank, y, max(spit, ramp((-z - 21) / 7)))
}
