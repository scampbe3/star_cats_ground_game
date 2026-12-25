import { markProp, splitProps, placeCollisions } from './placements.js'
import { partitionWorld } from './sectors.js'
import * as T from 'three'
import { wildBoxes, highlands } from './frontier.js'
import { wayBoxes, stationway } from './stationway.js'
import { homeBoxes, homes } from './homes.js'
import { sites, siteBoxes } from './outpost.js'
import { sky, valley } from './basin.js'
import { monuments, arcadeBoxes } from './relics.js'
import { grove } from './groves.js'
import { addShips } from './ships.js'
import { ground, X, Z } from './ground.js'
import { features, trees, cargo } from './districts.js'
import { arenaBoxes, colosseum } from './arena.js'
import { wreck, wreckBoxes } from './wreck.js'
import { addCover } from './cover.js'
import { landscape } from './landscape.js'
import { tunnelBoxes, tunnel } from './tunnel.js'
import { slideBoxes, makeRockslide } from './rockslide.js'
export { X, Z }
const originalBoxes = [
  ...arenaBoxes,
  ...features,
  ...arcadeBoxes,
  ...wreckBoxes,
  ...siteBoxes,
  ...wildBoxes,
  ...homeBoxes,
  ...wayBoxes,
  ...tunnelBoxes,
]
originalBoxes.forEach((b, id) => {
  b.id = id
  b.base ??= ground(b.x, b.z)
})
export const boxes = placeCollisions(originalBoxes)
// Reserve stable IDs for the optional Raid barrier in every ray cache.
// Other modes and the permanent navigation grid see only static boxes.
export const collisionShapes = boxes.concat(slideBoxes)
collisionShapes.forEach((b, id) => {
  b.id = id
  b.base ??= ground(b.x, b.z)
})
// Padded four-metre bins cover short-range character contacts, clearances
// and projectile substeps. Long rays share a separate sweep in game.js.
const bins = new Map(),
  closedBins = new Map(),
  empty = []
const cell = (x) => Math.floor(x * 0.25)
for (const b of collisionShapes) {
  for (let z = cell(b.z - b.d / 2 - 1.6); z <= cell(b.z + b.d / 2 + 1.6); z++)
    for (let x = cell(b.x - b.w / 2 - 1.6); x <= cell(b.x + b.w / 2 + 1.6); x++) {
      const k = x + 128 * z
      const grid = b.rockslide ? closedBins : bins
      if (!grid.has(k)) grid.set(k, b.rockslide ? (bins.get(k) || empty).slice() : [])
      grid.get(k).push(b)
    }
}
let blocked = false,
  slide
export function setRockslide(closed) {
  blocked = !!closed
  if (slide) slide.visible = blocked
}
export function nearby(p) {
  const i = cell(p.x) + 128 * cell(p.z)
  return (blocked && closedBins.get(i)) || bins.get(i) || empty
}

export function world(scene) {
  scene.fog = new T.FogExp2(0xb0d1d9, 0.0048)
  const plants = grove(scene)
  sky(scene)
  const river = valley(scene, plants)
  monuments(scene, plants)
  landscape(scene, plants)
  sites(scene, plants)
  stationway(scene, plants)
  highlands(scene, plants)
  homes(scene, plants)
  colosseum(scene, plants)
  wreck(scene, plants)
  addCover(scene, cargo)
  for (const b of trees) {
    markProp(b)
    plants.tree(b.x, ground(b.x, b.z) - 0.17, b.z, b.height, b.red, b.x * 0.74)
  }
  markProp()
  tunnel(scene, plants, ground)
  slide = makeRockslide(scene)
  slide.visible = blocked
  const wind = plants.finish()
  splitProps(scene)
  partitionWorld(scene)
  const ships = addShips(scene)
  const hemi = new T.HemisphereLight(0xd2ebff, 0xbc9e90, 1.58)
  const sun = new T.DirectionalLight(0xffe0ac, 3)
  sun.position.set(-41, 61, -43)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -61, right: 61, top: 58, bottom: -58, near: 1, far: 165 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.038
  sun.shadow.bias = -0.00023
  sun.shadow.radius = 1.32
  const rim = new T.DirectionalLight(0xc4e1ff, 0.98)
  rim.position.set(4, 4, 2)
  scene.add(sun, hemi, rim, sun.target)
  return (t, point, focusHeight = 0) => {
    ships(t)
    river(t)
    wind(t, point, focusHeight)
    if (point) {
      // Quantize the light's focus to avoid texture crawl across stonework.
      const x = Math.round(point.x / 4) * 4,
        z = Math.round(point.z / 4) * 4,
        y = Math.round(point.y / 4) * 4
      sun.target.position.set(x, y, z)
      sun.position.set(x - 41, y + 61, z - 43)
    }
  }
}
