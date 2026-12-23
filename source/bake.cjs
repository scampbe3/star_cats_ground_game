// node bake.cjs — export the seven animated loadouts. Use --vex for the two
// boss variants or --katana for Rose's sword loadout. Requires Chrome.
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright-core')
const esbuild = require('esbuild')
const rigs = [
  ['cat-rig.glb', 'Rose.glb'],
  ['jackal-rig.glb', 'Jackal-Rifle.glb'],
  ['cat-rig.glb', 'Rose-Katana.glb'],
  ['jackal-rig.glb', 'Jackal-Pistol.glb'],
  ['brute-rig.glb', 'Brute-Trishot.glb'],
  ['vex-rig.glb', 'Vex-Swords.glb'],
  ['vex-rig.glb', 'Vex-Pistols.glb'],
]

// This function is bundled with the game's actual Three.js actor and IK code.
async function capture(T, GLTFLoader, assets, makeActor, clipList, poseClip) {
  await assets()
  const active = new Map()
  function sample(index) {
    const a = makeActor(index === 0 || index === 2, index === 4, index >= 5),
      bones = a.skin.skeleton.bones
    if (index === 2 || index === 3 || index === 6) a.setPrimary(1)
    active.set(index, a)
    const clips = clipList(a.cat, a.cat && a.primary, a.brute, a.vex, a.primary === 1).map((clip) => {
      const { name, seconds } = clip
      // The blade sweeps from shoulder to guard in just 55 milliseconds.
      const frames =
        name === 'Timed block'
          ? 56
          : name === 'Fire' || name === 'Trishot'
            ? 120
            : name === 'Roll'
              ? 84
              : name === 'Throw' || name === 'Wrist rocket'
                ? 82
                : Math.ceil(seconds * 15) * 4
      const tracks = []
      const add = (node, path) => tracks.push({ node, path, values: [] })
      for (const b of bones) add(b.name, 'rotation')
      add('hips', 'translation')
      add('Carbine', 'rotation')
      add('Carbine', 'translation')
      if (a.offhand) {
        add('Offhand', 'rotation')
        add('Offhand', 'translation')
      }
      if (a.back && name === 'Roll') {
        add('MagneticLatch', 'rotation')
        add('MagneticLatch', 'translation')
      }
      const times = []
      for (let i = 0; i <= frames; i++) {
        const u = i / frames
        poseClip(a, clip, u)
        times.push(seconds * u)
        for (const track of tracks) {
          const node =
            track.node === 'Carbine'
              ? a.gun
              : track.node === 'Offhand'
                ? a.offhand
                : track.node === 'MagneticLatch'
                  ? a.back
                  : a.rig.getObjectByName(track.node)
          const values = track.values
          if (track.path === 'translation') {
            // Bake root movement into the hips and both independent grips.
            const pos = node === a.back ? node.position : node.getWorldPosition(new T.Vector3())
            values.push(...pos.toArray())
          } else {
            const q = node.quaternion.clone().normalize()
            const j = values.length - 4
            const flip = j >= 0 && q.dot(new T.Quaternion().fromArray(values, j)) < 0
            values.push(...q.toArray().map((v) => (flip ? -v : v)))
          }
        }
      }
      for (const { node, path, values } of tracks) {
        const n = path === 'rotation' ? 4 : 3
        if (!values.every(Number.isFinite)) throw Error(name + ' invalid values on ' + node)
        if (!clip.loop) continue
        for (let i = 0; i < n; i++) {
          if (Math.abs(values[i] - values[values.length - n + i]) > 1e-5)
            throw Error(name + ' seam on ' + node)
          values[values.length - n + i] = values[i]
        }
      }
      return { name, times, tracks }
    })
    const parts = (group) =>
      group.children
        .filter((m) => m.isMesh)
        .map(({ geometry: g, material: m }) => {
          if (g.index) throw Error('Expected a non-indexed weapon')
          return {
            position: Array.from(g.attributes.position.array),
            normal: Array.from(g.attributes.normal.array),
            color: Array.from(g.attributes.color.array),
            unlit: !!m.isMeshBasicMaterial,
            roughness: m.roughness,
            metalness: m.metalness,
          }
        })
    const spare = a.back?.getObjectByName('Back weapon')
    const back = spare
      ? {
          latch: parts(a.back),
          weapon: parts(spare),
          translation: spare.position.toArray(),
          rotation: spare.quaternion.toArray(),
        }
      : null
    const wrist = a.launcher
      ? {
          mesh: parts(a.launcher),
          translation: a.launcher.position.toArray(),
          rotation: a.launcher.quaternion.toArray(),
          muzzle: a.rocketMuzzle.position.toArray(),
        }
      : null
    return {
      clips,
      gun: parts(a.gun),
      back,
      wrist,
      muzzle: a.muzzle.position.toArray(),
      offMuzzle: a.offMuzzle?.position.toArray(),
      emissive: a.skin.material.emissive.toArray(),
      metalness: a.skin.material.metalness,
    }
  }
  async function verify(index, file) {
    const a = active.get(index)
    const { scene, animations } = await new GLTFLoader().loadAsync(file)
    const skin = scene.getObjectByProperty('isSkinnedMesh', true)
    const gun = scene.getObjectByName('Carbine')
    if (!skin.material.map || !skin.material.metalnessMap || !gun) throw Error('Missing model assets')
    const mixer = new T.AnimationMixer(scene)
    const refs = [...a.skin.skeleton.bones, a.gun, a.muzzle]
    const nodes = [
      ...a.skin.skeleton.bones.map((b) => scene.getObjectByName(b.name)),
      gun,
      scene.getObjectByName('Muzzle'),
    ]
    if (a.offhand) {
      refs.push(a.offhand, a.offMuzzle)
      nodes.push(scene.getObjectByName('Offhand'), scene.getObjectByName('OffMuzzle'))
    }
    if (a.back) {
      refs.push(a.back.getObjectByName('Back weapon'))
      nodes.push(scene.getObjectByName('BackWeapon'))
    }
    if (a.launcher) {
      refs.push(a.launcher, a.rocketMuzzle)
      nodes.push(scene.getObjectByName('WristLauncher'), scene.getObjectByName('RocketMuzzle'))
    }
    let worst = 0,
      samples = 0
    const expectedClips = clipList(a.cat, a.cat && a.primary, a.brute, a.vex, a.primary === 1)
    if (animations.map((c) => c.name).join() !== expectedClips.map((c) => c.name).join())
      throw Error('Clip list mismatch')
    for (const [k, clip] of animations.entries()) {
      const action = mixer.clipAction(clip).setLoop(T.LoopOnce, 1)
      action.clampWhenFinished = true
      action.play()
      const times = clip.tracks[0].times
      for (let i = 0; i < times.length; i++) {
        const u = i / (times.length - 1)
        poseClip(a, expectedClips[k], u)
        mixer.setTime(times[i])
        scene.updateMatrixWorld(true)
        for (let j = 0; j < refs.length; j++) {
          const expected = refs[j].matrixWorld.elements,
            actual = nodes[j].matrixWorld.elements
          for (let k = 0; k < 16; k++) worst = Math.max(worst, Math.abs(expected[k] - actual[k]))
        }
        // Check deformation in world space, not just animation tracks.
        for (let j = 0; j < skin.geometry.attributes.position.count; j += 1999) {
          const p = a.skin.getVertexPosition(j, new T.Vector3()).applyMatrix4(a.skin.matrixWorld)
          const q = skin.getVertexPosition(j, new T.Vector3()).applyMatrix4(skin.matrixWorld)
          worst = Math.max(worst, p.distanceTo(q))
        }
        if (!(worst < 0.00001)) throw Error(clip.name + ' frame ' + i + ' playback mismatch ' + worst)
        samples++
      }
      action.stop()
    }
    return { clips: animations.length, bones: skin.skeleton.bones.length, samples, maxError: worst }
  }
  window.baker = { sample, verify }
}

