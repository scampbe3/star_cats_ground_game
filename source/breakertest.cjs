// Exercise real inputs and the live rig, including steering partway through the turn.
require('./test.cjs')(
  async (page) => {
    const results = await page.evaluate(() => {
      game.requestPointerLock = qa.audio.start = qa.audio.play = () => {}
      const key = (code, down) =>
        dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
      const click = () => {
        for (const type of ['mousedown', 'mouseup'])
          game.dispatchEvent(new MouseEvent(type, { button: 0, bubbles: true }))
      }
      const { player } = qa.state,
        p = player.root.position,
        hip = player.rig.getObjectByName('hips')
      const rows = []
      for (const hz of [20, 30, 60, 120]) {
        let label = ''
        const check = (ok, msg) => {
          if (!ok) throw Error(hz + 'Hz ' + label + ' ' + msg)
        }
        function swing(control, wall = false) {
          label = control
          qa.start(true)
          const { g, cam } = qa.state
          p.set(0, 0, 3)
          if (wall) {
            const b = qa.boxes.find((b) => b.x === 4.57 && b.z === -8.42)
            p.set(b.x, b.base, b.z + b.d / 2 + 2.3)
          }
          game.dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true }))
          const origin = p.clone()
          click()
          click()
          click()
          let previous = 0,
            delta = 0,
            spin = 0,
            pressed = false,
            turned = false,
            frames = 0
          const keys = { left: 'KeyA', right: 'KeyD', brake: 'KeyS', extend: 'KeyW', bend: 'KeyD' }
          const axis = p.clone().set(0, 0, 1)
          for (let i = 0; i < hz * 2; i++) {
            const s = g.slash
            if (
              s?.kind === 'heavy' &&
              s.u >= (control === 'bend' ? 0.35 : 0.01) &&
              !pressed &&
              !turned &&
              keys[control]
            ) {
              key(keys[control], true)
              pressed = true
            }
            if (pressed && s.u >= 0.6) {
              key(keys[control], false)
              pressed = false
              turned = true
            }
            qa.movePlayer(1 / hz)
            const next = g.slash
            if (next?.kind !== 'heavy') {
              if (frames) break
              continue
            }
            const forward = axis.clone().applyQuaternion(hip.quaternion)
            const yaw = Math.atan2(forward.x, forward.z)
            if (frames) {
              const d = Math.atan2(Math.sin(yaw - previous), Math.cos(yaw - previous))
              spin += d
              delta = Math.max(delta, Math.abs(d))
            }
            previous = yaw
            frames++
            check(g.yaw === 0 && Math.abs(cam.rotation.y) < 1e-6, 'Camera moved')
            if (next.u >= next.spec.end) break
          }
          if (pressed) key(keys[control], false)
          check(
            frames && spin > 5.8 && spin < 7.2 && delta * hz < 42,
            'Turn ' + [frames, spin, delta],
          )
          if (keys[control]) check(turned, 'No steering input')
          return { x: p.x - origin.x, z: origin.z - p.z }
        }
        const straight = swing('straight'),
          left = swing('left'),
          right = swing('right')
        const brake = swing('brake'),
          extend = swing('extend'),
          bend = swing('bend')
        const wall = swing('wall', true)
        check(Math.abs(straight.z - 3.73) < 0.01 && Math.abs(straight.x) < 0.001, 'Travel')
        check(left.x < -1 && right.x > 1 && Math.abs(left.x + right.x) < 0.01, 'Strafe')
        check(
          brake.z < 3 && extend.z > straight.z + 0.25 && bend.x > 0.38 && bend.x < right.x,
          'Mid-swing steering',
        )
        check(wall.z < 2, 'Lunge through solid wall')
        rows.push({
          hz,
          straight: straight.z,
          left: left.x,
          right: right.x,
          brake: brake.z,
          extend: extend.z,
          bend: bend.x,
          wall: wall.z,
        })
      }
      return rows
    })
    console.table(results)
  },
  'index',
  {},
  356,
)
