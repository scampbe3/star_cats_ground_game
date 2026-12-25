import { markProp } from './placements.js'
import { ground } from './ground.js'
import { blocks, extras, stairs } from './districts.js'
import { atelier, v, tau, ivy } from './masonry.js'
import {
  alloy,
  iron,
  frame,
  teal,
  copper,
  ceramic,
  socket,
  hull,
  looseWire,
  wallPlates,
  wallFinish,
} from './alloy.js'
import { crossings } from './crossings.js'
const { min, max, cos, sin, PI } = Math
import { buildTerrain } from './terrain.js'
export function landscape(scene, plants) {
  buildTerrain(scene, plants)
  crossings(scene, plants)
  const raw = atelier(scene, 807, true)
  const { block, disk, flush, random: r, color } = raw
  const [light, dark, sand, red] = alloy
    ? [ceramic, iron, frame, copper]
    : [0xcab285, 0x815d45, 0xa98966, 0x9c6340]
  const blue = 0x263c47,
    ivory = 0xcbd3c8,
    rust = 0xc0692e
  // The collider reaches below grade. Found each plinth on the lowest
  // corner of its own patch of ground, then span the entire vertical
  // distance between that plinth and the underside of the roof.
  for (const b of extras) {
    markProp(b)
    const { x, z, h, d } = b
    if (b.column || b.lintel) raw.finish(b.lintel ? 0.91 : 0.71 + 0.22 * sin(x + z))
    if (b.column) {
      const corners = [-1, 1].flatMap((i) => [-1, 1].map((j) => ground(x + 0.75 * i, z + 0.75 * j)))
      const toe = min(...corners) - 0.28,
        foot = max(...corners) + 0.24
      block(x, (toe + foot) * 0.5, z, 1.42, foot - toe, 1.42, sand, 0, 0.1, 0.029, 0, 0.033)
      disk(x, foot + 0.022, z, 0.79, 0.159, light, 0, 16, 0.734)
      disk(x, foot + 0.131, z, 0.71, 0.127, red, 0, 16, 0.675)
      disk(x, foot + 0.231, z, 0.67, 0.121, light, 0, 16, 0.646)
      const start = foot + 0.248,
        end = h - 0.528,
        n = Math.ceil((end - start) / 0.93),
        step = (end - start) / n
      for (let j = 0; j < n; j++) {
        const rad = 0.65 - (0.069 * j) / n
        disk(
          x,
          start + (j + 0.5) * step,
          z,
          rad,
          step + 0.016,
          color(sand, 0.79 + r() * 0.31),
          0,
          16,
          rad - 0.018,
        )
      }
      for (const [t, r] of [
        [0.17, 0.835],
        [0.33, 0.76],
        [0.485, 0.644],
      ])
        disk(x, h - t, z, r, 0.196, light, 0, 16)
      block(x, h - 0.055, z, 1.62, 0.169, 1.66, light, 0, 0.03)
      if (alloy)
        for (const s of [-1, 1]) {
          const len = end - start
          block(x, (end + start) * 0.5, z + s * 0.571, 0.656, len, 0.206, iron, 0, 0.082)
          block(x, (end + start) * 0.5, z + s * 0.671, 0.449, len - 0.26, 0.079, teal, 0, 0.047)
          block(x, end - 0.685, z + s * 0.704, 0.153, 0.72, 0.055, socket, 0, 0.022)
          if (sin(x + z + s) > 0.16)
            looseWire(raw, (u, y, t) => v(x + u, end - 0.58 + y, z + s * (0.74 + t)), 0.68, s)
          for (let j = 0; j < 3; j++)
            block(
              x,
              start + 0.44 + 0.13 * j,
              z + s * 0.718,
              0.33,
              0.068,
              0.045,
              j === 2 ? iron : socket,
              0,
              0.011,
            )
        }
      for (const a of [r() * tau, r() * tau]) {
        const xx = x + cos(a) * 0.829,
          zz = z + sin(a) * 0.829
        if (zz < 30) plants.tuft(xx, ground(xx, zz) - 0.02, zz, 0.91 + r() * 0.76)
      }
    } else if (b.lintel) {
      for (let j = 0; j < 7; j++)
        block(
          x - 3.69 + j * 1.23,
          h - 0.38,
          z,
          1.223,
          0.74,
          d - 0.45,
          color(sand, 0.8 + 0.3 * r()),
          0,
          0.03,
          0.04,
        )
      for (let j of [-1, 1]) {
        block(x, h - 0.09, z + 2.83 * j, 8.9, 0.23, 0.42, light, 0, 0.03, 0.027)
        if (alloy) {
          block(x, h - 0.445, z + j * 2.74, 8.67, 0.438, 0.382, iron, 0, 0.062)
          for (let k = -2; k <= 2; k++) {
            const bare = sin(x + z + j + 3.21 * k) > 0.31
            block(
              x + 1.683 * k,
              h - 0.447,
              z + j * 2.932,
              1.58,
              0.258,
              0.093,
              bare ? socket : k === 0 ? copper : teal,
              0,
              0.042,
            )
            block(
              x + 1.683 * k,
              h - 0.443,
              z + j * 2.978,
              bare ? 0.21 : 0.77,
              0.062,
              0.03,
              bare ? frame : socket,
              0,
              0.014,
            )
          }
        } else
          for (let k = 0; k < 16; k++)
            block(x - 4.11 + 0.541 * k, h - 0.299, z + j * 2.8, 0.17, 0.263, 0.266, red, 0, 0.024)
        for (let k = 0; k < 5; k++)
          plants.vine(x + (r() - 0.5) * 8.4, h, z + j * 3, 0.66 + r() * 2.1)
      }
      for (let j = 0; j < 5; j++)
        block(
          x - 3.3 + j * 0.84,
          h + 0.084 + j * 0.132,
          z,
          0.85,
          0.3 + j * 0.27,
          4.47,
          sand,
          0,
          0.17,
          0.047,
          0,
          0.091,
        )
      if (x === -24) ivy(raw, plants, (u, k, d) => v(x + u - 2, h + k, z + 3.03 + d), 3.6, 3.8, 371)
      if (x === 23)
        ivy(raw, plants, (u, k, d) => v(x + u + 2.5, h + k, z + 3.03 + d), 2.94, 4.23, 781)
    }
  }
  markProp()
  flush('Halls of the watch', true)
  for (const b of [...blocks, ...extras.filter((b) => b.parapet && !b.lab)]) {
    markProp(b)
    const { x, z, h, w, d, base } = b
    raw.finish(wallFinish(x, z))
    const depth = b.parapet
      ? h - base
      : max(
          h - base + 0.24,
          ...[-1, 1].flatMap((i) =>
            [-1, 1].map((j) => h - ground(x + w * 0.5 * i, z + d * 0.5 * j) + 0.075),
          ),
        )
    const count = Math.ceil(depth / 0.65),
      wide = w > d,
      num = Math.ceil(max(w, d) / 1.8)
    for (let j = 0; j < count; j++) {
      const shade = j % 2 ? 0.94 : 1
      for (let k = 0; k < num; k++) {
        const off = (k - (num - 1) * 0.5) / num
        block(
          x + (wide ? w * off : 0),
          h - 0.13 - ((j + 0.5) * (depth - 0.13)) / count,
          z + (wide ? 0 : d * off),
          w / (wide ? num : 1) - 0.009,
          (depth - 0.13) / count + 0.024,
          d / (wide ? 1 : num) - 0.009,
          color(sand, shade * (0.87 + r() * 0.24)),
          0,
          0.048,
          0.018,
          0,
          0.039,
        )
      }
    }
    block(
      x,
      h - 0.071,
      z,
      w + 0.04,
      0.15,
      d + 0.04,
      color(light, 0.79 + r() * 0.2),
      0,
      0.056,
      0.023,
      0,
      0.041,
    )
    if (alloy) wallPlates(raw, x, z, w, d, base, h)
    if (r() < 0.42) plants.vine(x, h, z + d / 2 + 0.027, 0.49 + r() * 0.43)
  }
  markProp()
  flush('Broken retaining walls', true)
  for (const b of [...extras, ...stairs]) {
    if (!b.hall && !b.lab) continue
    markProp(b)
    const { x, z, w, d, h, base, lab } = b,
      k = lab ? 1 : 0
    if (lab) raw.finish()
    else raw.finish(0.72 + 0.19 * cos(x + z))
    if (b.landing) {
      // Full-height return at the stairhead. Keep the east edge open
      // and end the cap against the lab's existing roof trim.
      block(x, (base + h - 0.12) * 0.5, z, w, h - base - 0.12, d, blue, 0, 0.062, 0.015, k)
      block(x - 0.023, h - 0.065, z, w - 0.046, 0.13, d, ivory, 0, 0.045, 0.012, k)
      for (let j = -1; j <= 1; j++)
        block(x - 0.03, h - 0.012, z + j * 0.895, 2.88, 0.04, 0.875, 0x778584, 0, 0.026, 0, k)
      for (let j = -1; j <= 1; j++) {
        block(x - 1.516, h + 0.005, z + j * 0.88, 0.075, 0.018, 0.62, 0xffb962, 0, 0, 0, 2)
        block(x - 1.63, base + 1.8, z + j * 0.92, 0.068, 3.42, 0.75, 0x415765, 0, 0.02, 0, k)
      }
      block(x - 1.65, h - 0.26, z, 0.054, 0.11, 2.78, rust, 0, 0.01, 0, k)
    } else if (b.bridge) {
      // Reserve the lower 14 cm of the slab for real recessed coffers
      // and fixture housings. The rib undersides meet the collision plane.
      block(x, h - 0.18, z, w, 0.36, d, lab ? blue : dark, 0, 0.09, 0.04, k)
      for (let i of [-1, 1]) {
        block(
          x,
          h - 0.15,
          z + i * 3.88,
          w + 0.17,
          0.19,
          0.28,
          lab ? ivory : light,
          0,
          0.03,
          0.02,
          k,
        )
        block(x + i * 4.41, h - 0.14, z, 0.26, 0.17, 7.87, lab ? ivory : light, 0, 0.02, 0.013, k)
        block(x + i * 4.25, h - 0.407, z, 0.36, 0.186, 7.85, lab ? rust : sand, 0, 0.01, 0, k)
        if (lab) block(x + i * 4.52, h - 0.29, z, 0.066, 0.039, 7.56, 0x8ad8f0, 0, 0, 0, 2)
        else for (let t = 0; t < 5; t++) plants.vine(x + 4.55 * i, h, z + 6 * r() - 3, 1 + r())
      }
      for (let i = -3; i <= 3; i++)
        for (let j = -3; j <= 3; j++) {
          block(
            x + i * 1.2,
            h - 0.018,
            z + j * 1.1,
            1.19,
            0.056,
            1.093,
            lab ? 0x778584 : color(light, 0.79 + 0.2 * r()),
            0,
            0.025,
            0,
            k,
          )
        }
      if (lab) researchBay(raw, x, h - 3.92, z)
      else bathHouse(raw, plants, x, h - 3.92, z)
    } else if (b.step) {
      // Keep the riser below the tread and behind its overhanging nose.
      const riser = h - base - 0.088
      block(x, base + riser * 0.5, z, w, riser, d, lab ? blue : sand, 0, 0.016, 0.017, k)
      block(x, h - 0.054, z, w + 0.03, 0.108, d + 0.032, lab ? ivory : light, 0, 0.013, 0.007, k)
      if (lab)
        for (const i of [-1, 1])
          block(
            x + i * 1.41,
            h - 0.051,
            z + d * 0.5 + 0.019,
            0.3,
            0.076,
            0.025,
            0xffb962,
            0,
            0,
            0,
            2,
          )
    } else if (b.parapet) {
      // These are narrower than a structural pier.
      if (!lab) continue
      block(x, (base + h - 0.18) / 2, z, w, h - base - 0.18, d, blue, 0, 0.06, 0.018, 1)
      block(x, h - 0.1, z, w + 0.036, 0.2, d + 0.04, ivory, 0, 0.05, 0.014, 1)
      for (let i of [-1, 1])
        block(x + i * w * 0.5, h - 0.31, z, 0.04, 0.095, d - 0.28, rust, 0, 0, 0, 1)
    } else if (lab) {
      // The ivory cheeks own the outer faces. Recess the dark web on both
      // axes and end the whole shaft inside the orange capital.
      const shaft = h - base - 0.25
      block(x, base + shaft / 2, z, w - 0.27, shaft, d - 0.04, blue, 0, 0.028, 0.015, 1)
      for (const s of [-1, 1]) {
        block(x + s * 0.62, base + shaft / 2, z, 0.2, shaft, d, ivory, 0, 0.043, 0.02, 1)
        block(
          x,
          (base + h) * 0.5,
          z + s * 0.732,
          0.45,
          h - base - 0.28,
          0.041,
          0x5b706d,
          0,
          0,
          0,
          1,
        )
        block(x, h - 0.69, z + s * 0.767, 0.3, 0.16, 0.042, 0xffae44, 0, 0, 0, 2)
      }
    } else {
      for (let j = 0; j < 5; j++)
        block(
          x,
          base + 0.34 + j * 0.681,
          z,
          w,
          0.71,
          d,
          color(sand, 0.79 + r() * 0.22),
          0,
          0.091,
          0.04,
          0,
          0.02,
        )
      for (let y of [base + 0.12, h - 0.12]) block(x, y, z, 1.66, 0.24, 1.7, light, 0, 0.062, 0.031)
    }
  }
  markProp()
  flush('Stair galleries', true)
}

