import { editor, getView, changeMode } from './editor.js'
import { editing } from './placements.js'
import { createVex } from './vex.js'
import { vexTrails } from './vex-trails.js'
import { canalX } from './span.js'
import { survivalSpots, deploySpecialists } from './survival.js'
import { raid, deployRaid, nextObjective, approach, stationSpawn } from './raid.js'
import { showComment, updateComms } from './comms.js'
import { loadouts } from './pack-arms/loadouts.js'
import { makeDrone } from './drone.js'
import { alloy } from './alloy.js'
import {
  pressBlade,
  advanceBlade,
  bladeCombat,
  interruptBlade,
  bladeMotion,
  breakerVelocity,
} from './melee.js'
import { blockTime } from './blade.js'
import { cost, spend, groundStamina, toggleGuard, drainGuard, catchHit, inParryWindow } from './stamina.js'
const classicHouses = new URLSearchParams(location.search).get('houses') === 'classic'
const duelStart = (drop) => drop === 2 && !classicHouses
let bladeTick, duelist, redTrails
import { beginFall, advanceFall } from './death.js'
import * as T from 'three'
import { floorAt, ledgeAt, inGrabRange, travel, pullUp, steps } from './travel.js'
import { laser, turnPulse, pulseSpeed, pulseLength, muzzleFlash } from './laser.js'
import { optimizeFoes } from './detail.js'
import { createSentinels, arena } from './sentinels.js'
import { createEquipment, secondaryCooldowns } from './equipment.js'
import { toggleLock, trackLock } from './targeting.js'
import { createJets, exhaust } from './jets.js'
import { hitZones, firePattern, primaryStats, onTarget, shotgunTrigger, resetTrigger } from './arsenal.js'
import { chargingEffect } from './charge.js'
import { cadence, walkPace, sprintPace } from './motion.js'
import { assets, makeActor, triBores } from './model.js'
import { ground, slope, groundRange, waterAt, south, westLimit } from './ground.js'
import { world, boxes, nearby, X, Z, setRockslide, collisionShapes } from './world.js'
import { survey } from './survey.js'
import { draw, clear, exploreCharge } from './hud.js'
import { createLab } from './lab.js'
import { AudioFX } from './audio.js'
const $ = (id) => document.getElementById(id),
  V = (...a) => new T.Vector3(...a)
const { min, max, hypot, sin, cos, abs, PI, atan2, random, sqrt } = Math
const clamp = (v, lo = 0, hi = 1) => max(lo, min(hi, v)),
  damp = (a, b, s, dt) => a + (b - a) * (1 - Math.exp(-s * dt))
const canvas = $('game'),
  audio = new AudioFX()
let scene,
  renderer,
  cam,
  ships,
  player,
  lab,
  foes = [],
  pool = [],
  mode = 'title',
  lastScreen = 'title',
  g = {},
  keys = {},
  fire = false,
  aim = false,
  muted = false,
  clock = 0
let company,
  eq,
  jets,
  chargeFx,
  shots = [],
  fx = [],
  flashLight,
  perfTime = 0,
  perfFrames = 0,
  perfScale = 1
const obstacles = collisionShapes.map(
  ({ x, z, w, d, h, base }) => new T.Box3(V(x - w / 2, base, z - d / 2), V(x + w / 2, h, z + d / 2)),
)
const walls = obstacles.map((b) => b.clone().expandByScalar(0.17))
const ray = new T.Ray(),
  point = V()
const seen = new Uint32Array(collisionShapes.length),
  along = [],
  walker = V()
let stamp = 0
// Bins extend 1.6 m past each obstacle. Sampling at 2.4 m intervals
// covers the entire segment even with the 17 cm chase camera padding.
function crossed(p, d, l) {
  if (l < 1.35) return nearby(p)
  stamp = (stamp + 1) >>> 0
  if (!stamp) {
    seen.fill(0)
    stamp = 1
  }
  along.length = 0
  const steps = Math.ceil(l / 2.4)
  for (let i = 0; i <= steps; i++) {
    walker.copy(p).addScaledVector(d, (l * i) / steps)
    for (const b of nearby(walker))
      if (seen[b.id] !== stamp) {
        seen[b.id] = stamp
        along.push(b)
      }
  }
  return along
}
function range(p, dir, limit = 120, padded = false) {
  ray.set(p, dir)
  let len = limit
  const shapes = padded ? walls : obstacles
  const x = p.x + dir.x * limit,
    z = p.z + dir.z * limit
  const l = min(x, p.x),
    r = max(x, p.x),
    n = min(z, p.z),
    s = max(z, p.z)
  const list = crossed(p, dir, limit)
  for (const item of list) {
    const box = shapes[item.id]
    if (box.max.x < l || box.min.x > r || box.max.z < n || box.min.z > s) continue
    if (ray.intersectBox(box, point)) len = min(len, point.distanceTo(p))
  }
  return groundRange(p, dir, len, padded ? 0.155 : 0)
}
const clearLine = (p, q, thick = false) => {
  let d = q.clone().sub(p),
    l = d.length()
  return range(p, d.normalize(), l, thick) > l - 0.01
}
function collide(pos, r = 0.38, height = 0.01, falling = null, planted = true, oldX = pos.x, oldZ = pos.z) {
  pos.x = clamp(pos.x, r - westLimit(pos.z), X - r)
  pos.z = clamp(pos.z, -Z + r, south - r)
  for (let b of nearby(pos)) {
    if (
      height >= b.h - 0.004 ||
      b.base >= pos.y + 1.91 ||
      (planted && (b.step || b.bridge) && b.h <= height + 0.361)
    )
      continue
    const dx = pos.x - clamp(pos.x, b.x - b.w / 2, b.x + b.w / 2),
      dz = pos.z - clamp(pos.z, b.z - b.d / 2, b.z + b.d / 2),
      l = hypot(dx, dz)
    // Ease the collision radius in when the boots clear the far edge.
    const wall = falling !== null && b.h - b.base > 1.2 ? 0.47 : r
    const margin = falling ? wall * min(1, (b.h - height) / 0.34) : wall
    // A fast airborne approach can cross the entire eased margin in
    // one substep. Resolve from the face crossed, even at zero distance.
    if (l <= 0.00001 && margin > 0) {
      const sx = abs(oldX - b.x) - b.w / 2,
        sz = abs(oldZ - b.z) - b.d / 2
      if (sx >= sz) pos.x = b.x + (oldX < b.x ? -1 : 1) * (b.w / 2 + margin)
      else pos.z = b.z + (oldZ < b.z ? -1 : 1) * (b.d / 2 + margin)
    } else if (l < margin) {
      pos.x += dx * (margin / l - 1)
      pos.z += dz * (margin / l - 1)
    }
  }
}
const glowTex = (() => {
  let a = document.createElement('canvas')
  a.width = a.height = 96
  let c = a.getContext('2d'),
    gr = c.createRadialGradient(48, 48, 0, 48, 48, 48)
  for (let [r, x] of [
    [0, 1],
    [0.17, 0.78],
    [0.38, 0.28],
    [0.7, 0.075],
    [1, 0],
  ])
    gr.addColorStop(r, 'rgba(255,255,255,' + x + ')')
  c.fillStyle = gr
  c.fillRect(0, 0, 96, 96)
  return new T.CanvasTexture(a)
})()
const beamGeo = new T.BoxGeometry(1, 1, 1),
  sparks = new T.OctahedronGeometry(1),
  mats = {}
