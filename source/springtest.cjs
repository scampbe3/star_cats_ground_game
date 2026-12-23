// Walk both directions along the moving channel, check the headland and
// descend both spillways with normal player input.
require('./test.cjs')(
  async (page) => {
    const { course } = await import(
      'data:text/javascript;base64,' + require('fs').readFileSync('spring.js').toString('base64')
    )
    const stats = await page.evaluate((course) => {
      const input = (on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'KeyW' }))
      const check = (value, label) => {
        if (!value) throw Error(label)
      }
      game.requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const report = []
      for (const hz of [30, 60, 120]) {
        const walk = (x, z, yaw, time) => {
          qa.start(true)
          const { player, g } = qa.state,
            p = player.root.position
          p.set(x, qa.ground(x, z), z)
          const y = p.y
          g.yaw = yaw
          input(true)
          let air = 0
          for (let i = 0; i < hz * time; i++) {
            qa.movePlayer(1 / hz)
            if (!g.grounded) air++
            check(p.y >= qa.ground(p.x, p.z) - 0.002, 'Penetrated bank')
          }
          input(false)
          for (let i = 0; i < hz * 0.5; i++) qa.movePlayer(1 / hz)
          check(g.grounded, 'Unstable landing at ' + p.toArray())
          return { y, air, at: p.toArray(), level: qa.waterAt(p.x, p.z) }
        }
        const yard = walk(-96, -40, Math.PI, 2.18)
        check(
          !yard.air && yard.at[2] > -31 && Math.abs(yard.at[1] - 22) < 0.85,
          'Truncated yard ' + JSON.stringify(yard),
        )
        const lip = walk(8, -120, Math.PI, 2.75)
        const beach = walk(-66, -9.95, Math.PI, 3.61)
        check(
          lip.y > 39 && lip.air && lip.level > 7.5 && lip.at[1] < lip.level && lip.at[1] > 7,
          'Missed pool ' + JSON.stringify(lip),
        )
        check(
          beach.y > 2 && beach.air && beach.level === -4.15 && beach.at[1] < beach.level,
          'Missed surf ' + JSON.stringify(beach),
        )
        const shore = walk(-66, 6.18, -Math.PI * 0.76, 5.95)
        check(
          !shore.air && shore.at[0] > -49 && shore.at[2] > 24,
          'Shore route ' + JSON.stringify(shore),
        )
        for (const direction of [1, -1]) {
          const route = course.slice(1)
          route.push([-66, -1])
          if (direction < 0) route.reverse()
          qa.start(true)
          const { player, g } = qa.state,
            p = player.root.position
          const [x, z] = route[0]
          p.set(x, qa.ground(x, z), z)
          input(true)
          let depth = 0
          for (const [x, z] of route.slice(1)) {
            let frames = 0
            while (Math.hypot(p.x - x, p.z - z) > 0.51 && frames++ < hz * 5) {
              g.yaw = Math.atan2(p.x - x, p.z - z)
              qa.movePlayer(1 / hz)
              depth = qa.waterAt(p.x, p.z) - p.y
              check(
                depth > 0.06 && depth < 0.59 && g.grounded && !g.climb,
                'Interrupted wading ' + [hz, direction, ...p.toArray(), depth],
              )
            }
            check(frames < hz * 5, 'Blocked at ' + p.toArray())
          }
          input(false)
        }
        report.push({ hz, yard: yard.at, pool: lip.at, sea: beach.at, shore: shore.at })
      }
      return report
    }, course)
    console.log('Yard and falls', stats)
  },
  'index',
  {},
  739,
)
