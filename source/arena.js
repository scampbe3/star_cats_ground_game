// Broken octagonal amphitheatre. The eight massive piers are shared by
// adjacent arches, leaving opposing entrances open on the long axes.
import {
  registerProp,
  markProp,
  editing,
  layout,
  props,
  shapeAt,
  attachProp,
  addFoundation,
  rebase,
  original,
} from './placements.js'
import * as T from 'three'
import { atelier, ivy, mineral, randomStream, tau, v } from './masonry.js'
import {
  alloy,
  ceramic,
  hull,
  teal,
  iron,
  frame,
  socket,
  copper,
  deadLens,
  looseWire,
  conduit,
  wallPlates,
  wallFinish,
  relayDeck,
} from './alloy.js'
const { cos, sin, PI, max, floor } = Math
const outer = 10.1,
  side = outer * Math.tan(PI / 8),
  radius = side - 1.12,
  spring = 3.06
const crown = spring + radius + 0.84
const bays = [
  [0, 1],
  [0, 0.13, 0.88, 1],
  [0, 1],
  [0, 0.22, 0.93, 1],
  [0, 1],
  [0, 1],
  [0, 1],
  [0, 0.08, 0.84, 1],
]
const pier = (i, h = 0) => {
  const a = (PI * i) / 4
  return v(outer * sin(a) + side * cos(a), h, outer * cos(a) - side * sin(a))
}
const point = (k, u, y, z = 0) => {
  const a = (k * PI) / 4
  return v((outer + z) * sin(a) + u * cos(a), y, (outer + z) * cos(a) - u * sin(a))
}
// Remaining fragments of the enclosing walls double as cover.
const remnants = [
  { x: 3.45, z: 5.24, w: 1.57, d: 2.75, h: 1.46 },
  { x: 3.62, z: 7.86, w: 1.97, d: 2.47, h: 2.45 },
  { x: -4.66, z: 8.18, w: 2.95, d: 1.58, h: 1.82 },
  { x: -8.28, z: 4.23, w: 1.32, d: 2, h: 1.75 },
  { x: 4.57, z: -8.42, w: 3.47, d: 1.3, h: 2.04 },
  { x: 8.35, z: -4.23, w: 1.43, d: 1.17, h: 1.6 },
  { x: 6.05, z: 8.65, w: 1.41, d: 1.65, h: 1.11 },
]
export const arenaBoxes = []
function solid(x, z, w, d, h, base = 0, noClimb = true) {
  arenaBoxes.push({ x, z, w, d, h, base, noClimb })
}
for (const [i, b] of remnants.entries()) {
  solid(b.x, b.z, b.w, b.d, b.h, 0, false)
  registerProp('arena-cover-' + i, 'Arena fragment ' + (i + 1), 'Cover', b.x, 0, b.z, [
    arenaBoxes.at(-1),
  ])
}
for (let k = 0; k < 8; k++) {
  const p = pier(k)
  solid(p.x, p.z, 2.26, 2.26, crown)
  // The soffits rise toward the keystone. Extend broad horizontal
  // collision strips along the vault, including its broken stubs.
  const pieces = bays[k]
  for (let i = 0; i < pieces.length; i += 2) {
    const a = pieces[i],
      b = pieces[i + 1],
      n = pieces.length === 2 ? (k % 2 ? 7 : 5) : 1
    for (let j = 0; j < n; j++) {
      const u = radius * (1 - (2 * j) / n),
        v0 = radius * (1 - (2 * (j + 1)) / n)
      const left = n === 1 ? radius * cos(PI * a) : u,
        right = n === 1 ? radius * cos(PI * b) : v0
      const width = left - right,
        y = spring + Math.sqrt(max(0, radius ** 2 - ((left + right) / 2) ** 2))
      const p = point(k, (left + right) / 2, 0),
        depth = 1.66
      const l = k % 2 ? (width + 0.8) * 0.71 : k % 4 ? depth : width
      const d = k % 2 ? l : k % 4 ? width : depth
      solid(p.x, p.z, l, d, crown, y - 0.15)
    }
  }
}

