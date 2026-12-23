// Test the live laser with the normal camera, a grazing pass, and solid cover.
require('./test.cjs')(
  async (page) => {
    const errors = []
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    const checks = await page.evaluate(() => {
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const { scene, renderer, cam, player } = qa.state
      const results = { flights: [], windup: [], flash: [] }
      const point = (x, y, z) => player.root.position.clone().set(x, y, z)
      const low = point(23, -1.2, 9),
        high = point(23, 3.6, 9)
      check(qa.clearLine(point(23, -1.2, -8), point(23, 3.6, -8)), 'Shot blocked at broken span')
      check(!qa.clearLine(point(21, -1.2, -8), point(21, 3.6, -8)), 'Shot crossed remaining stone')
      check(qa.clearLine(point(23, -1.2, -14), point(23, -1.2, -2)), 'Blocked channel under bridge')
      check(qa.clearLine(point(13, 3.6, -8), point(30, 3.6, -8)), 'Blocked bridge crossing')
      check(!qa.clearLine(low, high) && !qa.clearLine(high, low), 'Pulse penetrated bridge')
      check(!qa.clearLine(point(-12, 1, 0), point(-25, 1, 0)), 'Pulse penetrated the western slope')
      for (const hz of [30, 60, 120]) {
        for (const wave of [1, 2, 3])
          for (const mode of ['hit', 'wall', 'miss']) {
            qa.start()
            const { g, foes, shots } = qa.state
            const e = foes[0],
              p = player.root.position,
              wall = mode === 'wall'
            g.wave = wave
            e.root.position.set(wall ? 30 : 0, wall ? 2.4 : 0, wall ? -16.8 : 3)
            e.root.rotation.y = 0
            p.set(wall ? 30 : 0, wall ? 2.4 : 0, wall ? -9 : 14)
            qa.movePlayer(1 / hz)
            qa.bolt(e)
            const s = shots[0],
              origin = s.a.position.clone()
            const speed = [0, 33, 37, 41][wave]
            check(s.speed === speed, 'Wrong pulse speed')
            if (mode === 'miss') p.x = 3.5
            const view = cam.clone()
            let n = 0
            for (; n < 2 * hz && shots.length; n++) {
              qa.updateShots(1 / hz)
              const travel = s.a.position.distanceTo(origin)
              check(s.a.scale.z <= travel + 1e-5 && s.a.scale.z <= 2.001, 'Pulse crossed muzzle')
              check(Math.abs(s.a.scale.z - Math.min(2, travel)) < 0.001, 'Invalid beam length')
              if (!shots.length) break
              check(Math.abs(travel - ((n + 1) * speed) / hz) < 1e-5, 'Flight speed changed')
              if (n === Math.floor(hz * 0.15)) renderer.render(scene, cam)
              if (mode === 'miss' && n === Math.floor(hz * 0.35)) {
                view.position.copy(s.a.position).addScaledVector(s.dir, -0.5)
                view.lookAt(origin)
                renderer.render(scene, view)
              }
            }
            if (mode === 'hit')
              check(!shots.length && g.hp === 100 - [0, 10, 12, 14][g.wave], 'Player damage')
            else check(g.hp === 100, 'Hit through cover or after dodge')
            if (wall) check(Math.abs(s.a.position.z + 13.9) < 0.001, 'Did not stop at crate')
            qa.menu()
            check(!s.a.parent, 'Leaked beam')
            if (mode === 'hit')
              results.flights.push({ hz, wave, speed, seconds: +((n + 1) / hz).toFixed(3) })
          }
        // Observe the muzzle warning and respond to the real release with
        // a sideways roll. A faster pulse must still leave time for evasion.
        qa.start()
        const { g, foes, shots, company } = qa.state,
          e = foes[0]
        for (const other of foes.slice(1)) other.life = 0
        player.root.position.set(0, 0, 14)
        e.root.position.set(0, 0, 1.8)
        e.heading = e.root.rotation.y = 0
        company.squad.hold(e, 3)
        e.coverUntil = 0
        e.cd = 0.55
        company.squad.grenadeAt = e.dodgeAt = 3
        let warning = 0
        for (let i = 0; i < hz && !shots.length; i++) {
          qa.update(1 / hz)
          if (e.light.visible) warning += 1 / hz
        }
        check(shots.length === 1 && Math.abs(warning - 0.43) < 1 / hz + 0.001, 'Windup changed')
        results.windup.push([hz, +warning.toFixed(3)])
        const key = (code, down) =>
          window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
        key('KeyD', true)
        key('AltRight', true)
        key('AltRight', false)
        key('KeyD', false)
        for (let i = 0; i < hz; i++) qa.update(1 / hz)
        check(g.hp === 100 && player.root.position.x > 3.6, 'Failed to dodge pulse')
        qa.menu()
      }
      // Compare lit and unlit pixels in the same rendered frame. Hide the
      // pulse so its white trail cannot pass this check on its own.
      const gl = renderer.getContext(),
        view = cam.clone()
      function capture() {
        renderer.render(scene, view)
        const data = new Uint8Array(16 * 16 * 4)
        gl.readPixels(
          (gl.drawingBufferWidth >> 1) - 8,
          (gl.drawingBufferHeight >> 1) - 8,
          16,
          16,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          data,
        )
        return data
      }
      for (const kind of ['rifle', 'pistol', 'drone']) {
        qa.start()
        qa.wave()
        const { foes, shots } = qa.state
        const e = foes.find((f) =>
          kind === 'drone' ? f.drone : kind === 'pistol' ? f.pistol : !f.drone && !f.pistol,
        )
        e.root.position.set(0, e.drone ? 0.9 : 0, 1.8)
        e.heading = e.root.rotation.y = 0
        e.pose({ aim: 1, pistol: +!!e.pistol })
        qa.bolt(e)
        const origin = shots[0].a.position.clone()
        const flash = scene.children.find(
          (o) => o.isSprite && o.visible && o.position.distanceTo(origin) < 0.001,
        )
        check(flash && !e.light.visible, 'Missing flash on ' + kind)
        shots[0].a.visible = false
        qa.update(1 / 60)
        view.position.copy(origin).add(point(0, 0.3, 10))
        view.lookAt(origin)
        const lit = capture()
        flash.visible = false
        const dark = capture()
        flash.visible = true
        let peak = 0
        for (let i = 0; i < lit.length; i += 4) {
          const diff =
            0.213 * (lit[i] - dark[i]) +
            0.715 * (lit[i + 1] - dark[i + 1]) +
            0.072 * (lit[i + 2] - dark[i + 2])
          peak = Math.max(peak, diff)
        }
        check(peak > 100, 'Dim ' + kind + ' muzzle flash at 10m: ' + peak)
        results.flash.push([kind, Math.round(peak)])
        for (let i = 0; i < 7; i++) qa.update(1 / 60)
        check(!flash.parent, 'Lingering muzzle flash on ' + kind)
        qa.menu()
      }
      return results
    })
    if (errors.length) throw Error(errors.join('\n'))
    console.log('Laser checks', checks)
  },
  'index',
  {},
  144,
)
