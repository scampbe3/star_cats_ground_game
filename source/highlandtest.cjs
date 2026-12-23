// Explore the cross slopes at the bridge and continue uphill to the
// clearing above the houses using the real walking and sprint controls.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.play = qa.audio.start = () => {}
      const key = (code, on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const paths = [
        [
          [33, -91.5],
          [26, -91.5],
          [24.5, -93.3],
          [22, -94.8],
        ],
        [
          [-19, -95],
          [-20.5, -97],
          [-22, -100],
          [-23, -101.5],
        ],
        [
          [-20.5, -97],
          [-22, -96],
          [-24, -94.5],
          [-25, -94],
        ],
        [
          [-93, -67],
          [-93.5, -71],
          [-95.2, -76],
          [-94.8, -79],
          [-92.3, -82],
          [-89, -86],
          [-88.5, -91.5],
        ],
      ]
      let trips = 0
      for (const hz of [30, 60, 120])
        for (const run of [false, true])
          for (const back of [false, true]) {
            for (const route of paths) {
              qa.start(true)
              const { player, g } = qa.state,
                p = player.root.position
              const [start, ...destinations] = back ? [...route].reverse() : route
              p.set(start[0], start[0] === 22 ? 33 : qa.ground(...start), start[1])
              key('KeyW', true)
              key('ShiftLeft', run)
              for (const [x, z] of destinations) {
                let i = 0
                while (Math.hypot(p.x - x, p.z - z) > 0.49 && i++ < 3 * hz) {
                  g.yaw = Math.atan2(p.x - x, p.z - z)
                  qa.movePlayer(1 / hz)
                  check(
                    g.grounded && !g.climb,
                    'Lost footing ' + [hz, run, back, x, z, ...p.toArray()],
                  )
                }
                check(
                  Math.hypot(p.x - x, p.z - z) < 0.5,
                  'Blocked ' + [hz, run, back, x, z, ...p.toArray()],
                )
              }
              key('KeyW', false)
              key('ShiftLeft', false)
              trips++
            }
          }
      // A return path should open onto a bank, with no narrow peak ahead.
      for (const [x, z] of [
        [91, -67],
        [56, -81],
        [86, -96],
      ]) {
        const neighbours = Math.max(qa.ground(x - 3, z), qa.ground(x + 3, z))
        check(qa.ground(x, z) < neighbours + 0.75, 'Projecting ridge ' + [x, z])
      }
      return { trips, summit: qa.ground(-88.5, -91.5) }
    })
    console.log('Bridge shoulders and house overlook', report)
  },
  'index',
  {},
  416,
)
