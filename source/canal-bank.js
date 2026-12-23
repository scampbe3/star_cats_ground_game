import { canalX } from './span.js'

// The exposed sides are one terrain cell wide. Include both rows of
// vertices for shading. Locomotion still tests each triangle's grade
// so the shallow runouts into the beach and the north path stay open.
export function canalBank(x, z) {
  const d = Math.abs(x - canalX)
  return d >= 4 && d <= 5 && ((z >= 16 && z <= 29) || (z <= -16 && z >= -26))
}
