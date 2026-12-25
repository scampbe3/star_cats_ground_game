import { layout, rebase, props, original } from './placements.js'
import { canalX } from './span.js'
import { pierVerge } from './strand.js'
import { traverse } from './pass.js'
import { trail } from './terrain.js'
import { mouth } from './tunnel.js'
import { ground, westHall, hallDistance, waterAt, seaLevel, south, westExtent } from './ground.js'
import { boxes, X, Z } from './world.js'
const span = X + westExtent,
  midX = (X - westExtent) / 2
const { abs, atan2, min, max, hypot, PI, round, floor } = Math
const amber = '#ffbd55',
  cold = '#9eebf1',
  paper = '#f2f3e8',
  ink = '#08192b',
  red = '#ff734d'
const font = (s) => 'bold ' + s + 'px Consolas, monospace'
const clamp = (a, b, c) => min(c, max(b, a))
let chart

// Shade the playable height field once, at half-metre intervals. The chart
// and its detail window share that relief and the same collision footprints.
function atlas() {
  const relief = document.createElement('canvas'),
    w = (relief.width = span * 2),
    h = (relief.height = Z * 4)
  const r = relief.getContext('2d'),
    pixels = r.createImageData(w, h),
    data = pixels.data
  const heights = new Float32Array(w * h)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) heights[j * w + i] = ground(i / 2 - westExtent, j / 2 - Z)
  const water = [33, 95, 118],
    sand = [165, 143, 107],
    low = [65, 91, 73],
    hill = [89, 114, 83],
    ridge = [128, 137, 106],
    summit = [163, 155, 130]
  for (let i = 0; i < heights.length; i++) {
    const y = heights[i],
      u = i % w ? heights[i - 1] : y,
      v = i >= w ? heights[i - w] : y
    const x = (i % w) * 0.5 - westExtent,
      z = floor(i / w) * 0.5 - Z,
      waterline = waterAt(x, z)
    const rgb =
      y <= waterline ? water : y <= -2.6 ? sand : y <= 5 ? low : y <= 14 ? hill : y <= 24 ? ridge : summit
    const coast = y <= waterline !== min(u, v) <= waterline || (y <= waterline && max(u, v) > waterline)
    const contour = floor(y / 3) !== floor(u / 3) || floor(y / 3) !== floor(v / 3)
    const shade = coast ? 60 : clamp((2 * y - u - v) * 72, -35, 35) - (contour && y > waterline ? 19 : 0)
    const road =
      pierVerge(x, z) < 0
        ? 0.74
        : y > max(-1, waterline) && (abs(x) > 40 || z < -44) && abs(u - y) < 0.33 && abs(v - y) < 0.33
          ? clamp(0.57 - 0.38 * trail(x, z), 0, 0.5)
          : 0
    for (let k = 0; k < 3; k++) data[i * 4 + k] = rgb[k] + shade + road * (sand[k] - rgb[k] + 15)
    data[i * 4 + 3] = 255
  }
  r.putImageData(pixels, 0, 0)
  const a = document.createElement('canvas')
  a.width = span * 6
  a.height = Z * 12
  const c = a.getContext('2d')
  c.drawImage(relief, 0, 0, a.width, a.height)
  c.translate(westExtent * 6, a.height / 2)
  c.scale(6, 6)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.beginPath()
  for (const [x, z] of traverse) c.lineTo(x, z)
  c.lineWidth = 1.74
  c.strokeStyle = '#6c573ea3'
  c.stroke()
  c.lineWidth = 0.87
  c.strokeStyle = '#e8ca93'
  c.stroke()
  c.strokeStyle = '#d6c59d85'
  c.lineWidth = 1.8
  for (const { x, z, removed } of [
    layout.get('arena') || props.get('arena'),
    ...Array.from(layout)
      .filter(([key]) => key.startsWith('arena~'))
      .map(([, t]) => t),
  ]) {
    if (!removed) {
      c.beginPath()
      c.arc(x, z, 10.5, 0, 2 * PI)
      c.stroke()
    }
  }
  for (const b of [...boxes].sort((a, b) => a.h - b.h)) {
    if (b.floorPanel) continue
    if (b.tree) {
      c.fillStyle = b.red ? '#bc7853' : '#223d38'
      c.beginPath()
      c.arc(b.x, b.z, 1.1, 0, 2 * PI)
      c.fill()
    } else {
      if (!b.bridge && !b.step && b.base > ground(b.x, b.z) + 2.4) continue
      c.fillStyle = b.rock
        ? '#727568'
        : b.bridge
          ? '#f5d798'
          : b.step
            ? '#b3a486'
            : b.z >= 38
              ? '#dc8b62'
              : '#d2c3a7'
      const l = b.x - b.w * 0.5,
        t = b.z - b.d * 0.5
      c.fillRect(l, t, b.w, b.d)
      c.strokeStyle = '#122535aa'
      c.lineWidth = 0.13
      c.strokeRect(l, t, b.w, b.d)
    }
  }
  c.strokeStyle = '#d9faff2e'
  c.lineWidth = 0.2
  c.beginPath()
  for (let i = -100; i <= 100; i += 20) {
    c.moveTo(i, -Z)
    c.lineTo(i, Z)
  }
  for (let i = -120; i <= 120; i += 20) {
    c.moveTo(-westExtent, i)
    c.lineTo(X, i)
  }
  c.stroke()
  return a
}

