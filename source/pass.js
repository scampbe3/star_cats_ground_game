// East to west. These stations define the trail grade, forest clearance,
// visible path and both abutments. Each tuple is [east, south, altitude].
export const traverse = [
  [74, -43, 8],
  [74, -49, 8],
  [78, -53, 8.8],
  [93, -56, 11.65],
  [96, -58, 12.15],
  [96, -61, 12.9],
  [92, -63, 13.8],
  [75, -65, 16.4],
  [56, -69, 19.2],
  [52, -71, 19.9],
  [52, -74, 20.55],
  [56, -76, 21.2],
  [71, -78, 23.6],
  [87, -82, 26.2],
  [91, -85, 26.9],
  [91, -88, 27.6],
  [87, -91, 28.24],
  [74, -94, 30.5],
  [65, -100, 32.6],
  [56, -103, 34.2],
  [44, -102, 34.8],
  [33, -95, 33],
  [23, -95, 33],
  [-7, -95, 33],
  [-17, -95, 33],
  [-31, -102, 34.4],
  [-41, -101, 33.8],
  [-52, -92, 30.3],
  [-57, -86, 28.45],
  [-71, -84, 24.62],
  [-79, -80, 22.6],
  [-88, -74, 22],
  [-88, -61, 22],
  [-89, -53, 22],
  [-88, -45, 22],
]
const { abs, max, min, sin, cos, sqrt } = Math
const sat = (x) => max(0, min(1, x))
const ramp = (x) => sat(x) ** 2 * (3 - 2 * sat(x))
const spans = traverse.slice(1).map(([u, v, t], i) => {
  const [x, z, y] = traverse[i],
    dx = u - x,
    dz = v - z
  return { x, z, y, dx, dz, dy: t - y, inv: 1 / (dx * dx + dz * dz) }
})
export function trailSample(x, z) {
  let square = 1e5,
    level = 0
  for (const s of spans) {
    const a = x - s.x,
      b = z - s.z,
      t = sat((a * s.dx + b * s.dz) * s.inv)
    const e = a - t * s.dx,
      f = b - t * s.dz,
      d = e * e + f * f
    if (d < square) {
      square = d
      level = s.y + s.dy * t
    }
  }
  return { distance: sqrt(square), level }
}
// Width is fixed at the abutments and meanders away from the bridge.
function slot(z) {
  const bend = ramp((abs(z + 95) - 4) / 15)
  const w = 15 + (1 - ramp((8 - abs(z + 95)) / 5)) * (sin(0.21 * z) * 3.6 + sin(0.39 * z) * 1.8)
  return [8 + 4.8 * sin(0.15 * z + 0.1) * bend, w]
}
export function gorge(x, z) {
  const [mid, w] = slot(z)
  return z < -53 && abs(x - mid) < w + 1.2
}
// Continuous headland. The long, low curve preserves the meadow on the
// seaward side of the south house. Joined rock faces wrap around the tip.
export function coastRock(x, z, original = false) {
  const fold = 1.08 * sin(0.28 * z) + 0.74 * sin(0.58 * z)
  let west = -106 + fold + max(0, -z - 77) * 0.42
  let tip = -25.8 + 1.37 * sin(x * 0.358) + 0.91 * cos(0.215 * x) + 28.6 * ramp((x + 96) / 17.2)
  // Broaden the point south of the house and carry the ledge around
  // the cisterns. Leave a channel at water level on the western flank.
  if (!original) {
    west -= ramp((z + 62) / 13) * (2.68 + 0.66 * fold)
    tip += 6.15 * ramp((-x - 86) / 8.6)
  }
  const a = x - west,
    b = tip - z
  return min(a, b) - max(0, 6 - abs(a - b)) ** 2 / 24
}
export function inlandEdge(z) {
  return (
    -75.5 +
    10.2 * ramp((-z - 17) / 31) +
    ramp((-z - 15) / 6) * (1.32 * cos(z * 0.29) + 0.71 * sin(z * 0.52))
  )
}
const mix = (a, b, f) => a + (b - a) * f
const riseAt = (t) => ramp(0.5 + t / 2.3)
const noiseAt = (x, z) =>
  sin(x * 0.19 + 0.085 * z) + 0.62 * cos(x * 0.29 - 0.213 * z) + 0.31 * sin(x * 0.52 + z * 0.36)
