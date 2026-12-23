// Feed real input edges to the combat clock, including several before one frame.
const assert = require('node:assert/strict')
const dir = new (require('three').Vector3)(0, 0, -1)
const source = require('esbuild').buildSync({
  entryPoints: [require.resolve('./melee.js')],
  external: ['three'],
  bundle: true,
  write: false,
  format: 'cjs',
})
const { pressBlade, advanceBlade } = new Function(
  'module',
  'require',
  source.outputFiles[0].text + ';return module.exports',
)({}, require)
const back = { KeyS: true },
  sprint = { KeyW: true, ShiftLeft: true }
const fresh = () => ({ primary: 1, grounded: true, time: 0, shots: 0, stamina: 100, safe: 0, taps: [] })
for (const hz of [30, 60, 144]) {
  const dt = 1 / hz
  function tick(g) {
    g.time += dt
    advanceBlade(g, dt, dir, false, { play() {} }, true)
  }
  function next(g, kind) {
    while (g.slash) tick(g)
    tick(g)
    assert.equal(g.slash?.kind, kind, 'Expected ' + kind + ' at ' + hz + ' Hz')
  }
  for (const timing of ['same frame', 'during swing', 'late'])
    for (const [second, third] of [
      [back, {}],
      [{}, back],
      [back, back],
    ]) {
      const g = fresh()
      pressBlade(g, {})
      if (timing === 'same frame') {
        pressBlade(g, second)
        pressBlade(g, third)
      }
      next(g, 'light')
      for (const [kind, keys] of [
        ['medium', second],
        ['heavy', third],
      ]) {
        if (timing === 'late') {
          while (g.slash) tick(g)
          // The input lands 1 ms before expiry and the next tick crosses it.
          g.time = g.chain.until - 0.001
        }
        if (timing !== 'same frame') pressBlade(g, keys)
        next(g, kind)
      }
      assert.equal(g.shots, 3)
    }
  for (const cuts of [0, 1, 2]) {
    const g = fresh()
    for (const kind of ['light', 'medium'].slice(0, cuts)) {
      pressBlade(g, {})
      next(g, kind)
    }
    while (g.slash || g.chain) tick(g)
    pressBlade(g, back)
    next(g, 'sweep')
  }
  const run = fresh(),
    air = fresh()
  pressBlade(run, sprint)
  next(run, 'lunge')
  air.grounded = false
  pressBlade(air, back)
  next(air, 'plunge')
}
console.log('Combo follow-ups, Back Sweep, Dash cut and Downstrike passed at 30, 60 and 144 Hz')
