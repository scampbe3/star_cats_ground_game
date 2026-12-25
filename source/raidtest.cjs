// Drive Rose from the beach defense to the cave via the actual waypoints.
// Resolve damage directly so failures identify navigation and encounter gates
// independently of the combat, marksman, and boss behavior tests.
require('./test.cjs')(
  async (page) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(String(error)))
    await page.evaluate(() => {
      game.requestPointerLock = qa.audio.start = qa.audio.play = () => {}
      document.getElementById('deploy').click()
    })
    const sections = [
      'OUTPOST',
      'DOCKS',
      'WRECKED SHIP',
      'RUINS',
      'FALLS',
      'SWITCHBACKS',
      'SWITCHBACKS',
      'HIGH BRIDGE',
      'RURAL DWELLINGS',
      'RURAL DWELLINGS',
      'RURAL DWELLINGS',
      'CAVE ENTRANCE',
    ]
    for (const [i, name] of sections.entries()) {
      const stage = await page.evaluate(
        ({ i, name }) => {
          const check = (v, msg) => {
            if (!v) throw Error(msg + ' in ' + name)
          }
          const { g, foes, player, scene } = qa.state,
            p = player.root.position
          const barrier = scene.getObjectByName('Switchback rockfall')
          const blocked = () =>
            barrier.visible && qa.nearby(p.clone().set(74, 8, -50)).some((b) => b.rockslide)
          const snap = (q) => q.toArray().map((x) => +x.toFixed(2))
          const at = snap(p)
          check(
            g.raid &&
              g.section === name &&
              g.waveCount === 9 &&
              g.wave === (i === 11 ? 9 : Math.min(8, i > 5 ? i : i + 1)),
            'Wrong stage ' + g.section,
          )
          check(g.upperPass === (i === 6) && !g.route, 'Skipped a patrol')
          check(blocked() === i <= 4, 'Rockslide state')
          check(
            foes.length === [12, 4, 5, 7, 6, 4, 4, 8, 6, 7, 9, 1][i] && new Set(foes).size === foes.length,
            'Roster',
          )
          const pack = foes.map(
            (e) =>
              e.reserve ||
              (e.vex ? 'Vex' : e.drone ? 'Drone' : e.brute ? 'Brute' : e.pistol ? 'Pistol' : 'Jackal'),
          )
          const starts = foes.map((e) => e.root.position)
          check(
            starts.every((q) => qa.arena.free(q) && q.distanceTo(p) > 6),
            'Bad start ' + starts.map(snap),
          )
          if (!i) {
            check(
              at[0] === 77 &&
                at[1] === 8 &&
                Math.abs(at[2] + 24.175) < 0.01 &&
                Math.abs(g.yaw - Math.PI / 2) < 0.001,
              'Outpost start',
            )
            const table = p.clone().set(74, 9.47, -25).project(qa.state.cam)
            check(Math.hypot(table.x, table.y) < 0.12, 'Table off centre ' + snap(table))
            const beach = starts.filter((q) => q.z >= 17),
              ruins = starts.filter((q) => q.x <= 51 && q.z < 0)
            check(
              beach.length === 6 &&
                ruins.length === 6 &&
                pack.filter((s) => s === 'Jackal').length === 11 &&
                pack.includes('Pistol'),
              'Missing approach',
            )
            check(
              [17, 24, 31].every((z) => beach.filter((q) => Math.abs(q.z - z) < 1).length === 2) &&
                [34, 41, 49].every((x) => ruins.filter((q) => Math.abs(q.x - x) < 2).length === 2),
              'Missing rank',
            )
          }
          if (i === 7)
            check(
              starts.every((q, j) => (foes[j].drone ? q.y >= 33 : q.y === 33)) && p.y > 31,
              'Wrong deck ' + JSON.stringify(starts.map(snap)),
            )
          check(pack.includes('Gallows') === [3, 7, 10].includes(i), 'Officer assignment')
          if (i >= 8 && i <= 10) {
            check(
              !g.duel &&
                !foes.some((e) => e.vex) &&
                g.raidWaves === 3 &&
                g.raidWave === i - 7 &&
                g.tier === i - 5,
              'Missing village wave',
            )
            check(
              starts.every((q) => q.x < -65 && q.x > -111 && q.y > 19),
              'Off the plateau',
            )
          }
          if (i === 11)
            check(
              g.duel &&
                foes[0].vex &&
                foes[0].life === 1000 &&
                starts[0].distanceTo(p.clone().set(-117.5, 22, -33)) < 0.6,
              'Cave boss',
            )
          const before = g.kills
          const defeat = (e) =>
            qa.damageEnemy(e, 2000, e.root.position.clone().setY(e.root.position.y + 1), false, 'primary')
          for (const e of foes.slice(1)) defeat(e)
          for (let j = 0; j < 18; j++) qa.update(1 / 60)
          check(!g.break && !g.route && g.kills === before + foes.length - 1, 'Advanced with a survivor')
          if (i === 4) check(blocked(), 'Pass unlocked before last kill')
          defeat(foes[0])
          for (let j = 0; j < 245 && qa.state.foes === foes && !g.route && qa.state.mode === 'play'; j++)
            qa.update(1 / 60)
          if (i === 4) check(!blocked() && !barrier.visible, 'Pass did not open')
          if (i === 8 || i === 9) {
            check(
              qa.state.foes !== foes && !g.route && g.wave === 8 && g.raidWave === i - 6,
              'Wave transition',
            )
            return { at, pack: pack.join(' '), more: true }
          }
          if (i === 10) {
            check(g.route?.name === 'REACH CAVE ENTRANCE', 'Wrong last destination')
            for (let n = 0; n < 180; n++) qa.update(1 / 60)
            check(
              g.route && qa.state.foes.every((e) => !e.vex && e.life <= 0),
              'Vex appeared without an approach',
            )
          }
          if (i === 11) check(qa.state.mode === 'result' && g.kills === 73, 'No victory ' + g.kills)
          else check(g.route && g.route.path.length, 'No next objective')
          return { at, pack: pack.join(' '), goal: g.route?.name }
        },
        { i, name },
      )
      console.log(name, stage)
      if (stage.more) continue
      if (!stage.goal) break
      const travel = await page.evaluate(() => {
        const { g, player } = qa.state,
          p = player.root.position
        const key = (code, down) =>
          window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
        const snap = (q) => q.toArray().map((n) => +n.toFixed(2)),
          visited = []
        key('KeyW', true)
        g.pitch = -0.06
        for (let j = 0; g.route && j < 3300; j++) {
          const q = g.route.path[0] || g.route
          g.yaw = Math.atan2(p.x - q.x, p.z - q.z)
          qa.update(1 / 60)
          if (j % 90 === 0) visited.push([snap(p), snap(q)])
        }
        key('KeyW', false)
        if (g.route) throw Error('Route blocked ' + g.route.name + ' ' + JSON.stringify(visited.slice(-6)))
        return visited.length
      })
      console.log('Reached', stage.goal, travel)
    }
    await page.evaluate(() => {
      qa.start('raid')
      const barrier = qa.state.scene.getObjectByName('Switchback rockfall')
      if (!barrier.visible || qa.state.g.wave !== 1) throw Error('Raid reset failed')
      qa.menu()
      if (barrier.visible) throw Error('Menu barrier leak')
      for (const mode of [true, false]) {
        qa.start(mode, 3)
        if (barrier.visible || qa.nearby(qa.state.player.root.position).some((b) => b.rockslide))
          throw Error('Unrelated mode blocked')
      }
    })
    if (errors.length) throw Error(errors.join('\n'))
  },
  'index',
  { viewport: { width: 960, height: 540 } },
  157,
)
