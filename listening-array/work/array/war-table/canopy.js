// The blackout hood and splayed cantilevers use the room's existing armour palette.
export function canopy({T,kit,slab,ivy,tableZ}){
  const V=(...xyz)=>new T.Vector3(...xyz)
  const first=kit.root.children.length
  const hood=new T.Group(),fins=new T.Group()
  hood.scale.set(1.17,1.45,1.285)
  hood.position.set(0,.125,.28+tableZ)
  fins.scale.set(18.2/12,1.38,1.23)
  fins.position.set(0,-.108,-9.64)
  const facet=(a,b,c,d,m)=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3))
    g.computeVertexNormals()
    return kit.mesh(g,m)
  }
  const ring=(y,s,d=s)=>[[-1.94,3],[1.94,3],[5,1.05],[5,-1.05],[1.94,-3],[-1.94,-3],[-5,-1.05],[-5,1.05]]
    .map(([x,z])=>[x*s,y,d*z-.5])
  const between=(a,b,m)=>{
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      facet(a[i],a[j],b[j],b[i],m)
    }
  }
  const cap=(y,s,d,m)=>slab(ring(y,s,d).map(([x,,z])=>[x,z]),y,y+.08,m,.008)

  // Fold inward twice to make a deeply recessed, unlit octagonal reflector.
  const moulding=[
    [7.27,.34,'black'],[7.16,.36,'seal'],[7.14,.42,'deep'],
    [6.99,.46,'black'],[6.94,.64,'seal'],[6.85,.676,'black'],
    [6.84,.7,'metal'],[6.4,.83,'deep'],[6.37,.89,'seal'],
    [6.35,.97,'side'],[6.42,1,'edge'],[6.47,1,'copper'],
    [6.58,.989,'metal'],[6.64,.98,'deep'],[10.92,.641,'blade'],
    [11.02,.615,'edge'],[11.04,.6,'seal'],[11.25,.6,'deep'],[13.12,.74,'roof']
  ]
  cap(7.255,.35,.35,'black')
  for(let i=1;i<moulding.length;i++){
    const [y,s,m]=moulding[i]
    between(ring(...moulding[i-1].slice(0,2)),ring(y,s),m)
  }
  for(let i=0;i<8;i++){
    const p=ring(6.61,1),q=ring(10.88,.657),j=(i+1)%8
    const a=V(...p[i]),b=V(...p[j]),c=V(...q[j]),d=V(...q[i])
    const normal=V().subVectors(b,a).cross(V().subVectors(d,a)).normalize()
    const loc=(u,h,offset)=>a.clone().lerp(b,u).lerp(d.clone().lerp(c,u),h).addScaledVector(normal,offset).toArray()
    const plate=(l,r,t,h,k,m)=>{
      facet(loc(l,t,k),loc(r,t,k),loc(r,h,k),loc(l,h,k),m)
      if(k>0){
        for(const [u,v,s,f] of [[l,t,r,t],[r,t,r,h],[r,h,l,h],[l,h,l,t]])
          facet(loc(u,v,k),loc(s,f,k),loc(s,f,-.068),loc(u,v,-.068),'seal')
      }
    }
    if(i%2){
      plate(.069,.931,0,1,.024,'deep')
      plate(.105,.895,.011,.992,.048,'wine')
      plate(.16,.84,.013,.98,.055,'red')
      plate(.024,.143,-.027,1,.11,'metal')
      plate(.857,.976,-.027,1,.11,'metal')
      for(const u of [.115,.885])kit.beam(loc(u,0,.118),loc(u,.991,.118),.019,.014,'copper')
    }else{
      plate(.04,.96,.008,.994,.019,'roof')
      plate(.07,.93,.012,.238,.076,'side')
      kit.beam(loc(.07,.012,.083),loc(.93,.012,.083),.016,.017,'bronze')
    }
    kit.beam(ring(6.37,.9)[i],ring(6.85,.678)[i],.061,.049,'black')
  }

  hood.add(...kit.root.children.slice(first))
  const lens=new T.MeshBasicMaterial({color:0xe49351})
  function shoulderLamp(z){
    // Seat the lamps on the pitched, oxblood underside of the rib.
    const tangent=V(1.36,-.52,0).normalize()
    const down=V(tangent.y,-tangent.x,0)
    const origin=V(7.95,7.32,z)
    function layer(l,d,h,m,offset){
      const piece=kit.mesh(new T.BoxGeometry(l,h,d),m)
      piece.position.copy(origin).addScaledVector(down,offset)
      piece.rotation.z=Math.atan2(tangent.y,tangent.x)
    }
    layer(1.03,.53,.072,'seal',.025)
    layer(.934,.422,.026,'metal',.064)
    layer(.854,.332,.022,'deep',.079)
    layer(.738,.211,.022,lens,.092)
    const pos=origin.clone().addScaledVector(down,.112)
    const haze=kit.flare(pos.x,pos.y,z,2.15,1.35,0xff7020,.21)
    haze.rotation.set(Math.PI/2,0,Math.atan2(tangent.y,tangent.x),'ZXY')
    kit.flare(pos.x,pos.y-.034,z+.18,1.67,.87,0xff7a31,.135)
  }
  // Match the dark red keel and stepped noses of the Crosscut outer fins.
  for(const z of [-6,-3.3,-.6,2.1,4.8]){
    const panel=(p,a,b,m,r=.018)=>kit.poly(p,z+a,z+b,m,r)
    panel([[12.12,1.1],[11.54,1.1],[10.04,5.57],[8.58,7.19],[7.07,7.88],[6.67,8.46],[12.1,6.95]],-.25,.25,'seal')
    panel([[12.1,1.13],[11.67,1.13],[10.06,5.77],[10.63,6.17],[12.08,5.26]],-.32,.32,'metal')
    panel([[11.52,1.16],[10.03,5.57],[10.28,5.58],[11.78,1.16]],-.31,.34,'wine')
    panel([[11.96,5.81],[10.11,5.3],[8.63,7.06],[7.27,7.58],[6.69,8.34],[11.97,6.53]],-.35,.35,'wine')
    panel([[11.88,5.75],[10.3,5.44],[8.77,7.12],[7.52,7.62],[11.93,6.31]],.35,.37,'red')
    const wing=[[12.04,6.07],[10.01,5.59],[8.52,7.24],[7.88,7.37],[7.42,7.88],[6.77,7.99],[6.46,8.43],[6.16,8.5],[6.16,8.7],[12.03,7.4]]
    panel(wing,-.4,.4,'blade',.044)
    for(let i=2;i<=7;i++)
      kit.beam([...wing[i],z+.414],[...wing[i+1],z+.414],.026,.027,'edge')
    panel([[11.99,6.86],[10.56,6.71],[9.36,7.71],[11.98,7.14]],.406,.42,'side',.001)
    kit.beam([6.17,8.728,z+.41],[11.98,7.44,z+.41],.019,.022,'copper')
    shoulderLamp(z)
  }

  fins.add(...kit.root.children.slice(first))
  kit.root.add(hood,fins)
  hood.updateMatrix()
  fins.updateMatrix()
  // A few irregular branching stems carry the same folded leaves as the atrium.
  const wood=new T.MeshPhongMaterial({color:0x6a4432,emissive:0x21110a,flatShading:true})
  let seed=71802
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function vine(pts,r=.022,w=.22){
    const frame=pts[0][0]>0?fins:hood
    const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a).applyMatrix4(frame.matrix)))
    r*=1.32;w*=1.25
    const steps=Math.ceil(curve.getLength()*10)
    kit.mesh(new T.TubeGeometry(curve,steps,r,5,false),wood)
    for(let j=1;j<steps;j++){
      if(rand()<.18)continue
      const pt=curve.getPointAt(j/steps),side=j%2?1:-1
      const size=w*(.67+rand()*.64)*(1-.38*j/steps)
      pt.x+=side*size*.28; pt.y-=size*.19
      ivy.leaf(pt.toArray(),[-.45+rand()*.73,.5-rand()*.9,.88],size,side*(.36+rand()*.75),seed)
    }
  }
  vine([[-2.5,9.04,1.74],[-2.96,8.36,1.54],[-2.78,7.99,1.67],[-3.04,7.43,1.69],[-3.25,7.02,1.66],[-3.09,6.58,1.94],[-2.99,6.18,1.9],[-3.16,5.62,1.79],[-3.1,4.92,1.84]],.033,.285)
  vine([[-3.25,7.02,1.67],[-3.66,6.82,1.43],[-3.94,6.24,1.31],[-4.08,5.87,1.17]],.019)
  vine([[-3.1,6.62,1.88],[-2.55,6.41,2.21],[-1.93,6.4,2.54],[-1.29,6.43,2.57],[-.81,6.37,2.53],[.03,6.46,2.52]],.019,.172)
  vine([[-2.56,6.41,2.21],[-2.43,6.09,2.18],[-2.22,5.96,2.13],[-2.26,5.31,2.15]],.017)
  vine([[-1.94,6.4,2.54],[-1.61,6.13,2.55],[-1.44,5.77,2.55]],.012,.167)
  vine([[11.97,9,.02],[10.78,8,.11],[10.14,7.96,-.18],[9.69,7.94,-.09],[9.2,7.51,-.03],[9.08,6.74,-.13],[9.3,5.98,-.12],[9.24,5.44,-.09],[9.04,4.74,-.28],[9.01,3.61,-.19]],.034,.33)
  vine([[9.69,7.94,-.09],[9.17,8.14,-.44],[8.53,8.23,-.17],[8.27,7.83,-.04],[8.14,7.06,-.13],[8.19,6.35,-.26],[8.12,5.91,-.26]],.019,.27)
  vine([[10.78,8,.11],[10.9,7.21,-.03],[10.64,6.29,-.03],[10.3,5.61,-.14],[10.54,4.89,-.14],[10.47,4.01,-.13]],.025,.27)
  vine([[11.52,8.29,2.38],[10.14,7.93,2.45],[9.53,7.36,2.59],[9.81,6.41,2.54],[9.5,5.78,2.45],[10.32,5.22,2.48],[10.44,4.29,2.48],[10.71,3.54,2.45]],.027,.255)
  vine([[9.8,6.51,2.54],[9.12,6.76,2.57],[8.74,6.36,2.61],[8.92,5.86,2.54],[8.91,5.15,2.53]],.017,.22)
  vine([[-2.87,7.71,1.7],[-2.57,7.17,2.1],[-2.12,6.88,2.29],[-1.66,6.83,2.51],[-1.49,6.43,2.61],[-.9,6.32,2.67],[-.49,6.39,2.61]],.022,.22)
}