const overview = [
  ['CLIFF HOUSES', -80, -57],
  ['TUNNEL', mouth + 8, -33],
  ['HIGH BRIDGE', 8, -103],
  ['SWITCHBACKS', 72, -72],
  ['FALLS', 8, -115],
  ['TIDE POOL', -66, -13],
  ['AQUEDUCT', -10, -37],
  ['OUTPOST', 75, -30],
  ['RUINS', -26, -11],
  ['ARENA', 0, -6],
  ['EAST BRIDGE', canalX + 3, 8],
  ['BEACH', -22, 23],
  ['WEST PIER', -54, 45],
  ['WRECK 36', -4, 49],
  ['EAST PIER', 52, 45],
  ['CATWALK', 0, 65],
  ['BROKEN SPAN', canalX, -12],
]
const hall = layout.get('west-hall') || westHall
const details = [
  ['UPPER HOUSE', -78, -72],
  ['LOWER HOUSE', -96, -49],
  ['TUNNEL', mouth + 1, -33],
  ['HIGH BRIDGE', 8, -100],
  ['SWITCHBACKS', 74, -73],
  ['FIR FOREST', 28, -80],
  ['FALLS', 8, -113],
  ['LOWER FALLS', -66, -12],
  ['OUTPOST', 74, -28],
  ['AQUEDUCT', -9, -33],
  ...(hall.removed ? [] : [['WEST HALL', hall.x, hall.z]]),
  ['ARENA', 0, -6],
  ['EAST TERRACE', 34, -11],
  ['DITCH', canalX, 0],
  ['EAST BRIDGE', canalX, 12],
  ['BROKEN SPAN', canalX, -13],
  ['BEACH', -11, 24],
  ['WRECK 36', -3, 49],
  ['WEST PIER', -46, 39],
  ['EAST PIER', 43, 39],
  ['CATWALK', 0, 63],
]
// Map captions follow the physical landmarks, including the offset used
// to keep the text clear of the main walkway. Raid objectives remain separate.
const labels = {
  ARENA: 'arena',
  'HIGH BRIDGE': 'high-bridge',
  'EAST BRIDGE': 'east-bridge',
  'BROKEN SPAN': 'broken-span',
  'WRECK 36': 'wreck',
  OUTPOST: 'outpost-station',
  'EAST PIER': 'dock-quay-east',
  'WEST PIER': 'dock-quay-west',
  CATWALK: 'dock-gantry',
  'UPPER HOUSE': 'cliff-house-north',
  'LOWER HOUSE': 'cliff-house-south',
  AQUEDUCT: 'arcade-0',
}
for (const markers of [overview, details])
  for (let i = markers.length - 1; i >= 0; i--) {
    const [name, x, z] = markers[i],
      id = labels[name],
      target = layout.get(id)
    if (!target) continue
    if (target.removed) {
      markers.splice(i, 1)
      continue
    }
    const p = rebase({ x, y: 0, z, turn: 0 }, original(props.get(id)), target)
    markers[i] = [name, p.x, p.z]
  }
