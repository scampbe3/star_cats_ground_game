import * as T from 'three'

const { min, max, abs, cos, sin, atan2, sqrt, PI, exp } = Math
const V = (...n) => new T.Vector3(...n)
const Q = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
const { clamp, lerp } = T.MathUtils
const smooth = (a, b, t) => T.MathUtils.smoothstep(t, a, b)
const gravity = 17.8
const UP = V(0, 1, 0)

// Preserve the actual pose at the moment of impact. The incoming shot,
// running momentum and distance from a blast all affect the trajectory.
export function beginFall(actor, movement, dir, blast = null, variant = 1) {
  const { skin, root, gun } = actor
  // The combat loadout can be two pistols or a pistol and a guard blade.
  // Restore both sword sockets without resetting the pose at impact.
  // Lab clips and GLB exports always keep their selected weapon meshes.
  if (actor.vex && !movement.preview) {
    actor.setPrimary(0)
    actor.pistol = false
    actor.offhand.visible = true
  }
  root.visible = true
  gun.visible = true
  root.updateMatrixWorld(true)
  const bones = {},
    rest = {}
  for (const b of skin.skeleton.bones) {
    bones[b.name] = b
    rest[b.name] = b.quaternion.clone()
  }
  const pos = bones.hips.getWorldPosition(V()),
    origin = pos.clone()
  const scale = root.scale.y
  const base = movement.grounded ? root.position.y : (movement.floor ?? root.position.y)
  const strength = blast ? clamp(1 - pos.distanceTo(blast.origin) / blast.radius, 0, 1) : 0
  const away = blast ? pos.clone().sub(blast.origin) : dir.clone()
  away.y = 0
  if (away.lengthSq() < 0.001) away.set(-sin(root.rotation.y), 0, -cos(root.rotation.y))
  away.normalize()
  const speed = blast ? 10.95 * strength : 0.95
  const velocity = away.clone().multiplyScalar(speed)
  if (!blast && movement.velocity) velocity.addScaledVector(movement.velocity, 0.19)
  velocity.y = blast ? 3.65 + 4.91 * strength : clamp(movement.speedY || 0, -6, 2)
  const initialYaw = root.rotation.y,
    delta = atan2(-away.x, -away.z) - initialYaw
  const yaw = clamp(atan2(sin(delta), cos(delta)), blast ? -2.7 : -0.72, blast ? 2.7 : 0.72)
  const flight =
    (velocity.y + sqrt(velocity.y ** 2 + 2 * gravity * max(0.08, pos.y - base - 0.22 * scale))) /
    gravity
  const side = variant < 0 ? -1 : 1
  const f = {
    pos,
    origin,
    velocity,
    base,
    scale,
    strength,
    speed,
    blast: !!blast,
    side,
    yaw: yaw + 0.18 * variant,
    flight,
    duration: blast ? max(0.52, flight - 0.024) : max(0.63, flight),
    bones,
    rest,
    probes: [],
    gun0: gun.quaternion.clone(),
    grip0: gun.position.clone(),
    blade: actor.vex ? actor.primary === 0 : actor.cat && actor.primary === 1,
    time: 0,
    contact: null,
    quiet: 0,
    done: false,
    landed: false,
  }
  if (actor.offhand) f.left0 = actor.offhand.quaternion.clone()
  actor.death = f
  return f
}

