import { Vector3 } from 'three'

// The abandoned relay shares the old foundations and all of their collision
// planes. Only the skin, service hardware and floor markings change.
export const alloy = new URLSearchParams(globalThis.location?.search).get('ruins') !== 'stone'

export const iron = 0x334756,
  frame = 0x526873,
  hull = 0x85979a,
  ceramic = 0xd0d0ba,
  teal = 0x347982,
  copper = 0x915838,
  socket = 0x14242a,
  gold = 0xa78c5c

// Both sides of a wall share the same exposure. No construction RNG here.
export const wallFinish = (x, z) => 0.73 + 0.26 * Math.sin(x * 7.3 - z * 21.4)

// Fragments of smoked glass in an empty lamp trough. The two end pieces use
// the ordinary reflective metal batch, so they only catch scene lighting.
export function deadLens(raw, at, normal, seed) {
  const t = Math.sin(seed * 7.451)
  raw.face([at(0, 0, 0), at(1, 0, 0), at(1, 1, 0), at(0, 1, 0)], 0x0e191e, 0, null, normal)
  for (const s of [-1, 1]) {
    if (t * s < -0.67) continue
    const p = (u, v) => at(s < 0 ? u : 1 - u, v, 0.009)
    const w = 0.25 + 0.14 * t * s
    raw.face(
      [p(0.02, 0.09), p(w, 0.09), p(w - 0.077, 0.55), p(0.02, 0.88)],
      0x3c5357,
      1,
      null,
      normal,
    )
    raw.face([p(0.02, 0.88), p(w - 0.077, 0.55), p(w + 0.055, 0.91)], 0x25393e, 1, null, normal)
  }
}

// A short, kinked cable dangling from the surviving end of a stripped chase.
// Local coordinates are metres across, up and out from the damaged panel.
export function looseWire(raw, at, len, side = 1) {
  const p = at(0, 0, 0),
    bend = Math.sin(p.x * 11.9 + p.y * 7.6 + p.z * 8.9)
  len *= 0.83 + 0.17 * bend
  const q = at(0.034 * side, -len * 0.29, 0.084)
  const u = at((0.098 + 0.057 * bend) * side, -len * 0.59, 0.126),
    v = at(0.11 * bend * side, -len, 0.104)
  raw.pipe(p, q, 0.038, iron, 0, 5)
  raw.pipe(q, u, 0.031, socket, 0, 5)
  raw.pipe(u, v, 0.024, socket, 0, 5)
  raw.pipe(v, at(0.068 * bend * side, -len - 0.105, 0.12), 0.015, copper, 0, 5)
}

