import { registerProp, markProp } from './placements.js'
export const arcades = [
  [-35, 4, -30, 6, 7, 4.85, 0],
  [-28, 4, 14, 5, 7, 4.2, Math.PI / 2],
  // Follow the hillside inland. The lower footings still reach below the
  // shoreline and the upper bay clears the grass on the uphill side.
  [-36, -3.05, 35.5, 3, 6, 4.15, Math.PI / 2],
]
export const arcadeBoxes = []
const groups = []
for (const [x, y, z, n, L, h, a] of arcades) {
  const start = arcadeBoxes.length
  const add = (u, w, d, base, cap) =>
    arcadeBoxes.push({
      x: x + (a ? 0 : u),
      z: z - (a ? u : 0),
      w: a ? d : w,
      d: a ? w : d,
      h: cap,
      base,
      noClimb: true,
    })
  for (let i = 0; i <= n; i++) {
    add(i * L, L * 0.26, L * 0.34, -8, y + h + L * 0.5 + 0.62)
    if (i < n) {
      add((i + 0.5) * L, L * 0.75, L * 0.34, y + h + L * 0.308, y + h + L * 0.5 + 0.62)
      for (let k of [-1, 1])
        add((i + 0.5 + k * 0.32) * L, L * 0.108, L * 0.34, y + h + L * 0.15, y + h + L * 0.38)
    }
  }
  groups.push(arcadeBoxes.slice(start))
}
arcadeBoxes.push({ x: -21, z: -30, w: 31, d: 2, base: 12.97, h: 20.1, noClimb: true })
groups[0].push(arcadeBoxes.at(-1))
for (const [i, parts] of groups.entries()) {
  const [x, y, z, n, L, , a] = arcades[i]
  registerProp(
    'arcade-' + i,
    ['High aqueduct', 'Cascade arcade', 'Beach arcade'][i],
    'Ruins',
    x + (a ? 0 : (n * L) / 2),
    y,
    z - (a ? (n * L) / 2 : 0),
    parts,
  )
}
import { atelier, v, ivy } from './masonry.js'
import { alloy, iron, hull, ceramic, frame, copper, teal, deadLens, looseWire, socket } from './alloy.js'
const { cos, sin, PI, max, min } = Math
export function monuments(scene, plants) {
  const raw = atelier(scene, 782, true)
  const { block, face, flush, random: r, color, finish } = raw
  const [light, ochre, terra] = alloy ? [ceramic, frame, teal] : [0xd2b994, 0xa98965, 0xad7752]
  const stone = (c = ochre) => color(c, 0.76 + 0.31 * r())
  function archway(x, y, z, bays, span, lift, ang, ages, ruin = false) {
    const a = cos(ang),
      b = sin(ang),
      depth = span * 0.34,
      pier = span * 0.26
    const P = (u, h, f) => v(x + u * a + f * b, y + h, z + f * a - u * b)
    function cub(u, h, f, w, k, d, c, cut = 0.034, t = 0) {
      const p = P(u, h, f)
      block(p.x, p.y, p.z, w, k, d, c, ang, cut, min(cut * 0.38, 0.044), t, t ? 0 : cut * 0.34)
    }
    for (let j = 0; j <= bays; j++) {
      finish(ages[j % bays])
      const q = j * span,
        base = lift > 3.5 ? (y === 4 ? -2.85 : -6 - y) : 0
      const segments = max(3, Math.ceil((lift - base) / 1.27)),
        step = (lift - base) / segments
      for (let k = 0; k < segments; k++) {
        cub(q, base + (k + 0.5) * step, 0, pier, step + 0.027, depth, stone(), 0.078)
        if (k === segments - 3)
          cub(q, base + k * step, 0, pier + 0.17, 0.21, depth + 0.13, stone(light), 0.043)
      }
      if (alloy) {
        // Missing service panels reveal the narrow cable bed inside each pier.
        for (const s of [-1, 1]) {
          const t = lift - base - 0.43
          cub(q, base + t * 0.5, s * (depth * 0.5 + 0.012), pier * 0.64, t, 0.107, iron, 0.048)
          cub(q, base + t * 0.5, s * (depth * 0.5 + 0.068), pier * 0.405, t - 0.15, 0.064, hull, 0.038)
          const n = max(1, Math.floor(t / 1.42))
          for (let i = 0; i < n; i++) {
            const h = base + ((i + 0.5) * t) / n
            const torn = sin(i * 7.1 + j * 3.54 + s + 0.52 * y) < -0.34
            cub(
              q,
              h,
              s * (depth * 0.5 + 0.102),
              pier * 0.224,
              t / n - 0.162,
              0.062,
              torn ? socket : i === n - 1 ? teal : frame,
            )
            cub(
              q,
              h + (t / n) * 0.24,
              s * (depth * 0.5 + 0.142),
              pier * 0.134,
              0.104,
              0.034,
              torn ? iron : socket,
              0.013,
            )
            if (torn && sin(i * 2.04 + j * 3.5 + s) > 0.07) {
              const end = h + (t / n) * 0.235,
                d = depth * 0.5 + 0.156
              looseWire(raw, (u, v, f) => P(q + u, end + v, s * (d + f)), (t / n) * 0.46, s)
            }
          }
          for (const edge of [-1, 1]) {
            const gap = sin(j * 7.52 + edge + s) > 0.46 ? t * 0.31 : 0
            cub(
              q + edge * pier * 0.407,
              base + (t + gap) * 0.5,
              s * (depth * 0.5 + 0.014),
              pier * 0.168,
              t - gap,
              0.203,
              stone(light),
              0.052,
            )
          }
        }
      } else
        for (let s of [-1, 1]) {
          cub(
            q + s * pier * 0.29,
            lift * 0.5 - 0.16,
            depth * 0.51,
            pier * 0.19,
            lift - 0.28,
            0.18,
            stone(light),
            0.05,
          )
        }
      cub(q, lift - 0.28, 0, pier + 0.21, 0.25, depth + 0.22, stone(terra))
      cub(q, lift - 0.095, 0, pier + 0.46, 0.203, depth + 0.39, light)
      if (ruin && j % 2 === 0 && j > 0 && j < bays) {
        for (let k = 0; k < 3; k++)
          cub(
            q + 0.09 * k,
            lift + span * 0.51 + 0.23 + k * 0.43,
            0,
            pier + 0.42 - k * 0.18,
            0.43,
            depth - 0.16,
            stone(),
            0.11,
          )
      }
    }
    const h = lift + span * 0.5
    // Recessed mortar behind the weathered joints in the course above the vault.
    const bed = (d) => [
      P(0, h - 0.02, d),
      P(bays * span, h - 0.02, d),
      P(bays * span, h + 0.55, d),
      P(0, h + 0.55, d),
    ]
    const front = bed(depth * 0.5 - 0.06),
      back = bed(-depth * 0.5 + 0.06)
    face(front, ochre)
    face(back.slice().reverse(), ochre)
    face([front[2], back[2], back[3], front[3]], ochre, 0, null, v(0, 1, 0))
    for (const j of [0, bays]) {
      const q = j * span
      const D = depth * 0.5
      face(
        [P(q, lift, -D), P(q, lift, D), P(q, h + 0.55, D), P(q, h + 0.55, -D)],
        ochre,
        0,
        null,
        v(a, 0, -b).multiplyScalar(j ? 1 : -1),
      )
      cub(q, lift + 0.25 * span, 0, 0.21, 0.5 * span, depth, stone(), 0.047)
      for (let k = 0; k < 5; k++)
        cub(q, lift + span * 0.1 * k, 0, 0.35, 0.057, depth + 0.14, stone(light), 0.016)
    }
    for (let j = 0; j < bays; j++) {
      finish(ages[j])
      const mid = (j + 0.5) * span,
        R = (span - pier) * 0.5,
        steps = 17
      function uv(rad, i, f = 0) {
        return P(mid + rad * cos(i), lift + rad * sin(i), f)
      }
      let radius = R,
        lastSide
      for (let k = 0; k < steps; k++) {
        const u = (k * PI) / steps,
          t = ((k + 1) * PI) / steps
        const r1 = R - 0.017 * r(),
          r2 = R + 0.46 + span * 0.016
        const cap = span * 0.5,
          side = depth * 0.5 + 0.06 + (k === 8 ? 0.14 : r() * 0.046)
        const base = stone(alloy ? (k === 8 ? copper : k % 4 ? light : hull) : k % 3 === 0 ? light : 0xc0a079)
        for (let s of [-1, 1]) {
          const lo = uv(radius, u, side * s),
            hi = uv(r1, t, side * s),
            outer = uv(r2, t, side * s),
            end = uv(r2, u, side * s)
          face([lo, end, outer, hi], base, 0, [0.72, 0.97, 1, 0.78], v(s * b, 0, s * a))
          if (alloy) {
            const stripe = (from, to, off, c, trim, kind = 0) => {
              const a0 = u + (t - u) * trim,
                a1 = t - (t - u) * trim,
                d = (side + off) * s
              face(
                [uv(R + from, a0, d), uv(R + to, a0, d), uv(R + to, a1, d), uv(R + from, a1, d)],
                c,
                kind,
                null,
                v(s * b, 0, s * a),
              )
            }
            const damage = sin(k * 3.51 + j * 1.91 + 0.65 * y + s)
            stripe(0.086, 0.392, 0.02, damage < -0.6 ? socket : iron, 0.025)
            if (k === 8 || k === 1 || k === 15) {
              const at = (i, p, off) =>
                uv(R + 0.13 + 0.186 * p, u + (t - u) * (0.083 + 0.834 * i), (side + 0.038 + off) * s)
              deadLens(raw, at, v(s * b, 0, s * a), j * 2.5 + k + s)
            } else if (damage > -0.54)
              stripe(0.145, 0.278, 0.034, k % 4 === 0 ? teal : hull, damage > 0.3 ? 0.063 : 0.27)
            else if (k >= 3 && k < 14 && damage < -0.952) {
              const root = uv(R + 0.19, (u + t) * 0.5, (side + 0.023) * s)
              looseWire(
                raw,
                (x, y, z) => root.clone().add(v(x * a + z * b * s, y, z * a * s - x * b)),
                0.82,
                s,
              )
            }
          }
          // Adjacent voussoirs share the same radial joint. Close the exposed
          // return wherever a stone projects farther than its neighbour.
          if (k && side !== lastSide) {
            const normal = v(-a * sin(u), cos(u), b * sin(u)).multiplyScalar(Math.sign(lastSide - side))
            face([lo, end, uv(r2, u, lastSide * s), uv(radius, u, lastSide * s)], base, 0, null, normal)
          }
          const p = uv(r2, t, depth * 0.5 * s),
            q = uv(r2, u, depth * 0.5 * s)
          const ext = (i) => uv(cap / max(Math.abs(cos(i)), sin(i)), i, depth * 0.5 * s)
          // Preserve both square corners where the arch meets the cornice.
          // A straight chord between two rays would clip a triangle off each.
          const panel = [q, ext(u)]
          if (u < PI / 4 && t > PI / 4) panel.push(P(mid + cap, h, depth * 0.5 * s))
          if (u < (3 * PI) / 4 && t > (3 * PI) / 4) panel.push(P(mid - cap, h, depth * 0.5 * s))
          panel.push(ext(t), p)
          // Fit one service panel across the seam over each pier.
          const joint = k < 8 ? j + 1 : j
          const motif = joint % 4 === 1 ? 3 : joint % 4 === 3 ? 4 : 5
          const glyph =
            alloy && joint > 0 && joint < bays && k !== 8
              ? (pt) => [
                  motif,
                  0.5 + (s * ((pt.x - x) * a - (pt.z - z) * b - joint * span)) / (span * 0.37),
                  0.5 + (y + h - 0.135 * span - pt.y) / (span * 0.185),
                ]
              : null
          face(panel, stone(k % 4 === 0 ? terra : ochre), 0, null, v(s * b, 0, s * a), glyph)
          face([q, p, outer, end], stone(light), 0, null, v(cos(u) * a, sin(u), -cos(u) * b))
        }
        face(
          [uv(radius, u, -side), uv(radius, u, side), uv(r1, t, side), uv(r1, t, -side)],
          color(base, 0.66),
          0,
          null,
          v(-a * cos(u), -sin(u), b * cos(u)),
        )
        radius = r1
        lastSide = side
      }
      for (let k = 0; k < 5; k++) {
        const t = span / 5
        cub(mid + (k - 2) * t, h + 0.25, 0, t - 0.006, 0.52, depth + 0.05, stone(), 0.043)
      }
      cub(mid, h + 0.06, 0, span, 0.107, depth + 0.21, stone(alloy ? iron : light), 0.02)
      cub(mid, h + 0.52, 0, span, 0.19, depth + 0.29, stone(light), 0.05)
      if (alloy)
        for (const f of [-1, 1]) {
          const mounting = depth * 0.5
          cub(mid, h + 0.282, f * (mounting + 0.041), span - 0.021, 0.295, 0.123, iron, 0.038)
          // Cornice trim trails away from a snapped fastening.
          const lost = sin(4.77 * j + f + y) > 0.02 ? span * 0.42 : 0
          cub(
            mid - lost * 0.5 * f,
            h + 0.286,
            f * (mounting + 0.123),
            span - 0.35 - lost,
            0.124,
            0.083,
            j % 3 ? teal : copper,
            0.018,
          )
          if (lost) {
            const u = mid + f * (0.5 * span - 0.21 - lost)
            raw.beam(
              P(u, h + 0.286, f * (mounting + 0.123)),
              P(u + f * 0.97, h - 0.44, f * (mounting + 0.33)),
              0.093,
              0.082,
              frame,
              0,
            )
            looseWire(raw, (x, y, z) => P(u + x, h + 0.241 + y, f * (mounting + 0.164 + z)), 0.61, -f)
          }
          for (const i of [-1, 1])
            cub(mid + i * span * 0.41, h + 0.284, f * (mounting + 0.184), 0.334, 0.216, 0.11, hull, 0.025)
        }
      if (ruin) {
        if (!alloy)
          for (const f of [-1, 1]) {
            cub(mid, h + 0.35, f * (depth * 0.5 + 0.036), span, 0.094, 0.082, stone(terra), 0.018)
            for (let k = 0; k < 12; k++)
              cub(
                mid + ((k - 5.5) * span) / 12,
                h + 0.24,
                f * (depth * 0.5 + 0.046),
                0.18,
                0.158,
                0.093,
                stone(light),
                0.011,
              )
          }
        for (let i = 0; i < 6; i++) {
          const q = r(),
            l = 0.41 + r() * 1.52 + (i === 0 ? 1.8 : 0)
          const p = P(mid + (q - 0.5) * span, h + 0.57, depth * 0.5 + 0.144)
          plants.vine(p.x, p.y, p.z, l)
        }
        for (let i = 0; i < 4; i++) {
          const p = P(mid + (r() - 0.5) * span, h + 0.6, r() - 0.5)
          plants.tuft(p.x, p.y, p.z, 1.01 + r())
        }
      }
    }
  }
  // Two surviving tiers of an aqueduct, ending abruptly at a broken buttress.
  markProp('arcade-0')
  archway(...arcades[0], [0.84, 0.68, 0.52, 0.76, 0.96, 0.57], true)
  archway(-35, 12.95, -30, 5, 5.6, 2.48, 0, [0.79, 0.96, 0.89, 0.63, 0.83], true)
  finish(0.98)
  for (let j = 0; j < 14; j++) {
    const count = j < 5 ? 5 : j < 8 ? 3 : 1
    for (let k = 0; k < count; k++)
      block(-34 + j * 1.98, 19.14 + 0.64 * k, -30, 1.98, 0.65, 2, stone(), 0, 0.1, 0.02, 0, 0.11)
  }
  ivy(raw, plants, (u, h, d) => v(-10 + u, 18.823 + h, -28.91 + d), 3.76, 5.12, 1009)
  ivy(raw, plants, (u, h, d) => v(-28.57 + u, 12.95 + h, -28.67 + d), 4.1, 4.24, 939)
  flush('High aqueduct', true)
  markProp('arcade-1')
  archway(...arcades[1], [0.48, 0.62, 0.88, 0.97, 0.74], true)
  ivy(raw, plants, (u, h, d) => v(-26.65 + d, 12.301 + h, 6.38 + u), 4.54, 5.5, 3986)
  ivy(raw, plants, (u, h, d) => v(-29.32 - d, 12.301 + h, -7.39 + u), 4.43, 5.23, 5188)
  flush('Cascade arcade', true)
  markProp('arcade-2')
  archway(...arcades[2], [0.73, 0.9, 0.98])
  flush('Drowned arcade', true)
  markProp()
}
