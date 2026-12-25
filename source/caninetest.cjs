// Fire actual combat pulses on level ground and at elevated targets.
require('./test.cjs')(
  async (page) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    const rows = await page.evaluate(() => {
      game.requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const rows = [],
        check = (pass, msg) => {
          if (!pass) throw Error(msg)
        }
      for (const raid of [false, 'raid']) {
        qa.start(raid)
        for (let wave = 1; wave <= qa.state.g.waveCount; wave++) {
          if (wave > 1) qa.wave()
          const { foes, g, shots, player } = qa.state,
            brutes = foes.filter((e) => e.brute)
          if (raid && g.duel) {
            check(wave === g.waveCount && foes.length === 1 && foes[0].vex, 'Expected Vex alone')
            continue
          }
          const ordinary = foes.find((e) => !e.loadout && !e.brute && !e.pistol && !e.drone)
          check(ordinary.life === 90 && ordinary.skin.name === 'Jackal', 'Jackal was not the standard unit')
          check(brutes.length === +(raid ? [3, 5].includes(wave) : ![1, 4].includes(wave)), 'Brute count')
          check(
            foes.every(
              (e) =>
                e.drone ||
                e.loadout ||
                (e.skin.material.emissiveMap &&
                  e.skin.material.onBeforeCompile.toString().includes('eyeMap')),
            ),
            'Missing eye map',
          )
          if (!brutes.length) continue
          const b = brutes[0]
          check(
            !b.pistol && b.life === 180 && b.rocketMuzzle.parent.parent.name === 'forearmL',
            'Missing Brute kit',
          )
          const p = player.root.position.clone()
          const prior = shots.length
          qa.bolt(ordinary, p)
          check(shots.length === prior + 1, 'Rifle shot count')
          const ref = shots.at(-1)
          for (const height of [0, 7, -6]) {
            const target = p.clone()
            target.y += height
            const start = shots.length
            qa.bolt(b, target)
            const volley = shots.slice(start)
            check(volley.length === 3, 'Not a trishot')
            const bore = b.muzzle.getWorldPosition(p.clone())
            const axis = volley.reduce((a, s) => a.add(s.dir), p.clone().set(0, 0, 0)).normalize()
            const right = p.clone().set(axis.z, 0, -axis.x).normalize(),
              up = axis.clone().cross(right)
            const xy = volley
              .map((s) => {
                check(
                  s.sender === b &&
                    s.speed === ref.speed &&
                    s.damage === ref.damage &&
                    s.a.material.uniforms.tint.value.equals(ref.a.material.uniforms.tint.value),
                  'Bolt tuning',
                )
                check(Math.abs(s.dir.length() - 1) < 1e-6, 'Unnormalized ray')
                const delta = s.a.position.clone().sub(bore)
                check(Math.abs(delta.length() - 0.061 * b.root.scale.x) < 1e-5, 'Volley origin')
                delta.addScaledVector(s.dir, 10)
                return [delta.dot(right), delta.dot(up)]
              })
              .sort((a, b) => b[1] - a[1])
            check(
              xy[0][1] > 0.13 &&
                Math.abs(xy[0][1] - xy[1][1]) < 1e-5 &&
                xy[0][0] * xy[1][0] < -0.05 &&
                Math.abs(xy[2][0]) < 1e-5 &&
                xy[2][1] < -0.29,
              'Inverted triangle at 10m',
            )
          }
          rows.push({ raid: !!raid, wave, brutes: brutes.length, speed: ref.speed, damage: ref.damage })
        }
      }
      qa.start()
      qa.wave()
      const { foes, shots, player, g } = qa.state,
        b = foes.find((e) => e.brute)
      b.root.position.set(0, 0, 7)
      b.root.rotation.y = 0
      b.pose({})
      window.dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }))
      for (const type of ['mousedown', 'mouseup'])
        game.dispatchEvent(new MouseEvent(type, { button: 1, bubbles: true }))
      const target = player.root.position.clone()
      target.y += 1
      qa.bolt(b, target)
      const volley = shots.slice()
      for (let i = 0; i < 60 && shots.length; i++) qa.updateShots(1 / 120)
      check(
        volley.every((s) => s.reflected) && g.stamina === 85 && g.hp === 100,
        'Three independent blade contacts',
      )
      return rows
    })
    if (errors.length) throw Error(errors.join('\n'))
    console.table(rows)
  },
  'index',
  {},
  144,
)
