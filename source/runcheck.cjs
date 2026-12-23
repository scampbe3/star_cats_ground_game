// node runcheck.cjs [--sheet]   Compare the v2 and current steady forward run.
// Angles are measured on the YZ plane (positive Z = forward, positive Y = up).
// Knee = flexion, thigh = forward inclination, ankle = plantar flexion.
const fs = require('fs'),
  path = require('path'),
  esbuild = require('esbuild')
const { chromium } = require('playwright-core')
const file = (name) => path.join(__dirname, name)

async function analyze(T, assets, makeActor, old, newer) {
  await assets()
  const V = (...v) => new T.Vector3(...v),
    deg = 180 / Math.PI,
    N = 480
  const abs = Math.abs,
    max = Math.max,
    min = Math.min
  const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length
  const signed = (angle) => ((angle + 540) % 360) - 180
  const rad = (x, y) => Math.atan2(x, y) * deg
  const axis = (first, second) => rad(second.z - first.z, first.y - second.y)
  function run(cat, solver, label, speed) {
    const actor = makeActor(cat),
      { root, rig, skin, gun } = actor
    root.scale.setScalar(cat ? 1 : 1.06)
    skin.skeleton.pose()
    const pose = solver.motion(rig, cat, gun),
      B = Object.fromEntries(skin.skeleton.bones.map((b) => [b.name, b]))
    const hz = solver.cadence(cat, speed, 0, 1),
      stance = solver.stance(cat, speed, 0, 1)
    const dt = 1 / (N * hz)
    // Get actual sole landmarks from the original mesh. Track the same heel
    // and forefoot vertices through the skin, rather than a virtual foot axis.
    function landmarks(j) {
      const p = skin.geometry.attributes.position,
        sole = []
      for (let i = 0; i < p.count; i++)
        if (p.getY(i) < -0.938 && p.getX(i) > 0 === (j === 'L'))
          sole.push({ i, x: p.getX(i), y: p.getY(i), z: p.getZ(i) })
      const z = sole.map((v) => v.z),
        near = min(...z),
        far = max(...z)
      function center(list) {
        const x = avg(list.map((v) => v.x)),
          z = avg(list.map((v) => v.z))
        const score = (v) => (v.x - x) ** 2 + (v.z - z) ** 2 + 2 * (v.y + 0.951) ** 2
        return list.sort((a, b) => score(a) - score(b))[0].i
      }
      return {
        heel: center(sole.filter((v) => v.z < near + 0.023)),
        toe: center(sole.filter((v) => v.z > far - 0.023)),
      }
    }
    const marks = { L: landmarks('L'), R: landmarks('R') }
    function setPose(p) {
      pose({ t: p / hz, phase: p % 1, speed, side: 0, forward: 1, move: 1, aim: cat ? 0 : 0.46 })
      root.updateMatrixWorld(true)
    }
    function frame(j, p) {
      setPose(p)
      const s = j === 'L' ? 1 : -1
      const at = (n) => B[n].getWorldPosition(V()),
        sk = (i) => skin.getVertexPosition(i, V()).applyMatrix4(skin.matrixWorld)
      const hip = at('thigh' + j),
        knee = at('shin' + j),
        ankle = at('foot' + j),
        pelvis = at('hips')
      const heel = sk(marks[j].heel),
        toe = sk(marks[j].toe)
      const toeAxis = V(0, 0, 1).applyQuaternion(
        B['foot' + j].getWorldQuaternion(new T.Quaternion()),
      )
      const thigh = axis(hip, knee),
        shank = axis(knee, ankle),
        tilt = rad(-toeAxis.y, toeAxis.z)
      const bend = signed(thigh - shank)
      const yaw = s * rad(toeAxis.x, toeAxis.z)
      const spine = at('spine'),
        pelvisTilt = rad(spine.z - pelvis.z, spine.y - pelvis.y)
      const angles = {
        hip: signed(thigh + pelvisTilt),
        thigh,
        knee: bend,
        shank,
        ankle: signed(tilt + shank),
        pitch: tilt,
        yaw,
      }
      const trunk = at('chest')
      return {
        p,
        ...angles,
        knee3D: knee.clone().sub(hip).angleTo(ankle.clone().sub(knee)) * deg,
        trunk: rad(trunk.z - pelvis.z, trunk.y - pelvis.y),
        hipZ: hip.z,
        hipY: hip.y,
        hipX: s * hip.x,
        centerY: pelvis.y,
        ankleX: s * ankle.x,
        ankleY: ankle.y,
        ankleZ: ankle.z,
        kneeZ: knee.z,
        kneeX: s * knee.x,
        heelX: s * heel.x,
        heelY: heel.y,
        heelZ: heel.z,
        toeX: s * toe.x,
        toeY: toe.y,
        toeZ: toe.z,
        spread: s * (heel.x - hip.x),
        kneeOut: s * (knee.x - hip.x),
        heelTrail: hip.z - heel.z,
        // Horizontal angle of the line through the actual heel and toe, plus a
        // 3-D lateral angle that stays meaningful when the toe points straight down.
        toeOut: s * rad(toe.x - heel.x, toe.z - heel.z),
        toeSide: s * Math.asin(toeAxis.x) * deg,
        soleY: min(heel.y, toe.y),
      }
    }
    const record = {}
    const samples = {}
    for (const j of ['L', 'R']) {
      const start = j === 'L' ? 1 : 1.5
      // Sample extra time on either side so breath motion remains continuous
      // at the phase wrap. All reported phases are local to the measured foot.
      const radius = (hz * N) / 120,
        pad = Math.ceil(radius) + 1
      const seq = Array.from({ length: N + pad * 2 }, (_, i) => frame(j, start + (i - pad) / N))
      const series = seq.slice(pad, -pad)
      const interp = (i, k) =>
        seq[Math.floor(i)][k] * (1 - i + Math.floor(i)) +
        seq[Math.floor(i) + 1][k] * (i - Math.floor(i))
      for (let i = 0; i < N; i++) {
        let r = series[i]
        r.p = i / N
        for (const k of [
          'hip',
          'thigh',
          'knee',
          'ankle',
          'shank',
          'pitch',
          'yaw',
          'ankleY',
          'ankleZ',
          'heelY',
          'heelZ',
          'toeY',
          'toeZ',
          'centerY',
        ]) {
          const delta = seq[i + pad + 1][k] - seq[i + pad - 1][k]
          r[k + 'Speed'] = delta / (2 * dt)
          r[k + 'Accel'] = (seq[i + pad + 1][k] + seq[i + pad - 1][k] - 2 * r[k]) / (dt * dt)
          r[k + 'Frame'] = interp(i + pad + radius, k) - interp(i + pad - radius, k)
        }
        r.vGround = r.ankleZSpeed + speed
      }
      function peak(name, fn = (x) => x, m = series) {
        const result = m.reduce((a, b) => (fn(a[name]) > fn(b[name]) ? a : b))
        return { value: result[name], phase: result.p }
      }
      const summary = {}
      for (const k of [
        'hip',
        'thigh',
        'knee',
        'shank',
        'pitch',
        'ankle',
        'yaw',
        'ankleY',
        'ankleZ',
        'heelY',
        'heelZ',
        'toeY',
        'toeZ',
        'centerY',
      ]) {
        summary[k] = {
          min: peak(k, (x) => -x),
          max: peak(k),
          rate: peak(k + 'Speed', abs),
          accel: peak(k + 'Accel', abs),
          frame: peak(k + 'Frame', abs),
        }
      }
      const rear = series.filter((r) => r.heelTrail > 0.25 && r.p >= stance)
      const actual = rear.length ? rear : series
      const over = series.filter((r) => r.p < stance),
        recovery = series.filter((r) => r.p >= stance)
      record[j] = {
        summary,
        stanceKnee: [peak('knee', (x) => -x, over), peak('knee', (x) => x, over)],
        ankleStance: peak('ankle', (x) => -x, over),
        ankleSwing: peak('ankle', (x) => -x, recovery),
        swingLow: peak('soleY', (x) => -x, recovery),
        behind: {
          heelX: peak('heelX', abs, actual),
          ankleX: peak('ankleX', abs, actual),
          heelFromHip: peak('spread', abs, actual),
          kneeOut: peak('kneeOut', abs, actual),
          footYaw: peak('yaw', abs, actual),
          actualToeOut: peak('toeOut', abs, actual),
          toeSide: peak('toeSide', abs, actual),
        },
        airborne: series.filter((r) => r.soleY > 0.012).length / N,
        atToeOff: series[Math.round(N * stance)],
        atContact: series[0],
      }
      samples[j] = series
    }
    const symmetry = {}
    for (const k of [
      'hip',
      'thigh',
      'knee',
      'ankle',
      'pitch',
      'yaw',
      'ankleX',
      'ankleY',
      'ankleZ',
      'heelX',
      'heelY',
      'heelZ',
      'toeX',
      'toeY',
      'toeZ',
      'hipY',
    ]) {
      const diff = samples.L.map((r, i) => r[k] - samples.R[i][k]),
        d = diff.map(abs)
      symmetry[k] = { max: max(...d), phase: d.indexOf(max(...d)) / N, mean: avg(d) }
    }
    // Reconstruct a single simultaneous stride to locate the flight intervals.
    const profile = samples.L.map((r, i) => {
      const other = frame('R', 1 + i / N)
      return {
        p: r.p,
        clearance: min(r.soleY, other.soleY),
        ankleWidth: r.ankleX + other.ankleX,
        heelWidth: r.heelX + other.heelX,
        swingOut: max(r.heelX, other.heelX),
        kneeWidth: r.kneeX + other.kneeX,
      }
    })
    const flight = profile.filter((r) => r.clearance > 0.012).length / N
    const width = (key) => [min(...profile.map((r) => r[key])), max(...profile.map((r) => r[key]))]
    const row = {
      cat,
      label,
      speed,
      hz,
      stance,
      stepsPerMinute: 120 * hz,
      flight,
      nominalFlight: 1 - stance * 2,
      contactMs: (1000 * stance) / hz,
      heelWidth: width('heelWidth'),
      ankleWidth: width('ankleWidth'),
      kneeWidth: width('kneeWidth'),
      record,
      symmetry,
      samples,
    }
    return { row, root, setPose, actor }
  }
  const trials = []
  for (const cat of [true, false])
    for (const [solver, label] of [
      [old, 'v2'],
      [newer, 'new'],
    ]) {
      trials.push(run(cat, solver, label, cat ? 4.8505 : 2.6))
    }
  window.trials = trials
  return trials.map((test) => test.row)
}

