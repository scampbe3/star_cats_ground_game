import { markProp, registerProp, props } from './placements.js'
import { Vector3 } from 'three'

// The full Star Cats fighter looks along +Z in its source frame.
// Park nose west toward the stairs. Heights here are relative to the deck.
const x = 88.5,
  z = -5.25,
  deck = 8.015,
  lift = 2.46
let fighter
export function prepareFighter(model) {
  fighter = model
  fighter.name = 'Star Cats • Rose’s fighter'
  fighter.scale.setScalar(5.8)
  fighter.rotation.y = -Math.PI / 2
  fighter.position.set(x, deck + lift, z)
  fighter.traverse((o) => {
    if (!o.isMesh) return
    o.castShadow = o.receiveShadow = true
    if (o.material.map) o.material.map.anisotropy = 8
  })
}
export function parkFighter(scene, solid, { block, pipe, disk, flush }) {
  const id = 'parked-fighter',
    boxes = []
  const add = (...args) => {
    const b = solid(...args)
    if (!scene) boxes.push(b)
  }
  if (scene) {
    markProp(id)
    if (fighter) {
      if (props.get(id).split) props.get(id).model = fighter
      else scene.add(fighter)
    }
  }
  // Short cross sections leave the swept leading edges open to walking.
  const slice = (aft, forward, half, low, top, side = 0) =>
    add(x - (aft + forward) * 0.5, z + side, forward - aft, half * 2, deck + low, deck + top, {
      fighter: true,
    })
  slice(3.27, 5.44, 0.43, 1.05, 1.59)
  slice(2.01, 3.27, 0.89, 0.89, 2.27)
  slice(0.49, 2.01, 1.16, 0.79, 2.94)
  slice(-1.54, 0.49, 1.44, 0.77, 3.18)
  slice(-4.45, -1.54, 1.72, 0.77, 2.93)
  for (const s of [-1, 1]) {
    slice(-5.25, -2.7, 0.29, 1.22, 4.05, s * 1.42)
    slice(-4.66, -1.12, 0.47, 1.21, 2.03, 2.16 * s)
    for (let j = 0; j < 7; j++) {
      const r = 2.63 + 0.38 * (j + 0.5)
      slice(
        -4.17 - (r - 2.63) * 0.62,
        -1.44 - (r - 2.63) * 1.57,
        0.19,
        1.32 - 0.22 * (r - 2.63),
        1.63 - 0.28 * (r - 2.63),
        s * r,
      )
    }
  }
  // Articulated oleos, diagonal drag braces and split feet.
  const dark = 0x1d2932,
    metal = 0x6d7b84,
    steel = 0xc3c7b9,
    paint = 0xaf411c
  for (const s of [-1, 0, 1]) {
    const xx = x + (s ? 2.7 : -3.15),
      zz = z + s * 1.36
    const p = (u, h, r = 0) => new Vector3(xx + u, deck + h, zz + s * r)
    add(xx, zz, 1.04, 0.54, 8, 9.18, { fighter: true })
    if (!scene) continue
    const base = p(0.08, 0.25, 0.07),
      hub = p(-0.13, 0.72, -0.02)
    for (const side of [-1, 1])
      block(xx, deck + 0.074, zz + 0.16 * side, 1.12, 0.145, 0.23, dark, 0, 0.073, 0, 1)
    block(xx, deck + 0.168, zz, 0.83, 0.14, 0.49, metal, 0, 0.085, 0, 1)
    block(xx, deck + 0.265, zz, 0.49, 0.1, 0.39, paint, 0, 0.04, 0, 1)
    pipe(base, hub, 0.103, steel)
    pipe(hub, p(-0.24, 1.53, -0.24), 0.166, dark, 1, 12, 0.192)
    pipe(p(-0.095, 0.63), p(-0.128, 0.77), 0.182, paint)
    pipe(base, p(0.53, 1.31, -0.24), 0.077, metal)
    pipe(p(0.25, 0.63), p(0.53, 1.31, -0.24), 0.097, dark)
    for (const dir of [-1, 1]) {
      const pivot = p(0.08, 0.29)
      pivot.z += dir * 0.201
      const cap = p(0.08, 0.29)
      cap.z += dir * 0.243
      pipe(pivot, cap, 0.115, steel)
    }
  }
  if (scene) {
    markProp()
    flush('Fighter landing gear', true)
  } else registerProp(id, 'Rose’s fighter', 'Vehicles', x, deck, z, boxes)
}
