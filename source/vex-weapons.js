import * as T from 'three'

export const vexTip = [0, 1.12, 0]
export const vexLaser = 0xff4738

// A mixed shell can engage both blades. Use the same hand assignment
// for weapon sockets, animation, trails and combat.
export function bladeCatch(state, hand) {
  if (state?.headGuard?.hand === hand) return state.headGuard
  return state?.bodyGuard?.hand === hand ? state.bodyGuard : null
}

// Continue the emitter's scarlet wash along the edge. Build the silhouette
// in eye space so the glow does not wink out when a blade goes edge-on.
function bladeLight() {
  const g = new T.PlaneGeometry(1, 1, 1, 1)
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    vertexShader: `
     varying vec2 tex;
     void main(){
       tex=uv;
       vec3 pos=(modelViewMatrix*vec4(0.,.622+position.y*1.128,0.,1.)).xyz;
       vec3 axis=mat3(modelViewMatrix)*vec3(0.,1.,0.);
       vec3 side=cross(pos,axis);
       pos+=side/max(.001,length(side))*length(axis)*.306*position.x;
       gl_Position=projectionMatrix*vec4(pos,1.);
     }`,
    fragmentShader: `
     varying vec2 tex;
     void main(){
       float fade=smoothstep(0.,.09,tex.y)*(1.-smoothstep(.79,1.,tex.y));
       float edge=1.-abs(2.*tex.x-1.);
       gl_FragColor=vec4(1.,.11,.047,fade*edge*edge*edge*.84);
     }`,
  })
  mat.forceSinglePass = true
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.622, 0), 0.65)
  const light = new T.Mesh(g, mat)
  light.name = 'Scarlet blade corona'
  return light
}

// Vex's concept daggers lengthened to a hand-and-a-half sword. Both hands
// use the same local origin, +Y cutting axis and symmetric contact point.
export function vexSword(parts) {
  const root = new T.Group(),
    { put, block, tube, finish } = parts()
  const steel = 0x434850,
    graphite = 0x181b21,
    rim = 0x787975,
    ivory = 0xe2cfac,
    copper = 0xbd5226
  const ring = (y, r, h, color, lit = 0) => tube(0, y, 0, r, h, r, color, lit)
  ring(-0.026, 0.028, 0.269, graphite)
  for (let i = 0; i < 9; i++) {
    tube(0, -0.136 + i * 0.027, 0, 0.031, 0.018, 0.031, steel, 0, 0.14 * (i % 2 ? -1 : 1))
  }
  ring(-0.156, 0.035, 0.023, copper)
  ring(-0.174, 0.038, 0.016, steel)
  ring(-0.19, 0.03, 0.016, graphite)
  ring(-0.2, 0.018, 0.005, vexLaser, 1)
  ring(0.092, 0.035, 0.028, copper)
  ring(0.114, 0.053, 0.025, graphite)
  ring(0.128, 0.047, 0.01, ivory)
  // A pair of swept ceramic quillons and a dark emitter collar.
  for (const s of [-1, 1]) {
    block(0, 0.108, s * 0.075, 0.035, 0.045, 0.108, steel, 0, -0.36 * s)
    block(0, 0.119, s * 0.079, 0.038, 0.024, 0.108, ivory, 0, -0.36 * s)
    block(0, 0.128, s * 0.119, 0.041, 0.041, 0.017, copper, 0, -0.36 * s)
    block(0, 0.14, s * 0.042, 0.037, 0.053, 0.021, graphite, 0, -0.18 * s)
    block(s * 0.04, 0.137, 0, 0.013, 0.037, 0.036, copper)
    block(s * 0.048, 0.139, 0, 0.004, 0.019, 0.021, vexLaser, 1)
  }
  ring(0.148, 0.038, 0.033, steel)
  ring(0.167, 0.04, 0.009, vexLaser, 1)
  ring(0.176, 0.038, 0.011, graphite)
  function edge(depth, color, shape) {
    const contour = new T.Shape(shape.map(([h, r]) => new T.Vector2(-r, h)))
    const profile = new T.ExtrudeGeometry(contour, { depth, bevelEnabled: false })
    profile.translate(0, 0, -depth / 2)
    put(profile, 0, 0, 0, 1, 1, 1, color, 1, 0, Math.PI / 2)
    profile.dispose()
  }
  edge(0.019, 0xff2118, [
    [0.18, -0.034],
    [0.754, -0.037],
    [0.963, -0.026],
    [1.12, 0],
    [0.963, 0.026],
    [0.754, 0.037],
    [0.18, 0.034],
  ])
  edge(0.021, 0xff8574, [
    [0.18, -0.027],
    [0.766, -0.027],
    [0.968, -0.018],
    [1.096, 0],
    [0.968, 0.018],
    [0.766, 0.027],
    [0.18, 0.027],
  ])
  edge(0.023, 0xfff7db, [
    [0.18, -0.018],
    [0.752, -0.019],
    [0.97, -0.011],
    [1.082, 0],
    [0.97, 0.011],
    [0.752, 0.019],
    [0.18, 0.018],
  ])
  finish(root)
  root.children[1].add(bladeLight())
  return root
}
