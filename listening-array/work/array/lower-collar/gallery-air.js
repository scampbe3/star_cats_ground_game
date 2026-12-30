import * as T from 'three'
import {fittings,pressureDial} from './instruments.js'
import {walkY} from './outer.js'

// Local +Z faces the well. Keep the working parts behind the projecting
// ribs, and attach only the moving pieces outside the room's static batch.
function movingFrame(wall,scene){
  wall.updateWorldMatrix(true,false)
  const group=new T.Group()
  wall.matrixWorld.decompose(group.position,group.quaternion,group.scale)
  scene.add(group)
  return group
}

export function pump(wall,scene,mat){
  const {poly,pipe,drum,block}=fittings(wall,mat)
  const outline=[[-1.47,1.04],[-1.85,1.46],[-1.85,3.12],[-1.27,3.76],
    [1.27,3.76],[1.85,3.12],[1.85,1.46],[1.47,1.04]]
  poly(outline,.04,.07,'metal',.008)
  poly(outline.map(([x,y])=>[x*.96,2.4+(y-2.4)*.95]),.069,.087,'deep',0)
  const dials=new T.Group()
  dials.position.z=.149
  dials.scale.set(1.24,1.24,.4)
  wall.add(dials)
  const moving=movingFrame(dials,scene),needles=[]
  for(const s of [-1,1]){
    const panel=(pts,a,b,m)=>poly(pts.map(([x,y])=>[s*x,y]),a,b,m,.006)
    panel([[.07,1.18],[1.36,1.18],[1.67,1.55],[1.67,2.37],[.82,2.37]],.085,.105,'wine')
    // Supply and return pipes bend into the two pressure taps.
    drum(.56*s,3.26,.135,.066,2.87,'copper','y',16)
    pipe([[1.47*s,4.68,.133],[1.47*s,3.61,.133],[1.47*s,2.93,.133],
          [1.44*s,2.76,.133],[1.3*s,2.69,.133],[.96*s,2.69,.133],[0,2.69,.133]],.046,'copper')
    for(const h of [3.89,2.93]){
      drum(1.47*s,h,.133,.065,.096,'metal','y',12)
      drum(.56*s,h+.18,.135,.089,.12,'metal','y',12)
    }
    drum(.56*s,2.69,.146,.105,.133,'metal','z',8)
    drum(.56*s,2.69,.218,.058,.034,'bronze','z',8)
    block(.56*s,3.34,.148,.37,.62,.18,'metal')
    for(const y of [3.09,3.59])block(.56*s,y,.237,.32,.031,.014,'bronze')
    block(.56*s,3.34,.24,.085,.269,.012,'ember')
    for(const h of [1.44,1.59,1.74])block(1.22*s,h,.116,.39,.058,.034,'seal')
    const needle=pressureDial(dials,moving,mat,s*.56/1.24,1.81/1.24,0)
    needle.name='Gallery pressure needle'
    needles.push(needle)
  }
  drum(0,1.81,.132,.047,1.12,'copper','x',12)
  drum(0,2.25,.132,.054,.91,'copper','y',12)
  for(const y of [1.81,2.69])drum(0,y,.145,.093,.118,'metal','z',8)
  return (time,stroke)=>{
    needles[0].rotation.z=1.11-2.33*stroke
    needles[1].rotation.z=.74-1.6*stroke
  }
}

