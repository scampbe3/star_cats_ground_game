// Exercise repeat jumps into the actual mountain faces, including
// glancing approaches that used to turn steep triangles into stairs.
require('./test.cjs')(
  async (page) => {
    const results = await page.evaluate(() => {
      const key = (code, on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
      const tap = (code) => {
        key(code, true)
        key(code, false)
      }
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const log = []
      const trunk = qa.boxes.find(
        (b) =>
          b.tree &&
          b.z < -48 &&
          b.h - qa.ground(b.x, b.z) > 4 &&
          Math.abs(qa.ground(b.x + 0.9, b.z) - qa.ground(b.x - 0.9, b.z)) < 0.4,
      )
      for (const hz of [30, 60, 120]) {
        for (const [x, y, z, limit] of [
          [trunk.x, trunk.h + 1.5, trunk.z, trunk.h - 1],
          [57.5, qa.ground(57.5, -63.5) + 0.85, -63.5, 11.5],
        ]) {
          qa.start(true)
          const { player, g } = qa.state,
            p = player.root.position
          p.set(x, y, z)
          g.grounded = g.jetAvailable = false
          for (let n = 0; n < hz * 3; n++) {
            qa.movePlayer(1 / hz)
            if (g.jetAvailable && p.y > limit) throw Error('False landing ' + [hz, ...p.toArray()])
          }
          if (!g.grounded || p.y > limit)
            throw Error('Failed to slide clear ' + [hz, ...p.toArray()])
        }
      }
      const sites = [
        // Start x,z, heading, maximum allowed height.
        [-61, -54, Math.PI / 2, 15],
        [-36, -68, 0, 15],
        [70, -54, 0, 14],
        [77, -66, 0, 21],
        [70, -79, 0, 28],
      ]
      for (const hz of [30, 60, 120])
        for (const [x, z, yaw, limit] of sites)
          for (const angle of [0, 0.22, -0.22]) {
            qa.start(true)
            const { player, g } = qa.state,
              p = player.root.position
            p.set(x, qa.ground(x, z), z)
            key('KeyW', true)
            key('ShiftLeft', true)
            let peak = p.y,
              jumps = 0,
              jets = 0,
              grabs = 0
            const check = (ok, msg) => {
              if (!ok)
                throw Error(
                  msg + ' ' + JSON.stringify({ x, z, hz, angle, p, peak, jumps, jets, grabs }),
                )
            }
            for (let n = 0; n < 5 * hz; n++) {
              g.yaw = yaw + angle * Math.cos((n / hz) * 2.7)
              if (n === Math.round(hz * 0.35) || (n > hz && g.grounded)) {
                tap('Space')
                jumps++
              } else if (!g.grounded && g.jetAvailable && g.speedY < 0.3) tap('Space')
              if (n === Math.round(hz * 1.58)) tap('KeyF')
              const ready = g.jetAvailable
              qa.movePlayer(1 / hz)
              if (ready && !g.jetAvailable && g.jetTrail) jets++
              if (g.climb) grabs++
              peak = Math.max(peak, p.y)
              check(peak < limit, 'Scaled mountain')
              check(p.y >= qa.ground(p.x, p.z) - 0.001, 'Inside rock')
            }
            key('KeyW', false)
            key('ShiftLeft', false)
            for (let i = 0; i < 2 * hz; i++) qa.movePlayer(1 / hz)
            check(g.grounded, 'No footing after release')
            log.push({ x, z, hz, angle, peak, jumps, jets, grabs })
          }
      return log
    })
    console.log(
      'Mountain approaches',
      results.length,
      'boosts',
      results.reduce((a, b) => a + b.jets, 0),
    )
  },
  'index',
  {},
  872,
)
