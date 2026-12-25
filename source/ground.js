// One height lattice shared by rendering, locomotion, AI, projectiles and cameras.
import { approachHeight } from './access.js'
import { westMountain, setback, ridgeExtension } from './tunnel.js'
import { mountain, coastRock, plateau, highlandGrade } from './pass.js'
import { springBank, source, riverBed, seaLevel, waterLevel } from './spring.js'
export { seaLevel } from './spring.js'
const { max, min, floor, abs } = Math
export const X = 112,
  Z = 126,
  south = 72
export const westExtent = X + setback,
  westLimit = (z) => X + ridgeExtension(z)
import { canalX } from './span.js'
export { bridges } from './span.js'
// Rise from the edge of the arena paving to the west retaining wall over six metres.
const westBank = canalX - 5
const mix = (a, b, k) => a + (b - a) * max(0, min(1, k))
function core(x, z) {
  const west = mix(0, 4, (-x - 13) / 10),
    east = mix(0, 2.4, (x - 12) / (westBank - 12))
  const heights = max(west, east, mix(0, 4, (-z - 14) / 10))
  const coast = mix(heights, -3.36, (z - 16) / 12)
  const strand = mix(coast, -4.5, (z - 28) / 5)
  if (x <= westBank || x >= canalX + 5) return strand
  const cut = mix(mix(-2.4, 4, (-z - 16) / 10), -3.36, (z - 16) / 12)
  return mix(strand, mix(cut, -4.5, (z - 28) / 5), 5 - abs(x - canalX))
}
const { sin, cos, hypot } = Math
const unit = (t) => max(0, min(1, t))
const smooth = (t) => unit(t) ** 2 * (3 - 2 * unit(t))
function sample(x, z, original = false) {
  const basin = core(x, z)
  if (abs(x) <= 40 && z >= -44 && z <= 44) return basin
  const broken =
    sin(0.18 * x + 0.09 * z) +
    0.72 * cos(0.24 * z - 0.08 * x) +
    0.42 * sin(0.43 * x + 0.29 * z) +
    0.15 * cos(0.54 * x - 0.5 * z)
  const swell = sin(0.081 * x - 0.111 * z) * cos(0.041 * x + 0.092 * z)
  // Open water beyond the working piers.
  if (z >= 33) return -4.5
  // Flat pads are part of the terrain, including the limits of each building.
  const north = smooth((-z - 44) / 63)
  const east = smooth((x - 40) / 17)
  const ridge = north * (16 + 5 * swell + 2 * broken + 9 * smooth((52 - abs(x + 18)) / 40))
  let h = basin + east * 4 + ridge
  if (x > 40) h = mix(basin, 8, east) + ridge
  const yard = max(abs(x - 74) - 22, abs(z + 23) - 26)
  if (x > 40) h = mix(8, h, smooth(yard / 10))
  if (x < -40) {
    // Gently rolling valley below the occupied cliff.
    const foot = 4 + (0.95 * broken + 0.59 * swell) * smooth((-x - 40) / 13)
    h = mix(basin, foot, smooth((-x - 40) / 10))
    if (z >= -44) h = plateau(x, z, h, broken)
  }
  if (z < -44) h = mountain(x, z, h, broken)
  // The trail meets both doorsteps at floor level, including the roof accesses.
  if (x < -69) {
    const apron = min(
      max(abs(x + 78) - 7, abs(z + 68) - 5.7),
      max(abs(x + 96) - 8, abs(z + 45) - 6),
    )
    h = mix(22, h, smooth(apron / 3.5))
  }
  // Cut away the old rolling coastal foothills. A one-cell break in the
  // heightfield makes the seaward edge unscalable while keeping solid land.
  if (x < -75) {
    const coast = coastRock(x, z, original)
    if (!original) {
      // Extend the south yard at the elevation of its doorstep. Subtle
      // undulations return at the rim while the drop itself stays sheer.
      const yard = smooth((z + 56) / 9) * smooth((-x - 86) / 6)
      h = mix(h, 22 + 0.12 * broken * smooth((z + 39) / 13), yard)
    }
    h = mix(-4.5, h, smooth((coast + 0.35) / 1.18))
  }
  if (z > 0) {
    // Bare foreshore outside the breakers.
    const cap =
      x > 0
        ? mix(-4.5, 3.6, smooth((x - 65) / 31)) * (1 - smooth((z - 12) / 21)) -
          4.5 * smooth((z - 12) / 21)
        : -4.5
    h = mix(h, cap, smooth((z - 1) / 32) * smooth((abs(x) - 40) / 22))
    if (x < -58) h = mix(h, -4.5, smooth((z - 1) / 5) * smooth((-x - 58) / 10))
    if (z > 26) h = mix(h, -4.5, smooth((z - 26) / 7) * smooth((abs(x) - 40) / 4))
  }
  return springBank(x, z, mix(h, basin, smooth((z - 15) / 12) * smooth((62 - abs(x)) / 7)), broken)
}
// Blend the head of the beach into the terrace, then flatten the dry
// foreshore. Only the sand at the two pier entrances rises to deck level.
// The wet edge curves independently, with a shallow runout under the wreck.
function beach(x, z, h) {
  if (z < 4 || x <= -65 || z >= 38) return h
  const top = 16 - 10 * smooth((x - 41) / 12) - 2 * smooth((-x - 13) / 10) - smooth((x - 23) / 8)
  if (z <= top) return h
  const lip = 30.42 + 0.46 * sin(x * 0.22) + 0.29 * cos(x * 0.33)
  const lapping = 36 + 0.44 * sin(x * 0.19) + 0.26 * cos(x * 0.35)
  const shelf = -3.68 + 0.055 * cos(x * 0.31)
  const apron =
    (1 - smooth((min(abs(x + 46), abs(x - 43)) - 3) / 4.5)) *
    (1 - smooth((abs(z - 32) - 0.75) / 3.6))
  let y
  if (z < lip) {
    // Linear middle with eased shoulders avoids steepening the central run.
    const run = lip - top,
      t = z - top,
      r = 1.7
    const down =
      t < r ? (t * t) / (2 * r) : run - t < r ? run - r - (run - t) ** 2 / (2 * r) : t - r * 0.5
    y = mix(sample(x, top), shelf, down / (run - r))
  } else if (z < lapping) y = mix(shelf, seaLevel, (z - lip) / (lapping - lip))
  else y = mix(seaLevel, -4.5, (z - lapping) / (38 - lapping))
  return mix(h, mix(y, -3.3, apron), smooth((x + 65) / 11))
}
// The west colonnade faces the lower pool. Leave a dry landing beyond
// the last stair and blend its sides back into the waterfall headland.
export const westHall = { x: -52, z: -11, y: 3.45 }
export function hallDistance(x, z) {
  const u = abs(x - westHall.x),
    v = z - westHall.z
  return min(max(u - 5, abs(v) - 4), max(u - 2, abs(v - 9) - 5))
}
function hallGrade(x, z, y) {
  if (abs(x - westHall.x) > 11 || abs(z - westHall.z - 5) > 15) return y
  // Stop at the first wet row on the west side of the footprint.
  const reach = 5.5 - 4.5 * smooth((westHall.x - x - 2) / 3)
  return mix(westHall.y, y, smooth(hallDistance(x, z) / reach))
}
const W = X + westExtent + 1,
  H = Z * 2 + 1,
  levels = new Float64Array(W * H)
