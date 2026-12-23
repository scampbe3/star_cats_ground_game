// Continuous unassisted runs, from both bridge mouths to the foot
// of the dish stairs, up to the roof, then the same routes in reverse.
require('./test.cjs')(
  async (page) => {
    const { northApproach, southApproach } = await import(
      'data:text/javascript;base64,' + require('fs').readFileSync('access.js').toString('base64')
    )
    const result = await page.evaluate(
      (routes) => {
        const { player } = qa.state,
          p = player.root.position
        document.getElementById('game').requestPointerLock = () => {}
        qa.audio.play = qa.audio.start = () => {}
        const key = (code, on) =>
          window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
        const results = []
        for (const hz of [30, 60, 120])
          for (const mode of ['walk', 'sprint', 'crouch'])
            for (const route of routes)
              for (const reverse of [false, true]) {
                const way = [
                  ...route,
                  [74, -19.1],
                  [68.5, -19.1],
                  [68.5, -30.23],
                  [71.67, -30.23],
                  [71.78, -26.36],
                  [74, -26.36],
                ]
                if (reverse) way.reverse()
                const north = route[0][1] < 0,
                  label = [hz, mode, north ? 'steps' : 'grass', reverse ? 'down' : 'up'].join(' ')
                const check = (ok, msg) => {
                  if (!ok) throw Error(label + ' ' + msg + ' at ' + p.toArray())
                }
                qa.start(true)
                const { g } = qa.state
                const [x0, z0] = way[0]
                p.set(x0, reverse ? 16.12 : 2.4, z0)
                let prev = p.y,
                  maxPop = 0,
                  air = 0
                const tick = () => {
                  qa.movePlayer(1 / hz)
                  if (!g.grounded) air++
                  check(!g.climb && !g.jetTrail && p.y >= qa.ground(p.x, p.z) - 0.006, 'left route')
                  const camera = p.y + (g.stepView || 0)
                  maxPop = Math.max(maxPop, Math.abs(camera - prev))
                  prev = camera
                }
                if (mode === 'crouch') {
                  key('KeyC', true)
                  key('KeyC', false)
                }
                if (mode === 'sprint') key('ShiftLeft', true)
                key('KeyW', true)
                for (const [x, z] of way.slice(1)) {
                  const start = g.time
                  while (Math.hypot(x - p.x, z - p.z) > 0.56) {
                    g.yaw = Math.atan2(p.x - x, p.z - z)
                    tick()
                    check(g.time - start < 14, 'blocked on approach to ' + [x, z])
                  }
                }
                key('KeyW', false)
                key('ShiftLeft', false)
                for (let i = 0; i < hz * 0.55; i++) tick()
                check(Math.abs(p.y - (reverse ? 2.4 : 16.12)) < 0.01, 'wrong floor')
                check(!air, 'lost contact ' + air)
                check(maxPop < 0.225, 'vertical snap ' + maxPop)
                results.push({ label, seconds: +g.time.toFixed(2), maxPop })
              }
        return {
          trips: results.length,
          maxPop: Math.max(...results.map((t) => t.maxPop)),
          walks: results.filter((t) => t.label.startsWith('60 walk')),
        }
      },
      [northApproach, southApproach],
    )
    console.log('Bridge to satellite station', result)
  },
  'index',
  {},
  752,
)
