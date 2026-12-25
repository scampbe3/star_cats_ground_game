import { tag, linkBatch } from './placements.js'
import * as T from 'three'
import { alloy } from './alloy.js'
import { serviceSheet, panelMark } from './service-marks.js'
export const v = (...a) => new T.Vector3(...a)
export const tau = Math.PI * 2
const { cos, sin, abs, max, min, floor } = Math
export function randomStream(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
// Tileable pigment, pitting and lichen at several frequencies. Build the
// relief once at startup. A second, coarser instance breaks up long walls.
let rock
export function mineral() {
  if (rock) return rock
  const rnd = randomStream(806),
    n = 512,
    bytes = new Uint8Array(n * n * 4),
    data = new Float32Array(n * n)
  for (let step = 128; step >= 1; step /= 2) {
    const size = n / step,
      ns = Float32Array.from({ length: size * size }, () => rnd() - 0.5)
    const weight = 0.26 + 0.45 * (step / 128) ** 0.43
    for (let y = 0; y < n; y++) {
      const top = floor(y / step) * size,
        bottom = (top + size) % ns.length
      let b = (y / step) % 1
      b = b * b * (3 - 2 * b)
      for (let x = 0; x < n; x++) {
        const i = floor(x / step),
          j = (i + 1) % size
        let f = (x / step) % 1
        f = f * f * (3 - 2 * f)
        data[y * n + x] +=
          weight *
          ((1 - b) * ((1 - f) * ns[top + i] + f * ns[top + j]) +
            b * ((1 - f) * ns[bottom + i] + f * ns[bottom + j]))
      }
    }
  }
  const byte = (z) => min(255, max(0, z))
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x,
        k = i * 4,
        a = data[i],
        d = data[y * n + ((x + 1) % n)] - a,
        e = data[((y + 1) % n) * n + x] - a
      const grain = rnd() - 0.5
      bytes[k] = byte(129 + a * 126 + grain * 45)
      bytes[k + 1] = byte(128 + 138 * (d + e) + grain * 42)
      bytes[k + 2] = byte(128 + 160 * data[(i + 17141) % data.length] + grain * 70)
      bytes[k + 3] = byte(128 + 340 * (a - 0.14) + 95 * grain)
    }
  rock = new T.DataTexture(bytes, n, n, T.RGBAFormat)
  rock.wrapS = rock.wrapT = T.RepeatWrapping
  rock.magFilter = T.LinearFilter
  rock.minFilter = T.LinearMipmapLinearFilter
  rock.generateMipmaps = true
  rock.anisotropy = 4
  rock.needsUpdate = true
  return rock
}
// Keep the original pigment channels but repurpose alpha on the masonry
// atlas for fine cracks and spalled grains. It is sampled with the grit,
// so even the nearest arch adds no decal geometry or separate pass.
function weathered(corroded = false) {
  const src = mineral().image,
    canvas = document.createElement('canvas')
  const { width: w, height: h } = src
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d'),
    r = randomStream(12790)
  function split(x, y, a, n, width) {
    for (let j = 0; j < n; j++) {
      const t = j / n,
        step = 2 + 8 * r(),
        k = a + (r() - 0.5) * 1.76,
        u = x + cos(k) * step,
        v = y + sin(k) * step
      c.lineWidth = width * (0.26 + sin(t * Math.PI)) * (0.6 + 0.7 * r())
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(u, v)
      c.stroke()
      if (width > 0.84 && j > 1 && r() < 0.17)
        split(x, y, a + (r() < 0.5 ? 1 : -1), 3 + 6 * r(), 0.63)
      x = u
      y = v
      a += (r() - 0.5) * 0.69
    }
  }
  for (let i = 0; i < 13; i++)
    split(37 + r() * (w - 74), 41 + r() * (h - 82), r() * tau, 4 + 10 * r(), 0.68 + r() * 0.78)
  for (let i = 0; i < 310; i++) {
    const u = r() * w,
      v = r() * h
    for (let j = 0; j < 5; j++) {
      const d = r() ** 4 * 1.8 + 0.31
      c.fillRect(u + r() * 8, v + r() * 11, d, d * 0.78)
    }
  }
  if (corroded) {
    // Branching fractures, gouged flakes and pinholes in the old enamel.
    // Local atlas seed, shared across all abandoned structures.
    for (let i = 0; i < 12; i++)
      split(48 + r() * (w - 96), 53 + r() * (h - 106), r() * tau, 6 + 14 * r(), 1.06 + 1.62 * r())
    for (let i = 0; i < 73; i++) {
      const x = r() * w,
        y = r() * h,
        angle = r() * tau
      const dx = cos(angle),
        dy = sin(angle)
      for (let j = 0; j < 21; j++) {
        const d = 1 + 5 * r() ** 3,
          q = r() ** 2 * 27,
          s = 6 * (r() - 0.5)
        c.fillRect(x + dx * q + dy * s, y + dy * q - dx * s, d, d * 0.63)
      }
    }
  }
  const mask = c.getImageData(0, 0, w, h).data,
    bytes = src.data.slice()
  for (let i = 3; i < bytes.length; i += 4) bytes[i] = mask[i]
  const t = new T.DataTexture(bytes, w, h, T.RGBAFormat)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}