function basic(color) {
  return (mats[color] ??= new T.MeshBasicMaterial({ color, fog: false }))
}
function glow(p, color, size) {
  let a = new T.Sprite(
    new T.SpriteMaterial({
      map: glowTex,
      blending: T.AdditiveBlending,
      color,
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  )
  a.scale.setScalar(size)
  a.position.copy(p)
  scene.add(a)
  return a
}
function effect(a, time, vel, fade = false, follow = null) {
  fx.push({ a, time, max: time, vel, fade, follow, opacity: a.material.opacity, scale: a.scale.clone() })
}
function burst(p, color, n = 8, force = 1) {
  effect(glow(p, color, 1.04 * force), 0.19, null, true)
  for (let i = 0; i < n; i++) {
    let v = V(random() - 0.5, random() - 0.19, random() - 0.5).multiplyScalar((3 + random() * 4.8) * force)
    let a = new T.Mesh(sparks, basic(i % 3 ? color : 0xffedab))
    a.position.copy(p)
    a.scale.set(0.025, 0.023, 0.055 + random() * 0.085).multiplyScalar(force)
    a.lookAt(p.clone().add(v))
    scene.add(a)
    effect(a, 0.22 + random() * 0.31, v)
  }
}
function tracer(p, q, color, r = 0.019) {
  const a = new T.Mesh(beamGeo, basic(color))
  a.position.lerpVectors(p, q, 0.5)
  a.scale.set(r, r, q.distanceTo(p))
  a.lookAt(q)
  scene.add(a)
  effect(a, 0.065)
}
function discard(a) {
  a.removeFromParent()
  if (a.isSprite || a.geometry === rippleMesh) a.material.dispose()
  for (let c of a.children) if (c.isSprite) c.material.dispose()
}
const rippleMesh = new T.RingGeometry(0.89, 1, 30)
function wade(actor, amount = 1) {
  const p = actor.root.position
  const level = waterAt(p.x, p.z)
  if (p.y >= level + 0.01 || !actor.root.visible || p.distanceToSquared(cam.position) > 1024) return
  const m = new T.Mesh(
    rippleMesh,
    new T.MeshBasicMaterial({ color: 0xdcfffa, transparent: true, opacity: 0.56, depthWrite: false }),
  )
  m.rotation.x = -PI / 2
  m.position.set(p.x, level + 0.015, p.z)
  if (level > 0) {
    // Wakes follow the stream incline. Keep them level at spill edges.
    const x = waterAt(p.x - 0.32, p.z) - waterAt(p.x + 0.32, p.z)
    const z = waterAt(p.x, p.z - 0.32) - waterAt(p.x, p.z + 0.32)
    if (abs(x) + abs(z) < 0.24) m.quaternion.setFromUnitVectors(V(0, 0, 1), V(x, 0.64, z).normalize())
  }
  m.scale.setScalar(0.16)
  scene.add(m)
  effect(m, 0.66, null, true)
  fx.at(-1).wake = amount
  audio.play(
    'splash',
    clamp(m.position.clone().project(cam).x, -1, 1),
    amount * min(1, 5 / max(0.1, cam.position.distanceTo(p))),
  )
}
function effects(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    let f = fx[i],
      a = f.a
    f.time -= dt
    if (f.time <= 0) {
      discard(a)
      fx.splice(i, 1)
      continue
    }
    if (f.follow) f.follow.getWorldPosition(a.position)
    if (f.vel) {
      f.vel.y -= 11 * dt
      a.position.addScaledVector(f.vel, dt)
    }
    if (f.wake) {
      a.material.opacity = (0.53 * f.time) / f.max
      a.scale.setScalar(0.16 + (1 - f.time / f.max) * f.wake * 0.76)
    } else if (f.fade) a.material.opacity = ((f.opacity ?? 1) * f.time) / f.max
    else {
      a.scale.copy(f.scale).multiplyScalar(f.time / f.max)
      if (!f.vel) a.scale.z = f.scale.z
    }
  }
  flashLight.intensity *= Math.exp(-35 * dt)
}
function addGroundActor(brute) {
  const e = makeActor(false, brute)
  shade(e)
  e.light = glow(V(), 0xff3340, 0.1)
  scene.add(e.root)
  pool.push(e)
}
function shade(actor) {
  let a = new T.Mesh(
    new T.PlaneGeometry(1.65, 1.35),
    new T.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.8,
      color: 0x050612,
      depthWrite: false,
    }),
  )
  a.rotation.x = -PI / 2
  a.renderOrder = 3
  scene.add(a)
  actor.shadow = a
}
function updateShadow(a) {
  const p = a.root.position,
    top = floorAt(p),
    surface = top ? top.h : 0
  a.shadow.position.copy(p).setY(surface + 0.024)
  a.shadow.quaternion.setFromUnitVectors(V(0, 0, 1), top?.terrain ? slope(p.x, p.z, V()) : V(0, 1, 0))
  a.shadow.scale.set(top ? min(1, top.w / 1.65) : 1, top ? min(1, top.d / 1.65) : 1, 1)
  a.shadow.material.opacity = 0.91 / (1 + 2 * max(0, p.y - surface))
}
function resize() {
  if (!renderer) return
  renderer.setPixelRatio(
    min(1.45, devicePixelRatio, Math.sqrt(2332800 / (innerWidth * innerHeight))) * perfScale,
  )
  renderer.setSize(innerWidth, innerHeight, false)
  cam.aspect = innerWidth / innerHeight
  cam.updateProjectionMatrix()
  $('hud').width = innerWidth * min(2, devicePixelRatio)
  $('hud').height = innerHeight * min(2, devicePixelRatio)
}
function cancelCharge() {
  resetTrigger(g)
  chargeFx(0, 0)
  audio.charge(0)
}
function screen(next) {
  mode = next
  for (let id of ['title', 'pause', 'result', 'lab']) $(id).hidden = next !== id
  $('prefs').hidden = next === 'play'
  fire = aim = false
  keys = {}
  g.map = false
  if (g.taps) g.taps.length = 0
  cancelCharge()
  clear()
  if (next !== 'play' && document.pointerLockElement) document.exitPointerLock()
  audio.pause(next === 'pause' || next === 'lab' || next === 'title')
}
function disband() {
  company?.dispose?.()
  company = null
}
function menu() {
  disband()
  setRockslide(false)
  player.gun.parent.position.y = 0.952
  player.death = null
  eq.clear()
  jets(0, 0)
  bladeTick()
  redTrails()
  player.setPrimary(0)
  g.floor = 0
  screen('title')
  for (let e of pool) {
    e.root.visible = e.shadow.visible = e.light.visible = false
  }
  for (let a of [...shots, ...fx]) discard(a.a)
  shots = []
  fx = []
  foes = []
  flashLight.intensity = 0
  player.root.visible = player.shadow.visible = true
  player.root.scale.setScalar(1)
  player.root.position.set(0.81, 0, 14)
  player.root.rotation.set(0, -0.66, 0)
  updateShadow(player)
}
// Survival formations also set the five combat tiers for Raid.
const waves = [
  { ground: 3, drones: 0, pistols: 0, rifle: 10, light: 7 },
  { ground: 4, drones: 1, pistols: 1, rifle: 12, light: 8 },
  { ground: 6, drones: 1, pistols: 1, rifle: 14, light: 9 },
  { ground: 6, drones: 2, pistols: 1, rifle: 15, light: 10 },
  { ground: 7, drones: 2, pistols: 2, rifle: 16, light: 11 },
]
const maxGround = max(...waves.map((w) => w.ground)),
  maxDrones = max(...waves.map((w) => w.drones))