// Each sword leaves its own hand at impact. Sample resting directions
// independently on each side of the body, avoiding walls and deck edges.
function dropBlade(a, f, arena, left = false) {
  const { root } = a,
    gun = left ? a.offhand : a.gun
  const t = f.time - f.contact
  const group = gun.parent
  let drop = left ? f.offDrop : f.drop
  if (!drop) {
    const outward = V(left ? 1 : -1, 0, 0).applyAxisAngle(UP, root.rotation.y + f.yaw)
    const origin = f.pos.clone().addScaledVector(outward, 0.86)
    const offsets = a.vex
      ? [-0.2, 0, 0.2, 0.42, 0.66, 0.9, 1.12]
      : [-0.27, 0, 0.23, 0.51, 0.8, 1.06, 1.29]
    const near =
      arena?.boxes.filter(
        (b) => abs(b.x - origin.x) < b.w / 2 + 2 && abs(b.z - origin.z) < b.d / 2 + 2,
      ) || []
    const height = (x, z) => {
      let y = arena ? arena.ground(x, z) : 0
      for (const b of near) {
        if (
          abs(x - b.x) > b.w / 2 + 0.04 ||
          abs(z - b.z) > b.d / 2 + 0.04 ||
          b.base > f.floor + 0.59
        )
          continue
        y = max(y, b.h)
      }
      return y
    }
    let best = Infinity
    for (const r of [0.97, 0.7, 1.2, 0.47])
      for (const angle of [1.22, -1.26, 0.82, -0.8, 1.62, -1.63, 0.17]) {
        const grip = f.pos.clone().addScaledVector(outward, r)
        const line = outward.clone().applyAxisAngle(UP, left ? -angle : angle)
        // +Y is the blade's length. Its broad face has local normal +X.
        const samples = offsets.map((d) => {
          const p = grip.clone().addScaledVector(line, d)
          return { d, y: height(p.x, p.z) }
        })
        const grade = clamp(
          (samples.at(-1).y - samples[0].y) / (offsets.at(-1) - offsets[0]),
          -0.68,
          0.68,
        )
        const plane = samples.map(({ y, d }) => y - d * grade)
        const base = max(...plane)
        const score =
          abs(base - f.floor) + base - min(...plane) + 0.08 * abs(grade) + 0.18 * abs(0.97 - r)
        if (score >= best) continue
        best = score
        grip.y = base + 0.053
        const edge = line.clone().setY(grade).normalize()
        const across = V().crossVectors(UP, edge).normalize()
        const crossGrade =
          (height(grip.x + across.x * 0.16, grip.z + across.z * 0.16) -
            height(grip.x - across.x * 0.16, grip.z - across.z * 0.16)) /
          0.32
        const side = across
          .setY(clamp(crossGrade, -0.68, 0.68))
          .projectOnPlane(edge)
          .normalize()
        const normal = V().crossVectors(edge, side)
        const rotation = Q().setFromRotationMatrix(new T.Matrix4().makeBasis(normal, edge, side))
        drop = { grip, rotation: root.quaternion.clone().invert().multiply(rotation) }
      }
    if (left) f.offDrop = drop
    else f.drop = drop
  }
  const target = group.worldToLocal(drop.grip.clone())
  const settle = smooth(0, 0.29, t)
  gun.position.lerp(target, settle)
  gun.position.y +=
    0.068 * Math.sin(PI * smooth(0, 0.22, t)) + 0.024 * Math.sin(PI * smooth(0.25, 0.39, t))
  gun.quaternion.slerp(drop.rotation, smooth(0, 0.24, t))
}

