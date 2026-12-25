import { atelier, v } from './masonry.js'
import { registerProp, markProp, attachProp } from './placements.js'

// The two low quays, their landings and the high transverse span all feed
// the same collision and route data used by the actors. The main bays below
// the span are clear for crossing or fighting at water level.
const bed = -4.5,
  deck = -3.12,
  span = 0.24
export const dockBoxes = []
const add = (x, z, w, d, h, base = bed, kind = 'solid', noClimb = false) => {
  const b = { x, z, w, d, h, base, [kind]: true, noClimb, dock: true }
  dockBoxes.push(b)
  return b
}
const crates = [],
  posts = [],
  edges = [],
  ports = []
function crate(x, z, w, d, rise, y = deck, tone = 0) {
  const b = add(x, z, w, d, y + rise, y, 'freight')
  b.tone = tone
  crates.push(b)
}
const pad = (x, z, w, d) => add(x, z, w, d, deck, bed, 'step')
const curb = (x, z, w, d, y, h) => edges.push(add(x, z, w, d, y + h, y, 'parapet'))
const quay = [-46, 43]
for (const x of quay) {
  const s = Math.sign(x)
  const main = pad(x, 48, 8, 32),
    waterSteps = [],
    gantrySteps = []
  for (let i = 0; i < 4; i++)
    waterSteps.push(add(x, 64.375 + i * 0.75, 5, 0.75, deck - 0.276 * (i + 1), bed, 'step'))
  for (let i = 0; i < 12; i++)
    gantrySteps.push(
      add(x - s * (4.375 + i * 0.75), 59, 0.75, 5, deck + 0.28 * (i + 1), bed, 'step'),
    )
  const z = s < 0 ? 44 : 49
  const officePad = pad(x + s * 7.5, z, 7, 12)
  const c = x + s * 8
  // Freight offices with missing walls, a clear central aisle and a roof
  // accessible from either tier of the surviving storage racks.
  const roof = add(c, z, 6, 9.4, deck + 4.05, deck + 3.48, 'bridge')
  const stanchions = []
  for (const dx of [-2.51, 2.51])
    for (const dz of [-4.09, 4.09])
      stanchions.push(add(c + dx, z + dz, 0.89, 0.91, roof.base, deck, 'column', true))
  const backs = []
  for (const dz of [-2.62, 2.62])
    backs.push(add(c + s * 2.51, z + dz, 0.75, 2.01, deck + 3.48, deck, 'column', true))
  const shed = { roof, stanchions, backs }
  crate(c - s * 0.96, z - 4.14, 2, 2.37, 1.88, deck, 1)
  crate(c - s * 1.01, z + 4.59, 1.88, 1.86, 1.71, deck, 2)
  // A step outside the canopy leaves overhead room for the mantle.
  crate(x + s * 3.89, z - 2.67, 2.14, 2.94, 1.84, deck, 2)
  crate(x + s * 3.97, z + 2.44, 1.93, 1.94, 2.36, deck, 0)
  crate(x + s * 2.41, 36.8, 2.44, 3.4, 2.29, deck, 1)
  crate(x - s * 2.38, 40, 2.05, 2.02, 1.32, deck, 2)
  crate(x + s * 1.76, 61.8, 2.28, 2.16, 1.38)
  curb(x - s * 3.79, 35.2, 0.49, 4.1, deck, 1.04)
  curb(x + s * 3.79, 57.9, 0.49, 5.1, deck, 0.94)
  const zc = s < 0 ? 51.6 : 45
  const cranePad = pad(x - s * 8, zc, 8, 6.8)
  const crane = add(x - s * 9.42, zc, 4.05, 4.05, deck + 2.1, deck)
  const hub = add(crane.x, zc, 2.01, 2.11, deck + 4.03, crane.h)
  // The western spreader hangs clear of both the water and the freight.
  // Two metres of headroom remain below it, and the crate is a launch point.
  const load = s < 0 ? add(crane.x + 11.56, zc, 1.48, 2.84, 0.34, -0.09, 'bridge') : null
  if (load) load.spreader = true
  const unit = { crane, hub, s, load }
  ports.push({ main, waterSteps, gantrySteps, officePad, shed, cranePad, unit })
  crate(x - s * 5.72, zc + 1.94, 2.09, 2.19, 1.48)
  curb(x - s * 11.77, zc - 2.69, 0.49, 1.36, deck, 0.92)
}
// Only the submerged foundations of the third slips survive.
const moorings = []
for (const [x, z, w, d, height] of [
  [-51.6, 36.6, 2.2, 2.35, 1.67],
  [-54.7, 38.2, 2.53, 2.32, 1.05],
  [-50.1, 65.1, 2.07, 1.89, 2.02],
  [-51.7, 67.9, 2.29, 1.72, 1.19],
  [51.8, 39, 3.36, 2.45, 1.99],
  [-25, 63, 2.9, 1.97, 2.15],
  [-23, 65, 2.01, 1.94, 1.19],
  [11, 64, 2.28, 2.42, 1.68],
  [10.6, 67, 2.19, 2.01, 1.02],
  [12.28, 49.8, 2.4, 2.9, 1.39],
])
  moorings.push(add(x, z, w, d, bed + height))
