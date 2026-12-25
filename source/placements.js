import * as T from 'three'
import basin from './default-layout.json' with { type: 'json' }

// Geometry builders always see the unmodified plan. Only the final draw ranges
// and physical shapes are transformed, keeping the fixed terrain and random
// sequences independent of the user's layout.
export const editing = new URLSearchParams(globalThis.location?.search).get('editor') === '1'
export const props = new Map()
const owners = new WeakMap(),
  batches = new WeakMap(),
  streams = new WeakMap()
let current
export function registerProp(id, label, category, x, y, z, boxes, structure = false) {
  if (props.has(id) || boxes.some((b) => owners.has(b))) throw Error('Invalid prop group ' + id)
  const p = { id, label, category, x, y, z, boxes, structure }
  props.set(id, p)
  for (const b of boxes) owners.set(b, p)
}
// A structure may carry smaller editable units. Keep local edits in the
// original plan's coordinate frame so the same layout works before and
// after moving, hiding, restoring or copying an entire assembly.
export function attachProp(parent, id) {
  const p = props.get(id)
  if (!props.has(parent) || !p || p.parent || id === parent) throw Error('Invalid attachment ' + id)
  for (let a = parent; a; a = props.get(a).parent) if (a === id) throw Error('Cyclic attachment ' + id)
  p.parent = parent
  props.get(parent).structure = true
}
export function addFoundation(id, boxes) {
  // Some floors originally rest directly on the terrain. Only a moved
  // instance needs a separate support surface in the collision grid.
  props.get(id).foundation = boxes
}
export function parentOf(id, changes) {
  const t = changes.get(id)
  return props.has(id) ? (t?.detached ? null : props.get(id).parent) : t?.parent
}
export function rebase(t, from, to) {
  const turn = (to.turn - from.turn + 4) % 4
  const c = [1, 0, -1, 0][turn],
    s = [0, 1, 0, -1][turn]
  const x = t.x - from.x,
    z = t.z - from.z
  return {
    x: to.x + c * x + s * z,
    y: to.y + (t.y - from.y),
    z: to.z + c * z - s * x,
    turn: (t.turn + turn) % 4,
  }
}
export function resolvePoses(changes) {
  const result = new Map()
  function get(id) {
    if (result.has(id)) return result.get(id)
    const p = sourceOf(id),
      parent = parentOf(id, changes)
    let t = changes.get(id) || original(p)
    if (parent) {
      const anchor = original(sourceOf(parent)),
        next = get(parent)
      if (next.removed) t = { ...t, removed: true }
      else if (!t.removed && !same(anchor, next)) t = rebase(t, anchor, next)
    }
    result.set(id, t)
    return t
  }
  for (const id of props.keys()) get(id)
  for (const id of changes.keys()) get(id)
  return result
}
export function markProp(ref) {
  current = typeof ref === 'string' ? props.get(ref) : owners.get(ref)
}
export function tag(batch, start, count = 1) {
  if (!current || !current.split) return
  let runs = batches.get(batch)
  if (!runs) batches.set(batch, (runs = []))
  const prev = runs.at(-1)
  if (prev && prev.prop === current && prev.end === start) prev.end += count
  else runs.push({ start, end: start + count, prop: current })
}
export function linkBatch(batch, geometry) {
  const runs = batches.get(batch)
  if (runs) streams.set(geometry.attributes.position, runs)
}

// The storage revision belongs to this map release. Leave earlier saves in
// their own namespace. Exported layouts still use the version 1 coordinates.
const pathKey = 'star-cats/relay-07/layout/3/' + (globalThis.location?.pathname || '')
export const viewKey = pathKey + '/camera'
export const defaultLayout = new Map(basin.props.map(({ id, ...pose }) => [id, pose]))
export function original(p) {
  return { x: p.x, y: p.y, z: p.z, turn: 0 }
}
export function sourceOf(id) {
  return props.get(id.split('~')[0])
}
export function same(a, b) {
  return a.x === b.x && a.y === b.y && a.z === b.z && a.turn === b.turn
}
export function parseLayout(text) {
  const data = JSON.parse(text)
  if (data?.version !== 1 || !Array.isArray(data.props) || data.props.length > props.size + 250)
    throw Error('Choose a Relay 07 layout JSON file.')
  const changes = new Map()
  let copies = 0
  for (const entry of data.props) {
    const { id, x, y, z, turn, removed, parent, detached } = entry || {}
    const p = typeof id === 'string' && sourceOf(id)
    const copy = p && p.id !== id
    if (!p || changes.has(id) || (copy && (!/^[^~]+~[0-9]{1,8}$/.test(id) || ++copies > 250 || removed)))
      throw Error('Unknown or repeated prop in layout.')
    if (
      ![x, y, z].every(Number.isFinite) ||
      Math.abs(x) > 600 ||
      Math.abs(y) > 360 ||
      Math.abs(z) > 600 ||
      !Number.isInteger(turn) ||
      turn < 0 ||
      turn > 3 ||
      (removed !== undefined && typeof removed !== 'boolean')
    )
      throw Error('Invalid transform for ' + p.label)
    if (
      (parent !== undefined &&
        (!copy ||
          typeof parent !== 'string' ||
          !p.parent ||
          sourceOf(parent)?.id !== p.parent ||
          !parent.includes('~'))) ||
      (detached !== undefined && (copy || !p.parent || detached !== true))
    )
      throw Error('Invalid structure link.')
    const link = parent ? { parent } : detached ? { detached: true } : {}
    if (removed) changes.set(id, { ...original(p), removed: true, ...link })
    else if (copy || detached || !same(original(p), { x, y, z, turn }))
      changes.set(id, { x, y, z, turn, ...link })
  }
  for (const { parent } of changes.values())
    if (parent && !changes.has(parent)) throw Error('Missing structure in layout.')
  return changes
}
export function serialize(changes) {
  return JSON.stringify({
    version: 1,
    props: [...changes].sort(([a], [b]) => a.localeCompare(b)).map(([id, pose]) => ({ id, ...pose })),
  })
}
export function saveLayout(changes) {
  const json = serialize(changes)
  parseLayout(json)
  localStorage.setItem(pathKey, json)
}
export const layout = new Map(),
  edits = new Map()
