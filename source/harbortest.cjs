// Each pass starts at one known position. The game then owns horizontal
// movement, step-up, ground contact and camera movement for the whole route.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const { player, cam } = qa.state,
        p = player.root.position
      const V = (x, y, z) => p.clone().set(x, y, z)
      const key = (code, down) =>
        window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
      const round = (n) => +n.toFixed(3)
      const report = []
      const assert = (ok, m) => {
        if (!ok) throw Error(m + ' at ' + p.toArray().map(round))
      }
      // The supplied height function is independent of the movement solver.
      function walk(name, hz, from, to, expected) {
        qa.start(true)
        const { g } = qa.state
        const [x, z] = from,
          dx = to[0] - x,
          dz = to[1] - z,
          length = Math.hypot(dx, dz)
        p.set(x, expected(x, z), z)
        g.yaw = Math.atan2(-dx, -dz)
        key('KeyW', true)
        let travelled = 0,
          low = p.y,
          high = p.y
        for (let i = 0; i < hz * (1.2 + length / 3.25) && travelled < length; i++) {
          const before = p.y
          qa.update(1 / hz)
          const contact = expected(p.x, p.z)
          assert(Math.abs(p.y - contact) < 0.012, name + ' expected floor ' + round(contact))
          assert(
            g.grounded && !g.climb && !g.leap && Math.abs(before - p.y) < 0.36,
            name + ' left floor',
          )
          assert(Number.isFinite(cam.position.length()), name + ' invalid camera')
          assert(
            Math.abs((p.x - x) * dz - (p.z - z) * dx) / length < 0.025,
            name + ' drifted sideways',
          )
          low = Math.min(low, p.y)
          high = Math.max(high, p.y)
          travelled = ((p.x - x) * dx + (p.z - z) * dz) / length
        }
        key('KeyW', false)
        assert(travelled >= length, name + ' blocked')
        report.push([name, hz, round(travelled), round(low), round(high)])
      }
      // A boot can touch the 17.96–28.04 deck up to 4.5 cm past its lip.
      // Sample the approach ramp up to that point, including partial strides.
      const bridge = (x, z) => (x >= 17.96 - 0.045 && x <= 28.04 + 0.045 ? 2.4 : qa.ground(x, z))
      const reverse = (name, a, b, f) => {
        walk(name + ' out', 60, a, b, f)
        walk(name + ' back', 60, b, a, f)
      }
      function jumpBelow(x, z, soffit, floor = qa.ground(x, z)) {
        qa.start(true)
        p.set(x, floor, z)
        let peak = floor
        for (let i = 0; i < 108; i++) {
          if (i === 0 || i === 22) {
            key('Space', true)
            key('Space', false)
          }
          qa.update(1 / 60)
          peak = Math.max(peak, p.y)
        }
        assert(peak > floor + 1.3 && peak + 1.9 <= soffit + 0.001, 'Boot jets through ceiling')
        assert(qa.state.g.grounded && Math.abs(p.y - floor) < 0.01, 'Wrong landing surface')
      }
      // The central sightline through the breach is open. Its flanks
      // still stop a jet jump from underneath.
      assert(qa.clearLine(V(23, -0.86, -8), V(23, 3.6, -8)), 'Blocked broken arch')
      assert(!qa.clearLine(V(21, -0.86, -8), V(21, 3.6, -8)), 'Missing broken lip')
      jumpBelow(21, -6.85, 1.92)
      {
        const z = 9
        reverse('Bridge ' + z, [12.6, z], [29.2, z], bridge)
        const roof = qa.range(V(23, -1, z), V(0, 1, 0), 9)
        assert(Math.abs(roof - 2.92) < 0.01, 'Bridge soffit missing')
        assert(!qa.clearLine(V(23, -0.86, z), V(23, 3.6, z)), 'Sight through bridge')
        assert(qa.clearLine(V(23, -0.86, z - 3), V(23, -0.86, z + 3)), 'Blocked trench sight')
        jumpBelow(23, z, 1.92)
        // The gap in the intact bridge parapet allows a turn off the span into the ditch.
        qa.start(true)
        p.set(23, 2.4, z)
        qa.state.g.yaw = z < 0 ? Math.PI : 0
        key('KeyW', true)
        let falling = false
        for (let i = 0; i < 100; i++) {
          qa.update(1 / 60)
          if (!qa.state.g.grounded) falling = true
        }
        key('KeyW', false)
        assert(
          falling && qa.state.g.grounded && Math.abs(p.y + 2.4) < 0.01,
          'Did not drop into channel',
        )
      }
      reverse('Ditch', [23, -26.5], [23, 27], qa.ground)
      reverse('Arena to hull breach', [-1.55, 0], [-1.55, 47.7], qa.ground)
      reverse('East and west portals', [-11.5, 0], [11.5, 0], qa.ground)
      const halls = qa.boxes.filter((b) => b.hall && b.bridge && b.x < 0)
      assert(
        halls.length === 1 && halls[0].x === -52 && halls[0].z === -11,
        'West Hall missing at the pool',
      )
      const hall = halls[0],
        floor = hall.h - 3.92
      for (let u = -5; u <= 5; u++)
        for (let v = -4; v <= 4; v++)
          assert(Math.abs(qa.ground(hall.x + u, hall.z + v) - floor) < 0.001, 'Uneven foundation')
      assert(qa.ground(hall.x - 6, hall.z) < qa.waterAt(hall.x - 6, hall.z), 'Shoreline lost')
      reverse('Old West Hall site', [-41, -28], [-41, -12], qa.ground)
      for (const [name, x, z, y, edge] of [
        ['West gallery', hall.x, hall.z, floor, hall.z + 12.68],
        ['Station lab', 68.5, -30.2, 12.2, -20.04],
      ]) {
        const steps = (x, z) =>
          y + 0.28 * Math.max(0, Math.min(14, 1 + Math.floor((edge + 0.045 - z) / 0.62)))
        for (const hz of [30, 60, 120]) walk(name + ' stairs', hz, [x, edge + 1], [x, z], steps)
        walk(name + ' descent', 60, [x, z], [x, edge + 1], steps)
        // Pass under West Hall, between the stairhead and the two southern piers.
        if (x < 0) {
          reverse(name + ' undercroft', [x - 5.15, z + 1.65], [x + 5.15, z + 1.65], qa.ground)
          jumpBelow(x, z, y + 3.42)
        } else {
          reverse(name + ' undercroft', [74.625, -22], [74.625, -31], () => y)
          jumpBelow(74.625, -27.72, y + 3.42, y)
        }
      }
      // Cross all five former seating banks and both former column sites
      // at ground level, stopping short of the surviving walls.
      reverse('East drum', [6.5, -1], [6.5, -5.5], () => 0)
      reverse('West drum', [-4.5, 2], [-4.5, 6.5], () => 0)
      for (const [x, z, dx, dz, n, run] of [
        [-4.45, -4.34, 0, -1, 6, 0.77],
        [-5.06, -3.44, -1, 0, 4, 0.97],
        [4.52, -4.89, 0, -1, 4, 0.72],
        [5.3, 4.36, 1, 0, 5, 0.73],
        [-4.81, 3.37, -1, 0, 3, 0.93],
      ]) {
        const dist = (n - 1) * run + 0.09
        // Leave capsule clearance to the south-east cover wall.
        const lead = x === 5.3 ? 0.38 : 0.7
        reverse(
          'Open aisle ' + x,
          [x - dx * lead, z - dz * lead],
          [x + dx * dist, z + dz * dist],
          () => 0,
        )
      }
      return report
    })
    console.log('Harbor movement checks', JSON.stringify(report))
  },
  'index',
  {},
  803,
)
