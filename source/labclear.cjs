// Walk the old cargo and railing footprints. Keep the right edge of the
// service stairs usable in both directions, including at low frame rates.
require('./test.cjs')(
  async (page) => {
    const result = await page.evaluate(() => {
      game.requestPointerLock = () => {}
      qa.audio.play = qa.audio.start = () => {}
      const key = (on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'KeyW' }))
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const { player, scene } = qa.state,
        p = player.root.position
      for (const b of qa.boxes) {
        if (b.approach && b.z > -8 && !b.step) check(b.x >= 43, 'Rail by the lab pillar')
        for (const [x, z] of [
          [36, 6],
          [27.6, -1],
          [62, -5],
          [89, -5],
          [64.3, -30],
          [62.15, -30],
        ])
          check(b.x !== x || b.z !== z, 'Orphan obstacle ' + [x, z])
      }
      check(
        qa.boxes.some((b) => b.x === 61 && b.z === -29 && b.w === 2.8),
        'Missing west cabinet',
      )
      const hillside = qa.boxes.filter((b) => b.x > 56 && b.x < 94 && b.z > 6 && b.z < 23)
      check(
        hillside.filter((b) => b.tree && b.z < 10 && b.x > 75 && b.x < 86).length === 1,
        'Crowded pad edge',
      )
      for (const [x, z] of [
        [68.35, 21.15],
        [92.35, 14.5],
        [59.45, 17.3],
        [76.1, 15.9],
        [89, 19.75],
      ]) {
        check(
          hillside.some(
            (b) => b.x === x && b.z === z && b.base < qa.ground(x, z) && b.h > qa.ground(x, z),
          ),
          'Unrooted hillside prop ' + [x, z],
        )
      }
      const aprons = scene.children.filter((m) => m.name.startsWith('Station aprons'))
      check(aprons.length > 0, 'Missing main station pad')
      for (const m of aprons) {
        const pos = m.geometry.attributes.position
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i),
            z = pos.getZ(i)
          check(z > -11.5 && x > 54.5, 'Apron encroaches on service yards or stone stairs')
        }
        check(
          pos.array.some((v, i) => i % 3 === 2 && v > 2.8),
          'Missing seaward row',
        )
      }
      check(
        scene.getObjectByName('Star Cats • Rose’s fighter') && qa.boxes.some((b) => b.fighter),
        'Missing ship or hull collision',
      )
      let walks = 0
      for (const hz of [30, 60, 120])
        for (const [x, z0, z1, roof, deck] of [
          [69.76, -18.9, -30.2, 16.12, 12.2], // outer tread of the upper flight
          [34, 9.5, -7.6], // central lane past relocated freight
          [36.28, 9, 1],
          [29.12, -5, 2.95], // between terrace and canal
          [38.78, -10.7, -4],
          [39.15, -6, 0], // clear the other end of the same container
          [30, -34.2, -28.5], // vacated space beside the northern portico
          [64.3, -34, -23], // west corner of the station
          [80, 0.5, 31], // landing pad to beach
          [62, -7, 1],
          [74, -7, 1], // across the new apron
        ])
          for (const reverse of [false, true]) {
            qa.start(true, 1)
            const { g } = qa.state
            const [start, end] = reverse ? [z1, z0] : [z0, z1],
              sign = Math.sign(end - start)
            const floor = (z) => (z === z1 && roof ? roof : (deck ?? qa.ground(x, z)))
            p.set(x, floor(start), start)
            g.yaw = sign === 1 ? Math.PI : 0
            key(true)
            for (let i = 0; i < hz * 10 && (end - p.z) * sign > 0.1; i++) {
              qa.movePlayer(1 / hz)
              check(!g.climb && !g.jetTrail && Math.abs(p.x - x) < 0.01, 'Detour at ' + p.toArray())
            }
            key(false)
            check(
              Math.abs(end - p.z) < 0.2 && g.grounded && Math.abs(p.y - floor(end)) < 0.05,
              'Missed destination ' + [hz, x, end] + ' at ' + p.toArray(),
            )
            walks++
          }
      return { walks }
    })
    console.log('Outpost clearances', result)
  },
  'index',
  {},
  219,
)
