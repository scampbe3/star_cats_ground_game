// Test the actual world transforms, not just the steering angle. In
// particular, lookAt can encode a rearward orientation with X/Z turns.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const { player, eq } = qa.state,
        p = player.root.position
      const V = (...a) => p.clone().set(...a)
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const yaw = (e, v) => e.root.getWorldDirection(V()).angleTo(v.clone().setY(0))
      const degrees = (rad) => +((rad * 180) / Math.PI).toFixed(2)
      const out = { spawns: 0, bursts: [], throws: [] }
      const checkMovement = (e) => {
        check(!e.dash && !e.jetTime && !e.jetAvailable && !e.jets, 'Forbidden dash or boot jet')
        check(!e.leap || e.ascent, 'Jump unrelated to a climb')
      }
      qa.start()
      p.set(0, 0, -12)
      for (let i = 0; i < 2; i++) {
        qa.wave()
        for (const e of qa.state.foes) {
          check(yaw(e, p.clone().sub(e.root.position)) < 0.001, 'Spawn faced away')
          checkMovement(e)
          out.spawns++
        }
      }
      function setup() {
        qa.start()
        const { g, foes, company } = qa.state,
          e = foes[0]
        for (const a of foes.slice(1)) a.life = 0
        p.set(0, 0, -5)
        e.root.position.set(0, 0, 7)
        e.root.lookAt(p)
        e.heading = 0
        e.cd = 1
        company.squad.hold(e, 5)
        e.coverUntil = 0
        e.grenadeCheck = e.dodgeAt = 100
        company.squad.contact.copy(p)
        return { g, e, company }
      }
      for (const hz of [30, 60, 120]) {
        for (const type of ['idle', 'strafe', 'turret']) {
          const { g, e, company } = setup()
          const dt = 1 / hz
          if (type === 'turret') {
            p.x = 0.75
            g.yaw = Math.PI / 2
            check(eq.deploy(), 'No turret')
            e.role = 'support'
          }
          if (type === 'strafe') {
            p.x = -0.86
            g.velocity.set(1.6, 0, 0)
            company.squad.send(e, 'shift', V(-2.3, 0, 7), 4)
          }
          let charging = 0,
            maxYaw = 0,
            maxBore = 0
          for (let n = 0; n < 2 * hz && !qa.state.shots.length; n++) {
            g.time += dt
            p.addScaledVector(g.velocity, dt)
            company.squad.scan()
            company.update(e, dt)
            checkMovement(e)
            if (g.time > 0.45 && type === 'idle')
              check(yaw(e, p.clone().sub(e.root.position)) < 0.16, 'Idle looking away')
            if (!e.charge && !qa.state.shots.length) continue
            const target = eq.turret
              ? eq.turret.root.position.clone().add(V(0, 0.43, 0))
              : p
                  .clone()
                  .add(V(0, 1.23, 0))
                  .addScaledVector(g.velocity, 0.15)
            const facing = yaw(e, target.clone().sub(e.root.position))
            const aim = target.sub(e.muzzle.getWorldPosition(V()))
            const bore = e.muzzle.getWorldDirection(V()).angleTo(aim)
            maxYaw = Math.max(maxYaw, facing)
            maxBore = Math.max(maxBore, bore)
            charging++
          }
          const shot = qa.state.shots[0]
          check(shot && charging > hz * 0.39, 'Missing shot ' + type)
          check(type !== 'turret' || e.attackTurret, 'Ignored turret')
          check(type !== 'strafe' || e.walk.length() > 0.2, 'Stationary strafe')
          const spread = e.muzzle.getWorldDirection(V()).angleTo(shot.dir)
          const result = {
            hz,
            type,
            yaw: degrees(maxYaw),
            aim: degrees(maxBore),
            spread: degrees(spread),
          }
          check(
            maxYaw < 0.18 && maxBore < 0.07 && spread < 0.075,
            'Misaligned laser ' + JSON.stringify(result),
          )
          out.bursts.push(result)
        }
        const { g, e, company } = setup(),
          squad = company.squad
        e.cd = 5
        e.role = 'support'
        e.heading = Math.PI - 0.1
        e.canSee = true
        for (let k = 0; k < 20 && !e.toss; k++) {
          e.grenadeCheck = squad.grenadeAt = 0
          squad.grenade(e)
        }
        check(e.toss, 'Missing grenade windup')
        const a = eq.grenades[0],
          dir = V(Math.sin(e.solution.yaw), 0, Math.cos(e.solution.yaw))
        let max = 0
        for (let i = 0; i <= hz * 0.5 && a.held; i++) {
          const dt = 1 / hz
          g.time += dt
          company.update(e, dt)
          checkMovement(e)
          max = Math.max(max, yaw(e, dir))
          eq.update(dt)
        }
        const release = yaw(e, a.velocity)
        check(!a.held && max < 0.13 && release < 0.005, 'Misaligned grenade')
        out.throws.push({ hz, windup: degrees(max), release: degrees(release) })
      }
      return out
    })
    console.log('Sentry world-space angles in degrees', JSON.stringify(report))
  },
  process.argv.includes('--dev') ? 'routemap-test' : 'index',
  {},
  1781,
)
