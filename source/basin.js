import { source, pool, plunge, channel, seaLevel } from './spring.js'
import { ground, naturalGround, X, Z, waterAt, westLimit } from './ground.js'
import * as T from 'three'
import { mineral, atelier, v, tau, randomStream } from './masonry.js'
const { max, min, sin, cos, floor, PI } = Math
export function sky(scene) {
  const dome = new T.Mesh(
    new T.SphereGeometry(365, 36, 22),
    new T.ShaderMaterial({
      uniforms: { noiseTex: { value: mineral() } },
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      fragmentShader: `
  varying vec3 D;
  uniform sampler2D noiseTex;
  float field(vec2 p){return texture2D(noiseTex,p).r;}
  float cloud(vec2 p){return .52*field(p)+.28*field(p*2.06)+.14*field(p*4.2)+.06*field(p*8.4);}
  void main(){
    vec3 dir=normalize(D),sun=normalize(vec3(-.47,.335,-1.));
    float h=max(0.,dir.y),dist=length(dir-sun);
    float warm=pow(max(0.,1.-dist*.54),4.);
    vec3 col=mix(vec3(.905,.899,.785),vec3(.366,.685,.822),smoothstep(-.055,.42,h));
    col=mix(col,vec3(.102,.307,.544),smoothstep(.255,.92,h));
    vec3 center=normalize(vec3(.122,.377,-1.)),q=dir-center;
    float planet=.146,rr=length(q)/planet;
    if(rr<1.){
      vec3 loc=(q/planet)+center*sqrt(1.-rr*rr);
      float k=.5+.5*dot(normalize(vec3(-.91,.6,-.38)),loc);
      float bands=field(vec2(loc.x*.28,(loc.y-.22*loc.x)*1.45))*.4+.69;
      col=mix(col,vec3(.85,.97,1.)*bands,.97*smoothstep(.18,.88,k))+.11*pow(rr,5.)*k;
    }
    vec2 uv=dir.xz*.091/(h+.075);
    float n=cloud(uv),o=cloud(uv+.018);
    float bank=smoothstep(.466,.639,n)*smoothstep(.018,.19,h);
    vec3 clouds=mix(vec3(.65,.754,.811),vec3(1.,.987,.878),smoothstep(-.035,.076,n-o+.03));
    col=mix(col,clouds,bank*.92);
    col+=vec3(.63,.31,.088)*warm+vec3(.61,.39,.24)*exp(-dist*18.);
    col=mix(col,vec3(1.,1.,.962),1.-smoothstep(.039,.043,dist));
    gl_FragColor=vec4(col,1.);
  }`,
    }),
  )
  dome.frustumCulled = false
  dome.renderOrder = 8
  scene.add(dome)
}
export function valley(scene, plants) {
  const { block, face, shell, flush, color, random: r } = atelier(scene, 447)
  const time = { value: 0 }
  const water = seaLevel
  // Several independent, deeply folded ridges. The near one starts at the
  // playable triangulation, so the mountain continues beyond the overlooks.
  const { abs } = Math
  for (let tier = 0; tier < 3; tier++) {
    const ring = [],
      n = 2 * (2 * X + 2 * Z)
    for (let i = 0; i < n; i++) {
      let x,
        z,
        j = i
      if (j < 2 * X) {
        x = j - X
        z = -Z
      } else if ((j -= 2 * X) < 2 * Z) {
        x = X
        z = j - Z
      } else if ((j -= 2 * Z) < 2 * X) {
        x = X - j
        z = Z
      } else {
        z = Z - (j - 2 * X)
        x = -westLimit(z)
      }
      const a = Math.atan2(z, x),
        ar = a + tier * 1.83
      const ocean = 1 - T.MathUtils.smoothstep(sin(a), 0.38, 0.95)
      const north = 1 - T.MathUtils.smoothstep(sin(a), -0.94, 0.14)
      const teeth =
        0.53 +
        0.2 * cos(ar * 9) +
        0.125 * sin(ar * 23) +
        0.091 * cos(ar * 39) +
        0.06 * sin(102 * ar) +
        r() * 0.043
      const high = ground(x, z)
      const crest = (25 + 32 * tier + 32 * north) * teeth * ocean
      const start = tier ? Math.max(-12, 0.42 * high - 14) : high - 0.04
      const row = []
      const outer = 165 + tier * 64 + 9 * sin(6 * a) + 7 * cos(11 * ar) + r() * 2
      for (let k = 0; k <= 7; k++) {
        const u = k / 7,
          d = Math.hypot(x, z),
          radius = (1 - u) * (d + 36 * tier) + u * Math.max(outer, d + 18)
        let alt =
          start +
          u * (high * 0.6 + crest - start) -
          u * (1 - ocean) * 18 +
          sin(u * PI) * (sin(ar * 23 + u * 2) * 6 + r() * 3)
        // Keep the foreground sea channel fully open below the west headland.
        if (!tier && ((x <= -X && high <= water) || z > 52))
          alt = Math.min(alt, water - 0.72 - u * 4)
        row.push(v(cos(a) * radius, alt, sin(a) * radius))
      }
      ring.push(row)
    }
    for (let i = 0; i < n; i++) {
      const a = ring[i],
        b = ring[(i + 1) % n]
      for (let k = 0; k < 7; k++) {
        const snow = a[k + 1].y > 64 + sin(i * 0.085) * 5 + sin(i * 0.2) * 2 + r() * 7
        const tint = snow
          ? 0xe1e3da
          : a[k].y < 29 && tier === 0
            ? 0x646248
            : [0x907259, 0x976e51, 0x8f8982][tier]
        const base = color(tint, 0.8 + r() * 0.22)
        const dir = v(-a[k].x, 30, -a[k].z)
        face([a[k], a[k + 1], b[k + 1]], base, 0, null, dir)
        face([b[k + 1], b[k], a[k]], base, 0, null, dir)
      }
    }
    flush('Sawtooth summits', false, false)
  }
  const raw = new Uint8Array((2 * X + 1) * (2 * Z + 1))
  for (let i = 0; i < raw.length; i++)
    raw[i] = Math.round(
      255 *
        T.MathUtils.clamp(
          (water - ground((i % (2 * X + 1)) - X, floor(i / (2 * X + 1)) - Z)) / 0.35,
          0,
          1,
        ),
    )
  const bathy = new T.DataTexture(raw, 2 * X + 1, 2 * Z + 1, T.RedFormat)
  bathy.magFilter = bathy.minFilter = T.LinearFilter
  bathy.needsUpdate = true
  const sea = new T.Mesh(
    new T.PlaneGeometry(850, 850),
    new T.ShaderMaterial({
      uniforms: { depths: { value: bathy }, time, rock: { value: mineral() } },
      vertexShader: `varying vec3 P; void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
      fragmentShader: `uniform sampler2D depths;varying vec3 P; uniform sampler2D rock;uniform float time;
     void main(){
       vec3 eye=cameraPosition-P;
       float d=length(eye),a=normalize(eye).y;
       vec2 uv=P.xz*.034;
       float n=texture2D(rock,uv+vec2(.005*time,-.011*time)).r;
       float m=texture2D(rock,uv*vec2(.75,3.5)+vec2(-.012*time,.023*time)).r;
       float shine=pow(max(0.,dot(normalize(eye),normalize(vec3(.45,.25,1.)))),12.);
       vec3 col=mix(vec3(.051,.49,.49),vec3(.41,.77,.761),smoothstep(.21,.88,n*.4+m*.6));
       col=mix(col,vec3(.58,.81,.85),pow(1.-a,3.));
       col+=vec3(.77,.57,.35)*shine*(.16+smoothstep(.59,.83,m));
       vec2 st=P.xz/vec2(225.,253.)+.5;
       float depth=texture2D(depths,st).r;
       float edge=1.-smoothstep(.488,.505,max(abs(st.x-.5),abs(st.y-.5)));
       float foam=smoothstep(.38,.72,n*.43+m*.57+.19*sin(depth*9.+n*7.-time*2.))*(1.-smoothstep(.05,.94,depth));
       col=mix(col,mix(vec3(.71,.81,.65),vec3(.10,.68,.68),.31+.51*depth+.31*(m-.5)),edge*.66);
       col=mix(col,vec3(.94,1.,.97),foam*edge*.92);
       col=mix(col,vec3(.12,.37,.48),smoothstep(61.,121.,P.z)*.88);
       col=mix(col,vec3(.87,.875,.803),smoothstep(54.,288.,d));
       gl_FragColor=vec4(col,1.);
     }`,
    }),
  )
  sea.rotation.x = -PI / 2
  sea.position.y = water
  sea.name = 'Harbor'
  scene.add(sea)
  // The sheet of water shares the land's triangle diagonals. Include the
  // dry corners around each wet vertex so the banks clip its perimeter.
  const verts = [],
    st = [],
    wet = [],
    faces = [],
    lookup = new Map()
  function vertex(x, z) {
    const k = x + z * 256
    if (lookup.has(k)) return lookup.get(k)
    const h = waterAt(x, z),
      p = channel(x, z),
      id = wet.length
    const mouth = T.MathUtils.smoothstep(z, -21, -13)
    const across = p ? T.MathUtils.lerp(p.across, x + 66, mouth) : x + 66
    const along = p ? T.MathUtils.lerp(p.along, 173 + z, mouth) : 173 + z
    verts.push(x, h, z)
    wet.push(h - ground(x, z))
    st.push(across, along)
    lookup.set(k, id)
    return id
  }
  for (let z = source.south + 1; z < 0; z++)
    for (let x = -76; x < 26; x++) {
      const h = waterAt(x, z)
      if (h <= water) continue
      const a = vertex(x, z),
        b = vertex(x + 1, z),
        c = vertex(x, z + 1),
        d = vertex(x + 1, z + 1)
      if (max(wet[a], wet[b], wet[c]) > 0) faces.push(a, c, b)
      if (max(wet[b], wet[c], wet[d]) > 0) faces.push(b, c, d)
    }
  const riverGeo = new T.BufferGeometry()
  riverGeo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  riverGeo.setAttribute('uv', new T.Float32BufferAttribute(st, 2))
  riverGeo.setAttribute('depth', new T.Float32BufferAttribute(wet, 1))
  riverGeo.setIndex(faces)
  riverGeo.computeVertexNormals()
  const riverMat = new T.MeshLambertMaterial({ map: mineral(), color: 0xffffff })
  riverMat.onBeforeCompile = (s) => {
    s.uniforms.current = time
    s.vertexShader =
      'attribute float depth; varying float column; varying vec3 riverP;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ncolumn=depth; riverP=position;',
      )
    s.fragmentShader =
      'uniform float current; varying float column; varying vec3 riverP;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
    vec2 q=vMapUv;
    vec3 eye=normalize(cameraPosition-riverP);
    float t=current;
    float a=texture2D(map,riverP.xz*.099+vec2(.012,-.025)*t).r;
    float b=texture2D(map,q*vec2(.28,.117)-vec2(.02,.164)*t+.21*a).b;
    float c=texture2D(map,q*vec2(.73,.31)+vec2(.075,-.42)*t+.26*b).r;
    float depthK=smoothstep(-.04,.49,column+.09*(b-.5));
    float skim=1.-smoothstep(.025,.145,column+.082*(a-.45));
    float threads=texture2D(map,vec2(q.x*.98+.24*a, q.y*.176-.28*t)).g;
    float ripple=smoothstep(.594,.813,.35*b+.40*c+.25*threads);
    float glint=pow(1.-clamp(eye.y,0.,1.),3.);
    vec3 bed=mix(vec3(.26,.56,.422),vec3(.008,.272,.272),depthK);
    vec3 riverCol=mix(bed,vec3(.058,.506,.465),.17+.56*b+.38*(a-.55));
    riverCol*=.83+.31*c+.16*(threads-.44);
    riverCol=mix(riverCol,vec3(.353,.686,.753),glint*.51);
    float froth=skim*smoothstep(.35,.73,.4*a+.26*b+.34*c+.09*sin(column*46.+7.*a-3.*t));
    diffuseColor.rgb=mix(riverCol,vec3(.85,.987,.967),clamp(froth+.66*ripple,0.,1.));
 `,
      )
  }
  const river = new T.Mesh(riverGeo, riverMat)
  river.name = 'Gorge river'
  river.receiveShadow = true
  scene.add(river)

  // A shallow spring at the lip of the cliff, above the gorge.
  {
    const s = source
    const width = s.east - s.west,
      depth = s.south - s.north
    const pixels = new Uint8Array(raw.length)
    for (let z = s.north; z <= s.south + 1; z++)
      for (let x = s.west - 1; x <= s.east + 1; x++) {
        pixels[(z + Z) * (2 * X + 1) + x + X] = Math.round(
          255 * T.MathUtils.clamp((s.y - ground(x, z)) / 0.35, 0, 1),
        )
      }
    const relief = new T.DataTexture(pixels, 2 * X + 1, 2 * Z + 1, T.RedFormat)
    relief.magFilter = relief.minFilter = T.LinearFilter
    relief.needsUpdate = true
    const m = sea.material.clone()
    m.uniforms = { depths: { value: relief }, time, rock: sea.material.uniforms.rock }
    const pond = new T.Mesh(new T.PlaneGeometry(width, depth), m)
    pond.rotation.x = -PI / 2
    pond.position.set(s.west + width * 0.5, s.y, s.north + depth * 0.5)
    pond.name = 'Headwater spring'
    scene.add(pond)
  }

  function bluff(x, z, w, d, h, { green = true, shape = 1, n = 12, emit = true } = {}) {
    const hue = r() < 0.5 ? 0xa48465 : 0x896c55
    const slope = r() * 0.28 - 0.14,
      tilt = r() * 0.34 - 0.17
    const ring = Array.from({ length: n }, (_, i) => {
      const a = ((i + r() * 0.44) * tau) / n
      return [cos(a) * (0.83 + 0.26 * r()), sin(a) * (0.82 + 0.28 * r())]
    })
    const rings = []
    const levels = [
      [-11, 1.53],
      [water - 0.21, 1.19],
      [h - (h + 5.44) * 0.52, 1.01],
      [h - min(1.58, (h + 5.5) * 0.189), 0.92],
      [h, 0.81],
    ]
    for (const [y, k] of levels)
      rings.push(
        ring.map(([a, b]) =>
          v(
            x + (a * k + shape * (r() - 0.5) * 0.163) * w + (y - h) * slope,
            y - (y === h ? 0.26 : 0.83) * r() + (a + 0.5 * b) * min(w, d) * 0.105,
            z + (b * k + shape * (r() - 0.5) * 0.17) * d + (y - h) * tilt,
          ),
        ),
      )
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        rock = color(hue, 0.82 + r() * 0.41),
        grass = green ? r() : 0
      if (!emit) continue
      for (let s = 0; s < 4; s++) {
        const a = rings[s],
          b = rings[s + 1]
        const c = green && s === 3 ? rock.clone().lerp(new T.Color(0x506341), grass) : rock
        const dark = s === 0 ? 0.42 : s === 1 ? 0.66 : s === 2 ? 0.83 : 0.98
        face([a[i], b[i], b[j]], c, 0, [dark * 0.8, dark, dark])
        face([a[i], b[j], a[j]], c, 0, [dark * 0.8, dark, dark * 0.81])
      }
      face([rings[4][j], rings[4][i], v(x, h + 0.12, z)], green ? 0x577047 : 0x898477)
    }
  }
  // Vertical ridges and scattered outcrops under the upper shelves.
  const forest = randomStream(8048)
  function crag(x, z, w, d, h, emit) {
    bluff(x, z, w, d, h, { emit })
    for (let j = 0; j < 19; j++) {
      const ang = (j * tau) / 19,
        rad = 0.91 + r() * 0.16,
        size = 0.12 + 0.21 * r()
      const y = h - (h + 5) * r() * 0.796
      const xx = x + cos(ang) * rad * w,
        zz = z + sin(ang) * rad * d,
        leafy = r() < 0.67
      bluff(xx, zz, size * w, d * size * 0.86, y, { green: leafy, n: 7, emit })
      if (leafy && h > 5 && y > 0 && forest() < 0.63 && Math.hypot(xx, zz) > 40)
        plants.copse(xx, y, zz, 2.5 + forest() * 3.1, emit)
    }
  }
  // Beyond the coast lie stacks, wooded headlands and distant islets.
  for (let i = -5; i <= 5; i++) {
    const x = 42 * i,
      z = 213 + r() * 39,
      w = 10 + r() * 14
    const y = 5 + Math.abs(i) * 4 + 15 * r()
    // Leave the middle of the harbor open. Still sample that slot so the
    // seeded rock and tree layouts on either side stay exactly in place.
    const emit = i !== 0
    crag(x, z, w, 15, y, emit)
    for (let k = 0; k < 10; k++)
      plants.copse(x + (r() - 0.5) * w, y - 0.68, z + (r() - 0.5) * 12, 4 + 4 * r(), emit)
    for (let k = 0; k < (Math.abs(i) < 2 ? 0 : 6); k++)
      bluff(
        x + (r() - 0.5) * 51,
        z - 23 - r() * 14,
        2 + 5 * r(),
        2 + r() * 7,
        water + 1 + 8 * r(),
        { n: 8 },
      )
    flush('Offshore stacks', false, false)
  }
  for (let i = -7; i <= 7; i++) {
    for (const side of [-1, 1]) {
      const z = i * 18 + r() * 6,
        x = side * ((side < 0 && z < 18 ? 166 : 144) + r() * 5)
      // The new western ridge is on the mainland. The offshore stacks
      // behind it still rise from the old sea bed.
      const bed = side < 0 && z > -54 && z < -23 ? naturalGround : ground
      const h = bed(X * side, z) + 7 + r() * 14
      bluff(x, z, 13, 16, h)
      for (let k = 0; k < 9; k++) {
        const xx = x + side * (r() - 0.5) * 12,
          zz = z + (r() - 0.5) * 10
        plants.copse(xx, h - 0.96, zz, 4 + r() * 7)
      }
    }
    if (i % 3 === 0) flush('Headlands', false, false)
  }
  flush('Headlands', false, false)
  // The two falls use the same ballistic arc. Thin, uneven strands
  // accelerate over a continuous sheet and diverge into foam on impact.
  const uniforms = { time, rock: { value: mineral() } }
  const sheet = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: `varying vec2 st;varying float phase;
    void main(){st=uv;phase=position.y*.09;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;varying float phase;uniform sampler2D rock;uniform float time;
    void main(){
      float t=st.y;
      vec2 q=vec2(st.x*1.15,t*.32-time*.261);
      float coarse=texture2D(rock,q*vec2(.38,1.27)).r;
      float grain=texture2D(rock,q*vec2(2.35,.39)+vec2(.12*coarse,-.067*time)).b;
      float w=coarse*.48+grain*.52;
      float ragged=min(st.x,1.-st.x)-.071*(.36+1.2*t)*(coarse-.43);
      float threads=smoothstep(.19,.49,grain*.51+.49*coarse);
      float fork=smoothstep(.018,.064,abs(st.x-.695+.023*coarse));
      float side=smoothstep(.0,.085,ragged)*mix(1.,mix(.31,.83,threads)+.32*fork,smoothstep(.07,.32,t));
      float streak=smoothstep(.25,.71,w+.04*sin(phase));
      vec3 c=mix(vec3(.086,.587,.636),vec3(.932,1.,.984),clamp(.12+.57*streak+.22*t+.26*grain,0.,1.));
      gl_FragColor=vec4(c,side*mix(.97,.48+.51*streak,smoothstep(.04,.5,t)));
    }`,
  })
  const surf = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    side: T.DoubleSide,
    forceSinglePass: true,
    depthWrite: false,
    vertexShader: `varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform float time;uniform sampler2D rock;
     void main(){
       vec2 p=(st-.5)*2.;
       float r=length(p);
       float a=texture2D(rock,p*.47+.14*sin(p.yx*2.6)+vec2(-.08,.13)*time).b;
       float b=texture2D(rock,p*.79-vec2(.053,.16)*time).r;
       float ripple=sin(23.*r-6.5*time+4.2*a);
       float l=r+.36*(a-.52)+.24*(b-.55);
       float wash=1.-smoothstep(.23,.99,l);
       float froth=smoothstep(.33,.71,.58*a+.42*b+.13*ripple+.51*wash);
       gl_FragColor=vec4(mix(vec3(.34,.83,.82),vec3(.973,1.,.974),froth),wash*(.37+.6*froth));
     }`,
  })
  const spray = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st; uniform float time; uniform sampler2D rock;
   void main(){
     float f=texture2D(rock,st*vec2(.72,.31)-time*vec2(.034,.13)).r;
     float w=texture2D(rock,st*vec2(1.6,.54)+time*vec2(.077,-.21)).r;
     float a=1.-smoothstep(.18,.98,length((st-.5)*2.));
     gl_FragColor=vec4(.88,.98,.99,a*(.29+.68*smoothstep(.3,.7,w*.42+f*.58)));
   }`,
  })
  const ribbons = [],
    uv = [],
    indices = []
  function falls(x, z, from, to, width, ang, throwDistance) {
    const u = cos(ang),
      w = sin(ang),
      drop = from - to
    for (const [offset, breadth, reach] of [
      [0, 1, 1],
      [-0.37, 0.231, 1.103],
      [0.136, 0.42, 1.064],
      [0.398, 0.22, 0.916],
    ]) {
      const base = ribbons.length / 3
      for (let j = 0; j <= 20; j++) {
        const t = j / 20
        for (let i = 0; i <= 32; i++) {
          const f = i / 32
          const cross = width * (offset + (f - 0.5) * breadth) * (1 + 0.18 * t * t)
          const jet = drop > 25 ? 1 + 0.043 * sin(cross * 2.23) + 0.088 * cos(cross * 1.63) : 1
          const along =
            -0.1 +
            t *
              (0.1 +
                reach * throwDistance * jet +
                0.182 * sin(cross * 3.74) +
                0.21 * cos(cross * 1.47) +
                0.064 * sin(cross * 5.6))
          const y = from + 0.024 - (drop + 0.58) * t * t
          ribbons.push(x + cross * u + along * w, y, z + along * u - cross * w)
          uv.push(f, t)
          if (i > 0 && j > 0) {
            const k = base + 33 * j + i
            indices.push(k - 34, k - 1, k, k - 34, k, k - 33)
          }
        }
      }
    }
    // Broken wavelets sweep over the lip into the accelerating curtain.
    const crest = new T.Mesh(new T.PlaneGeometry(width * 1.03, 1.52), surf)
    crest.rotation.set(-PI / 2, ang, 0, 'YXZ')
    crest.position.set(x - 0.22 * w, from + 0.029, z - 0.22 * u)
    crest.name = 'Spill line'
    scene.add(crest)
    const impact = throwDistance * 0.974
    const foam = new T.Mesh(new T.PlaneGeometry(1.58 * width, 0.62 * width), surf)
    foam.rotation.set(-PI / 2, ang, 0, 'YXZ')
    foam.position.set(x + w * impact, to + 0.032, z + u * impact)
    foam.name = 'Whitewater'
    foam.renderOrder = 2
    scene.add(foam)
    for (const side of [-1, 1]) {
      const d = impact + 0.52
      const mist = new T.Mesh(new T.PlaneGeometry(width * 1.14, width * 0.46), spray)
      mist.position.set(
        x + w * d + side * u * width * 0.18,
        to + 0.41,
        z + u * d - side * w * width * 0.18,
      )
      mist.rotation.set(-0.22, ang + 0.23 * side, 0, 'YXZ')
      mist.renderOrder = 3
      scene.add(mist)
    }
  }
  falls(plunge.x, source.south, source.y, plunge.y, 12.06, 0, 6.02)
  falls(-66, pool.south, pool.y, water, 7.48, 0, 3.03)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(ribbons, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  const curtain = new T.Mesh(geo, sheet)
  curtain.name = 'Twin cascades'
  curtain.renderOrder = 1
  scene.add(curtain)
  return (t) => {
    time.value = t
  }
}
