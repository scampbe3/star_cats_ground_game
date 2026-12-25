// Replay the original charge sequence independently of level geometry.
const encounterSeed = 1063959493
// Judge each shell against the stance visible BEFORE the input is processed.
// The player's shotgun resolves before Vex advances her pose for that frame.
require('./test.cjs')(
  async (page) => {
    const result = await page.evaluate(() => {
      qa.audio.start = qa.audio.play = qa.audio.charge = game.requestPointerLock = () => {}
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const mouse = (down) =>
        game.dispatchEvent(
          new MouseEvent(down ? 'mousedown' : 'mouseup', { button: 0, bubbles: true }),
        )
      const results = []
      for (const hz of [30, 60, 120]) {
        const dt = 1 / hz
        function lane(distance, wait) {
          qa.start(false, 2)
          const { g, foes, player } = qa.state,
            e = foes[0],
            p = player.root.position,
            b = e.root.position,
            s = e.vexState
          p.set(-105, 22, -37)
          b.set(p.x + distance, 22, -37)
          g.floor = 22
          e.heading = e.root.rotation.y = -Math.PI / 2
          const tick = () => {
            const d = Math.hypot(p.x - b.x, p.z - b.z)
            g.yaw = Math.atan2(p.x - b.x, p.z - b.z) + Math.asin(Math.min(0.8, 0.825 / d))
            g.pitch = Math.atan2(b.y - p.y - 0.57, d)
            qa.update(dt)
          }
          const advance = (seconds) => {
            for (let i = 0; i < Math.round(seconds * hz); i++) tick()
          }
          const fire = (seconds) => {
            const life = e.life,
              hits = g.hits
            mouse(true)
            advance(seconds)
            const protectedAtRelease = e.guarding
            mouse(false)
            tick()
            check(
              g.hits === hits + 1,
              'Shell missed test target at ' + [hz, distance, wait, seconds],
            )
            return { protectedAtRelease, damage: life - e.life, stopped: s.blockedUntil > g.time }
          }
          advance(wait)
          return { g, e, s, p, b, fire, tick, advance }
        }
        let stopped = 0
        for (const [distance, start] of [
          [9, 0.4],
          [15, 0.4],
          [23, 0.4],
          [23, 0.85],
        ]) {
          for (const hold of [0.4, 0.45, 0.5]) {
            const l = lane(distance, start),
              r = l.fire(hold)
            check(
              r.protectedAtRelease && r.damage === 0 && r.stopped && !l.g.hit,
              'Frontal leak ' + [hz, distance, start, hold],
            )
            stopped++
          }
        }
        const taps = lane(23, 0.4)
        check(taps.fire(0.08).damage > 0, 'Unexpected instant tap defense')
        taps.advance(1.05)
        const follow = taps.fire(0.08)
        check(
          follow.protectedAtRelease && follow.damage === 0 && follow.stopped,
          'Guard expired during pump',
        )
        const late = lane(23, 1)
        // Exercise the crossed guard after three unblocked turret hits.
        const strike = (damage, source) => {
          const random = Math.random
          Math.random = () => 0.5
          try {
            qa.damageEnemy(late.e, damage, late.b.clone(), false, source)
          } finally {
            Math.random = random
          }
        }
        for (let i = 0; i < 3; i++) strike(1, 'turret')
        check(late.s.mode === 'guard', 'Did not raise blades')
        while (late.s.u < 0.865 && late.s.mode === 'guard') late.tick()
        check(late.e.guarding, 'Visibly crossed guard expired')
        const shell = late.fire(0.26)
        check(
          shell.protectedAtRelease && shell.damage === 0 && shell.stopped,
          'Late windup escaped guard',
        )
        const life = late.e.life
        const front = late.p.clone().set(Math.sin(late.e.heading), 0, Math.cos(late.e.heading))
        late.p.copy(late.b).addScaledVector(front, -3)
        strike(12, 'primary')
        check(late.e.life === life - 12, 'Reversed shot blocked')
        // A partial release may beat a planned sidestep, but the next visible
        // windup must be able to draw out a fresh defense.
        const repeat = lane(23, 0.4),
          series = []
        repeat.g.hp = 500
        repeat.g.hurtCd = 20
        for (let i = 0; i < 3; i++) {
          series.push(repeat.fire(0.45).damage)
          if (i < 2) repeat.advance(1.05)
        }
        check(
          !series[0] && series[1] > 0 && !series[2],
          'Stale sidestep decision ' + [hz, ...series],
        )
        results.push({ hz, stopped, follow: follow.damage, late: shell.damage, series })
      }
      return results
    })
    console.log(JSON.stringify(result))
  },
  'index',
  {},
  144,
  encounterSeed,
)
