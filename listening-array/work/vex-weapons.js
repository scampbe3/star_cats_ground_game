import * as T from 'three'

export const vexTip=[0,1.12,0]
export const vexLaser=0xff4738

// A mixed shell can engage both blades. Use the same hand assignment
// for weapon sockets, animation, trails and combat.
export function bladeCatch(state,hand){
 if(state?.headGuard?.hand===hand)return state.headGuard
 return state?.bodyGuard?.hand===hand?state.bodyGuard:null
}

// Continue the emitter's scarlet wash along the edge. Build the silhouette
// in eye space so the glow does not wink out when a blade goes edge-on.
function bladeLight(){
 const g=new T.PlaneGeometry(1,1,1,1)
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   side:T.DoubleSide,
   vertexShader:`
     varying vec2 tex;
     void main(){
       tex=uv;
       vec3 pos=(modelViewMatrix*vec4(0.,.622+position.y*1.128,0.,1.)).xyz;
       vec3 axis=mat3(modelViewMatrix)*vec3(0.,1.,0.);
       vec3 side=cross(pos,axis);
       pos+=side/max(.001,length(side))*length(axis)*.306*position.x;
       gl_Position=projectionMatrix*vec4(pos,1.);
     }`,
   fragmentShader:`
     varying vec2 tex;
     void main(){
       float fade=smoothstep(0.,.09,tex.y)*(1.-smoothstep(.79,1.,tex.y));
       float edge=1.-abs(2.*tex.x-1.);
       gl_FragColor=vec4(1.,.11,.047,fade*edge*edge*edge*.84);
     }`
 })
 mat.forceSinglePass=true
 g.boundingSphere=new T.Sphere(new T.Vector3(0,.622,0),.65)
 const light=new T.Mesh(g,mat)
 light.name='Scarlet blade corona'
 return light
}

// Vex's concept daggers lengthened to a hand-and-a-half sword. Both hands
// use the same local origin, +Y cutting axis and symmetric contact point.
export function vexSword(parts){
 const root=new T.Group(),{put,block,tube,finish}=parts()
 const steel=0x434850,graphite=0x181b21,rim=0x787975,ivory=0xe2cfac,copper=0xbd5226
 const ring=(y,r,h,color,lit=0)=>tube(0,y,0,r,h,r,color,lit)
 ring(-.026,.028,.269,graphite)
 for(let i=0;i<9;i++){
   tube(0,-.136+i*.027,0,.031,.018,.031,steel,0,.14*(i%2?-1:1))
 }
 ring(-.156,.035,.023,copper)
 ring(-.174,.038,.016,steel)
 ring(-.19,.03,.016,graphite)
 ring(-.2,.018,.005,vexLaser,1)
 ring(.092,.035,.028,copper)
 ring(.114,.053,.025,graphite)
 ring(.128,.047,.01,ivory)
 // A pair of swept ceramic quillons and a dark emitter collar.
 for(const s of [-1,1]){
   block(0,.108,s*.075,.035,.045,.108,steel,0,-.36*s)
   block(0,.119,s*.079,.038,.024,.108,ivory,0,-.36*s)
   block(0,.128,s*.119,.041,.041,.017,copper,0,-.36*s)
   block(0,.14,s*.042,.037,.053,.021,graphite,0,-.18*s)
   block(s*.04,.137,0,.013,.037,.036,copper)
   block(s*.048,.139,0,.004,.019,.021,vexLaser,1)
 }
 ring(.148,.038,.033,steel)
 ring(.167,.04,.009,vexLaser,1)
 ring(.176,.038,.011,graphite)
 function edge(depth,color,shape){
   const contour=new T.Shape(shape.map(([h,r])=>new T.Vector2(-r,h)))
   const profile=new T.ExtrudeGeometry(contour,{depth,bevelEnabled:false})
   profile.translate(0,0,-depth/2)
   put(profile,0,0,0,1,1,1,color,1,0,Math.PI/2)
   profile.dispose()
 }
 edge(.019,0xff2118,[[.18,-.034],[.754,-.037],[.963,-.026],[1.12,0],[.963,.026],[.754,.037],[.18,.034]])
 edge(.021,0xff8574,[[.18,-.027],[.766,-.027],[.968,-.018],[1.096,0],[.968,.018],[.766,.027],[.18,.027]])
 edge(.023,0xfff7db,[[.18,-.018],[.752,-.019],[.97,-.011],[1.082,0],[.97,.011],[.752,.019],[.18,.018]])
 finish(root)
 root.children[1].add(bladeLight())
 return root
}
