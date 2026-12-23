// Play the entire mountain circuit with actual movement, then walk off
// the sea cliff and try to walk back up it at the slowest foot speed.
require('./test.cjs')(
  async (page) => {
    const { traverse } = await import(
      'data:text/javascript;base64,' + require('fs').readFileSync('pass.js').toString('base64')
    )
    const samples = await page.evaluate((stations) => {
      const key = (code, down = true) =>
        window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
      const tap = (code) => {
        key(code)
        key(code, false)
      }
      const check = (ok, why) => {
        if (!ok) throw Error(why)
      }
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const report = []
      for (let x = -112; x <= 112; x++)
        for (let z = 73; z <= 126; z++) {
          check(qa.ground(x, z) < -4.15, 'Offshore terrain survived')
        }
      check(
        qa.boxes.every((b) => b.z - b.d / 2 < 72),
        'Offshore collision survived',
      )
      for (const hz of [30, 60, 120]) {
        const tick = (n = 1) => {
          for (let i = 0; i < n; i++) qa.movePlayer(1 / hz)
        }
        // The centreline misses the shallow slots at the foot of the
        // inner rocks. Cross those from a standstill, including the two
        // reported oblique approaches and a line a boot-width off the wall.
        let crossings = 0
        for (const [low, inside, outward, shotsX, yaw] of [
          [-57, 91, 1, 94, 0.2],
          [-70, 57, -1, 54.5, -0.49],
        ]) {
          const lines = [[shotsX, low - 1.99, yaw]]
          for (let i = 1; i <= 16; i++) lines.push([inside + (outward * i) / 4, low, 0])
          for (const [x, z, heading] of lines)
            for (const run of [false, true])
              for (const back of [false, true]) {
                qa.start(true, 3)
                const { player, g } = qa.state,
                  p = player.root.position
                const length = heading ? 4.2 : 5
                const dx = -Math.sin(heading),
                  dz = -Math.cos(heading)
                const x0 = back ? x + dx * length : x,
                  z0 = back ? z + dz * length : z
                const sign = back ? -1 : 1
                p.set(x0, qa.ground(x0, z0), z0)
                g.yaw = heading + (back ? Math.PI : 0)
                key('KeyW')
                key('ShiftLeft', run)
                let travel = 0
                for (let n = 0; n < 2 * hz && travel < length; n++) {
                  tick()
                  const along = sign * ((p.x - x0) * dx + (p.z - z0) * dz)
                  check(
                    g.grounded &&
                      !g.climb &&
                      along > travel &&
                      Math.abs((p.z - z0) * dx - (p.x - x0) * dz) < 0.002,
                    'Inner trail blocked ' + [hz, run, back, x, z, heading, ...p.toArray()],
                  )
                  travel = along
                }
                key('KeyW', false)
                key('ShiftLeft', false)
                check(travel >= length, 'Short crossing ' + [hz, x, z, heading, travel])
                crossings++
              }
        }
        report.push({ hz, crossings })
        for (const reverse of [false, true]) {
          qa.start(true)
          const { player, g } = qa.state,
            p = player.root.position
          const path = reverse ? [...stations].reverse() : stations
          const [x, z] = path[0]
          p.set(x, qa.ground(x, z), z)
          key('KeyW')
          key('ShiftLeft')
          let summit = 0,
            air = 0,
            bridge = false
          for (const [x, z, y] of path.slice(1)) {
            let n = 0
            while (Math.hypot(p.x - x, p.z - z) > 0.87 && n++ < hz * 8) {
              g.yaw = Math.atan2(p.x - x, p.z - z)
              tick()
              if (!g.grounded) air++
              summit = Math.max(summit, p.y)
              if (Math.abs(p.x - 8) < 0.35 && Math.abs(p.z + 95) < 0.8 && Math.abs(p.y - 33) < 0.05)
                bridge = true
            }
            check(
              Math.hypot(p.x - x, p.z - z) < 0.9,
              'Trail blocked toward ' + [x, z, y] + ' at ' + p.toArray() + ' Hz ' + hz,
            )
            check(Math.abs(p.y - y) < 0.7, 'Trail grade ' + [x, z, y] + ' actual ' + p.toArray())
          }
          key('KeyW', false)
          key('ShiftLeft', false)
          tick(hz)
          check(
            bridge && summit > 34 && g.grounded && air < 0.45 * hz,
            'Missing deck or airborne ' + [bridge, summit, air],
          )
          report.push({ hz, reverse, summit, air, seconds: +g.time.toFixed(2) })
        }
        qa.start(true)
        const { player, g } = qa.state,
          p = player.root.position
        p.set(-96, qa.ground(-96, -40), -40)
        g.yaw = Math.PI
        key('KeyW')
        let peakSpeed = 0
        for (let i = 0; i < hz * 6; i++) {
          tick()
          peakSpeed = Math.max(peakSpeed, -g.speedY)
        }
        key('KeyW', false)
        tick(hz)
        check(
          g.grounded && p.y < -4.15 && peakSpeed > 21,
          'No clear fall to water ' + [peakSpeed, ...p.toArray()],
        )
        g.yaw = 0
        tap('KeyC')
        key('KeyW')
        tick(10 * hz)
        key('KeyW', false)
        check(p.y < -4, 'Crouch scaled cliff at ' + p.toArray())
        report.push({ hz, peakSpeed, coast: p.toArray() })
        qa.start(true)
        p.set(0, -4.5, 68)
        qa.state.g.yaw = Math.PI
        key('KeyW')
        tick(hz * 3)
        key('KeyW', false)
        check(p.z < 72 && p.z > 71, 'Offshore boundary ' + p.toArray())
      }
      return report
    }, traverse)
    console.log('Summit and shore', samples)
  },
  'index',
  {},
  943,
)
