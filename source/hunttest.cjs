// Replay Rose's escape round the southern edge of the houses. Nothing in
// the controller is forced, including Vex's choice of attack and her aim.
require('./test.cjs')(
  async (page) => {
    const rows = await page.evaluate(() => {
      const check = (ok, msg) => {
        if (!ok) throw Error(msg)
      }
      game.requestPointerLock = qa.audio.start = () => {}
      const rows = [],
        key = (code, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
      for (const hz of [30, 60, 120])
        for (const run of ['short', 'sprint', 'turn', 'evade']) {
          qa.start(false, 2)
          const { g, foes, player, shots } = qa.state,
            e = foes[0],
            p = player.root.position,
            q = e.root.position,
            s = e.vexState
          check(!s.hunting && !s.huntAttack, 'Pursuit carried into retry')
          const checkRun = (ok, msg) => check(ok, [run, hz, g.time, s.mode, msg].join(' '))
          let start = 0,
            high = 0,
            speed = 0,
            travel = 0,
            guard = false,
            hurt = false,
            veer = false,
            melee = '',
            recovery = 0
          let warning = 0,
            commit = null,
            heading = null,
            launch = null,
            returned = false
          const pairs = [],
            seen = new Set()
          qa.audio.play = (name) => {
            if (name === 'intercept') warning++
          }
          key('ShiftLeft', true)
          // With the earlier pursuit, round the corner before the first dash.
          // Leave a wider lane for the turn and sidestep runs.
          const corner = run === 'sprint' ? -41 : -39
          let west = false,
            turnAt = Infinity
          for (let i = 0; i < 8.5 * hz; i++) {
            if (p.z >= corner) west = true
            // Turn to shoot as Vex lands. A shorter opening burst can put
            // her into the intercept before the old fixed turn time.
            if (s.mode === 'airVolley' && s.u > 0.9) turnAt = Math.min(turnAt, g.time)
            const turn =
              (run === 'turn' || run === 'evade') && g.time < turnAt + 0.27 && g.time >= turnAt
            if (run === 'evade' && s.mode === 'dash' && s.huntAttack && s.u > 0.09) veer = true
            g.yaw = veer
              ? 0
              : turn
                ? Math.atan2(p.x - q.x, p.z - q.z)
                : west
                  ? Math.PI / 2
                  : Math.PI
            key('KeyW', !turn && (run !== 'short' || g.time < 1.15))
            key('KeyS', turn)
            const old = q.clone(),
              hp = g.hp,
              prior = s.mode
            qa.update(1 / hz)
            if (run === 'short') {
              checkRun(!s.hunting && !s.huntAttack, 'Brief retreat triggered pursuit')
              if (g.time > 4.3) break
              continue
            }
            if (s.hunting && !start) start = g.time
            if (s.hunting && prior === 'idle' && s.mode === 'idle')
              speed = Math.max(speed, Math.hypot(q.x - old.x, q.z - old.z) * hz)
            if (s.mode === 'airVolley') {
              launch ??= old
              checkRun(e.pistol && s.huntAttack, 'Lost pistols in aerial volley')
              high = Math.max(high, q.y - launch.y)
              const pair = shots.filter((shot) => !seen.has(shot))
              if (pair.length) {
                checkRun(!e.grounded && pair.length === 2, 'Expected a pair of airborne shots')
                for (const [i, shot] of pair.entries()) {
                  const muzzle = i ? e.offMuzzle : e.muzzle
                  const origin = shot.a.position.clone().addScaledVector(shot.dir, -shot.speed / hz)
                  checkRun(
                    shot.damage === 8 &&
                      shot.sender === e &&
                      origin.distanceTo(muzzle.getWorldPosition(q.clone())) < 0.025,
                    'Wrong bore or damage',
                  )
                  checkRun(
                    muzzle.getWorldDirection(q.clone()).dot(shot.dir) > 0.98,
                    'Aim disconnected from barrel',
                  )
                }
                pairs.push(s.u)
              }
            }
            for (const shot of shots) seen.add(shot)
            if (prior === 'airVolley' && s.mode === 'idle') {
              checkRun(
                !e.pistol && q.distanceTo(launch) > 9,
                'No advancing landing or blade redraw',
              )
            }
            if (s.hunting && s.mode === 'guard' && e.guarding && !guard) {
              const life = e.life
              qa.damageEnemy(e, 12, q.clone().setY(q.y + 1), false, 'primary')
              checkRun(life === e.life && e.velocity.length() > 5, 'Advancing guard failed')
              guard = true
            }
            if (s.huntAttack && s.mode !== 'airVolley') {
              if (!commit) {
                commit = q.clone()
                melee = s.mode
              }
              if (s.u > 0.34 && s.u < 0.69 && run === 'evade') {
                const dir = q.clone().sub(old).setY(0).normalize()
                heading ??= dir
                checkRun(heading.dot(dir) > 0.999, 'Intercept steered after commitment')
              }
              travel = Math.max(travel, commit.clone().sub(q).setY(0).length())
              if (hp > g.hp) hurt = true
            }
            if (melee && !s.huntAttack) {
              if (veer && prior === 'idle' && s.mode === 'idle' && q.distanceTo(old) < 0.005)
                recovery += 1 / hz
              // The return to melee can flow straight into a regular strike.
              if (!s.hunting && q.distanceTo(p) < 4) returned = true
            }
            if (melee && (returned || recovery > 0.31 || s.mode === 'combo')) break
          }
          if (run === 'short') continue
          checkRun(start >= 1.5 - 1e-8 && start < 1.55, 'Wrong pursuit timing')
          checkRun(
            pairs.length === 2 &&
              Math.abs(pairs[0] - 0.31) < 0.035 &&
              Math.abs(pairs[1] - 0.72) < 0.035 &&
              high > 1.95,
            'Incomplete aerial volley',
          )
          checkRun(speed > 8.3 && speed < 8.36 && warning === 1, 'Missing sprint or attack cue')
          if (run !== 'sprint')
            checkRun(guard && melee === 'dash', 'Turn to shoot received no guard or counter')
          if (run === 'evade')
            checkRun(
              veer && !hurt && recovery > 0.3 && travel >= 11.9 && travel <= 15.01,
              'No opening after sidestep',
            )
          else checkRun(hurt && returned, 'Failed to regain melee range')
          rows.push({ hz, run, start, melee, travel, high, pairs: pairs.length })
        }
      return rows
    })
    console.table(rows)
  },
  'index',
  {},
  144,
)
