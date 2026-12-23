// Exercise the real combat solver against the bind skeleton, without a renderer.
const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  T = require('three')
const source = require('esbuild').buildSync({
  stdin: {
    contents:
      "export {motion} from './motion.js';export {strikes,bladeTip} from './blade.js';export {bladeCombat} from './melee.js'",
    resolveDir: __dirname,
  },
  external: ['three'],
  bundle: true,
  write: false,
  format: 'cjs',
})
const { motion, strikes, bladeTip, bladeCombat } = new Function(
  'module',
  'require',
  source.outputFiles[0].text + ';return module.exports',
)({}, require)
const V = (...args) => new T.Vector3(...args)
const data = fs.readFileSync(__dirname + '/cat-rig.glb')
const { nodes } = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)))
const bones = nodes.map(({ name, translation }) => {
  const bone = new T.Bone()
  bone.name = name
  if (translation) bone.position.fromArray(translation)
  return bone
})
nodes.forEach(({ children }, i) => {
  for (const j of children || []) bones[i].add(bones[j])
})
const root = new T.Group(),
  body = new T.Group(),
  rig = new T.Group(),
  gun = new T.Group(),
  muzzle = new T.Object3D()
root.add(body)
body.position.y = 0.952
body.add(rig, gun)
rig.add(bones[0])
gun.add(muzzle)
gun.userData.primary = 1
muzzle.position.fromArray(bladeTip)
const pose = motion(rig, true, gun)
const spec = strikes.heavy
function sample(u, steer = 0, move = 0) {
  const t = u * spec.seconds
  pose({ t, slash: { u, kind: 'heavy', steer }, move, phase: (t * 1.4) % 1 })
  return { u, tip: muzzle.getWorldPosition(V()), hilt: gun.getWorldPosition(V()) }
}

const anchor = sample(0.24)
assert.ok(anchor.tip.y > 2.6 && anchor.hilt.y > 1.5)
const crest = sample(0.52),
  landing = sample(0.74)
assert.ok(crest.tip.y > 1.95 && landing.tip.y < 0.5 && landing.tip.y > 0.15)
assert.equal(spec.end, 0.73)
assert.equal(spec.damage, 150)
assert.equal(spec.travel, 2.35)
const { tip: left } = sample(spec.hitEnd)
assert.ok(left.x > 1.43)
for (const move of [0, 1])
  for (const steer of [-0.7, 0, 0.7]) {
    const points = Array.from({ length: 1001 }, (_, i) => sample(i / 1000, steer, move))
    let lowest = Infinity
    for (const p of points) {
      assert.ok(p.tip.distanceTo(p.hilt) > 1.29)
      lowest = Math.min(lowest, p.tip.y)
    }
    assert.ok(lowest > 0.15)
  }
// Targets near the blade's endpoint. Only activate the late target
// after the lunge has stopped, then try again once recovery starts.
const player = { root, gun, muzzle }
function enemy(position) {
  const zones = [0, 1].map(() => new T.Sphere(position, 0.045))
  return { root: { position }, life: 500, drone: true, hitZones: () => zones }
}
let count = 0
for (const hz of [20, 21, 22, 23, 24, 25, 27, 29, 30, 40, 50, 60, 75, 90, 120, 144])
  for (const move of [0, 1]) {
    const dt = 1 / hz
    const s = { spec, kind: 'heavy', hits: new Set(), u: 0, dir: V(0, 0, 1) }
    const g = { slash: s, hits: 0, time: 0 }
    const high = enemy(sample(0.41, 0, move).tip)
    const behind = enemy(sample(0.5, 0, move).tip)
    const near = enemy(V(0.35, 1, 0.15))
    const flank = enemy(sample(0.78, 0, move).tip)
    const returned = enemy(sample(0.915, 0, move).tip)
    const obscured = enemy(near.root.position.clone())
    const combat = bladeCombat(
      new T.Scene(),
      player,
      (_, p) => p !== obscured.root.position,
      (e, damage) => {
        e.life -= damage
      },
    )
    for (let i = 1; i <= hz * spec.seconds; i++) {
      g.time = i * dt
      s.prev = s.u
      s.u = g.time / spec.seconds
      sample(s.u, 0, move)
      const enemies = [near, high, behind, obscured]
      if (s.u > spec.end) enemies.push(flank)
      if (s.prev >= spec.hitEnd) enemies.push(returned)
      combat(g, enemies, {})
    }
    const result = [near, high, behind, flank, returned, obscured].map((e) => 500 - e.life)
    assert.deepEqual(result, [150, 150, 150, 150, 0, 0], hz + 'Hz move ' + move + ' hits ' + result)
    assert.equal(g.hits, 1)
    count++
  }
console.log('Breaker', count, 'checks, tip heights', anchor.tip.y, crest.tip.y, landing.tip.y, 'left', left.x)

{
  const s = { spec, kind: 'heavy', hits: new Set(), u: 0.74, prev: 0.7, dir: V(0, 0, 1) }
  const g = { slash: s, hits: 0, time: s.u * spec.seconds }
  const side = enemy(sample(0.785).tip)
  const center = enemy(V(-0.66, 0.98, 0.1))
  const late = enemy(sample(0.9).tip)
  const tick = bladeCombat(
    new T.Scene(),
    player,
    () => true,
    (e, damage) => {
      e.life -= damage
    },
  )
  sample(s.u)
  tick(g, [], {})
  for (const u of [0.77, 0.79, 0.84, 0.9]) {
    s.prev = s.u
    s.u = u
    g.time = u * spec.seconds
    sample(u)
    tick(g, [side, center, late], {})
  }
  assert.equal(side.life, 350, 'Leftmost beat must still cut')
  assert.equal(center.life, 500, 'No extra body damage during follow-through')
  assert.equal(late.life, 500, 'No damage on return to guard')
}
