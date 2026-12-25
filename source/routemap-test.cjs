// March an actual sentry along named corridors on both map levels.
// Inputs and steering run through the same browser game as regular play.
require('./test.cjs')(
  async (page) => {
    const metrics = await page.evaluate(() => {
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      qa.start()
      const { company, g, player, foes } = qa.state,
        { arena, squad } = company
      const V = (x, z, y = qa.ground(x, z)) => player.root.position.clone().set(x, y, z)
      const at = (v) => arena.project(V(...v))
      const snap = (p) => p.toArray().map((n) => +n.toFixed(2))
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const e = foes[0],
        p = e.root.position
      for (const a of foes.slice(1)) a.life = 0
      e.grenades = 0
      e.dodgeAt = squad.grenadeAt = 1e6
      player.root.position.copy(at([101, 66]))
      squad.contact.copy(player.root.position)
      // Both long orders must go round all three folds. The ridge below
      // the houses is no longer a direct route up from the foot of the hill.
      // Check the full cross-section of each bend at the ridge line.
      // A sentry can stay tight to the inner rock or use the outside lane.
      const bends = [
        { left: 91, right: 98, z: -59.5 },
        { left: 50, right: 57, z: -72.5 },
        [91, -87, 27.4, 4.3],
      ]
      const pass = [...bends, [8, -95, 33]]
      const { x: wx, z: wz, h: roof } = qa.boxes.find((b) => b.hall && b.bridge && b.x < 0)
      const floor = roof - 3.92
      const trips = [
        ['broken east', [12, -8], [29, -8, 2.4], [23, -8, 3.67]],
        ['broken west', [29, -8, 2.4], [12, -8], [23, -8, 3.67]],
        ['south bridge', [29, 9], [12, 9], [23, 9, 2.4]],
        // A single order must find the requested bridge and carry through
        // the ruin stair or open slope. The south side has no dedicated ramp.
        [
          'broken ascent',
          [12, -8],
          [74, -7, 8],
          [23, -8, 3.67],
          [45, -9.8, qa.ground(45, -9.8), 3.7],
        ],
        [
          'broken descent',
          [74, -7, 8],
          [12, -8],
          [45, -9.8, qa.ground(45, -9.8), 3.7],
          [23, -8, 3.67],
        ],
        ['south ascent', [12, 9], [74, -7, 8], [23, 9, 2.4], 'open hill'],
        ['south descent', [74, -7, 8], [12, 9], 'open hill', [23, 9, 2.4]],
        ['channel', [23, -27, 4], [23, 37, qa.ground(23, 37)], [23, -8, -2.4], [23, 9, -2.4]],
        ['west gallery', [wx, wz + 14, floor], [wx, wz, roof]],
        ['west underpass', [wx - 5, wz, floor], [wx + 5, wz, floor], [wx, wz, floor]],
        ['east terrace', [34, 10, 2.4], [34, -4, 2.4]],
        ['satellite ascent', [74, -6, 8], [74, -26, 16.12], [74, -19, 12.2], [68.5, -30, 16.12]],
        ['satellite descent', [74, -26, 16.12], [74, -6, 8], [68.5, -30, 16.12], [74, -19, 12.2]],
        ['open northwest aisle', [0, 0], [-4, -7.8, 0]],
        ['eastern drum lane', [6.5, -1], [6.5, -5.5], [6.5, -3.1, 0]],
        ['western drum lane', [-4.5, 2], [-4.5, 6.5], [-4.5, 5.7, 0]],
        ['harbor breach', [-1, 33, qa.ground(-1, 33)], [-1, 48, -4.5], [-1, 43, -4.5]],
        ['cross district', [-29, -35, 4], [31, 18, 1.5]],
        ['bridge to ditch', [21, -8, 2.4], [23, -8, -2.4]],
        ['hall to roof', [wx, wz, floor], [wx, wz, roof]],
        ['north cliff', [-10, -32, 4], [-78, -68, 22], ...pass],
        ['cliff shelf', [-78, -68, 22], [-96, -45, 22]],
        ['high bridge east', [-17, -95, 33], [33, -95, 33], [8, -95, 33]],
        ['high bridge west', [33, -95, 33], [-17, -95, 33], [8, -95, 33]],
        ['inner glade ascent', [-93, -67], [-88.5, -91.5], [-95.25, -76, 24.8, 3.9]],
        ['inner glade descent', [-88.5, -91.5], [-93, -67], [-95.25, -76, 24.8, 3.9]],
        ['inner glade to north house', [-88.5, -91.5], [-78, -68]],
        ['river up', [-66, -12], [8, -110]],
        ['river down', [8, -110], [-66, -12]],
        ['gorge', [8, -87], [8, -104], [8, -95]],
        ['gorge to bridge', [8, -86], [8, -95, 33], ...bends],
        ['outpost approach', [74, -43, 8], [74, -7, 8]],
        ['outpost roof', [74, -6, 8], [74, -25, 12.2]],
        ['outpost interior', [74, -38, 8], [74, -21, 8]],
        ['the falls', [-78, -68, 22], [-69, -12], ...pass],
        ['inner east uphill', [94, -58], [93, -62], bends[0]],
        ['inner east downhill', [93, -62], [94, -58], bends[0]],
        ['inner west uphill', [54, -71], [56, -75], bends[1]],
        ['inner west downhill', [56, -75], [54, -71], bends[1]],
        ['switchback one', [74, -43, 8], [96, -58, 12.15]],
        ['switchback two', [96, -58, 12.15], [52, -74, 20.55]],
        ['switchback three', [52, -74, 20.55], [91, -88, 27.6]],
        ['switchback four', [91, -88, 27.6], [65, -100, 32.6]],
        ['summit path', [65, -100, 32.6], [-79, -80, 22.6], [8, -95, 33]],
        ['shelf descent', [-79, -80, 22.6], [-88, -45, 22]],
        [
          'west hall to pier',
          [-37.95, 10],
          [-45.9, 34, -3.12],
          [-43.77, 14, qa.ground(-43.77, 14), 4.35],
        ],
        [
          'pier to west hall',
          [-45.9, 34, -3.12],
          [-37.95, 10],
          [-43.77, 14, qa.ground(-43.77, 14), 4.35],
        ],
        ['west pier', [-46, 30, qa.ground(-46, 30)], [-46, 59, -3.12]],
        ['east pier', [43, 60, -3.12], [43, 30, qa.ground(43, 30)]],
        ['freight office', [-46.96, -40.99], [53.5, 50, -3.12]],
        ['catwalk', [-46, 59, -3.12], [43, 59, -3.12], [0, 59, 0.24]],
        ['under catwalk', [0, 52, -4.5], [0, 66, -4.5], [0, 59, -4.5]],
      ]
      const report = { cells: arena.reachable, perches: arena.edges.length, travel: [] }
      check(!arena.free(V(0, 78)) && arena.project(V(0, 92)).z <= 71.54, 'Navigated into open sea')
      check(!arena.line(V(21, -8, 2.4), V(25, -8, 2.4)), 'Gap treated as walkable')
      for (const [name, start, target, ...gates] of trips)
        for (const hz of name.startsWith('inner') ||
        name.startsWith('broken') ||
        name === 'south ascent' ||
        name === 'south descent'
          ? [30, 60, 120]
          : [30]) {
          p.copy(at(start))
          e.walk.setScalar(0)
          e.cd = 1000
          e.ascent = e.edge = e.climb = null
          e.speedY = 0
          e.grounded = true
          e.sprint = 0
          const goal = at(target)
          check(
            (target.length < 3 || Math.abs(goal.y - target[2]) < 0.69) &&
              Math.hypot(goal.x - target[0], goal.z - target[1]) < 2,
            'Missing destination ' + name + ' ' + snap(goal),
          )
          // The two full passes now measure roughly 400 m and 460 m.
          // Keep all the short-trip deadlines unchanged.
          const limit = name === 'north cliff' ? 96 : name === 'the falls' ? 110 : 70
          squad.send(e, 'search', goal, limit + 10)
          const route = e.route.map(snap),
            through = gates.map(() => false)
          const launches = e.route.filter((q) => q.landing)
          if (name.startsWith('broken'))
            check(
              launches.length === 1,
              'Missing breach maneuver ' + name + ' ' + JSON.stringify(route),
            )
          let n = 0,
            dt = 1 / hz,
            maxStall = 0,
            jumps = 0,
            airborne = false,
            apex = -Infinity
          for (; n < hz * limit && p.distanceTo(goal) > 0.36; n++) {
            g.time += dt
            company.update(e, dt)
            for (let i = 0; i < gates.length; i++) {
              const gate = gates[i]
              if (gate === 'open hill') {
                if (
                  Math.abs(p.x - 45) < 0.25 &&
                  p.z > -7.55 &&
                  p.z < 12 &&
                  Math.abs(p.y - qa.ground(p.x, p.z)) < 0.12
                )
                  through[i] = true
              } else if (gate.left !== undefined) {
                if (
                  p.x >= gate.left &&
                  p.x <= gate.right &&
                  Math.abs(p.z - gate.z) < 0.18 &&
                  e.grounded &&
                  Math.abs(p.y - qa.ground(p.x, p.z)) < 0.03
                )
                  through[i] = true
              } else if (p.distanceTo(V(...gate)) < (gate[3] ?? 1.58)) through[i] = true
            }
            maxStall = Math.max(maxStall, e.stalled)
            if (e.jetTime || e.ascent || e.dash || e.climb)
              throw Error('Unexpected boost or grab ' + name)
            if (e.leap) {
              check(
                e.crossing && Math.abs(p.x - 23) < 2.55 && Math.abs(p.z + 8) < 1.42 && p.y >= 2.39,
                'Jump outside gap ' + name + ' ' + snap(p),
              )
              apex = Math.max(apex, p.y)
              if (!airborne) jumps++
            }
            if (airborne && e.grounded)
              check(
                p.y > 2.39 && Math.abs(p.x - 23) > 1.45,
                'Missed far lip ' + name + ' ' + snap(p),
              )
            airborne = e.leap
          }
          if (name.startsWith('broken'))
            check(
              jumps === 1 && Math.abs(apex - 3.67) < 0.02 && e.grounded,
              'Expected one normal jump ' + name + ' ' + hz,
            )
          if (name.startsWith('south'))
            check(!jumps && e.grounded, 'Unexpected jump on intact crossing ' + name)
          const trip = { name, hz, dt: +(n * dt).toFixed(2), to: snap(p), jumps }
          if (p.distanceTo(goal) > 0.4 || through.includes(false))
            throw Error(
              'Failed ' +
                JSON.stringify({
                  trip,
                  goal: snap(goal),
                  route,
                  through,
                  maxStall,
                  task: e.task,
                  last: e.route.map(snap),
                }),
            )
          report.travel.push(trip)
        }
      // Verify a short hop, a pull-up, a running approach and a
      // low wall whose approach starts on an uphill slope.
      report.ascents = []
      for (const [x, z, dir, gap, grab] of [
        [6.05, 8.65, 'z', 0.6, false],
        [3.62, 7.86, 'x', 0.6, true],
        [3.62, 7.86, 'x', 3.6, true],
        [18.48, -2.45, 'x', 0.6, false],
      ]) {
        const edge = arena.edges.find(
          (f) => Math.abs(f.b.x - x) < 0.03 && Math.abs(f.b.z - z) < 0.03 && f.normal[dir] === 1,
        )
        check(edge, 'Missing ascent ' + [x, z, dir])
        p.copy(arena.project(edge.face.clone().addScaledVector(edge.normal, -gap)))
        e.walk.setScalar(0)
        e.cd = 1000
        e.heading = e.root.rotation.y = Math.atan2(edge.normal.x, edge.normal.z)
        e.ascent = e.edge = e.climb = e.rail = null
        e.speedY = 0
        e.grounded = true
        e.sprint = 0
        e.leap = false
        e.jetAvailable = false
        e.coyote = e.stepHold = e.catchTime = e.impact = e.jetTime = e.ascentTime = 0
        squad.send(e, 'climb', edge.entry, 5, edge)
        let boosted = false,
          climbed = false
        for (let n = 0; n < 180 && e.task === 'climb'; n++) {
          g.time += 1 / 60
          company.update(e, 1 / 60)
          if (e.jetTime) boosted = true
          if (e.climb) climbed = true
          if (e.grounded && Math.abs(p.y - edge.b.h) < 0.04) break
        }
        report.ascents.push([snap(p), climbed, boosted])
        check(
          e.grounded && Math.abs(p.y - edge.b.h) < 0.05 && climbed === grab && !boosted && !e.dash,
          'Bad ascent ' + JSON.stringify(report.ascents),
        )
      }
      // The raised hull is disconnected from the ground graph. Exercise
      // sentry steering on the deck in both directions, then let the squad
      // choose its own sequence of jumps from the beach in the test below.
      report.stern = []
      const stern = [V(-17.55, 43.35, -0.51), V(-6.91, 43.35, -0.15)]
      for (const hz of [30, 60, 120])
        for (let side = 0; side < 2; side++) {
          const goal = stern[1 - side]
          p.copy(stern[side])
          e.walk.setScalar(0)
          e.cd = 1000
          e.ascent = e.edge = e.climb = e.rail = null
          e.speedY = e.sprint = e.stepHold = 0
          e.grounded = true
          e.leap = e.canSee = false
          squad.send(e, 'search', goal, 9)
          e.route = [goal]
          let n = 0
          for (; n < hz * 8 && p.distanceTo(goal) > 0.34; n++) {
            g.time += 1 / hz
            company.update(e, 1 / hz)
            check(
              e.grounded && !e.leap && !e.jetTime && !e.climb && !e.ascent && !e.dash,
              'Left stern ' + snap(p),
            )
            check(Math.abs(p.z - 43.35) < 0.18, 'Wandered off spine ' + snap(p))
          }
          check(
            p.distanceTo(goal) < 0.36,
            'Blocked on stern ' + JSON.stringify([hz, side, snap(p)]),
          )
          report.stern.push({ hz, end: snap(p) })
        }
      // The two hull halves and the crane load each require successive pulls.
      // Give the squad a sighting up high, without issuing a climb order.
      report.boarding = []
      for (const [x, z, target] of [
        [-7, 34, [-16.25, 45.16, 2.68]],
        [7, 34, [2.25, 43, 0.26]],
        [-19, 51, [-25, 52.46, 0.34]],
      ]) {
        const signal = V(...target),
          segments = arena.wreckRoute(signal)
        check(segments, 'Missing climb route ' + target)
        if (x === -7) check(segments.length === 3, 'Extra radiator jump on the port route')
        squad.contact.copy(signal)
        p.copy(at([x, z]))
        e.walk.setScalar(0)
        e.cd = 1000
        e.ascent = e.edge = e.climb = e.rail = null
        e.speedY = e.perchAt = e.until = e.coverUntil = e.sprint = 0
        e.grounded = true
        e.leap = e.canSee = false
        const climbed = new Set()
        for (let n = 0; n < 1200; n++) {
          g.time += 1 / 60
          company.update(e, 1 / 60)
          if (e.ascent) climbed.add(e.ascent)
          if (e.jetTime || e.dash) throw Error('Boost on hull')
          if (e.task === 'hold' && climbed.size === segments.length) break
        }
        const result = [snap(p), climbed.size, e.task]
        report.boarding.push(result)
        check(
          e.grounded && climbed.size === segments.length && Math.abs(p.y - signal.y) < 0.05,
          'Failed boarding ' + JSON.stringify(result),
        )
      }
      // Switch to autonomous search. Lose initial contact, let a coarse
      // signal reach the squad, then reacquire and fire from the beach.
      qa.start()
      const state = qa.state,
        a = state.foes[0]
      for (const b of state.foes.slice(1)) b.life = 0
      player.root.position.copy(at([-1, 44, -4.5]))
      a.root.position.copy(at([0, -14]))
      a.grenades = 0
      const team = state.company
      team.squad.contact.set(0, 0, 0)
      for (let i = 0; i < 30 * 38 && a.shotAt < 0; i++) {
        state.g.time += 1 / 30
        team.squad.scan()
        team.update(a, 1 / 30)
      }
      check(
        a.shotAt > 0,
        'Could not reacquire in harbor ' +
          JSON.stringify([snap(a.root.position), a.task, a.route.map(snap)]),
      )
      report.reacquired = +a.shotAt.toFixed(2)
      // Let an isolated sentry choose its own orders. The grade initially
      // masks the target or leaves it outside weapon range. Require a live
      // sightline and a fired shot from the opposite side of the approach.
      report.pursuit = []
      for (const z of [-8, 9])
        for (const uphill of [true, false]) {
          qa.start()
          const { company: team, foes: actors, g: state } = qa.state,
            bot = actors[0]
          for (const other of actors.slice(1)) other.life = 0
          const lower = at([12, z]),
            upper = at([74, -7, 8])
          const source = uphill ? lower : upper,
            target = uphill ? upper : lower
          bot.root.position.copy(source)
          bot.grenades = 0
          player.root.position.copy(target)
          team.squad.contact.copy(target)
          for (let i = 0; i < 30 * 35 && bot.shotAt < 0; i++) {
            state.time += 1 / 30
            team.squad.scan()
            team.update(bot, 1 / 30)
          }
          const atShot = bot.root.position
          check(
            bot.shotAt > 0 && Math.abs(atShot.x - source.x) > 35,
            'Outpost pursuit stalled ' +
              JSON.stringify([z, uphill, snap(atShot), bot.task, bot.route.map(snap)]),
          )
          report.pursuit.push({ z, uphill, shot: +bot.shotAt.toFixed(2), at: snap(atShot) })
        }
      // Walk through the five former banks of stone seats and both
      // fallen shafts. A leftover step would lift the player, while a
      // hidden column would stop forward motion.
      const lanes = [
        [-4.54, -3.8, 0, -1, 4.62],
        [-4.7, -3.4, -1, 0, 3.75],
        [4.58, -4.5, 0, -1, 2.72],
        [4.8, 4.25, 1, 0, 3.62],
        [-4.25, 3.86, -1, 0, 2.84],
        [-4.41, 4.78, 0, 1, 1.97],
        [6.92, -1.7, 0, -1, 2.15],
      ]
      const walk = (on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'KeyW' }))
      for (const [x, z, dx, dz, len] of lanes) {
        qa.start(true)
        const { g, player } = qa.state,
          boot = player.root.position
        boot.set(x, 0, z)
        g.yaw = Math.atan2(-dx, -dz)
        walk(true)
        let travel = 0
        for (let i = 0; i < 90 && travel < len; i++) {
          qa.movePlayer(1 / 60)
          check(g.grounded && Math.abs(boot.y) < 0.001, 'Raised arena floor ' + snap(boot))
          travel = (boot.x - x) * dx + (boot.z - z) * dz
        }
        walk(false)
        check(travel >= len, 'Obstructed arena floor ' + snap(boot))
      }
      report.openLanes = lanes.length
      return report
    })
    console.log('Layered navigation', JSON.stringify(metrics))
  },
  process.argv.includes('--dev') ? 'routemap-test' : 'index',
  {},
  2217,
)
