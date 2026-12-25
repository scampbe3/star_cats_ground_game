import * as T from 'three'
import { buildWeapon as chaingun } from './pack-arms/grudge.js'
import { buildWeapon as rifle } from './pack-arms/morrow.js'
import { buildWeapon as smg } from './pack-arms/vandal.js'
import { buildWeapon as pistol } from './pack-arms/pistol.js'
import { motion } from './pack-arms/motion.js'

// Keep the weapon geometry, socket and hand solver paired exactly as in
// the armory. Gallows uses his free hand to signal the squad.
export function reserveWeapon(parts, unit) {
  const { root, muzzle } = [chaingun, rifle, smg, pistol][unit](parts)
  root.userData.bore = muzzle
  return root
}
export function reserveMotion(rig, gun, unit) {
  gun.userData.unit = unit
  const pose = motion(rig, false, gun)
  const tail = Array.from({ length: 5 }, (_, i) => rig.getObjectByName('caudal' + i))
  const pads = ['L', 'R'].map((side) => ({
    arm: rig.getObjectByName('arm' + side),
    pad: rig.getObjectByName('pauldron' + side),
    x: new T.Vector3(side === 'L' ? 1 : -1, 0, 0),
  }))
  const dir = new T.Vector3(),
    axis = new T.Vector3(),
    swing = [0.34, 0.33, 0.59, 0.42][unit]
  const officer = unit === 3
  return (o = {}) => {
    pose(o)
    // Shoulder plates follow swing, never the full upper-arm twist.
    for (const { arm, pad, x } of pads) {
      dir.copy(x).applyQuaternion(arm.quaternion)
      axis.crossVectors(x, dir)
      const angle = Math.min(1.62, x.angleTo(dir)) * swing * Math.min(1, axis.length() * 2)
      pad.quaternion.setFromAxisAngle(axis.normalize(), angle)
    }
    const { phase = 0, move = 0, crouch = 0, t = 0, loop = null, roll = 0 } = o
    const stride = (loop ?? phase) * 2 * Math.PI
    const idle = loop === null ? t * 2.9 : stride
    const tuck = T.MathUtils.smoothstep(roll, 0.14, 0.43) * (1 - T.MathUtils.smoothstep(roll, 0.72, 0.96))
    for (let k = 0; k < tail.length; k++) {
      const bend = (1 - move) * Math.cos(idle * 2 - k * 0.65) + move * Math.cos(stride * 2 - k * 0.65)
      const phaseOffset = officer ? 0.47 : unit * 0.56
      const sway =
        (1 - move) * Math.sin(idle - k * 0.51 + phaseOffset) +
        move * Math.sin(stride - k * 0.51 + phaseOffset)
      const pitch = officer
        ? k === 0
          ? 0.27 + 0.67 * move + 0.67 * crouch + 0.045 * bend
          : -0.066 + 0.032 * bend
        : k === 0
          ? 0.32 + 0.61 * move + 0.64 * crouch + 0.07 * bend
          : -0.071 + 0.038 * bend
      const width = officer ? (k === 0 ? 0.12 : 0.046) : k === 0 ? 0.152 : 0.054
      tail[k].rotation.set(
        pitch - (k === 0 ? 0.7 * tuck : 0),
        0,
        width * sway * (1 + move * 0.43) - (k === 0 ? 0.91 : 0.04) * tuck,
      )
    }
  }
}
