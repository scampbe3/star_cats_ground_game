// Hold enemies still so only distance and time since damage change.
require('./test.cjs')(
  async (page) => {
    console.log(
      await page.evaluate(() => {
        game.requestPointerLock = qa.audio.start = qa.audio.play = () => {}
        const report = []
        for (const hz of [30, 60, 120]) {
          qa.start()
          const { g, player, foes } = qa.state,
            p = player.root.position
          const step = (seconds) => {
            for (let n = 0; n < Math.round(seconds * hz); n++) qa.movePlayer(1 / hz)
          }
          const check = (hp, label, state = g) => {
            if (!(Math.abs(state.hp - hp) < 1e-6))
              throw Error(JSON.stringify({ hz, label, hp, actual: state.hp }))
          }
          // A single threat behind Rose counts even out of sight.
          for (const e of foes) e.root.position.copy(p).x += 42
          const enemy = foes.at(-1)
          enemy.root.position.copy(p).z += 32
          enemy.canSee = false
          const incoming = p.clone().set(0, 0, -1)
          qa.damagePlayer(40, incoming)
          step(4.1)
          check(60, 'Damage delay')
          qa.damagePlayer(10, incoming)
          step(4.1)
          check(50, 'Fresh damage resets delay')
          step(0.2)
          if (!(g.hp > 50 && g.hp < 50.1)) throw Error('Healing failed to resume slowly')
          const start = g.hp
          step(2)
          check(start + 1, 'Nearby')
          enemy.root.position.z += 0.2
          step(2)
          check(start + 14.5, 'Out of range')
          enemy.root.position.copy(p).x -= 6
          step(2)
          check(start + 15.5, 'Enemy returned')
          enemy.life = 0
          step(1)
          check(start + 22.25, 'Downed enemy')
          step(5)
          check(100, 'Health cap')
          g.hp = 30
          qa.wave()
          check(63, 'Wave bonus')
          const drone = qa.state.foes.find((e) => e.drone)
          for (const e of qa.state.foes) e.root.position.copy(p).x += 42
          drone.root.position.copy(p).y += 4
          step(2)
          check(64, 'Hovering drone')
          qa.start(false, 2)
          const duel = qa.state
          duel.foes[0].root.position.copy(p).z -= 30
          duel.g.hp = 80
          step(2)
          check(81, 'Vex at pistol range', duel.g)
          report.push({ hz, duelHP: duel.g.hp })
        }
        return report
      }),
    )
  },
  'index',
  {},
  314,
)
