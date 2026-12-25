import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { makeBlade, bladeTip } from './blade.js'
import { vexSword, vexTip, vexLaser, bladeCatch } from './vex-weapons.js'
import { prepareFighter } from './parked.js'
import { motion } from './motion.js'
import { loadouts as specialists } from './pack-arms/loadouts.js'
import { reserveWeapon, reserveMotion } from './reserve-model.js'
const box = new T.BoxGeometry(),
  cyl = new T.CylinderGeometry(1, 1, 1, 12)
export function parts() {
  let batches = [[], []]
  function put(geo, x, y, z, w, h, d, color, lit = 0, rx = 0, ry = 0, rz = 0) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone()
    g.scale(w, h, d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z)
    let a = new Float32Array(g.attributes.position.count * 3),
      c = new T.Color(color)
    for (let i = 0; i < a.length; i += 3) c.toArray(a, i)
    g.setAttribute('color', new T.BufferAttribute(a, 3))
    batches[lit].push(g)
  }
  const block = (...args) => put(box, ...args)
  const tube = (...args) => put(cyl, ...args)
  function finish(parent, shadows = true) {
    for (let i = 0; i < 2; i++)
      if (batches[i].length) {
        const geo = mergeGeometries(batches[i])
        const mat = i
          ? new T.MeshBasicMaterial({ vertexColors: true })
          : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.56, metalness: 0.24 })
        let m = new T.Mesh(geo, mat)
        m.receiveShadow = !i
        m.castShadow = shadows && !i
        parent.add(m)
      }
  }
  return { put, block, tube, finish }
}
import { attachWrist } from './wrist.js'
export const triBores = [
  [-Math.sqrt(3) / 2, 0.5],
  [Math.sqrt(3) / 2, 0.5],
  [0, -1],
]
function weapon(cat, brute = false) {
  const root = new T.Group(),
    { block: b, tube: c, put, finish } = parts()
  let black = 0x142133,
    steel = 0x465363,
    bone = 0xc1c4c3,
    accent = cat ? 0xcc4622 : 0x96312b,
    glow = cat ? 0x6cfcff : 0xff532a
  const r = new RoundedBoxGeometry(1, 1, 1, 1, 0.15)
  const rail = (z, y, len, rad, col, lit = 0) => c(0, y, z, rad, len, rad, col, lit, Math.PI / 2)
  put(r, 0, 0.081, 0.148, 0.106, 0.126, 0.383, black)
  put(r, 0, 0.095, 0.047, 0.118, 0.117, 0.2, steel)
  b(0, -0.019, 0.018, 0.067, 0.16, 0.072, black, 0, 0.19)
  b(0, -0.014, 0.105, 0.068, 0.157, 0.061, steel, 0, -0.15)
  b(0, 0.006, 0.213, 0.079, 0.081, 0.119, black)
  b(0, 0.11, 0.264, 0.116, 0.099, 0.194, bone)
  b(0, 0.109, 0.17, 0.122, 0.103, 0.028, accent)
  b(0, 0.17, 0.145, 0.084, 0.021, 0.35, black)
  put(r, 0, 0.198, 0.059, 0.071, 0.053, 0.125, steel)
  rail(0.056, 0.202, 0.143, 0.027, black)
  rail(-0.017, 0.202, 0.005, 0.018, glow, 1)
  b(0, 0.093, -0.091, 0.072, 0.056, 0.131, black)
  put(r, 0, 0.079, -0.154, 0.09, 0.105, 0.069, steel)
  if (brute) {
    put(r, 0, 0.096, 0.382, 0.192, 0.176, 0.127, steel)
    put(r, 0, 0.096, 0.392, 0.198, 0.181, 0.029, accent)
    for (const [x, y] of triBores) {
      const bore = (z, radius, len, col, lit = 0) =>
        c(x * 0.061, 0.099 + y * 0.061, z, radius, len, radius, col, lit, Math.PI / 2)
      bore(0.49, 0.046, 0.134, black)
      bore(0.534, 0.05, 0.038, steel)
      bore(0.555, 0.036, 0.009, black)
      bore(0.56, 0.023, 0.005, glow, 1)
    }
  } else {
    rail(0.408, 0.099, 0.152, 0.043, steel)
    rail(0.394, 0.099, 0.024, 0.047, glow, 1)
    rail(0.48, 0.099, 0.134, 0.056, black)
    rail(0.537, 0.099, 0.035, 0.06, steel)
    rail(0.556, 0.099, 0.008, 0.039, black)
    rail(0.561, 0.099, 0.004, 0.027, glow, 1)
  }
  for (let s of [-1, 1]) {
    b(s * 0.06, 0.102, 0.054, 0.009, 0.029, 0.122, black)
    b(s * 0.065, 0.103, 0.054, 0.005, 0.011, 0.088, glow, 1)
    for (let i = 0; i < 5; i++) b(s * 0.058, 0.109, 0.219 + 0.026 * i, 0.008, 0.049, 0.014, steel, 0, 0.36)
    if (!brute) b(s * 0.05, 0.092, 0.469, 0.018, 0.053, 0.068, accent)
  }
  finish(root)
  return root
}
// Crimson's primaries share the fire hand and the forward +Z bore axis.
// Bake each body and set of luminous strips to two meshes, as on Jackal.
function primaryWeapon(pistol, cell = 0xffbe58) {
  const root = new T.Group(),
    { block: b, tube: c, put, finish } = parts()
  const dark = 0x101d2b,
    black = 0x07111f,
    edge = 0x526779,
    alloy = 0xa7b6ba,
    ivory = 0xf3eddb
  const paint = pistol ? 0xe69832 : 0xd73518,
    flash = pistol ? cell : 0x57f1ff
  const round = new RoundedBoxGeometry(1, 1, 1, 1, 0.105)
  const shell = (...args) => put(round, ...args)
  const bore = (x, y, z, r, d, col, lit = 0) => c(x, y, z, r, d, r, col, lit, Math.PI / 2)
  // Extrude a beveled side profile, specified in local Z/Y metres.
  function plate(x, width, color, profile, bevel = 0.003) {
    const shape = new T.Shape(profile.map(([z, y]) => new T.Vector2(-z, y)))
    const g = new T.ExtrudeGeometry(shape, {
      depth: width,
      steps: 1,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelThickness: bevel,
      bevelSize: bevel,
    })
    g.translate(0, 0, -width * 0.5)
    put(g, x, 0, 0, 1, 1, 1, color, 0, 0, Math.PI / 2)
    g.dispose()
  }
  function lens(x, y, z, r) {
    bore(x, y, z - 0.051, r, 0.094, edge)
    bore(x, y, z - 0.033, r * 1.046, 0.044, dark)
    bore(x, y, z - 0.011, r, 0.014, alloy)
    bore(x, y, z - 0.003, r * 0.861, 0.009, black)
    bore(x, y, z + 0.002, r * 0.615, 0.004, flash, 1)
    bore(x, y, z + 0.005, r * 0.357, 0.003, 0xfaffff, 1)
  }
  // Rear grip, heel plate and an open, angled trigger guard.
  shell(0, -0.026, 0.008, 0.061, 0.169, 0.066, dark, 0, 0.222)
  shell(0, -0.099, -0.008, 0.073, 0.022, 0.084, edge, 0, 0.09)
  b(0, -0.107, -0.008, 0.069, 0.009, 0.079, black)
  b(0, -0.022, 0.067, 0.027, 0.012, 0.085, edge)
  b(0, 0.005, 0.106, 0.025, 0.065, 0.012, dark, 0, -0.16)
  b(0, 0.01, 0.061, 0.017, 0.039, 0.013, black, 0, -0.2)
  if (pistol) {
    // Short slide with a projecting muzzle, a stepped crown and a gold cell.
    plate(0, 0.078, dark, [
      [-0.057, 0.051],
      [-0.043, 0.113],
      [0.242, 0.113],
      [0.234, 0.036],
      [0.087, 0.007],
      [0.029, 0.026],
      [-0.038, 0.027],
    ])
    plate(0, 0.092, ivory, [
      [-0.064, 0.091],
      [-0.04, 0.142],
      [0.179, 0.142],
      [0.223, 0.12],
      [0.225, 0.066],
      [0.123, 0.066],
      [0.094, 0.091],
    ])
    plate(0, 0.067, edge, [
      [0.104, 0.014],
      [0.212, 0.014],
      [0.244, 0.057],
      [0.12, 0.057],
    ])
    shell(0, 0.093, 0.23, 0.104, 0.111, 0.058, black)
    lens(0, 0.091, 0.286, 0.046)
    b(0, 0.152, 0.206, 0.033, 0.035, 0.031, edge)
    b(0, 0.162, 0.189, 0.018, 0.009, 0.005, flash, 1)
    for (const s of [-1, 1]) {
      b(s * 0.034, 0.157, -0.028, 0.017, 0.03, 0.03, dark)
      b(s * 0.034, 0.16, -0.044, 0.01, 0.008, 0.004, flash, 1)
      b(s * 0.051, 0.109, 0.068, 0.01, 0.021, 0.092, dark)
      b(s * 0.057, 0.109, 0.068, 0.004, 0.009, 0.069, flash, 1)
      plate(
        s * 0.051,
        0.011,
        paint,
        [
          [0.127, 0.067],
          [0.151, 0.142],
          [0.174, 0.142],
          [0.154, 0.067],
        ],
        0.001,
      )
      for (let i = 0; i < 3; i++) b(s * 0.05, 0.113, -0.039 + 0.018 * i, 0.007, 0.036, 0.009, edge, 0, 0.28)
      b(s * 0.043, 0.045, 0.167, 0.012, 0.009, 0.072, flash, 1)
      b(s * 0.037, -0.096, -0.007, 0.004, 0.011, 0.042, paint)
    }
  } else {
    // Twin laser tubes, a short shoulder stock and a ribbed pump.
    plate(0, 0.071, dark, [
      [-0.171, 0.121],
      [-0.039, 0.117],
      [-0.045, 0.072],
      [-0.137, 0.036],
      [-0.165, 0.006],
      [-0.185, 0.012],
    ])
    shell(0, 0.064, -0.182, 0.084, 0.135, 0.027, black, 0, 0.1)
    shell(0, 0.111, -0.107, 0.089, 0.035, 0.112, edge)
    plate(0, 0.108, dark, [
      [-0.074, 0.045],
      [-0.052, 0.149],
      [0.188, 0.161],
      [0.265, 0.116],
      [0.251, 0.046],
      [0.123, 0.021],
      [-0.042, 0.019],
    ])
    plate(0, 0.121, ivory, [
      [-0.063, 0.066],
      [-0.042, 0.151],
      [0.116, 0.151],
      [0.153, 0.114],
      [0.104, 0.068],
    ])
    b(0, 0.164, 0.103, 0.078, 0.017, 0.318, black)
    b(0, 0.185, -0.005, 0.072, 0.03, 0.071, edge)
    b(0, 0.188, -0.042, 0.048, 0.012, 0.005, flash, 1)
    b(0, 0.031, 0.205, 0.075, 0.074, 0.187, dark)
    shell(0, -0.029, 0.13, 0.064, 0.131, 0.061, black, 0, -0.155)
    for (let i = 0; i < 6; i++) shell(0, 0.015, 0.16 + 0.023 * i, 0.091, 0.065, 0.015, edge, 0, 0.12)
    shell(0, 0.098, 0.26, 0.156, 0.131, 0.221, paint)
    b(0, 0.167, 0.275, 0.091, 0.015, 0.192, edge)
    for (let i = 0; i < 6; i++) b(0, 0.179, 0.085 + 0.022 * i, 0.081, 0.012, 0.011, edge)
    b(0, 0.106, 0.454, 0.045, 0.076, 0.165, black)
    for (const s of [-1, 1]) {
      const x = s * 0.047
      bore(x, 0.099, 0.425, 0.041, 0.137, dark)
      bore(x, 0.099, 0.4, 0.042, 0.04, flash, 1)
      bore(x, 0.099, 0.417, 0.044, 0.021, black)
      lens(x, 0.099, 0.565, 0.046)
      b(s * 0.09, 0.1, 0.481, 0.012, 0.046, 0.081, paint)
      b(s * 0.064, 0.107, 0.02, 0.009, 0.042, 0.127, edge)
      b(s * 0.07, 0.107, 0.02, 0.007, 0.026, 0.11, black)
      for (let i = 0; i < 4; i++) b(s * 0.075, 0.108, -0.018 + 0.025 * i, 0.004, 0.013, 0.02, flash, 1)
      plate(s * 0.078, 0.01, ivory, [
        [0.187, 0.052],
        [0.228, 0.158],
        [0.352, 0.158],
        [0.361, 0.11],
        [0.313, 0.052],
      ])
      for (let i = 0; i < 4; i++) b(s * 0.087, 0.11, 0.241 + 0.026 * i, 0.007, 0.057, 0.013, dark, 0, 0.35)
      b(s * 0.081, 0.103, 0.19, 0.009, 0.081, 0.012, black, 0, 0.35)
      for (let z of [-0.048, 0.11, 0.168, 0.337])
        c(
          s * (z > 0.3 ? 0.088 : z > 0.16 ? 0.082 : 0.064),
          0.082,
          z,
          0.006,
          0.008,
          0.006,
          black,
          0,
          0,
          0,
          Math.PI / 2,
        )
    }
    shell(0, 0.16, 0.48, 0.032, 0.034, 0.051, dark)
    b(0, 0.17, 0.453, 0.01, 0.013, 0.005, flash, 1)
  }
  finish(root)
  return root
}
const templates = [],
  guns = []
