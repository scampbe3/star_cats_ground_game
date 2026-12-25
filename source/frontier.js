import { pierVerge } from './strand.js'
import { pool, channel } from './spring.js'
import { accessLane } from './access.js'
import { ground, naturalGround, seaLevel, waterAt, westHall, hallDistance } from './ground.js'
import { atelier, v, randomStream, tau } from './masonry.js'
import { trailSample, coastRock, gorge, inlandEdge, hillClearing, hillTrack } from './pass.js'
import { trail } from './terrain.js'
import { registerProp, markProp } from './placements.js'
const { abs, min, max, hypot, cos, sin, PI } = Math
const r = randomStream(83091)
export const wildBoxes = []
const wood = [],
  ribs = [],
  grass = []
const reserve = (x, z) =>
  (abs(x) < 41.3 && z > -45 && z < 46) ||
  (x > 47 && x < 101 && z > -52 && z < 6) ||
  (abs(x) < 63 && z > 21 && z < 71) ||
  (x < -69 && z < -35 && z > -79) ||
  (x < -69 && z > -25 && z < 1) ||
  (x >= -13 && x <= 29 && abs(z + 95) < 4.7) ||
  z > 32 ||
  (x < -75 && coastRock(x, z, true) < 1.75)
const near = (x, z, w) => wildBoxes.some((b) => abs(b.x - x) < w + b.w * 0.5 && abs(b.z - z) < w + b.d * 0.5)
const bankAt = (x, z) => channel(Math.round(x), Math.round(z))?.edge ?? 99
const spring = (x, z) =>
  bankAt(x, z) < 0.66 ||
  (x >= -77 && x <= -54 && z >= -20 && z <= 5) ||
  (x >= -85 && x <= -75 && z >= -18 && z <= -4)