const bridge = add(-1.5, 59, 63, 5, span, span - 0.62, 'bridge')
for (const x of [-29, -15, -1, 13, 27]) {
  for (const s of [-1, 1])
    posts.push(add(x, 59 + s * 1.78, 1.22, 1.31, bridge.base, bed, 'column', true))
  if (x !== -1) curb(x, 59 + (x % 3 === 0 ? -1 : 1) * 2.23, 4.47, 0.62, span, 1.09)
}
for (const x of [-22, -7, 6, 20])
  crate(x, 59 + (x === -7 || x === 20 ? -1 : 1) * 1.42, 2.28, 1.86, x === 6 ? 1.86 : 1.24, span, 2)
for (const [x, z, w, d, h, t] of [
  [-33.5, 45.9, 3.31, 2.21, 1.65, 1],
  [-30.3, 46.3, 2.95, 2.01, 1.03, 2],
  [-22.7, 51.6, 3.2, 2.42, 2.35, 0],
  [-23, 53.86, 2.75, 1.96, 1.11, 1],
  [-8.1, 52.2, 3.61, 2.3, 1.44, 2],
  [5, 52, 2.43, 3.27, 2.38, 1],
  [22, 53.4, 2.6, 2.61, 2.31, 0],
  [28, 52, 2.3, 2.5, 1.65, 1],
  [33, 65, 2.41, 2.7, 2.4, 1],
  [-36, 63.8, 2.65, 3.32, 1.41, 2],
])
  crate(x, z, w, d, h, bed, t)

// Keep the IDs independent of the material batches and their draw order.
// wreckBoxes forwards these dock colliders directly to the world.
const propIds = new Map()
function register(item, id, label, boxes = [item], origin = boxes[0]) {
  const { x, base, z } = origin
  propIds.set(item, id)
  registerProp(
    id,
    label,
    boxes[0].freight ? 'Cargo' : 'Docks',
    x,
    base,
    z,
    boxes,
    !!item.roof || Array.isArray(item),
  )
}
const attach = (parent, item) => attachProp(propIds.get(parent), propIds.get(item))
for (const [i, b] of crates.entries()) {
  const site =
    b.base === bed ? 'Sunken' : b.base === span ? 'Gantry' : b.x < 0 ? 'West quay' : 'East quay'
  register(b, `dock-crate-${i + 1}`, `${site} crate ${i + 1}`)
}
for (const [i, b] of edges.entries()) register(b, `dock-barrier-${i + 1}`, `Dock barrier ${i + 1}`)
for (const [i, b] of moorings.entries())
  register(b, `dock-mooring-${i + 1}`, `Broken mooring ${i + 1}`)
