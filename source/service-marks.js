import { CanvasTexture, SRGBColorSpace } from 'three'

// Six hardware details share a single sheet. They are sampled on the underlying
// ruin faces, before the metal weathers, without a second coplanar surface.
export function serviceSheet(random) {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 512
  const c = canvas.getContext('2d')
  const bone = '#e1dcc1',
    teal = '#539294',
    blue = '#324750',
    dark = '#0c191f',
    alloy = '#809294',
    oxide = '#b86e43'
  function tile(i) {
    c.setTransform(1, 0, 0, 1, (i % 3) * 512, Math.floor(i / 3) * 256)
  }
  function rect(x, y, w, h, ink) {
    c.fillStyle = ink
    c.fillRect(x, y, w, h)
  }
  function stroke(pts, ink, width, fill = false) {
    c.beginPath()
    for (const [x, y] of pts) c.lineTo(x, y)
    if (fill) {
      c.closePath()
      c.fillStyle = ink
      c.fill()
    } else {
      c.strokeStyle = ink
      c.lineWidth = width
      c.stroke()
    }
  }
  function disc(x, y, r, ink) {
    c.fillStyle = ink
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    c.fill()
  }
  function plate(x, y, w, h, r, ink) {
    stroke(
      [
        [x + r, y],
        [x + w - r, y],
        [x + w, y + r],
        [x + w, y + h - r],
        [x + w - r, y + h],
        [x + r, y + h],
        [x, y + h - r],
        [x, y + r],
      ],
      ink,
      0,
      true,
    )
  }
  function bolt(x, y) {
    disc(x, y, 12, dark)
    disc(x, y - 1, 8, alloy)
    rect(x - 4, y - 2, 8, 3, dark)
  }
  function hazard(x, y, n, ink) {
    for (let j = 0; j < n; j++, x += 27)
      stroke(
        [
          [x, y + 23],
          [x + 15, y],
          [x + 30, y],
          [x + 15, y + 23],
        ],
        ink,
        0,
        true,
      )
  }
  // The lower edge of a recess catches light under its shadowed lip.
  const pit = '#091217',
    iron = '#4a5b5d',
    nickel = '#aab4a9'
  function recess(x, y, w, h, r) {
    plate(x - 4, y, w + 8, h + 6, r + 4, nickel)
    plate(x - 4, y - 5, w + 8, h + 7, r + 4, dark)
    plate(x + 3, y + 3, w - 6, h - 4, r, iron)
    plate(x + 8, y + 3, w - 16, h - 11, r - 2, pit)
  }
  // Intake, inner baffles and missing slat.
  tile(0)
  plate(45, 38, 422, 180, 31, dark)
  plate(51, 45, 410, 169, 28, alloy)
  plate(57, 45, 398, 158, 25, blue)
  plate(100, 67, 312, 115, 16, dark)
  for (let j = 0; j < 5; j++) {
    const y = 75 + 21 * j
    rect(115, y, j === 3 ? 118 : 280, 12, blue)
    rect(115, y, j === 3 ? 118 : 280, 4, alloy)
    if (j === 3)
      stroke(
        [
          [331, y + 6],
          [381, y],
        ],
        oxide,
        6,
      )
  }
  for (const x of [77, 435]) for (const y of [84, 166]) bolt(x, y)
  hazard(162, 190, 3, oxide)
  rect(249, 193, 89, 6, bone)
  // Open conduit trench. Two oxidized pipes disappear under separate
  // retaining clips. A split in the top pipe exposes its copper lining.
  tile(1)
  recess(61, 73, 390, 111, 17)
  for (const [y, col] of [
    [94, teal],
    [137, iron],
  ]) {
    rect(74, y, 364, 29, blue)
    rect(74, y, 364, 20, col)
    rect(74, y + 2, 364, 5, nickel)
    for (const x of [85, 94, 103, 385, 394, 403, 412]) {
      rect(x, y - 3, 6, 34, dark)
      rect(x, y, 4, 14, alloy)
    }
  }
  stroke(
    [
      [180, 94],
      [262, 94],
      [249, 109],
      [254, 123],
      [189, 123],
      [197, 107],
    ],
    dark,
    0,
    true,
  )
  for (let j = 0; j < 3; j++)
    stroke(
      [
        [188 + j * 4, 100 + j * 8],
        [214, 104 + j * 8],
        [252 - j * 4, 100 + j * 8],
      ],
      j === 1 ? alloy : oxide,
      5,
    )
  for (const x of [135, 332]) {
    plate(x - 5, 55, 44, 148, 10, dark)
    plate(x, 60, 34, 135, 7, alloy)
    rect(x + 5, 87, 24, 81, blue)
    rect(x + 5, 90, 24, 12, iron)
    bolt(x + 17, 73)
    bolt(x + 17, 181)
  }
  // Torn inspection hatch. A gap in the cover exposes the bus bars.
  tile(2)
  plate(47, 26, 418, 204, 27, dark)
  plate(59, 39, 394, 178, 26, blue)
  plate(71, 49, 370, 155, 18, dark)
  for (let i = 0; i < 6; i++) {
    const x = 107 + i * 56
    rect(x, 50, 26, 155, i === 4 ? oxide : blue)
    rect(x, 50, 6, 155, i === 4 ? '#db955b' : alloy)
  }
  rect(77, 138, 360, 16, blue)
  const edge = [
    [68, 69],
    [91, 45],
    [415, 45],
    [443, 69],
    [443, 86],
    [370, 104],
    [331, 83],
    [329, 131],
    [285, 119],
    [238, 161],
    [210, 153],
    [209, 202],
    [88, 202],
    [68, 180],
  ]
  stroke(edge, alloy, 0, true)
  stroke(edge.slice(4, -2), oxide, 6)
  rect(90, 68, 115, 25, dark)
  rect(96, 72, 38, 6, teal)
  hazard(87, 149, 3, blue)
  bolt(87, 113)
  bolt(425, 70)
  // Heat exchanger. Missing fins leave an uneven tear in the upper
  // shroud and reveal the cross tube below the grille.
  tile(3)
  recess(85, 51, 342, 154, 23)
  rect(96, 121, 314, 22, '#713e29')
  rect(96, 122, 314, 7, oxide)
  for (let i = 0; i < 11; i++) {
    const x = 110 + i * 26
    const low = i === 4 ? 106 : i === 5 ? 87 : i === 6 ? 127 : 178
    const dx = i === 6 ? -9 : i === 4 ? 16 : 0
    stroke(
      [
        [x + 14, 69],
        [x + dx, low],
      ],
      blue,
      16,
    )
    stroke(
      [
        [x + 10, 69],
        [x - 4 + dx, low],
      ],
      alloy,
      5,
    )
    if (low < 178)
      stroke(
        [
          [x - 2, 177],
          [x + 5, low + 52],
        ],
        iron,
        11,
      )
  }
  const lip = [
    [84, 89],
    [84, 67],
    [107, 44],
    [403, 44],
    [429, 69],
    [429, 89],
    [280, 89],
    [253, 70],
    [236, 78],
    [222, 65],
    [190, 89],
    [84, 89],
  ]
  stroke(lip, dark, 9)
  stroke(lip, iron, 0, true)
  rect(110, 46, 288, 5, nickel)
  rect(307, 62, 69, 9, oxide)
  bolt(113, 68)
  bolt(401, 68)
  // A broken expansion joint. The withdrawn locking tongue leaves
  // the guide teeth and a row of dead contacts visible on one side.
  tile(4)
  const joint = [
    [30, 164],
    [126, 164],
    [195, 95],
    [482, 95],
  ]
  stroke(
    joint.map(([x, y]) => [x, y + 9]),
    alloy,
    6,
  )
  stroke(joint, dark, 12)
  recess(110, 66, 286, 122, 16)
  for (let j = 0; j < 5; j++) {
    const x = 234 + 24 * j
    rect(x, 78, 13, 88, blue)
    rect(x, 82, 4, 75, alloy)
    rect(x, 112, 13, 23, j === 2 ? pit : oxide)
  }
  const tongue = [
    [96, 93],
    [119, 76],
    [221, 76],
    [257, 110],
    [249, 115],
    [258, 132],
    [210, 174],
    [96, 174],
  ]
  stroke(tongue, dark, 12)
  stroke(tongue, alloy, 0, true)
  stroke(
    [
      [98, 96],
      [121, 79],
      [219, 79],
      [244, 102],
    ],
    nickel,
    6,
  )
  for (let j = 0; j < 3; j++) {
    rect(147, 98 + j * 23, 58 - j * 8, 12, blue)
    rect(147, 98 + j * 23, 58 - j * 8, 5, dark)
  }
  plate(342, 61, 53, 131, 10, dark)
  plate(349, 66, 39, 118, 6, iron)
  rect(349, 106, 39, 35, blue)
  rect(349, 106, 39, 8, teal)
  bolt(368, 84)
  bolt(368, 165)
  bolt(119, 113)
  bolt(119, 152)
  // Offset seams around a flush release catch.
  tile(5)
  const seam = [
    [15, 68],
    [93, 68],
    [132, 109],
    [328, 109],
    [374, 155],
    [497, 155],
  ]
  stroke(
    seam.map(([x, y]) => [x, y + 8]),
    alloy,
    8,
  )
  stroke(seam, dark, 9)
  plate(139, 75, 163, 76, 13, dark)
  plate(150, 84, 141, 58, 9, blue)
  rect(173, 96, 91, 30, dark)
  rect(180, 99, 78, 10, alloy)
  hazard(330, 61, 4, oxide)
  bolt(68, 104)
  bolt(451, 191)
  // Abrasion is baked once, independent of the level's construction seed.
  c.resetTransform()
  c.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 6800; i++) {
    const x = random() * canvas.width,
      y = random() * canvas.height
    for (let j = 0; j < 5; j++)
      rect(x + random() * 11, y + random() * 8, 1 + random() ** 4 * 13, 1 + random() * 4, '#0009')
  }
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  t.flipY = false
  t.anisotropy = 4
  return t
}

// Only broad, upright panel faces take a mark. Select by position so
// moving one structure never re-rolls the details on its neighbours.
export function panelMark(l, u, i, j) {
  const p = l[i],
    q = l[j],
    h = u[i].y - p.y
  if (h < 0.46 || h > 1.68) return null
  const w = p.distanceTo(q)
  if (w < 0.85 || w > 2.95 || w < h * 0.86 || w > h * 3.72) return null
  const seed = Math.sin(19.87 * p.x + 35.11 * p.y + 12.39 * p.z) * 8153
  const t = seed - Math.floor(seed)
  if (t > 0.27) return null
  const tile = [5, 0, 4, 2, 5, 3, 0, 4, 5, 1][Math.floor(t * 37)]
  const aspect = w / h
  const dx = Math.max(0.5, aspect * 0.25),
    dy = Math.max(0.5, 1 / aspect)
  return (_, k) => [tile, 0.5 + (k < 2 ? dx : -dx), 0.5 + (k === 0 || k === 3 ? dy : -dy)]
}
