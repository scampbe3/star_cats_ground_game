import * as T from 'three'
import {basin} from './wastes-land.js'

// A single small repeatable noise map. The red and green channels hold
// different scales of turbulence, blue carries fine screenprint grain.
export function weatherTexture(random){
 const N=256,values=new Float32Array(N*N)
 const bytes=new Uint8Array(N*N*4)
 for(let i=0;i<values.length;i++)values[i]=random()
 for(let i=0;i<values.length;i++){
  const x=i%N,y=i>>8
  let sum=0,small=0
  for(let shift=5;shift>=0;shift--){
   const step=1<<shift,mask=step-1
   const xa=x&~mask,xb=(xa+step)&255,ya=(y&~mask)<<8,yb=(((y&~mask)+step)&255)<<8
   let u=(x&mask)/step,v=(y&mask)/step
   u=u*u*(3-2*u);v=v*v*(3-2*v)
   const value=(values[xa+ya]*(1-u)+values[xb+ya]*u)*(1-v)+(values[xa+yb]*(1-u)+values[xb+yb]*u)*v
   sum+=value*[.04,.06,.1,.15,.25,.4][shift]
   if(shift<3)small+=value*[.2,.3,.5][shift]
  }
  bytes[4*i]=sum*255;bytes[4*i+1]=small*255;bytes[4*i+2]=values[i]*255;bytes[4*i+3]=255
 }
 const t=new T.DataTexture(bytes,N,N)
 t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter
 t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true
 return t
}
// Shared by the coastal cliffs, the dry wash and its freestanding stone.
// Project in metres at each site, keeping the same veins and printed grain.
export const rockGrain=`
  float rockGrain(sampler2D grain,vec2 stoneUV){
    vec3 g=texture2D(grain,stoneUV).rgb;
    vec2 cut=texture2D(grain,stoneUV*vec2(.32,.61)+g.y*.023).rg;
    float vein=g.r*.44+g.g*.21+cut.x*.35;
    float rim=smoothstep(.552,.58,vein)-smoothstep(.58,.607,vein);
    float value=.73+.47*g.b+.43*(cut.y-.5)+rim*.52;
    value+=.34*smoothstep(.592,.66,vein)-.38*(1.-smoothstep(.31,.41,vein));
    return value;
  }
`
export const SEA=-14
export function coastAir(scene,noise,shore){
 const time={value:0},field={value:noise},dusk={value:0}
 const sunsetDir={value:new T.Vector3()}
 const sky=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({
  uniforms:{field,dusk,sunsetDir},side:T.BackSide,depthWrite:false,
  vertexShader:`
   varying vec3 D;
   void main(){
    D=position;
    gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*D,1.)).xyww;
   }`,
  fragmentShader:`
   varying vec3 D;
   uniform sampler2D field;
   uniform float dusk;
   uniform vec3 sunsetDir;
   void main(){
    vec3 dir=normalize(D);
    float h=max(0.,dir.y);
    vec3 col=mix(vec3(1.,.949,.756),vec3(.538,.846,.756),smoothstep(-.034,.26,h));
    col=mix(col,vec3(.194,.586,.653),smoothstep(.14,.95,h));
    vec2 uv=vec2(atan(dir.x,-dir.z+.0001)*.795775,dir.y*3.5);
    float w=texture2D(field,uv).r*.66+texture2D(field,uv*2.4).r*.34;
    float veil=smoothstep(.609,.646,w)*smoothstep(.015,.16,h)*(1.-smoothstep(.46,.76,h));
    col=mix(col,vec3(1.,.951,.783),veil);
    vec3 evening=mix(vec3(1.,.64,.4),vec3(.78,.48,.69),smoothstep(.0,.14,h));
    evening=mix(evening,vec3(.22,.24,.55),smoothstep(.10,.41,h));
    float plume=texture2D(field,uv*vec2(.83,2.)+w*.14).r;
    evening+=smoothstep(.535,.605,plume)*(.76-h)*vec3(.16,.13,.08);
    evening=mix(evening,vec3(1.,.76,.53),veil*.86);
    col=mix(col,evening,dusk);
    vec3 noon=mix(vec3(.32,.24,-1.),vec3(.54,.286,1.),smoothstep(32.,49.,cameraPosition.z));
    vec3 source=normalize(dusk<.38?noon:sunsetDir);
    float intensity=1.-smoothstep(.0,.38,dusk)+smoothstep(.38,.68,dusk);
    vec3 a=mat3(viewMatrix)*dir,b=mat3(viewMatrix)*source;
    float r=b.z<-.1?length(a.xy/a.z*b.z-b.xy):2.;
    col+=vec3(.12,.046,.012)*max(.0,1.-r*3.)*intensity;
    col=mix(col,mix(vec3(1.,.768,.381),vec3(1.,.95,.71),dusk),intensity*(1.-smoothstep(.079,.081,r*(1.+dusk*.97))));
    col+=(texture2D(field,gl_FragCoord.xy/256.).b-.5)*.038;
    gl_FragColor=vec4(col,1.);
   }`
 }))
 sky.name='Headlands • Paper sun'
 sky.frustumCulled=false;sky.renderOrder=900;scene.add(sky)
 // The distance-to-shore mask includes each rock skirt. All surf, foam
 // and sunlight share the water draw. This pass needs no reflection map.
 // The sea lies in local XY, rotated onto XZ below. Cut away the
 // water beneath the inland salt pan, inside its solid outer rim.
 const ocean=new T.Shape()
 ocean.moveTo(-1700,-2750)
 ocean.lineTo(-1700,2750)
 ocean.lineTo(1700,2750)
 ocean.lineTo(1700,-2750)
 ocean.closePath()
 const dry=new T.Path()
 dry.absarc(basin.x,500-basin.z,basin.radius,0,Math.PI*2)
 ocean.holes.push(dry)
 const sea=new T.Mesh(new T.ShapeGeometry(ocean,24),new T.ShaderMaterial({
  uniforms:{field,sunsetDir,shore:{value:shore},time,dusk},
  vertexShader:`
   varying vec3 P;
   void main(){
    P=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
  fragmentShader:`
   uniform sampler2D field,shore;
   uniform float dusk;
   uniform vec3 sunsetDir;
   uniform float time;
   varying vec3 P;
   void main(){
    vec3 d=P-cameraPosition;
    float r=length(d);
    vec2 V=normalize(d.xz);
    vec2 p=P.xz;
    float t=time*.015;
    vec3 swell=texture2D(field,p*.015+vec2(t*.26,-t*.2)).rgb;
    vec3 wave=texture2D(field,p*vec2(.033,.126)+vec2(t*.48,t)-swell.r*.094).rgb;
    vec3 chip=texture2D(field,p*vec2(.135,.235)-vec2(t,t*.82)).rgb;
    vec2 size=vec2(${shore.image.width}.,${shore.image.height}.);
    vec2 uv=(p+vec2(768.,599.))/size;
    float coast=texture2D(shore,uv+(wave.rg-.5)*vec2(4.35,3.48)/size).r;
    vec2 edge=abs(uv-.5);
    coast*=1.-smoothstep(.48,.499,max(edge.x,edge.y));
    float foam=coast*.45+swell.g*.13+wave.g*.42+chip.r*.35;
    vec3 col=mix(vec3(.042,.505,.513),vec3(.097,.73,.69),clamp(swell.r*1.5-.42+coast*.92,0.,1.));
    col+=.115*(wave.r-.43);
    vec2 shine=mix(vec2(.32,-1.),vec2(.54,1.),smoothstep(32.,49.,cameraPosition.z));
    float glint=1.-smoothstep(.0,.32,length(V-normalize(shine)));
    float farLight=smoothstep(68.,270.,r);
    float spark=wave.r*.62+wave.g*.21+chip.r*.17+.103*glint+.074*farLight;
    col=mix(col,vec3(.45,.79,.75),smoothstep(105.,412.,r));
    col=mix(col,vec3(.96,.955,.775),smoothstep(.636,.676,spark)*(.84+.16*glint));
    float south=smoothstep(54.,85.,p.y);
    // Keep a white wash at the limestone feet along the outer bank,
    // while the water under the grandstand stays sheltered.
    float bank=max(smoothstep(340.,395.,p.y),max(smoothstep(112.,139.,-p.x),smoothstep(30.,56.,-p.x)*(1.-smoothstep(96.,120.,p.y))));
    foam+=south*(.31*(chip.g-.5)-.17*coast*(1.-bank));
    col=mix(col,vec3(.97,.991,.838),smoothstep(.68,.751,foam));
    col=mix(col,vec3(.981,.953,.769),smoothstep(340.,650.,r));
    float sunset=length(V-normalize(sunsetDir.xz));
    vec3 tide=mix(vec3(.074,.19,.39),vec3(.91,.55,.49),smoothstep(24.,431.,r));
    tide+=vec3(.09,.14,.2)*(wave.r+swell.g-.86);
    tide+=vec3(.85,.48,.2)*exp(-sunset*4.)*smoothstep(.44,.73,spark);
    tide=mix(tide,vec3(.77,.79,1.),smoothstep(.64,.79,foam));
    col=mix(col,tide,dusk);
    gl_FragColor=vec4(col,1.);
   }`
 }))
 sea.rotation.x=-Math.PI/2;sea.position.set(0,SEA,500);sea.name='Headlands • Turquoise reach'
 // Render between opaque geometry and the transparent details.
 sea.renderOrder=899;sea.frustumCulled=false;scene.add(sea)
 return (seconds,cam,amount)=>{
   time.value=seconds;dusk.value=amount
   // Bring the low sun and its reflection into the northern panorama
   // during the climb, without moving the sunset at street level.
   const p=cam.position,u=T.MathUtils.smoothstep(p.y,9,38)*T.MathUtils.smoothstep(-p.z,218,260)
   sunsetDir.value.set(-1+1.007*u,.089-.043*u,-.414-.586*u)
 }
}
