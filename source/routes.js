import { Vector3 } from 'three'
import { X, Z, boxes } from './world.js'
import { ground, south, westExtent, westLimit } from './ground.js'
import { canalBank } from './canal-bank.js'
const { abs, hypot, max, min, floor, ceil, round } = Math
const V = (x, z, y = 0) => new Vector3(x, y, z)
export const distance = (a, b) => hypot(a.x - b.x, a.z - b.z)
export const toward = (a, b) => V(b.x - a.x, b.z - a.z).normalize()

// Build once. Each 50 cm cell can hold terrain and a raised deck.
// Only the station needs a third walkable surface above those two.
// Keep those extra nodes in a compact strip with the same row stride.
export function makeArena() {
  const width = (X + westExtent) * 2 + 1,
    depth = (Z + south) * 2 + 1,
    area = width * depth
  const lab = boxes.filter((b) => b.lab && b.bridge)
  // The editor can remove the station or place another lab near a map edge.
  const row = (n) => max(0, min(depth, n))
  const startRow = lab.length ? row(floor((Z + min(...lab.map((b) => b.z - b.d / 2))) * 2)) : 0
  const endRow = lab.length ? row(ceil((Z + max(...lab.map((b) => b.z + b.d / 2))) * 2) + 1) : 0
  const size = 2 * area + (endRow - startRow) * width,
    offset = 2 * area - startRow * width
  const column = (i) => (i >= 2 * area ? i - offset : i % area)
  const xAt = (i) => (i % width) * 0.5 - westExtent,
    zAt = (i) => floor(column(i) / width) * 0.5 - Z
  const cell = (x, z) => round((x + westExtent) * 2) + round((z + Z) * 2) * width
  // The half-metre samples on a crease may look flat even though one
  // adjacent triangle is too steep to stand on. Keep a steering margin
  // beside those triangles, including the inner corners of hairpins.
  const cliff = new Uint8Array(area)
  function mark(x, z, s, h) {
    const u = ground(x + s, z) - h,
      v = ground(x, z + s) - h
    if (u * u + v * v <= 1.16 ** 2) return
    const i = cell(x, z)
    for (let a = 0; a <= 2; a++) for (let b = 0; b <= 2 - a; b++) cliff[i + s * (a + width * b)] = 1
  }
  for (let z = -Z; z < 38; z++)
    for (let x = -westExtent; x < X; x++) {
      if (z >= -44 && x >= -44 && x <= 46 && !canalBank(x + 0.5, z + 0.5)) continue
      mark(x, z, 1, ground(x, z))
      mark(x + 1, z + 1, -1, ground(x + 1, z + 1))
    }
  const y = new Float32Array(size).fill(-Infinity),
    cost = new Float32Array(size)
  const step = new Uint8Array(size),
    neighbors = new Int32Array(size * 8)
  const region = new Int32Array(size),
    bins = new Array(area)
  const inBounds = (x, z) =>
    x >= 0.47 - westLimit(z) && x <= X - 0.47 && z >= -Z + 0.47 && z <= south - 0.47
  const near = (x, z, b, r = 0) => abs(x - b.x) <= b.w * 0.5 + r && abs(z - b.z) <= b.d * 0.5 + r
  for (const b of boxes) {
    const x0 = max(0, ceil((b.x + westExtent - b.w * 0.5 - 1.4) * 2)),
      x1 = min(width - 1, floor((b.x + westExtent + b.w * 0.5 + 1.4) * 2))
    const z0 = max(0, ceil((b.z + Z - b.d * 0.5 - 1.4) * 2)),
      z1 = min(depth - 1, floor((b.z + Z + b.d * 0.5 + 1.4) * 2))
    for (let j = z0; j <= z1; j++)
      for (let i = x0; i <= x1; i++) (bins[j * width + i] ??= []).push(b)
  }
  const empty = []
  function valid(x, z, h, margin = 0.49, ceiling = 1.99) {
    for (const b of bins[cell(x, z)] || empty) {
      if (b.h <= h + 0.004 || b.base >= h + ceiling || ((b.step || b.bridge) && b.h <= h + 0.355))
        continue
      if (near(x, z, b, margin)) return false
    }
    return true
  }
  function sample(i, x, z, h) {
    if (!valid(x, z, h)) return
    y[i] = h
    // Give a little preference to the middle of an opening at full speed.
    cost[i] = valid(x, z, h, 0.92) ? 1 : 1.19
  }
  for (let j = 1; j < depth - 1; j++)
    for (let i = 1; i < width - 1; i++) {
      const c = j * width + i,
        x = xAt(c),
        z = zAt(c)
      if (x < 0.47 - westLimit(z)) continue
      let h = ground(x, z),
        deck = -Infinity,
        upper = -Infinity,
        rim = false,
        stair = false,
        stairRim = false
      for (const b of bins[c] || empty) {
        if (!near(x, z, b)) continue
        // Clearance at stair sides, deck lips and the lab return is measured
        // in the original local axes, even after a quarter turn in the editor.
        const turn = b.turn || 0,
          dx = x - b.x,
          dz = z - b.z
        const u = turn === 1 ? -dz : turn === 2 ? -dx : turn === 3 ? dz : dx
        const v = turn === 1 ? dx : turn === 2 ? -dz : turn === 3 ? -dx : dz
        const w = turn % 2 ? b.d : b.w,
          d = turn % 2 ? b.w : b.d
        if (b.lab) {
          if (b.step) {
            deck = max(deck, b.h)
            stair = true
            stairRim = abs(u) > w * 0.5 - 0.45
          } else if (b.bridge) {
            // The landing and roof share an open east-west seam.
            const edge = b.landing ? u < -w * 0.5 + 0.49 : u > w * 0.5 - 0.49
            if (!edge && v >= -d * 0.5 + 0.49) upper = b.h
          }
          continue
        }
        if (b.bridge) {
          // Raised galleries have a stair approach on their south end.
          // Across the ditch, both the east and west ends are open.
          const corridor =
            b.floorPanel ||
            (b.hall ? abs(u) < w / 2 - 0.49 && v >= -d / 2 + 0.49 : abs(v) <= d / 2 - 0.54)
          if (corridor && (!b.broken || abs(u) < w / 2 - 0.38)) deck = max(deck, b.h)
        }
        if (b.step && b.h > h) {
          h = b.h
          step[c] = 1
          // Keep a boot width of clearance on the exposed stair sides.
          // Avoid steering across the first riser's exposed corner beneath
          // the east arcade. A rounded cell can otherwise miss the tread.
          if (b.approach && abs(v) > d * 0.5 - 0.45) rim = true
          if (
            (b.hall && abs(u) > w * 0.5 - 0.45) ||
            (b.dock && b.d < 1 && abs(x - b.x) > b.w * 0.5 - 0.45)
          )
            rim = true
          if (b.dock && b.w < 1 && abs(z - b.z) > b.d * 0.5 - 0.45) rim = true
          // Allow entry at the beach end and at the two sets of stairs.
          // Keep the AI clear of drops along the sides of the quay.
          if (b.dock && b.d >= 2 && b.w >= 2) {
            const dx = abs(x - b.x) > b.w * 0.5 - 0.48 ? Math.sign(x - b.x) * 0.48 : 0
            const dz =
              abs(z - b.z) > b.d * 0.5 - 0.48 && b.h - ground(x, z) > 0.355
                ? Math.sign(z - b.z) * 0.48
                : 0
            if (
              (dx || dz) &&
              !bins[c].some(
                (o) =>
                  o !== b && o.dock && o.step && abs(o.h - b.h) < 0.35 && near(x + dx, z + dz, o),
              )
            )
              rim = true
          }
        }
      }
      // At a cliff the centre of a grid cell can be flat while a
      // capsule-width sideways lies on the rock face. Leave a steering
      // margin on both sides of steep slopes. Bridge decks have their
      // own edge clearance, independent of the ravine underneath.
      if (
        !rim &&
        !step[c] &&
        deck === -Infinity &&
        (x < -45 || x > 47 || z < -45 || canalBank(x, z))
      ) {
        const steep = (dx, dz, rise) => abs(ground(x + dx, z + dz) - h) > rise
        rim =
          cliff[c] ||
          steep(0.5, 0, 0.525) ||
          steep(-0.5, 0, 0.525) ||
          steep(0, 0.5, 0.525) ||
          steep(0, -0.5, 0.525) ||
          steep(0.5, 0.5, 0.74) ||
          steep(0.5, -0.5, 0.74) ||
          steep(-0.5, 0.5, 0.74) ||
          steep(-0.5, -0.5, 0.74)
      }
      if (!rim) sample(c, x, z, h)
      if (deck > h + 0.01 && !stairRim) {
        if (stair) step[c + area] = 1
        sample(c + area, x, z, deck)
      }
      if (upper > h + 0.01) sample(c + offset, x, z, upper)
    }

  const offsets = [1, width, -1, -width, 1 + width, width - 1, -1 - width, 1 - width]
  // Cardinal links first, then diagonals whose two sides are walkable.
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i < size; i++) {
      if (y[i] === -Infinity) continue
      for (let k = 0; k < 4; k++) {
        const d = pass * 4 + k,
          c = column(i) + offsets[d]
        let next = abs(y[c] - y[i]) <= abs(y[c + area] - y[i]) ? c : c + area
        const top = c + offset
        if (top >= 2 * area && top < size && abs(y[top] - y[i]) < abs(y[next] - y[i])) next = top
        if (y[next] === -Infinity) continue
        const rise = abs(y[next] - y[i])
        if (rise > (step[i] || step[next] ? 0.356 : pass ? 0.566 : 0.401)) continue
        if (pass) {
          const a = neighbors[i * 8 + k],
            b = neighbors[i * 8 + ((k + 1) % 4)]
          if (
            !a ||
            !b ||
            neighbors[a * 8 + ((k + 1) % 4)] !== next ||
            neighbors[b * 8 + k] !== next
          )
            continue
        }
        neighbors[i * 8 + d] = next
      }
    }
  // Exclude decorative ledges, inaccessible areas behind walls and pockets
  // too small to enter. Only the connected terrain can be a route endpoint.
  const queue = new Int32Array(size)
  let largest = 0,
    connected = 0
  for (let i = 0; i < size; i++) {
    if (y[i] === -Infinity || region[i]) continue
    let end = 1
    queue[0] = region[i] = i
    for (let n = 0; n < end; n++) {
      const t = queue[n] * 8
      for (let k = t; k < t + 8; k++) {
        const j = neighbors[k]
        if (j && !region[j]) {
          region[j] = i
          queue[end++] = j
        }
      }
    }
    if (end > largest) {
      largest = end
      connected = i
    }
  }
  // Group the connected part of each four-metre square per floor.
  // Distant orders use a cheap reverse flood on this smaller graph
  // to distinguish a shortcut from a 50 m detour around a cliff.
  const block = new Uint16Array(size),
    exits = [[]]
  const key = (i) => ((i % width) >> 3) + (((column(i) / width) >> 3) << 8)
  for (let i = 0; i < size; i++) {
    if (region[i] !== connected || block[i]) continue
    const k = key(i),
      id = exits.length,
      links = []
    exits.push(links)
    queue[0] = i
    block[i] = id
    let end = 1
    for (let n = 0; n < end; n++) {
      const t = queue[n] * 8
      for (let a = t; a < t + 4; a++) {
        const j = neighbors[a]
        if (!j || block[j] === id) continue
        if (block[j]) {
          if (!links.includes(block[j])) {
            links.push(block[j])
            exits[block[j]].push(id)
          }
        } else if (key(j) === k) {
          queue[end++] = j
          block[j] = id
        }
      }
    }
  }
  // Add a few run-up lanes between the two broken lips. Keep them
  // separate from the walkable links: no strafe, roll or path smoothing
  // may treat the missing three metres as solid ground.
  const jumps = new Map()
  const gaps = new Map()
  for (const b of boxes)
    if (b.bridge && b.broken) {
      if (!gaps.has(b.instance)) gaps.set(b.instance, [])
      gaps.get(b.instance).push(b)
    }
  for (const pair of gaps.values()) {
    if (pair.length !== 2) continue
    const alongZ = pair[0].turn % 2 === 1,
      axis = alongZ ? 'z' : 'x',
      length = alongZ ? 'd' : 'w'
    const [west, east] = pair.sort((a, b) => a[axis] - b[axis])
    const from = west[axis] + west[length] * 0.5 - 0.55,
      to = east[axis] - east[length] * 0.5 + 0.55
    for (let lane = -1; lane <= 1; lane += 0.5) {
      const across = west[alongZ ? 'x' : 'z'] + lane
      const fromX = alongZ ? across : from,
        fromZ = alongZ ? from : across
      const toX = alongZ ? across : to,
        toZ = alongZ ? to : across
      if (!inBounds(fromX, fromZ) || !inBounds(toX, toZ)) continue
      const a = cell(fromX, fromZ) + area,
        b = cell(toX, toZ) + area
      if (!block[a] || !block[b] || abs(y[a] - y[b]) > 0.01) continue
      jumps.set(a, b)
      jumps.set(b, a)
      // The guide also needs to know that these two blocks connect.
      if (!exits[block[a]].includes(block[b])) {
        exits[block[a]].push(block[b])
        exits[block[b]].push(block[a])
      }
    }
  }
  const hops = new Uint16Array(exits.length)
  let targetBlock = 0
  function guide(last) {
    if (targetBlock === block[last]) return
    hops.fill(65535)
    targetBlock = block[last]
    queue[0] = targetBlock
    hops[targetBlock] = 0
    let end = 1
    for (let n = 0; n < end; n++) {
      const i = queue[n],
        links = exits[i]
      for (let k = 0; k < links.length; k++) {
        const j = links[k]
        if (hops[j] === 65535) {
          hops[j] = hops[i] + 1
          queue[end++] = j
        }
      }
    }
  }
  function closest(c, h) {
    const low = region[c] === connected,
      high = region[c + area] === connected
    const id = high && (!low || abs(y[c + area] - h) < abs(y[c] - h)) ? c + area : low ? c : 0
    const top = c + offset
    return top >= 2 * area &&
      top < size &&
      region[top] === connected &&
      (!id || abs(y[top] - h) < abs(y[id] - h))
      ? top
      : id
  }
  function nearest(p) {
    const x = max(0.5 - westLimit(p.z), min(X - 0.5, p.x)),
      z = max(-Z + 0.5, min(south - 0.5, p.z))
    const c = cell(x, z),
      cx = c % width,
      cz = floor(c / width),
      at = closest(c, p.y)
    if (at && abs(y[at] - p.y) < 1) return at
    let best = Infinity,
      result = 0
    for (let r = 0; r <= max(width, depth); r++) {
      for (let j = max(0, cz - r); j <= min(depth - 1, cz + r); j++) {
        const stride = abs(j - cz) === r ? 1 : r * 2
        for (let i = cx - r; i <= cx + r; i += stride) {
          if (i < 0 || i >= width) continue
          const id = closest(j * width + i, p.y)
          if (!id) continue
          const d = (xAt(id) - x) ** 2 + (zAt(id) - z) ** 2 + 0.62 * (y[id] - p.y) ** 2
          if (d < best) {
            best = d
            result = id
          }
        }
      }
      if (best < (r * 0.5 + 0.24) ** 2) return result
    }
    return result
  }
  function at(id) {
    return V(xAt(id), zAt(id), y[id])
  }
  function onFloor(p) {
    if (!inBounds(p.x, p.z)) return null
    const id = closest(cell(p.x, p.z), p.y)
    if (!id) return null
    let h = ground(p.x, p.z)
    for (const b of bins[column(id)] || empty) {
      // At an abutment the nearest sample can be on level terrain
      // even though the actual point is over a last sliver of deck.
      if (!(b.step || b.bridge) || !near(p.x, p.z, b)) continue
      if (b.step && b.base > y[id] + 1.99) continue
      if (b.bridge && abs(y[id] - b.h) > 0.41) {
        if (abs(p.y - b.h) < 0.36) return null
        continue
      }
      h = max(h, b.h)
    }
    return abs(h - y[id]) < 0.41 && valid(p.x, p.z, h, 0.472) ? V(p.x, p.z, h) : null
  }
  function project(p) {
    return onFloor(p) || at(nearest(p))
  }
  function free(p) {
    return !!onFloor(p)
  }
  function deckHeight(p) {
    return y[closest(cell(p.x, p.z), p.y)]
  }
  function line(a, b) {
    if (!inBounds(a.x, a.z) || !inBounds(b.x, b.z)) return false
    let prev = closest(cell(a.x, a.z), a.y)
    const target = closest(cell(b.x, b.z), b.y)
    if (!prev || !target || abs(y[prev] - a.y) > 0.48 || abs(y[target] - b.y) > 0.48) return false
    const dx = b.x - a.x,
      dz = b.z - a.z,
      n = ceil(max(abs(dx), abs(dz)) * 4)
    for (let k = 1; k <= n; k++) {
      const c = cell(a.x + (dx * k) / n, a.z + (dz * k) / n)
      if (c === column(prev)) continue
      const next = closest(c, y[prev])
      if (!next) return false
      const d = c - column(prev)
      const index =
        d === 1
          ? 0
          : d === width
            ? 1
            : d === -1
              ? 2
              : d === -width
                ? 3
                : d === 1 + width
                  ? 4
                  : d === width - 1
                    ? 5
                    : d === -1 - width
                      ? 6
                      : 7
      if (neighbors[prev * 8 + index] !== next) return false
      prev = next
    }
    return prev === target
  }

  // Reuse a binary heap and all scores across squad members. Per-search
  // stamps avoid clearing the terrain-sized arrays for short local paths.
  const dist = new Float32Array(size),
    rank = new Float32Array(size),
    parent = new Int32Array(size)
  const stamp = new Int32Array(size),
    slot = new Int32Array(size)
  const heap = queue
  let tail = 0,
    run = 0
  // A short breadth-first search over half-metre walking links. This
  // follows the occupied floor through switchbacks and over bridges.
  // Reuse the pathfinder's scratch arrays between squad orders.
  function walkableNear(p, radius, visit) {
    const first = nearest(p)
    run++
    let end = 1
    queue[0] = first
    stamp[first] = run
    dist[first] = 0
    for (let i = 0; i < end; i++) {
      const id = queue[i],
        d = dist[id]
      if (visit(xAt(id), zAt(id), y[id], d) === false) return
      if (d + 0.5 > radius) continue
      for (let k = 0; k < 4; k++) {
        const j = neighbors[id * 8 + k]
        if (j && stamp[j] !== run) {
          stamp[j] = run
          dist[j] = d + 0.5
          queue[end++] = j
        }
      }
    }
  }
  function offer(i) {
    let pos = slot[i] || ++tail
    while (pos > 1) {
      const a = pos >> 1,
        k = heap[a]
      if (rank[k] <= rank[i]) break
      heap[pos] = k
      slot[k] = pos
      pos = a
    }
    heap[pos] = i
    slot[i] = pos
  }
  function pop() {
    const i = heap[1],
      last = heap[tail--]
    slot[i] = -1
    if (tail) {
      let pos = 1
      while (pos * 2 <= tail) {
        let a = pos * 2
        if (a < tail && rank[heap[a + 1]] < rank[heap[a]]) a++
        const k = heap[a]
        if (rank[k] >= rank[last]) break
        heap[pos] = k
        slot[k] = pos
        pos = a
      }
      heap[pos] = last
      slot[last] = pos
    }
    return i
  }
  function path(start, end) {
    const p = project(start),
      q = project(end)
    const first = nearest(p),
      last = nearest(q),
      offset = distance(start, p) > 0.19 ? [p] : []
    if (first === last || line(p, q)) return offset.concat(q)
    // Bias long marches toward the objective. A tiny loss in octile
    // optimality is immaterial once the waypoints are string-pulled.
    const long = distance(p, q) > 35 || abs(p.y - q.y) > 3.5,
      weight = long ? 1.48 : 1.07
    const kx = (last % width) >> 3,
      kz = (column(last) / width) >> 3
    if (long) guide(last)
    run++
    tail = 0
    stamp[first] = run
    slot[first] = dist[first] = rank[first] = 0
    offer(first)
    while (tail) {
      const i = pop()
      if (i === last) break
      const jump = jumps.get(i)
      for (let k = 0; k < (jump ? 9 : 8); k++) {
        const j = k === 8 ? jump : neighbors[i * 8 + k]
        if (!j || (stamp[j] === run && slot[j] < 0)) continue
        const score =
          dist[i] + (k === 8 ? 5.2 : k < 4 ? 0.5 : 0.707107) * cost[j] + abs(y[j] - y[i]) * 0.18
        if (stamp[j] === run && score >= dist[j] - 0.0001) continue
        if (stamp[j] !== run) {
          stamp[j] = run
          slot[j] = 0
        }
        parent[j] = i
        dist[j] = score
        const x = abs(xAt(j) - q.x),
          z = abs(zAt(j) - q.z)
        const detour = long
          ? hops[block[j]] - abs(((j % width) >> 3) - kx) - abs(((column(j) / width) >> 3) - kz)
          : 0
        rank[j] =
          score + weight * (max(x, z) + 0.4142 * min(x, z) + abs(y[j] - q.y) * 0.18 + detour * 2.25)
        offer(j)
      }
    }
    if (stamp[last] !== run) return offset
    // String-pull against the very same links. Long, unobstructed sections
    // become one steering target without cutting across opposing levels.
    const raw = [q]
    for (let j = last; j !== first; j = parent[j]) {
      const i = parent[j]
      if (jumps.get(i) === j) {
        const takeoff = at(i)
        takeoff.landing = at(j)
        raw.push(takeoff)
      } else if (i !== first) raw.push(at(i))
    }
    const points = offset
    let anchor = p
    // Find the furthest visible sample by doubling, then bisect at
    // a corner. This keeps 100m clearings from requiring a quadratic
    // number of clearance checks on each change in orders.
    for (let i = raw.length - 1; i >= 0;) {
      let last = i,
        probe = 1
      while (last > 0 && line(anchor, raw[max(0, i - probe)])) {
        last = max(0, i - probe)
        probe *= 2
      }
      let limit = max(0, i - probe)
      while (last > limit + 1) {
        const mid = (last + limit) >> 1
        if (line(anchor, raw[mid])) last = mid
        else limit = mid
      }
      anchor = raw[last]
      points.push(anchor)
      i = last - 1
    }
    return points
  }

  // Local cover/peek candidates are sampled on the real floor, including
  // bridge railings above the trench. Climbs have clearance at both ends.
  const nodes = [],
    sides = [],
    edges = []
  for (const b of boxes) {
    if (b.bridge || b.step || b.tree || b.rock) continue
    const base = b.base ?? ground(b.x, b.z)
    for (const side of [-1, 1]) {
      for (const flip of [-1, 1]) {
        const p = onFloor(V(b.x + side * (b.w / 2 + 0.72), b.z + flip * (b.d / 2 + 0.72), base))
        if (p && b.h > p.y + 0.5 && base < p.y + 0.68) nodes.push(p)
      }
      for (const axis of ['x', 'z']) {
        const along = axis === 'x' ? 'z' : 'x'
        const half = (axis === 'x' ? b.w : b.d) * 0.5,
          length = (axis === 'x' ? b.d : b.w) * 0.5
        const normal = V(0, 0)
        normal[axis] = -side
        const center = V(b.x, b.z, base)
        center[axis] += side * half
        const stance = center.clone().addScaledVector(normal, -0.81)
        for (const sign of length > 1.6 ? [0, -1, 1] : [0]) {
          const spot = stance.clone()
          spot[along] += (length - 0.57) * sign
          const p = onFloor(spot)
          if (!p || b.h < p.y + 0.55 || base > p.y + 0.66) continue
          sides.push({ p, b, normal })
          if (b.noClimb || sign || length < 0.625 || half < 0.4) continue
          const face = center.clone().setY(p.y)
          const entry = onFloor(face.clone().addScaledVector(normal, -0.6))
          if (!entry || b.h - entry.y > 2.64 || b.h - entry.y < 0.75) continue
          const top = face.clone().addScaledVector(normal, min(0.61, half)).setY(b.h)
          if (
            !valid(top.x, top.z, b.h, 0.48, 2.42) ||
            !valid(entry.x, entry.z, entry.y, 0.48, 2.6 + b.h - entry.y)
          )
            continue
          edges.push({ b, normal, face, entry, top })
        }
      }
    }
  }
  // Link handholds which can only be reached via another perch. Snap
  // each entry and landing to its actual solid. One or more waypoints
  // between grips let a sentry run along the raised hull and turn
  // toward the sheared stabilizer without jumping over the radiator.
  function scramble(marks) {
    const segments = []
    for (const [x, z, h, nx, nz, ...walk] of marks) {
      const b = boxes.find((b) => !b.noClimb && abs(b.h - h) < 0.015 && near(x, z, b, 0.01))
      if (!b) return null
      const normal = V(nx, nz),
        face = V(x, z, walk.at(-1)?.y ?? segments.at(-1)?.top.y ?? ground(x, z))
      if (nx) face.x = b.x - nx * b.w * 0.5
      else face.z = b.z - nz * b.d * 0.5
      const entry = face.clone().addScaledVector(normal, -0.6)
      if (!segments.length) entry.y = ground(entry.x, entry.z)
      const top = face.clone().addScaledVector(normal, 0.61).setY(b.h)
      if (b.h - entry.y > 2.64 || !valid(top.x, top.z, b.h, 0.44)) return null
      const approach = segments.length ? [...walk, entry] : null
      segments.push({ b, normal, face, entry, top, approach })
    }
    return segments
  }
  const port = scramble([
    [-6.91, 38.32, -3.38, 0, 1],
    [-6.91, 40.63, -0.81, 0, 1],
    [-14.45, 44.74, 2.68, 0, 1, V(-6.91, 43.35, -0.15), V(-14.45, 43.35, 0.17)],
  ])
  const bow = scramble([
    [6.9, 38.52, -3.06, 0, 1],
    [6.9, 40.81, -0.48, 0, 1],
    [5.95, 43, 0.26, -1, 0, V(6.9, 43, -0.48)],
  ])
  const load = boxes.find((b) => b.spreader)
  const lift =
    load &&
    scramble([
      [-21.1, 50.75, -2.15, -1, 0],
      [load.x, 50.75, load.h, -1, 0],
    ])
  function wreckRoute(p) {
    if (load && p.y >= load.h - 0.1 && near(p.x, p.z, load, 0.16)) return lift
    if (p.y < -1.65 || p.z < 39.9 || p.z > 46.5 || p.x < -19.2 || p.x > 13.8) return null
    return p.x < -1.6 ? port : bow
  }

  // Bin local tactics independently from global paths. A sentry by
  // the aqueduct never has to consider cover on the far end of the harbor.
  const buckets = new Map()
  function bin(points, field) {
    for (const item of points) {
      const p = item.entry || item.p || item,
        key = floor(p.x / 12) + 128 * floor(p.z / 12)
      if (!buckets.has(key)) buckets.set(key, { nodes: [], sides: [], edges: [] })
      buckets.get(key)[field].push(item)
    }
  }
  bin(nodes, 'nodes')
  bin(sides, 'sides')
  bin(edges, 'edges')
  function local(p, r, field) {
    const items = []
    for (let z = floor((p.z - r) / 12); z <= floor((p.z + r) / 12); z++)
      for (let x = floor((p.x - r) / 12); x <= floor((p.x + r) / 12); x++) {
        const bucket = buckets.get(x + 128 * z)
        if (bucket) items.push(...bucket[field])
      }
    return items
  }
  return {
    path,
    walkableNear,
    project,
    line,
    free,
    onFloor,
    deckHeight,
    nodes,
    sides,
    edges,
    local,
    wreckRoute,
    reachable: largest,
  }
}
