// Exercise both hands on the actual rig and resolve the same mixed shotgun
// shell on either side of the reflex threshold.
require('./test.cjs')(
  async (page) => {
    const result = await page.evaluate(() => {
      game.requestPointerLock = qa.audio.start = qa.audio.play = () => {}
      const check = (ok, m) => {
        if (!ok) throw Error(m)
      }
      const withRoll = (r, fn) => {
        const random = Math.random
        Math.random = () => r
        try {
          return fn()
        } finally {
          Math.random = random
        }
      }
      qa.start(false, 2)
      const { g, player, cam, foes, company } = qa.state,
        e = foes[0],
        s = e.vexState
      const v = (x = 0, y = 0, z = 0) => cam.position.clone().set(x, y, z)
      const world = (o) => o.getWorldPosition(v())
      const chest = e.skin.skeleton.getBoneByName('chest')
      const pose = () => {
        e.pose({ vex: s, roll: e.roll, aim: +e.pistol, t: g.time })
        e.root.updateMatrixWorld(true)
      }
      const setup = (mode, u, step = 0) => {
        player.root.position.set(0, 0, 14)
        e.root.position.set(0, 0, 10)
        e.heading = e.root.rotation.y = 0
        e.roll = mode === 'roll' ? u : 0
        e.pistol = ['shoot', 'rapid', 'airVolley'].includes(mode)
        e.setPrimary(+e.pistol)
        e.guarding = false
        Object.assign(s, { mode, u, step, headGuard: null, bodyGuard: null, blockedUntil: 0 })
        s.target.set(0, 1.25, 14)
        pose()
      }
      let maxMiss = 0,
        samples = 0
      for (const mode of [
        'combo',
        'dash',
        'plunge',
        'leap',
        'dodge',
        'vault',
        'roll',
        'shoot',
        'rapid',
        'airVolley',
      ]) {
        for (const u of mode === 'roll' ? [0.08, 0.72] : [0.19, 0.4, 0.64, 0.82]) {
          const step = u < 0.5 ? 1 : 2
          setup(mode, u, step)
          const hand = mode === 'combo' && step === 1 ? 1 : 0
          const hilt = hand ? e.offhand : e.gun,
            tip = hand ? e.offMuzzle : e.muzzle
          const other = hand ? e.muzzle : e.offMuzzle,
            rest = world(other)
          const point = world(chest).add(v(0, 0, 0.25))
          const toward = world(player.muzzle).sub(point).normalize()
          const label = mode + ' ' + u
          withRoll(0.249, () => qa.damageEnemy(e, 100, point, false, 'primary'))
          pose()
          check(
            e.life === e.max && s.bodyGuard?.hand === hand && !s.headGuard,
            label + ' blocked with wrong hand',
          )
          check(
            s.mode === mode && s.step === step && s.u === u && world(other).distanceTo(rest) < 1e-5,
            label + ' interrupted other hand',
          )
          check(hilt.userData.held === 0 && other.parent.userData.held === +e.pistol, label + ' wrong weapon')
          const edge = world(tip).sub(world(hilt)),
            toCatch = point.clone().addScaledVector(toward, 0.1).sub(world(hilt))
          const t = toCatch.dot(edge) / edge.lengthSq()
          const gap = toCatch.addScaledVector(edge, -t).length()
          check(t > 0.12 && t < 1 && gap < 0.006, label + ' edge missed ray ' + [t, gap])
          maxMiss = Math.max(maxMiss, gap)
          samples++
        }
      }
      for (const mode of ['idle', 'guard', 'stagger', 'parried']) {
        setup(mode, 0.31)
        check(!withRoll(0, () => company.guard(e, 16, world(chest), 'primary')), mode + ' should be open')
      }
      setup('shoot', 0.4)
      const p = world(chest),
        front = v(0, 0, -1)
      for (const source of ['primary', 'turret', 'reflect']) {
        // One roll per direct hit. Even a live reaction is not a shield.
        let count = 0
        for (let i = 0; i < 100; i++) {
          if (withRoll(i / 100, () => company.guard(e, 10, p, source, null, null, front))) count++
        }
        check(count === 25, source + ' blocked ' + count + ' of 100')
      }
      for (const [source, blast] of [
        ['katana', null],
        ['grenade', { origin: p }],
        ['turret', { origin: p }],
      ]) {
        check(!withRoll(0, () => company.guard(e, 16, p, source, blast)), source + ' incorrectly blocked')
      }
      player.root.position.z = 7
      check(!withRoll(0, () => company.guard(e, 16, p, 'primary')), 'back shot caught')
      setup('rapid', 0.51)
      withRoll(0.12, () => qa.damageEnemy(e, 30, world(chest), false, 'turret'))
      for (const age of [0.03, 0.17, 0.26]) {
        g.time = age
        company.update(e, 0.016)
        if (age < 0.1) check(s.bodyGuard?.weight === 1 && e.gun.userData.held === 0, 'late catch')
        else if (age < 0.245) check(s.bodyGuard?.weight > 0 && s.bodyGuard.weight < 1, 'no easing')
        else check(!s.bodyGuard && e.gun.userData.held === e.primary, 'pistol not restored')
      }
      const mixed = []
      for (const r of [0.249, 0.25]) {
        setup('shoot', 0.46)
        const head = world(e.skin.skeleton.getBoneByName('head'))
        head.y -= 0.058
        cam.position.set(0, head.y, 14)
        cam.lookAt(head)
        cam.updateMatrixWorld()
        const hp = e.life
        g.fireCd = 0
        withRoll(r, () => qa.shoot(0))
        pose()
        const loss = hp - e.life
        check(s.headGuard?.hand === 1 && !g.criticals, 'helmet not protected ' + [r, g.hits, loss])
        check(
          r < 0.25
            ? !loss && s.bodyGuard?.hand === 0 && e.gun.userData.held === 0 && e.offhand.userData.held === 0
            : loss > 0 && !s.bodyGuard && e.gun.userData.held === 1 && e.offhand.userData.held === 0,
          'mixed shell ' + r + ' loss ' + loss,
        )
        mixed.push(loss)
      }
      return { samples, maxMiss, mixed }
    })
    console.log(result)
  },
  'index',
  { viewport: { width: 960, height: 540 } },
  214,
)