// This contour continues from the cliff behind the spring into the wall
// of the gorge. The foreshore and the upland are separate drainage basins.
export function plateau(x, z, h, noise) {
  const [mid, w] = slot(z)
  const front =
    -72.2 -
    4.7 * ramp((x + 59) / 29) +
    2.13 * sin(0.203 * x) +
    0.87 * cos(0.38 * x) +
    0.58 * sin(0.63 * x)
  const abut = abs(z + 95) < 4.1
  const east = mid - w - x
  const knob = inlandEdge(z) - x
  const a = front - z
  const saddle = max(a, knob) + max(0, 7 - abs(a - knob)) ** 2 / 28
  const edge = min(saddle, east + (abut ? 1.1 : 0.55))
  const high = ramp((-z - 71) / 25)
  const rear = ramp((-z - 97) / 27)
  const peak = (cx, cz, wx, wz) => ramp(1 - Math.hypot((x - cx) / wx, (z - cz) / wz))
  const bulk =
    11 * peak(-32, -115, 22, 21) + 10 * peak(-67, -102, 18, 17) + 6 * peak(-44, -87, 13, 9)
  const yard = ramp((z + 72) / 31)
  const crown = 22 + high * (11.5 + 1.93 * noise + 1.62 * noiseAt(x, z)) + 9 * rear + bulk
  const top = crown + (0.31 + 0.12 * yard) * noise
  const foot = 4 + ramp((-z - 40) / 28) * (4.65 + noise * 1.12 + noiseAt(x, z) * 1.31)
  const base = mix(h, foot, ramp((-z - 36) / 18))
  return mix(base, top, riseAt(edge))
}
// In the original grade the folds extended around the ends of the
// spurs. Keep that relief for planting, then expose only the wall
// between adjacent lanes on the finished hillside.
function fold(x, z) {
  const bench = (a, front, end) => min(a - front, end)
  // Three tapering spurs alternate between opposite sides of the pass.
  // In section the trail is a shelf on each bank of a steep rock fold.
  // Keep the noses high until just inside each turn; at the turns alone
  // the switchback climbs continuously around the end of the crest.
  const top1 =
    59.45 + 0.14 * (92 - x) + 0.37 * sin(0.43 * x) + 1.3 * ramp((72 - x) / 23) * cos(0.27 * x)
  const top2 = 72.5 + 0.162 * (x - 56) + 0.31 * sin(0.32 * x)
  const top3 = 86.52 + 0.16 * (87 - x) + 0.54 * sin(0.26 * x) + 0.43 * cos(0.145 * x)
  const c1 = bench(-z, top1, 92.55 - x)
  const c2 = bench(-z, top2, x - 55.42)
  const c3 = bench(-z, top3, 87.46 - x)
  const p1 = 8 + 4 * ramp((x - 74) / 22)
  const p2 = 13 + 7.25 * ramp((94 - x) / 41)
  const p3 = 21 + 6.8 * ramp((x - 55) / 36)
  const p4 = 28.2 + 6.25 * ramp((90 - x) / 34) + 10 * ramp((-z - 101) / 22)
  let excess = 0
  const face = (c, bank, lower, upper, front) => {
    const lip = max(0, lower + 5.9 - upper) * (1 - ramp((c - 1.28) / 2.23))
    // The front remains unclimbable. Remove only the narrow extension
    // running back uphill beyond the outside edge of the return path.
    const weight = riseAt(c)
    excess = mix(excess, lip * ramp((-z - front - 3.44) / 1.86), weight)
    return mix(bank, upper + lip, weight)
  }
  let y = face(c1, p1, p1, p2, top1)
  y = face(c2, y, p2, p3, top2)
  y = face(c3, y, p3, p4, top3)
  return { y, top1, top2, top3, excess }
}
export function mountain(x, z, h, noise) {
  const [mid, w] = slot(z)
  const d = x - mid
  const { distance, level } = trailSample(x, z)
  const n = noiseAt(x, z),
    north = ramp((-z - 45) / 48)
  const valley =
    4 + 0.069 * max(0, -z - 49) + (1.12 * noise + 0.76 * n) * north + max(0, -z - 112) * 0.46
  const floor = mix(h, valley, ramp((-z - 46) / 19))
  const { y, top1, top2, top3 } = fold(x, z)
  const peak = (cx, cz, wx, wz) => ramp(1 - Math.hypot((x - cx) / wx, (z - cz) / wz))
  const tors =
    10 * peak(100, -83, 13, 23) +
    12 * peak(41, -83, 14, 19) +
    9 * peak(74, -108, 23, 17) +
    7 * peak(62, -72, 12, 10)
  const knoll = (1.34 * noise + 1.49 * n) * north + tors
  const east = y + knoll * ramp((distance - 2.24) / 6.8)
  const side = ramp((x - 20) / 29) * ramp((-z - 48) / 11)
  const front = ramp((-z - 54) / 9)
  const rock = mix(mix(h, floor, front), east, max(side, front))
  let m = d < 0 ? plateau(x, z, h, noise) : rock
  // Carve the path before cutting the ravine, so only the deck crosses it.
  const cut = 1 - ramp((distance - 1.88) / 1.93)
  const shelf = level + 0.052 * noise * ramp((distance - 0.78) / 1.36)
  m += cut * (shelf - m)
  // Rib crests continue along the narrow inside banks of the turns.
  // The height of each nose falls away just before the path wraps it.
  const crest = (a, b, c) => ramp((1.92 - abs(a)) / 0.99) * ramp(b / 2) * ramp(c / 4)
  const ridge = max(
    crest(z + top1, 92 - x, x - 71),
    crest(z + top2, x - 56, 77 - x),
    crest(z + top3, 87 - x, x - 63),
  )
  m += ridge * (4.75 + 0.57 * noise) * ramp((distance - 1.45) / 1.24)
  // Exposed bedrock on the outside of the lowest turn.
  m += ramp((x - 100 + 0.68 * sin(0.35 * z)) / 2.7) * ramp((-z - 43) / 8) * (10 + 2 * noise + n)
  m +=
    ramp((48 - x + 0.59 * sin(0.47 * z)) / 2.2) *
    ramp((-z - 60) / 6) *
    ramp((x - 32) / 6) *
    ramp((z + 96) / 10) *
    (8 + noise)
  m += ramp((x - 95 + 0.74 * sin(0.49 * z)) / 2.6) * ramp((-z - 70) / 8) * (8 + noise)
  const face = w - abs(d)
  const depth = ramp(face / 2.75) * 0.79 + ramp((face - 2.75) / 3.5) * 0.21
  return mix(m, valley, depth * ramp((-z - 48) / 15))
}
// A spur path leads between the red maple and the sea to a small
// clearing overlooking the cliff houses. Keep a softly worn centre,
// wider than a foot and considerably fainter than the pass road.
const glade = (x, z) => Math.hypot((x + 88) / 5.55, (z + 92.35) / 4.55)
const spurX = (z) =>
  -93.08 - 2.17 * ramp((-z - 69) / 7.4) + 6.62 * ramp((-z - 77) / 10.8) + 0.17 * cos(z * 0.95)
