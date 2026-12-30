import * as T from 'three'
import {toolkit} from '../crosscut/kit.js'
import {halfRoom,stairAxis} from './layout.js'

const halfTurn=Math.PI
function frame(parent,x=0,y=0,z=0,yaw=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  g.rotation.y=yaw
  parent.add(g)
  return g
}

// Each assembly faces its own +Z. The console, side recorder and rear
// accumulators can thus share the same bevels and turned brass fittings.
export function fittings(parent,mat){
  const kit=toolkit(parent,mat)
  const block=(x,y,z,w,h,d,m)=>kit.mesh(new T.BoxGeometry(w,h,d),m).translateX(x).translateY(y).translateZ(z)
  function drum(x,y,z,r,h,m,axis='y',n=18,rTop=r){
    const a=kit.mesh(new T.CylinderGeometry(rTop,r,h,n),m)
    a.position.set(x,y,z)
    if(axis==='x')a.rotation.z=-halfTurn/2
    if(axis==='z')a.rotation.x=halfTurn/2
    return a
  }
  function plate(x,y,z,w,h,d,m,b=.012){
    const a=kit.poly([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],0,d,m,b)
    a.position.set(x,y,z)
    return a
  }
  function pipe(path,r,m){
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
    kit.mesh(new T.TubeGeometry(curve,path.length*2,r,8),m)
  }
  return {...kit,block,drum,plate,pipe}
}

function chairs(booth,mat){
  for(const s of [-1,1]){
    const seat=frame(booth,s*2.6,-.54,3.55,s===1?.57:-.16)
    const {drum,plate,poly}=fittings(seat,mat)
    drum(0,.038,0,.385,.076,'seal','y',8,.345)
    drum(0,.087,0,.342,.031,'copper','y',8)
    drum(0,.253,0,.328,.305,'side','y',8,.205)
    drum(0,.391,0,.215,.066,'metal','y',12)
    plate(0,.456,-.409,.862,.111,.806,'seal',.031)
    plate(0,.56,-.434,.816,.139,.681,'wine',.034)
    plate(0,.517,-.451,.8,.018,.042,'red',.004)
    const back=frame(seat,0,.438,.284)
    back.rotation.x=.184
    const trim=fittings(back,mat)
    trim.poly([[-.428,0],[-.426,.91],[-.356,.993],[.356,.993],[.426,.91],[.428,0]],-.036,.074,'seal',.022)
    // Upholstery is visible between the rails on the aisle side, too.
    for(let i=0;i<3;i++){
      const y=.296+i*.266
      trim.plate(0,y,-.15,.755,.206,.16,'wine',.026)
      trim.plate(0,y,.058,.72,.218,.064,'wine',.013)
    }
    trim.plate(0,.951,.048,.722,.024,.069,'copper',.007)
    trim.plate(0,.092,.06,.736,.036,.067,'metal',.009)
    for(const side of [-1,1]){
      trim.plate(.402*side,.42,.052,.058,.82,.096,'metal',.012)
      poly([[side*.362,.46],[side*.45,.443],[side*.45,.62],[side*.399,.62]],.16,.427,'metal',.008)
    }
  }
}

