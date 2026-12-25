const test = require('./test.cjs')
test(
  async (page) => {
    const report = await page.evaluate(() => {
      const verify = (ok, why) => {
        if (!ok) throw Error(why)
      }
      const tap = (code) => {
        for (const action of ['keydown', 'keyup'])
          window.dispatchEvent(new KeyboardEvent(action, { code, cancelable: true }))
      }
      const tick = (n, hz = 60) => {
        for (let i = 0; i < n; i++) qa.update(1 / hz)
      }
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      let samples = []
      for (const hz of [30, 60, 120]) {
        qa.start()
        const { player, g, company, foes, cam } = qa.state
        company.update = () => {}
        const [e, other] = foes
        const place = (enemy, x, z) => {
          enemy.root.position.set(x, qa.ground(x, z), z)
          enemy.root.updateMatrixWorld(true)
        }
        place(e, 0.82, -1)
        place(other, -1.1, 3)
        tick(1, hz)
        const origin = player.root.position.clone()
        tap('KeyQ')
        verify(g.lock === e, 'wrong initial lock')
        tick(hz, hz)
        verify(
          !g.lockLost && origin.distanceTo(player.root.position) < 0.01 && g.yaw === 0,
          'mark moved player or camera',
        )
        tap('KeyQ')
        verify(!g.lock, 'unlock')
        tap('KeyQ')
        place(e, 4.65, 4.1)
        const head = e.skin.skeleton.getBoneByName('head').getWorldPosition(origin.clone())
        verify(
          !qa.clearLine(cam.position, head) && Math.abs(head.project(cam).x) < 1,
          'test enemy should be behind masonry on screen',
        )
        tick(hz * 3 - 1, hz)
        verify(g.lock === e && g.lockLost > 2.95, 'behind-cover grace')
        place(e, 0.82, -1)
        tick(2, hz)
        verify(g.lock === e && !g.lockLost, 'occlusion timer failed to reset')
        place(e, 4.65, 4.1)
        tick(hz * 3, hz)
        verify(!g.lock, 'expired marker')
        tap('KeyQ')
        verify(g.lock === other, 'locked through wall')
        place(e, 0.82, -1)
        tick(1, hz)
        tap('KeyQ')
        verify(g.lock === e, 'retargeting')
        g.yaw = Math.PI
        tick(hz * 3 - 1, hz)
        verify(g.lock === e && g.lockLost > 2.95, 'offscreen tracking')
        tick(1, hz)
        verify(!g.lock, 'offscreen expiration')
        g.yaw = 0
        tick(1, hz)
        tap('KeyQ')
        verify(g.lock === e, 'reacquire')
        qa.damageEnemy(e, 100, e.root.position.clone())
        tick(1, hz)
        verify(!g.lock, 'dead enemy kept marker')
        tap('KeyQ')
        verify(g.lock === other, 'switch after kill')
        qa.wave()
        verify(!g.lock, 'wave reused marker')
        const jets = qa.state.scene.children.filter((o) => o.name.startsWith('Crimson boot'))
        verify(jets.length === 2, 'Rose needs exactly two boot jets')
        for (const f of qa.state.foes) {
          const vandal = f.reserve === 'Vandal'
          verify(!f.jets && !!f.boots === vandal && !f.jetAvailable, 'incorrect enemy boost at spawn')
          for (const side of ['L', 'R']) {
            const nozzle = f.root.getObjectByName('Vandal sole boost ' + side)
            verify(vandal ? nozzle && !nozzle.visible : !nozzle, 'incorrect boot effect at spawn')
          }
        }
        verify(g.dash === 0 && qa.state.foes.every((f) => !('dash' in f)), 'dash should be player-only')
        qa.start(true)
        const d = qa.state.g,
          home = player.root.position.clone()
        tap('KeyF')
        tick(1, hz)
        verify(d.dash > 0 && d.stamina === 70, 'F did not activate dash')
        tick(Math.ceil(hz * 0.4), hz)
        const distance = home.distanceTo(player.root.position)
        verify(!d.dash && Math.abs(distance - 3.8475) < 0.025, 'dash travel ' + distance + ' at ' + hz)
        const before = d.stamina
        tap('KeyF')
        tick(1, hz)
        verify(d.dash > 0 && Math.abs(d.stamina - (before - 30)) < 1e-6, 'repeat dash unavailable')
        qa.start(true)
        const a = qa.state.g,
          lit = () => jets.filter((j) => j.visible).length
        tap('Space')
        tick(Math.round(hz * 0.35), hz)
        verify(!lit() && !a.grounded, 'jets on ordinary jump')
        tap('Space')
        tick(1, hz)
        verify(lit() === 2 && a.speedY > 0, 'boost failed')
        let descent = 0
        for (let i = 0; i < hz * 2 && !a.grounded; i++) {
          tick(1, hz)
          if (a.speedY < 0 && !a.grounded && a.jetTime === 0) {
            verify(lit() === 2, 'no exhaust after boost')
            descent++
          }
        }
        verify(descent > hz * 0.32 && !lit() && a.grounded && !a.jetTrail, 'landing did not extinguish jets')
        samples.push({ hz, distance, occlusion: 3, litDescent: descent / hz })
      }
      return samples
    })
    console.log('Lock and boot tests', report)
  },
  'index',
  {},
  832,
)