function renderTrial(index) {
  const T = window.Three,
    trial = window.trials[index]
  const { root, row, setPose } = trial
  const scene = new T.Scene()
  scene.background = new T.Color(0x70849b)
  const renderer = new T.WebGLRenderer({ preserveDrawingBuffer: true, antialias: true })
  const w = 258,
    h = 228
  renderer.setSize(w * 1.5, h * 1.5)
  const cam = new T.OrthographicCamera(-0.86, 0.86, 0.76, -0.76, 0.01, 30)
  const light = new T.DirectionalLight(0xffeac8, 2.3)
  light.position.set(-2, 7, -2)
  scene.add(root, new T.HemisphereLight(0xe4f1ff, 0xffead4, 2.4), light)
  const floor = new T.Mesh(
    new T.PlaneGeometry(40, 40),
    new T.MeshBasicMaterial({ color: 0x394b59 }),
  )
  floor.rotation.x = -Math.PI / 2
  scene.add(floor)
  const canvas = document.createElement('canvas')
  canvas.width = w * 7
  canvas.height = h * 6
  const ctx = canvas.getContext('2d')
  for (let view = 0; view < 2; view++) {
    cam.position.set(view ? 0 : -4, 0.69, view ? -4 : 0)
    cam.lookAt(0, 0.69, 0)
    for (let i = 0; i <= 20; i++) {
      const p = i / 20
      setPose(1 + p)
      renderer.render(scene, cam)
      let x = (i % 7) * w,
        y = (3 * view + Math.floor(i / 7)) * h
      ctx.drawImage(renderer.domElement, x, y, w, h)
      const a = row.samples.L[Math.round(p * 480) % 480],
        b = row.samples.R[Math.round((p + 0.5) * 480) % 480]
      ctx.font = 'bold 12px monospace'
      ctx.fillStyle = '#13273e'
      ctx.fillText(p.toFixed(2), x + 6, y + 15)
      if (!view) {
        ctx.fillText('RK ' + Math.round(b.knee), x + 6, y + 31)
        ctx.fillText('RA ' + Math.round(b.ankle), x + 6, y + 47)
      } else {
        ctx.fillText('LY ' + Math.round(a.yaw), x + 6, y + 31)
        ctx.fillText('RY ' + Math.round(b.yaw), x + 6, y + 47)
      }
      ctx.strokeStyle = '#2d4256'
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
    }
  }
  renderer.dispose()
  return canvas.toDataURL('image/jpeg', 0.88)
}

