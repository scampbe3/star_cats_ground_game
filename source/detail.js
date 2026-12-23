import * as T from 'three'
import { levels } from './indices.js'
import { reserveLevels } from './reserve-indices.js'

// One set of GPU buffers per detail level for the entire squad. The same
// skeleton, bones, materials and textures continue to drive each actor.
const cache = new WeakMap()
const canvas = typeof document === 'undefined' ? null : document.getElementById('game')
const bounds = new T.Sphere(new T.Vector3(0, -0.21, 0), 1.85)
function read(data) {
  if (Uint8Array.fromBase64) return new Uint16Array(Uint8Array.fromBase64(data).buffer)
  const raw = atob(data),
    bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return new Uint16Array(bytes.buffer)
}
function prepare(source, streamsByLevel) {
  const meshes = [source]
  for (const streams of streamsByLevel) {
    const [index, map] = streams.map(read)
    const geo = new T.BufferGeometry()
    geo.setIndex(new T.BufferAttribute(index, 1))
    for (const [name, attr] of Object.entries(source.attributes)) {
      // Simplification preserves UV islands, so a single index stream
      // addresses every original attribute, including the skin weights.
      const n = attr.itemSize,
        src = attr.array,
        dst = new src.constructor(n * map.length)
      for (let i = 0, k = 0; i < map.length; i++) {
        const start = map[i] * n
        for (let j = 0; j < n; j++) dst[k++] = src[start + j]
      }
      geo.setAttribute(name, new T.BufferAttribute(dst, n, attr.normalized))
    }
    geo.boundingSphere = bounds
    meshes.push(geo)
  }
  for (const geo of meshes) cache.set(geo, meshes)
  return meshes
}

export function optimizeFoes(foes, cam) {
  // Nominal projected heights at 900p and 54 degrees: 225 and 115 px.
  // Account for aim zoom and adaptive resolution. Use overlapping bands
  // to keep normal head bob from switching levels back and forth.
  const scale = Math.min(1.48, Math.max(0.68, (canvas?.height || 900) / 900))
  const f = 1.96261 / (cam.projectionMatrix.elements[5] * scale)
  for (let i = 0; i < foes.length; i++) {
    const { skin, root, brute, loadout } = foes[i]
    if (foes[i].drone || foes[i].vex || !root.visible) continue
    const geo = skin.geometry
    const set =
      cache.get(geo) ||
      prepare(geo, loadout ? reserveLevels[loadout.name] : brute ? levels.brute : levels.jackal)
    // A conservative local envelope also covers rolls and blast tumbles.
    // Static bounds avoid a CPU skinning pass when the renderer culls.
    skin.boundingSphere = bounds
    skin.frustumCulled = true
    const q = root.position,
      p = cam.position
    const dx = p.x - q.x,
      dy = p.y - q.y - 0.96,
      dz = p.z - q.z
    const d = (Math.sqrt(dx * dx + dy * dy + dz * dz) * f * 1.06) / root.scale.y
    const near = geo === set[0] ? 8.15 : 7.05
    const far = geo === set[2] ? 13.8 : 15.95
    skin.geometry = d < near ? set[0] : d < far ? set[1] : set[2]
  }
}
