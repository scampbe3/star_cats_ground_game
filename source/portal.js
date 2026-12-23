import { atelier, v } from './masonry.js'
const { min, max, sin } = Math
const ramp = (x) => min(1, max(0, x)) ** 2 * (3 - 2 * min(1, max(0, x)))

// Saved industrial portal. The front faces +X. The origin is the centre of the sill.
export function relayPortal(scene, x = 0, deck = 0, axis = 0) {
  const west = (t) => x - 0.8 * t
  const { face, block, color, flush, pipe } = atelier(scene, 17835)
  const p = (t, h, u) => v(west(t), deck + h, axis - u),
    front = v(1, 0, 0)
  const panel = (t, h, u, w, k, d, c, kind = 1, cut = 0.01) =>
    block(west(t), deck + h, axis - u, 0.8 * w, k, d, c, 0, cut, min(cut * 0.5, 0.019), kind)
  const iron = 0x23323c,
    faded = 0x879189,
    clay = 0xb85426,
    onyx = 0x121d23,
    amber = 0xffb248

  // Nested frames follow one clipped-corner profile. Build continuous
  // soffits, jambs and cheeks with no open joins across the chamfers.
  const profile = (k) => [
    [-3.44 - k, -0.15],
    [-3.44 - k, 3.38 + 0.35 * k],
    [-2.02 - 0.52 * k, 5.13 + k],
    [2.02 + 0.52 * k, 5.13 + k],
    [3.44 + k, 3.38 + 0.35 * k],
    [3.44 + k, -0.15],
  ]
  const frame = (a, b, lo, hi, tint, kind = 1) => {
    const inner = profile(lo),
      outer = profile(hi)
    const point = (arr, x, i) => p(x, arr[i][1], arr[i][0])
    for (let i = 0; i < 5; i++) {
      const ring = (q, u) => [point(q, u, i), point(q, u, i + 1)]
      const strip = (left, right, normal) =>
        face([...left, ...right.reverse()], tint, kind, null, normal)
      strip(ring(inner, a), ring(outer, a), front)
      const n = v(0, i === 0 || i === 4 ? 0 : -1, Math.sign(i - 2))
      strip(ring(inner, a), ring(inner, b), n)
      strip(ring(outer, a), ring(outer, b), n.clone().negate())
      strip(ring(inner, b), ring(outer, b), v(-1, 0, 0))
    }
  }
  frame(-0.42, 1.44, 0.19, 1.4, 0x827b6d, 0)
  frame(-0.57, 0.29, 0.015, 0.89, iron)
  frame(-0.66, -0.39, 0.67, 0.84, faded)
  frame(-0.69, -0.36, 0.13, 0.34, clay)
  frame(-0.46, 8.57, 0, 0.14, onyx)
  // The tall backing rock belongs to the old mountain, outside this asset.
  for (const s of [-1, 1]) {
    panel(0.55, 4.96, 4.37 * s, 1.92, 3.17, 1.8, 0x736e62, 0)
    panel(0.48, 1.63, 4.69 * s, 2.12, 3.73, 1.03, 0x938d7a, 0, 0.07)
    panel(-0.55, 1.67, 4.62 * s, 0.31, 3.46, 0.84, iron, 1, 0.05)
    panel(-0.75, 1.59, 4.6 * s, 0.15, 3.19, 0.49, faded, 1, 0.05)
    panel(-0.76, 0.4, 4.62 * s, 0.52, 0.85, 1.09, iron, 1, 0.11)
    panel(-0.71, 3.22, 4.61 * s, 0.45, 0.89, 0.88, clay, 1, 0.06)
    panel(-0.96, 3.27, 4.61 * s, 0.14, 0.36, 0.61, onyx)
    panel(-1.039, 3.27, 4.61 * s, 0.038, 0.14, 0.43, amber, 2)
    for (let j = 0; j < 4; j++) panel(-0.86, 1.28 + 0.22 * j, 4.61 * s, 0.09, 0.076, 0.52, 0x384550)
    for (let j = 0; j < 5; j++) {
      const stripe = (u, h) => p(-0.707, 0.31 + j * 0.35 + h, (3.84 + u) * s)
      face(
        [stripe(0, 0), stripe(0.23, 0.13), stripe(0.23, 0.29), stripe(0, 0.16)],
        0xe59c35,
        1,
        null,
        front,
      )
    }
    for (let j = 0; j <= 2; j++) {
      const h = 0.36 + j * 1.29
      pipe(p(-0.87, h, 4.58 * s), p(-0.92, h, 4.58 * s), 0.051, iron, 1, 6)
    }
    // Armoured power lines sag from the cap to the lamps.
    for (let j = 0; j < 2; j++) {
      const lead = (a) =>
        p(-0.795, 3.62 + a * 2.45 - 0.43 * sin(Math.PI * a) + j * 0.099, (4.43 - 3.37 * a) * s)
      for (let k = 0; k < 12; k++) pipe(lead(k / 12), lead((k + 1) / 12), 0.037, onyx, 1, 6)
    }
    panel(-0.798, 3.64, 4.43 * s, 0.24, 0.24, 0.24, iron, 1, 0.05)
  }
  // Thick cap and a recessed strip of warm light above the entry.
  panel(-0.06, 6.26, 0, 1.68, 0.68, 7.42, iron, 1, 0.22)
  panel(-0.07, 6.57, 0, 1.8, 0.21, 7.53, faded, 1, 0.22)
  panel(-0.97, 6.16, 0, 0.26, 0.62, 2.53, clay, 1, 0.11)
  panel(-1.11, 6.1, 0, 0.1, 0.32, 1.99, onyx)
  for (let j = -1; j <= 1; j++) panel(-1.168, 6.1, 0.59 * j, 0.052, 0.113, 0.57, 0xffdca0, 2)
  for (const s of [-1, 1])
    for (let j = 0; j < 5; j++)
      panel(-0.91, 6.24, (1.67 + j * 0.34) * s, 0.085, 0.27, 0.187, 0x0d1418)
  flush('Cut rock portal', true)

  // The lining, paired rails and shoring fade together into the dark.
  // These gradients are baked in local space so daylight cannot leak in.
  const light = (x) => 0.016 + 0.9 * (1 - ramp((x + 0.99) / 8.46)) ** 2
  for (let j = 0; j < 12; j++) {
    const a = -1.27 + 0.82 * j,
      b = a + 0.82
    const segment = (u, h, v, k, c, n) =>
      face(
        [p(a, h, u), p(a, k, v), p(b, k, v), p(b, h, u)],
        c,
        2,
        [light(a), light(a), light(b), light(b)],
        n,
      )
    const paint = (c) => color(c, light(a))
    segment(-3.5, 0.016, 3.5, 0.016, j % 2 ? 0x5f5c51 : 0x5a574f, v(0, 1, 0))
    panel(a, 0.02, 0, 0.024, 0.006, 6.76, paint(0x343637), 2)
    for (const side of [-1, 1]) {
      segment(side * 1.38, 0.023, side * 1.61, 0.023, 0x20252a, v(0, 1, 0))
      segment(side * 1.46, 0.031, side * 1.54, 0.031, 0x979280, v(0, 1, 0))
      panel(a + 0.43, 0.022, side * 2.76, 0.69, 0.009, 0.064, paint(0xc39148), 2)
      for (let i = 0; i < 4; i++)
        panel(a + 0.22 + 0.145 * i, 0.021, side * 3.02, 0.06, 0.007, 0.22, paint(0x2b3133), 2)
      if (j === 0) continue
      segment(side * 3.43, 0, side * 3.43, 3.38, 0x343f46, v(0, 0, side))
      segment(side * 3.43, 3.38, side * 2.01, 5.12, 0x242c34, v(0, -1, side))
      segment(side * 3.414, 0.68, side * 3.414, 0.78, 0x985328, v(0, 0, side))
      segment(side * 3.415, 0.77, side * 3.415, 0.87, 0x879692, v(0, 0, side))
      for (const h of [2.81, 2.94])
        pipe(p(a, h, 3.27 * side), p(b, h, 3.27 * side), 0.057, paint(0x1a1d21), 2, 7)
      if (j === 1 || j % 2 === 0)
        panel(a + 0.03, 2.88, 3.34 * side, 0.127, 0.32, 0.24, paint(0x38454a), 2)
    }
    if (j > 0) segment(-2.04, 5.12, 2.04, 5.12, 0x1c252b, v(0, -1, 0))
  }
  for (const [i, x] of [0.65, 2.52, 4.41, 6.31, 8.2].entries()) {
    const paint = (c) => color(c, light(x))
    frame(x, x + 0.18, -0.125, 0.07, paint(0x55636a), 2)
    for (const s of [-1, 1]) {
      panel(x + 0.06, 0.35, 3.22 * s, 0.29, 0.7, 0.27, paint(0x5a5953), 2)
      panel(x + 0.06, 1.02, 3.31 * s, 0.14, 0.08, 0.1, paint(0xfa7633), 2)
    }
    if (i < 3) panel(x + 0.13, 4.97, 0, 0.31, 0.15, 1.27, paint(0x8c9792), 2)
  }
  panel(8.63, 2.62, 0, 0.46, 6.16, 7.19, 0x030609, 2)
  // A dormant blast shutter is just discernible from the last bay.
  for (const s of [-1, 1]) {
    panel(8.36, 2.5, s * 1.56, 0.072, 5, 3.04, 0x070b10, 2)
    panel(8.292, 2.46, s * 0.15, 0.08, 4.94, 0.17, 0x12171b, 2)
    for (let j = 0; j < 5; j++)
      panel(8.27, 0.37 + j * 0.96, s * 1.59, 0.086, 0.059, 3.15, 0x0d1217, 2)
    for (let j = 0; j < 3; j++)
      panel(8.24, 1.41 + 0.094 * j, s * 1.14, 0.087, 0.053, 0.39, 0x241612, 2)
  }
  flush('Unlit drift', false, false)
}