export function extractor(wall,scene,mat){
  const {poly,drum,flare,mesh}=fittings(wall,mat)
  const y=2.51
  for(const s of [-1,1]){
    const plate=(p,z,d,m)=>poly(p.map(([x,h])=>[s*x,h+y]),z,d,m,.008)
    plate([[.13,-1.35],[1.48,-1.35],[2.16,-.55],[2.16,.55],[1.27,1.35],[.13,1.35]],.04,.085,'metal')
    plate([[.59,-1.27],[1.4,-1.27],[2.07,-.5],[2.07,.51],[1.24,1.27],[.59,1.27]],.082,.108,'wine')
    for(const a of [-1,1]){
      drum(1.29*s,y+a*.92,.122,.048,.027,'edge','z',6)
      drum(1.29*s,y+a*.92,.138,.024,.012,'seal','z',6)
    }
    for(let i=-1;i<=1;i++){
      const h=i*.22
      plate([[1.36,h],[1.88,h],[1.78,h+.09],[1.33,h+.09]],.107,.126,'seal')
    }
  }
  drum(0,y,.08,1.33,.076,'seal','z',12)
  drum(0,y,.114,1.19,.041,'copper','z',32)
  mesh(new T.RingGeometry(1.16,1.186,36),'bronze').position.set(0,y,.138)
  drum(0,y,.134,1.106,.019,'deep','z',32)
  // A warm ring behind the impeller shows the blades passing the stays.
  mesh(new T.RingGeometry(.64,.98,36),'ember').position.set(0,y,.146)
  const vanes=[]
  for(let i=0;i<9;i++){
    const a=i*2*Math.PI/9
    vanes.push(new T.Shape([[.14,-.055],[.6,-.12],[1.022,-.35],[1.082,.045],
      [.76,.181],[.42,.144],[.14,.056]].map(p=>new T.Vector2(...p).rotateAround(new T.Vector2(),a))))
  }
  const rotor=new T.Mesh(new T.ExtrudeGeometry(vanes,{depth:.017,bevelEnabled:false}),mat.side)
  rotor.name='Gallery impeller'
  rotor.position.set(0,y,.15)
  movingFrame(wall,scene).add(rotor)
  for(const r of [.61,1.062])mesh(new T.TorusGeometry(r,.024,6,36),'metal').position.set(0,y,.201)
  for(let i=0;i<6;i++){
    const bar=poly([[.18,-.077],[1.19,-.03],[1.19,.03],[.18,.077]],.177,.212,'blade',.008)
    bar.position.y=y
    bar.rotation.z=i*Math.PI/3
  }
  drum(0,y,.19,.282,.088,'metal','z',8)
  drum(0,y,.234,.174,.023,'bronze','z',8)
  drum(0,y,.248,.114,.009,'seal','z',8)
  flare(0,y,.26,3.7,3.7,0xff8139,.113)
  return time=>{rotor.rotation.z=-time*.84}
}

// Light enters from above the open chasm and slips beneath the lip of
// the hood. The ceiling slots, shafts, dust and bands on the floor all
// use the same wall-relative positions, including on the angled span.
export function lightWell(wall,mat,slots){
  const {block,flare}=fittings(wall,mat)
  wall.updateWorldMatrix(true,false)
  const point=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(wall.matrixWorld)
  const roof=13-walkY,offset=-3.92
  const along=new T.Vector3(1,0,0).transformDirection(wall.matrixWorld)
  const angle=Math.atan2(-along.z,along.x)
  block(offset,roof-.074,14.1,4.92,.16,3.21,'metal')
  block(offset,roof-.162,14.1,4.51,.036,2.86,'seal')
  for(let i=-1;i<=1;i++){
    const x=i*1.29
    const start=point(x+offset,roof-.21,14.1)
    const foot=point(x,0,2.49)
    slots.push({start,foot,angle})
    const spill=flare(x,.024,2.49,1.22,5.02,0xffbc77,.46,true)
    spill.rotation.z=.325
  }
  flare(0,.021,2.48,6.84,5,0xffad61,.18,true)
  flare(0,1.73,.058,5.58,5.66,0xffac61,.138)
}

export function galleryIvy(wall,vine,growth,span){
  const hand=span===1?-1:1
  // Two separate roots, one over the copper drip edge and one tucked
  // under the wall plate. Leave the lower half of the sightline clear.
  const length=[1,1.22,.71][span]
  const trail=(path,size,z)=>vine(wall,path.map(([x,y])=>[hand*x,5+(y-5)*length]),size,z)
  trail([[-2,5.69],[-1.61,5.38],[-.84,5.28],[-.58,4.81],[-.65,4.29],[-.4,3.94]],.3,3.19)
  trail([[-.77,5.25],[-.17,5.07],[.22,4.74],[.56,4.71],[.71,4.39]],.23,3.18)
  if(span===2){
    // Follow the outer edge of the meter panel, clear of the copper feeds.
    trail([[2.01,4.9],[2.32,4.18],[2.06,3.48],[2.32,2.94],[2.19,2.11]],.34,.41)
    trail([[2.32,4.18],[1.89,4.04],[1.8,3.62]],.24,.41)
  }else{
    trail([[1.41,4.9],[1.61,4.25],[1.03,3.76],[1.12,2.65],[.57,2.1],[.66,1.34]],.4,.412)
    trail([[1.14,3.96],[.25,3.83],[-.34,3.39],[-1.14,3.36],[-1.31,2.91]],.32,.41)
    trail([[1.1,3.21],[1.7,2.77],[1.72,2.14]],.27,.413)
  }
  const along=new T.Vector3(1,0,0).transformDirection(wall.matrixWorld)
  const back=new T.Vector3(0,0,-1).transformDirection(wall.matrixWorld)
  growth.patch(wall.localToWorld(new T.Vector3(.24*hand,.012,.95)).toArray(),along.toArray(),back.toArray(),
    [[-1.82,.56],[-1.38,.04],[-.36,-.09],[.78,-.71],[1.27,-.5],[.88,.02],[1.89,.29],[2.01,.57]],.204,74+span)
}
