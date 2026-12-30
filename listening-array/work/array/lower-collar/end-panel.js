import {toolkit} from '../crosscut/kit.js'
import {riser} from './gallery.js'

// Follow the two sides of the bypass down the blind wall into the mist.
// Only the shallow flanges reach the deck. Both elbows hang over the drop.
function bypass(group,mat){
  const {T,mesh,poly}=toolkit(group,mat)
  const panel=(l,r,b,t,z,d,m)=>poly([[l,b],[r,b],[r,t],[l,t]],z,d,m,.015)
  poly([[-7.67,-27],[-3.83,-27],[-3.83,3.86],[-2.21,3.86],[-2.21,4.77],
        [-6.53,4.77],[-7.67,3.58]],.01,.08,'wellRecess',0)
  poly([[-8.35,-28],[-7.43,-26.26],[-7.43,3.38],[-6.27,4.62],[-.54,4.62],
        [-.54,5.15],[-6.63,5.15],[-8.35,3.49]],.01,.46,'metal',0)
  poly([[-7.46,3.88],[-6.3,4.98],[-.62,4.98],[-.62,4.92],[-6.26,4.92]],.46,.48,'copper',0)
  for(const [x,y] of [[-6.5,2.85],[-5.11,1.69]]){
    const r=.226,z=.46,bend=.77
    const vertical=riser(r,[-26,-16,-8,-1,y-bend],.142,16)
    mesh(vertical,'riser').position.set(x,0,z)
    const elbow=mesh(new T.TorusGeometry(bend,r,12,10,Math.PI/2),'copper')
    elbow.rotation.z=Math.PI/2
    elbow.position.set(x+bend,y-bend,z)
    const tube=mesh(riser(r,[x+bend,-2.71],.108,16),'riser')
    tube.rotation.z=-Math.PI/2
    tube.position.set(0,y,z)
    panel(-2.76,-2.56,y-.36,y+.36,.045,.836,'metal')
    panel(-2.59,-2.07,y-.18,y+.18,.06,.33,'copper')
    panel(-2.19,-1.98,y-.245,y+.245,.06,.407,'metal')
  }
  for(const y of [-1,-8,-16,-26]){
    poly([[-7.51,y+.26],[-4.16,y+.26],[-4.5,y-.26],[-7.51,y-.26]],.063,.79,'wellCap',0)
    for(const x of [-6.06,-5.81])panel(x,x+.151,y-.06,y+.06,.78,.812,'ember')
  }
}

// The paired risers feed a single pressure regulator at the blind end
// of the gallery. Its axis points out of the wall, along the last span.
export function endPanel(group,mat){
  bypass(group,mat)
  const {T,mesh,poly,flare}=toolkit(group,mat)
  const axis=2.27
  function drum(x,y,z,r,length,m,vertical=false,n=24){
    const body=mesh(new T.CylinderGeometry(r,r,length,n),m)
    body.position.set(x,y,z)
    if(!vertical)body.rotation.x=Math.PI/2
  }
  const casing=(w,h,cut,a,b,m)=>poly([
    [-w,axis-h+cut],[-w+cut,axis-h],[w-cut,axis-h],[w,axis-h+cut],
    [w,axis+h-cut],[w-cut,axis+h],[-w+cut,axis+h],[-w,axis+h-cut]
  ],a,b,m,.016)
  casing(2.15,1.69,.57,0,.092,'metal')
  casing(2.07,1.61,.53,.09,.12,'copper')
  casing(2.04,1.58,.52,.118,.146,'seal')
  for(const side of [-1,1]){
    const x=side*1.61
    const plate=(pts,a,b,m)=>poly(pts.map(([u,v])=>[side*u,axis+v]),a,b,m,.014)
    plate([[.62,-1.48],[1.44,-1.48],[1.92,-1],[1.92,1],[1.44,1.48],[.62,1.48],[1.23,0]],.145,.18,'wine')
    drum(x,1.22,.245,.101,2.44,'copper',true,12)
    for(const y of [.16,.61,1.85])drum(x,y,.245,.136,.134,'metal',true,12)
    const feed=mesh(new T.CylinderGeometry(.108,.108,.68,12),'copper')
    feed.rotation.z=Math.PI/2
    feed.position.set(1.26*side,axis,.25)
    drum(x,axis,.237,.246,.245,'metal',false,8)
    drum(x,axis,.37,.176,.041,'bronze',false,8)
    drum(x,axis,.4,.116,.041,'deep',false,8)
    plate([[1.06,.93],[1.31,.23],[1.89,.33],[1.89,.91],[1.44,1.37]],.17,.294,'metal')
    for(let i=0;i<3;i++){
      const y=.49+.156*i
      plate([[1.42,y],[1.72,y],[1.72,y+.049],[1.39,y+.049]],.292,.32,'black')
    }
  }
  drum(0,axis,.211,1.25,.136,'metal')
  drum(0,axis,.285,1.13,.053,'copper')
  drum(0,axis,.316,1.064,.046,'deep')
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    const spoke=poly([[.23,-.116],[.86,-.039],[.9,.115],[.25,.069]],.334,.401,'edge',.009)
    spoke.position.y=axis
    spoke.rotation.z=a
    drum(1.184*Math.cos(a),axis+1.184*Math.sin(a),.286,.043,.045,'seal',false,6)
  }
  mesh(new T.TorusGeometry(.89,.076,8,32),'bronze').position.set(0,axis,.392)
  drum(0,axis,.388,.347,.12,'metal',false,8)
  drum(0,axis,.452,.222,.03,'copper',false,8)
  for(const x of [-.206,0,.206]){
    mesh(new T.BoxGeometry(.142,.077,.042),'light').position.set(x,axis+1.395,.163)
  }
  flare(0,axis+1.395,.197,1.62,.65,0xff861f,.48)
}