// Keep the underlying pre-grading slope for deterministic vegetation seeds.
const native = new Float64Array(W * H),
  flow = new Float64Array(W * H)
for (let i = 0; i < levels.length; i++) {
  const x = (i % W) - westExtent,
    z = floor(i / W) - Z
  native[i] = sample(max(-X, x), z, true)
  // Continue the level shelf west from the yard, carrying the cliff edge with it.
  const shelfX = x < -104 ? max(-X, min(-104, x + ridgeExtension(z))) : x
  const land = x < -86 && z > -62 ? sample(shelfX, z) : native[i]
  const bank = riverBed(x, z, highlandGrade(x, z, approachHeight(x, z, land)))
  levels[i] = westMountain(x, z, beach(x, z, hallGrade(x, z, bank)))
  flow[i] = waterLevel(x, z)
}
// On the inside of these two tight turns the nearest trail segment
// changes midway through a stride. Join the actual lower and upper
// treads with a continuous grade across the tip of each rock spur.
// Only the interior vertices move, leaving both approaches untouched.
for (const [left, right, lower, upper] of [
  [91, 95, -57, -62],
  [53, 57, -70, -75],
]) {
  for (let x = left; x <= right; x++) {
    const start = x + westExtent + (lower + Z) * W,
      end = x + westExtent + (upper + Z) * W
    for (let i = 1; i < lower - upper; i++) {
      levels[start - i * W] = mix(levels[start], levels[end], i / (lower - upper))
    }
  }
}
export function waterAt(x, z) {
  if (x < -76 || x > 26 || z > 0 || z < -Z) return seaLevel
  if (z <= source.south) return x >= source.west && x <= source.east ? source.y : seaLevel
  // Do not interpolate between the top and bottom of the cliff.
  return heightAt(x, max(z, source.south + 1), flow)
}
export const ground = (x, z) => heightAt(x, z, levels)
export const naturalGround = (x, z) => heightAt(x, z, native)
function heightAt(x, z, levels) {
  const u = max(0, min(W - 1, x + westExtent)),
    v = max(0, min(2 * Z, z + Z))
  const i = min(W - 2, floor(u)),
    j = min(2 * Z - 1, floor(v))
  const a = u - i,
    b = v - j,
    k = i + j * W
  if (a + b <= 1) return (1 - a - b) * levels[k] + a * levels[k + 1] + b * levels[k + W]
  return (a + b - 1) * levels[k + W + 1] + (1 - b) * levels[k + 1] + (1 - a) * levels[k + W]
}
export function slope(x, z, out) {
  const n = 0.04
  return out
    .set(ground(x - n, z) - ground(x + n, z), n * 2, ground(x, z - n) - ground(x, z + n))
    .normalize()
}
// Follow a segment over the identical triangles, splitting at cell and diagonal
// boundaries. Signed clearances interpolate linearly within each interval.
export function groundRange(p, d, len, pad = 0) {
  if (p.y - pad > 78 && p.y + len * d.y - pad > 78) return len
  let s = 0,
    gap = p.y - pad - ground(p.x, p.z)
  if (gap < -0.0001) return 0
  let tx = first(p.x, d.x),
    tz = first(p.z, d.z),
    td = first(p.x + p.z, d.x + d.z)
  const sx = 1 / abs(d.x),
    sz = 1 / abs(d.z),
    sd = 1 / abs(d.x + d.z)
  while (s < len) {
    const t = min(len, tx, tz, td)
    const h = p.y + t * d.y - pad - ground(p.x + t * d.x, p.z + t * d.z)
    if (h < -0.000001) return max(0, s + ((t - s) * gap) / (gap - h))
    s = t
    gap = h
    if (tx === t) tx += sx
    if (tz === t) tz += sz
    if (td === t) td += sd
  }
  return len
}
function first(x, d) {
  if (abs(d) < 1e-8) return Infinity
  return (d > 0 ? floor(x) + 1 - x : Math.ceil(x) - 1 - x) / d
}