function desk(booth,mat,motion){
  const {poly,drum,block,plate,flare}=fittings(booth,mat)
  const contour=[[-5.16,.47],[-4.8,-.52],[4.8,-.52],[5.16,.47]]
  poly(contour,.94,1.666,'side',.034)
  poly([[-5.0,.359],[-4.66,-.452],[4.66,-.452],[5.0,.359]],1.626,1.736,'wine',.019)
  for(const s of [-1,1]){
    poly([[4.44,-.513],[4.808,-.513],[5.138,.418],[4.72,.418]].map(([x,y])=>[x*s,y]),1.625,2.043,'metal',.026)
  }
  poly([[-1.027,.388],[-.62,-.512],[.62,-.512],[1.027,.388]],1.69,2.267,'metal',.026)
  poly([[-.829,.296],[-.525,-.404],[.525,-.404],[.829,.296]],2.237,2.306,'side',.015)
  for(const y of [-.15,.02]){
    block(0,y,2.313,.51,.107,.031,'seal')
    for(const s of [-1,1])block(.113*s,y,2.334,.18,.052,.026,'light')
  }
  flare(0,-.07,2.36,.96,.71,0xff6b14,.34)
  // The work surface returns towards each chair with a central projecting lever gate.
  const top=[[-4.91,.91],[4.91,.91],[5.183,1.225],[5.183,1.76],[4.226,2.087],
    [1.337,2.321],[.62,2.534],[-.62,2.534],[-1.337,2.321],[-4.226,2.087],[-5.183,1.76],[-5.183,1.225]]
  const slab=(a,b,m)=>{poly(top.map(([x,z])=>[x,-z]),a,b,m,.012).rotation.x=-halfTurn/2}
  slab(.308,.392,'metal')
  slab(.394,.438,'bronze')
  slab(.439,.489,'edge')
  // The sloped instrument panel rises only as far as the window sill.
  const shell=poly([[-1.548,.484],[-.953,.484],[-.953,.865],[-1.266,.865]],-4.89,4.89,'metal',.018)
  shell.rotation.y=halfTurn/2
  const panel=frame(booth,0,.675,1.411)
  panel.rotation.x=-Math.atan(.282/.381)
  const p=fittings(panel,mat)
  for(const [x,w] of [[-3.52,2.32],[-1.57,1.37],[1.77,1.95],[3.773,1.69]]){
    p.plate(x,0,-.025,w,.414,.049,'copper',.009)
    p.plate(x,0,.019,w-.07,.358,.023,'deep',.005)
  }
  for(const [x,count] of [[-3.52,7],[3.773,5]]){
    for(let i=0;i<count;i++){
      p.block(x+(i-(count-1)/2)*.211,.076,.05,.169,.069,.025,'light')
      if(i%3!==2)p.block(x+(i-(count-1)/2)*.211,-.071,.05,.16,.057,.025,'ember')
    }
    p.flare(x,0,.094,2.56,.69,0xff6109,.34)
  }
  // Miniature sleeve profile on the amber telltale and a moving depth marker.
  for(let i=0;i<4;i++){
    const y=.115-i*.075,w=.493-i*.093
    for(const s of [-1,1])p.block(-1.57+s*w/2,y,.048,.013,.08,.009,'light')
    p.block(-1.57,y+.035,.05,w,.013,.009,'light')
  }
  p.block(-1.57,-.149,.05,.223,.013,.009,'light')
  p.block(-1.083,0,.049,.018,.291,.009,'copper')
  p.flare(-1.57,0,.089,1.26,.76,0xff7608,.4)
  const readout=frame(motion,0,.675,1.411)
  readout.rotation.x=panel.rotation.x
  const cursor=fittings(readout,mat).block(-1.083,0,.062,.103,.036,.013,'white')
  for(let i=0;i<4;i++){
    const x=1.14+i*.42
    p.plate(x,0,.036,.178,.277,.046,'metal')
    p.block(x,0,.086,.112,.235,.027,'black')
    const lever=frame(panel,x,0,.083)
    lever.rotation.x=i===1?.72:-.72
    const t=fittings(lever,mat)
    t.block(0,0,.082,.072,.075,.168,'copper')
    t.drum(0,0,.175,.054,.18,'bronze','x',10)
  }
  plate(0,.492,1.598,1.082,.049,.877,'copper')
  plate(0,.513,1.631,.992,.046,.814,'bronze')
  plate(0,.543,1.699,.171,.018,.696,'black',.004)
  for(const s of [-1,1])for(let i=0;i<6;i++)block(.391*s,.562,1.717+i*.128,.092,.011,.025,'seal')
  const arm=drum(0,.797,2.018,.069,.613,'copper')
  arm.rotation.x=-.31
  drum(0,1.086,1.925,.081,.682,'bronze','x')
  for(const s of [-1,1]){
    drum(.32*s,1.086,1.925,.099,.068,'copper','x')
    drum(.268*s,1.086,1.925,.084,.018,'seal','x')
  }
  return stroke=>{cursor.position.y=.137-.274*stroke}
}

