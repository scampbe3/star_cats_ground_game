import { atelier, tau, v } from './masonry.js'
import { ground } from './ground.js'
import { registerProp, markProp } from './placements.js'
const { sin, cos, PI } = Math
export const homeBoxes = []
const noop = () => {}
export function homes(scene, plants) {
  const { block, face, beam, pipe, disk, flush } = scene
    ? atelier(scene, 711)
    : { block: noop, face: noop, beam: noop, pipe: noop, disk: noop, flush: noop }
  for (const [x, z, sun] of [
    [-78, -68, true],
    [-96, -45, false],
  ]) {
    const id = sun ? 'cliff-house-north' : 'cliff-house-south',
      first = homeBoxes.length
    if (scene) markProp(id)
    // Limewashed stone, scalloped kiln tiles, bronze condensers. East and
    // south doors frame the two different overlooks from the sleeping bays.
    const clay = 0xc88e61,
      white = 0xe5d0a2,
      black = 0x292e36,
      bronze = 0xb57537,
      blue = sun ? 0x28595e : 0x97432c
    const p = (u, y, t) => v(x + u, 22 + y, z + t)
    const b = (u, y, t, w, h, d, c, k = 0, bevel = 0.031, cut = 0.04) =>
      block(x + u, 22 + y, z + t, w, h, d, c, 0, cut, bevel, k)
    const box = (u, t, w, d, h, base = -0.22, opt = {}) => {
      if (!scene) homeBoxes.push({ x: x + u, z: z + t, w, d, h: 22 + h, base: 22 + base, ...opt })
    }
    const ring = (u, y, t, r, h, c, r2 = r, k = 1) => disk(x + u, 22 + y, z + t, r, h, c, k, 14, r2)
    const frame = (u, t, w, d, high) => {
      box(u, t, w, d, high)
      b(u, high / 2 - 0.1, t, w, high + 0.2, d, white)
      b(u, 0.28, t, w + 0.11, 0.61, d + 0.11, clay)
      b(u, 0.58, t, w + 0.125, 0.077, d + 0.125, bronze, 1)
      b(u, high - 0.112, t, w + 0.08, 0.23, d + 0.08, clay)
    }
    for (let side of [-1, 1]) {
      frame(3.98 * side, -2.935, 0.91, 0.93, 3.51)
      frame(3.98 * side, 2.935, 0.91, 0.93, 3.51)
      frame(2.34 * side, 3, 2.49, 0.63, 3.5)
      frame(-4.03, side * 1.46, 0.66, 2.25, 3.5)
      frame(4, side * 1.94, 0.73, 1.42, 3.5)
      for (let j = 0; j < 3; j++) {
        const u = 2.42 * side + (j - 1) * 0.55
        b(u, 1.79, 3.33, 0.48, 1.21, 0.09, black, 1)
        for (let k = -2; k <= 2; k++) b(u, 1.8 + 0.21 * k, 3.39, 0.42, 0.156, 0.095, blue, 1, 0)
      }
      b(2.45 * side, 1.1, 3.44, 2.06, 0.12, 0.39, clay)
      if (plants)
        for (let j = 0; j < 5; j++)
          plants.tuft(x + 2.44 * side + (j - 2) * 0.35, 23.15, z + 3.48, 1)
      b(side * 1.085, 1.34, 3, 0.145, 2.74, 0.78, blue, 1)
      b(4, 1.37, side * 1.18, 0.86, 2.73, 0.135, blue, 1)
      b(side * 1.67, 2.47, 3.44, 0.25, 0.58, 0.26, black, 1)
      b(side * 1.67, 2.45, 3.48, 0.21, 0.36, 0.26, 0xffb34e, 2)
    }
    frame(0, -3, 7.26, 0.68, 3.5)
    b(0, 2.99, 3, 2.46, 0.98, 0.75, white)
    b(4, 2.99, 0, 0.78, 0.98, 2.42, white)
    b(0, 2.59, 3, 2.69, 0.23, 0.89, blue, 1)
    b(4, 2.59, 0, 0.89, 0.23, 2.63, blue, 1)
    b(0, 0, 0, 9.28, 0.077, 7.11, 0xaa7854)
    for (let k = -2; k <= 2; k++) b(k * 1.68, 0.044, 0, 1.661, 0.032, 6.42, 0xb89170, 0, 0)
    box(0, 0, 9.46, 7.5, 3.97, 3.45, { bridge: true, noClimb: true })
    b(0, 3.6, 0, 9.52, 0.32, 7.62, black, 1)
    b(0, 3.83, 0, 9.76, 0.27, 7.84, blue, 1, 0.053, 0.28)
    for (let s of [-1, 1]) {
      b(0, 3.79, s * 3.91, 9.47, 0.063, 0.073, bronze, 1)
      b(4.87 * s, 3.79, 0, 0.072, 0.063, 7.39, bronze, 1)
      for (let j = -6; j <= 6; j++) b(j * 0.724, 3.42, s * 3.53, 0.15, 0.26, 0.58, bronze, 1)
    }
    // A walkable upper terrace and a raised run of shallow glazed tiles.
    box(-0.62, -0.82, 6.2, 3.62, 4.91, 3.92)
    for (let k = 0; k < 5; k++)
      b(
        -0.62,
        4.055 + k * 0.19,
        -0.82,
        6.25 - k * 0.36,
        0.205,
        3.69 - 0.37 * k,
        blue,
        1,
        0.033,
        0.25,
      )
    for (let j = -7; j <= 7; j++)
      for (let s of [-1, 1])
        beam(
          p(-0.62 + j * 0.35, 4.04, -0.82 + s * 1.88),
          p(-0.62 + j * 0.282, 4.95, -0.82 + s * 0.94),
          0.062,
          0.088,
          bronze,
        )
    b(-0.62, 4.94, -0.82, 4.78, 0.093, 2.23, 0x486367, 1)
    for (let i = -3; i <= 3; i++) b(-0.62 + i * 0.645, 5, -0.82, 0.603, 0.07, 2.09, 0x243b50, 1)
    for (let i = 0; i < 3; i++) {
      const u = 3.6,
        t = i * 0.71 - 2.21
      ring(u, 4.3, t, 0.36, 0.88, black)
      ring(u, 4.77, t, 0.42, 0.11, bronze)
    }
    box(3.6, -1.5, 0.78, 2.16, 4.8, 3.93)
    // Water recovery stills along the west wall double as a roof ascent.
    for (const [u, h] of [
      [-5.82, 2.14],
      [-7.95, 1.08],
    ]) {
      box(u, 0.4, 2.09, 2.06, h)
      ring(u, h * 0.5 - 0.05, 0.4, 1.15, h + 0.14, clay, 1.06, 0)
      for (let f of [0.12, 0.76, 0.95]) ring(u, h * f, 0.4, 1.14, 0.09, bronze)
      ring(u, h, 0.4, 1.05, 0.055, blue)
    }
    // Interior hearth, inset bunk, low dining platform and hanging light.
    b(-1, 0.066, 0.4, 4.66, 0.035, 3.51, blue)
    for (let i of [-1, 1]) b(-1, 0.086, 0.4 + 1.59 * i, 4.5, 0.01, 0.09, white)
    b(-2.51, 0.32, -1.78, 2.25, 0.54, 1.47, black)
    box(-2.51, -1.78, 2.25, 1.47, 0.7)
    b(-2.51, 0.63, -1.8, 2.19, 0.21, 1.45, white)
    b(-2.32, 0.76, -1.8, 1.43, 0.127, 1.46, blue)
    b(-3.25, 0.81, -1.8, 0.39, 0.24, 1.22, white)
    b(2, 0.58, -2.11, 2.94, 1.09, 0.99, clay)
    box(2, -2.11, 2.94, 1, 1.18)
    b(2, 1.1, -2.11, 3.04, 0.138, 1.14, black)
    for (let j = -1; j <= 1; j++) {
      b(2 + j * 0.93, 0.6, -1.62, 0.836, 0.76, 0.088, blue, 1)
      b(2 + j * 0.93, 0.84, -1.56, 0.36, 0.045, 0.044, bronze, 1)
      ring(2 + 0.72 * j, 1.36, -2.12, 0.17, 0.39, white, 0.243, 0)
      ring(2 + 0.72 * j, 1.61, -2.12, 0.144, 0.16, bronze)
    }
    b(1.9, 2.11, -2.45, 3.14, 0.126, 0.41, black)
    for (let k = -3; k <= 3; k++)
      ring(2 + k * 0.386, 2.36, -2.47, 0.137, 0.38, k % 2 ? clay : white, 0.11, 0)
    box(-1.17, 0.54, 1.6, 1.6, 0.83)
    ring(-1.17, 0.43, 0.54, 0.45, 0.81, clay, 0.31, 0)
    ring(-1.17, 0.82, 0.54, 0.91, 0.114, bronze)
    ring(-1.17, 0.98, 0.54, 0.179, 0.21, blue, 0.13)
    pipe(p(-1.17, 3.61, 0.54), p(-1.17, 2.9, 0.54), 0.041, black)
    ring(-1.17, 2.82, 0.54, 0.53, 0.36, bronze, 0.23)
    ring(-1.17, 2.63, 0.54, 0.43, 0.035, 0xffc573, 0.43, 2)
    // Terraced herb beds and stone path from the lane.
    for (let j = 0; j < 3; j++) b(0, 0.009, 4.04 + 0.777 * j, 2.2, 0.069, 0.736, white)
    for (let t of [-5.57, -7.57]) {
      box(0.3, t, 6.4, 1.35, 0.55)
      b(0.3, 0.234, t, 6.41, 0.64, 1.36, clay)
      b(0.3, 0.55, t, 6.2, 0.09, 1.18, 0x483831)
      if (plants) for (let k = -7; k <= 7; k++) plants.tuft(x + 0.3 + k * 0.39, 22.59, z + t, 1.72)
    }
    if (plants) {
      for (let i = 0; i < 8; i++)
        plants.vine(x - 4.87, 25.88, z + i * 0.38 - 2.84, 0.92 + 0.87 * sin(i * 0.72))
      for (let i = 0; i < 58; i++) {
        const u = x + cos(i * 1.834) * 6.57,
          t = z + sin(i * 1.834) * 5.43
        if (Math.abs(u - x) > 1.43 && Math.abs(t - z) > 1.58) plants.tuft(u, ground(u, t), t, 1.35)
      }
    }
    flush('Cliff dwelling', true)
    if (scene) markProp()
    else
      registerProp(
        id,
        sun ? 'North cliff house' : 'South cliff house',
        'Buildings',
        x,
        22,
        z,
        homeBoxes.slice(first),
      )
  }
}
homes()
