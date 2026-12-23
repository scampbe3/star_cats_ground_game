import { Vector3 } from 'three'
import { waterAt } from './ground.js'
import { highSpan } from './span.js'

const { abs, sin, cos, hypot, random } = Math

// Replace existing ground slots. Slot 3 and the final wave's slot 6
// are Brutes, so Grudge never stacks with two other rocket launchers.
const specialists = [
  [],
  [[1, 'Vandal']],
  [[4, 'Morrow']],
  [
    [3, 'Grudge'],
    [1, 'Vandal'],
  ],
  [
    [4, 'Morrow'],
    [6, 'Grudge'],
    [1, 'Vandal'],
  ],
]

// Work only with this wave's connected, spaced positions. A long view
// from a crouch takes priority, then an open firing lane and a side route.
export function deploySpecialists(g, foes, units, spots, at, clear) {
  const slots = specialists[g.wave - 1]
  if (!slots.length) return
  const remaining = spots.map((p, i) => ({ p, i })),
    target = at.clone()
  target.y += 1.18 - 0.52 * g.crouch
  const fx = -sin(g.yaw),
    fz = -cos(g.yaw)
  const selected = []
  for (const [slot, name] of slots) {
    foes[slot] = units.get(name)
    let rank = -Infinity,
      best
    for (const candidate of remaining) {
      const { p } = candidate
      const x = p.x - at.x,
        z = p.z - at.z,
        d = hypot(x, z)
      const sight = (h) => clear(p.clone().setY(p.y + h), target)
      let score
      if (name === 'Morrow') {
        score = Math.min(d, 31) - Math.max(0, 17 - d) * 2 + (sight(0.99) ? 24 : sight(1.5) ? 15 : 0)
      } else if (name === 'Grudge') {
        score = (sight(1.63) ? 12 : 0) - abs(d - 17) + (4 * (x * fx + z * fz)) / d
      } else {
        score = (11 * abs(x * fz - z * fx)) / d - abs(d - 13)
      }
      for (const q of selected) score += 0.55 * Math.min(10, q.distanceTo(p))
      if (waterAt(p.x, p.z) > p.y + 0.03) score -= 25
      if (score > rank) {
        best = candidate
        rank = score
      }
    }
    selected.push(best.p)
    remaining.splice(remaining.indexOf(best), 1)
  }
  const free = remaining.map((c) => c.p)
  const picked = new Map(slots.map(([slot], i) => [slot, selected[i]]))
  for (let i = 0; i < foes.length; i++) spots[i] = picked.get(i) ?? free.shift()
}

