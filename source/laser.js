import * as T from 'three'

// The 0.43 s muzzle charge is the cue to dodge. A pulse travels 12 m
// in 0.36 s in the opening wave and 0.24 s by wave five.
export const pulseSpeed = (wave) => 29 + 4 * wave
export const pulseLength = 2

// Keep the thin red tracking cue separate from the instant of firing.
// Bake the white core, crimson bloom and narrow streak into one sprite
// so a whole volley costs the same number of draws as a plain glow.
let flashMap
function muzzleTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.translate(128, 64)
  function glow(rx, ry, stops) {
    ctx.save()
    ctx.scale(rx, ry)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    for (const [r, color] of stops) g.addColorStop(r, color)
    ctx.fillStyle = g
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  glow(64, 64, [
    [0, '#ff5427'],
    [0.27, '#ff1e25cf'],
    [0.62, '#ff112c40'],
    [1, '#ff112c00'],
  ])
  glow(128, 10, [
    [0, '#fffcef'],
    [0.27, '#ff9071f0'],
    [0.62, '#ff3543a0'],
    [1, '#ff354300'],
  ])
  glow(22, 20, [
    [0, '#ffffff'],
    [0.35, '#fffce9'],
    [0.68, '#ffb959d0'],
    [1, '#ff672000'],
  ])
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}
export function muzzleFlash(origin) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: (flashMap ??= muzzleTexture()),
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      fog: false,
    }),
  )
  sprite.position.copy(origin)
  sprite.scale.set(1.46, 0.73, 1)
  return sprite
}

// The mesh origin is the actual collision point. Local -Z runs back along
// the path already travelled. Only the narrow ribbon behind the tip emits.
const geometry = new T.PlaneGeometry()
const viewport = new T.Vector4()
const material = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  toneMapped: false,
  uniforms: { viewport: { value: viewport }, tint: { value: new T.Vector3(1, 0.009, 0.027) } },
  vertexShader: `
   uniform vec4 viewport;
   varying vec2 tailPx,tipPx;
   varying vec2 radius;
   varying float lengthM;
   void main(){
     vec3 tip=modelViewMatrix[3].xyz;
     vec3 tail=tip-modelViewMatrix[2].xyz;
     lengthM=length(tip-tail);
     // Clip a near miss before expanding to screen space so the trail
     // cannot mirror across the screen when the tip passes the camera.
     const float eye=-.085;
     if(tip.z>eye && tail.z>eye){gl_Position=vec4(0.,0.,2.,1.);return;}
     if(tip.z>eye)tip=mix(tip,tail,(eye-tip.z)/(tail.z-tip.z));
     if(tail.z>eye)tail=mix(tail,tip,(eye-tail.z)/(tip.z-tail.z));
     vec4 a=projectionMatrix*vec4(tail,1.);
     vec4 b=projectionMatrix*vec4(tip,1.);
     tailPx=viewport.xy+(.5+.5*a.xy/a.w)*viewport.zw;
     tipPx=viewport.xy+(.5+.5*b.xy/b.w)*viewport.zw;
     vec2 axis=tipPx-tailPx;
     axis=length(axis)>.001?normalize(axis):vec2(1.,0.);
     vec2 side=vec2(-axis.y,axis.x);
     float density=clamp(viewport.w/900.,.8,2.25);
     radius=clamp(.012*projectionMatrix[1][1]*viewport.w*.5/vec2(a.w,b.w),
                  vec2(.99*density),vec2(2.08*density));
     vec2 offset=axis*(uv.x*2.-1.)*3.5*density+
        side*(uv.y*2.-1.)*mix(radius.x,radius.y,uv.x)*8.;
     gl_Position=mix(a,b,uv.x);
     gl_Position.xy+=offset*2./viewport.zw*gl_Position.w;
   }`,
  fragmentShader: `
   uniform vec3 tint;
   varying vec2 tailPx,tipPx;
   varying vec2 radius;
   varying float lengthM;
   void main(){
     vec2 axis=tipPx-tailPx;
     vec2 px=gl_FragCoord.xy-tailPx;
     float span=dot(axis,axis);
     float u=span<.01?1.:clamp(dot(px,axis)/span,0.,1.);
     float r=mix(radius.x,radius.y,u);
     float d=length(px-u*axis);
     // A thin white filament inside a coloured edge. The glow is confined
     // to the same line, even when the shot is coming almost head-on.
     float charge=smoothstep(0.,.23,u);
     float fade=smoothstep(.1,1.5,lengthM)*smoothstep(2.,10.,sqrt(span));
     float gain=mix(1.,.12+.88*charge,fade);
     float w=r*mix(1.,.58+.42*charge,fade);
     float core=1.-smoothstep(w-.58,w+.58,d);
     float rim=1.-smoothstep(1.95*w-.7,1.95*w+.7,d);
     float haze=.61*exp(-.125*d*d/(w*w));
     vec3 color=mix(tint,vec3(1.,.89,.72),core*gain);
     gl_FragColor=vec4(color,clamp((rim+(1.-rim)*haze)*gain,0.,1.));
     #include <colorspace_fragment>
   }`,
})
// Keep the incoming laser's material. Restart the trail at the blade
// so the old tail doesn't swing through the player on reflection.
export function turnPulse(mesh, target) {
  mesh.lookAt(target)
  mesh.scale.z = 0
}
// Vex's hotter coral edges match her blades. The two shared materials
// use the same viewport and keep their tint through a reflection.
const coral = material.clone()
coral.uniforms.viewport.value = viewport
coral.uniforms.tint.value.set(1, 0.067, 0.022)
export function laser(origin, target, vex = false) {
  const mesh = new T.Mesh(geometry, vex ? coral : material)
  mesh.position.copy(origin)
  turnPulse(mesh, target)
  mesh.frustumCulled = false
  mesh.onBeforeRender = (renderer) => renderer.getCurrentViewport(viewport)
  return mesh
}
