// Measure displacement through the input handlers and real boot solver.
// The open shallows give every heading the same flat, obstacle-free run.
require('./test.cjs')(
  async (page) => {
    const result = await page.evaluate(() => {
      const key = (code, on) => window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
      game.requestPointerLock = () => {}
      qa.audio.play = qa.audio.start = () => {}
      const d = Math.SQRT1_2
      const cases = [
        ['W', 4.8505],
        ['S', 4.8505 * 0.85],
        ['A', 3.53419],
        ['D', 3.53419],
        ['WA', 4.750375 * (1 - 0.24 * d)],
        ['WD', 4.750375 * (1 - 0.24 * d)],
        ['SA', 4.750375 * (1 - 0.39 * d)],
        ['SD', 4.750375 * (1 - 0.39 * d)],
        ['W', 1.8, 'crouch'],
        ['A', 1.8 * 0.76, 'crouch'],
        ['W', 7.25, 'sprint'],
        ['WA', 6.4, 'sprint'],
        ['WD', 6.4, 'sprint'],
      ]
      let count = 0,
        maxError = 0,
        diagonalSteps = 0
      for (const hz of [30, 60, 120])
        for (const [keys, target, mode = 'walk'] of cases)
          for (const zoom of mode === 'sprint' ? [false] : [false, true]) {
            qa.start(true)
            const { player, g } = qa.state,
              p = player.root.position
            p.set(90, qa.ground(90, 56), 56)
            if (mode === 'sprint') key('ShiftLeft', true)
            if (mode === 'crouch') {
              key('KeyC', true)
              key('KeyC', false)
            }
            for (const k of keys) key('Key' + k, true)
            for (let i = 0; i < hz; i++) qa.movePlayer(1 / hz)
            if (zoom)
              for (const type of ['mousedown', 'mouseup'])
                game.dispatchEvent(new MouseEvent(type, { button: 1, bubbles: true }))
            const x = Number(keys.includes('D')) - Number(keys.includes('A'))
            const z = Number(keys.includes('S')) - Number(keys.includes('W'))
            const expected = p.clone().set(x, 0, z).normalize().multiplyScalar(target)
            const start = p.clone()
            const boots = ['footL', 'footR'].map((n) => player.skin.skeleton.getBoneByName(n))
            for (let i = 0; i < hz / 2; i++) {
              qa.movePlayer(1 / hz)
              if (x && z < 0) {
                // During both support and swing the boot should point along the
                // diagonal. The raised shotgun should still face the camera ray.
                for (const boot of boots) {
                  const toe = boot.getWorldDirection(p.clone()).setY(0)
                  if (!(toe.angleTo(expected) < 0.12)) throw Error('Sidestep during ' + keys + ' ' + mode)
                }
                if (mode === 'walk') {
                  const bore = player.muzzle.getWorldDirection(p.clone())
                  if (bore.angleTo(qa.state.cam.getWorldDirection(p.clone())) > 0.08)
                    throw Error('Diagonal aim drift')
                }
                diagonalSteps++
              }
            }
            const delta = p.clone().sub(start).multiplyScalar(2)
            const error = Math.max(delta.distanceTo(expected), Math.abs(g.gaitSpeed - target))
            if (!(error < 0.001 && g.grounded && !!g.aim === zoom))
              throw Error(JSON.stringify({ hz, keys, mode, zoom, target, delta, gait: g.gaitSpeed }))
            maxError = Math.max(maxError, error)
            count++
            for (const k of keys) key('Key' + k, false)
            key('ShiftLeft', false)
          }
      return { count, maxError, diagonalSteps }
    })
    console.log('Movement speed and gait', result)
  },
  'index',
  {},
  507,
)
