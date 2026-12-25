// Sprint around the houses, then turn with a loaded or reloading shotgun.
// Sample protection on the pose that was visible when the shell fired.
require('./test.cjs')(
  async (page) => {
    const rows = await page.evaluate(() => {
      game.requestPointerLock = qa.audio.start = qa.audio.play = qa.audio.charge = () => {}
      const key = (code, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
      const mouse = (down) =>
        game.dispatchEvent(
          new MouseEvent(down ? 'mousedown' : 'mouseup', { button: 0, bubbles: true }),
        )
      const rows = []
      for (const hz of [30, 60, 120])
        for (const run of ['cross', 'open', 'catch', 'break', 'counter', 'reload']) {
          qa.start(false, 2)
          const { g, foes, player } = qa.state,
            e = foes[0],
            p = player.root.position,
            q = e.root.position,
            s = e.vexState
          const check = (ok, msg) => {
            if (!ok) throw Error([run, hz, g.time, s.mode, s.u, msg].join(' '))
          }
          let west = false,
            turned = false,
            press = null,
            result = null
          key('ShiftLeft', true)
          for (let i = 0; i < 6 * hz; i++) {
            if (p.z >= -37.48) west = true
            const dash = s.mode === 'dash' && s.huntAttack
            if (run === 'counter' || run === 'reload') {
              if (s.mode === 'airVolley' && s.u > 0.9) turned = true
            } else if (dash) turned = true
            const d = Math.hypot(p.x - q.x, p.z - q.z)
            g.yaw = turned
              ? Math.atan2(p.x - q.x, p.z - q.z) + Math.asin(Math.min(0.8, 0.825 / d))
              : west
                ? Math.PI / 2
                : Math.PI
            g.pitch = turned ? Math.atan2(q.y - p.y - 0.57, d) : 0
            key('KeyW', !turned)
            key('KeyS', turned)
            if (turned && press === null) {
              press = g.time
              if (run === 'reload') {
                g.magazines[0] = g.ammo = 3
                key('KeyR', true)
                key('KeyR', false)
                check(g.reload > 0, 'Reload failed to start')
              } else if (run !== 'break') mouse(true)
            }
            const open = run === 'open' || run === 'catch'
            const release =
              turned &&
              !result &&
              run !== 'reload' &&
              (run === 'counter' ? g.time - press >= 0.43 : s.u >= (open ? 0.32 : 0.137))
            const life = e.life,
              hits = g.hits,
              protectedNow = e.guarding
            if (release) {
              if (run === 'break') qa.damageEnemy(e, 250, q.clone(), false, 'primary')
              else mouse(false)
            }
            // Check both sides of the single-blade roll on the same dash frame.
            const random = Math.random
            if (release && open) Math.random = () => (run === 'catch' ? 0.249 : 0.25)
            qa.update(1 / hz)
            Math.random = random
            if (release) {
              if (run !== 'break') check(g.hits === hits + 1, 'Shot missed')
              const damage = life - e.life
              if (run === 'open')
                check(
                  !protectedNow && damage > 0 && !s.bodyGuard,
                  'Protection after the blades opened',
                )
              else if (run === 'catch')
                check(
                  !protectedNow && !damage && s.bodyGuard && s.blockedUntil > g.time,
                  'Missed the fallback catch',
                )
              else
                check(
                  protectedNow && !damage && s.blockedUntil > g.time,
                  'Frontal hit through crossed blades',
                )
              if (run === 'break')
                check(s.mode === 'stagger' && !e.guarding, 'Heavy hit failed to break guard')
              result = { hz, run, damage, time: g.time }
              if (run !== 'counter') break
            }
            if (turned && run === 'reload') {
              check(!e.guarding && g.reload > 0, 'Vex waited out an empty gun')
              if (s.huntAttack && s.mode === 'dash') {
                result = { hz, run, delay: g.time - press }
                break
              }
            }
            if (result && run === 'counter' && s.mode === 'dash' && s.huntAttack) {
              result.delay = g.time - result.time
              check(result.delay < 0.45 && g.fireCd > 0, 'Missed the pump opening')
              break
            }
          }
          check(
            result && (run !== 'counter' || result.delay > 0),
            'Expected pursuit action missing',
          )
          rows.push(result)
          key('KeyW', false)
          key('KeyS', false)
          key('ShiftLeft', false)
          mouse(false)
        }
      return rows
    })
    console.table(rows)
  },
  'index',
  {},
  144,
)
