// Compare the actual gait under katana cuts and a back sweep with a matched walking
// stride. Include a direction change, release, and crouched traversal.
require('./test.cjs')(
  async (page) => {
    console.log(
      await page.evaluate(() => {
        game.requestPointerLock = () => {}
        qa.audio.start = qa.audio.play = () => {}
        const key = (code, down) =>
          dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
        function click() {
          for (const type of ['mousedown', 'mouseup'])
            game.dispatchEvent(new MouseEvent(type, { button: 0, bubbles: true }))
        }
        const { player } = qa.state,
          p = player.root.position
        const joints = ['hips', 'shinR', 'shinL', 'footR', 'footL'].map((n) =>
          player.rig.getObjectByName(n),
        )
        const position = (node) => node.getWorldPosition(p.clone())
        const report = []
        for (const hz of [30, 60, 120]) {
          let maximum = 0,
            samples = 0
          function run(input, attacks, changeAt = input[1] ? 0.21 : 0.47) {
            qa.start(true)
            const { g } = qa.state
            p.set(0, 0, 3)
            game.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, bubbles: true }))
            for (const k of input[0]) key('Key' + k, true)
            const frames = []
            let steps = 0
            qa.audio.play = (name) => {
              if (name === 'step') steps++
            }
            for (
              let i = -Math.round(0.4 * hz);
              i < Math.round((attacks === 3 ? 1.68 : 1.06) * hz);
              i++
            ) {
              if (!i) for (let j = 0; j < attacks; j++) click()
              if (input.length > 1 && i === Math.round(changeAt * hz)) {
                for (const k of input[0]) key('Key' + k, false)
                for (const k of input[1]) key('Key' + k, true)
              }
              qa.movePlayer(1 / hz)
              if (i >= 0)
                frames.push({
                  steps,
                  kind: g.slash?.kind,
                  phase: g.phase,
                  tip: position(player.muzzle),
                  hip: joints[0].quaternion.clone(),
                  feet: [p.clone(), ...joints.map(position)],
                })
            }
            for (const k of input.at(-1)) key('Key' + k, false)
            if (g.shots !== attacks) throw Error('Wrong attack count at ' + hz + ' Hz')
            return frames
          }
          for (const input of [
            ['W'],
            ['A'],
            ['D'],
            ['WD'],
            ['CW'],
            ['W', 'A'],
            ['D', ''],
            ['S'],
            ['SA'],
            ['SD'],
            ['CS'],
            ['S', 'A'],
            ['S', 'W'],
            ['SD', ''],
          ]) {
            const sweep = input[0].includes('S')
            const control = run(input, 0),
              cuts = run(input, sweep ? 1 : 2)
            const tipTravel = sweep ? { sweep: 0 } : { light: 0, medium: 0 }
            if (!control.at(-1).steps) throw Error('Missing reference footfalls ' + input)
            for (let i = 0; i < cuts.length; i++) {
              const a = control[i],
                b = cuts[i]
              if (a.steps !== b.steps)
                throw Error('Step sound changed ' + JSON.stringify({ hz, input, i }))
              const diff = Math.max(
                Math.abs(a.phase - b.phase),
                a.hip.angleTo(b.hip),
                ...a.feet.map((pt, k) => pt.distanceTo(b.feet[k])),
              )
              if (!(diff < 1e-6))
                throw Error(
                  'Stride changed ' + JSON.stringify({ hz, input, i, kind: b.kind, diff }),
                )
              if (b.kind) tipTravel[b.kind] = Math.max(tipTravel[b.kind], a.tip.distanceTo(b.tip))
              maximum = Math.max(maximum, diff)
              samples++
            }
            if (!Object.values(tipTravel).every((v) => v > 1))
              throw Error('Lost upper-body cut ' + input)
          }
          const finish = run(['D'], 3)
          if (!finish.some((f) => f.kind === 'heavy') || finish.at(-1).feet[0].z > 1.9)
            throw Error('Lost heavy step')
          const still = run([''], 2)
          if (Math.abs(still.at(-1).feet[0].z - 1.62) > 0.01)
            throw Error('Lost stationary cut travel')
          for (const at of [0.22, 0.53]) {
            const entry = run(['', 'D'], 2, at),
              t = Math.round(at * hz)
            if (entry[t].hip.angleTo(entry[t - 1].hip) * hz > 14)
              throw Error('Hip snap on first step')
            if (entry.at(-1).feet[0].x < 1) throw Error('Could not start moving during cut')
          }
          report.push({ hz, samples, maximum })
        }
        return report
      }),
    )
  },
  'index',
  {},
  314,
)