// A narrow utility chase on each broad side of a surviving wall panel.
// Yaw is measured in the same frame as the upper and lower ledges.
export function wallPlates(raw, x, z, w, d, y, h) {
  const { block, face } = raw
  const wide = w > d,
    len = Math.max(w, d),
    depth = Math.min(w, d),
    height = Math.min(1.65, h - y) - 0.26
  const slots = Math.max(1, Math.floor(len / 1.24)),
    span = len / slots
  for (const s of [-1, 1]) {
    const point = (a, b, offset) => {
      const f = s * (depth * 0.5 + offset)
      return new Vector3(x + (wide ? a : f), h - 0.217 + b, z + (wide ? f : a))
    }
    const normal = new Vector3(wide ? 0 : s, 0, wide ? s : 0)
    const panel = (a, b, offset, width, high, thick, c) => {
      block(
        ...point(a, b, offset).toArray(),
        width,
        high,
        thick,
        c,
        wide ? 0 : Math.PI / 2,
        high < 0.12 ? 0 : 0.061,
      )
    }
    const paint = (a, b, offset, width, high, c, lean = 0) => {
      const q = (u, v) => point(a + u * width + v * lean, b + v * high, offset)
      face([q(-0.5, -0.5), q(0.5, -0.5), q(0.5, 0.5), q(-0.5, 0.5)], c, 0, null, normal)
    }
    for (let j = 0; j < slots; j++) {
      const a = (j - (slots - 1) * 0.5) * span
      const rust = Math.sin(x * 4 + z * 3 + j * 4.1 + s)
      panel(a, -height * 0.5, -0.016, span - 0.13, height, 0.094, iron)
      if (rust < -0.8) {
        // Lost outer cladding exposes a row of corroded cooling fins.
        paint(a, -height * 0.45, 0.042, span - 0.25, height * 0.75, socket)
        for (let i = -2; i <= 2; i++) {
          const len = height * (i === s ? 0.21 : i === 0 ? 0.49 : 0.68)
          panel(
            a + i * (span - 0.29) * 0.163,
            -height * 0.115 - len * 0.5,
            0.057,
            0.067,
            len,
            0.038,
            i === 1 ? copper : frame,
          )
        }
        paint(a - span * 0.168, -height * 0.308, 0.084, span * 0.41, 0.052, teal)
        if (rust < -0.927)
          looseWire(
            raw,
            (u, v, t) => point(a + s * (span - 0.29) * 0.163 + u, -height * 0.325 + v, 0.064 + t),
            height * 0.34,
            s,
          )
        continue
      }
      // Rip the lower corner off some of the covers. A folded, uneven edge
      // reveals the dark backplate, battery ribs and a severed lead inside.
      const broken = rust < 0.03 || rust > 0.83
      const w = span - 0.22,
        pigment = rust > 0.71 ? teal : hull
      panel(a, -height * 0.405, 0.036, w, height * 0.72, 0.052, broken ? socket : pigment)
      if (broken) {
        const dir = rust > 0 ? s : -s
        const lip = [0.75, 0.74, 0.62, 0.69, 0.53, 0.58, 0.32, 0.39, 0.29].map((v, i) =>
          Math.max(0.26, Math.min(0.76, v + 0.115 * Math.sin(rust * 38 + i * 2.14))),
        )
        const at = (i, v, t) => point(a + dir * (i / 8 - 0.5) * (w - 0.024), -height * v, t)
        for (let i = 4; i < 8; i++)
          paint(
            a + dir * (i / 8 - 0.46) * w,
            -height * 0.564,
            0.068,
            0.036,
            height * 0.33,
            i === 6 ? copper : frame,
          )
        for (let i = 0; i < 8; i++) {
          const bottom = (k) => at(k, lip[k], 0.078 + 0.007 * k)
          face(
            [at(i, 0.046, 0.069), at(i + 1, 0.046, 0.069), bottom(i + 1), bottom(i)],
            pigment,
            0,
            null,
            normal,
          )
          face(
            [
              bottom(i),
              bottom(i + 1),
              at(i + 1, lip[i + 1] + 0.021, 0.07),
              at(i, lip[i] + 0.021, 0.07),
            ],
            i % 3 ? iron : copper,
            0,
            null,
            normal,
          )
        }
        if (rust > -0.46)
          looseWire(
            raw,
            (u, v, t) => point(a + dir * w * 0.317 + u, -height * 0.25 + v, 0.091 + t),
            height * 0.46,
            dir,
          )
      }
      const offset = broken ? 0.107 : 0.073
      paint(a, -height * 0.18, offset, span * 0.56, 0.096, socket)
      paint(a - span * 0.19, -height * 0.18, offset + 0.007, span * 0.11, 0.042, frame)
      if (!broken && rust > 0.15)
        paint(a + span * 0.31, -height * 0.43, 0.077, 0.057, height * 0.594, copper)
      if (rust < -0.33)
        for (const k of [-1, 0, 1])
          paint(a + k * 0.137, -height * 0.321, 0.124, 0.069, height * 0.116, frame, 0.083)
    }
  }
}

// A split length of exposed conductor, cut flush where a vault snapped.
// Several inner cores survive after the outer conduit has been stripped.
export function conduit(raw, at, len, phase = 0) {
  const { pipe } = raw
  for (let i = 0; i < 3; i++) {
    const r = 0.133 - 0.021 * i
    const a = 0.4 * Math.sin(phase + i * 13.7),
      b = 0.45 * Math.cos(i * 7.52 + phase)
    const drop = i === 0 ? 0.2 : 0.47 + 0.28 * i
    const p = at(-0.315 + i * 0.315, 0.015, 0),
      q = at(-0.315 + i * 0.315 + a * 0.19, -drop * 0.57, b * 0.19)
    const t = at(-0.315 + i * 0.315 + a * 0.46, -drop * len, b * 0.47)
    const u = q.clone().lerp(t, 0.81)
    pipe(p, q, r, iron, 0, 8)
    pipe(q, u, r, i === 0 ? teal : frame, 0, 8)
    pipe(u, t, r * 0.68, copper, 0, 8)
  }
}

