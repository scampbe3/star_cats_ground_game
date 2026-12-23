import * as T from 'three'
import { duration as vexSeconds, cuts } from './vex.js'
import { chaseSpeed, interceptTime, airVolleyTime } from './vex-hunt.js'
import { strikes, blockTime } from './blade.js'
import { previewFall } from './death.js'
import { cadence, walkPace } from './motion.js'
import { makeActor } from './model.js'
import { sampleClimb } from './climb.js'
import { addCover } from './cover.js'
import { createJets, exhaust, gravity, jumpRise, boostSpeed, doubleRise } from './jets.js'
import {
  grenadeMesh,
  grenadeOffset,
  grenadeVelocity,
  sentry,
  placeSentry,
  dropTime,
  dropRelease,
  dropDistance,
} from './equipment.js'
const $ = (id) => document.getElementById(id),
  PI = Math.PI

// Use the same poses and root travel for the viewer and GLB exporter.
const rise = 1.45,
  reach = 0.47
const vexClips = (pistols) => {
  const cycles = [
    ['Ready', 3.4],
    ['Run', 1 / cadence(false, 2.6)],
    ['Strafe', 1 / cadence(false, 2.4, 1, 0)],
    ['Sprint', 1 / cadence(false, 5.8, 0, 1, 0, 1)],
  ]
  if (!pistols) cycles.push(['Pursuit', 1 / cadence(false, chaseSpeed, 0, 1, 0, 1)])
  const actions = pistols
    ? [['Volley', 'shoot']]
    : [
        ['Sword dance', 'combo', cuts],
        ['Cross guard', 'guard'],
        ['Rush', 'dash'],
        ['Dive', 'plunge'],
      ]
  actions.push(
    pistols ? ['Aerial volley', 'airVolley'] : ['Intercept', 'intercept', [interceptTime]],
  )
  if (pistols) actions.push(['Rapid fire', 'rapid'])
  actions.push(
    ['Sidestep', 'dodge'],
    ['Aerial dodge', 'leap'],
    ['Roll', 'roll'],
    ['Stagger', 'stagger'],
  )
  if (!pistols) actions.push(['Parried', 'parried'])
  return [
    ...cycles.map(([name, seconds]) => ({ name, seconds, loop: true })),
    ...actions.map(([name, mode, steps]) => ({
      name,
      mode,
      steps,
      seconds: steps ? steps.reduce((a, b) => a + b, 0) : vexSeconds[mode],
      loop: false,
    })),
    { name: 'Death', seconds: 1.42, loop: false },
    { name: 'Blast Fall', seconds: 1.85, loop: false },
  ]
}
function duelClip(actor, o, mode, steps, t, u) {
  let step = 0
  if (steps) {
    while (step < steps.length - 1 && t >= steps[step]) t -= steps[step++]
    u = Math.min(1, t / steps[step])
  }
  o.vex = { mode, u, step, side: 1 }
  if (mode === 'rapid' || mode === 'shoot') {
    o.vex.target = actor.root.localToWorld(new T.Vector3(0, 1.08, 14))
  }
  if (mode === 'intercept') Object.assign(o.vex, { mode: 'dash', hunting: true, huntAttack: true })
  if (mode === 'airVolley') {
    const flight = 0.88 * airVolleyTime,
      t = T.MathUtils.clamp((u - 0.06) * airVolleyTime, 0, flight)
    actor.root.position.y = 0.5 * gravity * t * (flight - t)
    o.air = T.MathUtils.smoothstep(actor.root.position.y, 0, 0.43)
    o.vex.target = actor.root.localToWorld(
      new T.Vector3(0, 1.08 - actor.root.position.y, 13 - 8 * u),
    )
  }
  if (mode === 'roll') o.roll = u
  if (mode === 'plunge' || mode === 'leap') {
    const dive = mode === 'plunge'
    const travel = T.MathUtils.clamp(dive ? (u - 0.12) / 0.6 : u, 0, 1)
    actor.root.position.y = 4 * travel * (1 - travel) * (dive ? 2.47 : 1.55)
    o.air = T.MathUtils.smoothstep(actor.root.position.y, 0, 0.43)
  }
}
export function clipList(cat, blade = false, brute = false, vex = false, pistols = false) {
  if (vex) return vexClips(pistols)
  const clips = [
    ['Ready', 4],
    ['Run', 1 / cadence(cat, cat ? walkPace() : 2.6)],
    ['Strafe', 1 / cadence(cat, cat ? 0.76 * walkPace(1) : 2.4, 1, 0)],
    ['Aim', 3],
    [brute ? 'Trishot' : 'Fire', 1],
    ['Reload', 1.2],
    ['Dash', 1.4],
    ['Jump', 1.51],
  ]
  clips.push(
    ['Crouch', 1.68],
    ['Crouch walk', 1 / cadence(cat, cat ? 1.8 : 1.5, 0, 1, 1, 0)],
    ['Sprint', 1 / cadence(cat, cat ? 7.25 : 5.8, 0, 1, 0, 1)],
    ['Climb', 1.02, false],
    ['Roll', 0.68, false],
    [brute ? 'Wrist rocket' : 'Throw', 0.82, false],
    ['Jet Jump', 1.86],
    ['Sprint Diagonal', 1 / cadence(cat, cat ? 6.4 : 5.1, Math.SQRT1_2, Math.SQRT1_2, 0, 1)],
    ['Death', 1.42, false],
    ['Blast Fall', 1.85, false],
  )
  if (blade)
    clips.splice(
      4,
      2,
      ...Object.values(strikes).map((s) => [
        s.title,
        s.seconds,
        s !== strikes.plunge && s !== strikes.sweep && s !== strikes.heavy,
      ]),
    )
  if (cat) clips.push(['Low Ready', 4], ['Turret drop', dropTime, false])
  if (blade) clips.push(['Timed block', blockTime, false])
  return clips
    .filter(([name]) => cat || (name !== 'Jet Jump' && name !== 'Dash'))
    .map(([name, seconds, loop = true]) => ({ name, seconds, loop }))
}
export function poseClip(actor, { name, seconds, mode, steps }, u) {
  const t = u * seconds,
    wave = Math.sin(u * 2 * PI)
  const o = { t, phase: u, loop: u, pistol: actor.cat ? 0 : actor.primary || 0 },
    cat = actor.cat
  if (name === 'Death' || name === 'Blast Fall') return previewFall(actor, t, name === 'Blast Fall')
  actor.death = null
  const p = actor.root.position
  p.set(0, 0, 0)
  const kind = Object.keys(strikes).find((k) => strikes[k].title === name)
  if (kind) {
    o.slash = { kind, u }
    if (kind === 'sweep') {
      const speed = 0.85 * walkPace()
      o.slash.walking = true
      Object.assign(o, {
        move: 1,
        forward: -1,
        speed,
        phase: (t * cadence(true, speed, 0, -1)) % 1,
      })
    }
    if (kind === 'plunge') {
      o.air = u >= 0.59 ? 0 : Math.sin((PI * u) / 0.59)
      p.y = o.air * 0.9
    }
  }
  switch (name) {
    case 'Ready':
      o.pitch = -0.25
      break
    case 'Low Ready':
      o.relax = 1
      o.pitch = -0.12
      break
    case 'Run':
      Object.assign(o, { move: 1, speed: cat ? walkPace() : 2.6 })
      break
    case 'Strafe':
      Object.assign(o, { move: 1, forward: 0, side: 1, speed: cat ? 0.76 * walkPace(1) : 2.4 })
      break
    case 'Aim':
      Object.assign(o, { pitch: wave * 0.48, aim: 1 })
      break
    case 'Wrist rocket':
      o.rocket = u
      break
    case 'Trishot':
    case 'Fire':
      // Rest for one sample before firing so playback can loop.
      Object.assign(o, {
        aim: 1,
        kick: cat
          ? t >= 0.18 && t < 0.76
            ? 1.22 * Math.exp(-(t - 0.18) * 22)
            : 0
          : t > 0 && t <= 0.625
            ? Math.exp((-((Math.round(t * 120) - 1) % 15) * 25) / 120)
            : 0,
      })
      break
    case 'Reload':
      o.reload = Math.min(1, u * 1.13)
      break
    case 'Dash':
      Object.assign(o, { dash: Math.max(0, wave), move: 0.94, phase: (u * 2) % 1 })
      break
    case 'Jump': {
      const flight = Math.min(1, 2 * u)
      p.y = jumpRise * 4 * flight * (1 - flight)
      o.air = Math.min(1, p.y * 1.11) ** 0.8
      const impact = T.MathUtils.clamp(((u - 0.5) * seconds) / 0.295, 0, 1)
      o.land = Math.sin(PI * impact) ** 1.5 * (1.48 - impact)
      break
    }
    case 'Crouch':
      o.crouch = T.MathUtils.smoothstep(u, 0.05, 0.24) * (1 - T.MathUtils.smoothstep(u, 0.74, 0.95))
      break
    case 'Crouch walk':
      Object.assign(o, { move: 1, speed: cat ? 1.8 : 1.5, crouch: 1 })
      break
    case 'Sprint':
      Object.assign(o, { move: 1, speed: cat ? 7.25 : 5.8, sprint: 1 })
      break
    case 'Pursuit':
      Object.assign(o, {
        move: 1,
        speed: chaseSpeed,
        sprint: 1,
        vex: { mode: 'idle', hunting: true },
      })
      break
    case 'Roll':
      o.roll = u
      break
    case 'Throw':
      o.toss = u
      break
    case 'Turret drop':
      o.drop = u
      break
    case 'Timed block':
      o.block = u
      break
    case 'Jet Jump': {
      const g = gravity,
        apex = Math.sqrt((2 * jumpRise) / g),
        after = t - apex
      p.y = Math.max(0, jumpRise + boostSpeed * Math.max(0, after) - (g * after * after) / 2)
      o.air = Math.min(1, p.y * 1.11) ** 0.8
      o.jet = after >= 0 ? Math.max(0, 1 - after / 0.32) : 0
      o.exhaust =
        after >= 0 && p.y > 0 ? exhaust(o.jet, after > boostSpeed / g ? doubleRise - p.y : 0) : 0
      const landing = (boostSpeed + Math.sqrt(boostSpeed ** 2 + 2 * g * jumpRise)) / g
      const impact = T.MathUtils.clamp((after - landing) / 0.295, 0, 1)
      o.land = Math.sin(PI * impact) ** 1.5 * (1.48 - impact)
      break
    }
    case 'Sprint Diagonal':
      Object.assign(o, {
        move: 1,
        forward: Math.SQRT1_2,
        side: Math.SQRT1_2,
        speed: cat ? 6.4 : 5.1,
        sprint: 1,
      })
      break
    case 'Climb':
      // Raise the bore over the lip as the sling takes the carbine.
      o.pitch = 0.45 * (1 - T.MathUtils.smoothstep(u, 0.1, 0.2))
      o.climb = sampleClimb(u, rise, reach)
      p.set(0, o.climb.y + rise, o.climb.z + reach)
      break
  }
  if (actor.vex && mode) duelClip(actor, o, mode, steps, t, u)
  actor.pose(o)
  actor.root.updateMatrixWorld(true)
  return o
}

