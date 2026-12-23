import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Vandal's one-handed machine pistol. Model space is centered on the
// trigger grip. All design dimensions below are in millimeters.
export function buildWeapon(parts) {
  const root = new T.Group()
  root.name = 'Vandal SMG'
  const { put, tube, finish } = parts()
  const dark = 0x242124,
    gap = 0x110f11,
    frame = 0x393539,
    graphite = 0x514d4b
  const steel = 0x736c68,
    rim = 0x99877a,
    orange = 0xe38a34,
    scorch = 0x995220
  const m = 0.001,
    halfPi = Math.PI / 2
  const cube = new RoundedBoxGeometry(1, 1, 1, 1, 0.12)
  const shell = (x, y, z, w, h, d, color, angle = 0) =>
    put(cube, x * m, y * m, z * m, w * m, h * m, d * m, color, 0, angle)
  const socket = (x, y, z, r, d, color) =>
    tube(x * m, y * m, z * m, r * m, d * m, r * m, color, 0, 0, 0, halfPi)
  const disc = (x, y, z, r, d, color, lit = 0) =>
    tube(x * m, y * m, z * m, r * m, d * m, r * m, color, lit, halfPi)
  // Extruding the profile keeps the pronounced slant of the armor edges
  // consistent from the front cooling slots to the shoulder of the grip.
  function plate(x, width, color, outline, bevel = 1.5, slots = []) {
    const path = (points) => points.map(([z, y]) => new T.Vector2(-z, y))
    const shape = new T.Shape(path(outline))
    for (const slot of slots) shape.holes.push(new T.Path(path(slot)))
    const mesh = new T.ExtrudeGeometry(shape, {
      depth: width,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
      steps: 1,
    })
    mesh.translate(0, 0, -width / 2)
    put(mesh, x * m, 0, 0, m, m, m, color, 0, 0, halfPi)
    mesh.dispose()
  }

  // Magazine leans away from the fist. Its two proud longitudinal ribs
  // terminate inside separate heel and collar castings.
  const rake = -0.181
  const mag = (x, y, w, h, d, c, offset = 0) =>
    shell(x, y, 137 + y * Math.tan(rake) + offset, w, h, d, c, rake)
  mag(0, -85, 46, 278, 63, frame)
  mag(0, 6, 57, 99, 73, graphite)
  mag(0, -41, 64, 16, 81, steel)
  mag(0, -216, 56, 22, 75, steel)
  mag(0, -227, 47, 7, 61, dark)
  for (const s of [-1, 1]) {
    for (const dz of [-19, 19]) mag(24 * s, -128, 6, 169, 7, steel, dz)
    mag(29 * s, 2, 4, 62, 15, steel, -4)
  }

  // Palm swell, end plate and recessed trigger.
  plate(
    0,
    51,
    dark,
    [
      [-39, -98],
      [18, -98],
      [39, 51],
      [-23, 61],
    ],
    4,
  )
  shell(0, -98, -10, 68, 18, 76, graphite, 0.08)
  plate(
    0,
    19,
    steel,
    [
      [31, -21],
      [96, -21],
      [108, 35],
      [99, 34],
      [88, -12],
      [31, -12],
    ],
    1,
  )
  plate(
    0,
    14,
    dark,
    [
      [47, 36],
      [57, 39],
      [53, 16],
      [59, 5],
      [50, 7],
      [46, 17],
    ],
    1,
  )
  for (const s of [-1, 1]) {
    plate(
      s * 28,
      4,
      frame,
      [
        [-29, -83],
        [11, -83],
        [28, 37],
        [-15, 41],
      ],
      1,
    )
    for (let i = 0; i < 5; i++) shell(s * 30, -69 + 16 * i, -8 + 2 * i, 6, 6, 36, graphite, 0.1)
    socket(s * 30, 20, 8, 9, 5, steel)
    socket(s * 33, 20, 8, 4, 2, dark)
  }

  // A charcoal core shows through the slotted front jacket.
  plate(
    0,
    72,
    frame,
    [
      [-75, 68],
      [-58, 42],
      [-1, 34],
      [203, 34],
      [216, 60],
      [208, 122],
      [193, 133],
      [-69, 127],
    ],
    4,
  )
  plate(
    0,
    66,
    dark,
    [
      [-62, 110],
      [-52, 144],
      [193, 146],
      [219, 126],
      [215, 111],
    ],
    3,
  )
  plate(
    0,
    55,
    graphite,
    [
      [-40, 138],
      [-29, 150],
      [167, 150],
      [183, 137],
    ],
    2,
  )
  plate(
    0,
    85,
    graphite,
    [
      [-77, 70],
      [-65, 54],
      [-46, 58],
      [-38, 80],
      [-38, 148],
      [-56, 150],
      [-61, 138],
      [-77, 134],
    ],
    3,
  )
  shell(0, 85, 193, 82, 87, 76, dark)
  shell(0, 52, 212, 77, 48, 38, graphite)
  shell(0, 90, 226, 81, 91, 24, steel)
  for (const s of [-1, 1]) {
    const side = s * 40
    plate(
      side,
      7,
      steel,
      [
        [-42, 100],
        [-32, 119],
        [158, 121],
        [162, 100],
      ],
      2,
    )
    plate(
      side,
      7,
      graphite,
      [
        [-50, 58],
        [-42, 48],
        [82, 47],
        [91, 74],
        [87, 81],
        [-39, 78],
      ],
      2,
    )
    plate(
      side,
      7,
      orange,
      [
        [62, 95],
        [143, 95],
        [158, 44],
        [104, 44],
        [94, 80],
        [66, 80],
      ],
      1,
    )
    plate(
      s * 47,
      9,
      graphite,
      [
        [129, 37],
        [159, 139],
        [223, 139],
        [226, 49],
        [214, 37],
      ],
      2.5,
      [
        [
          [157, 65],
          [169, 111],
          [181, 111],
          [169, 65],
        ],
        [
          [178, 65],
          [190, 111],
          [202, 111],
          [190, 65],
        ],
      ],
    )
    plate(
      s * 45,
      6,
      frame,
      [
        [-68, 91],
        [-65, 124],
        [-54, 127],
        [-53, 91],
      ],
      1,
    )
    // Small captured fasteners and vertical breaks in the orange enamel.
    for (const [z, y] of [
      [-24, 63],
      [43, 64],
      [209, 54],
    ]) {
      const x = z === 209 ? 54 : 45
      socket(s * x, y, z, 5.5, 3, rim)
      socket(s * (x + 1.5), y, z, 3, 2, dark)
    }
    plate(
      s * 44.3,
      1,
      scorch,
      [
        [128, 91],
        [132, 91],
        [142, 55],
        [140, 55],
      ],
      0.25,
    )
  }

  // Recessed rear plug, low notch and the front post's twin apertures.
  shell(0, 98, -81, 64, 47, 6, frame)
  disc(0, 98, -85, 17, 4, dark)
  disc(0, 98, -87, 12, 3, steel)
  shell(0, 98, -89, 16, 4, 2, dark)
  shell(0, 152, -48, 82, 18, 37, steel)
  for (const s of [-1, 1]) {
    shell(s * 28, 164, -48, 22, 16, 33, frame)
    shell(s * 28, 165, -65, 8, 7, 3, rim)
  }
  shell(0, 156, 191, 54, 29, 36, steel)
  for (const s of [-1, 1]) disc(s * 11, 158, 209, 5, 3, gap)
  socket(0, 156, 190, 5, 56, frame)

  // Socket, shouldered tube and hollow crown. A deeply inset red lens
  // is only visible from near the muzzle axis.
  disc(0, 95, 237, 39, 18, dark)
  disc(0, 95, 247, 35, 12, graphite)
  disc(0, 95, 276, 30, 58, steel)
  disc(0, 95, 294, 31, 5, dark)
  disc(0, 95, 313, 32, 31, graphite)
  function ring(profile, color) {
    const g = new T.LatheGeometry(
      profile.map(([r, z]) => new T.Vector2(r, z)),
      20,
    )
    put(g, 0, 0.095, 0, m, m, m, color, 0, halfPi)
    g.dispose()
  }
  ring(
    [
      [32, 321],
      [34, 323],
      [34, 335],
      [32, 338],
      [23, 338],
      [21, 336],
    ],
    rim,
  )
  ring(
    [
      [21, 336],
      [21, 326],
    ],
    gap,
  )
  disc(0, 95, 328, 21, 2, gap)
  disc(0, 95, 329, 10, 2, 0xad3320, 1)
  cube.dispose()
  finish(root)
  // Exposed edges catch a warm band of worn metal. Bake the tint into
  // the vertices to keep the whole casing to a single material.
  const { color, normal, position } = root.children[0].geometry.attributes
  const metal = new T.Color(0xe1c4a2),
    tint = new T.Color()
  for (let i = 0; i < color.count; i++) {
    const nx = Math.abs(normal.getX(i))
    if (nx < 0.58 || nx > 0.82) continue
    const ny = normal.getY(i),
      nz = normal.getZ(i)
    if (Math.abs(ny) < 0.001 && Math.abs(nz) < 0.68) continue
    const wear = Math.cos(347 * position.getY(i) + 211 * position.getZ(i))
    tint.fromBufferAttribute(color, i).lerp(metal, 0.16 + 0.065 * ny + 0.06 * wear)
    color.setXYZ(i, tint.r, tint.g, tint.b)
  }
  return { root, muzzle: [0, 0.095, 0.338] }
}