// Collapse the knees, arch and recoil, then let the limbs lag the turning
// pelvis. After ground contact they settle asynchronously under gravity.
function pose(a, f) {
  const { cat, gun } = a,
    { bones: b, rest, side, strength } = f
  const t = f.time,
    u = min(1, t / f.duration),
    hit = f.contact === null ? 0 : max(0, t - f.contact)
  const settle = smooth(0, 0.31, hit)
  const recoil = sin(PI * min(1, t / 0.31))
  const airborne = f.blast ? sin(PI * u) ** 0.72 : 0
  const fold = f.blast ? airborne : smooth(0.02, 0.25, t) * (1 - smooth(0.24, 0.68, t))
  const spring = sin(min(1, hit / 0.235) * PI) * (1 - settle)
  const drag = sin(PI * 2 * u) * airborne
  const blend = smooth(0, f.blast ? 0.16 : 0.23, t)
  const tilt = f.blast
    ? 2 * PI * u + PI * 0.5 * smooth(0, 1, u)
    : PI * 0.5 * smooth(0.035, 1, u ** 1.42)
  const spin = Q(
    -tilt + 0.083 * spring,
    f.yaw * smooth(0, 0.86, u),
    side * (0.19 * sin(PI * u) + 0.14 * smooth(0.25, 1, u)),
  ).multiply(Q(0, side * (0.39 * airborne + 0.129 * smooth(0.4, 1, u))))
  const local = (name, q) => b[name].quaternion.copy(rest[name]).slerp(q, blend)
  b.hips.quaternion.copy(rest.hips).slerp(Q(), blend).premultiply(spin)
  local(
    'spine',
    Q(
      -0.29 * recoil +
        0.31 * fold +
        0.1 * drag +
        0.08 * spring +
        (cat ? 0.15 : 0) * smooth(0.56, 1, u),
      0.1 * side * fold,
      0.17 * side * fold,
    ),
  )
  local(
    'chest',
    Q(
      -0.13 * recoil + 0.19 * fold - 0.05 * spring,
      0.014 - 0.08 * side * fold,
      -0.137 * side * fold,
    ),
  )
  local('neck', Q(0.26 * fold - 0.1 * recoil + 0.06 * settle))
  local(
    'head',
    Q(
      -0.26 * recoil + 0.26 * fold + 0.27 * spring + 0.08 * settle,
      side * (0.18 + 0.56 * settle),
      0.11 * side * fold,
    ),
  )
  if (cat) {
    local(
      'mane',
      Q(
        -0.54 * airborne - 0.1 * recoil - 1.07 * smooth(0.45, 1, u),
        0.32 * side,
        0.29 * side * settle,
      ),
    )
    local(
      'locks',
      Q(-0.38 * airborne + 0.09 * smooth(0.46, 1, u), 0.26 * side * 0.6, -0.17 * side * settle),
    )
    local(
      'tail0',
      Q(
        0.47 * fold + 0.18 * drag,
        -0.43 - (side > 0 ? 0.235 : 0.093) * smooth(0.45, 1, u),
        -0.35 * airborne,
      ),
    )
    local('tail1', Q(-0.33 * drag, -0.19, 0.31 * fold))
    local('tail2', Q(0.16 * drag - 0.25 * 0.6, -0.09, 0.27 * settle))
    local('tail3', Q(0.24 * drag + 0.19 * settle, 0, 0.12))
    local('tail4', Q(0.34 * drag, 0.25, 0))
  }
  for (const sign of [-1, 1]) {
    const s = sign > 0 ? 'L' : 'R',
      lead = sign === side ? 1 : 0
    const bend = (0.71 + 0.43 * lead) * fold
    const knee = 0.08 + 0.39 * lead + bend * 1.23 + 0.22 * spring
    const toeContact = cat ? (lead ? -0.198 : 0.048) : lead ? -0.26 : -0.018
    local(
      'thigh' + s,
      Q(
        -0.5 * knee - 0.32 * fold + 0.16 * sign * drag + toeContact * smooth(0.46, 1, u),
        sign * (0.37 + 0.27 * lead),
        sign * (0.073 + 0.146 * lead + 0.21 * fold),
      ),
    )
    local('shin' + s, Q(knee + 0.32 * fold - 0.07 * drag))
    local('foot' + s, Q(0.115 + 0.27 * fold + 0.17 * drag, sign * 0.31, 0.05 * lead))
    const armSwing = sign * (0.47 * drag + 0.14 * fold)
    local(
      'arm' + s,
      Q(
        0.08 + 0.38 * fold,
        -sign *
          (0.14 +
            0.42 * airborne +
            0.12 * spring -
            (0.126 * (1 - lead) + (cat ? 0.146 : 0)) * smooth(0.44, 1, u)),
        -sign * (1.03 - 0.34 * lead - 0.91 * airborne + armSwing - 0.11 * spring),
      ),
    )
    local(
      'forearm' + s,
      Q(
        0.24 * fold,
        -sign *
          (0.18 + 0.45 * fold + 0.13 * spring - (0.165 + 0.22 * (1 - lead)) * smooth(0.59, 1, u)),
        sign * (0.16 - 0.19 * lead + 0.19 * drag),
      ),
    )
    local('hand' + s, Q(0, -sign * 0.09, sign * (0.17 * fold + 0.23 * drag)))
    local('grip' + s, Q(0, 0, -sign * 0.285))
    local('tip' + s, Q(0, 0, -sign * 0.41))
  }
  b.hips.position
    .copy(f.pos)
    .sub(a.root.position)
    .applyQuaternion(a.root.quaternion.clone().invert())
    .divideScalar(f.scale)
  b.hips.position.y -= a.rig.parent.position.y
  // Keep the paired weapons with their respective hands. At touchdown
  // both tips fan out along the floor on opposite sides of the body.
  if (a.offhand) {
    for (const sign of [-1, 1]) {
      const j = sign === 1 ? 'L' : 'R',
        weapon = sign === 1 ? a.offhand : gun
      const hand = V(),
        rotation = Q()
      for (const n of ['hips', 'spine', 'chest', 'arm' + j, 'forearm' + j, 'hand' + j]) {
        hand.add(b[n].position.clone().applyQuaternion(rotation))
        rotation.multiply(b[n].quaternion)
      }
      const face = spin
        .clone()
        .multiply(a.primary ? Q(0, (sign * PI) / 2, -sign * 1.34) : Q(0, 0, -sign * 0.77))
      weapon.quaternion.copy(sign === 1 ? f.left0 : f.gun0).slerp(face, blend)
      weapon.position
        .copy(hand)
        .sub(V(sign * 0.052, -0.022, -0.069).applyQuaternion(weapon.quaternion))
    }
    return
  }
  // Keep the pistol or long gun on the palm through every orientation.
  const hand = V(),
    rotation = Q()
  for (const n of ['hips', 'spine', 'chest', 'armR', 'forearmR', 'handR']) {
    hand.add(b[n].position.clone().applyQuaternion(rotation))
    rotation.multiply(b[n].quaternion)
  }
  const stock = spin
    .clone()
    .multiply(
      f.blade
        ? Q(0.32 * drag, -0.32, 0.32 + 0.41 * fold)
        : Q(0.25 * fold, -1.691 + (side < 0 ? 0.113 : 0) + 0.52 * drag, -1.34 - 0.22 * fold),
    )
  gun.quaternion.copy(f.gun0).slerp(stock, blend)
  gun.position.copy(hand).sub(V(-0.052, -0.022, -0.069).applyQuaternion(gun.quaternion))
  if (blend < 1) gun.position.lerp(f.grip0, (1 - blend) ** 3 * 0.13)
}

