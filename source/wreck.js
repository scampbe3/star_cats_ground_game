import { props, registerProp, markProp } from './placements.js'
import * as T from 'three'
import { docks, dockBoxes } from './docks.js'
import { atelier, v, tau, mineral } from './masonry.js'

// Split at the cargo hold. Leave a clear route between the two torn bulkheads,
// and retain a walkable section of the port docking wing. Y relative to the sand.
const sand = -4.5
const hullShapes = [
  [1.63, 5.95, 35.85, 40.17, 4.76],
  [-0.1, 1.68, 35.98, 40.03, 3.91],
  [5.93, 8.14, 35.81, 40.19, 4.02],
  [8.1, 10, 36.04, 39.96, 2.4],
  [9.97, 12.02, 36.41, 39.59, 1.93],
  [11.99, 13.1, 36.82, 39.18, 1.24],
  [1.31, 4.64, 35.44, 36.1, 2.51],
  [1.31, 4.64, 39.8, 40.52, 2.51],
  [-10.44, -3.23, 35.63, 41.06, 3.69],
  [-10.44, -3.23, 36.61, 40.02, 4.02, 2],
  [-10.44, -3.23, 37.38, 39.35, 4.35, 2],
  [-14.78, -10.4, 36.08, 40.52, 4.27, 3],
  [-16.36, -14.74, 36.03, 40.38, 4.1, 3],
  [-18.18, -16.31, 36.64, 40.06, 3.99],
  [-9.39, -4.43, 33.32, 35.65, 1.12, 1],
  [-8.8, -5.35, 41.06, 42.33, 1.16, 1],
  [5.31, 8.41, 33.52, 35.83, 1.44, 1],
  [-21.03, -19.15, 34.58, 35.91, 1.44, 1],
].map(([x1, x2, z1, z2, height, access]) => ({
  x: (x1 + x2) / 2,
  z: (z1 + z2) / 2,
  w: x2 - x1,
  d: z2 - z1,
  base: sand,
  h: sand + height,
  noClimb: false,
  salvage: access === 1,
  step: access === 2,
  bridge: access === 3,
}))

// Contact profile of the curved pressure hull and its ribbed radiator.
// Short, contiguous samples let the existing foot and camera interpolation
// follow the skin in either direction. No geometry is added to the deck.
const spine = [
  [-17.42, 3.99],
  [-16.16, 4.16],
  [-15.3, 4.41],
  [-14.45, 4.67],
  [-12.94, 5.11],
  [-7.6, 4.6],
  [-6.98, 4.35],
  [-6.54, 4.35],
  [-5.98, 4.15],
]
const supports = []
for (let j = 1; j < spine.length; j++) {
  const [x0, y0] = spine[j - 1],
    [x1, y1] = spine[j]
  const n = Math.ceil((x1 - x0) / 0.24),
    w = (x1 - x0) / n
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * w,
      h = y0 + ((y1 - y0) * (i + 0.5)) / n
    // The shoulder on either side sits just below the raised centre.
    const add = (d, top) =>
      supports.push({ x, z: 38.35, w, d, base: sand + 3.68, h: sand + top, step: true, spine: true })
    add(1.72, h)
    add(2.59, Math.max(3.99, h - 0.13))
  }
}
// Prefer the longitudinal surface over the transverse boarding treads
// where they meet, so the visual gait samples along the incline.
hullShapes.unshift(...supports)
// Both nacelles share their axes with the central turbine. Follow the
// taper of the cowlings so the old sideways engine leaves no contact wall.
const nacelles = [1, -1].map((side) => ({ side, x: -17.44, y: 1.57, z: 38.35 + 3.12 * side, r: 1.23 }))
for (const { x, z, side } of nacelles) {
  for (const [a, b, d, t] of [
    [x, -15.04, 2.56, 2.88],
    [-15.04, -11.54, 2.86, 3.06],
    [-11.54, -9.4, 2.16, 2.69],
    ...(side > 0 ? [[-9.4, -8.34, 1.35, 2.02]] : []),
  ]) {
    hullShapes.push({
      x: (a + b) * 0.5,
      z,
      w: b - a,
      d,
      h: sand + t,
      base: sand,
      noClimb: false,
      nacelle: true,
    })
  }
}

// The torn cargo bay retains two separate load-bearing ties. The daylight
// between and beneath them is open. Each shape doubles as its own collider.
const ties = []
for (const z of [36.76, 39.52]) {
  const tie = (x, y, w, h, d, grip = false) => {
    const b = {
      x,
      z,
      w,
      d,
      base: sand + y - h / 2,
      h: sand + y + h / 2,
      bridge: true,
      cargoTie: true,
      noClimb: !grip,
      fixedGrip: grip,
    }
    hullShapes.push(b)
    return b
  }
  const flange = tie(-1.62, 3.36, 3.53, 0.08, 0.83, true)
  const web = tie(-1.62, 3.24, 3.53, 0.16, 0.29)
  const lamp = tie(-1.62, 3.14, 1.44, 0.048, 0.19)
  const struts = []
  for (const x of [-3.19, -0.06]) {
    const s = x < -2 ? 1 : -1
    struts.push([x, x + s * 0.84])
    // Small overlapping sections approximate the diagonal knee braces.
    for (let k = 0; k < 6; k++) {
      const f = (k + 0.5) / 6
      tie(x + s * 0.84 * f, 2.34 + 0.89 * f, 0.18, 0.296, 0.21)
    }
  }
  ties.push({ flange, web, lamp, struts })
}
// Swept stabilizers have open space both between and behind them. Trace
// each single blade with short horizontal slices, reserving a solid grip
// only at the actual tip. Heights and contours are shared with the skin.
const blades = [
  {
    side: -1,
    inner: 36.74,
    tip: 8.48,
    lip: [-18.76, -17.06],
    edge: [
      [-15.42, 3.85],
      [-11.28, 4],
      [-17.09, 8.48],
      [-18.84, 8.48],
      [-18.54, 7.37],
    ],
  },
  {
    side: 1,
    inner: 39.74,
    tip: 7.18,
    lip: [-16.53, -13.84],
    edge: [
      [-15.42, 3.82],
      [-10.36, 4],
      [-13.81, 7.18],
      [-16.71, 7.18],
    ],
  },
]
function outer(s, y) {
  return 38.35 + s * (1.02 + 0.211 * (y - 3))
}
for (const { side, inner, tip, lip, edge } of blades) {
  const band = (left, right, base, h, noClimb) => {
    const outside = outer(side, (base + h) * 0.5) + side * 0.33
    hullShapes.push({
      x: (left + right) / 2,
      w: right - left,
      z: (inner + outside) / 2,
      d: Math.abs(outside - inner),
      base: sand + base,
      h: sand + h,
      noClimb,
      stabilizer: true,
    })
  }
  // A continuous lip along the top supports the entire mantle animation.
  const shoulder = tip - 1.26
  band(lip[0], lip[1], shoulder, tip, false)
  const n = Math.ceil((tip - 4.18) / 0.27)
  for (let i = 0; i < n; i++) {
    const a = 4.18 + ((tip - 4.18) * i) / n,
      b = 4.18 + ((tip - 4.18) * (i + 1)) / n,
      y = (a + b) * 0.5
    const ends = []
    for (let j = 0; j < edge.length; j++) {
      const [x1, y1] = edge[j],
        [x2, y2] = edge[(j + 1) % edge.length]
      if (y1 < y !== y2 < y) ends.push(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1))
    }
    const left = Math.min(...ends),
      right = Math.max(...ends)
    if (a < shoulder) band(left, right, a, Math.min(b, shoulder), true)
    if (b > shoulder && right > lip[1] + 0.05) band(lip[1], right, Math.max(a, shoulder), b, true)
  }
}
// The cutter, climb surfaces and turbulent wake share a local origin.
const seaward = 5
export const wreckBoxes = [...hullShapes.map((b) => ({ ...b, z: b.z + seaward })), ...dockBoxes]