async function main() {
  const js = esbuild.buildSync({
    bundle: true,
    write: false,
    stdin: {
      resolveDir: __dirname,
      contents: [
        "import * as T from 'three'",
        "import {assets,makeActor} from './model.js'",
        "import * as old from './motion-v2.js'",
        "import * as newer from './motion.js'",
        'window.run=()=>(' + analyze.toString() + ')(T,assets,makeActor,old,newer)',
        'window.Three=T',
      ].join('\n'),
    },
  }).outputFiles[0].text
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage()
    await page.evaluate(
      (payload) => {
        window.payload = payload
      },
      ['cat', 'jackal', 'brute'].map((f) =>
        fs.readFileSync(file(f + '-rig.glb')).toString('base64'),
      ),
    )
    await page.addScriptTag({ content: js })
    const rows = await page.evaluate(() => window.run())
    fs.writeFileSync(
      file('runcheck.json'),
      JSON.stringify(rows, (_, v) => (typeof v === 'number' ? Math.round(v * 1e5) / 1e5 : v)),
    )
    const fmt = (v, n = 1) => v.toFixed(n),
      stamp = (p, n = 1) => fmt(p.value, n) + '@' + fmt(p.phase, 3)
    let lines = [
      'Angles in degrees, rates deg/s or m/s. @phase counts from each foot strike. Positive ankle is plantar flexion. A frame lasts 1/60 s.',
    ]
    for (const r of rows) {
      lines.push(
        '\n' +
          [
            r.cat ? 'cat' : 'bot',
            r.label,
            r.speed + ' m/s',
            fmt(r.hz, 3) + ' Hz',
            fmt(r.contactMs) + ' ms stance',
            fmt(r.flight * 100) + '% flight (>12mm)',
            'heel width ' + r.heelWidth.map((x) => fmt(x, 3)).join('–'),
            'knee width ' + r.kneeWidth.map((x) => fmt(x, 3)).join('–'),
          ].join('   '),
      )
      for (const j of ['L', 'R']) {
        const m = r.record[j],
          h = m.behind
        lines.push(j + '   min@p   max@p   peak speed@p    frame change@p    worst L/R difference')
        for (const k of [
          'hip',
          'thigh',
          'knee',
          'shank',
          'pitch',
          'ankle',
          'ankleY',
          'ankleZ',
          'heelY',
          'centerY',
        ]) {
          const s = m.summary[k],
            d = r.symmetry[k],
            f = /Y|Z/.test(k) ? 3 : 1
          lines.push(
            [
              k.padEnd(8),
              stamp(s.min, f),
              stamp(s.max, f),
              stamp(s.rate),
              stamp(s.frame, f),
              d ? fmt(d.max, f) : '',
            ].join('   '),
          )
        }
        lines.push(
          'Peak while trailing  yaw ' +
            stamp(h.footYaw) +
            '   actual toe ' +
            stamp(h.actualToeOut) +
            '   heelX ' +
            stamp(h.heelX, 3) +
            '   heel from hip ' +
            stamp(h.heelFromHip, 3) +
            '   knee from hip ' +
            stamp(h.kneeOut, 3),
        )
        lines.push(
          'Ankle minima  stance ' +
            stamp(m.ankleStance) +
            '  swing ' +
            stamp(m.ankleSwing) +
            '  contact knee ' +
            fmt(m.atContact.knee),
        )
      }
    }
    console.log(lines.join('\n'))
    fs.writeFileSync(file('runcheck.txt'), lines.join('\n') + '\n')
    if (process.argv.includes('--sheet')) {
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i],
          name = 'runcheck-' + (r.cat ? 'cat' : 'bot') + '-' + r.label
        if (!r.cat && !process.argv.includes('--both')) continue
        const src = await page.evaluate(renderTrial, i)
        fs.writeFileSync(file(name + '.jpg'), Buffer.from(src.split(',')[1], 'base64'))
      }
    }
  } finally {
    await browser.close()
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