const specialists = new Map()
// Start positions face the selected landmark.
const drops = [
  ['Arena', 0, 14, 0, -0.071],
  ['Outpost', stationSpawn.x, stationSpawn.z, (stationSpawn.turn * PI) / 2, -0.095, stationSpawn.y],
  ['Cliff houses', -82, -57, -0.31, 0.018],
  ['Switchbacks', 74, -48, -0.82, 0.112],
  ['Falls', 8, -51, 0.01, 0.28],
  ['Wreck 36', -1.5, 30.5, PI, 0.001],
  ['East pier', 43, 28.5, PI, -0.089],
  ['High bridge', 29, -95, PI / 2, -0.048],
  ['Tunnel', -93.4, -30, 1.28, 0.06],
]
function start(explore = false, drop = 0) {
  disband()
  player.gun.parent.position.y = 0.952
  player.death = null
  eq.clear()
  jets(0, 0)
  bladeTick()
  redTrails()
  for (let a of [...shots, ...fx]) discard(a.a)
  shots = []
  fx = []
  for (let e of pool) {
    e.root.visible = e.shadow.visible = e.light.visible = false
  }
  foes = []
  g = {
    hp: 100,
    primary: 0,
    draw: 0,
    secondary: 0,
    taps: [],
    chain: null,
    slash: null,
    magazines: [5, 0],
    readyAt: [0, 0],
    cooldowns: [0, 0],
    turret: null,
    toss: 0,
    trigger: null,
    lock: null,
    lockLost: 0,
    boots: true,
    jetTrail: false,
    jetApex: 0,
    lastContact: 0,
    rest: 0,
    jetAvailable: true,
    jetTime: 0,
    airCarry: false,
    roll: 0,
    rollWeight: 0,
    score: 0,
    time: 0,
    wave: 0,
    kills: 0,
    criticals: 0,
    shots: 0,
    hits: 0,
    stamina: 100,
    staminaLow: 0,
    block: false,
    parryUntil: 0,
    guardPose: 0,
    blockFlash: 0,
    perfectFlash: 0,
    yaw: 0,
    pitch: -0.071,
    velocity: V(),
    speedY: 0,
    phase: 0,
    move: 0,
    side: 0,
    forward: 1,
    aim: 0,
    grounded: true,
    jumpQueue: 0,
    coyote: 0,
    climb: null,
    crouch: 0,
    crouched: false,
    sprint: 0,
    sprinting: false,
    stepHold: 0,
    catchTime: 0,
    floor: 0,
    dash: 0,
    kick: 0,
    hurt: 0,
    damageTime: 0,
    hurtCd: 0,
    safe: 0,
    damageDir: 0,
    fireCd: 0,
    reload: 0,
    hit: 0,
    pop: 0,
    banner: 0,
    break: 0,
    shake: 0,
    air: 0,
  }
  player.root.position.set(0, 0, 14)
  player.root.rotation.set(0, PI, 0)
  player.root.visible = player.shadow.visible = true
  g.explore = explore === true
  g.raid = explore === 'raid'
  g.tier = 1
  g.drop = g.raid ? raid[0].drop : drop
  setRockslide(g.raid)
  // Keep the original five-wave formation and connected cottage lanes
  // available via ?houses=classic. Explore and Raid have their own routes.
  g.duel = !g.explore && !g.raid && duelStart(g.drop)
  g.waveCount = g.duel ? 1 : g.raid ? raid.length : waves.length
  if (g.drop) {
    const [, x, z, yaw, pitch, y = ground(x, z)] = drops[g.drop]
    player.root.position.copy(arena.project(V(x, y, z)))
    g.yaw = g.duel ? -0.83 : yaw
    g.pitch = g.duel ? -0.053 : pitch
    g.floor = player.root.position.y
    player.root.rotation.set(0, g.yaw + PI, 0)
  }
  $('runMode').textContent = g.explore ? 'Explore' : g.raid ? 'Basin raid' : 'Survival'
  $('exploreHint').hidden = !g.explore
  selectPrimary(0)
  resume()
  if (g.explore) {
    g.wave = 1
    company = null
  } else wave()
  camera()
  if (g.raid) showComment(g, { channel: 'local', text: 'Jackals on the beach.\nMore coming from the ruins.' })
}
function resume() {
  screen('play')
  audio.start()
  if (!document.pointerLockElement && canvas.requestPointerLock) {
    try {
      const x = canvas.requestPointerLock()
      x?.catch(() => {})
    } catch {}
  }
}
function advanceRaid() {
  g.route = nextObjective(g, arena)
  approach(g, arena, player.root.position)
  g.banner = 0
}
function fixedSpots() {
  const locations = [
    [0, -1],
    [-7.6, 0],
    [7.5, -7.5],
    [0, -13],
    [canalX - 3, -8, 2.4],
    [canalX, 9, 2.4],
    [10, -27],
    [-33, 4],
    [2, 24],
    [-22, -13],
    [canalX - 1, 16],
    [canalX + 7, 8],
    [-34, -6],
    [0, 39],
    [33, -11],
    [-7, -32],
    [-30, 14],
    [-8, 21],
    [canalX, -18],
    [14, 36],
    [-17, 37],
    [0, 7],
    [0, -6],
  ]
  return locations
    .map(([x, z, high], i) => {
      const y = high ?? ground(x, z)
      const p = arena.project(V(x, y, z))
      const dist = player.root.position.distanceTo(p)
      return { p, dist, rank: i }
    })
    .filter((o) => o.dist >= 9.6)
    .sort((a, b) => a.rank - b.rank)
    .map((o) => o.p)
}
// Keep the normal Survival slots and the drone offsets intact. Allocate
// the extra rifles once, only when the full Raid formation is requested.
function ensureJackals(encounter) {
  const needed = encounter.units.filter(([name]) => name === 'Jackal' || name === 'Pistol').length
  const ready = pool.filter((e) => !e.drone && !e.vex && !e.brute && !e.loadout).length
  for (let i = ready; i < needed; i++) addGroundActor(false)
}
function wave(upper = false, round = 1) {
  disband()
  g.route = null
  g.sighted = null
  g.targetDisplay = null
  g.upperPass = upper
  if (!upper && round === 1) g.wave++
  const section = g.raid ? raid[g.wave - 1] : null
  g.raidWaves = section?.waves?.length || 0
  g.raidWave = g.raidWaves ? round : 0
  const encounter = g.raidWaves ? section.waves[round - 1] : upper ? section.upper : section
  if (section) {
    g.drop = section.drop
    g.section = section.name
    g.duel = !!section.boss
  }
  g.tier = encounter?.tier ?? section?.tier ?? g.wave
  g.break = 0
  g.hp = min(100, g.hp + 33)
  g.magazines = primaryStats.map((spec) => spec.capacity)
  g.ammo = g.capacity
  g.reload = 0
  g.lock = null
  g.lockLost = 0
  g.bannerText = g.wave === g.waveCount ? 'FINAL WAVE' : 'WAVE  0' + g.wave
  g.banner = 1.62
  audio.play('wave')
  if (g.duel) g.banner = 0
  if (section) {
    g.bannerText = section.boss
      ? 'VEX'
      : g.raidWaves
        ? 'DWELLINGS   ' + round + ' / ' + g.raidWaves
        : upper
          ? 'UPPER BEND'
          : '0' + g.wave + '   /   ' + section.name
    g.banner = 1.62
  }
  if (encounter) ensureJackals(encounter)
  for (const e of pool) e.root.visible = e.shadow.visible = e.light.visible = false
  const squad = waves[g.tier - 1]
  const at = player.root.position
  let spots
  if (encounter) {
    const deployment = deployRaid(arena, encounter, pool, specialists, duelist, g.raidWaves ? at : null)
    foes = deployment.foes
    spots = deployment.spots
  } else if (g.duel) {
    foes = [duelist]
    spots = [arena.project(V(-71, ground(-71, -66), -66))]
  } else {
    foes = pool.slice(0, squad.ground).concat(pool.slice(maxGround, maxGround + squad.drones))
    spots = g.drop || g.wave > 1 ? survivalSpots(arena, g, at, foes.length) : fixedSpots()
    deploySpecialists(g, foes, specialists, spots, at, clearLine)
  }
  foes.forEach((e, i) => {
    e.pistol = encounter
      ? encounter.units[i][0] === 'Pistol'
      : !e.drone &&
        !e.brute &&
        !e.loadout &&
        ((squad.pistols >= 1 && i === 2) || (squad.pistols >= 2 && i === 5))
    e.combatFx?.(0)
    if (!e.drone) e.setPrimary(+e.pistol)
    const { x, y, z } = spots[i]
    e.death = null
    e.root.visible = e.shadow.visible = true
    e.light.visible = false
    e.root.position.set(x, y, z)
    e.root.rotation.set(0, PI, 0)
    e.root.scale.setScalar(e.loadout?.profile.scale ?? (e.drone || e.vex ? 1 : e.brute ? 1.15 : 1.06))
    e.skin.material.emissive.setHex(0x101419)
    const hp = e.loadout?.profile.hp ?? (e.vex ? 1000 : e.drone ? 70 : e.brute ? 180 : 90)
    Object.assign(e, {
      attackTurret: false,
      life: hp,
      max: hp,
      phase: random(),
      move: 0,
      side: 0,
      forward: 1,
      gaitSpeed: 0,
      drive: 0,
      bank: 0,
      turn: 0,
      pivot: 0,
      oldYaw: null,
      trailF: 0,
      trailS: 0,
      walk: V(),
      kick: 0,
      flash: 0,
      clear: false,
      charge: false,
      cd: 1.48 + i * 0.419,
      seed: random() * 6.28,
    })
    e.root.rotation.set(0, atan2(player.root.position.x - x, player.root.position.z - z), 0)
    e.pose({})
    updateShadow(e)
    if (g.wave > 1 && !g.duel) burst(V(x, y + 0.65, z), 0x91f6ff, 10)
  })
  const services = {
    foes,
    scene,
    g,
    player,
    eq,
    cam,
    clearLine,
    collide,
    bolt,
    locomotion,
    updateShadow,
    audio,
    burst,
  }
  company = g.duel ? createVex({ ...services, arena, damagePlayer }) : createSentinels(services)
  g.danger = null
}
function finish(won) {
  screen('result')
  $('summary').textContent =
    (g.raid ? 'Section ' : 'Wave ') +
    '0' +
    g.wave +
    ' / 0' +
    g.waveCount +
    '   •   ' +
    Math.floor(g.time / 60) +
    'm ' +
    Math.floor(g.time % 60) +
    's'
  $('outcome').textContent = won ? 'RELAY SECURED' : 'SIGNAL LOST'
  $('stats').innerHTML =
    g.score.toLocaleString() +
    ' points &nbsp; · &nbsp; ' +
    g.kills +
    ' eliminations<br>' +
    g.criticals +
    ' critical hits &nbsp; · &nbsp; ' +
    Math.round((100 * g.hits) / max(1, g.shots)) +
    '% accuracy'
  $('again').textContent = won ? 'Play again' : 'Retry'
  audio.play(won ? 'win' : 'lose')
}
// A committed action takes over immediately, even during block recoil.
function interruptGuard() {
  g.block = false
  g.guardPose = g.blockFlash = g.perfectFlash = 0
}
function selectPrimary(index) {
  interruptGuard()
  cancelCharge()
  aim = false
  g.aim = 0
  g.primary = index
  const spec = primaryStats[index]
  g.capacity = spec.capacity
  g.reloadTime = spec.reload
  g.ammo = g.magazines[index]
  g.fireCd = max(0, g.readyAt[index] - g.time)
  g.reload = 0
  g.kick = g.hold = g.raised = 0
  g.taps.length = 0
  g.slash = g.chain = null
  player.setPrimary(index)
  if (!g.primary && !g.ammo) reload()
}
function swapSlot(secondary) {
  if (secondary) g.secondary = 1 - g.secondary
  else if (g.slash) return
  else selectPrimary(1 - g.primary)
  audio.play('swap', secondary ? -0.12 : 0.12)
}
function wheelSlot(e) {
  if (mode !== 'play' || player.death || !e.deltaY) return
  e.preventDefault()
  // Coalesce the tiny repeated events produced by a trackpad gesture, but
  // respect individual wheel detents and reversals.
  const up = e.deltaY < 0
  if (e.deltaMode === 0 && abs(e.deltaY) < 60 && g.lastWheel === up && e.timeStamp - g.wheelStamp < 135) {
    g.wheelStamp = e.timeStamp
    return
  }
  g.lastWheel = up
  g.wheelStamp = e.timeStamp
  swapSlot(up)
}
function reload() {
  if (g.primary || g.reload || g.ammo === g.capacity || g.climb || g.dash || eq.throwing) return
  cancelCharge()
  g.reload = g.reloadTime
  audio.play('reload')
}
function useSecondary() {
  const slot = g.secondary
  if (g.slash || g.climb || g.roll || g.dash || eq.throwing || g.cooldowns[slot] > 0) {
    audio.play('empty', 0, 0.48)
    return
  }
  if (slot === 1) {
    if (!eq.deploy()) return
  } else {
    if (!eq.beginGrenade()) return
    cancelCharge()
    g.reload = 0
    g.sprintBlocked = true
  }
  // A failed placement or a cooldown leaves guard intact.
  interruptGuard()
  g.cooldowns[slot] = secondaryCooldowns[slot]
}
function toggleBlock() {
  if (!g.grounded || g.sprinting || g.jumpQueue || g.slash || g.dash || g.roll || g.climb || eq.throwing)
    return
  toggleGuard(g)
  if (!g.block) return
  g.taps.length = 0
  g.chain = null
  g.jumpQueue = 0
  g.rest = 0
  g.lastContact = g.time
  aim = false
  g.aim = 0
  audio.play('guard')
}
const dashTime = 0.285
function dash() {
  if (g.dash || g.climb || g.roll || eq.throwing || !spend(g, cost.dash)) return
  interruptBlade(g)
  interruptGuard()
  cancelCharge()
  const f = Number(!!keys.KeyW) - Number(!!keys.KeyS),
    s = Number(!!keys.KeyD) - Number(!!keys.KeyA)
  const angle = g.yaw - atan2(s, f)
  g.dashDir = V(-sin(angle), 0, -cos(angle))
  g.dash = dashTime
  g.safe = 0.335
  g.hurtVolley = null
  g.jumpQueue = g.stepHold = g.catchTime = 0
  g.stepOnto = null
  g.crouched = aim = false
  audio.play('dash', 0, 0.56)
  if (!g.grounded) audio.play('jet', 0, 0.25)
}
const rollTime = 0.68,
  rollBuffer = 0.16
