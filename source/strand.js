// Footprints between the last salvaged slabs of West Hall and the quay.
// Centre and width are in metres. The terrain shader softens the verge.
export const pierWalk = [
  [-38.3, 10, 1.76],
  [-40.2, 10.01, 1.62],
  [-41.83, 10.38, 1.57],
  [-43.18, 11.15, 1.46],
  [-44.28, 12.42, 1.41],
  [-44.95, 14.12, 1.35],
  [-45.06, 15.78, 1.29],
  [-44.66, 18.36, 1.29],
  [-44.68, 19.95, 1.38],
  [-45.29, 22, 1.36],
  [-45.93, 24.16, 1.43],
  [-46.08, 26.31, 1.54],
  [-46.23, 28.3, 1.58],
  [-46.14, 30.17, 1.66],
  [-46, 32.1, 1.74],
]
const { max, min, hypot } = Math
const legs = pierWalk.slice(1).map(([x, z, w], i) => {
  const [a, b, r] = pierWalk[i],
    dx = x - a,
    dz = z - b
  return { a, b, r, dx, dz, dw: w - r, inv: 1 / (dx * dx + dz * dz) }
})
export function pierVerge(x, z) {
  if (x < -50 || x > -35 || z < 6 || z > 36) return 3
  let edge = 3
  for (const { a, b, r, dx, dz, dw, inv } of legs) {
    const u = x - a,
      v = z - b,
      k = max(0, min(1, (u * dx + v * dz) * inv))
    edge = min(edge, hypot(u - k * dx, v - k * dz) - r - k * dw)
  }
  return edge
}
