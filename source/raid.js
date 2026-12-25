import { Vector3 } from 'three'
import { ground } from './ground.js'
import { highSpan } from './span.js'
import { mouth } from './tunnel.js'
import { layout, rebase } from './placements.js'

// Stand east of the relief table, leaving room for the shoulder camera.
// Carry the start with the station if the player moves it in the editor.
const start = { x: 77, y: 8, z: -24.175, turn: 1 }
const building = layout.get('outpost-station')
export const stationSpawn = building?.removed
  ? { x: 74, y: 8, z: -3, turn: 1 }
  : building
    ? rebase(start, { x: 74, y: 8, z: -25, turn: 0 }, building)
    : start

// Coordinates are [x, z, optional floor height]. The arrival circle is the
// approach, keeping Rose clear of the squad even at its forward edge.
// Tier controls weapon damage and pace independently of the section number.
export const raid = [
  {
    name: 'OUTPOST',
    drop: 1,
    tier: 1,
    entry: [stationSpawn.x, stationSpawn.z, stationSpawn.y],
    units: [
      // Keep the original beach and ruins pairs in their firing slots. The
      // new ranks alternate sides so their opening shots are staggered.
      ['Jackal', 69, 31],
      ['Pistol', 79, 31],
      ['Jackal', 50, -11],
      ['Jackal', 48, -3],
      ['Jackal', 68, 17],
      ['Jackal', 80, 17], // Beach slope, above the freight
      ['Jackal', 42, -15],
      ['Jackal', 41, -5], // Either side of the service stairs
      ['Jackal', 71, 24],
      ['Jackal', 81, 24], // Between the crest and the tideline
      ['Jackal', 35, -10],
      ['Jackal', 33, -5], // Ruins, behind the stair approach
    ],
  },
  {
    name: 'DOCKS',
    drop: 6,
    tier: 1,
    entry: [43, 32],
    radius: 4,
    units: [
      ['Jackal', 44, 46],
      ['Pistol', 38, 44],
      ['Morrow', 43, 57],
      ['Drone', 40, 50],
    ],
  },
  {
    name: 'WRECKED SHIP',
    drop: 5,
    tier: 2,
    entry: [12, 33],
    radius: 5,
    units: [
      ['Brute', -1, 43],
      ['Vandal', -4, 22],
      ['Jackal', -13, 34],
      ['Jackal', -3, 29],
      ['Drone', -7, 34],
    ],
  },
  {
    name: 'RUINS',
    drop: 0,
    tier: 3,
    entry: [0, 12],
    radius: 4.5,
    units: [
      ['Jackal', -8, 0],
      ['Vandal', 16, 8],
      ['Grudge', 0, -4],
      ['Pistol', -14, -10],
      ['Gallows', -4, -6],
      ['Jackal', 9, -6],
      ['Drone', -11, -7],
    ],
  },
  // The riverbank below the bridge is its own combat floor.
  {
    name: 'FALLS',
    drop: 4,
    tier: 3,
    entry: [8, -70],
    radius: 6,
    opensPass: true,
    units: [
      ['Brute', 11, -95],
      ['Vandal', 20, -84],
      ['Morrow', 0, -104.5],
      ['Jackal', -6, -82],
      ['Pistol', -2, -83],
      ['Drone', 17, -96.5],
    ],
  },
  // Bring the second group in above the hairpin. Spawning them together
  // would funnel both patrols back down the entire mountain to the foot.
  {
    name: 'SWITCHBACKS',
    drop: 3,
    tier: 4,
    entry: [74, -47],
    radius: 4,
    units: [
      ['Jackal', 87, -55],
      ['Pistol', 94, -58],
      ['Vandal', 94, -62],
      ['Drone', 91, -56],
    ],
    upper: {
      entry: [52, -74],
      radius: 4,
      units: [
        ['Jackal', 65, -77],
        ['Brute', 76, -80],
        ['Morrow', 87, -83],
        ['Drone', 70, -78],
      ],
    },
  },
  {
    name: 'HIGH BRIDGE',
    drop: 7,
    tier: 5,
    entry: [30, -95, highSpan.h],
    radius: 4,
    units: [
      ['Jackal', 17, -94.5, highSpan.h],
      ['Pistol', 10, -96, highSpan.h],
      ['Grudge', 4, -94, highSpan.h],
      ['Gallows', 7, -95, highSpan.h],
      ['Morrow', -8, -95, highSpan.h],
      ['Jackal', -4, -96, highSpan.h],
      ['Drone', 0, -96, highSpan.h],
      ['Drone', 13, -94, highSpan.h],
    ],
  },
  // Draw the fight from the bridge-side cottage into the common, then
  // reinforce the cave-side house with a shield of heavy guns.
  {
    name: 'RURAL DWELLINGS',
    drop: 2,
    entry: [-72, -62],
    radius: 4,
    waves: [
      {
        tier: 3,
        units: [
          ['Jackal', -86, -63],
          ['Pistol', -75, -48],
          ['Vandal', -89, -72],
          ['Jackal', -87, -54],
          ['Drone', -79, -43],
          ['Jackal', -91, -60],
        ],
      },
      {
        tier: 4,
        units: [
          ['Brute', -92, -51],
          ['Jackal', -89, -44],
          ['Jackal', -83, -38],
          ['Vandal', -71, -51],
          ['Morrow', -103, -40],
          ['Pistol', -87, -67],
          ['Drone', -93, -58],
        ],
      },
      {
        tier: 5,
        units: [
          ['Grudge', -99, -38],
          ['Brute', -103, -35],
          ['Gallows', -103, -39],
          ['Jackal', -96, -33],
          ['Pistol', -88, -48],
          ['Vandal', -72, -41],
          ['Morrow', -108, -30],
          ['Drone', -85, -54],
          ['Drone', -105, -44],
        ],
      },
    ],
  },
  {
    name: 'CAVE ENTRANCE',
    drop: 8,
    tier: 3,
    entry: [mouth + 6, -33, 22],
    radius: 3.8,
    boss: true,
    units: [['Vex', mouth - 1.5, -33, 22]],
  },
]

