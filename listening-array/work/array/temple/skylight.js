import * as T from 'three'

// All distances for the sunlight, the actual openings and their shadows come
// from the same roof plane. The long axis of a slot is oblique to the walls.
// Keep the sun's footprint centred just to one side of the trunk.
const y=18,slopeX=.74,slopeZ=-.47
export const well={
  x:y*slopeX-.872, y, z:y*slopeZ+.556, azimuth:.629, spacing:2.13, width:.74, length:3.63,
  slopeX,slopeZ
}
export function skyAxes({azimuth}){
 const across=[Math.cos(azimuth),Math.sin(azimuth)]
 return {across,along:[-across[1],across[0]]}
}
export const {across,along}=skyAxes(well)
export function skylight({kit,mat,perim},roof=well){
 const {across,along}=skyAxes(roof)
 const {x,y,z,spacing,width,length,slopeX,slopeZ}=roof
 const point=(u,v)=>[x+u*across[0]+v*along[0],z+u*across[1]+v*along[1]]
 const profile=points=>points.map(([a,b])=>new T.Vector2(a,-b))
 const shape=new T.Shape(profile(perim))
 const shade=new T.Shape(profile([[-64,-64],[64,-64],[64,64],[-64,64]]))
 function layer(form,m,h){
    const mesh=kit.mesh(new T.ShapeGeometry(form),m)
    mesh.rotation.x=-Math.PI/2
    mesh.position.y=h
    return mesh
 }
 function reveal(inside,outside,m,low,high){
   const pos=[],idx=[]
   for(let i=0;i<inside.length;i++){
     const j=(i+1)%inside.length,n=pos.length/3
     for(const [p,h] of [[inside[i],low],[inside[j],low],[outside[j],high],[outside[i],high]])pos.push(p[0],h,p[1])
     idx.push(n,n+1,n+2,n,n+2,n+3)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
   kit.mesh(geo,m)
 }
 const rim=((a,b,c)=>[[-a+c,-b],[a,-b],[a,b-c],[a-c,b],[-a,b],[-a,-b+c]])
 const frame=(a,b,c)=>rim(a,b,c).map(p=>point(...p))
 const surround=frame(4.58,2.94,.51)
 shape.holes.push(new T.Path(profile(surround)))
 const mouth=frame(4.13,2.47,.47)
 reveal(surround,frame(4.42,2.79,.5),'edge',y,y+.063)
 reveal(frame(4.42,2.79,.5),mouth,'seal',y+.063,y+.19)
 const flutes=new T.Shape(profile(mouth))
 const glass=new T.ShaderMaterial({
   side:T.DoubleSide,
   vertexShader:`varying vec3 sight;
     void main(){vec4 world=modelMatrix*vec4(position,1.);
      sight=world.xyz-cameraPosition;
      gl_Position=projectionMatrix*viewMatrix*world;}`,
   fragmentShader:`varying vec3 sight;
     void main(){
       vec3 v=normalize(sight);
       float sun=max(0.,dot(normalize(vec3(${slopeX},1.,${slopeZ})),v));
       vec3 horizon=mix(vec3(2.93,.79,.24),vec3(1.23,1.35,1.57),smoothstep(.37,1.02,v.y));
       vec3 c=horizon+vec3(3.58,1.73,.61)*pow(sun,5.);
       gl_FragColor=vec4(c,1.);
     }`
 })
 // Deep splayed returns catch a gradient of sunlight, with a view of
 // the sky that opens up when the camera is directly under the slot.
 const lining=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{base:{value:y+.19},axis:{value:new T.Vector2(...along)},center:{value:new T.Vector2(x,z)}},
   vertexShader:`varying vec3 pt;
     void main(){vec4 w=modelMatrix*vec4(position,1.);pt=w.xyz;
      gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`varying vec3 pt;uniform float base; uniform vec2 axis,center;
     void main(){
        float depth=clamp((pt.y-base)/.92,0.,1.);
        float d=dot(pt.xz-center,axis)*.22+.5;
        float a=smoothstep(.17,.99,depth*.96+d*.23);
        vec3 bounce=mix(vec3(.081,.027,.015),vec3(2.72,.93,.36),a);
        gl_FragColor=vec4(bounce*(.75+.42*d),1.);
     }`
 })
 for(const i of [-1.5,-.5,.5,1.5]){
   const slot=(w,l)=>[[-w,-l],[w,-l],[w,l],[-w,l]].map(([a,b])=>point(spacing*i+a,b))
   const aperture=slot(width/2,length/2)
   const throat=slot(width*.5,length*.5)
   flutes.holes.push(new T.Path(profile(aperture)))
   shade.holes.push(new T.Path(profile(aperture)))
   reveal(aperture,throat,'edge',y+.19,y+.22)
   const outside=slot(width*.62,length*.57).map(([xx,zz])=>[xx+.92*slopeX,zz+.92*slopeZ])
   reveal(throat,outside,lining,y+.22,y+1.11)
   layer(new T.Shape(profile(outside)),glass,y+1.11).name='Sunlit sky'
 }
 layer(shape,'roof',y)
 layer(flutes,'blade',y+.19)
 const mask=layer(shade,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:0,colorWrite:false,depthWrite:false}),y+.19)
 mask.userData.sunMask=true
 mask.receiveShadow=false
 // Seams run around the opening and on into the armour of the ceiling.
 const outside=frame(4.83,3.21,.65)
 reveal(outside,frame(4.77,3.15,.63),'seal',y-.009,y-.009)
}