export function hillTrack(x, z) {
  if (x < -99 || x > -85 || z < -93 || z > -66) return 0
  const wear = 0.76 + 0.09 * sin(x * 1.84 + z) + 0.09 * cos(0.35 * x + z * 2.11)
  const width = 1.87 + 0.2 * sin(z * 1.21)
  return (
    wear * ramp((width - abs(x - spurX(z))) / 1.27) * ramp((-z - 66) / 3.4) * ramp((z + 93) / 5.8)
  )
}
export function hillClearing(x, z) {
  return (
    x < -79 &&
    z < -69 &&
    (glade(x, z) < 1 + 0.08 * sin(x + z) ||
      (z > -93 && abs(x - spurX(z)) < 2.1 + 1.85 * ramp((-z - 74) / 6)) ||
      (z > -89 && z < -79 && abs(x + 84.7) < 2.15))
  )
}
export function highlandGrade(x, z, h) {
  if (z > -60) return h
  if (x > 50 && x < 96) {
    // Only the cross slope that survives grading contributes here.
    const { excess } = fold(x, z)
    if (excess) h -= excess * ramp((trailSample(x, z).distance - 1.88) / 1.93)
  }
  if (x >= 23 && x < 42 && z > -101 && z <= -89) {
    // Extend the south verge on the way into the eastern abutment.
    const d = z + 95 + max(0, x - 33) * 0.636
    const width = 4 + 0.17 * sin(0.72 * x)
    const level = 33 + 0.116 * max(0, x - 33) - 0.032 * max(0, d - 1.6) ** 2
    const taper = ramp((42 - x) / 5.7) * ramp((width + 1.63 - d) / 1.63)
    if (d > 1) h = mix(h, level, taper)
  }
  if (x <= -7 && x > -36 && z > -110 && z < -85) {
    // Fill the eroded channels flanking the western landing and the
    // first uphill bend. Blend back into the original wooded banks.
    const { distance, level } = trailSample(x, z)
    const fill = ramp((9.4 - distance) / 4.5) * ramp((x + 36) / 7) * ramp((-x - 7) / 4)
    const crown = level + 0.72 * ramp((distance - 1.78) / 3.27)
    if (h < crown) h = mix(h, crown, fill)
  }
  if (x < -79 && x >= -101 && z >= -100 && z < -69) {
    const spot = glade(x, z)
    const clearing = 34.31 + 0.12 * sin(0.54 * x + 0.18 * z) + 0.1 * cos(0.41 * z)
    h = mix(h, clearing, ramp((1.56 - spot) / 0.75))
    if (z > -92) {
      const t = -z - 71
      const rise =
        t <= 0 ? 0 : t < 3 ? (t * t) / 6 : t <= 17 ? t - 1.5 : t < 20 ? 17 - (20 - t) ** 2 / 6 : 17
      const spine = spurX(z)
      const level = 22.29 + 0.707 * rise + 0.06 * sin(x + 0.4 * z)
      const blend = ramp((4.55 - abs(x - spine)) / 2.85) * ramp(t + 2) * ramp((z + 92) / 3)
      h = mix(h, level, blend)
    }
  }
  return h
}
