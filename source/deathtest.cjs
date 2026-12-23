// Exercise both live skeletons, blast propagation, body contacts and retry.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      const canvas = document.getElementById('game')
      canvas.requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const { player, cam, eq } = qa.state
      const V = (...a) => player.root.position.clone().set(...a)
      const check = (v, m) => {
        if (!v) throw Error(m)
      }
      const reset = () => {
        qa.start()
        const { foes, g } = qa.state
        check(!player.death && foes.every((e) => !e.death) && g.hp === 100, 'Retry retained a body')
        player.root.position.set(0, 0, 14)
        qa.movePlayer(1 / 60)
        for (const e of foes) e.cd = 10
        return qa.state
      }
      const report = { normal: [], blast: [], blade: [] }
      const attack = (hero, distance, hz, spot = V(0, 0, -2.3), axis = V(0, 0, 1)) => {
        const { foes, g } = reset(),
          actor = hero ? player : foes[0]
        const root = actor.root
        root.position.copy(spot)
        root.rotation.y = Math.atan2(-axis.x, -axis.z)
        actor.pose({})
        root.updateMatrixWorld(true)
        const origin = spot
          .clone()
          .addScaledVector(axis, -distance)
          .setY(spot.y + 0.09)
        const blast = distance ? { origin, radius: 4.3 } : null
        if (hero) qa.damagePlayer(100, axis, blast)
        else {
          player.root.position.copy(spot).addScaledVector(axis, -6)
          qa.damageEnemy(actor, 100, spot.clone(), false, blast ? 'grenade' : 'primary', blast)
        }
        const f = actor.death
        check(f && f.blast === !!distance, 'Missing death')
        let inverted = false,
          peak = f.pos.y,
          steps = 0
        const head = f.bones.head
        while (steps++ < hz * 2.5 && qa.state.mode === 'play') {
          qa.update(1 / hz)
          const p = head.getWorldPosition(V())
          if (p.y < f.pos.y - 0.26) inverted = true
          check(
            Number.isFinite(p.length() + cam.position.length() + f.pos.length()),
            'Invalid death pose',
          )
          if (hero && steps < hz * 0.92) check(qa.state.mode === 'play', 'Early result screen')
          peak = Math.max(f.pos.y, peak)
          if (!hero && f.done) break
        }
        check(f.done && f.contact !== null && root.visible, 'Fall never settled')
        check(inverted === !!distance, 'Blast and collapse did not diverge')
        if (hero) check(qa.state.mode === 'result' && g.hp === 0, 'Defeat failed')
        else
          check(
            g.kills === 1 && g.hp > 0 && root.scale.y === 1.06,
            'Enemy disappeared or changed scale',
          )
        return {
          distance: +f.pos.clone().sub(f.origin).dot(axis).toFixed(3),
          peak: +peak.toFixed(3),
          position: f.pos.toArray().map((x) => +x.toFixed(3)),
        }
      }
      for (const hero of [false, true]) {
        report.normal.push(attack(hero, 0, 60))
        for (const hz of [30, 60, 120]) {
          const near = attack(hero, 0.75, hz),
            far = attack(hero, 2.82, hz)
          check(
            near.distance > far.distance * 2 && near.peak > far.peak + 0.3,
            'Proximity did not change launch',
          )
          report.blast.push({ hero, hz, near: near.distance, far: far.distance })
        }
      }
      // The cargo on the east terrace between z=-13.9 and -12.1 must stop a low launch.
      const wall = attack(false, 2.66, 60, V(30, 2.4, -15.2))
      check(wall.position[2] < -13.9, 'Through cargo ' + wall.position)
      const roof = attack(false, 0, 60, V(30, 4.85, -13.29))
      check(roof.position[1] > 4.85, 'Sank through roof')
      const deck = attack(false, 0, 60, V(23, 2.4, 9)),
        ditch = attack(false, 0, 60, V(23, -2.4, 9))
      check(
        Math.abs(deck.position[1] - ditch.position[1] - 4.8) < 0.01,
        'Death settled on wrong bridge layer',
      )
      const boundary = attack(true, 0.8, 60, V(-25, -4.5, 68))
      check(boundary.position[2] < 71.8 && boundary.position[2] > 69, 'Left the shallows')
      // A drawn sword leaves the hand and rests on its broad side. Check
      // the position in world space after each type of knockdown.
      for (const hz of [30, 60, 120])
        for (const blast of [false, true]) {
          reset()
          player.root.position.set(0, 0, 5)
          canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, bubbles: true }))
          qa.movePlayer(1 / hz)
          qa.damagePlayer(100, V(0, 0, -1), blast ? { origin: V(0, 0.12, 6.9), radius: 4.3 } : null)
          for (let i = 0; i < hz * 2.5 && qa.state.mode === 'play'; i++) qa.update(1 / hz)
          const grip = player.gun.getWorldPosition(V())
          const tip = player.muzzle.getWorldPosition(V())
          const hand = player.death.bones.handR.getWorldPosition(V())
          const normal = V(1, 0, 0).transformDirection(player.gun.matrixWorld)
          check(
            player.death.done && player.gun.visible && player.primary === 1,
            'Blade not visible on defeat',
          )
          check(
            Math.abs(normal.y) > 0.999 &&
              Math.abs(tip.y - grip.y) < 0.005 &&
              grip.y > 0.03 &&
              grip.y < 0.09,
            'Upright sword ' + [normal.y, tip.y, grip.y],
          )
          check(grip.distanceTo(hand) > 0.1, 'Blade stuck to palm')
          report.blade.push([hz, blast, +tip.y.toFixed(3)])
        }
      // A live grenade detonation, with two opponents at different distances.
      const { foes, g } = reset()
      g.pitch = 0
      eq.beginGrenade()
      for (let n = 0; n < 118; n++) qa.movePlayer(1 / 60)
      const q = eq.grenades[0].root.position.clone()
      foes[0].root.position.copy(q).setY(0).x -= 0.41
      foes[1].root.position.copy(q).setY(0).x += 1.38
      for (let i = 0; i < 21; i++) qa.movePlayer(1 / 60)
      const a = foes[0].death,
        b = foes[1].death
      check(
        a?.blast && b?.blast && a.velocity.x < 0 && b.velocity.x > 0 && a.speed > b.speed,
        'Wrong blast origin',
      )
      // Breaking a deployed turret also carries its explosion into the fall.
      const state = reset()
      state.g.hp = 1
      check(eq.deploy(), 'Turret deployment')
      eq.hitTurret(100)
      check(player.death?.blast && player.death.velocity.z > 0, 'Turret did not launch Crimson')
      reset()
      return report
    })
    console.log('Fall checks', JSON.stringify(report))
  },
  'index',
  {},
  274,
)
