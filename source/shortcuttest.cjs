// Remove one required turn at a time and flood from the lowlands.
// This is an intentionally permissive geometric audit, independent
// of controls. Ignore trees, permit a fresh double jump and dash from
// every viable patch, and reject only routes blocked by terrain.
function load() {
  const { outputFiles } = require('esbuild').buildSync({
    stdin: {
      resolveDir: __dirname,
      contents: `
     export {nearby,setRockslide} from './world.js'
     export {ground,slope} from './ground.js'
     export {doubleRise,gravity,jumpRise,boostSpeed} from './jets.js'
     export {traverse} from './pass.js'`,
    },
    bundle: true,
    write: false,
    platform: 'node',
    external: ['three'],
  })
  const compiled = {}
  new Function('require', 'module', outputFiles[0].text)(require, compiled)
  return compiled.exports
}
const { nearby, setRockslide, ground, slope, doubleRise, gravity, jumpRise, boostSpeed, traverse } = load()
const { abs, max, min, hypot, sqrt } = Math
const normal = new (require('three').Vector3)()
// Sample both triangles just inside the landward corners and closer to
// the diagonal. A single sample can miss a narrow outcrop at an edge.
function audit(inset, closed) {
  setRockslide(closed)
  // While the pass is closed, count every shelf on the boulders as a
  // launch point but reject jumps that cut through their solid faces.
  function surface(x, z) {
    let h = ground(x, z)
    if (closed)
      for (const b of nearby({ x, z })) {
        if (b.rockslide && abs(x - b.x) <= b.w / 2 && abs(z - b.z) <= b.d / 2) h = max(h, b.h)
      }
    return h
  }
  const width = 224,
    rows = 140,
    count = 2 * width * rows,
    nodes = new Array(count)
  for (let i = 0; i < count; i++) {
    const f = i & 1 ? 1 - inset : inset
    const x = ((i >> 1) % width) - 112 + f,
      z = Math.floor((i >> 1) / width) - 126 + f
    if (abs(x) > 111.635 || z < -125.635) continue
    let y = ground(x, z),
      top
    // Suppress the bridge altogether so the gorge floor can be tested.
    for (const b of nearby({ x, z })) {
      if (
        b.tree ||
        b.spanPart ||
        b.highland ||
        b.h < y ||
        abs(b.x - x) > b.w / 2 + 0.04 ||
        abs(b.z - z) > b.d / 2 + 0.04
      )
        continue
      top = b
      y = b.h
    }
    if (!top && slope(x, z, normal).y < 1 / hypot(1, 1.17)) continue
    const target = traverse.findIndex(([u, v, h]) => hypot(u - x, v - z) < 1.45 && abs(h - y) < 0.7)
    const start = (z > -46 && y < 9.2) || (abs(x - 8) < 13 && y < 12) || (x < -69 && y < 0)
    if (start && z > -29 && x > -40) continue
    nodes[i] = { x, y, z, top, start, target }
  }
  // Upper bound on horizontal reach. Split the available fall between
  // takeoff and jet arcs, then allow coyote time and the entire dash.
  function reach(dh) {
    const t =
      sqrt((2 * jumpRise) / gravity) +
      boostSpeed / gravity +
      2 * sqrt(max(0, doubleRise - dh) / gravity) +
      0.085
    return 4.8505 * t + ((7.25 * 1.14 - 4.8505) * (1 - Math.exp(-0.92 * t))) / 0.92 + 2.58
  }
  const radius = Math.ceil(reach(-4)),
    neighbors = [[], []]
  for (let k = 0; k < 2; k++)
    for (let j = 0; j < 2; j++) {
      const f = (j - k) * (1 - 2 * inset)
      for (let x = -radius; x <= radius; x++)
        for (let z = -radius; z <= radius; z++) {
          const d = hypot(x + f, z + f)
          if (!d || d > radius) continue
          neighbors[k].push({ offset: 2 * (x + z * width) + j - k, d })
        }
    }
  for (const a of neighbors) a.sort((b, c) => b.d - c.d)
  function visit(gate) {
    const from = new Int32Array(count),
      queue = []
    for (let i = 0; i < count; i++) {
      const p = nodes[i]
      if (!p || p.x < 8 !== gate.west) from[i] = -2
      else if (p.start) {
        from[i] = -1
        queue.push(i)
      }
    }
    for (let i = 0; i < queue.length; i++) {
      const index = queue[i],
        p = nodes[index]
      if (p.target >= gate.at && p.target < (gate.west ? traverse.length : 23)) {
        const path = []
        for (let j = index; j >= 0; j = from[j] - 1) {
          const { x, y, z, top } = nodes[j]
          path.unshift([x, z, y].map((v) => +v.toFixed(1)).join(',') + (top ? '*' : ''))
        }
        console.log(gate.name + ' bypass (x,z,y, * = ledge)', path.join(' -> '))
        return false
      }
      for (const { offset, d } of neighbors[index & 1]) {
        const j = index + offset
        if (from[j] !== 0) continue
        const q = nodes[j],
          dh = q.y - p.y,
          extra = q.top && !q.top.noClimb ? 1.52 : 0
        if (abs(q.x - p.x) > radius || dh > doubleRise + extra || d > reach(dh - extra)) continue
        // Intersect the jump segment with a 12 m cut along the ridge axis.
        // Excluding just the endpoints would let jumps cross the closed turn.
        if (!gate.west && !closed) {
          const u = p.z - gate.z + gate.rake * (p.x - gate.x),
            v = q.z - gate.z + gate.rake * (q.x - gate.x)
          if (u < 0 !== v < 0 && abs(p.x + ((q.x - p.x) * u) / (u - v) - gate.x) < 6) continue
        }
        let ok = true
        for (let k = 0.33; k < d; k += 0.33) {
          if (surface(p.x + ((q.x - p.x) * k) / d, p.z + ((q.z - p.z) * k) / d) > p.y + doubleRise + extra) {
            ok = false
            break
          }
        }
        if (!ok) continue
        from[j] = index + 1
        queue.push(j)
      }
    }
    if (queue.length < 1000 || !nodes.some((p) => p?.target === gate.at))
      throw Error('Missing seed or destination for ' + gate.name)
    console.log(gate.name + ' sealed, ' + queue.length + ' launch surfaces reached')
    return true
  }
  if (closed) return visit({ name: 'Raid rockslide', west: false, at: 3 })
  const checks = [
    { name: 'Western plateau', west: true, at: 24 },
    { name: 'Lower hairpin', west: false, x: 96, z: -59.2, rake: -0.14, at: 7 },
    { name: 'Middle hairpin', west: false, x: 52, z: -72.2, rake: 0.16, at: 12 },
    { name: 'Upper hairpin', west: false, x: 91, z: -86.2, rake: -0.16, at: 17 },
  ]
  return checks.map(visit).every(Boolean)
}
for (const closed of [false, true])
  for (const inset of [0.12, 0.37]) {
    if (!audit(inset, closed)) throw Error('Possible uphill shortcut, inspect the reported approach')
  }