export function createLab(canvas) {
  let scene = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 1, 0.01, 100)
  const actors = [
      makeActor(true),
      makeActor(false),
      makeActor(false, true),
      makeActor(false, false, true),
    ],
    skeletons = []
  const sets = [clipList(true), clipList(false), clipList(false, false, true), vexClips(false)]
  const jets = createJets(scene, actors[0])
  const grenade = grenadeMesh()
  const machine = sentry()
  machine.root.position.z = dropDistance
  const throwHands = actors.map((a) => a.skin.skeleton.getBoneByName('handL'))
  scene.add(grenade, machine.root)
  const ledge = new T.Group()
  scene.add(ledge)
  function showLedge(visible) {
    if (visible && !ledge.children.length) {
      // Reuse a flight-deck crate. Its front edge matches the palm targets.
      addCover(ledge, [{ x: 0, z: reach + 1.55 / 2, w: 1.55, d: 1.55, h: rise, id: 3 }])
      const base = new T.Mesh(new T.BoxGeometry(1.51, 0.105, 1.51), pad.material)
      base.position.set(0, -0.0525, reach + 1.55 / 2)
      ledge.add(base)
    }
    ledge.visible = visible
  }
  scene.background = new T.Color(0x15293c)
  scene.fog = new T.FogExp2(0x15293c, 0.122)
  scene.add(new T.HemisphereLight(0xe4f5ff, 0xffecd8, 1.96))
  const light = new T.DirectionalLight(0xffe2bb, 2.36)
  light.position.set(-2.5, 4, 3)
  light.castShadow = true
  Object.assign(light.shadow.camera, {
    left: -2.7,
    right: 2.7,
    top: 3.8,
    bottom: -2,
    near: 0.1,
    far: 12,
  })
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.mapSize.set(1024, 1024)
  light.shadow.normalBias = 0.008
  light.shadow.bias = -0.00028
  const rim = new T.DirectionalLight(0x7dcfff, 3.25)
  rim.position.set(2, 3, -3)
  scene.add(light, rim)
  const plane = new T.Mesh(
    new T.PlaneGeometry(200, 200),
    new T.MeshStandardMaterial({ color: 0x122132 }),
  )
  plane.rotation.x = -PI / 2
  plane.position.y = -0.106
  scene.add(plane)
  const grid = new T.GridHelper(50, 100, 0x47637e, 0x243e53)
  grid.position.y = -0.105
  scene.add(grid)
  const pad = new T.Mesh(
    new T.CylinderGeometry(1.26, 1.32, 0.105, 96),
    new T.MeshStandardMaterial({ color: 0x334a5c, roughness: 0.65 }),
  )
  pad.position.y = -0.0525
  pad.receiveShadow = true
  scene.add(pad)
  for (let r of [1.1, 1.2]) {
    const ring = new T.Mesh(
      new T.RingGeometry(r - 0.009, r, 112),
      new T.MeshBasicMaterial({ color: r > 1.14 ? 0xa5faff : 0x5c728c, side: T.DoubleSide }),
    )
    ring.rotation.x = -PI / 2
    ring.position.y = 0.002
    scene.add(ring)
  }
  let index = 0,
    clip = 0,
    slow = false,
    bones = false,
    paused = false,
    u = 0,
    angle = 0.69,
    tilt = 0.11,
    y = 0.94,
    zoom = 3.84,
    drag = null
  for (let a of actors) {
    let sk = new T.SkeletonHelper(a.rig)
    sk.material.depthTest = false
    sk.material.depthWrite = false
    sk.material.transparent = true
    sk.renderOrder = 99
    scene.add(a.root, sk)
    skeletons.push(sk)
  }
  function sync() {
    if (clip >= sets[index].length) {
      clip = 0
      u = 0
      paused = false
    }
    showLedge(sets[index][clip].name === 'Climb')
    $('playhead').value = u
    for (let i = 0; i < actors.length; i++) {
      actors[i].root.visible = i === index
      skeletons[i].visible = i === index && bones
      $(['crimson', 'aegis', 'brute', 'vex'][i]).classList.toggle('active', i === index)
    }
    $('labweapon').hidden = index === 2
    $('labweapon').textContent =
      index === 3
        ? actors[3].primary
          ? 'Pistols'
          : 'Swords'
        : index
          ? actors[1].primary
            ? 'Pistol'
            : 'Rifle'
          : actors[0].primary
            ? 'Katana'
            : 'Shotgun'
    $('actorname').textContent = ['ROSE', 'JACKAL', 'BRUTE', 'VEX'][index]
    $('slow').classList.toggle('active', slow)
    $('bones').classList.toggle('active', bones)
    $('freeze').textContent = paused ? 'Play' : 'Pause'
    Array.from($('clips').children).forEach((b, i) => {
      b.hidden = i >= sets[index].length
      b.textContent = b.hidden ? '' : sets[index][i].name.replace('Timed block', 'Katana guard')
      b.classList.toggle('active', i === clip)
    })
  }
  clipList(true, true).forEach(({ name: text }, i) => {
    let b = document.createElement('button')
    b.textContent = text
    b.onclick = () => {
      clip = i
      u = 0
      paused = false
      sync()
    }
    $('clips').append(b)
  })
  $('labweapon').onclick = () => {
    const a = actors[index]
    a.setPrimary(1 - a.primary)
    sets[index] = clipList(a.cat, a.cat && a.primary, a.brute, a.vex, a.primary === 1)
    clip = 0
    u = 0
    paused = false
    sync()
  }
  function switchActor(next) {
    const name = sets[index][clip].name
    index = next
    clip = sets[next].findIndex((c) => c.name === name)
    if (clip < 0) {
      clip = 0
      u = 0
      paused = false
    }
    sync()
  }
  $('crimson').onclick = () => switchActor(0)
  $('aegis').onclick = () => switchActor(1)
  $('brute').onclick = () => switchActor(2)
  $('vex').onclick = () => switchActor(3)
  $('slow').onclick = () => {
    slow = !slow
    sync()
  }
  $('bones').onclick = () => {
    bones = !bones
    sync()
  }
  $('freeze').onclick = () => {
    if (paused && u === 1) u = 0
    paused = !paused
    sync()
  }
  $('playhead').oninput = (e) => {
    paused = true
    u = +e.target.value
    sync()
  }
  canvas.addEventListener('pointerdown', (e) => {
    if ($('lab').hidden) return
    drag = [e.clientX, e.clientY, e.button]
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return
    if (drag[2] === 2) y = T.MathUtils.clamp(y + (e.clientY - drag[1]) * 0.002 * zoom, 0, 1.98)
    else {
      angle -= (e.clientX - drag[0]) * 0.011
      tilt = T.MathUtils.clamp(tilt + (e.clientY - drag[1]) * 0.008, -0.23, 1.48)
    }
    drag[0] = e.clientX
    drag[1] = e.clientY
  })
  canvas.onlostpointercapture = () => (drag = null)
  canvas.onpointerup = () => (drag = null)
  canvas.onwheel = (e) => {
    if (!$('lab').hidden) zoom = T.MathUtils.clamp(zoom * Math.exp(e.deltaY * 0.001), 0.76, 7)
  }
  sync()
  return (renderer, dt) => {
    const current = sets[index][clip]
    if (!paused) {
      u += (dt * (slow ? 0.25 : 1)) / current.seconds
      if (current.loop) u %= 1
      else if (u >= 1) {
        u = 1
        paused = true
        sync()
      }
      $('playhead').value = u
    }
    const elapsed = u * current.seconds
    machine.root.visible = current.name === 'Turret drop'
    if (machine.root.visible) {
      poseClip(actors[index], current, Math.min(u, dropRelease / dropTime))
      placeSentry(machine, elapsed, throwHands[index])
    }
    grenade.visible = current.name === 'Throw' && u > 0.07 && elapsed < 0.68
    if (grenade.visible) {
      // Sample the release pose even if the user scrubbed past the throw.
      poseClip(actors[index], current, Math.min(u, 0.5 / current.seconds))
      grenade.position.copy(grenadeOffset).applyMatrix4(throwHands[index].matrixWorld)
      const flight = Math.max(0, elapsed - 0.5)
      grenade.position.addScaledVector(grenadeVelocity(PI), flight)
      grenade.position.y -= 8.9 * flight ** 2
      grenade.rotation.x = flight * 14
      grenade.scale.setScalar(T.MathUtils.smoothstep(u, 0.07, 0.17))
    }
    const pose = poseClip(actors[index], current, u)
    jets(pose.exhaust || 0, elapsed)
    cam.aspect = innerWidth / innerHeight
    cam.updateProjectionMatrix()
    cam.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.135, 0, innerWidth, innerHeight)
    const aerial = current.name === 'Dive' || current.name === 'Aerial volley'
    const climb = ledge.visible,
      jump = aerial || ['Jump', 'Aerial dodge'].includes(current.name)
    const boost = current.name === 'Jet Jump',
      roll = current.name === 'Roll',
      toss = current.name === 'Throw' || current.name === 'Wrist rocket'
    const fall = actors[index].death
    const sword = (!index && actors[0].primary) || (index === 3 && !actors[3].primary)
    const block = current.name === 'Timed block'
    const height = aerial
      ? y + 1.01
      : fall
        ? y - 0.08 + 0.75 * (fall.pos.y - 0.96)
        : y + (boost ? 1.18 : climb ? 0.5 * rise : jump ? 0.59 : block ? 0.25 : sword ? 0.44 : 0)
    const distance =
      zoom *
      (aerial
        ? 2.38
        : fall
          ? fall.blast
            ? 1.53
            : 1.26
          : boost
            ? 2.07
            : block
              ? 1.39
              : sword
                ? jump
                  ? 2.04
                  : 1.63
                : toss
                  ? 1.12
                  : climb
                    ? 1.78
                    : jump
                      ? 1.56
                      : clip === 5 || clip === 3
                        ? 1.065
                        : 1)
    // Lift and widen the key light for the higher shots. Scale the fog so
    // backing the camera up to fit the jump won't dim the model.
    scene.fog.density = boost ? 0.047 : climb ? 0.057 : jump ? 0.072 : sword ? 0.079 : 0.122
    if (climb) light.position.set(4, 5, 2.5)
    else light.position.set(-2.5, 4, 3)
    // A side view keeps the grab visible above the ledge.
    const azimuth =
        angle +
        (climb
          ? 1.085
          : roll
            ? 0.78
            : toss
              ? 0.28
              : machine.root.visible
                ? 0.45
                : block
                  ? -0.86
                  : 0),
      targetZ = climb ? 0.5 : machine.root.visible ? 0.16 : 0
    cam.position.set(
      distance * Math.sin(azimuth) * Math.cos(tilt),
      Math.max(0.075, height + distance * Math.sin(tilt)),
      targetZ + distance * Math.cos(azimuth) * Math.cos(tilt),
    )
    if (fall) {
      plane.position.y = -0.004
      grid.position.y = -0.003
      plane.receiveShadow = true
      cam.position.add(new T.Vector3(fall.pos.x, 0.65, fall.pos.z))
      cam.lookAt(fall.pos.x, height, fall.pos.z)
      light.position.x += fall.pos.x
      light.position.z += fall.pos.z
      light.target.position.set(fall.pos.x, 0, fall.pos.z)
    } else {
      plane.position.y = -0.106
      grid.position.y = -0.105
      plane.receiveShadow = false
      light.target.position.set(0, 0, 0)
      cam.lookAt(0, height, targetZ)
    }
    light.target.updateMatrixWorld(true)
    renderer.render(scene, cam)
  }
}
