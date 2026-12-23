// Use gameplay events and fixed steps so the same checks run at different
// refresh rates, including a tap that lands between two animation frames.
require('./test.cjs')(
  async (page) => {
    console.log(
      await page.evaluate(() => {
        game.requestPointerLock = () => {}
        qa.audio.start = qa.audio.play = () => {}
        const key = (code, down) =>
          dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
        const tap = (code) => {
          key(code, true)
          key(code, false)
        }
        const mouse = (button, down) =>
          game.dispatchEvent(
            new MouseEvent(down ? 'mousedown' : 'mouseup', {
              bubbles: true,
              cancelable: true,
              button,
            }),
          )
        const click = (button) => {
          mouse(button, true)
          mouse(button, false)
        }
        const wheel = (deltaY = 120) =>
          game.dispatchEvent(new WheelEvent('wheel', { deltaY, bubbles: true }))
        const { player } = qa.state,
          p = player.root.position
        const dir = p.clone().set(0, 0, 1),
          report = []
        for (const hz of [20, 30, 60, 120]) {
          let g
          const reset = (blade = true) => {
            qa.start()
            g = qa.state.g
            if (blade) wheel()
          }
          const check = (ok, label) => {
            if (!ok)
              throw Error(
                JSON.stringify({
                  label,
                  hz,
                  time: g.time,
                  hp: g.hp,
                  stamina: g.stamina,
                  block: g.block,
                  roll: g.roll,
                }),
              )
          }
          const near = (a, b) => Math.abs(a - b) < 1e-6
          const step = (dt = 1 / hz) => qa.movePlayer(dt)
          const advance = (t) => {
            while (t > 1e-8) {
              const dt = Math.min(1 / hz, t)
              step(dt)
              t -= dt
            }
          }
          // Pressing MMB toggles guard immediately. Each incoming hit, even in
          // the same frame, pays separately from the continuous 15/s drain.
          reset()
          g.stamina = 60
          mouse(1, true)
          check(g.block && g.stamina === 60, 'Guard activation or upfront cost')
          for (const remaining of [55, 50, 45]) {
            check(
              qa.damagePlayer(10, dir) && g.hp === 100 && g.stamina === remaining,
              'Volley cost',
            )
            check(g.block && g.blockFlash > 0 && !g.hurt && !g.hurtCd, 'Hurt on block')
          }
          advance(0.2)
          mouse(1, false)
          advance(0.8)
          check(g.block && near(g.stamina, 30), 'Mouse release cancelled guard or wrong drain')
          qa.damagePlayer(10, dir)
          check(g.hp === 100 && near(g.stamina, 25), 'Guard expired')
          tap('KeyP')
          click(1)
          check(
            qa.state.mode === 'pause' && g.block && near(g.stamina, 25),
            'Guard changed while paused',
          )
          qa.resume()
          advance(0.2)
          check(g.block && near(g.stamina, 22), 'Guard did not resume')
          mouse(1, true)
          check(!g.block && near(g.stamina, 22), 'Guard did not switch off immediately')
          mouse(1, false)
          qa.damagePlayer(10, dir)
          check(
            g.hp === 90 && !g.block && near(g.stamina, 22),
            'Guard persisted after toggling off',
          )
          advance(0.2)
          check(near(g.stamina, 25), 'No recovery after guard')
          // The first input after a catch must both lower guard and perform
          // the requested action, even while the impact flash is still active.
          const guardAfterHit = () => {
            reset()
            click(1)
            advance(0.2)
            check(qa.damagePlayer(10, dir) && g.block && g.blockFlash > 0, 'Guard before action')
          }
          guardAfterHit()
          wheel()
          check(!g.block && g.primary === 0 && player.primary === 0, 'Primary swap out of guard')
          step()
          wheel()
          advance(0.3)
          check(!g.block && g.primary === 1 && player.primary === 1, 'Guard came back on redraw')
          guardAfterHit()
          click(0)
          step()
          check(
            !g.block && !g.blockFlash && !g.guardPose && g.slash?.kind === 'light' && g.shots === 1,
            'First click did not start a light cut',
          )
          advance(0.6)
          check(!g.block && !g.slash && g.shots === 1, 'Guard or extra cut after attack')
          for (const slot of [0, 1]) {
            guardAfterHit()
            const { eq } = qa.state
            if (slot) wheel(-120)
            check(g.block && g.secondary === slot, 'Secondary selection dropped guard')
            click(2)
            check(!g.block && g.cooldowns[slot] > 0, 'Secondary did not interrupt guard')
            check(slot ? eq.turret?.dropping : eq.throwing, 'First click did not use secondary')
            advance(0.9)
            check(!g.block && !eq.throwing, 'Guard returned after secondary')
            check(
              slot
                ? g.turret && !g.turret.dropping
                : eq.grenades.length === 1 && !eq.grenades[0].held,
              'Secondary did not finish',
            )
          }
          // An unavailable secondary doesn't commit Rose to an action.
          guardAfterHit()
          g.cooldowns[0] = 1
          click(2)
          check(g.block && !qa.state.eq.throwing, 'Unavailable grenade dropped guard')
          wheel(-120)
          p.set(30, 2.4, -11.62)
          click(2)
          check(
            g.block && !qa.state.eq.turret && !g.cooldowns[1] && g.poptext === 'NEED CLEAR GROUND',
            'Blocked turret dropped guard',
          )
          guardAfterHit()
          tap('KeyF')
          check(!g.block && g.dash > 0 && near(g.stamina, 62), 'Dash did not replace guard')
          reset()
          g.stamina = 29
          click(1)
          tap('KeyF')
          check(g.block && !g.dash && g.stamina === 29, 'Unfunded dash dropped guard')
          // These movements cancel guard. An attempted toggle during the
          // movement must neither defend nor queue another guard on recovery.
          const rearm = (label) => {
            check(!g.block, label + ' auto-raised guard')
            click(1)
            check(g.block, label + ' could not raise guard manually')
          }
          reset()
          click(1)
          advance(0.2)
          tap('Space')
          step()
          check(!g.grounded && g.leap && !g.block, 'Jump did not drop guard')
          const takeoff = g.stamina
          click(1)
          advance(0.2)
          qa.damagePlayer(10, dir)
          check(
            !g.block && !g.grounded && g.hp === 90 && near(g.stamina, takeoff),
            'Airborne guard or stamina change',
          )
          advance(0.8)
          check(g.grounded, 'Jump landing')
          rearm('Jump')
          reset()
          click(1)
          advance(0.2)
          tap('AltLeft')
          check(
            !g.block && g.roll > 0 && near(g.stamina, 72),
            'Roll did not replace guard at normal cost',
          )
          advance(0.2)
          click(1)
          check(!g.block && g.roll > 0, 'Guard during roll')
          advance(0.5)
          check(!g.roll, 'Roll recovery')
          rearm('Roll')
          reset()
          g.stamina = 24
          click(1)
          tap('AltLeft')
          check(g.block && !g.roll && g.stamina === 24, 'Unfunded roll dropped guard')
          reset()
          click(1)
          key('ShiftLeft', true)
          advance(0.2)
          check(g.block && !g.sprinting, 'Idle Shift dropped guard')
          key('KeyW', true)
          step()
          check(!g.block && g.sprinting, 'Sprint did not drop guard')
          click(1)
          advance(0.2)
          check(
            !g.block && g.sprinting && near(g.stamina, 94 - 15 / hz),
            'Guard or double drain during sprint',
          )
          key('ShiftLeft', false)
          key('KeyW', false)
          step()
          check(!g.sprinting, 'Sprint release')
          rearm('Sprint')
          // Step through the opening in the east bridge parapet without jumping.
          reset()
          p.set(23, 2.4, 9)
          click(1)
          key('KeyW', true)
          for (let i = 0; i < hz * 2 && g.grounded; i++) {
            check(g.block, 'Walking cancelled guard before ledge')
            step()
          }
          key('KeyW', false)
          check(!g.grounded && !g.block, 'Stepping off ledge did not drop guard')
          click(1)
          check(!g.block, 'Guard while falling')
          advance(1)
          check(g.grounded, 'Bridge drop landing')
          rearm('Ledge drop')
          reset()
          g.stamina = 4.99
          click(1)
          check(!g.block && g.staminaLow > 0 && g.stamina === 4.99, 'Unfunded guard')
          reset()
          g.stamina = 5
          click(1)
          qa.damagePlayer(100, dir)
          check(g.hp === 100 && g.stamina === 0 && !g.block, 'Last funded impact')
          qa.damagePlayer(10, dir)
          check(g.hp === 90, 'Empty guard still blocked')
          reset()
          g.stamina = 6
          click(1)
          advance(0.4)
          check(!g.block && near(g.stamina, 0), 'Guard did not drop at exhaustion')
          advance(0.4)
          check(!g.block && near(g.stamina, 6), 'Guard did not stay off during recovery')
          reset(false)
          click(1)
          step()
          check(g.aim && !g.block && g.stamina === 100, 'Shoulder zoom')
          wheel()
          step()
          check(!g.aim, 'Zoom carried to katana')
          for (const [code, price, duration, field] of [
            ['KeyF', 30, 0.285, 'dash'],
            ['AltLeft', 25, 0.68, 'roll'],
          ]) {
            reset()
            g.stamina = price - 1
            tap(code)
            check(!g[field] && g.stamina === price - 1 && g.staminaLow > 0, 'Rejected ' + code)
            // Repeat on the first available frame. A press mid-animation
            // must not restart the move or spend extra stamina.
            const count = Math.floor(100 / price)
            g.stamina = 100
            for (let i = 1; i <= count; i++) {
              tap(code)
              check(
                near(g[field], duration) && near(g.stamina, 100 - price * i),
                'Consecutive ' + code + ' ' + i,
              )
              advance(0.12)
              tap(code)
              check(
                near(g[field], duration - 0.12) && near(g.stamina, 100 - price * i),
                'Restarted active ' + code,
              )
              advance(duration - 0.12)
              check(!g[field] && near(g.stamina, 100 - price * i), 'Move duration or drain ' + code)
            }
            tap(code)
            check(!g[field] && g.staminaLow > 0, 'Exceeded available stamina ' + code)
            advance((price - g.stamina) / 15)
            tap(code)
            check(g[field] && near(g.stamina, 0), 'Unavailable at exact price ' + code)
          }
          // Both primaries use the same drain. Holding Shift alone, strafing
          // or taking an ordinary step must still restore stamina.
          for (const blade of [true, false]) {
            reset(blade)
            g.stamina = 50
            key('ShiftRight', true)
            advance(0.2)
            check(!g.sprinting && near(g.stamina, 53), 'Idle Shift')
            key('KeyA', true)
            advance(0.2)
            check(!g.sprinting && near(g.stamina, 56), 'Pure strafe')
            key('KeyW', true)
            advance(0.35)
            check(g.sprinting && near(g.stamina, 50.75), 'Diagonal sprint')
            key('KeyA', false)
            advance(0.65)
            check(g.sprinting && near(g.stamina, 41), 'Forward sprint')
            key('ShiftRight', false)
            advance(1)
            check(!g.sprinting && near(g.stamina, 56), 'Walking recovery does not match sprint')
            key('KeyW', false)
          }
          reset()
          g.stamina = 6
          key('KeyW', true)
          key('ShiftLeft', true)
          advance(0.4)
          check(!g.sprinting && g.stamina === 0, 'Sprint exhaustion')
          advance(0.5)
          check(!g.sprinting && near(g.stamina, 7.5), 'Exhaustion oscillation')
          key('ShiftLeft', false)
          key('ShiftLeft', true)
          advance(0.2)
          check(g.sprinting && near(g.stamina, 4.5), 'Sprint did not rearm')
          tap('Space')
          advance(0.2)
          check(!g.grounded && near(g.stamina, 4.5), 'Sprint drain while airborne')
          key('ShiftLeft', false)
          key('KeyW', false)
          reset()
          g.stamina = 80
          key('KeyW', true)
          key('ShiftLeft', true)
          advance(0.4)
          tap('KeyF')
          advance(0.25)
          check(g.dash > 0 && near(g.stamina, 44), 'Sprint drained during dash')
          key('ShiftLeft', false)
          key('KeyW', false)
          // Distinguish the sprint cut from both the free combo and the F dash.
          for (const initial of [14, 15, 100]) {
            reset()
            g.stamina = initial
            key('ShiftLeft', true)
            key('KeyW', true)
            click(0)
            step()
            key('ShiftLeft', false)
            key('KeyW', false)
            if (initial < 15) {
              check(
                !g.shots &&
                  !g.slash &&
                  !g.safe &&
                  g.staminaLow > 0 &&
                  near(g.stamina, initial - 15 / hz),
                'Unfunded lunge cost more than a sprint step',
              )
              continue
            }
            check(g.slash?.kind === 'lunge' && g.stamina === initial - 15, 'Lunge cost')
            advance(0.54 - 1 / hz)
            check(near(g.stamina, initial - 15), 'Regenerated during lunge')
            advance(0.1)
            check(near(g.stamina, initial - 13.5), 'Recovery after lunge')
          }
          reset()
          g.stamina = 0
          click(0)
          advance(0.18)
          check(g.slash?.kind === 'light' && near(g.stamina, 2.7), 'Basic slash needs stamina')
          reset()
          key('KeyS', true)
          tap('AltLeft')
          key('KeyS', false)
          check(!g.roll && g.stamina === 100, 'Charged invalid roll')
          for (const initial of [0, 9, 10, 70]) {
            reset()
            g.stamina = initial
            tap('Space')
            advance(0.21)
            check(!g.grounded && g.stamina === initial, 'First jump')
            tap('Space')
            step()
            const expected = initial < 10 ? initial : initial - 10
            check(g.jetAvailable === initial < 10 && g.stamina === expected, 'Second jump')
            tap('Space')
            while (!g.grounded && g.time < 3) {
              step()
              check(g.stamina === expected, 'Air recovery or extra jet')
            }
            check(g.grounded, 'Failed to land')
            advance(0.1)
            check(near(g.stamina, expected + 1.5), 'Recovery on landing')
          }
          reset()
          tap('Space')
          advance(0.19)
          tap('KeyF')
          advance(0.135)
          const direction = () =>
            player.muzzle
              .getWorldPosition(p.clone())
              .sub(player.gun.getWorldPosition(p.clone()))
              .normalize()
          const air = direction()
          check(!g.grounded && g.stamina === 70 && g.dash > 0, 'Midair dash')
          advance(0.19)
          check(g.stamina === 70 && !g.grounded, 'Recovery after air dash')
          tap('KeyF')
          check(g.dash > 0 && g.stamina === 40, 'Second air dash unavailable')
          player.pose({ move: 1, speed: 7.25, sprint: 1, phase: g.phase })
          check(direction().dot(air) > 0.99, 'Air dash grip differs from sprint')
          for (const katana of [true, false]) {
            for (const at of [0.3, 0.54, 0.65, 0.68]) {
              reset(katana)
              tap('AltLeft')
              advance(at)
              click(0)
              if (at < 0.68) {
                advance(0.68 - at - 0.001)
                check(!g.shots, 'Fired inside roll')
                advance(0.001)
              } else step()
              check(g.shots === (at < 0.5 ? 0 : 1), 'Click at roll exit')
              if (at > 0.5)
                check(katana ? g.slash?.kind === 'light' : g.ammo === 4, 'Wrong attack at exit')
            }
            reset(katana)
            g.yaw = 0.87
            wheel(-120)
            click(2)
            advance(0.65)
            const t = g.turret.root.position
            check(
              near(t.x, p.x - 0.6096 * Math.sin(g.yaw)) &&
                near(t.z, p.z - 0.6096 * Math.cos(g.yaw)),
              'Two-foot placement',
            )
          }
          reset(false)
          tap('AltLeft')
          advance(0.58)
          mouse(0, true)
          advance(0.2)
          check(!g.shots && !g.charge, 'Charged during roll')
          advance(0.15)
          check(g.charge > 0, 'Held click lost')
          mouse(0, false)
          step()
          check(g.shots === 1, 'Charge release')
          report.push({ hz, stamina: g.stamina })
        }
        return report
      }),
    )
  },
  'index',
  {},
  532,
)
