// Exercise the opening ground volley and the hurt window using live bolts.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const key = (code, down) =>
        dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
      qa.audio.start = qa.audio.play = game.requestPointerLock = () => {}
      const results = []
      for (const hz of [30, 60, 120])
        for (const response of ['none', 'roll', 'dash', 'guard', 'lunge']) {
          qa.start(false, 2)
          const { g, player, foes, shots } = qa.state,
            e = foes[0],
            s = e.vexState,
            p = player.root.position,
            b = e.root.position
          p.set(-105, 22, -37)
          b.set(-82, 22, -37)
          e.heading = e.root.rotation.y = -Math.PI / 2
          g.floor = 22
          const dt = 1 / hz,
            times = [],
            hits = [],
            seen = new Set(),
            reflections = new Set()
          let start, end, next
          const label = hz + ' Hz ' + response + ' '
          if (response === 'guard' || response === 'lunge')
            dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }))
          if (response === 'guard') game.dispatchEvent(new MouseEvent('mousedown', { button: 1 }))
          for (let i = 0; i < 2 * hz; i++) {
            g.yaw = Math.atan2(p.x - b.x, p.z - b.z)
            const before = g.hp
            qa.update(dt)
            if (s.mode === 'shoot' && start === undefined) start = g.time - dt
            if (start !== undefined && end === undefined && s.mode !== 'shoot') end = g.time
            if (end !== undefined && s.mode !== 'idle' && next === undefined) next = g.time
            for (const shot of shots) {
              if (shot.reflected) reflections.add(shot)
              if (!shot.volley || seen.has(shot)) continue
              const muzzle = seen.size % 2 ? e.offMuzzle : e.muzzle
              const origin = shot.a.position.clone().addScaledVector(shot.dir, -shot.speed * dt)
              check(
                origin.distanceTo(muzzle.getWorldPosition(p.clone())) < 0.025,
                label + 'detached shot',
              )
              check(
                muzzle.getWorldDirection(p.clone()).dot(shot.dir) > 0.995,
                label + 'aim at shot ' + seen.size,
              )
              check(
                shot.damage === 8 && shot.speed === 41 && shot.sender === e,
                label + 'bolt tuning',
              )
              seen.add(shot)
              times.push(g.time - start)
            }
            if (before > g.hp) {
              hits.push(before - g.hp)
              if (hits.length === 1) {
                if (response === 'roll' || response === 'dash')
                  key(response === 'roll' ? 'AltLeft' : 'KeyF', true)
                if (response === 'lunge') {
                  key('KeyW', true)
                  key('ShiftLeft', true)
                  game.dispatchEvent(new MouseEvent('mousedown', { button: 0 }))
                }
              }
            }
            if (g.time > 1.85) break
          }
          for (const code of ['KeyW', 'ShiftLeft', 'KeyF', 'AltLeft']) key(code, false)
          dispatchEvent(new MouseEvent('mouseup', { button: 0 }))
          check(
            times.length === 4 && Math.abs(end - start - 0.477) < dt + 1e-6,
            label + 'runtime ' + [start, end, times],
          )
          for (const [j, beat] of [0.12474, 0.25236, 0.34836, 0.44436].entries()) {
            check(
              times[j] >= beat - 1e-6 && times[j] < beat + dt + 1e-6,
              label + 'late beat ' + times,
            )
          }
          if (response === 'none') {
            check(
              next - end >= 0.144 && next - end < 0.144 + dt + 1e-6,
              label + 'recovery ' + [end, next],
            )
            check(hits.join(',') === '8,8,8,8', label + 'damage ' + hits)
            results.push({ hz, shots: times.map((t) => Math.round(t * 1000)), damage: 100 - g.hp })
          } else if (response === 'guard') {
            check(
              g.hp === 100 && reflections.size === 4,
              label + 'deflection ' + [g.hp, reflections.size],
            )
          } else check(hits.join(',') === '8', label + 'damage during evasion ' + hits)
        }
      return results
    })
    console.log(JSON.stringify(report))
  },
  'index',
  {},
  144,
)
