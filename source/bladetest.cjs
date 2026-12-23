const assert = require('node:assert/strict')
require('./test.cjs')(async (page) => {
  const report = await page.evaluate(() => {
    const game = document.getElementById('game')
    game.requestPointerLock = () => {}
    qa.audio.start = qa.audio.play = () => {}
    const key = (code, down = true) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
    const tap = (code) => {
      key(code)
      key(code, false)
    }
    const mouse = (down) =>
      game.dispatchEvent(new MouseEvent(down ? 'mousedown' : 'mouseup', { bubbles: true, button: 0 }))
    const click = () => {
      mouse(true)
      mouse(false)
    }
    const swap = () =>
      game.dispatchEvent(new WheelEvent('wheel', { deltaY: 110, bubbles: true, cancelable: true }))
    const { player } = qa.state,
      p = player.root.position
    let g, sequence, foe
    const check = (truth, text) => {
      if (!truth)
        throw Error(text + ' ' + JSON.stringify({ sequence, shots: g.shots, p: p.toArray(), life: foe.life }))
    }
    const reset = (z = -1.89) => {
      qa.start()
      g = qa.state.g
      sequence = []
      swap()
      check(g.primary === 1 && g.capacity === 0 && !g.reload, 'Blade swap')
      foe = qa.state.foes[0]
      foe.life = foe.max = 500
      foe.root.position.copy(p)
      foe.root.position.z += z
      foe.pose({})
    }
    const result = []
    for (const hz of [20, 30, 60, 120]) {
      const step = (seconds) => {
        for (let i = 0; i < Math.round(seconds * hz); i++) {
          const s = g.slash
          qa.movePlayer(1 / hz)
          if (g.slash && s !== g.slash) sequence.push(g.slash.kind)
        }
      }
      reset()
      mouse(true)
      step(0.9)
      mouse(false)
      check(foe.life === 460 && g.shots === 1 && !g.chain && !g.slash, 'Held LMB')
      click()
      step(0.8)
      check(sequence.join() === 'light,light', 'Singles')
      reset()
      click()
      click()
      step(1.13)
      click()
      step(0.3)
      click()
      step(0.9)
      check(sequence.join() === 'light,medium,light,medium', 'Doubles')
      reset()
      click()
      click()
      click()
      step(1.8)
      check(sequence.join() === 'light,medium,heavy', 'Combo')
      check(g.hits === 3 && foe.life === 245, 'Combo damage')
      check(Math.abs(p.z - 10.27) < 0.01, 'Differential travel')
      const travel = 14 - p.z
      // Backing up between clicks preserves both buffered follow-ups.
      reset()
      click()
      step(0.15)
      key('KeyS')
      click()
      click()
      step(1.7)
      key('KeyS', false)
      check(sequence.join() === 'light,medium,heavy', 'Backpedal during combo')
      reset()
      click()
      step(0.43)
      key('KeyS')
      click()
      step(0.54)
      click()
      step(0.85)
      key('KeyS', false)
      check(sequence.join() === 'light,medium,heavy', 'Backpedal between cuts')
      reset()
      click()
      step(0.6)
      key('KeyS')
      click()
      step(0.65)
      key('KeyS', false)
      check(sequence.join() === 'light,sweep', 'Sweep after combo window')
      reset(-3.1)
      key('KeyW')
      key('ShiftLeft')
      click()
      step(0.1)
      key('KeyW', false)
      key('ShiftLeft', false)
      step(0.66)
      check(foe.life === 422 && sequence.join() === 'lunge' && p.z < 9.5, 'Dash attack')
      const dash = 14 - p.z
      reset(1.93)
      key('KeyS')
      step(0.06)
      key('KeyS', false)
      step(0.6)
      const back = p.z
      reset(1.93)
      key('KeyS')
      click()
      step(0.06)
      key('KeyS', false)
      step(0.6)
      check(foe.life === 440 && sequence.join() === 'sweep' && Math.abs(p.z - back) < 1e-6, 'Sweep')
      reset()
      tap('Space')
      step(0.26)
      click()
      step(0.95)
      check(g.grounded && foe.life === 406 && sequence.join() === 'plunge', 'Downstroke')
      tap('KeyR')
      step(0.15)
      swap()
      check(g.primary === 0 && g.ammo === 5, 'Return to gun')
      const { eq } = qa.state
      const sentry = () => {
        reset()
        check(eq.deploy(), 'Sentry drop')
        eq.turret.cooldown = 10
        step(0.65)
        return eq.turret
      }
      const t = sentry()
      foe.life = 0
      g.safe = 3
      t.root.position.z = p.z - 1.89
      click()
      click()
      click()
      step(0.34)
      check(t.hp === 60, 'Sentry light cut')
      step(0.45)
      check(!t.hp && !eq.turret, 'Sentry rising cut')
      step(0.85)
      check(!t.hp && !eq.turret && !g.hits, 'Sentry destruction or friendly accuracy')
      const remote = sentry()
      remote.root.position.z = foe.root.position.z = p.z - 4.1
      click()
      step(0.8)
      check(foe.life === 500 && remote.hp === 100, 'Short reach')
      const hidden = sentry()
      const wall = qa.boxes.find((b) => b.x === 4.57 && b.z === -8.42)
      check(wall, 'Missing arena wall')
      {
        p.set(wall.x, wall.base, wall.z + 0.42 + wall.d / 2)
        foe.root.position.set(wall.x, p.y, wall.z - 0.42 - wall.d / 2)
        hidden.root.position.copy(foe.root.position)
        click()
        step(0.5)
        check(foe.life === 500 && hidden.hp === 100, 'Through wall')
      }
      result.push({ hz, travel, dash })
    }
    reset()
    const local = (node) => player.root.worldToLocal(node.getWorldPosition(p.clone()))
    const joint = (name) => local(player.rig.getObjectByName(name))
    for (const relax of [0, 1]) {
      player.pose({ relax })
      const ready = local(player.muzzle),
        hand = joint('handR')
      check(
        hand.y > 0.85 &&
          hand.y < 1.15 &&
          ready.y > 0.25 &&
          ready.y < hand.y - 0.35 &&
          ready.x < hand.x - 0.7 &&
          ready.z > hand.z + 0.35,
        'Low guard',
      )
    }
    for (const side of [0, 1, -1]) {
      for (let frame = 0; frame < 60; frame++) {
        player.pose({
          move: 1,
          forward: side ? 0 : 1,
          side,
          speed: side ? 3.53419 : 4.8505,
          phase: frame / 60,
        })
        const hand = joint('handR'),
          tip = local(player.muzzle)
        check(hand.x - tip.x > 0.7 && hand.z - tip.z > 0.35 && hand.y - tip.y > 0.12, 'Low moving carry')
      }
    }
    // Check the whole change of direction through a 285 ms dash. Both
    // ends meet the jumping pose and the middle meets the sprint carry.
    const edge = () => local(player.muzzle).sub(local(player.gun)).normalize()
    for (const move of [0, 1]) {
      let previous, base
      for (let i = 0; i <= 34; i++) {
        player.pose({ air: 1, move, dash: Math.sin((Math.PI * i) / 34), phase: 0.32 })
        const v = edge()
        if (!i) base = v
        else check(v.angleTo(previous) < 0.105, 'Abrupt change of airborne blade angle')
        if (i === 17) check(v.angleTo(base) > 0.45, 'Missing dash weight')
        if (i === 34) check(v.angleTo(base) < 1e-5, 'Air dash exit')
        previous = v
      }
    }
    for (let frame = 0; frame < 60; frame++) {
      player.pose({ move: 1, speed: 7.25, sprint: 1, phase: frame / 60 })
      const shoulder = joint('armR'),
        elbow = joint('forearmR'),
        wrist = joint('handR'),
        tip = local(player.muzzle)
      const bend = elbow.clone().sub(shoulder).angleTo(wrist.clone().sub(elbow))
      check(wrist.x - tip.x > 0.52 && wrist.z - tip.z > 0.7, 'Blade should trail to the right')
      check(elbow.z <= wrist.z + 0.02 && bend > 0.45 && bend < 1.35, 'Sprint elbow bend')
    }
    return result
  })
  console.log(report)
  assert.equal(report.length, 4)
}, 'index')
