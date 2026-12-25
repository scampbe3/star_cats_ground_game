// Inspect the indexed mesh that Chrome rendered, independently of the
// intentionally coarser boxes used for player and sentry movement.
const T = require('three')
const arcade = require('./default-layout.json').props.find((p) => p.id === 'arcade-2')
require('./test.cjs')(
  async (page) => {
    const { pos, index, matrix, walks } = await page.evaluate((arcade) => {
      document.getElementById('game').requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const key = (on) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'KeyW' }))
      let walks = 0
      // Retain the old shoreline and station lanes. Walk the two open bays
      // across the pool in both directions. The west end meets the rock face.
      const lanes = [
        [-24, -4, -33.5],
        [-17, -5, -37],
        [-40, -32, 32.5],
        [-40, -32, 26.5],
        [-40, -32, 21],
        [35.5, 40.2, -9.583],
      ].map(([x0, x1, z]) => [
        [x0, z],
        [x1, z],
      ])
      for (const x of [arcade.x, arcade.x + 6])
        lanes.push([
          [x, arcade.z - 3],
          [x, arcade.z + 3],
        ])
      for (const [a, b] of lanes) {
        for (const sign of [1, -1]) {
          qa.start(true)
          const { g, player } = qa.state,
            p = player.root.position
          const at = ([x, z]) => p.clone().set(x, qa.ground(x, z), z)
          const start = at(sign === 1 ? a : b),
            end = at(sign === 1 ? b : a)
          if (!qa.arena.line(start, end))
            throw Error('Sentry route obstructed between ' + a + ' and ' + b)
          p.copy(start)
          g.yaw = Math.atan2(start.x - end.x, start.z - end.z)
          key(true)
          for (let i = 0; i < 360 && Math.hypot(end.x - p.x, end.z - p.z) > 0.1; i++)
            qa.movePlayer(1 / 60)
          key(false)
          if (p.distanceTo(end) > 0.2 || !g.grounded) throw Error('Walk stopped at ' + p.toArray())
          walks++
        }
      }
      const part = qa.state.scene.getObjectByName(arcade.id).getObjectByName('Drowned arcade')
      part.updateWorldMatrix(true, false)
      const geo = part.geometry
      return {
        pos: Array.from(geo.attributes.position.array),
        index: Array.from(geo.index.array),
        matrix: part.matrixWorld.toArray(),
        walks,
      }
    }, arcade)
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geom.setIndex(index)
    const mesh = new T.Mesh(geom),
      ray = new T.Raycaster()
    mesh.matrixWorld.fromArray(matrix)
    const rotation = new T.Matrix4().makeRotationY((arcade.turn * Math.PI) / 2)
    const centre = new T.Vector3(arcade.x, arcade.y, arcade.z)
    let samples = 0
    // On each face, a ray aimed just inside the masonry has to hit the
    // near skin first, including grazing views across the raised keystone.
    for (const sign of [1, -1])
      for (const s of [-0.62, 0, 0.62]) {
        const dir = new T.Vector3(-sign, 0, s).transformDirection(rotation)
        function probe(u, h) {
          const p = new T.Vector3(sign * 1.02, h + 4.15, 9 - u).applyMatrix4(rotation).add(centre)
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
