// The two stern shutters pass one another on separate races. Their
// sharpened tips still stand proud of the machinery between the plates.
export function horizon({T,root,poly,beam,mat}) {
  const batches = new Map()
  const face = (m,a,b,c,side=[0,0,-1])=>{
    const V=(p)=>new T.Vector3(...p)
    const N=V(b).sub(V(a)).cross(V(c).sub(V(a)))
    if(N.lengthSq()<1e-9)return
    if(N.dot(V(side))<0)[b,c]=[c,b]
    if(!batches.has(m))batches.set(m,[])
    batches.get(m).push(...a,...b,...c)
  }
  const quad=(m,a,b,c,d,n)=>{
    face(m,a,b,d,n)
    face(m,d,b,c,n)
  }
  const strip=(m,a,b)=>{
    for(let i=1;i<a.length;i++)quad(m,a[i-1],a[i],b[i],b[i-1],[0,-1,-.04])
  }
  const lerp=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t)
  const moving=new T.Group();root.add(moving);moving.name='recess'
  const wallStart=root.children.length
  // Deep, continuous wall. The narrow reveal at the base and the flared
  // shoulders of the inner lock carry through into the outer stone.
  // Leave a full-height opening through both armour layers for the vestibule.
  const throat=[[.68,4.14],[4.32,4.14]]
  poly([[-23,-3],[.68,-3],...throat,[4.32,-3],[23,-3],[23,8],[9,8.85],[1,7.2],[-23,9]],4.84,16,'dark',.05)
  poly([[-15,-2],[.68,-2],...throat,[4.32,-2],[16,-2],[16,6.1],[-15,6.1]],4.73,5.9,'void',.025)
  for(const s of [-1,1]){
    const p=(outline,a,b,m,bev=.04)=>poly(outline.map(([u,v])=>[2.5+s*u,v]),a,b,m,bev)
    // Narrow inserts flanking the door are behind substantial oblique
    // armor returns. Only the inner edge of each insert catches the light.
    p([[1.92,-1],[7.31,-1],[4.99,4.78],[1.6,4.78]],4.16,5.24,'wine')
    p([[2.38,-.8],[3.24,-.8],[4.48,4.8],[3.71,4.8]],4.06,4.32,'dark',.02)
    p([[3.56,-1],[9.6,-1],[10.3,5.56],[5.91,5.56]],3.94,5.8,'hull',.07)
    p([[3.92,-1],[6.86,-1],[9.8,5.56],[6.24,5.56]],3.79,4.55,'dark')
    p([[5.35,.16],[6.4,.16],[7.86,2.86],[7.3,2.86]],3.72,4.1,'void',.014)
    p([[6.76,-1],[20,-1],[20,5.56],[9.71,5.56]],3.32,7.68,'dark')
    p([[7.65,-1],[10.53,-1],[13.18,5.7],[10.62,5.7]],2.81,4.12,'hull',.08)
    p([[11.2,-2],[24,-2],[24,6.2],[15.4,6.2]],.86,6.1,'hull',.08)
    p([[11.24,-2],[12.97,-2],[16.28,5.9],[15.34,5.9]],.59,1.5,'plate',.045)
    p([[14.12,-1],[23,-1],[23,6.1],[17.32,6.1]],-.79,2.5,'dark',.08)
    p([[16.36,-1],[23.9,-1],[23.9,6.6],[18.82,6.6]],-2.4,1.7,'hull',.09)
    p([[2.56,1.01],[2.599,1.01],[3.35,4.1],[3.31,4.1]],4.031,4.11,'trim',.005)
  }
  poly([[-2.27,4.29],[7.45,4.29],[9.2,6.21],[-4.14,6.21]],3.98,6.1,'void',.04)
  for (const child of root.children.slice(wallStart))moving.add(child)
  const roofStart=root.children.length
  const fixed=new Set()
  // Overhead recess and the outer drum supporting the upper blade.
  poly([[-23,4.84],[23,4.84],[23,7.58],[14,7.27],[4,5.94],[-23,7]],1.02,19.6,'void',.03)
  poly([[-19,5.01],[-3,5.01],[3.6,6.65],[5.98,9.33],[-19,9.33]],-.86,8,'dark',.04)
  poly([[-12,5.43],[1.91,5.43],[4.8,8.81],[-12,8.81]],-1.28,.4,'void',.04)
  // A nested sliding shoe behind the diagonal daylight cut. The two
  // bronze wear surfaces are deliberately interrupted by the clamps.
  for(const i of [0,1]){
    const x=.97*i, y=.74*i, z=-1.85+.15*i
    const shoe=(pts,off,m,b=.027)=>poly(pts.map(([u,v])=>[x+u,y+v]),z+off,z+off+.98,m,b)
    shoe([[-8,5.72],[1.24,5.72],[3.64,8.43],[-8,8.43]],.24,'dark')
    shoe([[-8,5.97],[1.37,5.97],[3.42,8.32],[-8,8.32]],.105,'hull')
    shoe([[-8,6.26],[1.46,6.26],[3.42,8.52],[-8,8.52]],-.01,'dark')
    shoe([[-7,6.22],[1.4,6.22],[3.09,8.14],[3,8.14],[1.34,6.29],[-7,6.29]],-.064,'trim',.007)
    shoe([[1.86,6.52],[3.61,6.52],[4.03,6.86],[2.16,6.86]],-.34,'plate')
    shoe([[1.73,6.54],[2.35,6.54],[2.68,6.86],[2.06,6.86]],-.43,'hull')
    shoe([[2.74,6.61],[3.53,6.61],[3.6,6.68],[2.81,6.68]],-.39,'trim',.008)
  }
  poly([[3.79,6.91],[4.39,6.91],[6.47,9.25],[5.92,9.25]],-.12,2.59,'hull')
  poly([[3.86,7.14],[4.01,7.14],[5.2,8.48],[5.05,8.48]],-.19,.15,'trim',.018)
  // Return behind the diagonal notch, under both shutter faces.
  poly([[.44,6.72],[8.56,7.21],[7.19,9.42],[4.8,9.73],[.34,9.28]],-2.44,-.12,'joint',.025)
  poly([[.92,6.81],[2.4,6.92],[6.3,8.67],[4.81,9.55]],-3.32,-3.14,'dark',.028)
  // Seal the shallow reveal by folding the rim itself down behind the tip.
  const seal=[[3.44,9.64,-4.3],[4.8,9.68,-4.7],[6.3,8.54,-3.24],[6.98,8.36,-4.39],[9.35,8.69,-4.01]]
  const backing=seal.map(([x,y,z])=>[x,y-1.43,z+.54])
  strip('joint',seal,backing)
  strip('dark',backing,backing.map(([x,y])=>[x,y,1]))
  // The tip on the high shutter overlaps this recessed, diagonal race.
  // Its closed backing follows the visor at every extension.
  poly([[-8,6.63],[9.22,6.44],[10.34,10.2],[-7.13,10.12]],-1.46,3.17,'joint',.04)
  poly([[.57,6.54],[7.79,7.37],[9.8,10.03],[1.53,9.82]],-1.89,-1.32,'dark',.046)
  poly([[1.26,6.8],[1.8,6.89],[6.83,9.73],[6.28,9.69]],-2.01,-1.72,'shoulder',.035)
  poly([[1.48,6.94],[1.58,6.99],[6.5,9.74],[6.4,9.72]],-2.04,-1.95,'trim',.006)
  poly([[3.44,7.05],[5.5,7.35],[7.91,9.56],[7.38,9.61]],-2.13,-1.78,'hull',.025)
  // The ridges are profiled in depth. Each wing has a shoulder above
  // the knife edge, and two more folds returning into the shadow below.
  const shutters=[],folds=[]
  function wing(rows){
    const sections=rows.map(([x,y,z,h,d,r])=>[
      [x,y+h+.45*r,z+10.5*r],
      [x,y+h,z+2.72*r],
      [x,y+.076*r,z+.032*r],
      [x,y,z],
      [x,y-d*.78,z+1.73*r],
      [x,y-d,z+3.66*r],
      [x,y-d+.21*r,z+10.5*r]
    ])
    folds.push(sections)
    shutters.push(sections.map(row=>row[1]))
    for(let k=1;k<sections.length;k++){
      const a=sections[k-1], b=sections[k]
      for(let i=0;i<6;i++){
        const m=['hull',k===1?'hull':'plate','trim','hull','dark','void'][i]
        const n=i<=1?[0,1,-1]:i===2?[0,.3,-1]:[0,-1,-.08]
        quad(m,a[i],b[i],b[i+1],a[i+1],n)
      }
    }
    // Oxide-colored deltas in the lower bevel echo the lock.
    const start=sections[1],mid=sections[2],end=sections[3]
    const a=lerp(start[3],start[4],.36), b=lerp(mid[3],mid[4],.35), c=lerp(end[3],end[4],.25)
    const delta=[lerp(a,b,.18),b,lerp(b,c,.76),lerp(mid[3],mid[4],.92)]
    for(const p of delta){p[1]-=.03;p[2]-=.03}
    face('wine',delta[0],delta[1],delta[3],[0,-1,-.05])
    face('wine',delta[1],delta[2],delta[3],[0,-1,-.05])
    const bottom=sections.slice(0,4).map(s=>s[5])
    const edge=bottom.map(v=>[v[0],v[1]-.17,v[2]+.42])
    strip('hull',bottom,edge)
    strip('dark',edge,edge.map(v=>[v[0],v[1],v[2]+1.66]))
  }
  wing([
    [-25,7.16,-3.94,3.05,1.42,1.3],
    [-15,7.25,-5.13,2.65,1.56,1.21],
    [-8.7,7.33,-5.95,2.28,1.94,1.17],
    [-3.8,7.47,-6.13,2.07,1.27,1.12],
    [1.4,8.65,-5.21,.97,.59,.56],
    [4.8,9.68,-4.7,0,0,0]
  ])
  wing([
    [25,6.7,-4.94,3.8,1.29,1.42],
    [16.34,6.38,-6.12,3.01,1.25,1.28],
    [10.1,5.97,-6.99,2.85,1.69,1.13],
    [5.86,5.73,-7.24,2.48,1.18,1.09],
    [1.7,5.55,-6.61,1.41,.53,.67],
    [-3.7,5.3,-5.6,0,0,0]
  ])
  // Rail tracks continue over the retreating bulkhead, buried when it comes forward.
  for(const s of [-1,1]){
    const x=2.5+5.61*s
    const side=(p,a,b,m,bv)=>poly(p.map(([u,v])=>[2.5+s*u,v]),a,b,m,bv)
    side([[4.72,4.84],[5.36,4.43],[6.22,4.43],[6.79,5.05]],3.55,16.53,'dark',.035)
    side([[5.19,4.45],[5.35,4.36],[5.84,4.36],[6.23,4.49]],3.64,16.4,'void',.015)
    side([[5.17,4.49],[5.2,4.41],[5.25,4.41],[5.22,4.49]],4.58,16.21,'trim',.01)
    for(const z of [4.12,8.57]){
      side([[5.3,4.39],[5.42,4.34],[5.88,4.34],[6.02,4.41]],z,z+.87,'hull',.014)
      beam([x,4.327,z+.12],[x,4.327,z+.66],.061,.048,'light')
    }
    const begin=root.children.length
    side([[8.64,-1],[11.24,5.04],[13.17,5.04],[10.86,-1]],5.15,11.62,'dark',.05)
    side([[8.43,-1],[9.36,-1],[11.91,4.88],[10.62,4.88]],5.62,10.73,'hull',.05)
    side([[9.84,-1],[12.16,4.98],[14.35,4.98],[12,-1]],3.17,10.82,'void',.043)
    side([[11.6,-1],[14.79,5.02],[19.67,5.02],[19.67,-1]],-.77,12.45,'dark',.074)
    side([[12.7,-1],[14.36,-1],[17.16,5.14],[15.8,5.14]],-2.24,4.22,'hull',.047)
    side([[10.67,-1],[13.6,-1],[16.47,5.12],[13.28,5.12]],1.63,8.02,'hull',.071)
    side([[10.57,-1],[11.29,-1],[13.96,5.1],[13.28,5.1]],2.25,6.78,'wine',.034)
    for(const part of root.children.slice(begin))fixed.add(part)
  }
  // Thin raised lips make the distance to the recessed wall legible from the pool.
  for(const s of [-1,1]){
    const x=2.5
    const inlay=(path,y,m,thick=.055)=>{
       const from=root.children.length
       const p=poly(path.map(([u,d])=>[x+s*u,d]),-y,-y+thick,m,.009)
       p.rotation.x=Math.PI/2
    }
    inlay([[1.97,1.33],[2.91,2.51],[2.91,15.72],[1.94,15.72],[.95,6.95]],4.84,'dark',.061)
    inlay([[2.08,2.13],[2.63,2.77],[2.63,14.71],[2.06,14.71],[1.24,6.91]],4.79,'hull')
    inlay([[2.16,3.28],[2.34,3.51],[2.34,13.36],[2.16,13.01]],4.74,'void',.042)
    inlay([[2.22,5.8],[2.27,5.87],[2.27,7.34],[2.22,7.28]],4.701,'trim',.022)
  }
  // Paired rails disappear behind the armored soffit.
  for(const s of [-1,1]){
    const x=2.5+6.28*s
    beam([x,4.86,3.63],[x+s*3.16,4.74,-3.41],.57,.25,'dark')
    beam([x+s*.36,4.9,3.6],[x+s*3.52,4.77,-3.38],.15,.15,'trim')
    beam([x+s*1.28,4.73,.85],[x+s*1.86,4.71,-.48],.13,.09,'light')
  }
  for(const [key,xyz] of batches){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    const uv=[]
    for(let i=0;i<xyz.length;i+=3)uv.push(.13*xyz[i],.15*xyz[i+1]+.11*xyz[i+2])
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,mat[key])
    mesh.castShadow=mesh.receiveShadow=true
    root.add(mesh)
  }
  const visor=new T.Group();visor.name='visor'
  for(const part of root.children.slice(roofStart))if(!fixed.has(part))visor.add(part)
  root.add(visor)
  return {wall:moving,visor,folds,shutters}
}
