// Check the actual sword sockets through a fall, including the mixed
// blade/pistol stance just after a headshot and a retry of the duel.
require('./test.cjs')(
  async (page) => {
    console.log(
      await page.evaluate(() => {
        game.requestPointerLock = qa.audio.start = qa.audio.play = () => {}
        const check = (v, m) => {
          if (!v) throw Error(m)
        }
        const result = []
        for (const hz of [30, 60, 120])
          for (const blast of [false, true])
            for (const stance of ['swords', 'pistols', 'guard']) {
              qa.start(false, 2)
              const { foes, player, g } = qa.state,
                e = foes[0],
                s = e.vexState
              const v = (x = 0, y = 0, z = 0) => e.root.position.clone().set(x, y, z)
              const world = (o) => o.getWorldPosition(v())
              const label = [hz, blast, stance].join(' ')
              check(!e.death && !e.primary && !e.pistol, 'Retry retained a dropped sword')
              e.root.position.set(0, 0, 5)
              player.root.position.set(0, 0, 11)
              e.heading = e.root.rotation.y = 0
              e.pistol = stance !== 'swords'
              e.setPrimary(+e.pistol)
              Object.assign(s, {
                mode: e.pistol ? 'shoot' : 'combo',
                step: 0,
                u: 0.42,
                target: v(0, 1.12, 11),
              })
              const pose = () => {
                e.pose({ vex: s, pistol: +e.pistol, aim: 1 })
                e.root.updateMatrixWorld(true)
              }
              pose()
              if (stance === 'guard') {
                qa.damageEnemy(e, 150, world(e.skin.skeleton.getBoneByName('head')), true, 'primary')
                pose()
                check(e.gun.userData.held !== e.offhand.userData.held, 'Missing mixed guard')
              }
              const explosion = blast ? { origin: v(0, 0.12, 6.9), radius: 4.3 } : null
              qa.damageEnemy(e, 1500, v(0, 1, 5), false, blast ? 'grenade' : 'katana', explosion)
              check(e.death && e.life <= 0 && g.kills === 1, 'Failed to defeat Vex ' + label)
              for (let i = 0; i < 2 * hz && qa.state.mode === 'play'; i++) qa.update(1 / hz)
              check(e.death.done && qa.state.mode === 'result', 'Unfinished fall ' + label)
              const grips = []
              for (const [side, weapon, tip] of [
                ['R', e.gun, e.muzzle],
                ['L', e.offhand, e.offMuzzle],
              ]) {
                const grip = world(weapon),
                  edge = world(tip),
                  palm = world(e.death.bones['hand' + side])
                const normal = v(1, 0, 0).transformDirection(weapon.matrixWorld)
                check(
                  weapon.visible && !weapon.userData.held && Math.abs(grip.distanceTo(edge) - 1.12) < 0.001,
                  'Missing sword ' + label,
                )
                check(
                  Math.abs(normal.y) > 0.999 &&
                    Math.abs(edge.y - grip.y) < 0.005 &&
                    grip.y > 0.03 &&
                    grip.y < 0.09,
                  'Upright or buried sword ' + label + ' ' + grip.y + ' ' + edge.y,
                )
                check(grip.distanceTo(palm) > 0.1, 'Sword stuck to palm ' + label)
                grips.push(grip)
              }
              check(grips[0].distanceTo(grips[1]) > 1.25, 'Overlapping swords ' + label)
              result.push(label)
            }
        return result
      }),
    )
  },
  'index',
  { viewport: { width: 960, height: 540 } },
  71,
)
