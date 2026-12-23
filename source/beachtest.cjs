// Verify the actual beach by walking the dry sand at both ends and running
// down the approach in the east. No automatic jump or mantle should trigger.
require('./test.cjs')(
  async (page) => {
    const result = await page.evaluate(() => {
      game.requestPointerLock = () => {}
      qa.audio.play = qa.audio.start = () => {}
      const { player } = qa.state,
        p = player.root.position
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const key = (code, on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
      let minWidth = 100,
        maxRise = 0,
        walks = 0
      for (let x = -53; x <= 56; x += 0.5) {
        if (Math.min(Math.abs(x + 46), Math.abs(x - 43)) < 8) continue
        let z = 31
        for (; z < 38 && qa.ground(x, z) > qa.waterAt(x, z); z += 0.25) {
          maxRise = Math.max(maxRise, 4 * Math.abs(qa.ground(x, z) - qa.ground(x, z - 0.25)))
        }
        minWidth = Math.min(minWidth, z - 31)
        check(qa.ground(x, 38) <= -4.49, 'Covered water at ' + x)
      }
      check(minWidth >= 4.25 && maxRise < 0.19, 'Narrow or steep beach ' + [minWidth, maxRise])
      const pier = qa.boxes.some((b) => b.dock && b.x === 51.8 && b.z === 39)
      check(pier, 'Missing center mooring at the east pier')
      const shallows = [
        [
          [-18.5, 51],
          [-10.5, 51],
        ],
        [
          [16.52, 46],
          [16.52, 54],
        ],
        [
          [48.5, 34],
          [48.5, 42],
        ],
        [
          [54.9, 34],
          [54.9, 40],
        ],
      ]
      for (const hz of [30, 60, 120])
        for (const sprint of [true, false])
          for (const reverse of [true, false]) {
            for (const [a, b] of [
              [
                [52, 9],
                [52, 35],
              ],
              [
                [48.5, 30.6],
                [30, 30.6],
              ],
              [
                [36, 34],
                [-33, 34],
              ],
              [
                [-33, 33.25],
                [-41, 33.25],
              ],
              [
                [43, 25],
                [43, 38],
              ],
              ...shallows,
            ]) {
              const [[x, z], [u, v]] = reverse ? [b, a] : [a, b]
              qa.start(true, 6)
              const { g } = qa.state
              const floor = (x, z) => (x === 43 && z >= 32 ? -3.12 : qa.ground(x, z))
              p.set(x, floor(x, z), z)
              g.yaw = Math.atan2(x - u, z - v)
              key('KeyW', true)
              key('ShiftLeft', sprint)
              const len = Math.hypot(u - x, v - z)
              for (let j = 0; j < 25 * hz && Math.hypot(p.x - x, p.z - z) < len; j++) {
                qa.movePlayer(1 / hz)
                check(g.grounded && !g.climb && !g.jetTrail, 'Left ground ' + p.toArray())
              }
              key('KeyW', false)
              key('ShiftLeft', false)
              check(
                Math.hypot(p.x - u, p.z - v) < 0.45 && Math.abs(floor(u, v) - p.y) < 0.28,
                'Walk failed ' + [hz, x, z, u, v, p.toArray()],
              )
              walks++
            }
          }
      return { minWidth, maxRise, walks }
    })
    console.log('Beach clearance and waterline', result)
  },
  'index',
  {},
  1303,
)
