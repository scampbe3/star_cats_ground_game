// Underslung II. The sealed intake risers disappear underneath skew
// retaining shoes. Each of the shoes plugs into both tapered fins.
export function keelDetail({T,mesh,poly,beam,flare}){
  const V=(...a)=>new T.Vector3(...a)
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  function skin(mat,pts,f,b,d=.026){return poly(pts,-f,-b,mat,d)}
  // Share the plan of the actual channel, preserving clearance along both fins.
  function at(u,y,z=0){
    const l=-5.65+4.75*(y-1)/23.1,r=1.08+4.25*(y-1)/40.8
    return [l+(r-l)*u,-y,-z]
  }
  function pipe(u,t,b,z,r,material='pipe'){
    const a=V(...at(u,t,z)),end=V(...at(u,b,z)),dir=end.clone().sub(a)
    const g=new T.CylinderGeometry(r,r,dir.length(),12)
    const obj=mesh(g,material)
    obj.position.copy(a.lerp(end,.5))
    obj.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize())
  }
  function line(pts,f,b,m,d){skin(m,pts.map(([u,y])=>at(u,y).slice(0,2)),f,b,d)}
  // Canted graphite gallery, a blind pressure return, and an exposed
  // guide against which the shoes are indexed. Keep the wine visible.
  line([[.207,1.6],[.729,1.65],[.726,18.9],[.518,20.24],[.21,20.24]],45.6,45.3,'void')
  line([[.055,1.54],[.12,1.54],[.137,20.2],[.039,20.2]],45.87,45.36,'hull')
  line([[.72,1.6],[.915,1.6],[.9,20.2],[.71,20.2]],45.93,45.31,'dark')
  line([[.75,1.6],[.8,1.6],[.79,20.18],[.75,20.18]],46,45.84,'iron',.014)
  line([[.88,1.6],[.977,1.6],[.983,20.22],[.903,20.22]],46.22,45.72,'shoulder')
  for(const [u,r] of [[.287,.18],[.446,.38],[.625,.295]]){
    pipe(u,1.55,19.67,45.871,r)
    for(const t of [4.86,9.6,15.54]){
      const y=t-u*1.26+(u<.34?.21:u<.5?.04:-.14)
      pipe(u,y-.23,y+.24,45.871,r+.058,'void')
      pipe(u,y-.16,y+.13,45.871,r+.092,'shoulder')
      pipe(u,y+.10,y+.135,45.871,r+.099,u<.34?'hull':'bronze')
    }
  }
  for(let i=0;i<11;i++){
    const d=3.61+i*1.36
    line([[.82,d],[.9,d-.11],[.9,d+.31],[.82,d+.41]],46.15,45.86,'plate',.013)
  }
  // The last elbow is sheathed where the feed turns back into the wall.
  line([[.045,17.84],[.339,17.32],[.951,17.32],[.93,19.97],[.62,21.45],[.19,20.5]],46.39,45.01,'dark',.065)
  line([[.07,18.14],[.35,17.48],[.913,17.48],[.74,18.36],[.35,18.55],[.17,18.97]],46.56,46.23,'plate',.045)
  line([[.197,19.09],[.37,18.71],[.711,18.53],[.897,17.75],[.89,19.74],[.615,21.11],[.199,20.26]],46.6,46.29,'hull',.056)
  line([[.34,19.04],[.68,18.91],[.616,19.35],[.34,19.45]],46.66,46.52,'void')
  line([[.375,19.191],[.612,19.089],[.586,19.197],[.375,19.287]],46.69,46.64,'light',.005)
  function jaw(y,j){
    const seat=(u,v,z=0)=>at(u,y-1.26*u+v,z)
    const plate=(m,z,b,pts,d)=>skin(m,pts.map(([u,v])=>seat(u,v).slice(0,2)),z,b,d)
    const band=(m,z,b,a,t,c,r,k=.018)=>plate(m,z,b,[[a,t],[c,t],[c,r],[a,r]],k)
    const nib=(u,v)=>[[u,v],[u+.017,v],[u+.01,v+.179],[u-.007,v+.179]]
    // Bridging rail, a compressed gasket in its shadow, and the contact bar below.
    band('joint',46.4,45.71,-.018,.05,1.014,1.413,.044)
    band('plate',46.56,46.34,.117,.17,.858,.61,.024)
    band('bronze',46.61,46.49,.129,.37,.828,.46,.008)
    band('void',46.5,46.34,.07,.695,.934,1.26)
    band('iron',46.66,46.38,.035,1.25,.96,1.45)
    // Near jaw mates to the flange. The two ends receive different cuts.
    plate('dark',46.93,45.42,[[-.075,-.196],[.194,-.081],[.24,.502],[.16,1.55],[-.027,1.61]],.054)
    plate('plate',47.15,46.84,[[-.063,-.124],[.174,-.031],[.209,.474],[.136,1.449],[.001,1.449],[-.058,.973]],.041)
    plate('hull',47.237,47.089,[[-.056,-.072],[.142,.019],[.17,.455],[.126,.879],[-.041,.879]],.014)
    plate('dark',47.268,47.22,[[-.008,.274],[.123,.274],[.11,.663],[-.018,.663]],.008)
    for(let i=0;i<3;i++)plate(i<=j?'light':'iron',47.291,47.26,nib(.009+i*.034,.382),.0025)
    plate('joint',47.169,47.144,[[.002,1.015],[.132,1.015],[.101,1.361],[.036,1.361]],.006)
    band('void',47.185,47.153,.043,1.121,.099,1.263,.004)
    band('rub',47.205,47.178,.054,1.149,.089,1.233,.004)
    const p=seat(.052,.464,47.32)
    flare(...p,.97,.68,0xff8e29,.25)
    plate('dark',46.9,45.57,[[.65,.788],[.759,.042],[1.064,.042],[1.037,1.851],[.838,1.788],[.766,1.276],[.65,1.276]],.036)
    plate('plate',47.08,46.81,[[.7,.85],[.785,.118],[.983,.118],[.995,1.713],[.867,1.659],[.792,1.14],[.7,1.14]],.042)
    plate('hull',47.142,47.058,[[.783,.856],[.841,.25],[.965,.25],[.957,1.46],[.881,1.439]],.02)
    band('void',47.19,47.101,.881,.378,.939,1.005,.008)
    band('bronze',47.207,47.177,.898,.444,.923,.928,.006)
    // Recessed drive dog with three return keys running over the lower bar.
    plate('shoulder',46.87,46.45,[[.22,.511],[.665,.511],[.65,.871],[.458,.871],[.4,1.18],[.185,1.18]],.034)
    plate('plate',46.919,46.863,[[.225,.557],[.607,.557],[.294,.736],[.197,1.131]],.012)
    for(let i=0;i<3;i++){
      const u=.464+.066*i
      const A=seat(u,.862,46.664),B=seat(u,1.12,46.884),C=seat(u,1.447,46.891),D=seat(u,1.427,46.618)
      beam(A,B,.167,.14,'iron')
      beam(B,C,.168,.161,'iron')
      beam(C,D,.168,.14,'iron')
      band('rub',46.99,46.91,u-.012,1.184,u+.012,1.35,.006)
    }
    if(j===1){
      band('void',46.961,46.88,.298,.672,.429,.844,.009)
      band('light',46.984,46.95,.313,.705,.412,.787,.004)
      flare(...seat(.364,.75,47.01),1.1,.46,0xff9030,.5)
    }
  }
  for(const [i,t] of [.065,.33,.68].entries())jaw(2.08+15.4*t,i)

  // Cooling shutters lie flush with the large outboard facets. The trim
  // follows their sloping plane, even on the longer starboard fin.
  function shoulder(corner,ridge,x,h,side){
    const A=[corner,-1.16,-46.31],B=[ridge,-1.82,-49.83],tip=[x,-h,-47.31]
    const plane=new T.Plane().setFromCoplanarPoints(V(...A),V(...B),V(...tip))
    const {normal:N,constant:k}=plane
    const point=(u,v)=>mix(mix(A,B,u),tip,v)
    const shear=(ps,z,b,m,d=.014)=>{
      const g=poly(ps.map(([u,v])=>point(u,v).slice(0,2)),-z,-b,m,d).geometry
      const p=g.attributes.position
      for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-(N.x*p.getX(i)+N.y*p.getY(i)+k)/N.z)
      g.computeVertexNormals();p.needsUpdate=true
    }
    const ratio=side<0?1:.61
    const cut=(ps,...args)=>shear(ps.map(([u,v])=>[u,v*ratio]),...args)
    // Offset trapezoid with a stepped inner edging. Vent blades have a
    // raised lip so they cast actual short shadows across the next row.
    cut([[.433,.104],[.571,.042],[.935,.028],[.957,.28],[.75,.374],[.711,.305],[.509,.311]],.084,-.01,'joint',.022)
    cut([[.484,.117],[.6,.062],[.902,.052],[.915,.26],[.741,.323],[.706,.284],[.554,.29]],.114,.064,'void',.012)
    cut([[.439,.104],[.572,.046],[.931,.035],[.933,.066],[.611,.078],[.479,.136]],.261,.06,'shoulder',.034)
    cut([[.934,.077],[.942,.274],[.757,.36],[.741,.337],[.907,.26],[.903,.078]],.191,.055,'hull',.023)
    for(let i=0;i<5;i++){
      const t=.095+.037*i,l=.545+.012*i,r=.866+.005*i
      cut([[l,t],[r,t-.017],[r,t+.006],[l+.009,t+.023]],.237,.109,'hull',.016)
      cut([[l,t],[r,t-.017],[r,t-.012],[l,t+.005]],.265,.229,'iron',.008)
      if(i===1||i===3)cut([[l+.02,t+.005],[l+.079,t+.002],[l+.081,t+.005],[l+.022,t+.008]],.27,.23,'bronze',.004)
    }
    cut([[.566,.292],[.702,.287],[.73,.331],[.627,.334]],.154,-.026,'hull',.02)
    cut([[.601,.302],[.697,.298],[.709,.321],[.628,.323]],.177,.145,'void',.009)
    cut([[.632,.307],[.682,.305],[.687,.314],[.641,.316]],.187,.165,'light',.002)
    // Two thin dog-legged seams that echo the skew of the jaw above.
    shear([[.122,.034],[.151,.034],[.27,.243],[.612,.355],[.68,.606],[.636,.488],[.596,.36],[.252,.252]],.03,-.027,'hull',.01)
    shear([[.749,.398],[.786,.389],[.877,.508],[.957,.83],[.852,.512]],.037,-.053,'joint',.01)
  }
  shoulder(-22.4,-22.4+.692*16.75,-.9,24.1,-1)
  shoulder(17.72,17.72-.512*16.64,5.33,41.8,1)
  // Split pressure cap tucks under the stone lip. Front hoods end
  // just above the first jaw and retain a thin, dark separation.
  line([[-.012,1.44],[1,1.44],[.957,1.91],[.518,2.034],[.37,2.441],[.03,2.472]],46.82,45.24,'dark',.04)
  line([[.08,1.54],[.542,1.54],[.41,1.963],[.32,2.362],[.094,2.383]],47.007,46.6,'plate',.039)
  line([[.573,1.52],[.921,1.52],[.878,1.843],[.716,1.803],[.445,1.988]],46.985,46.68,'shoulder',.031)
  line([[.13,1.862],[.333,1.834],[.302,2.064],[.153,2.071]],47.046,46.987,'void',.012)
  line([[.167,1.912],[.301,1.901],[.288,1.974],[.172,1.993]],47.073,47.039,'light',.003)
}
