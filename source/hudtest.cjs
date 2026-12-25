// Exercise live camera hit-testing and the canvas as a pair. In particular,
// a lost target fades independently of the lock, using its last visible HP.
require('./test.cjs')(
  async (page) => {
    const result = await page.evaluate(() => {
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      game.requestPointerLock = qa.audio.start = qa.audio.play = window.requestAnimationFrame = () => {}
      const c = document.getElementById('hud').getContext('2d')
      const labels = new Map(),
        bars = []
      const fill = c.fillRect.bind(c),
        text = c.fillText.bind(c)
      c.fillText = (s, x, y) => {
        labels.set(s, c.getTransform().transformPoint({ x, y }))
        text(s, x, y)
      }
      c.fillRect = (x, y, w, h) => {
        const p = c.getTransform().transformPoint({ x, y })
        bars.push({ x: p.x, y: p.y, w, h, color: c.fillStyle, alpha: c.globalAlpha, top: c.getTransform().f })
        fill(x, y, w, h)
      }
      const step = () => {
        labels.clear()
        bars.length = 0
        qa.frame(performance.now())
        return bars.find((b) => b.h === 12 && b.color === '#405369')
      }
      const { player, eq } = qa.state,
        p = player.root.position
      function aimAt(e) {
        const chest = e.skin.skeleton.getBoneByName('chest').getWorldPosition(p.clone())
        const dx = chest.x - p.x,
          dz = chest.z - p.z,
          d = Math.hypot(dx, dz)
        qa.state.g.yaw = Math.atan2(-dx, -dz) + Math.asin(0.825 / d)
        qa.state.g.pitch = Math.atan2(chest.y - p.y - 1.776, Math.sqrt(d * d - 0.825 * 0.825))
        return chest
      }
      function start(boss = false) {
        qa.start(false, boss ? 2 : 0)
        const { g, foes, company } = qa.state
        company.update = () => {}
        p.set(0, 0, 14)
        g.banner = 0
        g.yaw = 0
        g.pitch = -0.04
        for (const [i, e] of foes.entries()) {
          e.root.position.set(i ? 5 : 0.825, 0, i ? 28 : 2)
          e.pose({})
          e.root.updateMatrixWorld(true)
          e.clear = true
        }
        return { g, e: foes[0], other: foes[1] }
      }
      let width
      const targets = new Set()
      function verify(g, actor, name, ally = false) {
        const track = step()
        check(g.sighted === actor && labels.has(name), 'missing ' + name)
        check(track && track.w > 400 && (!width || track.w === width), 'inconsistent target bar')
        width = track.w
        check(
          Math.abs(track.x + (track.w * c.getTransform().a) / 2 - innerWidth / 2) < 15 && track.top === 0,
          'not at top center',
        )
        check(track.alpha === 1, 'new target not fully visible')
        const fraction = (ally ? actor.hp : actor.life) / actor.max
        check(
          bars.some(
            (b) =>
              b.h === 12 &&
              b.x === track.x &&
              b.y === track.y &&
              b.color === (ally ? '#59c7ff' : '#ff5059') &&
              Math.abs(b.w - width * fraction) < 0.01,
          ),
          'wrong fill ' + name,
        )
        targets.add(name)
      }
      const { g, e, other } = start()
      verify(g, e, 'JACKAL')
      check(labels.get('GRENADE').y < labels.get('LASER SHOTGUN').y, 'weapon order')
      for (let n = 1; n <= g.capacity; n++) {
        g.ammo = n
        step()
        const ticks = bars.filter((b) => b.w === 8.1 && b.h === 4.65)
        check(
          ticks.length === n && ticks.every((t) => t.color === '#86f5ff'),
          'reticle ticks at ' + n + ' shells',
        )
      }
      for (const [slot, duration] of [3, 10].entries()) {
        g.secondary = slot
        g.cooldowns[slot] = duration / 2
        step()
        const expected = 52 * (1 - g.cooldowns[slot] / duration)
        check(
          bars.some((b) => b.h === 2 && b.color === '#ffc463' && Math.abs(b.w - expected) < 0.01),
          'cooldown bar for slot ' + slot,
        )
        g.cooldowns[slot] = 0
      }
      g.secondary = 0
      e.life = 45
      for (const [hp, color] of [
        [100, '#59c7ff'],
        [50, '#ffcf52'],
        [25, '#ff5059'],
      ]) {
        g.hp = hp
        g.hurtCd = 1
        verify(g, e, 'JACKAL')
        check(
          bars.some((b) => b.h === 15 && b.color === color),
          'health color ' + hp,
        )
        check(!bars.some((b) => b.h === 3 && b.w <= 46 && b.y < innerHeight * 0.75), 'floating health')
      }
      other.root.position.set(0.825, 0, 7)
      check(step() && g.sighted === other, 'nearer actor ignored')
      other.root.position.set(5, 0, 28)
      e.root.position.set(4.65, 0, 4.1)
      g.lock = e
      const chest = aimAt(e)
      other.life = 7
      g.time += 0.71
      const fading = step()
      check(!g.sighted && g.lock === e && !qa.clearLine(qa.state.cam.position, chest), 'wall revealed target')
      check(
        fading && Math.abs(fading.alpha - 0.5) < 0.05 && labels.has('90 / 90'),
        'expected last visible HP at half opacity',
      )
      g.yaw = 0
      g.pitch = -0.221
      g.lock = null
      check(eq.deploy(), 'turret fixture')
      for (let i = 0; i < 40; i++) qa.movePlayer(1 / 60)
      eq.turret.root.position.set(0.825, 0, 9)
      eq.turret.hp = 85
      verify(g, eq.turret, 'AUTO TURRET', true)
      const boss = start(true)
      boss.e.life = 750
      verify(boss.g, boss.e, 'VEX')
      boss.g.yaw = Math.PI
      boss.g.time += 1.3
      check(step()?.alpha < 0.15 && !boss.g.sighted, 'boss bar did not fade')
      boss.g.time += 0.21
      check(!step() && !boss.g.targetDisplay, 'permanent boss bar')
      qa.start()
      for (let i = 1; i < 5; i++) qa.wave()
      const squad = qa.state
      squad.company.update = () => {}
      for (const enemy of squad.foes) enemy.root.position.set(5, 0, 28)
      for (const enemy of squad.foes) {
        enemy.root.position.set(0.825, 0, 2)
        aimAt(enemy)
        verify(
          squad.g,
          enemy,
          enemy.drone ? 'DRONE' : enemy.brute ? 'BRUTE' : enemy.reserve?.toUpperCase() || 'JACKAL',
        )
        enemy.root.position.set(5, 0, 28)
      }
      check(targets.size === 8, 'missing combatant type')
      qa.start('raid')
      step()
      check(
        labels.has('OUTPOST') && Array.from(labels.keys()).some((t) => t.startsWith('DEFEAT ')),
        'raid objective',
      )
      return { width, targets: [...targets] }
    })
    console.log('Target HUD', result)
  },
  'index',
  { viewport: { width: 1300, height: 830 } },
  423,
)
