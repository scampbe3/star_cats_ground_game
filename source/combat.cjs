// Use the actual shotgun and simulated pointer to clear all encounters.
function prepareLiveFire() {
  const canvas = document.getElementById('game')
  canvas.requestPointerLock = () => {}
  qa.audio.start = qa.audio.play = () => {}
  window.liveFire = () => {
    const { foes, g, player } = qa.state,
      p = player.root.position
    if (foes.some((f) => f.life > 0 && (f.jetTime > 0 || f.dash > 0)))
      throw Error('Sentinel used a removed movement ability')
    if (g.primary !== 0) throw Error('Expected laser shotgun')
    // Bring out the turret with the first Brute. Redeploy below half
    // health before a nearby sentry can explode beside Rose.
    if (
      !g.raid &&
      g.wave >= 2 &&
      (!g.turret || g.turret.hp < 50) &&
      !g.cooldowns[1] &&
      !g.dash &&
      !g.roll &&
      !g.break
    ) {
      if (!g.secondary)
        canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: -110, bubbles: true }))
      canvas.dispatchEvent(new MouseEvent('mousedown', { button: 2, bubbles: true }))
      window.dispatchEvent(new MouseEvent('mouseup', { button: 2 }))
    }
    // In survival, interrupt charging shooters and take down rapid-fire
    // pistol users and Brutes before more distant riflemen.
    const priority = (f) =>
      g.raid
        ? f.root.position.distanceToSquared(p)
        : f.root.position.distanceTo(p) - (f.charge ? 8 : 0) - (f.pistol ? 5 : f.brute ? 4 : 0)
    const e = foes.filter((f) => f.life > 0 && f.clear).sort((a, b) => priority(a) - priority(b))[0]
    if (
      g.wave >= 3 &&
      !g.dash &&
      !g.safe &&
      g.stamina >= 30 &&
      ((g.danger && g.danger.time < 0.34) ||
        ((g.hp < 77 || g.wave >= 4) && foes.some((f) => f.life > 0 && f.charge && f.cd < 0.11)))
    ) {
      for (const code of ['KeyA', 'KeyF'])
        window.dispatchEvent(new KeyboardEvent('keydown', { code }))
      for (const code of ['KeyA', 'KeyF'])
        window.dispatchEvent(new KeyboardEvent('keyup', { code }))
    }
    if (!e || g.dash) return
    const head = e.skin.skeleton.getBoneByName('head').getWorldPosition(p.clone())
    const dx = head.x - p.x,
      dz = head.z - p.z,
      dist = Math.hypot(dx, dz)
    g.yaw = Math.atan2(-dx, -dz) + Math.asin(Math.min(0.98, 0.825 / dist))
    g.pitch = Math.atan2(
      head.y + 0.078 - p.y - 1.776,
      Math.sqrt(Math.max(0.01, dist * dist - 0.825 ** 2)),
    )
    // Brute can now withstand all nine body hits of an ordinary shell.
    // Hold briefly for a tighter spread and extra damage against his armor.
    if (!g.raid && g.trigger) {
      if (!e.brute || g.windup >= 0.45)
        window.dispatchEvent(new MouseEvent('mouseup', { button: 0 }))
      return
    }
    if (!g.fireCd && !g.reload) {
      canvas.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true }))
      if (e.brute && !g.raid) return
      window.dispatchEvent(new MouseEvent('mouseup', { button: 0 }))
    }
  }
}
module.exports = prepareLiveFire
if (require.main === module)
  require('./test.cjs')(
    async (p) => {
      await p.evaluate(prepareLiveFire)
      console.log(
        await p.evaluate(() => {
          document.getElementById('survive').click()
          const { g } = qa.state,
            highest = []
          let t = 0,
            wave = 0,
            blind = 0,
            walking = false
          for (let i = 0; i < 9600 && qa.state.mode === 'play'; i++) {
            let alive = qa.state.foes.filter((e) => e.life > 0)
            // A drone can stay behind the ruins indefinitely if Rose stands still.
            // After a second without a target, walk until a firing lane opens.
            blind = alive.length && !alive.some((f) => f.clear) ? blind + 1 : 0
            const seek = blind > 60
            if (seek !== walking) {
              window.dispatchEvent(new KeyboardEvent(seek ? 'keydown' : 'keyup', { code: 'KeyW' }))
              walking = seek
            }
            if (seek) {
              const p = qa.state.player.root.position
              const nearest = alive.sort(
                (a, b) =>
                  a.root.position.distanceToSquared(p) - b.root.position.distanceToSquared(p),
              )[0]
              const q = nearest.root.position
              g.yaw = Math.atan2(p.x - q.x, p.z - q.z)
            }
            liveFire()
            if (g.wave !== wave || g.time - t > 5) {
              wave = g.wave
              highest.push([
                wave,
                Math.round(g.time * 10) / 10,
                g.kills,
                g.hp,
                g.shots,
                alive.map((e) => [...e.root.position.toArray().map(Math.round), e.clear]),
              ])
              t = g.time
            }
            qa.update(1 / 60)
          }
          if (
            qa.state.mode !== 'result' ||
            g.kills !== 32 ||
            g.hp <= 0 ||
            g.wave !== 5 ||
            !document.getElementById('summary').textContent.includes('05 / 05')
          )
            throw Error('Five-wave combat check failed: ' + g.kills + ' eliminations')
          return JSON.stringify({
            mode: qa.state.mode,
            stats: document.getElementById('stats').innerText,
            high: highest,
          })
        }),
      )
      await p.screenshot({ path: 'outcome.jpg' })
      if (await p.isVisible('#again')) await p.click('#again')
      await p.waitForTimeout(230)
      await p.keyboard.press('p')
      await p.waitForTimeout(150)
      await p.screenshot({ path: 'pause.jpg' })
      await p.click('#resume')
      await p.waitForTimeout(250)
      console.log(
        await p.evaluate(() => {
          const { g } = qa.state
          if (g.raid || g.wave !== 1 || g.kills !== 0)
            throw Error('Survival retry did not reset the encounter')
          for (let i = 0; i < 3600 && qa.state.mode === 'play'; i++) qa.update(1 / 60)
          if (qa.state.mode !== 'result' || g.hp !== 0) throw Error('Unattended player never lost')
          return [qa.state.mode, g.hp, g.time]
        }),
      )
    },
    'index',
    {},
    861,
  )
