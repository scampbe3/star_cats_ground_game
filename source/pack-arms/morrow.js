import * as T from 'three'

// Morrow • Long Watch. All coordinates below are millimetres relative to
// the firing hand. Put both the glass and the metal in the actor's batches.
export function buildWeapon(parts) {
  const root = new T.Group()
  root.name = 'Long Watch'
  const { put, block, tube, finish } = parts()
  const black = 0x131319,
    rubber = 0x242329,
    gunmetal = 0x38373d
  const steel = 0x5c5a5b,
    rim = 0x8b8480,
    brass = 0xab7440
  const ivory = 0xe3d1b8,
    stone = 0xb9a48c,
    ochre = 0xd47722
  const mm = 0.001,
    halfPi = Math.PI / 2
  const box = (x, y, z, w, h, l, c, rx = 0) => block(x * mm, y * mm, z * mm, w * mm, h * mm, l * mm, c, 0, rx)
  const pin = (x, y, z, r, len, c) =>
    tube(x * mm, y * mm, z * mm, r * mm, len * mm, r * mm, c, 0, 0, 0, halfPi)
  const rod = (y, z, end, r, c, lit = 0) =>
    tube(0, y * mm, (z + end) * 0.0005, r * mm, (end - z) * mm, r * mm, c, lit, halfPi)

  // Side profiles can include real openings for the stock and the vents.
  function plate(x, width, c, outline, bevel = 1, holes = []) {
    const shape = (list) => list.map(([z, y]) => new T.Vector2(-z, y))
    const profile = new T.Shape(shape(outline))
    profile.holes = holes.map((loop) => new T.Path(shape(loop)))
    const g = new T.ExtrudeGeometry(profile, {
      depth: width,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
      steps: 1,
    })
    g.translate(0, 0, -width * 0.5)
    put(g, x * mm, 0, 0, mm, mm, mm, c, 0, 0, halfPi)
    g.dispose()
  }
  // Faceted, hollow collars with a sharp rolled edge.
  function turn(y, c, path) {
    const g = new T.LatheGeometry(
      path.map(([z, r]) => new T.Vector2(r, z)),
      16,
    ).toNonIndexed()
    g.computeVertexNormals()
    put(g, 0, y * mm, 0, mm, mm, mm, c, 0, halfPi)
    g.dispose()
  }
  const mirror = [-1, 1]
  // Stock. A bare structural rail is visible through the shoulder cutout.
  plate(
    0,
    46,
    gunmetal,
    [
      [-240, 15],
      [-240, 98],
      [-107, 101],
      [-89, 102],
      [-22, 98],
      [-28, 55],
      [-202, 58],
      [-222, 15],
    ],
    3,
    [
      [
        [-208, 72],
        [-203, 91],
        [-104, 88],
        [-83, 76],
      ],
    ],
  )
  plate(
    0,
    60,
    rubber,
    [
      [-246, 14],
      [-246, 103],
      [-238, 107],
      [-229, 101],
      [-230, 14],
    ],
    3,
  )
  plate(
    0,
    54,
    ivory,
    [
      [-234, 76],
      [-234, 111],
      [-119, 111],
      [-83, 101],
      [-89, 93],
      [-216, 96],
      [-219, 76],
    ],
    2,
  )
  box(0, 60, -100, 50, 13, 111, black)
  plate(
    0,
    48,
    rubber,
    [
      [-44, -96],
      [-14, 50],
      [39, 49],
      [15, -90],
      [7, -98],
    ],
    4,
  )
  plate(
    0,
    55,
    steel,
    [
      [-48, -103],
      [-45, -90],
      [18, -88],
      [20, -99],
      [14, -103],
    ],
    2,
  )
  for (const sign of mirror) {
    for (let j = 0; j < 5; j++) box(sign * 28, -71 + 19 * j, -12 + 3.8 * j, 3, 5, 42, gunmetal)
  }
  plate(
    0,
    21,
    gunmetal,
    [
      [19, -25],
      [81, -25],
      [92, 26],
      [75, 38],
      [69, -12],
      [23, -12],
    ],
    2,
  )
  plate(
    0,
    9,
    steel,
    [
      [41, 28],
      [55, 28],
      [51, 11],
      [60, -4],
      [54, -4],
      [43, 8],
    ],
    1,
  )
  // Shallow box magazine behind the support grip.
  plate(
    0,
    54,
    gunmetal,
    [
      [77, 31],
      [145, 30],
      [143, -51],
      [74, -51],
    ],
    2,
  )
  box(0, -50, 109, 62, 11, 76, steel)
  box(0, -57, 109, 61, 4, 73, black)
  for (const sign of mirror) {
    for (const z of [89, 108, 127]) box(sign * 29, -7, z, 3, 68, 7, rubber)
    box(sign * 31, -50, 109, 2, 2, 67, stone)
  }
  // Dark action under the cream armour. The hand sits in the narrow
  // middle section, between the magazine well and the front shroud.
  rod(85, -82, 534, 28, gunmetal)
  rod(85, -75, -18, 34, steel)
  rod(85, -72, -68, 35, rim)
  plate(
    0,
    63,
    gunmetal,
    [
      [-39, 46],
      [-39, 110],
      [139, 108],
      [179, 85],
      [171, 33],
      [145, 17],
      [79, 16],
      [71, 31],
      [4, 31],
    ],
    3,
  )
  plate(
    0,
    60,
    rubber,
    [
      [135, 100],
      [341, 103],
      [352, 28],
      [146, 24],
    ],
    2,
  )
  plate(
    0,
    54,
    gunmetal,
    [
      [158, 43],
      [267, 40],
      [248, -28],
      [228, -34],
      [181, -29],
    ],
    3,
  )
  plate(
    0,
    62,
    steel,
    [
      [267, 100],
      [509, 102],
      [537, 91],
      [534, 46],
      [516, 39],
      [300, 39],
      [268, 46],
    ],
    2,
  )
  plate(
    0,
    60,
    gunmetal,
    [
      [30, 101],
      [427, 101],
      [415, 118],
      [76, 123],
      [38, 116],
    ],
    2,
  )
  box(0, 118, 98, 54, 12, 210, rubber)
  box(0, 113, 300, 38, 12, 186, steel)
  // Inset channel along the action and angular inset near the nose.
  for (const s of mirror) {
    plate(
      s * 36,
      6,
      ivory,
      [
        [4, 55],
        [4, 103],
        [27, 110],
        [36, 97],
        [145, 97],
        [153, 107],
        [406, 109],
        [417, 92],
        [405, 60],
        [386, 54],
        [282, 58],
        [268, 68],
        [164, 65],
        [152, 41],
        [92, 40],
        [79, 55],
      ],
      2,
    )
    plate(
      s * 36,
      6,
      ivory,
      [
        [423, 107],
        [523, 107],
        [543, 92],
        [541, 74],
        [502, 77],
        [496, 86],
        [415, 86],
      ],
      2,
    )
    plate(
      s * 35,
      6,
      ochre,
      [
        [423, 48],
        [414, 58],
        [419, 72],
        [489, 72],
        [499, 64],
        [537, 62],
        [531, 46],
      ],
      2,
    )
    plate(
      s * 41,
      2,
      steel,
      [
        [35, 87],
        [39, 98],
        [143, 98],
        [149, 89],
        [144, 84],
        [44, 84],
      ],
      1,
    )
    plate(
      s * 42.5,
      2,
      black,
      [
        [47, 89],
        [52, 97],
        [135, 97],
        [131, 89],
      ],
      0.5,
    )
    plate(
      s * 41.5,
      2,
      rubber,
      [
        [290, 74],
        [296, 83],
        [394, 83],
        [388, 74],
      ],
      0.6,
    )
    box(s * 42, 101, 465, 3, 7, 55, gunmetal)
    for (const [z, y] of [
      [19, 67],
      [101, 54],
      [146, 53],
      [278, 88],
      [399, 88],
      [519, 93],
    ]) {
      pin(s * 41, y, z, 4, 4, steel)
      pin(s * 43, y, z, 2, 2, black)
    }
    pin(s * 40, 56, 495, 4, 4, brass)
    box(s * 34, 83, -37, 8, 18, 47, rubber)
    pin(s * 40, 82, -54, 7, 10, gunmetal)
    pin(s * 45, 82, -54, 5, 3, rim)
    // Sparse paint losses along the edges of the ivory cheek plates.
    for (const [z, y, k] of [
      [7, 89, 1],
      [62, 56, 0.6],
      [94, 44, 1.6],
      [141, 64, 0.8],
      [177, 103, 1],
      [202, 68, 0.6],
      [214, 67, 0.84],
      [317, 93, 0.5],
      [329, 63, 0.9],
      [360, 61, 0.7],
      [407, 90, 0.55],
      [427, 90, 0.8],
      [492, 76, 0.5],
      [525, 100, 1],
    ]) {
      plate(
        s * 41.2,
        0.6,
        stone,
        [
          [z, y],
          [z + 3 * k, y - 2 * k],
          [z + 5 * k, y - k],
          [z + 6 * k, y + k],
          [z + 2 * k, y + 2 * k],
        ],
        0,
      )
      if (k >= 0.8)
        plate(
          s * 41.6,
          0.4,
          rim,
          [
            [z - 1, y],
            [z + k, y - k],
            [z + 4 * k, y],
            [z + 2 * k, y + k],
          ],
          0,
        )
    }
  }

  // Optic with two saddle brackets, central elevation and windage dials.
  const axis = 185
  for (const z of [29, 141]) {
    box(0, 129, z, 60, 14, 36, steel)
    plate(
      0,
      36,
      rubber,
      [
        [z - 16, 130],
        [z + 16, 130],
        [z + 10, 174],
        [z - 10, 174],
      ],
      2,
    )
    rod(axis, z - 9, z + 9, 31, black)
    rod(axis, z - 7, z + 7, 32, steel)
    for (const s of mirror) pin(s * 29, 129, z, 5, 6, rubber)
  }
  rod(axis, -60, 240, 24, gunmetal)
  turn(axis, steel, [
    [-82, 24],
    [-82, 30],
    [-77, 34],
    [-14, 34],
    [-3, 27],
    [4, 26],
    [4, 23],
  ])
  rod(axis, -59, -50, 35, rubber)
  rod(axis, -54, -51, 35.5, rim)
  rod(axis, -79, -61, 27, rubber)
  rod(axis, -80, -78, 22, black)
  rod(axis, -80.5, -80, 18, 0x58221b)
  rod(axis, 54, 116, 29, rubber)
  tube(0, 0.211, 0.085, 0.019, 0.035, 0.019, gunmetal)
  tube(0, 0.228, 0.085, 0.023, 0.011, 0.023, steel)
  tube(0, 0.234, 0.085, 0.016, 0.003, 0.016, rubber)
  for (const s of mirror) {
    pin(s * 26, axis, 85, 22, 24, steel)
    pin(s * 40, axis, 85, 24, 9, gunmetal)
    pin(s * 45, axis, 85, 19, 3, rim)
    pin(s * 47, axis, 85, 16, 3, steel)
    box(s * 49, axis, 85, 1.5, 21, 3, gunmetal)
  }
  turn(axis, steel, [
    [156, 24],
    [166, 30],
    [185, 41],
    [256, 41],
    [262, 37],
    [262, 34],
    [255, 32],
    [160, 23],
  ])
  rod(axis, 191, 200, 42, rubber)
  rod(axis, 239, 246, 42, gunmetal)
  turn(axis, black, [
    [245, 34],
    [261, 34],
    [261, 31],
    [253, 28],
    [245, 28],
  ])
  rod(axis, 235, 249, 33, rubber)
  // Recessed red glass with a single soft glint in the upper quadrant.
  const glass = new T.RingGeometry(5, 27, 20, 4)
  put(glass, 0, axis * mm, 0.25, mm, mm, mm, 0xffffff, 1)
  glass.dispose()
  rod(axis, 249, 250, 5, 0xffffff, 1)
  tube(-0.011, 0.195, 0.2505, 0.004, 0.001, 0.003, 0xffcc93, 1, halfPi)

  // Slender barrel and the characteristic three diagonal brake openings.
  rod(85, 505, 881, 17, steel)
  rod(85, 514, 553, 24, gunmetal)
  rod(85, 541, 548, 25, rim)
  rod(85, 553, 565, 19, rubber)
  rod(85, 865, 884, 21, rubber)
  rod(85, 875, 983, 20, black)
  turn(85, rim, [
    [870, 18],
    [870, 23],
    [876, 27],
    [888, 27],
    [888, 18],
  ])
  const windows = [897, 925, 953].map((z) => [
    [z, 71],
    [z + 17, 71],
    [z + 22, 98],
    [z + 5, 98],
  ])
  plate(
    0,
    43,
    steel,
    [
      [886, 63],
      [978, 63],
      [982, 68],
      [982, 102],
      [977, 107],
      [886, 107],
    ],
    2,
    windows,
  )
  turn(85, rim, [
    [978, 21],
    [978, 27],
    [986, 27],
    [990, 23],
    [990, 17],
    [986, 15],
    [978, 15],
  ])
  rod(85, 982, 985, 16, black)
  finish(root)
  // Bake the optic's reflection into the same unlit batch as the glint.
  const { position, color } = root.children[1].geometry.attributes
  const lensEdge = new T.Color(0x431216),
    lensHot = new T.Color(0xff4e20)
  const tint = new T.Color()
  for (let i = 0; i < position.count; i++) {
    if (position.getZ(i) > 0.2501) continue
    const x = position.getX(i),
      y = position.getY(i) - 0.179
    const intensity = Math.exp(-(x * x + y * y) / 0.00021)
    tint.copy(lensEdge).lerp(lensHot, intensity)
    color.setXYZ(i, tint.r, tint.g, tint.b)
  }
  return { root, muzzle: [0, 0.085, 0.99] }
}
