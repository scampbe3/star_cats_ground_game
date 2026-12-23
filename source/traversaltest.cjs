// Terrace traversal, stance changes and weapon behavior with real game inputs.
// Single synchronous evaluation keeps browser RAF from adding uncontrolled steps.
require('./test.cjs')(async (page) => {
  const stats = await page.evaluate(() => {
    const canvas = document.getElementById('game')
    const mouse = (button, x) =>
      canvas.dispatchEvent(new MouseEvent(x ? 'mousedown' : 'mouseup', { button, bubbles: true }))
    const key = (code, x) =>
      window.dispatchEvent(new KeyboardEvent(x ? 'keydown' : 'keyup', { code }))
    const tap = (code) => {
      key(code, true)
      key(code, false)
    }
    const check = (ok, message) => {
      if (!ok) throw Error(message)
    }
    const near = (a, b, eps = 0.01) => Math.abs(a - b) < eps
    const round = (n) => +n.toFixed(4)
    qa.audio.play = qa.audio.start = () => {}
    canvas.requestPointerLock = () => {}
    const { player, cam } = qa.state,
      { root, skin, gun, muzzle } = player,
      p = root.position
    const step = (n, dt = 1 / 60) => {
      for (let f = 0; f < n; f++) qa.movePlayer(dt)
    }
    const reset = () => {
      qa.start()
      return qa.state.g
    }
    const report = { landings: [], speed: {}, handError: 0, fireDeg: 0, hits: {}, damage: [] }

    // Before manual grabs, this standing jump first reached the 2.45 m
    // crate on physics substep 22 (120 Hz), with a .47 m gap to its face.
    function manualGrab(hz, mode) {
      const g = reset(),
        dt = 1 / hz,
        base = qa.ground(30, -11.66)
      const label = mode + ' E at ' + hz + ' Hz: '
      p.set(30, base, -11.66)
      if (mode === 'held') key('KeyE', true)
      step(1, dt)
      check(g.grounded && !g.climb, label + 'reached a 2.45 m lip from the ground')
      tap('Space')
      const frame = Math.ceil((22 * hz) / 120)
      step(frame - 1, dt)
      check(g.leap && !g.climb, label + 'grabbed too early')
      step(1, dt)
      if (mode === 'none') {
        for (let i = 0; i < hz; i++) {
          check(!g.climb, label + 'automatic grab')
          step(1, dt)
        }
        check(g.grounded && near(p.y, base), label + 'did not land below the ledge')
        return
      }
      if (mode === 'contact') {
        check(g.leap && !g.climb, label + 'grabbed before key down')
        key('KeyE', true)
        step(1, dt)
      }
      check(g.climb && near(g.climb.gap, 0.47), label + 'missed contact')
      if (mode === 'held')
        check(near(g.climb.rise, 1.51641, 0.001), label + 'changed first reachable height')
      key('KeyE', false)
      step(Math.ceil(hz * 1.1), dt)
      check(!g.climb && g.grounded && near(p.y, base + 2.45), label + 'release cancelled pull-up')
    }

    function groundGrab(hz, crouch) {
      const dt = 1 / hz,
        g = reset(),
        base = qa.ground(31, 12),
        label = (crouch ? 'crouch' : 'standing') + ' ' + hz
      p.set(31, base, 13.245)
      if (crouch) tap('KeyC')
      step(hz / 2, dt)
      check(
        g.grounded && !g.climb && g.canClimb && (!crouch || g.crouch > 0.95),
        label + ' setup or automatic grab',
      )
      tap('KeyE')
      step(1, dt)
      check(
        g.climb && !g.crouched && !g.leap && near(g.climb.rise, 1.45, 0.001),
        label + ' missed tap',
      )
      step(Math.ceil(1.2 * hz), dt)
      check(g.grounded && !g.climb && near(p.y, base + 1.45) && p.z < 12.775, label + ' landing')
    }
    function walkOffGrab(hz, mode) {
      const dt = 1 / hz,
        g = reset(),
        base = qa.ground(30, -13),
        top = base + 2.45
      const label = 'walk-off ' + mode + ' at ' + hz + ' Hz'
      p.set(30, top, -12.4)
      key('KeyS', true)
      for (let i = 0; g.grounded && i < hz; i++) step(1, dt)
      if (mode === 'backpedal') {
        // Catch the lip as the boots clear it, before walking out of reach.
        for (let i = 0; i < hz && top - p.y < 0.09; i++) step(1, dt)
        check(p.z + 12.1 <= 0.68, label + ' walked beyond reach')
      } else {
        key('KeyS', false)
        step(Math.round(hz * (mode === 'late' ? 0.45 : 0.15)), dt)
      }
      check(
        !g.grounded && !g.leap && !g.climb && g.speedY < 0,
        label + ' expected a fall without Space',
      )
      if (mode !== 'none') tap('KeyE')
      step(1, dt)
      key('KeyS', false)
      if (mode === 'late' || mode === 'none') {
        check(!g.climb, label + ' unrequested or out of reach grab')
        step(hz, dt)
        check(!g.climb && g.grounded && near(p.y, base), label + ' missed floor')
        return
      }
      check(g.climb && g.climb.rise < 0.6, label + ' missed ledge at ' + p.toArray())
      const height = g.climb.start.y
      for (let i = 0; i < hz * 1.2; i++) {
        step(1, dt)
        check(p.y >= height - 0.005, label + ' sank below catch point')
      }
      check(!g.climb && g.grounded && near(p.y, top) && p.z < -12.1, label + ' could not recover')
    }
    for (const hz of [20, 30, 60, 120]) {
      for (const crouch of [false, true]) groundGrab(hz, crouch)
      for (const mode of ['tap', 'backpedal', 'none', 'late']) walkOffGrab(hz, mode)
    }
    {
      const g = reset(),
        base = qa.ground(31, 12)
      p.set(31, base, 13.5)
      tap('KeyE')
      step(1)
      check(!g.climb, 'Ground grab beyond horizontal reach')
      p.z = 13.245
      step(1)
      check(!g.climb, 'Missed tap queued a later grab')
      g.yaw = Math.PI
      tap('KeyE')
      step(1)
      check(!g.climb, 'Grabbed an edge behind Rose')
      g.yaw = 0
      tap('AltLeft')
      tap('KeyE')
      step(1)
      check(g.roll && !g.climb, 'Grab interrupted roll')
    }

    // Front faces of three obstacles from districts.js. Stop on top, jump a
    // second time from the raised surface, then cross the far edge onto the deck.
    function cross(x, z, depth, h, hz) {
      const base = qa.ground(x, z)
      const dt = 1 / hz,
        g = reset(),
        face = z + depth / 2,
        exit = z - depth / 2
      const label = h + 'm at ' + hz + ' Hz: '
      p.set(x, base, face + 1.74)
      key('KeyW', true)
      if (h > 1.27) {
        step(Math.ceil(0.6 * hz), dt)
        check(g.grounded && near(p.y, base) && p.z > face, label + 'wall did not block running')
        key('KeyE', true)
      }
      tap('Space')
      let grab = false,
        apex = 0
      for (let f = 0; f < 3 * hz; f++) {
        step(1, dt)
        grab ||= !!g.climb
        apex = Math.max(apex, p.y)
        if (g.grounded && near(p.y, h + base) && !g.climb) break
      }
      if (h > 1.27) key('KeyE', false)
      check(grab === h > 1.27, label + 'unexpected jump vs grab')
      check(
        g.grounded && near(p.y, h + base) && !g.climb,
        label + 'failed to reach top at ' + p.toArray(),
      )
      key('KeyW', false)
      for (let f = 0; f < hz / 2; f++) {
        step(1, dt)
        check(g.grounded && near(p.y, h + base), label + 'unstable after landing at ' + p.toArray())
      }
      check(p.z >= exit && p.z <= face, label + 'not supported by top at ' + p.z)
      tap('Space')
      let rise = 0
      for (let f = 0; f < hz; f++) {
        step(1, dt)
        rise = Math.max(rise, p.y - h - base)
        check(p.y >= h + base - 0.005, label + 'fell through after second jump')
      }
      check(
        g.grounded && near(p.y, h + base) && near(rise, 1.27, 0.05),
        label + 'second jump rose by ' + rise,
      )
      key('KeyW', true)
      let fell = false
      for (let f = 0; f < hz * 2; f++) {
        step(1, dt)
        check(p.z < exit || near(p.y, h + base), label + 'fell through top on walk-off')
        if (!g.grounded && p.y < h + base - 0.03) fell = true
        if (g.grounded && near(p.y, base)) break
      }
      check(fell && p.z < exit && g.grounded && near(p.y, base), label + 'failed to walk off')
      report.landings.push({ h, hz, grab, apex: round(apex), rise: round(rise) })
    }
    for (const hz of [30, 60, 120]) {
      for (const mode of ['none', 'held', 'contact']) manualGrab(hz, mode)
      cross(-9.3, -40, 4, 1.12, hz)
      cross(31, 12, 1.55, 1.45, hz)
      cross(30, -13, 1.8, 2.45, hz)
    }
    // Jump from beyond arm's reach. A faster approach crosses the same
    // 68 cm reach threshold sooner. Check the first eligible step by gap.
    {
      const g = reset()
      p.set(30, qa.ground(30, -10.5), -10.5)
      key('KeyW', true)
      key('KeyE', true)
      tap('Space')
      const crate = qa.boxes.find((b) => b.x === 30 && b.z === -13)
      const face = crate.z + crate.d / 2
      for (let i = 1; i <= 36 && !g.climb; i++) {
        const before = p.z - face
        step(1, 1 / 120)
        if (g.climb) {
          check(
            before > 0.68 &&
              g.climb.gap <= 0.68 &&
              near(g.climb.gap, g.climb.start.z - face, 0.001),
            'Held E changed horizontal reach ' + [before, g.climb.gap, p.z - face],
          )
        } else check(g.leap && p.z - face > 0.68, 'Held E missed the first eligible frame')
      }
      check(g.climb, 'Held E missed the running grab')
      key('KeyW', false)
      key('KeyE', false)
    }
    // A vertical jump from either edge of a thin rail must still find
    // support. Cover the two profiles with different heights and orientations.
    for (const side of [-1, 1])
      for (const [x, z] of [
        [8.7, 14.5 + 0.39 * side],
        [-32 + 0.39 * side, -37],
      ]) {
        const g = reset()
        const top = qa.ground(x, z) + (x < 0 ? 1.48 : 1.12)
        p.set(x, top, z)
        step(16)
        tap('Space')
        for (let f = 0; f < 60; f++) {
          step(1)
          check(p.y >= top - 0.005, 'Fell through rail after jumping at ' + [x, z])
        }
        check(g.grounded && near(p.y, top), 'Missed edge landing at ' + [x, z])
      }

    // Sample wrist targets in world space. Sprint may lower the carbine, but
    // both hands must remain attached and the first shot must follow the sight.
    const vec = () => p.clone()
    function inspect(firing) {
      root.updateMatrixWorld(true)
      const gap = (bone, x, y, z) =>
        skin.skeleton
          .getBoneByName(bone)
          .getWorldPosition(vec())
          .distanceTo(vec().set(x, y, z).applyMatrix4(gun.matrixWorld))
      report.handError = Math.max(
        report.handError,
        gap('handL', 0.078, -0.035, 0.109),
        gap('handR', -0.052, -0.022, -0.069),
      )
      if (firing)
        report.fireDeg = Math.max(
          report.fireDeg,
          (muzzle.getWorldDirection(vec()).angleTo(cam.getWorldDirection(vec())) * 180) / Math.PI,
        )
    }
    function pace(name, mps) {
      const before = p.z
      step(1)
      const speed = (before - p.z) * 60
      check(near(speed, mps, 0.02), name + ' speed ' + speed)
      report.speed[name] = round(speed)
    }
    for (const stance of ['sprint', 'crouch']) {
      const sprint = stance === 'sprint'
      for (const pitch of [-0.77, 0, 0.69])
        for (let i = 0; i < 6; i++) {
          const g = reset()
          g.pitch = pitch
          g.phase = i / 6
          key('KeyW', true)
          if (sprint) key('ShiftLeft', true)
          else tap('KeyC')
          for (let f = 0; f < 42; f++) {
            step(1)
            inspect(false)
          }
          pace(stance, sprint ? 7.25 : 1.8)
          check(
            sprint ? g.sprinting && g.sprint > 0.95 : g.crouch > 0.95,
            stance + ' never settled',
          )
          mouse(0, true)
          for (let f = 0; f < 25; f++) {
            const before = p.z
            step(1)
            inspect(true)
            check(
              !g.sprinting && !g.shots && g.windup > 0,
              stance + ' fired before release or missed sprint cancellation',
            )
            check(
              near((before - p.z) * 60, sprint ? 4.8505 : 1.8, 0.02),
              stance + ' incorrect firing speed',
            )
          }
          mouse(0, false)
          step(1)
          inspect(true)
          check(g.shots === 1 && g.ammo === 4, stance + ' wrong ammo count')
          step(38)
          if (sprint) {
            check(!g.sprinting && g.sprint < 0.05, 'Sprint resumed with Shift held')
            pace('afterFire', 4.8505)
            key('ShiftLeft', false)
            key('ShiftLeft', true)
            step(20)
            check(g.sprinting, 'Shift re-press did not restore sprint')
            const zoom = () => {
              mouse(1, true)
              mouse(1, false)
              step(1)
            }
            zoom()
            check(g.sprinting && !g.aim, 'Middle button interrupted a sprint')
            key('ShiftLeft', false)
            step(1)
            check(!g.aim, 'Zoom queued during sprint')
            zoom()
            check(g.aim === 1 && !qa.state.eq.throwing, 'Middle click did not engage zoom')
            key('ShiftLeft', true)
            step(1)
            check(g.sprinting && g.aim === 0, 'Starting a sprint failed to break zoom')
            key('ShiftLeft', false)
            step(1)
            zoom()
            check(g.aim === 1, 'Could not re-engage zoom')
            tap('AltRight')
            step(1)
            check(g.roll > 0 && !g.aim, 'Starting a roll failed to break zoom')
            zoom()
            step(52)
            check(!g.aim && !g.roll, 'Zoom queued during a roll')
          } else {
            check(g.crouch > 0.95, 'Fire broke crouch')
            tap('KeyC')
            step(35)
            check(g.crouch < 0.05, 'Second C did not restore standing')
          }
        }
      // Let the actual bullets resolve against the first sentinel in a clear
      // lane. Keep AI still for a repeatable torso target during the burst.
      const g = reset(),
        target = qa.state.foes[0]
      const aim = () => {
        const delta = target.root.position.clone().sub(p),
          d = Math.hypot(delta.x, delta.z)
        g.yaw = Math.atan2(-delta.x, -delta.z) + Math.asin(0.825 / d)
        return Math.sqrt(d * d - 0.825 ** 2)
      }
      g.pitch = 0
      aim()
      key('KeyW', true)
      if (sprint) key('ShiftLeft', true)
      else tap('KeyC')
      step(42)
      g.pitch = Math.atan2(1.294 - cam.position.y, aim())
      mouse(0, true)
      mouse(0, false)
      step(1)
      check(g.hits === 1, stance + ' first shot missed')
      if (!g.kills) {
        step(59)
        g.pitch = Math.atan2(1.294 - cam.position.y, aim())
        mouse(0, true)
        mouse(0, false)
        step(1)
      }
      report.hits[stance] = g.hits
      check(g.kills === 1 && g.hits === g.shots, stance + ' running shotgun shots missed')
    }
    check(
      report.handError < 0.01 && report.fireDeg < 10,
      'Weapon alignment ' + JSON.stringify(report),
    )

    // Route horizontal enemy bolts through the actual hit test. At the same
    // elevation a standing player should be hit and a crouched player missed.
    for (const [crouch, y, hit] of [
      [false, 1.56, true],
      [true, 1.56, false],
      [true, 0.92, true],
    ]) {
      const g = reset()
      if (crouch) tap('KeyC')
      step(40)
      const a = muzzle.clone()
      a.position.copy(p).add(vec().set(0, y, 1))
      qa.state.shots.push({ a, dir: vec().set(0, 0, -1), speed: 15, time: 1 })
      for (let i = 0; i < 9; i++) qa.update(1 / 60)
      report.damage.push(100 - g.hp)
      check(g.hp < 100 === hit, 'Incoming bolt at ' + y + ' m, crouched ' + crouch)
    }
    return report
  })
  console.log(JSON.stringify(stats))
}, 'index')
