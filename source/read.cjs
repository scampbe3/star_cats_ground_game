const fs = require('fs')
module.exports = (f) => {
  let b = fs.readFileSync(f + '.glb'),
    size = b.readUInt32LE(12),
    j = JSON.parse(b.slice(20, 20 + size)),
    data = (i) => {
      let v = j.bufferViews[i]
      return b.subarray(
        28 + size + (v.byteOffset || 0),
        28 + size + (v.byteOffset || 0) + v.byteLength,
      )
    }
  let a = j.accessors.map((v, i) => {
    const d = data(v.bufferView)
    return new { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[v.componentType](
      d.buffer,
      d.byteOffset,
      d.byteLength / (v.componentType === 5123 ? 2 : 4),
    )
  })
  return { j, data, p: a[0], n: a[1], uv: a[2], idx: a[3] }
}
