// The upper crossing sits on a load-bearing bulkhead. Its upper courses
// catch the light, then recede into the same shadow as the shaft ribs.
export function bulkhead(ctx,z,half){
 const {box,solid,poly,point,flare}=ctx.local(0,0,z)
 box(0,-10.14,-.165,2*half,19.7,.33,'side')
 solid(-half,half,-17,0,-.33,.09)
 box(0,-.43,.061,2*half,.24,.156,'graphite')
 box(0,-.572,.084,2*half,.065,.142,'metal')
 box(0,-4.1,.022,2*half,.1,.105,'seal')
 for(let j=-6;j<=6;j++){
   const x=1.72*j
   const y=j%2?-.68:-.79
   poly([[x-.827,y],[x+.827,y],[x+.827,-3.6],[x+.58,-3.97],[x-.58,-3.97],[x-.827,-3.6]],
        .001,.073,j%2?'metal':'panel',.012)
   box(x,-9.1,.03,1.645,9.82,.123,'wall')
   box(x,-1.07,.088,.835,.059,.047,'graphite')
 }
 for(const s of [-1,1]){
   const f=(points,a,b,m)=>poly(points.map(([x,y])=>[s*x,y]),a,b,m,.013)
   f([[5.24,-.56],[6.81,-.56],[6.16,-2.36],[6.16,-9.7],[5.24,-9.7]],.091,.537,'graphite')
   f([[5.32,-.62],[6.65,-.62],[6.04,-2.36],[6.04,-9.5],[5.32,-9.5]],.53,.612,'metal')
   f([[5.4,-.69],[6.48,-.69],[6.35,-1.06],[5.4,-1.06]],.61,.639,'wine')
   box(s*5.66,-2.18,.626,.38,.99,.049,'seal')
   box(s*5.66,-2.18,.66,.116,.67,.031,'ember')
   solid(s*5.24,s*6.81,-9.7,-.56,0,.68)
   box(s*3.37,-.451,.175,1.38,.09,.068,'light')
   flare(s*3.37,-.567,.22,3.48,1.37,0xff9234,.41)
   point(s*3.37,-1.11,1.71,7.3,6.9,0xffbc85)
 }
}

// Matching service panels run from each stair to the central hatch.
export function pitLiner(room,run){
 const {box,poly}=room
 for(const sign of [-1,1])for(let i=1;i*3<run-2;i++){
   const x=sign*(i+.5)*3
   const panel=(points,a,b,m)=>poly(points.map(([u,v])=>[x+u,v]),a,b,m,.004)
   panel([[-1.19,.21],[1.19,.21],[1.19,2.53],[.84,2.88],[-.84,2.88],[-1.19,2.53]],-.067,-.029,'graphite')
   panel([[-1.137,.268],[1.137,.268],[1.137,2.49],[.80,2.83],[-.80,2.83],[-1.137,2.49]],-.033,-.012,i%3?'side':'wall')
   box(x,.61,.003,2.21,.058,.032,'metal')
   if(i%4===0){
     box(x,1.91,.015,1.55,.69,.054,'seal')
     for(let j=-1;j<=1;j++)box(x,1.91+.18*j,.071,1.45,.081,.089,'blade')
   }
   if(i%4===1||i%4===2){
     box(x,2.305,.005,1.8,.248,.04,'wine')
     box(x,2.17,.013,1.81,.035,.042,'copper')
   }
 }
}

// Recessed, clipped steel panels flank the entry, with a red haunch and
// a vented upper course where the deck wall meets the tall shaft liner.
export function approachWalls(ctx,arrival=true){
 for(const s of [-1,1]){
   const side=ctx.local(15.6*s,0,0,-s*Math.PI/2)
   const {box,poly,solid,flare}=side
   const spans=arrival?[12.58,16,20.7,22.46,26.48,29.54]:[12.58,19.95]
   for(let i=0;i<spans.length;i++){
     const x=spans[i],h=!arrival||x<17?0:x<22?1.81:2.4
     const post=(a,b,y,w,d,m)=>box(s*x,y,(a+b)*.5,w,d,b-a,m)
     const width=i>=3?.58:.36
     post(-.06,.26,h+3.72,width,7.44,'graphite')
     post(.253,.321,h+3.64,width*.74,7.24,'metal')
     post(.303,.382,h+.39,width+.13,.78,'blade')
     post(.318,.39,h+.798,width+.13,.058,'copper')
     post(.317,.384,h+1.82,width*.73,1.42,'seal')
     post(.376,.41,h+1.82,.108,1.012,'light')
     post(.316,.364,h+3.87,width*.74,.127,'wine')
     post(.316,.362,h+4.04,width*.74,.047,'bronze')
     flare(s*x,h+1.82,.435,1.22,2.26,0xff862e,.37)
     solid(s*x-width*.5-.067,s*x+width*.5+.067,h,h+7.47,-.05,.41)
     if(i===spans.length-1)break
     const a=x+width*.51+.044,b=spans[i+1]-(i>=2?.34:.24),m=(a+b)*.5
     const y=u=>arrival?Math.max(0,Math.min(2.4,(u-17.8)*2.4/4.2)):0
     const l=y(a),r=y(b),t=i>=3?6.02:5.24
     const plate=(points,z0,z1,k)=>poly(points.map(([u,v])=>[s*u,v]),z0,z1,k,.009)
     if(arrival){
       plate([[a,l+.29],[b,r+.29],[b,t-.23],[b-.23,t],[a+.23,t],[a,t-.23]],.008,.055,'graphite')
       plate([[a+.08,l+.39],[b-.08,r+.39],[b-.08,t-.32],[b-.32,t-.083],[a+.32,t-.083],[a+.08,t-.32]],.053,.11,i%2?'side':'wall')
       plate([[a+.095,l+.45],[b-.095,r+.45],[b-.095,r+.65],[a+.095,l+.65]],.111,.139,'metal')
     }
     const crown=t-.138
     plate([[a+.11,crown-.27],[a+.36,crown],[b-.36,crown],[b-.11,crown-.27],[b-.11,crown-.7],[a+.11,crown-.7]],.109,.165,'wine')
     box(s*m,crown-.725,.137,b-a-.22,.028,.063,'copper')
     const high=i>=3?10.4:9.84
     box(s*m,(high+t)/2,.032,b-a,high-t-.14,.083,'side')
     box(s*m,t+.29,.077,b-a,.42,.143,'blade')
     if(b-a>2){
       const w=(b-a)*.58
       box(s*m,t+1.63,.103,w,1.04,.12,'seal')
       for(let k=-2;k<=2;k++)box(s*m,t+1.63+k*.19,.176,w-.1,.081,.102,'metal').rotation.x=-.29
     }
   }
 }
}