function sector({ x, y, z }) {
  if (x <= mouth + 5 && abs(z + 33) < 5 && y > 20) return 'TUNNEL'
  if (abs(z + 95) < 4 && x >= -12 && x <= 33) return y > 30 ? 'HIGH BRIDGE' : 'RAVINE'
  if (z < -51 && x > 47) return 'SWITCHBACKS'
  if (z >= 52 && abs(x) < 41) return abs(z - 59) < 4 && y > -2 ? 'CATWALK' : 'SOUND'
  if (z >= 28 && abs(abs(x) - 45) < 9 && z < 67) return x < 0 ? 'WEST PIER' : 'EAST PIER'
  if (z >= 36) return abs(x + 3) < 18 && z <= 50 ? 'WRECK 36' : 'HARBOR'
  if (z >= 21) return 'SOUTH BEACH'
  if (x <= -67 && z < -34 && z > -83) return z < -56 ? 'UPPER HOUSE' : 'LOWER HOUSE'
  if (pierVerge(x, z) < 1.4) return 'WEST PIER'
  if (!hall.removed) {
    const a = ((hall.turn || 0) * PI) / 2,
      u = x - hall.x,
      v = z - hall.z
    if (
      hallDistance(
        westHall.x + u * Math.cos(a) - v * Math.sin(a),
        westHall.z + v * Math.cos(a) + u * Math.sin(a),
      ) < 0.8
    )
      return 'WEST HALL'
  }
  if (x < -45 && z >= -34) return x < -78 ? 'WEST RIDGE' : 'LOWER FALLS'
  if (z < -103 && abs(x - 8) < 16) return 'FALLS'
  if (z < -68 && abs(x - 8) < 14 && y < 17) return 'RAVINE'
  if (waterAt(x, z) > y - 0.09 && z < -19) return 'RIVER'
  if (x > 38 && x < 53 && z > -12.6 && z < -7.1) return 'OLD STEPS'
  if (x > 48 && z >= -53) return 'OUTPOST'
  if (z < -53) return x > 7 ? 'FIR FOREST' : z < -84 && x > -51 ? 'SUMMIT' : 'NORTH RIDGE'
  if (abs(x - canalX) < 5 && z >= -19 && z < 19)
    return y < 0.42 ? 'DRAINAGE DITCH' : z < 0 ? 'BROKEN SPAN' : 'EAST BRIDGE'
  if (z < -22) return 'AQUEDUCT'
  if (x > canalX + 5) return 'EAST TERRACE'
  if (x < -24) return 'WEST HALL'
  if (hypot(x, z) <= 12.5) return 'ARENA'
  return 'OUTER RUINS'
}
function label(c, text, x, z, size, align = 'left', color = paper) {
  c.font = font(size)
  c.textAlign = align
  c.fillStyle = color
  c.fillText(text, x, z)
}
function pointer(c, x, z, yaw, size = 1) {
  c.save()
  c.translate(x, z)
  c.rotate(-yaw)
  c.scale(size, size)
  c.lineWidth = 1.8
  c.strokeStyle = ink
  c.fillStyle = cold
  c.beginPath()
  c.moveTo(0, -10)
  c.lineTo(6.7, 7)
  c.lineTo(0, 4)
  c.lineTo(-6.7, 7)
  c.closePath()
  c.fill()
  c.stroke()
  c.restore()
}
function plot(c, g, p, foes, scale, x, z, w, h, detail) {
  c.save()
  c.beginPath()
  c.rect(-w, -h, w * 2, h * 2)
  c.clip()
  const dx = (q) => (q - x) * scale,
    dz = (q) => (q - z) * scale
  c.drawImage(chart, dx(-westExtent), dz(-Z), span * scale, Z * 2 * scale)
  c.textAlign = 'center'
  c.lineJoin = 'round'
  c.font = font(detail ? 10.5 : 10)
  c.lineWidth = 3.5
  c.strokeStyle = '#0a1f2ae0'
  c.fillStyle = paper
  for (const [text, u, v] of detail ? details : overview) {
    const a = dx(u),
      b = dz(v) + 3
    if (abs(a) + text.length * 3.2 > w || b > h - 2 || b < 10 - h) continue
    if (abs(a - dx(p.x)) < text.length * 3.2 + 6 && abs(b - dz(p.z) - 3) < 10) continue
    c.strokeText(text, a, b)
    c.fillText(text, a, b)
  }
  if (g.route) {
    const goal = g.route
    c.setLineDash([4, 3])
    c.beginPath()
    c.moveTo(dx(p.x), dz(p.z))
    for (const q of goal.path) c.lineTo(dx(q.x), dz(q.z))
    c.lineWidth = 3.8
    c.strokeStyle = ink
    c.stroke()
    c.lineWidth = 2
    c.strokeStyle = amber
    c.stroke()
    c.setLineDash([])
    c.beginPath()
    c.arc(dx(goal.x), dz(goal.z), max(5, goal.radius * scale), 0, PI * 2)
    c.stroke()
  }
  for (const e of foes)
    if (e.life > 0 && (g.raid || e.clear || e.charge || e.flash > 0)) {
      c.fillStyle = red
      c.strokeStyle = ink
      c.lineWidth = 1.3
      c.beginPath()
      c.arc(dx(e.root.position.x), dz(e.root.position.z), detail ? 4 : 2.85, 0, PI * 2)
      c.fill()
      c.stroke()
    }
  pointer(c, clamp(dx(p.x), 9 - w, w - 9), clamp(dz(p.z), 9 - h, h - 9), g.yaw, detail ? 1.12 : 0.92)
  c.restore()
  c.lineWidth = 0.85
  c.strokeStyle = '#9eebf15a'
  c.strokeRect(-w, -h, w * 2, h * 2)
}
export function survey(g, player, foes) {
  const a = document.getElementById('hud'),
    c = a.getContext('2d'),
    p = player.root.position
  const w = a.width,
    h = a.height,
    wide = w / h > 1.25,
    k = min(w / (g.map && wide ? 838 : 530), h / 605)
  c.save()
  c.translate(w / 2, h / 2)
  c.scale(k, k)
  if (g.map) {
    chart ??= atlas()
    const scale = Math.min(470 / (south + Z), (wide ? 472 : 470) / span),
      mid = (south - Z) / 2,
      half = (scale * span) / 2,
      vertical = (Z + south) * 0.5 * scale,
      left = wide ? -405 : -half,
      right = wide ? 405 : half
    c.fillStyle = '#081629fa'
    c.fillRect(left - 16, -280, right - left + 32, 560)
    c.fillStyle = paper
    c.font = 'italic 900 17px "Arial Black",sans-serif'
    c.textAlign = 'left'
    c.fillText('CASCADE BASIN', left, -vertical - 16)
    label(c, 'N  ↑', left + half * 2, -vertical - 16, 13, 'right', amber)
    c.save()
    c.translate(left + half, 0)
    plot(c, g, p, foes, scale, midX, mid, half, vertical, false)
    c.restore()
    label(c, sector(p), left, vertical + 21, 13, 'left', cold)
    label(c, span + ' × ' + (Z + south) + ' m', left + half * 2, vertical + 21, 12, 'right')
    if (wide) {
      const x = right - 316,
        z = -235,
        r = 31.6
      const u = clamp(p.x, r - westExtent, X - r),
        v = clamp(p.z, r - Z, south - r)
      c.strokeStyle = cold
      c.lineWidth = 0.8
      c.setLineDash([3, 3])
      c.strokeRect(left + half + (u - r - midX) * scale, (v - r - mid) * scale, 2 * r * scale, 2 * r * scale)
      c.setLineDash([])
      label(c, 'LOCAL TERRAIN', x, -252, 13, 'left', cold)
      label(c, 'ALT ' + round(p.y - seaLevel) + ' m', right, -252, 12, 'right')
      c.save()
      c.translate(x + 158, z + 158)
      plot(c, g, p, foes, 5, u, v, 158, 158, true)
      c.restore()
      pointer(c, x + 8, 109, 0, 0.86)
      label(c, 'Your position', x + 24, 113, 12)
      c.fillStyle = red
      c.beginPath()
      c.arc(x + 8, 139, 4, 0, PI * 2)
      c.fill()
      label(c, 'Hostile contact', x + 24, 143, 12)
      c.fillStyle = '#f5d798'
      c.fillRect(x + 2, 164, 12, 8)
      label(c, 'Raised deck', x + 24, 173, 12)
      c.strokeStyle = paper
      c.lineWidth = 1.3
      c.beginPath()
      c.moveTo(right - 50, 106)
      c.lineTo(right - 50, 111)
      c.lineTo(right, 111)
      c.lineTo(right, 106)
      c.stroke()
      label(c, '10 m', right - 25, 126, 10, 'center')
      c.fillStyle = '#163044'
      c.fillRect(x, 199, 316, 71)
      if (g.route) {
        label(c, 'NEXT OBJECTIVE', x + 14, 221, 11, 'left', amber)
        label(c, g.route.name, x + 14, 251, Math.min(16, 353 / g.route.name.length))
        label(
          c,
          Math.ceil(hypot(g.route.x - p.x, g.route.z - p.z)) + ' m',
          right - 14,
          251,
          14,
          'right',
          amber,
        )
      } else if (g.raid) {
        label(
          c,
          'RAID  ' + g.wave + ' / ' + g.waveCount + '   ·   ' + g.section,
          x + 14,
          221,
          12,
          'left',
          amber,
        )
        const count = foes.filter((e) => e.life > 0).length
        const progress = g.raidWaves ? 'WAVE ' + g.raidWave + '/' + g.raidWaves + '  ·  ' : ''
        label(
          c,
          progress +
            (!count
              ? 'CLEAR'
              : g.duel
                ? 'DEFEAT VEX'
                : 'DEFEAT ' + count + (count === 1 ? ' HOSTILE' : ' HOSTILES')),
          x + 14,
          251,
          progress ? 14 : 16,
        )
      } else {
        label(c, 'COORDINATES', x + 14, 221, 11, 'left', cold)
        label(
          c,
          abs(round(p.x)) +
            ' m ' +
            (p.x < 0 ? 'W' : 'E') +
            '     ' +
            abs(round(p.z)) +
            ' m ' +
            (p.z < 0 ? 'N' : 'S'),
          x + 14,
          251,
          16,
        )
      }
    }
  } else if (g.route) {
    const q = g.route,
      goal = q.path[0] || q
    const d = atan2(goal.x - p.x, p.z - goal.z) + g.yaw
    c.translate(0, (g.targetDisplay ? 102 : 46) - h / (2 * k))
    c.fillStyle = '#071829dc'
    c.fillRect(-146, -19, 292, 38)
    label(c, q.name, -100, 5, min(14, 277 / q.name.length))
    label(c, Math.ceil(hypot(q.x - p.x, q.z - p.z)) + ' m', 132, 5, 14, 'right', amber)
    c.translate(-124, 0)
    c.rotate(d)
    c.beginPath()
    c.moveTo(0, -10)
    c.lineTo(7, 7)
    c.lineTo(0, 3)
    c.lineTo(-7, 7)
    c.fill()
  }
  c.restore()
}
