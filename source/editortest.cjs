const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const fs = require('node:fs'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url')
const release = process.argv.includes('--release')
const defaults = require('./default-layout.json')
const url = pathToFileURL(path.resolve(release ? '../outputs/Star Cats - Relay 07.html' : 'index.html')).href
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', ...(release ? [] : ['--allow-file-access-from-files'])],
  })
  const temp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'relay-edit-'))
  const copy = path.join(temp, 'Edited.html')
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    const errors = []
    page.on('pageerror', (err) => {
      console.log(err.message.slice(0, 200))
      errors.push(err.message)
    })
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 300))
    })
    page.on('request', (r) => {
      if (r.url().startsWith('http')) errors.push(r.url())
    })
    page.setDefaultTimeout(40000)
    const loaded = () => page.waitForFunction(() => window.ok === true)
    const editor = () => page.waitForSelector('#studio')
    const click = (key) => page.click('#' + key)
    const field = (a) => page.locator('#pos-' + a)
    const value = async (a) => Number(await field(a).inputValue())
    const enter = async (a, n) => {
      await field(a).fill('' + n)
      await field(a).press('Enter')
    }
    const grab = async (x, y, u, w) => {
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(u, w, { steps: 5 })
      await page.mouse.up()
    }
    const snap = (name) => page.screenshot({ path: 'studio-' + name + '.jpg', quality: 94 })
    const find = async (name) => {
      await page.selectOption('#categories', 'All props')
      await page.fill('#search', name)
      await page.locator('#objects button').first().click()
    }
    const exportLayout = async () => {
      await click('fileMenu')
      const result = page.waitForEvent('download')
      await click('backup')
      return JSON.parse(fs.readFileSync(await (await result).path(), 'utf8'))
    }
    const importLayout = async (data) => {
      await page.setInputFiles('#readFile', {
        name: 'layout.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(data)),
      })
      await page.waitForFunction(() => document.querySelector('#notice').textContent.includes('imported'))
    }
    // Neither earlier map release should replace the new starting positions
    // or lose its browser save, even when all releases use the same URL.
    const pathname = new URL(url).pathname
    const oldKeys = [1, 2].map((version) => 'star-cats/relay-07/layout/' + version + '/' + pathname)
    const legacy = { version: 1, props: [{ id: 'west-hall', x: -43, y: 4, z: -12, turn: 1 }] }
    await page.addInitScript(
      ({ keys, value, pathname }) => {
        if (location.pathname === pathname && !sessionStorage.getItem('seeded')) {
          for (const key of keys) localStorage.setItem(key, value)
          sessionStorage.setItem('seeded', '1')
        }
      },
      { keys: oldKeys, value: JSON.stringify(legacy), pathname },
    )
    await page.goto(url)
    await loaded()
    if (!release) {
      const live = await page.evaluate(
        (ids) =>
          ids.map((id) => {
            const group = qa.state.scene.getObjectByName(id)
            const boxes = qa.boxes.filter((b) => b.instance === id)
            return {
              id,
              position: group.position.toArray(),
              turn: group.rotation.y / (Math.PI / 2),
              colliders: boxes.length,
              turns: [...new Set(boxes.map((b) => b.turn))],
            }
          }),
        defaults.props.map((p) => p.id),
      )
      const counts = {
        'arcade-0': 26,
        'arcade-2': 13,
        'lookout--11': 5,
        'tree-1--27': 1,
        'tree-36.85--14.1': 1,
      }
      assert.deepEqual(
        live,
        defaults.props.map(({ id, x, y, z, turn }) => ({
          id,
          position: [x, y, z],
          turn,
          colliders: counts[id],
          turns: [turn],
        })),
      )
    }
    await click('editLevel')
    await editor()
    await loaded()
    assert.equal(await value('x'), -52)
    assert.equal(await page.innerText('#saved'), 'Original level')
    await page.selectOption('#categories', 'Edited')
    assert.equal(await page.locator('#objects button').count(), 0)
    await page.selectOption('#categories', 'All props')
    assert.deepEqual(await exportLayout(), defaults)
    if (!release) {
      const report = await page.evaluate(() => {
        const { props, groups } = studioQA
        return {
          count: props.size,
          missing: [...props]
            .filter(
              ([id, p]) =>
                p.bounds.isEmpty() ||
                !groups.get(id).children.length ||
                p.boxes.some((b) => !Number.isInteger(b.id)),
            )
            .map(([id]) => id),
        }
      })
      console.log(report)
      assert(report.count >= 620)
      assert.deepEqual(report.missing, [])
    }
    await snap('initial')
    const count = Number((await page.locator('#total').innerText()).split('/')[0])
    await grab(661, 365, 738, 380)
    console.log('Hall dragged', await value('x'), await value('z'))
    assert.notEqual(await value('x'), -52)
    await click('undo')
    assert.equal(await value('x'), -52)
    await click('redo')
    assert.notEqual(await value('x'), -52)
    await click('revert')
    const yHandle = await page.locator('g[data-axis=y] circle').boundingBox()
    await grab(yHandle.x + 10, yHandle.y + 10, yHandle.x + 10, yHandle.y - 40)
    assert((await value('y')) > 4)
    await click('revert')
    await enter('x', -47)
    await click('spin')
    await click('copy')
    assert(Number((await page.locator('#total').innerText()).split('/')[0]) === count + 1)
    await click('remove')
    await click('undo')
    await click('redo')
    await find('parked-fighter')
    assert.equal(await value('x'), 88.5)
    await click('spin')
    await snap('fighter')
    await click('revert')
    await find('cargo-30--13')
    await enter('x', 32)
    await enter('z', -10)
    await click('spin')
    await snap('cargo')
    await click('copy')
    const duplicateX = await value('x')
    assert(duplicateX > 32)
    await find('tree-13-18')
    await click('remove')
    await page.fill('#search', '')
    await page.selectOption('#categories', 'Removed')
    assert.equal(await page.locator('#objects button').count(), 1)
    await page.selectOption('#categories', 'All props')
    const saved = await exportLayout()
    assert.equal(saved.props.length, defaults.props.length + 4)
    for (const p of defaults.props)
      assert.deepEqual(
        saved.props.find((b) => b.id === p.id),
        p,
      )
    console.log(
      'Export',
      saved.props.map((p) => p.id),
    )
    await click('fileMenu')
    await click('resetAll')
    assert.deepEqual(await exportLayout(), defaults)
    // Legacy files describe the whole layout. Preserve them during the
    // import/export round trip even when they omit the current defaults.
    await importLayout(legacy)
    assert.deepEqual(await exportLayout(), legacy)
    await click('fileMenu')
    await click('resetAll')
    await importLayout(saved)
    await find('cargo-30--13')
    await click('apply')
    assert.equal(await page.locator('#saved').innerText(), 'Saved locally')
    if (release) {
      await click('fileMenu')
      const download = page.waitForEvent('download')
      await click('portable')
      await (await download).saveAs(copy)
      assert(fs.statSync(copy).size > 40000000)
    }
    await click('trial')
    await page.waitForURL(/preview=1/)
    await loaded()
    await page.waitForTimeout(350)
    await snap('trial')
    if (!release) {
      const result = await page.evaluate((x) => {
        const b = qa.boxes,
          ex = qa.state.g.explore,
          group = b.filter((t) => t.hall && t.x < 0)
        const isCrate = (t) => t.cargo && t.z === -10 && t.w === 1.8 && t.d === 3.8
        const cargo = qa.nearby({ x: 32, z: -10 }).filter(isCrate)
        return {
          ex,
          west: group.length,
          stair: group.filter((t) => t.step && t.z === -11 && t.x > -43).length,
          crates: b.filter(isCrate).map((t) => t.x),
          near: cargo.some((t) => t.x === 32),
          old: b.some((t) => t.x === 30 && t.z === -13 && t.cargo),
          removed: !b.some((t) => t.x === 13 && t.z === 18 && t.tree),
          walkable: qa.arena.free(qa.state.player.root.position),
        }
      }, duplicateX)
      console.log(result)
      assert.equal(result.stair, 14)
      assert.equal(result.west, 21)
      assert.equal(result.crates.length, 2)
      assert(result.ex && result.near && !result.old && result.removed && result.walkable)
    }
    await page.keyboard.press('p')
    await click('toEditor')
    await editor()
    await loaded()
    assert.equal(await value('z'), -10)
    assert.deepEqual(await exportLayout(), saved)
    await click('fileMenu')
    await click('resetAll')
    await click('apply')
    for (const key of oldKeys)
      assert.equal(await page.evaluate((k) => localStorage.getItem(k), key), JSON.stringify(legacy))
    assert.equal(await page.innerText('#saved'), 'Original level')
    await click('leave')
    await page.waitForSelector('#editLevel:visible')
    if (release) {
      await page.goto(pathToFileURL(path.resolve('../outputs/Relay 07 - Level Editor.html')).href)
      await editor()
      await loaded()
      await find('west-hall')
      assert.equal(await value('x'), -52)
    }
    await page.goto(release ? pathToFileURL(copy).href + '?editor=1' : url + '?editor=1')
    await editor()
    await loaded()
    assert.deepEqual(await exportLayout(), release ? saved : defaults)
    await find('west-hall')
    assert.equal(await value('x'), release ? -47 : -52)
    await page.selectOption('#zone', { label: 'Outpost' })
    assert.equal(await page.inputValue('#zone'), '5')
    await find('parked-fighter')
    assert.equal(await page.inputValue('#zone'), '')
    assert.deepEqual(errors, [])
    console.log('PASS editor', release ? 'offline portable game' : 'geometry, collision and navigation')
  } finally {
    await browser.close()
    if (fs.existsSync(copy)) fs.unlinkSync(copy)
    fs.rmdirSync(temp)
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
