// Exercise Vex through actual Survival inputs, projectile travel and shotgun hits.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      qa.audio.start = qa.audio.play = qa.audio.charge = game.requestPointerLock = () => {}
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const mouse = (down) =>
        game.dispatchEvent(new MouseEvent(down ? 'mousedown' : 'mouseup', { button: 0, bubbles: true }))
      const out = []
      for (const hz of [30, 60, 120]) {
        const dt = 1 / hz
        function start(distance) {
          qa.start(false, 2)
          const { g, foes, player, shots } = qa.state,
            e = foes[0],
            s = e.vexState,
            p = player.root.position,
            b = e.root.position
          if (distance) {
            p.set(-105, 22, -37)
            b.set(p.x + distance, 22, -37)
            e.heading = e.root.rotation.y = -Math.PI / 2
            g.floor = 22
          }
          const tick = () => {
            const d = Math.hypot(p.x - b.x, p.z - b.z)
            g.yaw = Math.atan2(p.x - b.x, p.z - b.z) + Math.asin(Math.min(0.8, 0.825 / d))
            // Aim at the torso so the shell tests guard break at every frame
            // rate. Pellets deflected above the collar no longer load the guard.
            g.pitch = Math.atan2(b.y - p.y - 0.8, d)
            qa.update(dt)
          }
          return { g, e, s, p, b, tick, shots }
        }
        const { g, e, s, p, b, tick, shots } = start(23)
        const seen = new Set(),
          times = []
        let interrupted = false,
          advanced = 0,
          sawPair = false,
          broken = false,
          started = 0
        // Keep the stationary target alive for all 46 real impacts.
        g.hp = 500
        g.hurtCd = 20
        for (let i = 0; i < 9 * hz; i++) {
          const d = b.distanceTo(p),
            mode = s.mode
          if (i === Math.ceil(0.85 * hz)) mouse(true)
          tick()
          if (i === Math.ceil(0.85 * hz)) check(mode === 'shoot', 'Expected an open volley ' + [hz, mode])
          if (mode === 'shoot' && s.mode === 'guard') interrupted = true
          if (mode === 'guard' && s.mode === 'stagger') broken = true
          if (e.guarding && s.bracing) advanced += d - b.distanceTo(p)
          if (s.mode === 'rapid') {
            if (mode !== 'rapid') started = g.time - dt
            sawPair ||= e.light.visible && e.offLight.visible
            const fresh = shots.filter((shot) => !seen.has(shot))
            if (fresh.length) {
              check(fresh.length === 1, 'More than one bolt per beat')
              const shot = fresh[0],
                m = times.length % 2 ? e.offMuzzle : e.muzzle
              const origin = shot.a.position.clone().addScaledVector(shot.dir, -shot.speed * dt)
              check(
                origin.distanceTo(m.getWorldPosition(p.clone())) < 0.025,
                'Wrong pistol or detached muzzle',
              )
              check(shot.sender === e && shot.damage === 8 && shot.speed === 41, 'Wrong projectile')
              check(m.getWorldDirection(p.clone()).dot(shot.dir) > 0.995, 'Misaligned aim')
              const time = g.time - started,
                deadline = 0.48 + times.length * 0.09
              check(
                time >= deadline - 1e-6 && time < deadline + dt + 1e-6,
                'Firing time drift ' + [hz, time, deadline],
              )
              times.push(time)
            }
          }
          for (const shot of shots) seen.add(shot)
          if (started && s.mode !== 'rapid') break
        }
        mouse(false)
        check(interrupted && advanced > 1.5 && broken, 'Guard did not interrupt and advance through release')
        check(g.shots === 1 && g.hits === 1 && e.life === e.max, 'Charge bypassed the crossed blades')
        check(sawPair && !e.offLight.visible && times.length === 46, 'Incomplete stream ' + times.length)
        const span = times.at(-1) - times[0]
        check(Math.abs(span - 4.05) <= dt && Math.abs(g.time - started - 4.89) <= dt, 'Wrong stream length')
        check(g.hp < 450 && g.hp > 300, 'Unexpected overlapping damage')
        // Repeat the setup, then charge in the middle of the stream.
        // Vex should drop the attack for a diagonal sidestep.
        const second = start(23)
        for (let i = 0; i < 4 * hz; i++) {
          if (i === Math.ceil(0.85 * hz)) mouse(true)
          if (i === hz * 3) mouse(false)
          second.tick()
        }
        check(second.s.mode === 'rapid', 'Missing second stream')
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyS' }))
        mouse(true)
        let slip = null,
          forward = 0
        for (let i = 0; i < hz * 1.1; i++) {
          const pos = second.b.clone()
          second.tick()
          if (second.s.mode === 'dodge' && second.g.charge) {
            slip ??= pos
            forward = slip.distanceTo(second.p) - second.b.distanceTo(second.p)
            check(!second.e.guarding && !second.e.roll, 'Sidestep became invulnerable')
          }
        }
        mouse(false)
        dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyS' }))
        check(slip && forward > 0.5, 'Expected an advancing sidestep ' + [hz, forward, second.s.mode])
        const early = start(23)
        for (let i = 0; i <= hz; i++) early.tick()
        mouse(true)
        for (let i = 0; i < Math.round(0.29 * hz); i++) early.tick()
        mouse(false)
        early.tick()
        check(
          early.g.shots === 1 && early.e.life < early.e.max && !early.e.guarding,
          'Early release read instantly',
        )
        out.push({
          hz,
          advanced,
          forward,
          count: times.length,
          span,
          earlyDamage: early.e.max - early.e.life,
        })
      }
      return out
    })
    console.log(JSON.stringify(report))
  },
  'index',
  {},
  144,
)
