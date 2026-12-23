// Approach both exposed ends from the canal floor. A diagonal stride must
// not turn a steep face into a ramp, even at high frame rates.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const key = (code, on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
      const center = 23
      let blocked = 0,
        drops = 0,
        open = 0
      for (const sign of [-1, 1])
        for (const z of [-18, 19]) {
          const point = (d) => {
            const x = center + sign * d
            return qa.state.player.root.position.clone().set(x, qa.ground(x, z), z)
          }
          if (qa.arena.free(point(4.5)) || qa.arena.line(point(3), point(6)))
            throw Error('Sentry can climb ' + [sign, z])
          for (const hz of [30, 60, 120]) {
            for (const yaw of [0, 0.2, -0.2])
              for (const sprint of [false, true]) {
                qa.start(true)
                const { player, g } = qa.state,
                  p = player.root.position
                p.copy(point(3.3))
                g.yaw = (-sign * Math.PI) / 2 + yaw
                key('ShiftLeft', sprint)
                key('KeyW', true)
                for (let i = 0; i < hz; i++) {
                  qa.movePlayer(1 / hz)
                  // Sliding diagonally down the north exit can put the boots a
                  // few centimetres onto the bank before gravity pulls them off.
                  if ((p.x - center) * sign > 4.06 || p.y < qa.ground(p.x, p.z) - 0.001)
                    throw Error('Climbed or clipped ' + [hz, sign, z, yaw, sprint, p.toArray()])
                }
                key('KeyW', false)
                key('ShiftLeft', false)
                blocked++
              }
            qa.start(true)
            const { player, g } = qa.state,
              p = player.root.position
            p.copy(point(5.81))
            g.yaw = (sign * Math.PI) / 2
            key('KeyW', true)
            for (let i = 0; i < hz; i++) qa.movePlayer(1 / hz)
            key('KeyW', false)
            if (
              !g.grounded ||
              Math.abs(p.x - center) > 3 ||
              Math.abs(p.y - qa.ground(p.x, p.z)) > 0.01
            )
              throw Error('Blocked drop ' + [hz, sign, z, p.toArray()])
            drops++
          }
        }
      for (const z of [-27, 28])
        for (const sign of [-1, 1]) {
          qa.start(true)
          const { player, g } = qa.state,
            p = player.root.position
          p.set(center, qa.ground(center, z), z)
          g.yaw = (-sign * Math.PI) / 2
          key('KeyW', true)
          for (let i = 0; i < 90; i++) qa.movePlayer(1 / 60)
          key('KeyW', false)
          if (!g.grounded || (p.x - center) * sign < 6)
            throw Error('Blocked exit ' + [sign, z, p.toArray()])
          open++
        }
      return { blocked, drops, open }
    })
    console.log('Canal banks', report)
  },
  'index',
  {},
  731,
)
