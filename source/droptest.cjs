// Each chosen region should support a full encounter and a clear entry.
require('./test.cjs')(
  async (page) => {
    const test = await page.evaluate(() => {
      const canvas = document.getElementById('game')
      canvas.requestPointerLock = () => {}
      qa.audio.start = qa.audio.play = () => {}
      const area = document.getElementById('area'),
        places = []
      for (let i = 0; i < area.options.length; i++) {
        area.selectedIndex = i
        for (const id of ['explore', 'survive']) {
          document.getElementById(id).click()
          const { g, player } = qa.state
          const p = player.root.position.clone()
          if (g.drop !== i || g.explore !== (id === 'explore')) throw Error('Selection failed')
          for (let k = 0; k < 9; k++) qa.update(1 / 60)
          if (!g.grounded || p.distanceTo(player.root.position) > 0.12)
            throw Error(
              'Unsafe entry ' +
                area.value +
                ' ' +
                p.toArray() +
                ' ' +
                player.root.position.toArray(),
            )
          if (!g.explore) {
            const duel = i === 2
            if (g.duel !== duel || g.waveCount !== (duel ? 1 : 5))
              throw Error('Unexpected encounter ' + i)
            for (let j = 1; j <= g.waveCount; j++) {
              if (j > 1) qa.wave()
              const { foes } = qa.state
              if (duel ? foes.length !== 1 || !foes[0].vex : foes.length !== [0, 3, 5, 7, 8, 9][j])
                throw Error('Wrong squad size ' + i + ' wave ' + j)
              for (const e of foes) {
                const d = p.distanceTo(e.root.position)
                if (d < 9.6 || d > 41) throw Error('Poor spawn ' + i + ' ' + d)
              }
            }
            places.push([area.options[i].text, ...p.toArray().map((x) => +x.toFixed(1))])
          }
          qa.menu()
        }
      }
      return places
    })
    console.log('Local survival and exploration', test)
    if (process.env.PREVIEW) {
      await page.screenshot({ path: 'reach-title.jpg', quality: 93 })
      for (let i = 1; i < 8; i++) {
        await page.evaluate((i) => {
          document.getElementById('area').selectedIndex = i
          document.getElementById('explore').click()
        }, i)
        await page.waitForTimeout(150)
        await page.screenshot({ path: 'land-' + i + '.jpg', quality: 92 })
        await page.evaluate(() => qa.menu())
      }
    }
  },
  'index',
  { viewport: { width: 1280, height: 720 } },
  251,
)
