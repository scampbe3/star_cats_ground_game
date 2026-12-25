const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url'),
  path = require('node:path')
const assert = require('node:assert/strict')
const defaults = require('./default-layout.json')
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', '--allow-file-access-from-files'],
  })
  const url = pathToFileURL(path.resolve('index.html')).href
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(35000)
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.stack.slice(0, 400))
  })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 160))
  })
  try {
    const ready = async (target) => {
      await page.goto(url + target)
      await page.waitForFunction(() => window.ok === true)
    }
    await ready('?editor=1')
    const select = async (id) => page.evaluate((id) => studioQA.select(id), id)
    const pose = async (id) => page.evaluate((id) => studioQA.pose(id), id)
    const button = async (id) => page.click('#' + id)
    const adjust = async (axis, n) => {
      await page.fill('#pos-' + axis, '' + n)
      await page.press('#pos-' + axis, 'Enter')
    }
    const pic = async (name) => page.screenshot({ path: 'structures-' + name + '.jpg', quality: 92 })
    const groups = await page.evaluate(() => {
      const { props, boundsOf } = studioQA
      return [...props.values()]
        .filter(
          (p) =>
            p.bounds.isEmpty() || p.boxes.some((b) => !Number.isInteger(b.id)) || boundsOf(p.id).isEmpty(),
        )
        .map((p) => p.id)
    })
    assert.deepEqual(groups, [])
    for (const { id, ...start } of defaults.props) {
      assert.deepEqual(await pose(id), start)
      await select(id)
      assert(await page.isDisabled('#revert'), 'Unexpected initial edit: ' + id)
    }
    // The field displays a rounded height. Reset must restore the precise
    // saved aqueduct height, even across undo and redo.
    const { id: arch, ...initial } = defaults.props.find((p) => p.id === 'arcade-0')
    await select(arch)
    await adjust('y', 12)
    assert.equal((await pose(arch)).y, 12)
    await button('revert')
    assert.deepEqual(await pose(arch), initial)
    await button('undo')
    assert.equal((await pose(arch)).y, 12)
    await button('redo')
    assert.deepEqual(await pose(arch), initial)
    const { id: pool, ...rotated } = defaults.props.find((p) => p.id === 'arcade-2')
    await select(pool)
    await button('spin')
    assert.equal((await pose(pool)).turn, (rotated.turn + 1) % 4)
    await button('revert')
    assert.deepEqual(await pose(pool), rotated)
    await page.check('#structurePick')
    await page.selectOption('#heightMode', 'fixed')
    // Check real viewport picking on the hull, circular floor, station
    // and apron, without relying on the outliner to move them.
    for (const [id, x, y, z, dx, dy, dz] of [
      ['wreck', -7.6, -0.2, 43.35, 8, 14, -22],
      ['arena', 0, 0, 0, 8, 30, 10],
      ['outpost-pad', 68, 8, -4, 8, 19, 13],
      ['outpost-station', 74, 16, -27, 14, 24, 23],
      ['high-bridge', 8, 33, -95, 8, 35, 17],
      ['dock-freight-pad-east', 50.5, 1, 49, -7, 18, -10],
    ]) {
      await page.evaluate(
        ([x, y, z, dx, dy, dz]) => {
          const { cam, select, controls } = studioQA
          select(null)
          controls.target.set(x, y, z)
          cam.position.set(x + dx, y + dy, z + dz)
          controls.update()
        },
        [x, y, z, dx, dy, dz],
      )
      await page.waitForTimeout(150)
      const start = await pose(id)
      const r = await page.locator('#game').boundingBox()
      const u = r.width / 2,
        v = r.y + r.height / 2
      await page.mouse.move(u, v)
      await page.mouse.down()
      await page.mouse.move(u + 41, v + 15, { steps: 3 })
      await page.mouse.up()
      const moved = await pose(id)
      const changed = moved.x !== start.x || moved.z !== start.z
      const picked = await page.locator('#picked strong').innerText()
      console.log('Drag', id, changed, picked, moved.x, moved.z)
      await pic(id)
      assert(changed, 'Failed to move ' + id)
      await button('undo')
      assert.deepEqual(await pose(id), start)
    }
    await page.uncheck('#structurePick')
    await select('outpost-station')
    await button('spin')
    await adjust('x', 72)
    const dish = await pose('outpost-dish')
    assert(Math.abs(dish.x - 68.2) < 1e-6 && dish.turn === 1)
    await select('outpost-dish')
    await button('toggleLink')
    await select('outpost-station')
    await adjust('x', 74)
    assert.equal((await pose('outpost-dish')).x, dish.x)
    await button('undo')
    await button('undo')
    await select('outpost-station')
    await button('copy')
    const clone = 'outpost-station~1'
    assert.equal((await pose('outpost-dish~1')).turn, 1)
    const old = await pose('outpost-dish~1')
    await adjust('x', 55)
    assert.notEqual((await pose('outpost-dish~1')).x, old.x)
    await button('remove')
    assert.equal(await pose('outpost-dish~1'), undefined)
    await button('undo')
    assert.equal((await pose(clone)).x, 55)
    await select('outpost-station')
    await button('remove')
    assert((await pose('outpost-lab')).removed)
    await button('undo')
    await select('outpost-pad')
    await adjust('z', -6)
    await adjust('y', 8.25)
    assert.equal((await pose('parked-fighter')).z, -7.25)
    await select('wreck')
    await adjust('x', 3)
    await select('arena')
    await adjust('z', 4)
    await button('spin')
    assert.equal((await pose('arena-cover-0')).x, 5.24)
    await select('broken-span')
    await button('spin')
    await select('dock-quay-east')
    await adjust('x', 45)
    await select('high-bridge')
    await adjust('x', 9)
    await button('apply')
    await ready('?editor=1&ruins=stone')
    for (const { id, ...start } of defaults.props) assert.deepEqual(await pose(id), start)
    assert.equal((await pose(clone)).x, 55)
    assert.equal((await pose('outpost-dish~1')).turn, 1)
    assert.equal((await pose('arena-cover-0')).x, 5.24)
    await ready('')
    const summary = await page.evaluate(() => {
      const b = qa.boxes,
        s = qa.state.scene
      const group = (id) => s.getObjectByName(id)
      const at = (id) => b.filter((t) => t.instance === id)
      const v = qa.state.player.root.position.clone()
      const tie = qa.range(v.clone().set(4.38, 2, 41.76), v.set(0, -1, 0), 8)
      return {
        tie,
        wreck: at('wreck').length,
        foam: !!group('wreck').getObjectByName('Wreck • Breakers'),
        arena: at('arena').length,
        lab: at('outpost-lab~1').length,
        landing: at('outpost-pad').length,
        high: at('high-bridge').length,
        quay: at('dock-quay-east')[0]?.x,
        broken: at('broken-span')
          .filter((t) => t.broken)
          .map((t) => t.x),
        floor: !!group('arena').getObjectByName('Navigation deck'),
      }
    })
    console.log(summary)
    assert(Math.abs(summary.tie - 3.1) < 0.002, 'Projectile missed the moved hull tie')
    assert(
      summary.foam &&
        summary.floor &&
        summary.wreck >= 190 &&
        summary.arena >= 80 &&
        summary.lab === 7 &&
        summary.landing === 1 &&
        summary.high === 171 &&
        summary.quay === 45,
    )
    assert.deepEqual(summary.broken, [23, 23])
    await ready('?editor=1')
    await select('outpost-station')
    await button('remove')
    await select(clone)
    await button('remove')
    await button('apply')
    await ready('')
    assert.equal(await page.evaluate(() => qa.boxes.filter((b) => b.lab).length), 0)
    assert.deepEqual(errors, [])
    console.log('PASS structures')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
