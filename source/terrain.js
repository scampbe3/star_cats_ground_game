import { pierVerge } from './strand.js'
import { skyline, tunnelMouth, mouth } from './tunnel.js'
import * as T from 'three'
import { ground, X, Z, westExtent, westHall } from './ground.js'
import { trees, blocks, features, extras, stairs } from './districts.js'
import { atelier, randomStream, v, tau, mineral } from './masonry.js'
import { alloy } from './alloy.js'
import { trailSample, hillTrack } from './pass.js'
import { canalX } from './span.js'
import { canalBank } from './canal-bank.js'
import { crossings } from './crossings.js'
const { abs, min, max, floor, cos, sin, hypot, PI } = Math
const unit = (x) => min(1, max(0, x))
const noise = (x, z) =>
  0.55 * sin(1.27 * x + 0.57 * z) + 0.43 * cos(0.46 * x + z * 1.13) + 0.36 * sin(2.37 * z - 2.8 * x)
export function trail(x, z, seed = false) {
  const w = x + 72 + 7 * sin(0.08 * z),
    n = x + 12 - 7 * sin(z * 0.112)
  if (z < -48) {
    const high = trailSample(x, z).distance
    const valley = abs(x - 8 - 3 * cos(z * 0.15)) + max(0, -z - 104)
    const south = abs(z + 58 + 6 * sin(x * 0.091)) + max(0, x - 16)
    return min(high, valley, south, abs(n) + max(0, -z - 59))
  }
  // Aim the path between the columns by the time it meets the floor.
  // Keep the original centerline for deterministic forest seeding.
  let center = -8 - 2 * sin(x * 0.19)
  if (!seed && x < -40 && x >= westHall.x - 6) {
    const t = unit((-x - 40) / (-westHall.x - 44))
    center += (westHall.z - center) * t * t * (3 - 2 * t)
  }
  return min(abs(z - center), abs(w), abs(n), abs(x - 74) + max(0, z + 8))
}
function path(x, z, original = false) {
  if (abs(x) > 40 || z < -44) return trail(x, z)
  const r = hypot(x, z),
    lane = abs(x - 1.8 * sin(z * 0.16))
  let d = min(abs(r - 13), abs(x), abs(z + 0.12 * x))
  if (x > 6 && z > -16) d = min(d, abs(z + 8), abs(z - 9))
  if (x < -12) d = min(d, abs(z + 4), abs(z - 10), abs(x + 30))
  if (z < -12)
    d = min(d, abs(z + 27), abs(z + 35), abs(x + 16) + (original ? 0 : max(0, z + 27)), abs(x - 19))
  if (z > 16) d = min(lane, abs(x + 20), abs(x - 20), abs(z - 25))
  if (x > 27) d = min(d, abs(x - 30), abs(x - 35))
  return d
}
export function buildTerrain(scene, plants) {
  const rng = randomStream(1941),
    raw = atelier(scene, 986, true)
  const { face, block, color, flush } = raw
  const sand = new T.Color(0xd5b67e),
    silt = new T.Color(0x8c8662),
    grass = new T.Color(0x627f3f),
    fern = new T.Color(0x938f48)
  const pathTint = new T.Color(0xab916d),
    rock = new T.Color(0xb29374),
    drain = new T.Color(0x747555)
  const nearBank = (x, z) => abs(x - canalX) <= 4 && z >= -22 && z < 20
  const geometry = new T.BufferGeometry(),
    pos = [],
    idx = [],
    uv = [],
    col = [],
    verge = []
  const W = X + 2,
    H = Z + 1,
    left = westExtent + 2,
    stride = W + left + 1
  const extra = randomStream(8752) // Preserve the seeded colours on the original grid.
  for (let j = -H; j <= H; j++)
    for (let i = -left; i <= W; i++) {
      const y = skyline(i, j, ground)
      const n = noise(i, j),
        lane = path(i, j),
        p = pos.length / 3
      const cut = nearBank(i, j)
      const soil = grass
        .clone()
        .lerp(fern, unit(0.38 + n * 0.48))
        .lerp(pathTint, unit(1.96 - 0.68 * lane + n * 0.23))
      if (cut) soil.copy(drain).lerp(silt, unit(n * 0.7 + 0.55))
      soil.lerp(sand, unit((j - 20 + n * 1.8) / 7)).lerp(silt, unit((j - 29 + n * 0.46) * 0.42))
      if (abs(i) > 40 || abs(j) > 44) {
        const slope = max(
          abs(y - skyline(i + 1, j, ground)),
          abs(y - skyline(i, j - 1, ground)),
          abs(y - skyline(i, j + 1, ground)),
          abs(y - skyline(i - 1, j, ground)),
        )
        soil.copy(grass).lerp(fern, unit(0.49 + 0.34 * sin(i * 0.19 + j * 0.11) + n * 0.23))
        if (j < -60) soil.lerp(new T.Color(0x396a58), unit((y - 8) / 30 + n * 0.18))
        soil.lerp(pathTint, unit(1.69 - 0.64 * lane + n * 0.12))
        soil.lerp(sand, unit((-y - 1) * 0.55 + n * 0.27)).lerp(silt, unit((-y - 3.5) * 2))
        const cliff = rock
          .clone()
          .lerp(
            new T.Color(0x845843),
            unit(0.36 + 0.3 * sin(y * 0.65 + i * 0.106) + 0.27 * sin(y * 1.24 - j * 0.13)),
          )
        if (slope < 1.25 && j < -50 && lane < 2.24) soil.lerp(pathTint, unit(2.35 - lane + 0.1 * n))
        const expose = unit((slope - 0.54) * 1.85 + n * 0.12)
        soil.lerp(cliff, expose)
        if (slope > 1) soil.multiplyScalar(0.78 + 0.09 * sin(y * 2.7 + i * 0.116))
      }
      // Wind-dried sand reaches the foot of the hill. A darker, narrow
      // tidemark follows the waterline instead of a fixed texture boundary.
      if (j > 19 && i > -65) {
        const dry = unit((j - 20 + n * 1.6) / 7) * unit((i + 65) / 10)
        soil.lerp(sand, dry).lerp(silt, dry * unit((-y - 3.94 + 0.03 * n) * 4.4))
      }
      if (i < -79) soil.lerp(pathTint, hillTrack(i, j))
      if (i < -94 && i >= mouth && abs(j + 34) < 6) {
        const t = unit((-i - 94) / (-mouth - 95)),
          turn = 1 - t * t * (3 - 2 * t)
        const wear = unit(2.34 + 0.85 * t - abs(j + 33 + 2.87 * turn) + 0.41 * n)
        soil.lerp(pathTint, wear * (0.18 + 0.66 * t))
      }
      if (abs(i - canalX) === 4 && abs(j) < 16) soil.copy(rock).multiplyScalar(0.53)
      if (canalBank(i, j)) {
        // Both vertices of each exposed cut pick up the same bedrock.
        // Let sand and meadow return where the bank runs down to grade.
        const sign = Math.sign(i - canalX)
        const rise = ground(canalX + 5 * sign, j) - ground(canalX + 4 * sign, j)
        const stone = rock
          .clone()
          .lerp(
            new T.Color(0x845843),
            unit(0.43 + 0.3 * sin(y * 0.65 + i * 0.106) + 0.27 * sin(y * 1.24 - j * 0.13)),
          )
        soil.lerp(
          stone.multiplyScalar(0.75 + 0.11 * sin(y * 2.7 + i * 0.116)),
          unit((rise - 0.55) * 1.8),
        )
      }
      soil.multiplyScalar(
        (0.91 + (i < -W ? extra() : rng()) * 0.19) *
          (1 - 0.13 * unit(sin(0.71 * i + 0.13 * j) + cos(0.36 * j))),
      )
      verge.push(pierVerge(i, j))
      col.push(...soil.toArray())
      pos.push(i, y, j)
      uv.push((i + 0.4 * y) * 0.138, (j - 0.89 * y) * 0.138)
      if (i < W && j < H && (i >= -W || (j >= -54 && j < -23)) && !tunnelMouth(i, j))
        idx.push(p, p + stride, p + 1, p + 1, p + stride, p + stride + 1)
    }
  for (const [n, data, k] of [
    ['position', pos, 3],
    ['color', col, 3],
    ['uv', uv, 2],
  ])
    geometry.setAttribute(n, new T.Float32BufferAttribute(data, k))
  geometry.setAttribute('shoreDistance', new T.Float32BufferAttribute(verge, 1))
  geometry.setIndex(idx)
  geometry.computeVertexNormals()
  const mat = new T.MeshLambertMaterial({ map: mineral(), vertexColors: true })
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute float shoreDistance;varying float shore;varying vec3 rockPosition;varying vec3 rockNormal;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nshore=shoreDistance;rockPosition=position;rockNormal=normal;',
      )
    s.fragmentShader =
      'varying float shore;varying vec3 rockPosition;varying vec3 rockNormal;\n' + s.fragmentShader
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '').replace(
      '#include <map_fragment>',
      `
    #include <color_fragment>
    vec4 paste=texture2D(map,vMapUv);
    vec4 fine=texture2D(map,vMapUv*3.2);
    vec4 moss=texture2D(map,vMapUv*.28);
    float grain=.49*paste.r+.4*fine.g+.46*fine.b+.31*moss.b;
    diffuseColor.rgb*=clamp(.106+grain,.46,1.48);
    float green=smoothstep(.56,.72,.55*moss.r+.25*paste.a+.2*fine.b);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.4,.72,.41),green*.77);
    // The worn earth is part of the hillside itself. Grain, small breaks
    // in the edge and a sandy runout visually connect paving to beach.
    if(shore<1.1){
      float shoulder=shore+.52*(paste.r-.51)+.74*(moss.b-.51)+.29*(fine.b-.51);
      float sand=smoothstep(24.3,31.8,rockPosition.z);
      float wear=(1.-smoothstep(-.54,.43,shoulder))*(1.-.60*sand);
      float dust=clamp(.19+.74*paste.r+.41*fine.b+.33*moss.r,.61,1.3);
      vec3 clay=mix(vec3(.282,.153,.078),vec3(.561,.379,.226),.33+.52*sand-.145*shore);
      diffuseColor.rgb=mix(diffuseColor.rgb,clay*dust,wear);
    }
    // Weathering runs horizontally even where the relief rises tens of
    // metres in one cell. Side projection also avoids stretched cliff UVs.
    float bank=1.-smoothstep(.51,.87,rockNormal.y);
    if(bank>.01){
      vec3 wp=rockPosition;
      vec2 v=vec2(wp.x+.7*wp.z,wp.y)*vec2(.07,.13);
      vec4 coarse=texture2D(map,v);
      vec4 cracks=texture2D(map,vec2(wp.x-.37*wp.z,wp.y)*vec2(.26,.88));
      float fold=wp.y*.43+.35*sin(wp.x*.29+wp.z*.21+.15*wp.y)+.34*coarse.b+.105*cracks.r;
      float line=1.-smoothstep(.019,.117,abs(fract(fold)-.5));
      float band=.82+.078*sin(6.283*fold)+.19*coarse.r+.063*sin(fold*19.);
      float wet=1.-smoothstep(-4.,-.4,wp.y);
      vec3 tone=mix(vec3(.85,.62,.49),vec3(1.13,1.06,1.),coarse.b);
      vec3 strata=tone*band*(.67+.4*coarse.r+.28*cracks.b)*(1.-.25*line-.29*wet);
      diffuseColor.rgb*=mix(vec3(1.),strata,bank);
    }
   `,
    )
  }
  const earth = new T.Mesh(geometry, mat)
  earth.receiveShadow = true
  earth.name = 'Shore and meadow'
  scene.add(earth)
  // Thin reclaimed paving follows the actual triangles and dissolves into sand.
  for (let j = -43; j < 28; j++)
    for (let i = -39; i < 39; i++) {
      const x = i + 0.5,
        z = j + 0.5,
        d = path(x, z, true)
      if (
        hypot(x, z) < 11.99 ||
        d > 2.86 ||
        nearBank(x, z) ||
        (abs(x - canalX) < 5.25 && z > -26) ||
        rng() < 0.06 + 0.61 * unit((d - 1.19) * 0.71) + unit((z - 18) * 0.13)
      )
        continue
      const base = ground(i, j),
        bx = ground(i + 1, j),
        bz = ground(i, j + 1),
        bd = ground(i + 1, j + 1)
      if (abs(base + bd - bx - bz) > 0.02) continue
      const off = 0.012 + rng() * 0.012,
        R = 0.49 - rng() * 0.021
      const at = (u, t) => v(x + u, ground(x + u, z + t) + off, z + t)
      const chip = rng() ** 3 * 0.37 + 0.018
      const hue = color(
        rng() < 0.42 ? (alloy ? 0x919a92 : 0xb39873) : alloy ? 0x7b8989 : 0xa49177,
        0.84 + 0.25 * rng(),
      )
      if (path(x, z) > 2.86) continue
      face(
        [
          at(-R, -R + chip),
          at(-R, R),
          at(R - 0.03, R),
          at(R, R - 0.03),
          at(R, -R),
          at(-R + chip, -R),
        ],
        hue,
        0,
        [0.84, 1, 1, 1, 0.93, 0.88],
      )
    }
  flush('Eroded flagstones', false, true)
  // Clusters planted on the shoulders of paths and around the bases of walls.
  for (let i = 0; i < 1240; i++) {
    const x = rng() * 80 - 40,
      z = rng() * 73 - 44
    if (
      hypot(x, z) < 12.2 ||
      path(x, z, true) < 1.87 ||
      (abs(x - canalX) < 5.3 && z > -25 && z < 17)
    )
      continue
    if (rng() < 0.58) plants.tuft(x, ground(x, z) - 0.011, z, 0.4 + rng() * 0.93)
    else {
      const s = 0.05 + rng() ** 2 * 0.32
      block(
        x,
        ground(x, z) + 0.009,
        z,
        s * 1.8,
        s * 0.7,
        s,
        color(0xab916d, 0.84 + rng() * 0.34),
        rng() * tau,
        0.044,
        0.016,
        0,
        0.014,
      )
    }
  }
  for (const b of [...blocks, ...trees]) {
    for (let i = 0; i < 5; i++) {
      const x = b.x + (rng() - 0.5) * (b.w + 0.71),
        z = b.z + (rng() < 0.5 ? -1 : 1) * (b.d * 0.5 + rng() * 0.5)
      if (z < 30) plants.tuft(x, ground(x, z), z, 0.36 + rng() * 0.74)
    }
  }
  // Pebbles accumulate on the two edges, with a few in the tread.
  const chip = randomStream(12418)
  for (let n = 0; n < 1220; n++) {
    const x = -48 + 10 * chip(),
      z = 8 + 23.6 * chip(),
      edge = pierVerge(x, z)
    if (edge > 1.05 || (edge < -0.24 && chip() > 0.13) || x > -39) continue
    const y = ground(x, z)
    if (edge > 0.21 && chip() < 0.27) {
      plants.tuft(x, y - 0.082, z, 0.61 + chip() * 0.85)
    } else {
      const a = (0.027 + chip() ** 3 * 0.146) * (edge < -0.2 ? 0.58 : 1)
      block(
        x,
        y - 0.018,
        z,
        1.58 * a,
        a,
        a,
        color(chip() < 0.45 ? 0xbd9c73 : 0x977e5a, 0.74 + chip() * 0.43),
        chip() * tau,
        a * 0.25,
        a * 0.11,
        0,
        0.006,
      )
    }
  }
  flush('Gravel', false, false)
}
