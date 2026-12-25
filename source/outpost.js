import { atelier, v, tau } from './masonry.js'
import { parkFighter } from './parked.js'
import { ground } from './ground.js'
import { labPlan } from './districts.js'
import { registerProp, markProp, attachProp, addFoundation } from './placements.js'

// The drawing pass and collision pass share floor plans, including furniture.
export const siteBoxes = []
const noop = () => {},
  stub = { block: noop, disk: noop, pipe: noop, beam: noop, flush: noop, face: noop }
export function sites(scene, plants) {
  const a = scene ? atelier(scene, 490) : stub
  const { block, beam, disk, pipe, flush, face } = a
  const { sin, cos, PI } = Math
  const ink = 0x243745,
    plate = 0xd6d8c9,
    chrome = 0x758c93,
    rust = 0xcd6032,
    deep = 0x131e2c,
    light = 0xc4fcff,
    amber = 0xffbf4e,
    sea = 0x428189
  const panel = (x, y, z, w, h, d, c, cut = 0.02) => block(x, y, z, w, h, d, c, 0, cut, 0, 1)
  const strip = (x, y, z, w, h, d, c = light) => block(x, y, z, w, h, d, c, 0, 0, 0, 2)
  function solid(x, z, w, d, b, h, opt = {}) {
    if (!scene) {
      const box = { x, z, w, d, base: b, h, ...opt }
      siteBoxes.push(box)
      return box
    }
  }
  // The same scope owns all parts of a unit, including footing and pipe colliders.
  function equipment(id, label, x, y, z, assemble) {
    const key = 'outpost-' + id,
      first = siteBoxes.length
    if (scene) markProp(key)
    assemble(x, y, z)
    if (scene) markProp()
    else registerProp(key, label, 'Equipment', x, y, z, siteBoxes.slice(first))
  }
  function machine(id, label, x, y, z, w, d, h, c = plate) {
    equipment(id, label, x, y, z, () => chassis(x, y, z, w, d, h, c))
  }
  function chassis(x, y, z, w, d, h, c) {
    solid(x, z, w, d, y, y + h)
    // Seat the chassis below the lid. Two upward faces at exactly the
    // same height compete in the depth buffer as the camera moves.
    panel(x, y + (h - 0.1) / 2, z, w, h - 0.1, d, ink, 0.12)
    panel(x, y + h * 0.54, z, w + 0.03, h * 0.72, d + 0.04, c, 0.12)
    for (const s of [-1, 1]) {
      panel(x + s * w * 0.32, y + h * 0.55 - 0.06, z, 0.13, h * 0.9 - 0.12, d + 0.082, chrome)
      panel(x, y + h * 0.57, z + s * d * 0.513, w * 0.42, h * 0.32, 0.07, deep)
      strip(
        x,
        y + h * 0.62,
        z + s * (d * 0.513 + 0.044),
        w * 0.31,
        0.036,
        0.02,
        c === rust ? amber : light,
      )
    }
    for (let side of [-1, 1]) {
      for (let j = -1; j <= 1; j++) {
        panel(x + side * (w / 2 + 0.023), y + h * 0.45 + j * 0.104, z, 0.03, 0.055, d * 0.46, deep)
        panel(
          x + w * 0.24 * side,
          y + h * 0.57 + j * 0.1,
          z + d / 2 + 0.025,
          0.08,
          0.04,
          0.066,
          ink,
        )
      }
      panel(x, y + h + 0.012, z + d * 0.24 * side, w * 0.76, 0.027, 0.055, ink)
    }
    panel(x, y + h - 0.06, z, w + 0.06, 0.12, d + 0.06, chrome, 0.13)
  }
  // Recessed luminous tactical displays and angled operator consoles.
  function consoleAt(x, y, z, n) {
    solid(x, z, n * 1.32 + 0.28, 1.02, y, y + 1.25)
    panel(x, y + 0.55, z, n * 1.32, 1.08, 0.88, ink)
    panel(x, y + 0.91, z, n * 1.32 + 0.2, 0.13, 1.06, chrome)
    for (let i = 0; i < n; i++) {
      const u = x + (i - (n - 1) / 2) * 1.32
      panel(u, y + 0.39, z, 1.18, 0.64, 0.94, plate, 0.06)
      panel(u, y + 0.4, z + 0.47, 0.61, 0.44, 0.03, ink)
      panel(u, y + 1.1, z - 0.29, 1.26, 0.66, 0.13, deep)
      strip(u, y + 1.11, z - 0.216, 1.1, 0.52, 0.02, 0x175068)
      for (let j = 0; j < 9; j++) {
        const h = 0.061 + 0.19 * (0.5 + 0.5 * sin(1.61 * j + i))
        strip(
          u - 0.457 + j * 0.112,
          y + 0.949 + h / 2,
          z - 0.203,
          0.072,
          h,
          0.012,
          j === 6 ? amber : 0x51c6dc,
        )
      }
      strip(u, y + 1.29, z - 0.203, 0.93, 0.023, 0.012)
      for (let j = 0; j < 6; j++)
        strip(u - 0.47 + j * 0.153, y + 0.995, z + 0.15, 0.1, 0.015, 0.19, j % 4 ? 0x92e6eb : amber)
    }
  }
  // Flanking labs share an open north-south passage and a roof reached from
  // either the outside stacks or the full flight of service stairs.
  const Y = 8
  function building(x, z, w, d, roof) {
    const b = roof - 0.46
    solid(x, z, w, d, b, roof, { bridge: true, hall: true, noClimb: true })
    panel(x, b + 0.16, z, w, 0.32, d, ink, 0.44)
    panel(x, roof - 0.085, z, w + 0.12, 0.17, d + 0.12, plate, 0.38)
    for (let j = -1; j <= 1; j++) {
      panel(x + j * w * 0.3, Y + 0.005, z, w * 0.293, 0.027, d - 0.52, chrome, 0.24)
      panel(x + j * w * 0.3, b - 0.052, z, w * 0.249, 0.12, d - 0.46, chrome, 0.3)
      for (let side of [-1, 1]) {
        strip(x + j * w * 0.3 + 0.66 * side, b - 0.126, z, 0.114, 0.029, d * 0.54)
        panel(
          x + side * w * 0.5,
          roof - 0.21,
          z + j * d * 0.303,
          0.24,
          0.26,
          d * 0.28,
          plate,
          0.074,
        )
        strip(
          x + side * (w * 0.5 + 0.122),
          roof - 0.21,
          z + j * d * 0.303,
          0.025,
          0.068,
          d * 0.185,
          amber,
        )
      }
    }
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const u = x + sx * (w / 2 - 0.72),
          t = z + sz * (d / 2 - 0.74)
        solid(u, t, 1.44, 1.48, Y, b, { noClimb: true })
        panel(u, (Y + b) / 2, t, 1.44, b - Y, 1.48, plate, 0.22)
        panel(u, Y + 0.44, t, 1.55, 0.94, 1.58, ink, 0.18)
        panel(u, b - 0.31, t, 1.56, 0.64, 1.58, rust, 0.17)
        panel(u + sx * 0.71, Y + 1.85, t, 0.06, 1.76, 0.53, ink)
        strip(u + sx * 0.75, Y + 2.17, t, 0.03, 1.02, 0.091)
        const l = w * 0.5 - 3.25,
          u2 = x + sx * (w * 0.5 - 1.44 - l / 2),
          t2 = z + sz * (d * 0.5 - 0.46)
        solid(u2, t2, l, 0.6, Y, b, { noClimb: true })
        panel(u2, (b + Y) / 2, t2, l, b - Y, 0.6, ink)
        for (let k = 0; k < 3; k++) {
          const xx = u2 + ((k - 1) * l) / 3
          panel(xx, Y + 1.28, t2, l / 3 - 0.04, 2.35, 0.71, k === 1 ? chrome : plate, 0.08)
          panel(xx, b - 0.54, t2, l / 3 - 0.046, 0.92, 0.74, rust)
          for (const s of [-1, 1])
            strip(xx, b - 0.4, t2 + s * 0.375, l / 3 - 0.21, 0.036, 0.024, amber)
        }
        // Windows flanking each side entrance.
        const len = d / 2 - 3.6,
          t3 = z + sz * (1.95 + len / 2)
        solid(u + sx * 0.35, t3, 0.54, len, Y, Y + 1.22)
        panel(u + sx * 0.35, Y + 0.526, t3, 0.54, 1.092, len - 0.04, plate)
        panel(u + sx * 0.35, Y + 1.15, t3, 0.596, 0.16, len + 0.018, ink)
        panel(u + sx * 0.35, b - 0.34, t3, 0.49, 0.7, len, chrome)
      }
    flush('Watch station', true)
  }
  const station = 'outpost-station',
    stairs = 'outpost-stairs',
    pad = 'outpost-pad'
  const stationStart = siteBoxes.length
  if (scene) markProp(station)
  building(74, -25, 16, 14, labPlan.floor)
  if (!scene)
    registerProp(station, 'Outpost station', 'Buildings', 74, Y, -25, siteBoxes.slice(stationStart))
  const stairStart = siteBoxes.length
  if (scene) markProp(stairs)
  for (let i = 0; i < 15; i++) {
    const z = -18 + (14.5 - i) * 0.62,
      h = 8 + 0.28 * (i + 1)
    solid(74, z, 3.6, 0.62, 8, h, { step: true, hall: true })
    panel(74, (8 + h - 0.095) / 2, z, 3.6, h - 8 - 0.095, 0.62, ink)
    // Butt the last tread against the projecting roof skin at z=-17.94.
    const inset = i === 14 ? 0.075 : 0
    panel(74, h - 0.055, z + inset / 2, 3.61, 0.11, 0.65 - inset, chrome, i === 14 ? 0 : 0.02)
    for (let j = -2; j <= 2; j++) panel(74 + 0.51 * j, h + 0.011, z, 0.41, 0.021, 0.066, ink)
    for (const s of [-1, 1]) strip(74 + 1.49 * s, h - 0.04, z + 0.33, 0.44, 0.06, 0.03, amber)
  }
  if (!scene)
    registerProp(
      stairs,
      'Outpost entrance stairs',
      'Buildings',
      74,
      Y,
      -13.35,
      siteBoxes.slice(stairStart),
    )
  // Service trim, expansion joints and armoured pressure frames.
  for (const s of [-1, 1]) {
    if (scene) markProp(stairs)
    for (let k = 0; k < 15; k++) {
      const z = -18 + (14.5 - k) * 0.62
      panel(
        74 + s * 1.81,
        8 + 0.14 * (k + 1),
        z,
        0.198,
        0.28 * (k + 1) + 0.26,
        0.62,
        k % 4 ? chrome : plate,
      )
    }
    if (scene) markProp(station)
    for (const u of [-1, 1]) {
      const x = 74 + s * 7.32,
        z = -25 + u * 6.26
      panel(x, 9.8, z + 0.723 * u, 0.62, 2.11, 0.07, ink)
      for (let k = 0; k < 9; k++)
        panel(x, 9.31 + k * 0.165, z + 0.777 * u, 0.49, 0.047, 0.049, chrome)
      beam(v(x - s * 0.62, 8, z + u * 0.8), v(x - s * 1.26, 11.72, z + u * 0.8), 0.28, 0.27, chrome)
      for (let j = 0; j < 3; j++) {
        const a = 74 + s * (2.54 + 1.59 * j)
        for (const t of [-1, 1]) {
          const front = -25 + u * 6.54 + t * 0.38
          panel(a, 9.54, front, 1.26, 1.71, 0.08, chrome)
          panel(a, 9.63, front + t * 0.05, 1.13, 1.42, 0.04, plate)
          panel(a, 10.02, front + t * 0.09, 0.82, 0.177, 0.05, ink)
          for (let k = 0; k < 3; k++)
            strip(
              a - 0.23 + 0.219 * k,
              10.029,
              front + t * 0.122,
              0.154,
              0.049,
              0.022,
              k === 1 ? amber : light,
            )
          panel(a, 8.78, front, 0.92, 0.18, 0.19, ink)
        }
      }
      // Bay lights and heat exchanger vanes face the landing.
      for (let k = 0; k < 11; k++) {
        const t = z - 2.45 * u + u * 0.19 * k
        panel(x + s * 0.742, 11.16, t, 0.32, 0.75, 0.093, chrome)
      }
      beam(v(x, 11.44, z), v(x - 2.78 * s, 11.63, z - u * 2.2), 0.26, 0.26, ink)
    }
    panel(74, 11.44, -25 + s * 6.76, 3.84, 0.65, 0.75, chrome)
    panel(74, 11.39, -25 + s * 6.76, 3.3, 0.46, 0.84, ink)
    for (let j = -1; j <= 1; j++) strip(74 + j * 0.8, 11.45, -25 + s * 7.193, 0.73, 0.123, 0.028)
    for (let j = 0; j < 5; j++) {
      const x = 74 + s * (1.07 + 1.18 * j)
      panel(x, 12.201, -24.99, 1.14, 0.026, 12.93, 0x9aaead)
      for (let k = 0; k < 5; k++) panel(x, 12.223, -29.8 + k * 2.4, 0.97, 0.024, 2.31, 0x8c9899)
      panel(x, 8.032, -24.99, 1.14, 0.068, 13.05, 0x63777f)
      for (let k = 0; k < 5; k++) panel(x, 8.071, -29.8 + k * 2.4, 0.98, 0.021, 2.33, 0x5a7079)
    }
    for (let j = 0; j < 3; j++) {
      const x = 74 + s * (2.2 + j * 0.25)
      pipe(v(x, 11.46, -31), v(x, 11.46, -19), 0.102, j === 1 ? rust : ink, 1, 8)
    }
    // The raised edging now ends at the outer stringer of the west flight.
    if (s > 0)
      for (let k = 0; k < 7; k++) panel(74 + 7.45 * s, 12.2, -30 + k * 1.66, 0.53, 0.36, 1.32, ink)
    for (let i = 0; i < 4; i++) {
      const x = 74 + s * (2.52 + i * 0.67)
      beam(v(x - 0.16, 12.24, -18.95), v(x + 0.19, 12.24, -18.24), 0.162, 0.028, 0xe2ab45)
    }
  }
  for (let k = 0; k < 4; k++) panel(74, 11.59, -30 + k * 3.24, 15.3, 0.178, 0.24, ink)
  for (const h of [11.24, 11.37]) {
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24,
        b = a + 0.251
      beam(
        v(74 + cos(a) * 1.34, h, -25 + sin(a) * 1.34),
        v(74 + cos(b) * 1.34, h, -25 + sin(b) * 1.34),
        0.057,
        0.067,
        i % 4 ? light : amber,
        2,
      )
    }
  }
  for (const x of [73, 75]) pipe(v(x, 11.74, -25), v(x, 11.33, -25), 0.048, ink)
  // Shielded cables carry power to the stairs.
  if (scene) markProp(stairs)
  for (const x of [71.4, 76.6])
    for (let i = 0; i < 3; i++) {
      pipe(
        v(x + 0.29 * i, 8.115, -17.56),
        v(x + 0.29 * i, 8.115, -9.05),
        0.119,
        i === 2 ? rust : chrome,
      )
    }
  if (scene) markProp()
  flush('Pressure panels', true)
  // Cushioned observation pit around a suspended relief globe.
  for (const [side, x] of [
    ['West', 69.92],
    ['East', 78.12],
  ]) {
    equipment('console-' + side.toLowerCase(), side + ' control console', x, Y, -30.27, (u, y, z) =>
      consoleAt(u, y, z, 3),
    )
  }
  machine('cabinet-west', 'West survey cabinet', 69.6, Y, -20, 2.1, 1.36, 1.14)
  machine('cabinet-east', 'East survey cabinet', 78.4, Y, -20, 2.1, 1.36, 1.14)
  equipment('relief-table', 'Terrain model table', 74, Y, -25, () => {
    solid(74, -25, 2.48, 2.48, 8, 9.11)
    disk(74, 8.55, -25, 1.25, 1.1, ink, 1, 16, 1.37)
    disk(74, 9.06, -25, 1.39, 0.1, chrome, 1, 24)
    disk(74, 9.12, -25, 1.1, 0.025, 0x236672, 2, 32)
    for (let i = 0; i < 32; i++) {
      const a = (i * tau) / 32
      block(
        74 + 1.27 * cos(a),
        9.12,
        -25 + 1.27 * sin(a),
        0.1,
        0.02,
        0.053,
        i % 4 ? light : amber,
        -a,
        0,
        0,
        2,
      )
    }
    // Relief model of the coast, machined into the table.
    for (let i = -5; i <= 5; i++)
      for (let j = -5; j <= 5; j++) {
        if (i * i + j * j > 26) continue
        const h = 0.04 + Math.max(0, ground(20 * i, 23 * j) + 3.6) * 0.016
        strip(
          74 + i * 0.188,
          9.14 + h / 2,
          -25 + j * 0.188,
          0.178,
          h,
          0.178,
          h > 0.23 ? 0xb9eff6 : h > 0.08 ? 0x57bfbc : 0x23869a,
        )
      }
  })
  // The east stacks and upper landing retain their cover. On the west
  // side the lone white cabinet now leaves a lane beside the building.
  machine('stack-tall', 'Tall yard cabinet', 83.7, Y, -30, 2.42, 2.36, 2.14, rust)
  machine('stack-low', 'Low yard cabinet', 85.85, Y, -30, 1.89, 2.1, 1.06)
  machine('landing-cabinet', 'Upper landing cabinet', 79.62, labPlan.floor, -20.3, 2.45, 1.73, 1.2)
  flush('Survey room', true)
  function mast(x, y, z, k) {
    chassis(x, y, z, 2.6, 2.56, 1.9, rust)
    solid(x, z, 1, 1, y + 1.9, y + 6 * k, { noClimb: true })
    pipe(v(x, y + 1, z), v(x, y + 6 * k, z), 0.45, chrome, 1, 10, 0.27)
    for (let i = 0; i < 3; i++) disk(x, y + 3 * k + i * 0.26, z, 0.67, 0.17, ink, 1, 10)
    const C = v(x, y + 6 * k, z),
      N = v(-0.53, 0.72, 0.44).normalize(),
      R = v(0.44, 0, 0.53).normalize(),
      U = N.clone().cross(R)
    const p = (a, r, f) =>
      C.clone()
        .addScaledVector(R, r * k * cos(a))
        .addScaledVector(U, r * k * sin(a))
        .addScaledVector(N, f * k)
    for (let i = 0; i < 20; i++) {
      const a = (tau * i) / 20,
        b = a + tau * 0.0486
      const f = (r) => r * r * 0.087
      for (const [s, t] of [
        [0.22, 1.9],
        [1.94, 3.2],
      ]) {
        const q = [p(a, s, f(s)), p(a, t, f(t)), p(b, t, f(t)), p(b, s, f(s))]
        face(q, i % 6 === 1 && s > 1 ? rust : plate, 1, null, N)
        face(q.slice().reverse(), chrome, 1, null, N.clone().negate())
      }
      beam(C, p(a, 3.21, 0.88), 0.065, 0.093, ink)
      if (i % 5 === 0) pipe(p(a, 2.78, 0.67), p(0, 0, 2.02), 0.042, chrome)
    }
    pipe(p(0, 0, 1.78), p(0, 0, 2.24), 0.26, rust, 1, 12)
    pipe(p(0, 0, 2.24), p(0, 0, 2.33), 0.24, amber, 2, 12)
  }
  equipment('dish', 'Satellite dish', 74, labPlan.roof, -28.8, (x, y, z) => mast(x, y, z, 1.28))
  // Solar array with amber collector edges, and a coolant yard.
  for (let i = 0; i < 3; i++) {
    const x = 56 + 6 * i
    equipment('solar-' + (i + 1), 'Solar array ' + (i + 1), x, Y, -41, () => {
      solid(x, -41, 5, 4.1, 8, 9.54)
      panel(x, 8.69, -41, 4.92, 1.41, 4, ink, 0.22)
      for (let j = -2; j <= 2; j++)
        for (let k = -1; k <= 1; k++) {
          panel(x + j * 0.99, 9.44, -41 + k * 1.33, 0.958, 0.19, 1.29, 0x264b6a)
          for (let l = -1; l <= 1; l++)
            panel(x + j * 0.99 + l * 0.27, 9.54, -41 + k * 1.33, 0.016, 0.012, 1.27, chrome)
        }
      for (let s of [-1, 1]) strip(x, 9.38, -41 + 2 * s, 4.91, 0.07, 0.058, amber)
    })
  }
  for (const [i, [x, z, h]] of [
    [91, -34, 2.6],
    [91, -29, 1.42],
    [91, -24, 2.2],
    [58, -15, 1.1],
    [56, -19, 2.14],
    [88, -14, 2.3],
    [61, -29, 1.33],
    [70, -37, 1.04],
    [85, -38, 1.37],
  ].entries()) {
    machine(
      'machine-' + (i + 1),
      'Yard machine ' + (i + 1),
      x,
      Y,
      z,
      2.8,
      2.29,
      h,
      h > 1.6 ? rust : plate,
    )
  }
  for (let i = 0; i < 3; i++) {
    const x = 78 + 5.54 * i
    equipment('tank-' + (i + 1), 'Coolant tank ' + (i + 1), x, Y, -43, () => {
      solid(x, -43, 3.42, 3.44, 8, 10.7)
      disk(x, 9.29, -43, 1.84, 2.61, sea, 1, 18)
      for (const h of [8.14, 8.6, 10.26, 10.59]) disk(x, h, -43, 1.91, 0.18, plate, 1, 18)
      for (const j of [-1, 1]) {
        const a = v(x + j * 1.45, 9, -42),
          b = v(a.x, 8, -39),
          radius = 0.153
        pipe(a, b, radius, ink)
        // Narrow slices follow the tube, including the open space below it.
        // The same surfaces support footsteps, sentries and weapon traces.
        if (!scene) {
          const count = 18,
            dz = (b.z - a.z) / count,
            dy = (b.y - a.y) / count
          const half = radius * Math.hypot(1, dy / dz)
          for (let n = 0; n < count; n++) {
            const z = a.z + (n + 0.5) * dz,
              y = a.y + (n + 0.5) * dy
            solid(a.x, z, 2 * radius, dz, y - half, y + half, {
              step: true,
              noClimb: true,
              strut: true,
            })
          }
        }
      }
    })
  }
  flush('Collector court', true)
  // The apron is confined to the level seaward side. Keep the stone
  // stairhead and the service yards beside the tanks and arrays clear.
  if (scene) markProp(pad)
  else registerProp(pad, 'Fighter landing pad', 'Buildings', 75.5, Y, -4, [])
  for (let x = 56; x <= 95; x += 3)
    for (let z = -10; z <= 2; z += 3) {
      panel(x, 7.95, z, 2.974, 0.126, 2.974, 0x657879, 0.17)
    }
  if (scene) markProp()
  flush('Station aprons')
  parkFighter(scene, solid, a)
  if (!scene) {
    // Attach only equipment supported by a building or its deck. The
    // coolant yard, solar arrays and exterior cabinets stand on the ground.
    for (const child of [
      stairs,
      'outpost-lab',
      'outpost-console-west',
      'outpost-console-east',
      'outpost-cabinet-west',
      'outpost-cabinet-east',
      'outpost-relief-table',
      'outpost-landing-cabinet',
    ]) {
      attachProp(station, child)
    }
    attachProp('outpost-lab', 'outpost-lab-stairs')
    attachProp('outpost-lab', 'outpost-dish')
    attachProp(pad, 'parked-fighter')
    addFoundation(pad, [
      { x: 75.5, z: -4, w: 42, d: 15, base: 7.887, h: 8.013, bridge: true, floorPanel: true },
    ])
  }
}
sites()
