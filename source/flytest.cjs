// Exercise real encounters, flight, warnings, projectile damage and cleanup.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      game.requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      qa.start()
      const { g, player } = qa.state
      check(
        qa.state.foes.every((e) => !e.drone && !e.pistol),
        'Wave one loadout',
      )
      qa.wave()
      const { foes, company } = qa.state,
        d = foes.find((e) => e.drone),
        a = foes.find((e) => e.pistol)
      check(
        foes.length === 5 && a?.primary === 1 && a.magazine === 12 && d?.max === 70,
        'Reinforcement loadout',
      )
      check(foes.filter((e) => e.pistol).length === 1, 'Too many pistols')
      d.root.position.set(0, 0, 6)
      a.root.position.set(-2, 0, 5)
      d.heading = 0
      d.cd = 0.89
      a.heading = 0
      a.cd = 1.18
      const origin = d.root.position.clone()
      let charged = false,
        flight = 0,
        pistolShot = false,
        droneShot = false
      for (let i = 0; i < 230; i++) {
        g.time += 1 / 60
        company.squad.scan()
        company.update(d, 1 / 60)
        company.update(a, 1 / 60)
        const p = d.root.position
        check(p.y >= qa.ground(p.x, p.z) && Number.isFinite(p.y), 'Drone left airspace')
        flight = Math.max(flight, p.distanceTo(origin))
        if (d.charge && d.light.visible) charged = true
        if (d.shotAt > 0) droneShot = true
        if (a.magazine < 12) pistolShot = true
      }
      check(
        charged && flight > 1.4 && droneShot,
        'No flying fire pass ' + [charged, flight, d.shotAt],
      )
      check(pistolShot, 'Sidearm never fired')
      check(
        qa.state.shots.length >= 2 && qa.state.shots.every((s) => s.damage === 8),
        'Sidearm/air damage',
      )
      const zones = d.hitZones()
      check(
        zones.length === 4 && zones[0].center.distanceTo(zones[1].center) > 0.3,
        'Missing optic',
      )
      qa.damageEnemy(d, 80, zones[0].center, true, 'primary')
      for (let i = 0; i < 100; i++) qa.update(1 / 60)
      check(g.kills === 1 && !d.root.visible && !d.shadow.visible, 'Crash failed')
      qa.wave()
      check(
        qa.state.foes.length === 7 &&
          d.life === 70 &&
          d.root.visible &&
          qa.state.foes.filter((e) => e.pistol).length === 1,
        'Pool reset',
      )
      qa.start()
      check(
        !d.root.visible && !d.light.visible && !a.pistol && !a.primary,
        'Stale unit or pistol on reset',
      )
      return { flight, charged, droneShot, pistolShot }
    })
    console.log('Interception', report)
  },
  'index',
  {},
  639,
)
