// Input and gameplay regressions using the actual animation and collision code.
require('./test.cjs')(async (page) => {
  const stats = await page.evaluate(() => {
    const canvas = document.getElementById('game')
    canvas.requestPointerLock = () => {}
    qa.audio.start = qa.audio.play = () => {}
    const { player, cam } = qa.state,
      p = player.root.position
    const key = (code, down = true) =>
      window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
    const tap = (code) => {
      key(code)
      key(code, false)
    }
    const mouse = (down) =>
      canvas.dispatchEvent(new MouseEvent(down ? 'mousedown' : 'mouseup', { bubbles: true, button: 0 }))
    const wheel = (y) =>
      canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: y, bubbles: true, cancelable: true }))
    const step = (n = 1, hz = 60) => {
      for (let i = 0; i < n; i++) qa.movePlayer(1 / hz)
    }
    const click = () => {
      mouse(true)
      mouse(false)
      step()
    }
    const reset = () => {
      qa.start()
      return qa.state.g
    }
    const check = (ok, text) => {
      if (!ok) throw Error(text)
    }
    const near = (a, b, eps = 0.02) => Math.abs(a - b) < eps
    const here = () => p.clone()
    const summary = { mags: [], paces: [], leaps: [], rolls: [], jetApex: 0 }
    for (const prefix of ['Digit', 'Numpad']) {
      const g = reset()
      for (const [n, primary, secondary] of [
        [1, 1, 0],
        [2, 1, 1],
        [1, 0, 1],
        [2, 0, 0],
      ]) {
        const code = prefix + n
        const selected = () =>
          g.primary === primary && player.primary === primary && g.secondary === secondary
        key(code)
        step()
        check(selected(), code + ' changed the wrong slot')
        window.dispatchEvent(new KeyboardEvent('keydown', { code, repeat: true }))
        step()
        key(code, false)
        check(selected(), code + ' swapped again while held')
      }
    }
    {
      const gun = 0
      const g = reset()
      const cap = 5
      check(
        g.primary === gun && player.primary === gun && g.ammo === cap && g.capacity === cap,
        'Primary selection',
      )
      g.pitch = 0.37
      mouse(true)
      step(130)
      check(g.shots === 1 && g.ammo === cap - 1, 'Held mouse repeated')
      mouse(false)
      wheel(100)
      step()
      check(g.ammo === 0 && !g.reload && player.primary === 1 - gun, 'Switch lost other magazine')
      wheel(-100)
      step()
      check(g.primary === 1 - gun && g.secondary === 1, 'Wheel up changed primary')
      wheel(100)
      wheel(-100)
      step()
      check(g.ammo === cap - 1 && g.secondary === 0, 'Independent slot state')
      tap('KeyR')
      step(86)
      check(g.ammo === cap && !g.reload, 'Manual reload failed')
      for (let n = 1; n <= cap; n++) {
        click()
        check(g.ammo === cap - n && g.shots === n + 1, 'Shot count ' + [gun, n, g.shots, g.ammo])
        if (n === cap) continue
        {
          check(near(g.fireCd, 1, 0.0001), 'Shotgun cadence changed')
          // The half-second click must neither fire nor stay buffered to the next pump.
          step(29)
          click()
          step(29)
          check(
            g.shots === n + 1 && g.ammo === cap - n && g.fireCd > 0,
            'Shotgun fired before the one-second interval',
          )
        }
      }
      check(g.reload > 0, 'Empty did not trigger reload')
      mouse(true)
      step(144)
      mouse(false)
      check(g.ammo === cap && g.shots === cap + 1, 'Held input fired after reload')
      summary.mags.push(cap)
    }
    // Manual and empty-magazine reloads keep their original deadline
    // whether the roll ends before or after the reload.
    for (const hz of [20, 30, 60, 120])
      for (const auto of [false, true])
        for (const delay of [0.18, 0.82]) {
          const g = reset()
          g.magazines[0] = g.ammo = auto ? 1 : 3
          if (auto) click()
          else tap('KeyR')
          check(g.reload === g.reloadTime, 'Reload did not start')
          const start = g.time,
            initial = g.ammo
          step(Math.round(delay * hz), hz)
          tap('AltLeft')
          check(g.roll > 0 && g.reload > 0, 'Roll cancelled reload')
          while (g.time - start < g.reloadTime - 1e-8) {
            check(
              near(g.reload, g.reloadTime - (g.time - start), 1e-6) && g.ammo === initial,
              'Reload clock drifted during roll',
            )
            step(1, hz)
          }
          check(!g.reload && g.ammo === g.capacity && g.magazines[0] === g.capacity, 'Missed reload deadline')
          check(g.roll > 0 === delay > 0.6, 'Incorrect roll overlap')
          while (g.roll) step(1, hz)
          click()
          check(
            g.ammo === g.capacity - 1 && g.shots === (auto ? 2 : 1),
            'Shot unavailable after rolling reload',
          )
        }
    {
      const g = reset()
      g.magazines[0] = g.ammo = 2
      tap('AltLeft')
      step(8)
      tap('KeyR')
      check(g.roll > 0 && g.reload === g.reloadTime, 'Reload input lost during roll')
      step(36)
      tap('AltLeft')
      step(40)
      check(g.roll > 0 && !g.reload && g.ammo === g.capacity, 'Chained rolls interrupted reload')
    }
    for (const side of ['KeyA', '', 'KeyD']) {
      const g = reset()
      key('KeyW')
      key('ShiftLeft')
      if (side) key(side)
      step(29)
      const start = here()
      step(3)
      const speed = 20 * p.distanceTo(start)
      check(g.sprinting && near(speed, side ? 6.4 : 7.25), 'Pace ' + [side, speed])
      if (side) check(near(Math.abs(p.x - start.x), start.z - p.z), 'Diagonal skewed')
      summary.paces.push(+speed.toFixed(3))
      click()
      check(!g.sprinting && g.shots === 1, 'Sprint did not cancel')
      const angle =
        (player.muzzle.getWorldDirection(here()).angleTo(cam.getWorldDirection(here())) * 180) / Math.PI
      check(angle < 10, 'Sprint barrel off target ' + [side, angle])
      step(18)
      check(!g.sprinting, 'Sprint resumed without re-press')
    }
    for (const hz of [30, 60, 120]) {
      const arcs = []
      for (const sprint of [false, true]) {
        const g = reset()
        key('KeyW')
        if (sprint) key('ShiftLeft')
        step(hz / 2, hz)
        const start = here()
        tap('Space')
        step(1, hz)
        const takeoff = g.velocity.length()
        if (sprint) check(takeoff > 7.5, 'No sprint takeoff bonus')
        let frames = 1
        while (!g.grounded && frames < hz * 1.2) {
          step(1, hz)
          frames++
        }
        check(g.grounded, 'Jump never ended')
        arcs.push(+(start.z - p.z).toFixed(3))
      }
      check(arcs[1] > arcs[0] + 1.6, 'No extra momentum')
      summary.leaps.push([hz, ...arcs])
      const g = reset()
      key('Space')
      step(Math.ceil(hz * 0.34), hz)
      check(g.jetAvailable && !g.jetTime, 'Held jump triggered jets')
      key('Space', false)
      tap('Space')
      step(1, hz)
      check(!g.jetAvailable && g.jetTime > 0 && g.speedY > 5, 'No second jump')
      step(Math.ceil(0.14 * hz), hz)
      const vy = g.speedY
      tap('Space')
      step(1, hz)
      check(g.speedY < vy && !g.jetAvailable, 'Third jump allowed')
      for (let i = 0; i < hz * 1.4; i++) {
        step(1, hz)
        summary.jetApex = Math.max(summary.jetApex, p.y)
      }
      check(summary.jetApex > 2.32 && g.grounded && g.jetAvailable && !g.jetTime, 'Boost landing reset')
    }
    for (const f of [1, 0, -1])
      for (const s of [-1, 0, 1]) {
        const g = reset()
        p.set(0, 0, 14.9)
        if (f) key(f > 0 ? 'KeyW' : 'KeyS')
        if (s) key(s > 0 ? 'KeyD' : 'KeyA')
        tap(s > 0 ? 'AltRight' : 'AltLeft')
        if (f < 0 && !s) {
          check(!g.roll && g.stamina === 100, 'Straight back roll allowed')
          continue
        }
        check(g.roll > 0, 'Missing roll')
        const start = here()
        if (f) key(f > 0 ? 'KeyW' : 'KeyS', false)
        if (s) key(s > 0 ? 'KeyD' : 'KeyA', false)
        let inverted = false
        for (let i = 0; i < 42; i++) {
          step()
          player.root.updateMatrixWorld(true)
          const head = player.skin.skeleton.getBoneByName('head').getWorldPosition(here())
          const hips = player.skin.skeleton.getBoneByName('hips').getWorldPosition(here())
          if (head.y < hips.y) inverted = true
          check(Number.isFinite(head.y), 'Invalid roll rig')
        }
        const delta = here().sub(start)
        const unit = here()
          .set(s, 0, f || s ? -f : -1)
          .normalize()
        check(inverted && g.roll === 0, 'Tumble did not complete')
        check(
          near(delta.dot(unit), 4.05, 0.04) && near(delta.length(), 4.05, 0.04),
          'Roll direction or distance ' + [f, s, delta.toArray()],
        )
        summary.rolls.push([f, s, ...delta.toArray().map((x) => +x.toFixed(2))])
      }
    return summary
  })
  console.log(stats)
}, 'index')