// A torn navigation rose, painted on the circular loading floor. The divided
// bearing scale is intentionally incomplete where salt and sand wore it off.
export function relayDeck(c, tau, r) {
  const polar = (a, d) => [Math.cos(a) * d, Math.sin(a) * d]
  const plate = (r0, r1, a, b, color, edge = 0.014) => {
    const t = edge / r1
    c.beginPath()
    c.arc(0, 0, r1, a + t, b - t)
    c.arc(0, 0, r0, b - t, a + t, true)
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  const polygon = (pts, color) => {
    c.beginPath()
    for (const p of pts) c.lineTo(...p)
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  const paint = ['#96a29e', '#929f9e', '#8d9b9e', '#85979b', '#98a4a1']
  const shell = '#b7b7a7',
    ink = '#29424d',
    rust = '#88583e',
    teal = '#3f686c'
  const ring = (r0, r1, n, colors, phase = 0, edge = 0.013) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + phase) * tau) / n,
        b = a + tau / n
      plate(r0, r1, a, b, colors[i % colors.length], edge)
    }
  }
  c.fillStyle = ink
  c.fillRect(-12, -12, 24, 24)
  for (const [j, n] of [24, 24, 32, 32, 40].entries()) {
    const a = 5.31 + j * 1.35,
      b = a + 1.31
    ring(a, b, n, paint, (j % 2) * 0.5)
    for (let i = 0; i < n; i++) {
      const theta = ((i + 0.5 + (j % 2) * 0.5) * tau) / n
      const d = 0.34 / b
      plate(a + 0.11, a + 0.18, theta - d, theta + d, ink)
      plate(a + 0.11, a + 0.15, theta - d, theta + d * 0.1, i % 5 ? teal : shell)
      if (i % 4 === 2)
        for (let k = 0; k < 4; k++)
          plate(b - 0.37 + k * 0.074, b - 0.33 + k * 0.074, theta - d * 0.88, theta + d * 0.88, ink)
    }
  }
  ring(4.97, 5.26, 32, [shell, shell, shell, rust])
  ring(4.41, 4.9, 32, [teal, '#365b63', teal, '#547575'])
  ring(4.24, 4.36, 48, [shell])
  for (let j = 0; j < 128; j++) {
    if (r() < 0.31) continue
    const a = (j * tau) / 128
    plate(4.47, j % 4 ? 4.62 : 4.83, a - 0.01, a + 0.01, j % 4 ? '#96b6ab' : shell)
  }
  ring(2.36, 4.18, 16, paint)
  ring(1.963, 2.31, 32, [ink, ink, ink, teal])
  ring(0.04, 1.91, 8, ['#56757b', '#5a797e'])
  for (let i = 0; i < 8; i++) {
    c.save()
    c.rotate((i * tau) / 8)
    const l = i % 2 ? 2.23 : 3.47
    polygon(
      [
        [0, l],
        [-0.475, 0.72],
        [0, 1.02],
        [0.475, 0.72],
      ],
      i % 2 ? ink : teal,
    )
    polygon(
      [
        [0, l],
        [0, 1.02],
        [0.475, 0.72],
      ],
      shell,
    )
    if (!(i % 2)) {
      polygon(
        [
          [0, 3.94],
          [-0.42, 3.58],
          [-0.33, 3.45],
          [0, 3.72],
          [0.33, 3.45],
          [0.42, 3.58],
        ],
        ink,
      )
      for (const s of [-1, 1])
        polygon(
          [
            [s * 0.52, 5.36],
            [s * 0.67, 5.36],
            [s * 0.67, 7.82],
            [s * 0.52, 7.64],
          ],
          shell,
        )
    }
    c.restore()
  }
  ring(0.01, 0.79, 1, [ink])
  ring(0.12, 0.61, 8, [rust])
  ring(0.01, 0.4, 1, [shell])
  for (let j = 0; j < 1200; j++) {
    const [x, z] = polar(r() * tau, r() * 12)
    c.fillStyle = j % 3 ? '#2b444954' : '#926e508c'
    c.fillRect(x, z, 0.08 + r() ** 3 * 0.47, 0.02 + r() * 0.073)
  }
}
