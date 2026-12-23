import * as T from 'three'
import { stance } from './motion.js'
import { assets, makeActor } from './model.js'

const V = (...args) => new T.Vector3(...args),
  f = (n) => Math.round(n * 1000) / 1000
function range(a) {
  return [f(Math.min(...a)), f(Math.max(...a))]
}
function inspect(actor) {
  const { root, skin, gun, cat, pose } = actor,
    bones = skin.skeleton.bones
  const B = Object.fromEntries(bones.map((b) => [b.name, b])),
    g = skin.geometry,
    pos = g.attributes.position.array,
    weight = g.attributes.skinWeight.array,
    joint = g.attributes.skinIndex.array,
    index = g.index.array
  root.updateMatrixWorld(true)
  skin.skeleton.update()
  const world = new Float32Array(pos.length),
    boot = { L: [], R: [] }
  const mat = skin.skeleton.boneMatrices
  for (let i = 0; i < pos.length; i += 3) {
    if (pos[i + 1] < -0.77) boot[pos[i] > 0 ? 'L' : 'R'].push(i)
  }
  function skinOne(i) {
    const a = pos[i],
      b = pos[i + 1],
      c = pos[i + 2],
      off = (i * 4) / 3
    let x = 0,
      y = 0,
      z = 0
    for (let k = off; k < off + 4; k++) {
      const t = weight[k]
      if (!t) break
      const j = joint[k] * 16
      x += (a * mat[j] + b * mat[j + 4] + c * mat[j + 8] + mat[j + 12]) * t
      y += (a * mat[j + 1] + b * mat[j + 5] + c * mat[j + 9] + mat[j + 13]) * t
      z += (a * mat[j + 2] + b * mat[j + 6] + c * mat[j + 10] + mat[j + 14]) * t
    }
    world[i] = x
    world[i + 1] = y
    world[i + 2] = z
    return y
  }
  // Check the fast CPU calculation against Three.js for this GLB.
  for (let i = 0; i < pos.length; i += 1803) {
    skinOne(i)
    const p = skin.getVertexPosition(i / 3, V()).applyMatrix4(skin.matrixWorld)
    if (V().fromArray(world, i).distanceTo(p) > 0.0001) throw new Error('Skin matrices changed')
  }
  function length(data, i, j) {
    const x = data[i] - data[j],
      y = data[i + 1] - data[j + 1],
      z = data[i + 2] - data[j + 2]
    return Math.sqrt(x * x + y * y + z * z)
  }
  function weights(i) {
    const result = {}
    for (let k = (i * 4) / 3; k < (i * 4) / 3 + 4; k++)
      if (weight[k] > 0.01) result[bones[joint[k]].name] = f(weight[k])
    return result
  }
  const edges = []
  for (let i = 0; i < index.length; i += 3)
    for (let q = 0; q < 3; q++) {
      const a = 3 * index[i + q],
        b = 3 * index[i + ((q + 1) % 3)]
      edges.push([a, b, length(pos, a, b)])
    }
  function distortion(phase) {
    for (let i = 0; i < pos.length; i += 3) skinOne(i)
    let largest = null,
      huge = 0
    for (let i = 0; i < edges.length; i++) {
      const edge = edges[i],
        a = edge[0],
        b = edge[1],
        rest = edge[2],
        current = length(world, a, b),
        delta = current - rest
      if (delta > 0.03 && current > rest * 2) huge++
      if (!largest || delta > largest.delta) largest = { a, b, delta, current, rest }
    }
    const { a, b, delta, current, rest } = largest
    return {
      phase: f(phase),
      delta: f(delta),
      posed: f(current),
      rest: f(rest),
      huge,
      from: [...pos.slice(a, a + 3)].map(f),
      to: [...pos.slice(b, b + 3)].map(f),
      joints: [weights(a), weights(b)],
    }
  }
  const speed = cat ? 4.4 : 2.6,
    walk = { move: 1, forward: 1, speed }
  const configs = [
    ['idle', () => ({})],
    ['forward', () => walk],
    ['back', () => ({ ...walk, forward: -1 })],
    ['strafeL', () => ({ ...walk, forward: 0, side: 1 })],
    ['strafeR', () => ({ ...walk, forward: 0, side: -1 })],
    ['diagonal', () => ({ ...walk, forward: 0.707, side: 0.707 })],
    ['aim', (p) => ({ aim: 1, pitch: 0.72 * Math.sin(p * 2 * Math.PI) })],
    ['reload', (p) => ({ ...walk, reload: p })],
    ['kick', (p) => ({ ...walk, aim: 1, kick: Math.sin(Math.PI * p), pitch: 0.18 })],
    ['air', (p) => ({ ...walk, air: Math.sin(Math.PI * p) })],
    ['down', (p) => ({ down: p })],
    ['moveAimUp', () => ({ ...walk, pitch: 0.7, aim: 1 })],
    ['moveAimDown', () => ({ ...walk, pitch: -0.7, aim: 1 })],
    ['moveReloadUp', (p) => ({ ...walk, pitch: 0.7, reload: p })],
    ['sidestep', (p) => ({ ...walk, forward: 0, side: 1, move: Math.sin(Math.PI * p) })],
  ]
  function run([mode, config]) {
    const ground = [],
      contact = [],
      doff = [],
      track = [],
      hand = { R: 0, L: 0 },
      phand = { R: 0, L: 0 },
      knee = [],
      ankles = []
    const rotations = {},
      stretch = [],
      prev = new Map()
    const N = 120
    for (let i = 0; i <= N; i++) {
      const p = i / N,
        opts = { t: p * 0.53, phase: p, ...config(p) }
      pose(opts)
      root.updateMatrixWorld(true)
      skin.skeleton.update()
      for (const b of bones) {
        const q = b.getWorldQuaternion(new T.Quaternion()),
          last = prev.get(b)
        if (last) {
          const angle = (last.angleTo(q) * 180) / Math.PI
          if (angle > (rotations[b.name]?.angle || 0))
            rotations[b.name] = { bone: b.name, angle: f(angle), p: f(p) }
        }
        prev.set(b, q)
      }
      const heights = [],
        sample = { p: f(p) }
      for (const j of ['L', 'R']) {
        const left = j === 'L'
        let y = Infinity
        for (const a of boot[j]) y = Math.min(y, skinOne(a))
        const v = (p + (left ? 0 : 0.5)) % 1
        if (v < stance(cat, opts.speed ?? 4.4, opts.side || 0, opts.forward ?? 1)) contact.push(y)
        heights.push(y)
        const foot = B['foot' + j].getWorldPosition(V())
        sample[j] = [f(y), f(foot.x), f(foot.y), f(foot.z)]
        const load = Math.sin((opts.reload || 0) * Math.PI),
          flip = Math.sin((opts.reload || 0) * Math.PI * 2)
        const target = left
          ? V(
              0.078 + 0.115 * load,
              -0.035 - load * (0.12 + 0.081 * flip),
              0.109 - load * (0.17 + 0.096 * flip),
            )
          : V(-0.052, -0.022, -0.069)
        const error = target
          .applyMatrix4(gun.matrixWorld)
          .distanceTo(B['hand' + j].getWorldPosition(V()))
        if (error > hand[j]) {
          hand[j] = f(error)
          phand[j] = f(p)
        }
      }
      knee.push(B.shinL.getWorldPosition(V()).distanceTo(B.shinR.getWorldPosition(V())))
      ankles.push(B.footL.getWorldPosition(V()).distanceTo(B.footR.getWorldPosition(V())))
      sample.knee = f(knee.at(-1))
      sample.cross = f(sample.L[1] - sample.R[1])
      sample.shin = 10
      const a = B.shinL.getWorldPosition(V()),
        b = B.footL.getWorldPosition(V())
      const c = B.shinR.getWorldPosition(V()),
        d = B.footR.getWorldPosition(V())
      for (let j = 0; j <= 40; j++) {
        const pt = V().lerpVectors(a, b, j / 40)
        const other = new T.Line3(c, d).closestPointToPoint(pt, true, V())
        sample.shin = Math.min(sample.shin, f(pt.distanceTo(other)))
      }
      const minY = Math.min(...heights)
      ground.push(minY)
      if (minY > 0.025) doff.push(p)
      track.push(sample)
      if (i % 10 === 0) stretch.push(distortion(p))
    }
    const rot = Object.values(rotations).sort((a, b) => b.angle - a.angle)
    stretch.sort((a, b) => b.delta - a.delta)
    return {
      mode,
      ground: {
        lowerFoot: range(ground),
        contact: range(contact),
        bothAbove25mm: f(doff.length / ground.length),
      },
      kneeMin: f(Math.min(...knee)),
      closestAnkles: f(Math.min(...ankles)),
      hand,
      phand,
      rot: rot[0],
      rotations: rot,
      stretch,
      track,
    }
  }
  const runs = configs.map(run)
  return {
    name: cat ? 'Crimson' : 'Jackal',
    runs,
    worst: runs
      .slice(0, 7)
      .map((t) => t.stretch[0])
      .sort((a, b) => b.delta - a.delta)[0],
  }
}
window.runQA = async () => {
  await assets()
  return [inspect(makeActor(true)), inspect(makeActor(false))]
}
