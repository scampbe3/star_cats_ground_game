import { atelier, v, ivy } from './masonry.js'
import { alloy, iron, frame, copper, hull, ceramic, teal } from './alloy.js'
import { stepsY } from './access.js'
import { ground } from './ground.js'
import { registerProp, markProp, addFoundation } from './placements.js'

// Stone stairs built into the bank. The centre of each tread stays
// continuous. Damage is concentrated on the nosings and outer cheeks.
export const wayBoxes = []
const z0 = -9.8
const treads = [],
  walls = [],
  piers = []
function stone(list, x, z, w, d, base, h, meta = {}) {
  const b = { x, z, w, d, base, h, approach: true, ...meta }
  list.push(b)
  wayBoxes.push(b)
}
for (const start of [39, 46]) {
  for (let i = 0; i < 10; i++) {
    const x = start + 0.6 * i
    stone(treads, x + 0.3, z0, 0.6, 3.68, stepsY(x) - 0.68, stepsY(x + 0.6), {
      step: true,
      noClimb: true,
    })
  }
  for (const s of [-1, 1]) {
    // A few of the top courses have fallen out. Keep the wall colliders
    // as short as the surviving stone, including the gaps at the landing.
    // Leave the southern turn at the foot of the stair open.
    const rises =
      start === 39
        ? s === 1
          ? [0, 0, 0, 0, 0.5]
          : [0.82, 0.52, 0.91, 0.74, 0.36]
        : s === 1
          ? [0.46, 0.93, 0.87, 0.58, 0.73]
          : [0.83, 0.61, 0, 0.43, 0.88]
    rises.forEach((rise, i) => {
      if (!rise) return
      const x = start + (i + 0.5) * 1.2
      stone(walls, x, z0 + s * 2.056, 1.19, 0.55, stepsY(x) - 0.9, stepsY(x) + rise, { rise })
    })
  }
}
for (const [x, left, right] of [
  [38.53, 2.25, 0],
  [45.46, 0.73, 1.62],
  [52.41, 1.19, 0.61],
]) {
  for (const s of [-1, 1]) {
    const rise = s < 0 ? left : right
    if (!rise) continue
    stone(piers, x, z0 + s * 2.124, 0.91, 0.86, stepsY(x) - 0.53, stepsY(x) + rise, { rise })
  }
}

// The original hill supports the three landing slabs between flights.
// A moved or copied stair needs its own walking surface across that metre.
const landingX = 45.5,
  landingY = stepsY(landingX)
registerProp('station-stairs', 'Station access stairs', 'Stairs', landingX, landingY, z0, wayBoxes)
addFoundation('station-stairs', [
  {
    x: landingX,
    z: z0,
    w: 1,
    d: 3.636,
    base: landingY - 0.2,
    h: landingY,
    approach: true,
    step: true,
    noClimb: true,
  },
])

