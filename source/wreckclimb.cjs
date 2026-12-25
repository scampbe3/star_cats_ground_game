// Build verification: use only normal key events after the starting placement.
// Board the real hull from either low wing, and the west hoist via freight.
const test = require('./test.cjs')
test(
  async (page) => {
    const data = await page.evaluate(() => {
      qa.audio.start = qa.audio.play = () => {}
      document.getElementById('game').requestPointerLock = () => {}
      const hero = qa.state.player.root.position,
        log = []
      const key = (code, down = true) =>
        window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
      const step = (n = 1) => {
        for (let i = 0; i < n; i++) qa.update(1 / 60)
      }
      const check = (label, h, tolerance = 0.02) => {
        const { g } = qa.state
        log.push([label, ...hero.toArray().map((n) => +n.toFixed(3)), g.grounded])
        if (!g.grounded || Math.abs(hero.y - h) > tolerance) throw Error(JSON.stringify(log))
      }
      function place(x, z, yaw = Math.PI) {
        qa.start(true)
        hero.set(x, qa.ground(x, z), z)
        qa.state.g.yaw = yaw
        step(6)
      }
      function walk(axis, target) {
        const s = Math.sign(target - hero[axis])
        key('KeyW')
        for (let i = 0; i < 1250 && s * (target - hero[axis]) > 0; i++) step()
        key('KeyW', false)
        step(29)
        if (s * (target - hero[axis]) > 0.14)
          throw Error(
            'stopped short of ' + target + ' at ' + hero.toArray() + ' via ' + JSON.stringify(log),
          )
      }
      function mount(label, y, boost = false) {
        if (boost) {
          key('Space')
          key('Space', false)
          step(20)
        }
        key('KeyE')
        key('Space')
        key('Space', false)
        let pulled = false
        for (let j = 0; j < 100; j++) {
          step()
          pulled ||= !!qa.state.g.climb
        }
        key('KeyE', false)
        check(label, y)
        if (!pulled) throw Error('missed pull-up ' + label)
      }
      place(-6.91, 36.5)
      walk('z', 37.8)
      mount('wing', -3.38)
      walk('z', 40.12)
      mount('port side', -0.81)
      walk('z', 43.07)
      check('rear deck', -0.15)
      qa.state.g.yaw = Math.PI / 2
      walk('x', -14.2)
      check('open stern', 0.17, 0.07)
      qa.state.g.yaw = Math.PI
      // Ease off before the fin. Walking all the way to the edge leaves enough
      // momentum to slide off the narrow stern before starting the climb.
      walk('z', 43.92)
      mount('sheared fin', 2.68)
      // Move to the outside end of the shorter fin, then leap diagonally to
      // the taller one. The two vanes have no intermediate staircase.
      qa.state.g.yaw = Math.PI / 2
      walk('x', -15.99)
      check('fin tip', 2.68)
      qa.state.g.yaw = 0.45
      key('KeyW')
      step(5)
      key('KeyE')
      key('Space')
      key('Space', false)
      for (let i = 0; i < 51 && !qa.state.g.climb; i++) step()
      key('KeyE', false)
      key('KeyW', false)
      step(95)
      check('tall fin', 3.98)
      place(6.92, 36.6)
      walk('z', 37.98)
      mount('prow', -3.06)
      walk('z', 40.3)
      mount('windshield', -0.48)
      walk('z', 42.67)
      qa.state.g.yaw = Math.PI / 2
      walk('x', 6.48)
      mount('cabin', 0.26)
      place(-1.66, 34)
      walk('z', 48)
      check('cargo bay', -4.5)
      // Each tie has an independent bearing surface. Approach from opposite
      // ends of the slot. Boost out of the water to catch the upper flange,
      // traverse it to the adjacent hull, then return to its middle.
      const ray = (from, direction, distance) => {
        const d = qa.range(hero.clone().set(...from), hero.clone().set(...direction), 8)
        if (Math.abs(d - distance) > 0.002)
          throw Error('Projectile contact at ' + d + ' expected ' + distance + ' from ' + from)
      }
      for (const [z, s, name] of [
        [41.76, 1, 'shore tie'],
        [44.52, -1, 'sea tie'],
      ]) {
        place(-1.62, z - s * 0.99, s === 1 ? Math.PI : 0)
        mount(name, -1.1, true)
        qa.state.g.yaw = (-s * Math.PI) / 2
        walk('x', s === 1 ? -0.65 : -2.7)
        check(name + ' crossing', -1.1)
        if (s === 1) mount('bow bulkhead', -0.59)
        else {
          key('KeyW')
          key('Space')
          key('Space', false)
          step(20)
          key('KeyW', false)
          step(60)
          check('stern bulkhead', -0.15)
        }
        qa.state.g.yaw = (s * Math.PI) / 2
        walk('x', -1.62 + s * 0.24)
        check(name + ' return', -1.1)
        place(-1.62, z)
        key('Space')
        key('Space', false)
        let ceiling = -4.5
        for (let i = 0; i < 66; i++) {
          step()
          ceiling = Math.max(ceiling, hero.y + 1.92)
        }
        if (Math.abs(ceiling + 1.384) > 0.01)
          throw Error('Missed underside ' + name + ' at ' + ceiling)
        check(name + ' underneath', -4.5)
        ray([-1.62, 2, z], [0, -1, 0], 3.1)
        ray([-1.62, -3, z], [0, 1, 0], 1.616)
        ray([-1.62, -1.14, z - s * 2], [0, 0, s], 1.585)
        ray([-1.62, -1.26, z - s * 2], [0, 0, s], 1.855)
      }
      // The repositioned turbine must leave its previous footprint open.
      place(-13.32, 36.8)
      walk('z', 38.28)
      check('cleared sand', -4.5)
      if (hero.z < 38.24) throw Error('Approach blocked by the previous engine footprint')
      mount('port nacelle', -1.44, true)
      place(-46, 27)
      walk('z', 58.77)
      check('west quay', -3.12)
      qa.state.g.yaw = -Math.PI / 2
      walk('x', -30)
      check('span west', 0.24)
      walk('x', 27)
      check('span east', 0.24)
      walk('x', 42.73)
      check('east quay', -3.12)
      qa.state.g.yaw = Math.PI
      walk('z', 68)
      check('east shoreline', -4.5)
      place(-4, 54)
      walk('z', 63)
      check('underpass', -4.5)
      place(43, 27)
      walk('z', 46.06)
      qa.state.g.yaw = -Math.PI / 2
      walk('x', 45.31)
      mount('east rack', -1.28)
      walk('x', 47.46)
      mount('office roof', 0.93)
      place(-19.55, 51.6, Math.PI / 2)
      walk('x', -20.57)
      mount('freight', -2.15)
      walk('x', -23.51)
      mount('spreader', 0.34)
      // Jump straight up and land back on the strip. Then step off the
      // west side and walk directly below the suspended load.
      key('Space')
      key('Space', false)
      let peak = hero.y
      for (let i = 0; i < 70; i++) {
        step()
        peak = Math.max(peak, hero.y)
      }
      if (peak < 1.56) throw Error('Blocked by the cables')
      check('spreader landing', 0.34)
      walk('x', -27.8)
      check('drop to water', -4.5)
      place(-25.5, 49, Math.PI)
      walk('z', 53.61)
      check('below spreader', -4.5)
      // Walk the actual pressure hull, including both shoulders next to the
      // fins, with no jump input. Check foot contact and the smoothed camera.
      let trips = 0,
        maxLift = 0
      for (const hz of [30, 60, 120])
        for (const z of [42.13, 43.35, 44.24])
          for (const dir of [1, -1])
            for (const gait of ['walk', 'sprint', 'crouch']) {
              qa.start(true)
              const { g } = qa.state
              const target = dir > 0 ? -6.91 : -17.55
              hero.set(dir > 0 ? -17.55 : -6.91, dir > 0 ? -0.51 : z < 42.38 ? -0.28 : -0.15, z)
              g.yaw = (-dir * Math.PI) / 2
              if (gait === 'crouch') {
                key('KeyC')
                key('KeyC', false)
              }
              for (let i = 0; i < hz / 2; i++) qa.movePlayer(1 / hz)
              if (gait === 'sprint') key('ShiftLeft')
              key('KeyW')
              let view = hero.y + g.stepView,
                crest = -Infinity
              const fail = (why) => {
                throw Error([why, hz, z, dir, gait, ...hero.toArray()].join(' '))
              }
              for (let i = 0; i < 7 * hz && dir * (target - hero.x) > 0; i++) {
                const x = hero.x
                qa.movePlayer(1 / hz)
                if (!g.grounded || g.climb || dir * (hero.x - x) <= 0) fail('Stopped on hull')
                crest = Math.max(crest, hero.y)
                const lift = Math.abs(hero.y + g.stepView - view)
                if (lift > 0.13) fail('Sudden rise ' + lift)
                maxLift = Math.max(lift, maxLift)
                view = hero.y + g.stepView
              }
              if (dir * (target - hero.x) > 0 || Math.abs(hero.z - z) > 0.06 || crest < 0.43)
                fail('Missed hull crossing')
              if (g.sprinting !== (gait === 'sprint') || g.crouch > 0.95 !== (gait === 'crouch'))
                fail('Wrong gait')
              key('KeyW', false)
              key('ShiftLeft', false)
              trips++
            }
      log.push(['hull crossings', trips, 'max view step', +maxLift.toFixed(3)])
      return log
    })
    console.table(data)
  },
  'index',
  {},
  487,
)
