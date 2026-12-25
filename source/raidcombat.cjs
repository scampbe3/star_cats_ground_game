// Follow the game's own route hints. Unlike the section gate test, only
// deal damage via input events. Guard incoming fire between shotgun shots.
// Snapshot at the end of the 2.21.0 scene load with seed 157.
const raidEncounterSeed = 2129361649
require('./test.cjs')(
  async (page) => {
    await page.evaluate(require('./combat.cjs'))
    const report = await page.evaluate(() => {
      qa.start('raid')
      const g = qa.state.g,
        stats = []
      const key = (code, down) =>
        window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
      const tap = (code) => {
        key(code, true)
        key(code, false)
      }
      const click = (button) => {
        document.getElementById('game').dispatchEvent(new MouseEvent('mousedown', { button, bubbles: true }))
        window.dispatchEvent(new MouseEvent('mouseup', { button }))
      }
      let walking = false,
        blind = 0,
        strafe = null,
        left = true
      for (let i = 0; i < 60 * 480 && qa.state.mode === 'play' && g.hp > 0; i++) {
        const p = qa.state.player.root.position,
          alive = qa.state.foes.filter((f) => f.life > 0)
        const name = g.upperPass ? 'UPPER BEND' : g.raidWave ? g.section + ' ' + g.raidWave : g.section
        if (name !== stats.at(-1)?.area) stats.push({ area: name, kills: g.kills, at: Math.round(g.time) })
        // A dodge or swap can interrupt the windup while the mouse is still
        // held. Let go so the next press can start a fresh charge.
        if (qa.state.fire && !g.trigger) window.dispatchEvent(new MouseEvent('mouseup', { button: 0 }))
        blind = alive.length && !alive.some((f) => f.clear) ? blind + 1 : 0
        let seek = !!g.route || blind > 60
        if (g.route) {
          // Take a breather before travelling if the next wave's 33 HP
          // refill wouldn't be enough to top off.
          if (g.hp < 68) seek = false
          const q = g.route.path[0] || g.route
          g.yaw = Math.atan2(p.x - q.x, p.z - q.z)
          g.pitch = -0.12
        } else if (blind > 60) {
          const near = alive.sort(
            (a, b) => a.root.position.distanceToSquared(p) - b.root.position.distanceToSquared(p),
          )[0]
          const q = near.root.position
          if (!near.drone || Math.hypot(p.x - q.x, p.z - q.z) > 4) {
            const w = qa.arena.path(p, q)[0] || q
            g.yaw = Math.atan2(p.x - w.x, p.z - w.z)
          }
        } else if (!g.duel) {
          const crossfire = g.raidWave > 0 || g.wave === 1 || g.section === 'HIGH BRIDGE'
          if (crossfire) {
            if (!g.secondary) tap('Digit2')
            if (!g.cooldowns[1] && !g.turret && !g.roll && !g.dash && !g.break) click(2)
            if (g.danger && g.danger.time < 0.36 && !g.roll && !g.dash) tap('KeyF')
          }
          if (crossfire || (g.wave >= 3 && alive.length)) {
            // Turn the blade toward a bolt closing on the player's torso.
            // Wait a little longer in the crossfire to conserve stamina.
            const shot = qa.state.shots.find((s) => {
              if (
                s.reflected ||
                s.a.position.distanceTo(p) >= s.speed * (crossfire ? 0.09 : 0.11) + (crossfire ? 0.55 : 1)
              )
                return false
              const delta = p.clone().sub(s.a.position)
              delta.y = Math.max(delta.y + 0.37, Math.min(0, delta.y + 1.5))
              const a = delta.dot(s.dir)
              return a > 0 && delta.lengthSq() - a * a < (crossfire ? 0.18 : 0.42)
            })
            // On the bridge and during the final reinforcement, repeated
            // weapon swaps could indefinitely interrupt the reload.
            const committed = (g.raidWave === 3 || g.section === 'HIGH BRIDGE') && (g.trigger || g.reload)
            if (
              shot &&
              !committed &&
              !g.safe &&
              g.grounded &&
              (crossfire ? g.stamina >= 10 : g.stamina > 10) &&
              !g.roll &&
              !g.dash
            ) {
              if (!g.primary) tap('Digit1')
              g.yaw = Math.atan2(shot.dir.x, shot.dir.z)
              if (!g.block) click(1)
            } else if (g.primary) tap('Digit1')
          }
          if (!g.primary) {
            if (crossfire && g.grounded && !g.block && !g.dash && !g.roll && g.stamina < 32) tap('Space')
            liveFire()
          }
        } else if (alive.length) {
          const v = alive[0].root.position,
            d = v.distanceTo(p)
          g.yaw = Math.atan2(p.x - v.x, p.z - v.z)
          g.pitch = -0.13
          if (!g.primary) tap('Digit1')
          if (!g.secondary) tap('Digit2')
          if (!g.cooldowns[1] && (!g.turret || g.turret.hp < 45)) click(2)
          // Keep the blade up through the last shots even at point blank.
          const cover = d >= 3 || ['shoot', 'rapid', 'airVolley'].includes(alive[0].vexState.mode)
          if (cover && g.stamina >= 20 && !g.block) click(1)
          if (!cover && g.block) click(1)
          if (i % 7 === 0 && !cover) click(0)
          seek = d > 1.3
        }
        // Cross the open lawn while shooting the last reinforcement.
        // Reverse at the cottages to stay on the terrace.
        let side = null
        if (g.raidWave === 3 && alive.length && !g.route && blind < 60) {
          if (p.x > -75) left = false
          if (p.x < -88) left = true
          side = left ? 'KeyA' : 'KeyD'
        }
        if (side !== strafe) {
          if (strafe) key(strafe, false)
          if (side) key(side, true)
          strafe = side
        }
        if (seek !== walking) {
          key('KeyW', seek)
          walking = seek
        }
        qa.update(1 / 60)
      }
      if (qa.state.mode !== 'result' || g.hp <= 0 || g.kills !== 73 || stats.length !== 12)
        throw Error('Raid stopped at ' + g.section + ' after ' + g.kills + ' kills with ' + g.hp + ' HP')
      return { stats, time: g.time, hp: g.hp, kills: g.kills }
    })
    console.log(report)
  },
  'index',
  { viewport: { width: 960, height: 540 } },
  157,
  raidEncounterSeed,
)
