import { atelier, v, tau, ivy } from './masonry.js'
import {
  alloy,
  iron,
  frame,
  copper,
  ceramic,
  hull,
  socket,
  teal,
  gold,
  wallPlates,
  wallFinish,
} from './alloy.js'
import { ground } from './ground.js'
import { canalX, bridges, bridgeParts, vaults, archNodes, highSpan } from './span.js'
import { markProp } from './placements.js'
export function crossings(scene, plants) {
  const { block, flush, color, finish, random: r } = atelier(scene, 789, true)
  const stone = alloy ? frame : 0x9f8366,
    cap = alloy ? teal : 0xd1b589
  for (const i of [-1, 1]) {
    markProp(i < 0 ? 'canal-bank-west' : 'canal-bank-east')
    const x = canalX + i * 4.52
    finish(0.69)
    block(x, -0.074, 0, 0.88, 4.92, 32, alloy ? iron : 0x625f49)
    for (let k = 0; k < 16; k++) {
      const z = 2 * k - 15
      finish(0.73 + 0.24 * Math.cos(z * 0.41 + i))
      for (let j = 0; j < 6; j++) {
        const c = j === 5 ? cap : j === 0 ? (alloy ? iron : 0x565443) : stone
        block(
          x,
          -2 + j * 0.8,
          z,
          0.97,
          0.798,
          1.998,
          color(c, 0.68 + 0.3 * r()),
          0,
          0.052,
          0.023,
          0,
          0.022,
        )
      }
      if (k % 3 === 0) {
        block(x - i * 0.5, -0.04, z, 0.29, 4.79, 0.63, alloy ? hull : stone, 0, 0.05, 0.026)
        for (const y of [1.71, -2.17])
          block(x - i * 0.54, y, z, 0.35, 0.27, 0.88, alloy ? iron : cap, 0, 0.033, 0.018)
        if (alloy) {
          block(x - i * 0.639, -0.22, z, 0.085, 3.62, 0.253, socket, 0, 0.038)
          block(x - i * 0.676, 1.19, z, 0.038, 0.551, 0.111, copper)
        }
      }
      if (k % 4 !== 0) plants.vine(x - i * 0.51, 2.37, z + 0.4, 0.75 + 2 * r())
      for (let j = 0; j < 5; j++)
        plants.tuft(x - i * (0.75 + 0.6 * r()), -2.43, z + r(), 0.51 + r())
    }
    for (const z of [-19, 19])
      for (let k = 0; k < 7; k++) {
        const a = x - i * (0.57 + 0.39 * r()),
          b = z - 3 + k
        block(
          a,
          ground(a, b) - 0.28,
          b,
          0.4 + r() * 0.52,
          0.94,
          1.3,
          color(stone, 0.8),
          0,
          0.16,
          0.062,
          0,
          0.08,
        )
      }
  }
  markProp()
  flush('Canal masonry', true)
  stoneCrossings(scene, plants)
  highCrossing(scene)
}