// A shallow version of this dial is used on the gallery supply lines.
// Keep the needle outside the fixed armour batch on both installations.
export function pressureDial(parent,moving,mat,x,y,z){
  const {drum,block,flare}=fittings(parent,mat)
  drum(x,y,z,.273,.303,'seal','z',24)
  drum(x,y,z+.161,.238,.062,'bronze','z',24)
  drum(x,y,z+.196,.193,.022,'light','z',24)
  for(let i=-3;i<=3;i++){
    const a=i*.614
    const mark=block(x+.154*Math.sin(a),y+.154*Math.cos(a),z+.212,.012,.042,.009,'side')
    mark.rotation.z=-a
  }
  const pivot=frame(moving,x,y,z+.223)
  fittings(pivot,mat).block(0,.06,0,.023,.179,.014,'seal')
  drum(x,y,z+.233,.033,.031,'metal','z',10)
  flare(x,y,z+.246,.79,.79,0xff680b,.28)
  return pivot
}

function hydraulics(booth,mat,motion){
  const back=frame(booth,0,0,11.8,halfTurn)
  const moving=frame(motion,0,0,11.8,halfTurn)
  const {block,poly,plate,drum,pipe}=fittings(back,mat)
  const surround=(w,h,f,b,m)=>poly([[-w,0],[-w,h-.94],[.94-w,h],[w-.94,h],[w,h-.94],[w,0]],f,b,m,.015)
  surround(3.62,4.016,-.036,.074,'metal')
  surround(3.529,3.946,.065,.108,'copper')
  surround(3.483,3.899,.101,.134,'seal')
  surround(3.354,3.78,.126,.154,'side')
  plate(0,.434,.11,6.995,.811,.474,'metal',.02)
  plate(0,.89,.103,7.113,.095,.525,'edge',.019)
  block(0,.825,.599,7.097,.034,.034,'copper')
  for(const s of [-1,1]){
    const x=s*1.721
    plate(x,.42,.557,3.34,.665,.058,'seal')
    plate(x,.42,.601,3.224,.57,.055,'wine')
    plate(x,.511,.644,.489,.245,.038,'copper',.009)
    plate(x,.511,.674,.413,.175,.019,'deep',.004)
    block(x,.511,.687,.31,.091,.05,'edge')
  }
  drum(0,1.254,.38,.062,5.961,'copper','x',12)
  const needles=[]
  for(let i=0;i<4;i++){
    const x=(i-1.5)*1.47,s=i<2?-1:1
    const bend=x+.632*s
    pipe([[x,3.366,.305],[bend-.15*s,3.366,.305],[bend,3.23,.305],[bend,2.817,.305],
      [bend,1.638,.305],[bend,1.409,.305],[bend-.14*s,1.254,.305],[x,1.254,.305]],.057,'bronze')
    for(const y of [1.726,2.832])drum(bend,y,.305,.083,.073,'metal','y',12)
    drum(x,2.49,.289,.376,1.79,'copper','y',28)
    for(const s of [-1,1]){
      drum(x,2.49+s*.783,.289,.422,.148,'metal','y',24)
      drum(x,2.49+s*.683,.289,.405,.041,'bronze','y',24)
      drum(x,2.49+s*.902,.289,.314,.101,'copper','y',20)
    }
    drum(x,3.517,.221,.165,.31,'seal','y',12)
    needles.push(pressureDial(back,moving,mat,x,1.258,.4))
  }
  return stroke=>needles.forEach((needle,i)=>{needle.rotation.z=1.11-2.33*stroke+i*.116})
}

