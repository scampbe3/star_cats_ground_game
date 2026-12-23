// Exercise press, release and cancellation via the same DOM events as gameplay.
require('./test.cjs')(
  async (page) => {
    console.log(
      await page.evaluate(() => {
        game.requestPointerLock = () => {}
        qa.audio.start = qa.audio.play = () => {}
        const mouse = (down, button = 0) =>
          game.dispatchEvent(
            new MouseEvent(down ? 'mousedown' : 'mouseup', { button, bubbles: true }),
          )
        const key = (code, down) =>
          dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
        const tap = (code) => {
          key(code, true)
          key(code, false)
        }
        const swap = () =>
          game.dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY: 110 }))
        const check = (v, m) => {
          if (!v) throw Error(m)
        }
        const { player, cam, scene } = qa.state,
          p = player.root.position
        const jets = scene.children.filter((o) => o.name.startsWith('Crimson boot'))
        const field = scene.getObjectByName('Shotgun charge')
        const holster = player.back.getObjectByName('Back weapon')
        const report = []
        for (const hz of [20, 30, 60, 120]) {
          const step = (count = 1) => {
            for (let i = 0; i < count; i++) qa.movePlayer(1 / hz)
          }
          const start = () => {
            qa.start()
            const { g, foes } = qa.state
            // Zoom at close range so even the widest pattern fits on the
            // chest. This isolates damage gain from the tighter grouping.
            p.set(-0.555, 0, 1.5)
            mouse(true, 1)
            mouse(false, 1)
            foes[0].life = 500
            foes[0].root.position.set(0, 0, -1)
            g.pitch = Math.atan2(1.275 - 1.755, 2.5)
            step(2)
            return g
          }
          const full = Math.ceil(1.1 * hz - 1e-6)
          const normal = start()
          mouse(true)
          mouse(false)
          step()
          check(
            normal.shots === 1 && normal.ammo === 4 && !normal.windup && !field.visible,
            'Lost subframe click',
          )
          const baseDamage = 500 - qa.state.foes[0].life
          step(Math.floor(hz * 0.5))
          mouse(true)
          step()
          mouse(false)
          step(hz * 2)
          check(normal.shots === 1, 'Early pump click became a delayed shot')
          mouse(true)
          mouse(false)
          step()
          step(hz - 2)
          mouse(true)
          mouse(false)
          step()
          check(normal.shots === 2, 'Buffered click fired before the pump reset')
          step()
          check(normal.shots === 3, 'Lost press at the end of the pump cycle')
          for (const elapsed of [0.045, 0.1, 0.13, 0.14]) {
            const g = start()
            const whole = Math.floor(elapsed * hz),
              fraction = elapsed - whole / hz
            mouse(true)
            step(whole)
            if (fraction > 1e-8) qa.movePlayer(fraction)
            check(!g.shots && g.ammo === 5, 'Shot before release at ' + elapsed)
            const charged = elapsed > 0.13
            check(
              field.visible === charged && g.charge > 0 === charged,
              'Incorrect charge threshold at ' + elapsed,
            )
            mouse(false)
            step()
            check(g.shots === 1 && g.ammo === 4 && !field.visible, 'Delayed release at ' + elapsed)
            const damage = 500 - qa.state.foes[0].life
            check(
              charged ? damage > baseDamage : damage === baseDamage,
              'Wrong tap damage at ' + elapsed,
            )
          }
          {
            const g = start()
            key('KeyE', true)
            step(full)
            key('KeyE', false)
            step()
            check(
              !g.shots && !g.windup && !field.visible && !qa.state.eq.throwing,
              'E still bound to combat',
            )
            mouse(true)
            mouse(false)
            mouse(true)
            step()
            check(g.shots === 1 && !field.visible, 'Second press swallowed the first tap')
            step(hz * 2)
            mouse(false)
            step()
            check(g.shots === 1 && g.ammo === 4, 'Double click queued a stale shot')
          }
          const shots = []
          for (const frames of [0, Math.round(0.34 * hz), Math.round(0.75 * hz), full]) {
            const g = start()
            const foe = qa.state.foes[0]
            mouse(true)
            step(Math.min(full - 1, frames))
            check(!g.shots && g.ammo === 5, 'Shot before release')
            check(frames === 0 || (field.visible && g.charge > 0 && g.charge < 1), 'Missing charge')
            const power = frames === full ? 1 : g.charge
            if (frames < full) mouse(false)
            step()
            check(
              g.shots === 1 && g.ammo === 4 && !g.charge && !field.visible,
              'Expected a single discharge',
            )
            check(g.hits === 1, 'Barrel missed close target')
            const amount = 500 - foe.life
            if (shots.length) check(amount > shots.at(-1).amount, 'Power did not increase damage')
            shots.push({ power, amount })
            step(hz * 3)
            mouse(false)
            step()
            check(g.shots === 1 && g.ammo === 4, 'Held trigger repeated or fired on late release')
          }
          check(
            shots[0].amount === baseDamage && shots[3].amount === 2 * baseDamage,
            'Incorrect charge damage ' + JSON.stringify(shots),
          )
          for (const action of ['KeyR', 'KeyF', 'AltLeft', 'swap', 'pause', 'grenade', 'death']) {
            const g = start()
            g.ammo = g.magazines[0] = 3
            mouse(true)
            step(Math.ceil(hz * 0.36))
            if (action === 'pause') {
              qa.screen('pause')
              qa.resume()
            } else if (action === 'death') qa.damagePlayer(100, p.clone().set(0, 0, -1))
            else if (action === 'swap') swap()
            else if (action === 'grenade') {
              mouse(true, 2)
              mouse(false, 2)
            } else tap(action)
            check(!g.charge && !field.visible, 'Left energy on ' + action)
            if (action === 'death') continue
            step(hz * 2)
            mouse(false)
            step()
            check(!g.shots && !g.charge, 'Stale release on ' + action)
          }
          {
            const g = start()
            g.ammo = g.magazines[0] = 1
            mouse(true)
            step(full)
            check(!g.ammo && g.reload > 0, 'Empty charge missed reload')
            step(hz * 3)
            check(g.ammo === 5 && g.shots === 1, 'Reload allowed automatic fire')
            mouse(false)
            mouse(true)
            step(2)
            mouse(false)
            step()
            check(g.shots === 2, 'Fresh press after reload')
          }
          start()
          const held = player.gun.children.at(-1),
            sheath = holster.children[0]
          swap()
          step()
          check(
            held.parent === holster && player.primary === 1 && !sheath.parent,
            'Shotgun missing on back',
          )
          mouse(true)
          step(full)
          mouse(false)
          step()
          check(
            qa.state.g.shots === 1 && !qa.state.g.slash && !field.visible,
            'Held LMB repeated or charged the katana',
          )
          swap()
          step()
          check(
            held.parent === player.gun && sheath.parent === holster && !player.primary,
            'Katana missing on back',
          )
          for (const side of ['KeyA', 'KeyD', 'KeyS', 'KeyW', '']) {
            const g = start()
            g.yaw = 0.36
            tap('Space')
            step(Math.round(hz * 0.23))
            if (side) key(side, true)
            tap('KeyF')
            if (side) key(side, false)
            g.yaw += 0.9
            step(Math.round(hz * 0.1))
            check(
              jets.length === 2 && !g.jetTrail && g.jetAvailable && g.dash > 0,
              'Air dash consumed second jump',
            )
            for (const jet of jets) {
              const axis = p.clone().set(0, -1, 0).applyQuaternion(jet.quaternion)
              check(jet.visible && axis.dot(g.dashDir) < -0.9, 'Flare not opposite dash ' + side)
            }
            step(Math.round(0.23 * hz))
            check(!g.grounded && jets.every((j) => !j.visible), 'Lingering flare')
            tap('Space')
            step()
            check(
              jets.every((j) => j.visible && Math.abs(j.quaternion.w - 1) < 1e-6),
              'Boost retained dash angle',
            )
          }
          {
            const g = start()
            tap('KeyF')
            step(2)
            check(
              jets.every((j) => !j.visible),
              'Ground dash lit jets',
            )
            step(hz * 2.5)
            tap('Space')
            step(Math.round(0.23 * hz))
            tap('Space')
            step(2)
            tap('KeyF')
            step(Math.round(0.08 * hz))
            check(
              jets.every((j) => j.visible && j.quaternion.w < 0.9),
              'Boost blocked flare',
            )
            step(Math.round(0.25 * hz))
            check(
              g.jetTrail && jets.every((j) => j.visible && Math.abs(j.quaternion.w - 1) < 1e-6),
              'Lift did not resume',
            )
          }
          const g = start()
          mouse(true, 1)
          mouse(false, 1)
          step(2)
          const y = cam.position.y
          tap('AltLeft')
          let maxDip = 0
          while (g.roll) {
            step()
            maxDip = Math.max(maxDip, Math.abs(cam.position.y - y))
          }
          check(maxDip < 0.001, 'Roll camera moved by ' + maxDip)
          report.push({ hz, damage: shots.map((s) => s.amount), maxDip })
        }
        return report
      }),
    )
  },
  'index',
  {},
  1009,
)
