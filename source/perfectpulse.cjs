// Exercise the final projectile segment and its return with a deliberately
// losing random roll. Include all three barrels of Brute's trishot.
require('./test.cjs')(
  async (page) => {
    const n = await page.evaluate(() => {
      game.requestPointerLock = qa.audio.start = () => {}
      const sounds = []
      qa.audio.play = (name) => sounds.push(name)
      const original = Math.random
      let tests = 0
      for (const hz of [30, 60, 144])
        for (const type of ['Vex', 'Jackal', 'Brute', 'Vandal', 'Morrow', 'Grudge', 'Drone']) {
          for (const elapsed of [0.05, 0.15, 0.151]) {
            qa.start(false, type === 'Vex' ? 2 : 0)
            if (type !== 'Vex') {
              qa.state.g.wave = 4
              qa.wave()
            }
            const { g, foes, player, shots } = qa.state,
              p = player.root.position
            const sender = foes.find(
              (e) =>
                (e.reserve || (e.drone ? 'Drone' : e.brute ? 'Brute' : e.vex ? 'Vex' : 'Jackal')) === type,
            )
            const check = (ok, text) => {
              if (!ok) throw Error([type, hz, elapsed, text].join(' '))
            }
            check(sender, 'was not present')
            p.set(0, 0, 14)
            g.floor = 0
            g.yaw = 0
            g.safe = 0
            sender.root.position.set(0, sender.drone ? 1.4 : 0, 0)
            sender.heading = sender.root.rotation.y = 0
            if (sender.vex) {
              sender.setPrimary(1)
              sender.pistol = true
            }
            const life = sender.life
            qa.bolt(sender)
            const volley = shots.slice(),
              damage = volley.reduce((sum, a) => sum + a.damage, 0)
            check(volley.length === (sender.brute ? 3 : 1), 'bad projectile count')
            for (const shot of volley) {
              shot.a.position.copy(p)
              shot.a.position.y += 1.22
              shot.a.position.z -= 0.45
              shot.dir.set(0, 0, 1)
            }
            window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1' }))
            window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Digit1' }))
            for (const event of ['mousedown', 'mouseup'])
              game.dispatchEvent(new MouseEvent(event, { button: 1, bubbles: true }))
            sounds.length = 0
            const perfect = elapsed <= 0.15
            g.time += elapsed
            try {
              Math.random = () => 0.999
              qa.updateShots(1 / hz)
            } finally {
              Math.random = original
            }
            check(
              volley.every((s) => s.reflected && s.aimed === perfect && s.perfect === perfect),
              'bad reflection',
            )
            check(g.hp === 100 && g.stamina === 100 - 5 * volley.length, 'unexpected block cost')
            check(
              sounds.filter((k) => k === 'parry').length === Number(perfect) && !!g.perfectFlash === perfect,
              'bad feedback',
            )
            for (let j = 0; j < 3 * hz && shots.length; j++) {
              sender.root.position.x += 3 / hz
              qa.updateShots(1 / hz)
            }
            check(
              !shots.length && life - sender.life === (perfect ? damage : 0),
              'return damage ' + (life - sender.life) + ' expected ' + (perfect ? damage : 0),
            )
            tests++
          }
        }
      return tests
    })
    console.log('Perfect and held guard against laser fire', n, 'passed')
  },
  'index',
  {},
  456,
)
