// Local elevations measured outward from the centerline of the pressure door.
// u = lateral travel, y = height, d = distance forward of the seal.
export function gatehouse({T,root,poly,mesh,beam,flare,mat,bank,carriage,gate,drive}){
 gate(2.5,3.5,4.1,4.55,0,drive)
 const V=(...v)=>new T.Vector3(...v)
 const pt=(u,y,d)=>[2.5+u,y,3.5-d]
 const p=(arr,d,h,m,b=.014)=>poly(arr.map(([x,y])=>[2.5+x,y]),3.5-d,3.5-h,m,b)
 const pin=(a,b,r,m,n=12)=>{
    const v=V(...a),w=V(...b),dir=w.clone().sub(v)
    const o=mesh(new T.CylinderGeometry(r,r,dir.length(),n),m)
    o.position.copy(v.lerp(w,.5));o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize())
 }
 const plate=(m,...pts)=>{
    const g=new T.BufferGeometry(),q=[]
    for(let i=1;i+1<pts.length;i++)q.push(...pts[0],...pts[i],...pts[i+1])
    g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.computeVertexNormals();mesh(g,m)
 }
 function lamp(x,y,d,c,power,reach,gateLamp=false){
   const l=new T.PointLight(c,power,reach,1.9)
   l.userData.gateLamp=gateLamp
   l.position.set(...pt(x,y,d));root.add(l)
 }
 for(const s of [-1,1]){
    const pos=(u,y,d)=>pt(s*u,y,d)
    const face=(arr,d,h,m,b)=>p(arr.map(([u,y])=>[s*u,y]),d,h,m,b)
    const run=(a,b,w,t,m)=>beam(pos(...a),pos(...b),w,t,m)
    const box=(u,v,a,b,d,e,m,r=.008)=>face([[u,a],[v,a],[v,b],[u,b]],d,e,m,r)
    const bolt=(u,y,d,size)=>{
       pin(pos(u,y,d-.012),pos(u,y,d+.012),size*1.19,'seal')
       pin(pos(u,y,d+.012),pos(u,y,d+.032),size,'iron',10)
       pin(pos(u,y,d+.031),pos(u,y,d+.038),size*.52,'void',6)
    }
    const marks=(u,y,d,n,step,w,h)=>{
       for(let k=0;k<n;k++){
          const a=u+k*step
          face([[a,y],[a+w,y],[a+w+.016,y+h],[a+.016,y+h]],d,d-.015,'light',.002)
       }
    }
    // Face of each retracting leaf. The raised perimeter leaves a wine field.
    const leafStart=root.children.length
    face([[.128,.16],[.171,2.73],[1.29,3.59],[1.46,3.53],[1.47,.29],[.68,.29],[.57,.16]],.086,.06,'oak',.006)
    face([[.151,.21],[.20,2.70],[1.275,3.53],[1.419,3.482],[1.415,.34],[.652,.34],[.556,.21]],.093,.064,'gateWine',.01)
    face([[.199,2.94],[1.314,3.78],[1.4,3.74],[.151,2.81]],.101,.076,'bronze',.005)
    face([[.11,3.028],[1.219,3.894],[.151,3.914]],.115,.054,'hull')
    face([[.136,3.158],[.703,3.61],[.715,3.705],[.149,3.70]],.126,.105,'seal',.004)
    for(let i=0;i<3;i++)face([[.18+.09*i,3.282+.079*i],[.226+.09*i,3.317+.079*i],[.255+.09*i,3.596],[.208+.09*i,3.596]],.13,.116,'iron',.003)
    face([[.127,.05],[1.736,.05],[1.696,.814],[1.357,.75],[.91,.412],[.099,.376]],.16,.067,'joint')
    face([[.157,.102],[1.659,.102],[1.649,.701],[1.38,.665],[.946,.353],[.14,.297]],.177,.15,'hull')
    for(const y of [.48,1.89,3.14]){
       face([[.037,y],[.105,y+.044],[.105,y+.39],[.033,y+.34]],.126,.075,'iron',.003)
       box(.057,.073,y+.089,y+.30,.13,.126,'seal',.001)
    }
    drive.leaf(root.children.slice(leafStart),s)
    // Two shear locks. Angled movable shoes reach from the jamb into the
    // leaf pockets. Only the loaded edge of each key has a bright rub.
    for(const [y,n] of [[1.055,1],[2.617,-1]]){
      const f=(a,d,e,m,r=.012)=>face(a.map(([u,v])=>[u,y+v*n]),d,e,m,r)
      const socketStart=root.children.length
      f([[.71,-.1],[.93,.163],[1.78,.163],[1.78,-.196],[1.02,-.196]],.118,.084,'void')
      f([[.805,-.085],[.962,.094],[1.56,.094],[1.56,-.119],[.971,-.119]],.154,.122,'pipe')
      f([[.902,-.084],[.991,.048],[1.521,.048],[1.521,-.077]],.169,.149,'bronze',.007)
      f([[1.034,-.022],[1.081,.01],[1.57,.01],[1.57,-.022]],.174,.161,'trim',.003)
      drive.leaf(root.children.slice(socketStart),s)
      const keyStart=root.children.length
      f([[1.25,-.115],[1.382,.195],[2.18,.24],[2.19,-.188],[1.71,-.271]],.302,.09,'joint',.023)
      f([[1.32,-.091],[1.426,.133],[2.172,.18],[2.185,-.14],[1.764,-.201]],.354,.302,'plate')
      f([[1.46,.046],[1.515,.08],[1.877,.097],[1.798,-.118],[1.51,-.062]],.367,.35,'seal',.005)
      f([[1.49,.029],[1.54,.055],[1.804,.065],[1.762,-.085],[1.551,-.04]],.375,.362,'hull',.004)
      f([[1.155,-.064],[1.227,.124],[1.538,.091],[1.526,-.15],[1.344,-.221]],.387,.185,'seal')
      f([[1.122,-.065],[1.236,.119],[1.472,.074],[1.446,-.153],[1.253,-.156]],.412,.283,'iron',.009)
      f([[.87,-.061],[.985,-.121],[1.341,.009],[1.277,.112],[.931,.017]],.446,.39,'rub',.009)
      f([[.927,-.045],[.995,-.066],[1.282,.04],[1.251,.072]],.452,.434,'trim',.002)
      f([[.879,-.082],[.91,.026],[1.015,.008],[1.013,-.104],[.932,-.132]],.417,.128,'bronze',.009)
      bolt(.963,y-.036*n,.456,.048)
      bolt(1.281,y+.049*n,.451,.06)
      bolt(1.97,y,.356,.069)
      drive.key(root.children.slice(keyStart),s)
    }
    // Slide frame and rack for the recessed inspection optics.
    const u=2.665,Y=s===1?1.573:2.991
    face([[1.94,-.12],[2.185,1.14],[2.15,4.11],[2.48,4.47],[3.41,4.47],[3.09,.15]],.35,-1.05,'joint',.038)
    box(u-.41,u+.405,.022,4.05,.405,.27,'void')
    for(const t of [-1,1]){
       const e=u+t*.32
       box(e-.093,e+.093,.016,4.31,.518,.277,'hull',.019)
       box(e-.045,e+.045,.193,4.18,.545,.51,'iron',.008)
       box(e-.022,e+.022,.292,4.11,.554,.54,'seal',.003)
       const b=u+t*.169
       box(b-.035,b+.035,.11,4.139,.466,.4,'bronze',.004)
       box(b-.01,b+.01,.22,4.11,.474,.46,'trim',.002)
    }
    for(let k=0;k<34;k++){
      const a=.236+k*.115
      box(u-.089,u+.089,a,a+.053,.461,.402,'shoulder',.005)
    }
    for (const v of [.0,3.90]){
       face([[u-.47,v],[u+.48,v],[u+.435,v+.302],[u-.336,v+.3]],.63,.32,'plate',.025)
       box(u-.15,u+.15,v+.085,v+.211,.652,.62,'pipe')
    }
    const headStart=root.children.length
    const q=(a,b,d)=>pos(u+a,Y+b,d)
    const body=(arr,d,e,m,r=.01)=>face(arr.map(([a,b])=>[u+a,Y+b]),d,e,m,r)
    body([[-.55,-.24],[-.382,-.39],[.437,-.39],[.535,.207],[.3,.389],[-.524,.354]],.731,.465,'joint',.026)
    for(const t of [-1,1]){
       const c=t*.426
       body([[c-.144,-.239],[c+.105,-.239],[c+.14,.235],[c+.088,.295],[c-.135,.295]],.838,.461,'plate')
       body([[c-.109,-.209],[c+.049,-.209],[c+.091,.185],[c+.051,.234],[c-.109,.234]],.852,.831,'joint',.005)
       for(const y of [-.113,.131])bolt(u+c-.024,Y+y,.849,.055)
    }
    // Hood folded over a small objective. The back is much deeper than the
    // nose. Faceted cheeks keep the carriage protected from either side.
    const ring=(d,x,b,t)=>[q(-x,b+.069,d),q(-x+.079,b,d),q(x-.079,b,d),q(x,b+.069,d),q(x,t-.073,d),q(x-.092,t,d),q(-x+.092,t,d),q(-x,t-.073,d)]
    const rows=[ring(.725,.443,-.261,.335),ring(1.02,.559,-.23,.374),ring(1.58,.46,-.143,.203),ring(1.704,.421,-.112,.158)]
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i]
      for(let j=0;j<8;j++)plate(['plate','joint','plate','shoulder','iron','plate','iron','hull'][j],a[j],a[(j+1)%8],b[(j+1)%8],b[j])
    }
    plate('seal',...rows.at(-1))
    for(const t of [-1,1]){
       const front=[q(.52*t,.132,.763),q(.632*t,.333,1.024),q(.558*t,.119,1.815),q(.447*t,.164,1.935)]
       const lid=[q(0,.395,.73),q(0,.47,1.103),q(0,.256,1.826),q(0,.231,1.95)]
       const edge=front.map(([x,y,z])=>[x,y-.053,z+.017])
       for(let k=1;k<4;k++){
          plate(k===1?'hull':'plate',front[k-1],lid[k-1],lid[k],front[k])
          plate('iron',front[k-1],front[k],edge[k],edge[k-1])
       }
       plate('mantle',lid[3],front[3],edge[3],q(0,.168,1.94))
       plate('joint',q(0,.168,1.94),edge[3],edge[2],edge[1],q(0,.23,1))
       plate('hull',edge[1],edge[2],q(t*.48,-.102,1.473),q(t*.54,-.243,1.032))
       plate('mantle',edge[1],q(t*.54,-.243,1.032),q(t*.511,-.195,.784),edge[0])
       plate('plate',edge[2],q(t*.47,-.111,1.706),q(t*.48,-.102,1.473))
       plate('joint',edge[2],edge[3],q(t*.413,.067,1.707),q(t*.47,-.111,1.706))
       plate('joint',edge[1],q(t*.48,-.102,1.473),q(t*.493,-.145,1.49),q(t*.55,-.227,1.015))
       plate('plate',q(t*.55,-.227,1.015),q(t*.493,-.145,1.49),q(t*.39,-.138,1.541),q(t*.42,-.239,1.03))
       plate('bronze',q(t*.55,-.185,1.015),q(t*.493,-.104,1.498),q(t*.493,-.145,1.49),q(t*.55,-.227,1.015))
    }
    body([[-.492,-.135],[.477,-.135],[.4,-.246],[-.36,-.26]],1.793,1.131,'mantle',.018)
    body([[-.358,-.103],[.324,-.103],[.397,.109],[-.281,.131]],1.723,1.666,'bronze',.004)
    body([[-.337,-.078],[.30,-.078],[.369,.09],[-.267,.103]],1.74,1.703,'glass',.002)
    body([[-.17,-.004],[.296,-.004],[.301,.024],[-.16,.024]],1.751,1.73,'light',.002)
    body([[.046,-.019],[.078,-.019],[.087,.041],[.057,.041]],1.758,1.735,'white',.003)
    for(let k=0;k<3;k++){
       const b=-.44+k*.109
       body([[b,-.104],[b+.063,-.104],[b+.194,.131],[b+.12,.131]],1.817-.024*k,1.722,k%2?'mantle':'iron',.006)
    }
    flare(...q(.062,.011,1.787),.68,.34,0xff770a,.46)
    lamp(s*(u+.07),Y+.08,2.03,0xffb05b,.68,1.42)
    // The two protected side apertures face across the threshold.
    const a=u-.485
    pin(pos(a-.056,Y,1.46),pos(a+.082,Y,1.46),.073,'iron')
    pin(pos(a-.067,Y,1.46),pos(a+.072,Y,1.46),.055,'seal')
    pin(pos(a-.07,Y,1.46),pos(a-.067,Y,1.46),.027,'light')
    carriage(root.children.slice(headStart),Y)
    for(let k=0;k<3;k++)box(u+.29,u+.351,.75+k*.116,.781+k*.116,.57,.54,'light',.003)
    // High retaining sleeve and the supporting cheek of the portal.
    face([[1.715,3.32],[1.863,4.572],[3.96,4.54],[3.27,3.932],[2.016,3.914]],.775,.19,'hull',.028)
    face([[1.984,4.016],[2.208,4.42],[3.58,4.42],[3.149,4.032]],.821,.732,'plate',.022)
    face([[2.268,4.119],[2.324,4.236],[3.213,4.236],[3.051,4.119]],.846,.809,'seal',.007)
    marks(2.389,4.149,.852,4,.126,.085,.059)
    // The large slanted land flanking the rails contains contactors, behind
    // four matched cooling vanes with a common bronze drive link.
    const startBank=root.children.length
    const bay=(a,d,e,m,b=.012)=>face(a.map(([u,y])=>[u+3.38+.405*y,y]),d,e,m,b)
    bay([[-.3,-.42],[3.36,-.42],[3.36,4.801],[-.27,4.801]],.18,-.873,'hull',.039)
    bay([[.038,.53],[2.911,.53],[2.911,3.551],[.038,3.551]],.241,.125,'void',.029)
    for(const v of [.651,3.278]){
      bay([[-.162,v],[3.127,v],[3.102,v+.136],[-.165,v+.136]],.336,.151,'iron',.011)
      bay([[.122,v+.028],[2.828,v+.028],[2.873,v+.079],[.165,v+.079]],.343,.324,'bronze',.003)
    }
    for(let j=0;j<15;j++){
       let t=.126+j*.182
       bay([[t,.79],[t+.084,.79],[t+.084,3.26],[t,3.26]],.296,.24,'hull',.008)
    }
    for(const y of [1.198,2.84])run([3.42+.405*y,y,.424],[6.319+.405*y,y,.424],.083,.114,'bronze')
    for(let i=0;i<4;i++){
       const a=.137+i*.658
       bay([[a+.005,.83],[a+.49,1.071],[a+.512,2.689],[a+.381,3.21],[a+.073,3.152],[a-.037,1.67]],.62,.259,'joint',.022)
       bay([[a+.034,.972],[a+.388,1.19],[a+.408,2.845],[a+.011,3.142],[a+.004,1.32]],.734,.587,'plate',.026)
       bay([[a+.054,1.331],[a+.398,1.583],[a+.406,2.779],[a+.027,3.057]],.764,.72,'shoulder',.013)
       bay([[a+.083,1.536],[a+.127,1.573],[a+.126,2.774],[a+.079,2.835]],.785,.76,'joint',.004)
       const xx=3.38+a+.495+.405*1.242
       bolt(xx,1.242,.645,.083)
    }
    bay([[-.28,-.11],[3.16,-.11],[2.968,.441],[2.018,.735],[.04,.51]],.638,.131,'shoulder',.028)
    bay([[-.18,3.65],[2.096,3.45],[3.187,3.519],[3.203,4.53],[-.18,4.53]],.823,.143,'mantle',.042)
    bay([[.275,3.725],[1.968,3.556],[1.908,3.817],[.338,3.966]],.882,.80,'seal')
    bay([[.449,3.775],[1.687,3.651],[1.678,3.715],[.446,3.841]],.899,.866,'lamp',.006)
    lamp(s*5.926,3.61,1.189,0xffc693,3.4,4.7,true)
    // Long abutments run down into two compact impact pads.
    for(const v of [-.48,3.17]){
       const a=v
       bay([[a,-.21],[a+.353,-.21],[a+.42,4.65],[a,4.65]],.78,-.312,'joint',.038)
       bay([[a+.057,.02],[a+.306,.186],[a+.31,2.184],[a+.045,2.626]],.88,.7,'mantle',.018)
       bay([[a+.056,2.733],[a+.304,2.299],[a+.384,4.588],[a+.09,4.435]],.88,.72,'plate',.019)
       bay([[a-.099,-.062],[a+.566,-.062],[a+.512,.623],[a-.039,.541]],1.127,.45,'plate',.028)
       bay([[a+.026,.14],[a+.38,.14],[a+.334,.342],[a+.038,.353]],1.156,1.10,'joint')
    }
    bank(root.children.slice(startBank),s)
 }
 // Connecting drive housing under the lintel, with a short triplet of lamps.
 p([[-1.54,4.043],[-1.16,4.591],[1.17,4.591],[1.527,4.043],[.97,3.985],[-.957,3.985]],.393,.183,'joint',.017)
 p([[-1.3,4.451],[1.30,4.451],[1.089,4.115],[-1.083,4.115]],.452,.376,'plate',.019)
 p([[-1.008,4.346],[1.013,4.346],[.887,4.144],[-.865,4.144]],.461,.419,'seal',.008)
 for(let i=-1;i<=1;i++){
    let u=i*.428
    p([[u-.185,4.211],[u+.17,4.211],[u+.193,4.295],[u-.162,4.295]],.472,.454,'lamp',.004)
 }
 lamp(0,3.984,1.178,0xffb35c,2.89,3.4,true)
}
