import { Vector3 } from 'three'
import { ribbon } from './melee.js'
import { bladeCatch } from './vex-weapons.js'

// Keep separate short histories for the two emitters. Sample the real
// wrists and tips after the pose and movement have both been resolved.
export function vexTrails(scene) {
  const pair = [ribbon(scene, true), ribbon(scene, true)]
  return (e, time) => {
    const s = e?.vexState
    const { mode, u, step } = s || {}
    const combo = mode === 'combo'
    const sweep = combo
      ? u > 0.27 && u < 0.82
      : mode === 'dash'
        ? u > 0.28 && u < 0.87
        : mode === 'plunge' && u > 0.32 && u < 0.8
    for (let i = 0; i < 2; i++) {
      if (
        !e ||
        e.life <= 0 ||
        e.pistol ||
        !sweep ||
        bladeCatch(s, i) ||
        (combo && step !== 3 && step % 2 !== i)
      ) {
        pair[i](time)
        continue
      }
      const hilt = i ? e.offhand : e.gun,
        tip = i ? e.offMuzzle : e.muzzle
      pair[i](time, hilt.localToWorld(new Vector3(0, 0.19, 0)), tip.getWorldPosition(new Vector3()), 0.84)
    }
  }
}
