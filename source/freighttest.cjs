// Exercise real boot input over a broad range of timings, from the
// illustrated approach and from directly against both faces of each box.
require('./test.cjs')(async (page) => {
  const result = await page.evaluate(() => {
    document.getElementById('game').requestPointerLock = () => {}
    qa.audio.start = qa.audio.play = () => {}
    const key = (code, down) =>
      window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
    const jump = () => {
      key('Space', true)
      key('Space', false)
    }
    const results = []
    const at = (x, z) => qa.boxes.find((b) => b.cargo && b.x === x && b.z === z)
    if (at(30, -31)) throw Error('Old portico collision remains')
    for (const [site, box, approaches] of [
      [
        'Seaward',
        at(37, 14),
        [
          [35.63, 14, -Math.PI / 2],
          [37, 11.63, Math.PI],
          [33.7, 13.35, -1.335],
        ],
      ],
      [
        'Lab',
        at(36.5, -2.5),
        [
          [34.13, -2.5, -Math.PI / 2],
          [36.5, -1.13, 0],
          [37.15, 0.8, 0.236],
        ],
      ],
    ]) {
      if (!box || Math.abs(box.h - box.base - 2.12) > 0.001)
        throw Error('Incorrect ' + site + ' lid')
      for (const hz of [30, 60, 120]) {
        let singles = 0,
          doubles = 0
        for (const [x, z, yaw] of approaches) {
          const first = Math.ceil(hz * 0.2),
            last = Math.floor((hz * 8) / 15)
          for (let frame = first - 1; frame <= last; frame++) {
            const boost = frame >= first
            qa.start(true)
            const { player, g } = qa.state,
              p = player.root.position
            p.set(x, qa.ground(x, z), z)
            g.yaw = yaw
            key('KeyW', true)
            jump()
            let peak = 0
            for (let i = 0; i < 2 * hz; i++) {
              if (boost && i === frame) jump()
              qa.movePlayer(1 / hz)
              peak = Math.max(peak, p.y - box.base)
              if (g.climb) throw Error('Unexpected mantle')
              if (g.grounded) break
            }
            key('KeyW', false)
            for (let i = 0; i < hz / 2; i++) qa.movePlayer(1 / hz)
            const onTop =
              g.grounded &&
              Math.abs(p.y - box.h) < 0.001 &&
              Math.abs(p.x - box.x) < box.w * 0.5 &&
              Math.abs(p.z - box.z) < box.d * 0.5
            const below =
              g.grounded &&
              Math.abs(p.y - box.base) < 0.001 &&
              (Math.abs(p.x - box.x) > box.w * 0.5 || Math.abs(p.z - box.z) > box.d * 0.5)
            if (boost ? !onTop : !below)
              throw Error(
                JSON.stringify({ site, hz, x, z, frame, boost, peak, landed: p.toArray() }),
              )
            if (boost) doubles++
            else singles++
          }
        }
        results.push({ site, hz, singles, doubles })
      }
    }
    return results
  })
  console.table(result)
}, 'index')
