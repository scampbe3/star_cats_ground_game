// Run node stridecheck.cjs in work/. This loads both game GLBs in headless Chrome.
// Each row averages two complete stance intervals. Distances are world meters,
// angles degrees, speeds m/s. The model stays still over a belt at gameplay speed.
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright-core')
const { buildSync } = require('esbuild')
const join = (name) => path.join(__dirname, name)

async function strideCheck(T, assets, makeActor, prev, next) {
  await assets()
  const V = (...args) => new T.Vector3(...args),
    deg = 180 / Math.PI
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(v, b))
  const mean = (a) => a.reduce((s, y) => s + y, 0) / a.length
  const bounds = (a) => [Math.min(...a), Math.max(...a)]
  const span = (a) => Math.max(...a) - Math.min(...a)
  const oldHz = (cat, speed, side, f) =>
    cat
      ? clamp(speed / (2.05 - 0.54 * Math.abs(side) + 0.28 * Math.min(0, f)), 1.32, 2.45) *
        clamp(speed / 2)
      : clamp(speed / 1.53, 0.97, 1.92) * clamp(speed / 1.24)
  const oldStance = (cat, speed, side) => (cat ? 0.36 : 0.42) - 0.052 * Math.abs(side)
  const diag = Math.SQRT1_2,
    fps = 240
  const tests = [
    [true, 'slow', 1.6, 0, 1],
    [true, 'aim', 2.72, 0, 1],
    [true, 'run', 4.8505, 0, 1],
    [true, 'back', 4.8505 * 0.85, 0, -1],
    [true, 'sideAim', 2.72 * 0.76, 1, 0],
    [true, 'sideL', 4.65025 * 0.76, 1, 0],
    [true, 'sideR', 4.65025 * 0.76, -1, 0],
    [true, 'diagonal', 4.750375 * (1 - 0.24 * diag), diag, diag],
    [true, 'diagBack', 4.750375 * (1 - 0.39 * diag), -diag, -diag],
    [false, 'walk', 1.5, 0, 1],
    [false, 'run', 2.6, 0, 1],
    [false, 'sideSlow', 0.9, 1, 0],
    [false, 'sideL', 2.4, 1, 0],
    [false, 'diagonal', 2.1, diag, diag],
    [false, 'back', 1.8, 0, -1],
  ]
  const ready = typeof next.cadence === 'function' && typeof next.stance === 'function'
  function setup(cat, solver) {
    const { root, rig, skin, gun } = makeActor(cat)
    // makeActor() has already applied an idle pose. Restore the bind pose so
    // a second solver won't interpret the idle offset as the original hips.
    skin.skeleton.pose()
    const pose = solver.motion(rig, cat, gun)
    root.scale.setScalar(cat ? 1 : 1.06)
    const B = Object.fromEntries(skin.skeleton.bones.map((b) => [b.name, b]))
    const g = skin.geometry,
      pos = g.attributes.position.array,
      idx = g.attributes.skinIndex.array
    const weight = g.attributes.skinWeight.array,
      m = skin.skeleton.boneMatrices
    function foot(j) {
      const list = []
      for (let a = 0; a < pos.length; a += 3)
        if (pos[a + 1] < -0.78 && pos[a] > 0 === (j === 'L')) list.push(a)
      const size = list.length * 3
      let prev = new Float32Array(size),
        now = new Float32Array(size)
      function skinBoot() {
        const old = prev
        prev = now
        now = old
        let min = Infinity
        for (let i = 0; i < list.length; i++) {
          const a = list[i],
            x = pos[a],
            y = pos[a + 1],
            z = pos[a + 2]
          let X = 0,
            Y = 0,
            Z = 0
          for (let k = (a * 4) / 3; k < (a * 4) / 3 + 4; k++) {
            const w = weight[k]
            if (!w) continue
            const p = idx[k] * 16
            X += w * (x * m[p] + y * m[p + 4] + z * m[p + 8] + m[p + 12])
            Y += w * (x * m[p + 1] + y * m[p + 5] + z * m[p + 9] + m[p + 13])
            Z += w * (x * m[p + 2] + y * m[p + 6] + z * m[p + 10] + m[p + 14])
          }
          now[3 * i] = X
          now[3 * i + 1] = Y
          now[3 * i + 2] = Z
          if (Y < min) min = Y
        }
        return min
      }
      function patch(limit) {
        let dx = 0,
          dz = 0,
          n = 0
        // Track the SAME material points over this time step, even as the
        // support region moves from heel to forefoot. Never subtract two
        // different lowest vertices, which would falsely report foot roll.
        for (let i = 0; i < size; i += 3)
          if ((prev[i + 1] + now[i + 1]) * 0.5 <= limit) {
            dx += now[i] - prev[i]
            dz += now[i + 2] - prev[i + 2]
            n++
          }
        return { x: dx / n, z: dz / n }
      }
      function verify() {
        const ref = skin.getVertexPosition(list[0] / 3, V()).applyMatrix4(skin.matrixWorld)
        if (ref.distanceTo(V().fromArray(now)) > 0.00005)
          throw Error('CPU boot data disagrees with Three.js')
      }
      return { skinBoot, patch, verify }
    }
    const boots = { L: foot('L'), R: foot('R') }
    return { pose, skin, root, B, boots }
  }
  function scenario(actor, solver, version, cat, label, speed, side, forward) {
    const { pose, skin, root, B, boots } = actor
    const move = clamp(speed / (version === 'old' ? (cat ? 2 : 1.24) : cat ? 1.88 : 1.22))
    const hz =
      version === 'old'
        ? oldHz(cat, speed, side, forward)
        : solver.cadence(cat, speed, side, forward) * clamp(move * 3.4)
    const stance = (solver.stance || oldStance)(cat, speed, side, forward)
    if (!(stance > 0 && stance < 1 && hz > 0)) throw Error('Invalid cycle ' + label)
    const duration = stance / hz,
      belt = duration * speed
    const hipY = [],
      feet = [],
      gaps = [],
      kneeDistance = [],
      ankleDistance = []
    for (const j of ['L', 'R']) {
      const boot = boots[j]
      const knee = [],
        thigh = [],
        lift = [],
        ankleForward = [],
        ankleSpeed = [],
        worldSpeed = [],
        soleHeights = []
      const n = Math.round(stance * fps),
        times = Array.from({ length: fps + 1 }, (_, i) =>
          i < n ? (stance * i) / n : stance + ((i - n) * (1 - stance)) / (fps - n),
        )
      let travel = 0,
        drift = 0,
        slip = 0,
        contactTime = 0,
        nearSlip = 0,
        nearTime = 0,
        slipPeak = 0
      let prevAnkle,
        prevBottom,
        priorVel,
        entryVel,
        maxDV = 0
      for (let i = 0; i <= fps; i++) {
        const u = times[i],
          p = u + (j === 'L' ? 0 : 0.5)
        pose({
          t: p / hz,
          phase: p % 1,
          speed,
          move,
          side,
          forward,
          aim: !cat || /aim/i.test(label) ? 1 : 0,
        })
        root.updateMatrixWorld(true)
        skin.skeleton.update()
        const mid = B['shin' + j].getWorldPosition(V()),
          hip = B['thigh' + j].getWorldPosition(V())
        const ankle = B['foot' + j].getWorldPosition(V()),
          upper = mid.clone().sub(hip)
        const bottom = boot.skinBoot()
        if (i === 0) boot.verify()
        knee.push(upper.angleTo(ankle.clone().sub(mid)) * deg)
        thigh.push(Math.atan2(upper.z, -upper.y) * deg)
        hipY.push(B.hips.getWorldPosition(V()).y)
        lift.push(ankle.y)
        ankleForward.push(ankle.x * side + ankle.z * forward)
        kneeDistance.push(mid.distanceTo(B['shin' + (j === 'L' ? 'R' : 'L')].getWorldPosition(V())))
        ankleDistance.push(
          ankle.distanceTo(B['foot' + (j === 'L' ? 'R' : 'L')].getWorldPosition(V())),
        )
        soleHeights.push(bottom)
        if (i <= n) gaps.push(bottom)
        if (i) {
          const dt = (u - times[i - 1]) / hz,
            minY = (prevBottom + bottom) / 2
          const vel = ankle
            .clone()
            .sub(prevAnkle)
            .multiplyScalar(1 / dt)
          if (priorVel) maxDV = Math.max(maxDV, vel.distanceTo(priorVel))
          if (i === 1) priorVel = vel.clone()
          else priorVel.copy(vel)
          ankleSpeed.push(vel.length())
          worldSpeed.push(
            vel
              .clone()
              .add(V(side * speed, 0, forward * speed))
              .length(),
          )
          const { x, z } = boot.patch(minY + 0.003)
          const stepSlip = Math.hypot(x + side * speed * dt, z + forward * speed * dt)
          if (minY <= 0.008) {
            nearSlip += stepSlip
            nearTime += dt
          }
          if (i <= n) {
            travel -= side * x + forward * z
            drift += forward * x - side * z
            slip += stepSlip
            slipPeak = Math.max(slipPeak, stepSlip / dt)
            if (minY <= 0.008) contactTime += dt
          }
          if (i === 1) entryVel = vel
          if (i === fps) maxDV = Math.max(maxDV, vel.distanceTo(entryVel))
        }
        prevAnkle = ankle
        prevBottom = bottom
      }
      feet.push({
        j,
        travel,
        drift,
        slip,
        slipPeak,
        contactRatio: contactTime / duration,
        nearSlip,
        nearSlideSpeed: nearSlip / nearTime,
        nearTime,
        ankleTravel: span(ankleForward),
        knee: bounds(knee),
        thigh: bounds(thigh),
        ankleLift: span(lift),
        soleHeight: bounds(soleHeights),
        peakAnkle: Math.max(...ankleSpeed),
        peakWorld: Math.max(...worldSpeed),
        maxDV,
      })
    }
    const avg = (k) => mean(feet.map((f) => f[k])),
      high = (k) => Math.max(...feet.map((f) => f[k]))
    const lo = (k) => Math.min(...feet.map((f) => f[k]))
    const travel = avg('travel'),
      slip = avg('slip'),
      slipPct = (100 * slip) / belt
    const contactHeight = bounds(gaps),
      flags = []
    if (!Number.isFinite(slipPct)) throw Error('Bad tracking for ' + label)
    if (slipPct > 5) flags.push('slip')
    if (contactHeight[0] < -0.005 || contactHeight[1] > 0.012) flags.push('ground')
    if (high('maxDV') > 2.5) flags.push('ankle velocity jump')
    if (Math.min(...kneeDistance) < 0.15 || Math.min(...ankleDistance) < 0.11)
      flags.push('leg separation')
    return {
      actor: cat ? 'cat' : 'bot',
      label,
      version,
      speed,
      side,
      forward,
      move,
      hz,
      stance,
      belt,
      travel,
      slip,
      slipPct,
      contactHeight,
      groundedRatio: lo('contactRatio'),
      hipBob: span(hipY),
      knee: bounds(feet.flatMap((f) => f.knee)),
      thigh: bounds(feet.flatMap((f) => f.thigh)),
      peakAnkle: high('peakAnkle'),
      peakWorld: high('peakWorld'),
      maxDV: high('maxDV'),
      nearSlideSpeed: avg('nearSlideSpeed'),
      minKnee: Math.min(...kneeDistance),
      minAnkle: Math.min(...ankleDistance),
      flags,
      feet,
    }
  }
  const rows = []
  const actors = [prev, next].map((s) => [setup(false, s), setup(true, s)])
  for (const test of tests)
    for (let i = 0; i < (ready ? 2 : 1); i++) {
      rows.push(scenario(actors[i][+test[0]], i ? next : prev, i ? 'new' : 'old', ...test))
    }
  return { ready, stepsPerCycle: fps, rows }
}

