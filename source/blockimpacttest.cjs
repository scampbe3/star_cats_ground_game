// Drive real pulses and grenade releases through both sides of the
// 20% roll. Only the return decision is forced during the intercept.
require('./test.cjs')(
  async (page) => {
    const errors = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    const report = await page.evaluate(() => {
      game.requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const report = []
      const toggle = () => {
        for (const type of ['mousedown', 'mouseup'])
          game.dispatchEvent(new MouseEvent(type, { button: 1, bubbles: true }))
      }
      const original = Math.random
      const cases = ['return', 'miss', 'off', 'cover', 'settled', -60, 60, -61, 61, 90, 180]
      for (const hz of [30, 60, 120])
        for (const weapon of ['pulse', 'grenade'])
          for (const mode of cases) {
            const grenade = weapon === 'grenade'
            if (!grenade && mode === 'settled') continue
            const turning = typeof mode === 'number'
            const inArc = !turning || Math.abs(mode) <= 60
            qa.start()
            const { g, eq, foes, player, shots, renderer, cam, scene } = qa.state,
              e = foes[0],
              p = player.root.position
            const check = (ok, msg) => {
              if (!ok) throw Error([weapon, hz, mode, msg, g.hp, g.stamina, e.life].join(' '))
            }
            window.dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }))
            e.root.position.set(0, 0, 0)
            const active = mode !== 'off',
              aimed = mode !== 'miss'
            const shouldCatch = active && inArc && mode !== 'settled'
            // Turn into or out of the guard after release. Only Rose's facing
            // at impact should count.
            if (turning) g.yaw = inArc ? Math.PI : 0
            if (active) toggle()
            if (grenade) {
              const sol = eq.aimGrenade(e, p)
              check(eq.throwEnemy(e, sol), 'No throw')
              e.root.rotation.y = sol.yaw
            } else {
              e.root.rotation.y = 0
              qa.bolt(e)
            }
            const incoming = grenade ? eq.grenades : shots,
              shot = incoming[0],
              dt = 1 / hz
            const mat = shot.a?.material,
              tint = mat?.uniforms.tint.value.clone()
            if (turning && !grenade) {
              // Remove the rifle spread for exact horizontal boundary angles.
              shot.a.position.set(p.x, p.y + 2.55, p.z - 7)
              shot.dir.set(0, -0.2, 1).normalize()
            }
            let reflected = false,
              didSettle = false
            try {
              for (let i = 0; i < 4 * hz && incoming.length; i++) {
                Math.random = () => (aimed ? 0.199999 : 0.2)
                if (turning && (grenade ? didSettle : i === 2)) g.yaw = (mode * Math.PI) / 180
                qa.movePlayer(dt)
                if (grenade && !shot.held && !shot.reflected && !didSettle) {
                  // Set the released grenade on an incoming trajectory, or let
                  // it settle just outside the reach of the sword.
                  if (mode === 'cover') {
                    // The return travels into the side of a crate inside blast range.
                    p.set(30, 2.4, -9)
                    g.floor = 2.4
                    e.root.position.set(30, 2.4, -16.8)
                  }
                  shot.root.position.copy(p)
                  shot.root.position.z -= 1.65
                  shot.root.position.y += mode === 'settled' ? 0.16 : 1.15
                  shot.velocity.set(0, 0, 14)
                  shot.fuse = 0.19
                  if (mode === 'settled') shot.rest = true
                  didSettle = true
                }
                qa.updateShots(dt)
                Math.random = original
                if (shot.reflected && !reflected) {
                  reflected = true
                  check(shouldCatch && e.life === 90 && g.blockFlash > 0, 'Wrong intercept')
                  check(
                    (grenade ? shot.reflected.aimed : shot.aimed) === aimed,
                    'Incorrect probability threshold',
                  )
                  check(
                    grenade ? !shot.hostile && shot.owner === player : shot.dir.z < 0,
                    'No visible return',
                  )
                  if (!grenade) {
                    check(
                      shot.a.material === mat && mat.uniforms.tint.value.equals(tint),
                      'Reflected laser changed color',
                    )
                    check(
                      shot.a.scale.z <= shot.speed * dt + 1e-6,
                      'Old laser tail survived reflection',
                    )
                  }
                  if (!grenade && mode === 'return') e.root.position.x += 0.7
                  if (mode === 'cover') e.root.position.set(30, 2.4, -16.8)
                  if (hz === 60 && mode === 'return') renderer.render(scene, cam)
                }
              }
            } finally {
              Math.random = original
            }
            check(!incoming.length, 'Did not resolve')
            check(reflected === shouldCatch, 'Missed or duplicate return')
            if (active) {
              check(
                !shouldCatch || (grenade && mode === 'cover') ? g.hp < 100 : g.hp === 100,
                'Wrong damage while guarding',
              )
              check(
                Math.abs(g.stamina - ((shouldCatch ? 95 : 100) - 15 * g.time)) < 0.00001,
                'Charge only a projectile contact',
              )
              check(
                mode === 'return' || (turning && inArc) ? e.life < 90 : e.life === 90,
                'Wrong sender damage',
              )
              if (!inArc) check(g.block && g.blockFlash === 0, 'Bad guard state on a flank hit')
            } else check(g.hp < 100 && g.stamina === 100, 'Unguarded impact')
            report.push({ weapon, hz, mode, hp: g.hp, sender: e.life })
          }
      return report
    })
    if (errors.length) throw Error(errors.join('\n'))
    console.table(report)
  },
  'index',
  {},
  144,
)
