import { registerProp } from './placements.js'

// Level deck rectangles are shared by the drawing, collision and navigation
// passes. Broken halves stop exactly at the visible lips of the breach.
function deck(west, east, z, h, flags = {}) {
  return {
    x: (west + east) / 2,
    z,
    w: east - west,
    d: 5,
    h,
    base: h - (flags.highland ? 1.24 : 0.48),
    bridge: true,
    noClimb: true,
    ...flags,
  }
}
// One center line anchors the channel, its walls, the two crossings and raid lanes.
export const canalX = 23
export const bridges = [
  deck(canalX - 5.04, canalX - 1.45, -8, 2.4, { broken: true }),
  deck(canalX + 1.45, canalX + 5.04, -8, 2.4, { broken: true }),
  deck(canalX - 5.04, canalX + 5.04, 9, 2.4),
  deck(-7.04, 23.04, -95, 33, { highland: true }),
]
export const bridgeParts = []
function part(shape, x, z, w, d, base, h, props = {}) {
  const b = { x, z, w, d, h, base, noClimb: true, spanPart: shape, ...props }
  bridgeParts.push(b)
  return b
}
// Preserve the drop from the intact deck to the channel. On the broken
// crossing all masonry (including the underside) ends short of the breach.
export const vaults = []
const brokenBoxes = [],
  intactBoxes = []
const soffit = (u) => 1.92 - 1.39 * (1 - Math.sqrt(Math.max(0, 1 - (u / 4.09) ** 2)))
for (const b of bridges) {
  if (b.highland) continue
  const first = bridgeParts.length
  const sides = b.broken ? [Math.sign(b.x - canalX)] : [-1, 1]
  for (const s of sides) {
    const limit = b.broken ? 1.45 : 0,
      n = b.broken ? 8 : 10
    const a = Math.asin(limit / 4.09)
    for (let j = 0; j < n; j++) {
      const at = (i) => 4.09 * Math.sin(a + ((Math.PI / 2 - a) * i) / n)
      const lo = at(j),
        hi = at(j + 1),
        mid = (lo + hi) / 2
      const x = canalX + s * mid,
        z = b.z
      vaults.push({ deck: b, x, z, w: hi - lo, s, lo, hi, top: soffit(lo), bottom: soffit(hi) })
      if (soffit(mid) < 1.89) part('soffit', x, z, hi - lo, 5.03, soffit(mid), 1.923)
    }
    for (const t of [-1, 1]) {
      if (!b.broken) {
        part('coping', canalX + s * 3.16, b.z + t * 2.33, 3.56, 0.395, 2.4, 3.41, { railing: true })
      } else {
        const edge = s === t ? 2.28 : 2.55
        part(
          'coping',
          canalX + (s * (4.95 + edge)) / 2,
          b.z + t * 2.33,
          4.95 - edge,
          0.414,
          2.4,
          3.35,
          { railing: true },
        )
        part(
          'fracture',
          canalX + s * (edge - 0.29),
          b.z + t * 2.33,
          0.58,
          0.394,
          2.4,
          s === t ? 2.72 : 2.92,
          { railing: true },
        )
      }
    }
  }
  const boxes = b.broken ? brokenBoxes : intactBoxes
  boxes.push(b, ...bridgeParts.slice(first))
}
// Only these two collapsed blocks are large enough to stand on. Keep
// the longitudinal channel clear through the middle of the debris fan.
brokenBoxes.push(part('debris', canalX - 2.29, -8.66, 1.63, 1.14, -2.48, -1.83, { noClimb: false }))
brokenBoxes.push(part('debris', canalX + 2.37, -7.41, 1.36, 1.63, -2.48, -1.71, { noClimb: false }))
registerProp(
  'broken-span',
  'Broken span',
  'Bridges',
  canalX,
  brokenBoxes[0].h,
  brokenBoxes[0].z,
  brokenBoxes,
)
registerProp(
  'east-bridge',
  'East bridge',
  'Bridges',
  canalX,
  intactBoxes[0].h,
  intactBoxes[0].z,
  intactBoxes,
)

// A tied arch: all hangers, overhead ties and the collision strips use
// exactly the same set of panel points as the visible girders.
export const highSpan = bridges.find((b) => b.highland)
const firstArchPart = bridgeParts.length
const { x, z, h } = highSpan
export const archNodes = Array.from({ length: 19 }, (_, i) => {
  const u = (i - 9) / 9
  return { x: x + 14.22 * u, y: h + 0.58 + 7.82 * (1 - u * u) }
})
for (const s of [-1, 1]) part('abutment', x + 14.04 * s, z, 1.95, 4.91, 16, h - 1.09)
for (const s of [-1, 1]) {
  const side = z + 2.294 * s
  for (let i = 0; i < 18; i++) {
    const a = archNodes[i],
      b = archNodes[i + 1]
    const post = i > 0 && i % 2 === 1
    if (post) part('hanger', a.x, side, 0.127, 0.176, h + 0.861, a.y - 0.15)
    // Small strips under each raking member leave its open bays shootable.
    const n = Math.ceil((b.x - a.x) / 0.8 + Math.abs(a.y - b.y))
    for (let j = 0; j < n; j++) {
      const k = (j + 0.5) / n
      const y = a.y + (b.y - a.y) * k
      part('rib', a.x + (b.x - a.x) * k, side, (b.x - a.x) / n, 0.39, y - 0.304, y + 0.315)
    }
  }
  for (let i = 0; i < 6; i++) {
    part('sill', x + (i - 2.5) * 4.46, side, 4.46, 0.252, h, h + 0.91, { railing: true })
  }
  for (const dir of [-1, 1]) {
    part('shoe', x + 14.22 * dir, side, 1.52, 0.826, h, h + 1.23, { railing: true })
  }
  for (const k of [-1, 0, 1]) {
    const u = k * 8.08 + s * 1.72
    part('shield', x + u, z + 1.81 * s, 2.23, 0.821, h, h + (k === 0 ? 1.48 : 1.174), {
      cover: true,
      noClimb: false,
    })
  }
}
for (const i of [4, 7, 11, 14]) {
  const p = archNodes[i]
  part('tie', p.x, z, 0.332, 4.6, p.y - 0.202, p.y + 0.171)
}
registerProp('high-bridge', 'High bridge', 'Bridges', x, h, z, [
  highSpan,
  ...bridgeParts.slice(firstArchPart),
])
