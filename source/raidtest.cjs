// Clear three encounters with the real gun and steer using the live routing hints.
require('./test.cjs')(
  async (page) => {
    const capture = (name) => page.screenshot({ path: 'raid-' + name + '.jpg', quality: 94 })
    await capture('menu')
    await page.evaluate(require('./combat.cjs'))
    for (let w = 1; w <= 3; w++) {
      const report = await page.evaluate((w) => {
        if (w === 1) document.getElementById('deploy').click()
        const { g, foes } = qa.state
        const snap = (a) => a.toArray().map((x) => +x.toFixed(2))
        if (!g.raid || g.wave !== w || foes.length !== w * 2 + 1)
          throw Error('Wrong stage ' + g.wave)
        const starts = foes.map((e) => snap(e.root.position))
        const t = g.time
        for (let j = 0; j < 3600 && qa.state.mode === 'play' && !g.route; j++) {
          liveFire()
          qa.update(1 / 60)
        }
        if (g.hp <= 0 || (!g.route && qa.state.mode === 'play'))
          throw Error(
            'Stage ' +
              w +
              ' failed ' +
              JSON.stringify({
                starts,
                hp: g.hp,
                kills: g.kills,
                shots: g.shots,
                remaining: foes.filter((e) => e.life > 0).map((e) => snap(e.root.position)),
              }),
          )
        return { starts, kills: g.kills, damage: 100 - g.hp, seconds: +(g.time - t).toFixed(1) }
      }, w)
      console.log('Raid', w, report)
      if (w < 3) {
        await page.waitForTimeout(215)
        await capture('route' + w)
        await page.keyboard.down('Tab')
        await page.waitForTimeout(165)
        await capture('map' + w)
        await page.keyboard.up('Tab')
        const travel = await page.evaluate(() => {
          const { g, player } = qa.state,
            p = player.root.position
          const steps = [],
            key = (code, down) =>
              window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
          key('KeyW', true)
          g.pitch = -0.06
          for (let j = 0; g.route && j < 1500; j++) {
            const q = g.route.path[0] || g.route
            g.yaw = Math.atan2(p.x - q.x, p.z - q.z)
            qa.update(1 / 60)
            if (!(j % 120)) steps.push(p.toArray().map((n) => +n.toFixed(1)))
          }
          key('KeyW', false)
          if (g.route) throw Error('Route blocked ' + JSON.stringify(steps))
          for (let i = 0; i < 21; i++) qa.update(1 / 60)
          return steps
        })
        console.log('Followed route', travel)
      }
    }
    if (!(await page.evaluate(() => qa.state.mode === 'result' && qa.state.g.kills === 15)))
      throw Error('Raid failed')
    await capture('victory')
  },
  'index',
  {},
  157,
)