export let layoutError = ''

function load() {
  let saved
  try {
    saved = localStorage.getItem(pathKey)
  } catch {}
  const embedded = globalThis.document?.getElementById?.('level-data')?.textContent
  // Each file describes a complete layout against the procedural plan. Even
  // an empty props array must replace the new default when loading an old file.
  let positions = defaultLayout
  try {
    if (saved || embedded) positions = parseLayout(saved || embedded)
  } catch (e) {
    layoutError = e.message
  }
  for (const [id, pose] of positions) edits.set(id, pose)
  if (edits.size)
    for (const [id, pose] of resolvePoses(edits)) {
      const p = sourceOf(id)
      if (pose.removed || p.id !== id || !same(original(p), pose)) layout.set(id, pose)
    }
  for (const p of props.values()) p.split = editing || layout.has(p.id)
  for (const id of layout.keys()) sourceOf(id).split = true
}
export function shapeAt(p, b, pose, id = p.id) {
  const x = b.x - p.x,
    z = b.z - p.z,
    dy = pose.y - p.y
  const c = [1, 0, -1, 0][pose.turn],
    s = [0, 1, 0, -1][pose.turn]
  return {
    ...b,
    turn: pose.turn,
    instance: id,
    x: pose.x + c * x + s * z,
    z: pose.z + c * z - s * x,
    base: b.base + dy,
    h: b.h + dy,
    w: pose.turn % 2 ? b.d : b.w,
    d: pose.turn % 2 ? b.w : b.d,
  }
}
// Called once before the route graph, contact bins and ray caches are built.
export function placeCollisions(boxes) {
  load()
  if (!layout.size) return boxes
  const result = []
  for (const b of boxes) {
    const p = owners.get(b),
      pose = p && layout.get(p.id)
    if (!pose?.removed) result.push(pose ? shapeAt(p, b, pose) : { ...b })
  }
  for (const [id, pose] of layout) {
    const p = sourceOf(id)
    if (pose.removed) continue
    if (id !== p.id) for (const b of p.boxes) result.push(shapeAt(p, b, pose, id))
    for (const b of p.foundation || []) result.push(shapeAt(p, b, pose, id))
  }
  return result
}
export function setTransform(group, pose) {
  group.position.set(pose.x, pose.y, pose.z)
  group.rotation.y = (pose.turn * Math.PI) / 2
  group.visible = !pose.removed
  if (group.userData.tide !== undefined) {
    const foam = group.getObjectByName('Wreck • Breakers')
    if (foam) {
      foam.visible = Math.abs(pose.y - group.userData.tide) < 0.08
      foam.raycast = () => {}
    }
  }
}
export function makeInstance(p, id, pose) {
  const group = p.group.clone()
  group.name = id
  setTransform(group, pose)
  return group
}

// Split just the triangle indices. Materials, atlases and vertex buffers
// remain shared, even for duplicates. Normal play keeps untouched batches.
export function splitProps(scene) {
  if (!editing && !layout.size) return
  for (const p of props.values())
    if (p.split) {
      p.group = new T.Group()
      p.group.name = p.id
      p.bounds = new T.Box3()
    }
  const v = new T.Vector3()
  for (const mesh of scene.children.slice()) {
    const g = mesh.geometry,
      pos = g?.attributes.position,
      runs = streams.get(pos)
    if (!runs) continue
    const lookup = new Array(pos.count),
      byProp = new Map(),
      fixed = []
    for (const { prop, start, end } of runs) lookup.fill(prop, start, end)
    const index = g.index.array
    for (let i = 0; i < index.length; i += 3) {
      const prop = lookup[index[i]]
      let part = fixed
      if (prop) {
        part = byProp.get(prop)
        if (!part) byProp.set(prop, (part = []))
      }
      part.push(index[i], index[i + 1], index[i + 2])
    }
    if (fixed.length) g.setIndex(fixed)
    else scene.remove(mesh)
    for (const [p, indices] of byProp) {
      const geo = new T.BufferGeometry()
      for (const [key, attr] of Object.entries(g.attributes)) geo.setAttribute(key, attr)
      geo.setIndex(indices)
      const bounds = new T.Box3()
      for (const i of indices) bounds.expandByPoint(v.fromBufferAttribute(pos, i))
      geo.boundingBox = bounds.expandByScalar(0.06)
      geo.boundingSphere = bounds.getBoundingSphere(new T.Sphere())
      const part = mesh.clone()
      part.geometry = geo
      part.position.set(-p.x, -p.y, -p.z)
      p.bounds.union(bounds.clone().translate(part.position))
      p.group.add(part)
    }
  }
  for (const p of props.values())
    if (p.split) {
      if (p.model) {
        if (p.id === 'wreck') p.group.userData.tide = p.y
        p.model.position.sub(new T.Vector3(p.x, p.y, p.z))
        p.bounds.union(new T.Box3().setFromObject(p.model))
        p.group.add(p.model)
      }
      setTransform(p.group, layout.get(p.id) || original(p))
      scene.add(p.group)
    }
  if (!editing)
    for (const [id, pose] of layout) {
      const p = sourceOf(id)
      if (id !== p.id) scene.add(makeInstance(p, id, pose))
    }
}
