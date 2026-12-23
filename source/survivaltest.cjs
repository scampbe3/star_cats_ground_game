// Check the live deployment at each start. An XZ-only distance check
// misses enemies in the river under the high bridge or beyond a cliff.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      game.requestPointerLock = () => {}
      qa.audio.play = qa.audio.start = () => {}
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const describe = (p) =>
        p
          .toArray()
          .map((n) => +n.toFixed(2))
          .join(',')
      const { arena } = qa
      const site = [
        (p) => Math.abs(p.x) < 20 && p.z > -16 && p.z < 13 && p.y >= 0 && p.y <= 2.4,
        (p) => p.y >= 7.95 && p.x >= 50 && p.x <= 99 && p.z < -10,
        (p) => p.y >= 21 && p.y < 24 && p.x <= -67 && p.z < -40 && p.z > -76,
        (p) => p.x > 76 && p.z <= -52 && p.z >= -64 && p.y >= 8 && p.y < 14,
        (p) => p.z < -60 && p.y >= 4 && p.y < 9,
        (p) => Math.abs(p.x) < 24 && p.z > 24 && p.z < 47,
        (p) => Math.abs(p.x - 43) <= 6 && p.z >= 39 && Math.abs(p.y + 3.12) < 0.02,
        (p) => Math.abs(p.x - 8) < 15 && Math.abs(p.z + 95) <= 1.5 && Math.abs(p.y - 33) < 0.01,
        (p) => p.x <= -78 && p.y >= 21 && p.y <= 24 && p.z >= -46,
      ]
      const entries = []
      const upper = (p, y) => p.clone().setY(p.y + y)
      for (let drop = 0; drop < site.length; drop++) {
        qa.start(false, drop)
        const { g, player } = qa.state,
          p = player.root.position
        if (drop === 2) {
          const [v] = qa.state.foes
          check(
            g.duel && g.waveCount === 1 && g.wave === 1 && qa.state.foes.length === 1 && v.vex,
            'Expected solo Vex',
          )
          check(
            site[drop](v.root.position) &&
              p.distanceTo(v.root.position) >= 9.6 &&
              qa.clearLine(upper(v.root.position, 1.58), upper(p, 1.24)),
            'Duel start',
          )
          entries.push({ drop, total: 1, visible: 1 })
          continue
        }
        check(g.waveCount === 5, 'Wrong survival length')
        let total = 0,
          maxPath = 0,
          visible = 0
        for (let w = 1; w <= 5; w++) {
          if (w > 1) qa.wave()
          const { foes } = qa.state
          check(g.wave === w && foes.length === [0, 3, 5, 7, 8, 9][w], 'Wave size ' + drop + '/' + w)
          check((g.bannerText === 'FINAL WAVE') === (w === 5), 'Incorrect final wave banner')
          check(foes.filter((e) => e.drone).length === [0, 0, 1, 1, 2, 2][w], 'Drone allocation')
          check(foes.filter((e) => e.brute).length === [0, 0, 1, 1, 0, 1][w], 'Brute allocation')
          const names = foes
            .filter((e) => e.reserve)
            .map((e) => e.reserve)
            .sort()
          check(
            names.join(',') === ['', '', 'Vandal', 'Morrow', 'Grudge,Vandal', 'Grudge,Morrow,Vandal'][w],
            'Specialists in ' + drop + '/' + w,
          )
          check(
            foes.reduce((n, e) => n + e.life, 0) === [0, 270, 490, 710, 860, 1050][w],
            'Health budget ' + drop + '/' + w,
          )
          check(foes.filter((e) => e.pistol).length === [0, 0, 1, 1, 1, 2][w], 'Flanker allocation')
          total += foes.length
          const chosen = []
          for (const e of foes) {
            const q = e.root.position,
              which = drop + '/' + w + ' at ' + describe(q)
            check(site[drop](q), 'Misplaced sentry ' + which)
            check(p.distanceTo(q) >= 9.6, 'Unsafe distance ' + which)
            const onFloor = arena.onFloor(q)
            check(onFloor && onFloor.distanceTo(q) < 0.02, 'Missing support ' + which)
            check(
              chosen.every((a) => a.distanceTo(q) >= 3),
              'Overlapping positions ' + which,
            )
            chosen.push(q)
            let m = 0,
              u = q
            for (const a of arena.path(q, p)) {
              m += u.distanceTo(a)
              u = a
            }
            check(u.distanceTo(p) < 0.1 && m <= 40, 'Unreachable ' + which + ' length ' + m)
            maxPath = Math.max(m, maxPath)
            if (w === 1 && qa.clearLine(upper(q, 1.58), upper(p, 1.24))) {
              const forward = -(q.x - p.x) * Math.sin(g.yaw) - (q.z - p.z) * Math.cos(g.yaw)
              if (forward > p.distanceTo(q) * 0.74) visible++
            }
          }
          for (let k = 0; k < 6; k++) qa.update(1 / 60)
          for (const e of foes) {
            check(
              Number.isFinite(e.preferred) && e.root.position.toArray().every(Number.isFinite),
              'Invalid deployment ' + drop,
            )
            if (drop === 7) check(e.root.position.y > 32.8, 'Fell beneath the bridge')
          }
        }
        check(visible > 0, 'No sightline at start ' + drop)
        entries.push({ drop, total, maxPath: +maxPath.toFixed(2), visible })
      }
      // After roaming away from an arena start the same XZ position
      // above and below the ravine must select two different floors.
      for (const [x, y, z, low, high] of [
        [8, 33, -95, 30, 38],
        [8, 6, -95, 3, 11],
        [-83, 22, -59, 20, 27],
        [-110, 22, -33, 20, 27],
        [74, 12.2, -25, 7, 13],
        [74, 16.12, -26, 7, 16.13],
      ]) {
        qa.start(false, 0)
        const { g, player } = qa.state
        const p = player.root.position
        p.copy(arena.project(p.clone().set(x, y, z)))
        if (x === 74) check(Math.abs(p.y - y) < 0.01, 'Wrong station floor ' + describe(p))
        g.wave = 4
        qa.wave()
        check(qa.state.foes.length === 9, 'Missing reinforcements')
        for (const e of qa.state.foes) {
          const q = e.root.position
          check(
            q.y >= low && q.y <= high && p.distanceTo(q) <= 41,
            'Roaming deployment ' + describe(p) + ' to ' + describe(q),
          )
        }
      }
      // A flight started on the bridge must stay above the deck even
      // while the drone follows a target below it on the riverbank.
      qa.start(false, 7)
      const { g, player } = qa.state
      g.wave = 4
      qa.wave()
      const { company, foes } = qa.state
      const drone = foes.find((e) => e.drone)
      const pos = drone.root.position
      pos.set(8, 33, -95)
      // Keep this vertical probe directly above the deck. Squad separation
      // would otherwise push it sideways into open air beyond the railing.
      for (const unit of foes) {
        if (unit !== drone && unit.root.position.distanceTo(pos) < 2)
          unit.root.position.x += unit.root.position.x < 8 ? -3 : 3
      }
      player.root.position.set(8, qa.ground(8, -95), -95)
      for (let frame = 0; frame < 120; frame++) {
        g.time += 1 / 60
        drone.canSee = true
        company.update(drone, 1 / 60)
        check(Math.abs(pos.z + 95) <= 2.5 && Math.abs(pos.x - 8) < 15, 'Drone left deck test area')
        check(pos.y >= 33, 'Drone sank through deck')
      }
      for (const e of foes) {
        const start = qa.state.shots.length
        qa.bolt(e)
        const volley = qa.state.shots.slice(start)
        const damage = { Grudge: 6, Morrow: 26, Vandal: 9 }[e.reserve] ?? (e.drone || e.pistol ? 11 : 16)
        check(
          volley.length === (e.brute ? 3 : 1) &&
            volley.every(
              (shot) =>
                shot.sender === e &&
                shot.speed === (e.reserve === 'Morrow' ? 82 : 49) &&
                shot.damage === damage,
            ),
          'Final wave damage',
        )
      }
      check(qa.state.shots.length === 11, 'Expected nine combatants including one trishot')
      return entries
    })
    console.log('Survival formations', report)
  },
  'index',
  {},
  5131,
)
