import {welders,berths,stand,pitDepth,roofHeight} from './plan.js'
import {hoists,fixture} from './hoists.js'
import {stageProgress,crownStroke} from './assembly.js'
import {period} from './cycle.js'
import {guideTorch} from './welding.js'

// Dry-dock servicing gear. Bearing caps face the outer inspection aisles.
export function machinery(k) {
  const {T, scene, box, cyl, glow} = k
  const v = (x,y,z) => new T.Vector3(x,y,z)
  const {iron:steel,mantle:casing,joint:carbon,seal:black,bronze,trim:brass,edge:chrome,rub:copper,light:amber}=k.armor
  const rod = (a,b,r,m,n=12) => cyl(a.toArray(),b.toArray(),r,m,n)
  function cable(pts,r,m) {
    const curve = new T.CatmullRomCurve3(pts)
    const mesh = new T.Mesh(new T.TubeGeometry(curve,20,r,6,false),m)
    scene.add(mesh)
    for (const t of [.2,.79]) {
      const a = curve.getPoint(t), tng = curve.getTangent(t)
      rod(a.clone().addScaledVector(tng,-r*.64),a.clone().addScaledVector(tng,r*.64),r*1.21,steel,8)
    }
  }
  const lifts=hoists(k)
  // Low hydraulic repair lift. The lip and side guards echo the swept
  // armor on the ship, leaving the top clear for a standing mechanic.
  const {x:px,z:pz,halfDepth}=stand
  const lift=new T.Group(),table=new T.Group()
  lift.position.set(px,0,pz);scene.add(lift)
  table.rotation.x=-Math.PI/2;lift.add(table)
  const {poly}=k.toolkit(lift,k.armor),top=k.toolkit(table,k.armor).poly
  function deck(w,d,y,b,finish){
    const c=.33
    top([[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c]],y,b,finish,.015)
  }
  deck(1.66,1.03,.19,0,'hull')
  deck(1.47,.86,.29,.18,'iron')
  for(const [y,h,r,m] of [[.28,.56,.69,carbon],[.56,.68,.68,bronze],[.68,1.32,.49,steel],[1.23,1.49,.69,carbon]]){
    cyl([px,y,pz],[px,h,pz],r,m,10)
  }
  deck(1.56,.98,1.62,1.41,'joint')
  deck(1.8,halfDepth,1.76,1.61,'mantle')
  deck(1.76,halfDepth-.05,1.80,1.76,'bronze')
  deck(1.72,halfDepth-.09,1.86,1.80,'hull')
  for(const side of [-1,1]){
    const flank=pts=>pts.map(([x,y])=>[x*side,y])
    poly(flank([[.48,.22],[1.34,.17],[1.76,1.57],[1.26,1.7],[.93,1.19]]),.84,-.84,'hull')
    const guard=flank([[.57,.28],[1.28,.28],[1.68,1.51],[1.17,1.32]])
    const inset=flank([[.76,.39],[1.2,.39],[1.53,1.31],[1.22,1.18]])
    for(const dir of [-1,1]){
      poly(guard,dir*.91,dir*.81,'plate',.018)
      poly(inset,dir*.934,dir*.90,'wine',.009)
      box(px+side*1.04,1.676,pz+dir*halfDepth,.64,.102,.053,black)
      for(let j=-1;j<=1;j++)box(px+side*1.04+j*.156,1.676,pz+dir*(halfDepth+.03),.111,.057,.022,amber)
    }
    // Raked vent covers face the return aisles on both ends of the lift.
    const vent=new T.Group()
    vent.position.set(side*1.502,.88,0)
    vent.rotation.set(0,side*Math.PI/2,-side*Math.atan(.3),'ZYX')
    lift.add(vent)
    const cover=k.toolkit(vent,k.armor).poly
    cover([[-.72,.54],[.72,.54],[.48,-.46],[0,-.58],[-.48,-.46]],.049,-.025,'mantle',.012)
    cover([[-.63,.46],[.63,.46],[.42,-.37],[0,-.48],[-.42,-.37]],.069,.042,'seal',.008)
    for(let j=0;j<4;j++){
      const u=.545-j*.046,y=.325-j*.168
      cover([[-u,y],[u,y],[.8*u,y-.076],[0,y-.12],[-.8*u,y-.076]],.115,.059,j===0?'bronze':'iron',0)
    }
    top(flank([[.04,-.95],[1.24,-.95],[1.51,-.67],[1.51,.67],[1.24,.95],[.04,.95],[.39,0]]),1.868,1.85,'mantle',0)
  }

  // All twenty arms share the same links. Pose the meshes along local Y,
  // keeping the bearing caps circular as the telescoping links extend.
  const count=welders.length*2,r=.34,zero=v(0,0,0),front=v(0,0,1)
  const bearings=fixture(k,'Welder pivots',2*count,()=>{
    const slice=(lo,hi,radius,m,n=16)=>cyl([0,0,r*lo],[0,0,r*hi],r*radius,m,n)
    slice(-1,.83,1.03,carbon)
    slice(.83,.94,.92,steel)
    slice(.94,1.02,.78,bronze)
    slice(1.02,1.06,.745,brass)
    slice(1.06,1.12,.59,carbon)
    slice(1.12,1.17,.50,copper,12)
    slice(1.17,1.19,.40,steel,8)
    slice(1.19,1.21,.155,bronze,6)
    slice(-1.10,-.99,.74,casing)
  })
  const links=fixture(k,'Welder links',2*count,()=>{
    const at=(t,s,f)=>v(s*r,3*t,f*r)
    const web=(t1,t2,s,f,w,d,m)=>box(s*r,1.5*(t1+t2),f*r,r*w,3*(t2-t1),r*d,m)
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
  })
  const stems=fixture(k,'Welder slides',count,()=>rod(zero,v(0,1,0),.64,carbon,16))
  const sockets=fixture(k,'Welder sockets',count,()=>{
    rod(v(0,-.85,0),zero,.69,steel)
    rod(v(0,-.7,0),v(0,-.54,0),.71,bronze)
    rod(v(0,-.26,0),v(0,.15,0),.76,casing)
    rod(v(0,.15,0),v(0,.22,0),.52,bronze)
  })
  const torches=fixture(k,'Welding heads',count,()=>{
    const point=t=>v(0,t*1.7,0)
    for (const [l,h,sz,m] of [[0,.25,.59,casing],[.25,.32,.57,bronze],[.32,.65,.43,steel],[.37,.42,.455,carbon],[.63,.72,.39,carbon],[.72,.81,.305,brass],[.81,1,.17,chrome]]){
      rod(point(l),point(h),sz*r,m,10)
    }
    cable([point(.04),point(.28).addScaledVector(front,-r*.64),point(.60).addScaledVector(front,-r*.52),point(.66)],.043,black)
  })
  const matrix=new T.Matrix4(),axis=v(),side=v(),normal=v(),scale=v()
  function aim(a,b,face,radius,length){
    axis.subVectors(b,a)
    const h=axis.length()
    axis.normalize()
    side.crossVectors(axis,face).normalize()
    normal.crossVectors(side,axis)
    const w=radius/r
    return matrix.makeBasis(side,axis,normal).scale(scale.set(w,length?h/length:w,w)).setPosition(a)
  }
  let seed=93857
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const colors=[0xff9235,0xffc66a,0xffe4a4].map(color=>new T.Color(color))
  const sparks=new T.LineBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  function welderFX(path,outward){
    const flash=glow(0,0,0,0x3b91ff,2.65,.63)
    const core=glow(0,0,0,0xceefff,.93,1)
    const count=42,paths=[],positions=new Float32Array(count*6),tints=[]
    for(let i=0;i<count;i++){
      paths.push([rand(),.9+rand()*.65,(i%5===0?-.74:.53)+rand()*.9,(rand()-.5)*1.1,outward*(.09+rand()*.9)])
      const c=colors[i%3]
      tints.push(c.r,c.g,c.b,c.r*.67,c.g*.42,c.b*.21)
    }
    const g=new T.BufferGeometry(),attr=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage)
    g.setAttribute('position',attr);g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
    g.boundingSphere=new T.Sphere(v(.35,-1.45,.5*outward),2.5)
    const stream=new T.LineSegments(g,sparks)
    stream.name='Crosscut · weld sparks';scene.add(stream)
    for(const o of [flash,core,stream])o.userData={moving:true,bay:path.bay,upper:path.upper}
    return time=>{
      flash.visible=core.visible=stream.visible=path.active
      if(!path.active)return
      flash.position.lerpVectors(path.points[2],path.points[3],.96)
      core.position.copy(flash.position)
      stream.position.copy(flash.position)
      flash.material.opacity=.62+.17*Math.sin(57*time+flash.position.x)+.08*Math.sin(113*time)
      for(let i=0;i<count;i++){
        const [start,speed,vx,vy,vz]=paths[i],t=(start+time*speed)%1
        for(let j=0;j<2;j++){
          const u=t+j*.035
          attr.setXYZ(2*i+j,vx*u,u*(vy-u*2.65),vz*u)
        }
      }
      attr.needsUpdate=true
    }
  }

  // One overhead head faces each lower welder from the opposite flank.
  // Coordinates are relative to each berth. Follow the crown as the
  // reactor casing, prow and bridge plates are attached to the frame.
  const mix=(a,b,t)=>a+(b-a)*t
  const step=T.MathUtils.smoothstep
  const crowns=[
    [-7,b=>1.91+.81*step(b,0,.004)+.23*stageProgress(b,'stern')],
    [6,b=>1.79+.27*step(b,.13,.16)+.8*stageProgress(b,'core')],
    [-4.2,b=>1.24+1.67*step(b,0,.004)-.59*stageProgress(b,'stern')+.7*stageProgress(b,'core')],
    [3.3,b=>1.24+.82*step(b,.13,.16)+.8*stageProgress(b,'core')],
    [-4.4,b=>3.02-.16*stageProgress(b,'right')],
    [3,b=>Math.max(2.86,2.79+.78*stageProgress(b,'core'))],
    [6.9,b=>Math.max(2.86,2.57+.78*stageProgress(b,'core'),2.43+1.24*stageProgress(b,'bridge'))],
    [4.3,b=>3.47+.11*stageProgress(b,'bridge')],[-3.85,()=>2.9],[5.9,()=>3.50]
  ]
  // Shift the side heads onto the exposed seams as the build advances.
  // Each offset moves a torch back toward its own wrist.
  const seams=[
    b=>.47*step(b,.1,.18),b=>.11*step(b,.13,.16),
    b=>.2*step(b,.32,.51),()=>0,
    b=>-.09*step(b,.17,.21),b=>.1*step(b,.47,.5),
    b=>.08*stageProgress(b,'bridge'),()=>0,
    ()=>0,()=>0
  ]
  function arm(j,upper){
    const i=2*j+Number(upper)
    const [a,b,c,d,r,flip]=welders[j]
    const bay=berths.findIndex(p=>Math.sign(p.x)===Math.sign(a[0])&&Math.sign(p.z)===Math.sign(a[2]))
    const {x,z,seat}=berths[bay],dir=Math.sign(a[2]-z)*(upper?-1:1)
    const [u,crown]=crowns[j]
    const face=v(flip,0,dir*.43).normalize()
    const base=v(),elbow=v(),wrist=v(),tip=v()
    const path={points:[base,elbow,wrist,tip],r,bay,upper,active:false}
    k.armPaths.push(path)
    const weld=welderFX(path,dir)
    const sign=upper?-1:1,lip=upper?roofHeight:0
    const anchorX=upper?x+u+.68*flip:a[0]
    const anchorZ=upper?z+dir*5.84:a[2]
    const anchorY=upper?seat+10.8:a[1]
    return ({bays,t},time)=>{
      const {work,build}=bays[bay]
      const phase=t*2*Math.PI/period*(10+i%5)+i*2.31
      const sweep=Math.sin(phase),bend=Math.cos(phase)
      const carrier=upper&&bay===2
      const raised=carrier?step(build,.34,.56)*crownStroke(build):0
      let contact=true
      if(upper){
        tip.set(x+u+.29*sweep,seat+crown(build),z+dir*(.83+.11*bend))
        if(bay===1&&j!==4)contact=guideTorch(tip,build,j===6,sweep,bend)
        if(carrier){
          const reach=step(build,.30,.42)
          tip.x=mix(tip.x,x+2.1+.25*sweep,reach)
          tip.z=mix(tip.z,z+.12*bend,reach)
          tip.y=seat+mix(crown(build),4.08,reach)+raised
        }
        wrist.set(tip.x+flip*.39,tip.y+1.72,z+dir*2.18)
        elbow.set(anchorX+flip*(1.04+.29*bend),tip.y+3.96+.25*sweep,z+dir*(4.7+.36*bend))
      }else{
        tip.set(d[0]+.24*sweep,d[1]+.066*bend,d[2])
        // Both exposed fairings slope at 45 degrees under the torch.
        if(bay===3)tip.z-=.066*bend
        wrist.set(c[0]+.16*sweep,c[1]+.12*bend,c[2])
        tip.lerp(wrist,seams[j](build))
        elbow.set(b[0]+.21*bend,b[1]+.19*sweep,b[2]+dir*.17*bend)
      }
      // Back the torch away before folding the boom into the well.
      // Leave the center clear for the next lift and the rotating saddles.
      const release=step(1-work,0,.5)
      const fold=step(1-work,.18,1)
      base.set(anchorX,mix(anchorY+raised,lip-10.6*sign,fold),anchorZ)
      elbow.x=mix(elbow.x,anchorX+flip*.98,fold)
      elbow.y=mix(elbow.y,lip-7.2*sign,fold)
      elbow.z=mix(elbow.z,anchorZ+dir*(upper?.34:1.23),release)
      wrist.x=mix(wrist.x,anchorX-flip*.42,fold)
      wrist.y=mix(wrist.y,lip-5.6*sign,fold)
      wrist.z=mix(wrist.z,anchorZ,release)
      tip.x=mix(tip.x,anchorX-flip*.83,fold)
      tip.y=mix(tip.y-sign*release,lip-4.2*sign,fold)
      tip.z=mix(tip.z,anchorZ-dir*.95,release)
      matrix.makeRotationX(upper?Math.PI:0).setPosition(base)
      sockets(i,matrix)
      stems(i,matrix.scale(scale.set(1,pitDepth+sign*(base.y-lip),1)).setPosition(anchorX,lip-sign*pitDepth,anchorZ))
      links(2*i,aim(base,elbow,face,r,3))
      links(2*i+1,aim(elbow,wrist,face,r*.91,3))
      bearings(2*i,aim(base,elbow,face,r*1.15).setPosition(elbow))
      bearings(2*i+1,aim(elbow,wrist,face,r*.79).setPosition(wrist))
      torches(i,aim(wrist,tip,face,r,1.7))
      // Let the stern clear both aft heads as it slides onto the rails.
      path.active=contact&&work>.995&&!(carrier&&build>.30&&build<.94)&&!((j===0||j===2)&&build>0&&build<.018)
      weld(time)
    }
  }
  const arms=welders.flatMap((_,j)=>[arm(j,false),arm(j,true)])
  return (state,time=state.t)=>{
    lifts(state)
    for(const update of arms)update(state,time)
  }
}