function tree(t, size, rise, root) {
  const { x, y, z, h } = t
  t.trunk = { x, z, w: size, d: size, h: y + h * rise, base: y - root, tree: true, noClimb: true }
  wildBoxes.push(t.trunk)
  wood.push(t)
}
// A centre sample alone lets roots, tufts and the bottom courses of a
// rock hang in space on the outer edges of the terrain triangles.
function relief(x, z, rx, rz = rx) {
  let low = ground(x, z),
    high = low
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const y = ground(x + i * rx, z + j * rz)
      low = min(low, y)
      high = max(high, y)
    }
  return { low, high }
}
function span(x, z, w, d, y, h, style = 0, noClimb = false) {
  if (h < y + 0.12) return
  const low = relief(x, z, w * 0.56, d * 0.56).low
  const b = { x, z, w, d, h, base: min(y, low - 0.57), noClimb, rock: true }
  wildBoxes.push(b)
  ribs.push([b, style])
  return b
}
// The thick cap at the spring lip is separated from the eroded talus
// below it. There is no sequence of small ledges up the cliff face.
for (let i = 0; i < 20; i++) {
  const z = -27 + i * 1.68
  if (z > -15.75 && z < -5.2) continue
  const crest = ground(-76, z)
  const h = crest - 0.18 - r() * 1.14
  if (z < 2) span(-75.48, z, 2.43, 2.19, -5.41, h, 3, true)
  for (let j = 1; j <= 3; j++) {
    const x = -75.22 + 1.38 * j,
      y = ground(x, z),
      random = r()
    if (z > 3 || (z < -25 && j > 1)) continue
    const high = j === 1 ? 12 + random * 2.55 : j === 2 ? 6.26 + random * 2.08 : y + 0.28 + random * 1.15
    if (high > y + 0.12) span(x, z, 2.08, 2.19, y - 2.32, high, 3, true)
  }
}
for (const [x, z] of [
  [-82.8, -12.6],
  [-82.9, -10.3],
  [-81.5, -14.45],
  [-81.9, -8.16],
  [-79.45, -6.33],
]) {
  const y = ground(x, z)
  span(x, z, 1.92, 2.14, y - 1.22, y + 0.46 + r() * 1.52, 4)
}
// Low outcrops straddle the second cascade where the beach meets the pool.
for (const [x, z, w, d, h] of [
  [-73, 0.63, 3.78, 3.39, 4.37],
  [-70.9, 0.26, 1.86, 2.93, 3.42],
  [-61.55, 0.28, 2.18, 2.68, 3.81],
  [-59.38, 0.34, 2.36, 2.2, 4.5],
  [-57.68, 0.15, 1.64, 2.47, 3.82],
  [-61.82, 2.13, 1.23, 1.75, 0.78],
  [-72.14, 2.02, 2.14, 2.26, 1.05],
]) {
  span(x, z, w, d, -5.34, h, 3, true)
}
// Seed rooted geometry before building the navigation grid. The same
// deterministic placements are used by camera, weapon and actor collision.
for (let i = 0; i < 3240; i++) {
  const x = r() * 220 - 110,
    z = r() * 249 - 124,
    y = naturalGround(x, z)
  // Keep the original treeless strip below the station when the paving ends.
  if (
    reserve(x, z) ||
    y < -1.62 ||
    (z > -8 && abs(x - 74) < 2.53) ||
    trail(x, z, true) < 2.53 ||
    near(x, z, 1.9)
  )
    continue
  const steep = max(
    abs(naturalGround(x - 0.63, z) - naturalGround(x + 0.63, z)),
    abs(naturalGround(x, z + 0.63) - naturalGround(x, z - 0.63)),
  )
  const noise = sin(x * 0.17 + 0.052 * z) + 0.57 * sin(0.115 * z - 0.14 * x) + cos(0.22 * z)
  if (steep > 1.09) continue
  if (i < 175) {
    const w = 1.3 + r() * 2.21,
      d = 1.42 + r() * 2.69,
      h = y + 0.43 + r() * 1.68
    // Only scatter low boulders on open ground. A loose boulder at the
    // base of an escarpment can turn it into a staircase.
    if (z > -45 && x > -45 && !accessLane(x, z, 2.3)) span(x, z, w, d, y - 2.46, h)
  } else if (noise > (z < -47 ? -1.16 : 0.41)) {
    const fir = (z < -48 && r() < 0.84) || (x < -76 && z < 17)
    const h = (fir ? 6.2 : 4) + r() * (fir ? 7.7 : 5.6)
    const id = !fir && wood.filter((t) => t.elite).length < 15 && r() < 0.13
    const size = h * (fir ? 0.054 : 0.064)
    tree({ x, y, z, h, fir, red: r() < 0.21, elite: id }, size, 0.61, 0.62)
  }
}
// As above, seed on the original banks so grading a bend never seeds
// a new trunk in the tread or reshuffles the forest. Fit roots below.
const forest = randomStream(65029)
for (let i = 0; i < 5600; i++) {
  const x = forest() * 202 - 93,
    z = -51 - forest() * 73,
    y = naturalGround(x, z)
  if (reserve(x, z) || y < 6.5 || near(x, z, 1.23)) continue
  const { distance } = trailSample(x, z)
  if (distance < 2.77 || trail(x, z) < 1.98) continue
  if (abs(x - 8) < 15 && abs(z + 95) < 7) continue
  const steep = max(
    abs(y - naturalGround(x + 0.68, z)),
    abs(y - naturalGround(x - 0.68, z)),
    abs(y - naturalGround(x, z + 0.68)),
    abs(y - naturalGround(x, z - 0.68)),
  )
  if (steep > 0.86) continue
  const wave = sin(x * 0.19 + z * 0.16) + cos(x * 0.23 - z * 0.09)
  if (wave < -1.07 && forest() < 0.88) continue
  const h = 5.3 + forest() ** 0.72 * 9.4 + 1.3 * wave
  if (near(x, z, 1.68 + h * 0.052)) continue
  const size = 0.049 * h
  tree({ x, y, z, h, fir: true, red: forest() < (wave < -0.66 ? 0.29 : 0.087) }, size, 0.63, 0.72)
}
for (let i = 0; i < 6100; i++) {
  const x = r() * 224 - 112,
    z = r() * 250 - 125,
    y = ground(x, z)
  if (
    reserve(x, z) ||
    (x < 54 && Math.abs(z + 9.8) < 2.52 && x > 36) ||
    y < -3.64 ||
    trail(x, z) < 1.36 ||
    abs(y - ground(x + 0.32, z)) > 0.27
  )
    continue
  grass.push([x, y, z])
}
for (const [x, z, h, red] of [
  [-90.9, -72, 9, 1],
  [-84, -56, 8, 1],
  [-94, -55, 10, 0],
  [-75, -58, 9, 0],
  [-102, -41, 8, 1],
  [-89, -41.8, 7, 0],
  [-105, -54, 8, 0],
  [-82, -78, 7, 0],
  [-79, -34, 10, 1],
  [-80, -3, 8, 0],
]) {
  const y = ground(x, z)
  if (y < 1 || (z < -74 && trailSample(x, z).distance < 2.56)) continue
  tree({ x, y, z, h, red, elite: true }, 0.66, 0.48, 0.38)
}
// Thin both passes in the same order as they were seeded. Below the
// first switchbacks the firs grow in loose stands. The gorge stays open
// from its mouth to the far end, even beyond the bridge's footprint.
const kept = []
for (const t of wood) {
  // Keep the two small trees at the waterfall, beside the flight and
  // clear of its foot. Move their collision trunks with their crowns.
  if (abs(t.x - westHall.x) < 2 && t.z > westHall.z + 4 && t.z < westHall.z + 15) {
    t.x = t.trunk.x = westHall.x + (t.z < 0 ? 4.55 : 5.9)
  }
  // Move two trees from the pad lip after seeding. Keep the original
  // canopy sizes and move their trunks before grounding and indexing.
  if (t.z > 7 && t.z < 9 && t.x > 76 && t.x < 82) {
    const [u, v] = t.x < 79 ? [68.35, 21.15] : [92.35, 14.5]
    t.x = t.trunk.x = u
    t.z = t.trunk.z = v
  }
  // Clear the foreground of the two cottages. Settle the gold fir
  // on the old maple's root before computing its collision height.
  if (t.fir && t.red && hypot(t.x + 84.28, t.z + 33.48) < 0.1) {
    t.x = t.trunk.x = -79
    t.z = t.trunk.z = -34
  } else if ((t.elite && t.x === -79 && t.z === -34) || (t.fir && hypot(t.x + 86.17, t.z + 29.39) < 0.1)) {
    t.removed = true
    wildBoxes.splice(wildBoxes.indexOf(t.trunk), 1)
    kept.push(t)
    continue
  }
  const { x, z, trunk } = t,
    y = ground(x, z)
  const { low, high } = relief(x, z, max(0.29, t.h * 0.031))
  const foothill = min(1, max(0, (18 - y) * 0.155))
  const sparse = z < -45 || (x < -40 && x > -69 && z < 6)
  const spacing = 2.65 + foothill * (3.42 + 1.52 * sin(0.32 * x + 0.24 * z))
  // Open the sightline between the south door and the sea. Cull the
  // two nearest firs after planting so the forest seed stays stable.
  const yard = x < -90 && z > -36 && z < -25
  if (
    yard ||
    hillClearing(x, z) ||
    gorge(x, z) ||
    spring(x, z) ||
    accessLane(x, z, 1.42) ||
    high - y > 0.74 ||
    y - low > 0.72 ||
    (sparse && foothill > 0 && kept.some((p) => hypot(p.x - x, p.z - z) < spacing))
  ) {
    wildBoxes.splice(wildBoxes.indexOf(trunk), 1)
    continue
  }
  trunk.h += y - t.y
  trunk.base = min(low - 0.19, trunk.base + y - t.y)
  t.y = y
  t.sink = max(0.12, y - low - 0.23)
  kept.push(t)
}
for (let i = 0; i < 720; i++) {
  const x = -109 + 38 * r(),
    z = -83 + 77 * r()
  if (
    trail(x, z) < 1.52 ||
    (abs(x + 78) < 8 && abs(z + 68) < 7.88) ||
    (abs(x + 96) < 8 && abs(z + 45) < 7.88)
  )
    continue
  if (ground(x, z) > 0 && coastRock(x, z) > 0.45) grass.push([x, ground(x, z), z])
}
// The seams follow the cliff, keeping the toes in the rock and the
// contoured path clear. The outer faces participate in the collision grid.
const geology = randomStream(2163)
function crag(x, z, w, d, high, foot) {
  if (foot >= high - 0.56) return
  // Older rock ribs stand back from broken ones. The bases stay buried
  // as their seaward faces sweep around the headland.
  const age = 0.48 + 0.27 * sin(0.64 * x - 0.41 * z) + 0.25 * cos(2.12 * x + 0.87 * z)
  const wear = max(0, high - foot - 9.6) * 0.49 * age * age
  span(x, z, w, d, foot - 1.62, high - wear, 3, true)
}
for (let j = 0; j < 33; j++) {
  const z = -29.5 - j * 2.48 + 4.9 * max(0, 1 - j / 9)
  let x = -111
  while (coastRock(x, z) < 0.35 && x < -77) x += 0.25
  // The sea stack ends at the original shore, below the tunnel floor.
  const h = min(z > -53 ? 22 : Infinity, ground(x + 1.3, z)) - 0.17 - geology() * 2.24
  if (h > 2) crag(x - 0.13, z, 1.52 + geology(), j < 9 ? 3.24 : 2.71, h, -5.5)
}
// Follow the curved shoreline by distance along the waterline. Adjacent
// prisms overlap even where the headland turns sharply towards the sea.
let lastX = -108.2,
  lastZ = -24.6,
  gap = 1.86
