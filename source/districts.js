import { registerProp } from './placements.js'
import { ground, westHall } from './ground.js'
import { canalX, bridges, bridgeParts } from './span.js'
export const blocks = [],
  trees = [],
  cargo = [],
  extras = [],
  stairs = []
export const features = [...bridges, ...bridgeParts]
function add(x, z, w, d, h, base, noClimb = true, flag = 'solid', array = extras) {
  const b = { x, z, w, d, h, base, noClimb, [flag]: true }
  array.push(b)
  features.push(b)
  return b
}
function low(x, z, w, d, rise) {
  const y = ground(x, z)
  return add(x, z, w, d, y + rise, y, false, 'cover', blocks)
}
// Buttresses and parapets. The parapets are broken to allow a drop to the channel.
for (const sign of [-1, 1]) {
  const x = canalX + sign * 4.52,
    first = features.length
  const bank = add(x, 0, 0.97, 32, 2.4, -2.55, true, 'bank')
  bank.step = true
  for (let z of [-14.4, -2.45, 3.4, 13.7]) {
    add(x, z, 0.84, 2.33, 3.47, 2.4, false, 'parapet')
  }
  const side = sign < 0 ? 'West' : 'East'
  registerProp(
    'canal-bank-' + side.toLowerCase(),
    side + ' canal bank',
    'Bridges',
    x,
    bank.base,
    0,
    features.slice(first),
  )
}
// The upper lab keeps its full flight by turning onto a landing
// beside the north end of the roof.
export const labPlan = {
  x: 74.625,
  z: -27.72,
  floor: 12.2,
  stairX: 68.5,
  stairTop: -28.72,
  get roof() {
    return this.floor + 14 * 0.28
  },
}
function gallery(x, y, z, style) {
  const lab = style === 'lab'
  const roof = add(x, z, 9, 8, y + 3.92, y + 3.42, true, 'bridge')
  roof[style] = true
  for (const i of [-1, 1])
    for (const j of [-1, 1]) add(x + i * 3.52, z + j * 3.12, 1.44, 1.48, y + 3.42, y, true, style)
  for (const i of [-1, 1]) {
    const p = add(
      x + i * 3.98,
      z + (lab && i < 0 ? 2.33 : -2.33),
      0.67,
      3.28,
      y + 4.94,
      y + 3.92,
      false,
      'parapet',
    )
    p[style] = true
  }
  const sx = lab ? labPlan.stairX : x,
    sz = lab ? labPlan.stairTop : z + 4
  for (let k = 0; k < 14; k++) {
    const b = add(
      sx,
      sz + (13.5 - k) * 0.62,
      3.25,
      0.62,
      y + (k + 1) * 0.28,
      y,
      false,
      'step',
      stairs,
    )
    b[style] = true
  }
}
const hallStart = features.length
gallery(westHall.x, westHall.y, westHall.z, 'hall')
registerProp(
  'west-hall',
  'West Hall',
  'Buildings',
  westHall.x,
  westHall.y,
  westHall.z,
  features.slice(hallStart),
)
const labStart = features.length
gallery(labPlan.x, labPlan.floor, labPlan.z, 'lab')
const labParts = features.slice(labStart),
  labSteps = labParts.filter((b) => b.step)
registerProp(
  'outpost-lab',
  'Upper research lab',
  'Buildings',
  labPlan.x,
  labPlan.floor,
  labPlan.z,
  labParts.filter((b) => !b.step),
)
// The grounds of the northern temple and a breached harbor gate.
for (const [x, z, w, d, h] of [
  [-21, -39, 2, 6, 2.45],
  [-16, -42, 6, 1.6, 1.45],
  [-9.3, -40, 1.8, 4, 1.12],
  [3, -36, 5, 1.2, 2.45],
  [15, -33, 2, 4, 1.45],
  [-5, -26, 3, 1, 1.12],
  [-22, -26, 3.8, 1.3, 1.8],
  [11, -25, 2.1, 1.8, 2.3],
  [-14, -16, 4.1, 1.1, 1.12],
  [-7, -15.5, 1.4, 1.2, 1.45],
  [7.7, -14.2, 4, 1, 1.12],
  [-24, -11, 1.52, 4, 2.45],
  [-23, 4, 1.5, 3, 1.42],
  [-16.7, -5.4, 4, 1.4, 1.12],
  [-18, 11.4, 1.24, 3.94, 1.45],
  [-34, 12, 4.7, 1.34, 1.12],
  [8.7, 14.5, 4, 1.3, 1.12],
  [-8, 14, 2.4, 1.65, 1.48],
  [-11, 24.5, 1.36, 3.1, 1.14],
  [7, 25.7, 3.8, 1.44, 1.56],
  [17, 26.6, 1.7, 1.8, 2.1],
  [-22, 28.6, 4, 1.5, 2.45],
  [-30, 26.5, 1.6, 3, 1.13],
  [29, 25.5, 4.2, 1.44, 1.12],
  [canalX - 2.5, 1, 1.45, 3, 1.12],
  [canalX + 2.5, -12, 1.65, 1.7, 1.7],
  [canalX + 2, 14, 2.2, 1.4, 1.12],
  [1.3, -40, 2.6, 1, 1.12],
  [-32, -37, 1, 4, 1.48],
  [36, -32, 1.5, 4, 1.12],
  [-27, 41, 1.8, 3.8, 1.6],
  [21, 42, 2.2, 1.8, 1.65],
  [33, 39.45, 4, 1.45, 1.47],
])
  low(x, z, w, d, h)
