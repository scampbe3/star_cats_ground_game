// Direct the live squad planner through open ground and narrow approaches.
const assert = require('node:assert/strict')
const source = require('esbuild').buildSync({
  stdin: {
    contents: `export {formSquad} from './orders.js'
    export {loadouts} from './pack-arms/loadouts.js'
    export {Vector3} from 'three'`,
    resolveDir: __dirname,
  },
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'node',
})
const { formSquad, loadouts, Vector3 } = new Function(
  'module',
  'require',
  source.outputFiles[0].text + ';return module.exports',
)({}, require)
const kit = loadouts.find((a) => a.name === 'Vandal')
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
const body = (z) => ({ position: V(0, 0, z), scale: V(1, 1, 1) })
function lane(line, clear = () => true, anchor = null) {
  const g = { time: 0, velocity: V(), crouch: 0, rollWeight: 0 }
  const player = { root: body(8) }
  const e = { root: body(0), loadout: kit, cd: 0, life: 60, grounded: true }
  const arena = { onFloor: (p) => p, line, path: (p, q) => [q] }
  const team = [e]
  if (anchor) {
    const friend = { root: body(8), life: 300 }
    friend.root.position.x = anchor
    team.push(friend)
  }
  const squad = formSquad(g, team, player, {}, arena, clear)
  if (anchor) Object.assign(team[1], { canSee: true, task: 'suppress' })
  g.time = 5
  e.canSee = true
  e.intent = { order: 'hold', fireAt: g.time }
  squad.planIfNeeded(e)
  return { g, e, squad }
}
for (const side of [1, -1]) {
  const { g, e, squad } = lane((p, q) => q.x * side > 0)
  assert.equal(e.task, 'driveBy')
  assert.ok(e.goal.x * side > 4 && e.goal.z > 8, 'cut past the open side')
  assert.ok(e.passSprint > g.time && e.passAt - e.passSprint >= kit.profile.burst.gap[0])
  const exit = e.goal.clone()
  g.time += 0.45
  squad.contact.x += 2
  squad.planIfNeeded(e)
  assert.deepEqual(e.goal, exit, 'commit to the crossing')
  e.route = []
  squad.planIfNeeded(e)
  assert.equal(e.task, 'hold')
  g.time += 2
  e.intent.fireAt = g.time
  squad.planIfNeeded(e)
  assert.equal(e.task, 'hold', 'respect the cooldown')
}
assert.equal(lane(() => false).e.task, 'hold', 'no walkable lane')
assert.equal(
  lane(
    () => true,
    () => false,
  ).e.task,
  'hold',
  'no shot through cover',
)
for (const x of [-14, 14]) {
  const { e } = lane(
    () => true,
    () => true,
    x,
  )
  assert.ok(e.goal.x * x < 0, 'cross to the opposite flank from the suppressing gunner')
}
console.log('Vandal flanks to either side, commits to the exit and rejects blocked lanes.')