function stoneCrossings(scene, plants) {
  const raw = atelier(scene, 418, true)
  const { face, block, shell, flush, color, random: r } = raw
  const [cap, base, clay, vein] = alloy
    ? [hull, iron, copper, frame]
    : [0xd1b589, 0x9f8366, 0x96694d, 0x846147]
  const shade = (c) => color(c, 0.73 + 0.29 * r())
  const chip = (x, y, z, size) => {
    const s = size * (0.31 + 0.69 * r())
    block(
      x,
      y + 0.201 * s,
      z,
      s * 1.29,
      0.794 * s,
      s * 0.93,
      shade(r() < 0.6 ? cap : base),
      r() * tau,
      0.266 * s,
      0,
      0,
      s * 0.16,
    )
  }
  for (const b of bridges) {
    if (b.highland) continue
    markProp(b)
    const { x, z, w, h, broken } = b
    raw.finish(broken ? 0.93 : 0.57)
    const s = Math.sign(x - canalX),
      lip = x - s * w * 0.5,
      n = broken ? 4 : 10
    const setback = broken ? 0.327 : 0.02
    block(
      x + s * setback * 0.5,
      h - 0.268,
      z,
      w - setback,
      0.426,
      4.97,
      shade(base),
      0,
      0.041,
      0.026,
    )
    for (let j = 0; j < n; j++)
      for (let t = -1; t <= 1; t++) {
        const u = x + ((j + 0.5 - n / 2) * w) / n
        const torn = broken && j === (s === 1 ? 0 : n - 1)
        const gap = torn ? 0.3 + 0.113 * r() : 0
        block(
          u + (s * gap) / 2,
          h - 0.077,
          z + 1.593 * t,
          w / n - 0.006 - gap,
          0.158,
          1.584,
          shade(cap),
          0,
          torn ? 0.106 : 0.037,
          0.021,
          0,
          torn ? 0.054 : 0.01,
        )
        if (alloy && t && !torn) {
          block(u, h - 0.014, z + 2.128 * t, w / n - 0.038, 0.051, 0.109, teal)
          block(u, h - 0.007, z + 1.984 * t, w / n - 0.147, 0.043, 0.091, broken ? copper : ceramic)
          if (broken || j % 4 === 0)
            block(u, h + 0.008, z + 1.765 * t, (w / n) * 0.4, 0.02, 0.126, gold)
        }
      }
    for (const t of [-1, 1]) {
      const edge = z + t * 2.382
      const count = broken ? 3 : 8
      for (let j = 0; j < count; j++) {
        const cut = broken && j === (s === 1 ? 0 : count - 1) ? 0.206 + 0.171 * r() : 0
        const u = x + ((j + 0.5 - count / 2) * w) / count + s * cut * 0.5
        block(
          u,
          h - 0.124,
          edge,
          w / count - cut,
          0.261,
          0.292,
          shade(cap),
          0,
          0.034,
          0.017,
          0,
          0.023,
        )
        block(u, h - 0.256, edge, w / count - cut, 0.083, 0.34, shade(clay), 0, 0.015, 0.008)
      }
      if (!broken) {
        for (let i = 0; i < 4; i++)
          plants.vine(x + (r() - 0.5) * 7.73, h - 0.12, edge + t * 0.16, 0.45 + 1.08 * r())
      } else {
        // Fractured paving and exposed bed stones. Everything is on the
        // supported side of the lip, including the lower jagged teeth.
        for (let j = 0; j < 4; j++) {
          chip(lip + s * (0.51 + r() * 0.68), h - 0.016, z + t * (0.9 + r() * 0.91), 0.21)
        }
        plants.tuft(lip + s * 0.71, h - 0.02, z + t * 2.24, 0.74)
        plants.vine(lip + s * (0.36 + 0.81 * r()), h - 0.09, edge + t * 0.165, 0.65 + 1.5 * r())
      }
    }
    if (broken) {
      if (alloy)
        for (const k of [-1, 0, 1]) {
          const u = lip + s * 0.715,
            t = z + 1.31 * k
          const end = lip + s * (0.056 + 0.06 * (k + 1))
          raw.pipe(v(u, h - 0.501, t), v(end, h - 0.542, t), 0.129, iron, 0, 10)
          raw.pipe(v(end, h - 0.542, t), v(end - s * 0.047, h - 0.548, t), 0.096, copper, 0, 10)
        }
      // Individual fragments of lime mortar remain under the displaced
      // stones. Their broken ends are visible when jumping the breach.
      for (let j = 0; j < 11; j++) {
        const d = 0.445,
          t = z + (j - 5) * d
        const crack = j === 5 ? 0 : 0.02 + 0.141 * r()
        const ring = (y, cut, wear) =>
          [
            [-1, 0],
            [-1, 1],
            [1, 1],
            [1, 0],
          ].map(([k, a]) => {
            const inner = s === 1 ? !a : a
            const inset = inner ? (j === 5 ? 0 : crack + cut * r()) : 0.585 + 0.06 * r()
            return v(lip + s * inset, y - r() * wear, t + k * (d * 0.5 + 0.009))
          })
        shell(
          [
            ring(h - 0.524, 0.108, 0.068),
            ring(h - 0.372, 0.083, 0.087),
            ring(h - 0.098, 0.053, 0.052),
          ],
          shade(j % 2 ? base : clay),
          0,
          0.31,
        )
        shell(
          [
            ring(h - 0.191, 0.023, 0.016),
            ring(h - 0.079, 0.02, 0.034),
            ring(h + 0.003, 0.087, 0.025),
          ],
          shade(cap),
          0,
          0.16,
        )
        if (j !== 5) chip(lip + s * (0.343 + r() * 0.24), h - 0.021, t, 0.18)
      }
    }
  }
  // Side-by-side wedge stones join at a shared soffit. End faces close
  // the cut vaults so the fracture is also visible from the canal floor.
  for (const { deck, z, s, lo, hi, top, bottom } of vaults) {
    markProp(deck)
    raw.finish(0.77 + 0.18 * Math.cos(z))
    const c = shade(cap),
      bias = 0.03 * r()
    const inner = canalX + s * lo,
      outer = canalX + s * hi
    const height = (u, y) => Math.min(2.178, y + 0.318 + 0.057 * u)
    const q = (u, y, t) => v(u, y, z + t)
    const w0 = height(lo, top),
      w1 = height(hi, bottom)
    const depth = 2.517 + bias
    face(
      [
        q(inner, top, -depth),
        q(inner, top, depth),
        q(outer, bottom, depth),
        q(outer, bottom, -depth),
      ],
      color(c, 0.75),
      0,
      null,
      v(0, -1, 0),
    )
    for (const t of [-1, 1]) {
      const at = (u, y) => q(u, y, t * depth),
        dir = v(0, 0, t)
      const A = at(inner, top),
        B = at(outer, bottom),
        C = at(outer, w1),
        D = at(inner, w0)
      face([A, B, C, D], c, 0, [0.71, 0.75, 1, 0.97], dir)
      face([C, D, at(inner, 2.193), at(outer, 2.193)], shade(base), 0, [0.82, 0.8, 1, 0.98], dir)
      if (alloy) {
        const stripe = (x, a, b, f) => q(x, a + (b - a) * f, t * (depth + 0.022))
        face(
          [
            stripe(inner, top, w0, 0.24),
            stripe(outer, bottom, w1, 0.24),
            stripe(outer, bottom, w1, 0.57),
            stripe(inner, top, w0, 0.57),
          ],
          teal,
          0,
          null,
          dir,
        )
      }
    }
    for (const [u, y, t] of [
      [inner, top, -s],
      [outer, bottom, s],
    ]) {
      face(
        [q(u, y, -depth), q(u, y, depth), q(u, 2.192, depth), q(u, 2.192, -depth)],
        shade(vein),
        0,
        null,
        v(t, 0, 0),
      )
    }
  }
  for (const part of bridgeParts) {
    const { x, z, w, d, h, base: y, spanPart } = part
    markProp(part)
    raw.finish(wallFinish(x, z))
    if (spanPart === 'coping') {
      for (let j = 0; j < 3; j++) {
        const u = x + ((j - 1) * w) / 3
        block(
          u,
          y + (h - y - 0.12) * 0.5,
          z,
          w / 3,
          h - y - 0.116,
          d,
          shade(base),
          0,
          0.043,
          0.021,
          0,
          0.043,
        )
        block(u, h - 0.083, z, w / 3, 0.186, d + 0.066, shade(cap), 0, 0.038, 0.02, 0, 0.019)
      }
      if (alloy) wallPlates(raw, x, z, w, d, y, h)
    } else if (spanPart === 'fracture') {
      block(x, (h + y) * 0.5, z, w, h - y + 0.03, d, shade(clay), 0, 0.14, 0.044, 0, 0.093)
      for (let i = 0; i < 4; i++)
        chip(x + r() * 0.34 - 0.17, h - 0.056, z + 0.15 * r() - 0.075, 0.166)
    } else if (spanPart === 'debris') {
      block(x, (h + y) * 0.5, z, w, h - y, d, shade(base), 0.092, 0.23, 0.024, 0, 0.087)
      block(x, h - 0.066, z, w, 0.171, d, shade(cap), -0.036, 0.17, 0.039, 0, 0.072)
      for (let i = 0; i < 29; i++) {
        const a = i * 2.398,
          t = 0.69 + 0.27 * r()
        const u = x + Math.sin(a) * t * w,
          q = z + Math.cos(a) * t * d
        chip(u, -2.391, q, 0.27)
        if (i % 6 === 1) plants.tuft(u, -2.427, q, 0.85)
      }
    }
  }
  markProp('east-bridge')
  ivy(raw, plants, (u, y, d) => v(canalX - 2.68 + u, 2.37 + y, 11.536 + d), 1.99, 1.58, 5917)
  ivy(raw, plants, (u, y, d) => v(canalX + 2.79 + u, 2.37 + y, 6.464 - d), 1.37, 1.57, 1751)
  markProp()
  flush('Old crossings', true)
}

