// Test the live Vex controller through the same combat dispatch as Survival.
require('./test.cjs')(
  async (page) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    const result = await page.evaluate(() => {
      qa.audio.start = qa.audio.play = game.requestPointerLock = () => {}
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      const report = []
      const duel = (far = false) => {
        qa.start(false, 2)
        const { g, player, foes } = qa.state,
          e = foes[0]
        check(g.duel && g.waveCount === 1 && foes.length === 1 && e.vex && e.life === 1000, 'Duel setup')
        check(
          e.primary === 0 && e.gun.visible && e.offhand.visible && e.offMuzzle && e.max === 1000,
          'Dual swords',
        )
        const p = player.root.position
        if (far) p.copy(qa.arena.project(p.clone().set(-97, 22, -57)))
        return { g, e, p, s: e.vexState }
      }
      for (const hz of [30, 60, 120]) {
        const tick = () => qa.update(1 / hz)
        const { g, e, p, s } = duel(),
          modes = new Set(),
          steps = new Set()
        const foot = e.root.position,
          initial = foot.clone()
        let dash = 0,
          leap = 0,
          approaching = true
        for (let i = 0; i < 12 * hz && !qa.state.player.death; i++) {
          tick()
          modes.add(s.mode)
          if (s.mode === 'combo') steps.add(s.step)
          if (s.mode === 'dash') {
            if (approaching) {
              initial.copy(foot)
              approaching = false
            }
            dash = Math.max(dash, foot.distanceTo(initial))
          }
          if (s.mode === 'plunge') leap = Math.max(leap, foot.y - qa.ground(foot.x, foot.z))
          for (const tip of [e.muzzle, e.offMuzzle]) {
            const pos = tip.getWorldPosition(p.clone())
            check(pos.distanceTo(foot) < 4.3, 'Detached weapon')
          }
          if (modes.has('roll') && steps.size === 4) break
        }
        check(
          dash > 7 &&
            leap > 1.7 &&
            steps.size === 4 &&
            modes.has('guard') &&
            modes.has('dodge') &&
            modes.has('roll') &&
            g.hp < 100,
          'Missing attack ' + JSON.stringify([hz, dash, leap, [...modes], [...steps]]),
        )
        const far = duel(true),
          seen = new Set(),
          shots = []
        for (let i = 0; i < 3 * hz && shots.length < 4; i++) {
          tick()
          for (const shot of qa.state.shots)
            if (!seen.has(shot)) {
              seen.add(shot)
              const origin = shot.a.position.clone().addScaledVector(shot.dir, -shot.speed / hz)
              const muzzle = shots.length % 2 ? e.offMuzzle : e.muzzle
              check(origin.distanceTo(muzzle.getWorldPosition(p.clone())) < 0.02, 'Wrong pistol fired')
              check(
                shot.damage === 8 && shot.sender === e && shot.a.material.uniforms.tint.value.y > 0.05,
                'Pistol bolt settings',
              )
              shots.push(shot)
            }
        }
        check(shots.length === 4 && e.pistol && e.primary === 1, 'Dual pistol volley')
        // These hits must land to exercise the damage-driven weapon switch.
        const strike = (n, blast = null) => {
          const random = Math.random
          Math.random = () => 0.5
          try {
            qa.damageEnemy(e, n, foot.clone().setY(foot.y + 1), false, 'primary', blast)
          } finally {
            Math.random = random
          }
        }
        for (let i = 0; i < 3; i++) {
          strike(20)
          tick()
        }
        check(!e.pistol && e.primary === 0 && far.s.mode === 'guard', 'Pistol hits did not draw blades')
        for (let i = 0; i < hz * 0.3 && !e.guarding; i++) tick()
        check(e.guarding, 'No guard')
        const hp = e.life
        strike(60)
        check(e.life === hp, 'Frontal block failed')
        strike(10, { origin: foot.clone(), radius: 3 })
        check(e.life === hp - 10, 'Guard incorrectly blocked blast')
        strike(210)
        check(!e.guarding && far.s.mode === 'stagger', 'No guard break')
        const avoid = duel()
        let switched = false
        for (let i = 0; i < 16 * hz; i++) {
          avoid.g.safe = 0.3
          tick()
          if (e.pistol) {
            switched = true
            break
          }
        }
        check(switched && avoid.g.hp === 100, 'No mixup after missed strikes')
        strike(e.life + 5)
        check(e.death && avoid.g.kills === 1, 'Pistol death')
        for (let i = 0; i < hz * 2 && qa.state.mode === 'play'; i++) tick()
        check(qa.state.mode === 'result' && avoid.g.wave === 1, 'Duel did not finish')
        document.getElementById('again').click()
        check(
          qa.state.g.duel &&
            qa.state.foes.length === 1 &&
            e.max === 1000 &&
            e.life === e.max &&
            e.primary === 0 &&
            !e.death,
          'Duel retry',
        )
        strike(e.life + 10)
        for (let i = 0; i < hz * 1.3; i++) tick()
        check(e.death && e.offMuzzle.getWorldPosition(p.clone()).distanceTo(foot) < 3, 'Sword death')
        const roofs = []
        // Both cottages, including the narrow terrace behind the raised tiles.
        for (const [x, y, z] of [
          [-78.62, 26.91, -68.82],
          [-99.9, 25.97, -48.3],
        ]) {
          const roof = duel()
          roof.p.set(x, y, z)
          roof.g.floor = y
          let takeoff = 0,
            land = 0,
            hit = 0
          for (let i = 0; i < 12 * hz && !hit; i++) {
            const hp = roof.g.hp
            tick()
            const mode = roof.s.mode,
              t = roof.g.time
            if (!takeoff && mode === 'vault') takeoff = t
            if (!land && takeoff && e.grounded && Math.abs(foot.y - y) < 0.12) land = t
            if (land && roof.g.hp < hp && ['combo', 'dash', 'plunge'].includes(mode)) hit = t
          }
          check(
            takeoff >= 3.19 && land - takeoff > 0.8 && land < 9 && hit,
            'Roof pursuit ' + [hz, x, takeoff, land, hit],
          )
          roof.p.set(-82, 22, -57)
          roof.g.floor = 22
          for (let i = 0; i < 6 * hz && (!e.grounded || foot.y > 23); i++) tick()
          check(e.grounded && foot.y < 23, 'Vex stranded on roof')
          roofs.push({ takeoff, land, hit })
        }
        const brief = duel()
        brief.p.set(-78.62, 26.91, -68.82)
        brief.g.floor = brief.p.y
        for (let i = 0; i < 6 * hz; i++) {
          if (i === hz * 3) {
            brief.p.set(-82, 22, -57)
            brief.g.floor = 22
          }
          tick()
          check(brief.s.mode !== 'vault', 'Vault triggered on a short visit')
        }
        // Let Vex move around Rose during a real close-range sword strike.
        for (const flank of [false, true]) {
          const { g, p, e, s } = duel(),
            q = e.root.position
          q.copy(p)
          q.z -= 1.45
          q.y = qa.ground(q.x, q.z)
          window.dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }))
          for (const type of ['mousedown', 'mouseup'])
            game.dispatchEvent(new MouseEvent(type, { button: 1, bubbles: true }))
          for (let i = 0; i < 3 * hz && g.hp === 100 && !g.blockFlash; i++) {
            g.yaw = Math.atan2(p.x - q.x, p.z - q.z) + (flank ? Math.PI / 2 : 0)
            tick()
          }
          check(g.block && s.mode === 'combo', 'Expected a guarded sword encounter')
          check(
            flank ? g.hp < 100 && !g.blockFlash : g.hp === 100 && g.blockFlash > 0,
            'Wrong side of Rose’s guard',
          )
        }
        report.push({ hz, dash, leap, steps: steps.size, volley: shots.length, roofs })
      }
      qa.start(true, 2)
      check(!qa.state.g.duel && !qa.state.foes.length, 'Explore duel leak')
      qa.start('raid')
      check(!qa.state.g.duel && qa.state.g.waveCount === 9, 'Raid must start outside the final duel')
      return report
    })
    console.log('Cliff houses duel', result)
    const url = new URL(page.url())
    url.searchParams.set('houses', 'classic')
    await page.goto(url.href)
    await page.waitForFunction(() => window.ok === true, undefined, { timeout: 30000 })
    const sizes = await page.evaluate(() => {
      qa.audio.start = qa.audio.play = game.requestPointerLock = () => {}
      qa.start(false, 2)
      const sizes = []
      for (let i = 0; i < qa.state.g.waveCount; i++) {
        if (i) qa.wave()
        const { foes } = qa.state
        if (foes.some((e) => e.vex || e.root.position.y < 20)) throw Error('Classic cottage spawn')
        sizes.push(foes.length)
      }
      return sizes.join(',')
    })
    if (sizes !== '3,5,7,8,9' || errors.length) throw Error(JSON.stringify({ sizes, errors }))
    console.log('Original cottage waves', sizes)
  },
  'index',
  {},
  144,
)
