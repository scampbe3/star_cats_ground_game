import * as T from 'three'
import {field,weatherGLSL,matte,swatch,dock} from './finishes.js'

// +X leads to the launch door, +Z runs across the four lanes.
// All offsets, including the corner bevels, are measured perpendicular to an edge.
function octagon(x,z,hx,hz,cut,out=0){
 const a=hx+out,b=hz+out,k=cut+(2-Math.SQRT2)*out
 return [[x+a,z-b+k],[x+a,z+b-k],[x+a-k,z+b],[x-a+k,z+b],
         [x-a,z+b-k],[x-a,z-b+k],[x-a+k,z-b],[x+a-k,z-b]]
}
const pathPoints=points=>points.map(([x,z])=>new T.Vector2(x,-z))

// A tiled deck with real openings. The gold inlays are measured in deck space,
// so the bays, apertures and paired line markers use the same projection.
function deckMaterial({lanes,halfPitch,near,footX,spacing,pitX,a,b,cut,rim,back}){
 return new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{
   field:{value:field},deckTint:{value:swatch(matte.mantle)},gold:{value:swatch(matte.bronze)},
   row:{value:new T.Vector2(lanes[2],lanes[3])},
   pitch:{value:halfPitch},first:{value:near},foot:{value:footX},interval:{value:spacing},
   lift:{value:new T.Vector4(pitX,a,b,cut)},collar:{value:rim},
   gate:{value:back}
  },
  vertexShader:`
   varying vec2 deck;
   void main(){
    vec4 world=modelMatrix*vec4(position,1.);
    deck=world.xz;
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,
  fragmentShader:`
   ${weatherGLSL}
   uniform vec3 deckTint,gold;
   varying vec2 deck;
   uniform vec2 row;
   uniform float pitch, first, foot, interval, collar, gate;
   uniform vec4 lift;
   float hash(vec2 p){
     vec3 t=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
     t+=dot(t,t.yzx+33.33);
     return fract((t.x+t.y)*t.z);
   }
   float grain(vec2 p){
     vec2 id=floor(p),q=fract(p);
     q=q*q*(3.-2.*q);
     return mix(mix(hash(id),hash(id+vec2(1,0)),q.x),
                mix(hash(id+vec2(0,1)),hash(id+1.),q.x),q.y)-.5;
   }
   float spot(vec2 offset, vec2 radius){
     vec2 q=offset/radius;
     return exp(-dot(q,q));
   }
   float stroke(float d,float r,float aa){
     float filterRadius=max(r,aa);
     return min(1.,r/aa)*(1.-smoothstep(filterRadius-aa,filterRadius+aa,d));
   }
   void main(){
    vec2 p=deck;
    float x=p.x, z=abs(p.y);
    vec2 aa=max(vec2(.0005),fwidth(p)*.54);
    float lateral=z<row.x+pitch ? z-row.x : z-row.y;
    float d=abs(abs(lateral)-pitch);
    vec2 rel=vec2(x-lift.x,lateral);
    vec2 ap=abs(rel)-lift.yz;
    float lip=max(max(ap.x,ap.y),(ap.x+ap.y+lift.w)*.70710678)-collar;
    float station=abs(mod(x-first+interval*.5,interval)-interval*.5);
    float tick=x<first-3. ? abs(abs(x-lift.x)-lift.y) : station;
    // A nearly matte, slightly mottled violet-black alloy, panel seams and arc wear.
    vec2 pitchXY=vec2(interval*.25,pitch*.5);
    vec2 uv=(p-vec2(foot,0.))/pitchXY;
    vec2 q=(fract(uv+.5)-.5)*pitchXY;
    float mottling=grain(p*.36)*4.+patina(weather(p))*26.;
    float tile=hash(floor(uv))-.5;
    float v=mottling+tile*4.1;
    vec3 c=deckTint*vec3(.63,.59,.648)+vec3(v,v*.94,v);
    c+=vec3(3.,3.,3.5)*sin((x-45.)*.173);
    c+=vec3(2.,2.,3.)*exp(-abs(z)*.19);
    vec2 jointWidth=vec2(.022,.017);
    vec2 seam=max(vec2(0.),min(abs(q)+aa,jointWidth)-max(abs(q)-aa,-jointWidth))/(2.*aa);
    c-=vec3(22.,19.,22.)*max(seam.x,seam.y);
    c+=vec3(7.,6.,5.)*max(stroke(abs(q.x-.048),.014,aa.x),stroke(abs(q.y+.042),.012,aa.y));
    c+=vec3(16.,6.,.8)*spot(vec2(x-first+2.,lateral),vec2(4.,3.5));
    c*=1.-.70*exp(-max(0.,lip)*1.96);
    c+=vec3(80.,34.,9.)*spot(vec2(ap.x-.45,lateral),vec2(2.45,1.25));
    c+=vec3(39.,15.,4.)*spot(vec2(abs(rel.x)-4.,ap.y-.3),vec2(2.1,.96));
    c+=vec3(18.,7.,3.)*spot(vec2(ap.x,abs(lateral)-2.),vec2(2.8,1.4));
    // The continuous narrow runners are inset between a pair of dark grooves.
    float bevel=max(.033,aa.y*1.7);
    c+=vec3(23.,10.,5.)*exp(-d*3.3);
    c=mix(c,vec3(13.,9.,17.),stroke(d,.285,bevel));
    vec3 gild=gold*.76+mottling*2.+vec3(24.,16.,12.)*sin(.75*x+z*.06);
    c=mix(c,gild,stroke(d,.21,bevel));
    c=mix(c,gold*1.09,stroke(abs(d-.171),.019,bevel));
    c=mix(c,vec3(72.,45.,37.),stroke(d,.135,bevel));
    c+=vec3(92.,48.,13.)*spot(vec2(tick,d),vec2(1.03,.45));
    c+=vec3(154.,121.,69.)*stroke(tick,.57,aa.x)*stroke(abs(d-.072),.036,bevel);
    c*=1.-.17*smoothstep(124.,gate,x);
     float rib=abs(mod(x-47.6+14.8,29.6)-14.8);
     c*=1.-.74*spot(vec2(rib,z-52.),vec2(6.,10.));
     c*=1.-.52*smoothstep(51.,61.,z);
     c*=1.-.48*exp(-abs(x-217.)*.38);
     c+=vec3(96.,36.,8.)*spot(vec2(rib,z-46.),vec2(1.94,4.4));
     c+=vec3(86.,41.,13.)*spot(vec2(x-92.,z-57.),vec2(3.,5.));
     float shiver=.7+.28*grain(p*vec2(2.7,.5))+.28*grain(p*vec2(17.,3.));
     c+=shiver*vec3(79.,36.,9.)*spot(vec2(x-201.,z),vec2(41.,2.4));
     c+=shiver*vec3(104.,48.,11.)*spot(vec2(x-213.,z),vec2(23.,.82));
     c+=vec3(15.,6.,2.)*spot(vec2(x-207.,z),vec2(27.,13.));
     c+=vec3(32.,21.,11.)*spot(vec2(x-63.,p.y+27.),vec2(12.,15.));
     c*=1.-.18*spot(vec2(rib,z-25.),vec2(6.,17.));
     c*=.67+.33*smoothstep(43.,57.,x);
    gl_FragColor=vec4(c/255.,1.);
   }`
 })
}

export function makeFloor(args){
 const {lanes,near,spacing,shipBox,back,box,lamp,glow,batch,materials}=args
 const {shadow,bronze,inset,amber,ember,hot}=materials
 const root=new T.Group()
 root.name='Launch deck'
 const halfPitch=(lanes[1]-lanes[0])/2
 const axes=[...new Set(lanes.flatMap(z=>[z-halfPitch,z+halfPitch]).map(z=>+z.toFixed(6)))].sort((a,b)=>a-b)
 const a=8.8, b=4.5, cut=2.4, rim=.55
 // Leave three deck tiles clear from the gasket to the first upright's foot.
 const tile=spacing/4,footX=near-.675,outerEnd=a+rim+.11
 const pitX=footX-3*tile-outerEnd
 const opening=out=>octagon(0,0,a,b,cut,out)
 const shape=new T.Shape(pathPoints([[4,-60],[219,-60],[219,60],[4,60]]))
 for(const z of lanes)shape.holes.push(new T.Path(pathPoints(octagon(pitX,z,a,b,cut))))
 const geo=new T.ShapeGeometry(shape)
 geo.rotateX(-Math.PI/2)
 const mat=deckMaterial({...args,halfPitch,footX,pitX,a,b,cut,rim})
 const deck=new T.Mesh(geo,mat)
 deck.name='Deck with six brass inlays'
 deck.renderOrder=-100
 root.add(deck)
 const shaft=new T.Group()
 const positions=[],colors=[]
 const s=new T.Color()
 function triangle(p,q,r,cp,cq,cr,lit){
   positions.push(...p,...q,...r)
   for(const color of [cp,cq,cr]){
    s.setHex(color).multiplyScalar(lit)
    colors.push(s.r,s.g,s.b)
   }
 }
 function band(out0,y0,out1,y1,c0,c1=c0,sides=[1,.82,.64,.78,.82,.78,.64,.82]){
  const low=opening(out0).map(([x,z])=>[x,y0,z]),high=opening(out1).map(([x,z])=>[x,y1,z])
  for(let i=0;i<8;i++){
   const j=(i+1)%8
   triangle(low[i],high[i],high[j],c0,c1,c1,sides[i])
   triangle(low[i],high[j],low[j],c0,c1,c0,sides[i])
  }
 }
 // Continuous mitered rim, dark outer gasket, brass chamfers and inner shadow.
 band(rim+.11,.008,rim,.014,0x100812)
 band(rim,.014,rim-.075,.105,0x583029,0xc98955)
 band(.475,.105,.427,.111,dock.trim)
 band(.427,.111,.135,.111,dock.bronze,0x523431)
 band(.135,.111,.095,.112,0x48201c)
 band(.095,.112,.045,.109,dock.edge,dock.trim)
 band(.045,.109,0,.052,0xac6330,0x583028)
 band(0,.052,0,-.18,0x4d2c29,0x311b1e)
 band(0,-.18,0,-.23,0x995b38)
 band(0,-.23,0,-.9,0x24131a,0x150e17)
 band(0,-.9,.1,-1.06,0x62322c,0x351923)
 band(.1,-1.06,.1,-1.22,0x130b15)
 band(.1,-1.22,.1,-2.94,dock.joint,dock.seal)
 band(.1,-2.94,.1,-2.99,0x321e25)
 band(.1,-2.99,.1,-4.4,0x130d14,0x07050c)
 band(.1,-4.4,.1,-16,0x07050c,0x030209)
 const casing=new T.BufferGeometry()
 casing.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 casing.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const walls=new T.Mesh(casing,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 walls.name='Chamfered pit and shaft walls'
 shaft.add(walls)
 const trim=new T.Group()
 const dark=color=>new T.MeshBasicMaterial({color})
 const black=dark(0x06040b),iron=dark(0x17101c),shaded=dark(0x2d1e26),rust=dark(0x633227)
 box(trim,0,-16,0,2*a+.4,.2,2*b+.4,black)
 // Ribbed tracks are recessed inside the perimeter. Repeated independently
 // on both long walls and both end faces, including the side facing the viewer.
 for(const dir of [-1,1]){
  const end=dir*a
  for(const h of [-1,1]){
   const z=(b-cut-.23)*h
   box(trim,end-dir*.13,-4.6,z,.42,8.73,.34,iron)
   box(trim,end-dir*.358,-3,z,.09,5.34,.18,shaded)
   box(trim,end-dir*.367,-.9,z,.12,1.25,.061,rust)
   for(const x of [-4,4]){
    const side=h*b
    if(dir<0)continue
    box(trim,x,-4.77,side-h*.058,.59,9.1,.46,iron)
    box(trim,x,-3.1,side-h*.30,.31,5.69,.083,shaded)
    box(trim,x,-1.95,side-h*.35,.082,3.36,.048,rust)
    box(trim,x,-.6,side-h*.239,.65,.72,.38,shaded)
    box(trim,x,-.6,side-h*.45,.46,.17,.035,ember)
    box(trim,x,-.6,side-h*.48,.37,.095,.03,hot)
    glow(shaft,x,-.59,side-h*.56,1.6,1.15,.37)
    box(trim,x,.118,side+h*.275,1.32,.023,.27,shadow)
    box(trim,x,.133,side+h*.275,.99,.019,.129,ember)
    box(trim,x,.144,side+h*.275,.91,.009,.061,hot)
   }
  }
  for(const h of [-1,1]){
   for(const x of [-5.84,-2.99,0,2.99,5.84]){
    if(dir<0)continue
    box(trim,x,.115,h*(b+.284),.029,.013,.475,inset)
    box(trim,x+.058,.117,h*(b+.283),.061,.018,.062,bronze)
   }
  }
  box(trim,dir*(a-.04),-.578,0,.11,.688,1.84,shaded)
  box(trim,dir*(a-.115),-.576,0,.055,.575,1.64,black)
  const light=new T.Group()
  lamp(light,0,0,0,1.23)
  light.position.set(dir*(a-.168),-.58,0)
  if(dir<0)light.rotation.y=Math.PI
  shaft.add(batch(light))
  glow(shaft,dir*(a-.246),-.58,0,3.25,1.94,.66)
  const lightY=-2.27
  box(trim,dir*(a-.039),lightY,0,.31,1.12,2.09,iron)
  box(trim,dir*(a-.209),lightY,0,.044,.98,1.89,black)
  for(const m of [-1,0,1]){
   box(trim,dir*(a-.24),lightY,m*.342,.045,.46,.137,ember)
   box(trim,dir*(a-.269),lightY,m*.342,.035,.392,.092,amber)
  }
  glow(shaft,dir*(a-.38),lightY,0,3.15,1.8,.58)
  box(trim,dir*(a+.276),.12,0,.477,.027,1.53,inset)
  for(const i of [-1,0,1]){
   box(trim,dir*(a+.28),.144,i*.29,.336,.032,.192,ember)
   box(trim,dir*(a+.28),.166,i*.29,.306,.012,.119,hot)
  }
  glow(shaft,dir*(a+.286),.174,0,3.45,1.36,.72)
 }
 shaft.add(batch(trim))
 const pits=lanes.map((z,i)=>{
  const copy=shaft.clone()
  copy.name='Lift '+(i+1)
  copy.position.set(pitX,0,z)
  root.add(copy)
  return copy
 })
 const reach=shipBox.getSize(new T.Vector3()).multiplyScalar(.5)
 const clearance=Math.min(a-reach.x,b-reach.z,(a+b-cut-reach.x-reach.z)*Math.SQRT1_2)-.55
 const walkway=footX-(pitX+outerEnd)
 const railGap=halfPitch-(b+rim+.11)-.285
 if(clearance<1||walkway<3*tile-1e-5||railGap<1)throw Error('Insufficient lift clearance')
 if(axes.length!==6)throw Error('Gold divider count')
 pits.forEach(({position:{x,z}},i)=>{
  if(x!==pitX||z!==lanes[i]||![z-halfPitch,z+halfPitch].every(t=>axes.some(g=>Math.abs(t-g)<1e-5)))throw Error('Misaligned pit '+i)
 })
 return {root,pitX,report:{pits:pits.length,axes,opening:[2*a,2*b],clearance,walkway,railGap}}
}
