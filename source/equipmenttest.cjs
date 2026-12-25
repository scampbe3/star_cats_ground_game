// Replay inputs at a fixed rate. Move only the player during the timing
// checks so the sentry and the fuse see the same target layout every run.
require('./test.cjs')(async (page) => {
  const stats = await page.evaluate(() => {
    const canvas = document.getElementById('game')
    canvas.requestPointerLock = () => {}
    let sounds = []
    qa.audio.start = () => {}
    qa.audio.play = (name) => sounds.push([name, qa.state.g.time])
    const key = (code, down) =>
      window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
    const use = () => {
      for (const event of ['mousedown', 'mouseup'])
        canvas.dispatchEvent(new MouseEvent(event, { button: 2, bubbles: true }))
    }
    const wheel = (deltaY) => window.dispatchEvent(new WheelEvent('wheel', { deltaY }))
    const check = (ok, msg) => {
      if (!ok) throw Error(msg)
    }
    const near = (a, b) => Math.abs(a - b) < 0.0001
    const step = (n = 1, hz = 60) => {
      for (let f = 0; f < n; f++) qa.movePlayer(1 / hz)
    }
    const times = (name) => sounds.filter((x) => x[0] === name).map((x) => +x[1].toFixed(4))
    const { player, eq } = qa.state,
      p = player.root.position
    const start = () => {
      qa.start()
      check(!eq.turret && !eq.grenades.length && !eq.throwing, 'Retry left equipment in the arena')
      p.set(0, 0, 14)
      sounds = []
      return qa.state.g
    }
    const stats = { throws: [] }
    function grenade(hz, moving, pitch) {
      const g = start()
      g.pitch = pitch
      if (moving) key('KeyW', true)
      use()
      check(eq.throwing && eq.grenades.length === 1, 'Right click did not start a throw')
      step(hz / 2 - 1, hz)
      const a = eq.grenades[0]
      const hand = player.skin.skeleton.getBoneByName('handL')
      check(
        a.held && hand.getWorldPosition(p.clone()).distanceTo(a.root.position) < 0.14,
        'Lost grenade before release',
      )
      step(1, hz)
      check(
        !a.held && near(g.time, 0.5) && near(a.velocity.length(), 15.75),
        'Release speed or timing changed',
      )
      const release = a.root.position.clone(),
        velocity = a.velocity.toArray()
      const prediction = a.impact.clone(),
        eta = a.timeLeft
      use()
      check(eq.grenades.length === 1, 'Repeated input bypassed cooldown')
      for (let i = 0; i < hz * 2 && !a.bounces; i++) step(1, hz)
      check(a.bounces === 1 && a.fuse > 0 && a.fuse <= 1, 'No initial bounce or fuse')
      check(
        prediction.distanceTo(a.impact) < 0.001,
        'First bounce changed the predicted blast point',
      )
      const distance = release.z - a.root.position.z
      let second = false
      for (let i = 0; i < hz && eq.grenades.length; i++) {
        const fuse = a.fuse
        step(1, hz)
        check(a.fuse < fuse, 'Fuse restarted on contact')
        if (a.bounces === 2 && !second) {
          check(!a.rest && a.velocity.length() > 0.2, 'Second bounce failed to rebound')
          check(
            prediction.distanceTo(a.impact) < 0.001,
            'Second bounce changed the predicted blast point',
          )
          second = true
        }
      }
      const bounce = times('bounce'),
        blast = times('blast')
      check(
        second && a.bounces === 2 && bounce.length === 2 && bounce[1] > bounce[0],
        'Incorrect bounce count',
      )
      check(blast.length === 1 && near(blast[0] - bounce[0], 1), 'Invalid grenade fuse')
      check(
        prediction.distanceTo(a.root.position) < 0.001 &&
          Math.abs(blast[0] - 0.5 - eta) <= 1 / hz + 0.001,
        'Blast forecast error',
      )
      check(!eq.throwing && !eq.grenades.length && !a.root.parent, 'Grenade was not cleared')
      stats.throws.push({ hz, moving, pitch, distance: +distance.toFixed(2), bounce, blast })
      return { velocity, distance }
    }
    for (const hz of [30, 60, 120]) {
      const still = grenade(hz, false, 0),
        run = grenade(hz, true, 0)
      check(
        still.velocity.every((v, j) => near(v, run.velocity[j])),
        'Throw inherited player velocity',
      )
      if (hz === 60)
        check(
          grenade(hz, false, 0.5).distance > still.distance + 3,
          'Looking up did not extend the throw',
        )
    }

    // A throw into a wall rebounds on the near side and can hurt its owner.
    const wall = start()
    p.set(30, 2.4, -11.62)
    wall.pitch = 0
    use()
    step(31)
    const ball = eq.grenades[0]
    check(ball.bounces === 1 && ball.velocity.z > 0, 'Grenade passed through a wall')
    step(60)
    check(
      ball.bounces === 2 &&
        times('bounce').length === 2 &&
        near(times('blast')[0] - times('bounce')[0], 1),
      'Wall and ground did not share a bounce limit and fuse',
    )
    check(wall.hp < 100, 'Rebound could not damage the player')
    stats.wallDamage = 100 - wall.hp

    const rail = start()
    p.set(8.7, 0, 10.5)
    rail.yaw = Math.PI
    rail.pitch = -0.305
    use()
    const ricochet = eq.grenades[0]
    for (let i = 0; i < 90 && !ricochet.bounces; i++) step()
    check(
      ricochet.bounces === 1 &&
        ricochet.velocity.y > 0 &&
        Math.abs(ricochet.root.position.y - 1.203) < 0.03,
      'Missed the top surface of the southern parapet',
    )

    const edge = start()
    p.set(-3, qa.ground(-3, -124), -124)
    edge.pitch = 0.6
    use()
    step(90)
    check(!eq.grenades.length && !eq.throwing, 'Grenade beyond the perimeter was not retired')

    const g = start()
    g.pitch = 0
    use()
    step(118)
    const resting = eq.grenades[0],
      q = resting.root.position
    check(
      resting.bounces === 2 && resting.rest && Math.abs(q.y - 0.083) < 0.001,
      'Grenade did not settle after two bounces',
    )
    const targets = qa.state.foes
    targets[0].root.position.copy(q).setY(0)
    targets[1].root.position.copy(q).setY(0).x += 0.5
    targets[2].root.position.copy(q).setY(0).z += 6
    step(24)
    check(g.kills === 2 && targets[2].life === 90, 'Incorrect splash damage')

    // The folding sentry leaves the support hand while the gameplay base
    // stays planted. Sample the same instants at all three frame rates.
    const world = (o) => o.getWorldPosition(p.clone())
    const left = player.skin.skeleton.getBoneByName('handL'),
      right = player.skin.skeleton.getBoneByName('handR')
    const grip = () => player.gun.worldToLocal(world(right))
    for (const hz of [30, 60, 120])
      for (const primary of [0, 1]) {
        const state = start(),
          { cam } = qa.state
        if (primary) wheel(120)
        step(1, hz)
        const eye = cam.position.y,
          pitch = cam.rotation.x,
          hold = grip()
        wheel(-120)
        use()
        const unit = eq.turret,
          fold = unit?.root.getObjectByName('Folding sentry')
        check(fold && state.primary === primary, 'Missing sentry or incorrect weapon')
        const base = unit.root.position.clone()
        let release
        for (let f = 1; f <= (2 * hz) / 3; f++) {
          step(1, hz)
          check(
            eq.turret === unit && unit.root.position.distanceTo(base) < 0.0001,
            'Drop moved or replaced the gameplay base',
          )
          check(
            near(cam.position.y, eye) && near(cam.rotation.x, pitch),
            'Camera dipped during deployment',
          )
          check(
            player.gun.visible && grip().distanceTo(hold) < 0.02,
            'Right hand lost its weapon grip',
          )
          if (f === hz / 6) {
            check(
              fold.visible && world(fold).distanceTo(world(left)) < 0.17,
              'Sentry left the palm too early',
            )
            use() // A second click mid-swing must not restart the motion.
          }
          if (f === hz / 5) {
            release = world(fold)
            check(
              release.distanceTo(world(left)) < 0.18 &&
                release.y < world(player.skin.skeleton.getBoneByName('armL')).y,
              'Expected an underhand release',
            )
          }
          if (f === (2 * hz) / 5) {
            const at = world(fold)
            check(
              at.y > base.y + 0.03 && at.y < release.y && at.distanceTo(world(left)) > 0.17,
              'Missing free fall after release',
            )
          }
          if (f >= hz / 2)
            check(world(fold).distanceTo(base) < 0.005, 'Sentry missed its landing point')
        }
        check(
          near(fold.getWorldScale(p.clone()).x, 1) && times('deploy').length === 1,
          'Sentry did not unfold exactly once',
        )
      }

    // The base should be ahead of Rose when it opens, including if the
    // input changes after the unit leaves the support hand.
    stats.movingDrops = 0
    for (const hz of [20, 30, 60, 120])
      for (const primary of [0, 1]) {
        for (const mode of [
          'forward',
          'sprint',
          'strafe',
          'diagonal',
          'back',
          'start',
          'stop',
          'turn',
          'jump',
        ]) {
          const state = start()
          if (primary) wheel(120)
          if (mode !== 'start' && mode !== 'strafe') key(mode === 'back' ? 'KeyS' : 'KeyW', true)
          if (mode === 'sprint' || mode === 'jump') key('ShiftLeft', true)
          if (mode === 'strafe' || mode === 'diagonal') key('KeyA', true)
          step(Math.round(0.3 * hz), hz)
          wheel(-120)
          use()
          const unit = eq.turret,
            fold = unit?.root.getObjectByName('Folding sentry')
          const name = [mode, hz, primary].join('/')
          check(fold, 'Rejected moving drop ' + name)
          let planted, last
          for (let f = 1; f <= hz * 0.6; f++) {
            if (mode === 'jump' && f === Math.round(hz * 0.1)) {
              key('Space', true)
              key('Space', false)
            }
            if (f === Math.round(0.32 * hz)) {
              if (mode === 'start' || mode === 'stop') key('KeyW', mode === 'start')
              if (mode === 'turn') {
                key('KeyW', false)
                key('KeyD', true)
                state.yaw = 0.96
              }
            }
            step(1, hz)
            check(eq.turret === unit, 'Lost moving drop ' + name)
            if (mode === 'sprint') check(state.sprinting, 'Drop broke sprint ' + name)
            const at = world(fold)
            if (f === hz / 5)
              check(at.distanceTo(world(left)) < 0.18, 'Moving release missed hand ' + name)
            if (f > hz / 5)
              check(at.distanceTo(last) < 14 / hz, 'Moving flight discontinuity ' + name)
            if (f === hz / 2) planted = unit.root.position.clone()
            if (planted) check(at.distanceTo(planted) < 0.001, 'Base slid after landing ' + name)
            last = at
          }
          const dx = planted.x - p.x,
            dz = planted.z - p.z
          const forward = -dx * Math.sin(state.yaw) - dz * Math.cos(state.yaw)
          const side = dx * Math.cos(state.yaw) - dz * Math.sin(state.yaw)
          check(
            forward > 0.54 && forward < 1.07 && Math.abs(side) < 0.08,
            'Missed moving drop ' + [name, forward, side],
          )
          if (mode === 'jump')
            check(!state.grounded && near(planted.y, 0), 'Airborne turret ' + name)
          check(
            !unit.dropping && times('deploy').length === 1,
            'Moving sentry did not open ' + name,
          )
          step(hz / 5, hz)
          check(
            unit.root.position.distanceTo(planted) < 0.001,
            'Turret followed Rose after deployment ' + name,
          )
          for (const code of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft']) key(code, false)
          stats.movingDrops++
        }
      }

    for (const hz of [20, 30, 60, 120])
      for (const uphill of [true, false]) {
        const state = start(),
          x = uphill ? -14.5 : -21.5
        p.set(x, qa.ground(x, -7), -7)
        state.yaw = uphill ? Math.PI / 2 : -Math.PI / 2
        key('KeyW', true)
        key('ShiftLeft', true)
        wheel(-120)
        use()
        step(0.6 * hz, hz)
        key('KeyW', false)
        key('ShiftLeft', false)
        const at = eq.turret?.root.position
        check(
          at &&
            near(at.y, qa.ground(at.x, at.z)) &&
            Math.abs((p.x - at.x) * (uphill ? 1 : -1) - 0.6096) < 0.02,
          'Missed slope ' + [hz, uphill, p.x, at?.x, at?.y],
        )
        stats.movingDrops++
      }
    start()
    wheel(-120)
    key('Space', true)
    step(5)
    key('Space', false)
    use()
    check(!eq.turret, 'Allowed deployment to start in midair')

    // The first two bursts must be independent of player weapon input.
    const owner = start(),
      foes = qa.state.foes
    for (const f of foes) f.life = 0
    const target = foes[0]
    target.life = 500
    target.root.position.set(0, 0, 6)
    wheel(-120)
    use()
    const t = eq.turret
    check(
      t && t.hp === 100 && owner.cooldowns[1] === 10,
      'Turret deployment did not start a ten-second cooldown',
    )
    check(
      near(t.root.position.x, p.x) && near(t.root.position.z, p.z - 0.6096),
      'Turret deploy offset',
    )
    use()
    check(t === eq.turret, 'Cooldown allowed replacement')
    step(300)
    const shots = times('turret')
    check(
      shots.length === 6 && near(shots[1] - shots[0], 0.15) && near(shots[3] - shots[2], 3),
      'Burst interval changed',
    )
    check(target.life === 320, 'Wrong sentry damage')
    check(near(t.lastShot, shots.at(-1)), 'Sentry firing time did not match the last shot')
    stats.bursts = shots
    use()
    check(
      t === eq.turret && near(owner.cooldowns[1], 5),
      'Turret replaced or cooldown restarted at five seconds',
    )
    step(299)
    use()
    check(t === eq.turret && near(owner.cooldowns[1], 1 / 60), 'Turret ready one frame too soon')
    step()
    use()
    check(
      eq.turret && t !== eq.turret && owner.hp === 100 && times('blast').length === 0,
      'Unsafe replacement',
    )
    check(
      owner.cooldowns[1] === 10 && eq.turret.lastShot === -Infinity,
      'Replacement inherited firing or deployment timing',
    )

    // Fire into the deployed device with a real shotgun burst and AI bolt.
    const turret = eq.turret
    step(36) // Finish opening before moving the shooter to the test mark.
    p.set(-0.825, 0, turret.root.position.z + 14)
    owner.pitch = Math.atan2(0.46 - 1.776, 14)
    canvas.dispatchEvent(new MouseEvent('mousedown', { button: 0 }))
    window.dispatchEvent(new MouseEvent('mouseup', { button: 0 }))
    step()
    const after = turret.hp
    check(after < 100 && after > 17, 'Allied weapon missed sentry ' + after)
    target.root.position.set(0, 0, 8)
    target.root.rotation.y = 0
    target.attackTurret = true
    qa.bolt(target)
    for (let f = 0; f < 40; f++) qa.updateShots(1 / 60)
    check(turret.hp === after - 17, 'Enemy projectile missed sentry')
    stats.hpAfterShots = turret.hp
    eq.hitTurret(turret.hp)
    check(
      !eq.turret && !turret.root.parent && times('blast').length === 1,
      'Destroyed sentry left active',
    )
    use()
    check(
      !eq.turret && owner.cooldowns[1] > 9,
      'Destroying the turret bypassed its deployment cooldown',
    )

    // A destroyed unit still uses the original deployment clock.
    for (const hz of [20, 30, 120]) {
      const state = start()
      for (const f of qa.state.foes) f.life = 0
      wheel(-120)
      use()
      step(hz, hz)
      p.z += 5 // Stay outside the blast, then reuse the original test mark.
      eq.hitTurret(100)
      p.z -= 5
      step(9 * hz - 1, hz)
      use()
      check(!eq.turret && near(state.cooldowns[1], 1 / hz), 'Early redeployment at ' + hz + ' Hz')
      step(1, hz)
      use()
      check(
        eq.turret && state.cooldowns[1] === 10,
        'Missed ten-second redeployment at ' + hz + ' Hz',
      )
    }

    // A crate should block targeting and support deployment on its roof.
    start()
    for (const f of qa.state.foes) f.life = 0
    const hidden = qa.state.foes[0]
    hidden.life = 90
    hidden.root.position.set(30, 2.4, -15.8)
    p.set(30, 2.4, -10.5)
    wheel(-120)
    use()
    step(180)
    check(
      eq.turret && hidden.life === 90 && !times('turret').length,
      'Sentry shot through solid cover',
    )
    check(eq.turret.lastShot === -Infinity, 'Blocked targeting registered as gunfire')
    const ttl = start()
    for (const f of qa.state.foes) f.life = 0
    p.set(30, 4.85, -12.37)
    wheel(-120)
    use()
    check(eq.turret && near(eq.turret.root.position.y, 4.85), 'Sentry not supported on roof')
    for (let f = 0; f < 3599; f++) eq.update(1 / 60)
    check(eq.turret && near(eq.turret.ttl, 1 / 60), 'Incorrect remaining life')
    eq.update(1 / 60)
    check(
      !eq.turret && ttl.hp < 100 && times('blast').length === 1,
      'Expiry did not detonate at 60 seconds',
    )
    stats.expiryDamage = 100 - ttl.hp

    // Verify independent support for the same placement above and below the span.
    for (const y of [-2.4, 2.4]) {
      start()
      for (const f of qa.state.foes) f.life = 0
      p.set(23, y, 9.5)
      wheel(-120)
      use()
      check(eq.turret && near(eq.turret.root.position.y, y), 'Deployed on the wrong bridge layer')
    }

    // Stay against a solid wall so the single forward placement is unavailable.
    const blocked = start()
    p.set(30, 2.4, -11.62)
    wheel(-120)
    use()
    check(
      !eq.turret && !blocked.cooldowns[1] && blocked.poptext === 'NEED CLEAR GROUND',
      'Blocked placement deployed or consumed the cooldown',
    )
    check(
      !times('deploy').length && !qa.state.scene.getObjectByName('Folding sentry'),
      'Blocked placement started a drop',
    )

    // The click is clear, but walking into the crate before impact leaves
    // no room ahead. Do not leave a unit behind or consume the cooldown.
    const moving = start()
    p.set(30, 2.4, -10.5)
    wheel(-120)
    use()
    check(eq.turret, 'Expected valid initial placement')
    key('KeyW', true)
    step(36)
    key('KeyW', false)
    check(
      !eq.turret && !moving.cooldowns[1] && !times('deploy').length && moving.pop > 0,
      'Late blockage ignored',
    )

    const angled = start()
    angled.yaw = Math.PI * 0.25
    wheel(-120)
    use()
    check(
      eq.turret &&
        near(eq.turret.root.position.x, p.x - 0.6096 * Math.sin(angled.yaw)) &&
        near(eq.turret.root.position.z, p.z - 0.6096 * Math.cos(angled.yaw)),
      'Turret did not follow view direction',
    )
    start()
    wheel(-120)
    use()
    wheel(-120)
    use()
    step(5)
    check(eq.turret && eq.throwing, 'Independent secondary slots were blocked')
    qa.menu()
    check(!eq.turret && !eq.throwing && !eq.grenades.length, 'Menu cleanup failed')
    return stats
  })
  console.log(JSON.stringify(stats))
}, 'index')
