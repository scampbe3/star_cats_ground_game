// Sweep the stairs from both sides and both ends, using real gameplay
// controls. The character origin is the boot support, independent of camera
// easing and the visual ankle offset. Validate that support on every tick.
require('./test.cjs')(
  async (page) => {
    const { runs, faults, wet, images } = await page.evaluate((preview) => {
      const canvas = document.getElementById('game')
      canvas.requestPointerLock = () => {}
      const sounds = []
      qa.audio.start = () => {}
      qa.audio.play = (name) => sounds.push([name, qa.state.g.time])
      const key = (code, on = true) =>
        window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
      const tap = (code) => {
        key(code)
        key(code, false)
      }
      const { player, eq } = qa.state,
        p = player.root.position
      const abs = Math.abs,
        PI = Math.PI,
        round = (x) => +x.toFixed(4)
      const runs = [],
        faults = [],
        wet = [],
        images = []
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const { x: wx, z: wz, h: roof } = qa.boxes.find((b) => b.hall && b.bridge && b.x < 0)
      const floor = roof - 3.92
      const tracks = [
        // name, position, yaw, expected flat-run destination height if applicable
        ['upper up', 68.5, -19.62, 12.2, 0, 16.12],
        ['upper down', 68.5, -29.23, 16.12, PI, 12.2],
        ['west up', wx, wz + 13.08, floor, 0, roof],
        ['west down', wx, wz + 3.4, roof, PI, floor],
        ['left wall', 71.28, -11.18, 8, -PI / 2],
        ['right wall', 76.72, -11.18, 8, PI / 2],
        ['shallow side', 71.02, -21.87, 12.2, PI / 2],
        ['diagonal', 70.98, -19.35, 12.2, PI / 4],
        ['tread takeoff', 68.5, -24.12, 14.16, 0],
        ['top lip', wx, wz + 5.48, roof - 0.56, 0],
        ['pier up', -42.43, 59, -3.12, -PI / 2, 0.24],
        ['pier down', 29.46, 59, 0.24, -PI / 2, -3.12],
        ['north buttress', -36.41, 55.39, -4.5, PI],
        ['south buttress', 33.11, 62.73, -4.5, 0],
        ['low riser', 38.59, 54.37, -4.5, PI + 0.12],
      ]
      // Jump time and dash time in seconds. The second jump is optional.
      const moves = [
        ['walk'],
        ['sprint'],
        ['jump', 0.06],
        ['late', 0.49],
        ['dash', null, 0.11],
        ['rise', 0.03, 0.12],
        ['apex', 0.16, 0.54],
        ['fall', 0.12, 0.71],
        ['boost', 0.05, 0.68, 0.39],
      ]
      function reset(x, z, y, yaw) {
        qa.start(true)
        p.set(x, y, z)
        const { g } = qa.state
        g.yaw = yaw
        sounds.length = 0
        return g
      }
      function stairs(hz) {
        const dt = 1 / hz,
          summary = { hz, trips: 0, frames: 0, airDashes: 0, maxWalkLift: 0 }
        for (const [track, x, z, y, yaw, goal] of tracks) {
          for (const [mode, jump, dash, boost] of moves) {
            const g = reset(x, z, y, yaw)
            const plain = mode === 'walk' || mode === 'sprint'
            const seconds = plain && goal != null ? 2.65 : 1.52
            key('KeyW')
            if (mode === 'sprint' || mode === 'rise' || mode === 'fall') key('ShiftLeft')
            let prev = p.clone(),
              view = p.y,
              issue = false
            function failure(why, i, b) {
              if (!issue)
                faults.push({
                  track,
                  mode,
                  hz,
                  why,
                  i,
                  prev: prev.toArray().map(round),
                  p: p.toArray().map(round),
                  step: b?.id,
                  h: b?.h,
                })
              issue = true
            }
            for (let i = 0; i < Math.ceil(seconds * hz); i++) {
              if (
                (jump != null && i === Math.round(jump * hz)) ||
                (boost != null && i === Math.round(boost * hz))
              )
                tap('Space')
              if (dash != null && i === Math.round(dash * hz)) {
                tap('KeyF')
                if (!g.grounded && g.dash > 0) summary.airDashes++
              }
              qa.movePlayer(dt)
              for (const b of qa.nearby(p)) {
                if (!(b.step || b.bridge) || b.base >= p.y + 1.9 || b.h <= p.y + 0.006) continue
                if (abs(p.x - b.x) < b.w / 2 - 0.001 && abs(p.z - b.z) < b.d / 2 - 0.001)
                  failure('entered solid', i, b)
              }
              if (p.y < qa.ground(p.x, p.z) - 0.008) failure('below terrain', i)
              if (plain && goal != null && mode === 'walk') {
                const lift = abs(p.y + g.stepView - view)
                summary.maxWalkLift = Math.max(summary.maxWalkLift, round(lift))
                if (lift > 0.175) failure('vertical pop ' + round(lift), i)
              }
              view = p.y + (g.stepView || 0)
              prev.copy(p)
              summary.frames++
              // Stop on each short landing before the edge or the downhill slope.
              if (plain && track === 'west down' && p.z > wz + 13.55) break
              if (
                plain &&
                track.startsWith('upper') &&
                (track === 'upper up' ? p.z < -30 : p.z > -19)
              )
                break
              if (mode === 'sprint' && goal != null && i > hz * 1.51) break
            }
            if (plain && goal != null && (!g.grounded || abs(p.y - goal) > 0.009))
              failure('missed landing ' + goal, -1)
            summary.trips++
          }
        }
        check(summary.airDashes >= 20, 'air dashes not exercised')
        runs.push(summary)
      }
      function capture() {
        const { cam, renderer, scene } = qa.state
        renderer.render(scene, cam)
        const c = document.createElement('canvas')
        c.width = 624
        c.height = 390
        c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height)
        images.push(c.toDataURL('image/jpeg', 0.83))
      }
      function grenade(hz, label, x, z, y, pitch, expectWet, deckBounces = 0, level = -4.15) {
        const g = reset(x, z, y, deckBounces ? PI / 2 : PI)
        g.pitch = pitch
        const step = () => qa.movePlayer(1 / hz)
        for (const type of ['mousedown', 'mouseup'])
          canvas.dispatchEvent(new MouseEvent(type, { button: 2, bubbles: true }))
        const bomb = eq.grenades[0]
        check(bomb?.held, 'missing right-click grenade')
        for (let i = 0; i < hz / 2; i++) step()
        check(!bomb.held && !!bomb.impact, 'failed release or forecast')
        const prediction = bomb.impact.clone(),
          duration = bomb.timeLeft
        const show = preview && label === 'bridge' && hz === 60
        let frames = 0,
          contact = null
        while (eq.grenades.length && frames < 3 * hz) {
          if (show && frames === Math.floor(duration * hz) - 2) capture()
          step()
          frames++
          if (bomb.water && eq.grenades.length) {
            contact ??= bomb.root.position.clone()
            const alert = eq.danger(contact)
            check(
              bomb.rest && !bomb.velocity.lengthSq() && contact.equals(bomb.root.position),
              label + ' moved after splash',
            )
            check(
              alert?.point.equals(contact) &&
                alert.time === bomb.fuse &&
                bomb.fuse > 0 &&
                bomb.fuse <= 0.06,
              label + ' water countdown',
            )
          }
        }
        const point = bomb.root.position
        const times = (event) => sounds.filter(([name]) => event === name).map((a) => a[1])
        const blast = times('blast'),
          bounce = times('bounce'),
          splash = times('splash')
        check(
          blast.length === 1 && !bomb.root.parent && !eq.grenades.length,
          label + ' did not detonate exactly once',
        )
        if (expectWet) {
          check(
            bomb.bounces === deckBounces &&
              bounce.length === deckBounces &&
              contact?.equals(point) &&
              bomb.fuse === 0,
            label + ' bounced or drifted in water',
          )
          if (deckBounces)
            check(blast[0] - bounce[0] < 0.95, 'water failed to shorten the running fuse')
          check(
            splash.some((t) => abs(blast[0] - t - 0.06) <= 1 / hz + 0.001),
            label + ' missed splash delay',
          )
          check(
            abs(point.y - ((level ?? qa.waterAt(point.x, point.z)) + 0.083)) < 0.001,
            label + ' missed waterline',
          )
        } else {
          check(
            !bomb.water &&
              bomb.bounces === 2 &&
              bounce.length === 2 &&
              abs(blast[0] - bounce[0] - 1) < 0.002,
            'dry deck lost second bounce or one-second fuse',
          )
        }
        check(
          prediction.distanceTo(point) < 0.001 && abs(frames / hz - duration) <= 1 / hz + 0.001,
          label + ' forecast error',
        )
        wet.push({
          hz,
          label,
          point: point.toArray().map(round),
          bounces: bomb.bounces,
          detonation: round(blast[0]),
        })
        if (show) {
          capture()
          for (let i = 0; i < 9; i++) qa.update(1 / hz)
          capture()
        }
      }
      for (const hz of [30, 60, 120]) {
        grenade(hz, 'bridge', 0, 59, 0.24, -0.44, true)
        grenade(hz, 'pool', -66, -15, qa.ground(-66, -15), -0.57, true, 0, 2.65)
        grenade(hz, 'spring', 8, -122, qa.ground(8, -122), -0.63, true, 0, 39.75)
        grenade(hz, 'plunge', 8, -114, qa.ground(8, -114), -0.57, true, 0, 7.6)
        grenade(hz, 'river', 6, -98, qa.ground(6, -98), -0.58, true, 0, null)
        grenade(hz, 'shallows', -4, 50, -4.5, -0.51, true)
        grenade(hz, 'deck', 43, 36, -3.12, -0.63, false)
        grenade(hz, 'rebound', 43.8, 54.8, -3.12, -0.63, true, 1)
        grenade(hz, 'double rebound', 45.7, 54.8, -3.12, -0.63, true, 2)
        stairs(hz)
      }
      return { runs, faults, wet, images }
    }, !!process.env.IMPACT_PREVIEW)
    console.table(runs)
    console.log(JSON.stringify(wet))
    for (const jpg of images) console.log(jpg)
    if (faults.length)
      throw Error(faults.length + ' stair failures ' + JSON.stringify(faults.slice(0, 16)))
  },
  'index',
  {},
  1817,
)