let scabbard
function weaponDock() {
  const dock = new T.Group(),
    { put, block, tube, finish } = parts()
  dock.name = 'Magnetic latch'
  const shell = new RoundedBoxGeometry(1, 1, 1, 1, 0.17)
  put(shell, -0.052, -0.091, -0.191, 0.134, 0.141, 0.177, 0x191c2a)
  put(shell, -0.052, -0.091, -0.258, 0.15, 0.129, 0.05, 0x394456)
  for (const s of [-1, 1]) {
    tube(-0.052 + s * 0.077, -0.091, -0.248, 0.033, 0.012, 0.033, 0xce4b20, 0, 0, 0, Math.PI / 2)
    tube(-0.052 + s * 0.085, -0.091, -0.248, 0.02, 0.006, 0.02, 0x151c2a, 0, 0, 0, Math.PI / 2)
  }
  block(-0.052, -0.091, -0.281, 0.102, 0.115, 0.016, 0x13192a)
  finish(dock)
  return dock
}
export async function assets(withShip = false) {
  const files = ['cat', 'jackal', 'brute']
  // The stride probes inject just the first three rigs. The game includes
  // Vex and the parked ship in the same order in local and standalone builds.
  if (!window.payload || window.payload.length > 3) files.push('vex')
  if (withShip) files.push('fighter', ...specialists.map((s) => s.name.toLowerCase()))
  await Promise.all(
    files.map(async (f, i) => {
      const loader = new GLTFLoader()
      const data = window.payload?.[i]
      const gltf = data
        ? await loader.parseAsync(
            (Uint8Array.fromBase64
              ? Uint8Array.fromBase64(data)
              : Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
            ).buffer,
            '',
          )
        : await loader.loadAsync(f === 'fighter' ? 'fighter.glb' : f + '-rig.glb')
      if (f === 'fighter') return prepareFighter(gltf.scene)
      templates[i] = gltf.scene
      guns[i] =
        i >= 5
          ? [reserveWeapon(parts, i - 5)]
          : i === 3
            ? [vexSword(parts), primaryWeapon(true, vexLaser)]
            : i === 2
              ? [weapon(false, true)]
              : i
                ? [weapon(false), primaryWeapon(true)]
                : [primaryWeapon(false), makeBlade(parts)]
      if (!i) scabbard = makeBlade(parts, true)
    }),
  )
  window.payload = null
}
function dockWeapon(mount, i) {
  if (i) {
    mount.position.set(-0.072, -0.162, -0.332)
    mount.rotation.set(0, Math.PI / 2, 0.805, 'ZXY')
  } else {
    mount.position.set(0.249, 0.235, -0.301)
    mount.rotation.set(0, Math.PI / 2, Math.PI - 0.73, 'ZXY')
  }
}
// The gameplay meshes switch slots immediately. During the brief handoff,
// draw both sets on the moving grip and chest, sharing the original buffers.
function drawLayers(gun, back, loadout, sheath) {
  const layers = loadout.map((held, i) => {
    const hand = new T.Group(),
      rack = new T.Group()
    hand.add(...held.map((m) => m.clone()))
    rack.add(...(i ? loadout[0] : sheath).map((m) => m.clone()))
    dockWeapon(rack, i)
    gun.parent.add(hand)
    back.add(rack)
    const materials = []
    for (const mount of [hand, rack])
      mount.traverse((m) => {
        if (!m.isMesh) return
        m.material = m.material.clone()
        m.material.transparent = true
        materials.push(m.material)
      })
    return { hand, rack, materials }
  })
  return (weight) =>
    layers.forEach(({ hand, rack, materials }, i) => {
      const alpha = i ? weight : 1 - weight
      hand.visible = rack.visible = weight !== null && alpha > 0.001
      if (!hand.visible) return
      hand.position.copy(gun.position)
      hand.quaternion.copy(gun.quaternion)
      for (const m of materials) {
        if (m.uniforms?.intensity) m.uniforms.intensity.value = alpha
        else m.opacity = alpha
      }
    })
}
export function makeActor(cat, brute = false, vex = false, reserve = null) {
  const unit = reserve ? specialists.findIndex((s) => s.name === reserve) : -1
  if (reserve && unit < 0) throw Error('Unknown specialist ' + reserve)
  const type = unit >= 0 ? 5 + unit : cat ? 0 : vex ? 3 : brute ? 2 : 1
  const root = new T.Group(),
    rig = clone(templates[type]),
    gun = new T.Group()
  const loadout = guns[type].map((template) => template.children.map((m) => m.clone()))
  const offhand = vex ? new T.Group() : null
  const pair = vex ? loadout.map((set) => set.map((m) => m.clone())) : null
  const tail = vex ? rig.getObjectByName('vexTail') : null
  // Carry the spare on the chest bone so it follows spine twist, climbing,
  // tumbles and ragdoll motion without having to solve a second hand pose.
  const back = cat ? weaponDock() : null
  const holster = cat ? new T.Group() : null
  const sheath = cat ? scabbard.children.map((m) => m.clone()) : null
  if (back) {
    holster.name = 'Back weapon'
    back.add(holster)
    rig.getObjectByName('chest').add(back)
  }
  const muzzle = new T.Object3D()
  muzzle.name = 'Muzzle'
  gun.add(muzzle)
  const offMuzzle = vex ? new T.Object3D() : null
  if (vex) {
    offhand.name = 'Offhand'
    offMuzzle.name = 'Offhand muzzle'
    offhand.add(offMuzzle)
  }
  // The active stance can stay dual-pistol while one hand draws a blade.
  // Keep each socket on the weapon it actually represents this frame.
  function vexHand(weapon, tip, sets, index) {
    const prior = weapon.userData.held
    if (prior === index) return
    if (prior !== undefined) weapon.remove(...sets[prior])
    weapon.add(...sets[index])
    weapon.userData.held = index
    if (index) tip.position.set(0, 0.091, 0.296)
    else tip.position.set(...vexTip)
  }
  function wieldPair(i, state) {
    vexHand(gun, muzzle, loadout, bladeCatch(state, 0) ? 0 : i)
    vexHand(offhand, offMuzzle, pair, bladeCatch(state, 1) ? 0 : i)
  }
  function setPrimary(index) {
    const i = !brute && unit < 0 && index === 1 ? 1 : 0
    if (vex) {
      gun.userData.primary = offhand.userData.primary = i
      wieldPair(i)
      return
    }
    const last = gun.userData.primary
    if (last === i) return
    // Keep the gun pivot, tracks and muzzle object stable for IK and export.
    if (last !== undefined) gun.remove(...loadout[last])
    gun.add(...loadout[i])
    gun.userData.primary = i
    if (back) {
      holster.clear()
      // Point the grip and double bore over the off shoulder, leaving the
      // reticle clear even with the camera tight to Rose's firing shoulder.
      holster.add(...(i ? loadout[0] : sheath))
      dockWeapon(holster, i)
    }
    if (unit >= 0) muzzle.position.fromArray(guns[type][0].userData.bore)
    else if (i && cat) muzzle.position.set(...bladeTip)
    else muzzle.position.set(0, i ? 0.091 : 0.099, i ? 0.296 : cat ? 0.575 : 0.569)
  }
  setPrimary(0)
  const group = new T.Group()
  group.add(rig, gun)
  root.add(group)
  if (offhand) group.add(offhand)
  group.position.y = 0.952
  let skin
  rig.traverse((b) => {
    if (b.isSkinnedMesh) {
      skin = b
      b.frustumCulled = false
      b.castShadow = b.receiveShadow = true
      b.material = b.material.clone()
      b.material.map.anisotropy = 4
      b.material.metalness = cat ? 0.32 : 0.56
      b.material.roughness = 1 // Keep the local lens emission independent of whole-body hit feedback.
      const eyes = b.material.emissiveMap
      if (eyes)
        b.material.onBeforeCompile = (shader) => {
          shader.uniforms.eyeMap = { value: eyes }
          shader.fragmentShader =
            'uniform sampler2D eyeMap;\n' +
            shader.fragmentShader.replace(
              '#include <emissivemap_fragment>',
              '#include <emissivemap_fragment>\n totalEmissiveRadiance += texture2D(eyeMap, vMapUv).rgb;',
            )
        }
      b.material.emissive.set(cat ? 0x1b0804 : 0x101419)
      b.material.emissiveMap = b.material.map
    }
  })
  if (vex) skin.material.metalness = 0.34
  // Match the officer's ivory armor to the armory model.
  if (reserve === 'Gallows') skin.material.metalness = 0.68
  const solve = unit >= 0 ? reserveMotion(rig, gun, unit) : motion(rig, cat, gun, back, offhand)
  let layers,
    changing = false
  function finishDraw() {
    if (!changing) return
    changing = false
    layers(null)
    for (const mesh of [...loadout.flat(), ...sheath]) mesh.visible = true
  }
  function pose(options) {
    if (vex) wieldPair(gun.userData.primary, options?.vex)
    solve(options)
    if (tail) {
      const { t = 0, phase = 0, move = 0, air = 0, turn = 0, loop = null, roll = 0 } = options || {}
      const idle = loop === null ? t * 2.9 : loop * 2 * Math.PI
      const stride = phase * 2 * Math.PI
      // Fold the curl out beside the hip before the back touches ground.
      const tuck = T.MathUtils.smoothstep(roll, 0.16, 0.48) * (1 - T.MathUtils.smoothstep(roll, 0.75, 0.9))
      tail.rotation.set(
        (1 - tuck) * (0.035 * Math.sin(idle) + 0.095 * move * Math.sin(stride - 0.46) + 0.14 * air),
        (1 - tuck) * (-0.12 * move + 0.14 * move * Math.cos(stride - 0.44) - 0.23 * turn) + 0.95 * tuck,
        (1 - tuck) * (0.068 * Math.sin(idle + 0.6) - 0.105 * move * Math.cos(stride * 2)),
      )
    }
    const draw = options?.draw
    if (!cat || !(draw > 0 && draw < 1)) {
      finishDraw()
      return
    }
    layers ??= drawLayers(gun, back, loadout, sheath)
    if (!changing) {
      changing = true
      for (const mesh of [...loadout.flat(), ...sheath]) mesh.visible = false
    }
    layers(T.MathUtils.smoothstep(draw, 0.31, 0.69))
  }
  pose()
  const actor = {
    root,
    rig,
    gun,
    offhand,
    back,
    muzzle,
    offMuzzle,
    skin,
    pose,
    finishDraw,
    cat,
    brute,
    vex,
    setPrimary,
    get primary() {
      return gun.userData.primary
    },
  }
  if (unit >= 0) {
    actor.reserve = reserve
    actor.loadout = specialists[unit]
    root.scale.setScalar(actor.loadout.profile.scale)
    if (actor.loadout.secondary.kind === 'grenade') {
      const grip = (actor.grenadeGrip = new T.Object3D())
      grip.name = 'GrenadeGrip'
      grip.position.set(0.076, 0.009, 0.063)
      rig.getObjectByName('handL').add(grip)
    }
  }
  if (brute) attachWrist(actor, parts)
  return actor
}
