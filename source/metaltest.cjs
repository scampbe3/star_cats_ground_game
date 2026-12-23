// Probe the outward-facing triangles directly. Coplanar skins can look
// correct in a still frame and flicker after moving the camera one pixel.
require('./test.cjs')(
  async (page) => {
    const result = await page.evaluate(() => {
      game.requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      qa.start(true, 1)
      const { scene } = qa.state
      const check = (ok, why) => {
        if (!ok) throw Error(why)
      }
      let surfaces = 0,
        braces = 0
      function surface(batch, x, y, z, axis = 1, sign = 1) {
        const point = [x, y, z],
          expected = point[axis],
          depths = []
        const u = (axis + 1) % 3,
          v = (axis + 2) % 3
        for (const mesh of scene.children) {
          if (
            !mesh.name.startsWith(batch) &&
            !(batch === 'Watch station' && mesh.name === 'Pressure panels')
          )
            continue
          const { position: pos, normal } = mesh.geometry.attributes,
            idx = mesh.geometry.index.array
          for (let i = 0; i < idx.length; i += 3) {
            const a = idx[i],
              b = idx[i + 1],
              c = idx[i + 2]
            if (normal.getComponent(a, axis) * sign < 0.999) continue
            const h = pos.getComponent(a, axis)
            if (Math.abs(h - expected) > 0.01) continue
            const side = (i, j) =>
              (pos.getComponent(j, u) - pos.getComponent(i, u)) *
                (point[v] - pos.getComponent(i, v)) -
              (pos.getComponent(j, v) - pos.getComponent(i, v)) *
                (point[u] - pos.getComponent(i, u))
            const edges = [side(a, b), side(b, c), side(c, a)]
            if (edges.every((k) => k > 0) || edges.every((k) => k < 0)) depths.push(h)
          }
        }
        check(
          depths.length === 1 && Math.abs(depths[0] - expected) < 0.001,
          'Competing caps ' + [batch, x, y, z, axis, ...depths],
        )
        surfaces++
      }
      for (let j = 0; j < 14; j++) {
        const z = -28.72 + (13.5 - j) * 0.62,
          y = 12.2 + (j + 1) * 0.28
        surface('Stair galleries', 68.816, y, z + 0.063)
        surface('Stair galleries', 68.816, y - 0.047, z + 0.326, 2)
      }
      for (const s of [-1, 1])
        surface('Stair galleries', 74.625 + s * 3.98 + 0.073, 17.14, -27.72 + s * -2.33 + 0.284)
      // Both sides of each upper lab pier and the returns above the corner.
      for (const i of [-1, 1])
        for (const j of [-1, 1]) {
          const x = 74.625 + i * 3.52,
            z = -27.72 + j * 3.12
          for (const s of [-1, 1]) {
            surface('Stair galleries', x + s * 0.72, 13.51, z + 0.626, 0, s)
            surface('Stair galleries', x + i * 0.62, 13.51, z + s * 0.74, 2, s)
            surface('Stair galleries', x + 0.073, 13.51, z + s * 0.7525, 2, s)
          }
        }
      for (let j = 0; j < 15; j++)
        surface('Pressure panels', 74.143, 8 + (j + 1) * 0.28, -18 + (14.5 - j) * 0.62 + 0.053)
      surface('Watch station', 74.11, 12.2, -22.72)
      surface('Watch station', 74.11, 12.2, -17.98)
      surface('Collector court', 91.22, 10.6, -34.11)
      surface('Survey room', 79.31, 13.4, -20.15)
      for (const x of [-42.21, 39.21]) surface('Dockyard', x + 0.072, -2.08, 35.41)
      surface('Dockyard', -29.83, 1.33, 61.32)
      const key = (on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'KeyW' }))
      for (const hz of [30, 60, 120])
        for (const tank of [78, 83.54, 89.08])
          for (const s of [-1, 1]) {
            const x = tank + 1.45 * s
            qa.start(true, 1)
            const { player, g } = qa.state,
              p = player.root.position
            // At the upper end a player meets the side of the tube. Weapons
            // strike it there, but can fire underneath or over it.
            p.set(x - s, 8, -40.54)
            g.yaw = (-s * Math.PI) / 2
            key(true)
            for (let i = 0; i < hz * 0.5; i++) qa.movePlayer(1 / hz)
            key(false)
            check(
              Math.abs((x - p.x) * s - 0.518) < 0.015 && p.y === 8,
              'Passed through support ' + [hz, x, ...p.toArray()],
            )
            const shot = (y) =>
              qa.clearLine(p.clone().set(x - 0.6, y, -40.54), p.clone().set(x + 0.6, y, -40.54))
            check(!shot(8.51) && shot(8.13) && shot(8.96), 'Strut clearance ' + x)
            // One brace ends behind a cover box. Step off that lid onto its
            // shaft, then come back down as far as the front of the box.
            const covered = tank === 83.54 && s === 1
            g.velocity.setScalar(0)
            p.set(x, covered ? 9.37 : 8, -38.6)
            g.yaw = 0
            key(true)
            for (let i = 0; i < hz * 0.8; i++) qa.movePlayer(1 / hz)
            check(
              g.grounded && p.z < -40.7 && p.y > 8.71 && !g.climb,
              'Failed to mount ' + [hz, x, ...p.toArray()],
            )
            g.yaw = Math.PI
            for (let i = 0; i < hz; i++) qa.movePlayer(1 / hz)
            key(false)
            const down = covered
              ? p.z > -39.7 && p.z < -39.55 && p.y < 8.4
              : p.z > -38.8 && p.y === 8
            check(g.grounded && down, 'Failed to descend ' + [hz, x, ...p.toArray()])
            braces++
          }
      return { surfaces, braces }
    })
    console.log('Metal surfaces and coolant struts', result)
  },
  'index',
  {},
  3491,
)