for (let x = -107.55; x < -78.4; x += 0.19) {
  let z = 6
  while (z > -32 && coastRock(x, z) < 0.18) z -= 0.15
  if (hypot(x - lastX, z - lastZ) < gap) continue
  lastX = x
  lastZ = z
  gap = 1.55 + geology() * 0.93
  const dx = coastRock(x - 0.3, z) - coastRock(x + 0.3, z)
  const dz = coastRock(x, z - 0.3) - coastRock(x, z + 0.3)
  const len = hypot(dx, dz),
    u = dx / len,
    v = dz / len
  const high = ground(x - u * 1.79, z - v * 1.79)
  if (high < 16) continue
  const push = 0.14 + 0.43 * geology()
  crag(
    x + push * u,
    z + push * v,
    2.13 + geology() * 0.9,
    2.36 + geology() * 0.83,
    high - 0.37 - 2.3 * geology(),
    -5.7,
  )
  if (geology() < 0.42 && x > -93) {
    crag(x + 1.38 * u, z + 1.38 * v, 1.46, 1.84, high - 3.9 - 5.5 * geology(), -5.7)
  }
}
// Tall ribs meet the brow beneath the houses. Keep the entire face below
// that brow unbroken instead of placing small ledges at climbing intervals.
for (let z = -29.4; z > -69; z -= 1.87 + geology() * 1.43) {
  const x = inlandEdge(z) + 0.44
  const high = ground(x - 2.37, z),
    low = ground(x + 2.5, z)
  if (high - low > 8)
    crag(x, z, 1.96 + geology(), 2.05 + geology(), high - 0.31 - geology() * 1.85, low - 0.83)
}
for (let x = -61; x < -15; x += 1.9 + geology() * 1.25) {
  let z = -63
  while (z > -83 && ground(x, z) < 16) z -= 0.35
  const high = ground(x, z - 2.28),
    low = ground(x, z + 2.28)
  if (high - low > 8 && trailSample(x, z).distance > 5)
    crag(x, z + 0.31, 2.25 + geology(), 2.17 + geology(), high - 0.31 - geology() * 1.85, low - 0.83)
}
for (const s of [-1, 1]) {
  for (let k = 0; k < 27; k++) {
    const z = -73 - 1.82 * k
    if (abs(z + 95) < 3.56) continue
    let x = 8
    while (ground(x, z) < 22 && abs(x - 8) < 22) x += s * 0.5
    const foot = ground(x - 2.4 * s, z)
    const height = ground(x + s * 1.35, z) - 0.32 - geology() * 1.96
    if (height - foot > 7.5) crag(x, z, 2.31, 2.1, height, foot - 0.82)
  }
}
// Steep, jointed banks surround the new headwater. Keep a continuous
// sheer face below the shelf and a low apron of spray-darkened talus.
for (const [x, z, w, d, h] of [
  [-0.8, -115.7, 4.2, 3.3, 38.4],
  [-3.36, -113, 3.6, 4.9, 35.2],
  [-0.53, -113, 2.96, 4.19, 25.3],
  [0.59, -111.55, 2.23, 3.45, 18.3],
  [15.69, -116.16, 3.56, 3.25, 37.9],
  [18.72, -115, 4.21, 4.2, 39.26],
  [22.69, -114.52, 4.59, 5.2, 36.6],
  [25.84, -111.6, 3.84, 4, 31.56],
  [18.19, -111.92, 3.4, 4.68, 27.12],
  [21, -111.8, 3.64, 3.3, 29.3],
  [16.43, -111.46, 2.4, 2.9, 15.7],
  [19.68, -109.31, 3.23, 3.11, 18.22],
  [19.91, -114.98, 3.34, 3.67, 30.2],
  [-1.35, -108.99, 2.8, 3.36, 12.2],
  [17.7, -107.92, 2.41, 2.7, 10.5],
  [0.18, -106.33, 1.83, 2.31, 9.04],
  [-75.6, -14.12, 2.68, 2.67, 21.24],
  [-75.73, -11.93, 2.19, 2.66, 20.92],
  [-75.43, -9.83, 2.82, 2.54, 21.42],
  [-75.41, -7.85, 2.65, 2.32, 21.04],
  [-74.06, -10.26, 2.61, 3.26, 19.58],
  [-73.1, -12.41, 2.5, 3.16, 10.26],
])
  span(x, z, w, d, ground(x, z) - 1.5, h, 3, true)
