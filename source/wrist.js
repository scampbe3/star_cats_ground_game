import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const q = (x, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
const offset = 0.128,
  tip = 0.144
// A bore frame has +Z along the bone and +Y on the back of the forearm.
const along = (v) => q(-Math.atan2(v.y, Math.hypot(v.x, v.z)), Math.atan2(v.x, v.z))

function pod(parts) {
  const root = new T.Group(),
    { block, tube, put, finish } = parts()
  const dark = 0x14202b,
    steel = 0x495664,
    ivory = 0xbdbeba,
    red = 0x9f3527,
    light = 0xff4821
  const bevel = new RoundedBoxGeometry(1, 1, 1, 1, 0.135)
  const barrel = (z, d, r, col, lit = 0) => tube(0, 0, z, r, d, r, col, lit, Math.PI / 2)
  // Mount the pod on a recessed saddle with two clamps.
  put(bevel, 0, -0.059, -0.022, 0.098, 0.051, 0.164, dark)
  for (const z of [-0.081, 0.033]) put(bevel, 0, -0.042, z, 0.141, 0.069, 0.028, steel)
  put(bevel, 0, 0, -0.024, 0.126, 0.113, 0.202, dark)
  put(bevel, 0, 0.011, -0.039, 0.134, 0.103, 0.145, ivory)
  put(bevel, 0, 0.012, 0.027, 0.137, 0.106, 0.022, red)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      block(side * 0.067, 0.013, -0.078 + 0.026 * i, 0.004, 0.051, 0.012, dark, 0, 0.28)
    block(side * 0.064, -0.022, 0.054, 0.004, 0.012, 0.029, light, 1)
  }
  barrel(0.078, 0.08, 0.055, steel)
  barrel(0.104, 0.024, 0.058, red)
  barrel(0.122, 0.02, 0.052, dark)
  barrel(0.132, 0.008, 0.041, steel)
  barrel(0.137, 0.006, 0.035, dark)
  barrel(0.141, 0.004, 0.023, light, 1)
  finish(root)
  root.name = 'Wrist launcher'
  return root
}
let template
export function attachWrist(actor, parts) {
  const fore = actor.rig.getObjectByName('forearmL'),
    hand = actor.rig.getObjectByName('handL')
  template ??= pod(parts)
  const launcher = (actor.launcher = template.clone())
  launcher.quaternion.copy(along(hand.position))
  launcher.position
    .set(0, offset, hand.position.length() - 0.086)
    .applyQuaternion(launcher.quaternion)
  fore.add(launcher)
  const muzzle = (actor.rocketMuzzle = new T.Object3D())
  muzzle.name = 'Rocket muzzle'
  muzzle.position.z = tip
  launcher.add(muzzle)
}

// Pull the elbow back, punch the closed fist forward, then take the kick
// through the shoulder. Keep the whole arm straight across release at 0.50/0.82.
export function rocketPose(u) {
  const ease = (a, b) => T.MathUtils.smoothstep(u, a, b)
  return {
    weight: ease(0, 0.19) * (1 - ease(0.765, 1)),
    draw: ease(0, 0.165) * (1 - ease(0.18, 0.36)),
    reach: ease(0.16, 0.39) * (1 - ease(0.72, 0.96)),
    recoil: ease(0.625, 0.685) * (1 - ease(0.685, 0.845)),
  }
}
export function aimRocket({ model, put, P, R, D, B }, { weight, reach, recoil }, pitch, target) {
  let yaw = 0,
    angle = -pitch
  if (target) {
    // Aim from the shoulder in rig space. Account for the pod sitting
    // above the wrist so the extended bore line passes through the target.
    const v = model.worldToLocal(target.clone()).sub(P.armL)
    yaw = Math.atan2(v.x, v.z)
    angle =
      -Math.atan2(v.y, Math.hypot(v.x, v.z)) + Math.asin(offset / Math.max(offset, v.length()))
  }
  const bend = 1 - reach
  const upper = q(angle + 0.98 * bend + 0.16 * recoil, yaw + 0.43 * bend)
  const lower = q(angle - 0.22 * bend - 0.12 * recoil, yaw - 0.16 * bend)
  const swing = (name, rot) => put(name, D[name].clone().slerp(rot, weight), true)
  swing('armL', upper.multiply(along(R.forearmL).invert()))
  swing('forearmL', lower.clone().multiply(along(R.handL).invert()))
  swing('handL', lower.multiply(q(0, -Math.PI / 2)))
  put('gripL', B.gripL.quaternion.clone().slerp(q(0, 0, -0.99), weight))
  put('tipL', B.tipL.quaternion.clone().slerp(q(0, 0, -1.16), weight))
}
