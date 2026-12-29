import {welders,keelFeet,keelY,saddleY,stand} from './plan.js'
// Dry-dock servicing gear. Bearing caps face the outer inspection aisles.
export function machinery(k) {
  const {T, scene, box, beam, cyl, mat, glow} = k
  const v = (x,y,z) => new T.Vector3(x,y,z)
  const {iron:steel,mantle:casing,joint:carbon,seal:black,bronze,trim:brass,edge:chrome,rub:copper,light:amber,white}=k.armor
  const rod = (a,b,r,m,n=12) => cyl(a.toArray(),b.toArray(),r,m,n)
  const up = v(0,1,0)
  const lamp = (x,y,z,s=1) => {
    box(x,y,z,.36*s,.146*s,.092*s,bronze)
    box(x,y,z+.046*s,.28*s,.084*s,.022*s,amber)
    box(x,y,z+.060*s,.22*s,.036*s,.012*s,white)
    glow(x,y,z+.09*s,0xff7b22,.85*s,.65)
  }
  function cable(pts,r,m) {
    const curve = new T.CatmullRomCurve3(pts)
    const mesh = new T.Mesh(new T.TubeGeometry(curve,20,r,6,false),m)
    scene.add(mesh)
    for (const t of [.2,.79]) {
      const a = curve.getPoint(t), tng = curve.getTangent(t)
      rod(a.clone().addScaledVector(tng,-r*.64),a.clone().addScaledVector(tng,r*.64),r*1.21,steel,8)
    }
  }
  // Two pairs of telescopic service rams, each with a seated base ring.
  const underShip=k.newPart()
  for (const [x,z] of keelFeet) {
    const band = (bottom,top,r,m) => cyl([x,bottom,z],[x,top,z],r,m,16)
    band(0,.09,.83,carbon)
    band(.08,.38,.76,casing)
    band(.38,.445,.74,steel)
    band(.445,.52,.6,carbon)
    band(.52,.94,.54,casing)
    band(.72,.76,.552,bronze)
    band(.94,1.05,.57,steel)
    band(1.05,1.17,.5,black)
    band(1.17,saddleY-.29,.41,chrome)
    for (const h of [1.46,2.92,saddleY-1.06]) band(h,h+.042,.42,steel)
    for(const sx of [-1,1]) {
      const rx=x+sx*.36
      cyl([rx,1,z+.24],[rx,saddleY-.3,z+.24],.067,carbon,8)
      cyl([rx,1,z+.24],[rx,1.41,z+.24],.094,casing,8)
      cyl([rx,saddleY-.77,z+.24],[rx,saddleY-.36,z+.24],.094,casing,8)
    }
    band(saddleY-.42,saddleY-.32,.48,bronze)
    band(saddleY-.32,saddleY-.2,.54,black)
    band(saddleY-.2,saddleY-.01,.65,steel)
    band(saddleY-.01,saddleY+.31,.77,carbon)
    box(x,saddleY+.19,z,1.64,.21,1.63,casing)
    for (let i=0;i<8;i++) {
      const a=i*Math.PI*.25, rx=x+.665*Math.cos(a),rz=z+.665*Math.sin(a)
      cyl([rx,.438,rz],[rx,.506,rz],.057,bronze,6)
    }
    lamp(x,.235,z+.755)
    lamp(x,saddleY-.10,z+.645,.87)
  }
  // Leave the forward saddle clear between the two cable runs.
  for(const [x,end,z,dip] of [[.4,3.02,.5,.74],[.61,3.12,.73,.51],[5.38,9.27,1.43,1.02],[5.48,9.1,1.16,.75],[5.62,9.35,.81,.89]]) {
    const y=keelY+.09, mid=(x+end)*.5
    cable([v(x,y+.29,z),v(x+.27,y-dip*.55,z),v(mid,y-dip,z+.13),v(end-.42,y-dip*.67,z),v(end,y+.38,z)],.083,black)
    for (const ax of [x,end]) cyl([ax,y-.19,z],[ax,y+.16,z],.144,casing,8)
  }
  k.attach(underShip)
  // The portable stand stays on the deck beside the hydraulic plant.
  const {x:px,z:pz,halfDepth}=stand,py=1.72,foot=halfDepth-.19
  for(const i of [-1,1]) {
    for(const j of [-1,1]){
      box(px+i*1.5,py/2,pz+j*foot,.142,py,.142,casing)
      box(px+i*1.5,.052,pz+j*foot,.28,.104,.28,carbon)
      beam([px-i*1.5,.1,pz+j*foot],[px+i*1.5,py,pz+j*foot],.086,.086,steel)
      beam([px+i*1.5,.1,pz-j*foot],[px+i*1.5,py,pz+j*foot],.071,.071,steel)
    }
    box(px,py-.15,pz+i*foot,3.27,.19,.14,carbon)
    lamp(px+i*1.27,py,pz+halfDepth,.72)
  }
  box(px,py,pz,3.63,.16,2*halfDepth-.03,casing)
  box(px,py+.099,pz,3.65,.038,2*halfDepth,bronze)
  box(px,py+.124,pz,3.52,.03,2*halfDepth-.15,steel)

  // Bearings and hydraulic links built around the contact-to-base line.
  const joint=(p,front,r) => {
    const slice=(lo,hi,radius,m,n=16) => rod(p.clone().addScaledVector(front,r*lo),p.clone().addScaledVector(front,r*hi),r*radius,m,n)
    slice(-1,.83,1.03,carbon)
    slice(.83,.94,.92,steel)
    slice(.94,1.02,.78,bronze)
    slice(1.02,1.06,.745,brass)
    slice(1.06,1.12,.59,carbon)
    slice(1.12,1.17,.50,copper,12)
    slice(1.17,1.19,.40,steel,8)
    slice(1.19,1.21,.155,bronze,6)
    slice(-1.10,-.99,.74,casing)
  }
  function link(a,b,front,r,flip) {
    const axis=b.clone().sub(a).normalize()
    const side=axis.clone().cross(front).normalize().multiplyScalar(flip)
    const outer=side.clone().cross(axis).normalize().multiplyScalar(flip)
    const at = (t,s,f) => a.clone().lerp(b,t).addScaledVector(side,s*r).addScaledVector(outer,f*r)
    function web(t1,t2,s,f,w,d,m){
      const mesh=new T.Mesh(new T.BoxGeometry(r*w,a.distanceTo(b)*(t2-t1),r*d),m)
      mesh.position.copy(at((t1+t2)/2,s,f))
      mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side.clone().multiplyScalar(flip),axis,outer))
      mesh.castShadow=mesh.receiveShadow=true
      scene.add(mesh)
    }
    web(0,1,0,0,1.23,1.04,carbon)
    web(.07,.93,0,0,1.35,1.14,casing)
    web(.12,.88,0,.585,.86,.08,steel)
    web(.10,.90,-.45,.62,.19,.09,brass)
    web(.22,.78,.18,.632,.08,.022,carbon)
    web(.15,.29,-.22,.644,.063,.03,amber)
    for(const t of [.10,.83]) web(t,t+.075,0,0,1.48,1.29,steel)
    rod(at(.04,-.76,0),at(.55,-.76,0),.18*r,bronze)
    rod(at(.48,-.76,0),at(.54,-.76,0),.205*r,carbon)
    rod(at(.53,-.76,0),at(.93,-.76,0),.121*r,chrome)
    cable([at(.06,.45,-.26),at(.22,.92,-.26),at(.65,1.12,-.26),at(.96,.45,-.26)],.097*r,black)
  }
  function welder(base,elbow,wrist,tip,r,flip){
    const front=v(-9,2,26*Math.sign(base.z)).sub(elbow).normalize()
    front.y=0
    front.normalize()
    rod(v(base.x,-7.8,base.z),base,1.1,carbon,16)
    rod(base.clone().addScaledVector(up,-.68),base,.88,bronze)
    rod(base,base.clone().addScaledVector(up,.21),.82,casing)
    link(base,elbow,front,r,flip)
    link(elbow,wrist,front,.91*r,flip)
    joint(elbow,front,r*1.15)
    joint(wrist,front,r*.79)
    const point=t=>wrist.clone().lerp(tip,t)
    for (const [l,h,sz,m] of [[0,.25,.59,casing],[.25,.32,.57,bronze],[.32,.65,.43,steel],[.37,.42,.455,carbon],[.63,.72,.39,carbon],[.72,.81,.305,brass],[.81,1,.17,chrome]]){
      rod(point(l),point(h),sz*r,m,10)
    }
    cable([point(.04),point(.28).addScaledVector(front,-r*.64),point(.60).addScaledVector(front,-r*.52),point(.66)],.043,black)
    weld(point(.975).addScaledVector(front,.18))
  }
  let seed=93857
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const sparkMats=[0xff9235,0xffc66a,0xffe4a4,0xd9f8ff].map(color=>new T.MeshBasicMaterial({color}))
  function weld(tip) {
    const spark=(a,b,w,m)=>beam(a.toArray(),b.toArray(),w,w,m)
    const flash=glow(tip.x,tip.y,tip.z,0x3b91ff,2.65,.63)
    glow(tip.x,tip.y,tip.z,0x86d5ff,1.28,.99)
    glow(tip.x,tip.y,tip.z,0xe7f9ff,.56,1)
    glow(tip.x+.21,tip.y-.51,tip.z,0xff8f36,1.24,.37)
    for (const dir of [v(.52,.20,0),v(-.14,.32,0)]) {
      spark(tip.clone().sub(dir),tip.clone().add(dir),.014,sparkMats[3])
    }
    // Stream the hot filings as a single set of short ballistic streaks.
    const count=58, paths=[],positions=new Float32Array(count*6),colors=[]
    for(let i=0;i<count;i++){
      paths.push([rand(),.55+rand()*.4,(i%5===0?-.74:.53)+rand()*.9,(rand()-.5)*1.1,.09+rand()*.9])
      const color=sparkMats[i%3].color
      colors.push(color.r,color.g,color.b,color.r*.67,color.g*.42,color.b*.21)
    }
    const g=new T.BufferGeometry(),attr=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage)
    g.setAttribute('position',attr);g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    const stream=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
    stream.position.copy(tip);stream.frustumCulled=false;scene.add(stream)
    const update=time=>{
      flash.material.opacity=.62+.17*Math.sin(57*time+tip.x)+.08*Math.sin(113*time)
      for(let i=0;i<count;i++){
        const [start,speed,vx,vy,vz]=paths[i],t=(start+time*speed*1.7)%1
        for(let j=0;j<2;j++){
          const u=t+j*.035
          attr.setXYZ(2*i+j,vx*u,u*(vy-u*2.65),vz*u)
        }
      }
      attr.needsUpdate=true
    }
    update(0);k.tick.push(update)
  }
  for(const [a,b,c,d,r,f] of welders)welder(v(...a),v(...b),v(...c),v(...d),r,f)
}