// Optional --clearance check. A negative gap indicates overlapping sections,
// positive gaps measure separation along the model's X axis.
async function clearance(makeActor, next) {
  const rows = []
  const N = 210,
    scale = 160
  for (const cat of [true, false]) {
    const { root, skin, pose } = makeActor(cat)
    root.scale.setScalar(cat ? 1 : 1.06)
    const g = skin.geometry,
      pos = g.attributes.position.array,
      idx = g.index.array
    const p = new Float32Array(pos.length),
      joint = g.attributes.skinIndex.array,
      weight = g.attributes.skinWeight.array
    const m = skin.skeleton.boneMatrices
    const b = skin.skeleton.bones.map((b) => /thigh|shin|foot/.test(b.name))
    const left = [],
      right = [],
      vs = [],
      sides = new Int8Array(pos.length / 3)
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i + 1] > -0.105 || !b[joint[(i * 4) / 3]]) continue
      vs.push(i)
      sides[i / 3] = pos[i] > 0 ? 1 : -1
    }
    for (let i = 0; i < idx.length; i += 3) {
      const j = idx[i],
        k = idx[i + 1],
        l = idx[i + 2],
        side = sides[j]
      if (!side || side !== sides[k] || side !== sides[l]) continue
      ;(side > 0 ? left : right).push(j * 3, k * 3, l * 3)
    }
    function skinLegs() {
      for (const a of vs) {
        const x = pos[a],
          y = pos[a + 1],
          z = pos[a + 2]
        let X = 0,
          Y = 0,
          Z = 0
        for (let k = (a * 4) / 3; k < (a * 4) / 3 + 4; k++) {
          const w = weight[k]
          if (!w) continue
          const r = joint[k] * 16
          X += w * (x * m[r] + y * m[r + 4] + z * m[r + 8] + m[r + 12])
          Y += w * (x * m[r + 1] + y * m[r + 5] + z * m[r + 9] + m[r + 13])
          Z += w * (x * m[r + 2] + y * m[r + 6] + z * m[r + 10] + m[r + 14])
        }
        p[a] = X
        p[a + 1] = Y * scale
        p[a + 2] = Z * scale + N / 2
      }
    }
    const lmin = new Float32Array(N * N),
      lmax = new Float32Array(N * N),
      rmin = new Float32Array(N * N),
      rmax = new Float32Array(N * N)
    // Cast parallel X rays through the two skinned legs, on a 6.25 mm grid.
    // Per ray, approximate each cross-section by its [minX,maxX] interval.
    function raster(idx, lo, hi) {
      lo.fill(10)
      hi.fill(-10)
      for (let i = 0; i < idx.length; i += 3) {
        const a = idx[i],
          b = idx[i + 1],
          c = idx[i + 2]
        const y = p[a + 1],
          z = p[a + 2],
          by = p[b + 1] - y,
          bz = p[b + 2] - z,
          cy = p[c + 1] - y,
          cz = p[c + 2] - z
        const determinant = by * cz - bz * cy
        if (Math.abs(determinant) < 1e-8) continue
        const y0 = Math.max(0, Math.ceil(Math.min(y, y + by, y + cy))),
          z0 = Math.max(0, Math.ceil(Math.min(z, z + bz, z + cz)))
        const y1 = Math.min(N - 1, Math.max(y, y + by, y + cy)),
          z1 = Math.min(N - 1, Math.max(z, z + bz, z + cz))
        for (let u = y0; u <= y1; u++)
          for (let v = z0; v <= z1; v++) {
            const B = ((u - y) * cz - (v - z) * cy) / determinant,
              C = (by * (v - z) - bz * (u - y)) / determinant
            if (B < 0 || C < 0 || B + C > 1) continue
            const x = p[a] * (1 - B - C) + p[b] * B + p[c] * C,
              k = u * N + v
            if (x < lo[k]) lo[k] = x
            if (x > hi[k]) hi[k] = x
          }
      }
    }
    for (let side of [-1, 1])
      for (let speed of cat ? [3.53419, 2.0672] : [2.4, 1.1]) {
        const hz = next.cadence(cat, speed, side, 0)
        let narrow = { gap: 1 },
          count = 0,
          area = 0
        for (let i = 0; i < 120; i++) {
          const phase = i / 120
          pose({
            phase,
            t: phase / hz,
            speed,
            move: Math.min(1, speed / (cat ? 1.88 : 1.22)),
            side,
            forward: 0,
            aim: cat ? 0 : 1,
          })
          root.updateMatrixWorld(true)
          skin.skeleton.update()
          skinLegs()
          raster(left, lmin, lmax)
          raster(right, rmin, rmax)
          let penetration = 0
          for (let k = 0; k < lmin.length; k++) {
            const gap = Math.max(lmin[k] - rmax[k], rmin[k] - lmax[k])
            if (gap < 0) penetration++
            if (gap < narrow.gap)
              narrow = { gap, phase, y: Math.floor(k / N) / scale, z: ((k % N) - N / 2) / scale }
          }
          if (penetration) count++
          area = Math.max(area, (penetration / scale ** 2) * 10000)
        }
        rows.push({ cat, side, speed, narrow, count, area })
      }
  }
  return rows
}

