// Recessed blackout hood above the hologram.
export function canopy({T,kit,slab,ivy,tableZ}){
  const V=(...xyz)=>new T.Vector3(...xyz)
  const first=kit.root.children.length
  const hood=new T.Group()
  hood.scale.set(1.17,1.45,1.285)
  hood.position.set(0,.125,.28+tableZ)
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
  kit.root.add(hood)
  hood.updateMatrix()
  // A few irregular branching stems carry the same folded leaves as the atrium.
  const wood=new T.MeshPhongMaterial({color:0x6a4432,emissive:0x21110a,flatShading:true})
  let seed=71802
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function vine(pts,r=.022,w=.22){
    const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a).applyMatrix4(hood.matrix)))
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
  vine([[-2.87,7.71,1.7],[-2.57,7.17,2.1],[-2.12,6.88,2.29],[-1.66,6.83,2.51],[-1.49,6.43,2.61],[-.9,6.32,2.67],[-.49,6.39,2.61]],.022,.22)
}
