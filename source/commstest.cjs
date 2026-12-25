// Run directly to test both dialogue channels. Add --game to exercise the current
// development bundle through a real Raid start, pause, map and restart.
const fs = require('node:fs')
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')

async function standalone() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setContent('<style>*{box-sizing:border-box}[hidden]{display:none!important}</style>')
    await page.addScriptTag({
      type: 'module',
      content: fs.readFileSync('comms.js', 'utf8') + '\nwindow.radio={showComment,updateComms}',
    })
    await page.waitForFunction(() => window.radio)
    await page.evaluate(() => {
      const ctx = new OfflineAudioContext(2, 44100, 44100)
      const fx = ctx.createGain()
      fx.connect(ctx.destination)
      window.sources = []
      window.bus = { ctx, fx }
      const create = ctx.createBufferSource.bind(ctx)
      ctx.createBufferSource = () => {
        const source = create()
        sources.push(source)
        return source
      }
      window.runState = { time: 0, hp: 100 }
      window.stepRadio = (time, mode = 'play') => {
        runState.time = time
        radio.updateComms(runState, mode, bus)
      }
      radio.showComment(runState, { channel: 'radio' })
      stepRadio(0.12)
    })
    const root = page.locator('#comms'),
      panel = root.locator(':scope > div:last-child')
    const portrait = root.locator('img')
    assert.equal(await root.count(), 1)
    assert.equal(await root.locator('span').innerText(), 'ROSE')
    assert.equal((await panel.boundingBox()).width, 0)
    assert.equal(await portrait.evaluate((img) => img.style.opacity), '0')
    await page.waitForFunction(() => window.sources[0]?.buffer?.duration > 0)
    assert.equal(await root.getAttribute('data-channel'), 'radio')
    const radioBorder = await panel.evaluate((el) => el.style.borderColor)
    assert.equal(await panel.locator('i').count(), 0)
    await portrait.evaluate((img) => img.decode())
    await page.evaluate(() => stepRadio(0.6))
    assert.equal(await portrait.evaluate((img) => img.naturalWidth), 1024)
    assert.equal(await root.evaluate((el) => getComputedStyle(el).pointerEvents), 'none')
    for (const [width, height] of [
      [1440, 900],
      [1920, 1080],
      [1024, 768],
      [800, 450],
      [568, 320],
      [390, 844],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => stepRadio(0.7))
      const img = await portrait.boundingBox(),
        caption = await panel.boundingBox()
      const gap = img.x - (caption.x + caption.width)
      assert(gap > 0 && img.x + img.width < width && img.x > width * 0.65, 'portrait alignment ' + width)
      assert(
        caption.x >= 0 && caption.y > height / 2 && caption.y + caption.height <= height,
        'caption bounds ' + width,
      )
      const hud = Math.max(0.76, Math.min(1.75, height / 830, width / 1300))
      const inset = Math.round(Math.min(32, (width / hud) * 0.033, (height / hud) * 0.038)) * hud
      assert(
        caption.x > inset + 326 * hud || caption.y + caption.height < height - inset - 164 * hud,
        'HUD overlap ' + width,
      )
      assert(
        await panel.evaluate(
          (el) => el.scrollWidth === el.clientWidth && el.scrollHeight === el.clientHeight,
        ),
      )
    }
    const position = await panel.boundingBox()
    await page.evaluate(() => stepRadio(0.7, 'pause'))
    assert(await root.isHidden())
    await page.evaluate(() => stepRadio(0.7))
    assert(await root.isVisible())
    await page.evaluate(() => {
      runState.map = true
      stepRadio(1)
    })
    assert(await root.isHidden())
    await page.evaluate(() => {
      runState.map = false
      stepRadio(4.3)
    })
    assert(Math.abs((await root.evaluate((el) => Number(el.style.opacity))) - 0.5) < 0.001)
    await page.evaluate(() => stepRadio(4.56))
    assert.equal(await root.count(), 0)
    await page.evaluate(() => {
      radio.showComment(runState)
      stepRadio(4.65)
    })
    assert.equal(await root.getAttribute('data-channel'), 'local')
    assert.equal(await panel.locator('i').count(), 1)
    assert.notEqual(await panel.evaluate((el) => el.style.borderColor), radioBorder)
    assert.deepEqual(await panel.boundingBox(), position)
    assert(Math.abs((await root.evaluate((el) => Number(el.style.opacity))) - 0.5) < 0.001)
    const cue = await page.evaluate(() => {
      stepRadio(4.65, 'pause')
      stepRadio(4.76)
      const [radio, local] = sources
      return {
        count: sources.length,
        seconds: local.buffer.duration,
        peak: Math.max(...local.buffer.getChannelData(0)),
        remoteSeconds: radio.buffer.duration,
      }
    })
    assert.equal(cue.count, 2)
    assert(cue.remoteSeconds > 1 && Math.abs(cue.seconds - 0.13) < 0.001)
    assert(cue.peak > 0.05 && cue.peak < 0.5)
    assert.equal(await root.evaluate((el) => el.style.opacity), '1')
    await page.evaluate(() => {
      bus.muted = true
      radio.showComment(runState, { channel: 'local' })
      stepRadio(4.8)
      bus.muted = false
      stepRadio(4.81)
      radio.showComment(runState, { channel: 'radio', silent: true })
      stepRadio(4.82)
    })
    assert.equal(await root.getAttribute('data-channel'), 'radio')
    await page.evaluate(() => {
      radio.showComment(runState, { text: ['<first>', 'second'], silent: true })
      stepRadio(5.3)
    })
    assert.equal(await root.count(), 1)
    assert.equal(await page.evaluate(() => sources.length), 2)
    assert.equal(await panel.textContent(), '<first>\nsecond')
    await page.evaluate(() => radio.updateComms({ time: 0, hp: 100 }, 'play'))
    assert.equal(await root.count(), 0)
    assert.deepEqual(errors, [])
    console.log(
      'Radio and local portraits, cues, muted and silent lines, reveals, HUD clearance at seven sizes, pause, map, fade and replacement passed.',
    )
  } finally {
    await browser.close()
  }
}

async function inGame() {
  await require('./test.cjs')(
    async (page) => {
      const report = await page.evaluate(() => {
        game.requestPointerLock = qa.audio.start = qa.audio.play = window.requestAnimationFrame = () => {}
        const step = () => {
          qa.frame(performance.now())
          return document.getElementById('comms')
        }
        const check = (ok, note) => {
          if (!ok) throw Error(note)
        }
        qa.start(false)
        check(!step(), 'unexpected Survival call')
        qa.start(true)
        check(!step(), 'unexpected Explore call')
        qa.start('raid')
        const call = step()
        check(call && !call.hidden && call.textContent.includes('ROSE'), 'missing Raid call')
        check(call.dataset.channel === 'local', 'Rose unexpectedly opened a radio channel')
        qa.screen('pause')
        check(step()?.hidden, 'visible on pause screen')
        qa.resume()
        check(step() === call && !call.hidden, 'call lost on resume')
        qa.state.g.map = true
        check(step()?.hidden, 'transmission covered the map')
        qa.state.g.map = false
        for (let i = 0; i < 280; i++) qa.update(1 / 60)
        check(!step(), 'transmission persisted')
        qa.start('raid')
        check(step() !== null, 'no transmission after retry')
        qa.menu()
        check(!step(), 'transmission leaked to menu')
        return 'Raid trigger, pause, map, expiration, restart and menu passed.'
      })
      console.log(report)
    },
    'index',
    {},
    638,
  )
}

standalone()
  .then(() => process.argv.includes('--game') && inGame())
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
