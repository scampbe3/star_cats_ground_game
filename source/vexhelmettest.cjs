// Use the real nine-beam shotgun, including mixed hits on one target.
require('./test.cjs')(
  async (page) => {
    const results = await page.evaluate(() => {
      game.requestPointerLock = qa.audio.start = () => {}
      const sounds = []
      qa.audio.play = (name) => sounds.push(name)
      const check = (test, msg) => {
        if (!test) throw Error(msg)
      }
      const rows = []
      function shot(aim, power, pistols, rear) {
        qa.start(false, 2)
        const { g, player, foes, cam } = qa.state,
          e = foes[0]
        const z = aim === 'head' ? 12.25 : 14
        player.root.position.set(0, 0, z)
        e.root.position.set(0, 0, 10)
        e.heading = e.root.rotation.y = rear ? Math.PI : 0
        e.setPrimary(+pistols)
        e.pistol = pistols
        e.guarding = false
        e.pose({ aim: 1 })
        const point = e.skin.skeleton
          .getBoneByName(aim === 'body' ? 'chest' : 'head')
          .getWorldPosition(cam.position.clone())
        point.y += aim === 'body' ? 0 : aim === 'head' ? 0.091 : -0.058
        cam.position.set(0, point.y, z)
        cam.lookAt(point)
        cam.updateMatrixWorld()
        sounds.length = 0
        qa.shoot(power)
        const loss = 1000 - e.life,
          deflect = sounds.filter((s) => s === 'deflect').length
        check(g.hits === 1 && !g.criticals, 'Shot missed or counted as crit')
        if (aim === 'head')
          check(
            loss === 0 && deflect === 1 && e.vexState.blockedUntil > g.time && !g.hit,
            'Headshot leaked ' + [loss, deflect],
          )
        if (aim === 'body') check(loss > 0 && !deflect, 'Body damage invalid')
        if (aim === 'mixed')
          check(loss > 0 && loss < 155 && deflect === 1, 'Mixed hit invalid ' + [loss, deflect])
        rows.push({ aim, power, pistols, rear, loss, deflect })
      }
      for (const pistols of [false, true])
        for (const rear of [false, true]) {
          for (const power of [0, 0.5, 1]) shot('head', power, pistols, rear)
          shot('body', 1, pistols, rear)
          shot('mixed', 0, pistols, rear)
        }
      // Pose mid-action and check the segment between the actual hilt and
      // emitter. The torso and attacking hand must stay on the same frame.
      qa.start(false, 2)
      const { g, player, foes, cam } = qa.state,
        e = foes[0],
        s = e.vexState
      player.root.position.set(-105, 22, -37)
      e.root.position.set(-105, 22, -43)
      const xyz = () => cam.position.clone().setScalar(0)
      const world = (o) => o.getWorldPosition(xyz())
      const head = e.skin.skeleton.getBoneByName('head')
      for (const mode of [
        'combo',
        'dash',
        'plunge',
        'roll',
        'leap',
        'stagger',
        'parried',
        'shoot',
        'rapid',
        'airVolley',
      ]) {
        const gun = ['rapid', 'shoot', 'airVolley'].includes(mode)
        e.pistol = gun
        e.setPrimary(+gun)
        let worst = 0
        for (const u of [0.2, 0.47, 0.64, 0.83])
          for (const angle of [0, 1.57, 3.14]) {
            const step = u < 0.5 ? 1 : 2
            e.heading = e.root.rotation.y = angle
            e.roll = mode === 'roll' ? u : 0
            Object.assign(s, { mode, u, step, headGuard: null })
            s.target.copy(player.root.position)
            s.target.y += 1.23
            const pose = () => e.pose({ vex: s, roll: e.roll, aim: +gun, t: g.time })
            pose()
            const right = mode === 'combo' && step === 1
            const idle = right ? e.offMuzzle : e.muzzle,
              active = right ? e.gun : e.offhand,
              tip = right ? e.muzzle : e.offMuzzle
            const free = world(idle),
              center = world(head),
              up = xyz().setY(1)
            up.transformDirection(head.matrixWorld)
            center.addScaledVector(up, 0.091)
            const dir = world(player.muzzle).sub(center).normalize()
            qa.damageEnemy(e, 210, center.clone().addScaledVector(dir, 0.21), true, 'primary')
            pose()
            check(s.mode === mode && s.u === u && e.life === 1000 && !g.criticals, 'Interrupted ' + mode)
            check(active.userData.held === 0 && idle.parent.userData.held === +gun, 'Wrong weapon ' + mode)
            check(free.distanceTo(world(idle)) < 1e-5, 'Changed free hand ' + mode)
            const guard = center.addScaledVector(dir, 0.32)
            const origin = world(active),
              edge = world(tip).sub(origin)
            const t = guard.clone().sub(origin).dot(edge) / edge.lengthSq()
            const miss = origin.addScaledVector(edge, Math.min(1, Math.max(0, t))).distanceTo(guard)
            check(miss < 0.005 && t > 0.12 && t < 1, 'Blade missed ' + [mode, u, angle, miss, t])
            worst = Math.max(worst, miss)
          }
        rows.push({ aim: mode, maxGap: worst.toFixed(3) })
      }
      for (const [mode, u] of [
        ['airVolley', 0.53],
        ['plunge', 0.36],
        ['rapid', 0.38],
      ]) {
        qa.start(false, 2)
        const { player, foes, cam, g } = qa.state,
          v = foes[0],
          state = v.vexState
        player.root.position.set(0, 0, 13)
        v.root.position.set(0, mode === 'rapid' ? 0 : 1, 10)
        v.heading = v.root.rotation.y = 0
        v.pistol = mode !== 'plunge'
        v.setPrimary(+v.pistol)
        Object.assign(state, { mode, u })
        state.target.set(0, 1.25, 13)
        v.pose({ vex: state })
        const skull = v.skin.skeleton.getBoneByName('head')
        const target = skull.localToWorld(xyz().setY(0.091))
        cam.position.copy(target)
        cam.position.z += 2.25
        cam.lookAt(target)
        cam.updateMatrixWorld()
        qa.shoot(1)
        check(
          state.headGuard && v.life === 1000 && !g.criticals,
          'Shot through ' + mode + ' at ' + u + ' HP ' + v.life,
        )
      }
      qa.start(false, 2)
      const live = qa.state,
        boss = live.foes[0],
        state = boss.vexState
      boss.pistol = true
      boss.setPrimary(1)
      qa.damageEnemy(boss, 210, world(boss.skin.skeleton.getBoneByName('head')), true, 'primary')
      for (const age of [0.016, 0.085, 0.17, 0.26]) {
        live.g.time = age
        live.company.update(boss, 0.016)
        if (age < 0.1) check(state.headGuard?.weight === 1 && boss.offhand.userData.held === 0, 'Late block')
        else if (age < 0.24) check(state.headGuard.weight > 0 && state.headGuard.weight < 1, 'No recovery')
        else
          check(!state.headGuard && boss.offhand.userData.held === boss.primary, 'Failed to restore weapons')
      }
      return rows
    })
    console.table(results)
  },
  'index',
  {},
  356,
)