register(bridge, 'dock-gantry', 'Gantry bridge')
for (const [i, p] of posts.entries()) {
  register(p, `dock-gantry-post-${i + 1}`, `Gantry pier ${i + 1}`)
  attach(bridge, p)
}
for (const { main, waterSteps, gantrySteps, officePad, shed, cranePad, unit } of ports) {
  const { crane, hub, s, load } = unit
  const side = s < 0 ? 'West' : 'East',
    suffix = side.toLowerCase()
  register(main, `dock-quay-${suffix}`, `${side} quay`)
  register(officePad, `dock-freight-pad-${suffix}`, `${side} freight platform`)
  register(cranePad, `dock-crane-pad-${suffix}`, `${side} crane platform`)
  register(unit, `dock-crane-${suffix}`, `${side} crane`, load ? [crane, hub, load] : [crane, hub])
  attach(cranePad, unit)
  const { roof, stanchions, backs } = shed
  register(
    shed,
    `dock-office-${suffix}`,
    `${side} freight shelter`,
    [roof, ...stanchions, ...backs],
    { x: roof.x, base: deck, z: roof.z },
  )
  attach(officePad, shed)
  // Each stair flight rotates around its own centre, with the string of
  // tread colliders kept intact. The high runs travel with the bridge.
  for (const [steps, name, parent] of [
    [waterSteps, 'water', main],
    [gantrySteps, 'gantry', bridge],
  ]) {
    const a = steps[0],
      b = steps.at(-1)
    register(steps, `dock-${name}-stairs-${suffix}`, `${side} ${name} stairs`, steps, {
      x: (a.x + b.x) / 2,
      base: bed,
      z: (a.z + b.z) / 2,
    })
    attach(parent, steps)
  }
}
// Crates can straddle a seam. The deck beneath the centre owns each one.
const pads = ports.flatMap(({ main, officePad, cranePad }) => [main, officePad, cranePad])
for (const b of [...crates, ...edges]) {
  if (b.base === bed) continue
  const support =
    b.base === span
      ? bridge
      : pads.find((p) => Math.abs(p.x - b.x) <= p.w / 2 && Math.abs(p.z - b.z) <= p.d / 2)
  attach(support, b)
}