registerProp(
  'wreck',
  'Wreck 36 · Broken ship',
  'Structures',
  -3,
  sand,
  38.35 + seaward,
  wreckBoxes.slice(0, hullShapes.length),
)
export function wreck(scene, plants) {
  const { sin, cos, PI } = Math
  const first = scene.children.length
  const { face, pipe, beam, block, flush, color, random: r } = atelier(scene, 36005)
  const black = 0x131e26,
    coal = 0x242d35,
    steel = 0x4c5b5d,
    lead = 0x758580,
    salt = 0xdfd4b9
  const red = 0xc84e2c,
    amber = 0xe78736,
    oxide = 0x98422b,
    brass = 0xba8853,
    glass = 0x14556b
  const X = v(1, 0, 0),
    Y = v(0, 1, 0)
  const zaxis = (s) => v(0, 0, s)
  const wire = (controls, rad, c) => {
    const path = new T.CatmullRomCurve3(controls.map((p) => v(...p))).getPoints(11)
    for (let i = 1; i < path.length; i++) pipe(path[i - 1], path[i], rad, c, 1, 5)
  }
  // Flush panels adapt to the taper and lean of the underlying armour.
  const plate = (outline, at, depth, tint, inside = at) => {
    const pts = outline.map(([x, y]) => new T.Vector2(x, y))
    const front = outline.map(([x, y]) => v(x, y, at(y, x) + depth))
    const back = outline.map(([x, y]) => v(x, y, inside(y, x)))
    const normal = zaxis(Math.sign(depth))
    for (const ids of T.ShapeUtils.triangulateShape(pts, [])) {
      face(
        ids.map((i) => front[i]),
        tint,
        1,
        null,
        normal,
      )
      face(
        ids.map((i) => back[i]),
        tint,
        1,
        null,
        zaxis(-Math.sign(depth)),
      )
    }
    const clockwise = T.ShapeUtils.isClockWise(pts)
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length,
        a = front[i],
        b = front[j]
      const n = v(b.y - a.y, a.x - b.x, 0).multiplyScalar(clockwise ? -1 : 1)
      face([a, b, back[j], back[i]], color(tint, 0.81), 1, null, n)
    }
  }
  // Octagonal cross sections run along the axis of the hull.
  const hull = (stations, c, zc = 38, variation = 0.08) => {
    const rows = stations.map(([x, y, h, w, cut = 0.32, dz = 0]) => {
      const b = (1 - cut) * w,
        e = (1 - cut) * h
      return [
        [h, -b],
        [h, b],
        [e, w],
        [-e, w],
        [-h, b],
        [-h, -b],
        [-e, -w],
        [e, -w],
      ].map(([u, t]) => v(x, y + u, zc + t + dz))
    })
    for (let a = 1; a < rows.length; a++) {
      const l = rows[a - 1],
        q = rows[a]
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8
        const expected = v(0, cos((i * PI) / 4), sin((i * PI) / 4))
        const col = Array.isArray(c) ? c[i] : c
        face([l[i], l[j], q[j], q[i]], color(col, 1 + (r() - 0.5) * variation), 1, null, expected)
      }
    }
    face(rows[0], color(Array.isArray(c) ? c[2] : c, 0.7), 1, null, v(-1, 0, 0))
    face(rows.at(-1), Array.isArray(c) ? c[2] : c, 1, null, X)
  }
  const body = [steel, lead, steel, black, black, black, steel, lead]
  const casing = [salt, red, red, coal, black, coal, red, red]
  // The prow bit into the sand. A low pair of skids, a visor and the cream
  // roof all tilt towards the water. Split the skin to expose the lower keel.
  hull(
    [
      [0.63, 1.46, 1.94, 1.9],
      [4.45, 1.4, 1.95, 2.02],
      [7.7, 1.1, 1.43, 1.79],
      [10.23, 0.79, 1.08, 1.39],
      [12.37, 0.53, 0.67, 0.95],
    ],
    body,
  )
  hull(
    [
      [0.83, 3.1, 1.05, 1.78],
      [3.26, 3.3, 1.26, 1.88],
      [5.87, 3.28, 1.17, 1.8],
      [8.35, 2.41, 0.53, 1.35],
    ],
    casing,
  )
  hull(
    [
      [1.44, 4.12, 0.15, 1.32],
      [3.14, 4.61, 0.22, 1.52],
      [5.86, 4.53, 0.21, 1.51],
      [6.76, 4.18, 0.13, 1.08],
    ],
    salt,
  )
  hull(
    [
      [7.4, 2.03, 0.57, 1.77],
      [8.8, 1.77, 0.56, 1.7],
      [11.24, 1.29, 0.37, 1.15],
      [12.35, 0.93, 0.19, 0.74],
    ],
    steel,
  )
  hull(
    [
      [7.96, 2.33, 0.28, 1.63],
      [9.42, 1.96, 0.35, 1.44],
      [10.72, 1.66, 0.23, 1.08],
    ],
    salt,
  )
  hull(
    [
      [7.28, 2.75, 0.2, 1.53],
      [8.16, 2.33, 0.26, 1.6],
      [9.07, 2.22, 0.24, 1.4],
    ],
    lead,
  )
  hull(
    [
      [1.28, 4.33, 0.23, 1.01],
      [2.72, 4.79, 0.25, 0.79],
      [3.45, 4.86, 0.21, 0.74],
      [4, 4.72, 0.11, 0.48],
    ],
    red,
  )
  hull(
    [
      [1.3, 4.31, 0.17, 0.7],
      [2.1, 4.98, 0.27, 0.46],
      [2.74, 4.98, 0.24, 0.46],
      [3.12, 4.83, 0.13, 0.45],
    ],
    coal,
  )
  block(2.35, 5.22, 38, 0.87, 0.23, 0.92, salt, 0, 0.08, 0.04, 1)
  for (const [x, h] of [
    [2.12, 1.01],
    [2.43, 0.76],
    [2.68, 0.43],
  ]) {
    pipe(v(x, 5.17, 38), v(x - h * 0.15, 5.17 + h, 38), 0.041, steel, 1, 7, 0.022)
  }
  for (const s of [-1, 1]) {
    const side = (w) => 38 + s * w
    // Paired landing skids and a thin line of exposed shock absorbers.
    hull(
      [
        [3.55, 1.29, 0.68, 0.39, 0.42, -0.14 * s],
        [7.4, 1.07, 0.63, 0.44],
        [9.65, 0.72, 0.74, 0.31, 0.35, -0.21 * s],
        [12.8, 0.53, 0.37, 0.2, 0.29, -0.82 * s],
        [13.24, 0.48, 0.29, 0.13, 0.25, -0.94 * s],
      ],
      coal,
      side(1.79),
    )
    hull(
      [
        [4.46, 1.97, 0.56, 0.41],
        [7.83, 1.67, 0.55, 0.39, 0.33, -0.04 * s],
        [9.53, 1.39, 0.44, 0.32, 0.25, -0.26 * s],
      ],
      red,
      side(1.82),
    )
    hull(
      [
        [9.6, 1.37, 0.43, 0.32, 0.3, -0.26 * s],
        [10.17, 1.25, 0.4, 0.32, 0.32, -0.36 * s],
      ],
      amber,
      side(1.82),
    )
    hull(
      [
        [10.22, 1.22, 0.39, 0.31, 0.32, -0.36 * s],
        [12.33, 0.87, 0.27, 0.24, 0.27, -0.74 * s],
        [13.17, 0.71, 0.21, 0.19, 0.21, -0.98 * s],
      ],
      salt,
      side(1.82),
    )
    pipe(v(7.31, 0.97, side(2.11)), v(11.83, 0.49, side(1.36)), 0.104, lead, 1, 10)
    for (let i = 0; i < 4; i++) {
      const x = 5.72 + i * 0.49
      plate(
        [
          [x, 1.72],
          [x + 0.26, 1.69],
          [x + 0.55, 2.16],
          [x + 0.31, 2.2],
        ],
        () => side(2.181 - i * 0.006),
        s * 0.056,
        coal,
      )
    }
    // A pillowed ceramic flank has chipped away from a dark base layer.
    const base = () => side(1.92)
    plate(
      [
        [1.29, 0.42],
        [3.94, 0.44],
        [5.2, 1.27],
        [4.45, 2.5],
        [1.1, 2.74],
      ],
      base,
      s * 0.38,
      black,
    )
    plate(
      [
        [1.32, 0.76],
        [2.56, 0.82],
        [2.74, 1.59],
        [2.61, 2.52],
        [1.26, 2.54],
        [1.1, 2.05],
        [1.46, 1.94],
        [1.33, 1.75],
        [1.62, 1.17],
      ],
      () => side(2.25),
      s * 0.24,
      red,
    )
    plate(
      [
        [2.62, 0.8],
        [4.01, 0.85],
        [4.83, 1.35],
        [4.22, 2.4],
        [2.7, 2.51],
        [2.8, 1.56],
      ],
      () => side(2.23),
      s * 0.28,
      salt,
    )
    plate(
      [
        [3.01, 1.55],
        [4.63, 1.41],
        [4.13, 2.24],
        [2.97, 2.31],
      ],
      () => side(2.508),
      s * 0.021,
      coal,
    )
    for (let i = 0; i < 6; i++)
      beam(
        v(3.09 + 0.194 * i, 1.61 - 0.014 * i, side(2.55)),
        v(3.21 + 0.194 * i, 2.23 - 0.016 * i, side(2.55)),
        0.09,
        0.068,
        lead,
      )
    for (const z of [side(2.39), side(2.52)]) beam(v(1.21, 0.72, z), v(4.7, 0.8, z), 0.13, 0.11, steel)
    // Glazing runs from a narrow rear slit to the wide, raked front panes.
    const at = (y, x) => side(2.021 - 0.15 * (y - 3) - 0.18 * Math.max(x - 5.8, 0))
    const windows = [
      [
        [2.08, 3.12],
        [3.26, 3.16],
        [3.13, 4.03],
        [2.28, 3.86],
      ],
      [
        [3.42, 3.12],
        [4.53, 3.1],
        [4.65, 4.23],
        [3.33, 4.08],
      ],
      [
        [4.69, 3.1],
        [5.98, 3.03],
        [5.76, 4.18],
        [4.79, 4.23],
      ],
      [
        [6.15, 3.01],
        [7.94, 2.83],
        [6.48, 3.98],
        [5.94, 4.17],
      ],
    ]
    const top = [
      [1.64, 2.94],
      [7.82, 2.54],
      [8.46, 2.78],
      [6.72, 4.17],
      [5.68, 4.43],
      [3.43, 4.32],
      [2.06, 4.01],
    ]
    plate(top, (y, x) => at(y, x) - s * 0.18, s * 0.27, black)
    for (let i = 0; i < windows.length; i++) {
      const poly = windows[i],
        pane = poly.map(([x, y]) => v(x, y, at(y, x) + s * 0.128))
      face(pane, i === 0 && s < 0 ? coal : glass, 1, [0.44, 0.5, 1.53, 1.92], zaxis(s))
      const ends = pane.map((p, i) =>
        p
          .clone()
          .lerp(pane[i < 2 ? 3 - i : i], 0.854)
          .addScaledVector(zaxis(s), 0.006),
      )
      face(ends, 0x6493a1, 1, [0.63, 0.63, 1, 1], zaxis(s))
      for (let k = 0; k < 4; k++) beam(pane[k], pane[(k + 1) % 4], 0.067, 0.076, steel)
    }
    beam(v(2.48, 4.19, side(1.82)), v(5.9, 4.42, side(1.84)), 0.18, 0.135, salt)
    beam(v(5.87, 4.41, side(1.82)), v(8.38, 2.85, side(1.45)), 0.155, 0.131, salt)
    beam(v(2.06, 2.83, side(2.06)), v(7.96, 2.48, side(1.92)), 0.19, 0.16, salt)
    // Shattered outer pane and side cabin vents.
    if (s < 0)
      for (let j = 0; j < 6; j++) {
        const a = (tau * j) / 6,
          x = 2.62 + 0.21 * cos(a),
          y = 3.52 + 0.22 * sin(a)
        beam(v(2.62, 3.52, at(3.52, 2.62) - 0.16), v(x, y, at(y, x) - 0.17), 0.018, 0.02, steel)
        beam(
          v(x, y, at(y, x) - 0.17),
          v(x + 0.18 * cos(a + 0.46), y + 0.16 * sin(a + 0.46), at(y + 0.16 * sin(a + 0.46), x) - 0.17),
          0.01,
          0.011,
          lead,
        )
      }
    for (let i = 0; i < 5; i++)
      beam(v(1.16 + 0.14 * i, 3.14, side(1.927)), v(1.17 + 0.14 * i, 3.74, side(1.86)), 0.067, 0.136, coal)
  }
  // Bridge windshield and a row of narrow sun visors.
  for (const s of [-1, 1]) {
    const front = [
      v(8.52, 2.91, 38 + s * 0.08),
      v(8.52, 2.91, 38 + s * 1.32),
      v(6.83, 4.33, 38 + s * 1.42),
      v(6.83, 4.33, 38 + s * 0.08),
    ]
    face(front, glass, 1, [0.45, 0.42, 1.52, 1.71], X)
    for (let i = 0; i < 4; i++) beam(front[i], front[(i + 1) % 4], 0.13, 0.16, coal)
    beam(v(8.44, 2.82, 38 + s * 1.58), v(6.76, 4.24, 38 + s * 1.57), 0.26, 0.21, lead)
    beam(v(8.32, 2.81, 38 + s * 1.39), v(8.29, 2.85, 38 + s * 1.85), 0.22, 0.31, steel)
  }
  beam(v(8.49, 2.76, 36.34), v(8.49, 2.76, 39.66), 0.29, 0.23, salt)
  beam(v(6.72, 4.48, 36.55), v(6.72, 4.48, 39.45), 0.28, 0.17, salt)
  // Aft pressure hull sits higher on its broken engines. Each sponson has its
  // own ribs and repair plates. The port turbine has lost several blades.
  hull(
    [
      [-16.71, 2, 1.61, 1.74],
      [-13.75, 2.1, 2.17, 2.07],
      [-10.7, 1.94, 2.23, 2.2],
      [-6.83, 1.74, 2.16, 2.38],
      [-3.93, 1.54, 2.29, 2.14],
    ],
    body,
    38.35,
  )
  hull(
    [
      [-16.16, 3.1, 1.06, 1.59],
      [-13.82, 3.4, 1.31, 1.91],
      [-10.33, 3.21, 1.17, 2.03],
      [-6.31, 3.01, 0.98, 2.23],
      [-4.6, 3.11, 0.61, 2.11],
    ],
    casing,
    38.35,
  )
  hull(
    [
      [-15.3, 4.04, 0.36, 1.16],
      [-12.92, 4.49, 0.49, 1.13],
      [-9.82, 4.33, 0.38, 1.19],
      [-6.54, 3.97, 0.29, 1.21],
    ],
    steel,
    38.35,
  )
  for (let i = 0; i < 10; i++) {
    const x = -12.94 + i * 0.62,
      y = 5.02 - i * 0.058
    block(x, y, 38.35, 0.39, 0.23, 1.69, i % 3 ? lead : coal, 0, 0.093, 0.032, 1)
  }
  for (const s of [-1, 1]) {
    const side = (w) => 38.35 + s * w
    const shoulder = (y, x) => side(2.07 + 0.05 * (x + 14) - 0.073 * (y - 2))
    plate(
      [
        [-14.7, 2.57],
        [-6.86, 2.1],
        [-5.6, 3.22],
        [-6.48, 3.85],
        [-13.75, 4.36],
        [-14.81, 4],
      ],
      shoulder,
      s * 0.12,
      coal,
    )
    for (let j = 0; j < 4; j++) {
      const l = -14.55 + j * 1.91,
        y = 4.09 - j * 0.136
      const t = (y, x) => shoulder(y, x) + s * 0.11
      plate(
        [
          [l, y - 1.22],
          [l + 1.67, y - 1.3],
          [l + 2.11, y - 0.58],
          [l + 1.76, y - 0.13],
          [l + 0.36, y],
        ],
        t,
        0.155 * s,
        j === 2 ? lead : salt,
      )
      const f = (y, x) => t(y, x) + s * 0.156
      plate(
        [
          [l + 0.07, y - 1.21],
          [l + 1.63, y - 1.28],
          [l + 1.89, y - 0.88],
          [l + 0.15, y - 0.77],
        ],
        f,
        0.012 * s,
        red,
      )
      for (let i = 0; i < 4; i++) {
        const x = l + 0.44 + 0.31 * i
        plate(
          [
            [x, y - 0.67],
            [x + 0.16, y - 0.68],
            [x + 0.33, y - 0.31],
            [x + 0.15, y - 0.3],
          ],
          f,
          0.025 * s,
          steel,
        )
      }
    }
    const z = side(2.39)
    for (let i = 0; i < 8; i++) {
      const x = -10.24 + i * 0.764
      block(x, 1.82, z, 0.641, 1.27, 0.44, coal, 0, 0.094, 0.075, 1)
      block(x, 1.92, z + s * 0.241, 0.471, 0.92, 0.081, i % 3 === 2 ? oxide : steel, 0, 0.03, 0.03, 1)
      for (let j = 0; j < 4; j++) block(x, 1.58 + 0.2 * j, z + s * 0.282, 0.37, 0.08, 0.1, black, 0, 0, 0, 1)
    }
    for (const y of [1.19, 2.51])
      pipe(v(-10.77, y + 0.21, z + s * 0.35), v(-4.2, y, z + s * 0.32), 0.086, lead, 1, 8)
    // Roots flare outward as on the patrols above the basin. One tip has
    // sheared off and the rudder linkage is visible below it.
    const blade = blades.find((b) => b.side === s),
      fin = (y) => outer(s, y)
    const inside = (y) => (s > 0 ? Math.min(blade.inner, fin(y)) : Math.max(blade.inner, fin(y)))
    plate(blade.edge, fin, s * 0.27, steel, inside)
    // Exposed spars run along the inner face of the existing vane.
    const [a, b] = blade.lip,
      rim = blade.inner - s * 0.014
    for (let j = 0; j < 3; j++) {
      const y = blade.tip - 0.16 - j * 0.125
      beam(v(a + 0.21, y, rim), v(b - 0.07, y, rim), 0.034, 0.064, j === 1 ? lead : coal)
    }
    const coat = (y, x) => fin(y, x) + s * 0.27
    if (s < 0) {
      plate(
        [
          [-18.68, 8.26],
          [-17.12, 8.42],
          [-11.67, 4.13],
          [-14.82, 4.05],
          [-15.63, 5.06],
          [-16.78, 5.8],
        ],
        coat,
        s * 0.08,
        red,
      )
      plate(
        [
          [-16.78, 5.8],
          [-15.63, 5.06],
          [-14.82, 4.05],
          [-11.69, 4.14],
          [-13.11, 5.25],
          [-16.39, 6.42],
        ],
        (y, x) => coat(y, x) - 0.087,
        -0.036,
        salt,
      )
      plate(
        [
          [-17.93, 7.31],
          [-17.56, 6.82],
          [-15.2, 7],
          [-15.82, 7.49],
        ],
        (y, x) => coat(y, x) - 0.09,
        -0.034,
        amber,
      )
      beam(v(-15.72, 4.6, coat(4.6) - 0.16), v(-18.56, 8.04, coat(8.04) - 0.16), 0.11, 0.18, lead)
      beam(v(-15.97, 4.81, coat(4.81) - 0.17), v(-16.93, 6.02, coat(6.02) - 0.17), 0.27, 0.29, coal)
    } else {
      plate(
        [
          [-15.43, 4.21],
          [-11.03, 4.21],
          [-13.86, 6.94],
          [-16.19, 6.69],
        ],
        coat,
        0.08,
        red,
      )
      for (let i = 0; i < 5; i++) {
        const x = -16.3 + i * 0.52
        beam(
          v(x, 6.86, fin(6.86) + 0.22),
          v(x - 0.3, 7.16 + r() * 0.18, fin(7.18) + 0.34),
          0.072,
          0.097,
          coal,
        )
      }
    }
    plate(
      [
        [-16.79, 3.58],
        [-8.92, 3.82],
        [-10.54, 4.62],
        [-15.03, 4.73],
      ],
      coat,
      s * 0.15,
      lead,
    )
    // Short heat radiators running into each nozzle throat.
    for (let i = 0; i < 8; i++) {
      const x = -16.63 + i * 0.29
      block(x, 2.02, side(1.46), 0.16, 2.11, 0.7, i % 2 ? steel : coal, 0, 0.05, 0.026, 1)
    }
  }
  // Axial turbine. The bright cowling and chipped blades surround a deep,
  // dark well. Canted radial flaps make the nozzle readable from the beach.
  function drive(origin, axis, radius, fractured = false) {
    const u = axis.clone().normalize(),
      b = Y.clone().cross(u).normalize(),
      t = u.clone().cross(b)
    const p = (depth, rr = 0, a = 0) =>
      origin
        .clone()
        .addScaledVector(u, radius * depth)
        .addScaledVector(b, radius * rr * cos(a))
        .addScaledVector(t, radius * rr * sin(a))
    function band(x0, r0, x1, r1, c, n = 24) {
      for (let i = 0; i < n; i++) {
        const a = (i * tau) / n,
          q = ((i + 1) * tau) / n
        face([p(x0, r0, a), p(x0, r0, q), p(x1, r1, q), p(x1, r1, a)], color(c, 0.86 + 0.23 * r()), 1)
      }
    }
    // Rings ordered from the buried end, over the lip, and down the throat.
    const loops = [
      [-2.37, 0.03, coal],
      [-2.37, 0.86, steel],
      [-1.78, 0.91, red],
      [-1.69, 1.03, red],
      [-1.14, 1.07, coal],
      [-1.13, 0.98, steel],
      [-0.83, 0.98, red],
      [-0.81, 1.05, red],
      [-0.6, 1.05, coal],
      [-0.59, 1, steel],
      [-0.28, 1.02, salt],
      [-0.24, 1.08, salt],
      [-0.07, 1.06, lead],
      [0, 0.99, steel],
      [0, 0.85, coal],
      [-0.21, 0.81, black],
      [-0.67, 0.76, black],
      [-0.68, 0.01, black],
    ]
    for (let j = 1; j < loops.length; j++) {
      const [x0, r0, c] = loops[j - 1],
        [x1, r1] = loops[j]
      band(x0, r0, x1, r1, c)
    }
    for (let i = 0; i < 20; i++) {
      const a = (i * tau) / 20,
        l = a - 0.113,
        h = a + 0.113
      if (!fractured || i % 7 > 1) {
        face(
          [p(-0.6, 0.16, l), p(-0.42, 0.75, l + 0.28), p(-0.34, 0.75, h + 0.28), p(-0.28, 0.16, h)],
          i % 2 ? steel : lead,
          1,
          [0.39, 0.72, 0.83, 0.54],
          u,
        )
        beam(p(-0.46, 0.33, a + 0.06), p(-0.4, 0.76, a + 0.27), 0.041, 0.038, steel)
      }
      const start = r() * 0.28 - 1.61,
        end = fractured && i % 4 === 1 ? -0.41 - r() * 0.38 : -0.25
      beam(p(start, 1.053, a), p(end, 1.047, a), 0.091, 0.106, i % 4 ? coal : steel)
      if (fractured && i % 8 === 0) beam(p(-0.8, 1.038, a), p(0.113, 1.071, a + 0.12), 0.27, 0.078, oxide)
      else if (i % 3) beam(p(-0.72, 1.071, a), p(-0.31, 1.044, a), 0.18, 0.078, steel)
    }
    pipe(p(-0.72), p(-0.25), 0.31 * radius, steel, 1, 18, 0.26 * radius)
    pipe(p(-0.26), p(-0.11), 0.26 * radius, black, 1, 18, 0.22 * radius)
    pipe(p(-0.11), p(-0.09), 0.126 * radius, brass, 1, 14)
  }
  const aft = v(-1, 0.055, 0)
  drive(v(-18.08, 2.14, 38.35), aft, 1.76)
  for (const { x, y, z, r, side: s } of nacelles) {
    drive(v(x, y, z), aft, r, s < 0)
    hull(
      [
        [-16.32, 1.39, 0.92, 1.07],
        [-13.45, 1.78, 1.31, 1.27],
        [-10.97, 1.61, 1.18, 1.19],
        [s < 0 ? -9.41 : -8.18, 1.2, 0.51, 0.65],
      ],
      body,
      z,
    )
    for (let i = 0; i < 8; i++) {
      const q = -14.53 + 0.49 * i,
        top = 3.12 + (q + 13.45) * (q < -13.45 ? 0.27 : -0.12)
      beam(v(q, top, z + s * 0.81), v(q + 0.19, top - 0.46, z + s * 1.3), 0.33, 0.113, i % 4 ? lead : red)
    }
  }
  for (let i = 0; i < 4; i++) {
    wire(
      [
        [-13.2 + i * 0.32, 2.21, 35.98],
        [-12.51 + i * 0.3, 3.72, 35.71],
        [-11.91 + i * 0.3, 3.94 + r() * 0.4, 36.13],
        [-10.33 + i * 0.31, 3.14, 36.56],
      ],
      0.035 + r() * 0.045,
      i % 2 ? black : brass,
    )
  }
  // Fracture faces: the pressurised inner vessel, sheared circular ribs,
  // twisted sheets and hanging looms stay on either side of the passage.
  for (const s of [-1, 1]) {
    const x = s < 0 ? 0.67 : -3.97,
      z = s < 0 ? 38 : 38.35,
      h = s < 0 ? 1.89 : 1.71
    const p = (w, d = 0, a = 0) => v(x + s * w, h + sin(a) * d, z + cos(a) * d)
    pipe(p(-0.39), p(0.16), 1.92, coal, 1, 20, 2)
    pipe(p(0.17), p(0.21), 1.81, steel, 1, 20)
    pipe(p(0.22), p(0.23), 1.65, black, 1, 20)
    pipe(p(0.24), p(0.42), 0.77, coal, 1, 16)
    pipe(p(0.425), p(0.45), 0.56, oxide, 1, 16)
    pipe(p(0.46), p(0.48), 0.4, black, 1, 16)
    for (let i = 0; i < 25; i++) {
      const a = (i * tau) / 25,
        rise = 0.21 + r() * 0.63
      const c = [lead, steel, oxide, coal, salt][Math.floor(r() * 5)]
      beam(p(0.22, 1.74, a), p(0.46, 0.77, a), 0.18, 0.14, r() > 0.4 ? steel : coal)
      beam(p(-0.74, 1.91, a), p(rise, 1.87 + r() * 0.19, a + 0.053), 0.13, 0.15, c)
      if (i < 14) {
        const up = p(rise + 0.18, 1.86 + r() * 0.32, a + 0.082)
        face([p(-0.55, 2.12, a - 0.085), p(-0.51, 2.12, a + 0.11), up], c, 1)
        face([p(-0.55, 2.12, a - 0.085), up, p(-0.51, 2.12, a + 0.11)], steel, 1)
      }
    }
    for (let j = 0; j < 5; j++) {
      const d = z - 2 + j * 0.91,
        len = 0.87 + r() * 2.21
      wire(
        [
          [x, 3.37, d],
          [x + s * 0.43, 3.38, d],
          [x + s * 0.82, 3.12, d + 0.17],
          [x + s * 0.6, 3.13 - len * 0.7, d + 0.28],
          [x + s * 0.69, 3.15 - len, d - 0.07],
        ],
        0.031 + 0.02 * r(),
        j === 2 ? oxide : coal,
      )
    }
  }
  // The ruptured loom was caught by the shoreward tie.
  wire(
    [
      [-5.12, 3.67, 37.78],
      [-3.36, 3.18, 37.06],
      [-1.36, 3.03, 37.02],
      [0.17, 3.17, 37.08],
      [1.31, 3.34, 37.81],
    ],
    0.046,
    black,
  )
  for (const b of hullShapes.filter((b) => b.salvage)) {
    const { x, z, w, d } = b,
      h = b.h - sand
    const damaged = x > 0 || x < -15
    block(x, h * 0.49 - 0.12, z, w, h + 0.22, d, coal, 0, 0.21, 0.041, 1)
    block(x, h - 0.38, z, w + 0.082, 0.15, d + 0.077, damaged ? red : lead, 0, 0.14, 0.032, 1)
    const n = Math.floor(w / 0.93)
    for (let i = 0; i < n; i++) {
      const width = w / n,
        a = x - w * 0.5 + width * (i + 0.5)
      const c = damaged ? (i % 2 ? oxide : red) : i === 1 ? red : steel
      block(a, h - 0.071, z, width - 0.018, 0.143, d - 0.046, c, 0, 0.069, 0.027, 1)
      block(a, h - 0.241, z - d / 2, width - 0.14, 0.11, 0.1, i % 2 ? salt : amber, 0, 0.023, 0.016, 1)
      if (damaged) continue
      for (let j = 0; j < 4; j++)
        block(a + (j - 1.5) * width * 0.19, h + 0.004, z, width * 0.075, 0.019, d * 0.74, coal, 0, 0, 0, 1)
    }
  }
  // Exposed cylinders in the stern, bleed ports, small hatch fasteners
  // and broken nibs break up the larger painted shells at player distances.
  function stud(x, y, z, s, size = 0.046) {
    pipe(v(x, y, z), v(x, y, z + s * 0.038), size, black, 1, 6)
    pipe(v(x, y, z + s * 0.035), v(x, y, z + s * 0.058), size * 0.67, lead, 1, 6)
  }
  for (const s of [-1, 1]) {
    const z = 38 + s * 2.493
    // A swept bleed port under the bridge. The rim rises out of the red
    // shell, then turns inward to a dark well behind the three angled vanes.
    const vent = (x, y, d) => v(2 + x + 0.22 * y, 1.81 + y, z + s * d)
    const rim = [
      [-0.46, -0.24],
      [-0.36, -0.35],
      [0.35, -0.35],
      [0.46, -0.23],
      [0.46, 0.25],
      [0.36, 0.35],
      [-0.33, 0.35],
      [-0.46, 0.23],
    ]
    let edge
    for (const [scale, d, col] of [
      [1, -0.012],
      [0.94, 0.047, coal],
      [0.78, 0.061, salt],
      [0.71, 0.009, steel],
    ]) {
      const loop = rim.map(([x, y]) => vent(x * scale, y * scale, d))
      if (edge)
        for (let i = 0; i < loop.length; i++) {
          const j = (i + 1) % loop.length
          face([edge[i], edge[j], loop[j], loop[i]], col, 1, null, zaxis(s))
        }
      edge = loop
    }
    face(edge, black, 1, null, zaxis(s))
    for (const y of [-0.145, 0, 0.145]) {
      const a = vent(-0.285, y + 0.041, 0.006),
        b = vent(0.305, y + 0.041, 0.006)
      const c = vent(0.275, y - 0.018, 0.055),
        d = vent(-0.315, y - 0.018, 0.055)
      face([a, b, c, d], lead, 1, null, zaxis(s))
      face([d, c, vent(0.275, y - 0.041, 0.055), vent(-0.315, y - 0.041, 0.055)], steel, 1, null, zaxis(s))
    }
    block(1.96, 1.289, z, 0.81, 0.044, 0.049, lead, 0, 0, 0, 1)
    block(2.28, 1.166, z, 0.18, 0.07, 0.049, salt, 0, 0, 0, 1)
    for (const x of [1.73, 1.83, 1.94, 2.04]) block(x, 1.163, z, 0.056, 0.064, 0.048, coal, 0, 0, 0, 1)
    for (const [x, y] of [
      [1.52, 0.93],
      [2.41, 0.94],
      [2.44, 2.36],
      [1.4, 2.39],
    ])
      stud(x, y, z, s, 0.051)
    const q = 38 + 2.515 * s
    for (const [x, y] of [
      [2.84, 1.04],
      [2.92, 2.38],
      [4.03, 2.31],
      [4.37, 1.29],
    ])
      stud(x, y, q, s)
    block(3.61, 1.19, q, 0.61, 0.22, 0.059, steel, 0, 0.02, 0.015, 1)
    block(3.61, 1.19, q + 0.031 * s, 0.46, 0.112, 0.05, black, 0, 0.02, 0.014, 1)
    for (let i = 0; i < 4; i++)
      block(3.46 + i * 0.095, 1.19, q + 0.064 * s, 0.043, 0.057, 0.018, amber, 0, 0, 0, 1)
    // Refit the lateral grilles to the outboard nacelle skin. Their
    // feed pipes end ahead of the turbine's bore on both sides.
    const u = 38.35 + 4.32 * s
    plate(
      [
        [-14.94, 0.84],
        [-12.39, 0.62],
        [-11.89, 1.22],
        [-12.03, 2.48],
        [-12.84, 2.55],
        [-14.94, 2.47],
      ],
      () => u - 0.24 * s,
      s * 0.37,
      black,
    )
    for (let i = 0; i < 6; i++) {
      const y = 1.07 + i * 0.242
      pipe(v(-14.95, y, u + s * 0.162), v(-11.96, y - 0.2, u + s * 0.16), 0.085, i % 3 ? steel : brass, 1, 8)
    }
    for (let i = 0; i < 4; i++) {
      const x = -14.78 + i * 0.89
      beam(v(x, 0.83, u + s * 0.239), v(x - 0.12, 2.36, u + s * 0.239), 0.137, 0.154, steel)
      for (const y of [1.13, 2.12]) stud(x - 0.064, y, u + s * 0.319, s)
    }
    plate(
      [
        [-14.98, 2.31],
        [-14.6, 2.18],
        [-12.74, 2.16],
        [-11.86, 2.36],
        [-12.03, 2.59],
        [-14.78, 2.64],
      ],
      () => u - 0.029 * s,
      s * 0.364,
      red,
    )
    for (let i = 0; i < 6; i++)
      beam(
        v(-14.5 + i * 0.19, 2.57, u + s * 0.349),
        v(-14.37 + i * 0.19, 2.26, u + s * 0.349),
        0.077,
        0.04,
        black,
      )
    for (let i = 0; i < 4; i++) {
      const x = -13.68 + 1.93 * i,
        y = 3.69 - 0.135 * i,
        z = 38.35 + (2.56 + 0.05 * (x + 14) - 0.073 * (y - 2)) * s
      for (const f of [-1, 1]) stud(x + f * 0.38, y - 0.46, z - 0.152 * s, s, 0.038)
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = -11.61 + 0.44 * i
    block(x, 1.56, 34.02, 0.35, 0.79, 0.42, coal, 0, 0.08, 0.04, 1)
    for (let j = 0; j < 3; j++)
      block(x, 1.34 + 0.23 * j, 33.794, 0.249, 0.086, 0.092, j === 0 ? brass : lead, 0, 0, 0, 1)
    beam(v(x, 1.96, 33.93), v(x + 0.26, 2.51, 34.13), 0.12, 0.14, i === 1 ? red : lead)
  }
  for (let i = 0; i < 2; i++) {
    wire(
      [
        [-11.79, 1.1 + i * 0.2, 33.81],
        [-11.2, 1.16 + i * 0.12, 33.61],
        [-10.63, 1.06 + i * 0.23, 33.6],
        [-9.81, 1.22 + i * 0.2, 34.57],
      ],
      0.049,
      i ? coal : brass,
    )
  }
  for (const b of hullShapes.filter((b) => b.salvage)) {
    const { x, z, w, d } = b,
      h = b.h - sand
    for (let i = 0; i < 6; i++) {
      const a = x + (w * (i - 2.5)) / 6
      block(a, 0.51, z - d * 0.5, w * 0.12, 0.295, 0.162, steel, 0, 0.026, 0.026, 1)
      block(a, 0.51, z - d * 0.5 - 0.081, w * 0.085, 0.175, 0.036, black, 0, 0.01, 0.01, 1)
      if (i % 2) block(a, 0.52, z - d * 0.5 - 0.104, w * 0.036, 0.103, 0.019, oxide, 0, 0, 0, 1)
    }
    for (const q of [-1, 1])
      beam(
        v(x + q * w * 0.41, 0.42, z - d * 0.5 - 0.105),
        v(x + q * w * 0.46, h - 0.09, z - d * 0.5 - 0.03),
        0.139,
        0.111,
        lead,
      )
  }
  // Crumpled walking strips still follow the shoulders of the pressure hull.
  // The perforated plates rise by one shallow tread at a time to the spine.
  const deck = (x, y, z, w, d, tint) => {
    block(x, y - 0.124, z, w, 0.241, d, coal, 0, 0.1, 0.022, 1)
    block(x, y - 0.026, z, w - 0.08, 0.069, d - 0.08, tint, 0, 0.08, 0.017, 1)
    const n = Math.ceil(w / 0.29)
    for (let i = 0; i < n; i++)
      block(
        x + ((i + 0.5 - n * 0.5) * (w - 0.41)) / n,
        y + 0.012,
        z,
        0.101,
        0.017,
        d * 0.61,
        black,
        0,
        0,
        0,
        1,
      )
    for (const s of [-1, 1]) block(x, y - 0.057, z + s * d * 0.49, w * 0.79, 0.13, 0.081, amber, 0, 0, 0, 1)
  }
  for (const s of [-1, 1]) {
    deck(-6.94, 3.69, 38.35 + s * 2.15, 4.87, 1.09, oxide)
    deck(-6.94, 4.02, 38.35 + s * 1.32, 4.87, 0.67, steel)
  }
  deck(-7.62, 4.35, 38.35, 5.61, 1.91, steel)
  deck(7.11, 4.02, 38.01, 1.83, 4.3, lead)
  deck(4.78, 4.76, 38.01, 2.28, 3.31, salt)
  for (const s of [-1, 1]) {
    for (const x of [6.34, 7.92])
      beam(v(x, 2.42, 38 + s * 2.02), v(x, 3.91, 38 + s * 2.05), 0.13, 0.14, steel)
  }
  // A half-sunk engineer's bay in the torn pass-through. No solid crosses
  // the escape route below the overhead cable trays.
  for (const s of [-1, 1]) {
    const x = s > 0 ? -0.07 : -3.24
    for (let j = 0; j < 3; j++) {
      const z = 36.84 + j * 1.34
      block(x, 1.56, z, 0.21, 2.24, 1.14, steel, 0, 0.06, 0.06, 1)
      block(x - 0.126 * s, 1.55, z, 0.09, 1.94, 1, coal, 0, 0.04, 0.03, 1)
      if (j === 1) {
        for (let n = 0; n < 5; n++)
          pipe(
            v(x - 0.22 * s, 0.61, z + (n - 2) * 0.18),
            v(x - 0.22 * s, 2.56, z + (n - 2) * 0.18),
            0.074,
            n % 2 ? oxide : brass,
            1,
            8,
          )
        for (const y of [0.86, 2.27]) block(x - 0.28 * s, y, z, 0.17, 0.14, 1.02, lead, 0, 0, 0, 1)
      } else {
        block(x - 0.21 * s, 1.91, z, 0.095, 0.78, 0.85, black, 0, 0.03, 0, 1)
        block(x - 0.26 * s, 1.91, z, 0.026, 0.63, 0.73, glass, 0, 0.012, 0, 1)
        for (let n = 0; n < 5; n++) {
          block(
            x - 0.294 * s,
            2.13 - n * 0.09,
            z + 0.106,
            0.029,
            0.028,
            0.32 + r() * 0.09,
            n ? lead : salt,
            0,
            0,
            0,
            1,
          )
          block(
            x - 0.3 * s,
            1.38,
            z + (n - 2) * 0.141,
            0.08,
            0.082,
            0.081,
            n === 1 ? amber : lead,
            0,
            0,
            0,
            1,
          )
        }
        for (let n = 0; n < 4; n++)
          block(x - 0.199 * s, 0.77 + n * 0.14, z, 0.079, 0.051, 0.69, steel, 0, 0, 0, 1)
      }
    }
    for (const y of [2.79, 2.98]) {
      pipe(v(x, y, 35.93), v(x, y, 40.55), 0.089, y > 2.9 ? brass : lead, 1, 8)
      for (const z of [36.92, 39.46]) pipe(v(x, y, z), v(x, y, z + 0.19), 0.124, coal, 1, 8)
    }
  }
  for (const { flange, web, lamp, struts } of ties) {
    const { x, z, w, d, h } = flange,
      top = h - sand
    for (const [a, b] of struts) beam(v(a, 2.34, z), v(b, 3.23, z), 0.21, 0.17, steel)
    for (const part of [flange, web, lamp]) {
      const { x, w, d, h, base } = part
      block(x, (h + base) / 2 - sand, z, w, h - base, d, part === lamp ? salt : steel, 0, 0, 0, 1)
    }
    for (const s of [-1, 1]) {
      block(x, top - 0.041, z + s * (d * 0.5 - 0.043), w, 0.086, 0.086, lead, 0, 0, 0, 1)
      for (const end of [-1, 1])
        block(
          x + end * (w * 0.5 - 0.42),
          top - 0.031,
          z + s * (d * 0.5 - 0.043),
          0.32,
          0.078,
          0.087,
          amber,
          0,
          0,
          0,
          1,
        )
    }
    for (let j = 0; j < 20; j++)
      block(x + (j - 9.5) * 0.163, top - 0.004, z, 0.082, 0.017, d * 0.68, coal, 0, 0, 0, 1)
  }
  // Salt streaks, scoured paint and the dark stain just above the tideline
  // are evaluated once per visible pixel on a single joined hull mesh.
  flush('Wreck • Sundered cutter', true)
  for (let i = first; i < scene.children.length; i++) {
    const mesh = scene.children[i]
    mesh.position.set(0, sand, seaward)
    const m = (mesh.material = new T.MeshLambertMaterial({ vertexColors: true, map: mineral() }))
    m.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 wreckPos; varying vec3 wreckDir;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
       #include <begin_vertex>
       wreckPos=position;
       wreckDir=normal;
     `,
        )
      shader.fragmentShader =
        'varying vec3 wreckPos; varying vec3 wreckDir;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
       vec3 p=wreckPos;
       vec3 w=abs(wreckDir);
       vec2 st= w.y>.7 ? p.xz : vec2(w.x>w.z?p.z:p.x,p.y);
       vec4 sand=texture2D(map,st*.41);
       vec4 stain=texture2D(map,st*.136);
       float streaks=texture2D(map,st*vec2(.61,.038)).r;
       float wear=.42*stain.r+.28*sand.r+.30*streaks;
       float chipped=smoothstep(.531,.652,wear);
       float salt=smoothstep(.54,.76,sand.r)*smoothstep(.29,.61,stain.r);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.201,.072,.031),chipped*.79);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.091,.119,.127),salt*.75);
       diffuseColor.rgb*=.54+.53*sand.g+.32*stain.r+.24*streaks;
       float water=smoothstep(.28,1.12,p.y-.25*streaks-.22*sand.r);
       diffuseColor.rgb*=mix(vec3(.33,.43,.36),vec3(1.),water);
     `,
        )
    }
  }
  wash(scene, scene.children[first].geometry)
  // The ship is drawn in its own frame. Keep the hull's original offset
  // and the local wake texture together, separate from the dock batches.
  const ship = props.get('wreck')
  if (ship.split) {
    ship.model = new T.Group()
    ship.model.add(...scene.children.slice(first))
  }
  markProp('wreck')
  if (plants) {
    for (const [x, y, z, l] of [
      [-11.67, 3.93, 35.74, 1.95],
      [-8.7, 3.85, 35.7, 1.62],
      [-7.55, 3.61, 35.66, 1.21],
      [1.08, 3.53, 35.99, 1.34],
      [1.25, 2.54, 35.46, 0.88],
      [-14.21, 4.12, 40.57, 1.11],
    ])
      plants.vine(x, y + sand, z + seaward, l)
  }
  markProp()
  docks(scene, plants)
}
// Rasterize the actual intersection of the hull triangles with the water
// surface once. A small local distance texture keeps spray around the torn
// metal, while the gap through the wreck remains free of white water.
function wash(scene, g) {
  const W = 640,
    H = 224,
    scale = 16
  const pos = g.attributes.position,
    idx = g.index.array,
    pixels = new Uint8Array(W * H)
  const av = [0, 0, 0]
  function raster(x, z) {
    const q = Math.round((x + 23) * scale),
      k = Math.round((46 - z) * scale)
    if (q >= 0 && q < W && k >= 0 && k < H) pixels[q + W * k] = 255
  }
  for (let i = 0; i < idx.length; i += 3) {
    for (let j = 0; j < 3; j++) av[j] = pos.getY(idx[i + j]) - 0.35
    if (av[0] < 0 === av[1] < 0 && av[1] < 0 === av[2] < 0) continue
    let x0, z0
    for (let j = 0; j < 3; j++) {
      const k = (j + 1) % 3
      if (av[j] < 0 === av[k] < 0) continue
      const u = av[j] / (av[j] - av[k]),
        a = idx[i + j],
        b = idx[i + k]
      const x = (1 - u) * pos.getX(a) + u * pos.getX(b),
        z = (1 - u) * pos.getZ(a) + u * pos.getZ(b)
      if (x0 !== undefined) {
        const steps = Math.max(1, Math.ceil(Math.hypot(x - x0, z - z0) * scale))
        for (let n = 0; n <= steps; n++) raster(x0 + ((x - x0) * n) / steps, z0 + ((z - z0) * n) / steps)
      }
      x0 = x
      z0 = z
    }
  }
  for (const direction of [-1, 1]) {
    for (let start = W + 1; start < W * (H - 1) - 1; start++) {
      const i = direction === 1 ? start : W * H - start - 1
      pixels[i] = Math.max(
        pixels[i],
        pixels[i - direction] - 11,
        pixels[i - direction * W] - 11,
        pixels[i - direction * (W - 1)] - 16,
        pixels[i - direction * (W + 1)] - 16,
      )
    }
  }
  const field = new T.DataTexture(pixels, W, H, T.RedFormat)
  field.magFilter = T.LinearFilter
  field.minFilter = T.LinearFilter
  field.needsUpdate = true
  const time = scene.getObjectByName('Spring basin')?.material.uniforms?.time || { value: 0 }
  const mat = new T.ShaderMaterial({
    uniforms: { field: { value: field }, rock: { value: mineral() }, time },
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 st;
     void main(){
       st=uv;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    fragmentShader: `varying vec2 st;
     uniform sampler2D rock;
     uniform sampler2D field;
     uniform float time;
     void main(){
       float d=1.-texture2D(field,st).r;
       if(d>.995) discard;
       vec2 w=st*vec2(40.,14.);
       float a=texture2D(rock,w*.28+vec2(-.008,.02)*time).r;
       float b=texture2D(rock,w*.087+vec2(.015,-.014)*time).b;
       float wave=sin(18.*d+5.*b-1.73*time);
       float suds=smoothstep(.41,.76,.44*a+.56*b+.21*wave+.16-.39*d);
       vec3 water=mix(vec3(.044,.294,.291),vec3(.87,1.,.95),suds);
       float alpha=.75*(1.-smoothstep(.0,.66,d))+.65*suds;
       gl_FragColor=vec4(water,clamp(alpha*(1.-smoothstep(.61,.98,d)),0.,.79));
     }`,
  })
  const rim = new T.Mesh(new T.PlaneGeometry(40, 14), mat)
  rim.position.set(-3, -4.137, 39 + seaward)
  rim.rotation.x = -Math.PI * 0.5
  rim.name = 'Wreck • Breakers'
  scene.add(rim)
}
