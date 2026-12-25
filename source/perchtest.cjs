// Let the squad choose a route from the same ground-level firing lane
// after a burst. Exercise the actual geometry, jump physics and weapon.
require('./test.cjs')(
  async (page) => {
    const samples = await page.evaluate(() => {
      game.requestPointerLock = qa.audio.start = qa.audio.play = () => {}
      function test(hz, kind, x, z, px, pz, height, expected) {
        let choice = height ? 0.25 : 0.75
        Math.random = () => choice
        qa.start(false, 0)
        for (let i = 1; i < 5; i++) qa.wave()
        const { player, g, foes, company, shots } = qa.state,
          { squad } = company
        const e = foes.find((e) => e.reserve === kind),
          p = e.root.position
        for (const a of foes) if (a !== e) a.life = 0
        p.set(x, qa.ground(x, z), z)
        player.root.position.set(px, qa.ground(px, pz), pz)
        squad.contact.copy(player.root.position)
        e.shotAt = g.time
        e.grenades = 0
        e.dodgeAt = 999
        // This lane isolates the perch choice between drive-by runs.
        e.passAt = 999
        if (kind === 'Vandal' && !height) {
          // The exact same lane that allows a climb can be declined. Switch
          // to a favorable roll immediately and check the entire commitment.
          e.intent = { order: 'hold', fireAt: null }
          e.canSee = true
          squad.planIfNeeded(e)
          const commit = e.perchAt
          if (e.edge || commit - g.time < 5) throw Error('No commitment to the ground lane')
          choice = 0.25
          for (let i = 1; i < hz * 5; i++) {
            g.time = i / hz
            squad.seen = g.time
            squad.planIfNeeded(e)
            if (e.edge || e.perchAt !== commit) throw Error('Rerolled the same lane')
          }
        }
        const phases = new Set()
        for (let i = 0; i < 5 * hz; i++) {
          g.time += 1 / hz
          squad.scan()
          company.update(e, 1 / hz)
          if (e.climb) phases.add('climb')
          else if (e.jetTrail) phases.add('boost')
          else if (!e.grounded) phases.add('jump')
          if (shots.length) break
        }
        const log = { hz, kind, expected, phases: [...phases], p: p.toArray(), shots: shots.length }
        if (
          [...phases].join(' ') !== expected ||
          Math.abs(p.y - height) > 0.03 ||
          !e.grounded ||
          !shots.length
        )
          throw Error(JSON.stringify(log))
        return log
      }
      const report = []
      for (const hz of [30, 60, 120]) {
        report.push(test(hz, 'Vandal', 6.05, 6.13, 6.05, 14.13, 1.11, 'jump'))
        report.push(test(hz, 'Vandal', 1.13, -8.42, 1.13, -0.42, 2.04, 'jump boost'))
        report.push(test(hz, 'Vandal', 0.94, 7.86, 0.94, 15.86, 2.45, 'jump climb'))
        report.push(test(hz, 'Vandal', 0.94, 7.86, 0.94, 15.86, 0, ''))
        report.push(test(hz, 'Grudge', 0.94, 7.86, 0.94, 15.86, 0, ''))
      }
      return report
    })
    console.log(JSON.stringify(samples))
  },
  'index',
  { viewport: { width: 960, height: 540 } },
  17,
)
