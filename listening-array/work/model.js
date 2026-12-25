import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {makeBlade,bladeTip} from './blade.js'
import {vexSword,vexTip,vexLaser,bladeCatch} from './vex-weapons.js'
import {prepareFighter} from './parked.js'
import {motion} from './motion.js'
import {loadouts as specialists} from './pack-arms/loadouts.js'
import {reserveWeapon,reserveMotion} from './reserve-model.js'
const box=new T.BoxGeometry(), cyl=new T.CylinderGeometry(1,1,1,12)
export function parts(){
 let batches=[[],[]]
 function put(geo,x,y,z,w,h,d,color,lit=0,rx=0,ry=0,rz=0){
  let g=geo.index?geo.toNonIndexed():geo.clone()
  g.scale(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  let a=new Float32Array(g.attributes.position.count*3),c=new T.Color(color)
  for(let i=0;i<a.length;i+=3)c.toArray(a,i)
  g.setAttribute('color',new T.BufferAttribute(a,3))
  batches[lit].push(g)
 }
 const block=(...args)=>put(box,...args)
 const tube=(...args)=>put(cyl,...args)
 function finish(parent,shadows=true){
  for(let i=0;i<2;i++)if(batches[i].length){
    const geo=mergeGeometries(batches[i])
    const mat=i?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.24})
    let m=new T.Mesh(geo,mat)
    m.receiveShadow=!i;m.castShadow=shadows&&!i;parent.add(m)
  }
 }
 return {put,block,tube,finish}
}
import {attachWrist} from './wrist.js'
export const triBores=[[-Math.sqrt(3)/2,.5],[Math.sqrt(3)/2,.5],[0,-1]]
function weapon(cat,brute=false){
 const root=new T.Group(),{block:b,tube:c,put,finish}=parts()
 let black=0x142133,steel=0x465363,bone=0xc1c4c3,accent=cat?0xcc4622:0x96312b,glow=cat?0x6cfcff:0xff532a
 const r=new RoundedBoxGeometry(1,1,1,1,.15)
 const rail=(z,y,len,rad,col,lit=0)=>c(0,y,z,rad,len,rad,col,lit,Math.PI/2)
 put(r,0,.081,.148,.106,.126,.383,black)
 put(r,0,.095,.047,.118,.117,.2,steel)
 b(0,-.019,.018,.067,.16,.072,black,0,.19)
 b(0,-.014,.105,.068,.157,.061,steel,0,-.15)
 b(0,.006,.213,.079,.081,.119,black)
 b(0,.11,.264,.116,.099,.194,bone)
 b(0,.109,.17,.122,.103,.028,accent)
 b(0,.17,.145,.084,.021,.35,black)
 put(r,0,.198,.059,.071,.053,.125,steel)
 rail(.056,.202,.143,.027,black);rail(-.017,.202,.005,.018,glow,1)
 b(0,.093,-.091,.072,.056,.131,black)
 put(r,0,.079,-.154,.09,.105,.069,steel)
 if(brute){
   put(r,0,.096,.382,.192,.176,.127,steel)
   put(r,0,.096,.392,.198,.181,.029,accent)
   for(const [x,y] of triBores){
     const bore=(z,radius,len,col,lit=0)=>c(x*.061,.099+y*.061,z,radius,len,radius,col,lit,Math.PI/2)
     bore(.49,.046,.134,black)
     bore(.534,.05,.038,steel)
     bore(.555,.036,.009,black)
     bore(.56,.023,.005,glow,1)
   }
 }else{
 rail(.408,.099,.152,.043,steel)
 rail(.394,.099,.024,.047,glow,1)
 rail(.48,.099,.134,.056,black)
 rail(.537,.099,.035,.06,steel)
 rail(.556,.099,.008,.039,black);rail(.561,.099,.004,.027,glow,1)
 }
 for(let s of [-1,1]){
   b(s*.06,.102,.054,.009,.029,.122,black)
   b(s*.065,.103,.054,.005,.011,.088,glow,1)
   for(let i=0;i<5;i++)b(s*.058,.109,.219+.026*i,.008,.049,.014,steel,0,.36)
   if(!brute)b(s*.05,.092,.469,.018,.053,.068,accent)
 }
 finish(root)
 return root
}
// Crimson's primaries share the fire hand and the forward +Z bore axis.
// Bake each body and set of luminous strips to two meshes, as on Jackal.
function primaryWeapon(pistol,cell=0xffbe58){
 const root=new T.Group(),{block:b,tube:c,put,finish}=parts()
 const dark=0x101d2b,black=0x07111f,edge=0x526779,alloy=0xa7b6ba,ivory=0xf3eddb
 const paint=pistol?0xe69832:0xd73518,flash=pistol?cell:0x57f1ff
 const round=new RoundedBoxGeometry(1,1,1,1,.105)
 const shell=(...args)=>put(round,...args)
 const bore=(x,y,z,r,d,col,lit=0)=>c(x,y,z,r,d,r,col,lit,Math.PI/2)
 // Extrude a beveled side profile, specified in local Z/Y metres.
 function plate(x,width,color,profile,bevel=.003){
  const shape=new T.Shape(profile.map(([z,y])=>new T.Vector2(-z,y)))
  const g=new T.ExtrudeGeometry(shape,{depth:width,steps:1,bevelEnabled:true,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel})
  g.translate(0,0,-width*.5)
  put(g,x,0,0,1,1,1,color,0,0,Math.PI/2)
  g.dispose()
 }
 function lens(x,y,z,r){
  bore(x,y,z-.051,r,.094,edge)
  bore(x,y,z-.033,r*1.046,.044,dark)
  bore(x,y,z-.011,r,.014,alloy)
  bore(x,y,z-.003,r*.861,.009,black)
  bore(x,y,z+.002,r*.615,.004,flash,1)
  bore(x,y,z+.005,r*.357,.003,0xfaffff,1)
 }
 // Rear grip, heel plate and an open, angled trigger guard.
 shell(0,-.026,.008,.061,.169,.066,dark,0,.222)
 shell(0,-.099,-.008,.073,.022,.084,edge,0,.09)
 b(0,-.107,-.008,.069,.009,.079,black)
 b(0,-.022,.067,.027,.012,.085,edge)
 b(0,.005,.106,.025,.065,.012,dark,0,-.16)
 b(0,.01,.061,.017,.039,.013,black,0,-.2)
 if(pistol){
   // Short slide with a projecting muzzle, a stepped crown and a gold cell.
   plate(0,.078,dark,[[-.057,.051],[-.043,.113],[.242,.113],[.234,.036],[.087,.007],[.029,.026],[-.038,.027]])
   plate(0,.092,ivory,[[-.064,.091],[-.04,.142],[.179,.142],[.223,.12],[.225,.066],[.123,.066],[.094,.091]])
   plate(0,.067,edge,[[.104,.014],[.212,.014],[.244,.057],[.12,.057]])
   shell(0,.093,.23,.104,.111,.058,black)
   lens(0,.091,.286,.046)
   b(0,.152,.206,.033,.035,.031,edge)
   b(0,.162,.189,.018,.009,.005,flash,1)
   for(const s of [-1,1]){
     b(s*.034,.157,-.028,.017,.03,.03,dark)
     b(s*.034,.16,-.044,.01,.008,.004,flash,1)
     b(s*.051,.109,.068,.01,.021,.092,dark)
     b(s*.057,.109,.068,.004,.009,.069,flash,1)
     plate(s*.051,.011,paint,[[.127,.067],[.151,.142],[.174,.142],[.154,.067]],.001)
     for(let i=0;i<3;i++)b(s*.05,.113,-.039+.018*i,.007,.036,.009,edge,0,.28)
     b(s*.043,.045,.167,.012,.009,.072,flash,1)
     b(s*.037,-.096,-.007,.004,.011,.042,paint)
   }
 }else{
   // Twin laser tubes, a short shoulder stock and a ribbed pump.
   plate(0,.071,dark,[[-.171,.121],[-.039,.117],[-.045,.072],[-.137,.036],[-.165,.006],[-.185,.012]])
   shell(0,.064,-.182,.084,.135,.027,black,0,.1)
   shell(0,.111,-.107,.089,.035,.112,edge)
   plate(0,.108,dark,[[-.074,.045],[-.052,.149],[.188,.161],[.265,.116],[.251,.046],[.123,.021],[-.042,.019]])
   plate(0,.121,ivory,[[-.063,.066],[-.042,.151],[.116,.151],[.153,.114],[.104,.068]])
   b(0,.164,.103,.078,.017,.318,black)
   b(0,.185,-.005,.072,.03,.071,edge)
   b(0,.188,-.042,.048,.012,.005,flash,1)
   b(0,.031,.205,.075,.074,.187,dark)
   shell(0,-.029,.13,.064,.131,.061,black,0,-.155)
   for(let i=0;i<6;i++)shell(0,.015,.16+.023*i,.091,.065,.015,edge,0,.12)
   shell(0,.098,.26,.156,.131,.221,paint)
   b(0,.167,.275,.091,.015,.192,edge)
   for(let i=0;i<6;i++)b(0,.179,.085+.022*i,.081,.012,.011,edge)
   b(0,.106,.454,.045,.076,.165,black)
   for(const s of [-1,1]){
     const x=s*.047
     bore(x,.099,.425,.041,.137,dark)
     bore(x,.099,.4,.042,.04,flash,1)
     bore(x,.099,.417,.044,.021,black)
     lens(x,.099,.565,.046)
     b(s*.09,.1,.481,.012,.046,.081,paint)
     b(s*.064,.107,.02,.009,.042,.127,edge)
     b(s*.07,.107,.02,.007,.026,.11,black)
     for(let i=0;i<4;i++)b(s*.075,.108,-.018+.025*i,.004,.013,.02,flash,1)
     plate(s*.078,.01,ivory,[[.187,.052],[.228,.158],[.352,.158],[.361,.11],[.313,.052]])
     for(let i=0;i<4;i++)b(s*.087,.11,.241+.026*i,.007,.057,.013,dark,0,.35)
     b(s*.081,.103,.19,.009,.081,.012,black,0,.35)
     for(let z of [-.048,.11,.168,.337])c(s*(z>.3?.088:z>.16?.082:.064),.082,z,.006,.008,.006,black,0,0,0,Math.PI/2)
   }
   shell(0,.16,.48,.032,.034,.051,dark)
   b(0,.17,.453,.01,.013,.005,flash,1)
 }
 finish(root)
 return root
}
const templates=[],guns=[]
let scabbard
function weaponDock(){
 const dock=new T.Group(),{put,block,tube,finish}=parts()
 dock.name='Magnetic latch'
 const shell=new RoundedBoxGeometry(1,1,1,1,.17)
 put(shell,-.052,-.091,-.191,.134,.141,.177,0x191c2a)
 put(shell,-.052,-.091,-.258,.15,.129,.05,0x394456)
 for(const s of [-1,1]){
   tube(-.052+s*.077,-.091,-.248,.033,.012,.033,0xce4b20,0,0,0,Math.PI/2)
   tube(-.052+s*.085,-.091,-.248,.02,.006,.02,0x151c2a,0,0,0,Math.PI/2)
 }
 block(-.052,-.091,-.281,.102,.115,.016,0x13192a)
 finish(dock)
 return dock
}
export async function assets(withShip=false){
 const files=['cat','jackal','brute']
 // The stride probes inject just the first three rigs. The game includes
 // Vex and the parked ship in the same order in local and standalone builds.
 if(!window.payload||window.payload.length>3)files.push('vex')
 if(withShip)files.push('fighter',...specialists.map(s=>s.name.toLowerCase()))
 await Promise.all(files.map(async(f,i)=>{
   const loader=new GLTFLoader()
   const data=window.payload?.[i]
   const gltf=data?await loader.parseAsync((Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0))).buffer,''):await loader.loadAsync(f==='fighter'?'fighter.glb':f+'-rig.glb')
   if(f==='fighter')return prepareFighter(gltf.scene)
   templates[i]=gltf.scene
   guns[i]=i>=5?[reserveWeapon(parts,i-5)]:i===3?[vexSword(parts),primaryWeapon(true,vexLaser)]
     :i===2?[weapon(false,true)]:i?[weapon(false),primaryWeapon(true)]:[primaryWeapon(false),makeBlade(parts)]
   if(!i)scabbard=makeBlade(parts,true)
 }))
 window.payload=null
}
function dockWeapon(mount,i){
 if(i){
   mount.position.set(-.072,-.162,-.332)
   mount.rotation.set(0,Math.PI/2,.805,'ZXY')
 }else{
   mount.position.set(.249,.235,-.301)
   mount.rotation.set(0,Math.PI/2,Math.PI-.73,'ZXY')
 }
}
// The gameplay meshes switch slots immediately. During the brief handoff,
// draw both sets on the moving grip and chest, sharing the original buffers.
function drawLayers(gun,back,loadout,sheath){
 const layers=loadout.map((held,i)=>{
   const hand=new T.Group(),rack=new T.Group()
   hand.add(...held.map(m=>m.clone()))
   rack.add(...(i?loadout[0]:sheath).map(m=>m.clone()))
   dockWeapon(rack,i)
   gun.parent.add(hand);back.add(rack)
   const materials=[]
   for(const mount of [hand,rack])mount.traverse(m=>{
     if(!m.isMesh)return
     m.material=m.material.clone()
     m.material.transparent=true
     materials.push(m.material)
   })
   return {hand,rack,materials}
 })
 return weight=>layers.forEach(({hand,rack,materials},i)=>{
   const alpha=i?weight:1-weight
   hand.visible=rack.visible=weight!==null&&alpha>.001
   if(!hand.visible)return
   hand.position.copy(gun.position);hand.quaternion.copy(gun.quaternion)
   for(const m of materials){
     if(m.uniforms?.intensity)m.uniforms.intensity.value=alpha
     else m.opacity=alpha
   }
 })
}
export function makeActor(cat,brute=false,vex=false,reserve=null){
 const unit=reserve?specialists.findIndex(s=>s.name===reserve):-1
 if(reserve&&unit<0)throw Error('Unknown specialist '+reserve)
 const type=unit>=0?5+unit:cat?0:vex?3:brute?2:1
 const root=new T.Group(),rig=clone(templates[type]),gun=new T.Group()
 const loadout=guns[type].map(template=>template.children.map(m=>m.clone()))
 const offhand=vex?new T.Group():null
 const pair=vex?loadout.map(set=>set.map(m=>m.clone())):null
 const tail=vex?rig.getObjectByName('vexTail'):null
 // Carry the spare on the chest bone so it follows spine twist, climbing,
 // tumbles and ragdoll motion without having to solve a second hand pose.
 const back=cat?weaponDock():null
 const holster=cat?new T.Group():null
 const sheath=cat?scabbard.children.map(m=>m.clone()):null
 if(back){
   holster.name='Back weapon'
   back.add(holster)
   rig.getObjectByName('chest').add(back)
 }
 const muzzle=new T.Object3D()
 muzzle.name='Muzzle'
 gun.add(muzzle)
 const offMuzzle=vex?new T.Object3D():null
 if(vex){
   offhand.name='Offhand'
   offMuzzle.name='Offhand muzzle'
   offhand.add(offMuzzle)
 }
 // The active stance can stay dual-pistol while one hand draws a blade.
 // Keep each socket on the weapon it actually represents this frame.
 function vexHand(weapon,tip,sets,index){
   const prior=weapon.userData.held
   if(prior===index)return
   if(prior!==undefined)weapon.remove(...sets[prior])
   weapon.add(...sets[index])
   weapon.userData.held=index
   if(index)tip.position.set(0,.091,.296)
   else tip.position.set(...vexTip)
 }
 function wieldPair(i,state){
   vexHand(gun,muzzle,loadout,bladeCatch(state,0)?0:i)
   vexHand(offhand,offMuzzle,pair,bladeCatch(state,1)?0:i)
 }
 function setPrimary(index){
  const i=!brute&&unit<0&&index===1?1:0
  if(vex){
    gun.userData.primary=offhand.userData.primary=i
    wieldPair(i)
    return
  }
  const last=gun.userData.primary
  if(last===i)return
  // Keep the gun pivot, tracks and muzzle object stable for IK and export.
  if(last!==undefined)gun.remove(...loadout[last])
  gun.add(...loadout[i])
  gun.userData.primary=i
  if(back){
    holster.clear()
    // Point the grip and double bore over the off shoulder, leaving the
    // reticle clear even with the camera tight to Rose's firing shoulder.
    holster.add(...(i?loadout[0]:sheath))
    dockWeapon(holster,i)
  }
  if(unit>=0)muzzle.position.fromArray(guns[type][0].userData.bore)
  else if(i&&cat)muzzle.position.set(...bladeTip)
  else muzzle.position.set(0,i?.091:.099,i?.296:cat?.575:.569)
 }
 setPrimary(0)
 const group=new T.Group();group.add(rig,gun);root.add(group)
 if(offhand)group.add(offhand)
 group.position.y=.952
 let skin
 rig.traverse(b=>{if(b.isSkinnedMesh){skin=b;b.frustumCulled=false;b.castShadow=b.receiveShadow=true;b.material=b.material.clone();b.material.map.anisotropy=4;b.material.metalness=cat?.32:.56;b.material.roughness=1;// Keep the local lens emission independent of whole-body hit feedback.
 const eyes=b.material.emissiveMap
 if(eyes)b.material.onBeforeCompile=shader=>{
   shader.uniforms.eyeMap={value:eyes}
   shader.fragmentShader='uniform sampler2D eyeMap;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance += texture2D(eyeMap, vMapUv).rgb;')
 }
 b.material.emissive.set(cat?0x1b0804:0x101419);b.material.emissiveMap=b.material.map}})
 if(vex)skin.material.metalness=.34
 // Match the officer's ivory armor to the armory model.
 if(reserve==='Gallows')skin.material.metalness=.68
 const solve=unit>=0?reserveMotion(rig,gun,unit):motion(rig,cat,gun,back,offhand)
 let layers,changing=false
 function finishDraw(){
   if(!changing)return
   changing=false;layers(null)
   for(const mesh of [...loadout.flat(),...sheath])mesh.visible=true
 }
 function pose(options){
   if(vex)wieldPair(gun.userData.primary,options?.vex)
   solve(options)
   if(tail){
     const {t=0,phase=0,move=0,air=0,turn=0,loop=null,roll=0}=options||{}
     const idle=loop===null?t*2.9:loop*2*Math.PI
     const stride=phase*2*Math.PI
     // Fold the curl out beside the hip before the back touches ground.
     const tuck=T.MathUtils.smoothstep(roll,.16,.48)*(1-T.MathUtils.smoothstep(roll,.75,.9))
     tail.rotation.set((1-tuck)*(.035*Math.sin(idle)+.095*move*Math.sin(stride-.46)+.14*air),
       (1-tuck)*(-.12*move+.14*move*Math.cos(stride-.44)-.23*turn)+.95*tuck,
       (1-tuck)*(.068*Math.sin(idle+.6)-.105*move*Math.cos(stride*2)))
   }
   const draw=options?.draw
   if(!cat||!(draw>0&&draw<1)){finishDraw();return}
   layers??=drawLayers(gun,back,loadout,sheath)
   if(!changing){
     changing=true
     for(const mesh of [...loadout.flat(),...sheath])mesh.visible=false
   }
   layers(T.MathUtils.smoothstep(draw,.31,.69))
 }
 pose()
 const actor={root,rig,gun,offhand,back,muzzle,offMuzzle,skin,pose,finishDraw,cat,brute,vex,setPrimary,get primary(){return gun.userData.primary}}
 if(unit>=0){
   actor.reserve=reserve
   actor.loadout=specialists[unit]
   root.scale.setScalar(actor.loadout.profile.scale)
   if(actor.loadout.secondary.kind==='grenade'){
     const grip=actor.grenadeGrip=new T.Object3D()
     grip.name='GrenadeGrip'
     grip.position.set(.076,.009,.063)
     rig.getObjectByName('handL').add(grip)
   }
 }
 if(brute)attachWrist(actor,parts)
 return actor
}
