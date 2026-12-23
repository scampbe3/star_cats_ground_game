// The east terrace has a ruined stair on the north and an open hillside
// on the south. Both paths are exercised from each end in accesstest.
const { min, max, abs } = Math
const sat = (t) => max(0, min(1, t)),
  smooth = (t) => sat(t) ** 2 * (3 - 2 * sat(t))
export const northApproach = [
  [28, -8],
  [31, -9.8],
  [39, -9.8],
  [52, -9.8],
  [68, -9.8],
  [71, -7],
  [74, -7],
]
export const southApproach = [
  [28, 9],
  [32, 9.8],
  [38, 9.8],
  [56, 0.8],
  [63, 0.8],
  [68, -6.8],
  [74, -7],
]
const center = (x) => 9.8 - 0.5 * min(18, max(0, x - 38))
export const stepsY = (x) => 2.4 + 2.8 * sat((x - 39) / 6) + 2.8 * sat((x - 46) / 6)
export function approachHeight(x, z, y) {
  if (x < 38 || x > 52 || z < -17 || z > -3) return y
  const weight = 1 - smooth((abs(z + 9.8) - 2.85) / 3.8)
  return y + (stepsY(x) - y) * weight
}
export function accessLane(x, z, margin = 0) {
  return (
    x >= 37 - margin &&
    x <= 65 + margin &&
    (abs(z - center(x)) <= 2.58 + margin || (x < 54 + margin && abs(z + 9.8) <= 1.94 + margin))
  )
}
