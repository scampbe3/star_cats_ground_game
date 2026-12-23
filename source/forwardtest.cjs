// Exercise the game input handlers and live rigs at a fixed 60 Hz in Chrome.
require('./test.cjs')(
  async (page) => {
    const stats = await page.evaluate(() => {
      const canvas = document.getElementById('game'),
        dt = 1 / 60,
        deg = 180 / Math.PI
      const mouse = (button, x) =>
        canvas.dispatchEvent(new MouseEvent(x ? 'mousedown' : 'mouseup', { button, bubbles: true }))
      const key = (code, x) => window.dispatchEvent(new KeyboardEvent(x ? 'keydown' : 'keyup', { code }))
      qa.audio.play = qa.audio.start = () => {}
      canvas.requestPointerLock = () => {}
      const { player, cam } = qa.state,
        { root, gun, muzzle, skin } = player
      const { bones } = skin.skeleton,
        hand = (j) => skin.skeleton.getBoneByName('hand' + j)
      const point = () => root.position.clone()
      const gripError = (j, x, y, z) =>
        point().set(x, y, z).applyMatrix4(gun.matrixWorld).distanceTo(hand(j).getWorldPosition(point()))
      const result = {
        frames: 0,
        firstShots: 0,
        shots: 0,
        readyDeg: 0,
        firstDeg: 0,
        fireDeg: 0,
        left: 0,
        right: 0,
        motion: {},
      }
      for (const action of ['run', 'stop', 'shoot', 'aim', 'strafe', 'reload', 'jump', 'roll', 'dash']) {
        let peak = 0
        for (const pitch of [-0.77, -0.34, -0.09, 0.35, 0.56, 0.69]) {
          for (let i = 0; i < 10; i++) {
            qa.start()
            const { g } = qa.state
            g.pitch = pitch
            g.phase = i / 10
            if (action === 'reload') g.ammo = 4
            key('KeyW', true)
            let last = null
            const pressAt = action === 'shoot' ? 40 : action === 'aim' ? 60 : -1
            const fireAt = pressAt < 0 ? -1 : pressAt + 6 // 100 ms is a normal tap.
            for (let frame = 0; frame < 104; frame++) {
              if (frame === 40) {
                if (action === 'aim') {
                  mouse(1, true)
                  mouse(1, false)
                }
                if (action === 'dash') {
                  key('KeyF', true)
                  key('KeyF', false)
                }
                if (action === 'stop') key('KeyW', false)
                if (action === 'strafe') key('KeyD', true)
                if (action === 'reload') key('KeyR', true)
                if (action === 'roll') key('AltLeft', true)
                if (action === 'jump') key('Space', true)
              }
              if (frame === pressAt) mouse(0, true)
              if (frame === fireAt) mouse(0, false)
              const shots = g.shots,
                z = root.position.z
              qa.movePlayer(dt)
              if (action === 'roll' && frame === 40 && !(g.roll > 0))
                throw Error('Left Alt did not trigger a roll')
              if (action === 'dash' && frame === 40 && !(g.dash > 0)) throw Error('F did not trigger dash')
              root.updateMatrixWorld(true)
              if (
                frame >= 40 &&
                (action === 'run' || action === 'shoot' || (action === 'aim' && frame > 86))
              ) {
                const expected = 4.8505
                if (Math.abs((z - root.position.z) / dt - expected) > 0.01)
                  throw Error(action + ' speed changed')
              }
              if (frame >= pressAt && frame < fireAt && (g.shots || g.charge))
                throw Error(action + ' charged or fired during a tap')
              if (frame === fireAt && g.shots !== 1) throw Error(action + ' first shot delayed after release')
              if (action === 'run' || fireAt >= 0 || frame < 40) {
                // A gun's local +Z axis follows the bore. The camera looks along its -Z.
                const angle = deg * muzzle.getWorldDirection(point()).angleTo(cam.getWorldDirection(point()))
                const fired = g.shots > shots
                const name = frame === fireAt ? 'firstDeg' : g.shots ? 'fireDeg' : 'readyDeg'
                result[name] = Math.max(result[name], angle)
                result.firstShots += Number(frame === fireAt && fired)
                result.shots += Number(fired)
                result.left = Math.max(result.left, gripError('L', 0.078, -0.035, 0.109))
                result.right = Math.max(result.right, gripError('R', -0.052, -0.022, -0.069))
                result.frames++
              }
              const poses = bones.map((b) => b.getWorldQuaternion(b.quaternion.clone()))
              if (last)
                poses.forEach((q, j) => {
                  const angle = last[j].angleTo(q) * deg
                  if (!(angle < 70))
                    throw Error([action, bones[j].name, angle, frame, pitch, i / 10].join(' '))
                  peak = Math.max(peak, angle)
                })
              last = poses
            }
            if (fireAt >= 0) {
              const expected = 1
              if (g.shots !== expected || g.ammo !== 5 - expected)
                throw Error(action + ' incorrect shot count after tapping')
            }
            if (action === 'aim') {
              if (g.aim !== 1 || cam.fov !== 41 || qa.state.eq.grenades.length)
                throw Error('First middle click must zoom without throwing')
              mouse(1, true)
              mouse(1, false)
              qa.movePlayer(dt)
              if (g.aim !== 0 || cam.fov !== 54) throw Error('Second middle click must release zoom')
              mouse(0, true)
              qa.movePlayer(dt)
              if (!g.fireCd || g.windup || g.shots !== 1) throw Error('Charge bypassed the pump cycle')
              for (let n = 0; n < 60 && g.fireCd; n++) qa.movePlayer(dt)
              if (!g.windup || g.charge || g.aim || qa.state.eq.throwing || g.shots !== 1)
                throw Error('Held LMB missed tap window after pump')
              for (let n = 0; n < 8; n++) qa.movePlayer(dt)
              if (!g.charge) throw Error('Held LMB did not begin charging after pump')
              mouse(0, false)
              qa.movePlayer(dt)
              if (g.shots !== 2 || g.ammo !== 3) throw Error('Charge missed after pump')
            }
            if (action === 'dash' && g.dash > 0) throw Error('Dash did not finish')
            if (action === 'roll' && g.roll > 0) throw Error('Roll did not finish')
          }
        }
        result.motion[action] = +peak.toFixed(2)
      }
      // Both edges of a quick tap can arrive between two animation frames.
      qa.start()
      key('KeyW', true)
      const tap = qa.state.g
      for (let f = 0; f < 40; f++) qa.movePlayer(dt)
      mouse(0, true)
      mouse(0, false)
      qa.movePlayer(dt)
      if (tap.shots !== 1 || tap.ammo !== 4) throw Error('Quick tap lost while running')
      for (let f = 0; f < 15; f++) qa.movePlayer(dt)
      if (tap.shots !== 1 || tap.ammo !== 4) throw Error('Quick tap repeated')
      result.tap = tap.shots
      // Keep W held from the first step through the entire burst. Use the
      // normal game update here so live enemies, effects and cover all run.
      result.combat = []
      for (const start of [0, 40]) {
        qa.start()
        const { g, foes } = qa.state,
          enemy = foes[0]
        // Start inside shotgun range, with a clear approach down the arena aisle.
        enemy.root.position.set(0, 0, 3.9)
        enemy.root.updateMatrixWorld(true)
        qa.state.company.squad.hold(enemy, 2)
        enemy.coverUntil = 0
        key('KeyW', true)
        for (let f = 0; f < start + 81 && enemy.life > 0; f++) {
          // During the one-second pump the target can duck or reposition.
          // Put the first round into its torso and track its animated head thereafter.
          const target = g.shots
            ? enemy.skin.skeleton.getBoneByName('head').getWorldPosition(point())
            : enemy.root.position.clone()
          target.y += g.shots ? 0.087 : 1.294
          target.sub(root.position)
          const d = Math.hypot(target.x, target.z)
          g.yaw = Math.atan2(-target.x, -target.z) + Math.asin(Math.min(0.98, 0.825 / d))
          g.pitch = Math.atan2(target.y - 1.776, Math.sqrt(Math.max(0.01, d * d - 0.825 ** 2)))
          if (f >= start && !g.fireCd) {
            mouse(0, true)
            mouse(0, false)
          }
          qa.update(dt)
          if (f === start && g.hits !== 1) throw Error('First running shot missed at ' + start)
        }
        result.combat.push({
          start,
          hits: g.hits,
          kills: g.kills,
          ammo: g.ammo,
          distance: 14 - root.position.z,
        })
        if (!g.kills || !g.hits || g.ammo !== 5 - g.shots || root.position.z >= 14)
          throw Error('Running burst failed ' + JSON.stringify(result.combat))
      }
      return result
    })
    console.log(JSON.stringify(stats))
    if (!(
      stats.firstShots === 120 &&
      stats.shots === 120 &&
      stats.left < 0.01 &&
      stats.right < 0.01 &&
      stats.readyDeg < 8 &&
      stats.firstDeg < 8 &&
      stats.fireDeg < 10
    ))
      throw Error('Check forward grip and bore alignment')
  },
  'index',
  {},
  892,
)