// A votive shell mosaic in the old baths. The ribs of the ceiling
// spring in both directions from the four original corner piers.
function bathHouse(raw, plants, x, y, z) {
  const { block, disk, face, color, random: r } = raw
  const [shell, clay, bronze, blue, grout] = alloy
    ? [ceramic, iron, copper, teal, socket]
    : [0xd5c79e, 0x995e41, 0xb38654, 0x3f766f, 0x384f4a]
  const slab = (u, h, t, w, k, d, c, cut = 0.025) =>
    block(x + u, y + h, z + t, w, k, d, c, 0, cut, 0.011)
  slab(0, -0.026, 0, 8.72, 0.109, 7.83, alloy ? iron : 0x786752, 0.112)
  for (let i = -4; i <= 4; i++)
    for (let j = -4; j <= 4; j++) {
      const t = z + j * 0.867,
        s = x + i * 0.96
      if (i * i + j * j < 3) continue
      block(
        s,
        y + 0.01,
        t,
        0.946,
        0.043,
        0.861,
        color(r() < 0.3 ? (alloy ? frame : 0x95805e) : alloy ? hull : 0xb6a078, 0.65 + r() * 0.35),
        0,
        0.034,
        0.007,
        0,
        0.005,
      )
    }
  disk(x, y + 0.009, z, 2.381, 0.059, grout, 0, 56)
  const up = v(0, 1, 0)
  const point = (r, a) => v(x + sin(a) * r, y + 0.041, z + cos(a) * r)
  for (const [lo, hi, n, c] of [
    [0.023, 0.27, 12, bronze],
    [0.284, 0.38, 14, shell],
    [0.402, 1.44, 14, blue],
    [1.453, 1.59, 38, shell],
    [1.612, 1.977, 56, clay],
    [1.991, 2.11, 72, shell],
    [2.121, 2.306, 78, blue],
  ]) {
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        b = (tau * (i + 1)) / n,
        t = (a + b) * 0.5
      if (r() < 0.031) continue
      const l = point(lo, a + 0.006),
        s = point(lo, b - 0.006),
        e = point(hi, a + 0.005),
        f = point(hi, b - 0.005)
      if (n === 14 && c === blue) {
        const tip = point(hi, t),
          l1 = point(0.996, a + 0.025),
          s1 = point(0.996, b - 0.025)
        face(
          [l, l1, tip, s1, s],
          color(i % 2 ? 0x87af9b : 0x608687, 0.85 + r() * 0.35),
          0,
          null,
          up,
        )
        face([tip, e, l1], color(shell, 0.68 + r() * 0.34), 0, null, up)
        face([tip, s1, f], color(shell, 0.78 + r() * 0.26), 0, null, up)
      } else if (n === 56) {
        const p = point(hi, t)
        face([l, s, p], color(c, 0.76 + 0.38 * r()), 0, null, up)
        face([p, f, s], shell, 0, null, up)
        face([l, e, p], shell, 0, null, up)
      } else face([l, e, f, s], color(c, 0.61 + r() * 0.48), 0, null, up)
    }
  }
  for (let i = -2; i <= 2; i++) {
    slab(i * 1.792, 3.498, 0, 0.223, 0.147, 7.94, alloy ? frame : 0xaa906a)
    slab(0, 3.5, i * 1.568, 8.84, 0.161, 0.23, shell)
    if (i === 2) continue
    for (let j = -2; j < 2; j++) {
      const u = 1.792 * (i + 0.5),
        t = 1.568 * (j + 0.5)
      slab(u, 3.548, t, 1.41, 0.05, 1.206, clay, 0.212)
      disk(x + u, y + 3.522, z + t, 0.395, 0.038, bronze, 0, 10)
      disk(x + u, y + 3.494, z + t, 0.182, 0.064, 0x669485, 0, 10, 0.27)
    }
  }
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      const u = 3.52 * i,
        t = 3.12 * j
      slab(u, 3.393, t, 1.62, 0.19, 1.666, bronze, 0.1)
      slab(u, 3.247, t, 1.565, 0.132, 1.586, clay, 0.053)
      slab(u, 0.334, t, 1.475, 0.193, 1.52, grout, 0.089)
      for (let s of [-1, 1]) {
        slab(u - 0.71 * i, 1.791, t + 0.464 * s, 0.087, 2.81, 0.126, shell)
        slab(u + 0.454 * s, 1.791, t - 0.732 * j, 0.146, 2.81, 0.081, shell)
      }
      for (let k = 0; k < 4; k++) {
        const a = k * 1.53 + r() * 0.52
        plants.tuft(
          x + u + i * 1.04 * cos(a),
          y + 0.01,
          z + t + j * 1.1 * sin(a),
          1.32 + r() * 0.64,
        )
      }
    }
  // The back of the stair is a carved reredos, visible from the north.
  for (let i of [-1, 1]) {
    slab(1.351 * i, 1.71, 3.994, 0.183, 3.42, 0.135, shell)
    slab(0, 1.71 + i * 1.369, 3.974, 2.83, 0.184, 0.126, clay)
  }
  for (const [radius, d, c] of [
    [1.07, 0.031, bronze],
    [0.96, 0.048, shell],
    [0.895, 0.063, grout],
    [0.31, 0.092, bronze],
  ]) {
    raw.pipe(v(x, y + 1.691, z + 4.038), v(x, y + 1.691, z + 4 - d), radius, c, 0, 24)
  }
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6
    const b = (u, t) => v(x + cos(u) * t, y + 1.691 + sin(u) * t, z + 3.932)
    face(
      [b(a - 0.19, 0.34), b(a, 0.805), b(a + 0.19, 0.34)],
      j % 2 ? blue : shell,
      0,
      null,
      v(0, 0, -1),
    )
  }
  ivy(raw, plants, (u, k, d) => v(x + u + 2.56, y + 3.925 + k, z - 4.014 - d), 2.51, 3.34, 117)
  ivy(raw, plants, (u, k, d) => v(x + u - 3.12, y + 3.925 + k, z + 4.014 + d), 2.12, 3.89, 217)
  ivy(raw, plants, (u, k, d) => v(x - 4.53 - d, y + 3.925 + k, z + u + 0.44), 3.82, 2.27, 313)
}

