const fs = require('fs'),
  sharp = require('sharp'),
  { chromium } = require('playwright-core')
const { pathToFileURL } = require('url')
module.exports = async function test(fn, html = 'test', opts = {}, seed = 0, encounterSeed = 0) {
  let b = await chromium.launch({
    channel: 'chrome',
    args: ['--allow-file-access-from-files', '--enable-unsafe-swiftshader'],
  })
  try {
    let page = await b.newPage({ viewport: { width: 1440, height: 900 }, ...opts })
    // Scene batching changes how many UUIDs Three.js allocates before play.
    // Give combat replays their own start state, including captured references
    // to Math.random in modules that were initialized during loading.
    if (seed)
      await page.addInitScript((n) => {
        window.seedEncounter = (value) => {
          n = value
        }
        Math.random = () => {
          n = (n * 16807) % 2147483647
          return n / 2147483647
        }
      }, seed)
    page.on('pageerror', (e) => console.log(e.stack))
    page.on('console', (m) => console.log(m.text().slice(0, 550)))
    await page.goto(pathToFileURL(require('path').resolve(html + '.html')).href)
    await page.waitForFunction(() => window.ok === true, {}, { timeout: 30000 })
    if (encounterSeed) await page.evaluate((value) => window.seedEncounter(value), encounterSeed)
    await fn(page)
  } finally {
    await b.close()
  }
}
