import * as T from 'three'

// Grudge's integral ammo carrier and links ride with the weapon. +Z is forward,
// -X is the shooter's right. Distances follow the Sentinel arm rig in metres.
export function buildWeapon(parts) {
  const root = new T.Group()
  root.name = 'Grudge LMG'
  const { put, block, finish } = parts()
  const carbon = 0x211f22,
    dark = 0x363136,
    iron = 0x555157,
    plate = 0x706862
  const edge = 0x9e8e7d,
    recess = 0x100f12,
    rust = 0xb35a28,
    brass = 0xe2a35d
  const half = Math.PI / 2
  const steel = new T.CylinderGeometry(1, 1, 1, 12)
  function axis(z, r, length, color, y = 0.11, x = 0) {
    put(steel, x, y, z, r, length, r, color, 0, half)
  }
  function pin(x, y, z, r = 0.006, color = edge, width = 0.005) {
    put(steel, x, y, z, r, width, r, color, 0, 0, 0, half)
  }
  // A chamfered cast plate described in side elevation.
  function casting(x, w, color, profile, bevel = 0.002) {
    const shape = new T.Shape(profile.map(([z, y]) => new T.Vector2(-z, y)))
    const geo = new T.ExtrudeGeometry(shape, {
      depth: w,
      bevelSegments: 1,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
    })
    geo.translate(0, 0, -w / 2)
    put(geo, x, 0, 0, 1, 1, 1, color, 0, 0, half)
    geo.dispose()
  }
  function cover(x, y, z, w, h, d, color, r = 0.002) {
    casting(
      x,
      w,
      color,
      [
        [z - d / 2, y - h / 2],
        [z + d / 2, y - h / 2],
        [z + d / 2, y + h / 2],
        [z - d / 2, y + h / 2],
      ],
      r,
    )
  }
  // Tapered butt and rubber heel. Keep the underside clear of the wrist.
  casting(
    0,
    0.071,
    dark,
    [
      [-0.205, 0.132],
      [-0.062, 0.13],
      [-0.01, 0.08],
      [-0.155, 0.069],
      [-0.193, 0.046],
      [-0.207, 0.046],
    ],
    0.005,
  )
  cover(0, 0.093, -0.205, 0.084, 0.094, 0.022, carbon, 0.004)
  cover(0, 0.138, -0.147, 0.083, 0.025, 0.097, iron, 0.004)
  for (const s of [-1, 1]) {
    casting(0.036 * s, 0.006, plate, [
      [-0.183, 0.115],
      [-0.077, 0.115],
      [-0.085, 0.089],
      [-0.169, 0.082],
    ])
    pin(0.041 * s, 0.101, -0.165, 0.006, dark)
    pin(0.041 * s, 0.102, -0.099, 0.005, dark)
  }
  // Both mechanical hands grasp around these cores.
  casting(
    0,
    0.052,
    carbon,
    [
      [-0.05, -0.102],
      [-0.019, 0.061],
      [0.05, 0.061],
      [0.013, -0.09],
    ],
    0.006,
  )
  cover(0, -0.104, -0.019, 0.067, 0.015, 0.078, iron, 0.003)
  for (let i = 0; i < 4; i++) {
    block(0, -0.073 + i * 0.022, -0.013 + i * 0.004, 0.066, 0.008, 0.067, dark, 0, 0.19)
  }
  cover(0, 0.009, 0.079, 0.014, 0.053, 0.016, carbon)
  block(0, -0.026, 0.061, 0.022, 0.012, 0.073, iron)
  block(0, 0.009, 0.046, 0.012, 0.044, 0.012, dark, 0, -0.2)
  casting(
    0,
    0.058,
    carbon,
    [
      [0.162, 0.064],
      [0.241, 0.064],
      [0.252, -0.086],
      [0.187, -0.094],
    ],
    0.004,
  )
  cover(0, -0.092, 0.219, 0.072, 0.019, 0.078, iron)
  for (let i = 0; i < 4; i++)
    block(0, -0.061 + i * 0.022, 0.214 - i * 0.002, 0.07, 0.011, 0.072, dark, 0, -0.12)

  // Long hinged receiver, feed gate, raised carry handle and vented top cover.
  casting(
    0,
    0.105,
    dark,
    [
      [-0.094, 0.121],
      [-0.073, 0.166],
      [0.281, 0.166],
      [0.338, 0.146],
      [0.338, 0.072],
      [0.315, 0.049],
      [0.264, 0.049],
      [0.234, 0.034],
      [0.145, 0.034],
      [0.142, 0.055],
      [-0.076, 0.055],
    ],
    0.004,
  )
  casting(
    0,
    0.109,
    plate,
    [
      [-0.083, 0.124],
      [-0.067, 0.162],
      [0.137, 0.162],
      [0.153, 0.127],
      [0.137, 0.092],
      [-0.081, 0.092],
    ],
    0.003,
  )
  cover(0, 0.168, 0.058, 0.088, 0.021, 0.227, carbon)
  cover(0, 0.17, 0.237, 0.084, 0.017, 0.154, iron)
  for (let i = 0; i < 4; i++) cover(0, 0.179, 0.184 + i * 0.034, 0.061, 0.003, 0.016, recess, 0.001)
  for (let z of [-0.044, 0.119]) {
    casting(
      0,
      0.124,
      iron,
      [
        [z - 0.027, 0.146],
        [z - 0.019, 0.207],
        [z + 0.016, 0.207],
        [z + 0.028, 0.146],
      ],
      0.004,
    )
    for (const s of [-1, 1]) {
      cover(0.065 * s, 0.154, z, 0.005, 0.047, 0.046, plate)
      pin(0.07 * s, 0.151, z, 0.006, dark)
    }
  }
  cover(0, 0.204, 0.038, 0.044, 0.018, 0.146, carbon, 0.004)
  cover(0, 0.214, 0.038, 0.04, 0.004, 0.125, plate, 0.001)
  for (const s of [-1, 1]) {
    cover(0.055 * s, 0.11, 0.244, 0.014, 0.101, 0.151, plate, 0.003)
    cover(0.065 * s, 0.103, 0.249, 0.005, 0.044, 0.093, iron, 0.001)
    cover(0.068 * s, 0.091, 0.249, 0.003, 0.006, 0.07, dark, 0.0007)
    for (const z of [0.185, 0.303]) for (const y of [0.075, 0.145]) pin(s * 0.064, y, z, 0.005, dark)
    cover(0.06 * s, 0.108, 0.331, 0.016, 0.1, 0.026, iron)
    pin(0.071 * s, 0.135, 0.331, 0.007, edge)
    for (const z of [-0.058, 0.026, 0.083]) pin(s * 0.058, 0.118, z, 0.004, iron)
    pin(0.057 * s, 0.077, -0.055, 0.006, edge)
    // Faded safety slash on the clamp.
    block(s * 0.064, 0.143, 0.229, 0.003, 0.02, 0.008, rust, 0, -0.45)
    block(s * 0.064, 0.143, 0.247, 0.003, 0.02, 0.008, rust, 0, -0.45)
  }
  // Low guide below the barrel with a stepped cap.
  cover(0, 0.049, 0.323, 0.08, 0.039, 0.131, carbon, 0.004)
  axis(0.401, 0.027, 0.181, iron, 0.021)
  axis(0.479, 0.032, 0.024, dark, 0.021)
  axis(0.498, 0.026, 0.022, plate, 0.021)
  axis(0.51, 0.012, 0.006, carbon, 0.021)
  cover(0, 0.049, 0.457, 0.046, 0.029, 0.035, dark)
  axis(0.363, 0.058, 0.045, iron)
  axis(0.388, 0.05, 0.02, plate)
  axis(0.537, 0.031, 0.333, carbon)

  // Actual perforations in the octagonal barrel jacket. The dark inner
  // tube stays visible through the openings even at grazing angles.
  const flat = 0.0465,
    side = 2 * flat * Math.tan(Math.PI / 8)
  const z0 = 0.39,
    z1 = 0.677,
    thick = 0.005
  for (let i = 0; i < 8; i++) {
    const skin = new T.Shape([
      new T.Vector2(-side / 2, z0),
      new T.Vector2(side / 2, z0),
      new T.Vector2(side / 2, z1),
      new T.Vector2(-side / 2, z1),
    ])
    if (!(i % 2))
      for (let j = 0; j < 4; j++) {
        const hole = new T.Path(),
          center = 0.429 + j * 0.069
        const r = 0.011,
          dz = 0.013
        hole.moveTo(-r, center - dz)
        hole.lineTo(-r, center + dz)
        hole.absarc(0, center + dz, r, Math.PI, 0, true)
        hole.lineTo(r, center - dz)
        hole.absarc(0, center - dz, r, 0, -Math.PI, true)
        hole.closePath()
        skin.holes.push(hole)
      }
    const geo = new T.ExtrudeGeometry(skin, {
      depth: thick,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelThickness: 0.00065,
      bevelSize: 0.00065,
      curveSegments: 3,
    })
    // Local X points across the flat, local Y down the bore.
    geo
      .rotateX(half)
      .translate(0, -flat + thick, 0)
      .rotateZ((i * Math.PI) / 4)
      .translate(0, 0.11, 0)
    put(geo, 0, 0, 0, 1, 1, 1, i % 2 ? 0x655e5b : plate)
    geo.dispose()
  }
  // Sight ears and recessed dark aperture.
  axis(0.694, 0.061, 0.049, iron)
  axis(0.676, 0.063, 0.009, plate)
  axis(0.715, 0.06, 0.009, plate)
  for (const s of [-1, 1]) {
    casting(
      0.019 * s,
      0.01,
      plate,
      [
        [0.679, 0.155],
        [0.678, 0.196],
        [0.688, 0.216],
        [0.71, 0.215],
        [0.708, 0.156],
      ],
      0.002,
    )
    pin(0.026 * s, 0.184, 0.695, 0.006, carbon)
  }
  cover(0, 0.185, 0.694, 0.006, 0.041, 0.008, carbon, 0.001)
  axis(0.744, 0.039, 0.054, dark)
  axis(0.746, 0.043, 0.041, plate)
  axis(0.78, 0.04, 0.038, iron)
  axis(0.793, 0.041, 0.008, edge)
  axis(0.797, 0.031, 0.004, recess)
  axis(0.799, 0.021, 0.002, 0x09090a)

  // Right hand feed. The carrier sits outside the rear gauntlet. A small
  // rigid cradle below the grip holds it steady during a turn or reload.
  cover(-0.073, 0.089, 0.121, 0.068, 0.063, 0.142, carbon, 0.004)
  cover(-0.091, 0.117, 0.121, 0.077, 0.018, 0.132, iron, 0.003)
  cover(-0.128, 0.104, 0.121, 0.013, 0.026, 0.137, plate, 0.002)
  for (let z of [0.068, 0.175]) pin(-0.137, 0.106, z, 0.006, dark)
  const boxX = -0.2,
    boxY = -0.217,
    boxZ = -0.015
  cover(-0.089, -0.117, -0.018, 0.21, 0.017, 0.051, carbon, 0.003)
  cover(-0.18, -0.128, -0.018, 0.056, 0.03, 0.052, dark, 0.004)
  cover(boxX, boxY, boxZ, 0.097, 0.168, 0.132, iron, 0.006)
  cover(boxX, -0.147, boxZ, 0.107, 0.036, 0.142, plate, 0.004)
  cover(boxX, -0.17, boxZ, 0.104, 0.01, 0.136, carbon, 0.001)
  cover(boxX, -0.295, boxZ, 0.104, 0.018, 0.135, dark, 0.002)
  for (const z of [-0.065, 0.035]) {
    cover(-0.249, -0.235, z, 0.009, 0.118, 0.021, plate, 0.002)
    pin(-0.255, -0.288, z, 0.005, carbon)
    pin(-0.256, -0.146, z, 0.006, dark)
    pin(-0.259, -0.146, z, 0.003, edge)
  }
  cover(-0.249, -0.226, boxZ, 0.008, 0.082, 0.057, dark, 0.001)
  cover(-0.254, -0.214, boxZ, 0.003, 0.054, 0.045, iron, 0.001)
  cover(-0.201, boxY, 0.053, 0.051, 0.111, 0.01, carbon, 0.002)
  cover(-0.201, boxY, 0.061, 0.035, 0.107, 0.009, iron, 0.001)

  // A hanging quarter-curve of bright brass cells held by gunmetal links.
  const start = 0.089,
    r = 0.097,
    bend = -0.121,
    gate = 0.145
  const length = start - bend + half * r
  const steps = 13,
    spacing = length / steps
  for (let i = 0; i <= steps; i++) {
    const d = i * spacing
    const theta = Math.max(0, (d - start + bend) / r)
    const x = -0.112 - 0.088 * Math.sin((0.5 * Math.PI * d) / length)
    const y = d <= start - bend ? start - d : bend - r * Math.sin(theta)
    const z = gate - r * (1 - Math.cos(theta))
    const roll = half + theta
    // Each round lies across the direction of the links.
    put(steel, x, y, z, 0.0108, 0.079, 0.0108, brass, 0, roll)
    for (const side of [-1, 1]) {
      put(
        steel,
        x,
        y - side * 0.036 * Math.sin(theta),
        z + side * 0.036 * Math.cos(theta),
        0.0115,
        0.006,
        0.0115,
        side > 0 ? 0xc68641 : 0xbd7a35,
        0,
        roll,
      )
    }
    put(steel, x, y, z, 0.013, 0.024, 0.013, dark, 0, roll)
    block(x, y, z, 0.019, 0.033, 0.018, iron, 0, theta)
  }

  finish(root)
  // Keep the rubbed cast edges readable at the same distance as Grudge's
  // armor. Color only the bevel faces, leaving the dark wells untouched.
  const { position, normal, color } = root.children[0].geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i)
    const chamfer = Math.abs(Math.abs(normal.getX(i)) - 0.7071) < 0.03
    const wear = 0.5 + 0.5 * Math.sin(78 * x - 62 * z + 155 * y)
    const k = chamfer ? 1.55 + 0.42 * wear : 0.94 + 0.12 * wear
    const lip = chamfer ? 0.045 + 0.047 * wear : 0
    color.setXYZ(i, k * color.getX(i) + lip, k * color.getY(i) + lip * 0.86, k * color.getZ(i) + lip * 0.69)
  }
  return { root, muzzle: [0, 0.11, 0.803] }
}
