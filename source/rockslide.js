import { Group } from 'three'
import { atelier, v } from './masonry.js'
import { ground } from './ground.js'

// The first bend is open pasture on the outpost side. Wrap the fall
// from one rock face to the other so neither verge is a detour.
export const slideBoxes = [
  [75.6, -59.8, 4.2, 4.7, 16.5],
  [74.6, -56.4, 4.85, 4.9, 14.8],
  [73.6, -52.9, 4.6, 4.3, 13.75],
  [73.8, -49.7, 5.2, 4.45, 15.1],
  [77.3, -50.7, 4.6, 4.75, 13.91],
  [81.3, -51.5, 5.4, 4.76, 15.46],
  [85.25, -52.36, 4.44, 4.7, 14.03],
  [88.5, -52.84, 4.21, 4.37, 14.9],
  [92.1, -53.1, 4.6, 4.8, 16.6],
  [95.86, -54.16, 4.15, 4.13, 15.48],
  [99.14, -54.6, 4.9, 4.24, 17.22],
  [102.05, -55.4, 4.35, 5.24, 20.35],
  // Smaller blocks at the toe, below the reach of a second jump
  // from the coolant tanks to the crest.
  [71.22, -48.59, 2.44, 2.9, 10.17],
  [73.24, -47.6, 2.74, 1.92, 9.06],
  [75.81, -48.15, 1.92, 1.81, 9.92],
  [70.98, -51.01, 2.14, 2.6, 9.18],
  [71.6, -55.3, 2.12, 3.25, 10.82],
  [80.1, -49.11, 3.78, 2.95, 10.61],
  [83.85, -50.14, 2.38, 2.64, 9.97],
  [87.16, -50.65, 3.44, 2.95, 11.21],
  [92.05, -50.9, 4.51, 2.15, 10.39],
  [98.41, -52.04, 3.61, 2.79, 11.05],
].map(([x, z, w, d, h]) => {
  // The far end runs into a steep escarpment. Bury the entire lower
  // edge so rocks that straddle two elevations never hang in the air.
  let base = ground(x, z) - d * 0.49
  for (const u of [-0.5, 0.5])
    for (const v of [-0.5, 0.5]) base = Math.min(base, ground(x + u * w, z + v * d) - 0.5)
  return { x, z, w, d, h, base, noClimb: true, rock: true, rockslide: true }
})

export function makeRockslide(scene) {
  const group = new Group()
  group.name = 'Switchback rockfall'
  scene.add(group)
  const { shell, flush, color, random: r } = atelier(group, 91224)
  const tones = [0x816656, 0xb49371, 0xa88465, 0x8c6f55, 0x8f8274]
  const shape = [
    [-0.37, -0.5],
    [0.25, -0.5],
    [0.5, -0.25],
    [0.5, 0.3],
    [0.3, 0.5],
    [-0.27, 0.5],
    [-0.5, 0.21],
    [-0.5, -0.3],
  ]
  function boulder(x, z, w, d, base, h) {
    const tint = color(tones[Math.floor(r() * tones.length)], 0.78 + r() * 0.32)
    const rise = h - base,
      tilt = 0.67 * r() - 0.335,
      yaw = 0.52 * r() - 0.26
    const rake = r() * 0.74 - 0.37,
      batter = r() * 0.46 - 0.23
    const edge = shape.map(() => 0.81 + r() * 0.31)
    const ring = (height, scale, wear) =>
      shape.map(([u, p], i) => {
        const a = scale * (edge[i] + 0.13 * r()),
          k = height - 0.38
        return v(
          x + w * (u * a + tilt * k),
          base + rise * (height + wear * (rake * u + batter * p + r() * 0.114 - 0.057)),
          z + d * (p * a + yaw * k),
        )
      })
    const split = 0.45 + r() * 0.19
    shell(
      [ring(0, 0.97, 0), ring(split, 1.18, 0.59), ring(0.845, 0.97, 0.92), ring(1, 0.32 + r() * 0.36, 0.68)],
      tint,
      0,
      0.35,
    )
  }
  for (const b of slideBoxes) {
    boulder(b.x, b.z, b.w, b.d, b.base, b.h)
    // Embedded splinters along the failure planes, and a spray of
    // ankle-deep chips on the ground. Both vanish with the main mass.
    const rise = b.h - ground(b.x, b.z)
    for (let j = 0; j < 5; j++) {
      const x = b.x + b.w * (r() - 0.5),
        z = b.z + b.d * (0.21 + r() * 0.24),
        s = 0.23 + r() * 0.36
      boulder(
        x,
        z,
        b.w * s,
        b.d * s * 0.86,
        Math.min(b.base, ground(x, z) - 0.42),
        b.h - rise * (0.17 + r() * 0.57),
      )
    }
    for (let i = 0; i < 17; i++) {
      const a = r() * Math.PI * 2,
        t = 0.53 + r() ** 2 * 0.42
      const x = b.x + Math.cos(a) * t * b.w,
        z = b.z + Math.sin(a) * t * b.d,
        y = ground(x, z)
      const size = 0.08 + r() ** 2 * 0.54
      boulder(x, z, size, size * (0.67 + r() * 0.54), y - size * 0.42, y + size * (0.25 + 0.29 * r()))
    }
  }
  flush('Rockfall', true)
  return group
}