function floor(arena, x, z, height = ground(x, z)) {
  return arena.project(new Vector3(x, height, z))
}

// Between reinforcements the player can be anywhere in the village.
// Divert only occupied positions, preferring the same side of the fight.
const relief = [
  [-88, -39],
  [-97, -57],
  [-87, -61],
  [-72, -48],
  [-81, -64],
  [-93, -37],
  [-109, -38],
  [-104, -29],
  [-76, -39],
  [-92, -71],
  [-82, -51],
  [-87, -30],
]
function reinforce(arena, spots, at) {
  const safe = (p) => Math.hypot(p.x - at.x, p.z - at.z) > 8
  const backups = relief.map((pos) => floor(arena, ...pos)).filter(safe)
  for (const [i, p] of spots.entries()) {
    if (safe(p)) continue
    const alt = backups.filter((q) => spots.every((s) => s.distanceToSquared(q) > 9))
    alt.sort((a, b) => a.distanceToSquared(p) - b.distanceToSquared(p))
    if (alt.length) spots[i] = alt[0]
  }
}

export function deployRaid(arena, group, pool, specialists, duelist, at) {
  const jackals = pool.filter((e) => !e.drone && !e.vex && !e.brute && !e.loadout)
  const drones = pool.filter((e) => e.drone)
  const brutes = pool.filter((e) => e.brute)
  const foes = [],
    spots = []
  for (const [name, x, z, h] of group.units) {
    const e =
      name === 'Vex'
        ? duelist
        : name === 'Drone'
          ? drones.shift()
          : name === 'Brute'
            ? brutes.shift()
            : name === 'Jackal' || name === 'Pistol'
              ? jackals.shift()
              : specialists.get(name)
    foes.push(e)
    spots.push(floor(arena, x, z, h))
  }
  if (at) reinforce(arena, spots, at)
  return { foes, spots }
}

export function nextObjective(g, arena) {
  const upper = !g.upperPass && raid[g.wave - 1].upper
  const next = upper || raid[g.wave]
  const p = floor(arena, ...next.entry)
  return {
    x: p.x,
    y: p.y,
    z: p.z,
    name: upper ? 'REACH UPPER BEND' : 'REACH ' + next.name,
    radius: next.radius,
    upper: !!upper,
    path: [],
    next: 0,
  }
}

export function approach(g, arena, p) {
  const q = g.route
  // A river crossing under the bridge or a lower switchback does not
  // count as arrival on the deck or the next turn.
  if (Math.hypot(p.x - q.x, p.z - q.z) <= q.radius && Math.abs(p.y - q.y) < 3) return true
  if (g.time >= q.next) {
    q.next = g.time + 0.2
    q.path = arena.path(p, new Vector3(q.x, q.y, q.z))
    while (q.path.length > 1 && q.path[0].distanceTo(p) < 0.95 && arena.line(arena.project(p), q.path[1]))
      q.path.shift()
  }
  return false
}
