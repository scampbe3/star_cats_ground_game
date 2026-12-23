// Check the active specialist unit in each terrain using a private bundle.
const fs = require('fs'),
  { chromium } = require('playwright-core'),
  esbuild = require('esbuild')
const bundle = esbuild.buildSync({
  entryPoints: ['game.js'],
  bundle: true,
  write: false,
  define: { TEST: 'true' },
}).outputFiles[0].text
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const page = await browser.newPage()
    let problems = []
    page.on('pageerror', (err) => {
      console.error(err.stack)
      problems.push(err.message)
    })
    await page.route('**/*', (route) => {
      const file = new URL(route.request().url()).pathname.slice(1)
      if (file === 'bundle.js') return route.fulfill({ body: bundle, contentType: 'application/javascript' })
      if (file === 'index.html' || /^[a-z-]+\.glb$/.test(file)) return route.fulfill({ path: file })
      return route.abort()
    })
    await page.addInitScript(() => {
      let n = 4834
      Math.random = () => {
        n = (n * 16807) % 2147483647
        return n / 2147483647
      }
      window.requestAnimationFrame = () => 0
    })
    await page.goto('http://qa.local/index.html')
    await page.waitForFunction(() => window.ok === true, null, { polling: 150 })
    const summary = await page.evaluate(() => {
      game.requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const records = []
      for (const drop of [0, 1, 3, 4, 5, 6, 7, 8]) {
        qa.start(false, drop)
        qa.state.g.wave = 4
        qa.wave()
        const { foes, g, player } = qa.state
        const enemies = foes.filter((e) => e.loadout)
        for (const e of foes) if (!e.loadout) e.life = 0
        const actors = enemies.map((e) => ({
          unit: e.loadout.name,
          drop,
          range: +player.root.position.distanceTo(e.root.position).toFixed(1),
          speed: 0,
          bursts: 0,
          crouch: 0,
          rounds: 0,
          secondary: 0,
          tasks: [],
        }))
        for (let i = 0; i < 30 * 20; i++) {
          g.hp = 100
          qa.update(1 / 30)
          enemies.forEach((e, j) => {
            const r = actors[j]
            if (!Number.isFinite(e.root.position.length() + e.heading + e.kick))
              throw Error('Invalid transform on ' + r.unit)
            if (e.shotAt === g.time) r.rounds++
            if (e.toss > 0) r.secondary = 1
            r.crouch += e.crouched ? 1 : 0
            r.speed = Math.max(r.speed, +e.walk.length().toFixed(2))
            if (e.sprinting && !r.sprint) r.bursts++
            r.sprint = e.sprinting
            if (r.tasks.at(-1) !== e.task) r.tasks.push(e.task)
          })
        }
        actors.forEach((r, j) => {
          r.tasks = r.tasks.join('-').slice(0, 68)
          r.last = +enemies[j].root.position.distanceTo(player.root.position).toFixed(1)
          delete r.sprint
        })
        records.push(...actors)
      }
      return records
    })
    console.table(summary)
    if (problems.length) throw Error(problems.join(','))
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