async function main() {
  const js = buildSync({
    write: false,
    bundle: true,
    logLevel: 'silent',
    stdin: {
      resolveDir: __dirname,
      contents: [
        "import * as T from 'three'",
        "import {assets, makeActor} from './model.js'",
        "import * as prev from './motion-old.js'",
        "import * as next from './motion.js'",
        'window.check=()=>(' + strideCheck.toString() + ')(T,assets,makeActor,prev,next)',
        'window.clearance=()=>(' + clearance.toString() + ')(makeActor,next)',
      ].join('\n'),
    },
  }).outputFiles[0].text
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const page = await browser.newPage()
    await page.evaluate(
      (payload) => {
        window.payload = payload
      },
      ['cat', 'jackal', 'brute'].map((f) =>
        fs.readFileSync(join(f + '-rig.glb')).toString('base64'),
      ),
    )
    await page.addScriptTag({ content: js })
    const report = await page.evaluate(() => window.check())
    const num = (n) => n.toFixed(3),
      range = (arr) => arr.map((v) => Math.round(v)).join('–')
    const lines = [
      'actor  movement   rev   m/s    Hz   belt  boot  slip   slip%  knee°   thigh°   ankleMax  Δv    planted mm   review',
    ]
    if (!report.ready)
      lines.unshift('motion.js cadence and stance are pending. Showing only old motion.')
    for (const r of report.rows) {
      lines.push(
        [
          r.actor.padEnd(5),
          r.label.padEnd(10),
          r.version,
          num(r.speed),
          num(r.hz),
          num(r.belt),
          num(r.travel),
          num(r.slip),
          r.slipPct.toFixed(1).padStart(6),
          range(r.knee).padEnd(7),
          range(r.thigh).padEnd(8),
          num(r.peakAnkle).padStart(7),
          num(r.maxDV).padStart(7),
          range(r.contactHeight.map((v) => v * 1000)).padStart(8),
          ' ',
          r.flags.join(', '),
        ].join(' '),
      )
    }
    lines.push(
      'Stance travel and accumulated slip in meters. Lower is better for slip. Knee = flexion, thigh = sagittal inclination.',
      'AnkleMax = peak ankle speed relative to the body in m/s. Δv = largest adjacent-sample velocity change in m/s.',
      'Slip integrates horizontal ground-relative speed of the boot contact patch during commanded stance. See JSON for individual feet.',
    )
    if (process.argv.includes('--clearance') && report.ready) {
      report.clearance = await page.evaluate(() => window.clearance())
      lines.push(
        'New motion only. Leg clearance via parallel 6.25 mm grid rays, negative millimeters indicate overlap.',
      )
      for (const { cat, side, speed, narrow, count, area } of report.clearance) {
        lines.push(
          [
            cat ? 'cat' : 'bot',
            side,
            speed + ' m/s',
            Math.round(narrow.gap * 1000) + ' mm',
            'phase ' + num(narrow.phase),
            'Y ' + num(narrow.y),
            'Z ' + num(narrow.z),
            count +
              '/120 sampled phases intersect, largest affected area ' +
              area.toFixed(1) +
              ' cm²',
          ].join('  '),
        )
      }
    }
    fs.writeFileSync(
      join('stridecheck.json'),
      JSON.stringify(report, (_, v) => (typeof v === 'number' ? Math.round(v * 1e5) / 1e5 : v), 2),
    )
    fs.writeFileSync(join('stridecheck.txt'), lines.join('\n') + '\n')
    console.log(lines.join('\n'))
  } finally {
    await browser.close()
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