// Approximate the changing support envelope with the main joints and boot
// tips, keeping the faster angular part of a tumble clear of thin barriers.
function support(a, f) {
  const { bones: b, pos, scale } = f,
    probe = V()
  a.root.updateMatrixWorld(true)
  let low = pos.y,
    count = 0
  function point(bone, r, x = 0, y = 0, z = 0) {
    probe.set(x, y, z).applyMatrix4(bone.matrixWorld)
    low = min(low, probe.y - r * scale)
    const q = (f.probes[count] ??= V())
    q.copy(probe).sub(pos)
    q.radius = r * scale
    count++
  }
  point(b.hips, 0.154)
  point(b.chest, 0.17)
  point(b.head, a.cat ? 0.214 : 0.15, 0, 0.083, 0)
  for (const j of ['L', 'R']) {
    point(b['shin' + j], 0.112)
    point(b['forearm' + j], 0.093)
    point(b['hand' + j], 0.077)
    for (const z of a.cat ? [-0.072, 0.215] : [-0.071, 0.151])
      point(b['foot' + j], 0.051, 0, a.cat ? -0.122 : -0.095, z)
  }
  // The released blade no longer supports the body or pushes it off ledges.
  if (!f.blade) point(a.muzzle, 0.067)
  // Let pliable hair and boot material compress when the torso fully rests.
  return lerp(pos.y - low, (a.cat ? 0.234 : 0.183) * scale, smooth(0.81, 1, f.time / f.duration))
}

// Sweep the torso against raised surfaces in small steps. A glancing
// collision preserves tangent speed and only reflects the normal component.
function surfaces(f, arena, oldBottom, bottom) {
  if (!arena) return 0
  const { pos: p, velocity: v } = f
  const r = 0.305 * f.scale
  let floor = arena.ground(p.x, p.z)
  for (const axis of ['x', 'z']) {
    const limit =
      (axis === 'x'
        ? p.x < 0 && arena.westLimit
          ? arena.westLimit(p.z)
          : arena.X
        : p.z > 0
          ? (arena.south ?? arena.Z)
          : arena.Z) - r
    if (abs(p[axis]) > limit) {
      p[axis] = Math.sign(p[axis]) * limit
      v[axis] *= -0.17
    }
  }
  for (const b of arena.boxes) {
    const dx = p.x - b.x,
      dz = p.z - b.z
    const wx = abs(dx) - b.w * 0.5,
      wz = abs(dz) - b.d * 0.5
    if (wx > r || wz > r) continue
    if (p.y < b.base) {
      if (p.y + 0.28 > b.base && v.y > 0) {
        p.y = b.base - 0.28
        v.y *= -0.28
      }
      continue
    }
    if (oldBottom > b.h - 0.015 || bottom >= b.h - 0.005) {
      if (wx <= 0.05 && wz <= 0.05) floor = max(floor, b.h)
      continue
    }
    const x = wx > wz,
      axis = x ? 'x' : 'z',
      sign = Math.sign(x ? dx : dz) || 1
    p[axis] = b[axis] + sign * ((x ? b.w : b.d) / 2 + r)
    if (sign * v[axis] < 0) v[axis] *= -0.145
  }
  // Keep the head, arms, knees and boots out of nearby vertical faces.
  // Shift the centre of mass rather than stretching individual limbs.
  const settle = smooth(0.46, 1, f.time / f.duration)
  if (settle > 0) {
    for (const q of f.probes) {
      for (const axis of ['x', 'z']) {
        const x = p[axis] + q[axis]
        const limit =
          (axis === 'x'
            ? x < 0 && arena.westLimit
              ? arena.westLimit(p.z + q.z)
              : arena.X
            : x > 0
              ? (arena.south ?? arena.Z)
              : arena.Z) - q.radius
        if (abs(x) > limit) p[axis] += settle * (Math.sign(x) * limit - x)
      }
    }
    for (const b of arena.boxes) {
      const dx = p.x - b.x,
        dz = p.z - b.z
      const wx = abs(dx) - b.w * 0.5,
        wz = abs(dz) - b.d * 0.5
      if (b.base > p.y + 0.31 || floor >= b.h || wx > 1.6 || wz > 1.6 || max(wx, wz) < 0) continue
      const axis = wx > wz ? 'x' : 'z',
        sign = Math.sign(axis === 'x' ? dx : dz)
      let correction = 0
      for (const q of f.probes) {
        const r = q.radius
        if (p.y + q.y - r > b.h || abs(dx + q.x) >= b.w * 0.5 + r || abs(dz + q.z) >= b.d * 0.5 + r)
          continue
        correction = max(correction, r - sign * q[axis] - max(wx, wz))
      }
      if (correction > 0) {
        p[axis] += sign * correction * settle
        if (sign * v[axis] < 0) v[axis] *= -0.11
      }
    }
  }
  return floor
}

