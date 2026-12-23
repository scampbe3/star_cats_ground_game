// Walk from the red house into the cave and back. The terrain mesh
// passes overhead here, while the walkable lattice stays at the doorstep.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      game.requestPointerLock = () => {}
      qa.audio.play = qa.audio.start = () => {}
      const key = (on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'KeyW' }))
      const check = (ok, why) => {
        if (!ok) throw Error(why)
      }
      const trips = []
      for (const hz of [30, 60, 120]) {
        qa.start(true)
        const { player, g } = qa.state,
          p = player.root.position
        p.set(-96, 22, -40)
        const point = (x, y, z) => p.clone().set(x, y, z)
        const from = point(-98, 23.4, -33)
        check(qa.clearLine(from, point(-119, 23.4, -33)), 'Blocked tunnel opening')
        check(!qa.clearLine(from, point(-120, 23.4, -33)), 'Missing rockfall')
        check(!qa.clearLine(point(-118, 23, -33), point(-118, 29, -33)), 'Missing vault')
        check(qa.ground(-120, -38) > 31, 'Missing mountain')
        for (let x = -96; x >= -116; x--)
          check(Math.abs(qa.ground(x, -33) - 22) < 0.1, 'Uneven approach ' + x)
        const walk = (x, z, stop = false) => {
          for (let i = 0; i < hz * 6; i++) {
            if (!stop && Math.hypot(p.x - x, p.z - z) < 0.24) return
            g.yaw = Math.atan2(p.x - x, p.z - z)
            qa.movePlayer(1 / hz)
            check(
              g.grounded && !g.climb && Math.abs(p.y - 22) < 0.32,
              'Lost footing ' + p.toArray(),
            )
          }
          check(stop, 'Blocked route ' + [x, z, ...p.toArray()])
        }
        key(true)
        walk(-96, -33)
        walk(-122, -33, true)
        check(p.x < -119.08 && p.x > -119.17, 'Rockfall collision ' + p.toArray())
        trips.push({ hz, end: p.toArray() })
        walk(-118, -33)
        for (const s of [-1, 1]) {
          walk(-118, -33 + 5 * s, true)
          check(Math.abs(p.z + 33 - 2.87 * s) < 0.015, 'Side wall collision ' + p.toArray())
          walk(-118, -33)
        }
        walk(-96, -33)
        walk(-96, -40)
        key(false)
      }
      return trips
    })
    console.log('West tunnel', report)
  },
  'index',
  {},
  6431,
)