// Three low outcrops staggered down the long slope below the landing pad.
for (const [x, z, w, d, rise] of [
  [59.45, 17.3, 2.84, 2.07, 1.22],
  [76.1, 15.9, 2.23, 1.87, 1.04],
  [89, 19.75, 3.18, 2.54, 1.56],
]) {
  const y = ground(x, z)
  span(x, z, w, d, y - 1.18, y + rise)
}
// Key each surviving prop by its planted position, independent of seed order.
// The jointed cliff faces (style 3) stay part of the terrain.
const propId = (kind, x, z) => `wild-${kind}:${Math.round(x * 100)}:${Math.round(z * 100)}`
const looseRock = (kind) => kind === 0 || kind === 4
for (const { x, y, z, trunk, fir, red, elite, removed } of kept) {
  if (removed) continue
  const name = fir ? (red ? 'Golden fir' : 'Fir') : elite ? (red ? 'Red maple' : 'Maple') : 'Broadleaf tree'
  registerProp(propId('tree', x, z), name, 'Trees', x, y, z, [trunk])
}
for (const [b, kind] of ribs) {
  if (!looseRock(kind)) continue
  const { x, z } = b
  registerProp(
    propId('rock', x, z),
    kind === 4 ? 'Layered boulder' : 'Boulder',
    'Rocks',
    x,
    ground(x, z),
    z,
    [b],
  )
}
// Keep the switchback folds free of projecting ledges. Staggered caps
// there would let the boots recharge between consecutive jumps.
export function highlands(scene, plants) {
  const { face, color, block, random, flush, shell } = atelier(scene, 458)
  function meadow(x, z, size) {
    const y = ground(x, z)
    if (hallDistance(x, z) < 0.1) return
    if (
      y < -3.64 ||
      (x < -101 && abs(z + 33) < 5) ||
      spring(x, z) ||
      hillTrack(x, z) > 0.26 ||
      pierVerge(x, z) < 0.19
    )
      return
    const { low, high } = relief(x, z, 0.165 * size)
    if (high - low < 0.284 * size) plants.tuft(x, min(y - 0.032, low + 0.025), z, size)
  }
  for (const { x, y, z, h, fir, red, elite, sink, removed, trunk } of kept) {
    // Keep the rest of the seeded forest, flowers and ground cover
    // unchanged when omitting the spruce and the old maple.
    if (removed) {
      if (fir) plants.reserveDraws(22, 1, 0, 49)
      else plants.reserveDraws(3785, 959, 1)
    } else {
      markProp(trunk)
      if (fir) plants.fir(x, y - sink, z, h, red)
      else if (elite) plants.tree(x, y - sink, z, h, red, x * 0.07)
      else plants.copse(x, y + 0.14, z, h)
      markProp()
    }
    for (let i = 0; i < 4; i++) {
      const u = x + random() * 1.75 - 0.87,
        t = z + random() * 1.75 - 0.87
      meadow(u, t, 0.82 + random() * 0.9)
    }
  }
  for (const [x, y, z] of grass) {
    const size = 0.63 + random() * 1.27
    meadow(x, z, size)
    if (random() < 0.37) meadow(x + 0.38, z, size * 0.86)
  }
  function stone({ x, z, w, d, h, base }, kind) {
    const c = color(
      [0xb09473, 0x956c52, 0xa28360, 0x9b8770, 0x867967, 0x716e69, 0xaa7855][Math.floor(random() * 7)],
      0.76 + random() * 0.46,
    )
    if (kind >= 3) {
      // Jointed strata taper toward the head of each outcrop. A little
      // differential erosion keeps the regular beds from reading as bricks.
      const n = kind === 3 ? 3 + Math.floor(random() * 4) : 2
      const shape = [
        [0.3, -0.48],
        [0.485, -0.26],
        [0.47, 0.32],
        [0.21, 0.485],
        [-0.31, 0.46],
        [-0.5, 0.19],
        [-0.47, -0.35],
        [-0.2, -0.5],
      ]
      const edge = shape.map(() => random() * 0.53)
      const aspect = tau * random(),
        erosion = 0.5 + 0.5 * random()
      const ring = (y, k, tilt) =>
        shape.map(([dx, dz], j) => {
          const t = min(1, (h - y) / (h - base))
          const lip = 1 + 0.09 * sin(t * 11 + aspect) - 0.17 * edge[j]
          const lean = erosion * t * (1 - t) * 0.35
          return v(
            x + w * (dx * k * lip + lean * cos(aspect)),
            y - tilt * edge[j],
            z + d * (dz * k * lip + lean * sin(aspect)),
          )
        })
      for (let j = 0; j < n; j++) {
        const dh = (h - base) / n,
          y = base + dh * j,
          top = y + dh
        const k = 1.04 + 0.21 * random() - (0.23 * j) / n
        shell(
          [
            ring(y - 0.18, k * 0.91, 0.56),
            ring(y + 0.14, k, 0.46),
            ring(top - 0.2, k, 0.53),
            ring(top, j === n - 1 ? 0.78 : k * 0.96, j === n - 1 ? 0.25 : 0.51),
          ],
          color(c, 0.84 + random() * 0.32),
          0,
          0.2,
        )
      }
      if (z < -106 && x > -8 && x < 27 && h - base > 8) {
        for (let k = 0; k < 6; k++)
          plants.vine(
            x + (random() - 0.5) * w * 0.68,
            h - 0.32 - random() * 0.52,
            z + 0.43 * d,
            1.3 + 5.2 * random(),
          )
      }
      if (x < -64 && z > -35 && h - base > 5 && sin(x * 9 + z * 0.77) > 0.08) {
        for (let k = 0; k < 5; k++) {
          const side = random() - 0.5
          if (z < -2.5)
            plants.vine(x + 0.456 * w, h - 0.34 - random() * 0.28, z + d * 0.52 * side, 1.85 + 3.4 * random())
          else plants.vine(x + w * 0.51 * side, h - 0.32, z + 0.462 * d, 1.26 + 2.85 * random())
        }
      }
      if (random() < 0.61) {
        for (let i = 0; i < 3; i++)
          plants.tuft(
            x + (random() - 0.5) * w * 0.49,
            h - 0.114,
            z + (random() - 0.5) * d * 0.61,
            0.73 + random() * 0.41,
          )
        if (kind === 3 && random() < 0.74)
          for (let i = 0; i < 3; i++)
            plants.vine(x + (random() - 0.5) * 0.72, h - 0.12, z + d * 0.39, 1.4 + random() * 3.7)
      }
      return
    }
    const length = h - base,
      layers = length > 6 ? 5 : length > 3 ? 3 : 2
    for (let i = 0; i < layers; i++) {
      const top = h - (length * i) / layers,
        dh = length / layers + 0.1
      const taper = i ? 1 + random() * 0.23 : 0.88 + random() * 0.13
      block(
        x,
        top - dh * 0.5,
        z,
        w * taper,
        dh,
        d * taper,
        color(c, 0.82 + random() * 0.37),
        0.23 * random() - 0.116,
        min(w, d) * 0.277,
        0.136,
        0,
        0.145,
      )
    }
    if (kind === 1) {
      // Narrow, jointed faces nested against the main rock mass.
      for (let k = 0; k < 4; k++) {
        const a = k * 1.571 + 0.37,
          dy = 0.39 + random() * 0.46
        const u = x + cos(a) * w * 0.42,
          t = z + sin(a) * d * 0.42
        block(
          u,
          base + (length * dy) / 2,
          t,
          w * 0.27,
          length * dy,
          d * 0.24,
          color(c, 0.82 + random() * 0.41),
          0.15,
          0.18,
          0.09,
          0,
          0.09,
        )
      }
    }
    if (h > seaLevel + 0.2 && (kind || random() < 0.55)) {
      block(
        x,
        h - 0.082,
        z,
        w * 0.879,
        0.177,
        d * 0.88,
        color(0x5e6943, 0.81 + random() * 0.35),
        0.034,
        0.4,
        0.036,
        0,
        0.047,
      )
      for (let i = 0; i < 4; i++)
        plants.tuft(
          x + (random() - 0.5) * w * 0.71,
          h - 0.032,
          z + (random() - 0.5) * d * 0.65,
          0.63 + random() * 0.4,
        )
      if (kind) {
        for (let i = 0; i < 4; i++)
          plants.vine(x + (random() - 0.5) * w * 0.46, h, z + d * 0.5, 1.6 + random() * 2.11)
      }
    }
  }
  for (const [b, kind] of ribs) {
    const movable = looseRock(kind)
    if (movable) markProp(b)
    stone(b, kind)
    if (movable) markProp()
  }
  // Pockets of reeds, flowers and pebbles along the irregular shoreline.
  const border = randomStream(4327)
  for (let i = 0; i < 10900; i++) {
    const upper = i >= 1440,
      x = upper ? -70 + border() * 90 : -74 + border() * 20.6
    const z = upper ? -116 + border() * 98 : -22 + border() * 21.85
    if (!upper && hallDistance(x, z) < 0.05) continue
    if (upper && (bankAt(x, z) > 2.38 || bankAt(x, z) < -0.4)) continue
    const y = ground(x, z),
      water = upper ? waterAt(x, z) : pool.y,
      bank = y - water
    if (
      bank < -0.048 ||
      bank > 1.06 ||
      relief(x, z, 0.18).high - y > 0.24 ||
      sin(0.86 * x + 0.57 * z) + cos(1.13 * z - 0.37 * x) + border() * 0.83 < 0.31
    )
      continue
    if (border() > 0.33) {
      plants.tuft(x, y - 0.07, z, 0.64 + border() * 1.71)
      if (i % 3 === 1) plants.tuft(x + 0.18, ground(x + 0.18, z) - 0.064, z, 1.2)
    } else {
      const size = 0.07 + border() ** 3 * 0.37
      block(
        x,
        y - 0.041,
        z,
        1.48 * size,
        size,
        size * 1.21,
        color(0x968069, 0.64 + 0.53 * border()),
        tau * border(),
        0.29 * size,
        0.11 * size,
        0,
        0.042,
      )
    }
  }
  flush('Highland stone', true)
  // Small groups of scree and understory plants define the edge of the tread.
  const scatter = randomStream(12789)
  for (let i = 0; i < 2700; i++) {
    const x = scatter() * 183 - 85,
      z = -46 - scatter() * 62
    const d = trailSample(x, z).distance
    if (d < 1.54 || d > 3.44 || reserve(x, z)) continue
    const y = ground(x, z)
    if (abs(y - ground(x + 0.21, z)) > 0.24 || y < 6) continue
    for (let j = 0; j < 4; j++) {
      const u = x + scatter() * 0.75 - 0.38,
        t = z + scatter() * 0.75 - 0.38,
        dy = ground(u, t)
      if (abs(dy - y) > 0.51) continue
      if (scatter() > 0.38) meadow(u, t, 0.54 + scatter() * 1.14)
      else {
        const a = 0.049 + scatter() ** 2 * 0.25
        if (dy - relief(u, t, a * 0.78).low > a * 0.47) continue
        block(
          u,
          dy - 0.022,
          t,
          1.62 * a,
          0.94 * a,
          a,
          color(0xae8760, 0.69 + scatter() * 0.59),
          scatter() * tau,
          0.061,
          0.015,
          0,
          0.012,
        )
      }
    }
  }
  flush('Pass verge', false)
}