// Keep both terrace lids within reach of a boot boost fired before or
// after the first apex. The lab site retains its central walking lane.
const terraceFreight = 2.12
for (const [x, z, t, height] of [
  [30, -13, 1],
  [35, -18, 0],
  [31, 12, 0],
  [37, 14, 2, terraceFreight],
  [36.5, -2.5, 1, terraceFreight],
  [30, -37, 2],
  [19, -39, 0],
  [canalX - 1.45, 4, 0],
  [27, 39, 0],
  [-29, 43, 0],
  [-9, 31, 1],
]) {
  const [w, d, rise] = [
      [1.55, 1.55, 1.45],
      [3.8, 1.8, 2.45],
      [1.8, 3.8, 2.45],
    ][t],
    y = ground(x, z)
  add(x, z, w, d, y + (height ?? rise), y, false, 'cargo', cargo)
}
const landing = add(
  labPlan.stairX,
  labPlan.stairTop - 1.5,
  3.25,
  3,
  labPlan.roof,
  labPlan.floor,
  true,
  'bridge',
)
landing.lab = landing.landing = true
// Keep the return landing with the treads. Its position in features
// stays unchanged so the unedited level retains the original box order.
const stairCentre = (landing.z - landing.d / 2 + labSteps[0].z + labSteps[0].d / 2) / 2
registerProp(
  'outpost-lab-stairs',
  'Lab stairs and landing',
  'Buildings',
  labPlan.stairX,
  labPlan.floor,
  stairCentre,
  [...labSteps, landing],
)
// The signal observatory on the far side of the aqueduct and the shore lookout.
for (const [x, z, y] of [
  [-11, -38, 4],
  [23, -33, 4],
  [-24, 19, 2.16],
]) {
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      add(x + i * 3.4, z + j * 2.2, 1.32, 1.32, y + 5.34, y - 3.85, true, 'column')
  add(x, z, 8.65, 5.93, y + 6.1, y + 5.34, true, 'lintel')
  registerProp(
    'lookout-' + x,
    x === -24 ? 'Shore lookout' : x === 23 ? 'East observatory' : 'North observatory',
    'Buildings',
    x,
    y,
    z,
    features.slice(-5),
  )
}
for (const [x, z, h, red] of [
  [-37.8, 6, 9, 1],
  [-31, 15, 8, 0],
  [-24, 9, 9, 1],
  [-21, 1, 5, 0],
  [-17, -10, 8, 0],
  [-37, -17, 9, 1],
  [-24, -19, 8, 0],
  [-19, -37, 11, 1],
  [-27, -38, 7, 0],
  [1, -27, 8, 1],
  [13, -39, 10, 0],
  [34, -40, 9, 1],
  [29, -26, 7, 0],
  [36.85, -14.1, 7.2, 0],
  [canalX + 7, 5, 7.6, 1],
  [35, 18, 9, 0],
  [13, 18, 7, 1],
  [-14, 18, 8, 0],
  [-29, 22, 6, 1],
  [-17, 27.8, 5, 0],
  [25, 29.3, 7, 0],
  [-8, -19, 6, 1],
  [12, -12, 7.1, 0],
  [-12, 8, 7, 1],
]) {
  const y = ground(x, z)
  const t = add(x, z, 0.83, 0.83, y + h * 0.59, y - 0.4, true, 'tree', trees)
  t.height = h
  t.red = !!red
}
for (const b of trees)
  registerProp(
    'tree-' + b.x + '-' + b.z,
    b.red ? 'Red maple' : 'Maple',
    'Trees',
    b.x,
    ground(b.x, b.z),
    b.z,
    [b],
  )
for (const b of blocks)
  registerProp('wall-' + b.x + '-' + b.z, 'Ruin wall', 'Cover', b.x, b.base, b.z, [b])
for (const b of cargo)
  registerProp(
    'cargo-' + b.x + '-' + b.z,
    b.h - b.base > 2 ? 'Freight container' : 'Supply crate',
    'Cargo',
    b.x,
    b.base,
    b.z,
    [b],
  )
