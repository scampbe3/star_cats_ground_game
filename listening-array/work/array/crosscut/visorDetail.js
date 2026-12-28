// The front bevels are two triangulated shutter shells. Project the moving
// bearing covers onto the existing crease lines to keep the nose razor thin.
export function visorDetail({T,root,mesh,beam,poly,mat,flare},folds){
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const tri=(key,...f)=>{
   const p=[]
   for(let i=1;i<f.length-1;i++)p.push(...f[0],...f[i],...f[i+1])
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   mesh(g,key)
 }
 for(const [id,wing] of folds.entries()){
   for(let i=1;i<5;i++){
      const j=1,A=wing[i-1][j],B=wing[i][j],C=wing[i-1][j+1],D=wing[i][j+1]
      function patch(p,m,h){
        if(i===1 && id===0 && h>.02)p=p.map(([u,v])=>[.618+u*.605,.284+v*.78])
        // Split bent strips before clipping so no triangle bridges the open corner.
        const pieces=p.length<6?[p]:T.ShapeUtils.triangulateShape(p.map(x=>new T.Vector2(...x)),[]).map(f=>f.map(k=>p[k]))
        for(const piece of pieces)project(piece,m,h)
      }
      function project(p,m,h){
        for(const half of [1,-1]){
          const f=[]
          for(let k=0;k<p.length;k++){
            const a=p[k],b=p[(k+1)%p.length],u=a[0]+a[1]-1,v=b[0]+b[1]-1
            if(u*half>=0)f.push(a)
            if(u*v<0)f.push(mix(a,b,u/(u-v)))
          }
          if(f.length<3)continue
          const face=f.map(([x,y])=>{
            const r=A.map((a,k)=>half<0?a*(1-x-y)+B[k]*x+C[k]*y:B[k]*(1-y)+C[k]*(1-x)+D[k]*(x+y-1))
            r[1]+=h*.79;r[2]-=h
            return r
          })
          tri(m,...face)
        }
      }
      if(i!==4 && !(i===1&&id===0) && !(i===2&&id===1)){
         patch([[.657,.03],[.669,.03],[.811,.731],[.921,.953],[.906,.95],[.79,.738]],'joint',.011)
         patch([[.67,.044],[.672,.044],[.816,.728],[.923,.947],[.916,.939],[.811,.732]],'lip',.019)
      }
      if(i===1){
        // Long, split position light in an armored pocket near the tip.
        patch([[.08,.102],[.49,.102],[.595,.557],[.548,.702],[.298,.699],[.163,.489]],'joint',.026)
        patch([[.096,.117],[.473,.117],[.567,.536],[.534,.649],[.306,.651],[.179,.47]],'mantle',.045)
        patch([[.167,.209],[.453,.209],[.515,.477],[.265,.477]],'seal',.077)
        patch([[.198,.235],[.441,.235],[.479,.402],[.249,.402]],'dark',.089)
        patch([[.231,.281],[.332,.281],[.354,.372],[.258,.372]],'light',.098)
        patch([[.349,.281],[.428,.281],[.45,.372],[.371,.372]],'light',.098)
        patch([[.18,.149],[.479,.149],[.498,.227],[.207,.227]],'plate',.114)
        patch([[.319,.555],[.545,.555],[.54,.591],[.347,.591]],'iron',.081)
        patch([[.119,.48],[.219,.667],[.289,.827],[.472,.827],[.489,.859],[.264,.859]],'joint',.022)
        patch([[.281,.828],[.369,.828],[.385,.845],[.293,.845]],'bronze',.042)
      }
      if(i===2)grille(id,A,B,C,D)
   }
 }
 function grille(id,a,b,c,d){
   // A shallow, rigid cassette straddles the two planes of the armor.
   const [A,B,C,D]=[a,b,c,d].map(q=>new T.Vector3(...q))
   const U=B.clone().sub(A).add(D.clone().sub(C)).multiplyScalar(.5)
   const V=C.clone().sub(A).add(D.clone().sub(B)).multiplyScalar(.5)
   const n=U.clone().cross(V).normalize()
   if(n.z>0)n.negate()
   const center=B.clone().lerp(C,.5).addScaledVector(U,(id ? .604 : .405)-.5).addScaledVector(V,.675-.5)
   const across=U.normalize(),down=V.addScaledVector(across,-across.dot(V)).normalize()
   const straight=(x,y,h)=>center.clone().addScaledVector(across,x+.6*y).addScaledVector(down,y).addScaledVector(n,h).toArray()
   // Find the high side of the fold, then sink the lower edge of the
   // surround through both faces. All seven slats share one datum.
   const planes=[[A,B,C],[B,D,C]].map(t=>new T.Plane().setFromCoplanarPoints(...t))
   let lip=0
   for(const x of [-1.72,1.72])for(const y of [-.78,.78]){
      const point=new T.Vector3(...straight(x,y,0))
      const [h,j]=planes.map(p=>-p.distanceToPoint(point)/p.normal.dot(n))
      const u=(point.x-a[0])/(b[0]-a[0])
      const v=(a[1]+(b[1]-a[1])*u-point.y)/((a[1]-c[1])*(1-u)+(b[1]-d[1])*u)
      lip=Math.max(lip,u+v>1?j:h)
   }
   const at=(x,y,z)=>straight(x,y,z+lip)
   const outline=(w,h,r,z)=>[
     [-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]
   ].map(([x,y])=>at(x,y,z))
   const connect=(a,b,m)=>{
     for(let k=0;k<a.length;k++){
       const j=(k+1)%a.length
       tri(m,a[k],a[j],b[j],b[k])
     }
   }
   const rim=[
     [1.69,.77,.148,-.183],
     [1.69,.77,.148,.016,'joint'],
     [1.63,.71,.123,.058,'dark'],
     [1.592,.672,.107,.058,'seal'],
     [1.54,.62,.088,.112,'plate'],
     [1.405,.526,.048,.112,'mantle'],
     [1.363,.484,.034,.095,'iron'],
     [1.363,.484,.034,.027,'joint']
   ]
   let last
   for(const [w,h,r,z,m] of rim){
      const points=outline(w,h,r,z)
      if(last)connect(last,points,m)
      last=points
   }
   tri('void',...last)
   // Chamfer the blade faces, seat their ends behind the inner lip.
   const section=[[-.088,.026],[.09,.026],[.09,.070],[.051,.094],[-.052,.094],[-.088,.076]]
   for(let k=-3;k<=3;k++){
     const blade=y=>section.map(([x,h])=>at(.363*k+x,y,h))
     const top=blade(-.498),bottom=blade(.498)
     for(const [i,m] of ['seal','joint','shoulder','plate','iron','dark'].entries()){
        const j=(i+1)%section.length
        tri(m,top[i],bottom[i],bottom[j],top[j])
     }
   }
 }
 const underside=(q,h,m,t=.07,r=.009)=>{
   const o=poly(q,h,h+t,m,r)
   o.rotation.x=-Math.PI/2
 }
 // Move ventilation out past the carriers. Stagger the enclosed drives along
 // the two inner tracks so the center of the soffit reads as a single volume.
 for(const s of [-1,1]){
   let shift=6.97,back=s===1?2.71:.597
   const deck=(shape,y,m,t,r)=>underside(shape.map(([u,z])=>[2.5+s*(u+shift),-z-back]),y,m,t,r)
   const cut=(shape,z,w,m,b=.014)=>poly(shape.map(([u,y])=>[2.5+s*(u+shift),y]),z,z+w,m,b)
   const pos=(u,y,z)=>[2.5+s*(u+shift),y,z]
   const run=(a,b,w,h,m)=>beam(pos(...a),pos(...b),w,h,m)
   deck([[.052,1.26],[.65,1.83],[1.596,3.11],[1.063,6.42],[.76,7.26],[.05,6.91]],4.674,'joint',.283,.023)
   deck([[.071,1.427],[.519,1.989],[1.414,3.145],[.961,6.35],[.65,7.004],[.07,6.728]],4.624,'mantle',.081,.016)
   deck([[.188,2.283],[.386,2.525],[1.15,3.303],[.882,4.656],[.158,4.307]],4.592,'dark')
   for(let k=0;k<6;k++){
     let z=2.58+k*.264
     deck([[.166,z],[.42+.113*k,z+.26],[.472+.094*k,z+.435],[.166,z+.109]],4.542,'plate',.111,.008)
   }
   deck([[.157,4.534],[.906,4.938],[.795,5.632],[.158,5.401]],4.568,'seal')
   deck([[.264,4.816],[.764,5.042],[.721,5.373],[.232,5.181]],4.551,'iron')
   deck([[.302,4.912],[.7,5.089],[.672,5.243],[.281,5.086]],4.542,'light',.013,.001)
   shift=1.11;back=0
   // Roller shoes with visible bronze keeper pins and return teeth.
   deck([[1.751,2.606],[2.457,2.254],[2.822,2.765],[2.822,13.341],[2.156,14.015],[1.751,13.704]],4.751,'mantle',.161,.018)
   deck([[2.032,3.275],[2.567,3.005],[2.567,12.423],[2.032,12.869]],4.677,'seal',.101,.009)
   for(const u of [1.855,2.715]){
     deck([[u-.118,2.456],[u+.107,2.721],[u+.107,13.295],[u-.09,13.971]],4.641,'joint',.217,.017)
     run([u,4.617,3.133],[u,4.617,13.203],.055,.074,'iron')
   }
   for(let i=0;i<15;i++){
     const z=5.67+i*.245
     run([2.089,4.649,z],[2.506,4.649,z+.104],.072,.122,'plate')
   }
   for(const z of s<0?[3.57,10.64]:[4.47,11.54]){
      cut([[1.63,4.802],[1.76,4.422],[2.218,4.271],[2.916,4.392],[3.046,4.842]],z,.792,'hull',.034)
      cut([[1.711,4.685],[1.799,4.476],[2.245,4.336],[2.74,4.407],[2.877,4.67]],z-.04,.127,'plate',.015)
      cut([[1.983,4.606],[2.084,4.435],[2.522,4.447],[2.685,4.61]],z-.073,.085,'seal',.009)
      for(let j=0;j<3;j++){
        const u=2.136+.117*j
        cut([[u,4.48],[u+.06,4.48],[u+.083,4.552],[u+.02,4.552]],z-.091,.037,'light',.002)
      }
      deck([[1.833,z+.12],[2.734,z+.12],[2.557,z+.664],[1.951,z+.664]],4.276,'joint',.206)
      deck([[1.999,z+.226],[2.544,z+.226],[2.481,z+.516],[2.071,z+.516]],4.237,'bronze',.065)
   }
   shift=0
   // Enclosed carrier rail, clamped to the outer arch. This aligns with
   // the original moving roof strips between the abutments.
   {
     const z=8.57
     cut([[4.932,4.747],[5.234,4.275],[5.467,4.147],[6.028,4.172],[6.282,4.337],[6.551,4.781]],z-.103,1.01,'mantle',.035)
     cut([[5.088,4.66],[5.42,4.275],[6.084,4.325],[6.352,4.66]],z-.161,.11,'joint')
     cut([[5.387,4.523],[5.484,4.33],[5.996,4.378],[6.109,4.508]],z-.189,.063,'iron')
     deck([[5.402,z],[5.99,z],[6.066,z+.83],[5.386,z+.83]],4.132,'seal',.128)
     deck([[5.508,z+.119],[5.908,z+.119],[5.951,z+.721],[5.548,z+.721]],4.119,'lamp',.054)
     run([5.21,4.278,z+.176],[5.21,4.278,z+.68],.098,.11,'bronze')
   }
 }
 for(const s of [-1,1]){
   const lamp=new T.PointLight(0xffcc98,2.16,4.9,1.78)
   lamp.userData.gateLamp=true
   lamp.position.set(2.5+s*7.51,4.214,5.226+(s===1?2.71:.597));root.add(lamp)
 }
}