// A tied arch over the fault. The deck carries tension between the two
// orange shoes. Short hangers and transverse frames tie the ribs together.
function highCrossing(scene) {
  markProp(highSpan)
  const { block, pipe, beam, face, flush, random: r, color } = atelier(scene, 1743)
  const { x, z, w, h, base } = highSpan
  const ink = 0x233542,
    dark = 0x152630,
    slate = 0x516a73,
    alloy = 0x7c9294
  const orange = 0xe1722e,
    oxide = 0xaa4a29,
    amber = 0xffcb74,
    ivory = 0xd8d6bc,
    cold = 0xc2f7f8
  const box = (x, y, z, w, h, d, c, cut = 0, bevel = 0, k = 1) =>
    block(x, y, z, w, h, d, c, 0, cut, bevel, k)
  const light = (x, y, z, w, h, d, c = amber) => box(x, y, z, w, h, d, c, 0, 0, 2)
  const ahead = v(0, 1, 0)
  for (const b of bridgeParts)
    if (b.spanPart === 'abutment') {
      const depth = b.h - b.base
      box(b.x, b.h - depth / 2, z, b.w, depth, b.d, ink, 0.21)
      for (const s of [-1, 1]) {
        const u = b.x - s * 0.71
        box(u, b.h - depth / 2, z, 0.59, depth, b.d + 0.12, alloy, 0.113)
        for (const f of [-1, 1]) box(u, b.h - depth / 2, z + f * 2.496, 0.18, depth, 0.136, oxide)
      }
      for (let i = 0; i < 5; i++) {
        box(b.x, b.h - 1 - i * 2.77, z, 2.14, 0.24, 5.13, slate, 0.119)
      }
      box(b.x, base - 0.27, z, 2.2, 0.66, 5.28, orange, 0.174, 0.063)
      box(b.x, base - 0.51, z, 2.24, 0.147, 5.36, ivory, 0.135)
    }
  // Steel spine, paired outer edge girders and utility runs beneath.
  box(x, h - 0.571, z, w, 0.872, 4.96, ink, 0.067)
  for (const s of [-1, 1]) {
    const rail = z + s * 2.349
    box(x, h - 0.302, rail, w, 0.322, 0.37, ivory, 0.049, 0.036)
    box(x, h - 0.887, rail, w, 0.663, 0.356, slate)
    box(x, h - 0.856, rail + s * 0.171, w, 0.33, 0.052, dark)
    box(x, h - 1.124, rail, w, 0.219, 0.416, ivory)
    for (let i = 0; i < 3; i++) {
      const t = z + s * (0.33 + i * 0.508)
      pipe(
        v(x - w * 0.5, base + 0.163, t),
        v(x + w * 0.5, base + 0.163, t),
        0.123,
        i === 0 ? slate : i === 1 ? orange : alloy,
        1,
        8,
      )
    }
  }
  const bay = w / 18
  for (let i = 0; i < 18; i++) {
    const u = x + (i - 8.5) * bay
    box(u, base + 0.147, z, 0.316, 0.267, 4.916, ink, 0.032)
    for (const s of [-1, 1]) {
      box(u, h - 0.832, z + s * 2.532, 0.16, 0.577, 0.088, i % 3 === 0 ? orange : alloy)
      light(u + 0.19, h - 0.843, z + s * 2.558, 0.077, 0.14, 0.036)
    }
    // Segmented non-slip ceramic plates flank a recessed axial channel.
    for (const s of [-1, 1]) {
      const t = z + s * 1.17
      box(
        u,
        h - 0.084,
        t,
        bay - 0.022,
        0.168,
        2.278,
        color(i % 3 === 0 ? alloy : 0x6a8186, 0.922 + r() * 0.107),
        0.088,
        0.017,
      )
      box(u, h - 0.026, z + s * 2.414, bay - 0.015, 0.119, 0.222, slate, 0.023)
      box(u, h - 0.019, z + s * 1.395, bay - 0.034, 0.051, 0.112, i % 3 === 0 ? ivory : orange)
      for (const side of [-1, 1])
        box(u + side * 0.659, h - 0.011, z + s * 0.24, 0.154, 0.036, 0.086, slate)
      if (i % 3 === 0) {
        box(u, h - 0.012, z + s * 1.19, 0.544, 0.04, 0.129, ink)
        light(u, h + 0.008, z + s * 1.19, 0.369, 0.018, 0.066, cold)
      }
    }
    if (i === 1 || i === 16 || i === 8 || i === 9) {
      const s = i < 9 ? -1 : 1
      for (let j = 0; j < 2; j++) {
        const at = (a, b) => v(u + s * (a + j * 0.4), h + 0.012, z + b)
        for (const t of [-1, 1])
          face(
            [at(-0.38, 0), at(-0.11, 0.512 * t), at(0.072, 0.512 * t), at(-0.19, 0)],
            ivory,
            1,
            null,
            ahead,
          )
      }
    }
  }
  for (const b of bridgeParts) {
    const { x: u, z: t, w, d, base: y, h: top, spanPart: kind } = b,
      k = top - y
    const s = Math.sign(t - z)
    if (kind === 'sill') {
      box(u, y + 0.341, t, w, 0.714, d, ink, 0.044)
      box(u, y + 0.781, t, w, 0.201, d + 0.05, orange, 0.031, 0.017)
      box(u, y + 0.888, t, w - 0.05, 0.043, d + 0.014, ivory)
      for (const side of [-1, 1]) {
        box(u, y + 0.387, t + side * 0.113, w - 0.243, 0.37, 0.076, slate, 0.022)
        box(u, y + 0.422, t + side * 0.151, w - 0.388, 0.086, 0.024, alloy)
        light(u, y + 0.778, t + side * 0.151, w * 0.45, 0.044, 0.037)
      }
    } else if (kind === 'shield') {
      box(u, y + k / 2, t, w, k, d, ink, 0.144, 0.065)
      box(u, top - 0.283, t, w + 0.017, 0.442, d + 0.024, ivory, 0.115, 0.028)
      box(u, top - 0.049, t, w + 0.041, 0.116, d + 0.041, alloy, 0.116, 0.017)
      box(u, y + 0.144, t, w + 0.025, 0.26, d + 0.03, slate, 0.119)
      const inside = t - s * d * 0.496
      for (const side of [-1, 1]) {
        box(u + side * 0.765, y + k * 0.5, inside, 0.19, k - 0.104, 0.077, orange, 0.013)
        box(u + side * 0.767, y + 0.393, inside - s * 0.041, 0.167, 0.087, 0.031, oxide)
      }
      box(u, top - 0.24, inside, 1.084, 0.198, 0.065, dark, 0.021)
      light(u, top - 0.246, inside - s * 0.039, 0.742, 0.055, 0.034, cold)
      for (let j = -3; j <= 3; j++) box(u + j * 0.138, y + 0.43, inside, 0.079, 0.226, 0.053, slate)
    } else if (kind === 'shoe') {
      box(u, y + k * 0.5, t, w, k, d, ink, 0.14, 0.078)
      box(u, y + 0.407, t, w + 0.041, 0.461, d + 0.051, orange, 0.119)
      box(u, y + 0.945, t, w + 0.031, 0.517, d + 0.013, ivory, 0.074)
      for (const side of [-1, 1]) {
        const p = v(u, y + 0.577, t + side * 0.385)
        for (const [dia, off, c] of [
          [0.37, 0.11, dark],
          [0.261, 0.146, alloy],
          [0.124, 0.163, orange],
        ]) {
          pipe(p, p.clone().add(v(0, 0, side * off)), dia, c, 1, 12)
        }
      }
    } else if (kind === 'hanger') {
      // The sockets terminate inside the upper boom and the rail extrusion.
      pipe(v(u, y, t), v(u, top + 0.084, t), 0.068, ink, 1, 8)
      pipe(v(u, y, t), v(u, y + 0.353, t), 0.114, alloy, 1, 8, 0.096)
      pipe(v(u, top - 0.218, t), v(u, top + 0.071, t), 0.095, orange, 1, 8, 0.135)
    } else if (kind === 'tie') {
      box(u, (y + top) / 2, t, w, k, d, ink, 0.04)
      box(u, top - 0.084, t, w + 0.012, 0.168, d, ivory)
      light(u, y + 0.025, t, w * 0.47, 0.071, d * 0.52, cold)
      for (const s of [-1, 1]) box(u, y + 0.057, t + s * 1.806, 0.347, 0.196, 0.563, orange)
    }
  }
  // Segmented box sections with an orange top flange, dark lower chord
  // and a joint plate at each panel point, readable from the gorge floor.
  for (const s of [-1, 1]) {
    const edge = z + s * 2.294
    for (let i = 0; i < 18; i++) {
      const a = archNodes[i],
        b = archNodes[i + 1]
      const A = v(a.x, a.y, edge),
        B = v(b.x, b.y, edge)
      const tangent = B.clone().sub(A).normalize()
      const offset = v(-tangent.y, tangent.x, 0)
      const chord = (delta, depth, thick, c, end = 0.076) => {
        const u = A.clone().addScaledVector(tangent, -end).addScaledVector(offset, delta)
        const p = B.clone().addScaledVector(tangent, end).addScaledVector(offset, delta)
        beam(u, p, depth, thick, c)
      }
      chord(0, 0.384, 0.44, ivory)
      chord(0.224, 0.404, 0.092, orange)
      chord(-0.247, 0.397, 0.102, ink)
      for (const t of [-1, 1]) {
        const f = v(0, 0, t * 0.194)
        const p = A.clone().add(f).addScaledVector(tangent, 0.167)
        const q = B.clone().add(f).addScaledVector(tangent, -0.167)
        beam(p, q, 0.021, 0.081, i % 3 === 1 ? orange : alloy)
      }
      if (i > 0) {
        block(a.x, a.y, edge, 0.176, 0.53, 0.451, i % 2 === 0 ? slate : orange, 0, 0.025, 0.019, 1)
        for (const sign of [-1, 1]) light(a.x, a.y, edge + sign * 0.223, 0.079, 0.19, 0.025)
      }
    }
  }
  markProp()
  flush('Highland tied arch', true)
}
