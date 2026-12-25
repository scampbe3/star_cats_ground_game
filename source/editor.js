import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import {
  defaultLayout,
  edits,
  resolvePoses,
  parentOf,
  rebase,
  layoutError,
  viewKey,
  props,
  original,
  sourceOf,
  setTransform,
  makeInstance,
  parseLayout,
  saveLayout,
  serialize,
  same,
} from './placements.js'
import { ground, westExtent, X, Z, south } from './ground.js'
import { mountEditor, propIcon } from './editor-ui.js'

const v = (...p) => new T.Vector3(...p)
const clamp = (a, min, max) => Math.max(min, Math.min(max, a))
const round = (n) => Math.round(n * 1000) / 1000
const axes = ['x', 'y', 'z'],
  colors = ['#ff816c', '#95ea99', '#67c8ff']
const aqueduct = defaultLayout.get('arcade-0')
const zones = [
  ['West Hall', -52, -8, 17, 13, 11],
  ['Arena', 0, 0, 21, 23, 26],
  ['Aqueduct', aqueduct.x, aqueduct.z, 24, 26, 31, aqueduct.y + 1.6],
  ['East terrace', 32, -7, 13, 17, 23],
  ['Beach', -31, 24, 16, 14, 19],
  ['Outpost', 74, -21, 25, 26, 29],
  ['West pier', -46, 43, 20, 18, -15],
  ['East pier', 43, 43, -17, 18, -20],
  ['Wreck', -2, 43, -22, 22, -26],
  ['Falls', 5, -63, 20, 19, 26],
  ['Switchbacks', 68, -68, -24, 22, 21],
  ['High bridge', 7, -95, 11, 15, 27, 37],
  ['Cliff houses', -86, -58, 22, 22, -18],
  ['Cave', -105, -33, 22, 13, 8],
]
export function changeMode(mode) {
  const url = new URL(location.href)
  url.searchParams.delete('editor')
  url.searchParams.delete('preview')
  if (mode) url.searchParams.set(mode, 1)
  location.replace(url.href)
}
export function getView() {
  try {
    return JSON.parse(sessionStorage.getItem(viewKey)) || {}
  } catch {
    return {}
  }
}
function download(name, parts, type) {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob(parts, { type }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
// The packaged game is self-contained. Keep a clean copy of its small UI
// shell, and copy the original scripts only on an explicit portable export.
function portableShell() {
  const children = Array.from(document.body.children).filter((n) => n.tagName !== 'SCRIPT')
  const start =
    '<!doctype html><html lang="en">' +
    document.head.outerHTML +
    '<body>' +
    children.map((n) => n.outerHTML).join('')
  const scripts = Array.from(document.scripts).filter((n) => n.id !== 'level-data')
  if (scripts.some((n) => n.src) || scripts.length < 2) return
  return (json) =>
    download(
      'Relay 07 - Custom.html',
      [
        start,
        '<script type="application/json" id="level-data">',
        json.replaceAll('<', '\\u003c'),
        '</script>',
        ...scripts.map((n) => n.outerHTML),
        '</body></html>',
      ],
      'text/html',
    )
}
export function editor(scene, cam, renderer, animate) {
  const portable = portableShell(),
    $ = mountEditor()
  document.title = 'Level Editor · Cascade Basin'
  for (const id of ['hud', 'vignette', 'loading']) document.getElementById(id).hidden = true
  const canvas = renderer.domElement,
    controls = new OrbitControls(cam, canvas)
  controls.mouseButtons = { LEFT: T.MOUSE.PAN, MIDDLE: T.MOUSE.PAN, RIGHT: T.MOUSE.ROTATE }
  controls.screenSpacePanning = false
  controls.minDistance = 1.45
  controls.maxDistance = 223
  controls.maxPolarAngle = Math.PI * 0.49
  controls.minPolarAngle = 0.018
  controls.zoomSpeed = 1.45
  controls.rotateSpeed = 0.68
  cam.fov = 49
  const view = getView(),
    undo = [],
    redo = [],
    groups = new Map(),
    hits = new T.Raycaster()
  const pristine = serialize(defaultLayout)
  let selected,
    changes = new Map(edits),
    saved = serialize(changes),
    toast,
    drag,
    dirty = false
  let width,
    height,
    offset,
    activeKeys = new Set(),
    last = performance.now()
  const caption = (p, id) => p.label + (id === p.id ? '' : ' · Copy')
  let resolved,
    children = new Map()
  const pose = (id) => resolved.get(id)
  const parent = (id) => parentOf(id, changes)
  // Files retain absolute positions. Only differences from the shipped map
  // count as editor changes, including returning a moved prop to its old site.
  function edited(id) {
    const base = defaultLayout.get(id),
      t = changes.get(id)
    return base ? !t || t.removed || t.detached || !same(base, t) : !!t
  }
  // Identify a structure by its source even when every attached part is gone.
  const structures = new Set(
    [...props.values()]
      .filter(
        (p) => ['Buildings', 'Bridges', 'Stairs', 'Ruins', 'Structures'].includes(p.category) || p.structure,
      )
      .map((p) => p.id),
  )
  const isStructure = (id) => structures.has(sourceOf(id).id)
  function assembly(id) {
    while (parent(id)) id = parent(id)
    return id
  }
  function members(id) {
    return [id, ...(children.get(id) || []).flatMap(members)]
  }
  const outline = new T.Box3Helper(new T.Box3(), 0xffc15c)
  outline.material.depthTest = false
  outline.material.depthWrite = false
  outline.material.transparent = true
  outline.material.opacity = 0.91
  outline.renderOrder = 1000
  outline.frustumCulled = false
  scene.add(outline)
  function notify(text, timeout = 3000) {
    $('notice').textContent = text
    $('notice').hidden = false
    clearTimeout(toast)
    toast = setTimeout(() => ($('notice').hidden = true), timeout)
  }
  function resize() {
    width = $('studio').querySelector('aside').offsetLeft
    height = innerHeight - $('studio').querySelector('header').offsetHeight
    offset = innerHeight - height
    canvas.style.cssText = 'width:' + width + 'px;height:' + height + 'px;top:' + offset + 'px;left:0'
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35, Math.sqrt(2100000 / (width * height))))
    renderer.setSize(width, height, false)
    cam.aspect = width / height
    cam.updateProjectionMatrix()
  }
  window.onresize = resize
  resize()
  function preset(i) {
    const [, x, z, dx, dy, dz, y] = zones[i]
    controls.target.set(x, y ?? ground(x, z) + 1.6, z)
    cam.position.copy(controls.target).add(v(dx, dy, dz))
    controls.update()
  }
  const prompt = new Option('Jump to area', '')
  prompt.disabled = true
  $('zone').add(prompt)
  for (const [i, [name]] of zones.entries()) $('zone').add(new Option(name, i))
  $('zone').value = '0'
  $('zone').onchange = () => {
    preset(+$('zone').value)
    select(null)
    $('zone').blur()
  }
  for (const name of [
    'All props',
    'Structures',
    'Edited',
    'Removed',
    ...new Set(Array.from(props.values(), (p) => p.category).filter((c) => c !== 'Structures')),
  ])
    $('categories').add(new Option(name))
  for (const [i, a] of axes.entries())
    $('coords').insertAdjacentHTML(
      'beforeend',
      '<label><b style="color:' +
        colors[i] +
        '">' +
        a.toUpperCase() +
        '</b><input type="number" step="0.1" id="pos-' +
        a +
        '" aria-label="' +
        a.toUpperCase() +
        ' position"></label>',
    )
  function lookup() {
    resolved = resolvePoses(changes)
    children.clear()
    for (const id of resolved.keys()) {
      const root = parent(id)
      if (!root || pose(id).removed) continue
      if (!children.has(root)) children.set(root, [])
      children.get(root).push(id)
    }
    for (const [id, g] of groups)
      if (!props.has(id) && !changes.has(id)) {
        scene.remove(g)
        groups.delete(id)
      }
    for (const p of props.values()) {
      groups.set(p.id, p.group)
      setTransform(p.group, pose(p.id))
    }
    for (const [id, t] of resolved)
      if (!props.has(id)) {
        if (!groups.has(id)) {
          const g = makeInstance(sourceOf(id), id, t)
          groups.set(id, g)
          scene.add(g)
        }
        setTransform(groups.get(id), t)
      }
  }
  function boundsOf(id) {
    const box = new T.Box3()
    for (const part of members(id)) {
      const g = groups.get(part)
      g.updateMatrixWorld(true)
      box.union(sourceOf(part).bounds.clone().applyMatrix4(g.matrixWorld))
    }
    return box
  }
  function focus(id) {
    if (!id) return
    const box = boundsOf(id),
      center = box.getCenter(v()),
      size = box.getSize(v())
    const dir = cam.position.clone().sub(controls.target).normalize()
    const d = Math.max(4.4, Math.max(size.x / Math.min(cam.aspect, 1.7), size.y, size.z) * 1.86)
    controls.target.copy(center)
    cam.position.copy(center).addScaledVector(dir, d)
    controls.update()
    list()
  }
  function list() {
    const zone = zones[+$('zone').value]
    if (zone && Math.hypot(controls.target.x - zone[1], controls.target.z - zone[2]) > 0.2)
      $('zone').value = ''
    const match = $('search').value.trim().toLowerCase(),
      filter = $('categories').value
    const rows = []
    for (const [id, g] of groups) {
      const p = sourceOf(id)
      if (filter === 'Removed' ? !changes.get(id)?.removed : !g.visible) continue
      if (filter === 'Structures' && (!isStructure(id) || ($('structurePick').checked && parent(id))))
        continue
      if (filter === 'Edited' && !edited(id)) continue
      if (!['Removed', 'Edited', 'Structures', 'All props', p.category].includes(filter)) continue
      const text = caption(p, id)
      if (match && ![text, id, p.category].join(' ').toLowerCase().includes(match)) {
        if (
          !$('structurePick').checked ||
          !members(id).some((part) => sourceOf(part).label.toLowerCase().includes(match))
        )
          continue
      }
      rows.push({ id, p, text, d: g.position.distanceTo(controls.target) })
    }
    rows.sort((a, b) => a.d - b.d)
    $('total').textContent = rows.length + ' / ' + groups.size
    const items = document.createDocumentFragment()
    for (const { id, p, text, d } of rows) {
      const btn = document.createElement('button')
      btn.dataset.key = id
      btn.className = selected === id ? 'chosen' : ''
      btn.title = text + ' · ' + id
      btn.innerHTML = propIcon(p.category) + '<span></span><small></small>'
      btn.querySelector('span').textContent = text
      btn.querySelector('small').textContent =
        filter === 'Removed' ? 'Restore' : (edited(id) ? '◆  ' : '') + Math.round(d) + ' m'
      items.append(btn)
    }
    $('objects').replaceChildren(items)
    if (!rows.length) $('objects').innerHTML = '<div id="empty">No matching props</div>'
  }
  $('structurePick').onchange = () => {
    $('structurePick').blur()
    $('categories').value = $('structurePick').checked ? 'Structures' : 'All props'
    $('search').value = ''
    if (selected && $('structurePick').checked)
      select(isStructure(assembly(selected)) ? assembly(selected) : null)
    list()
  }
  $('search').oninput = () => {
    list()
    $('objects').scrollTop = 0
  }
  $('categories').onchange = () => {
    if ($('categories').value !== 'Structures') $('structurePick').checked = false
    $('search').oninput()
  }
  $('objects').onclick = (e) => {
    const id = e.target.closest('button')?.dataset.key
    if (!id) return
    if (pose(id).removed) {
      reset(id)
      $('categories').value = 'All props'
    }
    select(id)
    focus(id)
    $('objects').scrollTop = 0
    list()
  }
  function fields() {
    outline.visible = !!selected
    $('handles').style.display = selected ? '' : 'none'
    $('properties').hidden = !selected
    $('emptyPick').hidden = !!selected
    if (!selected) {
      $('type').textContent = 'Selection'
      return
    }
    const p = sourceOf(selected),
      t = pose(selected)
    outline.box.copy(boundsOf(selected))
    $('picked').querySelector('strong').textContent = caption(p, selected)
    $('type').innerHTML = propIcon(p.category) + ' ' + p.category
    for (const a of axes) $('pos-' + a).value = round(t[a])
    const root = parent(selected),
      count = members(selected).length - 1
    $('family').hidden = !root && !(p.parent && t.detached)
    if (!$('family').hidden) {
      $('goParent').textContent = root ? '↑ ' + sourceOf(root).label : 'Detached'
      $('goParent').disabled = !root
      $('toggleLink').textContent = root ? 'Detach' : 'Reattach'
    }
    $('selectedInfo').querySelector('span').textContent =
      90 * t.turn + '°  ·  ' + (count ? count + ' attached ' + (count === 1 ? 'part' : 'parts') : p.category)
    $('revert').disabled = !edited(selected)
    $('revert').textContent = props.has(selected) ? 'Reset prop' : 'Remove copy'
  }
  function select(id) {
    selected = groups.get(id)?.visible ? id : null
    fields()
    list()
  }
  function refresh() {
    const json = serialize(changes)
    dirty = json !== saved
    $('saved').textContent = dirty
      ? 'Unsaved changes'
      : json === pristine
        ? 'Original level'
        : 'Saved locally'
    $('saved').classList.toggle('dirty', dirty)
    $('undo').disabled = !undo.length
    $('redo').disabled = !redo.length
  }
  function snapshot() {
    return { data: new Map(changes), id: selected }
  }
  function record(before) {
    if (serialize(changes) === serialize(before.data)) {
      refresh()
      return
    }
    undo.push(before)
    if (undo.length > 100) undo.shift()
    redo.length = 0
    refresh()
    list()
  }
  function history(from, to) {
    if (!from.length || drag) return
    const prev = from.pop()
    to.push(snapshot())
    changes = prev.data
    lookup()
    select(prev.id)
    refresh()
  }
  function place(id, t) {
    const p = sourceOf(id),
      root = parent(id)
    if (!t) {
      for (const member of members(id)) changes.delete(member)
    } else {
      // The inspector works in world space. Persist only the edits relative
      // to the parent so undo and moving a structure never accumulate drift.
      let local = t
      if (root && !t.removed) {
        local = rebase(t, pose(root), original(sourceOf(root)))
        if (id !== p.id) local.parent = root
      }
      if (!local.removed && !local.detached && p.id === id && same(original(p), local)) changes.delete(id)
      else changes.set(id, local)
    }
    lookup()
  }
  function change(id, t) {
    const before = snapshot()
    place(id, t)
    select(t && !t.removed ? id : null)
    record(before)
  }
  function alter(fn) {
    if (selected && !drag) change(selected, fn({ ...pose(selected) }))
  }
  function remove() {
    if (selected)
      change(selected, props.has(selected) ? { ...original(sourceOf(selected)), removed: true } : null)
  }
  function reset(id) {
    const before = snapshot()
    if (defaultLayout.has(id)) changes.set(id, defaultLayout.get(id))
    else if (props.has(id)) changes.delete(id)
    else for (const key of members(id)) changes.delete(key)
    lookup()
    select(id)
    record(before)
  }
  $('goParent').onclick = () => {
    select(parent(selected))
    focus(selected)
  }
  $('toggleLink').onclick = () => {
    const id = selected,
      p = sourceOf(id),
      root = parent(id),
      before = snapshot()
    const { x, y, z, turn } = pose(id)
    if (root) {
      changes.set(id, props.has(id) ? { x, y, z, turn, detached: true } : { x, y, z, turn })
    } else {
      if (pose(p.parent)?.removed) {
        notify('Restore the supporting structure first.')
        return
      }
      const local = rebase({ x, y, z, turn }, pose(p.parent), original(sourceOf(p.parent)))
      if (same(original(p), local)) changes.delete(id)
      else changes.set(id, local)
    }
    lookup()
    select(id)
    record(before)
  }
  function copy() {
    if (!selected) return
    const parts = members(selected),
      before = snapshot()
    if (groups.size - props.size + parts.length > 250) {
      notify('A layout can contain up to 250 extra parts.')
      return
    }
    const names = new Map()
    const { x: oldX, y, z, turn } = pose(selected),
      t = { x: oldX, y, z, turn }
    const size = outline.box.getSize(v())
    const dx = (size.x + 0.65) * (t.x > 85 ? -1 : 1)
    const x = round(clamp(t.x + dx, -westExtent, X))
    if ($('heightMode').value === 'terrain') t.y = clamp(t.y + ground(x, t.z) - ground(t.x, t.z), -95, 110)
    t.x = x
    for (const id of parts) {
      const p = sourceOf(id)
      let i = 1
      while (changes.has(p.id + '~' + i)) i++
      const key = p.id + '~' + i
      names.set(id, key)
      if (id === selected) changes.set(key, t)
      else changes.set(key, { ...(changes.get(id) || original(p)), parent: names.get(parent(id)) })
    }
    lookup()
    select(names.get(selected))
    record(before)
    focus(selected)
  }
  $('focusProp').onclick = () => focus(selected)
  $('spin').onclick = () => alter((t) => ({ ...t, turn: (t.turn + 1) % 4 }))
  $('seat').onclick = () => alter((t) => ({ ...t, y: ground(t.x, t.z) }))
  $('revert').onclick = () => {
    if (selected) reset(selected)
  }
  $('remove').onclick = remove
  $('copy').onclick = copy
  $('undo').onclick = () => history(undo, redo)
  $('redo').onclick = () => history(redo, undo)
  const limit = (a, n) =>
    a === 'x' ? clamp(n, -westExtent, X) : a === 'z' ? clamp(n, -Z, south) : clamp(n, -95, 110)
  for (const a of axes) {
    const input = $('pos-' + a)
    input.onchange = () => {
      const n = input.valueAsNumber
      if (!Number.isFinite(n)) {
        fields()
        return
      }
      alter((t) => ({ ...t, [a]: limit(a, round(n)) }))
    }
    input.onkeydown = (e) => {
      if (e.key === 'Enter') input.blur()
      if (e.key === 'Escape') {
        fields()
        input.blur()
      }
    }
  }
  function remember() {
    const goal = selected ? boundsOf(selected).getCenter(v()) : controls.target.clone()
    const dir = cam.position.clone().sub(controls.target).setY(0).normalize()
    const span = selected ? outline.box.getSize(v()) : v()
    const point = goal
      .clone()
      .addScaledVector(dir, Math.max(5.5, Math.min(16, Math.max(span.x, span.z) * 0.72 + 3)))
    const info = {
      selected,
      position: cam.position.toArray(),
      target: controls.target.toArray(),
      zone: $('zone').value,
      start: [
        limit('x', point.x),
        limit('z', point.z),
        Math.atan2(dir.x, dir.z),
        selected ? pose(selected).y : goal.y,
      ],
    }
    try {
      sessionStorage.setItem(viewKey, JSON.stringify(info))
    } catch {}
  }
  function save() {
    try {
      saveLayout(changes)
      saved = serialize(changes)
      refresh()
      remember()
      notify('Saved in this browser. All game modes use this layout.')
      return true
    } catch (e) {
      notify('Save failed. Use File → Export layout to keep a copy.', 6500)
      return false
    }
  }
  $('apply').onclick = save
  $('trial').onclick = () => {
    if (save()) changeMode('preview')
  }
  $('leave').onclick = () => {
    if (dirty && !confirm('Leave the editor and discard unsaved changes?')) return
    dirty = false
    remember()
    changeMode()
  }
  window.onbeforeunload = (e) => {
    if (dirty) {
      e.preventDefault()
      e.returnValue = true
    }
  }
  const menu = $('files').querySelector('div')
  function showMenu(show) {
    menu.hidden = !show
    $('fileMenu').setAttribute('aria-expanded', String(show))
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!$('files').contains(e.target)) showMenu(false)
    },
    true,
  )
  $('fileMenu').onclick = () => showMenu(menu.hidden)
  menu.onclick = () => showMenu(false)
  $('portable').disabled = !portable
  $('portable').onclick = () => portable(serialize(changes))
  $('backup').onclick = () => download('Cascade Basin.json', [serialize(changes)], 'application/json')
  $('openFile').onclick = () => $('readFile').click()
  function replace(next) {
    const before = snapshot()
    changes = next
    lookup()
    select(null)
    record(before)
  }
  $('readFile').onchange = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > 1000000) throw Error('This file is too large for a Relay 07 layout.')
      replace(parseLayout(await file.text()))
      notify('Layout imported. Select Save layout to apply it.')
    } catch (error) {
      notify('Could not load layout. ' + error.message.slice(0, 96), 6000)
    }
  }
  $('resetAll').onclick = () => {
    replace(new Map(defaultLayout))
    notify('Restored original positions. Undo is available.')
  }

  const handles = $('handles'),
    origin = new T.Vector2()
  for (const [i, a] of axes.entries()) {
    handles.insertAdjacentHTML(
      'beforeend',
      '<g data-axis="' +
        a +
        '"><line stroke="#061224" stroke-opacity=".76" stroke-width="5"/><line stroke="' +
        colors[i] +
        '" stroke-width="3"/><line class="hit"/><circle r="10" fill="' +
        colors[i] +
        '" stroke="#102538" stroke-width="1.5" style="pointer-events:auto;cursor:grab"/><text text-anchor="middle" dy="4" fill="#071321" style="font:700 12px Consolas, monospace">' +
        a.toUpperCase() +
        '</text></g>',
    )
  }
  handles.insertAdjacentHTML('beforeend', '<circle r="5" stroke="#0a1426" fill="#fff" stroke-width="1.5"/>')
  function project(pt) {
    pt.project(cam)
    return pt.set(((pt.x + 1) * width) / 2, ((1 - pt.y) * height) / 2 + offset, pt.z)
  }
  function drawHandles() {
    if (!selected) return
    const center = outline.box.getCenter(v()),
      a = project(center.clone())
    handles.style.visibility = a.z > 1 || a.z < 0 || a.x > width || a.x < 0 ? 'hidden' : 'visible'
    origin.set(a.x, a.y)
    const d = cam.position.distanceTo(center),
      scale = (2 * Math.tan((cam.fov * Math.PI) / 360) * d) / height
    for (const [i, k] of axes.entries()) {
      const g = handles.children[i],
        p = center.clone()
      p[k] += scale * 83
      const b = project(p)
      g.style.visibility = Math.hypot(a.x - b.x, a.y - b.y) < 16 ? 'hidden' : ''
      for (const line of g.querySelectorAll('line')) {
        line.setAttribute('x1', a.x)
        line.setAttribute('y1', a.y)
        line.setAttribute('x2', b.x)
        line.setAttribute('y2', b.y)
      }
      const circle = g.querySelector('circle')
      circle.setAttribute('cx', b.x)
      circle.setAttribute('cy', b.y)
      g.querySelector('text').setAttribute('x', b.x)
      g.querySelector('text').setAttribute('y', b.y)
    }
    handles.lastChild.setAttribute('cx', a.x)
    handles.lastChild.setAttribute('cy', a.y)
  }
  function ray(e) {
    hits.setFromCamera({ x: (e.clientX / width) * 2 - 1, y: 1 - (2 * (e.clientY - offset)) / height }, cam)
    return hits.ray
  }
  function pick(e) {
    ray(e)
    const objects = []
    for (const [id, g] of groups)
      if (g.visible && (!$('structurePick').checked || isStructure(assembly(id)))) objects.push(g)
    const hit = hits.intersectObjects(objects, true)[0]
    if (!hit) return
    // Prevent a click on solid scenery grabbing an object on its far side.
    const cover = scene.children.filter(
      (m) =>
        m.isMesh &&
        m.visible &&
        m !== outline &&
        !m.material.transparent &&
        !m.material.alphaTest &&
        m.material.depthWrite,
    )
    hits.far = hit.distance - 0.025
    const blocked = hits.intersectObjects(cover, false).length
    hits.far = Infinity
    if (!blocked) return hit
  }
  function begin(e, axis) {
    if (drag || e.button !== 0 || e.altKey || e.shiftKey) return
    document.activeElement?.blur()
    let point
    if (axis) point = outline.box.getCenter(v())
    else {
      const hit = pick(e)
      if (!hit) return
      point = hit.point
      let root = hit.object
      while (root.parent !== scene) root = root.parent
      select($('structurePick').checked ? assembly(root.name) : root.name)
    }
    if (!selected) return
    e.stopImmediatePropagation()
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    const vector = v()
    if (axis) vector[axis] = 1
    const normal = axis ? cam.getWorldDirection(v()) : v(0, 1, 0)
    if (axis) {
      normal[axis] = 0
      normal.normalize()
    }
    const plane = new T.Plane().setFromNormalAndCoplanarPoint(normal, point)
    const start = ray(e).intersectPlane(plane, v())
    if (!start) return
    drag = {
      axis,
      start,
      plane,
      pointer: e.pointerId,
      before: snapshot(),
      pos: pose(selected),
      x: e.clientX,
      y: e.clientY,
    }
    controls.enabled = false
    canvas.style.cursor = 'grabbing'
  }
  canvas.addEventListener('pointerdown', (e) => begin(e), true)
  handles.onpointerdown = (e) => {
    const a = e.target.closest('g')?.dataset.axis
    if (a) begin(e, a)
  }
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || drag.pointer !== e.pointerId) return
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 3) return
    const end = ray(e).intersectPlane(drag.plane, v())
    if (!end) return
    drag.moved = true
    const delta = end.sub(drag.start),
      t = { ...drag.pos },
      snap = +$('snap').value
    for (const k of drag.axis ? [drag.axis] : ['x', 'z']) {
      const n = t[k] + delta[k]
      t[k] = round(limit(k, snap ? Math.round(n / snap) * snap : n))
    }
    if (!drag.axis && $('heightMode').value === 'terrain')
      t.y = limit('y', t.y + ground(t.x, t.z) - ground(drag.pos.x, drag.pos.z))
    place(selected, t)
    fields()
  })
  function finishDrag(cancel = false) {
    if (!drag) return
    const { before, pointer } = drag
    drag = null
    controls.enabled = true
    canvas.style.cursor = ''
    if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer)
    if (cancel) {
      changes = before.data
      lookup()
      fields()
    } else record(before)
  }
  canvas.onpointerup = () => finishDrag()
  canvas.onpointercancel = () => finishDrag(true)
  canvas.onlostpointercapture = () => finishDrag()
  canvas.ondblclick = (e) => {
    if (pick(e)) focus(selected)
  }
  controls.addEventListener('end', () => list())
  for (const id of ['heightMode', 'snap', 'categories']) $(id).addEventListener('change', () => $(id).blur())
  window.onblur = () => {
    activeKeys.clear()
    finishDrag()
  }
  window.onkeyup = (e) => {
    if (activeKeys.delete(e.code) && !activeKeys.size) list()
  }
  window.onkeydown = (e) => {
    if (e.target.matches('input,select')) {
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') {
        e.preventDefault()
        e.target.blur()
        save()
      }
      return
    }
    const cmd = e.ctrlKey || e.metaKey
    if (e.key === 'Escape') {
      if (drag) finishDrag(true)
      else if (!menu.hidden) showMenu(false)
      else select(null)
      return
    }
    if (drag) return
    if (cmd) {
      const id = { KeyS: 'apply', KeyZ: e.shiftKey ? 'redo' : 'undo', KeyY: 'redo', KeyD: 'copy' }[e.code]
      if (id) {
        e.preventDefault()
        if (!e.repeat) $(id).click()
      }
      return
    }
    if (e.repeat) return
    if (e.code === 'KeyF') focus(selected)
    if (e.code === 'Delete' && selected) remove()
    if (e.code === 'KeyR') $('spin').click()
    activeKeys.add(e.code)
  }
  function fly(dt) {
    if (!activeKeys.size || drag) return
    const diff = (a, b) => Number(activeKeys.has('Key' + a)) - Number(activeKeys.has('Key' + b))
    const f = diff('W', 'S'),
      s = diff('D', 'A'),
      u = diff('E', 'Q')
    if (!f && !s && !u) return
    const forward = cam.getWorldDirection(v()).setY(0).normalize()
    const speed = (activeKeys.has('ShiftLeft') ? 35 : 11) * dt
    const change = v(-forward.z, 0, forward.x)
      .multiplyScalar(s)
      .addScaledVector(forward, f)
      .setY(u)
      .multiplyScalar(speed)
    cam.position.add(change)
    controls.target.add(change)
  }
  function frame(now) {
    fly(Math.min(0.065, (now - last) / 1000))
    last = now
    controls.update()
    cam.updateMatrixWorld()
    drawHandles()
    animate(now * 0.001, controls.target, 0)
    renderer.render(scene, cam)
    requestAnimationFrame(frame)
  }
  lookup()
  if (view.position && view.target) {
    cam.position.fromArray(view.position)
    controls.target.fromArray(view.target)
    controls.update()
    $('zone').value = view.zone
    select(view.selected)
  } else {
    preset(0)
    select('west-hall')
  }
  refresh()
  if (layoutError) notify(layoutError, 6000)
  if (TEST)
    window.studioQA = {
      props,
      groups,
      members,
      parent,
      scene,
      cam,
      controls,
      pose,
      select,
      focus,
      boundsOf,
      project,
      change,
      canvas,
      renderer,
    }
  frame(performance.now())
  window.ok = true
}
