// Inspect the indexed mesh that Chrome rendered, independently of the
// intentionally coarser boxes used for player and sentry movement.
const T = require('three')
require('./test.cjs')(
  async (page) => {
    const { pos, index, walks } = await page.evaluate(() => {
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const key = (on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'KeyW' }))
      let walks = 0
      for (const [left, right, z] of [
        [-24, -4, -33.5],
        [-17, -5, -37],
        [-40, -32, 32.5],
        [-40, -32, 26.5],
        [-40, -32, 21],
      ]) {
        for (const sign of [1, -1]) {
          qa.start(true)
          const { g, player } = qa.state,
            p = player.root.position
          const at = (x) => p.clone().set(x, qa.ground(x, z), z)
          const start = at(sign === 1 ? left : right),
            end = at(sign === 1 ? right : left)
          if (!qa.arena.line(start, end)) throw Error('Sentry route obstructed at z=' + z)
          p.copy(start)
          g.yaw = (-sign * Math.PI) / 2
          key(true)
          for (let i = 0; i < 360 && sign * (end.x - p.x) > 0.1; i++) qa.movePlayer(1 / 60)
          key(false)
          if (p.distanceTo(end) > 0.2 || !g.grounded) throw Error('Walk stopped at ' + p.toArray())
          walks++
        }
      }
      const geo = qa.state.scene.getObjectByName('Drowned arcade').geometry
      return {
        pos: Array.from(geo.attributes.position.array),
        index: Array.from(geo.index.array),
        walks,
      }
    })
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geom.setIndex(index)
    const mesh = new T.Mesh(geom),
      ray = new T.Raycaster()
    let samples = 0
    // On each face, a ray aimed just inside the masonry has to hit the
    // near skin first, including grazing views across the raised keystone.
    for (const sign of [1, -1])
      for (const s of [-0.62, 0, 0.62]) {
        const dir = new T.Vector3(-sign, 0, s).normalize()
        function probe(u, h) {
          const p = new T.Vector3(-36 + sign * 1.02, h + 1.1, 35.5 - u)
          ray.set(p.addScaledVector(dir, -2), dir)
          const hit = ray.intersectObject(mesh)[0]
          if (!hit || hit.distance > 2.002) throw Error('Open arch joint ' + [u, h, sign, s])
          samples++
        }
        for (let i = 0; i < 3; i++) {
          const mid = 3 + 6 * i
          for (const side of [-1, 1])
            for (const offset of [0.012, 0.04, 0.09, 0.14]) probe(mid + side * (3 - offset), 2.977)
          for (let k = 1; k < 17; k++)
            for (const d of [-0.027, -0.008, 0.008, 0.027]) {
              const a = (k * Math.PI) / 17 + d
              probe(mid + 2.48 * Math.cos(a), 2.48 * Math.sin(a))
            }
        }
      }
    console.log(samples, 'arcade seam probes and', walks, 'player and sentry lanes passed')
  },
  'index',
  {},
  381,
)
