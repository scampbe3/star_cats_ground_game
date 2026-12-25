// Exercise the same collision bins as the boots, camera and weapon rays.
// The full Raid test covers the transition on the last kill at the Falls.
require('./test.cjs')(
  async (page) => {
    const report = await page.evaluate(() => {
      game.requestPointerLock = qa.audio.start = qa.audio.play = () => {}
      const check = (ok, why) => {
        if (!ok) throw Error(why)
      }
      const key = (code, down = true) =>
        window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
      const tap = (code) => {
        key(code)
        key(code, false)
      }
      const trunk = (x, z) => qa.boxes.filter((b) => b.tree && Math.hypot(b.x - x, b.z - z) < 0.15)
      check(!trunk(-86.17, -29.39).length && !trunk(-84.28, -33.48).length, 'Old cottage trunks survived')
      const gold = trunk(-79, -34)
      check(gold.length === 1 && gold[0].w < 0.45, 'Gold fir did not replace the maple')
      const results = []
      for (const hz of [30, 60, 120]) {
        for (const raid of [true, false]) {
          qa.start(raid ? 'raid' : true)
          const { player, g } = qa.state,
            p = player.root.position
          p.set(74, qa.ground(74, -43), -43)
          g.yaw = 0
          g.floor = p.y
          const ray = p.clone().setY(p.y + 1.5),
            dir = p.clone().set(0, 0, -1)
          for (const pad of [true, false]) {
            const range = qa.range(ray, dir, 10, pad)
            check(raid ? range < 5 : range === 10, 'Unexpected rockfall ray distance ' + range)
          }
          key('KeyW')
          key('ShiftLeft')
          for (let i = 0; i < hz * 1.7; i++) {
            if (raid) {
              if (!i || i === Math.round(hz * 0.37)) tap('Space')
              if (i === Math.round(hz * 0.58)) tap('KeyF')
              if (i === Math.round(hz * 0.72)) tap('KeyE')
            }
            qa.movePlayer(1 / hz)
            check(!g.climb, 'Boulders should have no handhold')
          }
          key('KeyW', false)
          key('ShiftLeft', false)
          check(raid ? p.z > -47.6 : p.z < -52, 'Incorrect access at ' + hz + ' Hz, position ' + p.toArray())
          results.push({ hz, raid, z: +p.z.toFixed(2) })
        }
      }
      return results
    })
    console.log('Switchback closure and cottage trees', report)
  },
  'index',
  { viewport: { width: 960, height: 540 } },
  921,
)
