// Run from work/: node qa.cjs. Uses the same GLTF loader, rig, skin and pose as the game.
const fs = require('fs')
const js = require('esbuild').buildSync({ entryPoints: ['qa.js'], bundle: true, write: false })
  .outputFiles[0].text
fs.writeFileSync('qa.html', '<!doctype html><body><script>window.ok=true;</script>')
require('./test.cjs')(async (page) => {
  await page.addScriptTag({ content: js })
  const stats = await page.evaluate(() => window.runQA())
  fs.writeFileSync('qa.json', JSON.stringify(stats, null, 1))
  for (const char of stats) {
    console.log(char.name)
    for (const { mode, ground, rot, hand, kneeMin, closestAnkles, stretch } of char.runs) {
      console.log(
        mode,
        JSON.stringify({ ground, rot, hand, kneeMin, closestAnkles, delta: stretch[0]?.delta }),
      )
    }
    console.log('Largest edge growth in normal motion', char.worst)
  }
}, 'qa')
