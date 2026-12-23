// Exercise the actual release pose and the same flying projectiles used by
// both teams. Keep the actors in place to measure the predicted landing.
require('./test.cjs')(async (page) => {
  const stats = await page.evaluate(() => {
    document.getElementById('game').requestPointerLock = () => {}
    const sounds = [],
      report = []
    qa.audio.start = () => {}
    qa.audio.play = (name) => sounds.push([name, qa.state.g.time])
    const check = (ok, message) => {
      if (!ok) throw Error(message)
    }
    const { eq, player } = qa.state,
      p = player.root.position
    const setup = (z = 0, water = false) => {
      qa.start()
      const { g, foes } = qa.state
      // Use the central aisle or the open shallows between the wreck and catwalk.
      const y = water ? -4.5 : 0,
        offset = water ? 39 : 0
      p.set(0, y, 14 + offset)
      sounds.length = 0
      const [e, other] = foes
      e.root.position.set(0, y, z + offset)
      e.life = 90
      other.root.position.set(0, y, 14.45 + offset)
      other.life = 90
      const sol = eq.aimGrenade(e, p)
      check(sol, 'Missing open throw at ' + z)
      e.root.rotation.y = sol.yaw
      const tick = (dt) => {
        g.time += dt
        eq.update(dt)
        e.pose({ t: g.time, pitch: sol.pitch, toss: e.toss })
      }
      return { e, g, other, sol, tick }
    }
    for (const hz of [30, 60, 120])
      for (const z of [6, 0, -4]) {
        const { e, g, other, sol, tick } = setup(z),
          dt = 1 / hz
        check(eq.throwEnemy(e, sol) && !eq.throwEnemy(e, sol), 'Overlapping windups')
        const a = eq.grenades[0]
        check(e.toss > 0 && a.held && a.hostile && a.owner === e, 'Incorrect allegiance')
        for (let i = 0; i < hz / 2 - 1; i++) tick(dt)
        const hand = e.skin.skeleton.getBoneByName('handL')
        check(
          a.held &&
            hand.getWorldPosition(p.clone()).distanceTo(a.root.getWorldPosition(p.clone())) < 0.14,
          'Detached hand',
        )
        check(!eq.danger(p), 'False warning before release')
        tick(dt)
        const alert = eq.danger(p, 7, true)
        check(!a.held && Math.abs(a.velocity.length() - 15.75) < 0.001, 'Launch speed changed')
        check(alert && alert.hostile && alert.grenade === a && alert.time > 1, 'Missing warning')
        const miss = sol.impact.distanceTo(alert.point)
        check(miss < 0.45, 'Throw did not follow planned path ' + miss)
        for (let i = 0; i < hz * 3 && eq.grenades.length; i++) {
          tick(dt)
          check(
            a.bounces <= 2 && a.impact.distanceTo(alert.point) < 0.001,
            'Hostile warning drifted during a rebound',
          )
        }
        const bounce = sounds.filter((x) => x[0] === 'bounce'),
          blast = sounds.filter((x) => x[0] === 'blast')
        check(!e.toss && !eq.grenades.length && !eq.danger(p), 'Throw not cleared')
        check(
          a.bounces === 2 && bounce.length === 2 && bounce[1][1] > bounce[0][1],
          'Incorrect enemy rebound count',
        )
        check(
          blast.length === 1 && Math.abs(blast[0][1] - bounce[0][1] - 1) < 0.0001,
          'Incorrect fuse',
        )
        check(
          a.root.position.distanceTo(alert.point) < 0.001,
          'Enemy detonation missed its forecast',
        )
        check(Math.abs(blast[0][1] - 0.5 - alert.time) <= dt + 0.001, 'Incorrect danger ETA')
        check(
          g.hp >= 45 && g.hp < 100 && other.life < 90 && e.life === 90,
          'Incorrect splash damage',
        )
        report.push({
          hz,
          distance: 14 - z,
          bounces: a.bounces,
          miss: +miss.toFixed(3),
          damage: 100 - g.hp,
        })
      }
    for (const hz of [30, 60, 120]) {
      const { e, sol, tick } = setup(6, true),
        dt = 1 / hz
      check(eq.throwEnemy(e, sol), 'No hostile throw in shallows')
      const a = eq.grenades[0]
      for (let i = 0; i < hz / 2; i++) tick(dt)
      const alert = eq.danger(p, 7, true)
      check(alert && alert.point.distanceTo(sol.impact) < 0.45, 'Incorrect hostile splash warning')
      for (let i = 0; i < hz * 2 && eq.grenades.length; i++) tick(dt)
      const splash = sounds.filter((x) => x[0] === 'splash'),
        blast = sounds.filter((x) => x[0] === 'blast')
      check(
        a.water && a.bounces === 0 && a.fuse === 0 && !eq.grenades.length,
        'Hostile grenade bounced on water',
      )
      check(
        splash.length === 1 &&
          blast.length === 1 &&
          Math.abs(blast[0][1] - splash[0][1] - 0.06) <= dt + 0.001,
        'Wrong hostile splash delay',
      )
      check(
        Math.abs(blast[0][1] - 0.5 - alert.time) <= dt + 0.001 &&
          a.root.position.distanceTo(alert.point) < 0.001,
        'Incorrect hostile splash forecast',
      )
    }
    {
      // Return a live shell to a shooter who has fallen below the waterline.
      const { e, g, sol, tick } = setup(6, true),
        dt = 1 / 120
      eq.throwEnemy(e, sol)
      const a = eq.grenades[0]
      for (let i = 0; i < 60; i++) tick(dt)
      e.root.position.y = -6.2
      a.root.position.copy(p)
      a.root.position.z -= 0.75
      a.root.position.y += 1
      g.primary = 1
      g.block = true
      const save = Math.random
      try {
        Math.random = () => 0.1
        tick(dt)
      } finally {
        Math.random = save
      }
      const alert = eq.danger(p, 24),
        t = g.time
      check(a.reflected?.aimed && alert?.grenade === a, 'Missing return warning')
      for (let i = 0; i < 120 && eq.grenades.length; i++) tick(dt)
      const splash = sounds.filter((x) => x[0] === 'splash'),
        blast = sounds.filter((x) => x[0] === 'blast')
      check(
        a.water && !eq.grenades.length && splash.length === 1 && blast.length === 1,
        'Return did not burst once in water',
      )
      check(Math.abs(blast[0][1] - splash[0][1] - 0.06) <= dt + 0.001, 'Wrong return delay')
      check(
        Math.abs(blast[0][1] - t - alert.time) <= dt + 0.001 &&
          a.root.position.distanceTo(alert.point) < 0.001,
        'Incorrect return forecast',
      )
    }
    {
      // The Brute's motorized projectile keeps its immediate impact fuse.
      qa.start()
      while (!qa.state.foes.some((a) => a.brute) && qa.state.g.wave < qa.state.g.waveCount)
        qa.wave()
      const { foes, g } = qa.state,
        e = foes.find((a) => a.brute)
      e.root.position.set(0, 0.24, 59)
      p.set(0, -4.5, 69)
      const sol = eq.aimGrenade(e, p)
      check(sol, 'No clear line from the pier to the sea')
      sol.impact.y = -4.4
      e.root.rotation.y = sol.yaw
      check(eq.throwEnemy(e, sol), 'No rocket in shallows')
      const a = eq.grenades[0]
      p.x = 6
      sounds.length = 0
      for (let i = 0; i < 180 && eq.grenades.length; i++) {
        g.time += 1 / 120
        eq.update(1 / 120)
      }
      const splash = sounds.filter((x) => x[0] === 'splash'),
        blast = sounds.filter((x) => x[0] === 'blast')
      check(
        a.rocket &&
          a.water &&
          splash.length === 1 &&
          blast.length === 1 &&
          blast[0][1] === splash[0][1],
        'Delayed rocket impact',
      )
    }
    {
      const { e, sol, tick } = setup()
      eq.throwEnemy(e, sol)
      tick(0.1)
      e.life = 0
      tick(0.1)
      check(!e.toss && !eq.grenades.length, 'Killed sentinel still holding grenade')
    }
    {
      const { e, sol, tick } = setup()
      check(eq.deploy(), 'Could not place sentry')
      eq.throwEnemy(e, sol)
      for (let i = 0; i < 30; i++) tick(1 / 60)
      e.life = 0
      for (let i = 0; i < 150; i++) tick(1 / 60)
      check(
        !eq.grenades.length && eq.turret.hp < 100,
        'Launched explosive lost on death or missed sentry',
      )
    }
    {
      const { e, sol, tick } = setup()
      eq.beginGrenade()
      eq.throwEnemy(e, sol)
      for (let i = 0; i < 31; i++) qa.movePlayer(1 / 60)
      const friendly = eq.grenades.find((x) => !x.hostile)
      check(eq.grenades.length === 2 && friendly.impact, 'Overlapping teams did not release')
      check(
        eq.danger(friendly.impact)?.grenade === friendly && !eq.danger(friendly.impact, 5, true),
        'Friendly blast filtering',
      )
      eq.clear()
      check(!e.toss && !eq.grenades.length && !eq.throwing, 'Incomplete reset')
    }
    return report
  })
  console.log(stats)
}, 'index')