function writeGLB(source, out, data) {
  const raw = fs.readFileSync(source),
    jsonEnd = 20 + raw.readUInt32LE(12)
  const g = JSON.parse(raw.subarray(20, jsonEnd))
  const chunks = [raw.subarray(jsonEnd + 8)]
  let length = chunks[0].length
  if (length !== g.buffers[0].byteLength || length % 4) throw Error('Unexpected input GLB layout')
  function accessor(values, n, target = false) {
    const a = new Float32Array(values)
    const view = { buffer: 0, byteOffset: length, byteLength: a.byteLength }
    if (target) view.target = 34962
    const bufferView = g.bufferViews.push(view) - 1
    chunks.push(Buffer.from(a.buffer))
    length += a.byteLength
    const meta = {
      bufferView,
      componentType: 5126,
      type: n === 1 ? 'SCALAR' : 'VEC' + n,
      count: a.length / n,
    }
    if (n === 1 || target) {
      const min = Array(n).fill(Infinity),
        max = Array(n).fill(-Infinity)
      a.forEach((v, i) => {
        min[i % n] = Math.min(min[i % n], v)
        max[i % n] = Math.max(max[i % n], v)
      })
      Object.assign(meta, { min, max })
    }
    return g.accessors.push(meta) - 1
  }
  // The original geometry, inverse bind matrices, weights and images remain byte-identical.
  for (const p of g.meshes[0].primitives) {
    for (const i of Object.values(p.attributes)) g.bufferViews[g.accessors[i].bufferView].target = 34962
    g.bufferViews[g.accessors[p.indices].bufferView].target = 34963
  }
  const body = g.materials[0]
  body.pbrMetallicRoughness.metallicFactor = data.metalness
  if (!body.emissiveTexture) {
    body.emissiveFactor = data.emissive
    body.emissiveTexture = body.pbrMetallicRoughness.baseColorTexture
  }
  g.extensionsUsed = ['KHR_materials_unlit']
  const weaponMesh = (name, parts) =>
    g.meshes.push({
      name,
      primitives: parts.map((part) => {
        const mat = part.unlit
          ? { name: 'Emitter', extensions: { KHR_materials_unlit: {} } }
          : {
              name: 'Carbine alloy',
              pbrMetallicRoughness: { metallicFactor: part.metalness, roughnessFactor: part.roughness },
            }
        const attributes = {
          POSITION: accessor(part.position, 3, true),
          NORMAL: accessor(part.normal, 3, true),
          COLOR_0: accessor(part.color, 3, true),
        }
        return { attributes, material: g.materials.push(mat) - 1 }
      }),
    }) - 1
  const mesh = weaponMesh('CarbineMesh', data.gun)
  const muzzle = g.nodes.push({ name: 'Muzzle', translation: data.muzzle }) - 1
  const gun = g.nodes.push({ name: 'Carbine', mesh, children: [muzzle] }) - 1
  g.scenes[g.scene].nodes.push(gun)
  if (data.offMuzzle) {
    // Vex wields identical weapons. Share the mesh and material buffers,
    // but retain separate animation channels and muzzle locations.
    const tip = g.nodes.push({ name: 'OffMuzzle', translation: data.offMuzzle }) - 1
    const off = g.nodes.push({ name: 'Offhand', mesh, children: [tip] }) - 1
    g.scenes[g.scene].nodes.push(off)
  }
  if (data.wrist) {
    const { mesh, translation, rotation, muzzle } = data.wrist
    const end = g.nodes.push({ name: 'RocketMuzzle', translation: muzzle }) - 1
    const pod =
      g.nodes.push({
        name: 'WristLauncher',
        mesh: weaponMesh('Pod', mesh),
        translation,
        rotation,
        children: [end],
      }) - 1
    g.nodes.find((n) => n.name === 'forearmL').children.push(pod)
  }
  if (data.back) {
    // The existing chest rotation drives the magnetic mount and spare.
    const { weapon, latch, translation, rotation } = data.back
    const spare =
      g.nodes.push({ name: 'BackWeapon', mesh: weaponMesh('Spare', weapon), translation, rotation }) - 1
    const dock =
      g.nodes.push({ name: 'MagneticLatch', mesh: weaponMesh('Mount', latch), children: [spare] }) - 1
    g.nodes.find((n) => n.name === 'chest').children.push(dock)
  }
  g.animations = data.clips.map(({ name, times, tracks }) => {
    const input = accessor(times, 1),
      samplers = [],
      channels = []
    for (const track of tracks) {
      const { path, values } = track,
        n = path === 'rotation' ? 4 : 3
      const node = g.nodes.findIndex((b) => b.name === track.node)
      if (node < 0) throw Error('Unknown node ' + track.node)
      if (name === 'Ready') g.nodes[node][path] = values.slice(0, n)
      const output = accessor(values, n)
      const sampler = samplers.push({ input, output, interpolation: 'LINEAR' }) - 1
      channels.push({ sampler, target: { node, path } })
    }
    return { name, samplers, channels }
  })
  g.buffers[0].byteLength = length
  const json = Buffer.from(JSON.stringify(g))
  const pad = Buffer.alloc((4 - (json.length % 4)) % 4, 0x20),
    size = json.length + pad.length
  const words = (...v) => Buffer.from(new Uint32Array(v).buffer)
  const bytes = Buffer.concat([
    words(0x46546c67, 2, 28 + size + length, size, 0x4e4f534a),
    json,
    pad,
    words(length, 0x004e4942),
    ...chunks,
  ])
  fs.writeFileSync(out, bytes)
}
async function main() {
  process.chdir(__dirname)
  const script = esbuild.buildSync({
    stdin: {
      contents: `
    import * as T from 'three'
    import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
    import {assets,makeActor} from './model.js'
    import {clipList,poseClip} from './lab.js'
    window.loadBaker=(${capture})(T,GLTFLoader,assets,makeActor,clipList,poseClip)
  `,
      resolveDir: __dirname,
    },
    bundle: true,
    write: false,
  }).outputFiles[0].text
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage()
    page.on('console', (m) => console.log(m.text().slice(0, 250)))
    await page.route('**/*', (route) => {
      const file = new URL(route.request().url()).pathname.slice(1)
      if (!file) return route.fulfill({ contentType: 'text/html', body: '<!doctype html><body>' })
      if (!rigs.flat().includes(file)) return route.abort()
      return route.fulfill({ contentType: 'model/gltf-binary', path: path.resolve(file) })
    })
    await page.goto('http://bake.local/')
    await page.addScriptTag({ content: script })
    await page.evaluate(() => window.loadBaker)
    const vex = process.argv.includes('--vex'),
      katana = process.argv.includes('--katana')
    for (const [index, [source, out]] of rigs.entries()) {
      if ((vex || katana) && !((vex && index >= 5) || (katana && index === 2))) continue
      const data = await page.evaluate((i) => window.baker.sample(i), index)
      writeGLB(source, out, data)
      const report = await page.evaluate(([i, f]) => window.baker.verify(i, f), [index, out])
      console.log(out, fs.statSync(out).size, report)
    }
  } finally {
    await browser.close()
  }
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
