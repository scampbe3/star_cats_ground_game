// Exercise the real guard, launch, swept collision and blast in a private build.
const { chromium } = require('playwright-core')
const bundle = require('esbuild').buildSync({
  entryPoints: ['game.js'],
  bundle: true,
  write: false,
  define: { TEST: 'true' },
}).outputFiles[0].text
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    await page.route('**/*', (route) => {
      const file = new URL(route.request().url()).pathname.slice(1)
      if (file === 'bundle.js') return route.fulfill({ body: bundle, contentType: 'application/javascript' })
      if (file === 'index.html' || /^[a-z-]+\.glb$/.test(file)) return route.fulfill({ path: file })
      return route.abort()
    })
    await page.addInitScript(() => {
      let n = 762
      Math.random = () => {
        n = (n * 16807) % 2147483647
        return n / 2147483647
      }
      window.requestAnimationFrame = () => 0
    })
    await page.goto('http://qa.local/index.html')
    await page.waitForFunction(() => window.ok === true, null, { polling: 150 })
    const report = await page.evaluate(() => {
      game.requestPointerLock = qa.audio.start = () => {}
      const sounds = [],
        rows = []
      qa.audio.play = (id) => sounds.push(id)
      for (const hz of [30, 60, 144])
        for (const unit of ['Jackal', 'Brute', 'Grudge'])
          for (const mode of ['moving', 'cover', 'lost', 'ordinary']) {
            const dt = 1 / hz
            const check = (ok, msg) => {
              if (!ok) throw Error([unit, mode, hz, msg].join(' '))
            }
            qa.start()
            while (qa.state.g.wave < { Jackal: 1, Brute: 2, Grudge: 4 }[unit]) qa.wave()
            const { g, eq, foes, player } = qa.state,
              p = player.root.position
            const e =
              unit === 'Jackal'
                ? foes[0]
                : foes.find((a) => (unit === 'Brute' ? a.brute : a.reserve === unit))
            for (const a of foes) if (a !== e) a.life = 0
            const hp = e.life,
              bot = e.root.position
            bot.set(0, 0, 0)
            p.set(0, 0, 14)
            const sol = eq.aimGrenade(e, p)
            check(sol && eq.throwEnemy(e, sol), 'launch')
            e.heading = e.root.rotation.y = sol.yaw
            const tick = () => {
              g.time += dt
              eq.update(dt)
            }
            const shot = eq.grenades[0]
            for (let i = 0; i < hz / 2; i++) tick()
            check(!shot.held && shot.rocket === (unit !== 'Jackal'), 'wrong projectile')
            if (mode === 'cover') {
              // A crate between the blade and the shooter must still stop the
              // projectile and allow self damage even after a perfect block.
              p.set(30, 2.4, -9.9)
              bot.set(30, 2.4, -16.8)
            }
            shot.root.position.copy(p)
            shot.root.position.z -= 0.68
            shot.root.position.y += 1.1
            shot.velocity.set(0, 0, 17)
            window.dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }))
            for (const type of ['mousedown', 'mouseup'])
              game.dispatchEvent(new MouseEvent(type, { button: 1, bubbles: true }))
            if (mode === 'ordinary') g.time += 0.2
            const save = Math.random
            sounds.length = 0
            try {
              Math.random = () => 0.2
              tick()
            } finally {
              Math.random = save
            }
            const timed = mode !== 'ordinary'
            check(shot.reflected?.aimed === timed && shot.reflected.perfect === timed, 'guard decision')
            check(sounds.includes('parry') === timed, 'guard feedback')
            const initial = shot.impact.clone()
            if (mode === 'lost') e.life = 0
            for (let i = 0; i < 3 * hz && eq.grenades.length; i++) {
              if (mode === 'moving' || mode === 'lost') {
                bot.x += dt * 4
                bot.z -= dt * 5.5
                e.crouch = Math.min(1, i * dt * 3)
              }
              tick()
            }
            check(
              !eq.grenades.length && sounds.filter((s) => s === 'blast').length === 1,
              'unresolved flight',
            )
            const point = shot.root.position
            if (mode === 'moving') {
              const center = bot.clone()
              center.y += 0.94 - 0.5 * e.crouch
              check(
                point.distanceTo(center) < 0.002 && point.distanceTo(initial) > 4.3,
                'missed moving shooter',
              )
              check(hp - e.life === (shot.rocket ? 42 : 55), 'blast damage')
            } else {
              check(e.life === (mode === 'lost' ? 0 : hp), 'unexpected sender damage')
              check(point.distanceTo(initial) < 0.002, 'forecast drift')
            }
            check(mode === 'cover' ? g.hp < 100 : g.hp === 100, 'player splash')
            rows.push({ hz, unit, mode })
          }
      return rows.length
    })
    if (errors.length) throw Error(errors.join('\n'))
    console.log(report, 'perfect and ordinary explosive return checks passed')
  } finally {
    await browser.close()
  }
})().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
