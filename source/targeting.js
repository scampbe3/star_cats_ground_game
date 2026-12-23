import { Vector3 } from 'three'

// Rank in screen space, correcting for wide displays. Let a helmet or a
// shoulder above cover count even when the hips are hidden.
const sample = new Vector3(),
  ndc = new Vector3()
function score(e, cam, clearLine) {
  if (e.life <= 0 || !e.root.visible) return Infinity
  let best = Infinity
  for (const name of ['chest', 'head', 'hips', 'armL', 'armR']) {
    e.skin.skeleton.getBoneByName(name).getWorldPosition(sample)
    ndc.copy(sample).project(cam)
    if (Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1 || Math.abs(ndc.z) > 1) continue
    const d = (ndc.x * cam.aspect) ** 2 + ndc.y ** 2
    if (d < best && clearLine(cam.position, sample)) best = d
  }
  return best
}
export function toggleLock(g, cam, foes, clearLine) {
  let best = Infinity,
    next = null
  for (const e of foes) {
    const d = score(e, cam, clearLine)
    if (d < best) {
      best = d
      next = e
    }
  }
  g.lock = next === g.lock ? null : next
  g.lockLost = 0
}
export function trackLock(g, cam, clearLine, dt) {
  if (!g.lock) return
  if (g.lock.life > 0) {
    if (score(g.lock, cam, clearLine) < Infinity) {
      g.lockLost = 0
      return
    }
    g.lockLost += dt
    if (g.lockLost < 3 - 1e-7) return
  }
  g.lock = null
  g.lockLost = 0
}