export function advanceFall(a, dt, arena = null) {
  const f = a.death
  if (!f || f.done) return false
  const { velocity: v, pos: p } = f,
    root = a.root.position
  let landed = false
  const n = max(1, Math.ceil(120 * dt - 1e-7)),
    h = dt / n
  for (let i = 0; i < n; i++) {
    const oldBottom = f.bottom ?? f.base
    f.time += h
    p.addScaledVector(v, h)
    p.y -= 0.5 * gravity * h * h
    v.y -= gravity * h
    root.copy(p)
    root.y = max(arena ? arena.ground(p.x, p.z) : 0, p.y - f.scale)
    pose(a, f)
    const height = support(a, f)
    f.bottom = p.y - height
    const floor = surfaces(f, arena, oldBottom, f.bottom)
    f.floor = floor
    const delta = floor - f.bottom
    if (delta >= -1e-5 && v.y <= 0) {
      const impact = -v.y
      p.y += delta
      f.bottom = floor
      const actual = f.time >= min(0.42, f.duration * 0.75)
      if (actual && f.contact === null) {
        f.contact = f.time
        landed = true
      }
      const kick = actual && impact > 4.6 && f.contact !== null && f.time - f.contact < 0.24
      v.y = kick ? impact * 0.16 : 0
      const friction = exp(-h * (actual ? 8.5 : 1.6))
      v.x *= friction
      v.z *= friction
    }
    root.set(p.x, max(floor, p.y - f.scale), p.z)
    const y = (p.y - root.y) / f.scale - a.rig.parent.position.y
    a.gun.position.y += y - f.bones.hips.position.y
    if (a.offhand) a.offhand.position.y += y - f.bones.hips.position.y
    f.bones.hips.position.y = y
    if (
      f.contact !== null &&
      f.time >= f.duration + 0.32 &&
      f.time - f.contact > 0.37 &&
      v.length() < 0.14
    ) {
      v.setScalar(0)
      f.done = true
      break
    }
  }
  if (f.blade && f.contact !== null) {
    dropBlade(a, f, arena)
    if (a.offhand) dropBlade(a, f, arena, true)
  }
  a.root.updateMatrixWorld(true)
  const shadow = a.shadow
  if (shadow) {
    const y = f.floor || 0
    shadow.position.copy(root).setY(y + 0.017)
    shadow.scale.set(1.09, 1 + 0.68 * smooth(0.15, 0.74, f.time), 1)
    shadow.material.opacity = 0.84 / (1 + max(0, p.y - y - 0.24) * 2)
  }
  return landed
}

// The animation lab and GLB exporter run the same motion on an empty floor.
// Restart on backward scrubs and reuse the current state on forward playback.
export function previewFall(a, t, blast) {
  const f = a.death
  if (!f || f.blast !== blast || f.time > t + 1e-6 || f.previewGun !== a.primary) {
    a.root.position.set(0, 0, 0)
    a.pose({ pitch: -0.25, pistol: a.primary })
    const fall = beginFall(
      a,
      { grounded: true, preview: true },
      V(0, 0, -1),
      blast ? { origin: V(0, 0.11, 1.2), radius: 4.3 } : null,
      a.cat ? 1 : -1,
    )
    fall.previewGun = a.primary
  }
  advanceFall(a, max(0, t - a.death.time))
  return {}
}
