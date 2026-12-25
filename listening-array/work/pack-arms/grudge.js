import * as T from 'three'

// Grudge's integral ammo carrier and links ride with the weapon. +Z is forward,
// -X is the shooter's right. Distances follow the Sentinel arm rig in metres.
export function buildWeapon(parts) {
  const root = new T.Group()
  root.name = 'Grudge LMG'
  const {put, block, finish} = parts()
  const carbon = 0x211f22, dark = 0x363136, iron = 0x555157, plate = 0x706862
  const edge = 0x9e8e7d, recess = 0x100f12, rust = 0xb35a28, brass = 0xe2a35d
  const half = Math.PI / 2
  const steel = new T.CylinderGeometry(1, 1, 1, 12)
  function axis(z, r, length, color, y=.11, x=0) {
    put(steel, x, y, z, r, length, r, color, 0, half)
  }
  function pin(x, y, z, r=.006, color=edge, width=.005) {
    put(steel, x, y, z, r, width, r, color, 0, 0, 0, half)
  }
  // A chamfered cast plate described in side elevation.
  function casting(x, w, color, profile, bevel=.002) {
    const shape = new T.Shape(profile.map(([z,y]) => new T.Vector2(-z,y)))
    const geo = new T.ExtrudeGeometry(shape, {
      depth:w, bevelSegments:1, bevelEnabled:bevel>0, bevelThickness:bevel, bevelSize:bevel
    })
    geo.translate(0,0,-w/2)
    put(geo,x,0,0,1,1,1,color,0,0,half)
    geo.dispose()
  }
  function cover(x,y,z,w,h,d,color,r=.002) {
    casting(x,w,color,[[z-d/2,y-h/2],[z+d/2,y-h/2],[z+d/2,y+h/2],[z-d/2,y+h/2]],r)
  }
  // Tapered butt and rubber heel. Keep the underside clear of the wrist.
  casting(0,.071,dark,[[-.205,.132],[-.062,.13],[-.01,.08],[-.155,.069],[-.193,.046],[-.207,.046]],.005)
  cover(0,.093,-.205,.084,.094,.022,carbon,.004)
  cover(0,.138,-.147,.083,.025,.097,iron,.004)
  for (const s of [-1,1]) {
    casting(.036*s,.006,plate,[[-.183,.115],[-.077,.115],[-.085,.089],[-.169,.082]])
    pin(.041*s,.101,-.165,.006,dark)
    pin(.041*s,.102,-.099,.005,dark)
  }
  // Both mechanical hands grasp around these cores.
  casting(0,.052,carbon,[[-.05,-.102],[-.019,.061],[.05,.061],[.013,-.09]],.006)
  cover(0,-.104,-.019,.067,.015,.078,iron,.003)
  for (let i=0; i<4; i++) {
    block(0,-.073+i*.022,-.013+i*.004,.066,.008,.067,dark,0,.19)
  }
  cover(0,.009,.079,.014,.053,.016,carbon)
  block(0,-.026,.061,.022,.012,.073,iron)
  block(0,.009,.046,.012,.044,.012,dark,0,-.2)
  casting(0,.058,carbon,[[.162,.064],[.241,.064],[.252,-.086],[.187,-.094]],.004)
  cover(0,-.092,.219,.072,.019,.078,iron)
  for(let i=0;i<4;i++)block(0,-.061+i*.022,.214-i*.002,.07,.011,.072,dark,0,-.12)

  // Long hinged receiver, feed gate, raised carry handle and vented top cover.
  casting(0,.105,dark,[[-.094,.121],[-.073,.166],[.281,.166],[.338,.146],[.338,.072],
    [.315,.049],[.264,.049],[.234,.034],[.145,.034],[.142,.055],[-.076,.055]],.004)
  casting(0,.109,plate,[[-.083,.124],[-.067,.162],[.137,.162],[.153,.127],[.137,.092],[-.081,.092]],.003)
  cover(0,.168,.058,.088,.021,.227,carbon)
  cover(0,.17,.237,.084,.017,.154,iron)
  for(let i=0;i<4;i++)cover(0,.179,.184+i*.034,.061,.003,.016,recess,.001)
  for(let z of [-.044,.119]) {
    casting(0,.124,iron,[[z-.027,.146],[z-.019,.207],[z+.016,.207],[z+.028,.146]],.004)
    for(const s of [-1,1]) {
      cover(.065*s,.154,z,.005,.047,.046,plate)
      pin(.07*s,.151,z,.006,dark)
    }
  }
  cover(0,.204,.038,.044,.018,.146,carbon,.004)
  cover(0,.214,.038,.04,.004,.125,plate,.001)
  for(const s of [-1,1]) {
    cover(.055*s,.11,.244,.014,.101,.151,plate,.003)
    cover(.065*s,.103,.249,.005,.044,.093,iron,.001)
    cover(.068*s,.091,.249,.003,.006,.07,dark,.0007)
    for(const z of [.185,.303])for(const y of [.075,.145])pin(s*.064,y,z,.005,dark)
    cover(.06*s,.108,.331,.016,.1,.026,iron)
    pin(.071*s,.135,.331,.007,edge)
    for (const z of [-.058,.026,.083])pin(s*.058,.118,z,.004,iron)
    pin(.057*s,.077,-.055,.006,edge)
    // Faded safety slash on the clamp.
    block(s*.064,.143,.229,.003,.02,.008,rust,0,-.45)
    block(s*.064,.143,.247,.003,.02,.008,rust,0,-.45)
  }
  // Low guide below the barrel with a stepped cap.
  cover(0,.049,.323,.08,.039,.131,carbon,.004)
  axis(.401,.027,.181,iron,.021)
  axis(.479,.032,.024,dark,.021)
  axis(.498,.026,.022,plate,.021)
  axis(.51,.012,.006,carbon,.021)
  cover(0,.049,.457,.046,.029,.035,dark)
  axis(.363,.058,.045,iron)
  axis(.388,.05,.02,plate)
  axis(.537,.031,.333,carbon)

  // Actual perforations in the octagonal barrel jacket. The dark inner
  // tube stays visible through the openings even at grazing angles.
  const flat=.0465, side=2*flat*Math.tan(Math.PI/8)
  const z0=.39, z1=.677, thick=.005
  for (let i=0;i<8;i++) {
    const skin=new T.Shape([
      new T.Vector2(-side/2,z0),new T.Vector2(side/2,z0),
      new T.Vector2(side/2,z1),new T.Vector2(-side/2,z1)
    ])
    if(!(i%2))for (let j=0;j<4;j++) {
      const hole=new T.Path(), center=.429+j*.069
      const r=.011, dz=.013
      hole.moveTo(-r,center-dz)
      hole.lineTo(-r,center+dz)
      hole.absarc(0,center+dz,r,Math.PI,0,true)
      hole.lineTo(r,center-dz)
      hole.absarc(0,center-dz,r,0,-Math.PI,true)
      hole.closePath()
      skin.holes.push(hole)
    }
    const geo=new T.ExtrudeGeometry(skin,{depth:thick,bevelEnabled:true,bevelSegments:1,
      bevelThickness:.00065,bevelSize:.00065,curveSegments:3})
    // Local X points across the flat, local Y down the bore.
    geo.rotateX(half).translate(0,-flat+thick,0).rotateZ(i*Math.PI/4).translate(0,.11,0)
    put(geo,0,0,0,1,1,1,i%2?0x655e5b:plate)
    geo.dispose()
  }
  // Sight ears and recessed dark aperture.
  axis(.694,.061,.049,iron)
  axis(.676,.063,.009,plate)
  axis(.715,.06,.009,plate)
  for(const s of [-1,1]) {
    casting(.019*s,.01,plate,[[.679,.155],[.678,.196],[.688,.216],[.71,.215],[.708,.156]],.002)
    pin(.026*s,.184,.695,.006,carbon)
  }
  cover(0,.185,.694,.006,.041,.008,carbon,.001)
  axis(.744,.039,.054,dark)
  axis(.746,.043,.041,plate)
  axis(.78,.04,.038,iron)
  axis(.793,.041,.008,edge)
  axis(.797,.031,.004,recess)
  axis(.799,.021,.002,0x09090a)

  // Right hand feed. The carrier sits outside the rear gauntlet. A small
  // rigid cradle below the grip holds it steady during a turn or reload.
  cover(-.073,.089,.121,.068,.063,.142,carbon,.004)
  cover(-.091,.117,.121,.077,.018,.132,iron,.003)
  cover(-.128,.104,.121,.013,.026,.137,plate,.002)
  for (let z of [.068,.175])pin(-.137,.106,z,.006,dark)
  const boxX=-.2, boxY=-.217, boxZ=-.015
  cover(-.089,-.117,-.018,.21,.017,.051,carbon,.003)
  cover(-.18,-.128,-.018,.056,.03,.052,dark,.004)
  cover(boxX,boxY,boxZ,.097,.168,.132,iron,.006)
  cover(boxX,-.147,boxZ,.107,.036,.142,plate,.004)
  cover(boxX,-.17,boxZ,.104,.01,.136,carbon,.001)
  cover(boxX,-.295,boxZ,.104,.018,.135,dark,.002)
  for (const z of [-.065,.035]) {
    cover(-.249,-.235,z,.009,.118,.021,plate,.002)
    pin(-.255,-.288,z,.005,carbon)
    pin(-.256,-.146,z,.006,dark)
    pin(-.259,-.146,z,.003,edge)
  }
  cover(-.249,-.226,boxZ,.008,.082,.057,dark,.001)
  cover(-.254,-.214,boxZ,.003,.054,.045,iron,.001)
  cover(-.201,boxY,.053,.051,.111,.01,carbon,.002)
  cover(-.201,boxY,.061,.035,.107,.009,iron,.001)

  // A hanging quarter-curve of bright brass cells held by gunmetal links.
  const start=.089, r=.097, bend=-.121, gate=.145
  const length=start-bend+half*r
  const steps=13, spacing=length/steps
  for(let i=0;i<=steps;i++){
    const d=i*spacing
    const theta=Math.max(0,(d-start+bend)/r)
    const x=-.112-.088*Math.sin(.5*Math.PI*d/length)
    const y=d<=start-bend?start-d:bend-r*Math.sin(theta)
    const z=gate-r*(1-Math.cos(theta))
    const roll=half+theta
    // Each round lies across the direction of the links.
    put(steel,x,y,z,.0108,.079,.0108,brass,0,roll)
    for(const side of [-1,1]){
      put(steel,x,y-side*.036*Math.sin(theta),z+side*.036*Math.cos(theta),.0115,.006,.0115,
          side>0?0xc68641:0xbd7a35,0,roll)
    }
    put(steel,x,y,z,.013,.024,.013,dark,0,roll)
    block(x,y,z,.019,.033,.018,iron,0,theta)
  }

  finish(root)
  // Keep the rubbed cast edges readable at the same distance as Grudge's
  // armor. Color only the bevel faces, leaving the dark wells untouched.
  const {position,normal,color}=root.children[0].geometry.attributes
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const chamfer=Math.abs(Math.abs(normal.getX(i))-.7071)<.03
    const wear=.5+.5*Math.sin(78*x-62*z+155*y)
    const k=chamfer?1.55+.42*wear:.94+.12*wear
    const lip=chamfer?.045+.047*wear:0
    color.setXYZ(i,k*color.getX(i)+lip,k*color.getY(i)+lip*.86,k*color.getZ(i)+lip*.69)
  }
  return {root,muzzle:[0,.11,.803]}
}
