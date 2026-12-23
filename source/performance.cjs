// Local stress run. Excludes loading and shader warmup, tracks complete frames
// in the normal game loop, including the HUD, post hit effects and shadows.
const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--allow-file-access-from-files', '--enable-unsafe-swiftshader'],
  })
  try {
    const width = Number(process.argv[2]) || 1600,
      height = Math.round((width * 9) / 16)
    const page = await b.newPage({ viewport: { width, height } })
    page.on('pageerror', (e) => console.log('error', e.stack))
    page.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 500))
    })
    await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
    await page.waitForFunction(() => window.ok === true, null, { timeout: 15000 })
    console.log(
      await page.evaluate(async () => {
        const c = document.getElementById('game')
        c.requestPointerLock = () => {}
        qa.audio.start = qa.audio.play = () => {}
        qa.start()
        const { g, renderer } = qa.state
        g.wave = g.waveCount - 1
        qa.wave()
        const foe = qa.state.foes
        const gl = renderer.getContext(),
          ext = gl.getExtension('WEBGL_debug_renderer_info'),
          gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'GPU'
        const data = [],
          dts = []
        let t = performance.now(),
          last = 0
        await new Promise((resolve) => {
          function sample(now) {
            const s = (now - t) * 0.001
            g.hp = 100
            g.yaw = 0.84 * s
            if (s >= 3.6 && last > 0) {
              dts.push(now - last)
              const { triangles, calls } = renderer.info.render
              data.push([c.width, c.height, triangles, calls])
            }
            last = now
            if (s < 12.6) requestAnimationFrame(sample)
            else resolve()
          }
          requestAnimationFrame(sample)
        })
        dts.sort((a, b) => a - b)
        const stats = (a) => [
          Math.min(...a),
          Math.round(a.reduce((s, v) => s + v) / a.length),
          Math.max(...a),
        ]
        return {
          gpu,
          viewport: [innerWidth, innerHeight],
          samples: data.length,
          fps: Math.round((10000 * dts.length) / dts.reduce((a, b) => a + b)) / 10,
          times: [0.5, 0.95, 0.99].map((t) => +dts[Math.floor(t * dts.length)].toFixed(2)),
          drawnWidth: stats(data.map((a) => a[0])),
          submittedTris: stats(data.map((a) => a[2])),
          calls: stats(data.map((a) => a[3])),
          alive: foe.filter((e) => e.life > 0).length,
        }
      }),
    )
  } finally {
    await b.close()
  }
})()
