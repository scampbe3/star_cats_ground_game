// Exercise the real drop, target acquisition, dual pistols and projectile impacts.
require('./test.cjs')(
  async (page) => {
    const result = await page.evaluate(() => {
      qa.audio.start = game.requestPointerLock = () => {}
      const sounds = []
      qa.audio.play = (key) => sounds.push(key)
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const report = []
      function deploy(x = -105, z = -37, y = 22) {
        qa.start(false, 2)
        const { g, player, eq, foes } = qa.state,
          e = foes[0],
          s = e.vexState,
          p = player.root.position,
          b = e.root.position
        p.set(x, y, z)
        g.yaw = -Math.PI / 2
        g.floor = y
        window.dispatchEvent(new WheelEvent('wheel', { deltaY: -120 }))
        for (const type of ['mousedown', 'mouseup'])
          game.dispatchEvent(new MouseEvent(type, { button: 2, bubbles: true }))
        const t = eq.turret
        check(t && g.cooldowns[1] === 10, 'Deployment or timer')
        sounds.length = 0
        return { g, p, b, e, s, t, eq }
      }
      for (const hz of [30, 60, 120]) {
        const dt = 1 / hz
        for (const mode of ['front', 'rear', 'far', 'midattack']) {
          const { g, p, b, e, s, t, eq } = deploy()
          const rear = mode === 'rear'
          b.set(mode === 'far' ? -79 : -95, 22, -37)
          e.root.rotation.y = e.heading = -Math.PI / 2
          if (rear) {
            // Put Rose on the opposite side while the stationary unit unfolds.
            for (let i = 0; i < Math.round(hz * 0.5); i++) qa.movePlayer(dt)
            p.set(-86, 22, -37)
            e.root.rotation.y = e.heading = Math.PI / 2
          }
          if (mode === 'midattack') {
            s.mode = 'combo'
            s.duration = 0.59
            s.u = 0.03
          }
          let seenAt,
            hitAt,
            firstFire,
            rounds = 0
          for (let i = 0; i < 3 * hz && eq.turret; i++) {
            qa.update(dt)
            if (t.lastShot >= 0) firstFire ??= g.time
            if (e.attackTurret) {
              check(t.planted && e.pistol && s.mode === 'shoot', 'Invalid pistol response')
              check(
                s.target.distanceTo(t.root.position.clone().setY(t.root.position.y + 0.46)) < 0.001,
                'Wrong target',
              )
              seenAt ??= g.time
            }
            if (t.hp === 50) hitAt ??= g.time
            rounds = sounds.filter((q) => q === 'pistol').length
          }
          const sample = {
            hz,
            mode,
            seenAt,
            firstFire,
            hitAt,
            end: g.time,
            rounds,
            hp: t.hp,
            player: g.hp,
            vex: e.life,
          }
          report.push(sample)
          const msg = JSON.stringify(sample)
          check(
            rear ? seenAt === firstFire : seenAt < 0.55 && (!firstFire || seenAt < firstFire),
            'Detection ' + msg,
          )
          check(
            hitAt > seenAt && t.hp === 0 && !eq.turret && !t.root.parent && rounds >= 2,
            'Failed burst ' + msg,
          )
          check(
            !sounds.includes('blast') && g.hp === 100 && g.cooldowns[1] > 7,
            'Deployment blast or refunded cooldown ' + msg,
          )
          qa.update(dt)
          check(!e.attackTurret, 'Kept aiming after destruction')
        }
        // Behind a freight container, Vex cannot see the unit or receive its fire.
        const { g, p, b, e, s, t, eq } = deploy(29.39, -10.5, 2.4)
        b.set(30, 2.4, -15.8)
        for (let i = 0; i < Math.round(hz * 0.76); i++) {
          b.set(30, 2.4, -15.8)
          e.heading = 0
          qa.update(dt)
          check(!e.attackTurret && t.hp === 100 && t.lastShot === -Infinity, 'Detected through cover')
        }
        check(eq.turret === t, 'Lost covered turret')
        b.set(29.8, 2.4, -6)
        e.heading = Math.PI
        qa.update(dt)
        check(e.attackTurret, 'Failed to reacquire when visible')
        eq.clear()
        qa.update(dt)
        check(!e.attackTurret && !eq.turret, 'Stale lock')
      }
      return report
    })
    console.table(result)
  },
  'index',
  {},
  4207,
)
