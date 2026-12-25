// Drive the actual raid deployment, hand signal, muzzle, collision and HP
// paths. Use a clear lane for timing and the cottage apron for the pulse.
const fs = require('node:fs')
require('./test.cjs')(
  async (page) => {
    const { picture, report } = await page.evaluate(() => {
      const canvas = document.getElementById('game')
      canvas.requestPointerLock = () => {}
      qa.audio.start = () => {}
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const near = (a, b) => Math.abs(a - b) < 1e-5
      const report = { shots: [] }
      let cues = 0
      qa.audio.play = (name) => {
        if (name === 'command') cues++
      }
      function deploy() {
        qa.start('raid')
        const { g, player } = qa.state
        g.wave = 8
        player.root.position.set(-85, 22, -37)
        qa.wave(false, 3)
        const { foes } = qa.state
        const officers = foes.filter((e) => e.loadout?.name === 'Gallows')
        check(officers.length === 1 && !g.duel && g.raid, 'Expected one officer in rural dwellings 3')
        const officer = officers[0]
        check(
          officer.life === 150 && officer.max === 150 && officer.grounded && officer.command,
          'Invalid officer deployment',
        )
        check(
          !officer.grenades && officer.loadout.secondary.kind === 'commander',
          'Officer received a grenade',
        )
        report.spawn = officer.root.position.toArray()
        report.units = foes.map(
          (e) => e.loadout?.name || (e.drone ? 'Drone' : e.brute ? 'Brute' : e.pistol ? 'Pistol' : 'Jackal'),
        )
        return { ...qa.state, officer, others: foes.filter((e) => e !== officer) }
      }
      const place = (e, x, y, z, yaw = 0) => {
        e.root.position.set(x, y, z)
        e.heading = e.yaw = e.root.rotation.y = yaw
        e.pose({})
      }
      for (const hz of [30, 60, 120]) {
        const { g, player, others, officer: e, shots } = deploy()
        for (const a of others) a.life = 0
        player.root.position.set(0, 0.013, 8)
        place(e, 0, 0.013, 0)
        let begun, release, first, position, second, damage
        const rounds = new Set()
        for (let i = 0; i < 8 * hz; i++) {
          qa.update(1 / hz)
          check(!e.toss && !e.grenades, 'Gallows prepared a grenade')
          if (e.charge && !release) {
            begun ??= g.time
            check(e.light.visible, 'Charge warning was hidden')
          }
          const bolt = shots.find((s) => s.sender === e)
          if (bolt) rounds.add(bolt)
          if (bolt && !first) {
            release = g.time
            first = bolt
            position = bolt.a.position.clone()
            check(near(release - begun, 0.8), 'Wrong charge interval at ' + hz + ' Hz: ' + (release - begun))
            check(
              bolt.speed === 50 && bolt.damage === 16 && bolt.length === 2,
              'Incorrect live projectile stats',
            )
          } else if (position) {
            check(
              bolt === first && near(position.distanceTo(first.a.position) * hz, 50),
              'Projectile motion does not match its speed',
            )
            position = null
          }
          if (!damage && g.hp < 100) damage = 100 - g.hp
          if (bolt && bolt !== first) {
            second = g.time
            break
          }
        }
        check(damage === 16, 'Charged shot did not inflict 16 HP at ' + hz + ' Hz: ' + damage)
        check(
          rounds.size === 2 && second - release >= 2.2 - 1e-6,
          'Second shot bypassed cooldown or failed to fire',
        )
        report.shots.push({
          hz,
          charge: +(release - begun).toFixed(4),
          speed: first.speed,
          damage,
          gap: +(second - release).toFixed(4),
        })
      }

      const { g, player, others, officer: e, company, cam, renderer, scene } = deploy()
      const [wounded, healthy] = others.filter((a) => !a.drone)
      check(healthy, 'Need two ground allies for the pulse')
      const x = -96,
        z = -37.2,
        y = qa.ground(x, z)
      player.root.position.set(x, y, z + 8)
      // Keep the simulation clock running through the full cooldown while
      // the two surviving gunners are free to fight.
      g.safe = 20
      place(e, x, y, z)
      for (const a of others) {
        if (a !== wounded && a !== healthy) {
          a.life = 0
          a.root.visible = a.shadow.visible = false
          continue
        }
        const s = a === wounded ? -1 : 1
        place(a, x + s * 1.93, qa.ground(x + s * 1.93, z - 0.45), z - 0.45, -s * 0.19)
        a.grenades = 0
        a.cd = 99
        company.squad.hold(a, 20)
        a.shootFrom = 99
      }
      const hurt = (a, n) =>
        qa.damageEnemy(a, n, a.root.position.clone().setY(a.root.position.y + 1), false, 'primary')
      hurt(wounded, Math.min(wounded.max - 14, 50))
      const initial = wounded.life
      const step = (n = 1) => {
        for (let i = 0; i < n; i++) qa.update(1 / 60)
      }
      for (let i = 0; i < 120 && !Number.isFinite(e.pulseAt); i++) step()
      const at = e.pulseAt,
        ring = e.combatFx.pulse
      check(
        Number.isFinite(at) && at - e.signalAt >= 0.46 && at - e.signalAt < 0.48 && cues === 1,
        'Missing pulse or mistimed signal',
      )
      check(
        e.command.healing(wounded) && e.command.healing(healthy) && !e.command.healing(e),
        'Pulse recipient error',
      )
      check(
        others.filter((a) => !a.life).every((a) => !e.command.healing(a)),
        'Dead ally received buff',
      )
      check(near(e.command.healCooldown, 15) && near(e.command.healTime, 10), 'Incorrect pulse clocks')
      const center = ring.position.clone()
      step(19)
      check(
        ring.visible && ring.parent === scene && ring.material.uniforms.reach.value > 2,
        'Missing ground ring',
      )
      check(near(wounded.life, initial + 3.375 * (g.time - at)), 'Incorrect initial healing rate')
      // Photograph real gameplay poses and the projected effect from the front.
      player.root.visible = player.shadow.visible = false
      cam.position.set(x + 0.54, y + 2.48, z + 5.56)
      cam.lookAt(x, y + 0.92, z)
      cam.fov = 36
      cam.updateProjectionMatrix()
      qa.ships(g.time, center, 0)
      renderer.render(scene, cam)
      const picture = canvas.toDataURL('image/jpeg', 0.96).split(',')[1]
      player.root.visible = player.shadow.visible = true

      wounded.root.position.x += 13
      check(wounded.root.position.distanceTo(center) > 7, 'Failed to move recipient outside the pulse')
      hurt(wounded, 5)
      hurt(healthy, 12)
      hurt(e, e.life)
      check(e.life <= 0 && e.death, 'Commander survived a lethal hit')
      step(45)
      check(
        near(ring.material.uniforms.reach.value, 7) && ring.position.equals(center),
        'Pulse moved or ended early on caster death',
      )
      check(
        near(wounded.life, initial - 5 + 3.375 * (g.time - at)),
        'Damage, movement or caster death broke regeneration',
      )
      step(600 - 64)
      const recovered = wounded.life - initial + 5
      check(near(recovered, 33.75) && healthy.life === healthy.max, 'Wrong ten-second total or healing cap')
      check(
        !ring.visible && !e.command.healing(wounded) && near(e.command.healCooldown, 5),
        'Buff or visual expiry incorrect',
      )
      const finished = wounded.life
      step(300)
      check(
        near(wounded.life, finished) && near(e.command.healCooldown, 0) && cues === 1,
        'Lingering regeneration or wrong cooldown ' +
          [wounded.life, finished, e.command.healCooldown, cues, g.time - at],
      )
      report.pulse = {
        radius: ring.material.uniforms.reach.value,
        recovered: +recovered.toFixed(2),
        casterDead: e.life <= 0,
      }
      qa.menu()
      check(!ring.parent, 'Pulse leaked into the menu')
      return { picture, report }
    })
    fs.writeFileSync('gallows-field.jpg', Buffer.from(picture, 'base64'))
    console.log(JSON.stringify(report))
  },
  'index',
  { viewport: { width: 1920, height: 1080 } },
  8301,
  539,
)