function beginRoll() {
  if (!g.grounded || g.climb || g.roll || g.dash || eq.throwing) return
  const f = Number(!!keys.KeyW) - Number(!!keys.KeyS),
    s = Number(!!keys.KeyD) - Number(!!keys.KeyA)
  if ((f < 0 && !s) || !spend(g, cost.roll)) return
  interruptGuard()
  cancelCharge()
  interruptBlade(g)
  // Store the input direction at the press. Camera rotation during the tuck
  // changes the exit facing, not the trajectory.
  g.rollYaw = g.yaw - atan2(s, f || (!s ? 1 : 0))
  g.rollDir = V(-sin(g.rollYaw), 0, -cos(g.rollYaw))
  aim = false
  g.aim = 0
  g.roll = rollTime
  g.sprintBlocked = true
  g.stepHold = g.catchTime = g.jumpQueue = 0
  g.crouched = false
  g.safe = 0.41
  g.hurtVolley = null
  audio.play('roll')
}
function rollWeight(u) {
  return T.MathUtils.smoothstep(u, 0, 0.23) * (1 - T.MathUtils.smoothstep(u, 0.73, 1))
}
function camera() {
  const p = player.root.position,
    zoom = g.aim
  // The roll lowers the body and hit area, while the sight stays level.
  const anchor = p
    .clone()
    .add(
      V(
        0,
        1.51 + (g.stepView || 0) + 0.09 * zoom - 0.15 * sin((g.dash / dashTime) * PI) - 0.52 * g.crouch,
        0,
      ),
    )
  const angle = g.pitch + g.kick * 0.012 + (random() - 0.5) * g.shake
  const right = V(cos(g.yaw), 0, -sin(g.yaw)),
    dir = V(-sin(g.yaw) * cos(angle), sin(angle), -cos(g.yaw) * cos(angle))
  const vector = dir
    .clone()
    .multiplyScalar(-3.93 + 2.31 * zoom)
    .addScaledVector(right, 0.825 - 0.27 * zoom)
  vector.y += 0.266 - 0.111 * zoom
  let len = vector.length()
  vector.normalize()
  const dist = max(0.34, min(len, range(anchor, vector, len, true) - 0.025))
  cam.position.copy(anchor).addScaledVector(vector, dist)
  cam.rotation.set(angle, g.yaw + (random() - 0.5) * g.shake, 0, 'YXZ')
  cam.fov = 54 - 13 * zoom + 4 * g.sprint + 6 * sin((g.dash / dashTime) * PI)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  player.root.visible = dist > 0.85 && !g.hideHero
  player.shadow.visible = !g.hideHero
}
const battlefield = { boxes, X, Z, south, ground, westLimit }
function damageEnemy(
  e,
  amount,
  point,
  crit = false,
  source = 'turret',
  blast = null,
  helmet = null,
  incoming = null,
) {
  if (!e || e.life <= 0 || player.death) return
  if (e.vex) {
    if (source === 'primary' && crit) {
      helmet = point
      amount = 0
    }
    if (company.guard(e, amount, point, source, blast, helmet, incoming)) return
  }
  if (source !== 'enemy grenade') {
    g.hit = 0.135
    g.crit = crit
  }
  e.flash = 0.14
  e.life -= amount
  if (crit) g.criticals++
  burst(point, crit ? 0xffc244 : 0x90fdff, 6)
  if (e.life <= 0) {
    e.charge = false
    e.light.visible = false
    e.combatFx?.(0)
    if (e.offLight) e.offLight.visible = false
    e.skin.material.emissive.setHex(0x101419)
    const attacker = source === 'turret' && eq.turret ? eq.turret.root : player.root
    const away = e.root.position.clone().sub(attacker.position)
    if (e.drone) e.fall(away, blast, burst)
    else beginFall(e, e, away, blast, sin(e.seed))
    g.kills++
    const score = e.vex ? 1000 : crit ? 175 : 100
    g.score += score
    const enemyName = e.reserve?.toUpperCase() || (e.drone ? 'DRONE' : e.brute ? 'BRUTE' : 'JACKAL')
    g.pop = 0.93
    g.poptext =
      (e.vex
        ? 'VEX'
        : crit
          ? e.drone
            ? 'CORE HIT'
            : 'HEADSHOT'
          : source === 'primary'
            ? enemyName
            : source.toUpperCase()) +
      '   +' +
      score
    g.popcolor = crit ? '#ffce76' : '#b8faff'
    burst(e.root.position.clone().add(V(0, 1.22 - 0.52 * e.crouch, 0)), 0xff9a4c, 20, 1.55)
    audio.play(crit ? 'crit' : 'kill')
  } else {
    company.squad.hit(e, source)
    audio.play('hit')
  }
}
function guardHit(incoming) {
  if (!catchHit(g, incoming)) return false
  const contact = player.gun.localToWorld(V(0, 0.68, -0.025))
  burst(contact, 0x87f6ff, 9, 0.72)
  effect(glow(contact, 0xffd485, 1.25), 0.1, null, true)
  audio.play('deflect')
  return true
}
// A timed catch always tracks the shooter. A held guard rolls per projectile.
// Terrain and cover still stop both kinds of return on the way back.
function returnPath(sender, pos) {
  const perfect = sender?.life > 0 && inParryWindow(g)
  const aimed = perfect || (sender?.life > 0 && Math.random() < 0.2)
  if (perfect) {
    // A simultaneous trishot should chime just once.
    if (!g.perfectFlash) audio.play('parry')
    g.perfectFlash = 0.38
  }
  const target =
    sender?.life > 0
      ? hitZones(sender)[1].center.clone()
      : pos.clone().add(V(-sin(g.yaw) * 9, 1, -cos(g.yaw) * 9))
  if (!aimed) {
    const dx = target.x - pos.x,
      dz = target.z - pos.z,
      d = hypot(dx, dz)
    const side = (random() < 0.5 ? -1 : 1) * max(4.8, d * (0.25 + 0.28 * random()))
    target.x += d > 0 ? (side * dz) / d : side
    target.z -= d > 0 ? (side * dx) / d : 0
    target.y += max(3, d * (0.16 + 0.38 * random()))
  }
  return { aimed, target, perfect }
}
function deflectGrenade(sender, pos, incoming) {
  if (g.explore || g.hp <= 0 || g.safe > 0 || !guardHit(incoming)) return null
  return returnPath(sender, pos)
}
// Only sibling bolts from one four-shot volley can follow a hit inside
// the hurt window. Evasive moves replace that window with full protection.
function protectedFrom(volley) {
  return g.safe > 0 && (!volley || volley !== g.hurtVolley)
}
function damagePlayer(damage, dir, blast = null, volley = null) {
  if (g.explore || protectedFrom(volley) || g.hp <= 0 || damage <= 0) return
  // The blade intercepts an incoming projectile, never its area damage.
  if (!blast?.ordnance && guardHit(dir)) return true
  g.hp = max(0, g.hp - damage)
  g.hurt = 1
  g.damageTime = 0.54
  g.hurtCd = 4.2
  g.shake = 0.021
  g.damageDir = atan2(-dir.x, dir.z)
  g.safe = 0.19
  g.hurtVolley = volley
  audio.play('hurt')
  if (!g.hp) {
    cancelCharge()
    bladeTick()
    g.slash = g.chain = null
    g.taps.length = 0
    g.block = false
    g.guardPose = g.blockFlash = 0
    player.finishDraw()
    beginFall(player, g, dir, blast, dir.x < 0 ? -1 : 1)
    g.defeat = 0
    g.view0 = cam.position.clone()
    g.look0 = cam.quaternion.clone()
    g.zoom0 = cam.fov
    jets(0, 0)
    g.jetTime = 0
    g.jetTrail = false
    g.lock = null
    g.lockLost = 0
    fire = aim = false
    keys = {}
    clear()
  }
}
function shoot(power = 0) {
  if (g.primary || !g.ammo || g.reload || g.roll || g.dash || g.climb || eq.throwing || g.fireCd > 0) return
  const spec = primaryStats[g.primary]
  g.magazines[g.primary] = --g.ammo
  g.shots++
  g.lastContact = g.time
  g.fireCd = spec.interval
  g.readyAt[g.primary] = g.time + spec.interval
  g.kick = 1.22 + 0.41 * power
  g.shake = 0.009 + 0.006 * power
  audio.play('shotgun')
  if (power > 0) audio.play('discharge', 0, power)
  const muzzle = firePattern({ g, cam, player, foes, eq, range, tracer, burst, damageEnemy, power })
  effect(glow(muzzle, spec.flash, 1.26 + 0.63 * power), 0.11 + 0.045 * power, null, true)
  flashLight.position.copy(muzzle)
  flashLight.color.setHex(spec.flash)
  flashLight.intensity = 5.4 + 4.3 * power
  if (!g.primary && !g.ammo) reload()
}
// Body response to changes of velocity is damped independently of camera input.
function locomotion(s, dt, speed, forward, side, yaw, cat, air = 0) {
  const rate = speed > 0.1 ? 17 : 11
  if (speed > 0.09) {
    s.side = damp(s.side, side, rate, dt)
    s.forward = damp(s.forward, forward, rate, dt)
  }
  const f = forward * speed,
    h = side * speed
  s.trailF = damp(s.trailF || 0, f, 6, dt)
  s.trailS = damp(s.trailS || 0, h, 6, dt)
  s.drive = damp(s.drive || 0, clamp((f - s.trailF) * 0.38, -1, 1), 17, dt)
  s.bank = damp(s.bank || 0, clamp((h - s.trailS) * 0.42, -1, 1), 17, dt)
  const dyaw = yaw - (s.oldYaw ?? yaw)
  s.oldYaw = yaw
  const spin = clamp(atan2(sin(dyaw), cos(dyaw)) / (dt * 3.65), -1, 1)
  s.turn = damp(s.turn || 0, spin, 9, dt)
  s.pivot = damp(s.pivot || 0, abs(spin), 13, dt)
  const gait = s.loadout ? (speed * 1.06) / s.root.scale.y : speed
  s.gaitSpeed = damp(s.gaitSpeed || 0, gait, 18, dt)
  s.move = damp(s.move, clamp(speed / (cat ? 1.88 - 0.94 * s.crouch : 1.22)), speed < 0.6 ? 11 : 15, dt)
  const last = s.phase
  const stepRate = cadence(cat, s.gaitSpeed, s.side, s.forward, s.crouch, s.sprint, s.diagonal)
  const blend = clamp(s.move * 3.4)
  s.phase = (s.phase + dt * (stepRate * blend + 1.48 * (1 - blend) * s.pivot) * (1 - 0.79 * air)) % 1
  return last < 0.5 !== s.phase < 0.5
}
// Just beyond Vex's 30 m pistol range. Cover alone doesn't end combat.
const combatRadius = 32
function movePlayer(dt) {
  const p = player.root.position
  const dashLeft = g.dash,
    planted = g.grounded
  const lungeLeft = g.slash?.kind === 'lunge' ? g.slash.spec.seconds - g.slash.time : 0
  let exertion = max(g.dash, g.roll, lungeLeft)
  for (let k of [
    'hurtCd',
    'dash',
    'jetTime',
    'safe',
    'hit',
    'fireCd',
    'damageTime',
    'pop',
    'banner',
    'blockFlash',
    'perfectFlash',
    'staminaLow',
  ])
    g[k] = max(0, g[k] - dt)
  if (g.fireCd < 1e-8) g.fireCd = 0
  if (g.dash < 1e-8) g.dash = 0
  g.time += dt
  g.hurt *= Math.exp(-dt * 7)
  g.shake *= Math.exp(-dt * 17)
  g.kick *= Math.exp(-dt * 22)
  if (!g.hurtCd && g.hp > 0 && g.hp < 100) {
    const inCombat = foes.some((e) => e.life > 0 && e.root.position.distanceToSquared(p) <= combatRadius ** 2)
    g.hp = min(100, g.hp + dt * (inCombat ? 0.5 : 6.75))
  }
  if (g.reload > 0) {
    g.reload = max(0, g.reload - dt)
    if (!g.reload) {
      g.magazines[g.primary] = g.ammo = g.capacity
      audio.play('ready')
    }
  }
  for (let i = 0; i < 2; i++) g.cooldowns[i] = g.cooldowns[i] <= dt + 1e-8 ? 0 : g.cooldowns[i] - dt
  const previousRoll = g.roll
  g.roll = max(0, g.roll - dt)
  if (g.roll < 1e-8) g.roll = 0
  const roll = previousRoll > 0 ? 1 - g.roll / rollTime : 0
  g.rollWeight = rollWeight(roll)
  g.toss = eq.nextToss(dt)
  const committed = g.climb || g.roll > 0 || dashLeft > 0 || eq.throwing
  const busy = committed || g.block
  if (!busy && !g.primary && !g.reload && !g.ammo) reload()

  // Keep late clicks through the tuck. Start the charge clock only once
  // Rose can shoot, even if the press spanned most of the input buffer.
  if (previousRoll && !g.roll && g.trigger && g.trigger.start !== null)
    g.trigger.start = g.trigger.end ?? performance.now()
  const discharge = g.roll ? null : shotgunTrigger(g, busy, max(0, dt - previousRoll))
  const trigger = discharge !== null || g.windup > 0
  g.hold = trigger ? 0.22 : max(0, (g.hold || 0) - dt)
  g.raised = damp(g.raised || 0, g.hold && !busy ? 1 : 0, trigger ? 46 : 10, dt)
  let f = Number(!!keys.KeyW) - Number(!!keys.KeyS),
    s = Number(!!keys.KeyD) - Number(!!keys.KeyA)
  const n = hypot(f, s) || 1
  f /= n
  s /= n
  const dir = V(-sin(g.yaw), 0, -cos(g.yaw)),
    right = V(cos(g.yaw), 0, -sin(g.yaw))
  const shifted = !!(keys.ShiftLeft || keys.ShiftRight)
  if (!g.roll) advanceBlade(g, dt, dir, busy, audio, !!(f || s))
  if (g.slash?.kind === 'lunge') exertion = dt
  if (!shifted) g.sprintBlocked = false
  else if (trigger || (fire && !g.primary) || (f > 0 && g.stamina === 0)) g.sprintBlocked = true
  // A held sprint can resume when the blade finishes its travel. The
  // remaining arm animation still sets the usual timing for the next cut.
  const freeStride = !g.slash || g.slash.u >= g.slash.spec.end
  const running = freeStride && shifted && !g.sprintBlocked && f > 0 && !g.crouched && !g.reload && !committed
  g.sprinting = running && g.grounded
  if (g.sprinting) exertion = 0
  if (g.sprinting || !g.grounded || g.jumpQueue || g.roll) g.block = false
  if (g.sprinting || busy || g.slash) aim = false
  g.aim = aim ? 1 : 0
  g.sprint = damp(g.sprint, g.sprinting ? 1 : 0, g.sprinting ? 12 : 19, dt)
  g.crouch = damp(g.crouch, g.crouched && g.grounded && !g.climb ? 1 : 0, 15, dt)
  const normal = walkPace(s)
  const target = g.crouched ? 1.8 : g.sprinting ? (s ? 6.4 : sprintPace) : normal
  const wanted = dir
    .clone()
    .multiplyScalar(f)
    .addScaledVector(right, s)
    .multiplyScalar(g.sprinting ? target : target * (1 - 0.24 * abs(s) + 0.15 * min(0, f)))
  const old = p.clone()
  g.impact = max(0, (g.impact || 0) - dt)
  // Honor taps that begin and end between frames. Never queue a grab
  // beyond the next movement step if the key has already been released.
  const wantsClimb = keys.KeyE || keys.climbPressed
  keys.climbPressed = false
  if (!g.climb) {
    const response = g.airCarry && !g.grounded ? (wanted.dot(g.velocity) < 0 ? 4.9 : 0.92) : 18
    g.velocity.lerp(wanted, 1 - Math.exp(-dt * response))
    if (trigger && g.velocity.length() > normal) g.velocity.setLength(normal)
    let delta = g.velocity
    if (g.slash?.kind === 'heavy' && !g.slash.walking) {
      delta = breakerVelocity(g.slash, dt, dir, right, f, s, g.velocity)
    } else if (g.slash && !g.slash.walking) {
      delta = g.velocity
        .clone()
        .multiplyScalar(g.slash.kind === 'lunge' ? 0.09 : 0.38)
        .addScaledVector(g.slash.dir, g.slash.speed)
    }
    if (dashLeft > 0) {
      const d = Math.min(dt, dashLeft) / dt
      delta = g.dashDir
        .clone()
        .multiplyScalar(13.5 * d)
        .addScaledVector(g.velocity, 1 - d)
    }
    if (previousRoll > 0) {
      const distance = (t) => 4.05 * (t - (0.66 * sin(t * PI * 2)) / (PI * 2))
      const speed = (distance(roll) - distance(1 - previousRoll / rollTime)) / dt
      delta = g.rollDir.clone().multiplyScalar(speed)
    }
    const canReach = wantsClimb && !previousRoll && !dashLeft && !eq.throwing
    const event = travel(g, p, dir, delta, dt, collide, f, canReach)
    // Let travel authorize ledge catches and funded jet jumps before cancelling.
    if (event.jumped || event.boosted || event.grabbed) interruptBlade(g)
    if (!g.grounded) g.block = false
    if (g.block) {
      exertion = dt
      drainGuard(g, dt)
    }
    // Use the middle of the guard motion as a stable stance. Movement
    // takes over immediately when the player breaks out of guard.
    g.guardPose =
      g.sprinting || !g.grounded || g.roll || g.slash || g.dash || eq.throwing
        ? 0
        : clamp(g.guardPose + ((g.block ? 1 : -1) * dt) / blockTime, 0, 0.32)
    // Jumping pauses the meter. Only count the portion of a grounded
    // step outside of a roll, dash, block or lunge.
    if (planted && g.grounded && dt > exertion)
      groundStamina(g, dt - exertion, hypot(p.x - old.x, p.z - old.z) > 1e-6)
    if (event.boosted) audio.play('jet')
    if (event.landed) wade(player, 1.5)
    if (event.jumped || event.landed) audio.play('step', 0, event.landed ? 1.45 : 1)
  }
  if (g.climb) {
    g.sighted = null
    cancelCharge()
    player.gun.parent.position.y = 0.952
    g.stepView = 0
    aim = false
    g.aim = 0
    const c = g.climb,
      prev = c.time
    const pose = pullUp(g, p, dt)
    if (prev < c.duration * 0.14 && c.time >= c.duration * 0.14) audio.play('step', -0.2, 0.87)
    if (prev < c.duration * 0.72 && c.time >= c.duration * 0.72) audio.play('step', 0.19, 1.35)
    const facing =
      T.MathUtils.smoothstep(c.time / c.duration, 0, 0.172) *
      (1 - T.MathUtils.smoothstep(c.time / c.duration, 0.768, 1))
    const yaw = c.yaw - g.yaw
    player.root.rotation.y = g.yaw + PI + atan2(sin(yaw), cos(yaw)) * facing
    const angle = 0.45 * (1 - T.MathUtils.smoothstep(c.time / c.duration, 0.1, 0.2))
    g.draw = g.primary
    player.pose({
      climb: pose,
      relax: T.MathUtils.smoothstep(g.rest, 0, 1),
      slash: g.slash,
      t: g.time,
      move: g.move,
      phase: g.phase,
      speed: g.gaitSpeed || 0,
      pitch: angle + g.pitch * T.MathUtils.smoothstep(pose.u, 0.85, 1),
      air: g.air,
    })
    g.canClimb = false
    g.floor = floorAt(p)?.h || 0
    updateShadow(player)
    camera()
    equipmentTick(dt)
    return
  }
  const progress = 1 - g.impact / 0.295
  const land = sin(PI * progress) ** 1.5 * (1.48 - progress)
  let vel = p
      .clone()
      .sub(old)
      .setY(0)
      .multiplyScalar(1 / dt),
    speed = min(7.25, vel.length())
  vel.normalize()
  g.floor = floorAt(p)?.h || 0
  const airTarget = g.grounded ? 0 : clamp((p.y - g.floor) * 1.11) ** 0.8
  g.air = damp(g.air, airTarget, g.grounded ? 29 : 17, dt)
  if (g.air < 0.001) g.air = 0
  // Gate the turn with input. The smoothed velocity alone briefly looks
  // diagonal when a stationary pose gives way to a pure sidestep.
  g.diagonal = damp(g.diagonal || 0, f > 0 && s && !previousRoll && !dashLeft ? 1 : 0, 14, dt)
  const step = locomotion(g, dt, speed, vel.dot(dir), -vel.dot(right), g.yaw, true, g.air)
  // The spinning cut has its own lead-foot landing. Keep tracking the
  // stride for the exit without playing running steps during the turn.
  const spin = g.slash?.kind === 'heavy' && g.slash.u < 0.79
  if (spin && g.grounded && g.slash.prev < 0.65 && g.slash.u >= 0.65) {
    wade(player, 1.2)
    audio.play('step', -0.14, 0.88)
  } else if (!spin && step && g.grounded && speed > 0.9) {
    wade(player)
    if (!dashLeft && !previousRoll && speed > 1.3)
      audio.play('step', g.phase < 0.5 ? -0.18 : 0.18, 0.57 + 0.25 * g.sprint - 0.27 * g.crouch)
  }
  const ledge = !busy && !g.reload && ledgeAt(p, dir, 1.34)
  g.canClimb = inGrabRange(ledge, p.y, g.grounded)
  const approach =
    wantsClimb && ledge && !g.grounded && !trigger ? T.MathUtils.smoothstep(1.34 - ledge.gap, 0, 0.73) : 0
  const twist = (g.rollYaw ?? g.yaw) - g.yaw
  player.root.rotation.y = g.yaw + PI + atan2(sin(twist), cos(twist)) * g.rollWeight
  const feet = steps(g, p, player.root.rotation.y, dt)
  player.gun.parent.position.y = 0.952 + g.stepView
  const d = sin((g.dash / dashTime) * PI)
  camera()
  g.sighted = onTarget(cam, foes, range, eq)
  if (g.sighted?.life > 0) g.lastContact = g.time
  // Shoulder the gun before sampling the muzzle on a click. Otherwise
  // ease down after five seconds and bring it up quickly on reacquisition.
  const idle = g.time - g.lastContact >= 5 - 1e-8
  g.rest = trigger || aim || g.hold ? 0 : clamp(g.rest + dt * (idle ? 1 / 0.45 : -1 / 0.17))
  // Weapon selection is immediate. Ease the live stance independently,
  // reversing in place on another scroll. Actions always own their first frame.
  if (busy || g.slash || g.hold || aim || g.reload || eq.turret?.dropping) g.draw = g.primary
  else g.draw = clamp(g.draw + ((g.primary ? 1 : -1) * dt) / 0.28)
  player.pose({
    draw: T.MathUtils.smoothstep(g.draw, 0, 1),
    dash: d,
    feet,
    relax: T.MathUtils.smoothstep(g.rest, 0, 1),
    t: g.time,
    move: g.move,
    phase: g.phase,
    side: g.side,
    forward: g.forward,
    speed: g.gaitSpeed,
    drive: g.drive,
    bank: g.bank,
    turn: g.turn,
    pivot: g.pivot,
    land,
    crouch: g.crouch,
    sprint: g.sprint,
    diagonal: g.diagonal,
    shooting: g.hold ? 1 : 0,
    slash: bladeMotion(g),
    jet: g.jetTime / 0.32,
    roll,
    toss: g.toss,
    block: g.guardPose,
    blockHit: max(0, (g.blockFlash - 0.08) / 0.14),
    drop: busy || g.slash ? 0 : eq.nextDrop(dt),
    pitch: T.MathUtils.lerp(
      g.pitch * (1 - d) * (g.reload ? 0.23 + 0.77 * abs((2 * g.reload) / g.reloadTime - 1) : 1) +
        0.018 * g.raised,
      0.52,
      approach,
    ),
    kick: g.kick,
    reload: g.reload ? 1 - g.reload / g.reloadTime : 0,
    hurt: g.hurt,
    air: g.air,
    aim: max(g.aim, g.raised),
  })
  updateShadow(player)
  bladeTick(g, foes, eq)
  if (g.dash > 0 && g.time >= (g.nextMist || 0)) {
    const mist = glow(
      p.clone().add(V((random() - 0.5) * 0.35, 0.56 + random() * 0.45, (random() - 0.5) * 0.3)),
      0xb3d7df,
      0.42,
    )
    mist.material.opacity = 0.13 * d
    effect(mist, 0.115, null, true)
    g.nextMist = g.time + 0.026
  }
  chargeFx(g.charge, g.time)
  audio.charge(g.charge)
  if (discharge !== null) shoot(discharge)
  equipmentTick(dt)
}
function equipmentTick(dt) {
  const airborne = g.boots && !g.hideHero && !g.grounded && !g.climb
  const lift = airborne && g.jetTrail ? exhaust(g.jetTime / 0.32, g.jetApex - player.root.position.y) : 0
  const flare =
    airborne && g.dash
      ? T.MathUtils.smoothstep(dashTime - g.dash, 0, 0.045) * T.MathUtils.smoothstep(g.dash, 0, 0.14)
      : 0
  jets(lift, g.time, g.dashDir, flare)
  eq.update(dt)
  g.turret = eq.turret
  g.danger = eq.danger(player.root.position, 6.4)
}
function bolt(e, aimPoint = null, offhand = false, volley = null) {
  if (player.death) return
  const sentry = e.attackTurret && eq.turret
  const muzzle = e.vex && offhand ? e.offMuzzle : e.muzzle
  const p = muzzle.getWorldPosition(V()),
    t = aimPoint?.clone() || (sentry ? sentry.root : player.root).position.clone()
  const gun = e.loadout?.primary,
    sniper = gun?.kind === 'sniper',
    charged = gun?.kind === 'chargedBolt',
    stream = gun?.sustained
  const tier = g.raid ? g.tier : g.wave
  const distance = t.distanceTo(p),
    speed = sniper || charged ? gun.speed : pulseSpeed(e.vex ? 3 : tier)
  const rapid = e.vex && e.vexState?.mode === 'rapid'
  if (volley?.sentry) {
    // Vex has a stationary lock. Keep the actual path from each pistol
    // so Rose can intercept a bolt and solid cover can take the hit.
    if (volley.sentry !== sentry) return
  } else if (aimPoint) t.y += (random() - 0.5) * (sentry ? 0.1 : stream ? 0.62 : sniper ? 0.12 : 0.36)
  else if (sentry) t.y += 0.38 + random() * 0.1
  else {
    t.addScaledVector(g.velocity, min(0.22, (distance / speed) * 0.41))
    t.y += 0.93 - 0.5 * g.crouch + random() * 0.48
  }
  const spread =
    sentry || e.brute
      ? 0.012
      : sniper
        ? 0.009
        : stream
          ? 0.068
          : gun
            ? 0.045
            : e.vex && distance > 8
              ? 0.016
              : 0.031
  if (!volley?.sentry) {
    t.x += (random() - 0.5) * spread * distance
    t.z += (random() - 0.5) * spread * distance
  }
  const axis = t.clone().sub(p).normalize()
  const squad = waves[tier - 1]
  // Rapid fire keeps the usual hurt window. A single sniper bolt trades
  // a long visible windup for more damage and a faster moving pulse.
  const damage = charged
    ? gun.damage
    : sniper
      ? squad.rifle + 10
      : stream
        ? squad.light - 5
        : gun
          ? squad.light - 2
          : e.vex
            ? 8
            : e.drone || e.pistol
              ? squad.light
              : squad.rifle
  function fireBolt(origin, dir) {
    const a = laser(origin, origin.clone().addScaledVector(dir, distance), e.vex)
    scene.add(a)
    shots.push({
      a,
      dir,
      speed,
      sender: e,
      volley,
      time: 64 / speed,
      damage,
      length: gun?.length ?? pulseLength,
    })
  }
  if (e.brute) {
    // Keep the two high bores level even when firing up or down a hill.
    const right = V(axis.z, 0, -axis.x)
    if (right.lengthSq() < 1e-7) right.set(1, 0, 0)
    right.normalize()
    const up = axis.clone().cross(right).normalize()
    for (const [x, y] of triBores) {
      const offset = right.clone().multiplyScalar(x).addScaledVector(up, y)
      fireBolt(
        p.clone().addScaledVector(offset, 0.061 * e.root.scale.x),
        axis.clone().addScaledVector(offset, 0.026).normalize(),
      )
    }
  } else fireBolt(p, axis)
  let pan = clamp(e.root.position.clone().project(cam).x, -1, 1)
  audio.play(
    rapid || stream
      ? 'rapidShot'
      : charged
        ? 'officerShot'
        : e.pistol || e.reserve === 'Vandal'
          ? 'pistol'
          : 'enemy',
    pan,
    min(stream ? 0.42 : 0.9, 12 / distance),
  )
  const flash = muzzleFlash(p)
  if (sniper || charged) flash.scale.multiplyScalar(sniper ? 1.35 : 1.2)
  scene.add(flash)
  effect(flash, gun?.flashTime ?? (rapid || volley ? 0.072 : 0.105), null, true, muzzle)
  e.light.visible = e.charge = false
}
function enemy(e, dt) {
  if (e.life <= 0) {
    if (e.drone ? e.fallTick(dt, burst) : advanceFall(e, dt, battlefield)) audio.play('step', 0, 0.55)
    return
  }
  const beat = e.phase < 0.5
  company.update(e, dt)
  if (!e.drone && e.grounded && beat !== e.phase < 0.5 && e.gaitSpeed > 1) wade(e, 0.8)
}
function returnPulse(shot, dt) {
  const { a, dir, sender } = shot,
    pos = a.position
  const target = shot.aimed && sender.life > 0 ? hitZones(sender)[1] : null
  let contact = Infinity
  if (target) {
    dir.subVectors(target.center, pos)
    contact = max(0, dir.length() - target.radius)
    dir.normalize()
    a.lookAt(target.center)
  }
  const step = shot.speed * dt
  const length = range(pos, dir, step)
  const distance = min(length, contact)
  pos.addScaledVector(dir, distance)
  a.scale.z = min(shot.length ?? pulseLength, a.scale.z + distance)
  if (contact <= length) {
    damageEnemy(sender, shot.damage, pos, false, 'reflect', null, null, dir)
    return true
  }
  if (length < step) {
    burst(pos, 0xff2338, 6, 0.39)
    return true
  }
  shot.time -= dt
  return shot.time <= 0
}
function updateShots(dt) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const shot = shots[i]
    let { a, dir, speed } = shot,
      pos = a.position,
      step = dt * speed,
      p = player.root.position
    if (shot.reflected) {
      if (returnPulse(shot, dt)) {
        discard(a)
        shots.splice(i, 1)
      }
      continue
    }
    let l = range(pos, dir, step)
    let hit = false,
      blocked = false
    ray.set(pos, dir)
    const device = eq.turretHit(pos, dir, l)
    const center = p
      .clone()
      .add(V(0, clamp(pos.y - p.y, 0.37, 1.51 - 0.54 * g.crouch - 0.58 * g.rollWeight), 0))
    const hero = protectedFrom(shot.volley)
      ? Infinity
      : pos.distanceTo(center) < 0.36
        ? 0
        : ray.intersectSphere(new T.Sphere(center, 0.36), point)
          ? point.distanceTo(pos)
          : Infinity
    if (hero < l && hero <= device) {
      hit = true
      l = hero
      blocked = damagePlayer(shot.damage ?? waves[g.tier - 1].rifle, dir, null, shot.volley)
    } else if (device <= l) {
      const counter = shot.volley?.sentry === eq.turret
      hit = true
      l = device
      eq.hitTurret(counter ? 50 : shot.sender?.loadout ? shot.damage : 15 + g.tier * 2, counter)
      g.turret = eq.turret
    }
    pos.addScaledVector(dir, l)
    if (blocked) {
      const { aimed, target, perfect } = returnPath(shot.sender, pos)
      shot.reflected = true
      shot.aimed = aimed
      shot.perfect = perfect
      shot.time = (perfect ? 96 : 64) / speed
      dir.subVectors(target, pos).normalize()
      turnPulse(a, target)
      if (returnPulse(shot, max(0, dt - l / speed))) {
        discard(a)
        shots.splice(i, 1)
      }
      continue
    }
    a.scale.z = min(shot.length ?? pulseLength, a.scale.z + l)
    if (hit || l < step || (shot.time -= dt) <= 0) {
      if (hit || l < step) burst(pos, 0xff2338, 6, 0.39)
      discard(a)
      shots.splice(i, 1)
    }
  }
}
// Keep the last second of motion visible. Move up rather than through a
// wall if the chase camera loses its sightline during an explosion.
function defeat(dt) {
  g.defeat += dt
  const d = player.death
  if (advanceFall(player, dt, battlefield)) audio.play('step', 0, 1.25)
  const center = d.pos.clone().add(V(0, 0.24, 0))
  const u = T.MathUtils.smoothstep(g.defeat, 0, 0.43)
  const offset = V(sin(g.yaw) * 3.64 + 0.64 * cos(g.yaw), 1.86, cos(g.yaw) * 3.64 - 0.64 * sin(g.yaw))
  const goal = g.view0.clone().add(d.pos.clone().sub(d.origin)).lerp(center.clone().add(offset), u)
  const ray = goal.sub(center)
  let length = ray.length()
  ray.normalize()
  let free = range(center, ray, length, true)
  for (let i = 0; i < 4 && free < 2.7; i++) {
    ray.y += 0.82
    ray.normalize()
    free = range(center, ray, length, true)
  }
  cam.position.copy(center).addScaledVector(ray, max(0.36, free - 0.04))
  cam.lookAt(center)
  cam.quaternion.slerp(g.look0, 1 - u)
  cam.fov = T.MathUtils.lerp(g.zoom0, 53, u)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  if ((d.done && g.defeat > 1.28) || g.defeat > 2.34) finish(false)
}
function update(dt) {
  if (g.explore) {
    movePlayer(dt)
    effects(dt)
    return
  }
  if (player.death) {
    eq.cancelThrow()
    eq.update(dt)
  } else movePlayer(dt)
  company.squad.scan()
  for (let e of foes) enemy(e, dt)
  if (g.duel) redTrails(duelist, g.time)
  updateShots(dt)
  effects(dt)
  trackLock(g, cam, clearLine, dt)
  if (player.death) {
    defeat(dt)
    return
  }
  if (g.route) {
    if (approach(g, arena, player.root.position)) wave(g.route.upper)
    return
  }
  if (foes.every((e) => e.life <= 0)) {
    const more = g.raidWave < g.raidWaves
    if (!g.break) {
      g.break = more ? 3.4 : g.wave === g.waveCount ? 1.72 : g.raid ? 1.78 : 3.25
      if (g.wave < g.waveCount) {
        const section = g.raid && raid[g.wave - 1]
        if (section?.opensPass) setRockslide(false)
        g.banner = 2.55
        g.bannerText =
          more || !section
            ? 'WAVE CLEAR'
            : section.opensPass
              ? 'PASS OPEN'
              : section.upper && !g.upperPass
                ? 'LOWER BEND CLEAR'
                : 'SECTION CLEAR'
        audio.play('ready')
      }
      for (let a of shots) discard(a.a)
      shots = []
    }
    g.break -= dt
    if (g.break <= 0) {
      if (more) wave(false, g.raidWave + 1)
      else if (g.wave === g.waveCount) finish(true)
      else if (g.raid) advanceRaid()
      else wave()
    }
  }
}
let last = 0
function frame(ms) {
  const elapsed = (ms - last) / 1000,
    dt = clamp(elapsed, 0.0001, 0.051)
  last = ms
  clock += dt
  if (mode === 'play' || mode === 'title') {
    if (elapsed < 0.17) {
      perfTime += elapsed
      perfFrames++
    }
    if (perfTime > 2.75) {
      let fps = perfFrames / perfTime
      let next = fps < 44 ? max(0.63, perfScale - 0.12) : fps > 58 ? min(1, perfScale + 0.055) : perfScale
      if (next !== perfScale) {
        perfScale = next
        resize()
      }
      perfFrames = perfTime = 0
    }
  }
  if (mode === 'lab') lab(renderer, dt)
  else {
    if (mode === 'title') {
      player.pose({ t: clock, pitch: -0.37 + sin(clock * 0.65) * 0.012 })
      const dist = 2.24 + max(0, 1.48 - cam.aspect)
      cam.position.set(0, 1.07, 14 + dist)
      cam.rotation.set(0.039, 0, 0, 'YXZ')
      cam.fov = 43
      cam.updateProjectionMatrix()
      player.root.position.x = 0.227 * dist * cam.aspect
      player.root.rotation.y = -0.62 + 0.045 * sin(clock * 0.43)
      updateShadow(player)
    } else if (mode === 'play') update(dt)
    const focus =
      mode === 'play' && player.root.visible && !player.death
        ? 1.12 - 0.36 * g.crouch - 0.47 * g.rollWeight
        : 0
    ships(clock, player.root.position, focus)
    if (mode === 'play') optimizeFoes(foes, cam)
    renderer.render(scene, cam)
    if (mode === 'play' && !player.death) {
      if (!g.explore) draw(g, cam, player, foes)
      else exploreCharge(g)
      if (g.map || g.route) survey(g, player, foes)
    }
  }
  updateComms(g, mode, audio)
  requestAnimationFrame(frame)
}
function events() {
  const hints = $('keys').cloneNode(true)
  hints.removeAttribute('id')
  $('pause').append(hints)
  const area = $('area')
  drops.forEach(([label], i) => area.add(new Option(label, i)))
  const style = $('ruins'),
    url = new URL(location.href)
  style.value = alloy ? 'alloy' : 'stone'
  const opt = url.searchParams
  if (opt.has('start') && drops[+opt.get('start')]) area.selectedIndex = +opt.get('start')
  area.onchange = () => {
    const duel = duelStart(+area.value)
    $('survive').title = duel
      ? 'Duel Vex in a single wave by the cliff houses'
      : 'Fight five waves at the selected landmark'
    $('survive').textContent = duel ? 'Survival · Vex' : 'Survival'
  }
  area.onchange()
  const sens = $('sens'),
    sensValue = $('sensValue')
  if (opt.has('sens')) sens.value = opt.get('sens')
  // Keep the camera multiplier and saved settings in their original units.
  sens.oninput = () => {
    const pct = (100 * (sens.valueAsNumber - sens.min)) / (sens.max - sens.min)
    sensValue.value = String(Math.round(pct))
    sensValue.style.left = pct + '%'
    sens.setAttribute('aria-valuetext', sensValue.value + ' of 100')
  }
  sens.oninput()
  if (opt.get('mute') === '1') {
    audio.mute((muted = true))
    $('sound').textContent = 'Audio off'
  }
  style.onchange = () => {
    // The static world is batched by material at startup. Load only the
    // requested set, keeping the current start point and preferences.
    opt.set('ruins', style.value)
    opt.set('start', area.value)
    opt.set('sens', $('sens').value)
    opt.set('mute', muted ? '1' : '0')
    $('loading').hidden = false
    location.replace(url.href)
  }
  $('editLevel').onclick = $('toEditor').onclick = () => changeMode('editor')
  $('explore').onclick = () => start(true, +area.value)
  $('deploy').onclick = () => start('raid')
  $('survive').onclick = () => start(false, +area.value)
  $('again').onclick = () => start(g.raid ? 'raid' : false, g.drop)
  $('resume').onclick = resume
  for (let b of document.querySelectorAll('.inspect'))
    b.onclick = () => {
      lastScreen = mode
      lab ??= createLab(canvas)
      screen('lab')
    }
  for (let b of document.querySelectorAll('.quit')) b.onclick = menu
  $('back').onclick = () => screen(lastScreen)
  $('sound').onclick = () => {
    audio.mute((muted = !muted))
    $('sound').textContent = muted ? 'Audio off' : 'Audio on'
  }
  $('full').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen().catch(() => {})
  }
  window.onresize = resize
  window.onkeydown = (e) => {
    if (mode === 'play' && ['Tab', 'AltLeft', 'AltRight'].includes(e.code)) e.preventDefault()
    if (e.repeat) return
    if (e.code === 'Escape') {
      if (mode === 'lab') screen(lastScreen)
      else if (mode === 'play') screen('pause')
      return
    }
    if (mode !== 'play') {
      if (e.code === 'Enter' && !['BUTTON', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (mode === 'title' || mode === 'result') start(mode === 'title' || g.raid ? 'raid' : false, g.drop)
        else if (mode === 'pause') resume()
      }
      return
    }
    if (player.death) return
    e.preventDefault()
    keys[e.code] = true
    if (e.code === 'Digit1' || e.code === 'Numpad1') swapSlot(false)
    if (e.code === 'Digit2' || e.code === 'Numpad2') swapSlot(true)
    if (e.code === 'KeyE') keys.climbPressed = true
    if (e.code === 'Space' && !g.climb && !g.dash && !g.roll) {
      g.block = false
      g.jumpQueue = 0.14
    }
    if (e.code === 'KeyC' && !g.climb && !g.dash && !g.roll && !eq.throwing) {
      g.crouched = !g.crouched
      if (g.crouched) g.sprintBlocked = true
    }
    if (e.code === 'KeyQ') toggleLock(g, cam, foes, clearLine)
    if (e.code === 'AltLeft' || e.code === 'AltRight') beginRoll()
    if (e.code === 'KeyF') dash()
    if (e.code === 'KeyR') reload()
    if (e.code === 'Tab') g.map = true
    if (g.explore && e.code === 'KeyH') g.hideHero = !g.hideHero
    if (e.code === 'KeyP') screen('pause')
    if (e.code === 'KeyM') $('sound').click()
  }
  window.onkeyup = (e) => {
    keys[e.code] = false
    if (mode === 'play' && (e.code === 'AltLeft' || e.code === 'AltRight')) e.preventDefault()
    if (e.code === 'Tab') {
      g.map = false
      if (g.explore) clear()
    }
    if (!keys.ShiftLeft && !keys.ShiftRight) g.sprintBlocked = false
  }
  window.onblur = () => {
    if (mode === 'play') screen('pause')
  }
  document.onvisibilitychange = () => {
    if (document.hidden && mode === 'play') screen('pause')
  }
  document.onpointerlockchange = () => {
    if (!document.pointerLockElement && mode === 'play') screen('pause')
  }
  canvas.onauxclick = (e) => e.preventDefault()
  window.oncontextmenu = (e) => e.preventDefault()
  window.addEventListener('wheel', wheelSlot, { passive: false })
  canvas.onmousedown = (e) => {
    if (mode !== 'play' || player.death) return
    if (!document.pointerLockElement) canvas.requestPointerLock?.()?.catch(() => {})
    if (e.button === 0 && !fire) {
      fire = true
      if (g.roll > rollBuffer) return
      if (g.primary) {
        interruptGuard()
        pressBlade(g, keys)
      } else if (!g.trigger && !g.reload && !g.dash && !g.climb && !eq.throwing && g.ammo)
        g.trigger = { start: e.isTrusted ? e.timeStamp : null, end: null, wait: g.fireCd }
    }
    if (e.button === 1) {
      e.preventDefault()
      if (g.primary) toggleBlock()
      else if (!g.dash && !g.climb && !g.roll && !g.sprinting && !eq.throwing) aim = !aim
    }
    if (e.button === 2) {
      e.preventDefault()
      useSecondary()
    }
  }
  window.onmouseup = (e) => {
    if (e.button === 0 && fire) {
      fire = false
      if (g.trigger) g.trigger.end = e.timeStamp
    }
  }
  window.onmousemove = (e) => {
    if (mode !== 'play' || player.death || (document.pointerLockElement !== canvas && e.target !== canvas))
      return
    const sensitivity = 0.00248 * (1 - 0.41 * g.aim) * Number($('sens').value)
    g.yaw -= e.movementX * sensitivity
    g.pitch = clamp(g.pitch - e.movementY * sensitivity, -0.77, 0.69)
  }
}
async function init() {
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  scene = new T.Scene()
  cam = new T.PerspectiveCamera(54, 1, 0.052, 580)
  resize()
  await assets(true)
  ships = world(scene)
  if (editing) return editor(scene, cam, renderer, ships)
  flashLight = new T.PointLight(0x57cfff, 0, 3)
  scene.add(flashLight)
  player = makeActor(true)
  scene.add(player.root)
  shade(player)
  bladeTick = bladeCombat(scene, player, clearLine, damageEnemy, burst, audio)
  for (let i = 0; i < maxGround + maxDrones; i++) {
    if (i < maxGround) {
      addGroundActor(i === 3 || i === 6)
      continue
    }
    const e = makeDrone()
    shade(e)
    e.light = glow(V(), 0xff3340, 0.1)
    scene.add(e.root)
    pool.push(e)
  }
  for (const { name } of loadouts) {
    const e = makeActor(false, false, false, name)
    shade(e)
    e.light = glow(V(), 0xff3340, 0.1)
    scene.add(e.root)
    specialists.set(name, e)
    pool.push(e)
  }
  optimizeFoes(pool, cam)
  duelist = makeActor(false, false, true)
  shade(duelist)
  duelist.light = glow(V(), 0xff593b, 0.1)
  scene.add(duelist.root)
  pool.push(duelist)
  redTrails = vexTrails(scene)
  jets = createJets(scene, player)
  chargeFx = chargingEffect(scene, player, glowTex)
  eq = createEquipment({
    scene,
    player,
    range,
    clearLine,
    tracer,
    glow,
    effect,
    burst,
    audio,
    damageEnemy,
    damagePlayer,
    deflectGrenade,
    getFoes: () => foes,
    getState: () => g,
  })
  events()
  menu()
  if (new URLSearchParams(location.search).get('preview') === '1') {
    const { start: at } = getView()
    $('toEditor').hidden = false
    if (at) {
      const [x, z, yaw, y] = at
      start(true)
      player.root.position.copy(arena.project(V(x, Math.max(y, ground(x, z)), z)))
      g.floor = player.root.position.y
      g.yaw = yaw
      g.pitch = -0.13
      player.root.rotation.set(0, yaw + PI, 0)
      camera()
    }
  }
  $('loading').hidden = true
  window.ok = true
  if (TEST)
    window.qa = {
      ground,
      waterAt,
      boxes,
      arena,
      collide,
      clearLine,
      nearby,
      audio,
      ships,
      get state() {
        return {
          g,
          mode,
          eq,
          company,
          player,
          foes,
          cam,
          shots,
          scene,
          renderer,
          clock,
          perfScale,
          fire,
          aim,
        }
      },
      start,
      wave,
      damageEnemy,
      damagePlayer,
      screen,
      update,
      resume,
      shoot,
      menu,
      frame,
      movePlayer,
      events,
      range,
      updateShots,
      bolt,
    }
  requestAnimationFrame(frame)
}
init().catch((e) => {
  console.error(e)
  $('status').textContent = 'Unable to start. Open in Chrome or Edge with WebGL 2 enabled.'
})
