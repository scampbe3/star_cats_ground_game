// Exercise the live squad and movement code with a fixed barrel and a
// clear test lane. Advancing by different steps must not drop a burst.
const assert = require('node:assert/strict')
const code = require('esbuild').buildSync({
  stdin: {
    contents:
      "export * from './sentinels.js';export {loadouts} from './pack-arms/loadouts.js';export {Object3D,Vector3,PerspectiveCamera} from 'three'",
    resolveDir: __dirname,
  },
  platform: 'node',
  format: 'cjs',
  write: false,
  bundle: true,
}).outputFiles[0].text
const { createSentinels, loadouts, Object3D, Vector3, PerspectiveCamera } = new Function(
  'module',
  'require',
  code + ';return module.exports',
)({}, require)
const V = (...args) => new Vector3(...args)
function simulate(kit, hz, seconds, range, options = {}) {
  const root = new Object3D(),
    gun = new Object3D(),
    muzzle = new Object3D(),
    head = new Object3D(),
    light = new Object3D()
  root.scale.setScalar(kit.profile.scale)
  root.add(head, gun)
  gun.add(muzzle)
  head.position.y = 1.56
  gun.position.y = 1.43
  muzzle.position.z = 0.79
  const skin = {
    skeleton: {
      getBoneByName() {
        return head
      },
    },
    material: { emissive: { setHex() {} } },
  }
  const e = {
    root,
    gun,
    skin,
    light,
    muzzle,
    walk: V(),
    loadout: kit,
    life: kit.profile.hp,
    kick: 0,
    seed: 0,
    flash: 0,
    cd: 1.5,
    phase: 0,
    pose(o) {
      this.lastPose = o
    },
  }
  const player = { root: new Object3D() }
  player.root.position.z = range
  const all = [],
    shots = [],
    g = { time: 0, crouch: 0, rollWeight: 0, velocity: V(), wave: 3 }
  const services = {
    player,
    g,
    foes: [e],
    cam: new PerspectiveCamera(),
    eq: { danger() {}, aimGrenade() {} },
    audio: { play() {} },
    clearLine: options.clear || (() => true),
    bolt(e, target) {
      shots.push({ time: g.time, target, crouch: e.crouch, sprint: e.sprinting, task: e.task })
    },
    collide() {},
    updateShadow() {},
    locomotion() {},
  }
  const { squad, update } = createSentinels(services)
  for (let i = 0; i < seconds * hz; i++) {
    g.time += 1 / hz
    options.before?.(e, g, player)
    squad.scan()
    update(e, 1 / hz)
    assert.ok(Number.isFinite(e.root.position.length() + e.heading + e.kick))
    all.push({
      t: g.time,
      speed: e.walk.length(),
      intent: e.intent,
      pose: e.lastPose,
      task: e.task,
      charge: e.charge,
    })
  }
  return { all, shots }
}
const [grudge, morrow, vandal] = loadouts
const saved = Math.random
try {
  Math.random = () => 0.5
  for (const hz of [30, 60, 144]) {
    for (const [kit, sec, d, n] of [
      [grudge, 8, 14, 78],
      [vandal, 4, 8, 4],
      [morrow, 10, 32, 3],
    ]) {
      const { all, shots } = simulate(kit, hz, sec, d)
      const label = kit.name + ' at ' + hz + ' Hz'
      assert.equal(shots.length, n, label)
      assert.ok(
        all.some((f) => f.charge),
        label,
      )
      for (let i = 1; i < shots.length; i++) {
        const gap = shots[i].time - shots[i - 1].time
        assert.ok(Math.abs(gap - (kit === morrow ? 3.6 : 0.075)) <= 1 / hz + 1e-6, label + ' gap ' + gap)
      }
      if (kit === morrow) assert.ok(shots.every((s) => s.crouch > 0.95))
      assert.ok(
        shots.every((s) => (kit === vandal ? s.sprint && s.task === 'driveBy' : !s.sprint)),
        label + ' sprint fire',
      )
    }
  }
  const occluded = simulate(morrow, 60, 5, 32, { clear: (p) => p.y > 1 })
  assert.ok(occluded.shots.length && occluded.shots.every((s) => s.crouch < 0.01))
  const blocked = simulate(grudge, 60, 8, 14, { clear: (p) => p.z < 0.45 })
  assert.equal(blocked.shots.length, 0)
  const { all } = simulate(vandal, 60, 5, 40)
  const sprint = all.filter((s) => s.pose.sprint > 0.5)
  assert.ok(sprint.length / 60 >= 0.55 && sprint.length / 60 <= 0.8)
  assert.ok(sprint.some((f) => f.speed > 6))
  const rocket = simulate(grudge, 60, 1, 14, {
    before(e, g, player) {
      e.toss = g.time
      e.solution = { yaw: 0, pitch: 0.1, impact: player.root.position.clone().setY(1) }
    },
  })
  assert.ok(rocket.all.every((f) => f.pose.aim === 1 && !f.pose.toss && !f.pose.rocket))
  assert.equal(rocket.shots.length, 0)
  console.log(
    'Live squad verified at 30, 60, 144 Hz. Sustained fire, 4-shot burst, crouched sniper intervals, blocked shots, sprint and launcher pose passed.',
  )
} finally {
  Math.random = saved
}
