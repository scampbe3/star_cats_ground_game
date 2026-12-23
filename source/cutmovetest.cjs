// Issue actual taps, including keyup between frames. A successful move
// must begin on the first simulation step with no residual hits or taps.
require('./test.cjs')(
  async (page) => {
    console.log(
      await page.evaluate(() => {
        const canvas = document.getElementById('game')
        canvas.requestPointerLock = () => {}
        qa.audio.start = qa.audio.play = () => {}
        const key = (code, on) =>
          dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
        const tap = (code) => {
          key(code, true)
          key(code, false)
        }
        function hit() {
          for (const type of ['mousedown', 'mouseup'])
            canvas.dispatchEvent(new MouseEvent(type, { button: 0, bubbles: true }))
        }
        let g, hz
        const step = () => qa.movePlayer(1 / hz)
        const p = qa.state.player.root.position
        const check = (ok, label) => {
          if (!ok)
            throw Error(
              label +
                ' at ' +
                hz +
                ' Hz ' +
                [g.slash?.kind, g.slash?.u, g.stamina, g.shots, p.toArray()],
            )
        }
        const reset = (blade = true) => {
          qa.start(true)
          g = qa.state.g
          p.set(0, 0, 3)
          if (blade) canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true }))
        }
        const cut = (kind, early = false) => {
          reset()
          if (kind === 'plunge') {
            tap('Space')
            for (let i = 0; i < hz * 0.21; i++) step()
          }
          if (kind === 'sweep') key('KeyS', true)
          if (kind === 'lunge') {
            key('KeyW', true)
            key('ShiftLeft', true)
          }
          hit()
          if (['light', 'medium', 'heavy'].includes(kind)) {
            hit()
            hit()
          }
          step()
          for (const code of ['KeyS', 'ShiftLeft', 'KeyW']) key(code, false)
          for (let i = 0; i < hz * 2; i++) {
            const s = g.slash
            if (s?.kind === kind && (early || s.u >= s.spec.end)) return
            step()
          }
          throw Error('Missing ' + kind)
        }
        let count = 0
        for (hz of [20, 30, 60, 120]) {
          for (const kind of ['shotgun', 'light', 'medium', 'heavy', 'sweep', 'lunge', 'plunge']) {
            for (const move of ['AltLeft', 'KeyF', 'Space']) {
              if (kind === 'shotgun') {
                reset(false)
                hit()
                step()
                check(g.ammo === 4, 'Shotgun baseline')
              } else cut(kind)
              const shots = g.shots,
                stamina = g.stamina
              tap(move)
              step()
              check(!g.slash && !g.chain && !g.taps.length, kind + ' held ' + move)
              check(
                move === 'AltLeft'
                  ? g.roll > 0
                  : move === 'KeyF'
                    ? g.dash > 0
                    : !g.grounded && g.speedY > 0,
                'Late ' + move + ' from ' + kind,
              )
              const cost = move === 'AltLeft' ? 25 : move === 'KeyF' ? 30 : 0
              check(Math.abs(stamina - g.stamina - cost) < 0.001, 'Move cost ' + kind)
              for (let i = 0; i < hz; i++) step()
              check(!g.bladeExit && g.shots === shots, 'Stale attack ' + kind)
              count++
            }
          }
          cut('light', true)
          g.stamina = 1
          tap('KeyF')
          tap('AltLeft')
          tap('KeyE')
          step()
          check(g.slash?.kind === 'light' && g.taps.length === 2, 'Rejected moves cancelled attack')
          key('KeyS', true)
          g.stamina = 100
          tap('AltLeft')
          key('KeyS', false)
          check(g.slash && g.stamina === 100, 'Rejected roll cancelled attack')
          tap('KeyF')
          step()
          check(g.dash && !g.slash && !g.taps.length, 'Early dash')
          cut('plunge', true)
          tap('Space')
          step()
          check(!g.slash && !g.jetAvailable && g.speedY > 0, 'Jet jump out of dive')
          cut('plunge', true)
          g.stamina = 1
          tap('Space')
          step()
          check(g.slash?.kind === 'plunge' && !g.jetTrail, 'Unfunded double jump')
          cut('heavy')
          key('KeyW', true)
          key('ShiftLeft', true)
          g.stamina = 70
          step()
          check(g.sprinting && g.stamina < 70, 'Sprint during follow-through')
          key('KeyW', false)
          key('ShiftLeft', false)
          reset()
          p.set(31, qa.ground(31, 12), 13.245)
          hit()
          step()
          tap('KeyE')
          step()
          check(g.climb && !g.slash, 'Grab during cut')
          reset()
          hit()
          tap('Space')
          step()
          check(!g.slash && !g.taps.length && g.speedY > 0, 'Same-frame jump lost')
        }
        return { firstStepMoves: count }
      }),
    )
  },
  'index',
  {},
  771,
)