registerProp('arena', 'Arena', 'Structures', 0, 0, 0, arenaBoxes.slice(remnants.length))
for (let i = 0; i < remnants.length; i++) attachProp('arena', 'arena-cover-' + i)
// A moved mosaic can overhang the old stone terrace. Short chord strips
// support the circular floor while preserving the surrounding exits.
addFoundation(
  'arena',
  Array.from({ length: 48 }, (_, i) => {
    const z = (i + 0.5) * 0.5 - 12
    return {
      x: 0,
      z,
      w: 2 * Math.sqrt(144 - z * z),
      d: 0.5,
      h: 0.013,
      base: -0.18,
      bridge: true,
      floorPanel: true,
    }
  }),
)
// Fired clay, charcoal tesserae and granular sand. A single material
// on the whole circle keeps the many irregular courses inexpensive.
function pavement(scene) {
  const canvas = document.createElement('canvas'),
    size = 1536,
    r = randomStream(794)
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d')
  c.translate(size / 2, size / 2)
  c.scale(size / 24, size / 24)
  c.fillStyle = '#484234'
  c.fillRect(-12, -12, 24, 24)
  if (alloy) relayDeck(c, tau, r)
  else {
    const polar = (a, d) => [d * cos(a), d * sin(a)]
    function tiles(r0, r1, n, colors, phase = 0, wear = 0.032) {
      for (let j = 0; j < n; j++) {
        const a = ((j + phase) * tau) / n,
          b = a + tau / n,
          t = wear / r1
        c.beginPath()
        c.moveTo(...polar(a + t, r0 + wear * 0.5))
        c.lineTo(...polar(a + 1.7 * t, r1 - wear * 0.92))
        c.lineTo(...polar(a + 3 * t, r1 - wear * 0.4))
        c.arc(0, 0, r1 - wear * 0.4, a + 3 * t, b - t)
        c.lineTo(...polar(b - 0.71 * t, r0 + wear * 1.7))
        c.lineTo(...polar(b - 2.9 * t, r0 + wear * 0.6))
        c.arc(0, 0, r0 + wear * 0.6, b - 2.9 * t, a + t, true)
        c.closePath()
        c.fillStyle = colors[j % colors.length]
        c.fill()
        c.fillStyle = 'rgba(47,39,23,' + r() * 0.26 + ')'
        c.fill()
        c.lineWidth = wear * 0.82
        c.strokeStyle = '#d5cfb56a'
        c.stroke()
        if (r() < 0.14 && r1 - r0 > 0.55) {
          let x = a + 0.14 * (b - a)
          c.beginPath()
          c.moveTo(...polar(x, r0))
          for (let i = 0; i < 6; i++) {
            x += (b - a) * (0.21 * r() - 0.038)
            c.lineTo(...polar(x, r0 + (r1 - r0) * 0.123 * (i + 1)))
          }
          c.strokeStyle = '#574630ad'
          c.lineWidth = 0.022
          c.stroke()
        }
      }
    }
    const umber = ['#98836a', '#a69175', '#9e8769', '#b09980', '#9d8368']
    const bone = ['#dac5a2', '#b6a077', '#ccb687'],
      oxide = ['#864f36', '#a86943', '#98543e']
    const ink = ['#384548', '#505656']
    c.fillStyle = '#645348'
    c.beginPath()
    c.arc(0, 0, 4.65, 0, tau)
    c.fill()
    tiles(0.12, 0.68, 16, bone, 0, 0.013)
    tiles(0.68, 1.68, 32, oxide, 0, 0.014)
    tiles(1.68, 2.91, 36, umber, 0.5)
    tiles(2.91, 3.21, 50, bone)
    tiles(3.21, 4.27, 50, umber, 0.5)
    tiles(4.27, 4.36, 69, ink, 0, 0.008)
    tiles(4.36, 4.48, 69, bone, 0, 0.008)
    tiles(4.48, 4.98, 92, oxide, 0, 0.012)
    tiles(4.98, 5.15, 91, bone, 0.52, 0.013)
    tiles(5.15, 5.29, 110, ink, 0, 0.014)
    for (let j = 0; j < 7; j++) {
      const a = 5.29 + j * 0.95
      tiles(a, a + 0.95, 32 + j * 4, umber, r())
    }
    // Repeating feather motif inlaid in the race boundary.
    for (let j = 0; j < 92; j++) {
      c.rotate(tau / 92)
      if (r() < 0.14) continue
      c.fillStyle = bone[j % 3]
      c.beginPath()
      c.ellipse(0.125, 4.746, 0.067, 0.214, -0.55, 0, tau)
      c.fill()
    }
    // The central sand pit has claimed all but fragments of the mosaic.
    const sand = c.createRadialGradient(0, 0, 0.81, 0, 0, 4.57)
    sand.addColorStop(0, '#b69b74')
    sand.addColorStop(0.8, '#b69975ed')
    sand.addColorStop(1, '#ad8e6933')
    c.fillStyle = sand
    c.fillRect(-5, -5, 10, 10)
  }
  function stain(x, z, w, d, col) {
    c.save()
    c.translate(x, z)
    c.scale(w, d)
    const g = c.createRadialGradient(0, 0, 0.05, 0, 0, 1)
    g.addColorStop(0, col)
    g.addColorStop(1, '#42392200')
    c.fillStyle = g
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  for (let i = 0; i < 750; i++) {
    const a = r() * tau,
      d = r() * 13
    stain(
      cos(a) * d,
      sin(a) * d,
      0.4 + r() * 1.26,
      0.13 + r() * 0.77,
      d < 4 ? '#634b3026' : r() < 0.4 ? '#76702b7a' : '#55391b48',
    )
  }
  c.fillStyle = '#201d17'
  // Keep the fixed mosaic clear under movable cover in the editor.
  // Bake contact shadows at their new positions when the level loads.
  const shadows = arenaBoxes.slice(remnants.length)
  if (!editing)
    for (const [id, pose] of [
      ...remnants.map((_, i) => ['arena-cover-' + i, layout.get('arena-cover-' + i)]),
      ...Array.from(layout).filter(([id]) => id.startsWith('arena-cover-') && id.includes('~')),
    ]) {
      if (pose?.removed) continue
      const p = props.get(id.split('~')[0]),
        anchor = layout.get('arena')
      const local = anchor
        ? rebase(pose || original(p), anchor, original(props.get('arena')))
        : pose
      shadows.push(local ? shapeAt(p, p.boxes[0], local) : p.boxes[0])
    }
  for (const b of shadows)
    if (Math.abs(b.base) < 0.08) {
      for (const radius of [8, 28]) {
        c.shadowColor = '#140f0c'
        c.shadowBlur = radius
        c.fillRect(b.x - 0.46 * b.w, b.z - 0.46 * b.d, 0.92 * b.w, 0.92 * b.d)
      }
    }
  const texture = new T.CanvasTexture(canvas)
  texture.anisotropy = 8
  texture.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshLambertMaterial({ map: texture })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.noiseMap = { value: mineral() }
    shader.fragmentShader =
      'uniform sampler2D noiseMap;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
   #include <map_fragment>
   vec4 p=texture2D(noiseMap,vMapUv*vec2(8.2,8.7)),q=texture2D(noiseMap,vMapUv*vec2(2.6,2.95));
   diffuseColor.rgb*=clamp(.1+p.r*.85+p.g*.35+q.b*.6,.43,1.47);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.4,.64,.37),.75*smoothstep(.62,.87,q.r*.72+p.a*.28));
   `,
      )
  }
  const floor = new T.Mesh(new T.CircleGeometry(12, 96), mat)
  floor.rotation.x = -PI / 2
  floor.position.y = 0.013
  floor.name = alloy ? 'Navigation deck' : 'Sand pit and mosaic'
  floor.receiveShadow = true
  if (props.get('arena').split) props.get('arena').model = floor
  else scene.add(floor)
}

export function colosseum(scene, plants) {
  pavement(scene)
  markProp('arena')
  const raw = atelier(scene, 2403, true)
  const { block, disk, shell, face, flush, color, finish, random: r } = raw
  // Broken bays and the upper gallery have lost more of their enamel.
  const wear = [0.63, 0.86, 0.72, 0.93, 0.64, 0.8, 0.55, 0.91]
  const [bone, marble, sand, earth, red, deep] = alloy
    ? [ceramic, teal, frame, iron, copper, socket]
    : [0xd5c3a2, 0xbda781, 0xab8e6a, 0x926d50, 0x9d6648, 0x664b39]
  const tint = (c, w = 0.3) => color(c, 1 + w * (r() - 0.6))
  const tuft = (p, s) => plants.tuft(p.x, p.y, p.z, s)
  const vine = (p, s) => plants.vine(p.x, p.y, p.z, s)
  const chips = (p, size, count = 5) => {
    for (let i = 0; i < count; i++) {
      const s = size * (0.21 + r() * 0.69)
      block(
        p.x + (r() - 0.5) * 0.95,
        p.y + s * 0.24,
        p.z + (r() - 0.5) * 0.78,
        s * 1.35,
        s,
        s * 0.82,
        tint(i % 2 ? marble : sand),
        r() * tau,
        s * 0.24,
        0,
        0,
        s * 0.14,
      )
    }
  }
  const cube = (p, w, h, d, c, a = 0, cut = 0.055, bevel = 0.023, damage = 0.024) => {
    block(p.x, p.y, p.z, w, h, d, tint(c), a, cut, bevel, 0, damage)
  }
  // Straight-sided flutes are cut around the drum. Narrow rings above
  // and below each shaft catch the sun on otherwise shaded entrances.
  function column(x, z, h, base = 0) {
    const q = (y, w, d, c, w2 = w) => disk(x, base + y, z, w, d, tint(c), 0, 16, w2)
    q(0.17, 0.429, 0.34, earth, 0.414)
    q(0.42, 0.396, 0.16, marble, 0.352)
    q(0.53, 0.346, 0.076, bone, 0.352)
    q(0.6, 0.351, 0.06, deep, 0.333)
    const ring = (y, radius) =>
      Array.from({ length: 40 }, (_, i) => {
        const a = (i * PI) / 20,
          r = radius * (i % 2 ? 0.905 : 1)
        return v(x + cos(a) * r, base + y, z + sin(a) * r)
      })
    shell([ring(0.63, 0.329), ring(h - 0.48, 0.29)], tint(bone), 0, 0.33, false)
    q(h - 0.465, 0.323, 0.067, earth)
    q(h - 0.357, 0.311, 0.15, marble, 0.433)
    q(h - 0.27, 0.452, 0.078, bone)
    q(h - 0.19, 0.46, 0.098, red, 0.524)
  }
  // Stripped armoured buses. A few shards cling to the dark empty sockets.
  function mainBus(loc, a, s, k) {
    const plate = (u, y, t, w, h, d, c, cut = 0.028, type = 0) => {
      const p = loc(u, y, s * t)
      block(p.x, p.y, p.z, w, h, d, c, a, cut, cut * 0.35, type)
    }
    plate(0, 1.54, 1.058, 0.775, 2.98, 0.66, iron, 0.109)
    plate(0, 0.224, 1.054, 0.908, 0.485, 0.867, frame, 0.156)
    plate(0, 0.469, 1.056, 0.914, 0.14, 0.863, copper, 0.093)
    plate(0, 2.703, 1.076, 0.954, 0.366, 0.828, ceramic, 0.145)
    plate(0, 2.923, 1.064, 1.015, 0.141, 0.893, iron, 0.089)
    plate(0, 1.509, 1.38, 0.455, 2.102, 0.055, socket)
    for (const j of [-1, 1]) {
      const missing = j === s && k % 3 === 2
      if (missing) {
        raw.pipe(
          loc(0.288 * j, 0.46, s * 1.357),
          loc(0.288 * j, 1.12, s * 1.371),
          0.069,
          copper,
          0,
          8,
        )
        raw.pipe(
          loc(0.288 * j, 2.59, s * 1.357),
          loc(0.243 * j, 2.16, s * 1.401),
          0.068,
          iron,
          0,
          8,
        )
        looseWire(raw, (u, y, d) => loc(0.243 * j + u, 2.16 + y, s * (1.401 + d)), 0.62, j)
      } else {
        const gap = (k + j + s) % 3 === 0 ? 0.67 : 0
        plate(0.287 * j, 1.523 + gap * 0.5, 1.342, 0.138, 2.023 - gap, 0.166, hull, 0.052)
      }
    }
    plate(0, 1.655, 1.411, 0.314, 1.638, 0.058, teal)
    plate(0, 1.854, 1.44, 0.214, 1.188, 0.042, socket)
    if (k % 3 !== 1) plate(0, 1.975, 1.465, 0.142, 0.92, 0.019, socket, 0.008)
    const front = v(s * sin(a), 0, s * cos(a))
    deadLens(
      raw,
      (u, t, d) => loc((t - 0.5) * 0.162, 1.317 + 1.09 * u, s * (1.482 + d)),
      front,
      k + 3 * s,
    )
    if ((k + s) % 3 === 0) looseWire(raw, (u, y, d) => loc(u, 2.17 + y, s * (1.486 + d)), 0.57, s)
    for (let i = 0; i < 4; i++)
      plate(
        0,
        0.747 + i * 0.094,
        1.447,
        i === k % 4 ? 0.137 : 0.296,
        0.044,
        0.052,
        i === 3 ? iron : hull,
        0.008,
      )
  }
  for (let k = 0; k < 8; k++) {
    const p = pier(k)
    finish([0.56, 0.94, 0.68, 0.87, 0.46, 0.97, 0.74, 0.61][k])
    const a = (k * PI) / 4 + PI / 8
    const loc = (x, y, z) => v(p.x + x * cos(a) + z * sin(a), y, p.z + z * cos(a) - x * sin(a))
    cube(loc(0, 0.186, 0), 2.31, 0.392, 2.31, earth, 0, 0.44, 0.047)
    cube(loc(0, 0.433, 0), 2.23, 0.137, 2.23, marble, 0, 0.39, 0.032)
    for (let j = 0; j < 4; j++) {
      cube(
        loc(0, 0.485 + 0.557 * (j + 0.5), 0),
        2.104,
        0.557,
        2.104,
        j % 3 ? sand : marble,
        0,
        0.344,
        0.028,
        0.034,
      )
    }
    cube(loc(0, spring - 0.308, 0), 2.21, 0.115, 2.21, red, 0, 0.34, 0.021)
    cube(loc(0, spring - 0.21, 0), 2.34, 0.105, 2.34, bone, 0, 0.264, 0.018)
    cube(loc(0, spring - 0.09, 0), 2.43, 0.159, 2.43, marble, 0, 0.272, 0.021)
    for (let s of [-1, 1]) {
      const c = loc(0, 0, 1.07 * s)
      if (alloy) mainBus(loc, a, s, k)
      else column(c.x, c.z, spring)
      cube(loc(0, spring - 0.086, 1.05 * s), 1.037, 0.18, 0.987, bone, a, 0.064, 0.023, 0.012)
      for (let j = 0; j < 2; j++) {
        const spot = loc(0.38 + (r() - 0.5) * 1.3, 0.012, (1.39 + r() * 0.18) * s)
        tuft(spot, 0.61 + r() * 0.8)
        if (!j) chips(spot, 0.19)
      }
    }
    // Brickwork carried up the haunches, eaten away from the top.
    for (let j = 0; j < 6; j++) {
      const w = 1.94 - j * 0.064
      cube(
        loc(0, spring + (j + 0.5) * 0.544, 0),
        w,
        0.55,
        w,
        j % 3 === 2 ? earth : sand,
        0,
        0.34,
        0.018,
        0.035,
      )
    }
    cube(loc(0, crown - 0.51, 0), 2.106, 0.35, 2.106, earth, 0, 0.26)
    cube(loc(0, crown - 0.235, 0), 2.227, 0.22, 2.227, marble, 0, 0.36)
    cube(loc(0, crown - 0.081, 0), 2.268, 0.134, 2.268, bone, 0, 0.32)
    for (let s of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const f = loc((r() - 0.5) * 1.16, crown - 0.045, (0.83 + r() * 0.17) * s)
        if (r() < 0.51) vine(f, 0.46 + r() * 2.73)
        else tuft(f, 0.72 + r() * 0.88)
      }
    }
  }
  flush('Arena • rostra', true)
  function arch(k, lift, width, depth, start, end, offset, first) {
    const a = (k * PI) / 4
    const ln = (u, h, f) => point(k, offset + u, h, f)
    const polar = (r, t, f) => ln(r * cos(t), lift + r * sin(t), f)
    const N = first ? 21 : 13
    const lo = Math.round(start * N),
      hi = Math.round(end * N)
    for (let j = lo; j < hi; j++) {
      const key = 2 * j === N - 1
      const scale = first ? 1 : 0.54
      const u = ((j + 0.012) * PI) / N,
        b = ((j + 0.988) * PI) / N
      const ri = width - (key ? 0.11 : r() * 0.027) * scale
      const ro = width + (key ? 0.64 : 0.495) * scale
      const thick = depth * 0.5 + scale * ((key ? 0.17 : 0) + 0.071 * r())
      const color = tint(
        alloy
          ? key
            ? copper
            : j % 5 === 0
              ? teal
              : hull
          : key
            ? bone
            : j % 3 === 1
              ? marble
              : bone,
      )
      const out = v(cos(a) * cos(u), sin(u), -sin(a) * cos(u))
      const inward = out.clone().negate()
      const parts = (i, t, o, p, shade, direction, ao = null) =>
        face([i, t, o, p], shade, 0, ao, direction)
      function vault(r, d, c, n) {
        parts(
          polar(r, u, -d),
          polar(r, b, -d),
          polar(r, b, d),
          polar(r, u, d),
          c,
          n,
          [0.93, 0.67, 0.68, 0.95],
        )
      }
      vault(ri, thick, color, inward)
      vault(ro, thick, color, out)
      // Recessed mortar fills joints which would otherwise show sky
      // and flicker at grazing angles inside the arch.
      if (j > lo) {
        const t0 = ((j - 0.023) * PI) / N,
          t1 = ((j + 0.023) * PI) / N,
          d = depth * 0.5 - 0.006
        const r0 = width + 0.02 * scale,
          r1 = width + 0.466 * scale
        parts(
          polar(r0, t0, -d),
          polar(r0, t1, -d),
          polar(r0, t1, d),
          polar(r0, t0, d),
          deep,
          inward,
        )
        parts(polar(r1, t0, -d), polar(r1, t1, -d), polar(r1, t1, d), polar(r1, t0, d), deep, out)
        for (const s of [-1, 1])
          parts(
            polar(r0, t0, s * d),
            polar(r1, t0, s * d),
            polar(r1, t1, s * d),
            polar(r0, t1, s * d),
            deep,
            v(s * sin(a), 0, s * cos(a)),
          )
      }
      for (let s of [-1, 1]) {
        const norm = v(s * sin(a), 0, s * cos(a))
        const f = thick * s
        parts(
          polar(ri, u, f),
          polar(ro, u, f),
          polar(ro, b, f),
          polar(ri, b, f),
          color,
          norm,
          [0.82, 1, 1, 0.89],
        )
        if (alloy) {
          const strip = (r0, r1, offset, c, type = 0, trim = 0) => {
            const d = f + offset * scale * s
            const start = u + trim * (b - u),
              end = b - trim * (b - u)
            face(
              [polar(r0, start, d), polar(r1, start, d), polar(r1, end, d), polar(r0, end, d)],
              c,
              type,
              null,
              norm,
            )
          }
          const cut = sin(j * 2.37 + k * 11.73 + s + offset)
          strip(ri + 0.107 * scale, ro - 0.12 * scale, 0.02, cut < -0.42 ? socket : iron)
          if (key) {
            strip(ri + 0.155 * scale, ro - 0.162 * scale, 0.031, frame, 0, 0.18)
            strip(ri + 0.233 * scale, ro - 0.223 * scale, 0.047, socket, 0, 0.29)
          } else {
            if (cut > -0.42)
              strip(
                ri + 0.132 * scale,
                ri + 0.33 * scale,
                0.031,
                j % 4 === 0 ? copper : teal,
                0,
                0.04,
              )
            if (first && cut > -0.72) {
              deadLens(
                raw,
                (p, q, d) =>
                  polar(ri + 0.16 + 0.13 * q, u + (b - u) * (0.09 + p * 0.82), f + s * (0.042 + d)),
                norm,
                j + 3 * k + s,
              )
            } else if (first && cut < -0.91 && j > 1 && j < N - 2) {
              const root = polar(ri + 0.265, (u + b) * 0.5, f + s * 0.026)
              looseWire(
                raw,
                (x, y, d) =>
                  root.clone().add(v(x * cos(a) + d * norm.x, y, d * norm.z - x * sin(a))),
                0.51 - 0.34 * cut,
                s,
              )
            }
          }
        }
        // Projecting archivolt stepped around both faces.
        for (const [r1, r2] of [
          [ro - 0.079 * scale, ro],
          [ri, ri + 0.072 * scale],
        ]) {
          const edge = tint(earth)
          if (alloy && sin(j * 3.92 + k * 7.3 + s + 21 * r1) < -0.71) continue
          const f0 = f + s * 0.056 * scale
          parts(polar(r1, u, f0), polar(r2, u, f0), polar(r2, b, f0), polar(r1, b, f0), color, norm)
          parts(polar(r1, u, f0), polar(r1, u, f), polar(r1, b, f), polar(r1, b, f0), edge, inward)
          parts(polar(r2, u, f0), polar(r2, u, f), polar(r2, b, f), polar(r2, b, f0), color, out)
        }
      }
      // Exposed wedge ends and chips in the fractured bays.
      for (const t of [u, b]) {
        const side = t === u ? -1 : 1
        parts(
          polar(ri, t, -thick),
          polar(ro, t, -thick),
          polar(ro, t, thick),
          polar(ri, t, thick),
          tint(earth),
          v(-sin(t) * cos(a) * side, cos(t) * side, sin(t) * sin(a) * side),
        )
      }
    }
    // Cut the infill along the curve of the stone wedges, so none of
    // the rectangular haunch blocks protrude into the hollow vault.
    if (start === 0 && end === 1) {
      const height = width + (first ? 0.51 : 0.31)
      const course = height / (first ? 7 : 4)
      for (const s of [-1, 1]) {
        const maxX = first ? side : 1.49
        const top = first ? 7 : 4
        const x = (i) => Math.sqrt(max(0, (width + (first ? 0.34 : 0.18)) ** 2 - (i * course) ** 2))
        for (let j = 0; j < top; j++) {
          const n = Math.max(1, Math.round((maxX - x(j + 1)) / (first ? 1 : 0.73)))
          for (let t = 0; t < n; t++) {
            const f = depth * 0.5 - 0.056 - r() * 0.019
            const ring = (i) => {
              const y = lift + i * course,
                h = (maxX - x(i)) / n
              let begin = s * (x(i) + h * t),
                end = begin + s * h
              if (begin > end) [begin, end] = [end, begin]
              return [ln(begin, y, -f), ln(end, y, -f), ln(end, y, f), ln(begin, y, f)]
            }
            shell([ring(j), ring(j + 1)], tint(r() < 0.21 ? earth : sand), 0, 0.26)
          }
        }
      }
    }
    if (start !== 0 || end !== 1) {
      const theta = start === 0 ? (hi * PI) / N : (lo * PI) / N
      if (alloy && first)
        conduit(
          raw,
          (u, h, d) =>
            polar(width + 0.23, theta, start === 0 ? u : -u).add(v(d * cos(a), h, -d * sin(a))),
          1.31,
          k,
        )
      if (first)
        for (let i = 0; i < 2; i++) {
          const p = polar(
            width + 0.42,
            theta + (i + 0.5) * (start === 0 ? -0.092 : 0.092),
            depth * (i ? -0.51 : 0.51),
          )
          vine(p, 0.59 + r() * 1.25)
        }
    }
  }
  for (let k = 0; k < 8; k++) {
    const a = (k * PI) / 4
    finish(wear[k])
    const pr = (u, y, z = 0) => point(k, u, y, z)
    const b = bays[k]
    for (let i = 0; i < b.length; i += 2) arch(k, spring, radius, 1.65, b[i], b[i + 1], 0, true)
    if (b.length === 2) {
      for (let j = 0; j < 7; j++) {
        const u = (side * (2 * j - 6)) / 7
        cube(pr(u, crown - 0.24), (2 * side) / 7, 0.19, 1.92, earth, a)
        cube(pr(u, crown - 0.075), (2 * side) / 7, 0.15, 2.02, bone, a)
      }
      for (const s of [-1, 1]) {
        cube(pr(0, crown - 0.374, s * 0.857), side * 2, 0.095, 0.182, bone, a, 0.014, 0.008, 0.009)
        if (alloy) {
          cube(
            pr(0, crown - 0.247, s * 0.971),
            side * 2 - 0.135,
            0.197,
            0.129,
            iron,
            a,
            0.018,
            0.006,
            0.006,
          )
          for (let j = 0; j < 9; j++) {
            const chipped = sin(j * 3.4 + s + k) < -0.41
            cube(
              pr(0.859 * (j - 4), crown - 0.244, s * 1.04),
              chipped ? 0.196 : 0.641,
              0.09,
              0.044,
              chipped ? iron : hull,
              a,
              0.011,
              0.003,
              0.006,
            )
          }
        } else
          for (let j = 0; j < 27; j++) {
            block(
              ...pr(0.3 * (j - 13), crown - 0.253, s * 0.962).toArray(),
              0.139,
              0.129,
              0.112,
              tint(bone),
              a,
            )
          }
        for (let i = 0; i < 4; i++) {
          const q = r() * 6.58 - 3.29
          tuft(pr(q, crown, 0.76 * s), 0.78 + r() * 0.8)
          if (r() < 0.6) vine(pr(q, crown, 1.07 * s), 0.41 + r() * 1.65)
        }
      }
    }
  }
  flush('Arena • entrance vaults', true)
  // Only the western bays retain arches above the main vaults.
  for (const k of [0, 2, 4, 5, 6]) {
    if (k === 4) {
      // Open sky above the north entrance. Reserve the former triple
      // arch's random draws so neighboring ruins and trees stay identical.
      for (let i = 0; i < 2904; i++) r()
      plants.reserveDraws(alloy ? 372 : 360, alloy ? 175 : 170)
      continue
    }
    const a = (k * PI) / 4,
      span = (side * 2) / 3
    finish(wear[k] + 0.15)
    const pr = (u, h, z = 0) => point(k, u, crown + h, z)
    if (k === 5 || k === 6) {
      const count = k === 5 ? 2 : 1
      for (let j = 0; j < count; j++) {
        const center = side - (j + 0.5) * span
        const n = k === 6 ? 0.26 : 1
        arch(k, crown + 1.54, 1.06, 1, 0, n, center, false)
        if (n === 1) {
          cube(pr(center, 2.93), span, 0.15, 1.31, earth, a)
          cube(pr(center, 3.04), span + 0.03, 0.116, 1.47, bone, a)
          for (let s of [-1, 1]) {
            const spot = pr(center + r() - 0.5, 3.09, 0.768 * s)
            vine(spot, 0.88 + r() * 1.64)
          }
        }
      }
      for (let j = 0; j <= count; j++) {
        const u = side - j * span
        const height = k === 6 && j === 1 ? 0.78 : 1.54
        cube(pr(u, height * 0.5), 0.67, height, 1.04, marble, a)
        cube(pr(u, height - 0.083), 0.93, 0.17, 1.22, bone, a)
        if (!j) {
          for (let i = 0; i < (k === 6 ? 1 : 3); i++)
            cube(pr(u, 1.815 + 0.546 * i), 1.11, 0.566, 1.25, marble, a, 0.067, 0.022, 0.041)
        }
      }
      if (k === 5) {
        const u = side - 2 * span
        arch(k, crown + 1.54, 1.06, 1, 0, 0.23, u - span / 2, false)
        cube(pr(u, 1.788), 0.87, 0.51, 1.05, earth, a)
      }
    }
    const start = k === 5 ? 3.11 : 0
    for (let j = 0; j < 8; j++) {
      const u = (side * (7 - 2 * j)) / 8
      let n = [2, 1, 1, 0, 0, 0, 1, 2][j]
      if (k === 5) n = [2, 2, 1, 0, 0, 0, 0, 0][j]
      if (k === 6) n = [0, 1, 0, 0, 0, 1, 1, 1][j]
      if (k === 2) n = [0, 0, 0, 0, 1, 1, 2, 3][j]
      for (let i = 0; i < n; i++) {
        const p = pr(u + 0.14 * (r() - 0.5), start + 0.41 * (i + 0.5) - 0.048, 0.18 * (r() - 0.5))
        cube(p, 1.03, 0.498, 1.46, r() < 0.54 ? earth : sand, a, 0.125, 0.044, 0.114)
        if (i === n - 1) tuft(p.clone().add(v(0, 0.155, 0)), 0.72 + r())
      }
    }
  }
  flush('Arena • broken loggia', true)
  // The main vaults have become a root bed. Plant the long runners
  // above the imposts, clear of the sightline down the open entrances.
  for (const [k, offset, len, width, sign] of [
    [4, 2.86, 4.35, 2.43, -1],
    [4, -3.4, 1.66, 1.32, -1],
    [5, -1.4, 2.86, 3.64, -1],
    [6, -2.76, 3.02, 2.01, 1],
    [2, 2.9, 2.53, 1.22, -1],
    [0, -2, 1.61, 2.47, 1],
  ]) {
    const at = (u, y, d) => point(k, offset + u, crown + y, (1.01 + d) * sign)
    ivy(raw, plants, at, width, len, 731 + k * 43 + floor(offset))
  }
  flush('Arena • climbing ivy')
  for (const [i, b] of remnants.entries()) {
    markProp('arena-cover-' + i)
    const { x, z, h, w, d } = b
    finish(wallFinish(x, z))
    const n = Math.ceil(h / 0.57)
    const height = (h - 0.172) / n
    for (let i = 0; i < n; i++) {
      const k = 1 + Math.floor(max(w, d) / 2.55)
      const dx = w > d ? w / k : w,
        dz = w > d ? d : d / k
      for (let j = 0; j < k; j++) {
        const p = v(
          x + (dx - w) * 0.5 + (w > d ? dx * j : 0),
          height * (i + 0.5),
          z + (dz - d) * 0.5 + (d > w ? dz * j : 0),
        )
        cube(
          p,
          dx - 0.056,
          height + 0.012,
          dz - 0.056,
          i === 1 ? marble : sand,
          0,
          0.084,
          0.033,
          0.049,
        )
      }
    }
    cube(v(x, h - 0.082, z), w, 0.171, d, bone, 0, 0.084, 0.033, 0.028)
    if (alloy) wallPlates(raw, x, z, w, d, 0, h)
    if (h > 1.7) vine(v(x - w * 0.27, h, z + d * 0.54), h * 0.62)
    for (let j = 0; j < 5; j++) {
      const p = v(x + (r() - 0.5) * w, 0.012, z + (d * 0.5 + 0.08) * (j % 2 ? -1 : 1))
      tuft(p, 0.66 + r() * 0.72)
      chips(p, 0.17 + r() * 0.087)
    }
  }
  markProp()
  flush('Arena • wall remnants', true)
}
