// Exercise the weapon handoff through the live input handlers, then sample
// the two-handed carry across a full stride at several camera pitches.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      const check = (ok, why) => {
        if (!ok) throw new Error(why)
      }
      game.requestPointerLock = qa.audio.start = qa.audio.play = () => {}
      const swap = () => game.dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY: 100 }))
      const tap = () => {
        for (const t of ['mousedown', 'mouseup'])
          game.dispatchEvent(new MouseEvent(t, { button: 0, bubbles: true }))
      }
      const { player } = qa.state,
        { gun, root, skin, muzzle } = player
      const pt = () => root.position.clone().set(0, 0, 0)
      const bone = (name) => skin.skeleton.getBoneByName(name).getWorldPosition(pt())
      const grip = (s, x, y, z) =>
        bone('hand' + s).distanceTo(pt().set(x, y, z).applyMatrix4(gun.matrixWorld))
      const r = { swaps: 0, peakDegrees: 0, peakStep: 0, grip: 0, carry: [] }
      for (const hz of [30, 60, 120])
        for (const relax of [0, 1]) {
          qa.start(true)
          const { g } = qa.state
          const step = () => {
            qa.movePlayer(1 / hz)
            root.updateMatrixWorld(true)
          }
          g.time = relax * 7
          g.rest = relax
          step()
          for (const target of [1, 0]) {
            swap()
            check(g.primary === target && player.primary === target, 'Gameplay selection lagged')
            let n = 0
            do {
              const q = gun.quaternion.clone(),
                before = ['handR', 'handL', 'forearmR', 'forearmL'].map(bone)
              step()
              const turn = (q.angleTo(gun.quaternion) * 180) / Math.PI
              const delta = Math.max(
                ...['handR', 'handL', 'forearmR', 'forearmL'].map((b, i) =>
                  bone(b).distanceTo(before[i]),
                ),
              )
              r.peakDegrees = Math.max(r.peakDegrees, turn)
              r.peakStep = Math.max(r.peakStep, delta)
              check(
                turn < 880 / hz && delta < 3.9 / hz,
                'Neutral stance snap ' + [hz, target, n, turn, delta],
              )
              check(grip('R', -0.052, -0.022, -0.069) < 0.002, 'Detached grip')
              check(++n < hz, 'Switch stuck')
            } while (g.draw !== target)
            check(Math.abs(n / hz - 0.28) < 1.01 / hz, 'Unexpected switch duration')
            const visible = (m) => m.visible
            check(
              gun.children.every(visible) &&
                player.back.getObjectByName('Back weapon').children.every(visible),
              'Missing weapon after draw',
            )
            r.swaps++
          }
          swap()
          for (let i = 0; i < Math.ceil(hz * 0.14); i++) step()
          const mid = g.draw
          swap()
          step()
          check(g.draw > 0 && g.draw < mid, 'Switch reversal snapped')
          tap()
          step()
          check(g.shots === 1 && g.draw === 0, 'Shot input delayed')
          swap()
          step()
          check(g.draw > 0 && g.draw < 1, 'Old shot interrupted the draw')
          tap()
          step()
          check(g.slash && g.draw === 1, 'Blade attack delayed')
        }
      qa.start(true, 7)
      const { cam, g } = qa.state
      g.pitch = -0.16
      qa.movePlayer(1 / 60)
      cam.updateMatrixWorld(true)
      for (const sprint of [0, 1]) {
        let xs = []
        for (let j = 0; j < 40; j++) {
          player.pose({
            phase: j / 40,
            pitch: g.pitch,
            relax: 1,
            move: 1,
            sprint,
            speed: sprint ? 7.25 : 4.8505,
          })
          root.updateMatrixWorld(true)
          r.grip = Math.max(
            r.grip,
            grip('L', 0.078, -0.035, 0.109),
            grip('R', -0.052, -0.022, -0.069),
          )
          xs.push(muzzle.getWorldPosition(pt()).project(cam).x - bone('chest').project(cam).x)
        }
        r.carry.push({ min: Math.min(...xs), sway: Math.max(...xs) - Math.min(...xs) })
      }
      check(r.grip < 0.005, 'Wrist slips during carry')
      check(
        r.carry[0].min > 0.075 &&
          r.carry[0].sway > 0.025 &&
          r.carry[1].min > 0.075 &&
          r.carry[1].sway > r.carry[0].sway,
        'Check carry visibility and sway ' + JSON.stringify(r.carry),
      )
      for (const side of [-1, 0, 1])
        for (const pitch of [-0.77, 0, 0.69])
          for (const relax of [0, 1])
            for (let i = 0; i < 12; i++) {
              let last
              for (let j = 0; j <= 30; j++) {
                player.pose({
                  move: 1,
                  side,
                  forward: side ? 0 : 1,
                  speed: side ? 3.53419 : 4.8505,
                  phase: i / 12,
                  pitch,
                  relax,
                  draw: j / 30,
                })
                check(
                  !last || last.angleTo(gun.quaternion) < 0.28,
                  'Grip flipped during swap ' + [side, pitch, relax, i, j],
                )
                last = gun.quaternion.clone()
              }
            }
      return r
    })
    console.log('Weapon draw and carry', report)
  },
  'index',
  {},
  144,
)
