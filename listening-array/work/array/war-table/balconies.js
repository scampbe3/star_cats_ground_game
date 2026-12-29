// The balcony and console profiles use distance from the room axis as X.
export function balconies({kit,slab,line,shadow}){
  const deck=1.52, front=-2.8, inner=12.8, outer=18.2
  const centre=(inner+outer)/2, stationShift=inner+.63-8.61
  for(const side of [-1,1]){
    const plan=pts=>pts.map(([x,z])=>[side*x,z])
    const level=(pts,y0,y1,m,b)=>slab(plan(pts),y0,y1,m,b)
    const profile=(pts,z,w,m,b=.014)=>kit.poly(pts.map(([x,y])=>[side*x,y]),z-w/2,z+w/2,m,b)
    // Face the panel inward, with its local horizontal axis along world Z.
    function fascia(pts,x,d,m,b=.007){
      const f=kit.poly(pts,-side*x,-side*(x+d),m,b)
      f.rotation.y=-Math.PI/2
      return f
    }
    const edge=[[inner,front],[inner,-17.6],[inner+.4,-18],[outer,-18],[outer,front]]
    const lip=[[inner-.095,front+.06],[inner-.095,-17.64],[inner+.36,-18.09],[outer,-18.09],[outer,front+.06]]
    level(edge,-.06,.18,'deep',.019)
    level(edge,.17,deck-.21,'side',.019)
    level(lip,deck-.21,deck-.161,'seal',.009)
    level(lip,deck-.161,deck,'floor',.031)
    line(plan(edge.slice(0,4)),deck+.001,.023,'copper')
    fascia([[-17.6,.1],[front,.1],[front,1.32],[-17.6,1.32]],inner-.03,.05,'seal')
    for(let i=0;i<5;i++){
      const l=-17.53+i*2.94,r=l+2.9
      fascia([[l,.22],[r-.24,.22],[r,1.18],[l+.24,1.18]],inner-.049,.03,'wine')
      fascia([[l-.062,.145],[l+.12,.145],[l+.354,1.31],[l+.172,1.31]],inner-.092,.071,'metal')
    }
    shadow(side*(inner-.06),0,-10.4,2.6,23,0,.75)

    // Flare the run toward the room without stretching the individual risers.
    for(let i=0;i<8;i++){
      const z=front+.4*(8-i), h=deck*(i+1)/8,half=2.61-.19*i
      const l=centre-half,r=centre+half,c=.56-i*.045
      const join=i===7?front+.063:front
      const outline=(inset)=>[[l+inset,join],[l+inset,z-c],[l+c,z-inset],[r-c,z-inset],[r-inset,z-c],[r-inset,join]]
      level(outline(.041),h-.19,h-.075,'side',.008)
      level(outline(.031),h-.078,h-.052,'deep',.004)
      level(outline(0),h-.054,h,'floor',.012)
      line(plan(outline(.042)),h+.0004,.024,'copper')
    }
    shadow(side*centre,0,.38,9,1.54,0,.78)
    for(const dir of [-1,1]){
      const x=centre+dir*1.98
      const f=(pts,m)=>profile(pts.map(([d,y])=>[x+d*dir,y]),front+.014,.05,m)
      f([[-.69,.12],[.72,.12],[.72,1.33],[-.69,1.33]],'seal')
      f([[-.58,.24],[.53,.24],[.53,1.18],[-.58,1.18]],'wine').position.z+=.014
    }

    for(let i=0;i<5;i++){
      // Keep a clear landing before the nearest console and an aisle behind the seats.
      const z=front-3-2.64*i
      const body=(pts,w,m,b,offset=0)=>profile(pts.map(([x,h])=>[stationShift+x,h+deck]),z+offset,w,m,b)
      // Raked high-backed chairs, with the edge of the red upholstery recessed
      // inside the dark steel shell and a separate folded head rest.
      body([[10.04,0],[10.61,0],[10.54,.097],[10.09,.097]],.58,'seal')
      body([[10.21,.078],[10.41,.078],[10.53,.37],[10.31,.37]],.39,'metal')
      body([[9.941,.40],[10.05,.336],[10.56,.336],[10.86,1.397],[10.82,1.47],[10.66,1.47],[10.414,.446],[9.941,.45]],.721,'deep',.024)
      body([[9.947,.442],[10.421,.442],[10.439,.539],[9.984,.573],[9.926,.521]],.663,'wine',.019)
      body([[10.31,.545],[10.438,.50],[10.62,1.196],[10.503,1.197],[10.439,1.123]],.626,'wine',.021)
      body([[10.523,1.257],[10.642,1.25],[10.68,1.42],[10.528,1.42]],.61,'red',.015)
      body([[10.658,1.447],[10.807,1.447],[10.81,1.471],[10.66,1.471]],.694,'copper',.005)
      shadow(side*(stationShift+10.31),deck,z,2.07,1.74,0,.87)

      // The displays face the seats. Only the vented rear covers face the map.
      body([[8.61,0],[9.635,0],[9.616,.105],[8.61,.105]],1.24,'seal',.012)
      body([[8.61,.078],[9.624,.078],[9.624,.176],[9.114,.875],[8.768,.875]],1.19,'metal',.022)
      body([[8.728,.884],[9.108,.884],[9.15,.847],[8.724,.847]],1.21,'edge',.009)
      body([[8.752,.891],[8.797,.891],[8.797,.904],[8.752,.904]],1.18,'copper',.003)
      const u=h=>8.61+(h-.078)*.158/.797
      body([[u(.262)-.024,.262],[u(.262),.262],[u(.625),.625],[u(.625)-.024,.625]],.825,'deep',.007)
      for(let j=-3;j<=3;j++){
        body([[u(.299)-.042,.299],[u(.299)-.021,.299],[u(.585)-.02,.585],[u(.545)-.047,.545]],.036,'blade',.005,j*.108)
      }
      const display=(h1,h2,w,m,dy,offset=0)=>{
        const x=h=>9.624-(h-.176)*.51/.699+dy
        body([[x(h1)-.014,h1],[x(h1),h1],[x(h2),h2],[x(h2)-.014,h2]],w,m,.001,offset)
      }
      display(.243,.802,1.07,'deep',.031)
      display(.365,.766,.968,'black',.041)
      display(.716,.731,.421,'ember',.05,-.207)
      for(let j=0;j<4;j++){
        display(.43+.054*j,.447+.054*j,.32-.052*j,'ember',.05,-.251-.026*j)
        display(.284,.335,.1,j===2?'light':'copper',.051,.39-.151*j)
      }
      for(let j=-1;j<=1;j++)display(.477,.571,.028,'light',.051,.277+.068*j)
      shadow(side*(stationShift+9.04),deck,z,2.39,2.47,0,.92)
    }
  }
}
