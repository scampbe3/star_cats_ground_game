// Run after building index.html in development mode. These walks only set
// the starting position and heading. W and a single Space use real inputs.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const key = (code, down) =>
        window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
      const check = (ok, why) => {
        if (!ok) throw Error(why)
      }
      qa.start(true)
      const v = (x, y, z) => qa.state.player.root.position.clone().set(x, y, z)
      const underside = (x, z) => qa.range(v(x, -1, z), v(0, 1, 0), 12)
      for (const x of [21.56, 22.6, 23, 24.44]) {
        check(underside(x, -8) === 12, 'Blocked breach at x=' + x)
        check(underside(x, 9) < 3, 'Intact vault missing at x=' + x)
      }
      for (const x of [21.54, 24.46]) check(underside(x, -8) < 3, 'Missing lip at x=' + x)
      for (const sign of [-1, 1]) {
        const hit = qa.range(v(8 + sign * 1.72, 34.23, -95), v(0, 0, sign), 5)
        check(Math.abs(hit - 1.4) < 0.02, 'Missing highland cover ' + sign + ' at distance ' + hit)
      }
      // The two-metre setback leaves a six-metre climb out of the arena.
      for (const z of [-8, 9])
        for (let x = 12; x <= 18; x += 0.25) {
          check(Math.abs(qa.ground(x, z) - 0.4 * (x - 12)) < 0.001, 'Abrupt approach at ' + [x, z])
        }
      const paths = [
        ['heights', 8, -95, 18],
        ['intact', 23, 9, 8],
        ['jump', 23, -8, 8],
        ['fall', 23, -8, 8],
        ['canal', 23, 0, 15],
      ]
      const passed = []
      for (const hz of [30, 60, 120])
        for (const sign of [1, -1])
          for (const [name, x, z, r] of paths) {
            qa.start(true)
            const { player, g } = qa.state,
              p = player.root.position
            const canal = name === 'canal'
            p.set(x - (canal ? 0 : sign * r), 0, z - (canal ? sign * r : 0))
            p.y = qa.ground(p.x, p.z)
            g.yaw = canal ? (sign > 0 ? Math.PI : 0) : (-sign * Math.PI) / 2
            const progress = () => sign * (canal ? p.z - z : p.x - x)
            const verify = (ok, why) =>
              check(ok, [name, hz + 'Hz', sign, why, 'at', p.toArray()].join(' '))
            key('KeyW', true)
            let jumped = false,
              landed = false
            for (let i = 0; i < 10 * hz; i++) {
              if (name === 'jump' && !jumped && progress() >= -1.866) {
                key('Space', true)
                key('Space', false)
                jumped = true
              }
              qa.movePlayer(1 / hz)
              const u = progress()
              verify(!g.jetTime && !g.climb, 'Unintended jet or mantle')
              if (name === 'fall') {
                verify(u < 1.45 || p.y < 0, 'Walked across breach')
                if (g.grounded && p.y < -2.39) {
                  landed = true
                  break
                }
              } else {
                if (canal) verify(Math.abs(p.y + 2.4) < 0.02, 'Canal floor obstructed')
                else if (Math.abs(u) < (name === 'heights' ? 14.95 : 4.95)) {
                  const h = name === 'heights' ? 33 : 2.4
                  verify(p.y >= h - 0.01, 'Fell through deck')
                  if (u > 1.45 && g.grounded && Math.abs(p.y - h) < 0.01) landed = true
                }
                if (u >= r - 0.12) break
              }
            }
            key('KeyW', false)
            if (name !== 'fall') verify(progress() >= r - 0.12, 'Did not reach other bank')
            if (!canal) verify(landed, 'Did not land on expected surface')
            passed.push([hz, sign, name])
          }
      return passed.length
    })
    console.log('Span collision checks and ' + report + ' traversal tests passed')
  },
  'index',
  {},
  832,
)
