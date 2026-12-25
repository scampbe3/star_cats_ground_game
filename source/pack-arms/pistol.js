import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// The palm is the origin, with the bore along +Z. Dimensions in millimetres.
export function buildWeapon(parts) {
  const root = new T.Group()
  root.name = 'Gallows charge pistol'
  const { put, tube, finish } = parts()
  const m = 0.001,
    quarter = Math.PI / 2
  const black = 0x110f10,
    recess = 0x211e1e,
    iron = 0x302e30,
    slate = 0x423d3c
  const plate = 0x554e4a,
    steel = 0x776d64,
    edge = 0xb09b84,
    bronze = 0x864521
  const cube = new RoundedBoxGeometry(1, 1, 1, 1, 0.095)
  const block = (x, y, z, w, h, d, c, angle = 0) =>
    put(cube, x * m, y * m, z * m, w * m, h * m, d * m, c, 0, angle)
  const pin = (x, y, z, r, d, c) => tube(x * m, y * m, z * m, r * m, d * m, r * m, c, 0, 0, 0, quarter)
  const axial = (z, r, d, c, lit = 0) => tube(0, 0.079, z * m, r * m, d * m, r * m, c, lit, quarter)
  function extrude(x, y, z, depth, c, outline, bevel, rx, ry, holes = [], lit = 0) {
    const points = (list) => list.map(([a, b]) => new T.Vector2(a, b))
    const shape = new T.Shape(points(outline))
    for (const hole of holes) shape.holes.push(new T.Path(points(hole)))
    const geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelSegments: 1,
      bevelThickness: bevel,
      bevelSize: bevel,
      steps: 1,
    })
    geo.translate(0, 0, -depth / 2)
    put(geo, x * m, y * m, z * m, m, m, m, c, lit, rx, ry)
    geo.dispose()
  }
  const side = (x, width, c, path, b = 1.3) =>
    extrude(
      x,
      0,
      0,
      width,
      c,
      path.map(([z, y]) => [-z, y]),
      b,
      0,
      quarter,
    )
  const chamfer = (l, r, b, t, k) => [
    [l, b + k],
    [l + k, b],
    [r - k, b],
    [r, b + k],
    [r, t - k],
    [r - k, t],
    [l + k, t],
    [l, t - k],
  ]
  const top = (y, h, c, path, b = 1.3, holes = [], lit = 0) =>
    extrude(0, y, 0, h, c, path, b, quarter, 0, holes, lit)
  const sleeve = (a, b, w, bottom, height, k, c, bevel = 1.5) =>
    extrude(0, 0, (a + b) / 2, b - a, c, chamfer(-w / 2, w / 2, bottom, bottom + height, k), bevel, 0, 0)

  // Swept grip, heel and an open guard around the recessed trigger.
  side(
    0,
    49,
    recess,
    [
      [-46, -98],
      [14, -97],
      [38, 29],
      [26, 47],
      [-30, 41],
      [-29, 7],
    ],
    3.5,
  )
  side(
    0,
    61,
    slate,
    [
      [-50, -104],
      [18, -104],
      [19, -89],
      [-45, -86],
    ],
    2,
  )
  block(0, -106, -17, 48, 8, 50, iron)
  side(0, 21, plate, [
    [22, -23],
    [84, -23],
    [104, -10],
    [118, 31],
    [104, 34],
    [95, -2],
    [81, -13],
    [22, -13],
  ])
  side(
    0,
    13,
    steel,
    [
      [41, 36],
      [60, 32],
      [52, 15],
      [54, 6],
      [65, 0],
      [55, 0],
      [44, 8],
      [44, 20],
    ],
    0.7,
  )
  for (const s of [-1, 1]) {
    side(
      27 * s,
      4,
      iron,
      [
        [-40, -79],
        [10, -82],
        [26, 10],
        [13, 25],
        [-18, 19],
      ],
      1,
    )
    for (let i = 0; i < 5; i++) block(s * 29, -65 + 13 * i, -14 + 2.4 * i, 4, 5, 37, slate, 0.14)
    pin(30 * s, 11, -3, 7, 4, steel)
    pin(32 * s, 11, -3, 3.8, 2, recess)
  }

  // Breech and receiver. A continuous lower rail steps into the narrower
  // charge chamber, leaving the angled shoulders visible from above.
  side(
    0,
    72,
    iron,
    [
      [-77, 63],
      [-61, 36],
      [-12, 33],
      [20, 28],
      [98, 28],
      [115, 19],
      [187, 19],
      [210, 32],
      [243, 32],
      [243, 103],
      [19, 113],
      [-70, 108],
    ],
    3,
  )
  sleeve(-70, 86, 84, 51, 76, 10, slate, 2)
  sleeve(-80, -67, 77, 54, 69, 10, iron)
  sleeve(-84, -79, 55, 61, 54, 7, plate)
  block(0, 89, -87, 34, 8, 4, recess)
  top(129, 7, iron, chamfer(-28, 28, -38, 68, 6))
  top(134, 4, plate, chamfer(-17, 17, -25, 48, 3), 1)
  block(0, 140, 19, 24, 9, 44, slate)
  for (const s of [-1, 1]) {
    side(
      s * 43,
      6,
      plate,
      [
        [-70, 75],
        [-56, 49],
        [17, 48],
        [37, 67],
        [28, 106],
        [-45, 111],
        [-70, 102],
      ],
      1.5,
    )
    side(
      s * 47,
      2,
      iron,
      [
        [-62, 79],
        [-46, 61],
        [-29, 61],
        [-41, 97],
        [-59, 96],
      ],
      0.7,
    )
    pin(s * 47, 76, -8, 12, 5, steel)
    pin(s * 50, 76, -8, 8, 2, iron)
    pin(s * 51, 76, -8, 4, 2, plate)
    block(s * 32, 133, -52, 19, 16, 32, plate)
    block(s * 32, 141, -52, 13, 4, 25, steel)
  }

  // The twin ports are cut right through the top cover. Deep black wells
  // below them leave a narrow central web and two visible machined lips.
  sleeve(62, 219, 96, 39, 77, 9, iron, 2)
  top(117, 3, black, chamfer(-31, 31, 89, 201, 5), 0.6)
  for (const s of [-1, 1]) block(s * 12, 120, 144, 6, 4, 79, iron)
  const vents = [chamfer(-23, -4, 99, 193, 2), chamfer(4, 23, 99, 193, 2)]
  top(128, 16, slate, chamfer(-45, 45, 60, 220, 7), 2, vents)
  for (const s of [-1, 1]) {
    side(
      s * 49,
      7,
      plate,
      [
        [35, 92],
        [64, 47],
        [105, 41],
        [188, 41],
        [221, 57],
        [221, 116],
        [207, 131],
        [61, 131],
        [35, 116],
      ],
      2,
    )
    side(
      s * 53,
      2,
      slate,
      [
        [48, 95],
        [72, 58],
        [191, 58],
        [212, 68],
        [212, 116],
        [65, 116],
      ],
      0.8,
    )
    side(
      s * 54,
      1,
      recess,
      [
        [70, 67],
        [190, 67],
        [202, 76],
        [80, 76],
      ],
      0.4,
    )
    for (const z of [68, 201]) {
      pin(s * 55, 102, z, 5, 3, steel)
      pin(s * 57, 102, z, 2.8, 1, iron)
    }
    side(
      s * 39,
      6,
      slate,
      [
        [106, 31],
        [121, 21],
        [189, 21],
        [205, 31],
        [174, 43],
        [110, 43],
      ],
      1,
    )
  }

  // The visible amber cell sits in a long cutout in the square shroud.
  // The dark bronze gasket, shoulders and end caps stay opaque on charge.
  sleeve(215, 388, 83, 36, 70, 9, slate, 2)
  sleeve(223, 235, 88, 34, 77, 9, iron)
  sleeve(236, 248, 86, 35, 75, 9, plate)
  top(112, 13, slate, chamfer(-38, 38, 220, 388, 5), 1.8, [chamfer(-20, 20, 256, 364, 4)])
  top(107, 5, bronze, chamfer(-20, 20, 256, 364, 4), 1)
  top(111, 5, 0xe6751c, chamfer(-16, 16, 260, 360, 3), 1, [], 1)
  top(114, 1, 0xffb04e, chamfer(-10, 4, 263, 357, 2), 0.45, [], 1)
  for (const s of [-1, 1]) {
    side(
      s * 43,
      2,
      iron,
      [
        [253, 54],
        [362, 54],
        [373, 66],
        [373, 79],
        [253, 79],
      ],
      0.7,
    )
    side(
      s * 44,
      2,
      plate,
      [
        [262, 58],
        [358, 58],
        [367, 66],
        [367, 71],
        [262, 71],
      ],
      0.5,
    )
    side(
      s * 42,
      3,
      steel,
      [
        [251, 100],
        [369, 100],
        [378, 105],
        [251, 105],
      ],
      0.65,
    )
  }
  sleeve(373, 396, 87, 34, 86, 11, plate, 1.8)
  sleeve(396, 399, 78, 39, 74, 10, iron, 0.8)

  // Recess the emitter into a turned crown, so the bore reads as a hole
  // even when the lens is bright.
  axial(399, 35, 7, recess)
  axial(405, 31, 9, steel)
  const crown = (profile, c) => {
    const geo = new T.LatheGeometry(
      profile.map(([radius, z]) => new T.Vector2(radius, z)),
      20,
    )
    put(geo, 0, 0.079, 0, m, m, m, c, 0, quarter)
    geo.dispose()
  }
  crown(
    [
      [31, 407],
      [33, 409],
      [33, 415],
      [30, 419],
      [22, 419],
      [20, 417],
    ],
    plate,
  )
  crown(
    [
      [20, 417],
      [20, 408],
    ],
    black,
  )
  axial(410, 21, 1, black)
  axial(411, 9, 1, 0xef7a25, 1)
  cube.dispose()
  finish(root)
  root.children[0].name = 'Gallows · casing'
  root.children[1].name = 'Gallows · amber cell'
  const { color, normal, position } = root.children[0].geometry.attributes
  const worn = new T.Color(edge),
    tint = new T.Color()
  for (let i = 0; i < color.count; i++) {
    const nx = Math.abs(normal.getX(i)),
      ny = normal.getY(i),
      nz = normal.getZ(i)
    if (Math.max(nx, Math.abs(ny), Math.abs(nz)) > 0.85) continue
    const grain = Math.cos(183 * position.getZ(i) + 253 * position.getY(i))
    tint.fromBufferAttribute(color, i).lerp(worn, 0.095 + 0.052 * ny + 0.031 * grain)
    color.setXYZ(i, tint.r, tint.g, tint.b)
  }
  return { root, muzzle: [0, 0.079, 0.419] }
}