function recorder(booth,mat,motion){
  const unit=frame(booth,halfRoom,0,stairAxis,-halfTurn/2)
  const moving=frame(motion,halfRoom,0,stairAxis,-halfTurn/2)
  const {poly,block,plate,drum,pipe,flare,mesh}=fittings(unit,mat)
  const casework=(w,h,f,b,m)=>poly([[-w,.41],[-w,h-.53],[.45-w,h],[w-.45,h],[w,h-.53],[w,.41]],f,b,m,.011)
  casework(.962,3.672,-.032,.068,'metal')
  casework(.911,3.617,.061,.097,'copper')
  casework(.874,3.587,.09,.117,'seal')
  plate(0,3.327,.113,.814,.246,.051,'metal')
  for(let i=-1;i<=1;i++)block(.224*i,3.327,.177,.165,.091,.035,'light')
  flare(0,3.327,.211,1.24,.552,0xff6906,.53)
  const cx=-.223,cz=.112
  drum(cx,1.886,cz,.279,1.966,'copper','y',28)
  drum(cx,.732,cz,.135,.469,'metal')
  for(const y of [.904,2.871]){
    drum(cx,y,cz,.319,.143,'metal','y',24)
    drum(cx,y+.073,cz,.308,.028,'bronze','y',24)
    drum(cx,y-.08,cz,.309,.032,'seal','y',24)
  }
  drum(cx,3.002,cz,.238,.122,'copper')
  plate(-.173,.556,.116,.914,.107,.281,'metal')
  for(let i=0;i<2;i++){
    const x=.655-i*.158
    pipe([[x,3.094,.173],[x,1.26,.173],[x,1.133,.173],[x-.121,1.031,.173],[.317,.986,.173],[.317,.812,.173]],.036,'bronze')
    drum(x,2.612,.173,.055,.074,'metal','y',10)
  }
  // The amber trace follows the drum's curvature rather than lying on a flat card.
  for(const y of [1.238,1.859,2.48]){
    const points=[[-.97,.054],[-.74,.054],[-.4,.054],[-.06,.054],[.094,.043],[-.026,-.016],[.015,-.036],[.43,-.036],[.82,-.036]]
    const path=new T.CatmullRomCurve3(points.map(([a,h])=>new T.Vector3(cx+.283*Math.sin(a),y+h,cz+.283*Math.cos(a))))
    mesh(new T.TubeGeometry(path,20,.008,5),'light')
  }
  const slide=frame(moving,0,0,.298)
  const t=fittings(slide,mat)
  t.plate(.56,0,-.138,.342,.175,.142,'metal')
  t.beam([.526,0,.006],[-.143,-.12,.107],.057,.063,'bronze')
  t.drum(.542,0,.012,.041,.046,'copper','z',10)
  t.drum(-.143,-.128,.095,.028,.034,'light','z',8)
  const wheel=frame(moving,.405,.811,.354)
  const wheelKit=fittings(wheel,mat)
  drum(.405,.811,.235,.084,.401,'copper','z')
  mesh(new T.TorusGeometry(.253,.036,8,28),'bronze').position.set(.405,.811,.354)
  for(let i=0;i<3;i++)wheelKit.block(0,0,0,.032,.487,.038,'copper').rotation.z=i*halfTurn/3
  return (time,stroke)=>{
    slide.position.y=2.638-stroke*1.272
    wheel.rotation.z=-stroke*1.55
  }
}

export function instruments(booth,mat,scene){
  // Only the needles and the moving parts of the recorder are kept out
  // of the static room batch and the camera's solid triangle catalogue.
  const motion=new T.Group()
  motion.name='Press instruments'
  motion.position.copy(booth.position)
  motion.quaternion.copy(booth.quaternion)
  scene.add(motion)
  chairs(booth,mat)
  const display=desk(booth,mat,motion)
  const gauges=hydraulics(booth,mat,motion)
  const chart=recorder(booth,mat,motion)
  return (time,stroke)=>{
    display(stroke)
    gauges(stroke)
    chart(time,stroke)
  }
}