// Deployment lanes on each landmark. The first three are the opening
// encounter. Later waves vary the angles and make use of both flanks.
// Coordinates are *only* eligible on a nearby floor the squad can reach.
const lanes = [
  // Ground-level lanes between the inner arches and both halls.
  [
    [0, -1],
    [-8, 0],
    [8, -7],
    [0, -13],
    [-15, -4],
    [13, 2],
    [-14, 7],
    [11, 10],
    [-17, 11],
    [14, -8],
    [-9, -11],
    [6, -3],
    [-5, -5],
    [0, -6],
    [10, -13],
    [-12, 2],
  ],
  // Outpost stair and approaches on both sides of the building
  [
    [74, -16],
    [66, -16],
    [84, -18],
    [62, -20],
    [88, -22],
    [68, -18],
    [82, -14],
    [56, -16],
    [92, -14],
    [78, -18],
    [58, -24],
    [88, -16],
  ],
  // Both cottage courtyards and the trail between them
  [
    [-72, -66],
    [-86, -70],
    [-70, -61],
    [-92, -65],
    [-68, -68],
    [-89, -48],
    [-83, -44],
    [-74, -46],
    [-95, -57],
    [-90, -74],
    [-69, -53],
    [-99, -54],
  ],
  // The climbing lane leading to the first switchback
  [
    [84, -54],
    [90, -56],
    [96, -60],
    [81, -57],
    [87, -57],
    [93, -55],
    [99, -58],
    [79, -58],
    [92, -59],
    [96, -63],
    [88, -53],
    [98, -54],
  ],
  // Riverbanks on the way to the falls
  [
    [10, -64],
    [17, -68],
    [-5, -68],
    [6, -66],
    [19, -62],
    [-6, -73],
    [14, -73],
    [11, -70],
    [24, -66],
    [-10, -69],
    [1, -76],
    [19, -72],
  ],
  // One squad member wades through the hull breach, the rest flank on the beach.
  [
    [-1, 43],
    [9, 35],
    [-12, 34],
    [14, 32],
    [-17, 34],
    [20, 34],
    [-22, 34],
    [9, 28],
    [-12, 30],
    [-16, 29],
    [15, 26],
    [22, 29],
    [-19, 26],
  ],
  // East pier, crane apron and stairs
  [
    [42, 42],
    [44, 46],
    [40, 50],
    [43, 54],
    [38, 44],
    [46, 44],
    [44, 50],
    [40, 54],
    [45, 57],
    [40, 46],
    [42, 48],
    [42, 57],
  ],
  // Stagger the column along the high bridge deck
  [
    [18, -96],
    [12, -94],
    [6, -94],
    [3, -96],
    [0, -94],
    [-3, -95],
    [-6, -94],
    [15, -94],
    [9, -96],
    [12, -96],
    [0, -96],
    [-6, -96],
  ],
  // Cave mouth, lower cottage and the lawn
  [
    [-108, -33],
    [-104, -36],
    [-104, -29],
    [-101, -40],
    [-106, -42],
    [-96, -40],
    [-88, -42],
    [-84, -38],
    [-82, -32],
    [-85, -45],
    [-80, -43],
    [-79, -36],
  ],
]

export function survivalSpots(arena, g, at, count) {
  const marks = new Map()
  lanes[g.drop]?.forEach(([x, z], index) => marks.set(x + z * 512, index))
  const floor = arena.project(at),
    choices = []
  const fx = -sin(g.yaw),
    fz = -cos(g.yaw)
  const onBridge =
    abs(floor.y - highSpan.h) < 1 && abs(floor.z - highSpan.z) < 5 && abs(floor.x - highSpan.x) < 24
  // Flood from Rose's current floor, never from the ground under it.
  // Moving to another district naturally replaces the original lanes
  // with connected local reinforcements, even at the opposite map edge.
  arena.walkableNear(floor, 40, (x, z, y, walk) => {
    if (x % 1 || z % 1) return
    const dx = x - at.x,
      dz = z - at.z,
      d = hypot(dx, dz)
    if (d < 10 || d > 36) return
    const p = arena.onFloor(new Vector3(x, y, z))
    if (!p) return
    const mark = marks.get(x + 512 * z)
    const deck = onBridge && abs(z - highSpan.z) <= 1 && abs(x - highSpan.x) < highSpan.w / 2
    const forward = (dx * fx + dz * fz) / d
    const priority =
      mark !== undefined
        ? g.wave === 1
          ? mark
          : random() * 12
        : 22 + abs(d - 18) + 0.44 * (walk - d) - forward * 4 + random() * 8
    const grade = mark === undefined ? 0.48 * abs(y - floor.y) : 0
    const flooded = waterAt(x, z) > p.y + 0.03 && !(g.drop === 5 && mark === 0)
    const score = priority + grade + (onBridge && !deck ? 65 : 0) + (flooded ? 100 : 0)
    choices.push({ p, score })
  })
  choices.sort((a, b) => a.score - b.score)
  const spots = []
  for (const gap of [3, 2, 1]) {
    for (const { p } of choices) {
      if (spots.some((q) => q.distanceToSquared(p) < gap * gap)) continue
      spots.push(p)
      if (spots.length === count) return spots
    }
  }
  // A rooftop or a narrow cul-de-sac can leave few eligible whole-metre
  // samples. Expand out along the same connected floor at full resolution.
  arena.walkableNear(floor, Infinity, (x, z, y) => {
    if (hypot(x - at.x, z - at.z) < 10) return
    const p = arena.onFloor(new Vector3(x, y, z))
    if (!p || spots.some((q) => q.distanceToSquared(p) < 4)) return
    spots.push(p)
    return spots.length < count
  })
  return spots
}
