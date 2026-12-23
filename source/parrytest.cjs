// Replay the same approach through actual guard input at either edge of the window.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      game.requestPointerLock = qa.audio.start = () => {}
      const click = (button) => {
        for (const type of ['mousedown', 'mouseup'])
          game.dispatchEvent(new MouseEvent(type, { button, bubbles: true }))
      }
      const counts = []
      for (const hz of [20, 30, 60, 120]) {
        const dt = 1 / hz
        const run = (press = -1, flank = false, counter = false, target = 0) => {
          qa.start(false, 2)
          const { player, foes, g } = qa.state,
            p = player.root.position,
            e = foes[0],
            q = e.root.position,
            s = e.vexState
          const check = (ok, msg) => {
            if (!ok)
              throw Error(
                msg +
                  ' ' +
                  JSON.stringify({
                    hz,
                    press,
                    flank,
                    g: g.time,
                    hp: g.hp,
                    v: e.life,
                    action: s.mode,
                    step: s.step,
                    u: s.u,
                  }),
              )
          }
          q.copy(p)
          q.z -= 1.45
          q.y = qa.ground(q.x, q.z)
          game.dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true }))
          let sounds = 0
          qa.audio.play = (name) => {
            if (name === 'parry') sounds++
          }
          const tick = () => {
            g.yaw = Math.atan2(p.x - q.x, p.z - q.z) + (flank ? Math.PI / 2 : 0)
            qa.update(dt)
          }
          for (let i = 0; i < 4 * hz; i++) {
            if (i === press) click(1)
            const hp = g.hp
            tick()
            if (!g.blockFlash && g.hp === hp) continue
            if (s.mode === 'combo' && s.step < target) continue
            if (press === -1) {
              check(
                s.mode === 'combo' && s.step === target && hp - g.hp === [10, 11, 13, 19][target],
                'Baseline failed',
              )
              return i + 1
            }
            const parry = s.mode === 'parried'
            if (flank) {
              check(!parry && g.hp === 90 && g.blockFlash === 0 && !sounds, 'Flank blocked')
              return
            }
            check(
              g.hp === hp && Math.abs(g.stamina - (95 - 15 * (i + 1 - press) * dt)) < 1e-6,
              'Block cost',
            )
            if ((i + 1 - press) * dt > 0.1500001) {
              check(!parry && !sounds, 'Early guard interrupted Vex')
              for (let k = 0; k < hz && s.step === 0; k++) tick()
              check(s.mode === 'combo' && s.step === 1, 'Normal block ended combo')
              return
            }
            check(
              parry && sounds === 1 && s.parryFrom.step === target && !e.guarding,
              'Missed interrupt',
            )
            const time = g.time
            if (counter) {
              click(0)
              click(0)
            }
            for (let k = 0; k < hz && s.mode === 'parried'; k++) {
              check(
                !e.guarding && g.hp === hp && e.primary === 0,
                'Protected Vex or damage during recoil',
              )
              tick()
            }
            check(
              s.mode === 'idle' && g.time - time >= 0.6 - 1e-7 && g.time - time < 0.6 + dt + 1e-7,
              'Unexpected stagger length',
            )
            if (counter) check(!g.block && e.life === 895, 'Two-hit riposte')
            else {
              for (let k = 0; k < 2 * hz && s.mode === 'idle'; k++) tick()
              check(
                s.mode !== 'idle' && (s.mode !== 'combo' || s.step === 0),
                'Interrupted combo resumed',
              )
            }
            return
          }
          throw Error('No contact at ' + hz)
        }
        const first = run(),
          frames = Math.floor(0.15 * hz + 1e-8)
        run(first - frames - 1)
        run(first - frames)
        run(first - 1, false, true)
        run(first - 1, true)
        const contacts = [first]
        for (const target of [1, 2, 3]) {
          const contact = run(-1, false, false, target)
          run(contact - frames, false, false, target)
          contacts.push(contact)
        }
        counts.push({ hz, contacts, edge: frames / hz })
      }
      return counts
    })
    console.log(report)
  },
  'index',
  {},
  144,
)