// A flush service turntable surrounded by instrument racks. All grilles,
// conduits and luminous strips are backed by the deck, roof or a pier.
function researchBay(raw, x, y, z) {
  const { block, disk, beam, face, pipe } = raw
  const pearl = 0xcdd5ca,
    slate = 0x415765,
    dark = 0x172c36,
    cyan = 0x86ebef,
    amber = 0xffb953,
    orange = 0xe07c34
  const box = (u, h, t, w, k, d, c, kind = 1, cut = 0) =>
    block(x + u, y + h, z + t, w, k, d, c, 0, cut, cut * 0.31, kind)
  // The lower station's existing metal roof has 35 mm of raised ribs.
  // Seat the turntable above those ribs, keeping the ceiling unchanged.
  y += 0.042
  box(0, -0.048, 0, 8.93, 0.15, 7.943, dark, 1, 0.134)
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      box(
        i * 1.27,
        0.016,
        j * 1.125,
        1.244,
        0.033,
        1.096,
        i % 3 === 0 || j % 3 === 0 ? 0x53646a : 0x697d80,
        1,
        0.052,
      )
    }
  for (let i of [-1, 1]) {
    box(2.433 * i, 0.03, 0, 0.121, 0.016, 7.81, orange)
    box(0, 0.031, 2.19 * i, 8.84, 0.019, 0.113, orange)
    for (let j = -2; j <= 2; j++) {
      box(j * 0.91, 0.038, 2.822 * i, 0.78, 0.017, 0.08, pearl)
      box(3.167 * i, 0.038, j * 0.82, 0.072, 0.017, 0.68, pearl)
    }
  }
  for (const [r, h, c] of [
    [2.1, 0.039, dark],
    [1.812, 0.045, pearl],
    [1.72, 0.05, slate],
    [1.59, 0.056, dark],
  ]) {
    disk(x, y + 0.015, z, r, (h - 0.015) * 2, c, 1, 32)
  }
  for (let i = -9; i <= 9; i++) {
    const w = 2 * Math.sqrt(1.55 ** 2 - (i * 0.159) ** 2)
    box(0, 0.056, i * 0.159, w, 0.013, 0.086, slate)
  }
  for (let i of [-1, 1]) box(0.71 * i, 0.061, 0, 0.079, 0.014, 2.72, pearl)
  const up = v(0, 1, 0)
  for (let i = 0; i < 32; i++) {
    const p = (r, t) =>
      v(x + sin(((i + t) * tau) / 32) * r, y + 0.044, z + cos(((i + t) * tau) / 32) * r)
    const c = i % 8 < 3 ? orange : i % 8 === 5 ? cyan : slate
    face(
      [p(1.824, 0.09), p(2.03, 0.09), p(2.03, 0.89), p(1.824, 0.89)],
      c,
      c === cyan ? 2 : 1,
      null,
      up,
    )
  }
  y -= 0.042
  for (let i of [-1, 1]) {
    box(i * 3.53, 3.49, 0, 1.54, 0.14, 7.91, dark)
    box(0, 3.51, i * 3.11, 8.96, 0.136, 1.37, slate)
    box(i * 2.14, 3.51, 0, 0.68, 0.149, 7.91, pearl, 1, 0.07)
    for (let j = -1; j <= 1; j++) {
      box(i * 2.14, 3.447, j * 2.52, 0.542, 0.045, 2.28, dark, 1, 0.038)
      box(i * 2.14, 3.436, j * 2.52, 0.176, 0.037, 2.11, cyan, 2, 0.03)
    }
    for (const a of [2.62, 2.763])
      pipe(
        v(x - a * i, y + 3.48, z - 3.96),
        v(x - a * i, y + 3.48, z + 3.96),
        0.067,
        a < 2.7 ? orange : slate,
        1,
        6,
      )
  }
  disk(x, y + 3.506, z, 1.54, 0.132, dark, 1, 24)
  disk(x, y + 3.471, z, 1.249, 0.076, cyan, 2, 24)
  disk(x, y + 3.463, z, 1.08, 0.088, slate, 1, 24)
  // The backs of the upper steps now face into the west opening.
  markProp('outpost-lab-stairs')
  const vent = (u, h, t, w, k, d, c, ...rest) =>
    box(-4.5 + 3.99 - t, 0.87 * h, u - 0.4, d, 0.87 * k, w, c, ...rest)
  vent(0, 1.654, 3.973, 2.94, 3.131, 0.077, slate, 1, 0.042)
  for (let side of [-1, 1]) {
    const u = side * 0.694
    vent(u, 1.633, 3.931, 1.164, 2.633, 0.051, dark)
    for (let j = 0; j < 16; j++)
      vent(u, 0.545 + j * 0.129, 3.905, 1.046, 0.081, 0.034, j % 6 === 0 ? 0x678182 : slate)
    vent(u, 2.743, 3.879, 1.13, 0.145, 0.071, orange)
    vent(u, 2.741, 3.842, 0.802, 0.048, 0.022, amber, 2)
    vent(side * 1.287, 1.607, 3.917, 0.099, 2.815, 0.077, pearl)
  }
  // One different telemetry trace per pier, on the inward-facing side.
  markProp('outpost-lab')
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      const t = 3.12 * j,
        u = 2.8 * i
      const trim = (h, s, k, d, c, kind = 1) => box(u - i * 0.067, h, t + s, 0.032, k, d, c, kind)
      box(u, 1.662, t, 0.126, 3.26, 1.143, dark, 1, 0.032)
      box(u + 0.72 * i, 3.275, t, 1.48, 0.33, 1.52, orange, 1, 0.077)
      for (let side of [-1, 1]) {
        trim(1.66, 0.544 * side, 3.22, 0.067, pearl)
      }
      for (let n = 0; n < 7; n++) trim(0.284 + n * 0.09, 0, 0.037, 0.788, slate)
      trim(1.089, 0, 0.108, 0.94, orange)
      trim(1.718, 0, 1.0, 0.944, 0x194553)
      trim(2.367, 0, 0.08, 0.825, cyan, 2)
      for (let k = 0; k < 6; k++) {
        trim(2.594 + k * 0.092, 0, 0.048, 0.878, slate)
        trim(1.373 + k * 0.134, 0.25, 0.055, 0.17 + 0.08 * sin(k + i), k % 3 ? cyan : amber, 2)
      }
      const sample = (a) =>
        v(
          x + u - i * 0.098,
          y + 1.74 + 0.183 * sin(a * 0.73 + j) + 0.047 * sin(a * 1.71 + i),
          z + t - 0.403 + 0.039 * a,
        )
      for (let k = 0; k < 13; k++) beam(sample(k), sample(k + 1), 0.019, 0.014, cyan, 2)
      box(u - i * 0.062, 0.131, t, 0.075, 0.213, 1.04, slate, 1, 0.025)
    }
}
