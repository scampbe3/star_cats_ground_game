import * as T from 'three'

export const bladeTip=[0,1.292,-.092]

// A thin, camera-facing bloom follows the bend of the blade. Fade out
// beyond its endpoints and leave terrain and characters in the depth test.
function corona(){
 const path=[[.14,0,0],[.218,0,.7],[.28,0,1],[.66,-.008,1],[.995,-.024,.94],[1.176,-.048,.89],[1.248,-.071,.71],[1.292,-.092,.42],[1.365,-.132,0]]
 const positions=[],uv=[],indices=[]
 path.forEach(([y,z,w],j)=>{
   for(const side of [-1,1]){
     positions.push(0,y,z);uv.push(side,w)
   }
   const i=2*j
   if(i)indices.push(i-2,i-1,i,i-1,i+1,i)
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices)
 const mat=new T.ShaderMaterial({
   uniforms:{intensity:{value:1}},
   side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     varying vec2 glow;
     void main(){
       vec4 eye=modelViewMatrix*vec4(position,1.);
       vec3 axis=mat3(modelViewMatrix)*vec3(0.,1.,-.06);
       vec3 lateral=cross(eye.xyz,axis);
       eye.xyz+=lateral/max(length(lateral),.001)*uv.x*.154*length(axis);
       glow=uv;
       gl_Position=projectionMatrix*eye;
     }`,
   fragmentShader:`
     uniform float intensity;
     varying vec2 glow;
     void main(){
       float d=abs(glow.x);
       float bloom=pow(max(0.,1.-d),2.8);
       gl_FragColor=vec4(.035,.72,1.,.99*intensity*bloom*glow.y);
     }`
 })
 mat.forceSinglePass=true
 const mesh=new T.Mesh(geo,mat)
 mesh.name='Blade corona'
 return mesh
}

export function makeBlade(parts,sheathed=false){
 const root=new T.Group()
 let {put,block,tube,finish}=parts()
 const black=0x101726,gunmetal=0x384456,copper=0xdc4719,gold=0xffba54,plasma=0x28dfff
 if(!sheathed){
   // The grip moves between the mouth of the scabbard and the hand.
   // Keep the live edge separate so it can extend from the emitter.
   const grip=new T.Group()
   grip.name='Katana grip'
   tube(0,-.054,0,.031,.413,.031,black)
   for(let i=0;i<12;i++){
     const y=-.218+i*.03
     tube(0,y,0,.033,.019,.033,gunmetal,0,.265*(i%2?1:-1))
     if(i%3===0)tube(0,y+.015,0,.032,.005,.032,copper)
   }
   for(const y of [-.254,.137]){
     tube(0,y,0,.037,.026,.037,copper)
     tube(0,y+.01,0,.038,.006,.038,gold)
   }
   tube(0,-.27,0,.026,.008,.026,black)
   tube(0,-.276,0,.016,.005,.016,plasma,1)
   tube(0,.184,0,.036,.079,.043,black)
   tube(0,.215,0,.034,.024,.039,plasma,1)
   for(let s of [-1,1]){
     block(.032*s,.193,0,.012,.082,.048,copper)
     block(.039*s,.191,0,.004,.042,.013,plasma,1)
   }
   finish(grip)
   root.add(grip)
   ;({put,block,tube,finish}=parts())
 }
 function edge(width,col,lit,coords){
   const shape=new T.Shape(coords.map(([y,z])=>new T.Vector2(-z,y)))
   const mesh=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false})
   mesh.translate(0,0,-width/2)
   put(mesh,0,0,0,1,1,1,col,lit,0,Math.PI/2)
   mesh.dispose()
 }
 if(sheathed){
   // A narrow collar with a dark opening remains when the grip lifts free.
   block(0,.236,0,.069,.019,.094,gunmetal)
   block(0,.225,0,.042,.005,.071,0x040812)
   edge(.054,black,0,[[.226,-.042],[.66,-.05],[.995,-.067],[1.176,-.09],[1.307,-.112],[1.317,-.066],[1.208,-.012],[.995,.005],[.66,.029],[.226,.042]])
   edge(.056,gunmetal,0,[[.246,-.042],[.66,-.05],[.995,-.067],[1.176,-.09],[1.303,-.108],[1.303,-.092],[1.176,-.075],[.995,-.05],[.66,-.033],[.246,-.025]])
   edge(.057,plasma,1,[[.25,-.005],[.66,-.016],[.995,-.035],[1.176,-.055],[1.264,-.07],[1.176,-.048],[.995,-.027],[.66,-.006],[.25,.005]])
   for(const [y,z,angle] of [[.254,0,0],[.346,-.003,-.025],[1.174,-.052,-.128]]){
     block(0,y,z,.066,.029,.09,copper,0,angle)
     block(0,y+.012,z,.068,.006,.091,gold,0,angle)
   }
   edge(.06,copper,0,[[1.261,-.107],[1.307,-.114],[1.32,-.065],[1.271,-.04]])
 }else{
   edge(.021,0x00bfff,1,[[.222,-.034],[.66,-.042],[.995,-.058],[1.176,-.078],bladeTip.slice(1),[1.201,-.021],[.995,.005],[.66,.025],[.222,.035]])
   edge(.023,0xf6ffff,1,[[.225,-.02],[.66,-.028],[.995,-.044],[1.176,-.063],[1.273,-.084],[1.197,-.034],[.995,-.008],[.66,.012],[.225,.021]])
 }
 if(sheathed)finish(root)
 else{
   const beam=new T.Group()
   beam.name='Katana edge'
   finish(beam)
   beam.add(corona())
   beam.position.y=.222
   for(const mesh of beam.children)mesh.position.y=-.222
   root.add(beam)
 }
 return root
}

export const blockTime=.46
export const strikes={
 light:{title:'Light cut',seconds:.36,damage:40,start:.17,end:.57,travel:.56,next:'medium',window:.14},
 medium:{title:'Rising cut',seconds:.47,damage:65,start:.2,end:.63,travel:.82,next:'heavy',window:.15},
 heavy:{title:'Breaker',seconds:.72,damage:150,start:.22,end:.73,hitEnd:.8,travel:2.35},
 lunge:{title:'Dash cut',seconds:.54,damage:78,start:.14,end:.71,travel:4.75},
 sweep:{title:'Back sweep',seconds:.57,damage:60,start:.16,end:.7,travel:0},
 plunge:{title:'Downstrike',seconds:.59,damage:94,start:.2,end:.71,travel:.54}
}
// Time, grip relative to sternum, yaw and elevation of the cutting edge,
// shoulder turn, forward lean, knee bend and wrist rotation.
const guard=[0,-.38,-.245,.21,-1.01,-.405,-.26,.09,.087,.08],rest=[1,...guard.slice(1)]
const blockKey=(t,x,y,z,a,b,turn,roll)=>[t,x,y,z,a,b,turn,guard[7],guard[8],roll]
const tracks={
 // The held pose is at .32. The hands bring the blade across the chest
 // while the body stays in low ready until Rose starts moving.
 block:[guard,
   blockKey(.12,-.245,.018,.35,.52,.64,.24,-.69),
   blockKey(.28,-.191,.032,.37,.64,.64,.31,-.68),
   blockKey(.47,-.183,.018,.367,.68,.59,.34,-.71),
   blockKey(.61,-.203,.072,.429,.52,.86,.26,-.57),
   blockKey(.79,-.375,-.094,.375,-.69,.49,-.06,-.05),rest],
 light:[guard,[.15,-.48,-.04,.14,-1.88,.66,-.36,-.06,0,1.1],[.34,-.205,-.025,.56,-.22,.29,.29,.115,.055,.33],[.56,.26,-.23,.38,1.32,-.29,.92,.19,.101,-.96],[.71,.29,-.28,.3,1.53,-.31,.83,.14,.081,-1.08],[.88,-.12,-.24,.42,.14,.46,.25,.09,.05,-.19],rest],
 medium:[guard,[.16,.19,-.26,.32,1.48,-.41,.77,.13,.108,-1.41],[.33,.12,-.26,.49,.92,-.22,.75,.225,.152,-.94],[.48,-.14,-.04,.603,-.17,.29,.43,.035,.066,.62],[.65,-.42,.15,.37,-1.8,.84,-.34,-.18,.001,1.64],[.78,-.49,.09,.26,-1.91,.94,-.45,-.11,.003,1.55],rest],
 // Load the edge above the right shoulder. Keep it high around the
 // pivot, then drive the hand diagonally past the lead knee on landing.
 heavy:[guard,
   [.13,-.39,.136,.28,-.75,.71,-.56,.16,.18,.19],
   [.24,-.455,.334,.19,-1.27,1.1,-.44,-.038,.072,.23],
   [.41,-.55,.248,.17,-1.48,.42,-.23,-.056,-.014,.38],
   [.53,-.46,.216,.39,-1.08,.33,.06,.014,.02,.31],
   [.63,-.15,-.045,.62,-.21,-.07,.53,.25,.12,.04],
   [.735,.266,-.266,.38,.97,-.5,1.04,.38,.224,-.43],
   [strikes.heavy.hitEnd,.26,-.245,.342,1.12,-.38,.98,.331,.194,-.42],
   [.915,-.108,-.19,.418,.02,.185,.105,.134,.092,-.14],rest],
 lunge:[guard,[.13,-.46,-.257,-.062,-2.44,.062,-.56,.39,.23,1.31],[.29,-.592,-.123,.214,-1.44,.122,-.16,.42,.213,.95],[.435,-.189,.008,.651,-.034,.07,.59,.42,.158,.02],[.64,.263,.126,.34,1.49,.361,1.02,.31,.152,-1.07],[.76,.228,.147,.26,1.46,.648,.79,.193,.095,-1.1],rest],
 // Let yaw drive the rear arc. Rolling the wrist through the same
 // angle would double the turn and pull the edge back through Rose.
 sweep:[guard,[.14,-.45,-.22,.32,-.18,.28,.22,.165,.146,.08],[.31,-.57,-.205,.047,-1.53,.105,-.59,.215,.176,.065],[.5,-.227,-.103,-.472,-3.02,.071,-.98,.227,.169,.16],[.68,.299,-.17,-.348,-4.31,.223,-1.19,.18,.105,.13],[.78,-.218,-.214,-.328,-3.12,.446,-.95,.163,.087,.07],[.91,-.56,-.236,.01,-1.92,.74,-.36,.101,.04,.025],rest],
 plunge:[guard,[.14,-.248,.403,.103,-.76,2.02,-.36,-.223,.016,.93],[.23,-.169,.421,.249,-.334,1.783,-.19,-.15,.059,.55],[.4,-.084,.04,.59,.02,.112,.4,.34,.124,0],[.56,-.104,-.342,.444,.052,-.995,.62,.55,.18,.01],[.73,-.092,-.313,.44,.13,-.882,.55,.51,.235,.12],[.86,-.11,-.25,.44,.11,.005,.21,.174,.112,.23],rest]
}
function sample(track,t){
 let i=0
 while(i<track.length-2&&track[i+1][0]<t)i++
 const a=track[i],b=track[i+1],l=track[i-1]||a,r=track[i+2]||b
 const u=(t-a[0])/(b[0]-a[0])
 return a.map((x,j)=>x+(b[j]-x)*u*u*(3-2*u)+.5*u*(1-u)*((1-u)*(b[j]-l[j])-u*(r[j]-x)))
}
export function bladePose(slash,sprint,dash,air,swing,relax,block=0,blockHit=0,move=0){
 const {kind,u=0}=block?{kind:'block',u:block}:slash||{}
 let [,x,y,z,a,b,turn,push,drop,roll]=kind?sample(tracks[kind],u):guard
 const smooth=T.MathUtils.smoothstep
 const recover=kind==='heavy'?strikes.heavy.hitEnd:.77
 let strength=block?smooth(u,0,.12)*(1-smooth(u,.57,1)):kind?smooth(u,0,.19)*(1-smooth(u,recover,1)):0
 // Let the hilt follow the same smooth weight as the edge. The dash
 // signal is a half sine, so ease over both halves instead of snapping
 // to the sprint grip in the first few airborne frames.
 const lerp=T.MathUtils.lerp
 const race=lerp(sprint,1,smooth(dash,0,1))
 const walk=lerp(smooth(move,0,1),.64,air)
 const trail=lerp(walk,1,race)
 const idle=relax*(1-trail)*(1-strength)
 const mix=(from,step,run)=>lerp(from,lerp(step,run,race),trail*(1-strength))
 // Open the resting guard toward Rose's right. Keep the authored
 // direction through the moving carry and the active part of a cut.
 a=mix(a-.33*(1-strength)-.045*idle,-1.95+.075*swing,-2.27+.055*swing)
 b=mix(b-.03*(1-strength)-.047*idle,-.246+.06*swing,-.13+.045*swing)
 roll=mix(roll,.195,.245)
 if(block)turn=lerp(guard[6],turn,trail)
 turn=mix(turn,-.075,-.025)
 // Keep the walking gait through the entire block, including entry
 // and release. Only the sword and shoulder turn override the carry.
 const gait=block?trail:trail*(1-strength)
 drop=lerp(drop,lerp(.013,.012,race),gait)
 push=lerp(push,lerp(.032,.005,race),gait)
 if(block&&blockHit){
   const recoil=strength*blockHit
   z-=.069*recoil
   push-=.076*recoil
   drop+=.028*recoil
   b+=.17*recoil
 }
 if(kind==='plunge')b=Math.max(b,-.43-.83*air)
 if(slash?.fade){
   // Blend straight to the live carry pose. Blending through the standing
   // guard first can send the blade back across Rose during a moving sweep.
   const w=slash.fade,carry=bladePose(null,sprint,dash,air,swing,relax,0,0,move)
   strength*=1-w
   a=lerp(a,carry.a,w)
   b=lerp(b,carry.b,w)
   turn=lerp(turn,carry.turn,w)
   push=lerp(push,carry.push,w)
   drop=lerp(drop,carry.drop,w)
   roll=lerp(roll,carry.roll,w)
 }
 return {x,y,z,a,b,turn,push,drop,roll,strength,kind,race,trail,idle}
}
