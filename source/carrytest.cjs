// Use the actual game's mouse, movement, pose, exhaust and collision code.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      const canvas = document.getElementById('game')
      canvas.requestPointerLock = () => {}
      const cues = []
      qa.audio.start = () => {}
      qa.audio.play = (name) => cues.push(name)
      const key = (code, down) =>
        window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
      const tap = (code) => {
        key(code, true)
        key(code, false)
      }
      const click = (button) => {
        for (const type of ['mousedown', 'mouseup'])
          canvas.dispatchEvent(new MouseEvent(type, { button, bubbles: true }))
      }
      const samples = []
      for (const hz of [30, 60, 120]) {
        const tick = (n = 1) => {
          for (let i = 0; i < n; i++) qa.movePlayer(1 / hz)
        }
        const check = (ok, why) => {
          if (!ok) throw Error(hz + 'Hz ' + why)
        }
        {
          qa.start()
          const { g, player, foes, cam } = qa.state,
            p = player.root.position,
            e = foes[0]
          const bore = () => player.muzzle.getWorldDirection(p.clone()).y
          const place = (x, z) => {
            e.root.position.set(x, qa.ground(x, z), z)
            e.pose({})
            e.root.updateMatrixWorld(true)
          }
          for (const f of foes) f.root.position.set(5, 0, 28)

          g.pitch = -0.045
          tick(5 * hz - 1)
          check(!g.rest && bore() > -0.15, 'early carry')
          tick(Math.ceil(0.6 * hz))
          check(g.rest === 1 && bore() < -0.42, 'rest bore ' + bore())
          const lowered = bore()
          place(0.825, -1)
          click(0)
          tick()
          check(
            !g.rest && g.shots === 1 && g.hits === 1 && bore() > -0.1,
            'first shot ' + [g.rest, g.shots, g.hits, bore()],
          )
          place(4, 26)
          tick(hz * 5 - 1)
          check(g.rest === 0, 'fire did not renew timer')
          tick(hz)
          check(g.rest === 1, 'left up after shot')
          e.life = 100
          e.root.visible = true
          place(0.825, -1)
          tick(Math.ceil(hz * 0.2))
          check(!g.rest && bore() > -0.1, 'failed to acquire ' + [g.lastContact, g.rest, bore()])
          tick(6 * hz)
          check(!g.rest && g.lastContact === g.time, 'lost visible enemy')
          place(4.65, 4.1)
          const chest = e.skin.skeleton.getBoneByName('chest').getWorldPosition(p.clone())
          const dx = chest.x - p.x,
            dz = chest.z - p.z,
            d = Math.hypot(dx, dz)
          g.yaw = Math.atan2(-dx, -dz) + Math.asin(0.825 / d)
          g.pitch = Math.atan2(chest.y - 1.776, Math.sqrt(d * d - 0.825 * 0.825))
          tick()
          check(
            !qa.clearLine(cam.position, chest) &&
              chest.clone().project(cam).setZ(0).length() < 0.03,
            'cover fixture ' + chest.clone().project(cam).toArray(),
          )
          tick(6 * hz)
          check(g.rest === 1, 'tracking through masonry')
          click(1)
          tick()
          check(g.aim && !g.rest, 'manual zoom')
          click(1)
          tap('KeyC')
          tick(hz)
          check(g.crouch > 0.98 && bore() < -0.42, 'crouched carry')
          samples.push({ hz, lowered })
        }
        qa.start(true)
        const { player, scene, g } = qa.state,
          p = player.root.position
        const jets = scene.children.filter((o) => o.name.startsWith('Crimson boot'))
        p.set(23, 2.4, 9)
        key('KeyW', true)
        tap('Space')
        tick(Math.round(hz * 0.35))
        tap('Space')
        let peak = p.y,
          prev = Infinity,
          lastLit = 0,
          firstOff = 0
        const limit = 2 * (1.27 + 6.45 ** 2 / 35.6)
        for (let i = 0; i < hz * 2; i++) {
          if (i === Math.ceil(hz * 0.6)) key('KeyW', false)
          tick()
          peak = Math.max(peak, p.y)
          if (g.grounded) break
          if (g.speedY >= 0) continue
          const drop = peak - p.y
          check(
            jets.length === 2 && jets.every((j) => j.visible === drop < limit),
            'jets at ' + [drop, p.y, g.jetApex, peak],
          )
          if (jets[0].visible) {
            const power = jets[0].children[0].intensity
            check(power <= prev + 0.0001, 'flame grew over drop')
            prev = power
            lastLit = drop
          } else if (!firstOff) firstOff = drop
        }
        key('KeyW', false)
        check(
          g.grounded && firstOff && lastLit > 4.35 && prev < 0.045,
          'bridge drop ' + [peak, p.toArray(), firstOff, lastLit, prev],
        )
        samples.push({ hz, peak, lastLit, firstOff })
        qa.start(true)
        cues.length = 0
        const c = qa.state.g
        p.set(31, qa.ground(31, 13.2), 13.2)
        key('KeyE', true)
        tap('Space')
        tick(Math.round(0.2 * hz))
        key('KeyE', false)
        check(!!c.climb, 'did not grab at ' + p.toArray())
        tick(2 * hz)
        check(
          c.grounded && cues.includes('step') && !cues.includes('ready'),
          'climb sounds ' + cues,
        )
      }
      return samples
    })
    console.log('Weapon carry, jet cutoff and climb checks', JSON.stringify(report))
  },
  'index',
  {},
  832,
)