export function stationway(scene, plants) {
  markProp('station-stairs')
  const raw = atelier(scene, 698, true),
    { color, block, random: r, flush } = raw
  raw.finish(0.77)
  const [stone, cap, base, red] = alloy
    ? [frame, hull, iron, copper]
    : [0x9f8366, 0xd1b589, 0x846147, 0x96694d]
  const worn = (c) => color(c, 0.77 + 0.35 * r())
  for (const { x, z, h, d } of treads) {
    // Different joints on adjacent courses let the individual stones read
    // clearly from the base of the hill. Fill under them with darker rubble.
    block(x + 0.029, h - 0.48, z, 0.562, 0.791, d, worn(base), 0, 0.025, 0.016)
    let a = -d * 0.5
    const count = r() < 0.56 ? 3 : 4
    for (let j = 0; j < count; j++) {
      const b = j === count - 1 ? d * 0.5 : d * ((j + 1) / count - 0.5) + (r() - 0.5) * 0.47
      const end = j === 0 || j === count - 1
      const chip = end && r() < 0.43
      const gap = chip ? 0.093 + r() * 0.1 : r() * 0.036
      block(
        x + gap * 0.5,
        h - 0.146,
        z + (a + b) * 0.5,
        0.598 - gap,
        0.305,
        b - a - 0.011,
        worn(r() < 0.18 ? (alloy ? frame : 0xb79b73) : cap),
        0.014 * r() - 0.007,
        chip ? 0.143 : 0.021 + r() * 0.038,
        0.018 + r() * 0.011,
        0,
        chip ? 0.047 : 0.015,
      )
      if (end && r() < 0.17)
        plants.tuft(x + 0.09, h - 0.071, z + (j === 0 ? -1 : 1) * 1.675, 0.51 + r() * 0.59)
      a = b
    }
    if (alloy) block(x - 0.268, h - 0.081, z, 0.117, 0.123, 2.69, iron, 0, 0.018)
  }
  for (let j = -1; j <= 1; j++)
    block(
      landingX,
      5.107,
      z0 + j * 1.212,
      0.996,
      0.208,
      1.211,
      worn(cap),
      0,
      0.055,
      0.018,
      0,
      0.021,
    )
  for (const [i, b] of walls.entries()) {
    const { x, z, w, d, h, base: y, rise } = b
    const s = Math.sign(z - z0),
      intact = rise > 0.58
    const q = intact ? 0.216 : 0.062
    block(x, (h + y - q) * 0.5, z, w, h - y - q, d, worn(stone), 0, 0.062, 0.024, 0, 0.04)
    if (intact) {
      block(x, h - 0.237, z, w + 0.014, 0.098, d + 0.036, worn(red), 0, 0.024, 0.014)
      block(x, h - 0.096, z, w + 0.021, 0.213, d + 0.085, worn(cap), 0.01, 0.062, 0.032, 0, 0.023)
      if (alloy) block(x, h - 0.41, z - s * 0.277, 0.714, 0.097, 0.059, teal, 0, 0.014)
    } else {
      for (const j of [-1, 1])
        block(
          x + j * 0.27,
          h - 0.05,
          z,
          0.595,
          0.126,
          d,
          worn(stone),
          r() * 0.13,
          0.097,
          0.022,
          0,
          0.06,
        )
    }
    if (i % 4 === 0)
      ivy(raw, plants, (u, a, t) => v(x - 0.57 - t, h - 0.01 + a, z + u), 0.45, 0.91, 322 + i)
    if (i % 3 === 1)
      ivy(
        raw,
        plants,
        (u, a, t) => v(x + u, h - 0.015 + a, z - s * (0.29 + t)),
        0.89,
        0.57,
        682 + i,
      )
  }
  for (const [i, b] of piers.entries()) {
    const { x, z, w, d, base: y, h, rise } = b,
      s = Math.sign(z - z0)
    const foot = h - rise + 0.22
    block(x, (foot + y) * 0.5, z, w, foot - y, d, worn(stone), 0, 0.084, 0.035, 0, 0.037)
    block(x, foot - 0.024, z, w + 0.034, 0.147, d + 0.044, worn(cap), 0, 0.062, 0.024, 0, 0.023)
    const n = Math.max(1, Math.round((rise - 0.22) / 0.43))
    for (let j = 0; j < n; j++) {
      const dh = (h - foot) / n
      const broken = j === n - 1
      block(
        x,
        foot + dh * (j + 0.5),
        z,
        w - 0.149,
        dh + 0.018,
        d - 0.143,
        worn(j === 1 ? (alloy ? ceramic : 0xb09774) : stone),
        r() * 0.047,
        broken ? 0.18 : 0.073,
        0.024,
        0,
        broken ? 0.077 : 0.024,
      )
    }
    if (rise > 1.5)
      ivy(
        raw,
        plants,
        (u, a, t) => v(x - 0.337 - t, h - 0.123 + a, z + u),
        0.55,
        rise * 0.85,
        277 + i,
      )
    plants.tuft(x + 0.053, h - 0.069, z + s * 0.082, 0.65 + r() * 0.64)
  }
  // Drifted chips and grass at the foot and along the broken edges.
  for (let i = 0; i < 94; i++) {
    const s = r() < 0.5 ? -1 : 1,
      x = 37.3 + r() * 14.5,
      z = z0 + s * (2.36 + 0.96 * r() ** 2)
    const y = ground(x, z)
    if (r() < 0.42) {
      plants.tuft(x, y - 0.093, z, 0.63 + r() * 1.08)
      continue
    }
    const w = 0.082 + 0.353 * r() ** 3
    block(
      x,
      y - 0.03,
      z,
      w,
      w * 0.73,
      w * 0.93,
      worn(r() < 0.5 ? stone : cap),
      r() * 5,
      w * 0.24,
      w * 0.131,
      0,
      w * 0.12,
    )
  }
  markProp()
  flush('Old hillside stair', true)
}
