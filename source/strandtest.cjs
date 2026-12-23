// Follow the worn strip continuously between the paving and the dock.
require('./test.cjs')(
  async (page) => {
    const { pierWalk } = await import(
      'data:text/javascript;base64,' + require('fs').readFileSync('strand.js').toString('base64')
    )
    const results = await page.evaluate((path) => {
      const key = (code, on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
      game.requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const runs = []
      for (const hz of [30, 60, 120])
        for (const sprint of [false, true])
          for (const reverse of [false, true]) {
            qa.start(true)
            const { g, player } = qa.state,
              p = player.root.position
            const way = [[-36.5, 10], ...path, [-46, 34]]
            if (reverse) way.reverse()
            const [x, z] = way[0]
            p.set(x, reverse ? -3.12 : qa.ground(x, z), z)
            const check = (ok, what) => {
              if (!ok) throw Error(what + ' ' + JSON.stringify({ p, hz, sprint, reverse }))
            }
            key('KeyW', true)
            key('ShiftLeft', sprint)
            for (const [x, z] of way.slice(1)) {
              let n = 0
              while (Math.hypot(p.x - x, p.z - z) > 0.53) {
                g.yaw = Math.atan2(p.x - x, p.z - z)
                qa.movePlayer(1 / hz)
                check(g.grounded && !g.climb && !g.jetTrail, 'Lost footing on dock trail')
                check(n++ < hz * 3, 'Blocked approaching ' + [x, z])
              }
            }
            key('ShiftLeft', false)
            key('KeyW', false)
            check(Math.abs(p.y - (reverse ? 4 : -3.12)) < 0.01, 'Wrong floor')
            runs.push(g.time)
          }
      return runs.length
    }, pierWalk)
    console.log('Pier trail walks and sprints', results)
  },
  'index',
  {},
  272,
)
