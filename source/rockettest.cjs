// Run the actual wrist pose, projectile, guard and splash logic in isolation.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      game.requestPointerLock = () => {}
      const sounds = [],
        rows = []
      qa.audio.start = () => {}
      qa.audio.play = (name) => sounds.push(name)
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      function setup() {
        qa.start()
        while (!qa.state.foes.some((a) => a.brute) && qa.state.g.wave < qa.state.g.waveCount)
          qa.wave()
        const { g, eq, foes, company, player } = qa.state
        const e = foes.find((a) => a.brute),
          p = player.root.position
        check(e?.rocketMuzzle, 'No Brute with wrist launcher in survival')
        for (const a of foes) if (a !== e) a.life = 0
        p.set(0, 0, 14)
        e.root.position.set(0, 0, 0)
        const sol = eq.aimGrenade(e, p)
        check(sol, 'No shot in open aisle')
        e.heading = e.root.rotation.y = sol.yaw
        const tick = (dt) => {
          g.time += dt
          if (e.toss && e.life > 0) company.update(e, dt)
          eq.update(dt)
        }
        sounds.length = 0
        return { g, e, p, sol, eq, tick, squad: company.squad }
      }
      for (const hz of [30, 60, 120])
        for (const mode of ['hit', 'rear', 'dodge', 'splash', 'return', 'miss', 'rebound']) {
          const { g, e, p, sol, eq, tick } = setup(),
            dt = 1 / hz,
            hp = e.life
          const guarded = !['hit', 'dodge'].includes(mode)
          if (guarded) {
            window.dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }))
            for (const type of ['mousedown', 'mouseup'])
              game.dispatchEvent(new MouseEvent(type, { button: 1, bubbles: true }))
            check(g.block, 'Guard inactive')
          }
          check(eq.throwEnemy(e, sol) && !eq.throwEnemy(e, sol), 'Duplicate launch')
          const a = eq.grenades[0]
          check(a.rocket && a.held && a.root.parent === e.rocketMuzzle, 'Incorrect launch node')
          for (let i = 0; i < hz / 2 - 1; i++) tick(dt)
          check(a.held && !eq.danger(p), 'Premature release')
          tick(dt)
          const start = a.root.position.clone(),
            vel = a.velocity.clone()
          check(!a.held && a.hostile && eq.danger(p)?.grenade === a, 'Missing launch warning')
          check(
            start.distanceTo(e.rocketMuzzle.getWorldPosition(p.clone())) < 0.001,
            'Wrist origin drift',
          )
          check(
            e.rocketMuzzle.getWorldDirection(p.clone()).dot(vel.clone().normalize()) > 0.997,
            'Muzzle axis',
          )
          check(sounds.includes('jet') && Math.abs(vel.length() - 18) < 0.001, 'Missing motor')
          if (mode === 'dodge') p.x = 6
          if (mode === 'rear') g.yaw = Math.PI
          if (mode === 'splash') p.x = 2
          if (mode === 'rebound') {
            // Intercept beside a crate with the sender now behind it. Even a
            // successful parry must not shield Rose from the nearby explosion.
            e.root.position.set(30, 2.4, -16.8)
            p.set(30, 2.4, -9.9)
            a.root.position.copy(p)
            a.root.position.y += 1.1
            a.root.position.z -= 0.68
          }
          const save = Math.random
          try {
            Math.random = () => (mode === 'miss' ? 0.2 : 0.199999)
            for (let i = 0; i < hz * 3 && eq.grenades.length; i++) {
              tick(dt)
              if (!a.reflected && eq.grenades.length) {
                check(vel.distanceTo(a.velocity) < 0.00001, 'Homing or gravity on straight rocket')
                check(
                  start
                    .clone()
                    .addScaledVector(vel, dt * (i + 1))
                    .distanceTo(a.root.position) < 0.001,
                  'Flight drift',
                )
              }
            }
          } finally {
            Math.random = save
          }
          // A very close explosion can finish before the arm retracts.
          for (let i = 0; i < hz * 0.35 && e.toss; i++) tick(dt)
          check(
            !eq.grenades.length && !e.toss && !a.bounces && !eq.danger(p),
            'Flight did not end cleanly ' + mode,
          )
          check(sounds.filter((n) => n === 'blast').length === 1, 'Wrong number of explosions')
          const reflected = mode === 'return' || mode === 'miss' || mode === 'rebound'
          check(
            !!a.reflected === reflected && g.stamina === (reflected ? 95 : 100),
            'Incorrect reflection cost',
          )
          if (reflected) check(a.reflected.aimed === (mode !== 'miss'), 'Incorrect reflection odds')
          check(mode === 'return' ? e.life < hp : e.life === hp, 'Incorrect sender damage')
          const splash = mode === 'splash' || mode === 'rebound'
          check(
            mode === 'hit' || mode === 'rear'
              ? g.hp === 58
              : splash
                ? g.hp > 58 && g.hp < 100
                : g.hp === 100,
            'Damage ' + mode + ' ' + g.hp,
          )
          rows.push({ hz, mode, hp: g.hp, senderDamage: hp - e.life })
        }
      {
        const { e, p, eq, tick, sol, g } = setup()
        e.root.position.set(30, 2.4, -9)
        p.set(30, 2.4, -16.8)
        check(!eq.aimGrenade(e, p), 'Brute targeted through solid cover')
        // Force a stale solution so the independent physical sweep must stop it.
        sol.impact.copy(p)
        sol.impact.y += 0.94
        sol.yaw = e.heading = e.root.rotation.y = Math.PI
        eq.throwEnemy(e, sol)
        const a = eq.grenades[0],
          hp = e.life
        for (let i = 0; i < 90; i++) tick(1 / 60)
        check(
          !eq.grenades.length && a.root.position.z > -12.1 && a.root.position.z < -11.9,
          'Crate sweep',
        )
        check(g.hp === 100 && e.life === hp && sounds.includes('blast'), 'Cover or self damage')
      }
      {
        const { e, g, eq, tick, sol, squad } = setup()
        g.time = squad.seen = 10
        e.canSee = true
        for (let i = 0; i < 40 && !e.toss; i++) {
          e.grenadeCheck = 0
          squad.grenade(e)
        }
        check(
          eq.grenades[0]?.rocket && e.grenades === 0 && squad.grenadeAt >= g.time + 6.25,
          'Secondary scheduling',
        )
        tick(0.1)
        e.life = 0
        tick(0.1)
        check(!eq.grenades.length && !e.toss, 'Dead Brute retained loaded rocket')
        e.life = 100
        eq.throwEnemy(e, sol)
        for (let i = 0; i < 33; i++) tick(1 / 60)
        check(!eq.grenades[0]?.held, 'Flight reset setup')
        eq.clear()
        check(!eq.grenades.length && !e.toss, 'Rocket survived reset')
      }
      return rows
    })
    console.table(report)
  },
  'index',
  {},
  144,
)
