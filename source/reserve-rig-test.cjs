const fs = require('fs'),
  es = require('esbuild'),
  { chromium } = require('playwright-core')
async function test(T, makeActor, assets, optimizeFoes, beginFall, advanceFall) {
  await assets(true)
  const scene = new T.Scene(),
    r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  r.setClearColor(0x475c72)
  const light = new T.DirectionalLight(0xfff2e2, 2.35)
  light.position.set(3, 6, 4)
  scene.add(light, new T.HemisphereLight(0xfffafa, 0xecdaca, 1.77))
  const fill = new T.DirectionalLight(0xffdbb0, 1.8)
  fill.position.set(-2, 2, -3)
  scene.add(fill)
  const out = [],
    check = (ok, msg) => {
      if (!ok) throw Error(msg)
    }
  const roster = ['Grudge', 'Morrow', 'Vandal']
  const squad = roster.map((name, i) => {
    const a = makeActor(false, false, false, name)
    check(a.loadout.name === name && a.skin.name === name, 'wrong model')
    check(a.muzzle.position.z === [0.803, 0.99, 0.338][i], 'muzzle')
    check(i === 0 || a.grenadeGrip.parent.name === 'handL', 'grenade')
    a.setPrimary(1)
    check(a.primary === 0, 'extra gun')
    check(a.skin.skeleton.bones.length === 28, 'missing joints')
    check(a.skin.material.onBeforeCompile.toString().includes('eyeMap'), 'missing eyes')
    a.root.position.x = (i - 1) * 1.52
    a.root.rotation.y = 0.84
    scene.add(a.root)
    return a
  })
  for (const a of [
    makeActor(false),
    makeActor(false, true),
    makeActor(false, false, true),
    makeActor(true),
  ]) {
    check(!a.loadout, 'ordinary actor marked as specialist')
  }
  const camera = new T.OrthographicCamera(-2.58, 2.58, 1.34, -1.34, 0.01, 30)
  r.setSize(1152, 599)
  camera.position.set(0, 1.44, 6)
  camera.lookAt(0, 1.11, 0)
  const lodCam = new T.PerspectiveCamera(54, 1, 0.1, 100)
  for (const [step, distance] of [4, 11, 21].entries()) {
    lodCam.position.set(0, 1, distance)
    optimizeFoes(squad, lodCam)
    for (const a of squad) {
      const geo = a.skin.geometry,
        n = geo.index.count / 3
      check(step === 0 ? n === 50000 : step === 1 ? n === 15000 : n < 7000, 'wrong LOD')
      check(
        geo.index.array.every((i) => i < geo.attributes.position.count),
        'bad index',
      )
    }
    for (const [k, args] of Object.entries({
      ready: {},
      aim: { aim: 1 },
      run: { move: 1, phase: 0.21, speed: 3 },
      crouch: { aim: 1, crouch: 1 },
    })) {
      for (const a of squad) {
        a.pose(args)
        a.root.updateMatrixWorld(true)
        check(
          a.muzzle.getWorldPosition(new T.Vector3()).toArray().every(Number.isFinite),
          'muzzle not finite',
        )
        check(
          a.skin.skeleton.bones.every((b) => b.matrixWorld.elements.every(Number.isFinite)),
          'bone not finite',
        )
      }
      r.render(scene, camera)
      if (k === 'aim' || step === 0)
        out.push(['reserve-' + step + '-' + k, r.domElement.toDataURL('image/jpeg', 0.92)])
    }
  }
  for (const a of squad) {
    beginFall(a, { grounded: true }, new T.Vector3(1, 0, 0))
    for (let i = 0; i < 100; i++) advanceFall(a, 1 / 60)
    check(
      a.skin.skeleton.bones.every((b) => b.matrixWorld.elements.every(Number.isFinite)),
      'fall not finite',
    )
  }
  return out
}
;(async () => {
  const code = es.buildSync({
    stdin: {
      contents: `
 import * as T from 'three'
 import {makeActor,assets} from './model.js'
 import {optimizeFoes} from './detail.js'
 import {beginFall,advanceFall} from './death.js'
 window.run=()=> (${test})(T,makeActor,assets,optimizeFoes,beginFall,advanceFall)
 `,
      resolveDir: __dirname,
    },
    bundle: true,
    write: false,
  }).outputFiles[0].text
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await browser.newPage(),
      errors = []
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 300))
    })
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (route) => {
      const f = new URL(route.request().url()).pathname.slice(1)
      return !f
        ? route.fulfill({ contentType: 'text/html', body: '<!doctype html>' })
        : /^[a-z-]+\.glb$/.test(f)
          ? route.fulfill({ path: f })
          : route.abort()
    })
    await p.goto('http://inspect.local/')
    await p.addScriptTag({ content: code })
    const out = await p.evaluate(() => window.run())
    for (const [label, img] of out) fs.writeFileSync(label + '.jpg', Buffer.from(img.split(',')[1], 'base64'))
    if (errors.length) throw Error(errors.join('\n'))
    console.log('All three specialist sets and ordinary actors verified, rendered ' + out.length + ' images')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
