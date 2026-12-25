import { primaryStats, spreadFactor } from './arsenal.js'
import { secondaryCooldowns } from './equipment.js'
const canvas = document.getElementById('hud'),
  c = canvas.getContext('2d')
const ink = '#091526e8',
  gold = '#ffc463',
  ice = '#86f5ff',
  white = '#f6fbff',
  red = '#ff664a',
  mono = 'Consolas,monospace',
  wide = '"Arial Black","Segoe UI",sans-serif'

const { min, max, cos, sin, PI } = Math
function label(text, x, y, f = 14, color = white, align = 'left', font = mono, slant = false) {
  c.fillStyle = color
  c.font = (slant ? 'italic ' : '') + 'bold ' + f + 'px ' + font
  c.textAlign = align
  c.fillText(text, x, y)
}
function line(x, y, u, v, col, w = 1) {
  c.strokeStyle = col
  c.lineWidth = w
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.stroke()
}
function rect(x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
function poly(points, col) {
  c.beginPath()
  for (let [x, y] of points) c.lineTo(x, y)
  c.closePath()
  c.fillStyle = col
  c.fill()
}
const two = (x) => String(x).padStart(2, '0')
const steel = '#bfcede',
  track = '#405369',
  deep = '#091526'
const allyBlue = '#59c7ff',
  enemyRed = '#ff5059'
const sat = (x) => min(1, max(0, x))
const seconds = (t) => (Math.ceil(t * 10) / 10).toFixed(1) + 's'
// Anchor the bracket in the ribcage using the same pose that is about
// to appear on screen. Feet, weapon reach and swinging hands do not
// participate, so a running stride cannot stretch the frame.
function projectedTarget(foe, cam, x, y) {
  const joint = (name) => foe.skin.skeleton.getBoneByName(name).matrixWorld.elements
  const chest = joint('chest'),
    hips = joint('hips'),
    neck = joint('neck')
  const center = (i) => 0.57 * chest[i] + 0.29 * hips[i] + 0.14 * neck[i]
  const p = foe.root.position.clone().set(center(12), center(13), center(14))
  p.applyMatrix4(cam.matrixWorldInverse)
  if (p.z >= -0.16) return null
  const k = (-cam.projectionMatrix.elements[5] * y) / p.z
  const u = x + p.x * k,
    v = y - p.y * k
  if (u < -0.27 * k || u > 2 * x + 0.27 * k || v < -0.32 * k || v > 2 * y + 0.32 * k) return null
  return { u, v, k }
}

function pointer(u, v, a, hidden, scale = 1) {
  c.save()
  c.translate(u, v)
  c.rotate(a)
  c.scale(scale, scale)
  const tip = hidden ? '#ffd7a7' : '#fff6c7',
    color = hidden ? '#ffc380' : '#ffb329'
  const triangle = [
    [-14, -8],
    [0, 0],
    [-14, 8],
  ]
  c.shadowColor = hidden ? '#ff924c' : '#ff8a15'
  c.shadowBlur = 11
  poly(triangle, color)
  c.shadowBlur = 0
  c.lineJoin = 'round'
  c.lineWidth = 3.4
  c.strokeStyle = '#351806da'
  c.stroke()
  poly(triangle, color)
  c.lineWidth = 1.2
  c.strokeStyle = tip
  c.stroke()
  poly(
    [
      [-12, -5],
      [-3.5, 0],
      [-12, 5],
    ],
    tip,
  )
  c.restore()
}
function bracket(box, x, y, rad) {
  const { u, v, k } = box
  // Four oblique pointers leave the centre dot and the bottom ammo arc
  // unobstructed. At range shrink the lock inside the sight instead of
  // pushing the lower marker down past the target.
  const scale = 0.47 + 0.47 * sat((k - 14) / 69)
  const span = max(9.3, k * 0.419)
  // Where the brackets cross the ammunition ring, open the left and
  // right pairs sideways. Both sides still point at exactly the same joint.
  const near = rad ? sat(1 - ((u - x) ** 2 + (v - y) ** 2) / (rad * 1.54) ** 2) : 0
  const overlap = sat(1 - ((span + 7 * scale - rad + 8) / 19) ** 2)
  const angle = 0.61 - 0.371 * overlap ** 2 * near ** 2
  const rx = min(x * 0.68, span * cos(angle)),
    ry = min(y * 0.69, span * sin(angle))
  const a = Math.atan2(ry, rx),
    edge = 17 * scale + 2
  const cx = max(edge + rx, min(2 * x - edge - rx, u)),
    cy = max(edge + ry, min(2 * y - edge - ry, v))
  return { cx: cx - x, cy: cy - y, rx, ry, a, scale, top: cy - ry - edge }
}
function drawLock(mark, g) {
  const { cx, cy, rx, ry, a, scale } = mark,
    lost = g.lockLost || 0
  c.save()
  if (lost) c.globalAlpha = sat((3 - lost) * 2.2) * (0.79 + 0.12 * cos(g.time * 6))
  pointer(cx - rx, cy - ry, a, lost, scale)
  pointer(cx + rx, cy - ry, PI - a, lost, scale)
  pointer(cx - rx, cy + ry, -a, lost, scale)
  pointer(cx + rx, cy + ry, PI + a, lost, scale)
  c.restore()
}
let meterVisible = false
export function clear() {
  c.clearRect(0, 0, canvas.width, canvas.height)
  meterVisible = false
}
// In Explore, keep the camera clear once stamina and the weapon are ready.
export function exploreCharge(g) {
  if (meterVisible) clear()
  const exerted = g.stamina < 100 || g.staminaLow > 0
  if (g.hideHero || g.map || (!g.charge && !exerted)) return
  c.save()
  c.translate(canvas.width / 2, canvas.height / 2)
  const scale = (max(0.76, min(1.75, innerHeight / 830, innerWidth / 1300)) * canvas.width) / innerWidth
  c.scale(scale, scale)
  if (g.charge) capacitor(g.charge)
  if (exerted) {
    const y = canvas.height / (2 * scale) - 36
    rect(-82, y - 3, 164, 11, ink)
    stamina(g, -79, y, 158)
  }
  c.restore()
  meterVisible = true
}
export function draw(g, cam, player, foes) {
  const scale = max(0.76, min(1.75, innerHeight / 830, innerWidth / 1300))
  const w = innerWidth / scale,
    h = innerHeight / scale,
    x = w / 2,
    y = h / 2
  clear()
  c.save()
  c.scale(canvas.width / w, canvas.height / h)
  const remaining = foes.filter((e) => e.life > 0)
  if (g.hurt > 0 || g.hp < 26) {
    let v = c.createRadialGradient(x, y, h * 0.25, x, y, h * 0.84)
    v.addColorStop(0, '#d3211500')
    v.addColorStop(1, 'rgba(246,49,27,' + max(g.hurt * 0.78, g.hp < 26 ? 0.24 : 0) + ')')
    rect(0, 0, w, h, v)
  }
  const rad = reticleRadius(g, cam, y)
  let mark = null
  for (let e of remaining) {
    // The HUD is drawn after the rigs have rendered. Reuse those matrices
    // so warning markers follow the actual crouch, tuck and climb.
    const joint = (name) => e.skin.skeleton.getBoneByName(name).matrixWorld.elements
    const head = joint('head'),
      chest = joint('chest')
    const b = e.root.position
      .clone()
      .set(
        0.7 * head[12] + 0.3 * chest[12],
        max(
          head[13] + 0.42,
          chest[13] + 0.37,
          joint('hips')[13] + 0.34,
          joint('shinL')[13] + 0.3,
          joint('shinR')[13] + 0.3,
        ),
        0.7 * head[14] + 0.3 * chest[14],
      )
    if (e.roll) b.y = max(b.y, joint('footL')[13] + 0.27, joint('footR')[13] + 0.27)
    const releaseProgress = ((e.toss || 0) * 0.82) / 0.5
    const windingUp = releaseProgress > 0 && releaseProgress < 1
    const local = b.clone().applyMatrix4(cam.matrixWorldInverse)
    b.project(cam)
    const locked = e === g.lock,
      frame = locked ? projectedTarget(e, cam, x, y) : null
    if (locked ? !frame : local.z > 0 || Math.abs(b.x) > 0.96 || Math.abs(b.y) > 0.92) {
      const a = local.z < 0 ? Math.atan2(-local.y, local.x) : Math.atan2(local.z, local.x)
      c.save()
      c.translate(x + cos(a) * min(w * 0.39, 475), y + sin(a) * h * 0.34)
      c.rotate(a)
      if (locked) {
        if (g.lockLost) c.globalAlpha = sat((3 - g.lockLost) * 2.2) * 0.8
        pointer(14, 0, 0, g.lockLost, 1.2)
      } else
        poly(
          [
            [-5, -6],
            [8, 0],
            [-5, 6],
            [-2, 0],
          ],
          e.charge || windingUp ? red : '#ffe0afbd',
        )
      c.restore()
    } else if (locked || e.clear || e.flash > 0) {
      const u = locked ? max(26, min(w - 26, frame.u)) : x + b.x * x
      let v = y - b.y * y
      if (locked) {
        mark = bracket(frame, x, y, rad)
        v = min(v, mark.top)
        const near = sat(1 - ((u - x) / (rad + 39)) ** 2) * sat(1 - (max(0, v - y) / (rad + 25)) ** 2)
        v -= near * max(0, v - y + rad + 7)
      }
      if (locked && g.lockLost > 0) continue
      c.shadowColor = '#120d1c'
      c.shadowBlur = 4
      if (!locked)
        poly(
          [
            [u - 5, v - 2],
            [u + 5, v - 2],
            [u, v + 4],
          ],
          e.charge ? gold : red,
        )
      c.shadowBlur = 0
      if (windingUp) {
        c.save()
        c.translate(u, v - 18)
        c.beginPath()
        c.arc(0, 0, 13, 0, 2 * PI)
        c.fillStyle = deep
        c.fill()
        arc(0, 0, 12, -PI / 2, PI * (2 * releaseProgress - 0.5), '#ff4655', 2)
        c.scale(0.61, 0.61)
        deviceIcon(false, red)
        c.restore()
      }
    }
  }
  c.save()
  c.translate(x, y)
  c.shadowColor = '#060919'
  c.shadowBlur = 4
  if (!g.primary && !g.climb && !g.roll) reticle(g, rad, mark)
  else if (mark) drawLock(mark, g)
  if (g.damageTime > 0) {
    c.save()
    c.rotate(g.damageDir + g.yaw)
    c.beginPath()
    c.strokeStyle = red
    c.lineWidth = 4
    c.arc(0, 0, 74, -PI * 0.626, -PI * 0.374)
    c.stroke()
    c.restore()
  }
  if (g.pop > 0 && (!g.danger || h > 755)) {
    c.globalAlpha = min(1, g.pop * 3)
    label(g.poptext, 0, -79 - (1 - g.pop) * 22, 16, g.popcolor, 'center')
    c.globalAlpha = 1
  }
  if (g.banner > 0) {
    const top = g.danger ? max(h * 0.272, min(h * 0.184, 154) + 62) : h * 0.272
    c.globalAlpha = min(g.banner * 2, 1)
    // Keep the area name readable against the outpost's ceiling lights.
    c.save()
    c.shadowColor = '#030d1c'
    c.shadowBlur = 6
    c.shadowOffsetY = 2
    c.font = 'italic bold 27px ' + wide
    c.textAlign = 'center'
    c.strokeStyle = 'rgba(7,18,32,.82)'
    c.lineWidth = 3
    c.lineJoin = 'round'
    c.strokeText(g.bannerText, 0, -top)
    label(g.bannerText, 0, -top, 27, white, 'center', wide, true)
    c.restore()
    line(-54, -top + 12, 54, -top + 12, gold, 3)
    c.globalAlpha = 1
  }
  if (g.danger) grenadeAlert(g, player.root.position, w, h)
  c.restore()
  const inset = Math.round(min(32, w * 0.033, h * 0.038))
  const raidWidth = 272,
    panel = g.raid ? raidWidth : 194
  const panelScale = min(1, w / 920)
  // Keep the compass and section label apart on small displays.
  const scaleLeft = g.route ? min(1, w / 1024) : panelScale
  c.save()
  c.translate(inset, inset)
  c.scale(scaleLeft, scaleLeft)
  poly(
    [
      [0, 0],
      [panel, 0],
      [panel, 44],
      [panel - 12, 56],
      [0, 56],
    ],
    ink,
  )
  rect(0, 0, 4, 56, gold)
  const progress = two(g.wave) + ' / ' + two(g.waveCount)
  const count = two(remaining.length) + (remaining.length === 1 ? ' HOSTILE' : ' HOSTILES')
  if (g.raid) {
    label(progress, 17, 23, 14, steel)
    label(g.section, 88, 24, 16, white, 'left', wide, true)
    const waveText = g.raidWaves ? 'WAVE ' + g.raidWave + '/' + g.raidWaves + '  ·  ' : ''
    const clearText =
      g.raidWave < g.raidWaves
        ? 'WAVE CLEAR'
        : g.section === 'SWITCHBACKS' && !g.upperPass
          ? 'LOWER BEND CLEAR'
          : 'AREA CLEAR'
    label(
      !remaining.length ? clearText : g.duel ? 'DEFEAT VEX' : waveText + 'DEFEAT ' + count,
      18,
      44,
      14,
      gold,
    )
  } else {
    label('WAVE ' + progress, 17, 24, 17, white, 'left', wide, true)
    label(g.duel && remaining.length ? 'DEFEAT VEX' : count, 18, 44, 14, gold)
  }
  c.restore()
  targetBar(g, w, inset, raidWidth * panelScale)
  c.shadowBlur = 5
  c.shadowColor = '#071022'
  label('SCORE', w - inset, inset + 14, 14, white, 'right')
  label(String(g.score).padStart(6, '0'), w - inset, inset + 45, 27, white, 'right', wide, true)
  c.shadowBlur = 0
  equipment(g, inset, h - inset)
  c.restore()
}
// Use a single health scale for ordinary encounters, allies and the boss.
// Only available screen space controls its width. Aim can switch targets
// on any frame, so draw the exact fraction without carrying a trailing fill.
function targetBar(g, w, inset, panel) {
  // Snapshot the visible readout. A fading bar must never extend aim assist
  // or reveal health or guard changes behind a wall.
  const actor = g.sighted
  if (actor) {
    const ally = actor === g.turret
    const view = (g.targetDisplay ??= {})
    view.seen = g.time
    view.ally = ally
    view.health = ally ? actor.hp : actor.life
    view.capacity = actor.max
    view.name = ally
      ? 'AUTO TURRET'
      : actor.vex
        ? 'VEX'
        : actor.drone
          ? 'DRONE'
          : actor.brute
            ? 'BRUTE'
            : actor.reserve?.toUpperCase() || 'JACKAL'
    view.guard = !actor.vex
      ? ''
      : actor.vexState?.mode === 'parried'
        ? 'PARRIED'
        : g.time < actor.vexState?.blockedUntil
          ? 'BLOCKED'
          : actor.guarding
            ? 'GUARD'
            : ''
  }
  if (!g.targetDisplay) return
  const { seen, ally, health, capacity, name, guard } = g.targetDisplay
  const opacity = 1 - (g.time - seen) / 1.5
  if (opacity <= 0) {
    g.targetDisplay = null
    return
  }
  if (g.map) return
  const color = ally ? allyBlue : enemyRed
  const room = min(496, w * 0.43, w - 2 * (inset + panel + 18))
  const width = max(254, room),
    scale = room / width
  c.save()
  c.translate((w - room) * 0.5, 0)
  c.scale(scale, scale)
  c.globalAlpha = opacity
  poly(
    [
      [0, 0],
      [width, 0],
      [width, 45],
      [width - 11, 56],
      [11, 56],
      [0, 45],
    ],
    ink,
  )
  rect(15, 11, 4, 14, color)
  label(name, 27, 24, 16, white, 'left', wide, true)
  if (guard) label(guard, 76, 23, 13, guard === 'PARRIED' ? ice : gold)
  label(Math.ceil(health) + ' / ' + capacity, width - 15, 24, 15, white, 'right')
  meter(15, 32, width - 30, 12, health / capacity, color)
  c.restore()
}
function arc(x, y, r, start, end, color, width) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  c.arc(x, y, r, start, end)
  c.stroke()
}
function meter(x, y, w, h, value, color) {
  rect(x, y, w, h, track)
  rect(x, y, w * sat(value), h, color)
}
// Match the Resume button's amber. A denied move flashes the empty track
// while the filled width continues to show the exact remaining reserve.
function stamina(g, x, y, w) {
  meter(x, y, w, 5, (g.stamina ?? 100) / 100, '#ffbe59')
  if (g.staminaLow > 0) {
    const left = w * sat(g.stamina / 100)
    c.save()
    c.globalAlpha = 0.48 * sat(g.staminaLow / 0.22)
    rect(x + left, y, w - left, 5, red)
    c.restore()
  }
}
function grenadeAlert(g, p, w, h) {
  // Bearing from Rose, not the offset shoulder camera. The warning
  // still points behind her when the landing spot is outside the view.
  const { point, time } = g.danger
  const dx = point.x - p.x,
    dz = point.z - p.z
  const side = dx * cos(g.yaw) - dz * sin(g.yaw),
    back = dx * sin(g.yaw) + dz * cos(g.yaw)
  const close = Math.hypot(side, back) < 0.22
  const a = close ? -PI / 2 : Math.atan2(back, side)
  const danger = point.distanceTo(p) < 4.3
  const color = danger ? '#ff4655' : gold
  const pulse = danger ? 0.5 + 0.5 * cos(time * PI * 6) : 0
  c.save()
  c.translate(cos(a) * min(w * 0.235, 214), sin(a) * min(h * 0.184, 154))
  c.shadowColor = '#090d19'
  c.shadowBlur = 5
  c.beginPath()
  c.arc(0, 0, 23, 0, PI * 2)
  c.fillStyle = deep
  c.fill()
  c.shadowBlur = 0
  arc(0, 0, 19, 0, 2 * PI, track, 3)
  arc(0, 0, 19, -PI * 0.5, PI * (2 * sat(time / 2.7) - 0.5), color, 3.7)
  c.save()
  c.scale(0.9, 0.9)
  if (g.danger.grenade?.rocket) {
    c.rotate(0.62)
    poly(
      [
        [0, -15],
        [4, -8],
        [4, 1],
        [9, 6],
        [9, 11],
        [3, 7],
        [-3, 7],
        [-9, 11],
        [-9, 6],
        [-4, 1],
        [-4, -8],
      ],
      white,
    )
    rect(-4, -6, 8, 3, color)
    poly(
      [
        [-2.8, 9],
        [0, 15],
        [2.8, 9],
      ],
      color,
    )
  } else deviceIcon(false, color)
  c.restore()
  if (!close) {
    c.save()
    c.rotate(a)
    c.translate(pulse * 4, 0)
    poly(
      [
        [22, -14],
        [39, 0],
        [22, 14],
        [26, 0],
      ],
      deep,
    )
    poly(
      [
        [25, -9],
        [36, 0],
        [25, 9],
        [29, 0],
      ],
      color,
    )
    c.restore()
  }
  c.translate(0, sin(a) > 0.35 ? -32 : 32)
  poly(
    [
      [-27, -11],
      [27, -11],
      [27, 5],
      [21, 11],
      [-27, 11],
    ],
    deep,
  )
  label(seconds(max(0, time)), 0, 5, 16, danger ? '#ff9290' : gold, 'center')
  c.restore()
}
function reticleRadius(g, cam, y) {
  if (g.primary === 1) return 0
  // The outer shotgun beams define the circle at any field of view.
  return (
    max(
      26 - 7 * (g.charge || 0),
      (y * 0.047 * spreadFactor(g.aim, g.charge)) / Math.tan((cam.fov * PI) / 360),
    ) +
    7 * g.kick
  )
}
function capacitor(power) {
  c.save()
  c.translate(0, 52)
  c.transform(1, 0, -0.24, 1, 0, 0)
  rect(-56, -6, 112, 12, ink)
  rect(-53, -3, 106, 6, track)
  const fill = c.createLinearGradient(-53, 0, 53, 0)
  fill.addColorStop(0, '#36bfdc')
  fill.addColorStop(0.61, ice)
  fill.addColorStop(0.87, '#fff6c3')
  fill.addColorStop(1, gold)
  const edge = 106 * power - 53
  rect(-53, -3, 106 * power, 6, fill)
  for (const x of [-26.5, 0, 26.5]) rect(x - 0.7, -3, 1.4, 6, '#0915269e')
  c.shadowColor = power > 0.84 ? gold : ice
  c.shadowBlur = 6
  rect(edge - 1.25, -4.5, 2.5, 9, white)
  rect(54, -5, 2, 10, gold)
  c.restore()
}
function combo(g) {
  const k = g.slash?.kind
  return k === 'light' ? 1 : k === 'medium' ? 2 : k ? 3 : g.chain?.next === 'medium' ? 1 : g.chain ? 2 : 0
}
function magazine(g, r) {
  const width = 4.65,
    length = 8.1
  for (let i = 0; i < g.ammo; i++) {
    const angle = PI * 0.5 + 1.33 * (0.5 - i / (g.capacity - 1))
    c.save()
    c.rotate(angle)
    rect(r - length - 5.4, -width * 0.5 - 1, length + 2, width + 2, '#031120e6')
    rect(r - length - 4.4, -width * 0.5, length, width, ice)
    c.restore()
  }
}
function aimDot(color) {
  arc(0, 0, 1.92, 0, PI * 2, deep, 3.6)
  arc(0, 0, 1.09, 0, PI * 2, color, 2.45)
}
function reticle(g, r, mark) {
  const accent = ice,
    flash = g.hit > 0
  const stroke = g.reload ? '#cedee8c9' : white
  c.save()
  c.shadowBlur = 0
  for (let i = 0; i < 4; i++) {
    c.rotate(PI * 0.5)
    const gap = 0.115
    arc(0, 0, r, gap, PI * 0.5 - gap, '#031224ca', 3.7)
    arc(0, 0, r, gap, PI * 0.5 - gap, stroke, 1.65)
    line(r - 2, 0, r + 6, 0, deep, 4)
    line(r - 2, 0, r + 6, 0, accent, 2)
  }
  // Keep the lock above the sight outline but the rounds and aim dot
  // above both, including when the camera sweeps across the marked foe.
  if (mark) drawLock(mark, g)
  magazine(g, r)
  if (g.charge) capacitor(g.charge)
  c.lineCap = 'round'
  if (g.toss > 0) {
    for (const side of [-1, 1]) {
      line(side * 7, 5, side * 14, -2, gold, 2)
      line(side * 6, -4, side * 10, -8, gold, 2)
    }
  }
  if (flash)
    for (let i = 0; i < 4; i++) {
      c.rotate(PI * 0.5)
      line(5.7, 5.7, 11, 11, deep, 4.25)
      line(5.7, 5.7, 11, 11, g.crit ? gold : ice, 2.4)
    }
  aimDot(flash ? (g.crit ? gold : ice) : white)
  if (g.reload > 0) {
    const progress = 1 - g.reload / g.reloadTime
    arc(0, 0, r + 7, -PI / 2, PI * 1.5, '#081526d5', 5.3)
    arc(0, 0, r + 7, -PI / 2, -PI / 2 + 2 * PI * sat(progress), gold, 3)
  }
  c.restore()
}
// Weapon silhouettes mirror the held models, including the illuminated cells.
function primaryIcon(katana, color) {
  c.save()
  if (katana) {
    poly(
      [
        [3, 17],
        [22, 12],
        [23, 18],
        [4, 23],
      ],
      white,
    )
    line(20, 12, 22, 18, color, 4)
    poly(
      [
        [24, 11],
        [69, 1],
        [89, -8],
        [80, 2],
        [58, 10],
        [26, 17],
      ],
      ice,
    )
    line(26, 15, 73, 4, white, 2)
  } else {
    poly(
      [
        [0, -1],
        [19, -1],
        [25, -6],
        [59, -6],
        [68, -2],
        [86, -2],
        [86, 10],
        [60, 10],
        [56, 13],
        [48, 13],
        [45, 20],
        [38, 20],
        [38, 10],
        [29, 10],
        [24, 23],
        [15, 23],
        [19, 7],
        [6, 8],
        [1, 13],
        [0, 13],
      ],
      white,
    )
    rect(23, -10, 10, 4, white)
    rect(69, -2, 5, 12, color)
    rect(86, -1, 3, 10, color)
    rect(23, -1, 15, 5, deep)
    rect(25, 0, 11, 3, color)
    for (let n = 0; n < 3; n++) line(48 + n * 6, -1, 51 + n * 6, 6, deep, 3)
  }
  c.restore()
}
function deviceIcon(turret, color) {
  if (turret) {
    poly(
      [
        [-12, -7],
        [-9, -10],
        [5, -10],
        [5, -7],
        [15, -7],
        [15, -2],
        [5, -2],
        [5, 2],
        [-9, 2],
        [-12, -1],
      ],
      white,
    )
    rect(-8, -7, 8, 4, color)
    line(-6, 2, -12, 11, white, 3)
    line(-2, 2, 0, 11, white, 3)
    line(2, 2, 10, 11, white, 3)
  } else {
    c.save()
    c.rotate(0.35)
    c.beginPath()
    c.roundRect(-8, -6, 16, 18, 5)
    c.fillStyle = white
    c.fill()
    rect(-4, -12, 8, 7, white)
    rect(-3, -12, 11, 3, white)
    line(8, -11, 12, -2, white, 2)
    rect(-8, 1, 16, 4, deep)
    rect(-6, 2, 12, 2, color)
    c.restore()
  }
}
// One left-aligned stack keeps both weapons and health in peripheral
// view. The live turret has its own compact row even after a slot change.
function equipment(g, x, y) {
  c.save()
  c.translate(x, y)
  const katana = g.primary === 1,
    accent = katana ? gold : ice
  const capacity = g.capacity || primaryStats[g.primary || 0].capacity
  const secondary = g.secondary || 0,
    cd = g.cooldowns?.[secondary] || 0
  const t = g.turret,
    w = 326
  if (t && t.hp > 0) {
    const life = max(0, Math.ceil(t.ttl ?? 60 - t.age))
    c.save()
    c.translate(0, -13)
    poly(
      [
        [0, -151],
        [244, -151],
        [244, -128],
        [235, -119],
        [0, -119],
      ],
      ink,
    )
    c.save()
    c.translate(21, -135)
    c.scale(0.76, 0.76)
    deviceIcon(true, ice)
    c.restore()
    label('TURRET', 41, -130, 14, white)
    meter(99, -139, 49, 7, t.hp / t.max, allyBlue)
    label(String(Math.ceil(t.hp)), 181, -130, 15, white, 'right')
    line(191, -143, 191, -127, track)
    label(life + 's', 229, -130, 15, gold, 'right')
    c.restore()
  }
  const plate = c.createLinearGradient(0, 0, w, 0)
  plate.addColorStop(0, '#081628ee')
  plate.addColorStop(1, '#081627dc')
  poly(
    [
      [0, -128],
      [w - 14, -128],
      [w, -114],
      [w, 0],
      [0, 0],
    ],
    plate,
  )
  rect(0, -128, 4, 38, cd ? track : gold)
  rect(0, -90, 4, 46, accent)
  rect(5, -90, w - 5, 1, '#cedfff33')
  c.save()
  c.translate(51, -109)
  c.scale(0.93, 0.93)
  deviceIcon(secondary, cd ? steel : gold)
  c.restore()
  label(secondary ? 'AUTO TURRET' : 'GRENADE', 98, -103, 15, white, 'left', wide, true)
  label(cd ? seconds(cd) : 'READY', 310, -103, 16, cd ? gold : ice, 'right')
  if (cd) rect(258, -97, 52 * sat(1 - cd / secondaryCooldowns[secondary]), 2, gold)
  c.save()
  c.translate(16 + (katana ? -3 : 0), -72)
  c.scale(0.79, 0.79)
  primaryIcon(katana, accent)
  c.restore()
  label(katana ? 'LASER KATANA' : 'LASER SHOTGUN', 98, -61, 15, white, 'left', wide, true)
  if (katana) {
    const name =
      g.perfectFlash > 0
        ? 'PERFECT'
        : g.blockFlash > 0
          ? 'BLOCK'
          : g.block > 0
            ? 'GUARD'
            : { sweep: 'SWEEP', plunge: 'DIVE', lunge: 'DASH' }[g.slash?.kind]
    if (name) label(name, 310, -61, 16, ice, 'right')
    else
      for (let i = 0; i < 3; i++) {
        const x = 248 + i * 21
        poly(
          [
            [x, -60],
            [x + 7, -75],
            [x + 22, -75],
            [x + 15, -60],
          ],
          i < combo(g) ? ice : '#55687c',
        )
      }
  } else {
    const count = g.ammo <= capacity * 0.23 ? '#ff9567' : accent
    label(String(g.ammo), 282, -56, 32, count, 'right', wide, true)
    label('/' + capacity, 311, -57, 17, steel, 'right')
  }
  if (g.reload > 0) rect(98, -51, 126 * sat(1 - g.reload / g.reloadTime), 2.5, gold)
  // Stacked vitals share endpoints and leave the HP count unobstructed.
  rect(0, -44, w, 44, '#061022a8')
  const hp = g.hp <= 25 ? enemyRed : g.hp <= 50 ? '#ffcf52' : allyBlue
  label(String(Math.ceil(g.hp)), 62, -14, 21, white, 'right', wide)
  meter(76, -35, w - 92, 15, g.hp / 100, hp)
  if (g.hp > 0) rect(76, -35, (w - 92) * sat(g.hp / 100), 2, '#ffffff55')
  stamina(g, 76, -15, w - 92)
  c.restore()
}