let rockMat, metalMat, lampMat, leafMat, alloyMat
function patina() {
  if (alloyMat) return alloyMat
  const m = (alloyMat = new T.MeshStandardMaterial({
    vertexColors: true,
    map: weathered(true),
    roughness: 0.86,
    metalness: 0.09,
  }))
  const sheet = serviceSheet(randomStream(7734))
  m.onBeforeCompile = (s) => {
    s.uniforms.service = { value: sheet }
    s.vertexShader =
      'attribute vec3 mark; varying vec3 vMark; attribute float paintAge; varying float vAge;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     vAge=paintAge; vMark=mark;
   `,
      )
    // Apply the vertex pigment first. Sun and salt lighten exposed enamel,
    // while the darkest vents and joints retain their contrast.
    s.fragmentShader =
      'uniform sampler2D service; varying vec3 vMark; varying float vAge;\n' +
      s.fragmentShader.replace('#include <color_fragment>', '').replace(
        '#include <map_fragment>',
        `
     #include <color_fragment>
     vec3 pigment=diffuseColor.rgb;
     vec4 grain=texture2D(map,vMapUv);
     vec4 salt=texture2D(map,vMapUv*.341+vec2(.12,.63));
     vec4 streak=texture2D(map,vMapUv*vec2(3.27,.468)+.035*salt.rg);
     float noise=.49*grain.g+.34*grain.r+.39*streak.g+.33*salt.b;
     // The same erosion cuts into transfers, vents and exposed connectors.
     if(vMark.x>-.5){
       float tile=floor(vMark.x+.5);
       vec2 cell=vec2(mod(tile,3.),floor(tile/3.));
       vec2 uv=(cell+clamp(vMark.yz,.008,.992))/vec2(3.,2.);
       vec4 ink=texture2D(service,uv);
       float wear=smoothstep(.38,.82,grain.r*.68+streak.g*.32);
       pigment=mix(pigment,ink.rgb,ink.a*(.98-.48*wear*vAge));
     }
     float luma=dot(pigment,vec3(.299,.587,.114));
     float bloom=smoothstep(.31,.74,.58*salt.r+.24*grain.r+.18*streak.b);
     float fade=vAge*(.21+.59*bloom)*smoothstep(.014,.101,luma);
     vec3 chalk=vec3(1.04,1.,.9)*(.095+.81*luma);
     diffuseColor.rgb=mix(pigment,chalk,fade);
     diffuseColor.rgb*=clamp(.24+noise+vAge*(grain.b-.55)*.79,.43,1.32);
     // Dark exposed metal, rust bleeding down from it and damp deposits.
     // The same three atlas samples supply the large stains and their edges.
     float oxide=smoothstep(.589,.8,salt.r*.48+grain.b*.15+streak.r*.37+.137*vAge);
     float scale=smoothstep(.53,.72,grain.r*.69+grain.g*.31+.083*vAge);
     vec3 rust=vec3(.136,.062,.033)*(.46+noise)*mix(pigment,vec3(.77),vAge);
     diffuseColor.rgb=mix(diffuseColor.rgb,rust,oxide*(.47+.49*scale));
     float bare=smoothstep(.59,.68,.56*grain.r+.28*salt.b+.16*streak.b+.062*vAge);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.054,.047)*(.42+noise),bare*vAge*.73);
     float moss=smoothstep(.57,.76,salt.b*.54+grain.r*.26+grain.b*.2+.071*vAge);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.056,.096,.031)*(.6+.46*noise)*mix(pigment,vec3(.47),vAge),moss*.8);
     float runoff=smoothstep(.51,.76,streak.r)*smoothstep(.31,.7,salt.r);
     diffuseColor.rgb*=1.-vAge*.59*runoff;
     diffuseColor.rgb*=1.-(.47+.49*vAge)*grain.a;
   `,
      )
  }
  return m
}
function material(type, ruin) {
  if (type === 3)
    return (leafMat ??= new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
  if (type === 2) return (lampMat ??= new T.MeshBasicMaterial({ vertexColors: true }))
  if (type === 1)
    return (metalMat ??= new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.49,
      metalness: 0.24,
    }))
  if (ruin && alloy) return patina()
  if (rockMat) return rockMat
  const m = (rockMat = new T.MeshLambertMaterial({ vertexColors: true, map: weathered() }))
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `
     vec4 grit=texture2D(map,vMapUv);
     vec4 vein=texture2D(map,vMapUv*.283+vec2(.47,.33));
     // Compact runoff channels cross the broader stains and salt bloom.
     // The long axis follows the stone courses even around curved piers.
     vec4 wear=texture2D(map,vMapUv*vec2(2.36,.46)+.024*vein.rg);
     float pigment=.55*grit.r+.32*vein.b+.37*grit.g+.23*wear.g;
     diffuseColor.rgb*=clamp(.256+pigment,.44,1.52);
     float fade=smoothstep(.52,.76,.61*vein.g+.39*grit.b);
     float gray=dot(diffuseColor.rgb,vec3(.299,.587,.114));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(gray+.063),.106+.32*fade);
     float moss=smoothstep(.496,.724,vein.r*.63+grit.b*.21+wear.b*.16);
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.31,.57,.34),.91*moss);
     diffuseColor.rgb*=1.-.32*smoothstep(.57,.79,wear.r)*smoothstep(.37,.71,vein.g);
     diffuseColor.rgb*=1.-.72*grit.a*smoothstep(.19,.71,vein.b);
   `,
    )
  }
  return m
}
export function atelier(scene, seed = 716, ruin = false) {
  const random = randomStream(seed)
  const base = {}
  let sets = []
  // A single normalized byte lets neighbouring spans weather differently
  // without splitting the material batch or changing any construction seeds.
  const painted = ruin && alloy
  let age = 0
  function finish(wear = 0) {
    age = Math.round(255 * max(0, min(1, wear)))
  }
  const color = (hex, amt = 1) =>
    typeof hex === 'number'
      ? (base[hex] ??= new T.Color(hex)).clone().multiplyScalar(amt)
      : hex.clone().multiplyScalar(amt)
  const sub = (a, b) => a.clone().sub(b)
  const normal = (a, b, c) => sub(b, a).cross(sub(c, a)).normalize()
  function face(points, col, kind = 0, ao = null, expected = null, mark = null) {
    const batch = (sets[kind] ??= {
      pos: [],
      normal: [],
      color: [],
      uv: [],
      idx: [],
      age: [],
      marks: [],
    })
    const n = normal(...points),
      off = batch.pos.length / 3,
      c = color(col)
    tag(batch, off, points.length)
    if (expected && n.dot(expected) < 0) {
      n.negate()
    }
    const along = abs(n.x) > abs(n.z),
      flat = abs(n.y) > 0.64
    for (let i = 0; i < points.length; i++) {
      const p = points[i],
        a = ao?.[i] ?? 1
      batch.pos.push(p.x, p.y, p.z)
      batch.normal.push(n.x, n.y, n.z)
      batch.color.push(c.r * a, c.g * a, c.b * a)
      if (painted && kind === 0) {
        batch.age.push(age)
        if (mark) batch.marks.push(...mark(p, i))
        else batch.marks.push(-1, 0, 0)
      }
      if (kind === 0)
        batch.uv.push(
          (flat ? p.x : along ? p.z + 0.174 * p.x : p.x + 0.174 * p.z) * 0.32,
          (flat ? p.z : p.y + 0.038 * p.x) * 0.32,
        )
    }
    const flip = expected && normal(...points).dot(n) < 0
    for (let i = 2; i < points.length; i++) {
      if (flip) batch.idx.push(off, off + i, off + i - 1)
      else batch.idx.push(off, off + i - 1, off + i)
    }
  }
  function shell(rings, baseCol, kind = 0, shade = 0, caps = true, panels = false) {
    const n = rings[0].length
    for (let h = 1; h < rings.length; h++) {
      const l = rings[h - 1],
        u = rings[h]
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n
        const mark = panels ? panelMark(l, u, i, j) : null
        face(
          [l[i], u[i], u[j], l[j]],
          baseCol,
          kind,
          [h === 1 ? 1 - shade : 1, 1, 1, h === 1 ? 1 - shade : 1],
          null,
          mark,
        )
      }
    }
    if (caps) {
      face(rings.at(-1).slice().reverse(), baseCol, kind)
      face(rings[0], color(baseCol, 0.72), kind)
    }
  }
  // Prop-local axes rotate about Y with the same convention as Object3D.
  function block(x, y, z, w, h, d, col, ang = 0, cut = 0, bevel = 0, kind = 0, damage = 0) {
    cut = min(cut, w * 0.31, d * 0.31)
    const a = w * 0.5,
      b = d * 0.5,
      c = cos(ang),
      s = sin(ang)
    const coords =
      cut > 0
        ? [
            [-a + cut, -b],
            [a - cut, -b],
            [a, -b + cut],
            [a, b - cut],
            [a - cut, b],
            [-a + cut, b],
            [-a, b - cut],
            [-a, -b + cut],
          ]
        : [
            [-a, -b],
            [a, -b],
            [a, b],
            [-a, b],
          ]
    const ring = (dy, k) =>
      coords.map(([i, j]) => {
        const u = i - Math.sign(i) * (k + damage * random()),
          t = j - Math.sign(j) * (k + damage * random())
        return v(x + c * u + s * t, y + dy - damage * random() * 0.47, z + c * t - s * u)
      })
    const bevelSize = min(bevel, h * 0.33, w * 0.15, d * 0.15)
    shell(
      bevelSize
        ? [
            ring(-h / 2, bevelSize),
            ring(-h / 2 + bevelSize, 0),
            ring(h / 2 - bevelSize, 0),
            ring(h / 2, bevelSize),
          ]
        : [ring(-h / 2, 0), ring(h / 2, 0)],
      col,
      kind,
      kind === 0 ? 0.23 : 0,
      true,
      painted && age > 0 && kind === 0,
    )
  }
  function pipe(a, b, r, col, kind = 1, steps = 10, r2 = r) {
    const u = sub(b, a).normalize(),
      right = v(0, abs(u.y) < 0.95 ? 1 : 0, abs(u.y) < 0.95 ? 0 : 1)
        .cross(u)
        .normalize()
    const fwd = right.clone().cross(u).normalize()
    const ring = (p, size) =>
      Array.from({ length: steps }, (_, i) =>
        p
          .clone()
          .addScaledVector(right, cos((i * tau) / steps) * size)
          .addScaledVector(fwd, sin((i * tau) / steps) * size),
      )
    shell([ring(a, r), ring(b, r2)], col, kind)
  }
  function disk(x, y, z, r, h, col, kind = 1, n = 28, r2 = r) {
    pipe(v(x, y - h * 0.5, z), v(x, y + h * 0.5, z), r, col, kind, n, r2)
  }
  function beam(a, b, w, h, col, kind = 1) {
    const u = sub(b, a).normalize(),
      t = v(0, abs(u.y) < 0.98 ? 1 : 0, abs(u.y) < 0.98 ? 0 : 1)
        .cross(u)
        .normalize()
    const g = t.clone().cross(u)
    const ring = (p) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([x, y]) =>
        p
          .clone()
          .addScaledVector(t, w * x * 0.5)
          .addScaledVector(g, h * y * 0.5),
      )
    shell([ring(a), ring(b)], col, kind)
  }
  function flush(name, shadows = false, receive = true) {
    for (let k = 0; k < sets.length; k++) {
      const b = sets[k]
      if (!b) continue
      const g = new T.BufferGeometry()
      for (const [key, a, n] of [
        ['position', b.pos, 3],
        ['normal', b.normal, 3],
        ['uv', b.uv, 2],
        ['color', b.color, 3],
      ])
        if (a.length) g.setAttribute(key, new T.Float32BufferAttribute(a, n))
      if (b.age.length) {
        g.setAttribute('paintAge', new T.Uint8BufferAttribute(b.age, 1, true))
        g.setAttribute('mark', new T.Float32BufferAttribute(b.marks, 3))
      }
      g.setIndex(b.idx)
      linkBatch(b, g)
      const mesh = new T.Mesh(g, material(k, ruin))
      mesh.name = name
      mesh.receiveShadow = receive && k < 2
      mesh.castShadow = shadows && k < 2
      scene.add(mesh)
    }
    sets = []
    finish()
  }
  return { block, beam, pipe, disk, face, shell, flush, finish, random, color }
}

// Root a patch behind a ledge, crawl over the lip, then split it into
// hanging tendrils. The local frame lets one patch follow any wall angle.
export function ivy(raw, plants, at, width, length, seed) {
  const r = randomStream(seed),
    { face, beam, color } = raw
  const n = Math.ceil(width * 3.75)
  const greens = [0x2e633d, 0x487622, 0x839e38, 0x3e7b37, 0xa8b83c, 0x779f42]
  for (let i = 0; i < n; i++) {
    const u = width * ((i + 0.16 + r() * 0.68) / n - 0.5),
      t = u / width
    const long = length * (0.34 + 0.74 * r()) * (1 - 1.93 * t * t)
    const angle = tau * r(),
      bend = 0.24 * r() - 0.12
    const root = at(u, -0.044, -0.22)
    if (r() < 0.63) plants.tuft(...root.toArray(), 0.82 + r() * 0.76)
    const p = at(u, 0.022, 0.018 + 0.069 * r())
    beam(root, p, 0.044, 0.039, 0x4c5732, 0)
    plants.vine(...p.toArray(), long * 0.86)
    const k = Math.ceil(long / 0.33)
    let old = p
    for (let j = 0; j < k; j++) {
      const s = (j + 1) / k
      const a = u + 0.14 * sin(angle + 4.4 * s) + bend * s
      const h = -long * s,
        d = 0.14 + 0.048 * sin(s * 6.4 + angle) + 0.069 * r()
      const next = at(a, h, d)
      const offset = v(0.011 - 0.005 * s, 0, 0.009 - 0.005 * s)
      face(
        [
          old.clone().sub(offset),
          old.clone().add(offset),
          next.clone().add(offset),
          next.clone().sub(offset),
        ],
        0x405530,
        3,
      )
      const prior = old
      old = next
      // Fold the leaves over a midrib so each half catches different light.
      for (let v of [-1, 1]) {
        const root = prior.clone().lerp(next, v === 1 ? 0.24 : 0.84)
        const h0 = root.y - next.y + h
        const w = (0.126 + 0.122 * r()) * (1 - 0.47 * s),
          q = h0 - w * (r() * 0.97 + 0.42)
        const tip = at(a + v * w, q, d + w * 0.64),
          vein = at(a + v * w * 0.39, (q + h0) * 0.5, d + w * 0.55)
        const c = color(greens[floor(r() * greens.length)], 0.73 + r() * 0.4)
        for (let f of [-1, 1]) {
          const edge = at(
            a + v * w * (0.32 + 0.23 * f),
            h0 + (q - h0) * 0.24 + w * 0.37 * f,
            d + 0.16 * w,
          )
          const edge2 = at(
            a + v * w * (0.67 + 0.15 * f),
            h0 + (q - h0) * 0.62 + w * 0.24 * f,
            d + 0.39 * w,
          )
          face([vein, root, edge, edge2, tip], c, 3, [1, 0.72, 0.64, 0.82, 0.94])
        }
      }
    }
  }
}