export function docks(scene, plants) {
  const first = scene.children.length
  const { beam, pipe, disk, block, flush, random: r, color } = atelier(scene, 2928)
  const tar = 0x202b33,
    steel = 0x43535a,
    pale = 0xcac6ad,
    sea = 0x52817c,
    slate = 0x728383
  const oxide = 0x994535,
    paint = 0xc85c2e,
    yellow = 0xe79c46,
    brass = 0x9b723f
  const girder = (a, b, w, h, c) => beam(a, b, w, h, c, 0)
  const tube = (a, b, w, c, n = 9, r2 = w) => pipe(a, b, w, c, 0, n, r2)
  function platform(b, raised = false) {
    markProp(propIds.get(b))
    const { x, z, w, d, h, base } = b
    const tall = h - base
    block(x, (base + h - 0.15) * 0.5, z, w - 0.18, tall - 0.15, d - 0.18, tar, 0, 0.13, 0.04)
    const nx = Math.round(w / 3.8),
      nz = Math.round(d / 3.8)
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const q = x - w / 2 + (w * (i + 0.5)) / nx,
          a = z - d / 2 + (d * (j + 0.5)) / nz
        block(
          q,
          h - 0.105,
          a,
          w / nx - 0.021,
          0.21,
          d / nz - 0.021,
          color(raised ? slate : 0x919389, 0.81 + 0.26 * r()),
          0,
          0.09,
        )
        for (const s of [-1, 1])
          block(q + s * ((w / nx) * 0.5 - 0.17), h + 0.007, a, 0.08, 0.016, (d / nz) * 0.85, steel)
        if (r() < 0.46) {
          block(q, h + 0.011, a, 0.97, 0.024, 0.74, steel, 0, 0.09)
          for (let j = 0; j < 5; j++)
            block(q, h + 0.028, a + (j - 2) * 0.114, 0.75, 0.023, 0.056, tar)
        }
      }
    // Sacrificial rub strips and rusted fenders seated against the caisson.
    for (const s of [-1, 1]) {
      const n = raised ? nx : nz
      for (let i = 0; i < n; i++) {
        const u = raised ? x + w * ((i + 0.5) / n - 0.5) : x + s * w * 0.5
        const a = raised ? z + s * d * 0.5 : z + d * ((i + 0.5) / n - 0.5)
        const l = (raised ? w : d) / n
        block(
          u,
          h - 0.265,
          a,
          raised ? l - 0.15 : 0.21,
          0.32,
          raised ? 0.2 : l - 0.15,
          i % 3 === 2 ? paint : steel,
          0,
          0.053,
        )
        block(
          u,
          h - 0.089,
          a,
          raised ? l * 0.74 : 0.17,
          0.108,
          raised ? 0.17 : l * 0.74,
          i % 2 ? pale : yellow,
        )
        if (raised) continue
        block(u, h - 0.756, a, 0.32, 1.26, 0.59, steel, 0, 0.066)
        block(u, h - 0.47, a, 0.38, 0.13, 0.69, oxide)
      }
    }
    markProp()
  }
  function freight(b) {
    markProp(propIds.get(b))
    const { x, z, w, d, h, base, tone } = b
    const y = (base + h) * 0.5,
      t = h - base,
      c = [sea, paint, pale][tone]
    block(x, y, z, w - 0.11, t - 0.07, d - 0.11, tar, 0, 0.135, 0.046)
    block(x, y, z, w - 0.23, t - 0.32, d - 0.063, c, 0, 0.1)
    for (const s of [-1, 1]) {
      const a = z + s * (d * 0.5 - 0.027)
      const q = x + s * (w * 0.5 - 0.021)
      for (let i = 0; i < 4; i++)
        block(x + (i - 1.5) * w * 0.184, y, a, w * 0.12, t * 0.59, 0.061, color(c, 0.68), 0, 0.03)
      block(q, y, z, 0.074, t * 0.69, d * 0.75, steel)
      for (let i = 0; i < 4; i++)
        block(q + s * 0.038, y + (i - 1.5) * t * 0.128, z, 0.075, 0.074, d * 0.61, tar)
      for (const u of [-1, 1]) {
        block(q, y, z + u * (d * 0.5 - 0.14), 0.191, t - 0.062, 0.22, steel)
        block(q, y + t * 0.29, z + u * (d * 0.5 - 0.14), 0.206, 0.143, 0.237, yellow)
      }
    }
    block(x, h - 0.071, z, w, 0.14, d, c, 0, 0.131)
    block(x, h + 0.012, z, w * 0.68, 0.033, d * 0.67, steel, 0, 0.11)
    for (const s of [-1, 1]) block(x + s * w * 0.42, h + 0.017, z, 0.15, 0.038, d * 0.93, tar)
    markProp()
  }
  function guard(b) {
    markProp(propIds.get(b))
    const { x, z, w, d, h, base } = b
    // A separate cap carries the top surface of each guardrail.
    block(x, (base + h - 0.23) / 2, z, w, h - base - 0.23, d, steel, 0, 0.054)
    block(x, h - 0.13, z, w + 0.043, 0.26, d + 0.043, pale, 0, 0.052)
    block(x, h - 0.36, z, w + 0.046, 0.113, d + 0.046, paint)
    markProp()
  }
  function derrick(unit) {
    markProp(propIds.get(unit))
    const { crane: b, hub, s, load } = unit
    const { x, z, w, d, h } = b
    const broken = s > 0
    const p = (i, y, j) => v(x - i * s, y, z + j)
    // Twin canted booms, counterweight and a winding head. The eastern
    // hoist has collapsed at the elbow, peeled stringers still protruding.
    block(x, (deck + h - 0.16) / 2, z, w - 0.21, h - deck - 0.16, d - 0.21, steel, 0, 0.48, 0.09)
    disk(x, h - 0.21, z, 2.03, 0.42, oxide, 0, 16)
    disk(x, h + 0.16, z, 1.39, 0.37, tar, 0, 16)
    disk(x, h + 0.41, z, 1.27, 0.21, yellow, 0, 16)
    block(x, (hub.h + h) / 2, z, 2.03, hub.h - h, 2.1, steel, 0, 0.23, 0.07)
    block(x, hub.h - 0.12, z, 2.21, 0.27, 2.19, pale, 0, 0.16)
    const elbow = broken ? [3.8, 5.09] : [2.23, 9.54]
    const tip = broken ? [8.65, 2.52] : [load.x - x, 6.81]
    const hip = [-0.07, 0.31]
    for (const f of [-1, 1]) {
      for (let i = 0; i < 7; i++)
        block(
          x + (i - 3) * 0.41,
          deck + 1.03,
          z + f * 1.86,
          0.29,
          1.15,
          0.24,
          i % 3 === 0 ? paint : tar,
        )
      const j = f * 1.22
      const at = ([i, y]) => p(i, y, j)
      // High-contrast pin joints, grease seals and plated hydraulic struts.
      for (const [i, y, r] of [
        [...hip, 0.71],
        [...elbow, 0.81],
        [...tip, 0.52],
      ]) {
        for (const [a, t, c, k] of [
          [-0.32, 0.29, steel, 1],
          [0.29, 0.4, pale, 0.79],
          [0.4, 0.47, tar, 0.55],
          [0.47, 0.55, paint, 0.35],
        ])
          tube(p(i, y, j + f * a), p(i, y, j + f * t), r * k, c, 12)
      }
      const frame = (a, b, width, segments) => {
        const u = at(a),
          q = at(b)
        const normal = v(0, 0, 1).cross(q.clone().sub(u)).normalize().multiplyScalar(width)
        const point = (t, k) => u.clone().lerp(q, t).addScaledVector(normal, k)
        for (const k of [-1, 1]) {
          girder(point(0, k), point(1, k), 0.43, 0.27, paint)
          girder(point(0.18, k), point(0.26, k), 0.46, 0.299, pale)
          girder(point(0.84, k), point(0.91, k), 0.46, 0.299, oxide)
        }
        for (let n = 0; n < segments; n++) {
          const a = n % 2 ? -1 : 1
          girder(point(n / segments, a), point((n + 1) / segments, -a), 0.29, 0.18, steel)
        }
        for (const t of [0, 0.74])
          girder(point(t, 0), point(t + 0.26, 0), 0.47, width * 1.68, oxide)
        girder(point(0, 0), point(0.16, 0), 0.51, width * 1.33, paint)
      }
      frame(hip, elbow, 0.67, broken ? 4 : 7)
      frame(elbow, tip, 0.43, broken ? 5 : 8)
      const a = p(-1, -0.61, j),
        q = at(elbow),
        u = q.clone().lerp(a, 0.49)
      tube(a, u, 0.227, tar)
      tube(u, q, 0.158, slate)
      tube(u, u.clone().lerp(q, 0.082), 0.27, yellow)
      const pivot = p(elbow[0] - 1.91, elbow[1] + (broken ? 1.71 : 2.12), j)
      girder(q, pivot, 0.21, 0.41, steel)
      tube(pivot, p(-0.73, -0.17, j), 0.077, tar, 7)
      if (!broken) {
        tube(pivot, at(tip), 0.072, steel, 7)
        const anchor = p(tip[0], load.h - 0.08, j)
        tube(at(tip), anchor, 0.055, tar, 7)
        tube(anchor, p(tip[0], load.h + 0.13, j), 0.126, steel, 8)
        tube(p(tip[0], load.h + 0.09, j), p(tip[0], load.h + 0.16, j), 0.093, brass, 8)
      } else {
        for (let i = 0; i < 5; i++) {
          const cut = p(tip[0] + r() * 1.69, tip[1] + r() * 1.25 - 0.95, j + (r() - 0.5) * 0.93)
          girder(at(tip), cut, 0.07, 0.11, i % 2 ? steel : oxide)
        }
        tube(pivot, p(4.21, 3.27, j), 0.06, tar, 7)
      }
    }
    for (const [i, y] of [elbow, tip]) {
      tube(p(i, y, -1.18), p(i, y, 1.18), 0.35, tar, 12)
      for (let n = 0; n < 8; n++)
        tube(p(i, y, (n - 4) * 0.21), p(i, y, (n - 4) * 0.21 + 0.135), 0.41, brass, 10)
    }
    if (load) {
      const { x, z, h, base, w, d } = load,
        t = h - base
      // The bearing surface and the strike plate use the same dimensions.
      // The cable ferrules are outboard of the landing zone.
      block(x, h - t / 2, z, w - 0.09, t - 0.04, d - 0.04, steel, 0, 0.075, 0.019)
      block(x, base + 0.038, z, w, 0.076, d, tar, 0, 0.084)
      block(x, h - 0.052, z, w, 0.104, d, slate, 0, 0.076)
      for (const f of [-1, 1]) {
        const a = x + f * (w / 2 - 0.091)
        block(a, h - t / 2, z, 0.182, t - 0.013, d, paint, 0, 0.05, 0.018)
        for (let j = -2; j <= 2; j++)
          block(a, h - t / 2 + 0.009, z + j * 0.46, 0.19, t + 0.008, 0.19, tar)
        block(x, h - t / 2, z + f * (d / 2 - 0.076), w - 0.27, t - 0.014, 0.157, paint, 0, 0.052)
      }
      for (let j = -5; j <= 5; j++) block(x, h - 0.004, z + j * 0.19, w * 0.59, 0.018, 0.097, tar)
    }
    markProp()
  }
  function office(shed) {
    markProp(propIds.get(shed))
    const { roof: b, stanchions, backs } = shed
    const { x, z, w, d, h, base } = b,
      s = Math.sign(x)
    block(x, base + 0.17, z, w, 0.34, d, tar, 0, 0.27, 0.08)
    block(x, h - 0.13, z, w + 0.06, 0.264, d + 0.07, pale, 0, 0.171, 0.041)
    for (let i = 0; i < 6; i++) {
      const a = z + (i - 2.5) * 1.5
      block(x, h + 0.015, a, w - 0.42, 0.053, 1.43, i === 2 ? paint : slate, 0, 0.111)
      girder(v(x - 2.98, base - 0.065, a), v(x + 2.98, base - 0.065, a), 0.152, 0.16, steel)
      if (i % 2) block(x, base - 0.168, a, 2.6, 0.058, 0.084, yellow, 0, 0, 0, 2)
    }
    for (const p of stanchions) {
      block(p.x, (deck + base) * 0.5, p.z, p.w, p.h - p.base, p.d, pale, 0, 0.12)
      for (const y of [deck + 0.44, base - 0.51])
        block(p.x, y, p.z, p.w + 0.13, 0.77, p.d + 0.17, steel, 0, 0.094)
      block(p.x, deck + 0.94, p.z, p.w + 0.03, 0.24, p.d + 0.033, paint)
      girder(
        v(p.x, base - 0.97, p.z),
        v(p.x + Math.sign(x - p.x) * 1.11, base, p.z),
        0.34,
        0.23,
        paint,
      )
    }
    for (const p of backs) {
      block(p.x, (base + deck) * 0.5, p.z, p.w, p.h - p.base, p.d, slate)
      block(p.x - s * 0.38, deck + 1.82, p.z, 0.11, 2.59, 1.78, steel, 0, 0.05)
      for (let j = 0; j < 2; j++) {
        const a = p.z + (j - 0.5) * 0.78
        block(p.x - s * 0.47, deck + 1.86, a, 0.12, 2.22, 0.72, tar)
        block(p.x - s * 0.54, deck + 2.38, a, 0.095, 0.86, 0.63, sea)
        for (let i = 0; i < 5; i++) {
          block(
            p.x - s * 0.6,
            deck + 2.69 - 0.108 * i,
            a + i * 0.024,
            0.052,
            0.047,
            0.39 - 0.033 * i,
            i === 0 ? yellow : pale,
          )
          block(p.x - s * 0.53, deck + 0.93 + i * 0.18, a, 0.17, 0.11, 0.51, slate)
        }
      }
    }
    // The cargo office is overrun with vines where its roof has come apart.
    for (let j = 0; j < 16; j++) {
      const a = x + (r() - 0.5) * 5.89,
        t = z + s * (4.68 + r() * 0.07)
      plants?.vine(a, h, t, 0.6 + 2.78 * r())
      plants?.tuft(a, h + 0.017, t - s * 0.42, 0.24 + r() * 0.38)
    }
    markProp()
  }
  function stairs(steps) {
    markProp(propIds.get(steps))
    for (const { x, z, w, d, h, base } of steps) {
      block(x, (base + h - 0.07) / 2, z, w, h - base - 0.07, d, steel)
      block(x, h - 0.064, z, w - 0.012, 0.128, d - 0.012, slate, 0, 0.031)
      const long = w > d
      block(x, h + 0.006, z, long ? w * 0.83 : 0.082, 0.016, long ? 0.082 : d * 0.83, pale)
      for (const s of [-1, 1])
        block(
          x + (long ? w * 0.47 * s : 0),
          h - 0.032,
          z + (long ? 0 : d * 0.47 * s),
          long ? 0.22 : w,
          0.17,
          long ? d : 0.22,
          paint,
        )
    }
    markProp()
  }
  for (const { main, waterSteps, gantrySteps, officePad, shed, cranePad, unit } of ports) {
    const x = main.x
    const near = (b) => Math.abs(b.x - x) < 19 && Math.sign(b.x) === Math.sign(x)
    platform(main)
    platform(officePad)
    platform(cranePad)
    stairs(waterSteps)
    stairs(gantrySteps)
    derrick(unit)
    office(shed)
    edges.filter((b) => near(b) && b.base === deck).forEach(guard)
    crates.filter((b) => b.base === deck && near(b)).forEach(freight)
    flush(x < 0 ? 'Dockyard • West winch' : 'Dockyard • East winch', true)
  }
  platform(bridge, true)
  for (const p of posts) {
    markProp(propIds.get(p))
    const { x, z, w, d, h } = p
    block(x, (h + bed) / 2, z, w, h - bed, d, steel, 0, 0.15)
    block(x, bed + 0.81, z, w + 0.17, 1.62, d + 0.19, sea, 0, 0.17)
    block(x, bed + 1.71, z, w + 0.14, 0.21, d + 0.14, oxide)
    block(x, h - 0.65, z, w + 0.085, 0.67, d + 0.08, pale, 0, 0.11)
    for (const s of [-1, 1]) {
      girder(v(x + s * 0.34, h - 2.12, z), v(x + s * 2.9, h, z), 0.64, 0.44, steel)
      girder(v(x + s * 0.38, h - 1.89, z), v(x + s * 2.71, h, z), 0.67, 0.19, paint)
    }
    const a = z + Math.sign(z - 59) * 0.74
    if (x % 3 !== 0)
      for (let i = 0; i < 4; i++)
        plants?.vine(x + (r() - 0.5) * 2.15, h + 0.53, a, r() * 2.4 + 0.76)
    markProp()
  }
  markProp(propIds.get(bridge))
  for (const s of [-1, 1]) {
    const z = 59 + s * 1.72
    for (let i = 0; i < 4; i++) {
      const x = -29 + i * 14
      tube(v(x, bridge.base - 0.13, z), v(x + 14, bridge.base - 0.13, z), 0.16, oxide, 7)
      for (let j = 0; j < 6; j++)
        tube(
          v(x + 1.72 + j * 2, bridge.base - 0.13, z),
          v(x + 1.91 + j * 2, bridge.base - 0.13, z),
          0.224,
          steel,
          7,
        )
    }
  }
  markProp()
  edges.filter((b) => b.base === span).forEach(guard)
  crates.filter((b) => b.base === span).forEach(freight)
  flush('Dockyard • Gantry', true)
  crates.filter((b) => b.base === bed).forEach(freight)
  // Layers of severed reinforcement, tarry piles and partly buried
  // caps. A flat central patch remains on every broken piling.
  for (const b of moorings) {
    markProp(propIds.get(b))
    const { x, z, w, d, h, base } = b
    const h0 = h - base
    block(x, bed + h0 * 0.39, z, w, h0 * 0.81, d, steel, 0, 0.18, 0.06, 0, 0.078)
    block(x, h - h0 * 0.21, z, w + 0.06, 0.13, d + 0.09, oxide, 0.025, 0.09)
    block(
      x,
      h - h0 * 0.1,
      z,
      w - 0.04,
      h0 * 0.22,
      d - 0.03,
      color(pale, 0.8),
      0.034,
      0.21,
      0.069,
      0,
      0.088,
    )
    for (const s of [-1, 1]) {
      block(x + w * 0.41 * s, h - 0.01, z, 0.15, 0.092, d * 0.74, steel, 0.081)
      for (let i = 0; i < 4; i++) {
        const a = z + (i - 1.5) * d * 0.2
        const start = v(x + s * 0.42 * w, h - h0 * 0.46, a)
        const end = v(x + s * (0.5 * w + r() * 0.22), h - 0.28 + r() * 0.39, a - 0.28 * r())
        girder(start, end, 0.072, 0.093, i % 2 ? brass : tar)
      }
    }
    for (let j = 0; j < 6; j++) {
      const a = x + w * (r() - 0.5),
        b = z + d * (r() - 0.5)
      block(
        a,
        h - 0.03,
        b,
        0.06 + r() * 0.23,
        0.069 + r() * 0.09,
        0.13 + r() * 0.17,
        j % 2 ? slate : steel,
        r() * 1.71,
      )
    }
    markProp()
  }
  flush('Dockyard • Jettisoned freight', true)
  // One shared weathering pass. Changes in plate direction drive long
  // rain streaks, while the wet piles darken at the spring tide mark.
  const old = scene.children[first].material
  const aged = old.clone()
  aged.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 dockPoint;varying vec3 dockNormal;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     dockPoint=position;
     dockNormal=normal;
   `,
      )
    shader.fragmentShader =
      'varying vec3 dockPoint;varying vec3 dockNormal;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
     vec2 st=vMapUv;
     vec3 grain=texture2D(map,st*1.48).rgb;
     vec3 age=texture2D(map,st*.27).rgb;
     vec2 drips=abs(dockNormal.y)>.6 ? st*vec2(2.,.66) : st*vec2(2.5,.16);
     float trickle=texture2D(map,drips).r;
     float wear=.53*age.r+.31*grain.r+.16*trickle;
     float rust=smoothstep(.538,.651,wear);
     float wet=smoothstep(-4.19,-3.34,dockPoint.y-.27*grain.r-.14*age.b);
     vec3 tint=diffuseColor.rgb;
     tint=mix(tint,tint*vec3(.59,.37,.25)+vec3(.15,.031,.009),rust*.94);
     tint=mix(tint,vec3(.069,.094,.092),smoothstep(.614,.72,wear)*.75);
     tint*=.37+.46*grain.g+.44*age.b+.36*trickle;
     tint*=mix(vec3(.29,.45,.46),vec3(1.),wet);
     diffuseColor.rgb=tint;
   `,
      )
  }
  for (let i = first; i < scene.children.length; i++)
    if (scene.children[i].material === old) scene.children[i].material = aged
}
