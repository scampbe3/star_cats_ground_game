import * as T from 'three'
// Wide static batches otherwise stay visible from every point on the map.
// Share vertex streams and materials, and subdivide just the index buffers.
// Clamp the far treeline into the outer cells to avoid very small draws.
const partition = new Map([
  ['Foliage', 6],
  ['Crooked branches', 6],
  ['Broken retaining walls', 3],
  ['Relay cargo', 3],
  ['Gravel', 2],
  ['Shore and meadow', 6],
  ['Highland stone', 6],
  ['Gold grass', 6],
  ['Fir boughs', 6],
  ['High aqueduct', 2],
  ['Halls of the watch', 2],
  ['Stair galleries', 2],
])
export function partitionWorld(scene) {
  const v = new T.Vector3()
  for (const mesh of scene.children.slice()) {
    const n = partition.get(mesh.name)
    if (!n || !mesh.geometry.index || mesh.geometry.index.count < 12000) continue
    const g = mesh.geometry,
      p = g.attributes.position,
      idx = g.index.array
    const bins = new Map()
    const cellExtent = n >= 6 ? 247 : 86
    const cell = (t) => Math.min(n - 1, Math.max(0, Math.floor(n * (t / (3 * cellExtent) + 0.5))))
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i],
        b = idx[i + 1],
        c = idx[i + 2]
      const k =
        cell(p.getX(a) + p.getX(b) + p.getX(c)) + n * cell(p.getZ(a) + p.getZ(b) + p.getZ(c))
      let part = bins.get(k)
      if (!part) {
        part = { box: new T.Box3(), indices: [] }
        bins.set(k, part)
      }
      part.indices.push(a, b, c)
      for (let j = i; j < i + 3; j++) part.box.expandByPoint(v.fromBufferAttribute(p, idx[j]))
    }
    if (bins.size < 2) continue
    scene.remove(mesh)
    for (const { box, indices } of bins.values()) {
      const q = new T.BufferGeometry()
      for (const [key, attr] of Object.entries(g.attributes)) q.setAttribute(key, attr)
      q.setIndex(indices)
      q.boundingBox = box.expandByScalar(0.18)
      q.boundingSphere = box.getBoundingSphere(new T.Sphere())
      const chunk = mesh.clone()
      chunk.geometry = q
      scene.add(chunk)
    }
  }
}
